// Базовый HTTP-клиент. Только здесь вызывается fetch.

// Базовый URL задан в одном месте.
// Для проверки режима «неверный URL» откройте страницу с параметром ?badapi=1.
const BAD_API = new URLSearchParams(location.search).has('badapi');
export const BASE_URL = BAD_API ? 'https://openlibrary.org/no-such-api' : 'https://openlibrary.org';

/** Ошибка HTTP-ответа: в поле status лежит код ответа сервера. */
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/** Ошибка сети: сервер недоступен или нет интернета. */
export class NetworkError extends Error {
  constructor(message) {
    super(message);
    this.name = 'NetworkError';
  }
}

/**
 * GET-запрос к API. Параметры собираются через URLSearchParams.
 * fetch не выбрасывает исключение при 404/500, поэтому проверяется response.ok.
 */
export async function request(path, params = {}, { signal } = {}) {
  const url = new URL(BASE_URL + path);
  url.search = new URLSearchParams(params).toString();

  let response;
  try {
    response = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  } catch (error) {
    if (error.name === 'AbortError') throw error; // отмена — не ошибка интерфейса
    throw new NetworkError('Не удалось связаться с сервером');
  }

  if (!response.ok) {
    throw new ApiError(response.status, `Сервер ответил кодом ${response.status}`);
  }
  return response.json();
}
