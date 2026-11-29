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
