import os

from pwdlib import PasswordHash

os.environ.setdefault("APP_ENV", "test")
os.environ.setdefault("ADMIN_USERNAME", "portfolio-admin")
os.environ.setdefault(
    "ADMIN_PASSWORD_HASH",
    PasswordHash.recommended().hash("test-password-strong"),
)
os.environ.setdefault("JWT_SECRET", "test-secret-key-that-is-long-enough-123456")
os.environ.setdefault("DATABASE_URL", "sqlite:///./test.db")

from fastapi.testclient import TestClient

from app.main import app as public_app
from app.admin_main import app as admin_app
from app.auth import create_token

client = TestClient(public_app)
admin_client = TestClient(admin_app)


def test_health():
    assert client.get("/health").json() == {"status": "ok"}
    assert admin_client.get("/health").json() == {"status": "ok"}


def test_admin_readiness_checks_database():
    response = admin_client.get("/ready")
    assert response.status_code == 200
    assert response.json() == {"status": "ready"}


def test_readiness_checks_database():
    response = client.get("/ready")
    assert response.status_code == 200
    assert response.json() == {"status": "ready"}


def test_public_project_list():
    response = client.get("/api/v1/projects")
    assert response.status_code == 200
    assert isinstance(response.json(), list)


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
    missing_consent = {**payload, "privacy_consent": False}
    assert client.post("/api/v1/contact", json=missing_consent).status_code == 422
    unknown_notice = {**payload, "privacy_notice_version": "unknown"}
    assert client.post("/api/v1/contact", json=unknown_notice).status_code == 422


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


def test_admin_requires_auth():
    assert admin_client.get("/api/v1/admin/projects").status_code == 401


def test_admin_login_issues_bearer_token():
    response = admin_client.post(
        "/api/v1/admin/token",
        data={"username": "portfolio-admin", "password": "test-password-strong"},
    )
    assert response.status_code == 200
    assert response.json()["token_type"] == "bearer"
    assert response.json()["access_token"]


def test_admin_login_rejects_wrong_password():
    response = admin_client.post(
        "/api/v1/admin/token",
        data={"username": "portfolio-admin", "password": "wrong-password"},
    )
    assert response.status_code == 401


