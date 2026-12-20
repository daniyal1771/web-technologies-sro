// Чистые функции: не меняют аргументы и не обращаются к DOM.

export const DEFAULT_FILTERS = Object.freeze({
  query: '',
  genre: '',
  onlyAvailable: false,
  sort: 'title',
});

/** Список жанров без повторов, по алфавиту. */
export function getGenres(books) {
  return [...new Set(books.map((book) => book.genre))].sort((a, b) => a.localeCompare(b, 'ru'));
}

/** Поиск по названию и автору без учёта регистра. */
export function matchesQuery(book, query) {
  const q = query.trim().toLowerCase();
  if (q === '') return true;
  return book.title.toLowerCase().includes(q) || book.author.toLowerCase().includes(q);
}

/** Фильтрация по поиску, жанру и наличию. Возвращает новый массив. */
export function filterBooks(books, filters) {
  return books.filter((book) =>
    matchesQuery(book, filters.query) &&
    (filters.genre === '' || book.genre === filters.genre) &&
    (!filters.onlyAvailable || book.available));
}

const COMPARATORS = {
  title: (a, b) => a.title.localeCompare(b.title, 'ru'),
  year: (a, b) => b.year - a.year,
  rating: (a, b) => b.rating - a.rating || a.title.localeCompare(b.title, 'ru'),
};

/** Сортировка без мутации: сначала копия, потом sort. */
export function sortBooks(books, sortKey) {
  const compare = COMPARATORS[sortKey] ?? COMPARATORS.title;
  return [...books].sort(compare);
}

/** Итоговый список для показа. */
export function selectVisibleBooks(books, filters) {
  return sortBooks(filterBooks(books, filters), filters.sort);
}

/** Добавить id в список желаемого или убрать его. Возвращает новый массив. */
export function toggleId(ids, id) {
  return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
}

/** Книги из списка желаемого в порядке добавления. */
export function selectWishlistBooks(books, ids) {
  return ids.map((id) => books.find((book) => book.id === id)).filter(Boolean);
}

/** Проверка и очистка фильтров, прочитанных из хранилища. */
export function sanitizeFilters(raw) {
  const value = raw && typeof raw === 'object' ? raw : {};
  return {
    query: typeof value.query === 'string' ? value.query : DEFAULT_FILTERS.query,
    genre: typeof value.genre === 'string' ? value.genre : DEFAULT_FILTERS.genre,
    onlyAvailable: value.onlyAvailable === true,
    sort: Object.hasOwn(COMPARATORS, value.sort) ? value.sort : DEFAULT_FILTERS.sort,
  };
}

/** Оставляет только существующие id книг. */
export function sanitizeIds(raw, books) {
  if (!Array.isArray(raw)) return [];
  const known = new Set(books.map((book) => book.id));
  return [...new Set(raw.filter((id) => Number.isInteger(id) && known.has(id)))];
}

/** Правильное окончание слова «книга». */
export function pluralBooks(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'книга';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'книги';
  return 'книг';
}
