import { Link, NavLink, Outlet } from 'react-router';
import { useWishlist } from '../features/wishlist/useWishlist';
import { Badge } from '../shared/ui/Badge';
import { Button } from '../shared/ui/Button';
import { useAuth } from './AuthContext';
import { useTheme } from './ThemeContext';

const navClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'nav__link nav__link--active' : 'nav__link');
const ROLE_LABEL = { member: 'читатель', librarian: 'библиотекарь' } as const;

/** Общий макет. Пункты меню скрываются по роли (защита — на сервере). */
export function Layout() {
  const { theme, toggle } = useTheme();
  const { user, logout } = useAuth();
  const { items } = useWishlist();

  return (
    <div className="app" data-theme={theme}>
      <a className="skip-link" href="#main">Перейти к содержимому</a>
      <header className="header">
        <div className="header__inner container">
          <Link className="logo" to="/library" aria-label="BookNest — на главную">Book<span className="logo__accent">Nest</span></Link>
          <nav className="nav" aria-label="Основная навигация">
            <ul className="nav__list">
              <li><NavLink className={navClass} to="/library">Библиотека</NavLink></li>
              <li><NavLink className={navClass} to="/books" end>Open Library</NavLink></li>
              {user && <li><NavLink className={navClass} to="/loans">{user.role === 'librarian' ? 'Все выдачи' : 'Мои выдачи'}</NavLink></li>}
              {user?.role === 'librarian' && <li><NavLink className={navClass} to="/books/new">Добавить книгу</NavLink></li>}
              {user && <li><NavLink className={navClass} to="/wishlist">Хочу прочитать <Badge>{items.length}</Badge></NavLink></li>}
              <li>
                {user ? (
                  <Button variant="link" onClick={logout}>Выйти ({user.full_name ?? user.email}, {ROLE_LABEL[user.role]})</Button>
                ) : (
                  <NavLink className={navClass} to="/login">Войти</NavLink>
                )}
              </li>
              <li><Button variant="secondary" onClick={toggle} label="Переключить тему">{theme === 'light' ? '🌙' : '☀️'}</Button></li>
            </ul>
          </nav>
        </div>
      </header>
      <main className="main container" id="main">
        <Outlet />
      </main>
      <footer className="footer">
        <div className="footer__inner container">
          <p className="footer__text">© 2026 BookNest — электронная библиотека (JWT-аутентификация)</p>
        </div>
      </footer>
    </div>
  );
}
