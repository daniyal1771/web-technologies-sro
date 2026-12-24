import { createContext, useContext } from 'react';

export interface User {
  name: string;
}

export interface AuthValue {
  user: User | null;
  login: (name: string) => void;
  logout: () => void;
}

/** Context только для «текущего пользователя». Пока заглушка: реальная авторизация — в ЛР 9. */
export const AuthContext = createContext<AuthValue | null>(null);

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth нужно использовать внутри AuthProvider');
  return value;
}
