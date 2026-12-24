// Базовый HTTP-клиент — единственное место, где формируются запросы:
// адреса серверов, заголовки, токен (перехватчик), обновление токена и разбор ошибок.
import { ApiError, NetworkError, type FieldErrors } from './errors';
import { tokenStore, type Tokens } from './tokens';

const BAD_API = new URLSearchParams(window.location.search).has('badapi');

const BASE: Record<Target, string> = {
  openlibrary: BAD_API ? 'https://openlibrary.org/no-such-api' : 'https://openlibrary.org',
  // наш backend (ЛР 7–9); адрес задаётся при сборке через VITE_API_URL
  local: import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api/v1',
};

/**
 * Заголовки запросов — новый заголовок добавляется только здесь.
 * Open Library разрешает только простые заголовки (иначе браузер блокирует запрос по CORS).
 */
const COMMON_HEADERS: Record<string, string> = { Accept: 'application/json' };
const TARGET_HEADERS: Record<Target, Record<string, string>> = {
  openlibrary: {},
  local: { 'X-Client': 'BookNest/9.0' },
};

export type Target = 'openlibrary' | 'local';

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  params?: Record<string, string>;
  body?: unknown;
  /** тело в формате формы (нужно для OAuth2 /auth/token) */
  form?: Record<string, string>;
  signal?: AbortSignal;
  /** false — не добавлять токен и не пытаться его обновить */
  auth?: boolean;
}

interface ErrorBody {
  detail?: string;
  errors?: { field: string; message: string }[];
}

/** Что делать, если вход больше недействителен (задаёт AuthProvider: выход и переход на /login). */
let onUnauthorized: () => void = () => {};
export function setUnauthorizedHandler(handler: () => void): void {
  onUnauthorized = handler;
}

async function send(target: Target, path: string, options: RequestOptions): Promise<Response> {
  const url = new URL(BASE[target] + path);
  url.search = new URLSearchParams(options.params ?? {}).toString();
  const headers: Record<string, string> = { ...COMMON_HEADERS, ...TARGET_HEADERS[target] };
  let body: string | undefined;
  if (options.form) {
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
    body = new URLSearchParams(options.form).toString();
  } else if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(options.body);
  }
  // перехватчик: токен добавляется только здесь и только для нашего сервера
  const token = target === 'local' && options.auth !== false ? tokenStore.access() : null;
  if (token) headers.Authorization = `Bearer ${token}`;
  try {
    return await fetch(url, { method: options.method ?? 'GET', headers, body, signal: options.signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new NetworkError('Не удалось связаться с сервером');
  }
}

let refreshing: Promise<boolean> | null = null;

/** Одно обновление токена на все одновременные запросы. */
function refreshTokens(): Promise<boolean> {
  const refresh = tokenStore.refresh();
  if (!refresh) return Promise.resolve(false);
  refreshing ??= send('local', '/auth/refresh', { method: 'POST', body: { refresh_token: refresh }, auth: false })
    .then(async (r) => {
      if (!r.ok) return false;
      tokenStore.save((await r.json()) as Tokens);
      return true;
    })
    .catch(() => false)
    .finally(() => { refreshing = null; });
  return refreshing;
}

export async function request<T>(target: Target, path: string, options: RequestOptions = {}): Promise<T> {
  let response = await send(target, path, options);

  if (response.status === 401 && target === 'local' && options.auth !== false && tokenStore.access()) {
    // access-токен истёк — пробуем обновить и повторить запрос один раз
    if (await refreshTokens()) response = await send(target, path, options);
    if (response.status === 401) {
      tokenStore.clear();
      onUnauthorized();
    }
  }

  if (!response.ok) {
    const data = (await response.json().catch(() => ({}))) as ErrorBody;
    const fields: FieldErrors = Object.fromEntries((data.errors ?? []).map((e) => [e.field, e.message]));
    throw new ApiError(response.status, data.detail ?? `Сервер ответил кодом ${response.status}`, fields);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
