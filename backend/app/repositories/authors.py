"""Репозиторий авторов."""

from sqlalchemy import exists, func, select
from sqlalchemy.orm import Session

from app.models import Author, Book

BOOKS_COUNT = select(func.count(Book.id)).where(Book.author_id == Author.id).correlate(Author).scalar_subquery()


class AuthorRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def find(self, q: str | None, offset: int, limit: int) -> tuple[list[tuple[Author, int]], int]:
        cond = Author.name.ilike(f"%{q}%") if q else True
        total = self.db.scalar(select(func.count(Author.id)).where(cond)) or 0
        stmt = select(Author, BOOKS_COUNT).where(cond).order_by(Author.name, Author.id).offset(offset).limit(limit)
        return [(a, n) for a, n in self.db.execute(stmt).all()], total

    def get(self, author_id: int) -> tuple[Author, int] | None:
        row = self.db.execute(select(Author, BOOKS_COUNT).where(Author.id == author_id)).first()
        return (row[0], row[1]) if row else None

    def exists(self, author_id: int) -> bool:
        return bool(self.db.scalar(select(exists().where(Author.id == author_id))))

    def has_books(self, author_id: int) -> bool:
        return bool(self.db.scalar(select(exists().where(Book.author_id == author_id))))

    def add(self, author: Author) -> None:
        self.db.add(author)
        self.db.flush()

    def delete(self, author: Author) -> None:
        self.db.delete(author)
        self.db.flush()
