"""Описание кодов ошибок для Swagger UI: модель ErrorOut и свой пример для каждого кода."""

from typing import Any

from app.schemas.common import ErrorOut

RID = "3f2a9c0e7b1d4e5f8a6b2c1d0e9f8a7b"


def _ex(code: str, message: str, details: list[dict[str, str]] | None = None) -> dict[str, Any]:
    return {"code": code, "message": message, "details": details, "request_id": RID}


_DOCS: dict[int, tuple[str, dict[str, Any]]] = {
    401: ("Нет токена или токен недействителен", _ex("unauthorized", "Требуется вход")),
    403: ("Недостаточно прав", _ex("forbidden", "Недостаточно прав для этой операции")),
    404: ("Запись не найдена", _ex("not_found", "Книга не найдена")),
    409: (
        "Конфликт: такая запись уже есть или её нельзя удалить",
        _ex("conflict", "Книга с таким ISBN уже существует"),
    ),
    422: (
        "Данные не прошли проверку",
        _ex(
            "validation_error",
            "Данные не прошли проверку",
            [{"field": "isbn", "message": "ISBN должен содержать 10 или 13 цифр"}],
        ),
    ),
}


def errors(*codes: int) -> dict[int | str, dict[str, Any]]:
    """responses= для эндпоинта: перечень возможных кодов ошибок с моделью и примером."""
    return {
        code: {
            "model": ErrorOut,
            "description": _DOCS[code][0],
            "content": {"application/json": {"example": _DOCS[code][1]}},
        }
        for code in codes
    }
