# Клиент BookNest: multi-stage сборка.
# Этап 1 (build): Node собирает статику. Этап 2: в итоговый образ попадает только Nginx и папка dist —
# без Node, node_modules и исходников, поэтому образ маленький (меньше 100 МБ).

FROM node:22-alpine AS build
WORKDIR /app
# сначала только манифесты: слой с npm ci берётся из кэша, пока зависимости не меняются
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
# шаблон конфигурации: при старте контейнера ${API_UPSTREAM} подставляется из окружения
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=10s --timeout=3s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
