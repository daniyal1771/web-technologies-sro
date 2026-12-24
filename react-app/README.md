# BookNest — React-приложение (ЛР 5)

Каталог книг из ЛР 3–4, перенесённый на **React 19 + Vite + TypeScript**.
Данные берутся из открытого API Open Library.

## Запуск

```bash
cd react-app
npm install
npm run dev      # режим разработки, http://localhost:5173/web-technologies-sro/
npm run lint     # ESLint, 0 ошибок и 0 предупреждений
npm run build    # проверка типов tsc + сборка в папку ../docs
```

## Что умеет

- поиск с задержкой 350 мс, запрос от 3 символов, отмена старого запроса (AbortController);
- фильтр «Только с обложкой» и сортировка (по релевантности, названию, году);
- пагинация по 20 книг;
- список «Хочу прочитать» в localStorage;
- 4 состояния: загрузка, успех, пусто, ошибка (с кнопкой «Повторить»);
- страница книги `?id=OL27448W`, для несуществующей — «Книга не найдена (код 404)»;
- `?badapi=1` — неверный адрес API для проверки ошибки.

## Структура

```
src/
  types.ts           общие типы (Book, Filters, LoadState, SortKey…)
  api/               client.ts (fetch, ApiError, NetworkError), books.ts
  lib/books.ts       чистые функции: фильтр, сортировка, wishlist, тексты ошибок
  hooks/             useDebounce, useBookSearch, useBook, useWishlist
  components/        14 компонентов
  styles/            стили из ЛР 2 (токены, base, layout, components)
```

Дерево компонентов — в `docs/lab5/components.md`.
