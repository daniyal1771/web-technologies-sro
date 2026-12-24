"""Заполнение базы тестовыми данными (запускать после alembic upgrade head).

python -m scripts.seed
1) db/seed.sql — авторы, книги, жанры, читатели, выдачи;
2) пароли и роли двух демо-аккаунтов (пароли хешируются bcrypt, в коде хранится только пароль для демо).
"""

from pathlib import Path

from sqlalchemy import text

from app.core.security import hash_password
from app.db.session import engine

SEED = Path(__file__).resolve().parents[2] / "db" / "seed.sql"

DEMO = [  # email, роль, пароль — только для локальной проверки
    ("daniyal@example.kz", "librarian", "Librarian2026"),
    ("aigerim@example.kz", "member", "Member2026"),
    ("timur@example.kz", "member", "Member2026"),
]


def main() -> None:
    with engine.begin() as conn:
        conn.exec_driver_sql(SEED.read_text(encoding="utf-8"))
        for email, role, password in DEMO:
            conn.execute(
                text("UPDATE users SET role = :role, password_hash = :hash WHERE email = :email"),
                {"role": role, "hash": hash_password(password), "email": email},
            )
        books = conn.execute(text("SELECT count(*) FROM books")).scalar_one()
    print(
        f"Готово: книг {books}; вход: daniyal@example.kz / Librarian2026 (librarian), aigerim@example.kz / Member2026"
    )


if __name__ == "__main__":
    main()
