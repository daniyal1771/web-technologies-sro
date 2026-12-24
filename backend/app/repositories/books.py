"""Репозиторий книг: фильтрация, сортировка, CRUD."""

from app.core.errors import ConflictError, NotFoundError, UnprocessableError
from app.repositories.storage import Record, Storage, now
from app.schemas.book import BookCreate, BookUpdate


class BookRepository:
    def __init__(self, storage: Storage) -> None:
        self.s = storage

    @staticmethod
    def _read(record: Record) -> Record:
        return {**record, "available": record["copies_available"] > 0}

    def list(
        self,
        *,
        q: str | None = None,
        genre: str | None = None,
        available_only: bool = False,
        author_id: int | None = None,
        sort: str = "title",
        offset: int = 0,
        limit: int = 20,
    ) -> tuple[list[Record], int]:
        rows = list(self.s.books.values())
        if q:
            rows = [b for b in rows if q.lower() in b["title"].lower()]
        if genre:
            rows = [b for b in rows if b["genre"] == genre]
        if available_only:
            rows = [b for b in rows if b["copies_available"] > 0]
        if author_id is not None:
            rows = [b for b in rows if b["author_id"] == author_id]
        # сортировка по нескольким полям: "genre,-year" — сначала последнее поле
        for key in reversed(sort.split(",")):
            field = key.lstrip("-")
            rows.sort(key=lambda b, f=field: b[f], reverse=key.startswith("-"))
        return [self._read(b) for b in rows[offset : offset + limit]], len(rows)

    def get(self, book_id: int) -> Record:
        record = self.s.books.get(book_id)
        if record is None:
            raise NotFoundError("Книга не найдена")
        return self._read(record)

    def _check_isbn(self, isbn: str, self_id: int | None = None) -> None:
        if any(b["isbn"] == isbn and b["id"] != self_id for b in self.s.books.values()):
            raise ConflictError("Книга с таким ISBN уже существует")

    def _check_author(self, author_id: int) -> None:
        if author_id not in self.s.authors:
            raise UnprocessableError("Автор с таким id не существует")

    def create(self, data: BookCreate) -> Record:
        self._check_author(data.author_id)
        self._check_isbn(data.isbn)
        bid = self.s.new_id("books")
        self.s.books[bid] = {
            "id": bid,
            **data.model_dump(),
            "created_at": now(),
            "updated_at": now(),
            "internal_note": "",
        }
        return self.get(bid)

    def update(self, book_id: int, data: BookUpdate) -> Record:
        record = self.s.books.get(book_id)
        if record is None:
            raise NotFoundError("Книга не найдена")
        changes = data.model_dump(exclude_unset=True)  # только переданные поля
        if "author_id" in changes:
            self._check_author(changes["author_id"])
        if "isbn" in changes:
            self._check_isbn(changes["isbn"], book_id)
        merged = {**record, **changes}
        if merged["copies_available"] > merged["copies_total"]:
            raise UnprocessableError("copies_available не может быть больше copies_total")
        self.s.books[book_id] = {**merged, "updated_at": now()}
        return self.get(book_id)

    def delete(self, book_id: int) -> None:
        if self.s.books.pop(book_id, None) is None:
            raise NotFoundError("Книга не найдена")
