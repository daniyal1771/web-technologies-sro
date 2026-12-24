#!/bin/sh
# Запуск контейнера api: миграции → (по желанию) тестовые данные → сервер.
set -e

echo "Применяю миграции…"
alembic upgrade head

if [ "${SEED_ON_START:-false}" = "true" ]; then
  python -m scripts.seed --if-empty
fi

# exec — uvicorn становится главным процессом и корректно получает сигнал остановки
exec uvicorn app.main:app --host 0.0.0.0 --port 8000 --proxy-headers --forwarded-allow-ips="*"
