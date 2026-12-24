import { useCallback, useEffect, useState } from 'react';
import { searchBooks } from '../api/books';
import { describeError, isSearchable, normalizeQuery } from '../lib/books';
import type { LoadState, SearchResult } from '../types';

type Settled = Exclude<LoadState<SearchResult>, { status: 'loading' }>;

/**
 * Поиск книг. Запрос уходит при смене query/page/attempt,
 * устаревший запрос отменяется через AbortController в cleanup эффекта.
 * «Загрузка» не хранится, а вычисляется: результат есть, но для другого запроса.
 */
export function useBookSearch(query: string, page: number) {
  const [result, setResult] = useState<{ key: string; state: Settled } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const q = normalizeQuery(query);
  const searchable = isSearchable(q);
  const key = `${q}|${page}|${attempt}`;

  useEffect(() => {
    if (!searchable) return;
    const controller = new AbortController();
    searchBooks(q, page, controller.signal)
      .then((data) => setResult({ key, state: data.books.length ? { status: 'success', data } : { status: 'empty', reason: 'no-results' } }))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return; // отмена — не ошибка
        setResult({ key, state: { status: 'error', error: describeError(error, navigator.onLine) } });
      });
    return () => controller.abort();
  }, [q, page, key, searchable]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  let state: LoadState<SearchResult>;
  if (!searchable) state = { status: 'empty', reason: 'short-query' };
  else if (result?.key !== key) state = { status: 'loading' };
  else state = result.state;
  return { state, retry };
}
