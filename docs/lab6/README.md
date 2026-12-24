# ЛР 6. Маршрутизация, хуки и формы с валидацией

## Часть A (ветка lab-6a/hooks)
- Слой `api/`: `client.ts` — единственное место, где вызывается `fetch`, задаются базовые адреса,
  общие заголовки (`Accept`, `X-Client`) и разбираются ошибки (`ApiError` со статусом и ошибками полей, `NetworkError`).
- Хуки с типами: `useFetch<T>` (отмена запроса через AbortController в функции очистки), `useBooks`, `useBookDetails`, `useDebounce`.
- Ни один компонент не вызывает `fetch`.
- Context только для темы (`ThemeContext`) и текущего пользователя (`AuthContext`, заглушка).
- Структура по слоям `app / pages / features / shared / api`.

## Часть B (ветка lab-6b/router-forms)

