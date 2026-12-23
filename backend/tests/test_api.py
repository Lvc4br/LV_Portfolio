import hashlib
import json
import os
import tempfile
import uuid

from pwdlib import PasswordHash
import pytest

os.environ.setdefault("APP_ENV", "test")
os.environ.setdefault("ADMIN_USERNAME", "portfolio-admin")
os.environ.setdefault("ADMIN_PASSWORD_HASH", PasswordHash.recommended().hash("test-password-strong"))
os.environ.setdefault("JWT_SECRET", "test-secret-key-that-is-long-enough-123456")
os.environ.setdefault("DATABASE_URL", "sqlite:///./test.db")

from fastapi.testclient import TestClient
from app.main import app as public_app
import app.main as public_main
from app.admin_main import app as admin_app
import app.admin_main as admin_main_module
from app.db import SessionLocal
from app import models

client = TestClient(public_app)
admin_client = TestClient(admin_app)


@pytest.fixture(autouse=True)
def reset_rate_limits_between_tests():
    # Keep rate-limit state isolated between API tests.
    with SessionLocal() as db:
        db.query(models.RateLimitBucket).delete()
        db.commit()


class FakeStorage:
    def __init__(self):
        self.objects = {}
        self.public_objects = {}

    def upload_file(self, object_key, file_path, content_type):
        with open(file_path, "rb") as source:
            self.objects[object_key] = source.read()

    def head_object(self, object_key):
        return {"content_length": len(self.objects[object_key]), "content_type": "model/gltf-binary"}

    def publish_object(self, source_key, destination_key, content_type="model/gltf-binary"):
        payload = self.objects[source_key]
        self.public_objects[destination_key] = payload
        return {
            "content_length": len(payload),
            "content_type": content_type,
            "sha256": hashlib.sha256(payload).hexdigest(),
        }

    def delete_object(self, object_key):
        self.objects.pop(object_key, None)

    def delete_published_object(self, object_key):
        self.public_objects.pop(object_key, None)

    def sha256_object(self, object_key, public=False):
        payload = (self.public_objects if public else self.objects)[object_key]
        return hashlib.sha256(payload).hexdigest(), len(payload)


class FakeVercelBlobStorage:
    def __init__(self):
        self.objects = {}
        self.public_objects = {}
        self.content_types = {}
        self.public_content_types = {}

    def create_upload_url(self, pathname, content_type, maximum_size, access="private", ttl_seconds=1800):
        return {
            "upload_url": "https://blob.example.test/upload",
            "storage_key": pathname,
            "store_id": "publicStore" if access == "public" else "privateStore",
            "access": access,
            "expires_at": 1,
            "maximum_size_bytes": maximum_size,
            "content_type": content_type,
        }

    def create_private_read_url(self, pathname, ttl_seconds=900):
        return f"https://private.example.test/{pathname}"

    def head_object(self, pathname, public=False):
        objects = self.public_objects if public else self.objects
        content_types = self.public_content_types if public else self.content_types
        payload = objects[pathname]
        return {
            "content_length": len(payload),
            "content_type": content_types[pathname],
            "etag": "fake-etag",
            "url": "https://blob.example.test/object",
            "pathname": pathname,
        }

    def download_to_temp(self, pathname, suffix="", public=False):
        objects = self.public_objects if public else self.objects
        payload = objects[pathname]
        handle = tempfile.NamedTemporaryFile(prefix="test-blob-", suffix=suffix, delete=False)
        handle.write(payload)
        handle.close()
        return {
            "path": handle.name,
            "size_bytes": len(payload),
            "sha256": hashlib.sha256(payload).hexdigest(),
            "header": payload[:64],
        }

    def sha256_object(self, pathname, public=False):
        objects = self.public_objects if public else self.objects
        payload = objects[pathname]
        return hashlib.sha256(payload).hexdigest(), len(payload)

    def copy_private_to_public(self, pathname, content_type, expected_sha256):
        payload = self.objects[pathname]
        digest = hashlib.sha256(payload).hexdigest()
        if digest != expected_sha256:
            raise ValueError("checksum mismatch")
        self.public_objects[pathname] = payload
        self.public_content_types[pathname] = content_type
        return {
            "public_url": self.public_url(pathname),
            "size_bytes": len(payload),
            "sha256": digest,
            "etag": "fake-etag",
        }

    def public_url(self, pathname):
        return f"https://PPWhKs2JZVU5aiuF.public.blob.vercel-storage.com/{pathname}"

    def storage_usage(self):
        return {
            "private_bytes": sum(len(value) for value in self.objects.values()),
            "public_bytes": sum(len(value) for value in self.public_objects.values()),
        }

    def delete_object(self, pathname):
        self.objects.pop(pathname, None)

    def delete_published_object(self, pathname):
        self.public_objects.pop(pathname, None)



def make_glb(document, binary=None):
    if isinstance(document, str):
        document = document.encode("utf-8")
    document += b" " * ((4 - len(document) % 4) % 4)
    chunks = (
        len(document).to_bytes(4, "little")
        + b"JSON"
        + document
    )
    if binary is not None:
        chunks += len(binary).to_bytes(4, "little") + b"BIN\x00" + binary
    total_length = 12 + len(chunks)
    return (
        b"glTF"
        + (2).to_bytes(4, "little")
        + total_length.to_bytes(4, "little")
        + chunks
    )


def valid_glb():
    return make_glb(
        '{"asset":{"version":"2.0"},"buffers":[{"byteLength":4}]}',
        b"\x00\x00\x00\x00",
    )


_admin_token = None

def admin_headers():
    global _admin_token
    if _admin_token is None:
        login = admin_client.post("/api/v1/admin/token", data={"username": "portfolio-admin", "password": "test-password-strong"})
        assert login.status_code == 200, login.text
        _admin_token = login.json()["access_token"]
    return {"Authorization": f"Bearer {_admin_token}"}


def create_asset(name="Test Model", published=True):
    return admin_client.post(
        "/api/v1/admin/models",
        headers=admin_headers(),
        json={"name": name, "published": published},
    )


def create_version(asset_id):
    return admin_client.post(
        f"/api/v1/admin/models/{asset_id}/versions",
        headers=admin_headers(),
        json={"format": "glb"},
    )


def upload_version(asset_id, version_id, payload=None):
    return admin_client.put(
        f"/api/v1/admin/models/{asset_id}/versions/{version_id}/upload",
        headers=admin_headers(),
        files={"file": ("model.glb", payload if payload is not None else valid_glb(), "model/gltf-binary")},
    )


def test_health_and_readiness():
    assert client.get("/health").json() == {"status": "ok"}
    assert admin_client.get("/health").json() == {"status": "ok"}
    assert client.get("/ready").status_code == 200
    assert admin_client.get("/ready").status_code == 200


def test_readiness_reuses_the_checked_out_session_connection(monkeypatch):
    real_inspect = public_main.inspect
    inspected = []

    def inspect_connection(bind):
        inspected.append(bind)
        assert bind.__class__.__name__ == "Connection"
        return real_inspect(bind)

    monkeypatch.setattr(public_main, "inspect", inspect_connection)
    response = client.get("/ready")
    assert response.status_code == 200
    assert len(inspected) == 1


def test_readiness_rejects_incomplete_database_schema(monkeypatch):
    real_inspect = public_main.inspect

    class IncompleteInspector:
        def __init__(self, bind):
            self.delegate = real_inspect(bind)

        def has_table(self, table_name):
            return self.delegate.has_table(table_name)

        def get_columns(self, table_name):
            columns = self.delegate.get_columns(table_name)
            if table_name == "projects":
                return [column for column in columns if column["name"] != "number"]
            return columns

    monkeypatch.setattr(public_main, "inspect", lambda bind: IncompleteInspector(bind))
    response = client.get("/ready")
    assert response.status_code == 503
    assert response.json()["detail"] == "Database schema is not ready"


def test_public_project_list():
    response = client.get("/api/v1/projects")
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_public_catalog_visibility_exposes_only_managed_slugs_and_publication_state():
    slug = f"private-draft-{uuid.uuid4().hex[:8]}"
    created = admin_client.post(
        "/api/v1/admin/projects",
        headers=admin_headers(),
        json={"slug": slug, "title": "Private draft title", "description": "Private draft description", "published": False},
    )
    assert created.status_code == 200, created.text
    visibility = client.get("/api/v1/projects/catalog-visibility")
    assert visibility.status_code == 200
    payload = visibility.json()
    assert slug in payload["managed_slugs"]
    assert slug not in payload["published_slugs"]
    assert "Private draft title" not in visibility.text
    assert "Private draft description" not in visibility.text


def test_admin_project_slug_matches_public_catalog_contract():
    from app.schemas import ProjectIn

    assert ProjectIn(slug="x", title="Single character slug").slug == "x"
    headers = admin_headers()
    invalid = admin_client.post(
        "/api/v1/admin/projects",
        headers=headers,
        json={"slug": "../invalid", "title": "Invalid project", "published": True},
    )
    assert invalid.status_code == 422

    valid = admin_client.post(
        "/api/v1/admin/projects",
        headers=headers,
        json={
            "slug": f"contract-test-project-{uuid.uuid4().hex[:8]}",
            "title": "Contract test project",
            "published": True,
        },
    )
    assert valid.status_code == 200, valid.text
    assert valid.json()["slug"].startswith("contract-test-project-")
    published = client.get("/api/v1/projects").json()
    assert valid.json()["slug"] in {project["slug"] for project in published}


