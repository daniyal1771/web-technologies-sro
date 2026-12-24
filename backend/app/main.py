"""Точка входа BookNest API: только сборка приложения."""

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.core.errors import register_error_handlers
from app.core.logging import add_logging_middleware
from app.routers import auth, authors, books, health, loans

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")

DESCRIPTION = """
REST API электронной библиотеки **BookNest**: книги и авторы.

* Список возвращается в конверте `{items, total, page, size}`.
* Ошибки: `404` — не найдено, `409` — конфликт (дубликат ISBN, нет свободных экземпляров),
  `422` — данные не прошли проверку.
* Данные хранятся в PostgreSQL, схема создаётся миграциями Alembic.
* Вход: `POST /api/v1/auth/token` (кнопка **Authorize**). Читать каталог можно без входа,
  изменять — только роли `librarian`; выдачи — только после входа, читатель видит только свои.
"""


def create_app() -> FastAPI:
    app = FastAPI(title=settings.app_name, version=settings.version, description=DESCRIPTION)
    add_logging_middleware(app)
    # CORS: только явный список источников (allow_origins=["*"] вместе с credentials запрещён)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PATCH", "DELETE"],
        allow_headers=["Authorization", "Content-Type", "X-Client"],
    )
    register_error_handlers(app)
    app.include_router(health.router)
    app.include_router(auth.router, prefix=settings.api_prefix)
    app.include_router(books.router, prefix=settings.api_prefix)
    app.include_router(authors.router, prefix=settings.api_prefix)
    app.include_router(loans.router, prefix=settings.api_prefix)
    return app


app = create_app()
