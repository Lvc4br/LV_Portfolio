import re
from pathlib import Path


REPOSITORY_ROOT = Path(__file__).resolve().parents[2]


def _nginx_size_bytes(value: str) -> int:
    match = re.fullmatch(r"(\d+)([kmg]?)", value.strip().lower())
    assert match, f"Unsupported Nginx client_max_body_size value: {value!r}"
    amount = int(match.group(1))
    unit = match.group(2)
    return amount * {"": 1, "k": 1024, "m": 1024**2, "g": 1024**3}[unit]


def test_nginx_upload_limit_exceeds_backend_glb_limit():
    compose = (REPOSITORY_ROOT / "backend" / "compose.yaml").read_text(encoding="utf-8")
    nginx = (
        REPOSITORY_ROOT / "deploy" / "oci" / "nginx-api.conf.example"
    ).read_text(encoding="utf-8")

    backend_match = re.search(
        r"MAX_MODEL_UPLOAD_BYTES:\s*\$\{MAX_MODEL_UPLOAD_BYTES:-(\d+)\}",
        compose,
    )
    nginx_match = re.search(
        r"^\s*client_max_body_size\s+([0-9]+[kmg]?)\s*;",
        nginx,
        flags=re.MULTILINE | re.IGNORECASE,
    )

    assert backend_match, "Compose must declare the backend's default upload limit"
    assert nginx_match, "Nginx API config must declare client_max_body_size"

    backend_limit = int(backend_match.group(1))
    proxy_limit = _nginx_size_bytes(nginx_match.group(1))
    assert proxy_limit > backend_limit, (
        "Nginx must allow multipart overhead above the backend's file-size limit"
    )


def test_admin_api_is_loopback_only_and_not_publicly_proxied():
    compose = (REPOSITORY_ROOT / "backend" / "compose.yaml").read_text(encoding="utf-8")
    nginx = (
        REPOSITORY_ROOT / "deploy" / "oci" / "nginx-api.conf.example"
    ).read_text(encoding="utf-8")

    assert re.search(
        r'ports:\s*\n\s*-\s*"127\.0\.0\.1:8001:8001"',
        compose,
    ), "Admin API must bind only to loopback for SSH-tunnel access"
    assert "proxy_pass http://127.0.0.1:8000;" in nginx
    assert "proxy_pass http://127.0.0.1:8001;" not in nginx, (
        "The administrative API must never be exposed by the public Nginx vhost"
    )


def test_backend_container_runs_as_non_root():
    dockerfile = (REPOSITORY_ROOT / "backend" / "Dockerfile").read_text(encoding="utf-8")
    assert re.search(r"^USER\s+app\s*$", dockerfile, flags=re.MULTILINE), (
        "The backend runtime container must drop root privileges"
    )
    assert "COPY --chown=app:app app ./app" in dockerfile


def test_private_admin_ui_is_loopback_only_and_uses_private_api_proxy():
    compose = (REPOSITORY_ROOT / "backend" / "compose.yaml").read_text(encoding="utf-8")
    nginx = (
        REPOSITORY_ROOT / "backend" / "admin-ui" / "nginx.conf"
    ).read_text(encoding="utf-8")
    public_nginx = (
        REPOSITORY_ROOT / "deploy" / "oci" / "nginx-api.conf.example"
    ).read_text(encoding="utf-8")

    assert re.search(
        r'ports:\s*\n\s*- "127\.0\.0\.1:8082:8080"',
        compose,
    ), "Admin UI must bind only to loopback for SSH-tunnel access"
    assert "admin-api:" in nginx
    assert "set $admin_api admin-api:8001;" in nginx
    assert "proxy_pass http://$admin_api;" in nginx
    assert "proxy_pass http://127.0.0.1:8001;" not in public_nginx, (
        "The public Nginx vhost must never expose the Admin API"
    )
    assert "frame-ancestors 'none'" in nginx
    assert "Cache-Control \"no-store\"" in nginx


def test_private_admin_ui_is_in_the_manual_oci_deployment_gate():
    compose = (REPOSITORY_ROOT / "backend" / "compose.yaml").read_text(encoding="utf-8")
    workflow = (
        REPOSITORY_ROOT / ".github" / "workflows" / "deploy-oci-backend.yml"
    ).read_text(encoding="utf-8")

    assert "test -f backend/admin-ui/index.html" in workflow
    assert "docker compose -f compose.yaml pull admin-ui redis" in workflow
    assert "docker compose -f compose.yaml up -d --build api admin-api admin-ui redis" in workflow
    assert "curl --fail --silent http://127.0.0.1:8082/health" in workflow
    assert "admin-ui" in workflow.split("docker compose -f compose.yaml logs --tail=100", 1)[1]
    assert "./admin-ui/config.js:/usr/share/nginx/html/config.js:ro" in compose


def test_vercel_admin_api_is_a_separate_backend_function():
    admin_entrypoint = (
        REPOSITORY_ROOT / "backend" / "api" / "index.py"
    ).read_text(encoding="utf-8")
    public_entrypoint = (
        REPOSITORY_ROOT / "api" / "index.py"
    ).read_text(encoding="utf-8")
    admin_vercel = (
        REPOSITORY_ROOT / "backend" / "vercel.json"
    ).read_text(encoding="utf-8")

    assert "from app.admin_main import app" in admin_entrypoint
    assert "admin_main" not in public_entrypoint
    assert '"maxDuration": 60' in admin_vercel
    assert '"source": "/api/:path*"' in admin_vercel
    assert '"source": "/health"' in admin_vercel


def test_dashboard_route_is_noindex_and_rewrites_only_static_admin_assets():
    import json

    config = json.loads((REPOSITORY_ROOT / "vercel.json").read_text(encoding="utf-8"))
    rewrites = config["rewrites"]
    assert {"source": "/admin", "destination": "/admin/index.html"} in rewrites
    assert not any(item["source"] == "/admin/:asset*" for item in rewrites)
    admin_headers = next(item for item in config["headers"] if item["source"] == "/admin")
    header_values = {item["key"]: item["value"] for item in admin_headers["headers"]}
    assert header_values["X-Robots-Tag"] == "noindex, nofollow, noarchive"
    assert header_values["X-Frame-Options"] == "DENY"
    assert header_values["Cache-Control"] == "no-store"
    asset_headers = next(item for item in config["headers"] if item["source"] == "/admin/:asset*")
    assert {item["key"]: item["value"] for item in asset_headers["headers"]}["Cache-Control"] == "no-store"
    assert "frame-ancestors 'none'" in header_values["Content-Security-Policy"]
    assert "connect-src 'self' https://*.vercel.app" in header_values["Content-Security-Policy"]
