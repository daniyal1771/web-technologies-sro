"""Общие схемы: ошибка и конверт для списков."""

from typing import Generic, TypeVar

from pydantic import BaseModel, Field

T = TypeVar("T")


class FieldError(BaseModel):
    field: str = Field(examples=["isbn"])
    message: str = Field(examples=["ISBN должен содержать 10 или 13 цифр"])


class ErrorOut(BaseModel):
    """Единый формат ошибки. Текст исключений Python клиенту не отдаётся."""

    code: str = Field(examples=["not_found"], description="Машинный код ошибки")
    message: str = Field(examples=["Книга не найдена"], description="Сообщение для пользователя")
    details: list[FieldError] | None = Field(default=None, description="Ошибки по полям (422)")
    request_id: str = Field(examples=["3f2a9c0e7b1d4e5f8a6b2c1d0e9f8a7b"], description="Как в заголовке X-Request-ID")


class Page(BaseModel, Generic[T]):
    """Конверт для списка: элементы и данные пагинации."""

    items: list[T]
    total: int = Field(ge=0, description="Сколько записей всего (с учётом фильтров)")
    page: int = Field(ge=1)
    size: int = Field(ge=1)
