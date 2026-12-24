import { useCallback, useEffect, useEffectEvent, useState } from 'react';
import { isAbort } from '../../api/errors';
import { describeError, type LoadState } from '../lib/state';

type Settled<T> = Extract<LoadState<T>, { status: 'success' | 'error' }>;

/**
 * Универсальная загрузка данных.
 * key — описание запроса: когда он меняется, старый запрос отменяется (AbortController в очистке),
 * и отправляется новый. key = null — запрос не нужен (состояние idle).
 */
export function useFetch<T>(key: string | null, fetcher: (signal: AbortSignal) => Promise<T>) {
  const [result, setResult] = useState<{ key: string; state: Settled<T> } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const fullKey = key === null ? null : `${key}#${attempt}`;
  const run = useEffectEvent((signal: AbortSignal) => fetcher(signal));

  useEffect(() => {
    if (fullKey === null) return;
    const controller = new AbortController();
    run(controller.signal)
      .then((data) => setResult({ key: fullKey, state: { status: 'success', data } }))
      .catch((error: unknown) => {
        if (isAbort(error)) return; // отмена — не ошибка
        setResult({ key: fullKey, state: { status: 'error', error: describeError(error, navigator.onLine) } });
      });
    return () => controller.abort();
  }, [fullKey]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  let state: LoadState<T>;
  if (fullKey === null) state = { status: 'idle' };
  else if (result?.key !== fullKey) state = { status: 'loading' };
  else state = result.state;
  return { state, reload };
}
