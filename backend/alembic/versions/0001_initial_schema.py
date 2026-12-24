"""Начальная схема: 7 таблиц, ключи и ограничения (как db/schema.sql)

Revision ID: 0001
Revises:
Create Date: 2026-12-24
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0001"
down_revision: str | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def _id(kind: type[sa.types.TypeEngine] = sa.Integer) -> sa.Column:
    return sa.Column("id", kind(), sa.Identity(always=True), primary_key=True)


def _created() -> sa.Column:
    return sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False)


def upgrade() -> None:
    op.create_table(
        "authors",
        _id(),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("country", sa.String(60), nullable=False),
        sa.Column("birth_year", sa.SmallInteger()),
        _created(),
        sa.CheckConstraint("char_length(btrim(name)) >= 2", name="authors_name_len"),
        sa.CheckConstraint("birth_year BETWEEN 1000 AND 2100", name="authors_birth_year"),
    )
    op.create_table(
        "genres",
        _id(sa.SmallInteger),
        sa.Column("code", sa.String(20), nullable=False),
        sa.Column("name", sa.String(50), nullable=False),
        sa.UniqueConstraint("code", name="genres_code_uq"),
        sa.UniqueConstraint("name", name="genres_name_uq"),
        sa.CheckConstraint("code ~ '^[a-z]+$'", name="genres_code_fmt"),
    )
    op.create_table(
        "books",
        _id(),
        sa.Column("title", sa.String(200), nullable=False),
        sa.Column("author_id", sa.Integer(), nullable=False),
        sa.Column("isbn", sa.String(13), nullable=False),
        sa.Column("year", sa.SmallInteger(), nullable=False),
        sa.Column("pages", sa.Integer(), nullable=False),
        sa.Column("copies_total", sa.Integer(), server_default=sa.text("1"), nullable=False),
        _created(),
        sa.ForeignKeyConstraint(["author_id"], ["authors.id"], ondelete="RESTRICT", name="books_author_fk"),
        sa.UniqueConstraint("isbn", name="books_isbn_uq"),
        sa.CheckConstraint("isbn ~ '^([0-9]{10}|[0-9]{13})$'", name="books_isbn_fmt"),
        sa.CheckConstraint("char_length(btrim(title)) >= 1", name="books_title_len"),
        sa.CheckConstraint("year BETWEEN 1450 AND 2100", name="books_year"),
        sa.CheckConstraint("pages BETWEEN 1 AND 10000", name="books_pages"),
        sa.CheckConstraint("copies_total BETWEEN 0 AND 1000", name="books_copies"),
    )
    op.create_table(
        "book_genres",
        sa.Column("book_id", sa.Integer(), nullable=False),
        sa.Column("genre_id", sa.SmallInteger(), nullable=False),
        sa.Column("is_primary", sa.Boolean(), server_default=sa.false(), nullable=False),
        sa.PrimaryKeyConstraint("book_id", "genre_id", name="book_genres_pk"),
        sa.ForeignKeyConstraint(["book_id"], ["books.id"], ondelete="CASCADE", name="book_genres_book_fk"),
        sa.ForeignKeyConstraint(["genre_id"], ["genres.id"], ondelete="RESTRICT", name="book_genres_genre_fk"),
    )
    op.create_table(
        "users",
        _id(),
        sa.Column("email", sa.String(254), nullable=False),
        _created(),
        sa.UniqueConstraint("email", name="users_email_uq"),
        sa.CheckConstraint(r"email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'", name="users_email_fmt"),
    )
    op.create_table(
        "profiles",
        sa.Column("user_id", sa.Integer(), primary_key=True),
        sa.Column("full_name", sa.String(100), nullable=False),
        sa.Column("phone", sa.String(20)),
        sa.Column("birth_date", sa.Date()),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE", name="profiles_user_fk"),
        sa.CheckConstraint(r"phone ~ '^\+?[0-9]{10,15}$'", name="profiles_phone_fmt"),
    )
    op.create_table(
        "loans",
        _id(),
        sa.Column("book_id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("loaned_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("due_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("returned_at", sa.DateTime(timezone=True)),
        sa.ForeignKeyConstraint(["book_id"], ["books.id"], ondelete="RESTRICT", name="loans_book_fk"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="RESTRICT", name="loans_user_fk"),
        sa.CheckConstraint("due_at > loaned_at", name="loans_due_after_loan"),
        sa.CheckConstraint("returned_at IS NULL OR returned_at >= loaned_at", name="loans_return_after_loan"),
    )
    # уникальность основного жанра — это правило схемы, поэтому оно в первой ревизии
    op.create_index(
        "book_genres_one_primary", "book_genres", ["book_id"], unique=True, postgresql_where=sa.text("is_primary")
    )


def downgrade() -> None:
    op.drop_index("book_genres_one_primary", table_name="book_genres")
    for table in ("loans", "profiles", "users", "book_genres", "books", "genres", "authors"):
        op.drop_table(table)
