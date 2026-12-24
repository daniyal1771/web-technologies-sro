// Чистые функции: не меняют аргументы и не обращаются к DOM.
import type { Book, ErrorInfo, Filters, SortKey, WishItem } from '../types';
import { ApiError, NetworkError } from '../api/client';

export const MIN_QUERY = 3;
export const DEFAULT_FILTERS: Filters = { query: '', onlyWithCover: false, sort: 'relevance' };

export const normalizeQuery = (q: string): string => q.trim().replace(/\s+/g, ' ');
export const isSearchable = (q: string): boolean => normalizeQuery(q).length >= MIN_QUERY;
export const pageCount = (total: number, size: number): number => Math.max(1, Math.ceil(total / size));

const COMPARE: Record<Exclude<SortKey, 'relevance'>, (a: Book, b: Book) => number> = {
  title: (a, b) => a.title.localeCompare(b.title),
  year: (a, b) => (b.year ?? 0) - (a.year ?? 0),
};

/** Фильтр и сортировка текущей страницы. Возвращает новый массив. */
export function applyFilters(books: readonly Book[], filters: Filters): Book[] {
  const filtered = filters.onlyWithCover ? books.filter((b) => b.cover !== '') : [...books];
  return filters.sort === 'relevance' ? filtered : [...filtered].sort(COMPARE[filters.sort]);
}

export function isInWishlist(list: readonly WishItem[], id: string): boolean {
  return list.some((item) => item.id === id);
}

/** Добавить или убрать книгу. Иммутабельное обновление. */
export function toggleWish(list: readonly WishItem[], book: WishItem): WishItem[] {
  return isInWishlist(list, book.id)
    ? list.filter((item) => item.id !== book.id)
    : [...list, { id: book.id, title: book.title, author: book.author }];
}

export function sanitizeWishlist(raw: unknown): WishItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item: unknown) => {
    if (typeof item !== 'object' || item === null) return [];
    const { id, title, author } = item as Record<string, unknown>;
    return typeof id === 'string' && typeof title === 'string'
      ? [{ id, title, author: typeof author === 'string' ? author : '' }]
      : [];
  });
}

/** Текст ошибки зависит от типа сбоя. */
export function describeError(error: unknown, online: boolean): ErrorInfo {
  if (error instanceof NetworkError || !online) {
    return { kind: 'network', title: 'Нет подключения к интернету', hint: 'Проверьте сеть и нажмите «Повторить».' };
  }
  if (error instanceof ApiError && error.status >= 500) {
    return { kind: 'server', title: `Сервер Open Library недоступен (код ${error.status})`, hint: 'Это временная проблема на стороне сервера. Попробуйте позже.' };
  }
  if (error instanceof ApiError && error.status === 404) {
    return { kind: 'not-found', title: 'Ничего не найдено по этому адресу (код 404)', hint: 'Запрос отправлен по неверному адресу.' };
  }
  if (error instanceof ApiError) {
    return { kind: 'client', title: `Ошибка запроса (код ${error.status})`, hint: 'Измените запрос и попробуйте снова.' };
  }
  return { kind: 'unknown', title: 'Неизвестная ошибка', hint: 'Нажмите «Повторить».' };
}

export function pluralBooks(n: number): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return 'книга';
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'книги';
  return 'книг';
}
