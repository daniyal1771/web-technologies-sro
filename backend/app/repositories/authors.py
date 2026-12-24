"""Репозиторий авторов."""

from app.core.errors import ConflictError, NotFoundError
from app.repositories.storage import Record, Storage, now
from app.schemas.author import AuthorCreate, AuthorUpdate


class AuthorRepository:
    def __init__(self, storage: Storage) -> None:
        self.s = storage

    def _with_count(self, record: Record) -> Record:
        count = sum(1 for b in self.s.books.values() if b["author_id"] == record["id"])
        return {**record, "books_count": count}

    def list(self, q: str | None, offset: int, limit: int) -> tuple[list[Record], int]:
        rows = list(self.s.authors.values())
        if q:
            rows = [a for a in rows if q.lower() in a["name"].lower()]
        rows.sort(key=lambda a: a["name"])
        return [self._with_count(a) for a in rows[offset : offset + limit]], len(rows)

    def get(self, author_id: int) -> Record:
        record = self.s.authors.get(author_id)
        if record is None:
            raise NotFoundError("Автор не найден")
        return self._with_count(record)

    def exists(self, author_id: int) -> bool:
        return author_id in self.s.authors

    def create(self, data: AuthorCreate) -> Record:
        aid = self.s.new_id("authors")
        self.s.authors[aid] = {"id": aid, **data.model_dump(), "created_at": now(), "updated_at": now()}
        return self.get(aid)

    def update(self, author_id: int, data: AuthorUpdate) -> Record:
        record = self.s.authors.get(author_id)
        if record is None:
            raise NotFoundError("Автор не найден")
        # меняются только переданные поля
        self.s.authors[author_id] = {**record, **data.model_dump(exclude_unset=True), "updated_at": now()}
        return self.get(author_id)

    def delete(self, author_id: int) -> None:
        if author_id not in self.s.authors:
            raise NotFoundError("Автор не найден")
        if any(b["author_id"] == author_id for b in self.s.books.values()):
            raise ConflictError("Нельзя удалить автора, у которого есть книги")
        del self.s.authors[author_id]
