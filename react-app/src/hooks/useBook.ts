import { useCallback, useEffect, useState } from 'react';
import { getBook } from '../api/books';
import { describeError } from '../lib/books';
import type { BookDetails, LoadState } from '../types';

type Settled = Exclude<LoadState<BookDetails>, { status: 'loading' }>;

/** Загрузка деталей книги по идентификатору; 404 → состояние empty. */
export function useBook(id: string) {
  const [result, setResult] = useState<{ key: string; state: Settled } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const key = `${id}|${attempt}`;

  useEffect(() => {
    const controller = new AbortController();
    getBook(id, controller.signal)
      .then((data) => setResult({ key, state: { status: 'success', data } }))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        const info = describeError(error, navigator.onLine);
        setResult({ key, state: info.kind === 'not-found' ? { status: 'empty', reason: 'no-results' } : { status: 'error', error: info } });
      });
    return () => controller.abort();
  }, [id, key]);

  const state: LoadState<BookDetails> = result?.key === key ? result.state : { status: 'loading' };
  return { state, retry: useCallback(() => setAttempt((n) => n + 1), []) };
}
