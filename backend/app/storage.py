"""OCI Object Storage adapter with private ingest and public publication buckets."""
from __future__ import annotations

import hashlib
import re
import tempfile
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Protocol

_OBJECT_KEY_RE = re.compile(r"^(models|projects|media)/[a-z0-9][a-z0-9._/-]{0,480}$")


def reconcile_object_inventory(
    *,
    private_objects: set[str],
    public_objects: set[str],
    referenced_private: set[str],
    referenced_public: set[str],
) -> dict[str, list[str]]:
    """Classify storage/DB drift without performing destructive operations.

    Private references represent retained ready versions (including rollback
    candidates); public references represent currently active published versions.
    The caller must supply complete bucket inventories and database references.
    """
    return {
        "orphan_private": sorted(private_objects - referenced_private),
        "orphan_public": sorted(public_objects - referenced_public),
        "missing_private": sorted(referenced_private - private_objects),
        "missing_public": sorted(referenced_public - public_objects),
    }


class ObjectStorageError(RuntimeError):
    """Raised when an object-storage operation fails."""


class ObjectStorageProvider(Protocol):
    def upload_file(self, object_key: str, file_path: str | Path, content_type: str) -> None: ...
    def head_object(self, object_key: str) -> dict[str, Any]: ...
    def list_bucket_objects(self, *, public: bool = False, page_size: int = 1000) -> list[dict[str, Any]]: ...
    def sha256_object(self, object_key: str, *, public: bool = False) -> tuple[str, int]: ...
    def publish_object(self, source_key: str, destination_key: str, content_type: str = "model/gltf-binary") -> dict[str, Any]: ...
    def delete_object(self, object_key: str) -> None: ...
    def delete_published_object(self, object_key: str) -> None: ...


