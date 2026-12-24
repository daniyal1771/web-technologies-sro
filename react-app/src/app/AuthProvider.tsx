import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { fetchMe, login as apiLogin, register as apiRegister, type User } from '../api/auth';
import { setUnauthorizedHandler } from '../api/client';
import { isAbort } from '../api/errors';
import { tokenStore } from '../api/tokens';
import { AuthContext } from './AuthContext';

interface AuthProviderProps {
  children: ReactNode;
  /** переход на /login с запоминанием страницы, где пользователь был (задаётся в main.tsx) */
  onSessionExpired?: () => void;
}

/** Вход через backend: токены в tokenStore, текущий пользователь — из GET /auth/me. */
export function AuthProvider({ children, onSessionExpired }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(() => tokenStore.access() !== null);

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    // 401 после неудачного обновления токена: выход и переход на /login с сохранением намерения
    setUnauthorizedHandler(() => {
      logout();
      onSessionExpired?.();
    });
    if (!tokenStore.access()) return;
    const controller = new AbortController();
    fetchMe(controller.signal)
      .then(setUser)
      .catch((error: unknown) => { if (!isAbort(error)) logout(); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [logout, onSessionExpired]);

  const login = useCallback(async (email: string, password: string) => {
    tokenStore.save(await apiLogin(email, password));
    setUser(await fetchMe());
  }, []);

  const register = useCallback(async (email: string, password: string, fullName: string) => {
    await apiRegister(email, password, fullName);
    await login(email, password);
  }, [login]);

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading, login, register, logout]);
  return <AuthContext value={value}>{children}</AuthContext>;
}
