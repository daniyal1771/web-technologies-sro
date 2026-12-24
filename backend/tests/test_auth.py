"""Аутентификация, роли, проверка владения и CORS."""

from datetime import UTC, datetime, timedelta

import jwt
import pytest

from app.config import settings
from tests.conftest import LIBRARIAN_PASSWORD, MEMBER_PASSWORD, login

NEW_BOOK = {
    "title": "Книга для проверки прав",
    "author_id": 1,
    "isbn": "9990000000001",
    "year": 2020,
    "genre": "other",
    "pages": 100,
    "copies_total": 1,
}


def test_register_login_me_refresh(client):
    r = client.post(
        "/api/v1/auth/register",
        json={"email": "New@Example.kz", "password": "Reader2026", "full_name": "Новый Читатель"},
    )
    assert r.status_code == 201
    user = r.json()
    assert user == {"id": user["id"], "email": "new@example.kz", "full_name": "Новый Читатель", "role": "member"}
    assert "password" not in r.text and "hash" not in r.text
    again = client.post(
        "/api/v1/auth/register", json={"email": "new@example.kz", "password": "Reader2026", "full_name": "Двойник"}
    )
    assert again.status_code == 409 and again.json()["details"] == [
        {"field": "email", "message": "Пользователь с таким email уже зарегистрирован"}
    ]
    weak = client.post(
        "/api/v1/auth/register", json={"email": "w@example.kz", "password": "onlyletters", "full_name": "Слабый"}
    )
    assert weak.status_code == 422

    tokens = client.post("/api/v1/auth/token", data={"username": "new@example.kz", "password": "Reader2026"}).json()
    payload = jwt.decode(tokens["access_token"], options={"verify_signature": False})
    assert set(payload) == {"sub", "role", "exp", "iat", "type"} and payload["type"] == "access"
    assert timedelta(minutes=15) <= timedelta(seconds=payload["exp"] - payload["iat"]) <= timedelta(minutes=30)
    me = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {tokens['access_token']}"})
    assert me.status_code == 200 and me.json()["email"] == "new@example.kz"
    new = client.post("/api/v1/auth/refresh", json={"refresh_token": tokens["refresh_token"]})
    assert new.status_code == 200 and new.json()["access_token"]
    # access-токен нельзя использовать как refresh и наоборот
    assert client.post("/api/v1/auth/refresh", json={"refresh_token": tokens["access_token"]}).status_code == 401
    bad = {"Authorization": f"Bearer {tokens['refresh_token']}"}
    assert client.get("/api/v1/auth/me", headers=bad).status_code == 401


def test_same_message_for_any_login_failure(client):
    wrong_pw = client.post("/api/v1/auth/token", data={"username": "aigerim@example.kz", "password": "Wrong2026"})
    no_user = client.post("/api/v1/auth/token", data={"username": "ghost@example.kz", "password": "Wrong2026"})
    no_pw_set = client.post("/api/v1/auth/token", data={"username": "dana@example.kz", "password": "Wrong2026"})
    assert wrong_pw.status_code == no_user.status_code == no_pw_set.status_code == 401
    bodies = [{k: v for k, v in r.json().items() if k != "request_id"} for r in (wrong_pw, no_user, no_pw_set)]
    assert bodies[0] == bodies[1] == bodies[2]
    assert bodies[0] == {"code": "unauthorized", "message": "Неверный email или пароль", "details": None}
    assert wrong_pw.headers["www-authenticate"] == "Bearer"


def test_tampered_and_expired_tokens(client):
    now = datetime.now(UTC)
    forged = jwt.encode(
        {"sub": "1", "role": "librarian", "iat": now, "exp": now + timedelta(minutes=5), "type": "access"},
        "not-the-real-secret-key-but-long-enough-0123456789",
        algorithm="HS256",
    )
    expired = jwt.encode(
        {
            "sub": "1",
            "role": "librarian",
            "iat": now - timedelta(hours=2),
            "exp": now - timedelta(hours=1),
            "type": "access",
        },
        settings.secret_key,
        algorithm="HS256",
    )
    for token in (forged, expired, "garbage"):
        r = client.post("/api/v1/books", json=NEW_BOOK, headers={"Authorization": f"Bearer {token}"})
        assert r.status_code == 401


@pytest.mark.parametrize("role", ["guest", "member", "librarian"])
def test_permission_matrix(client, role):
    """3 роли × 6 операций — та же таблица, что в PR."""
    accounts = {
        "member": ("aigerim@example.kz", MEMBER_PASSWORD),
        "librarian": ("daniyal@example.kz", LIBRARIAN_PASSWORD),
    }
    headers = login(client, *accounts[role]) if role in accounts else {}
    librarian = login(client, "daniyal@example.kz", LIBRARIAN_PASSWORD)
    victim_loan = 9  # выдача Тимура (user 3) из seed.sql

    def code(method, url, **kw):
        return client.request(method, url, headers=headers, **kw).status_code

    expected = {
        "guest": [200, 401, 401, 401, 401, 401],
        "member": [200, 403, 403, 201, 200, 404],
        "librarian": [200, 201, 204, 201, 200, 200],
    }[role]
    book_id = client.post("/api/v1/books", json=NEW_BOOK, headers=librarian).json()["id"]
    got = [
        code("GET", "/api/v1/books"),
        code("POST", "/api/v1/books", json={**NEW_BOOK, "isbn": "9990000000002"}),
        code("DELETE", f"/api/v1/books/{book_id}"),
        code("POST", "/api/v1/loans", json={"book_id": 3}),
        code("GET", "/api/v1/loans"),
        code("GET", f"/api/v1/loans/{victim_loan}"),
    ]
    assert got == expected


def test_member_sees_only_own_loans(client, member):
    mine = client.get("/api/v1/loans", params={"size": 100, "user_id": 3}, headers=member).json()
    assert mine["total"] == 4 and {loan["user_id"] for loan in mine["items"]} == {2}  # фильтр чужого id не помогает
    assert client.patch("/api/v1/loans/9", json={"returned": True}, headers=member).status_code == 404
    assert client.post("/api/v1/loans", json={"book_id": 3, "user_id": 3}, headers=member).status_code == 403


def test_cors_only_allowed_origins(client):
    ok = client.options(
        "/api/v1/books", headers={"Origin": "http://localhost:5173", "Access-Control-Request-Method": "GET"}
    )
    evil = client.options(
        "/api/v1/books", headers={"Origin": "https://evil.example", "Access-Control-Request-Method": "GET"}
    )
    assert ok.headers.get("access-control-allow-origin") == "http://localhost:5173"
    assert "access-control-allow-origin" not in evil.headers