@dataclass(frozen=True)
class OciObjectStorage:
    """OCI adapter; production authentication uses Instance Principals."""

    client: Any
    upload_manager: Any
    namespace: str
    ingest_bucket: str
    public_bucket: str

    @classmethod
    def from_instance_principal(
        cls, *, namespace: str, ingest_bucket: str, public_bucket: str, region: str
    ):
        try:
            import oci
            from oci.object_storage import UploadManager
        except ImportError as exc:  # pragma: no cover
            raise ObjectStorageError("OCI SDK não está instalado") from exc

        if not ingest_bucket or not public_bucket or ingest_bucket == public_bucket:
            raise ObjectStorageError("Buckets de ingestão e publicação devem ser distintos")
        signer = oci.auth.signers.InstancePrincipalsSecurityTokenSigner()
        client = oci.object_storage.ObjectStorageClient(
            config={"region": region}, signer=signer
        )
        return cls(client, UploadManager(client), namespace, ingest_bucket, public_bucket)

    @staticmethod
    def _validate_key(object_key: str) -> None:
        if (
            not _OBJECT_KEY_RE.fullmatch(object_key)
            or ".." in object_key
            or "//" in object_key
        ):
            raise ValueError("Chave de objeto inválida")

    def upload_file(self, object_key: str, file_path: str | Path, content_type: str) -> None:
        self._validate_key(object_key)
        path = Path(file_path)
        if not path.is_file():
            raise FileNotFoundError(path)
        try:
            self.upload_manager.upload_file(
                namespace_name=self.namespace,
                bucket_name=self.ingest_bucket,
                object_name=object_key,
                file_path=str(path),
                content_type=content_type,
                parallel_process_count=2,
                allow_multipart_uploads=True,
            )
        except Exception as exc:
            raise ObjectStorageError("Falha ao enviar objeto para OCI") from exc

    def _head_in_bucket(self, bucket: str, object_key: str) -> dict[str, Any]:
        response = self.client.head_object(
            namespace_name=self.namespace,
            bucket_name=bucket,
            object_name=object_key,
        )
        return {
            "content_length": int(response.headers.get("content-length", "0")),
            "etag": response.headers.get("etag"),
            "content_type": response.headers.get("content-type"),
        }

    def _sha256_in_bucket(self, bucket: str, object_key: str) -> tuple[str, int]:
        """Read the stored object back and hash its actual bytes, not upload input."""
        response = self.client.get_object(
            namespace_name=self.namespace,
            bucket_name=bucket,
            object_name=object_key,
        )
        digest = hashlib.sha256()
        total = 0
        try:
            while True:
                chunk = response.data.read(1024 * 1024)
                if not chunk:
                    break
                digest.update(chunk)
                total += len(chunk)
        finally:
            close = getattr(response.data, "close", None)
            if callable(close):
                close()
        return digest.hexdigest(), total

    def sha256_object(self, object_key: str, *, public: bool = False) -> tuple[str, int]:
        """Hash the actual stored bytes in the selected bucket, without mutation."""
        self._validate_key(object_key)
        bucket = self.public_bucket if public else self.ingest_bucket
        try:
            return self._sha256_in_bucket(bucket, object_key)
        except Exception as exc:
            raise ObjectStorageError("Falha ao verificar integridade do objeto OCI") from exc

    def list_bucket_objects(self, *, public: bool = False, page_size: int = 1000) -> list[dict[str, Any]]:
        """Return a complete paginated inventory; never mutates bucket contents."""
        if not 1 <= page_size <= 1000:
            raise ValueError("page_size deve estar entre 1 e 1000")
        bucket = self.public_bucket if public else self.ingest_bucket
        objects: list[dict[str, Any]] = []
        cursor = None
        seen_cursors: set[str] = set()
        try:
            while True:
                kwargs = {
                    "namespace_name": self.namespace,
                    "bucket_name": bucket,
                    "limit": page_size,
                    "fields": "name,size,etag,md5,timeCreated",
                }
                if cursor:
                    kwargs["start"] = cursor
                response = self.client.list_objects(**kwargs)
                data = response.data
                for item in data.objects:
                    name = getattr(item, "name", None)
                    if not isinstance(name, str):
                        raise ObjectStorageError("Inventário OCI retornou chave inválida")
                    self._validate_key(name)
                    objects.append({
                        "name": name,
                        "size": getattr(item, "size", None),
                        "etag": getattr(item, "etag", None),
                        "md5": getattr(item, "md5", None),
                        "time_created": getattr(item, "time_created", None),
                    })
                next_cursor = getattr(data, "next_start_with", None)
                if not next_cursor:
                    break
                if next_cursor in seen_cursors or next_cursor == cursor:
                    raise ObjectStorageError("Paginação OCI retornou cursor repetido")
                seen_cursors.add(next_cursor)
                cursor = next_cursor
            return objects
        except ObjectStorageError:
            raise
        except Exception as exc:
            raise ObjectStorageError("Falha ao inventariar objetos na OCI") from exc

    def head_object(self, object_key: str) -> dict[str, Any]:
        self._validate_key(object_key)
        try:
            return self._head_in_bucket(self.ingest_bucket, object_key)
        except Exception as exc:
            raise ObjectStorageError("Falha ao consultar objeto de ingestão na OCI") from exc

    def publish_object(self, source_key: str, destination_key: str, content_type: str = "model/gltf-binary") -> dict[str, Any]:
        """Promote a reviewed object and verify the bytes stored in the public bucket."""
        self._validate_key(source_key)
        self._validate_key(destination_key)
        temp_path = None
        upload_started = False
        source_digest = hashlib.sha256()
        source_total = 0
        try:
            response = self.client.get_object(
                namespace_name=self.namespace,
                bucket_name=self.ingest_bucket,
                object_name=source_key,
            )
            try:
                with tempfile.NamedTemporaryFile(prefix="portfolio-publish-", delete=False) as temp:
                    temp_path = temp.name
                    while True:
                        chunk = response.data.read(1024 * 1024)
                        if not chunk:
                            break
                        source_digest.update(chunk)
                        source_total += len(chunk)
                        temp.write(chunk)
            finally:
                close = getattr(response.data, "close", None)
                if callable(close):
                    close()

            upload_started = True
            self.upload_manager.upload_file(
                namespace_name=self.namespace,
                bucket_name=self.public_bucket,
                object_name=destination_key,
                file_path=temp_path,
                content_type=content_type,
                parallel_process_count=2,
                allow_multipart_uploads=True,
            )
            metadata = self._head_in_bucket(self.public_bucket, destination_key)
            published_digest, published_total = self._sha256_in_bucket(
                self.public_bucket, destination_key
            )
            expected_digest = source_digest.hexdigest()
            if (
                metadata["content_length"] != source_total
                or published_total != source_total
                or published_digest != expected_digest
            ):
                raise ObjectStorageError("Integridade do objeto publicado não confere")
            metadata["sha256"] = published_digest
            return metadata
        except ObjectStorageError:
            if upload_started:
                try:
                    self._delete_from_bucket(self.public_bucket, destination_key)
                except Exception:
                    pass
            raise
        except Exception as exc:
            if upload_started:
                try:
                    self._delete_from_bucket(self.public_bucket, destination_key)
                except Exception:
                    pass
            raise ObjectStorageError("Falha ao publicar objeto na OCI") from exc
        finally:
            if temp_path:
                Path(temp_path).unlink(missing_ok=True)

    def delete_object(self, object_key: str) -> None:
        self._delete_from_bucket(self.ingest_bucket, object_key)

    def delete_published_object(self, object_key: str) -> None:
        self._delete_from_bucket(self.public_bucket, object_key)

    def _delete_from_bucket(self, bucket: str, object_key: str) -> None:
        self._validate_key(object_key)
        try:
            self.client.delete_object(
                namespace_name=self.namespace,
                bucket_name=bucket,
                object_name=object_key,
            )
        except Exception as exc:
            raise ObjectStorageError("Falha ao excluir objeto da OCI") from exc
