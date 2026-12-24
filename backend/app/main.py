"""Точка входа BookNest API: только сборка приложения."""

import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.config import settings
from app.core.errors import register_error_handlers
from app.core.logging import add_logging_middleware
from app.repositories.storage import Storage, seed
from app.routers import authors, books, health

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")

DESCRIPTION = """
REST API электронной библиотеки **BookNest**: книги и авторы.

* Список возвращается в конверте `{items, total, page, size}`.
* Ошибки: `404` — не найдено, `409` — конфликт (дубликат ISBN, у автора есть книги),
  `422` — данные не прошли проверку.
* Данные хранятся в памяти и сбрасываются при перезапуске.
"""


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    app.state.storage = seed(Storage())  # хранилище создаётся при старте
    yield


def create_app() -> FastAPI:
    app = FastAPI(title=settings.app_name, version=settings.version, description=DESCRIPTION, lifespan=lifespan)
    add_logging_middleware(app)
    register_error_handlers(app)
    app.include_router(health.router)
    app.include_router(books.router, prefix=settings.api_prefix)
    app.include_router(authors.router, prefix=settings.api_prefix)
    return app


app = create_app()
