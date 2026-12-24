"""Единый формат ошибок {code, message, details, request_id} и идентификатор запроса."""

import logging

from fastapi.testclient import TestClient

from app.core.request_id import RequestIdFilter
from app.main import create_app

ERROR_KEYS = {"code", "message", "details", "request_id"}


def test_404_has_unified_format_and_request_id(client):
    r = client.get("/api/v1/books/999")
    assert r.status_code == 404 and set(r.json()) == ERROR_KEYS
    assert r.json()["code"] == "not_found" and r.json()["message"] == "Книга не найдена"
    assert r.json()["request_id"] == r.headers["x-request-id"]  # тот же id, что в заголовке


def test_unknown_route_and_401_use_same_format(client):
    missing = client.get("/api/v1/no-such-path")
    assert missing.status_code == 404 and set(missing.json()) == ERROR_KEYS
    guest = client.post("/api/v1/books", json={})
    assert guest.status_code == 401 and guest.json()["code"] == "unauthorized"


def test_422_lists_fields_in_details(client, librarian):
    r = client.post(
        "/api/v1/books",
        json={"title": "", "author_id": 1, "isbn": "12", "year": 2020, "genre": "fantasy", "pages": 10},
        headers=librarian,
    )
    assert r.status_code == 422 and r.json()["code"] == "validation_error"
    fields = {d["field"] for d in r.json()["details"]}
    assert {"title", "isbn"} <= fields


def test_409_business_rule_no_free_copies(client, member):
    # книга 5 — единственный экземпляр уже на руках (seed.sql)
    r = client.post("/api/v1/loans", json={"book_id": 5}, headers=member)
    assert r.status_code == 409
    assert r.json()["code"] == "conflict" and r.json()["message"] == "Нет свободных экземпляров этой книги"


def test_client_request_id_is_kept_and_logged(client, caplog):
    caplog.handler.addFilter(RequestIdFilter())
    with caplog.at_level(logging.INFO, logger="booknest"):
        r = client.get("/api/v1/books/999", headers={"X-Request-ID": "lab10-test-0001"})
    assert r.headers["x-request-id"] == "lab10-test-0001" == r.json()["request_id"]
    assert any(getattr(rec, "request_id", None) == "lab10-test-0001" for rec in caplog.records)
    unsafe = client.get("/health", headers={"X-Request-ID": "<script>"})
    assert unsafe.headers["x-request-id"] != "<script>"  # небезопасный id заменяется своим


def test_500_hides_traceback():
    app = create_app()

    @app.get("/boom")
    def boom() -> None:
        raise RuntimeError("секретная деталь: пароль от базы")

    r = TestClient(app, raise_server_exceptions=False).get("/boom")
    assert r.status_code == 500 and r.json()["code"] == "internal_error"
    assert "секретная" not in r.text and "Traceback" not in r.text
    assert r.json()["request_id"] == r.headers["x-request-id"]
