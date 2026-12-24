"""Все эндпоинты ЛР 7 на PostgreSQL + выдача книг."""

from sqlalchemy import event

from app.db.session import engine

BOOK = {
    "title": "Новая книга",
    "author_id": 1,
    "isbn": "978-0-00-000000-1",
    "year": 2020,
    "genre": "fantasy",
    "pages": 100,
    "copies_total": 2,
}


def test_health(client):
    assert client.get("/health").json() == {"status": "ok"}


def test_list_contract_filters_sort(client):
    body = client.get("/api/v1/books", params={"size": 5}).json()
    assert body["total"] == 30 and body["page"] == 1 and body["size"] == 5 and len(body["items"]) == 5
    item = body["items"][0]
    assert {
        "id",
        "title",
        "author_id",
        "isbn",
        "year",
        "genre",
        "pages",
        "copies_total",
        "copies_available",
        "available",
        "genres",
        "author",
    } <= item.keys()
    years = [b["year"] for b in client.get("/api/v1/books", params={"sort": "-year"}).json()["items"]]
    assert years == sorted(years, reverse=True)
    fantasy = client.get("/api/v1/books", params={"genre": "fantasy"}).json()
    assert fantasy["total"] == 8 and all("fantasy" in b["genres"] for b in fantasy["items"])
    free = client.get("/api/v1/books", params={"available_only": True, "size": 100}).json()
    assert free["total"] == 26 and all(b["available"] for b in free["items"])  # 4 книги выданы целиком
    assert client.get("/api/v1/books", params={"q": "убийство"}).json()["total"] == 2
    assert client.get("/api/v1/books", params={"sort": "price"}).status_code == 422


def test_no_n_plus_one(client):
    queries = []
    listener = lambda *args: queries.append(args[2])  # noqa: E731
    event.listen(engine, "before_cursor_execute", listener)
    try:
        client.get("/api/v1/books", params={"size": 30})
    finally:
        event.remove(engine, "before_cursor_execute", listener)
    assert len(queries) <= 5, queries  # count + книги + авторы + связи жанров + жанры


def test_book_crud(client):
    r = client.post("/api/v1/books", json={**BOOK, "extra_genres": ["classic"]})
    assert r.status_code == 201 and r.json()["genres"] == ["fantasy", "classic"] and r.json()["isbn"] == "9780000000001"
    bid = r.json()["id"]
    assert client.post("/api/v1/books", json=BOOK).status_code == 409
    assert client.post("/api/v1/books", json={**BOOK, "isbn": "1111111111", "author_id": 99}).status_code == 422
    assert client.post("/api/v1/books", json={**BOOK, "isbn": "12"}).status_code == 422
    p = client.patch(f"/api/v1/books/{bid}", json={"pages": 333, "genre": "science"})
    assert p.status_code == 200 and p.json()["pages"] == 333 and p.json()["genre"] == "science"
    assert client.patch("/api/v1/books/999", json={"pages": 1}).status_code == 404
    assert client.delete(f"/api/v1/books/{bid}").status_code == 204
    assert client.get(f"/api/v1/books/{bid}").status_code == 404
    assert client.delete("/api/v1/books/1").status_code == 409  # есть история выдач


def test_authors(client):
    assert client.get("/api/v1/authors/1/books").json()["total"] == 6
    assert client.get("/api/v1/authors/99/books").status_code == 404
    new = client.post("/api/v1/authors", json={"name": "Мухтар  Ауэзов", "country": "Казахстан", "birth_year": 1897})
    assert new.status_code == 201 and new.json()["name"] == "Мухтар Ауэзов"
    assert client.delete("/api/v1/authors/1").status_code == 409
    assert client.delete(f"/api/v1/authors/{new.json()['id']}").status_code == 204


def test_loans_transaction(client):
    ok = client.post("/api/v1/loans", json={"book_id": 3, "user_id": 7})
    assert ok.status_code == 201 and ok.json()["overdue"] is False
    assert client.get("/api/v1/books/3").json()["copies_available"] == 1
    assert client.post("/api/v1/loans", json={"book_id": 3, "user_id": 7}).status_code == 409  # уже на руках
    assert client.post("/api/v1/loans", json={"book_id": 5, "user_id": 7}).status_code == 409  # нет экземпляров
    assert client.post("/api/v1/loans", json={"book_id": 999, "user_id": 7}).status_code == 404
    assert client.get("/api/v1/loans", params={"overdue": True}).json()["total"] == 6
    lid = ok.json()["id"]
    back = client.patch(f"/api/v1/loans/{lid}", json={"returned": True})
    assert back.status_code == 200 and back.json()["returned_at"] is not None
    assert client.patch(f"/api/v1/loans/{lid}", json={"returned": True}).status_code == 409
