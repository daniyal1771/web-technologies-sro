"""Тесты работают с отдельной базой (TEST_DATABASE_URL, по умолчанию — booknest_test рядом с рабочей).

* База пересоздаётся один раз за прогон: схема — через Alembic, данные — scripts/seed.py.
* Каждый тест выполняется внутри транзакции, которая в конце откатывается, поэтому тесты
  не влияют друг на друга, не зависят от порядка и повторный прогон тоже зелёный.
"""

import os

import pytest
from sqlalchemy.engine import make_url

# --- окружение для тестов (до импорта приложения) ---
_test_url = os.environ.get("TEST_DATABASE_URL")
if not _test_url:
    if "DATABASE_URL" not in os.environ:
        pytest.exit("Задайте TEST_DATABASE_URL или DATABASE_URL (см. backend/.env.example)", returncode=2)
    _test_url = make_url(os.environ["DATABASE_URL"]).set(database="booknest_test").render_as_string(hide_password=False)
if make_url(_test_url).database == make_url(os.environ.get("DATABASE_URL", _test_url)).database != "booknest_test":
    pytest.exit("Тестовая база совпадает с рабочей — тесты остановлены, чтобы не стереть данные", returncode=2)
os.environ["DATABASE_URL"] = _test_url
os.environ.setdefault("SECRET_KEY", "test-secret-key-only-for-pytest-0123456789abcdef")
os.environ.setdefault("CORS_ORIGINS", "http://localhost:5173")
LIBRARIAN_PASSWORD = os.environ.setdefault("DEMO_LIBRARIAN_PASSWORD", "Librarian2026")
MEMBER_PASSWORD = os.environ.setdefault("DEMO_MEMBER_PASSWORD", "Member2026")

from alembic import command  # noqa: E402
from alembic.config import Config  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import create_engine, text  # noqa: E402
from sqlalchemy.orm import Session  # noqa: E402

from app.db.session import engine, get_db  # noqa: E402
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
    seed.main()


@pytest.fixture
def db_session():
    """Внешняя транзакция на весь тест; commit() в коде приложения фиксирует только точку сохранения."""
    connection = engine.connect()
    outer = connection.begin()
    session = Session(bind=connection, join_transaction_mode="create_savepoint", expire_on_commit=False)
    try:
        yield session
    finally:
        session.close()
        outer.rollback()  # всё, что сделал тест, исчезает
        connection.close()


@pytest.fixture
def client(db_session: Session):
    app.dependency_overrides[get_db] = lambda: db_session
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


def login(client: TestClient, email: str, password: str) -> dict[str, str]:
    r = client.post("/api/v1/auth/token", data={"username": email, "password": password})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


@pytest.fixture
def librarian(client: TestClient) -> dict[str, str]:
    return login(client, "daniyal@example.kz", LIBRARIAN_PASSWORD)


@pytest.fixture
def member(client: TestClient) -> dict[str, str]:
    return login(client, "aigerim@example.kz", MEMBER_PASSWORD)
