"""Vercel Blob storage adapter for project media.

Large files upload directly from the browser with short-lived, path-scoped
signed URLs. Draft assets use a private store; explicit publication transfers
the file from the private store to the public store in the browser.
"""
from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import tempfile
import time
import uuid
from contextlib import contextmanager
from pathlib import Path
from urllib.parse import quote, urlencode
from urllib.request import Request, urlopen

from vercel import blob
from vercel.api import session
from vercel.blob import BlobCredentials
from vercel.blob.sync import SyncBlobServiceOptions


class VercelBlobStorageError(RuntimeError):
    """Storage operation failed or returned inconsistent metadata."""


def _store_id(token: str) -> str:
    parts = token.split("_")
    if len(parts) < 5 or parts[0:3] != ["vercel", "blob", "rw"]:
        raise VercelBlobStorageError("Token Vercel Blob inválido.")
    return parts[3]


class VercelBlobStorage:
    def __init__(self, private_token: str | None = None, public_token: str | None = None):
        self.private_token = (private_token or os.getenv("BLOB_READ_WRITE_TOKEN", "")).strip()
        self.public_token = (public_token or os.getenv("PUBLIC_BLOB_READ_WRITE_TOKEN", "")).strip()
        if not self.private_token or not self.public_token:
            raise VercelBlobStorageError("Stores privados e públicos Vercel Blob não configurados.")
        self.private_store_id = _store_id(self.private_token)
        self.public_store_id = _store_id(self.public_token)
        if self.private_store_id == self.public_store_id:
            raise VercelBlobStorageError("Stores privados e públicos devem ser diferentes.")

    @contextmanager
    def _using(self, token: str):
        store_id = _store_id(token)
        options = SyncBlobServiceOptions(
            credentials_factory=lambda: BlobCredentials(token=token, store_id=store_id)
        )
        with session(service_options=[options]):
            yield

    @staticmethod
    def _issue_signed_token(
        token: str,
        pathname: str,
        operations: list[str],
        valid_until_ms: int,
        maximum_size: int | None = None,
        allowed_content_types: list[str] | None = None,
    ) -> dict:
        store_id = _store_id(token)
        body = {"pathname": pathname, "operations": operations, "validUntil": valid_until_ms}
        if maximum_size is not None:
            body["maximumSizeInBytes"] = int(maximum_size)
        if allowed_content_types:
            body["allowedContentTypes"] = allowed_content_types
        request = Request(
            "https://vercel.com/api/blob/signed-token",
            data=json.dumps(body, separators=(",", ":")).encode("utf-8"),
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json",
                "x-vercel-blob-store-id": store_id,
                "x-api-version": "13",
                "x-api-blob-request-id": str(uuid.uuid4()),
                "x-api-blob-request-attempt": "0",
            },
            method="POST",
        )
        try:
            with urlopen(request, timeout=15) as response:
                result = json.loads(response.read().decode("utf-8"))
        except Exception as exc:
            raise VercelBlobStorageError("Não foi possível emitir autorização temporária do Blob.") from exc
        if not result.get("delegationToken") or not result.get("clientSigningToken"):
            raise VercelBlobStorageError("A API Blob não retornou uma delegação válida.")
        return result

    @staticmethod
    def _signature(client_signing_token: str, entries: list[tuple[str, str]]) -> str:
        canonical = "\n".join(sorted(f"{key}={value}" for key, value in entries))
        digest = hmac.new(
            client_signing_token.encode("utf-8"),
            canonical.encode("utf-8"),
            hashlib.sha256,
        ).digest()
        return base64.urlsafe_b64encode(digest).decode("ascii").rstrip("=")

    def create_upload_url(
        self,
        pathname: str,
        content_type: str,
        maximum_size: int,
        access: str = "private",
        ttl_seconds: int = 1800,
    ) -> dict:
        if access not in {"private", "public"}:
            raise VercelBlobStorageError("Modo de acesso inválido.")
        token = self.private_token if access == "private" else self.public_token
        store_id = self.private_store_id if access == "private" else self.public_store_id
        expires_at = int(time.time() * 1000) + ttl_seconds * 1000
        allowed = [content_type]
        issued = self._issue_signed_token(
            token,
            pathname,
            ["put"],
            expires_at,
            maximum_size=maximum_size,
            allowed_content_types=allowed,
        )
        allowed_csv = ",".join(sorted(allowed))
        signature = self._signature(
            issued["clientSigningToken"],
            [
                ("operation", "put"),
                ("pathname", pathname),
                ("vercel-blob-allowed-content-types", allowed_csv),
                ("vercel-blob-maximum-size-in-bytes", str(int(maximum_size))),
            ],
        )
        params = {
            "pathname": pathname,
            "vercel-blob-allowed-content-types": allowed_csv,
            "vercel-blob-maximum-size-in-bytes": str(int(maximum_size)),
            "vercel-blob-delegation": issued["delegationToken"],
            "vercel-blob-signature": signature,
        }
        return {
            "upload_url": "https://vercel.com/api/blob/?" + urlencode(params),
            "storage_key": pathname,
            "store_id": store_id,
            "access": access,
            "expires_at": expires_at,
            "maximum_size_bytes": int(maximum_size),
            "content_type": content_type,
        }

    def create_private_read_url(self, pathname: str, ttl_seconds: int = 900) -> str:
        expires_at = int(time.time() * 1000) + ttl_seconds * 1000
        issued = self._issue_signed_token(self.private_token, pathname, ["get"], expires_at)
        signature = self._signature(
            issued["clientSigningToken"],
            [("operation", "get"), ("pathname", pathname)],
        )
        params = {
            "vercel-blob-delegation": issued["delegationToken"],
            "vercel-blob-signature": signature,
        }
        base = f"https://{self.private_store_id}.private.blob.vercel-storage.com/{quote(pathname, safe='/')}"
        return base + "?" + urlencode(params)

    def private_url(self, pathname: str) -> str:
        return f"https://{self.private_store_id}.private.blob.vercel-storage.com/{quote(pathname, safe='/')}"

    def public_url(self, pathname: str) -> str:
        return f"https://{self.public_store_id}.public.blob.vercel-storage.com/{quote(pathname, safe='/')}"

    def head_object(self, pathname: str, public: bool = False) -> dict:
        token = self.public_token if public else self.private_token
        url = self.public_url(pathname) if public else self.private_url(pathname)
        with self._using(token):
            result = blob.sync.head_blob(url)
        return {
            "content_length": result.size,
            "content_type": result.content_type,
            "etag": result.etag,
            "url": result.url,
            "pathname": result.pathname,
        }

    def download_to_temp(self, pathname: str, suffix: str = "", public: bool = False) -> dict:
        token = self.public_token if public else self.private_token
        access = "public" if public else "private"
        url = self.public_url(pathname) if public else pathname
        digest = hashlib.sha256()
        total = 0
        header = b""
        handle = tempfile.NamedTemporaryFile(prefix="lv-blob-", suffix=suffix, delete=False)
        try:
            with self._using(token):
                with blob.sync.stream_blob(url, access=access) as download:
                    for chunk in download:
                        if len(header) < 64:
                            header += chunk[:64 - len(header)]
                        digest.update(chunk)
                        total += len(chunk)
                        handle.write(chunk)
            handle.close()
            return {"path": handle.name, "size_bytes": total, "sha256": digest.hexdigest(), "header": header}
        except Exception:
            handle.close()
            Path(handle.name).unlink(missing_ok=True)
            raise

    def sha256_object(self, pathname: str, public: bool = False) -> tuple[str, int]:
        result = self.download_to_temp(pathname, public=public)
        try:
            return result["sha256"], result["size_bytes"]
        finally:
            Path(result["path"]).unlink(missing_ok=True)

    def upload_file(self, pathname: str, local_path: str, content_type: str) -> None:
        size = os.path.getsize(local_path)
        with open(local_path, "rb") as source, self._using(self.private_token):
            blob.sync.put_blob(
                pathname,
                source,
                access="private",
                content_length=size,
                content_type=content_type,
                allow_overwrite=False,
            )

    def copy_private_to_public(self, pathname: str, content_type: str, expected_sha256: str) -> dict[str, object]:
        downloaded = self.download_to_temp(pathname, suffix=Path(pathname).suffix, public=False)
        temp_path = Path(downloaded["path"])
        try:
            source_sha256 = str(downloaded["sha256"]).lower()
            if not hmac.compare_digest(source_sha256, expected_sha256.lower()):
                raise ValueError("Private Blob checksum does not match the database record")

            try:
                existing = self.head_object(pathname, public=True)
            except blob.BlobNotFoundError:
                existing = None

            if existing:
                existing_sha256, existing_size = self.sha256_object(pathname, public=True)
                if (
                    existing_size == int(downloaded["size_bytes"])
                    and hmac.compare_digest(existing_sha256.lower(), source_sha256)
                    and existing["content_type"] == content_type
                ):
                    return {
                        "public_url": self.public_url(pathname),
                        "size_bytes": existing_size,
                        "sha256": source_sha256,
                        "etag": existing["etag"],
                    }
                self.delete_published_object(pathname)

            try:
                with open(temp_path, "rb") as source, self._using(self.public_token):
                    blob.sync.put_blob(
                        pathname,
                        source,
                        access="public",
                        content_length=int(downloaded["size_bytes"]),
                        content_type=content_type,
                        allow_overwrite=False,
                    )
                public_head = self.head_object(pathname, public=True)
                if (
                    int(public_head["content_length"]) != int(downloaded["size_bytes"])
                    or public_head["content_type"] != content_type
                ):
                    raise ValueError("Published Blob metadata does not match the private source")
                return {
                    "public_url": self.public_url(pathname),
                    "size_bytes": int(downloaded["size_bytes"]),
                    "sha256": source_sha256,
                    "etag": public_head["etag"],
                }
            except Exception:
                try:
                    self.delete_published_object(pathname)
                except Exception:
                    pass
                raise
        finally:
            temp_path.unlink(missing_ok=True)

    def delete_object(self, pathname: str) -> None:
        with self._using(self.private_token):
            try:
                blob.sync.delete_blob(pathname)
            except blob.BlobNotFoundError:
                return

    def delete_published_object(self, pathname: str) -> None:
        with self._using(self.public_token):
            try:
                blob.sync.delete_blob(pathname)
            except blob.BlobNotFoundError:
                return

    def list_bucket_objects(self, public: bool = False) -> list[dict]:
        token = self.public_token if public else self.private_token
        with self._using(token):
            items = list(blob.sync.query_blobs(page_size=1000))
        return [{"name": item.pathname, "size": item.size, "etag": item.etag} for item in items]

    def storage_usage(self) -> dict:
        private = self.list_bucket_objects(public=False)
        public = self.list_bucket_objects(public=True)
        return {
            "private_bytes": sum(item["size"] for item in private),
            "public_bytes": sum(item["size"] for item in public),
            "private_objects": len(private),
            "public_objects": len(public),
        }
