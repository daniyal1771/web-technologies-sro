"""Схемы книг: Create / Update / Read."""

from datetime import date
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

Genre = Literal["fantasy", "classic", "science", "detective", "other"]
Title = Annotated[str, Field(min_length=1, max_length=200, examples=["Хоббит, или Туда и обратно"])]
Year = Annotated[int, Field(ge=1450, examples=[1937])]
Pages = Annotated[int, Field(ge=1, le=10000, examples=[320])]
Copies = Annotated[int, Field(ge=0, le=1000, examples=[3])]


def _normalize_isbn(value: str | None) -> str | None:
    """Пользовательский валидатор: ISBN — 10 или 13 цифр, дефисы и пробелы убираются."""
    if value is None:
        return value
    digits = value.replace("-", "").replace(" ", "")
    if not (digits.isdigit() and len(digits) in (10, 13)):
        raise ValueError("ISBN должен содержать 10 или 13 цифр")
    return digits


def _check_year(value: int | None) -> int | None:
    """Пользовательский валидатор: год издания не может быть в будущем."""
    if value is not None and value > date.today().year:
        raise ValueError("год издания не может быть в будущем")
    return value


class BookCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: Title
    author_id: int = Field(ge=1, examples=[1])
    isbn: str = Field(examples=["978-5-17-080923-3"])
    year: Year
    genre: Genre
    pages: Pages
    copies_total: Copies = 1
    copies_available: Copies = 1

    _isbn = field_validator("isbn")(_normalize_isbn)
    _year = field_validator("year")(_check_year)

    @model_validator(mode="after")
    def _available_not_more_than_total(self) -> "BookCreate":
        """Межполевое правило: доступных экземпляров не больше, чем всего."""
        if self.copies_available > self.copies_total:
            raise ValueError("copies_available не может быть больше copies_total")
        return self


class BookUpdate(BaseModel):
    """Частичное обновление (PATCH): меняются только переданные поля."""

    model_config = ConfigDict(extra="forbid")

    title: Title | None = None
    author_id: int | None = Field(default=None, ge=1)
    isbn: str | None = None
    year: Year | None = None
    genre: Genre | None = None
    pages: Pages | None = None
    copies_total: Copies | None = None
    copies_available: Copies | None = None

    _isbn = field_validator("isbn")(_normalize_isbn)
    _year = field_validator("year")(_check_year)


class BookRead(BaseModel):
    id: int
    title: str
    author_id: int
    isbn: str
    year: int
    genre: Genre
    pages: int
    copies_total: int
    copies_available: int
    available: bool = Field(description="Есть ли свободный экземпляр")
