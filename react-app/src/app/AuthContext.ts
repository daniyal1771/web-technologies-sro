import { createContext, useContext } from 'react';
import type { User } from '../api/auth';

export interface AuthValue {
  user: User | null;
  /** true, пока при запуске проверяется сохранённый токен */
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string) => Promise<void>;
  logout: () => void;
}

/** Context только для «текущего пользователя». */
export const AuthContext = createContext<AuthValue | null>(null);

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth нужно использовать внутри AuthProvider');
  return value;
}
