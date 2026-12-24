"""Репозиторий выдач."""

from datetime import datetime

from sqlalchemy import exists, func, select
from sqlalchemy.orm import Session

from app.models import Loan, User


class LoanRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def find(self, *, user_id: int | None, overdue: bool | None, offset: int, limit: int) -> tuple[list[Loan], int]:
        conds = []
        if user_id is not None:
            conds.append(Loan.user_id == user_id)
        if overdue is True:
            conds += [Loan.returned_at.is_(None), Loan.due_at < func.now()]
        elif overdue is False:
            conds.append(~(Loan.returned_at.is_(None) & (Loan.due_at < func.now())))
        total = self.db.scalar(select(func.count(Loan.id)).where(*conds)) or 0
        stmt = select(Loan).where(*conds).order_by(Loan.loaned_at.desc(), Loan.id.desc()).offset(offset).limit(limit)
        return list(self.db.scalars(stmt)), total

    def get(self, loan_id: int, *, for_update: bool = False) -> Loan | None:
        stmt = select(Loan).where(Loan.id == loan_id)
        if for_update:
            stmt = stmt.with_for_update()
        return self.db.scalar(stmt)

    def user_exists(self, user_id: int) -> bool:
        return bool(self.db.scalar(select(exists().where(User.id == user_id))))

    def user_has_active(self, user_id: int, book_id: int) -> bool:
        stmt = select(exists().where(Loan.user_id == user_id, Loan.book_id == book_id, Loan.returned_at.is_(None)))
        return bool(self.db.scalar(stmt))

    def add(self, book_id: int, user_id: int, due_at: datetime) -> Loan:
        loan = Loan(book_id=book_id, user_id=user_id, due_at=due_at)
        self.db.add(loan)
        self.db.flush()
        self.db.refresh(loan)
        return loan
