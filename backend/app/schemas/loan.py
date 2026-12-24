"""Схемы выдач."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class LoanCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    book_id: int = Field(ge=1, examples=[3])
    user_id: int | None = Field(
        default=None, ge=1, description="Только для библиотекаря; читатель всегда берёт книгу на себя"
    )
    days: int = Field(default=14, ge=1, le=60, description="На сколько дней выдаётся книга")


class LoanUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    returned: Literal[True] = Field(description="true — книгу вернули (отменить возврат нельзя)")


class LoanRead(BaseModel):
    id: int
    book_id: int
    user_id: int
    loaned_at: datetime
    due_at: datetime
    returned_at: datetime | None
    overdue: bool = Field(description="Срок прошёл, а книга не возвращена")