def test_admin_project_full_catalog_content_roundtrips_to_public_api():
    slug = f"full-catalog-project-{uuid.uuid4().hex[:8]}"
    payload = {
        "slug": slug,
        "title": "Full catalog project",
        "description": "A complete editorial and technical project record.",
        "category": "3D",
        "image_url": "https://cdn.example.com/projects/full-catalog.webp",
        "published": True,
        "featured": True,
        "featured_order": 3,
        "number": "23",
        "area": "3d",
        "status": "In progress",
        "image_alt": "Render principal do projeto",
        "disciplines": ["modeling", "visualization"],
        "specialties": ["product-visualization"],
        "tools": ["Blender", "Python"],
        "gallery": [
            {"src": "https://cdn.example.com/projects/detail.webp", "alt": "Detalhe do modelo", "kind": "render"}
        ],
        "case_study": [
            {"title": "Objetivo", "description": "Documentar o processo de desenvolvimento."}
        ],
        "video": {"src": "videos/project-turntable.mp4", "title": "Visualização 360"},
        "code_sample": {"title": "Script", "language": "Python", "note": "Exemplo", "code": "print('ok')"},
        "visual": "visual--product",
        "visual_label": "PROJETO COMPLETO",
        "gallery_label": "Render 3D",
        "gallery_notice": "Imagens documentais.",
        "source_notice": "Conteúdo de demonstração.",
        "repository_url": "https://github.com/example/full-catalog-project",
        "repository_label": "Repositório",
        "prototype_file": "prototypes/project/index.html",
        "model_url": "models/project.glb",
    }
    created = admin_client.post(
        "/api/v1/admin/projects",
        headers=admin_headers(),
        json=payload,
    )
    assert created.status_code == 200, created.text
    result = created.json()
    assert result["area"] == "3d"
    assert result["featured"] is True
    assert result["featured_order"] == 3
    assert result["status"] == "In progress"
    assert result["tools"] == ["Blender", "Python"]
    assert result["gallery"][0]["alt"] == "Detalhe do modelo"
    assert result["case_study"][0]["title"] == "Objetivo"
    assert result["video"]["src"] == "videos/project-turntable.mp4"
    assert result["code_sample"]["language"] == "Python"
    assert result["repository_url"] == payload["repository_url"]

    public = client.get("/api/v1/projects").json()
    published = next(project for project in public if project["slug"] == slug)
    assert published["area"] == "3d"
    assert published["featured"] is True
    assert published["featured_order"] == 3
    assert published["case_study"] == payload["case_study"]


def test_project_catalog_rejects_insecure_urls_and_invalid_media_references():
    from app.schemas import ProjectIn

    base = {"slug": "safe-project", "title": "Safe project"}
    with pytest.raises(ValueError):
        ProjectIn(**{**base, "repository_url": "http://example.com/repo"})
    with pytest.raises(ValueError):
        ProjectIn(**{**base, "repository_url": "https://user:password@example.com/repo"})
    with pytest.raises(ValueError):
        ProjectIn(**{**base, "gallery": [{"src": "javascript:alert(1)", "alt": "unsafe"}]})
    with pytest.raises(ValueError):
        ProjectIn(**{**base, "model_url": "../private/model.glb"})


def test_contact_requires_privacy_consent_and_known_notice_version():
    payload = {
        "name": "Visitante",
        "email": "visitante@example.com",
        "subject": "Contato",
        "message": "Mensagem de contato válida.",
        "honeypot": "",
        "privacy_consent": True,
        "privacy_notice_version": "2026-11-28",
    }
    assert client.post("/api/v1/contact", json={**payload, "privacy_consent": False}).status_code == 422
    assert client.post("/api/v1/contact", json={**payload, "privacy_notice_version": "unknown"}).status_code == 422


def test_contact_honeypot_returns_received():
    response = client.post(
        "/api/v1/contact",
        json={
            "name": "Bot",
            "email": "bot@example.com",
            "subject": "",
            "message": "spam message long enough",
            "honeypot": "filled",
            "privacy_consent": True,
            "privacy_notice_version": "2026-11-28",
        },
    )
    assert response.status_code == 200
    assert response.json()["status"] == "received"


def test_public_api_does_not_expose_admin_routes():
    assert client.post("/api/v1/admin/token", data={"username": "x", "password": "x"}).status_code == 404
    assert client.get("/api/v1/admin/projects").status_code == 404


def test_admin_requires_authentication_and_login_works():
    assert admin_client.get("/api/v1/admin/projects").status_code == 401
    login = admin_client.post(
        "/api/v1/admin/token",
        data={"username": "portfolio-admin", "password": "test-password-strong"},
    )
    assert login.status_code == 200
    assert login.json()["token_type"] == "bearer"
    assert login.json()["access_token"]


def test_admin_message_summary_requires_auth_and_counts():
    assert admin_client.get("/api/v1/admin/messages/summary").status_code == 401
    response = admin_client.get("/api/v1/admin/messages/summary", headers=admin_headers())
    assert response.status_code == 200
    assert {"new", "read", "replied", "archived", "total"} <= response.json().keys()


def test_admin_contact_erasure_requires_confirmation_and_writes_minimal_audit():
    from app.db import SessionLocal
    from app.models import AdminAuditEvent, ContactMessage

    payload = {
        "name": "Pessoa solicitante",
        "email": "privacy-request@example.com",
        "subject": "Solicitação de privacidade",
        "message": "Solicito a exclusão dos meus dados de contato.",
        "honeypot": "",
        "privacy_consent": True,
        "privacy_notice_version": "2026-11-28",
    }
    created = client.post("/api/v1/contact", json=payload)
    assert created.status_code == 200, created.text

    db = SessionLocal()
    try:
        item = db.query(ContactMessage).filter_by(email=payload["email"]).order_by(ContactMessage.id.desc()).first()
        assert item is not None
        message_id = item.id
    finally:
        db.close()

    endpoint = f"/api/v1/admin/messages/{message_id}"
    assert admin_client.request("DELETE", endpoint, json={"confirm": False}).status_code == 401
    assert admin_client.request(
        "DELETE", endpoint, headers=admin_headers(), json={"confirm": False}
    ).status_code == 422

    erased = admin_client.request(
        "DELETE", endpoint, headers=admin_headers(), json={"confirm": True}
    )
    assert erased.status_code == 200, erased.text
    assert erased.json() == {"status": "erased"}

    db = SessionLocal()
    try:
        assert db.query(ContactMessage).filter_by(id=message_id).first() is None
        event = db.query(AdminAuditEvent).filter_by(
            event_type="contact.erase",
            entity_type="contact_message",
            entity_id=message_id,
        ).one()
        assert event.admin_subject == "portfolio-admin"
        assert event.session_id is not None
        assert event.outcome == "success"
        assert payload["email"] not in (event.event_type or "")
    finally:
        db.close()

    repeated = admin_client.request(
        "DELETE", endpoint, headers=admin_headers(), json={"confirm": True}
    )
    assert repeated.status_code == 404


def test_admin_audit_feed_is_private_filtered_and_paginated():
    slug = f"audit-feed-project-{uuid.uuid4().hex[:8]}"
    created = admin_client.post(
        "/api/v1/admin/projects",
        headers=admin_headers(),
        json={"slug": slug, "title": "Audit feed test"},
    )
    assert created.status_code == 200, created.text
    project_id = created.json()["id"]

    endpoint = "/api/v1/admin/audit"
    assert admin_client.get(endpoint).status_code == 401

    response = admin_client.get(
        endpoint,
        headers=admin_headers(),
        params={"event_type": "project.create", "entity_type": "project", "entity_id": project_id},
    )
    assert response.status_code == 200, response.text
    events = response.json()
    assert len(events) == 1
    event = events[0]
    assert event["event_type"] == "project.create"
    assert event["entity_type"] == "project"
    assert event["entity_id"] == project_id
    assert event["admin_subject"] == "portfolio-admin"
    assert event["outcome"] == "success"
    assert "message" not in event
    assert "email" not in event

    paginated = admin_client.get(
        endpoint,
        headers=admin_headers(),
        params={"limit": 1, "offset": 0},
    )
    assert paginated.status_code == 200
    assert len(paginated.json()) <= 1


def test_storage_reconciliation_detects_corrupted_public_copy(monkeypatch):
    class IntegrityStorage(FakeStorage):
        def list_bucket_objects(self, *, public=False, page_size=1000):
            bucket = self.public_objects if public else self.objects
            return [{"name": key, "size": len(value)} for key, value in bucket.items()]

        def sha256_object(self, object_key, *, public=False):
            bucket = self.public_objects if public else self.objects
            payload = bucket[object_key]
            return hashlib.sha256(payload).hexdigest(), len(payload)

    storage = IntegrityStorage()
    admin_app.state.object_storage = storage
    monkeypatch.setenv("OCI_PUBLIC_BASE_URL", "https://assets.example.test")

    asset = create_asset("Integrity Diagnostic Model")
    assert asset.status_code == 200, asset.text
    asset_id = asset.json()["id"]
    version = create_version(asset_id)
    assert version.status_code == 200, version.text
    version_id = version.json()["id"]
    uploaded = upload_version(asset_id, version_id)
    assert uploaded.status_code == 200, uploaded.text
    activated = admin_client.post(
        f"/api/v1/admin/models/{asset_id}/versions/{version_id}/activate",
        headers=admin_headers(),
    )
    assert activated.status_code == 200, activated.text

    object_key = uploaded.json()["storage_key"]
    original = storage.public_objects[object_key]
    storage.public_objects[object_key] = b"x" * len(original)

    response = admin_client.get(
        "/api/v1/admin/storage/reconciliation",
        headers=admin_headers(),
    )

    assert response.status_code == 200, response.text
    report = response.json()
    assert report["checksum_mismatch_private"] == []
    assert report["checksum_mismatch_public"] == [object_key]
    assert report["size_mismatch_private"] == []
    assert report["size_mismatch_public"] == []
    assert report["missing_private"] == []
    assert report["missing_public"] == []
    assert storage.objects[object_key] == original


def test_storage_reconciliation_endpoint_is_private_and_read_only():
    class InventoryStorage(FakeStorage):
        def __init__(self):
            super().__init__()
            self.inventory_calls = []

        def list_bucket_objects(self, *, public=False, page_size=1000):
            self.inventory_calls.append(public)
            if public:
                return [{"name": "models/active.glb", "size": 10}]
            return [{"name": "models/active.glb", "size": 10},
                    {"name": "models/orphan.glb", "size": 20}]

    assert admin_client.get("/api/v1/admin/storage/reconciliation").status_code == 401
    storage = InventoryStorage()
    admin_app.state.object_storage = storage

    response = admin_client.get(
        "/api/v1/admin/storage/reconciliation",
        headers=admin_headers(),
    )

    assert response.status_code == 200, response.text
    assert response.json()["mode"] == "read-only"
    assert response.json()["private_object_count"] == 2
    assert response.json()["public_object_count"] == 1
    assert response.json()["orphan_private"] == [
        "models/active.glb", "models/orphan.glb"
    ]
    assert response.json()["orphan_public"] == ["models/active.glb"]
    assert storage.inventory_calls == [False, True]
    assert storage.objects == {}
    assert storage.public_objects == {}


