from io import BytesIO
from pathlib import Path

import pytest

from app.storage import OciObjectStorage


class FakeUploadManager:
    def __init__(self):
        self.calls = []

    def upload_file(self, **kwargs):
        self.calls.append(kwargs)


class FakeResponse:
    headers = {
        "content-length": "18120364",
        "etag": '"abc123"',
        "content-type": "model/gltf-binary",
    }


class FakeObjectResponse:
    def __init__(self, payload=b"private-glb"):
        self.data = BytesIO(payload)


class FakeClient:
    def __init__(self):
        self.head_calls = []
        self.delete_calls = []
        self.get_calls = []

    def head_object(self, **kwargs):
        self.head_calls.append(kwargs)
        response = FakeResponse()
        if kwargs["bucket_name"] == "portfolio-public":
            response.headers = {
                "content-length": "11",
                "etag": '"public123"',
                "content-type": "model/gltf-binary",
            }
        return response

    def get_object(self, **kwargs):
        self.get_calls.append(kwargs)
        return FakeObjectResponse()

    def delete_object(self, **kwargs):
        self.delete_calls.append(kwargs)


def provider():
    client = FakeClient()
    uploader = FakeUploadManager()
    return OciObjectStorage(client, uploader, "namespace", "portfolio-ingest", "portfolio-public"), client, uploader


def test_upload_uses_private_ingest_bucket(tmp_path: Path):
    asset = tmp_path / "model.glb"
    asset.write_bytes(b"glTF")
    storage, _, uploader = provider()
    storage.upload_file("models/playdate/9f1d/model.glb", asset, "model/gltf-binary")
    assert len(uploader.calls) == 1
    assert uploader.calls[0]["object_name"] == "models/playdate/9f1d/model.glb"
    assert uploader.calls[0]["bucket_name"] == "portfolio-ingest"
    assert uploader.calls[0]["allow_multipart_uploads"] is True


@pytest.mark.parametrize("key", [
    "../secret",
    "models/../../secret.glb",
    "/models/playdate/model.glb",
    "models//playdate/model.glb",
    "models/PlayDate/model.glb",
])
def test_rejects_unsafe_object_keys(key: str):
    storage, _, _ = provider()
    with pytest.raises(ValueError):
        storage.head_object(key)


def test_head_object_reads_only_private_ingest_bucket():
    storage, client, _ = provider()
    metadata = storage.head_object("models/playdate/9f1d/model.glb")
    assert metadata == {
        "content_length": 18120364,
        "etag": '"abc123"',
        "content_type": "model/gltf-binary",
    }
    assert client.head_calls[0]["bucket_name"] == "portfolio-ingest"


def test_publish_streams_from_private_to_public_bucket():
    storage, client, uploader = provider()
    metadata = storage.publish_object(
        "models/playdate/9f1d/model.glb",
        "models/playdate/9f1d/model.glb",
    )
    assert client.get_calls[0]["bucket_name"] == "portfolio-ingest"
    assert uploader.calls[0]["bucket_name"] == "portfolio-public"
    assert uploader.calls[0]["object_name"] == "models/playdate/9f1d/model.glb"
    assert metadata["content_length"] == 11
    assert metadata["sha256"] == "9fce9c8d8a0b6f8e7c7d9a2d9f8b7e9c8c7f6e5d4c3b2a190817161514131211"
    assert client.head_calls[0]["bucket_name"] == "portfolio-public"


def test_delete_targets_private_and_public_buckets_separately():
    storage, client, _ = provider()
    storage.delete_object("models/playdate/9f1d/model.glb")
    storage.delete_published_object("models/playdate/9f1d/model.glb")
    assert [call["bucket_name"] for call in client.delete_calls] == [
        "portfolio-ingest", "portfolio-public"
    ]


def test_upload_rejects_missing_file(tmp_path: Path):
    storage, _, uploader = provider()
    with pytest.raises(FileNotFoundError):
        storage.upload_file("models/playdate/9f1d/model.glb", tmp_path / "missing.glb", "model/gltf-binary")
    assert uploader.calls == []