def test_admin_token_grants_access():
    login = admin_client.post(
        "/api/v1/admin/token",
        data={"username": "portfolio-admin", "password": "test-password-strong"},
    )
    token = login.json()["access_token"]
    response = admin_client.get(
        "/api/v1/admin/projects",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200


def test_admin_message_filters_and_pagination():
    created = client.post(
        "/api/v1/contact",
        json={
            "name": "Test Inbox",
            "email": "inbox@example.com",
            "subject": "Pagination check",
            "message": "This is a valid test message for the inbox.",
            "honeypot": "",
            "privacy_consent": True,
            "privacy_notice_version": "2026-11-28",
        },
    )
    assert created.status_code == 200
    login = admin_client.post(
        "/api/v1/admin/token",
        data={"username": "portfolio-admin", "password": "test-password-strong"},
    )
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    response = admin_client.get(
        "/api/v1/admin/messages?search=Pagination&limit=1&offset=0",
        headers=headers,
    )
    assert response.status_code == 200
    assert len(response.json()) <= 1
    if response.json():
        assert response.json()[0]["subject"] == "Pagination check"
        assert "created_at" in response.json()[0]
        assert response.json()[0]["privacy_consent_at"]
        assert response.json()[0]["privacy_notice_version"] == "2026-11-28"


def test_admin_message_summary_requires_auth_and_counts():
    assert admin_client.get("/api/v1/admin/messages/summary").status_code == 401
    login = admin_client.post(
        "/api/v1/admin/token",
        data={"username": "portfolio-admin", "password": "test-password-strong"},
    )
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    response = admin_client.get("/api/v1/admin/messages/summary", headers=headers)
    assert response.status_code == 200
    summary = response.json()
    assert {"new", "read", "replied", "archived", "total"} <= summary.keys()
    assert summary["total"] == sum(
        summary[key] for key in ("new", "read", "replied", "archived")
    )


def _admin_headers():
    # Avoid consuming the endpoint's intentionally strict 5/minute login budget
    # across independent catalog tests; dedicated login tests cover that endpoint.
    return {"Authorization": f"Bearer {create_token('portfolio-admin')}"}


def test_admin_creates_model_with_flexible_viewer_metadata():
    headers = _admin_headers()
    response = admin_client.post(
        "/api/v1/admin/models",
        headers=headers,
        json={
            "name": "PlayDate Console",
            "description": "Modelo 3D de console portátil.",
            "category": "produto",
            "file_url": "https://assets.example.test/playdate.glb",
            "thumbnail_url": "https://assets.example.test/playdate.webp",
            "format": "glb",
            "tags": ["produto", "console", "blender"],
            "viewer_config": {
                "auto_rotate": False,
                "environment": "studio",
                "camera": {"position": [2, 1, 3]},
            },
            "size_bytes": 18120364,
            "checksum_sha256": "a" * 64,
            "processing_status": "ready",
            "published": True,
        },
    )
    assert response.status_code == 200, response.text
    data = response.json()
    assert data["slug"] == "playdate-console"
    assert data["tags"] == ["produto", "console", "blender"]
    assert data["viewer_config"]["environment"] == "studio"
    assert data["size_bytes"] == 18120364


def test_public_model_catalog_hides_unpublished_and_unready_assets():
    headers = _admin_headers()
    base = {
        "name": "Visible Test Model",
        "file_url": "https://assets.example.test/visible.glb",
        "format": "glb",
        "processing_status": "ready",
        "published": True,
    }
    visible = admin_client.post("/api/v1/admin/models", headers=headers, json=base)
    assert visible.status_code == 200, visible.text
    pending = admin_client.post(
        "/api/v1/admin/models",
        headers=headers,
        json={
            **base,
            "name": "Pending Test Model",
            "processing_status": "pending",
            "published": True,
        },
    )
    assert pending.status_code == 200, pending.text
    public_models = client.get("/api/v1/models")
    assert public_models.status_code == 200
    slugs = {item["slug"] for item in public_models.json()}
    assert "visible-test-model" in slugs
    assert "pending-test-model" not in slugs


def test_model_slug_lookup_returns_only_published_ready_asset():
    headers = _admin_headers()
    created = admin_client.post(
        "/api/v1/admin/models",
        headers=headers,
        json={
            "name": "Slug Lookup Model",
            "file_url": "https://assets.example.test/slug.glb",
            "published": True,
        },
    )
    assert created.status_code == 200
    slug = created.json()["slug"]
    found = client.get(f"/api/v1/models/slug/{slug}")
    assert found.status_code == 200
    assert found.json()["slug"] == slug


def test_model_metadata_validation_rejects_invalid_format_and_checksum():
    headers = _admin_headers()
    invalid_format = admin_client.post(
        "/api/v1/admin/models",
        headers=headers,
        json={
            "name": "Invalid Model",
            "file_url": "https://assets.example.test/model.zip",
            "format": "zip",
        },
    )
    assert invalid_format.status_code == 422
    invalid_checksum = admin_client.post(
        "/api/v1/admin/models",
        headers=headers,
        json={
            "name": "Invalid Checksum",
            "file_url": "https://assets.example.test/model.glb",
            "checksum_sha256": "not-a-checksum",
        },
    )
    assert invalid_checksum.status_code == 422



def test_admin_model_versioning_and_activation():
    headers = _admin_headers()
    created_asset = admin_client.post(
        "/api/v1/admin/models",
        headers=headers,
        json={
            "name": "Versioned Model",
            "file_url": "https://assets.example.test/v0.glb",
            "published": True,
        },
    )
    assert created_asset.status_code == 200, created_asset.text
    asset_id = created_asset.json()["id"]

    first = admin_client.post(
        f"/api/v1/admin/models/{asset_id}/versions",
        headers=headers,
        json={
            "storage_key": "models/versioned-model/v1/model.glb",
            "file_url": "https://assets.example.test/v1.glb",
            "format": "glb",
            "size_bytes": 1024,
            "checksum_sha256": "b" * 64,
            "processing_status": "ready",
        },
    )
    assert first.status_code == 200, first.text
    first_data = first.json()
    assert first_data["version_number"] == 1
    assert first_data["is_active"] is False

    activated = admin_client.post(
        f"/api/v1/admin/models/{asset_id}/versions/{first_data['id']}/activate",
        headers=headers,
    )
    assert activated.status_code == 200, activated.text
    assert activated.json()["is_active"] is True

    second = admin_client.post(
        f"/api/v1/admin/models/{asset_id}/versions",
        headers=headers,
        json={
            "storage_key": "models/versioned-model/v2/model.glb",
            "file_url": "https://assets.example.test/v2.glb",
            "format": "glb",
            "processing_status": "pending",
        },
    )
    assert second.status_code == 200, second.text
    assert second.json()["version_number"] == 2

    rejected = admin_client.post(
        f"/api/v1/admin/models/{asset_id}/versions/{second.json()['id']}/activate",
        headers=headers,
    )
    assert rejected.status_code == 409

    versions = admin_client.get(
        f"/api/v1/admin/models/{asset_id}/versions",
        headers=headers,
    )
    assert versions.status_code == 200
    assert [item["version_number"] for item in versions.json()] == [2, 1]
    assert [item["is_active"] for item in versions.json()] == [False, True]


def test_model_versions_require_admin_authentication():
    response = admin_client.get("/api/v1/admin/models/1/versions")
    assert response.status_code == 401
