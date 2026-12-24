# BookNest — электронная библиотека (Full-Stack, ЛР 10)

Клиент на React работает только с собственным API на FastAPI, данные хранятся в PostgreSQL.
Сквозной сценарий: регистрация → вход → каталог → создание книги → редактирование → выдача → возврат → выход.

## Стек

| Часть | Технологии |
|---|---|
| Клиент (`react-app/`) | React 19, TypeScript, Vite (dev-proxy), React Router, react-hook-form + zod, Vitest + Testing Library |
| Сервер (`backend/`) | Python 3.11+, FastAPI, SQLAlchemy 2, Alembic, pyjwt, passlib (bcrypt), pytest |
| База данных | PostgreSQL 14+ |

## Схема БД

7 таблиц (подробно и ER-диаграмма — `db/README.md`, SQL — `db/schema.sql`, миграции — `backend/alembic/versions`):

* `authors` 1:N `books`; `books` M:N `genres` через `book_genres` (один жанр основной);
* `users` 1:1 `profiles`; в `users` — email, `password_hash` (bcrypt), `role` (`member` / `librarian`), `is_active`;
* `loans` — выдачи: книга, читатель, дата выдачи, срок, дата возврата.

## Переменные окружения

Все адреса, пароли и ключи — только в окружении. Образцы: `backend/.env.example`, `react-app/.env.example`.

**Сервер** (`backend/.env`):

| Переменная | Обязательна | Назначение |
|---|---|---|
| `DATABASE_URL` | да | подключение к рабочей базе |
| `SECRET_KEY` | да | ключ подписи JWT (`python -c "import secrets; print(secrets.token_hex(32))"`) |
| `TEST_DATABASE_URL` | нет | база для тестов (по умолчанию `booknest_test` на том же сервере) |
| `ACCESS_TOKEN_MINUTES`, `REFRESH_TOKEN_DAYS` | нет | срок жизни токенов (30 мин / 7 дней) |
| `CORS_ORIGINS` | нет | разрешённые источники через запятую; при работе через dev-proxy не нужен |
| `LOG_LEVEL`, `ECHO_SQL` | нет | уровень журнала, вывод SQL |
| `DEMO_LIBRARIAN_PASSWORD`, `DEMO_MEMBER_PASSWORD` | нет | пароли демо-аккаунтов для `scripts.seed` |

**Клиент** (`react-app/.env`):

| Переменная | Назначение |
|---|---|
| `API_PROXY_TARGET` | адрес backend, куда dev-proxy Vite пересылает `/api` |
| `VITE_API_URL` | базовый адрес API для клиента — относительный `/api/v1` |
| `VITE_DEV_PORT` | порт сайта в режиме разработки |

## Запуск

Нужны Python 3.11+, Node.js 20+ и PostgreSQL 14+.

```bash
# 1. сервер
cd backend
python -m venv .venv
.venv\Scripts\activate                 # Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env                 # Linux/macOS: cp — заполните DATABASE_URL, SECRET_KEY, пароли демо
createdb -U postgres booknest
alembic upgrade head
python -m scripts.seed
uvicorn app.main:app --reload          # API и Swagger: http://127.0.0.1:8000/docs

# 2. клиент (второе окно)
cd react-app
copy .env.example .env
npm install
npm run dev                            # сайт: http://localhost:5173
```

Демо-аккаунты: `daniyal@example.kz` (librarian) и `aigerim@example.kz` (member), пароли — из `DEMO_*_PASSWORD`.

## Запуск тестов

```bash
cd backend && pytest -q        # 20 API-тестов, отдельная база, каждый тест в своей откатываемой транзакции
cd react-app && npm test       # 7 клиентских тестов (Vitest + Testing Library)
```

## Ошибки и журнал

* Любая ошибка API: `{"code", "message", "details", "request_id"}`; трассировка Python клиенту не отдаётся.
* У каждого ответа есть заголовок `X-Request-ID`; та же строка стоит в каждой записи журнала сервера:
  `2026-12-24 22:43:54 INFO [500e131f70c24886bc6f675183d53dc3] booknest: GET /api/v1/books/999 -> 404`.
* Клиент показывает сообщение сервера, а при сбое — код запроса, по которому запись находится в журнале.
