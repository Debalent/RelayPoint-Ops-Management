"""
app/config.py — RelayPoint centralised settings (Pydantic v2 Settings)
"""
from __future__ import annotations
from typing import List
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # App
    app_env: str = "development"
    secret_key: str = "insecure-dev-key-change-me"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    # Database
    database_url: str = (
        "postgresql+asyncpg://relaypoint:relaypoint_dev@localhost:5432/relaypoint_ops"
    )

    # Redis
    redis_url: str = "redis://localhost:6379/0"

    # OpenAI
    openai_api_key: str = ""

    # CORS
    cors_origins: List[str] = [
        "http://localhost:19006",
        "http://localhost:3000",
        "http://localhost:8081",
    ]

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors(cls, v):
        if isinstance(v, str):
            return [origin.strip() for origin in v.split(",") if origin.strip()]
        return v

    @property
    def is_dev(self) -> bool:
        return self.app_env == "development"


settings = Settings()
