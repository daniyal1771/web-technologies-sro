// Базовый HTTP-клиент. Это единственное место, где формируются запросы:
// базовые адреса, общие заголовки и разбор ошибок.
import { ApiError, NetworkError, type FieldErrors } from './errors';
import { mockServer } from './mockServer';

const BAD_API = new URLSearchParams(window.location.search).has('badapi');

const BASE: Record<Target, string> = {
  openlibrary: BAD_API ? 'https://openlibrary.org/no-such-api' : 'https://openlibrary.org',
  local: 'https://booknest.local/api', // сервер-заглушка (api/mockServer.ts)
};

/**
 * Заголовки запросов — новый заголовок добавляется только здесь.
 * Open Library разрешает только простые заголовки (иначе браузер блокирует запрос по CORS),
 * поэтому свой заголовок X-Client отправляется только на наш сервер.
 */
const COMMON_HEADERS: Record<string, string> = { Accept: 'application/json' };
const TARGET_HEADERS: Record<Target, Record<string, string>> = {
  openlibrary: {},
  local: { 'X-Client': 'BookNest/6.0' },
};

export type Target = 'openlibrary' | 'local';

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT';
  params?: Record<string, string>;
  body?: unknown;
  signal?: AbortSignal;
}

interface ErrorBody {
  message?: string;
  errors?: FieldErrors;
  field?: string;
}

export async function request<T>(target: Target, path: string, options: RequestOptions = {}): Promise<T> {
  const url = new URL(BASE[target] + path);
  url.search = new URLSearchParams(options.params ?? {}).toString();
  const headers: Record<string, string> = { ...COMMON_HEADERS, ...TARGET_HEADERS[target] };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';

  const req = new Request(url, {
    method: options.method ?? 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: options.signal,
  });

  let response: Response;
  try {
    response = target === 'local' ? await mockServer(req) : await fetch(req);
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new NetworkError('Не удалось связаться с сервером');
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as ErrorBody;
    const fields: FieldErrors = body.errors ?? (body.field ? { [body.field]: body.message ?? '' } : {});
    throw new ApiError(response.status, body.message ?? `Сервер ответил кодом ${response.status}`, fields);
  }
  return (await response.json()) as T;
}
