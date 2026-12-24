"""Пагинация как зависимость — используется в нескольких эндпоинтах."""

from dataclasses import dataclass
from typing import Annotated

from fastapi import Depends, Query

from app.config import settings


@dataclass(frozen=True)
class PageParams:
    page: int
    size: int

    @property
    def offset(self) -> int:
        return (self.page - 1) * self.size


def pagination(
    page: Annotated[int, Query(ge=1, description="Номер страницы, с 1")] = 1,
    size: Annotated[int, Query(ge=1, le=settings.max_page_size, description="Записей на странице")] = (
        settings.default_page_size
    ),
) -> PageParams:
    return PageParams(page=page, size=size)


Pagination = Annotated[PageParams, Depends(pagination)]
