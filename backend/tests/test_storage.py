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


class FakeClient:
    def __init__(self):
        self.head_calls = []
        self.delete_calls = []

    def head_object(self, **kwargs):
        self.head_calls.append(kwargs)
        return FakeResponse()

    def delete_object(self, **kwargs):
        self.delete_calls.append(kwargs)


def provider():
    client = FakeClient()
    uploader = FakeUploadManager()
    return OciObjectStorage(client, uploader, "namespace", "portfolio-assets"), client, uploader


def test_upload_uses_multipart_manager(tmp_path: Path):
    asset = tmp_path / "model.glb"
    asset.write_bytes(b"glTF")
    storage, _, uploader = provider()
    storage.upload_file("models/playdate/9f1d/model.glb", asset, "model/gltf-binary")
    assert len(uploader.calls) == 1
    assert uploader.calls[0]["object_name"] == "models/playdate/9f1d/model.glb"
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


def test_head_object_returns_metadata():
    storage, client, _ = provider()
    metadata = storage.head_object("models/playdate/9f1d/model.glb")
    assert metadata == {
        "content_length": 18120364,
        "etag": '"abc123"',
        "content_type": "model/gltf-binary",
    }
    assert client.head_calls[0]["bucket_name"] == "portfolio-assets"


def test_delete_object_uses_exact_key():
    storage, client, _ = provider()
    storage.delete_object("models/playdate/9f1d/model.glb")
    assert client.delete_calls[0]["object_name"] == "models/playdate/9f1d/model.glb"


def test_upload_rejects_missing_file(tmp_path: Path):
    storage, _, uploader = provider()
    with pytest.raises(FileNotFoundError):
        storage.upload_file("models/playdate/9f1d/model.glb", tmp_path / "missing.glb", "model/gltf-binary")
    assert uploader.calls == []
