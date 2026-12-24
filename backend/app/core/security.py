"""Хеширование паролей и JWT-токены."""

from datetime import UTC, datetime, timedelta
from typing import Any, Literal

import jwt
from passlib.context import CryptContext

from app.config import settings

TokenType = Literal["access", "refresh"]

_pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")
# хеш-заглушка: проверка пароля для несуществующего email занимает столько же времени
_DUMMY_HASH = _pwd.hash("dummy-password-1")


def hash_password(password: str) -> str:
    return _pwd.hash(password)


def verify_password(password: str, password_hash: str | None) -> bool:
    if not password_hash or not password_hash.startswith("$2"):
        _pwd.verify(password, _DUMMY_HASH)  # выравниваем время ответа
        return False
    return _pwd.verify(password, password_hash)


def create_token(user_id: int, role: str, token_type: TokenType) -> str:
    """В payload только sub, role, exp, iat, type — никаких email, телефонов и хешей."""
    now = datetime.now(UTC)
    lifetime = (
        timedelta(minutes=settings.access_token_minutes)
        if token_type == "access"
        else timedelta(days=settings.refresh_token_days)
    )
    payload = {"sub": str(user_id), "role": role, "iat": now, "exp": now + lifetime, "type": token_type}
    return jwt.encode(payload, settings.secret_key, algorithm=settings.jwt_algorithm)


def decode_token(token: str, expected_type: TokenType) -> dict[str, Any] | None:
    """None — токен поддельный, просроченный или другого типа."""
    try:
        payload: dict[str, Any] = jwt.decode(
            token,
            settings.secret_key,
            algorithms=[settings.jwt_algorithm],  # алгоритм задан явно: токен с alg=none не пройдёт
            options={"require": ["sub", "exp", "iat", "type"]},
        )
    except jwt.PyJWTError:
        return None
    return payload if payload.get("type") == expected_type else None
