"""Ресурс «выдачи»."""

from typing import Annotated

from fastapi import APIRouter, Path, Query, status

from app.core.deps import Loans
from app.core.docs import errors
from app.core.pagination import Pagination
from app.schemas.common import Page
from app.schemas.loan import LoanCreate, LoanRead, LoanUpdate

router = APIRouter(prefix="/loans", tags=["loans"])

LoanId = Annotated[int, Path(ge=1, description="Идентификатор выдачи")]


@router.get(
    "", response_model=Page[LoanRead], status_code=status.HTTP_200_OK, summary="Список выдач", responses=errors(422)
)
def list_loans(
    svc: Loans,
    pg: Pagination,
    user_id: Annotated[int | None, Query(ge=1, description="Только выдачи этого читателя")] = None,
    overdue: Annotated[bool | None, Query(description="true — только просроченные")] = None,
) -> dict[str, object]:
    items, total = svc.find(user_id=user_id, overdue=overdue, offset=pg.offset, limit=pg.size)
    return {"items": items, "total": total, "page": pg.page, "size": pg.size}


@router.post(
    "",
    response_model=LoanRead,
    status_code=status.HTTP_201_CREATED,
    summary="Выдать книгу",
    responses=errors(404, 409, 422),
)
def create_loan(data: LoanCreate, svc: Loans) -> dict[str, object]:
    return svc.create(data)


@router.patch(
    "/{loan_id}",
    response_model=LoanRead,
    status_code=status.HTTP_200_OK,
    summary="Отметить возврат книги",
    responses=errors(404, 409, 422),
)
def update_loan(loan_id: LoanId, data: LoanUpdate, svc: Loans) -> dict[str, object]:
    return svc.return_book(loan_id)  # data.returned всегда True — это проверяет схема
