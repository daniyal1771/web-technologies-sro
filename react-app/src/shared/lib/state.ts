// Состояние загрузки и тексты ошибок.
import { ApiError, NetworkError } from '../../api/errors';

export type ErrorKind = 'network' | 'not-found' | 'client' | 'server' | 'unknown';

export interface ErrorInfo {
  kind: ErrorKind;
  title: string;
  hint: string;
}

/** Четыре взаимоисключающих состояния загрузки. */
export type LoadState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: ErrorInfo };

export function describeError(error: unknown, online: boolean): ErrorInfo {
  if (error instanceof NetworkError || !online) {
    return { kind: 'network', title: 'Нет подключения к интернету', hint: 'Проверьте сеть и нажмите «Повторить».' };
  }
  if (error instanceof ApiError && error.status >= 500) {
    return { kind: 'server', title: `Сервер недоступен (код ${error.status})`, hint: 'Это временная проблема на стороне сервера. Попробуйте позже.' };
  }
  if (error instanceof ApiError && error.status === 404) {
    return { kind: 'not-found', title: 'Ничего не найдено по этому адресу (код 404)', hint: 'Запрос отправлен по неверному адресу.' };
  }
  if (error instanceof ApiError) {
    return { kind: 'client', title: `Ошибка запроса (код ${error.status})`, hint: error.message };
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
