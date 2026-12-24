"""Хранилище в памяти. Создаётся при старте приложения и выдаётся через зависимость."""

from dataclasses import dataclass, field
from datetime import UTC, datetime
from typing import Any

Record = dict[str, Any]


def now() -> str:
    return datetime.now(UTC).isoformat(timespec="seconds")


@dataclass
class Storage:
    """Словари с записями и счётчики идентификаторов."""

    authors: dict[int, Record] = field(default_factory=dict)
    books: dict[int, Record] = field(default_factory=dict)
    next_ids: dict[str, int] = field(default_factory=lambda: {"authors": 1, "books": 1})

    def new_id(self, table: str) -> int:
        """Генерация идентификатора: счётчик только растёт, удалённые id не переиспользуются."""
        value = self.next_ids[table]
        self.next_ids[table] = value + 1
        return value


def seed(storage: Storage) -> Storage:
    """Начальные данные для проверки в Swagger UI."""
    authors = [
        ("Дж. Р. Р. Толкин", "Великобритания", 1892),
        ("Агата Кристи", "Великобритания", 1890),
        ("Абай Кунанбаев", "Казахстан", 1845),
    ]
    for name, country, year in authors:
        aid = storage.new_id("authors")
        storage.authors[aid] = {
            "id": aid,
            "name": name,
            "country": country,
            "birth_year": year,
            "created_at": now(),
            "updated_at": now(),
        }
    books = [
        ("Хоббит, или Туда и обратно", 1, "9785170809233", 1937, "fantasy", 320, 3, 2),
        ("Властелин колец", 1, "9785170901425", 1954, "fantasy", 1120, 2, 0),
        ("Убийство в «Восточном экспрессе»", 2, "9785040897766", 1934, "detective", 256, 4, 4),
        ("Слова назидания", 3, "9786010312345", 1918, "classic", 180, 1, 1),
    ]
    for title, author_id, isbn, year, genre, pages, total, available in books:
        bid = storage.new_id("books")
        storage.books[bid] = {
            "id": bid,
            "title": title,
            "author_id": author_id,
            "isbn": isbn,
            "year": year,
            "genre": genre,
            "pages": pages,
            "copies_total": total,
            "copies_available": available,
            "created_at": now(),
            "updated_at": now(),
            "internal_note": "seed",
        }
    return storage
