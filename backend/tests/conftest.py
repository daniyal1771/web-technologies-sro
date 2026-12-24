"""Тесты работают с отдельной базой booknest_test. Схема — через Alembic, данные — db/seed.sql."""

import os

import pytest

os.environ["DATABASE_URL"] = os.environ.get(
    "TEST_DATABASE_URL", "postgresql+psycopg://postgres:postgres@localhost:5432/booknest_test"
)

from alembic import command  # noqa: E402
from alembic.config import Config  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import create_engine, text  # noqa: E402

from app.db.session import engine  # noqa: E402
from app.main import app  # noqa: E402
from scripts.seed import SEED  # noqa: E402


@pytest.fixture(scope="session", autouse=True)
def database() -> None:
    url = engine.url
    admin = create_engine(url.set(database="postgres"), isolation_level="AUTOCOMMIT")
    with admin.connect() as conn:
        conn.execute(text(f'DROP DATABASE IF EXISTS "{url.database}" WITH (FORCE)'))
        conn.execute(text(f'CREATE DATABASE "{url.database}"'))
    admin.dispose()
    command.upgrade(Config("alembic.ini"), "head")


@pytest.fixture
def client() -> TestClient:
    with engine.begin() as conn:  # перед каждым тестом — чистые тестовые данные
        conn.execute(text("TRUNCATE loans, book_genres, profiles, users, books, genres, authors RESTART IDENTITY"))
        conn.exec_driver_sql(SEED.read_text(encoding="utf-8"))
    with TestClient(app) as c:
        yield c
