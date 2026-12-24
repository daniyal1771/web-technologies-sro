"""Настройки приложения. Строка подключения берётся из переменных окружения или файла .env."""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "BookNest API"
    version: str = "2.0.0"
    api_prefix: str = "/api/v1"
    default_page_size: int = 20
    max_page_size: int = 100
    # обязательная настройка: без DATABASE_URL приложение не запустится
    database_url: str
    echo_sql: bool = False
    loan_days_default: int = 14


settings = Settings()
