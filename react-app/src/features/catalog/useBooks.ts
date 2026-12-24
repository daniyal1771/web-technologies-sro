import { searchBooks } from '../../api/books';
import type { SearchResult } from '../../api/types';
import { useFetch } from '../../shared/hooks/useFetch';
import { isSearchable, normalizeQuery } from './filters';

/** Поиск книг в Open Library. Короткий запрос не отправляется (состояние idle). */
export function useBooks(query: string, page: number) {
  const q = normalizeQuery(query);
  return useFetch<SearchResult>(isSearchable(q) ? `search|${q}|${page}` : null, (signal) => searchBooks(q, page, signal));
}
