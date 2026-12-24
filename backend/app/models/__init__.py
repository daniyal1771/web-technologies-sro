"""Модели SQLAlchemy. Импорт здесь нужен, чтобы Alembic видел все таблицы."""

from app.models.author import Author
from app.models.book import Book, BookGenre, Genre
from app.models.loan import Loan
from app.models.user import Profile, User

__all__ = ["Author", "Book", "BookGenre", "Genre", "Loan", "Profile", "User"]
