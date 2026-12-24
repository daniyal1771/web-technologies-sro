"""Описание кодов ошибок для Swagger UI."""

from typing import Any

from app.schemas.common import ErrorOut

_DESCRIPTIONS = {
    404: "Запись не найдена",
    409: "Конфликт: такая запись уже есть или её нельзя удалить",
    422: "Данные не прошли проверку",
}


def errors(*codes: int) -> dict[int | str, dict[str, Any]]:
    """responses= для эндпоинта: перечень возможных кодов ошибок с моделью ErrorOut."""
    return {code: {"model": ErrorOut, "description": _DESCRIPTIONS[code]} for code in codes}
