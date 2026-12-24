import type { UseFormSetError } from 'react-hook-form';
import { ApiError } from '../../api/errors';
import { describeError } from '../../shared/lib/state';
import type { BookFormValues } from './schema';

const FIELDS: readonly (keyof BookFormValues)[] = ['title', 'author_id', 'isbn', 'year', 'pages', 'copies_total', 'genre'];
const isField = (key: string): key is keyof BookFormValues => FIELDS.some((f) => f === key);

/** 422 — ошибки на конкретных полях, 409 — на поле конфликта, остальное — общая ошибка формы. */
export function applyServerError(error: unknown, setError: UseFormSetError<BookFormValues>): void {
  if (error instanceof ApiError && error.status === 409) {
    setError('isbn', { type: 'server', message: error.message }); // единственный конфликт — ISBN
    return;
  }
  if (error instanceof ApiError && error.status === 422) {
    const entries = Object.entries(error.fields).filter(([key]) => isField(key));
    entries.forEach(([key, message]) => { if (isField(key)) setError(key, { type: 'server', message }); });
    if (entries.length > 0) return;
  }
  const info = describeError(error, navigator.onLine);
  setError('root.server', { type: 'server', message: info.kind === 'client' ? info.hint : info.title });
}
