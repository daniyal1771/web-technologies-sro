"""Регистрация, вход, обновление токена, текущий пользователь."""

from typing import Annotated

from fastapi import APIRouter, Depends, status
from fastapi.security import OAuth2PasswordRequestForm

from app.core.auth import CurrentUser
from app.core.deps import DB
from app.core.docs import errors
from app.schemas.auth import RefreshIn, RegisterIn, TokenOut, UserRead
from app.services.auth import AuthService, to_read

router = APIRouter(prefix="/auth", tags=["auth"])


def get_auth_service(db: DB) -> AuthService:
    return AuthService(db)


Auth = Annotated[AuthService, Depends(get_auth_service)]


@router.post(
    "/register",
    response_model=UserRead,
    status_code=status.HTTP_201_CREATED,
    summary="Регистрация читателя",
    responses=errors(409, 422),
)
def register(data: RegisterIn, svc: Auth) -> dict[str, object]:
    return svc.register(data)


@router.post(
    "/token",
    response_model=TokenOut,
    status_code=status.HTTP_200_OK,
    summary="Вход (OAuth2 password flow): username = email",
    responses=errors(401, 422),
)
def login(form: Annotated[OAuth2PasswordRequestForm, Depends()], svc: Auth) -> dict[str, str]:
    return svc.login(form.username, form.password)


@router.post(
    "/refresh",
    response_model=TokenOut,
    status_code=status.HTTP_200_OK,
    summary="Новый access-токен по refresh-токену",
    responses=errors(401, 422),
)
def refresh(data: RefreshIn, svc: Auth) -> dict[str, str]:
    return svc.refresh(data.refresh_token)


@router.get(
    "/me",
    response_model=UserRead,
    status_code=status.HTTP_200_OK,
    summary="Текущий пользователь",
    responses=errors(401),
)
def me(user: CurrentUser) -> dict[str, object]:
    return to_read(user)
