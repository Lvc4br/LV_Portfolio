from pathlib import Path


REPOSITORY_ROOT = Path(__file__).resolve().parents[2]
ADMIN_UI = REPOSITORY_ROOT / "backend" / "admin-ui"


def test_private_admin_ui_is_not_indexable_and_has_no_external_assets():
    html = (ADMIN_UI / "index.html").read_text(encoding="utf-8")
    assert 'name="robots" content="noindex, nofollow, noarchive"' in html
    assert 'src="https://' not in html
    assert 'href="https://' not in html
    assert 'type="module" src="/admin/app.js"' in html
    assert 'href="/admin/styles.css"' in html
    assert 'src="/admin/config.js"' in html


def test_admin_bearer_token_is_memory_only():
    script = (ADMIN_UI / "app.js").read_text(encoding="utf-8")
    assert "let accessToken = null" in script
    assert 'headers.set("Authorization", `Bearer ${accessToken}`)' in script
    assert 'window.addEventListener("pagehide", () => { accessToken = null; })' in script
    assert 'if (event.persisted) showLogin("Sessão local encerrada. Autentique-se novamente.")' in script
    assert "localStorage" not in script
    assert "sessionStorage" not in script
    assert "indexedDB" not in script
    assert script.count('credentials: "same-origin"') == 5
    assert 'credentials: "omit"' not in script


def test_login_requires_password_and_second_factor_fields():
    html = (ADMIN_UI / "index.html").read_text(encoding="utf-8")
    script = (ADMIN_UI / "app.js").read_text(encoding="utf-8")
    assert 'name="username"' in html
    assert 'name="password"' in html
    assert 'id="factor-type"' in html
    assert 'id="factor-code"' in html
    assert 'form.set("totp_code", factor)' in script
    assert 'form.set("recovery_code", factor)' in script


def test_admin_ui_uses_separate_admin_api_origin_and_fails_closed():
    script = (ADMIN_UI / "app.js").read_text(encoding="utf-8")
    nginx = (ADMIN_UI / "nginx.conf").read_text(encoding="utf-8")
    assert 'fetch(`${adminApiBaseUrl}/api/v1/admin${path}`' in script
    assert 'fetch(`${adminApiBaseUrl}/api/v1/admin/token`' in script
    assert 'if (!adminApiBaseUrl) throw new Error("API administrativa ainda não configurada.")' in script
    config = (ADMIN_UI / "config.js").read_text(encoding="utf-8")
    assert "window.LV_ADMIN_API_BASE_URL = window.location.origin;" in config
    assert "window.LV_ADMIN_UPLOAD_ENABLED = true;" in config
    assert "ADMIN_PASSWORD_HASH" not in config
    assert "JWT_SECRET" not in config
    assert "ADMIN_MFA_ENCRYPTION_KEY" not in config
    assert "set $admin_api admin-api:8001;" in nginx
    assert "proxy_pass http://$admin_api;" in nginx
    assert "location = /admin" in nginx
    assert "location ^~ /admin/" in nginx
    assert "rewrite ^/admin/(.*)$ /$1 last;" in nginx
    assert "frame-ancestors 'none'" in nginx
    assert 'X-Robots-Tag "noindex, nofollow, noarchive"' in nginx
    assert "client_body_temp_path /tmp/" in nginx
    assert "proxy_temp_path /tmp/" in nginx
    assert "fastcgi_temp_path /tmp/" in nginx
    assert "uwsgi_temp_path /tmp/" in nginx
    assert "scgi_temp_path /tmp/" in nginx
    assert "default-src 'self'" in nginx

def test_admin_ui_config_disables_uploads_on_vercel():
    source = (REPOSITORY_ROOT / "backend" / "app" / "admin_main.py").read_text(encoding="utf-8")
    assert "def _admin_ui_upload_enabled() -> bool:" in source
    assert 'if os.getenv("VERCEL") == "1":' in source
    assert 'f"window.LV_ADMIN_UPLOAD_ENABLED = {str(upload_enabled).lower()};\\n"' in source
    assert '"Cache-Control": "no-store"' in source
    # OCI/private deployments retain the existing static config with uploads enabled.
    config = (ADMIN_UI / "config.js").read_text(encoding="utf-8")
    assert "window.LV_ADMIN_UPLOAD_ENABLED = true;" in config


def test_public_vercel_build_excludes_private_admin_ui():
    import json

    package = json.loads((REPOSITORY_ROOT / "package.json").read_text(encoding="utf-8"))
    build = package["scripts"]["build"]
    copy_script = (REPOSITORY_ROOT / "scripts" / "copy-admin-ui.mjs").read_text(encoding="utf-8")

    assert "node scripts/copy-admin-ui.mjs" in build
    assert 'if (process.env.VERCEL === "1")' in copy_script
    assert "Admin UI excluded from public Vercel deployment" in copy_script
    assert "path.join(root, \"dist\", \"admin\")" not in copy_script


