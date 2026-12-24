"""Репозиторий книг: только SQL. Фильтры, сортировка и пагинация выполняются в БД."""

from sqlalchemy import Select, delete, exists, func, select
from sqlalchemy.orm import Session, selectinload

from app.models import Book, BookGenre, Genre, Loan

# сколько экземпляров сейчас на руках (коррелированный подзапрос)
ACTIVE_LOANS = (
    select(func.count(Loan.id))
    .where(Loan.book_id == Book.id, Loan.returned_at.is_(None))
    .correlate(Book)
    .scalar_subquery()
)
PRIMARY_GENRE = (
    select(Genre.code)
    .join(BookGenre, BookGenre.genre_id == Genre.id)
    .where(BookGenre.book_id == Book.id, BookGenre.is_primary)
    .correlate(Book)
    .scalar_subquery()
)
SORT_COLUMNS = {"title": Book.title, "year": Book.year, "pages": Book.pages, "genre": PRIMARY_GENRE}


class BookRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    @staticmethod
    def _filtered(
        stmt: Select, q: str | None, genre: str | None, available_only: bool, author_id: int | None
    ) -> Select:
        if q:
            stmt = stmt.where(Book.title.ilike(f"%{q}%"))
        if genre:
            stmt = stmt.where(
                exists().where(BookGenre.book_id == Book.id, BookGenre.genre_id == Genre.id, Genre.code == genre)
            )
        if available_only:
            stmt = stmt.where(Book.copies_total > ACTIVE_LOANS)
        if author_id is not None:
            stmt = stmt.where(Book.author_id == author_id)
        return stmt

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
    ) -> tuple[list[tuple[Book, int]], int]:
        total = self.db.scalar(self._filtered(select(func.count(Book.id)), q, genre, available_only, author_id)) or 0
        order = [SORT_COLUMNS[k.lstrip("-")].desc() if k.startswith("-") else SORT_COLUMNS[k] for k in sort.split(",")]
        stmt = (
            self._filtered(select(Book, ACTIVE_LOANS), q, genre, available_only, author_id)
            # жадная загрузка связей: 2 дополнительных запроса на всю страницу вместо 2 на каждую книгу
            .options(selectinload(Book.author), selectinload(Book.genre_links).selectinload(BookGenre.genre))
            .order_by(*order, Book.id)  # Book.id — стабильный порядок между запросами
            .offset(offset)
            .limit(limit)
        )
        rows = [(book, on_hand) for book, on_hand in self.db.execute(stmt).all()]
        return rows, total

    def get(self, book_id: int) -> tuple[Book, int] | None:
        stmt = (
            select(Book, ACTIVE_LOANS)
            .where(Book.id == book_id)
            .options(selectinload(Book.author), selectinload(Book.genre_links).selectinload(BookGenre.genre))
        )
        row = self.db.execute(stmt).first()
        return (row[0], row[1]) if row else None

    def get_for_update(self, book_id: int) -> Book | None:
        """Блокирует строку книги до конца транзакции (SELECT ... FOR UPDATE)."""
        return self.db.scalar(select(Book).where(Book.id == book_id).with_for_update())

    def isbn_taken(self, isbn: str, exclude_id: int | None = None) -> bool:
        stmt = select(exists().where(Book.isbn == isbn, Book.id != (exclude_id or 0)))
        return bool(self.db.scalar(stmt))

    def has_loans(self, book_id: int) -> bool:
        return bool(self.db.scalar(select(exists().where(Loan.book_id == book_id))))

    def genre_ids(self, codes: list[str]) -> dict[str, int]:
        rows = self.db.execute(select(Genre.code, Genre.id).where(Genre.code.in_(codes))).all()
        return {code: gid for code, gid in rows}

    def add(self, book: Book) -> None:
        self.db.add(book)
        self.db.flush()

    def set_primary_genre(self, book: Book, genre_id: int) -> None:
        self.db.execute(delete(BookGenre).where(BookGenre.book_id == book.id, BookGenre.is_primary))
        self.db.execute(delete(BookGenre).where(BookGenre.book_id == book.id, BookGenre.genre_id == genre_id))
        self.db.add(BookGenre(book_id=book.id, genre_id=genre_id, is_primary=True))
        self.db.flush()

    def active_loans(self, book_id: int) -> int:
        stmt = select(func.count(Loan.id)).where(Loan.book_id == book_id, Loan.returned_at.is_(None))
        return self.db.scalar(stmt) or 0

    def delete(self, book: Book) -> None:
        self.db.delete(book)
        self.db.flush()
