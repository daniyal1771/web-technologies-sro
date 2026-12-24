// Базовый HTTP-клиент — единственное место, где формируются запросы к API:
// адрес, заголовки, токен (перехватчик), обновление токена и разбор ошибок.
import { ApiError, NetworkError, type ErrorBody } from './errors';
import { tokenStore, type Tokens } from './tokens';

/**
 * Базовый адрес — относительный: в разработке запросы идут на тот же адрес, что и сайт,
 * а dev-proxy Vite пересылает /api на backend (см. vite.config.ts). Поэтому CORS не нужен.
 */
const BASE = import.meta.env.VITE_API_URL || '/api/v1';
const REQUEST_ID = 'X-Request-ID';

/** Заголовки запросов — новый заголовок добавляется только здесь. */
const COMMON_HEADERS: Record<string, string> = { Accept: 'application/json', 'X-Client': 'BookNest/10.0' };

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  params?: Record<string, string>;
  body?: unknown;
  /** тело в формате формы (нужно для OAuth2 /auth/token) */
  form?: Record<string, string>;
  signal?: AbortSignal;
  /** false — не добавлять токен и не пытаться его обновить */
  auth?: boolean;
}

/** Что делать, если вход больше недействителен (задаёт AuthProvider: выход и переход на /login). */
let onUnauthorized: () => void = () => {};
export function setUnauthorizedHandler(handler: () => void): void {
  onUnauthorized = handler;
}

async function send(path: string, options: RequestOptions): Promise<Response> {
  const query = new URLSearchParams(options.params ?? {}).toString();
  const url = BASE + path + (query ? `?${query}` : '');
  const headers: Record<string, string> = { ...COMMON_HEADERS };
  let body: string | undefined;
  if (options.form) {
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
    body = new URLSearchParams(options.form).toString();
  } else if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(options.body);
  }
  // перехватчик: токен добавляется только здесь
  const token = options.auth !== false ? tokenStore.access() : null;
  if (token) headers.Authorization = `Bearer ${token}`;
  try {
    return await fetch(url, { method: options.method ?? 'GET', headers, body, signal: options.signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new NetworkError('Нет связи с сервером');
  }
}

let refreshing: Promise<boolean> | null = null;

/** Одно обновление токена на все одновременные запросы. */
function refreshTokens(): Promise<boolean> {
  const refresh = tokenStore.refresh();
  if (!refresh) return Promise.resolve(false);
  refreshing ??= send('/auth/refresh', { method: 'POST', body: { refresh_token: refresh }, auth: false })
    .then(async (r) => {
      if (!r.ok) return false;
      tokenStore.save((await r.json()) as Tokens);
      return true;
    })
    .catch(() => false)
    .finally(() => { refreshing = null; });
  return refreshing;
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  let response = await send(path, options);

  if (response.status === 401 && options.auth !== false && tokenStore.access()) {
    // access-токен истёк — одна попытка обновить и повторить запрос
    if (await refreshTokens()) response = await send(path, options);
    if (response.status === 401) {
      tokenStore.clear();
      onUnauthorized(); // выход и переход на /login с запоминанием страницы
    }
  }

  if (!response.ok) {
    const data = (await response.json().catch(() => ({}))) as ErrorBody;
    throw ApiError.fromBody(response.status, data, response.headers.get(REQUEST_ID));
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
