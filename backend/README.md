# BookNest API (ЛР 8–10): PostgreSQL, SQLAlchemy, Alembic, JWT

Общий запуск клиента и сервера, переменные окружения и тесты — в корневом `README.md`.

API из ЛР 7 теперь хранит данные в PostgreSQL. Схема создаётся только миграциями Alembic.

## Запуск с нуля

Нужны Python 3.11+ и PostgreSQL 14+.

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate            # Linux/macOS: source .venv/bin/activate
pip install -r requirements-dev.txt   # приложение + линтер и тесты
copy .env.example .env            # Linux/macOS: cp .env.example .env — заполните переменные

createdb -U postgres booknest      # пустая база
alembic upgrade head               # схема: ревизии 0001, 0002, 0003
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

## Аутентификация (ЛР 9)

* `POST /api/v1/auth/register` — регистрация читателя (пароль от 8 символов, буквы и цифры; 409 — email занят).
* `POST /api/v1/auth/token` — вход по OAuth2 password flow (`username` = email), выдаёт access (30 мин) и refresh (7 дней).
* `POST /api/v1/auth/refresh` — новый access-токен; `GET /api/v1/auth/me` — текущий пользователь.
* Роли: `member` — читает каталог, берёт и возвращает **свои** книги; `librarian` — управляет каталогом и видит все выдачи.
* `SECRET_KEY` обязателен и задаётся только в окружении: `python -c "import secrets; print(secrets.token_hex(32))"`.

Демо-аккаунты после `python -m scripts.seed`: `daniyal@example.kz` (librarian), `aigerim@example.kz` (member);
пароли задаются в `DEMO_LIBRARIAN_PASSWORD` и `DEMO_MEMBER_PASSWORD`. Отчёт по безопасности — `docs/security-review.md`.

## Интеграция (ЛР 10)

* Единый формат ошибок `{code, message, details, request_id}` для 401/403/404/409/422/500 и неизвестных адресов
  (`app/core/errors.py`).
* `X-Request-ID`: принимается от клиента (если безопасный) или создаётся, возвращается в заголовке и пишется в журнал
  (`app/core/request_id.py`).
* Тесты: отдельная база, каждый тест — в транзакции с откатом (`tests/conftest.py`), порядок не важен.
