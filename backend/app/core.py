from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_env: str = "development"
    database_url: str = "sqlite:///./portfolio.db"
    migration_database_url: str | None = None
    admin_username: str = "admin"
    admin_password_hash: str = ""
    jwt_secret: str = "development-only-secret-change-before-deploy-000000"
    jwt_expire_minutes: int = 20
    cors_origins: str = "http://localhost:4173,http://localhost:5173"
    rate_limit_storage_uri: str = "memory://"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @model_validator(mode="after")
    def validate_production_security(self):
        if self.app_env.lower() in {"production", "prod"}:
            if self.admin_username == "admin" or len(self.admin_username.strip()) < 3:
                raise ValueError("ADMIN_USERNAME must be changed before production")
            if not self.admin_password_hash.strip():
                raise ValueError("ADMIN_PASSWORD_HASH is required in production")
            if len(self.jwt_secret) < 32 or self.jwt_secret.startswith("development-only"):
                raise ValueError("JWT_SECRET must be a unique secret of at least 32 characters")
            if "*" in [origin.strip() for origin in self.cors_origins.split(",")]:
                raise ValueError("Wildcard CORS origins are forbidden in production")
            if self.jwt_expire_minutes < 5 or self.jwt_expire_minutes > 60:
                raise ValueError("JWT_EXPIRE_MINUTES must be between 5 and 60 in production")
            if not self.rate_limit_storage_uri.startswith(("redis://", "rediss://")):
                raise ValueError("RATE_LIMIT_STORAGE_URI must use shared Redis in production")
        return self


settings = Settings()
