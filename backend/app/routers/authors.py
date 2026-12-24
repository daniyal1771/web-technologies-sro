"""Ресурс «авторы» и вложенный список книг автора."""

from typing import Annotated

from fastapi import APIRouter, Depends, Path, Query, Response, status

from app.core.auth import require_role
from app.core.deps import Authors, Books
from app.core.docs import errors
from app.core.pagination import Pagination
from app.schemas.author import AuthorCreate, AuthorRead, AuthorUpdate
from app.schemas.book import BookRead
from app.schemas.common import Page

# изменять каталог может только библиотекарь: 401 без токена, 403 для читателя
LIBRARIAN_ONLY = [Depends(require_role("librarian"))]

router = APIRouter(prefix="/authors", tags=["authors"])

AuthorId = Annotated[int, Path(ge=1, description="Идентификатор автора")]


@router.get(
    "", response_model=Page[AuthorRead], status_code=status.HTTP_200_OK, summary="Список авторов", responses=errors(422)
)
def list_authors(
    svc: Authors,
    pg: Pagination,
    q: Annotated[str | None, Query(max_length=100, description="Поиск по имени")] = None,
) -> dict[str, object]:
    items, total = svc.find(q, pg.offset, pg.size)
    return {"items": items, "total": total, "page": pg.page, "size": pg.size}


@router.get(
    "/{author_id}",
    response_model=AuthorRead,
    status_code=status.HTTP_200_OK,
    summary="Автор по id",
    responses=errors(404),
)
def get_author(author_id: AuthorId, svc: Authors) -> dict[str, object]:
    return svc.get(author_id)


@router.get(
    "/{author_id}/books",
    response_model=Page[BookRead],
    status_code=status.HTTP_200_OK,
    summary="Книги автора",
    responses=errors(404),
)
def author_books(author_id: AuthorId, authors: Authors, books: Books, pg: Pagination) -> dict[str, object]:
    authors.ensure_exists(author_id)  # 404, если автора нет
    items, total = books.find(author_id=author_id, offset=pg.offset, limit=pg.size)
    return {"items": items, "total": total, "page": pg.page, "size": pg.size}


@router.post(
    "",
    response_model=AuthorRead,
    status_code=status.HTTP_201_CREATED,
    dependencies=LIBRARIAN_ONLY,
    summary="Добавить автора",
    responses=errors(401, 403, 422),
)
def create_author(data: AuthorCreate, svc: Authors) -> dict[str, object]:
    return svc.create(data)


@router.patch(
    "/{author_id}",
    response_model=AuthorRead,
    status_code=status.HTTP_200_OK,
    dependencies=LIBRARIAN_ONLY,
    summary="Изменить переданные поля автора",
    responses=errors(401, 403, 404, 422),
)
def update_author(author_id: AuthorId, data: AuthorUpdate, svc: Authors) -> dict[str, object]:
    return svc.update(author_id, data)


@router.delete(
    "/{author_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response,
    dependencies=LIBRARIAN_ONLY,
    summary="Удалить автора",
    responses=errors(401, 403, 404, 409),
)
def delete_author(author_id: AuthorId, svc: Authors) -> Response:
    svc.delete(author_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
