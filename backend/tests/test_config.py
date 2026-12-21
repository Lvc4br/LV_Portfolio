import os
import subprocess
import sys

import pytest
from pydantic import ValidationError
from cryptography.fernet import Fernet

from app.core import AdminSettings, Settings


def production_settings(**overrides):
    values = {
        "app_env": "production",
        "database_url": "postgresql://portfolio_app:secret@db.example/portfolio",
        "migration_database_url": "postgresql://portfolio_owner:secret@db.example/portfolio",
        "cors_origins": "https://luca-toniolo.vercel.app",
    }
    values.update(overrides)
    return values


def production_admin_settings(**overrides):
    values = {
        "app_env": "production",
        "admin_username": "portfolio-admin",
        "admin_password_hash": "$argon2id$example-hash",
        "jwt_secret": "unique-production-jwt-secret-value-123456",
        "jwt_expire_minutes": 20,
        "admin_mfa_required": True,
        "cors_origins": "https://luca-toniolo.vercel.app",
        "admin_mfa_encryption_key": Fernet.generate_key().decode("ascii"),
        "admin_mfa_recovery_pepper": "test-production-recovery-pepper-32chars",
    }
    values.update(overrides)
    return values


def test_production_settings_accept_direct_database_urls():
    settings = Settings(**production_settings())
    assert settings.app_env == "production"


def test_production_settings_allow_runtime_without_migration_secret():
    settings = Settings(**production_settings(migration_database_url=None))
    assert settings.migration_database_url is None


def test_production_settings_reject_neon_pooler_for_migrations():
    with pytest.raises(ValidationError, match="must not use the Neon pooler"):
        Settings(**production_settings(
            migration_database_url="postgresql://portfolio_owner:secret@ep-example-pooler.neon.tech/portfolio"
        ))


def test_production_settings_reject_sqlite_database():
    with pytest.raises(ValidationError, match="must use PostgreSQL"):
        Settings(**production_settings(database_url="sqlite:///./portfolio.db"))


def test_production_settings_reject_localhost_cors():
    with pytest.raises(ValidationError, match="explicit public HTTPS origins"):
        Settings(**production_settings(cors_origins="http://localhost:5173"))


def test_admin_settings_validate_credentials_separately():
    admin = AdminSettings(**production_admin_settings())
    assert admin.admin_username == "portfolio-admin"


def test_admin_settings_reject_default_username():
    with pytest.raises(ValidationError, match="ADMIN_USERNAME"):
        AdminSettings(**production_admin_settings(admin_username="admin"))


def test_admin_settings_reject_missing_password_hash():
    with pytest.raises(ValidationError, match="ADMIN_PASSWORD_HASH"):
        AdminSettings(**production_admin_settings(admin_password_hash=""))


def test_admin_settings_require_independent_mfa_encryption_key():
    values = production_admin_settings()
    values["admin_mfa_encryption_key"] = values["jwt_secret"]
    with pytest.raises(ValidationError, match="independent from JWT_SECRET"):
        AdminSettings(**values)


def test_admin_settings_reject_disabled_mfa_in_production():
    with pytest.raises(ValidationError, match="ADMIN_MFA_REQUIRED"):
        AdminSettings(**production_admin_settings(admin_mfa_required=False))


def test_admin_settings_reject_invalid_fernet_key():
    with pytest.raises(ValidationError, match="valid Fernet key"):
        AdminSettings(**production_admin_settings(admin_mfa_encryption_key="not-a-fernet-key"))


def test_migration_mode_does_not_require_api_cors_or_external_cache():
    settings = Settings(**production_settings(
        migration_mode=True,
        cors_origins="",
    ))
    assert settings.migration_mode is True


def test_public_api_imports_in_production_without_admin_secrets():
    env = os.environ.copy()
    for key in (
        "ADMIN_USERNAME",
        "ADMIN_PASSWORD_HASH",
        "JWT_SECRET",
        "ADMIN_MFA_REQUIRED",
        "ADMIN_MFA_ENCRYPTION_KEY",
        "ADMIN_MFA_RECOVERY_PEPPER",
        "MIGRATION_MODE",
        "MIGRATION_DATABASE_URL",
    ):
        env.pop(key, None)
    env.update({
        "APP_ENV": "production",
        "DATABASE_URL": "postgresql+psycopg://public:placeholder@localhost/portfolio",
        "CORS_ORIGINS": "https://portfolio.example.test",
    })
    result = subprocess.run(
        [sys.executable, "-c", "from app.main import app; assert app.title"],
        env=env,
        capture_output=True,
        text=True,
        check=False,
    )
    assert result.returncode == 0, result.stderr


def test_migration_settings_load_without_external_cache_or_admin_secrets():
    env = os.environ.copy()
    for key in (
        "ADMIN_USERNAME",
        "ADMIN_PASSWORD_HASH",
        "JWT_SECRET",
        "ADMIN_MFA_REQUIRED",
        "ADMIN_MFA_ENCRYPTION_KEY",
        "ADMIN_MFA_RECOVERY_PEPPER",
    ):
        env.pop(key, None)
    env.update({
        "APP_ENV": "production",
        "MIGRATION_MODE": "true",
        "DATABASE_URL": "postgresql+psycopg://admin:placeholder@localhost/portfolio",
        "MIGRATION_DATABASE_URL": "postgresql+psycopg://owner:placeholder@localhost/portfolio",
        "CORS_ORIGINS": "",
    })
    result = subprocess.run(
        [sys.executable, "-c", "from app.core import settings; assert settings.migration_mode"],
        env=env,
        capture_output=True,
        text=True,
        check=False,
    )
    assert result.returncode == 0, result.stderr


