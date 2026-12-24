"""Настройки приложения. Строка подключения берётся из переменных окружения или файла .env."""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "BookNest API"
    version: str = "3.0.0"
    api_prefix: str = "/api/v1"
    default_page_size: int = 20
    max_page_size: int = 100
    # обязательная настройка: без DATABASE_URL приложение не запустится
    database_url: str
    echo_sql: bool = False
    loan_days_default: int = 14
    # JWT: секрет только из окружения, значения по умолчанию нет — без него приложение не запустится
    secret_key: str
    jwt_algorithm: str = "HS256"
    access_token_minutes: int = 30
    refresh_token_days: int = 7
    # CORS: явный список разрешённых источников через запятую
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()
