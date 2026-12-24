// Аутентификация на нашем backend.
import { request } from './client';
import type { Tokens } from './tokens';

export type Role = 'member' | 'librarian';

export interface User {
  id: number;
  email: string;
  full_name: string | null;
  role: Role;
}

export const login = (email: string, password: string) =>
  request<Tokens>('local', '/auth/token', { method: 'POST', form: { username: email, password }, auth: false });

export const register = (email: string, password: string, fullName: string) =>
  request<User>('local', '/auth/register', {
    method: 'POST', body: { email, password, full_name: fullName }, auth: false,
  });

export const fetchMe = (signal?: AbortSignal) => request<User>('local', '/auth/me', { signal });
