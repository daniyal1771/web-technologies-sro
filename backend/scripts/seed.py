"""Заполнение базы тестовыми данными (запускать после alembic upgrade head).

python -m scripts.seed
1) db/seed.sql — авторы, книги, жанры, читатели, выдачи;
2) роли и пароли демо-аккаунтов. Пароли берутся из окружения (DEMO_LIBRARIAN_PASSWORD, DEMO_MEMBER_PASSWORD)
   и сохраняются только как bcrypt-хеш. В коде паролей нет.
"""

from pathlib import Path

from sqlalchemy import text

from app.config import settings
from app.core.security import hash_password
from app.db.session import engine

SEED = Path(__file__).resolve().parents[2] / "db" / "seed.sql"

DEMO = [  # email, роль, пароль (из окружения)
    ("daniyal@example.kz", "librarian", settings.demo_librarian_password),
    ("aigerim@example.kz", "member", settings.demo_member_password),
    ("timur@example.kz", "member", settings.demo_member_password),
]


def main() -> None:
    with engine.begin() as conn:
        conn.exec_driver_sql(SEED.read_text(encoding="utf-8"))
        for email, role, password in DEMO:
            conn.execute(text("UPDATE users SET role = :role WHERE email = :email"), {"role": role, "email": email})
            if password:
                conn.execute(
                    text("UPDATE users SET password_hash = :hash WHERE email = :email"),
                    {"hash": hash_password(password), "email": email},
                )
        books = conn.execute(text("SELECT count(*) FROM books")).scalar_one()
    print(f"Готово: книг {books}; демо-аккаунты: daniyal@example.kz (librarian), aigerim@example.kz (member)")
    if not (settings.demo_librarian_password and settings.demo_member_password):
        print("Внимание: DEMO_LIBRARIAN_PASSWORD / DEMO_MEMBER_PASSWORD не заданы — демо-аккаунты без пароля")


if __name__ == "__main__":
    main()
