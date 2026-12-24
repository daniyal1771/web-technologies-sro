"""Заполнение базы тестовыми данными из db/seed.sql (запускать после alembic upgrade head).

python -m scripts.seed
"""

from pathlib import Path

from sqlalchemy import text

from app.db.session import engine

SEED = Path(__file__).resolve().parents[2] / "db" / "seed.sql"


def main() -> None:
    sql = SEED.read_text(encoding="utf-8")
    with engine.begin() as conn:  # одна транзакция: либо все данные, либо ничего
        conn.exec_driver_sql(sql)
        books = conn.execute(text("SELECT count(*) FROM books")).scalar_one()
        loans = conn.execute(text("SELECT count(*) FROM loans")).scalar_one()
    print(f"Готово: книг {books}, выдач {loans}")


if __name__ == "__main__":
    main()
