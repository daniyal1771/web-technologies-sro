"""Репозиторий пользователей."""

from sqlalchemy import exists, select
from sqlalchemy.orm import Session, selectinload

from app.models import Profile, User


class UserRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def by_email(self, email: str) -> User | None:
        return self.db.scalar(select(User).where(User.email == email).options(selectinload(User.profile)))

    def by_id(self, user_id: int) -> User | None:
        return self.db.scalar(select(User).where(User.id == user_id).options(selectinload(User.profile)))

    def email_taken(self, email: str) -> bool:
        return bool(self.db.scalar(select(exists().where(User.email == email))))

    def add(self, email: str, password_hash: str, full_name: str) -> User:
        user = User(email=email, password_hash=password_hash, role="member")
        self.db.add(user)
        self.db.flush()
        self.db.add(Profile(user_id=user.id, full_name=full_name))
        self.db.flush()
        return user
