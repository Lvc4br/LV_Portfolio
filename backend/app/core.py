import os
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    database_url: str = "sqlite:///./portfolio.db"
    admin_username: str = "admin"
    admin_password: str = "CHANGE_ME_TO_A_LONG_RANDOM_PASSWORD"
    jwt_secret: str = "CHANGE_ME_TO_A_RANDOM_SECRET"
    jwt_expire_minutes: int = 30
    cors_origins: str = "http://localhost:4173,http://localhost:5173"
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()
