# ЛР 5. Дерево компонентов BookNest (React + TypeScript)

```
App                         ← состояние: filters, page, bookId; хук useWishlist (items)
├── Header                  (wishCount, onHome)
│   └── Badge               счётчик «Мой список»
├── BookPage                ← если открыта книга (bookId); хук useBook(id)
│   ├── Spinner / ErrorBox / EmptyState
│   ├── Badge ×N            темы книги
│   └── Button              «Хочу прочитать», «Вернуться»
└── (каталог)
    ├── FiltersPanel        (filters, onChange, onReset) — без своего состояния
    │   └── Button          «Сбросить»
    ├── CatalogResults      (state, visible, page, wishlist, …) — выбирает одно из 4 состояний
    │   ├── Spinner         loading
    │   ├── ErrorBox        error → Button «Повторить»
    │   ├── EmptyState      empty (короткий запрос / ничего не найдено)
    │   ├── BookList
    │   │   └── BookCard ×20
    │   │       ├── Badge   «Изданий: N»
    │   │       └── Button ×2
    │   └── Pagination
    │       └── Button ×2   «← Назад», «Вперёд →»
    └── WishList            (items, onRemove, onOpen)
        ├── Badge           количество
        ├── EmptyState      пустой список
        └── Button          «Удалить»
```

## Где хранится состояние

| Данные | Владелец | Почему там |
|---|---|---|
| `filters` (запрос, «с обложкой», сортировка) | `App` | нужны и `FiltersPanel` (показать), и `CatalogResults` (применить), поэтому подняты в общего родителя |
| `page` | `App` | сбрасывается при смене запроса, нужна хуку поиска и `Pagination` |
| результат поиска | хук `useBookSearch` в `App` | зависит от запроса и страницы |
| `bookId` | `App` | переключает каталог и страницу книги |
| список желаемого | хук `useWishlist` в `App` | нужен `Header`, `BookCard`, `WishList`, `BookPage` |
| детали книги | хук `useBook` в `BookPage` | нужны только этой странице |

## Переиспользуемые компоненты

| Компонент | Где используется |
|---|---|
| `Button` | FiltersPanel, BookCard, Pagination, WishList, ErrorBox, BookPage |
| `Badge` | Header, BookCard, WishList, BookPage |
| `Spinner` | CatalogResults, BookPage |
| `EmptyState` | CatalogResults (2 вида), WishList, BookPage |
| `ErrorBox` | CatalogResults, BookPage |

Презентационные (только props, без состояния и запросов): Button, Badge, Spinner, EmptyState, ErrorBox,
Header, FiltersPanel, BookCard, BookList, Pagination, WishList, CatalogResults — 12 из 14.
Контейнеры: App, BookPage.

Производные данные (отфильтрованный список, число страниц, «в списке ли книга», состояние «загрузка»)
не хранятся в state, а вычисляются при рендере.

## Сравнение с ЛР 4

| | ЛР 4 (ванильный JS) | ЛР 5 (React + TS) |
|---|---|---|
| Отрисовка | функции `render*()` собирают HTML-строки и вставляют в DOM | JSX-компоненты, React сам обновляет DOM |
| Состояние | один объект `state`, после изменения вручную вызывается `render()` | `useState` в App и хуках, перерисовка автоматически |
| События | делегирование через `data-action` и `closest()` | `onClick` / `onChange` прямо в компонентах |
| Отмена запроса | AbortController в `load()` | AbortController в cleanup `useEffect` |
| Типы | нет, ошибки видны только при запуске | TypeScript strict, ошибки видны при сборке |
| Повтор кода | разметка кнопки/метки повторялась строками | `Button`, `Badge` и др. переиспользуются |
