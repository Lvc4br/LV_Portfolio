"""OCI Object Storage adapter for immutable portfolio assets."""
from __future__ import annotations

import re
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Protocol

_OBJECT_KEY_RE = re.compile(r"^(models|projects|media)/[a-z0-9][a-z0-9._/-]{0,480}$")


class ObjectStorageError(RuntimeError):
    """Raised when an object-storage operation fails."""


class ObjectStorageProvider(Protocol):
    def upload_file(self, object_key: str, file_path: str | Path, content_type: str) -> None: ...
    def head_object(self, object_key: str) -> dict[str, Any]: ...
    def delete_object(self, object_key: str) -> None: ...


@dataclass(frozen=True)
class OciObjectStorage:
    """OCI adapter; production authentication uses Instance Principals."""

    client: Any
    upload_manager: Any
    namespace: str
    bucket: str

    @classmethod
    def from_instance_principal(cls, *, namespace: str, bucket: str, region: str):
        try:
            import oci
            from oci.object_storage import UploadManager
        except ImportError as exc:  # pragma: no cover
            raise ObjectStorageError("OCI SDK não está instalado") from exc

        signer = oci.auth.signers.InstancePrincipalsSecurityTokenSigner()
        client = oci.object_storage.ObjectStorageClient(
            config={"region": region}, signer=signer
        )
        return cls(client, UploadManager(client), namespace, bucket)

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
                bucket_name=self.bucket,
                object_name=object_key,
                file_path=str(path),
                content_type=content_type,
                parallel_process_count=2,
                allow_multipart_uploads=True,
            )
        except Exception as exc:
            raise ObjectStorageError("Falha ao enviar objeto para OCI") from exc

    def head_object(self, object_key: str) -> dict[str, Any]:
        self._validate_key(object_key)
        try:
            response = self.client.head_object(
                namespace_name=self.namespace,
                bucket_name=self.bucket,
                object_name=object_key,
            )
            return {
                "content_length": int(response.headers.get("content-length", "0")),
                "etag": response.headers.get("etag"),
                "content_type": response.headers.get("content-type"),
            }
        except Exception as exc:
            raise ObjectStorageError("Falha ao consultar objeto na OCI") from exc

    def delete_object(self, object_key: str) -> None:
        self._validate_key(object_key)
        try:
            self.client.delete_object(
                namespace_name=self.namespace,
                bucket_name=self.bucket,
                object_name=object_key,
            )
        except Exception as exc:
            raise ObjectStorageError("Falha ao excluir objeto da OCI") from exc
