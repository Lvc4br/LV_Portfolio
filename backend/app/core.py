import os

from cryptography.fernet import Fernet
from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_env: str = "development"
    database_url: str = "sqlite:///./portfolio.db"
    migration_database_url: str | None = None
    migration_mode: bool = False
    cors_origins: str = "http://localhost:4173,http://localhost:5173"
    model_config = SettingsConfigDict(env_file=".env", extra="ignore", populate_by_name=True)

    @model_validator(mode="after")
    def validate_runtime_security(self):
        if self.app_env.lower() in {"production", "prod"}:
            if not self.database_url.startswith(("postgresql://", "postgresql+psycopg://")):
                raise ValueError("DATABASE_URL must use PostgreSQL in production")
            if self.migration_database_url and not self.migration_database_url.startswith(
                ("postgresql://", "postgresql+psycopg://")
            ):
                raise ValueError("MIGRATION_DATABASE_URL must use PostgreSQL")
            if self.migration_mode and not self.migration_database_url:
                raise ValueError("MIGRATION_DATABASE_URL is required in migration mode")
            if self.migration_database_url and "-pooler." in self.migration_database_url:
                raise ValueError("MIGRATION_DATABASE_URL must not use the Neon pooler")
            if not self.migration_mode:
                origins = [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]
                if not origins or "*" in origins or any(origin.startswith("http://localhost") for origin in origins):
                    raise ValueError("CORS_ORIGINS must contain explicit public HTTPS origins")
                if any(not origin.startswith("https://") for origin in origins):
                    raise ValueError("CORS_ORIGINS must use HTTPS in production")
        return self


class AdminSettings(BaseSettings):
    app_env: str = "development"
    database_url: str = "sqlite:///./portfolio.db"
    admin_username: str = "admin"
    admin_password_hash: str = ""
    jwt_secret: str = "development-only-secret-change-before-deploy-000000"
    jwt_expire_minutes: int = 20
    cors_origins: str = "http://localhost:4173,http://localhost:5173"
    admin_mfa_required: bool = False
    admin_mfa_encryption_key: str = ""
    admin_mfa_recovery_pepper: str = ""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @model_validator(mode="after")
    def validate_admin_security(self):
        # Vercel must never boot the private admin API with development defaults.
        # This is intentionally limited to AdminSettings so the public API and
        # local development workflows retain their existing configuration.
        if os.getenv("VERCEL") == "1":
            if self.app_env.lower() not in {"production", "prod"}:
                raise ValueError("APP_ENV must be production on Vercel for the private admin API")
            if not self.database_url.startswith(("postgresql://", "postgresql+psycopg://")):
                raise ValueError("DATABASE_URL must use PostgreSQL on Vercel for the private admin API")
        if self.app_env.lower() in {"production", "prod"}:
            if self.admin_username == "admin" or len(self.admin_username.strip()) < 3:
                raise ValueError("ADMIN_USERNAME must be changed before production")
            if not self.admin_password_hash.strip():
                raise ValueError("ADMIN_PASSWORD_HASH is required in production")
            if len(self.jwt_secret) < 32 or self.jwt_secret.startswith("development-only"):
                raise ValueError("JWT_SECRET must be a unique secret of at least 32 characters")
            if self.jwt_expire_minutes < 5 or self.jwt_expire_minutes > 60:
                raise ValueError("JWT_EXPIRE_MINUTES must be between 5 and 60 in production")
            origins = [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]
            if not origins or "*" in origins or any(not origin.startswith("https://") for origin in origins):
                raise ValueError("CORS_ORIGINS must contain explicit HTTPS origins for the admin API")
            if not self.admin_mfa_required:
                raise ValueError("ADMIN_MFA_REQUIRED must be enabled in production")
            if self.admin_mfa_encryption_key == self.jwt_secret:
                raise ValueError("ADMIN_MFA_ENCRYPTION_KEY must be independent from JWT_SECRET")
            if self.admin_mfa_recovery_pepper in {self.jwt_secret, self.admin_mfa_encryption_key}:
                raise ValueError("ADMIN_MFA_RECOVERY_PEPPER must be independent from JWT_SECRET and ADMIN_MFA_ENCRYPTION_KEY")
            if not self.admin_mfa_encryption_key or not self.admin_mfa_recovery_pepper or len(self.admin_mfa_recovery_pepper) < 32:
                raise ValueError("Administrator MFA encryption key and recovery pepper are required in production")
            try:
                Fernet(self.admin_mfa_encryption_key.encode("ascii"))
            except (ValueError, UnicodeEncodeError):
                raise ValueError("ADMIN_MFA_ENCRYPTION_KEY must be a valid Fernet key")
        return self


settings = Settings()
