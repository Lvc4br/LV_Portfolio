from io import BytesIO
import hashlib
from pathlib import Path

import pytest

from app.storage import OciObjectStorage, ObjectStorageError, reconcile_object_inventory


class FakeUploadManager:
    def __init__(self, client):
        self.calls = []
        self.client = client

    def upload_file(self, **kwargs):
        self.calls.append(kwargs)
        with open(kwargs["file_path"], "rb") as source:
            self.client.objects[(kwargs["bucket_name"], kwargs["object_name"])] = source.read()


class FakeResponse:
    headers = {
        "content-length": "18120364",
        "etag": '"abc123"',
        "content-type": "model/gltf-binary",
    }


class FakeObjectResponse:
    def __init__(self, payload=b"private-glb"):
        self.data = BytesIO(payload)

    @property
    def closed(self):
        return self.data.closed

    def close(self):
        self.data.close()


class FakeClient:
    def __init__(self):
        self.head_calls = []
        self.delete_calls = []
        self.get_calls = []
        self.responses = []
        self.list_calls = []
        self.list_responses = []
        self.objects = {("portfolio-ingest", "models/playdate/9f1d/model.glb"): b"private-glb"}

    def head_object(self, **kwargs):
        self.head_calls.append(kwargs)
        payload = self.objects.get((kwargs["bucket_name"], kwargs["object_name"]), b"")
        return type("Response", (), {"headers": {
            "content-length": str(len(payload)),
            "etag": '"fake-etag"',
            "content-type": "model/gltf-binary",
        }})()

    def get_object(self, **kwargs):
        self.get_calls.append(kwargs)
        payload = self.objects[(kwargs["bucket_name"], kwargs["object_name"])]
        response = FakeObjectResponse(payload)
        self.responses.append(response)
        return response

    def delete_object(self, **kwargs):
        self.delete_calls.append(kwargs)
        self.objects.pop((kwargs["bucket_name"], kwargs["object_name"]), None)

    def list_objects(self, **kwargs):
        self.list_calls.append(kwargs)
        return self.list_responses.pop(0)


def provider():
    client = FakeClient()
    uploader = FakeUploadManager(client)
    return OciObjectStorage(client, uploader, "namespace", "portfolio-ingest", "portfolio-public"), client, uploader


def test_upload_uses_private_ingest_bucket(tmp_path: Path):
    asset = tmp_path / "model.glb"
    asset.write_bytes(b"glTF")
    storage, client, uploader = provider()
    storage.upload_file("models/playdate/9f1d/model.glb", asset, "model/gltf-binary")
    assert len(uploader.calls) == 1
    assert uploader.calls[0]["object_name"] == "models/playdate/9f1d/model.glb"
    assert uploader.calls[0]["bucket_name"] == "portfolio-ingest"
    assert uploader.calls[0]["allow_multipart_uploads"] is True
    assert client.objects[("portfolio-ingest", "models/playdate/9f1d/model.glb")] == b"glTF"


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
        "content_length": 11,
        "etag": '"fake-etag"',
        "content_type": "model/gltf-binary",
    }
    assert client.head_calls[0]["bucket_name"] == "portfolio-ingest"


def test_publish_streams_from_private_to_public_bucket_and_verifies_readback():
    storage, client, uploader = provider()
    metadata = storage.publish_object(
        "models/playdate/9f1d/model.glb",
        "models/playdate/9f1d/model.glb",
    )
    assert client.get_calls[0]["bucket_name"] == "portfolio-ingest"
    assert uploader.calls[0]["bucket_name"] == "portfolio-public"
    assert uploader.calls[0]["object_name"] == "models/playdate/9f1d/model.glb"
    assert uploader.calls[0]["content_type"] == "model/gltf-binary"
    assert metadata["content_length"] == 11
    assert metadata["sha256"] == hashlib.sha256(b"private-glb").hexdigest()
    assert client.head_calls[0]["bucket_name"] == "portfolio-public"
    assert client.get_calls[1]["bucket_name"] == "portfolio-public"
    assert all(response.closed for response in client.responses)


def test_publish_rejects_corrupted_public_readback_and_cleans_object():
    storage, client, _ = provider()

    class CorruptingUploadManager(FakeUploadManager):
        def upload_file(self, **kwargs):
            self.calls.append(kwargs)
            self.client.objects[(kwargs["bucket_name"], kwargs["object_name"])] = b"corrupted!!"

    storage = OciObjectStorage(
        client,
        CorruptingUploadManager(client),
        storage.namespace,
        storage.ingest_bucket,
        storage.public_bucket,
    )
    with pytest.raises(ObjectStorageError, match="Integridade"):
        storage.publish_object(
            "models/playdate/9f1d/model.glb",
            "models/playdate/9f1d/model.glb",
        )
    assert ("portfolio-public", "models/playdate/9f1d/model.glb") not in client.objects
    assert client.delete_calls[-1]["bucket_name"] == "portfolio-public"


def test_delete_targets_private_and_public_buckets_separately():
    storage, client, _ = provider()
    storage.delete_object("models/playdate/9f1d/model.glb")
    client.objects[("portfolio-public", "models/playdate/9f1d/model.glb")] = b"public"
    storage.delete_published_object("models/playdate/9f1d/model.glb")
    assert [call["bucket_name"] for call in client.delete_calls] == [
        "portfolio-ingest", "portfolio-public"
    ]


def test_upload_rejects_missing_file(tmp_path: Path):
    storage, _, uploader = provider()
    with pytest.raises(FileNotFoundError):
        storage.upload_file("models/playdate/9f1d/model.glb", tmp_path / "missing.glb", "model/gltf-binary")
    assert uploader.calls == []


