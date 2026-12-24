"""Зависимости: хранилище и репозитории. В тестах get_storage подменяется."""

from typing import Annotated

from fastapi import Depends, Request

from app.repositories.authors import AuthorRepository
from app.repositories.books import BookRepository
from app.repositories.storage import Storage


def get_storage(request: Request) -> Storage:
    storage: Storage = request.app.state.storage
    return storage


StorageDep = Annotated[Storage, Depends(get_storage)]


def get_book_repo(storage: StorageDep) -> BookRepository:
    return BookRepository(storage)


def get_author_repo(storage: StorageDep) -> AuthorRepository:
    return AuthorRepository(storage)


Books = Annotated[BookRepository, Depends(get_book_repo)]
Authors = Annotated[AuthorRepository, Depends(get_author_repo)]
