from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Identity,
    Index,
    Integer,
    SmallInteger,
    String,
    UniqueConstraint,
    false,
    func,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base

if TYPE_CHECKING:
    from app.models.author import Author


class Genre(Base):
    __tablename__ = "genres"
    __table_args__ = (
        UniqueConstraint("code", name="genres_code_uq"),
        UniqueConstraint("name", name="genres_name_uq"),
        CheckConstraint("code ~ '^[a-z]+$'", name="genres_code_fmt"),
    )

    id: Mapped[int] = mapped_column(SmallInteger, Identity(always=True), primary_key=True)
    code: Mapped[str] = mapped_column(String(20))
    name: Mapped[str] = mapped_column(String(50))


class BookGenre(Base):
    """Таблица-связка M:N с составным первичным ключом."""

    __tablename__ = "book_genres"
    __table_args__ = (Index("book_genres_one_primary", "book_id", unique=True, postgresql_where=text("is_primary")),)

    book_id: Mapped[int] = mapped_column(
        ForeignKey("books.id", ondelete="CASCADE", name="book_genres_book_fk"), primary_key=True
    )
    genre_id: Mapped[int] = mapped_column(
        SmallInteger, ForeignKey("genres.id", ondelete="RESTRICT", name="book_genres_genre_fk"), primary_key=True
    )
    is_primary: Mapped[bool] = mapped_column(Boolean, server_default=false())

    genre: Mapped[Genre] = relationship()


class Book(Base):
    __tablename__ = "books"
    __table_args__ = (
        UniqueConstraint("isbn", name="books_isbn_uq"),
        CheckConstraint("isbn ~ '^([0-9]{10}|[0-9]{13})$'", name="books_isbn_fmt"),
        CheckConstraint("char_length(btrim(title)) >= 1", name="books_title_len"),
        CheckConstraint("year BETWEEN 1450 AND 2100", name="books_year"),
        CheckConstraint("pages BETWEEN 1 AND 10000", name="books_pages"),
        CheckConstraint("copies_total BETWEEN 0 AND 1000", name="books_copies"),
        Index("books_author_id_idx", "author_id"),
    )

    id: Mapped[int] = mapped_column(Integer, Identity(always=True), primary_key=True)
    title: Mapped[str] = mapped_column(String(200))
    author_id: Mapped[int] = mapped_column(ForeignKey("authors.id", ondelete="RESTRICT", name="books_author_fk"))
    isbn: Mapped[str] = mapped_column(String(13))
    year: Mapped[int] = mapped_column(SmallInteger)
    pages: Mapped[int] = mapped_column(Integer)
    copies_total: Mapped[int] = mapped_column(Integer, server_default=text("1"))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    author: Mapped["Author"] = relationship(back_populates="books")
    genre_links: Mapped[list[BookGenre]] = relationship(cascade="all, delete-orphan")