def test_migration_mode_requires_direct_migration_database_url():
    with pytest.raises(ValidationError, match="MIGRATION_DATABASE_URL is required"):
        Settings(**production_settings(migration_mode=True, migration_database_url=None))


def test_private_admin_api_fails_startup_without_production_mfa():
    env = os.environ.copy()
    for key in (
        "ADMIN_MFA_REQUIRED",
        "ADMIN_MFA_ENCRYPTION_KEY",
        "ADMIN_MFA_RECOVERY_PEPPER",
    ):
        env.pop(key, None)
    env.update({
        "APP_ENV": "production",
        "DATABASE_URL": "postgresql+psycopg://admin:placeholder@localhost/portfolio",
        "CORS_ORIGINS": "https://portfolio.example.test",
        "ADMIN_USERNAME": "portfolio-admin",
        "ADMIN_PASSWORD_HASH": "non-empty-test-hash",
        "JWT_SECRET": "test-only-production-jwt-secret-123456",
        "ADMIN_MFA_REQUIRED": "false",
    })
    result = subprocess.run(
        [sys.executable, "-c", "from app.admin_main import app; assert app.title"],
        env=env,
        capture_output=True,
        text=True,
        check=False,
    )
    assert result.returncode != 0
    assert "ADMIN_MFA_REQUIRED" in result.stderr


def test_admin_settings_reject_recovery_pepper_reused_from_jwt_secret():
    values = production_admin_settings()
    values["admin_mfa_recovery_pepper"] = values["jwt_secret"]
    with pytest.raises(ValidationError, match="RECOVERY_PEPPER must be independent"):
        AdminSettings(**values)


def test_admin_settings_reject_recovery_pepper_reused_from_encryption_key():
    values = production_admin_settings()
    values["admin_mfa_recovery_pepper"] = values["admin_mfa_encryption_key"]
    with pytest.raises(ValidationError, match="RECOVERY_PEPPER must be independent"):
        AdminSettings(**values)


def test_admin_settings_reject_wildcard_cors_in_production():
    with pytest.raises(ValidationError, match="explicit HTTPS origins"):
        AdminSettings(**production_admin_settings(cors_origins="*"))


def test_admin_settings_reject_http_cors_in_production():
    with pytest.raises(ValidationError, match="explicit HTTPS origins"):
        AdminSettings(**production_admin_settings(cors_origins="http://luca-toniolo.vercel.app"))


def test_admin_settings_accept_exact_https_dashboard_origin():
    admin = AdminSettings(**production_admin_settings(
        cors_origins="https://luca-toniolo.vercel.app"
    ))
    assert admin.cors_origins == "https://luca-toniolo.vercel.app"


def test_legacy_redis_environment_variables_are_ignored(monkeypatch):
    monkeypatch.setenv("REDIS_URL", "rediss://legacy.example:6379")
    monkeypatch.setenv("RATE_LIMIT_STORAGE_URI", "rediss://legacy.example:6379")
    settings = Settings(_env_file=None)
    assert not hasattr(settings, "rate_limit_storage_uri")


def test_private_admin_api_rejects_vercel_development_defaults():
    env = os.environ.copy()
    env.update({
        "VERCEL": "1",
        "APP_ENV": "development",
        "DATABASE_URL": "sqlite:///./portfolio.db",
    })
    result = subprocess.run(
        [sys.executable, "-c", "from app.admin_main import app; assert app.title"],
        env=env,
        capture_output=True,
        text=True,
        check=False,
    )
    assert result.returncode != 0
    assert "APP_ENV must be production on Vercel" in result.stderr


def test_private_admin_api_rejects_sqlite_on_vercel_even_with_production_env():
    env = os.environ.copy()
    env.update({
        "VERCEL": "1",
        "APP_ENV": "production",
        "DATABASE_URL": "sqlite:///./portfolio.db",
        "CORS_ORIGINS": "https://portfolio.example.test",
        "ADMIN_USERNAME": "portfolio-admin",
        "ADMIN_PASSWORD_HASH": "non-empty-test-hash",
        "JWT_SECRET": "test-only-production-jwt-secret-123456",
        "ADMIN_MFA_REQUIRED": "true",
        "ADMIN_MFA_ENCRYPTION_KEY": Fernet.generate_key().decode("ascii"),
        "ADMIN_MFA_RECOVERY_PEPPER": "test-production-recovery-pepper-32chars",
    })
    result = subprocess.run(
        [sys.executable, "-c", "from app.admin_main import app; assert app.title"],
        env=env,
        capture_output=True,
        text=True,
        check=False,
    )
    assert result.returncode != 0
    assert "DATABASE_URL must use PostgreSQL on Vercel" in result.stderr
