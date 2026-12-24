# BookNest API (ЛР 8): PostgreSQL + SQLAlchemy + Alembic

API из ЛР 7 теперь хранит данные в PostgreSQL. Схема создаётся только миграциями Alembic.

## Запуск с нуля

Нужны Python 3.11+ и PostgreSQL 14+.

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate            # Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env            # Linux/macOS: cp .env.example .env — и укажите пароль

createdb -U postgres booknest_orm  # пустая база
alembic upgrade head               # схема: ревизии 0001 и 0002
python -m scripts.seed             # тестовые данные из db/seed.sql
uvicorn app.main:app --reload      # http://127.0.0.1:8000/docs
```

Откат последней миграции: `alembic downgrade -1`, вернуть: `alembic upgrade head`.

## Проверка

```bash
ruff check .
pytest -q                      # создаёт отдельную базу booknest_test
python -m scripts.n_plus_one   # SQL-запросы до и после устранения N+1
```

## Слои

```
routers/       HTTP: параметры, коды ответов, response_model
services/      правила предметной области (дубликат ISBN, нет свободных экземпляров, транзакция выдачи)
repositories/  только SQL-запросы через SQLAlchemy
models/        модели таблиц (совпадают со схемой db/schema.sql)
db/            engine и сессия (get_db — одна сессия на запрос, expire_on_commit=False)
alembic/       миграции: 0001 — таблицы и ограничения, 0002 — индексы
```

## Что изменилось в контракте по сравнению с ЛР 7

* `copies_available` теперь вычисляется: `copies_total` минус невозвращённые выдачи.
  Поэтому его нельзя передать в POST/PATCH — только прочитать.
* В ответе книги добавлены поля `genres` (все жанры, связь M:N) и `author` (`{id, name}`),
  в POST можно передать `extra_genres`. Остальные поля, пути и коды не изменились.
* Новые эндпоинты выдач: `GET /api/v1/loans`, `POST /api/v1/loans` (201 / 404 / 409), `PATCH /api/v1/loans/{id}`.
* `DELETE /api/v1/books/{id}` возвращает 409, если у книги есть история выдач.
