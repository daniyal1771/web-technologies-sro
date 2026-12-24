"""Схемы авторов: отдельные для создания, обновления и чтения."""

from datetime import date
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, field_validator

Name = Annotated[str, Field(min_length=2, max_length=100, examples=["Дж. Р. Р. Толкин"])]
Country = Annotated[str, Field(min_length=2, max_length=60, examples=["Великобритания"])]
BirthYear = Annotated[int, Field(ge=1000, examples=[1892])]


def _check_birth_year(value: int | None) -> int | None:
    """Пользовательский валидатор: год рождения не может быть в будущем."""
    if value is not None and value > date.today().year:
        raise ValueError("год рождения не может быть в будущем")
    return value


def _clean_name(value: str | None) -> str | None:
    """Пользовательский валидатор: убираем лишние пробелы, имя не из одних цифр."""
    if value is None:
        return value
    value = " ".join(value.split())
    if value.replace(" ", "").isdigit():
        raise ValueError("имя не может состоять только из цифр")
    return value


class AuthorCreate(BaseModel):
    """Что клиент присылает при создании автора."""

    model_config = ConfigDict(extra="forbid")

    name: Name
    country: Country
    birth_year: BirthYear | None = None

    _name = field_validator("name")(_clean_name)
    _year = field_validator("birth_year")(_check_birth_year)


class AuthorUpdate(BaseModel):
    """Частичное обновление: все поля необязательные."""

    model_config = ConfigDict(extra="forbid")

    name: Name | None = None
    country: Country | None = None
    birth_year: BirthYear | None = None

    _name = field_validator("name")(_clean_name)
    _year = field_validator("birth_year")(_check_birth_year)


class AuthorRead(BaseModel):
    """Что сервер отдаёт клиенту (служебные поля не попадают)."""

    id: int
    name: str
    country: str
    birth_year: int | None
    books_count: int = Field(ge=0, description="Сколько книг автора в каталоге")
