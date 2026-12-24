"""Аутентификация: хеш пароля, роль и флаг активности пользователя

Revision ID: 0003
Revises: 0002
Create Date: 2026-12-24
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0003"
down_revision: str | None = "0002"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    # "!" не может быть bcrypt-хешем: у старых пользователей пароля нет, войти они не смогут
    op.add_column("users", sa.Column("password_hash", sa.String(255), server_default=sa.text("'!'"), nullable=False))
    op.add_column("users", sa.Column("role", sa.String(20), server_default=sa.text("'member'"), nullable=False))
    op.add_column("users", sa.Column("is_active", sa.Boolean(), server_default=sa.true(), nullable=False))
    op.create_check_constraint("users_role", "users", "role IN ('member', 'librarian')")


def downgrade() -> None:
    op.drop_constraint("users_role", "users", type_="check")
    op.drop_column("users", "is_active")
    op.drop_column("users", "role")
    op.drop_column("users", "password_hash")
