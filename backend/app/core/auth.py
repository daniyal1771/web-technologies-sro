"""Зависимости аутентификации и авторизации."""

from collections.abc import Callable
from typing import Annotated

from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer

from app.core.deps import DB
from app.core.errors import ForbiddenError, UnauthorizedError
from app.core.security import decode_token
from app.models import User
from app.repositories.users import UserRepository

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/token", auto_error=False)


def get_current_user(db: DB, token: Annotated[str | None, Depends(oauth2_scheme)]) -> User:
    """401, если токена нет, он поддельный, просрочен или пользователь отключён."""
    if not token:
        raise UnauthorizedError("Требуется вход")
    payload = decode_token(token, "access")
    user = UserRepository(db).by_id(int(payload["sub"])) if payload else None
    if user is None or not user.is_active:
        raise UnauthorizedError("Токен недействителен или истёк")
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]


def require_role(*roles: str) -> Callable[[User], User]:
    """403, если роль пользователя не из списка."""

    def checker(user: CurrentUser) -> User:
        if user.role not in roles:
            raise ForbiddenError("Недостаточно прав для этой операции")
        return user

    return checker


Librarian = Annotated[User, Depends(require_role("librarian"))]
