import os
os.environ.setdefault("ADMIN_PASSWORD", "test-password")
os.environ.setdefault("JWT_SECRET", "test-secret-key")
os.environ.setdefault("DATABASE_URL", "sqlite:///./test.db")
from fastapi.testclient import TestClient
from app.main import app

client=TestClient(app)

def test_health():
    assert client.get("/health").json() == {"status": "ok"}

def test_public_project_list():
    response=client.get("/api/v1/projects")
    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_contact_honeypot_returns_received():
    response=client.post("/api/v1/contact",json={"name":"Bot","email":"bot@example.com","subject":"","message":"spam message long enough","honeypot":"filled"})
    assert response.status_code == 200
    assert response.json()["status"] == "received"

def test_admin_requires_auth():
    assert client.get("/api/v1/admin/projects").status_code == 401
