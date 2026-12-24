"""Проверка всех веток: 200, 201, 204, 404, 409, 422. Хранилище подменяется через зависимость."""

import pytest
from fastapi.testclient import TestClient

from app.core.deps import get_storage
from app.main import app
from app.repositories.storage import Storage, seed

BOOK = {
    "title": "Новая книга",
    "author_id": 1,
    "isbn": "978-0-00-000000-1",
    "year": 2020,
    "genre": "fantasy",
    "pages": 100,
    "copies_total": 2,
    "copies_available": 1,
}


@pytest.fixture
def client():
    storage = seed(Storage())
    app.dependency_overrides[get_storage] = lambda: storage
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


def test_health(client):
    assert client.get("/health").json() == {"status": "ok"}


def test_list_envelope_filters_sort(client):
    r = client.get("/api/v1/books", params={"genre": "fantasy", "available_only": True, "size": 1})
    body = r.json()
    assert r.status_code == 200 and body["total"] == 1 and body["size"] == 1 and len(body["items"]) == 1
    r = client.get("/api/v1/books", params={"sort": "-year"})
    years = [b["year"] for b in r.json()["items"]]
    assert years == sorted(years, reverse=True)
    assert client.get("/api/v1/books", params={"sort": "price"}).status_code == 422
    assert client.get("/api/v1/books", params={"q": "хоббит"}).json()["total"] == 1


def test_read_hides_internal_fields(client):
    book = client.get("/api/v1/books/1").json()
    assert "internal_note" not in book and "created_at" not in book and book["available"] is True


def test_create_201_conflict_409_validation_422(client):
    r = client.post("/api/v1/books", json=BOOK)
    assert r.status_code == 201 and r.json()["isbn"] == "9780000000001"
    assert client.post("/api/v1/books", json=BOOK).status_code == 409
    bad = {**BOOK, "isbn": "123", "copies_available": 5}
    assert client.post("/api/v1/books", json=bad).status_code == 422
    assert client.post("/api/v1/books", json={**BOOK, "isbn": "1111111111", "year": 3000}).status_code == 422
    assert client.post("/api/v1/books", json={**BOOK, "isbn": "1111111111", "author_id": 99}).status_code == 422


def test_patch_only_given_fields_and_404(client):
    r = client.patch("/api/v1/books/1", json={"pages": 333})
    assert r.status_code == 200 and r.json()["pages"] == 333 and r.json()["title"].startswith("Хоббит")
    assert client.patch("/api/v1/books/999", json={"pages": 1}).status_code == 404
    assert client.patch("/api/v1/books/1", json={"isbn": "9785170901425"}).status_code == 409


def test_delete_204_without_body_and_404(client):
    r = client.delete("/api/v1/books/1")
    assert r.status_code == 204 and r.content == b""
    assert client.delete("/api/v1/books/1").status_code == 404
    assert client.get("/api/v1/books/1").status_code == 404


def test_authors_crud_and_nested(client):
    r = client.get("/api/v1/authors/1/books")
    assert r.status_code == 200 and r.json()["total"] == 2
    assert client.get("/api/v1/authors/99/books").status_code == 404
    new = client.post(
        "/api/v1/authors", json={"name": "  Мухтар   Ауэзов ", "country": "Казахстан", "birth_year": 1897}
    )
    assert new.status_code == 201 and new.json()["name"] == "Мухтар Ауэзов"
    aid = new.json()["id"]
    assert client.patch(f"/api/v1/authors/{aid}", json={"country": "КазССР"}).json()["country"] == "КазССР"
    assert client.post("/api/v1/authors", json={"name": "12345", "country": "KZ"}).status_code == 422
    assert client.delete("/api/v1/authors/1").status_code == 409
    assert client.delete(f"/api/v1/authors/{aid}").status_code == 204


def test_422_format(client):
    r = client.post("/api/v1/books", json={**BOOK, "isbn": "12"})
    body = r.json()
    assert r.status_code == 422 and body["detail"] == "Данные не прошли проверку"
    assert body["errors"][0] == {"field": "isbn", "message": "ISBN должен содержать 10 или 13 цифр"}
