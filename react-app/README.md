# BookNest — ЛР 6: маршрутизация, хуки и формы

React 19 + TypeScript + Vite, React Router 8, react-hook-form + zod.

```bash
cd react-app
npm install
npm run dev     # http://localhost:5173/web-technologies-sro/
npm run lint    # 0 ошибок, 0 предупреждений
npm run build   # tsc + vite build в ../docs (+ docs/404.html для GitHub Pages)
```

## Слои (зависимости идут только сверху вниз)

```
app/       роутер, Layout, ThemeContext, AuthContext, RequireAuth
pages/     страницы маршрутов
features/  catalog, book-details, book-form, wishlist
shared/    ui (Button, Badge…), hooks (useFetch, useDebounce), lib
api/       client.ts (единственное место с fetch и заголовками), books.ts, myBooks.ts, mockServer.ts
```

Описание маршрутов и проверенных сценариев — `docs/lab6/README.md`.
