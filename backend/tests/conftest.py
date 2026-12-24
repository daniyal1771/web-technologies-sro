"""Тесты работают с отдельной базой booknest_test. Схема — через Alembic, данные — scripts/seed.py."""

import os

import pytest

os.environ["DATABASE_URL"] = os.environ.get(
    "TEST_DATABASE_URL", "postgresql+psycopg://postgres:postgres@localhost:5432/booknest_test"
)
os.environ.setdefault("SECRET_KEY", "test-secret-key-only-for-pytest-0123456789abcdef")

from alembic import command  # noqa: E402
from alembic.config import Config  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import create_engine, text  # noqa: E402

from app.db.session import engine  # noqa: E402
from app.main import app  # noqa: E402
from scripts import seed  # noqa: E402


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
    seed.main()
    with TestClient(app) as c:
        yield c


def login(client: TestClient, email: str, password: str) -> dict[str, str]:
    r = client.post("/api/v1/auth/token", data={"username": email, "password": password})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


@pytest.fixture
def librarian(client: TestClient) -> dict[str, str]:
    return login(client, "daniyal@example.kz", "Librarian2026")


@pytest.fixture
def member(client: TestClient) -> dict[str, str]:
    return login(client, "aigerim@example.kz", "Member2026")
