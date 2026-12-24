"""Общие схемы: ошибка и конверт для списков."""

from typing import Generic, TypeVar

from pydantic import BaseModel, Field

T = TypeVar("T")


class FieldError(BaseModel):
    field: str = Field(examples=["isbn"])
    message: str = Field(examples=["ISBN должен содержать 10 или 13 цифр"])


class ErrorOut(BaseModel):
    """Единый формат ошибки. Текст исключений Python клиенту не отдаётся."""

    detail: str = Field(examples=["Книга не найдена"])
    errors: list[FieldError] | None = Field(default=None, description="Ошибки по полям (только для 422)")


class Page(BaseModel, Generic[T]):
    """Конверт для списка: элементы и данные пагинации."""

    items: list[T]
    total: int = Field(ge=0, description="Сколько записей всего (с учётом фильтров)")
    page: int = Field(ge=1)
    size: int = Field(ge=1)
