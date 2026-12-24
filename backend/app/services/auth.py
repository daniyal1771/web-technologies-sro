"""Регистрация, вход и обновление токенов."""

from typing import Any

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.errors import ConflictError, UnauthorizedError
from app.core.security import create_token, decode_token, hash_password, verify_password
from app.models import User
from app.repositories.users import UserRepository
from app.schemas.auth import RegisterIn

# одно сообщение на любую неудачу: нельзя узнать, существует ли такой email
LOGIN_FAILED = "Неверный email или пароль"

EMAIL_TAKEN = "Пользователь с таким email уже зарегистрирован"


def to_read(user: User) -> dict[str, Any]:
    return {
        "id": user.id,
        "email": user.email,
        "role": user.role,
        "full_name": user.profile.full_name if user.profile else None,
    }


def tokens_for(user: User) -> dict[str, str]:
    return {
        "access_token": create_token(user.id, user.role, "access"),
        "refresh_token": create_token(user.id, user.role, "refresh"),
        "token_type": "bearer",
    }


class AuthService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.users = UserRepository(db)

    def register(self, data: RegisterIn) -> dict[str, Any]:
        if self.users.email_taken(data.email):
            raise ConflictError(EMAIL_TAKEN, [{"field": "email", "message": EMAIL_TAKEN}])
        try:
            user = self.users.add(data.email, hash_password(data.password), data.full_name)
            self.db.commit()
        except IntegrityError as exc:  # одновременная регистрация того же email
            self.db.rollback()
            raise ConflictError(EMAIL_TAKEN, [{"field": "email", "message": EMAIL_TAKEN}]) from exc
        return to_read(self.users.by_id(user.id) or user)

    def login(self, email: str, password: str) -> dict[str, str]:
        user = self.users.by_email(email.strip().lower())
        # проверка пароля выполняется всегда, даже если пользователя нет (одинаковое время ответа)
        ok = verify_password(password, user.password_hash if user else None)
        if user is None or not ok or not user.is_active:
            raise UnauthorizedError(LOGIN_FAILED)
        return tokens_for(user)

    def refresh(self, refresh_token: str) -> dict[str, str]:
        payload = decode_token(refresh_token, "refresh")
        user = self.users.by_id(int(payload["sub"])) if payload else None
        if user is None or not user.is_active:
            raise UnauthorizedError("Токен обновления недействителен")
        return tokens_for(user)  # роль берётся из БД, а не из старого токена