def test_admin_ui_config_route_returns_runtime_vercel_guard():
    import os
    import subprocess
    import sys
    from cryptography.fernet import Fernet

    env = os.environ.copy()
    env.update({
        "VERCEL": "1",
        "APP_ENV": "production",
        "DATABASE_URL": "postgresql+psycopg://admin:placeholder@localhost/portfolio",
        "CORS_ORIGINS": "https://luca-toniolo-admin-ui.vercel.app",
        "ADMIN_USERNAME": "portfolio-admin",
        "ADMIN_PASSWORD_HASH": "$argon2id$integration-test-hash",
        "JWT_SECRET": "integration-test-jwt-secret-value-1234567890",
        "JWT_EXPIRE_MINUTES": "20",
        "ADMIN_MFA_REQUIRED": "true",
        "ADMIN_MFA_ENCRYPTION_KEY": Fernet.generate_key().decode("ascii"),
        "ADMIN_MFA_RECOVERY_PEPPER": "integration-test-recovery-pepper-value-123456",
    })
    script = (
        "from fastapi.testclient import TestClient; "
        "from app.admin_main import app; "
        "client = TestClient(app); "
        "health = client.get('/health'); "
        "assert health.status_code == 200; "
        "assert health.headers.get('x-content-type-options') == 'nosniff'; "
        "assert health.headers.get('x-robots-tag') == 'noindex, nofollow, noarchive'; "
        "assert health.headers.get('x-frame-options') == 'DENY'; "
        "assert health.headers.get('referrer-policy') == 'no-referrer'; "
        "assert health.headers.get('permissions-policy') == 'camera=(), microphone=(), geolocation=()'; "
        "assert health.headers.get('cross-origin-resource-policy') == 'same-origin'; "
        "assert health.headers.get('content-security-policy') is not None; "
        "assert health.headers.get('strict-transport-security') == 'max-age=31536000'; "
        "unauthorized = client.get('/api/v1/admin/projects'); "
        "assert unauthorized.status_code == 401; "
        "assert unauthorized.headers.get('x-frame-options') == 'DENY'; "
        "assert unauthorized.headers.get('x-content-type-options') == 'nosniff'; "
        "missing = client.get('/route-that-does-not-exist'); "
        "assert missing.status_code == 404; "
        "assert missing.headers.get('x-robots-tag') == 'noindex, nofollow, noarchive'; "
        "response = client.get('/admin/config.js'); "
        "assert response.status_code == 200, response.text; "
        "assert response.headers.get('cache-control') == 'no-store'; "
        "assert 'window.LV_ADMIN_API_BASE_URL = window.location.origin;' in response.text; "
        "assert 'window.LV_ADMIN_UPLOAD_ENABLED = false;' in response.text"
    )
    result = subprocess.run(
        [sys.executable, "-c", script],
        cwd=REPOSITORY_ROOT / "backend",
        env=env,
        capture_output=True,
        text=True,
        check=False,
    )
    assert result.returncode == 0, result.stderr


def test_admin_ui_exposes_hybrid_contact_moderation_controls():
    html = (ADMIN_UI / "index.html").read_text(encoding="utf-8")
    script = (ADMIN_UI / "app.js").read_text(encoding="utf-8")
    assert 'id="message-moderation"' in html
    assert "A análise automática é indicativa" in html
    assert "podem bloquear mensagens e enviá-las à quarentena" in html
    assert "data-moderation-decision" in script
    assert "moderation_status" in script
    assert "moderation_scores" in script
    assert "Confirmar abuso" in script
    assert "Marcar legítima" in script
    assert "moderation_pending" in script


def test_admin_ui_exposes_passkey_login_and_device_management_without_biometrics_storage():
    html = (ADMIN_UI / "index.html").read_text(encoding="utf-8")
    script = (ADMIN_UI / "app.js").read_text(encoding="utf-8")
    assert 'id="passkey-login"' in html
    assert 'data-view="security"' in html
    assert 'id="passkey-registration-form"' in html
    assert 'id="passkeys-list"' in html
    assert 'id="sessions-list"' in html
    assert "navigator.credentials.get" in script
    assert "navigator.credentials.create" in script
    assert "/passkeys/authentication/options" in script
    assert "/passkeys/authentication/verify" in script
    assert "/passkeys/registration/options" in script
    assert "/sessions/revoke-others" in script
    assert "localStorage" not in script
    assert "sessionStorage" not in script
    assert "fingerprint" not in script.lower()


def test_passkey_ui_explains_web_authn_platform_and_fresh_totp_errors():
    script = (ADMIN_UI / "app.js").read_text(encoding="utf-8")
    assert "function explainPasskeyError(error, operation = \"login\")" in script
    assert "window.isSecureContext" in script
    assert "NotAllowedError" in script
    assert "NotSupportedError" in script
    assert "SecurityError" in script
    assert "NOVO código do Google Authenticator" in script
    assert "publicKey.timeout = Math.min(Number(publicKey.timeout) || 120000, 120000)" in script