def test_admin_creates_model_without_client_controlled_file_metadata():
    response = create_asset("PlayDate Console")
    assert response.status_code == 200, response.text
    data = response.json()
    assert data["slug"] == "playdate-console"
    assert data["file_url"] == ""
    assert data["processing_status"] == "pending"
    assert data["size_bytes"] is None


def test_admin_cannot_supply_external_file_url_or_ready_status():
    response = admin_client.post(
        "/api/v1/admin/models",
        headers=admin_headers(),
        json={
            "name": "External Model",
            "file_url": "https://untrusted.example/model.glb",
            "processing_status": "ready",
        },
    )
    assert response.status_code == 422


def test_public_catalog_hides_model_until_upload_and_activation(monkeypatch):
    asset = create_asset("Catalog Model")
    asset_id = asset.json()["id"]
    assert "catalog-model" not in {item["slug"] for item in client.get("/api/v1/models").json()}

    version = create_version(asset_id)
    assert version.status_code == 200, version.text
    fake_storage = FakeStorage()
    admin_app.state.object_storage = fake_storage
    monkeypatch.setenv("OCI_PUBLIC_BASE_URL", "https://assets.example.test")
    uploaded = upload_version(asset_id, version.json()["id"])
    assert uploaded.status_code == 200, uploaded.text
    assert uploaded.json()["file_url"] == ""
    assert fake_storage.public_objects == {}
    assert version.json()["id"] is not None

    activated = admin_client.post(
        f"/api/v1/admin/models/{asset_id}/versions/{version.json()['id']}/activate",
        headers=admin_headers(),
    )
    assert activated.status_code == 200, activated.text
    assert activated.json()["file_url"] == "https://assets.example.test/" + uploaded.json()["storage_key"]
    assert fake_storage.public_objects[uploaded.json()["storage_key"]] == valid_glb()
    assert "catalog-model" in {item["slug"] for item in client.get("/api/v1/models").json()}


def test_activation_rejects_checksum_mismatch_and_cleans_public_object(monkeypatch):
    class CorruptPromotionStorage(FakeStorage):
        def publish_object(self, source_key, destination_key):
            metadata = super().publish_object(source_key, destination_key)
            metadata["sha256"] = "0" * 64
            return metadata

    asset = create_asset("Checksum Guard")
    asset_id = asset.json()["id"]
    version = create_version(asset_id)
    storage = CorruptPromotionStorage()
    admin_app.state.object_storage = storage
    monkeypatch.setenv("OCI_PUBLIC_BASE_URL", "https://assets.example.test")

    uploaded = upload_version(asset_id, version.json()["id"])
    assert uploaded.status_code == 200, uploaded.text
    assert storage.objects
    assert storage.public_objects == {}

    activation = admin_client.post(
        f"/api/v1/admin/models/{asset_id}/versions/{version.json()['id']}/activate",
        headers=admin_headers(),
    )
    assert activation.status_code == 502
    assert storage.public_objects == {}

    versions = admin_client.get(
        f"/api/v1/admin/models/{asset_id}/versions",
        headers=admin_headers(),
    )
    assert versions.status_code == 200
    assert versions.json()[0]["is_active"] is False
    assert versions.json()[0]["file_url"] == ""


def test_upload_rejects_invalid_glb_before_storage():
    asset = create_asset("Invalid Upload")
    version = create_version(asset.json()["id"])
    fake = FakeStorage()
    admin_app.state.object_storage = fake
    response = upload_version(asset.json()["id"], version.json()["id"], b"not a GLB")
    assert response.status_code == 422
    assert fake.objects == {}


def test_upload_requires_admin_authentication():
    response = admin_client.put(
        "/api/v1/admin/models/1/versions/1/upload",
        files={"file": ("model.glb", valid_glb(), "model/gltf-binary")},
    )
    assert response.status_code == 401


def test_model_versioning_requires_ready_upload_before_activation(monkeypatch):
    asset = create_asset("Versioned Model")
    asset_id = asset.json()["id"]
    first = create_version(asset_id)
    assert first.status_code == 200
    first_data = first.json()
    assert first_data["version_number"] == 1
    assert first_data["processing_status"] == "pending"
    assert first_data["file_url"] == ""

    rejected = admin_client.post(
        f"/api/v1/admin/models/{asset_id}/versions/{first_data['id']}/activate",
        headers=admin_headers(),
    )
    assert rejected.status_code == 409

    admin_app.state.object_storage = FakeStorage()
    monkeypatch.setenv("OCI_PUBLIC_BASE_URL", "https://assets.example.test")
    uploaded = upload_version(asset_id, first_data["id"])
    assert uploaded.status_code == 200, uploaded.text
    assert uploaded.json()["processing_status"] == "ready"
    assert uploaded.json()["file_url"] == ""
    assert uploaded.json()["size_bytes"] == len(valid_glb())
    assert len(uploaded.json()["checksum_sha256"]) == 64

    activated = admin_client.post(
        f"/api/v1/admin/models/{asset_id}/versions/{first_data['id']}/activate",
        headers=admin_headers(),
    )
    assert activated.status_code == 200
    assert activated.json()["is_active"] is True

    second = create_version(asset_id)
    assert second.status_code == 200
    assert second.json()["version_number"] == 2
    assert admin_client.post(
        f"/api/v1/admin/models/{asset_id}/versions/{second.json()['id']}/activate",
        headers=admin_headers(),
    ).status_code == 409

    # Upload and activate v2, then explicitly reactivate v1 as a rollback.
    second_upload = upload_version(asset_id, second.json()["id"])
    assert second_upload.status_code == 200, second_upload.text
    second_activation = admin_client.post(
        f"/api/v1/admin/models/{asset_id}/versions/{second.json()['id']}/activate",
        headers=admin_headers(),
    )
    assert second_activation.status_code == 200, second_activation.text
    assert second_activation.json()["is_active"] is True

    rollback = admin_client.post(
        f"/api/v1/admin/models/{asset_id}/versions/{first_data['id']}/activate",
        headers=admin_headers(),
    )
    assert rollback.status_code == 200, rollback.text
    assert rollback.json()["is_active"] is True
    assert rollback.json()["version_number"] == 1

    versions = admin_client.get(
        f"/api/v1/admin/models/{asset_id}/versions",
        headers=admin_headers(),
    )
    assert [item["version_number"] for item in versions.json()] == [2, 1]
    assert [item["is_active"] for item in versions.json()] == [False, True]


def test_model_with_versions_cannot_be_deleted_and_orphan_assets():
    asset = create_asset("Protected Model")
    asset_id = asset.json()["id"]
    version = create_version(asset_id)
    assert version.status_code == 200
    response = admin_client.delete(
        f"/api/v1/admin/models/{asset_id}",
        headers=admin_headers(),
    )
    assert response.status_code == 409



def test_upload_rejects_files_over_configured_limit(monkeypatch):
    asset = create_asset("Oversized Model")
    version = create_version(asset.json()["id"])
    admin_app.state.object_storage = FakeStorage()
    monkeypatch.setenv("OCI_PUBLIC_BASE_URL", "https://assets.example.test")
    monkeypatch.setenv("MAX_MODEL_UPLOAD_BYTES", "32")
    response = upload_version(asset.json()["id"], version.json()["id"])
    assert response.status_code == 413
    assert admin_app.state.object_storage.objects == {}




def test_upload_rejects_storage_size_mismatch_and_cleans_up(monkeypatch):
    class MismatchedStorage(FakeStorage):
        def __init__(self):
            super().__init__()
            self.deleted = []

        def head_object(self, object_key):
            return {"content_length": len(self.objects[object_key]) + 1}

        def delete_object(self, object_key):
            self.deleted.append(object_key)
            super().delete_object(object_key)

    asset = create_asset("Mismatched Storage Model")
    version = create_version(asset.json()["id"])
    fake = MismatchedStorage()
    admin_app.state.object_storage = fake
    monkeypatch.setenv("OCI_PUBLIC_BASE_URL", "https://assets.example.test")

    response = upload_version(asset.json()["id"], version.json()["id"])

    assert response.status_code == 502
    assert fake.objects == {}
    assert len(fake.deleted) >= 1
    versions = admin_client.get(
        f"/api/v1/admin/models/{asset.json()['id']}/versions",
        headers=admin_headers(),
    ).json()
    assert versions[0]["processing_status"] == "pending"
    assert versions[0]["file_url"] == ""


def test_upload_storage_failure_does_not_mark_version_ready(monkeypatch):
    class FailingStorage(FakeStorage):
        def upload_file(self, object_key, file_path, content_type):
            raise RuntimeError("simulated storage outage")

    asset = create_asset("Storage Failure Model")
    version = create_version(asset.json()["id"])
    admin_app.state.object_storage = FailingStorage()
    monkeypatch.setenv("OCI_PUBLIC_BASE_URL", "https://assets.example.test")

    response = upload_version(asset.json()["id"], version.json()["id"])

    assert response.status_code == 500
    versions = admin_client.get(
        f"/api/v1/admin/models/{asset.json()['id']}/versions",
        headers=admin_headers(),
    ).json()
    assert versions[0]["processing_status"] == "pending"
    assert versions[0]["file_url"] == ""



