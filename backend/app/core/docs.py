"""Описание кодов ошибок для Swagger UI: модель ErrorOut и свой пример для каждого кода."""

from typing import Any

from app.schemas.common import ErrorOut

_DOCS: dict[int, tuple[str, dict[str, Any]]] = {
    401: ("Нет токена или токен недействителен", {"detail": "Требуется вход"}),
    403: ("Недостаточно прав", {"detail": "Недостаточно прав для этой операции"}),
    404: ("Запись не найдена", {"detail": "Книга не найдена"}),
    409: ("Конфликт: такая запись уже есть или её нельзя удалить", {"detail": "Книга с таким ISBN уже существует"}),
    422: (
        "Данные не прошли проверку",
        {
            "detail": "Данные не прошли проверку",
            "errors": [{"field": "isbn", "message": "ISBN должен содержать 10 или 13 цифр"}],
        },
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
