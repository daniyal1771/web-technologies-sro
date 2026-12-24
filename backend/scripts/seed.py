"""Заполнение базы тестовыми данными (запускать после alembic upgrade head).

python -m scripts.seed            # заполнить базу
python -m scripts.seed --if-empty # только если книг ещё нет (так делает контейнер api)
1) db/seed.sql — авторы, книги, жанры, читатели, выдачи;
2) роли и пароли демо-аккаунтов. Пароли берутся из окружения (DEMO_LIBRARIAN_PASSWORD, DEMO_MEMBER_PASSWORD)
   и сохраняются только как bcrypt-хеш. В коде паролей нет.
"""

import os
import sys
from pathlib import Path

from sqlalchemy import text

from app.config import settings
from app.core.security import hash_password
from app.db.session import engine

# путь к seed.sql: из окружения (в Docker файл подключается томом) или db/seed.sql в репозитории
SEED = Path(os.environ.get("SEED_FILE") or Path(__file__).resolve().parents[2] / "db" / "seed.sql")

DEMO = [  # email, роль, пароль (из окружения)
    ("daniyal@example.kz", "librarian", settings.demo_librarian_password),
    ("aigerim@example.kz", "member", settings.demo_member_password),
    ("timur@example.kz", "member", settings.demo_member_password),
]


def main(if_empty: bool = False) -> None:
    with engine.begin() as conn:
        if if_empty and conn.execute(text("SELECT count(*) FROM books")).scalar_one() > 0:
            print("База уже содержит данные — заполнение пропущено")
            return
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
    main(if_empty="--if-empty" in sys.argv)  # --if-empty: только для пустой базы (запуск в Docker)
