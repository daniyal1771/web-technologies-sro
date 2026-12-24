"""Выдача и возврат книг. Выдача выполняется в одной транзакции с блокировкой строки книги."""

from datetime import UTC, datetime, timedelta
from typing import Any

from sqlalchemy.orm import Session

from app.core.errors import ConflictError, NotFoundError
from app.models import Loan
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


class LoanService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.loans = LoanRepository(db)
        self.books = BookRepository(db)

    def find(
        self, *, user_id: int | None, overdue: bool | None, offset: int, limit: int
    ) -> tuple[list[dict[str, Any]], int]:
        rows, total = self.loans.find(user_id=user_id, overdue=overdue, offset=offset, limit=limit)
        return [to_read(loan) for loan in rows], total

    def create(self, data: LoanCreate) -> dict[str, Any]:
        try:
            # 1. блокируем книгу: параллельная выдача той же книги будет ждать конца этой транзакции
            book = self.books.get_for_update(data.book_id)
            if book is None:
                raise NotFoundError("Книга не найдена")
            if not self.loans.user_exists(data.user_id):
                raise NotFoundError("Читатель не найден")
            # 2. проверяем правила предметной области
            if self.loans.user_has_active(data.user_id, data.book_id):
                raise ConflictError("У читателя уже есть невозвращённый экземпляр этой книги")
            if self.books.active_loans(data.book_id) >= book.copies_total:
                raise ConflictError("Нет свободных экземпляров этой книги")
            # 3. создаём выдачу и фиксируем транзакцию
            loan = self.loans.add(data.book_id, data.user_id, datetime.now(UTC) + timedelta(days=data.days))
            self.db.commit()
        except Exception:
            self.db.rollback()  # блокировка снимается, ничего не сохраняется
            raise
        return to_read(loan)

    def return_book(self, loan_id: int) -> dict[str, Any]:
        loan = self.loans.get(loan_id, for_update=True)
        if loan is None:
            raise NotFoundError("Выдача не найдена")
        if loan.returned_at is not None:
            self.db.rollback()
            raise ConflictError("Книга по этой выдаче уже возвращена")
        loan.returned_at = datetime.now(UTC)
        self.db.commit()
        return to_read(loan)
