"""Правила предметной области для авторов."""

from typing import Any

from sqlalchemy.orm import Session

from app.core.errors import ConflictError, NotFoundError
from app.models import Author
from app.repositories.authors import AuthorRepository
from app.schemas.author import AuthorCreate, AuthorUpdate


def to_read(author: Author, books_count: int) -> dict[str, Any]:
    return {
        "id": author.id,
        "name": author.name,
        "country": author.country,
        "birth_year": author.birth_year,
        "books_count": books_count,
    }


class AuthorService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.repo = AuthorRepository(db)

    def find(self, q: str | None, offset: int, limit: int) -> tuple[list[dict[str, Any]], int]:
        rows, total = self.repo.find(q, offset, limit)
        return [to_read(a, n) for a, n in rows], total

    def get(self, author_id: int) -> dict[str, Any]:
        row = self.repo.get(author_id)
        if row is None:
            raise NotFoundError("Автор не найден")
        return to_read(*row)

    def ensure_exists(self, author_id: int) -> None:
        if not self.repo.exists(author_id):
            raise NotFoundError("Автор не найден")

    def create(self, data: AuthorCreate) -> dict[str, Any]:
        author = Author(**data.model_dump())
        self.repo.add(author)
        self.db.commit()
        return self.get(author.id)

    def update(self, author_id: int, data: AuthorUpdate) -> dict[str, Any]:
        row = self.repo.get(author_id)
        if row is None:
            raise NotFoundError("Автор не найден")
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(row[0], field, value)
        self.db.commit()
        return self.get(author_id)

    def delete(self, author_id: int) -> None:
        row = self.repo.get(author_id)
        if row is None:
            raise NotFoundError("Автор не найден")
        if self.repo.has_books(author_id):
            raise ConflictError("Нельзя удалить автора, у которого есть книги")
        self.repo.delete(row[0])
        self.db.commit()
