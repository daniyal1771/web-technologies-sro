# Образ backend BookNest (FastAPI). Сборка: docker build -t booknest-api ./backend
FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /app

# 1) сначала только зависимости: этот слой берётся из кэша, пока requirements.txt не меняется
COPY requirements.txt .
RUN pip install -r requirements.txt

# 2) потом код — правка кода не вызывает переустановку пакетов
COPY alembic.ini pyproject.toml docker-entrypoint.sh ./
COPY alembic ./alembic
COPY app ./app
COPY scripts ./scripts

# 3) запуск от непривилегированного пользователя
RUN useradd --create-home --uid 10001 booknest
USER booknest

EXPOSE 8000
HEALTHCHECK --interval=10s --timeout=3s --start-period=20s --retries=5 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/health', timeout=2)"

ENTRYPOINT ["sh", "/app/docker-entrypoint.sh"]
