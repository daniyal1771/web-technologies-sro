# BookNest API (ЛР 7)

REST API электронной библиотеки на FastAPI: книги и авторы, полный CRUD, фильтры и пагинация.
Данные хранятся в памяти и сбрасываются при перезапуске (подключение к БД — в ЛР 8).

## Запуск

Нужен Python 3.11 или новее.

```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# Linux / macOS:
source .venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload
```

* Swagger UI: http://127.0.0.1:8000/docs
* Проверка работы: http://127.0.0.1:8000/health

## Проверка

```bash
ruff check .        # линтер — без замечаний
pytest -q           # все ветки: 200, 201, 204, 404, 409, 422
python -c "import json; from app.main import app; json.dump(app.openapi(), open('openapi.json','w'), ensure_ascii=False, indent=2)"
```

## Структура

```
app/
  main.py            сборка приложения (меньше 60 строк)
  config.py          настройки
  schemas/           Pydantic-схемы: Create / Update / Read, конверт Page, ErrorOut
  routers/           books.py, authors.py, health.py
  repositories/      хранилище в памяти и репозитории
  core/              зависимости, пагинация, middleware логирования, обработчики ошибок
tests/               тесты всех кодов ответа
openapi.json         экспортированная спецификация
booknest-api.postman_collection.json   коллекция запросов
```

## Эндпоинты

| Метод | Путь | Коды |
|---|---|---|
| GET | /health | 200 |
| GET | /api/v1/books?q&genre&available_only&page&size&sort | 200, 422 |
| GET | /api/v1/books/{id} | 200, 404 |
| POST | /api/v1/books | 201, 409, 422 |
| PATCH | /api/v1/books/{id} | 200, 404, 409, 422 |
| DELETE | /api/v1/books/{id} | 204, 404 |
| GET | /api/v1/authors?q&page&size | 200, 422 |
| GET | /api/v1/authors/{id} | 200, 404 |
| GET | /api/v1/authors/{id}/books | 200, 404 |
| POST | /api/v1/authors | 201, 422 |
| PATCH | /api/v1/authors/{id} | 200, 404, 422 |
| DELETE | /api/v1/authors/{id} | 204, 404, 409 |
