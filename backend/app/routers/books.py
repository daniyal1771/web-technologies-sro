"""Ресурс «книги»."""

from typing import Annotated

from fastapi import APIRouter, Depends, Path, Query, Response, status

from app.core.auth import require_role
from app.core.deps import Books
from app.core.docs import errors
from app.core.pagination import Pagination
from app.schemas.book import BookCreate, BookRead, BookUpdate, Genre
from app.schemas.common import Page

# изменять каталог может только библиотекарь: 401 без токена, 403 для читателя
LIBRARIAN_ONLY = [Depends(require_role("librarian"))]

router = APIRouter(prefix="/books", tags=["books"])

BookId = Annotated[int, Path(ge=1, description="Идентификатор книги")]
SORT_PATTERN = r"^-?(title|year|pages|genre)(,-?(title|year|pages|genre))*$"


@router.get(
    "", response_model=Page[BookRead], status_code=status.HTTP_200_OK, summary="Список книг", responses=errors(422)
)
def list_books(
    svc: Books,
    pg: Pagination,
    q: Annotated[str | None, Query(max_length=100, description="Поиск по названию")] = None,
    genre: Annotated[Genre | None, Query(description="Жанр")] = None,
    available_only: Annotated[bool, Query(description="Только книги со свободными экземплярами")] = False,
    sort: Annotated[
        str,
        Query(
            pattern=SORT_PATTERN, description="Поля через запятую, «-» — по убыванию", examples=["-year", "genre,title"]
        ),
    ] = "title",
) -> dict[str, object]:
    items, total = svc.find(q=q, genre=genre, available_only=available_only, sort=sort, offset=pg.offset, limit=pg.size)
    return {"items": items, "total": total, "page": pg.page, "size": pg.size}


@router.get(
    "/{book_id}", response_model=BookRead, status_code=status.HTTP_200_OK, summary="Книга по id", responses=errors(404)
)
def get_book(book_id: BookId, svc: Books) -> dict[str, object]:
    return svc.get(book_id)


@router.post(
    "",
    response_model=BookRead,
    status_code=status.HTTP_201_CREATED,
    dependencies=LIBRARIAN_ONLY,
    summary="Добавить книгу",
    responses=errors(401, 403, 409, 422),
)
def create_book(data: BookCreate, svc: Books) -> dict[str, object]:
    return svc.create(data)


@router.patch(
    "/{book_id}",
    response_model=BookRead,
    status_code=status.HTTP_200_OK,
    dependencies=LIBRARIAN_ONLY,
    summary="Изменить переданные поля книги",
    responses=errors(401, 403, 404, 409, 422),
)
def update_book(book_id: BookId, data: BookUpdate, svc: Books) -> dict[str, object]:
    return svc.update(book_id, data)


@router.delete(
    "/{book_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response,
    dependencies=LIBRARIAN_ONLY,
    summary="Удалить книгу",
    responses=errors(401, 403, 404, 409),
)
def delete_book(book_id: BookId, svc: Books) -> Response:
    svc.delete(book_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)  # 204 — без тела
