"""Ресурс «книги»."""

from typing import Annotated

from fastapi import APIRouter, Path, Query, Response, status

from app.core.deps import Books
from app.core.docs import errors
from app.core.pagination import Pagination
from app.schemas.book import BookCreate, BookRead, BookUpdate, Genre
from app.schemas.common import Page

router = APIRouter(prefix="/books", tags=["books"])

BookId = Annotated[int, Path(ge=1, description="Идентификатор книги")]
SORT_PATTERN = r"^-?(title|year|pages|genre)(,-?(title|year|pages|genre))*$"


@router.get(
    "", response_model=Page[BookRead], status_code=status.HTTP_200_OK, summary="Список книг", responses=errors(422)
)
def list_books(
    repo: Books,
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
    items, total = repo.list(
        q=q, genre=genre, available_only=available_only, sort=sort, offset=pg.offset, limit=pg.size
    )
    return {"items": items, "total": total, "page": pg.page, "size": pg.size}


@router.get(
    "/{book_id}", response_model=BookRead, status_code=status.HTTP_200_OK, summary="Книга по id", responses=errors(404)
)
def get_book(book_id: BookId, repo: Books) -> dict[str, object]:
    return repo.get(book_id)


@router.post(
    "",
    response_model=BookRead,
    status_code=status.HTTP_201_CREATED,
    summary="Добавить книгу",
    responses=errors(409, 422),
)
def create_book(data: BookCreate, repo: Books) -> dict[str, object]:
    return repo.create(data)


@router.patch(
    "/{book_id}",
    response_model=BookRead,
    status_code=status.HTTP_200_OK,
    summary="Изменить переданные поля книги",
    responses=errors(404, 409, 422),
)
def update_book(book_id: BookId, data: BookUpdate, repo: Books) -> dict[str, object]:
    return repo.update(book_id, data)


@router.delete(
    "/{book_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response,
    summary="Удалить книгу",
    responses=errors(404),
)
def delete_book(book_id: BookId, repo: Books) -> Response:
    repo.delete(book_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)  # 204 — без тела
