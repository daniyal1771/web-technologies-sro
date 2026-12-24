import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { AuthContext, type User } from './AuthContext';

const KEY = 'booknest:user';

function loadUser(): User | null {
  try {
    const name = localStorage.getItem(KEY);
    return name ? { name } : null;
  } catch {
    return null;
  }
}

/** Заглушка входа: имя сохраняется в localStorage, пароль не проверяется. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(loadUser);

  const login = useCallback((name: string) => {
    try { localStorage.setItem(KEY, name); } catch { /* недоступно */ }
    setUser({ name });
  }, []);
  const logout = useCallback(() => {
    try { localStorage.removeItem(KEY); } catch { /* недоступно */ }
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, login, logout }), [user, login, logout]);
  return <AuthContext value={value}>{children}</AuthContext>;
}
