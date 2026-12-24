import { Navigate, Outlet, useLocation } from 'react-router';
import type { Role } from '../api/auth';
import { ButtonLink } from '../shared/ui/ButtonLink';
import { EmptyState } from '../shared/ui/EmptyState';
import { Spinner } from '../shared/ui/Spinner';
import { useAuth } from './AuthContext';

interface RequireAuthProps {
  /** если указаны — пускать только эти роли */
  roles?: Role[];
}

/**
 * Защищённый маршрут: без входа — на /login (с запоминанием адреса), без нужной роли — сообщение.
 * Это только удобство интерфейса: настоящая защита — проверка прав на сервере.
 */
export function RequireAuth({ roles }: RequireAuthProps) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Spinner label="Проверяем вход…" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) {
    return <EmptyState title="Недостаточно прав (403)" hint="Эта страница доступна только библиотекарю."
      action={<ButtonLink to="/library" variant="secondary">В библиотеку</ButtonLink>} />;
  }
  return <Outlet />;
}
