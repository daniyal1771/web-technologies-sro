"""Ресурс «выдачи». Все операции требуют входа; читатель работает только со своими выдачами."""

from typing import Annotated

from fastapi import APIRouter, Path, Query, status

from app.core.auth import CurrentUser
from app.core.deps import Loans
from app.core.docs import errors
from app.core.pagination import Pagination
from app.schemas.common import Page
from app.schemas.loan import LoanCreate, LoanRead, LoanUpdate

router = APIRouter(prefix="/loans", tags=["loans"])

LoanId = Annotated[int, Path(ge=1, description="Идентификатор выдачи")]


@router.get(
    "",
    response_model=Page[LoanRead],
    status_code=status.HTTP_200_OK,
    summary="Выдачи: читатель — свои, библиотекарь — все",
    responses=errors(401, 422),
)
def list_loans(
    svc: Loans,
    user: CurrentUser,
    pg: Pagination,
    user_id: Annotated[int | None, Query(ge=1, description="Фильтр по читателю (для библиотекаря)")] = None,
    overdue: Annotated[bool | None, Query(description="true — только просроченные")] = None,
) -> dict[str, object]:
    items, total = svc.find(user, user_id=user_id, overdue=overdue, offset=pg.offset, limit=pg.size)
    return {"items": items, "total": total, "page": pg.page, "size": pg.size}


@router.get(
    "/{loan_id}",
    response_model=LoanRead,
    status_code=status.HTTP_200_OK,
    summary="Выдача по id (чужая — 404)",
    responses=errors(401, 404),
)
def get_loan(loan_id: LoanId, svc: Loans, user: CurrentUser) -> dict[str, object]:
    return svc.get(user, loan_id)


@router.post(
    "",
    response_model=LoanRead,
    status_code=status.HTTP_201_CREATED,
    summary="Взять книгу",
    responses=errors(401, 403, 404, 409, 422),
)
def create_loan(data: LoanCreate, svc: Loans, user: CurrentUser) -> dict[str, object]:
    return svc.create(user, data)


@router.patch(
    "/{loan_id}",
    response_model=LoanRead,
    status_code=status.HTTP_200_OK,
    summary="Вернуть книгу",
    responses=errors(401, 404, 409, 422),
)
def update_loan(loan_id: LoanId, data: LoanUpdate, svc: Loans, user: CurrentUser) -> dict[str, object]:
    return svc.return_book(user, loan_id)  # data.returned всегда True — это проверяет схема
