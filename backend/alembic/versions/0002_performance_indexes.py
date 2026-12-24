"""Индексы для частых запросов: книги автора и просроченные выдачи

Revision ID: 0002
Revises: 0001
Create Date: 2026-12-24
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0002"
down_revision: str | None = "0001"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_index("books_author_id_idx", "books", ["author_id"])
    op.create_index("loans_active_due_idx", "loans", ["due_at"], postgresql_where=sa.text("returned_at IS NULL"))


def downgrade() -> None:
    op.drop_index("loans_active_due_idx", table_name="loans")
    op.drop_index("books_author_id_idx", table_name="books")
