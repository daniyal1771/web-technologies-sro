import type { UseFormSetError } from 'react-hook-form';
import { ApiError } from '../../api/errors';
import { errorMessage } from '../../shared/lib/state';
import type { BookFormValues } from './schema';

const FIELDS: readonly (keyof BookFormValues)[] = ['title', 'author_id', 'isbn', 'year', 'pages', 'copies_total', 'genre'];
const isField = (key: string): key is keyof BookFormValues => FIELDS.some((f) => f === key);

/** 422 — ошибки на конкретных полях, 409 — на поле конфликта, остальное — общая ошибка формы. */
export function applyServerError(error: unknown, setError: UseFormSetError<BookFormValues>): void {
  if (error instanceof ApiError && (error.status === 409 || error.status === 422)) {
    // сервер присылает поля в details: 409 — isbn, 422 — любые поля формы
    const entries = Object.entries(error.fields).filter(([key]) => isField(key));
    entries.forEach(([key, message]) => { if (isField(key)) setError(key, { type: 'server', message }); });
    if (entries.length > 0) return;
  }
  setError('root.server', { type: 'server', message: errorMessage(error) });
}
