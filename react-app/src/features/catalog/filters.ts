// Фильтры каталога и чистые функции для них.
import type { Book } from '../../api/types';

export type SortKey = 'relevance' | 'title' | 'year';
export const SORT_KEYS: readonly SortKey[] = ['relevance', 'title', 'year'];

export interface Filters {
  query: string;
  onlyWithCover: boolean;
  sort: SortKey;
}

export const MIN_QUERY = 3;
export const normalizeQuery = (q: string): string => q.trim().replace(/\s+/g, ' ');
export const isSearchable = (q: string): boolean => normalizeQuery(q).length >= MIN_QUERY;
export const pageCount = (total: number, size: number): number => Math.max(1, Math.ceil(total / size));
export const isSortKey = (value: string | null): value is SortKey => SORT_KEYS.some((k) => k === value);

const COMPARE: Record<Exclude<SortKey, 'relevance'>, (a: Book, b: Book) => number> = {
  title: (a, b) => a.title.localeCompare(b.title),
  year: (a, b) => (b.year ?? 0) - (a.year ?? 0),
};

/** Фильтр и сортировка текущей страницы. Возвращает новый массив. */
export function applyFilters(books: readonly Book[], filters: Filters): Book[] {
  const filtered = filters.onlyWithCover ? books.filter((b) => b.cover !== '') : [...books];
  return filters.sort === 'relevance' ? filtered : [...filtered].sort(COMPARE[filters.sort]);
}
