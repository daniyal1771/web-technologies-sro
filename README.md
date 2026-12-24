# BookNest — электронная библиотека (Full-Stack, ЛР 10–11)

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

## Запуск в Docker

Нужен только Docker (Docker Desktop на Windows/macOS). Две команды:

```bash
copy .env.example .env        # Linux/macOS: cp .env.example .env — заполните пустые значения
docker compose up -d --build  # сайт: http://localhost:8080
```

Что поднимается (`docker-compose.yml`):

| Сервис | Образ | Что делает |
|---|---|---|
| `db` | `postgres:17-alpine` | база; данные в именованном томе `pgdata`, healthcheck `pg_isready` |
| `api` | `./backend/Dockerfile` | при старте `alembic upgrade head`, при `SEED_ON_START=true` — тестовые данные (только в пустую базу), затем uvicorn; стартует после того, как `db` стал healthy; наружу не опубликован |
| `web` | `./react-app/Dockerfile` (multi-stage: Node → Nginx) | раздаёт собранный клиент, `try_files` для маршрутов SPA, `/api` проксирует на `api:8000` |

Наружу открыт один порт — `WEB_PORT` (8080). Сервисы обращаются друг к другу по имени (`db`, `api`), не по `localhost`.

Полезные команды:

```bash
docker compose ps                                   # состояние и healthcheck
docker images booknest-web booknest-api             # размеры образов
docker compose logs -f api                          # журнал api (с request_id)
docker compose exec db psql -U booknest -d booknest -c "\dt"   # таблицы в контейнере БД
docker compose down        # остановить, данные остаются в томе
docker compose down -v     # остановить и удалить том (данные удаляются)
```

### Переменные окружения Docker (`.env` в корне)

| Переменная | Обязательна | Назначение |
|---|---|---|
| `POSTGRES_DB`, `POSTGRES_USER` | да | имя базы и пользователя PostgreSQL |
| `POSTGRES_PASSWORD` | да | пароль PostgreSQL (латинские буквы и цифры) |
| `SECRET_KEY` | да | ключ подписи JWT |
| `ACCESS_TOKEN_MINUTES`, `REFRESH_TOKEN_DAYS` | нет | срок жизни токенов |
| `LOG_LEVEL` | нет | уровень журнала api |
| `SEED_ON_START` | нет | `true` — заполнить пустую базу тестовыми данными |
| `DEMO_LIBRARIAN_PASSWORD`, `DEMO_MEMBER_PASSWORD` | нет | пароли демо-аккаунтов |
| `WEB_PORT` | нет | порт сайта на компьютере (по умолчанию 8080) |

## CI

`.github/workflows/ci.yml` на каждый Pull Request: ruff + pytest (с PostgreSQL), ESLint + Vitest + сборка клиента,
затем `docker compose up --build` и проверки: API через Nginx, прямая ссылка `/books/42`, API не опубликован,
данные сохраняются после `down`/`up`.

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

## Запуск без Docker (для разработки)

Нужны Python 3.11+, Node.js 20+ и PostgreSQL 14+.

```bash
# 1. сервер
cd backend
python -m venv .venv
.venv\Scripts\activate                 # Linux/macOS: source .venv/bin/activate
pip install -r requirements-dev.txt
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
