import pytest
from pydantic import ValidationError

from app.core import Settings


def production_settings(**overrides):
    values = {
        "app_env": "production",
        "database_url": "postgresql://portfolio_app:secret@db.example/portfolio",
        "migration_database_url": "postgresql://portfolio_owner:secret@db.example/portfolio",
        "admin_username": "portfolio-admin",
        "admin_password_hash": "$argon2id$example-hash",
        "jwt_secret": "unique-production-jwt-secret-value-123456",
        "cors_origins": "https://luca-toniolo.vercel.app",
        "rate_limit_storage_uri": "rediss://:secret@redis.example:6379/0",
    }
    values.update(overrides)
    return values


def test_production_settings_accept_direct_database_urls():
    settings = Settings(**production_settings())
    assert settings.app_env == "production"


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
