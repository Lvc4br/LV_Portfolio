from __future__ import annotations

import base64
import hashlib
import hmac
from contextlib import contextmanager
from urllib.parse import parse_qs, urlparse

from app.vercel_blob_storage import VercelBlobStorage, _store_id
from vercel import blob


PRIVATE_TOKEN = "vercel_blob_rw_privateStore_secret"
PUBLIC_TOKEN = "vercel_blob_rw_publicStore_secret"


def test_store_id_is_extracted_from_blob_token():
    assert _store_id(PRIVATE_TOKEN) == "privateStore"


def test_upload_intent_is_path_scoped_and_size_limited(monkeypatch):
    storage = VercelBlobStorage(PRIVATE_TOKEN, PUBLIC_TOKEN)
    monkeypatch.setattr(
        storage,
        "_issue_signed_token",
        lambda *args, **kwargs: {
            "delegationToken": "delegation-token",
            "clientSigningToken": "client-signing-token",
        },
    )

    result = storage.create_upload_url(
        "projects/demo/assets/image/0123456789abcdef0123456789abcdef.png",
        "image/png",
        25_000_000,
        access="private",
    )
    query = parse_qs(urlparse(result["upload_url"]).query)
    canonical = "\n".join(sorted([
        "operation=put",
        "pathname=projects/demo/assets/image/0123456789abcdef0123456789abcdef.png",
        "vercel-blob-allowed-content-types=image/png",
        "vercel-blob-maximum-size-in-bytes=25000000",
    ]))
    expected = base64.urlsafe_b64encode(
        hmac.new(
            b"client-signing-token",
            canonical.encode("utf-8"),
            hashlib.sha256,
        ).digest()
    ).decode("ascii").rstrip("=")

    assert result["store_id"] == "privateStore"
    assert result["access"] == "private"
    assert result["maximum_size_bytes"] == 25_000_000
    assert query["vercel-blob-delegation"] == ["delegation-token"]
    assert query["vercel-blob-signature"] == [expected]


def test_public_upload_uses_public_store_credentials(monkeypatch):
    storage = VercelBlobStorage(PRIVATE_TOKEN, PUBLIC_TOKEN)
    seen = {}

    def issue(token, pathname, operations, valid_until_ms, maximum_size=None, allowed_content_types=None):
        seen["token"] = token
        seen["operations"] = operations
        return {"delegationToken": "public-delegation", "clientSigningToken": "public-signing"}

    monkeypatch.setattr(storage, "_issue_signed_token", issue)
    result = storage.create_upload_url(
        "projects/demo/assets/video/0123456789abcdef0123456789abcdef.mp4",
        "video/mp4",
        150_000_000,
        access="public",
    )

    assert seen["token"] == PUBLIC_TOKEN
    assert seen["operations"] == ["put"]
    assert result["store_id"] == "publicStore"
    assert result["access"] == "public"


def test_private_read_url_is_signed_for_exact_path(monkeypatch):
    storage = VercelBlobStorage(PRIVATE_TOKEN, PUBLIC_TOKEN)
    monkeypatch.setattr(
        storage,
        "_issue_signed_token",
        lambda *args, **kwargs: {
            "delegationToken": "read-delegation",
            "clientSigningToken": "read-signing",
        },
    )

    url = storage.create_private_read_url("projects/demo/assets/model3d/model.glb")
    query = parse_qs(urlparse(url).query)
    canonical = "\n".join(sorted([
        "operation=get",
        "pathname=projects/demo/assets/model3d/model.glb",
    ]))
    expected = base64.urlsafe_b64encode(
        hmac.new(b"read-signing", canonical.encode("utf-8"), hashlib.sha256).digest()
    ).decode("ascii").rstrip("=")

    assert url.startswith("https://privateStore.private.blob.vercel-storage.com/")
    assert query["vercel-blob-delegation"] == ["read-delegation"]
    assert query["vercel-blob-signature"] == [expected]



def test_copy_private_to_public_verifies_checksum_and_public_metadata(monkeypatch, tmp_path):
    storage = VercelBlobStorage(PRIVATE_TOKEN, PUBLIC_TOKEN)
    payload = b"%PDF-1.7 server-side publication test"
    expected = hashlib.sha256(payload).hexdigest()
    downloaded = tmp_path / "downloaded.pdf"
    downloaded.write_bytes(payload)
    uploaded = {}

    monkeypatch.setattr(
        storage,
        "download_to_temp",
        lambda pathname, suffix="", public=False: {
            "path": str(downloaded),
            "size_bytes": len(payload),
            "sha256": expected,
            "header": payload[:64],
        },
    )

    @contextmanager
    def no_session(token):
        yield

    monkeypatch.setattr(storage, "_using", no_session)

    def put_blob(pathname, source, **kwargs):
        uploaded["pathname"] = pathname
        uploaded["body"] = source.read()
        uploaded["kwargs"] = kwargs

    monkeypatch.setattr(blob.sync, "put_blob", put_blob)
    calls = {"head": 0}

    def head_object(pathname, public=False):
        calls["head"] += 1
        if calls["head"] == 1:
            raise blob.BlobNotFoundError()
        return {
            "content_length": len(payload),
            "content_type": "application/pdf",
            "etag": "public-etag",
            "url": "https://publicStore.public.blob.vercel-storage.com/" + pathname,
            "pathname": pathname,
        }

    monkeypatch.setattr(storage, "head_object", head_object)
    monkeypatch.setattr(
        storage,
        "public_url",
        lambda pathname: "https://publicStore.public.blob.vercel-storage.com/" + pathname,
    )

    result = storage.copy_private_to_public(
        "projects/demo/assets/document/manual.pdf",
        "application/pdf",
        expected,
    )

    assert uploaded["body"] == payload
    assert uploaded["kwargs"]["access"] == "public"
    assert uploaded["kwargs"]["allow_overwrite"] is False
    assert result["size_bytes"] == len(payload)
    assert result["sha256"] == expected
    assert result["etag"] == "public-etag"
    assert not downloaded.exists()
