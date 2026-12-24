import { describe, expect, it, vi } from 'vitest';
import { request } from './client';
import { ApiError } from './errors';
import { tokenStore } from './tokens';

const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...headers } });

describe('HTTP-клиент', () => {
  it('разбирает единый формат ошибки: код, сообщение, поля и request_id', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json(409, {
      code: 'conflict', message: 'Книга с таким ISBN уже существует',
      details: [{ field: 'isbn', message: 'Книга с таким ISBN уже существует' }], request_id: 'abc12345',
    })));
    const error = await request('/books', { method: 'POST', body: {} }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 409, code: 'conflict', requestId: 'abc12345', fields: { isbn: 'Книга с таким ISBN уже существует' } });
  });

  it('при 401 один раз обновляет токен и повторяет запрос с новым токеном', async () => {
    tokenStore.save({ access_token: 'old', refresh_token: 'r1' });
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(json(401, { code: 'unauthorized', message: 'Токен недействителен или истёк' }))
      .mockResolvedValueOnce(json(200, { access_token: 'new', refresh_token: 'r2' }))
      .mockResolvedValueOnce(json(200, { id: 1, email: 'a@example.kz' }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(request('/auth/me')).resolves.toEqual({ id: 1, email: 'a@example.kz' });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    const [refreshUrl] = fetchMock.mock.calls[1] ?? [];
    const [, retryInit] = fetchMock.mock.calls[2] ?? [];
    expect(refreshUrl).toBe('/api/v1/auth/refresh'); // относительный адрес — через dev-proxy
    expect((retryInit as RequestInit).headers).toMatchObject({ Authorization: 'Bearer new' });
    expect(tokenStore.access()).toBe('new');
  });
});
