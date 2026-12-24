"""Правила предметной области для книг. SQL здесь нет — только вызовы репозиториев."""

from typing import Any

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.errors import ConflictError, NotFoundError, UnprocessableError
from app.models import Book, BookGenre
from app.repositories.authors import AuthorRepository
from app.repositories.books import BookRepository
from app.schemas.book import BookCreate, BookUpdate

ISBN_TAKEN = "Книга с таким ISBN уже существует"


def to_read(book: Book, on_hand: int) -> dict[str, Any]:
    links = sorted(book.genre_links, key=lambda link: (not link.is_primary, link.genre.code))
    codes = [link.genre.code for link in links]
    free = max(book.copies_total - on_hand, 0)
    return {
        "id": book.id,
        "title": book.title,
        "author_id": book.author_id,
        "isbn": book.isbn,
        "year": book.year,
        "genre": codes[0] if codes else "other",
        "genres": codes,
        "pages": book.pages,
        "copies_total": book.copies_total,
        "copies_available": free,
        "available": free > 0,
        "author": {"id": book.author.id, "name": book.author.name},
    }


class BookService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.books = BookRepository(db)
        self.authors = AuthorRepository(db)

    def find(
        self,
        *,
        q: str | None = None,
        genre: str | None = None,
        available_only: bool = False,
        author_id: int | None = None,
        sort: str = "title",
        offset: int = 0,
        limit: int = 20,
    ) -> tuple[list[dict[str, Any]], int]:
        rows, total = self.books.find(
            q=q, genre=genre, available_only=available_only, author_id=author_id, sort=sort, offset=offset, limit=limit
        )
        return [to_read(book, on_hand) for book, on_hand in rows], total

    def get(self, book_id: int) -> dict[str, Any]:
        row = self.books.get(book_id)
        if row is None:
            raise NotFoundError("Книга не найдена")
        return to_read(*row)

    def _check_author(self, author_id: int) -> None:
        if not self.authors.exists(author_id):
            raise UnprocessableError(
                "Данные не прошли проверку", [{"field": "author_id", "message": "Автор с таким id не существует"}]
            )

    def _commit(self) -> None:
        try:
            self.db.commit()
        except IntegrityError as exc:  # одновременная вставка того же ISBN
            self.db.rollback()
            raise ConflictError(ISBN_TAKEN, [{"field": "isbn", "message": ISBN_TAKEN}]) from exc

    def create(self, data: BookCreate) -> dict[str, Any]:
        self._check_author(data.author_id)
        if self.books.isbn_taken(data.isbn):
            raise ConflictError(ISBN_TAKEN, [{"field": "isbn", "message": ISBN_TAKEN}])
        ids = self.books.genre_ids([data.genre, *data.extra_genres])
        book = Book(
            title=data.title,
            author_id=data.author_id,
            isbn=data.isbn,
            year=data.year,
            pages=data.pages,
            copies_total=data.copies_total,
        )
        book.genre_links = [BookGenre(genre_id=ids[data.genre], is_primary=True)] + [
            BookGenre(genre_id=ids[code]) for code in data.extra_genres
        ]
        self.books.add(book)
        self._commit()
        return self.get(book.id)

    def update(self, book_id: int, data: BookUpdate) -> dict[str, Any]:
        book = self.books.get_for_update(book_id)
        if book is None:
            raise NotFoundError("Книга не найдена")
        changes = data.model_dump(exclude_unset=True)
        if "author_id" in changes:
            self._check_author(changes["author_id"])
        if "isbn" in changes and self.books.isbn_taken(changes["isbn"], exclude_id=book_id):
            raise ConflictError(ISBN_TAKEN, [{"field": "isbn", "message": ISBN_TAKEN}])
        if "copies_total" in changes and changes["copies_total"] < self.books.active_loans(book_id):
            raise UnprocessableError(
                "Данные не прошли проверку",
                [{"field": "copies_total", "message": "Не может быть меньше числа выданных экземпляров"}],
            )
        genre = changes.pop("genre", None)
        for field, value in changes.items():  # меняются только переданные поля
            setattr(book, field, value)
        if genre:
            self.books.set_primary_genre(book, self.books.genre_ids([genre])[genre])
        self._commit()
        self.db.expire(book)
        return self.get(book_id)

    def delete(self, book_id: int) -> None:
        book = self.books.get_for_update(book_id)
        if book is None:
            raise NotFoundError("Книга не найдена")
        if self.books.has_loans(book_id):
            raise ConflictError("Нельзя удалить книгу с историей выдач")
        self.books.delete(book)
        self.db.commit()
