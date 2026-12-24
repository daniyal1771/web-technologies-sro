"""Выдача и возврат книг с проверкой владения. Выдача — одна транзакция с блокировкой строки книги."""

from datetime import UTC, datetime, timedelta
from typing import Any

from sqlalchemy.orm import Session

from app.core.errors import ConflictError, ForbiddenError, NotFoundError
from app.models import Loan, User
from app.repositories.books import BookRepository
from app.repositories.loans import LoanRepository
from app.schemas.loan import LoanCreate


def to_read(loan: Loan) -> dict[str, Any]:
    now = datetime.now(UTC)
    return {
        "id": loan.id,
        "book_id": loan.book_id,
        "user_id": loan.user_id,
        "loaned_at": loan.loaned_at,
        "due_at": loan.due_at,
        "returned_at": loan.returned_at,
        "overdue": loan.returned_at is None and loan.due_at < now,
    }


def can_see(user: User, loan: Loan) -> bool:
    """Проверка владения: читатель видит только свои выдачи, библиотекарь — все."""
    return user.role == "librarian" or loan.user_id == user.id


class LoanService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.loans = LoanRepository(db)
        self.books = BookRepository(db)

    def find(
        self, user: User, *, user_id: int | None, overdue: bool | None, offset: int, limit: int
    ) -> tuple[list[dict[str, Any]], int]:
        if user.role != "librarian":
            user_id = user.id  # читателю фильтр по чужому user_id не поможет
        rows, total = self.loans.find(user_id=user_id, overdue=overdue, offset=offset, limit=limit)
        return [to_read(loan) for loan in rows], total

    def get(self, user: User, loan_id: int) -> dict[str, Any]:
        loan = self.loans.get(loan_id)
        # чужая выдача → 404, а не 403: так нельзя узнать, что выдача с таким id существует
        if loan is None or not can_see(user, loan):
            raise NotFoundError("Выдача не найдена")
        return to_read(loan)

    def create(self, user: User, data: LoanCreate) -> dict[str, Any]:
        if data.user_id is not None and data.user_id != user.id and user.role != "librarian":
            raise ForbiddenError("Читатель может брать книги только на себя")
        reader_id = data.user_id or user.id
        try:
            book = self.books.get_for_update(data.book_id)  # блокировка строки книги
            if book is None:
                raise NotFoundError("Книга не найдена")
            if not self.loans.user_exists(reader_id):
                raise NotFoundError("Читатель не найден")
            if self.loans.user_has_active(reader_id, data.book_id):
                raise ConflictError("У читателя уже есть невозвращённый экземпляр этой книги")
            if self.books.active_loans(data.book_id) >= book.copies_total:
                raise ConflictError("Нет свободных экземпляров этой книги")
            loan = self.loans.add(data.book_id, reader_id, datetime.now(UTC) + timedelta(days=data.days))
            self.db.commit()
        except Exception:
            self.db.rollback()
            raise
        return to_read(loan)

    def return_book(self, user: User, loan_id: int) -> dict[str, Any]:
        loan = self.loans.get(loan_id, for_update=True)
        if loan is None or not can_see(user, loan):
            self.db.rollback()
            raise NotFoundError("Выдача не найдена")
        if loan.returned_at is not None:
            self.db.rollback()
            raise ConflictError("Книга по этой выдаче уже возвращена")
        loan.returned_at = datetime.now(UTC)
        self.db.commit()
        return to_read(loan)