def test_reconcile_object_inventory_reports_drift_without_deleting():
    report = reconcile_object_inventory(
        private_objects={
            "models/playdate/v1.glb",
            "models/playdate/orphan-private.glb",
        },
        public_objects={
            "models/playdate/v2.glb",
            "models/playdate/orphan-public.glb",
        },
        referenced_private={
            "models/playdate/v1.glb",
            "models/playdate/v2.glb",
            "models/playdate/missing-private.glb",
        },
        referenced_public={
            "models/playdate/v2.glb",
            "models/playdate/missing-public.glb",
        },
    )

    assert report == {
        "orphan_private": ["models/playdate/orphan-private.glb"],
        "orphan_public": ["models/playdate/orphan-public.glb"],
        "missing_private": [
            "models/playdate/missing-private.glb",
            "models/playdate/v2.glb",
        ],
        "missing_public": ["models/playdate/missing-public.glb"],
    }


def test_reconcile_object_inventory_is_read_only_and_deterministic():
    report = reconcile_object_inventory(
        private_objects={"models/z.glb", "models/a.glb"},
        public_objects=set(),
        referenced_private=set(),
        referenced_public=set(),
    )
    assert report["orphan_private"] == ["models/a.glb", "models/z.glb"]
    assert report["orphan_public"] == []
    assert report["missing_private"] == []
    assert report["missing_public"] == []


def test_list_bucket_objects_reads_all_pages_without_mutation():
    storage, client, _ = provider()
    def page(items, next_cursor=None):
        data = type("ListData", (), {
            "objects": [type("Object", (), item)() for item in items],
            "next_start_with": next_cursor,
        })()
        return type("ListResponse", (), {"data": data})()

    client.list_responses = [
        page([{"name": "models/a/v1.glb", "size": 10, "etag": "e1"}], "models/b/"),
        page([{"name": "models/b/v2.glb", "size": 20, "etag": "e2"}]),
    ]

    inventory = storage.list_bucket_objects(page_size=1)

    assert [item["name"] for item in inventory] == [
        "models/a/v1.glb", "models/b/v2.glb"
    ]
    assert [call["bucket_name"] for call in client.list_calls] == [
        "portfolio-ingest", "portfolio-ingest"
    ]
    assert client.list_calls[1]["start"] == "models/b/"
    assert client.delete_calls == []


def test_list_bucket_objects_can_target_public_bucket():
    storage, client, _ = provider()
    data = type("ListData", (), {
        "objects": [type("Object", (), {"name": "models/a/v1.glb", "size": 10})()],
        "next_start_with": None,
    })()
    client.list_responses = [type("ListResponse", (), {"data": data})()]

    assert storage.list_bucket_objects(public=True)[0]["name"] == "models/a/v1.glb"
    assert client.list_calls[0]["bucket_name"] == "portfolio-public"


def test_list_bucket_objects_rejects_repeated_pagination_cursor():
    storage, client, _ = provider()
    def page(cursor):
        data = type("ListData", (), {"objects": [], "next_start_with": cursor})()
        return type("ListResponse", (), {"data": data})()
    client.list_responses = [page("same"), page("same")]

    with pytest.raises(ObjectStorageError, match="cursor repetido"):
        storage.list_bucket_objects()


def test_sha256_object_hashes_actual_private_bytes_and_closes_stream():
    storage, client, _ = provider()
    digest, size = storage.sha256_object("models/playdate/9f1d/model.glb")
    assert digest == hashlib.sha256(b"private-glb").hexdigest()
    assert size == len(b"private-glb")
    assert client.get_calls[-1]["bucket_name"] == "portfolio-ingest"
    assert client.responses[-1].closed


def test_sha256_object_can_hash_public_copy():
    storage, client, _ = provider()
    client.objects[("portfolio-public", "models/playdate/9f1d/model.glb")] = b"public-glb"
    digest, size = storage.sha256_object(
        "models/playdate/9f1d/model.glb", public=True
    )
    assert digest == hashlib.sha256(b"public-glb").hexdigest()
    assert size == len(b"public-glb")
    assert client.get_calls[-1]["bucket_name"] == "portfolio-public"


def test_publish_preserves_media_content_type():
    storage, client, uploader = provider()
    source_key = "projects/demo/media/photo.webp"
    client.objects[("portfolio-ingest", source_key)] = b"RIFF1234WEBP"
    metadata = storage.publish_object(source_key, source_key, "image/webp")
    assert uploader.calls[0]["content_type"] == "image/webp"
    assert metadata["content_length"] == len(b"RIFF1234WEBP")
    assert metadata["sha256"] == hashlib.sha256(b"RIFF1234WEBP").hexdigest()


@pytest.mark.parametrize(
    ("content_type", "object_key"),
    [
        ("image/jpeg", "projects/sample/media/cover.jpg"),
        ("image/png", "projects/sample/media/gallery.png"),
        ("image/webp", "projects/sample/media/render.webp"),
        ("image/avif", "projects/sample/media/concept.avif"),
    ],
)
def test_publish_preserves_raster_image_content_type(content_type, object_key):
    storage, client, uploader = provider()
    storage.publish_object(
        "models/playdate/9f1d/model.glb",
        object_key,
        content_type,
    )
    assert uploader.calls[0]["bucket_name"] == "portfolio-public"
    assert uploader.calls[0]["object_name"] == object_key
    assert uploader.calls[0]["content_type"] == content_type
    assert client.head_calls[0]["bucket_name"] == "portfolio-public"
