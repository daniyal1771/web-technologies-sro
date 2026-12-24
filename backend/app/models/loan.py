from datetime import datetime

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Identity, Index, Integer, func, text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models.book import Book
from app.models.user import User


class Loan(Base):
    __tablename__ = "loans"
    __table_args__ = (
        CheckConstraint("due_at > loaned_at", name="loans_due_after_loan"),
        CheckConstraint("returned_at IS NULL OR returned_at >= loaned_at", name="loans_return_after_loan"),
        Index("loans_active_due_idx", "due_at", postgresql_where=text("returned_at IS NULL")),
    )

    id: Mapped[int] = mapped_column(Integer, Identity(always=True), primary_key=True)
    book_id: Mapped[int] = mapped_column(ForeignKey("books.id", ondelete="RESTRICT", name="loans_book_fk"))
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="RESTRICT", name="loans_user_fk"))
    loaned_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    due_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    returned_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    book: Mapped[Book] = relationship()
    user: Mapped[User] = relationship()
