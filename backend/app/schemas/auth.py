"""Схемы аутентификации. В UserRead нет хеша пароля."""

import re
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

Email = Annotated[str, Field(max_length=254, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$", examples=["reader@example.kz"])]
Role = Literal["member", "librarian"]


class RegisterIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    email: Email
    password: str = Field(min_length=8, max_length=72, examples=["Reader2026"])
    full_name: str = Field(min_length=2, max_length=100, examples=["Иван Петров"])

    @field_validator("email")
    @classmethod
    def _lower(cls, value: str) -> str:
        return value.strip().lower()

    @field_validator("password")
    @classmethod
    def _strong(cls, value: str) -> str:
        """Пароль: минимум 8 символов, есть и буквы, и цифры."""
        if not (re.search(r"[A-Za-zА-Яа-я]", value) and re.search(r"\d", value)):
            raise ValueError("пароль должен содержать и буквы, и цифры")
        return value


class RefreshIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    refresh_token: str


class TokenOut(BaseModel):
    access_token: str
    refresh_token: str
    token_type: Literal["bearer"] = "bearer"


class UserRead(BaseModel):
    id: int
    email: str
    full_name: str | None
    role: Role
