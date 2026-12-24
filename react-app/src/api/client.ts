// Базовый HTTP-клиент. Только здесь вызывается fetch.

const BAD_API = new URLSearchParams(window.location.search).has('badapi');
/** Базовый URL в одном месте. ?badapi=1 включает заведомо неверный адрес для проверки. */
export const BASE_URL = BAD_API ? 'https://openlibrary.org/no-such-api' : 'https://openlibrary.org';

export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export class NetworkError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NetworkError';
  }
}

export async function request<T>(path: string, params: Record<string, string> = {}, signal?: AbortSignal): Promise<T> {
  const url = new URL(BASE_URL + path);
  url.search = new URLSearchParams(params).toString();

  let response: Response;
  try {
    response = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new NetworkError('Не удалось связаться с сервером');
  }
  // fetch не выбрасывает исключение при 404/500 — проверяем сами
  if (!response.ok) throw new ApiError(response.status, `Сервер ответил кодом ${response.status}`);
  return (await response.json()) as T;
}
