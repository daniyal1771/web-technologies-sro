"""Настройки приложения."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    app_name: str = "BookNest API"
    version: str = "1.0.0"
    api_prefix: str = "/api/v1"
    default_page_size: int = 20
    max_page_size: int = 100


settings = Settings()
