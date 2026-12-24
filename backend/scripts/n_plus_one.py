"""Демонстрация проблемы N+1 и её устранения.

python -m scripts.n_plus_one
Печатает SQL-запросы, которые отправляются в PostgreSQL при выводе 30 книг с автором и жанрами.
"""

from collections.abc import Callable

from sqlalchemy import event, select
from sqlalchemy.orm import Session, selectinload

from app.db.session import engine
from app.models import Book, BookGenre


def run(title: str, load: Callable[[Session], list[Book]]) -> None:
    queries: list[str] = []

    def log(_conn: object, _cursor: object, statement: str, *_args: object) -> None:
        queries.append(" ".join(statement.split())[:110])

    event.listen(engine, "before_cursor_execute", log)
    with Session(engine) as db:
        books = load(db)
        for book in books:  # как при сериализации списка в JSON
            _ = book.author.name, [link.genre.code for link in book.genre_links]
    event.remove(engine, "before_cursor_execute", log)

    print(f"\n===== {title}: {len(queries)} запросов к БД =====")
    for i, sql in enumerate(queries[:6], 1):
        print(f"{i:>3}. {sql}")
    if len(queries) > 6:
        print(f"  ... и ещё {len(queries) - 6} похожих запросов")


def lazy(db: Session) -> list[Book]:
    return list(db.scalars(select(Book).order_by(Book.id)))


def eager(db: Session) -> list[Book]:
    stmt = (
        select(Book)
        .options(selectinload(Book.author), selectinload(Book.genre_links).selectinload(BookGenre.genre))
        .order_by(Book.id)
    )
    return list(db.scalars(stmt))


if __name__ == "__main__":
    run("ДО (ленивая загрузка, N+1)", lazy)
    run("ПОСЛЕ (selectinload)", eager)