def test_upload_preserves_object_when_post_commit_refresh_fails(monkeypatch):
    from sqlalchemy.orm import Session as OrmSession
    from app import models

    asset = create_asset("Ambiguous Upload Commit")
    asset_id = asset.json()["id"]
    version = create_version(asset_id)
    storage = FakeStorage()
    admin_app.state.object_storage = storage
    monkeypatch.setenv("OCI_PUBLIC_BASE_URL", "https://assets.example.test")

    original_refresh = OrmSession.refresh

    def fail_version_refresh(self, instance, *args, **kwargs):
        if isinstance(instance, models.ModelAssetVersion):
            raise RuntimeError("simulated connection loss after commit")
        return original_refresh(self, instance, *args, **kwargs)

    monkeypatch.setattr(OrmSession, "refresh", fail_version_refresh)
    response = upload_version(asset_id, version.json()["id"])

    assert response.status_code == 500
    assert len(storage.objects) == 1
    versions = admin_client.get(
        f"/api/v1/admin/models/{asset_id}/versions",
        headers=admin_headers(),
    ).json()
    assert versions[0]["processing_status"] == "ready"
    assert versions[0]["storage_key"] in storage.objects



def test_upload_rejects_glb_buffer_with_excessive_binary_padding():
    invalid = make_glb(
        '{"asset":{"version":"2.0"},"buffers":[{"byteLength":4}]}',
        b"\x00" * 8,
    )
    asset = create_asset("Excessive GLB Padding")
    version = create_version(asset.json()["id"])
    fake = FakeStorage()
    admin_app.state.object_storage = fake
    response = upload_version(asset.json()["id"], version.json()["id"], invalid)
    assert response.status_code == 422
    assert fake.objects == {}


def test_upload_rejects_zero_length_glb_buffer():
    invalid = make_glb(
        '{"asset":{"version":"2.0"},"buffers":[{"byteLength":0}]}',
        b"\x00" * 4,
    )
    asset = create_asset("Zero Length GLB Buffer")
    version = create_version(asset.json()["id"])
    fake = FakeStorage()
    admin_app.state.object_storage = fake
    response = upload_version(asset.json()["id"], version.json()["id"], invalid)
    assert response.status_code == 422
    assert fake.objects == {}


def test_upload_rejects_boolean_glb_buffer_length():
    invalid = make_glb(
        '{"asset":{"version":"2.0"},"buffers":[{"byteLength":true}]}',
        b"\x00" * 4,
    )
    asset = create_asset("Boolean GLB Buffer Length")
    version = create_version(asset.json()["id"])
    fake = FakeStorage()
    admin_app.state.object_storage = fake
    response = upload_version(asset.json()["id"], version.json()["id"], invalid)
    assert response.status_code == 422
    assert fake.objects == {}


def test_upload_rejects_nested_external_glb_uri():
    document = b'{"asset":{"version":"2.0"},"extensions":{"EXT_example":{"uri":"https://evil.example/resource.bin"}}}'
    document += b" " * ((4 - len(document) % 4) % 4)
    total_length = 20 + len(document)
    invalid = (
        b"glTF"
        + (2).to_bytes(4, "little")
        + total_length.to_bytes(4, "little")
        + len(document).to_bytes(4, "little")
        + b"JSON"
        + document
    )
    asset = create_asset("Nested External Resource Model")
    version = create_version(asset.json()["id"])
    fake = FakeStorage()
    admin_app.state.object_storage = fake
    response = upload_version(asset.json()["id"], version.json()["id"], invalid)
    assert response.status_code == 422
    assert fake.objects == {}

def test_upload_rejects_external_glb_buffer_uri():
    document = b'{"asset":{"version":"2.0"},"buffers":[{"uri":"https://evil.example/file.bin"}]}'
    document += b" " * ((4 - len(document) % 4) % 4)
    total_length = 20 + len(document)
    invalid = (
        b"glTF"
        + (2).to_bytes(4, "little")
        + total_length.to_bytes(4, "little")
        + len(document).to_bytes(4, "little")
        + b"JSON"
        + document
    )
    asset = create_asset("External Resource Model")
    version = create_version(asset.json()["id"])
    fake = FakeStorage()
    admin_app.state.object_storage = fake
    response = upload_version(asset.json()["id"], version.json()["id"], invalid)
    assert response.status_code == 422
    assert fake.objects == {}


def test_admin_session_can_be_revoked_by_logout():
    login = admin_client.post("/api/v1/admin/token", data={"username": "portfolio-admin", "password": "test-password-strong"})
    assert login.status_code == 200
    headers = {"Authorization": f"Bearer {login.json()['access_token']}"}
    assert admin_client.get("/api/v1/admin/projects", headers=headers).status_code == 200
    assert admin_client.post("/api/v1/admin/logout", headers=headers).status_code == 200
    assert admin_client.get("/api/v1/admin/projects", headers=headers).status_code == 401


def test_admin_login_failure_is_audited_without_username():
    from app.db import SessionLocal
    from app.models import AdminAuditEvent
    response = admin_client.post("/api/v1/admin/token", data={"username": "not-the-admin", "password": "wrong-password"})
    assert response.status_code == 401
    db = SessionLocal()
    try:
        event = db.query(AdminAuditEvent).filter_by(event_type="admin.login", outcome="failure").order_by(AdminAuditEvent.id.desc()).first()
        assert event is not None and event.admin_subject is None
    finally:
        db.close()



def test_admin_token_is_backed_by_hashed_persisted_session():
    import jwt
    from app.auth import admin_settings
    from app.db import SessionLocal
    from app.models import AdminSession
    login = admin_client.post("/api/v1/admin/token",
        data={"username": "portfolio-admin", "password": "test-password-strong"})
    assert login.status_code == 200
    token = login.json()["access_token"]
    claims = jwt.decode(token, admin_settings.jwt_secret, algorithms=["HS256"])
    digest = hashlib.sha256(claims["jti"].encode("utf-8")).hexdigest()
    db = SessionLocal()
    try:
        session = db.query(AdminSession).filter_by(jti_digest=digest).one()
        assert session.admin_subject == "portfolio-admin"
        assert claims["jti"] not in session.jti_digest
        assert session.revoked_at is None
    finally:
        db.close()


