// Состояние загрузки и понятные тексты ошибок.
import { ApiError, NetworkError } from '../../api/errors';

export type ErrorKind = 'network' | 'not-found' | 'client' | 'server' | 'unknown';

export interface ErrorInfo {
  kind: ErrorKind;
  title: string;
  hint: string;
  /** код запроса из ответа сервера (X-Request-ID) — по нему ошибку находят в логе */
  requestId: string | null;
}

/** Четыре взаимоисключающих состояния загрузки. */
export type LoadState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: ErrorInfo };

const SERVER_DOWN = { title: 'Сервер не отвечает', hint: 'Сервер BookNest недоступен. Проверьте, что он запущен, и нажмите «Повторить».' };

export function describeError(error: unknown, online: boolean): ErrorInfo {
  if (!online) {
    return { kind: 'network', title: 'Нет подключения к интернету', hint: 'Проверьте сеть и нажмите «Повторить».', requestId: null };
  }
  if (error instanceof NetworkError) return { kind: 'network', ...SERVER_DOWN, requestId: null };
  if (error instanceof ApiError) {
    const requestId = error.requestId;
    // 502–504 или 500 не в нашем формате — ответил не наш сервер, а прокси: backend выключен
    if (error.status >= 502 || (error.status === 500 && error.code === 'http_error')) {
      return { kind: 'server', ...SERVER_DOWN, requestId };
    }
    if (error.status >= 500) {
      return { kind: 'server', title: `Ошибка на сервере (код ${error.status})`, hint: error.message, requestId };
    }
    if (error.status === 404) return { kind: 'not-found', title: 'Не найдено (код 404)', hint: error.message, requestId };
    return { kind: 'client', title: `Ошибка запроса (код ${error.status})`, hint: error.message, requestId };
  }
  return { kind: 'unknown', title: 'Неизвестная ошибка', hint: 'Нажмите «Повторить».', requestId: null };
}

/** Одна строка для формы или сообщения о действии: текст сервера, а при сбое сервера — заголовок и код запроса. */
export function errorMessage(error: unknown): string {
  const info = describeError(error, navigator.onLine);
  const text = info.kind === 'client' || info.kind === 'not-found' ? info.hint : info.title;
  return info.requestId && info.kind === 'server' ? `${text} (код запроса ${info.requestId})` : text;
}
