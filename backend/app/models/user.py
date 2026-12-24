from datetime import date, datetime

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Identity,
    Integer,
    String,
    UniqueConstraint,
    func,
    text,
    true,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class User(Base):
    __tablename__ = "users"
    __table_args__ = (
        UniqueConstraint("email", name="users_email_uq"),
        CheckConstraint(r"email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'", name="users_email_fmt"),
        CheckConstraint("role IN ('member', 'librarian')", name="users_role"),
    )

    id: Mapped[int] = mapped_column(Integer, Identity(always=True), primary_key=True)
    email: Mapped[str] = mapped_column(String(254))
    # bcrypt-хеш; "!" — пароль не задан, войти нельзя
    password_hash: Mapped[str] = mapped_column(String(255), server_default=text("'!'"))
    role: Mapped[str] = mapped_column(String(20), server_default=text("'member'"))
    is_active: Mapped[bool] = mapped_column(Boolean, server_default=true())
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    profile: Mapped["Profile | None"] = relationship(back_populates="user", uselist=False)


class Profile(Base):
    """Связь 1:1: первичный ключ профиля одновременно внешний ключ на users."""

    __tablename__ = "profiles"
    __table_args__ = (CheckConstraint(r"phone ~ '^\+?[0-9]{10,15}$'", name="profiles_phone_fmt"),)

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE", name="profiles_user_fk"), primary_key=True
    )
    full_name: Mapped[str] = mapped_column(String(100))
    phone: Mapped[str | None] = mapped_column(String(20))
    birth_date: Mapped[date | None] = mapped_column(Date)

    user: Mapped[User] = relationship(back_populates="profile")