def test_admin_rejects_unapproved_jwt_algorithm():
    import jwt
    from app.auth import admin_settings
    login = admin_client.post("/api/v1/admin/token",
        data={"username": "portfolio-admin", "password": "test-password-strong"})
    assert login.status_code == 200
    claims = jwt.decode(login.json()["access_token"], admin_settings.jwt_secret, algorithms=["HS256"])
    token = jwt.encode(claims, key="", algorithm="none")
    response = admin_client.get("/api/v1/admin/projects",
        headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 401


def test_admin_rejects_tampered_session_token():
    login = admin_client.post("/api/v1/admin/token",
        data={"username": "portfolio-admin", "password": "test-password-strong"})
    assert login.status_code == 200
    token = login.json()["access_token"]
    header, payload, signature = token.split(".")
    signature = ("a" if signature[0] != "a" else "b") + signature[1:]
    tampered = ".".join((header, payload, signature))
    response = admin_client.get("/api/v1/admin/projects",
        headers={"Authorization": f"Bearer {tampered}"})
    assert response.status_code == 401


def test_admin_mutations_write_transactional_audit_events():
    from app.db import SessionLocal
    from app.models import AdminAuditEvent

    project = admin_client.post(
        "/api/v1/admin/projects",
        headers=admin_headers(),
        json={"slug": "audit-project", "title": "Audit Project"},
    )
    assert project.status_code == 200, project.text
    project_id = project.json()["id"]

    updated = admin_client.put(
        f"/api/v1/admin/projects/{project_id}",
        headers=admin_headers(),
        json={"slug": "audit-project", "title": "Updated Audit Project"},
    )
    assert updated.status_code == 200, updated.text

    asset = create_asset("Audit Model")
    assert asset.status_code == 200, asset.text
    version = create_version(asset.json()["id"])
    assert version.status_code == 200, version.text

    db = SessionLocal()
    try:
        events = db.query(AdminAuditEvent).filter(
            AdminAuditEvent.entity_id.in_([project_id, asset.json()["id"], version.json()["id"]])
        ).all()
        pairs = {(event.event_type, event.entity_type, event.entity_id) for event in events}
        assert ("project.create", "project", project_id) in pairs
        assert ("project.update", "project", project_id) in pairs
        assert ("model.create", "model_asset", asset.json()["id"]) in pairs
        assert ("model.version.create", "model_asset_version", version.json()["id"]) in pairs
        assert all(event.admin_subject == "portfolio-admin" for event in events)
        assert all(event.session_id is not None for event in events)
        assert all(event.outcome == "success" for event in events)
    finally:
        db.close()


def _install_test_admin_mfa(monkeypatch):
    import pyotp
    from datetime import datetime, timezone
    from cryptography.fernet import Fernet
    from app.admin_core import admin_settings
    from app.db import SessionLocal
    from app.mfa import encrypt_totp_secret, generate_recovery_codes, recovery_code_digest, generate_totp_secret
    from app.models import AdminMfaCredential, AdminMfaRecoveryCode

    key = Fernet.generate_key().decode("ascii")
    pepper = "test-recovery-pepper-" + __import__("secrets").token_hex(24)
    monkeypatch.setattr(admin_settings, "admin_mfa_required", True)
    monkeypatch.setattr(admin_settings, "admin_mfa_encryption_key", key)
    monkeypatch.setattr(admin_settings, "admin_mfa_recovery_pepper", pepper)
    secret = generate_totp_secret()
    codes = generate_recovery_codes()
    db = SessionLocal()
    try:
        old = db.query(AdminMfaCredential).filter_by(admin_subject="portfolio-admin").first()
        if old:
            db.query(AdminMfaRecoveryCode).filter_by(credential_id=old.id).delete()
            db.delete(old)
            db.commit()
        now = datetime.now(timezone.utc)
        credential = AdminMfaCredential(
            admin_subject="portfolio-admin",
            encrypted_secret=encrypt_totp_secret(secret, key),
            enabled=True,
            last_totp_step=None,
            created_at=now,
            enabled_at=now,
            updated_at=now,
        )
        db.add(credential)
        db.flush()
        for code in codes:
            db.add(AdminMfaRecoveryCode(
                credential_id=credential.id,
                code_digest=recovery_code_digest(code, pepper),
                created_at=now,
            ))
        db.commit()
        return secret, codes
    finally:
        db.close()


def _remove_test_admin_mfa():
    from app.db import SessionLocal
    from app.models import AdminMfaCredential, AdminMfaRecoveryCode
    db = SessionLocal()
    try:
        credential = db.query(AdminMfaCredential).filter_by(admin_subject="portfolio-admin").first()
        if credential:
            db.query(AdminMfaRecoveryCode).filter_by(credential_id=credential.id).delete()
            db.delete(credential)
            db.commit()
    finally:
        db.close()


def test_admin_mfa_required_rejects_password_only_and_invalid_totp(monkeypatch):
    from app.admin_core import admin_settings
    _install_test_admin_mfa(monkeypatch)
    try:
        password_only = admin_client.post(
            "/api/v1/admin/token",
            data={"username": "portfolio-admin", "password": "test-password-strong"},
        )
        assert password_only.status_code == 401
        invalid = admin_client.post(
            "/api/v1/admin/token",
            data={"username": "portfolio-admin", "password": "test-password-strong", "totp_code": "123456"},
        )
        assert invalid.status_code == 401
    finally:
        _remove_test_admin_mfa()


def test_admin_mfa_accepts_totp_once_and_rejects_replay(monkeypatch):
    import pyotp
    from app.db import SessionLocal
    from app.models import AdminSession
    secret, _ = _install_test_admin_mfa(monkeypatch)
    try:
        before = None
        db = SessionLocal()
        try:
            before = db.query(AdminSession).count()
        finally:
            db.close()
        code = pyotp.TOTP(secret).now()
        first = admin_client.post(
            "/api/v1/admin/token",
            data={"username": "portfolio-admin", "password": "test-password-strong", "totp_code": code},
        )
        assert first.status_code == 200, first.text
        replay = admin_client.post(
            "/api/v1/admin/token",
            data={"username": "portfolio-admin", "password": "test-password-strong", "totp_code": code},
        )
        assert replay.status_code == 401
        db = SessionLocal()
        try:
            assert db.query(AdminSession).count() == before + 1
        finally:
            db.close()
    finally:
        _remove_test_admin_mfa()


def test_admin_mfa_recovery_code_is_consumed_once(monkeypatch):
    _, codes = _install_test_admin_mfa(monkeypatch)
    try:
        payload = {
            "username": "portfolio-admin",
            "password": "test-password-strong",
            "recovery_code": codes[0],
        }
        first = admin_client.post("/api/v1/admin/token", data=payload)
        assert first.status_code == 200, first.text
        replay = admin_client.post("/api/v1/admin/token", data=payload)
        assert replay.status_code == 401
    finally:
        _remove_test_admin_mfa()


def test_admin_mfa_requires_exactly_one_second_factor(monkeypatch):
    import pyotp
    secret, codes = _install_test_admin_mfa(monkeypatch)
    try:
        response = admin_client.post(
            "/api/v1/admin/token",
            data={
                "username": "portfolio-admin",
                "password": "test-password-strong",
                "totp_code": pyotp.TOTP(secret).now(),
                "recovery_code": codes[0],
            },
        )
        assert response.status_code == 401
    finally:
        _remove_test_admin_mfa()


def test_public_api_has_no_mfa_or_admin_login_route():
    assert client.post(
        "/api/v1/admin/token",
        data={"username": "portfolio-admin", "password": "test-password-strong", "totp_code": "123456"},
    ).status_code == 404


@pytest.mark.skipif(
    not os.environ.get("DATABASE_URL", "").startswith("postgresql"),
    reason="Concurrent MFA consumption is verified by the PostgreSQL integration job",
)
def test_admin_mfa_recovery_code_is_consumed_once_under_concurrent_requests(monkeypatch):
    from concurrent.futures import ThreadPoolExecutor
    from fastapi.testclient import TestClient

    _, codes = _install_test_admin_mfa(monkeypatch)
    payload = {
        "username": "portfolio-admin",
        "password": "test-password-strong",
        "recovery_code": codes[0],
    }

    def attempt_login():
        with TestClient(admin_app) as concurrent_client:
            return concurrent_client.post("/api/v1/admin/token", data=payload).status_code

    try:
        with ThreadPoolExecutor(max_workers=2) as executor:
            statuses = list(executor.map(lambda _: attempt_login(), range(2)))
        assert sorted(statuses) == [200, 401]
    finally:
        _remove_test_admin_mfa()


@pytest.mark.skipif(
    not os.environ.get("DATABASE_URL", "").startswith("postgresql"),
    reason="Concurrent MFA consumption is verified by the PostgreSQL integration job",
)
def test_admin_totp_step_is_consumed_once_under_concurrent_requests(monkeypatch):
    import pyotp
    from concurrent.futures import ThreadPoolExecutor
    from fastapi.testclient import TestClient

    secret, _ = _install_test_admin_mfa(monkeypatch)
    payload = {
        "username": "portfolio-admin",
        "password": "test-password-strong",
        "totp_code": pyotp.TOTP(secret).now(),
    }

    def attempt_login():
        with TestClient(admin_app) as concurrent_client:
            return concurrent_client.post("/api/v1/admin/token", data=payload).status_code

    try:
        with ThreadPoolExecutor(max_workers=2) as executor:
            statuses = list(executor.map(lambda _: attempt_login(), range(2)))
        assert sorted(statuses) == [200, 401]
    finally:
        _remove_test_admin_mfa()


def test_admin_mfa_provisioning_is_pending_until_authenticator_proof(monkeypatch, tmp_path):
    import json
    import pyotp
    from cryptography.fernet import Fernet
    from app.admin_core import admin_settings
    from app.db import SessionLocal
    from app.models import AdminAuditEvent, AdminMfaCredential, AdminMfaRecoveryCode
    from app.provision_mfa import _activate, _provision

    monkeypatch.setattr(admin_settings, "admin_mfa_encryption_key", Fernet.generate_key().decode("ascii"))
    monkeypatch.setattr(admin_settings, "admin_mfa_recovery_pepper", "test-provision-pepper-" + __import__("secrets").token_hex(20))
    db = SessionLocal()
    output = tmp_path / "admin-mfa-bootstrap.json"
    try:
        existing = db.query(AdminMfaCredential).filter_by(admin_subject="portfolio-admin").first()
        if existing:
            db.query(AdminMfaRecoveryCode).filter_by(credential_id=existing.id).delete()
            db.delete(existing)
            db.commit()

        assert _provision(db, output) == 0
        assert output.stat().st_mode & 0o777 == 0o600
        material = json.loads(output.read_text(encoding="utf-8"))
        credential = db.query(AdminMfaCredential).filter_by(admin_subject="portfolio-admin").one()
        assert credential.enabled is False
        assert credential.enabled_at is None
        assert credential.encrypted_secret != material["totp_secret"]
        stored_recovery_digests = {item.code_digest for item in db.query(AdminMfaRecoveryCode).filter_by(credential_id=credential.id).all()}
        assert len(stored_recovery_digests) == 10
        assert not stored_recovery_digests.intersection(material["recovery_codes"])

        # A pre-existing password-only session must be revoked at MFA activation.
        pre_mfa_login = admin_client.post(
            "/api/v1/admin/token",
            data={"username": "portfolio-admin", "password": "test-password-strong"},
        )
        assert pre_mfa_login.status_code == 200, pre_mfa_login.text
        old_session_headers = {"Authorization": f"Bearer {pre_mfa_login.json()['access_token']}"}

        code = pyotp.TOTP(material["totp_secret"]).now()
        assert _activate(db, code) == 0
        db.refresh(credential)
        assert credential.enabled is True
        assert credential.enabled_at is not None
        assert credential.last_totp_step is not None
        # The proof used to activate MFA is consumed and cannot immediately log in.
        activation_code_replay = admin_client.post(
            "/api/v1/admin/token",
            data={
                "username": "portfolio-admin",
                "password": "test-password-strong",
                "totp_code": code,
            },
        )
        assert activation_code_replay.status_code == 401
        assert admin_client.get("/api/v1/admin/projects", headers=old_session_headers).status_code == 401
        activation_event = db.query(AdminAuditEvent).filter_by(event_type="admin.mfa.activate", admin_subject="portfolio-admin", outcome="success").order_by(AdminAuditEvent.id.desc()).first()
        assert activation_event is not None
    finally:
        db.rollback()
        credential = db.query(AdminMfaCredential).filter_by(admin_subject="portfolio-admin").first()
        if credential:
            db.query(AdminMfaRecoveryCode).filter_by(credential_id=credential.id).delete()
            db.delete(credential)
            db.commit()
        db.close()


def test_admin_mfa_provisioning_never_deletes_existing_output(monkeypatch, tmp_path):
    from cryptography.fernet import Fernet
    from app.admin_core import admin_settings
    from app.db import SessionLocal
    from app.models import AdminMfaCredential
    from app.provision_mfa import _provision

    monkeypatch.setattr(admin_settings, "admin_mfa_encryption_key", Fernet.generate_key().decode("ascii"))
    monkeypatch.setattr(admin_settings, "admin_mfa_recovery_pepper", "test-provision-pepper-" + __import__("secrets").token_hex(20))
    output = tmp_path / "existing.json"
    output.write_text("keep-existing-content", encoding="utf-8")
    db = SessionLocal()
    try:
        with pytest.raises(FileExistsError):
            _provision(db, output)
        assert output.read_text(encoding="utf-8") == "keep-existing-content"
        assert db.query(AdminMfaCredential).filter_by(admin_subject="portfolio-admin").first() is None
    finally:
        db.rollback()
        db.close()


def test_production_mfa_requirement_fails_closed_without_provisioned_credential(monkeypatch):
    from app.admin_core import admin_settings
    from app.db import SessionLocal
    from app.models import AdminMfaCredential, AdminMfaRecoveryCode, AdminSession

    monkeypatch.setattr(admin_settings, "admin_mfa_required", True)
    db = SessionLocal()
    try:
        credential = db.query(AdminMfaCredential).filter_by(admin_subject="portfolio-admin").first()
        if credential:
            db.query(AdminMfaRecoveryCode).filter_by(credential_id=credential.id).delete()
            db.delete(credential)
            db.commit()
        before = db.query(AdminSession).count()
    finally:
        db.close()

    response = admin_client.post(
        "/api/v1/admin/token",
        data={"username": "portfolio-admin", "password": "test-password-strong"},
    )
    assert response.status_code == 401
    db = SessionLocal()
    try:
        assert db.query(AdminSession).count() == before
    finally:
        db.close()


def test_admin_mfa_decryption_failure_fails_closed_without_session(monkeypatch):
    import pyotp
    from cryptography.fernet import Fernet
    from app.admin_core import admin_settings
    from app.db import SessionLocal
    from app.models import AdminSession

    secret, _ = _install_test_admin_mfa(monkeypatch)
    monkeypatch.setattr(admin_settings, "admin_mfa_encryption_key", Fernet.generate_key().decode("ascii"))
    db = SessionLocal()
    try:
        before = db.query(AdminSession).count()
    finally:
        db.close()
    try:
        response = admin_client.post(
            "/api/v1/admin/token",
            data={
                "username": "portfolio-admin",
                "password": "test-password-strong",
                "totp_code": pyotp.TOTP(secret).now(),
            },
        )
        assert response.status_code == 401
        db = SessionLocal()
        try:
            assert db.query(AdminSession).count() == before
        finally:
            db.close()
    finally:
        _remove_test_admin_mfa()


def test_admin_mfa_factor_and_session_roll_back_if_login_audit_fails(monkeypatch):
    import hashlib
    import pyotp
    import secrets
    from datetime import datetime, timedelta, timezone
    from fastapi.testclient import TestClient
    from app import admin_main
    from app.db import SessionLocal
    from app.models import AdminAuditEvent, AdminMfaCredential, AdminSession

    secret, _ = _install_test_admin_mfa(monkeypatch)
    db = SessionLocal()
    try:
        credential = db.query(AdminMfaCredential).filter_by(admin_subject="portfolio-admin").one()
        assert credential.last_totp_step is None
        sessions_before = db.query(AdminSession).count()
        success_audits_before = db.query(AdminAuditEvent).filter_by(event_type="admin.login", outcome="success").count()
    finally:
        db.close()

    def fail_after_session_and_audit(username, db):
        now = datetime.now(timezone.utc)
        expires = now + timedelta(minutes=20)
        jti = secrets.token_urlsafe(32)
        session = AdminSession(
            jti_digest=hashlib.sha256(jti.encode("utf-8")).hexdigest(),
            admin_subject=username,
            created_at=now,
            expires_at=expires,
            last_seen_at=now,
            revoked_at=None,
        )
        db.add(session)
        db.flush()
        db.add(AdminAuditEvent(
            event_type="admin.login",
            admin_subject=username,
            session_id=session.id,
            outcome="success",
            created_at=now,
        ))
        raise RuntimeError("simulated login audit transaction failure")

    monkeypatch.setattr(admin_main, "create_token", fail_after_session_and_audit)
    try:
        with TestClient(admin_app, raise_server_exceptions=False) as failing_client:
            response = failing_client.post(
                "/api/v1/admin/token",
                data={
                    "username": "portfolio-admin",
                    "password": "test-password-strong",
                    "totp_code": pyotp.TOTP(secret).now(),
                },
            )
        assert response.status_code == 500
        db = SessionLocal()
        try:
            credential = db.query(AdminMfaCredential).filter_by(admin_subject="portfolio-admin").one()
            assert credential.last_totp_step is None
            assert db.query(AdminSession).count() == sessions_before
            assert db.query(AdminAuditEvent).filter_by(event_type="admin.login", outcome="success").count() == success_audits_before
        finally:
            db.close()
    finally:
        _remove_test_admin_mfa()


def test_admin_mfa_recovery_codes_rotate_only_after_fresh_totp_proof(monkeypatch, tmp_path):
    import json
    from app.admin_core import admin_settings
    from app.db import SessionLocal
    from app.models import AdminAuditEvent, AdminMfaCredential, AdminMfaRecoveryCode
    from app.mfa import recovery_code_digest
    from app.provision_mfa import _rotate_recovery_codes

    _, old_codes = _install_test_admin_mfa(monkeypatch)
    output = tmp_path / "rotated-recovery-codes.json"
    db = SessionLocal()
    try:
        credential = db.query(AdminMfaCredential).filter_by(admin_subject="portfolio-admin").one()
        previous_step = credential.last_totp_step
        import app.provision_mfa as provision_mfa
        monkeypatch.setattr(provision_mfa, "verify_totp", lambda *_args, **_kwargs: None)
        with pytest.raises(RuntimeError, match="Fresh authenticator proof rejected"):
            _rotate_recovery_codes(db, output, "000000")
        assert not output.exists()
        assert db.query(AdminMfaRecoveryCode).filter_by(credential_id=credential.id).count() == 10
        monkeypatch.setattr(provision_mfa, "verify_totp", lambda *_args, **_kwargs: (previous_step or 0) + 1)
        assert _rotate_recovery_codes(db, output, "123456") == 0
        material = json.loads(output.read_text(encoding="utf-8"))
        assert output.stat().st_mode & 0o777 == 0o600
        assert len(material["recovery_codes"]) == 10
        assert not set(old_codes).intersection(material["recovery_codes"])
        stored = db.query(AdminMfaRecoveryCode).filter_by(credential_id=credential.id).all()
        assert len(stored) == 10
        assert all(item.consumed_at is None for item in stored)
        old_digests = {recovery_code_digest(code, admin_settings.admin_mfa_recovery_pepper) for code in old_codes}
        assert {item.code_digest for item in stored}.isdisjoint(old_digests)
        event = db.query(AdminAuditEvent).filter_by(
            event_type="admin.mfa.recovery_codes.rotate",
            admin_subject="portfolio-admin",
            outcome="success",
        ).order_by(AdminAuditEvent.id.desc()).first()
        assert event is not None
    finally:
        db.rollback()
        _remove_test_admin_mfa()
        db.close()


def test_upload_rejects_glb_over_configured_complexity_budget(monkeypatch):
    global _admin_token
    _admin_token = None
    asset = create_asset(f"Complexity Budget {uuid.uuid4().hex[:8]}")
    version = create_version(asset.json()["id"])
    fake = FakeStorage()
    admin_app.state.object_storage = fake
    monkeypatch.setenv("MAX_MODEL_NODES", "1")
    document = {
        "asset": {"version": "2.0"},
        "nodes": [{}, {}],
    }
    response = upload_version(
        asset.json()["id"],
        version.json()["id"],
        make_glb(json.dumps(document)),
    )
    assert response.status_code == 413
    assert response.json()["detail"] == "Modelo excede o limite estrutural: nodes"
    assert fake.objects == {}


def test_upload_rejects_invalid_glb_complexity_collection():
    global _admin_token
    _admin_token = None
    asset = create_asset(f"Invalid Complexity Collection {uuid.uuid4().hex[:8]}")
    version = create_version(asset.json()["id"])
    fake = FakeStorage()
    admin_app.state.object_storage = fake
    document = {"asset": {"version": "2.0"}, "nodes": {}}
    response = upload_version(
        asset.json()["id"],
        version.json()["id"],
        make_glb(json.dumps(document)),
    )
    assert response.status_code == 422
    assert fake.objects == {}


def test_upload_rejects_buffer_view_outside_embedded_buffer():
    global _admin_token
    _admin_token = None
    asset = create_asset(f"Out of Bounds Buffer View {uuid.uuid4().hex[:8]}")
    version = create_version(asset.json()["id"])
    fake = FakeStorage()
    admin_app.state.object_storage = fake
    document = {
        "asset": {"version": "2.0"},
        "buffers": [{"byteLength": 4}],
        "bufferViews": [{"buffer": 0, "byteOffset": 4, "byteLength": 4}],
    }
    response = upload_version(
        asset.json()["id"],
        version.json()["id"],
        make_glb(json.dumps(document), b"\\x00\\x00\\x00\\x00"),
    )
    assert response.status_code == 422
    assert response.json()["detail"] == "Estrutura interna do GLB inválida"
    assert fake.objects == {}


def test_upload_rejects_accessor_reference_to_missing_buffer_view():
    global _admin_token
    _admin_token = None
    asset = create_asset(f"Missing Buffer View {uuid.uuid4().hex[:8]}")
    version = create_version(asset.json()["id"])
    fake = FakeStorage()
    admin_app.state.object_storage = fake
    document = {
        "asset": {"version": "2.0"},
        "buffers": [{"byteLength": 4}],
        "accessors": [{"bufferView": 1, "byteOffset": 0, "count": 1, "componentType": 5126, "type": "SCALAR"}],
    }
    response = upload_version(
        asset.json()["id"],
        version.json()["id"],
        make_glb(json.dumps(document), b"\\x00\\x00\\x00\\x00"),
    )
    assert response.status_code == 422
    assert fake.objects == {}


def test_upload_rejects_accessor_data_exceeding_buffer_view_range():
    global _admin_token
    _admin_token = None
    asset = create_asset(f"Accessor Range Overflow {uuid.uuid4().hex[:8]}")
    version = create_version(asset.json()["id"])
    fake = FakeStorage()
    admin_app.state.object_storage = fake
    document = {
        "asset": {"version": "2.0"},
        "buffers": [{"byteLength": 8}],
        "bufferViews": [{"buffer": 0, "byteOffset": 0, "byteLength": 4}],
        "accessors": [{
            "bufferView": 0,
            "byteOffset": 0,
            "count": 2,
            "componentType": 5126,
            "type": "SCALAR",
        }],
    }
    response = upload_version(
        asset.json()["id"],
        version.json()["id"],
        make_glb(json.dumps(document), b"\x00" * 8),
    )
    assert response.status_code == 422
    assert response.json()["detail"] == "Estrutura interna do GLB inválida"
    assert fake.objects == {}


def test_upload_rejects_misaligned_small_component_matrix_accessor():
    global _admin_token
    _admin_token = None
    asset = create_asset(f"Misaligned Matrix Accessor {uuid.uuid4().hex[:8]}")
    version = create_version(asset.json()["id"])
    fake = FakeStorage()
    admin_app.state.object_storage = fake
    document = {
        "asset": {"version": "2.0"},
        "buffers": [{"byteLength": 16}],
        "bufferViews": [{"buffer": 0, "byteOffset": 0, "byteLength": 13}],
        "accessors": [{
            "bufferView": 0,
            "byteOffset": 1,
            "count": 1,
            "componentType": 5121,
            "type": "MAT3",
        }],
    }
    response = upload_version(
        asset.json()["id"],
        version.json()["id"],
        make_glb(json.dumps(document), b"\x00" * 16),
    )
    assert response.status_code == 422
    assert response.json()["detail"] == "Estrutura interna do GLB inválida"
    assert fake.objects == {}


def test_upload_accepts_padded_small_component_matrix_accessor():
    global _admin_token
    _admin_token = None
    asset = create_asset(f"Padded Matrix Accessor {uuid.uuid4().hex[:8]}")
    version = create_version(asset.json()["id"])
    fake = FakeStorage()
    admin_app.state.object_storage = fake
    document = {
        "asset": {"version": "2.0"},
        "buffers": [{"byteLength": 12}],
        "bufferViews": [{"buffer": 0, "byteOffset": 0, "byteLength": 12}],
        "accessors": [{
            "bufferView": 0,
            "byteOffset": 0,
            "count": 1,
            "componentType": 5121,
            "type": "MAT3",
        }],
    }
    response = upload_version(
        asset.json()["id"],
        version.json()["id"],
        make_glb(json.dumps(document), b"\x00" * 12),
    )
    assert response.status_code == 200, response.text
    assert fake.objects



def test_admin_security_lists_passkeys_and_sessions():
    headers = admin_headers()
    passkeys = admin_client.get("/api/v1/admin/passkeys", headers=headers)
    assert passkeys.status_code == 200, passkeys.text
    assert isinstance(passkeys.json(), list)
    sessions = admin_client.get("/api/v1/admin/sessions", headers=headers)
    assert sessions.status_code == 200, sessions.text
    assert isinstance(sessions.json(), list)
    current = next((item for item in sessions.json() if item["is_current"]), None)
    assert current is not None
    assert current["auth_method"] == "password_totp"
    assert "testclient" in current["user_agent"].lower()


def test_admin_security_routes_are_private_and_public_api_does_not_expose_them():
    assert admin_client.get("/api/v1/admin/passkeys").status_code == 401
    assert admin_client.get("/api/v1/admin/sessions").status_code == 401
    assert client.get("/api/v1/admin/passkeys").status_code == 404
    assert client.get("/api/v1/admin/sessions").status_code == 404


def test_passkey_authentication_options_do_not_enumerate_registered_credentials():
    from app.admin_core import admin_settings
    from app.models import AdminWebAuthnChallenge

    original = admin_settings.cors_origins
    try:
        admin_settings.cors_origins = "https://admin.example.test"
        response = admin_client.post("/api/v1/admin/passkeys/authentication/options")
        assert response.status_code == 200, response.text
        options = response.json()["options"]
        assert options["rpId"] == "admin.example.test"
        assert options["userVerification"] == "required"
        assert "allowCredentials" not in options or options["allowCredentials"] == []
        with SessionLocal() as db:
            challenge = db.query(AdminWebAuthnChallenge).filter_by(
                purpose="authentication", consumed_at=None
            ).one()
            assert challenge.expires_at > challenge.created_at
    finally:
        admin_settings.cors_origins = original


def test_webauthn_challenge_is_scoped_and_consumed_once():
    from datetime import datetime, timedelta, timezone
    import hashlib
    import secrets
    from fastapi import HTTPException
    from app.passkeys import _consume_challenge
    from app.models import AdminWebAuthnChallenge

    challenge = secrets.token_bytes(32)
    now = datetime.now(timezone.utc)
    with SessionLocal() as db:
        db.add(AdminWebAuthnChallenge(
            challenge_digest=hashlib.sha256(challenge).hexdigest(),
            purpose="authentication",
            admin_subject=None,
            created_at=now,
            expires_at=now + timedelta(minutes=5),
            consumed_at=None,
        ))
        db.commit()
        _consume_challenge(db, challenge, "authentication", None, now)
        with pytest.raises(HTTPException) as error:
            _consume_challenge(db, challenge, "authentication", None, now)
        assert error.value.status_code == 401


def test_webauthn_relying_party_rejects_ambiguous_origin_configuration():
    from fastapi import HTTPException
    from app.admin_core import admin_settings
    from app.passkeys import _webauthn_relying_party

    original = admin_settings.cors_origins
    try:
        admin_settings.cors_origins = "https://admin.example.test,https://preview.example.test"
        with pytest.raises(HTTPException) as error:
            _webauthn_relying_party()
        assert error.value.status_code == 503
    finally:
        admin_settings.cors_origins = original


@pytest.mark.parametrize("role", ["cover", "gallery"])
def test_admin_project_media_upload_persists_and_links_image(role, monkeypatch):
    import app.admin_main as admin_main

    slug = f"media-upload-{uuid.uuid4().hex[:8]}"
    created = admin_client.post(
        "/api/v1/admin/projects",
        headers=admin_headers(),
        json={"slug": slug, "title": "Media upload integration", "description": "Upload integration test."},
    )
    assert created.status_code == 200, created.text
    with SessionLocal() as db:
        project = db.query(models.Project).filter_by(id=created.json()["id"]).first()
        project.published = True
        db.commit()

    storage = FakeStorage()
    previous_storage = getattr(admin_app.state, "object_storage", None)
    admin_app.state.object_storage = storage
    monkeypatch.setenv("OCI_PUBLIC_BASE_URL", "https://cdn.example.test")
    payload = b"\x89PNG\r\n\x1a\n" + b"test-image-payload"
    try:
        response = admin_client.post(
            f"/api/v1/admin/projects/{created.json()['id']}/media",
            headers=admin_headers(),
            data={"role": role, "alt": "Imagem de teste", "kind": "render"},
            files={"file": ("photo.png", payload, "image/png")},
        )
    finally:
        if previous_storage is None:
            delattr(admin_app.state, "object_storage")
        else:
            admin_app.state.object_storage = previous_storage

    assert response.status_code == 200, response.text
    result = response.json()
    project = result["project"]
    assert result["role"] == role
    assert result["size_bytes"] == len(payload)
    assert result["sha256"] == hashlib.sha256(payload).hexdigest()
    assert project["image_url"].startswith("https://cdn.example.test/projects/") if role == "cover" else True
    if role == "cover":
        assert project["image_alt"] == "Imagem de teste"
    else:
        assert project["gallery"][-1] == {
            "src": result["url"],
            "alt": "Imagem de teste",
            "kind": "render",
        }
    assert result["url"].endswith(".png")
    assert len(storage.public_objects) == 1
    assert storage.objects == {}


@pytest.mark.parametrize(
    ("media_type", "filename", "payload", "expected_type"),
    [
        ("video", "demo.mp4", bytes.fromhex("000000186674797069736f6d64656d6f"), "video/mp4"),
        ("video", "demo.webm", bytes.fromhex("1a45dfa37765626d2d64656d6f"), "video/webm"),
        ("document", "guide.pdf", b"%PDF-1.7 demo-pdf", "application/pdf"),
        ("archive", "materials.zip", bytes.fromhex("504b030464656d6f2d7a6970"), "application/zip"),
    ],
)
def test_project_asset_upload_is_private_until_explicit_publish(media_type, filename, payload, expected_type, monkeypatch):
    slug = f"project-assets-{uuid.uuid4().hex[:8]}"
    created = admin_client.post("/api/v1/admin/projects", headers=admin_headers(),
        json={"slug": slug, "title": "Project assets", "description": "Asset upload test."})
    assert created.status_code == 200, created.text
    storage = FakeStorage()
    previous_storage = getattr(admin_app.state, "object_storage", None)
    admin_app.state.object_storage = storage
    monkeypatch.setenv("OCI_PUBLIC_BASE_URL", "https://cdn.example.test")
    try:
        response = admin_client.post(f"/api/v1/admin/projects/{created.json()['id']}/assets",
            headers=admin_headers(), data={"media_type": media_type, "role": "attachment", "title": "Arquivo de teste"},
            files={"file": (filename, payload, expected_type)})
        assert response.status_code == 200, response.text
        asset = response.json()
        assert asset["status"] == "ready" and asset["public_url"] is None
        assert asset["content_type"] == expected_type
        assert asset["checksum_sha256"] == hashlib.sha256(payload).hexdigest()
        assert not storage.public_objects
        assert len(storage.objects) == 1
        object_key = next(iter(storage.objects))
        with SessionLocal() as db:
            project = db.query(models.Project).filter_by(id=created.json()["id"]).first()
            project.published = True
            db.commit()
        publish = admin_client.post(f"/api/v1/admin/projects/{created.json()['id']}/assets/{asset['id']}/publish", headers=admin_headers())
        assert publish.status_code == 200, publish.text
        assert publish.json()["status"] == "published"
        assert publish.json()["public_url"].startswith("https://")
        assert object_key in storage.public_objects
        public = client.get(f"/api/v1/projects/{slug}/media")
        assert public.status_code == 200, public.text
        assert len(public.json()) == 1
    finally:
        if previous_storage is None: delattr(admin_app.state, "object_storage")
        else: admin_app.state.object_storage = previous_storage


def test_vercel_blob_project_asset_upload_publish_and_delete(monkeypatch):
    slug = f"blob-assets-{uuid.uuid4().hex[:8]}"
    created = admin_client.post(
        "/api/v1/admin/projects",
        headers=admin_headers(),
        json={"slug": slug, "title": "Blob assets", "description": "Vercel Blob workflow test."},
    )
    assert created.status_code == 200, created.text
    project_id = created.json()["id"]
    storage = FakeVercelBlobStorage()
    previous_storage = getattr(admin_app.state, "project_media_storage", None)
    admin_app.state.project_media_storage = storage
    monkeypatch.setenv("VERCEL", "1")
    monkeypatch.setenv("BLOB_READ_WRITE_TOKEN", "vercel_blob_rw_privateStore_secret")
    monkeypatch.setenv("PUBLIC_BLOB_READ_WRITE_TOKEN", "vercel_blob_rw_publicStore_secret")
    payload = b"%PDF-1.7 Vercel Blob test document"

    try:
        metadata = {
            "media_type": "document",
            "role": "attachment",
            "title": "Manual de teste",
            "alt": "",
            "description": "Arquivo privado até publicação.",
            "filename": "manual.pdf",
            "size_bytes": len(payload),
            "parent_media_id": None,
        }
        intent = admin_client.post(
            f"/api/v1/admin/projects/{project_id}/assets/upload-intent",
            headers=admin_headers(),
            json=metadata,
        )
        assert intent.status_code == 200, intent.text
        storage_key = intent.json()["storage_key"]
        storage.objects[storage_key] = payload
        storage.content_types[storage_key] = "application/pdf"

        completed = admin_client.post(
            f"/api/v1/admin/projects/{project_id}/assets/upload-complete",
            headers=admin_headers(),
            json={**metadata, "storage_key": storage_key},
        )
        assert completed.status_code == 200, completed.text
        asset = completed.json()
        assert asset["status"] == "ready"
        assert asset["public_url"] is None
        assert asset["checksum_sha256"] == hashlib.sha256(payload).hexdigest()

        with SessionLocal() as db:
            project = db.query(models.Project).filter_by(id=project_id).first()
            project.published = True
            db.commit()

        published = admin_client.post(
            f"/api/v1/admin/projects/{project_id}/assets/{asset['id']}/publish",
            headers=admin_headers(),
        )
        assert published.status_code == 200, published.text
        assert published.json()["status"] == "published"
        assert published.json()["public_url"].startswith("https://PPWhKs2JZVU5aiuF.public.blob.vercel-storage.com/")
        public_media = client.get(f"/api/v1/projects/{slug}/media")
        assert public_media.status_code == 200
        assert len(public_media.json()) == 1
        assert public_media.json()[0]["public_url"].startswith("/media/projects/")

        deleted = admin_client.delete(
            f"/api/v1/admin/projects/{project_id}/assets/{asset['id']}",
            headers=admin_headers(),
        )
        assert deleted.status_code == 200, deleted.text
        assert deleted.json()["status"] == "deleted"
        assert not storage.objects
        assert not storage.public_objects
    finally:
        if previous_storage is None:
            delattr(admin_app.state, "project_media_storage")
        else:
            admin_app.state.project_media_storage = previous_storage


def test_vercel_blob_delete_failure_hides_asset_and_allows_retry(monkeypatch):
    slug = f"blob-delete-retry-{uuid.uuid4().hex[:8]}"
    created = admin_client.post(
        "/api/v1/admin/projects",
        headers=admin_headers(),
        json={"slug": slug, "title": "Blob delete retry", "description": "Delete retry test."},
    )
    assert created.status_code == 200, created.text
    project_id = created.json()["id"]
    storage = FakeVercelBlobStorage()
    previous_storage = getattr(admin_app.state, "project_media_storage", None)
    admin_app.state.project_media_storage = storage
    monkeypatch.setenv("VERCEL", "1")
    monkeypatch.setenv("BLOB_READ_WRITE_TOKEN", "vercel_blob_rw_privateStore_secret")
    monkeypatch.setenv("PUBLIC_BLOB_READ_WRITE_TOKEN", "vercel_blob_rw_publicStore_secret")
    payload = b"%PDF-1.7 deletion retry"

    try:
        metadata = {
            "media_type": "document",
            "role": "attachment",
            "title": "Documento",
            "alt": "",
            "description": "Teste de remoção retryable.",
            "filename": "documento.pdf",
            "size_bytes": len(payload),
            "parent_media_id": None,
        }
        intent = admin_client.post(
            f"/api/v1/admin/projects/{project_id}/assets/upload-intent",
            headers=admin_headers(),
            json=metadata,
        )
        assert intent.status_code == 200, intent.text
        storage_key = intent.json()["storage_key"]
        storage.objects[storage_key] = payload
        storage.content_types[storage_key] = "application/pdf"
        completed = admin_client.post(
            f"/api/v1/admin/projects/{project_id}/assets/upload-complete",
            headers=admin_headers(),
            json={**metadata, "storage_key": storage_key},
        )
        assert completed.status_code == 200, completed.text
        asset_id = completed.json()["id"]
        with SessionLocal() as db:
            project = db.query(models.Project).filter_by(id=project_id).first()
            project.published = True
            db.commit()
        published = admin_client.post(
            f"/api/v1/admin/projects/{project_id}/assets/{asset_id}/publish",
            headers=admin_headers(),
        )
        assert published.status_code == 200, published.text
        original_delete = storage.delete_published_object

        def fail_public_delete(pathname):
            raise RuntimeError("temporary Blob deletion failure")

        monkeypatch.setattr(storage, "delete_published_object", fail_public_delete)
        failed = admin_client.delete(
            f"/api/v1/admin/projects/{project_id}/assets/{asset_id}",
            headers=admin_headers(),
        )
        assert failed.status_code == 502
        assert client.get(f"/api/v1/projects/{slug}/media").json() == []
        with SessionLocal() as db:
            row = db.query(models.ProjectMedia).filter_by(id=asset_id).first()
            assert row is not None and row.status == "failed"
        assert storage.public_objects
        assert not storage.objects

        monkeypatch.setattr(storage, "delete_published_object", original_delete)
        retried = admin_client.delete(
            f"/api/v1/admin/projects/{project_id}/assets/{asset_id}",
            headers=admin_headers(),
        )
        assert retried.status_code == 200, retried.text
        assert not storage.public_objects
        assert not storage.objects
    finally:
        if previous_storage is None:
            delattr(admin_app.state, "project_media_storage")
        else:
            admin_app.state.project_media_storage = previous_storage


def test_public_project_urls_use_same_origin_blob_rewrite():
    slug = f"same-origin-media-{uuid.uuid4().hex[:8]}"
    created = admin_client.post(
        "/api/v1/admin/projects",
        headers=admin_headers(),
        json={"slug": slug, "title": "Same origin media", "description": "URL rewrite test."},
    )
    assert created.status_code == 200, created.text
    project_id = created.json()["id"]
    blob_url = f"https://PPWhKs2JZVU5aiuF.public.blob.vercel-storage.com/projects/{slug}/assets"
    with SessionLocal() as db:
        project = db.query(models.Project).filter_by(id=project_id).first()
        project.published = True
        project.image_url = f"{blob_url}/image/cover.png"
        project.image_alt = "Capa"
        project.gallery = [{"src": f"{blob_url}/image/gallery.png", "alt": "Galeria", "kind": "render"}]
        project.video = {"src": f"{blob_url}/video/demo.mp4", "title": "Demonstração", "poster": f"{blob_url}/image/poster.png"}
        project.model_url = f"{blob_url}/model3d/model.glb"
        db.commit()

    response = client.get(f"/api/v1/projects/{slug}")
    assert response.status_code == 200, response.text
    project = response.json()
    assert project["image_url"] == f"/media/projects/{slug}/assets/image/cover.png"
    assert project["gallery"][0]["src"] == f"/media/projects/{slug}/assets/image/gallery.png"
    assert project["video"]["src"] == f"/media/projects/{slug}/assets/video/demo.mp4"
    assert project["video"]["poster"] == f"/media/projects/{slug}/assets/image/poster.png"
    assert project["model_url"] == f"/media/projects/{slug}/assets/model3d/model.glb"


def test_project_asset_upload_rejects_mime_spoofing():
    created = admin_client.post("/api/v1/admin/projects", headers=admin_headers(),
        json={"slug": f"asset-bad-{uuid.uuid4().hex[:8]}", "title": "Bad asset", "description": "Bad asset test."})
    response = admin_client.post(f"/api/v1/admin/projects/{created.json()['id']}/assets",
        headers=admin_headers(), data={"media_type": "document", "role": "attachment"},
        files={"file": ("fake.pdf", b"<html>not a pdf</html>", "application/pdf")})
    assert response.status_code == 415


def test_public_project_media_view_only_exposes_published_project_assets(monkeypatch):
    slug = f"public-assets-{uuid.uuid4().hex[:8]}"
    created = admin_client.post("/api/v1/admin/projects", headers=admin_headers(),
        json={"slug": slug, "title": "Public assets", "description": "Public asset test."})
    assert created.status_code == 200
    project_id = created.json()["id"]
    storage = FakeStorage()
    previous_storage = getattr(admin_app.state, "object_storage", None)
    admin_app.state.object_storage = storage
    monkeypatch.setenv("OCI_PUBLIC_BASE_URL", "https://cdn.example.test")
    try:
        uploaded = admin_client.post(f"/api/v1/admin/projects/{project_id}/assets", headers=admin_headers(),
            data={"media_type":"document","role":"attachment","title":"Manual"},
            files={"file":("manual.pdf",b"%PDF-1.7 content","application/pdf")})
        assert uploaded.status_code == 200, uploaded.text
        asset_id = uploaded.json()["id"]
        published = admin_client.post(f"/api/v1/admin/projects/{project_id}/assets/{asset_id}/publish",headers=admin_headers())
        assert published.status_code == 409
        with SessionLocal() as db:
            project = db.query(models.Project).filter_by(id=project_id).first()
            project.published = True
            db.commit()
        published = admin_client.post(f"/api/v1/admin/projects/{project_id}/assets/{asset_id}/publish",headers=admin_headers())
        assert published.status_code == 200, published.text
        public = client.get(f"/api/v1/projects/{slug}/media")
        assert public.status_code == 200, public.text
        assert len(public.json()) == 1
        assert public.json()[0]["media_type"] == "document"
    finally:
        if previous_storage is None: delattr(admin_app.state, "object_storage")
        else: admin_app.state.object_storage = previous_storage


def test_project_media_fallback_limits_match_documented_defaults():
    mib = 1024 * 1024
    assert {
        media_type: policy["default_limit"]
        for media_type, policy in admin_main_module._MEDIA_POLICIES.items()
    } == {
        "image": 15 * mib,
        "video": 150 * mib,
        "model3d": 100 * mib,
        "document": 30 * mib,
        "archive": 100 * mib,
    }
    assert {
        media_type: policy["hard_limit"]
        for media_type, policy in admin_main_module._MEDIA_POLICIES.items()
    } == {
        "image": 25 * mib,
        "video": 150 * mib,
        "model3d": 150 * mib,
        "document": 50 * mib,
        "archive": 150 * mib,
    }