def test_catalogue_import_is_reviewed_idempotent_and_draft_only():
    import json

    package = json.loads((REPOSITORY_ROOT / "package.json").read_text(encoding="utf-8"))
    assert package["scripts"]["catalog:export"] == "node scripts/export-admin-catalog.mjs"

    exporter = (REPOSITORY_ROOT / "scripts" / "export-admin-catalog.mjs").read_text(encoding="utf-8")
    assert 'ssrLoadModule("/src/data/projects.js")' in exporter
    assert "published: false" in exporter
    assert "gallery: []" in exporter
    assert "backend/catalog/source-catalog.json" in exporter

    html = (ADMIN_UI / "index.html").read_text(encoding="utf-8")
    script = (ADMIN_UI / "app.js").read_text(encoding="utf-8")
    assert 'id="import-catalog"' in html
    assert 'id="catalog-import-file"' in html
    assert 'id="catalog-import-preview"' in html
    assert "async function previewCatalogImport(file)" in script
    assert "async function executeCatalogImport()" in script
    assert "existingSlugs.has(source.slug)" in script
    assert "pendingCatalogImport.push(payload)" in script
    assert "published: false" in script
    assert 'api("/projects", { method: "POST"' in script
    assert "2 * 1024 * 1024" in script


def test_project_editor_uses_structured_fields_and_explicit_publish_control():
    html = (ADMIN_UI / "index.html").read_text(encoding="utf-8")
    script = (ADMIN_UI / "app.js").read_text(encoding="utf-8")
    assert 'id="project-dialog"' in html
    assert 'data-project-field="slug"' in html
    assert 'data-project-field="description"' in html
    assert 'data-project-field="tools"' in html
    assert 'data-project-field="gallery"' in html
    assert 'data-project-field="case_study"' in html
    assert 'data-project-field="published" type="checkbox"' in html
    assert "async function saveProjectEditor()" in script
    assert 'api(path, { method, body: JSON.stringify(payload) })' in script
    assert 'id="save-project"' in html
    assert 'Editar JSON</button>' not in script



def test_project_catalogue_has_client_side_search_and_publication_filters():
    html = (ADMIN_UI / "index.html").read_text(encoding="utf-8")
    script = (ADMIN_UI / "app.js").read_text(encoding="utf-8")
    assert 'id="project-search"' in html
    assert 'id="project-publication"' in html
    assert 'id="refresh-projects"' in html
    assert 'function renderProjects(items)' in script
    assert 'searchable.includes(query)' in script
    assert 'item.published === true' in script
    assert 'renderProjects(JSON.parse($("#projects-list").dataset.items || "[]"))' in script


def test_project_editor_supports_direct_image_upload_without_manual_image_urls():
    html = (ADMIN_UI / "index.html").read_text(encoding="utf-8")
    script = (ADMIN_UI / "app.js").read_text(encoding="utf-8")
    api = (REPOSITORY_ROOT / "backend" / "app" / "admin_main.py").read_text(encoding="utf-8")
    assert 'id="project-media-file" type="file"' in html
    assert 'data-project-field="image_url" type="text"' in html
    assert 'readonly aria-readonly="true"' in html
    assert "Não é necessário copiar ou colar URLs." in html
    assert 'id="project-media-role"' in html
    assert 'id="project-media-alt"' in html
    assert 'id="upload-project-media"' in html
    assert "async function uploadProjectMedia()" in script
    assert 'form.set("file", file)' in script
    assert 'form.set("role", $("#project-media-role").value)' in script
    assert "uploadProjectMedia()" in script
    assert '"/api/v1/admin/projects/{project_id}/media"' in api
    assert "_detect_project_image(header)" in api
    assert 'MAX_PROJECT_IMAGE_UPLOAD_BYTES' in api
    assert 'storage.publish_object, object_key, object_key, content_type' in api
    assert 'Depends(current_admin)' in api


def test_admin_ui_upload_flag_requires_durable_oci_configuration():
    api = (REPOSITORY_ROOT / "backend" / "app" / "admin_main.py").read_text(encoding="utf-8")
    assert 'if os.getenv("VERCEL") == "1":' in api
    assert "return False" in api[api.index("def _admin_ui_upload_enabled"):api.index('@app.get("/admin/config.js"')]
    for variable in (
        "OCI_STORAGE_NAMESPACE",
        "OCI_INGEST_BUCKET",
        "OCI_PUBLIC_BUCKET",
        "OCI_REGION",
        "OCI_PUBLIC_BASE_URL",
    ):
        assert variable in api
    assert "window.LV_ADMIN_UPLOAD_ENABLED" in api
