"""Зависимости: сессия БД (одна на запрос) и сервисы."""

from typing import Annotated

from fastapi import Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.services.authors import AuthorService
from app.services.books import BookService
from app.services.loans import LoanService

DB = Annotated[Session, Depends(get_db)]


def get_book_service(db: DB) -> BookService:
    return BookService(db)


def get_author_service(db: DB) -> AuthorService:
    return AuthorService(db)


def get_loan_service(db: DB) -> LoanService:
    return LoanService(db)


Books = Annotated[BookService, Depends(get_book_service)]
Authors = Annotated[AuthorService, Depends(get_author_service)]
Loans = Annotated[LoanService, Depends(get_loan_service)]
