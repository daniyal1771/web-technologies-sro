import { Link, NavLink, Outlet } from 'react-router';
import { useWishlist } from '../features/wishlist/useWishlist';
import { Badge } from '../shared/ui/Badge';
import { Button } from '../shared/ui/Button';
import { useAuth } from './AuthContext';
import { useTheme } from './ThemeContext';

const navClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'nav__link nav__link--active' : 'nav__link');

/** Общий макет: шапка с навигацией, содержимое страницы (Outlet) и футер. */
export function Layout() {
  const { theme, toggle } = useTheme();
  const { user, logout } = useAuth();
  const { items } = useWishlist();

  return (
    <div className="app" data-theme={theme}>
      <a className="skip-link" href="#main">Перейти к содержимому</a>
      <header className="header">
        <div className="header__inner container">
          <Link className="logo" to="/books" aria-label="BookNest — на главную">Book<span className="logo__accent">Nest</span></Link>
          <nav className="nav" aria-label="Основная навигация">
            <ul className="nav__list">
              <li><NavLink className={navClass} to="/books" end>Каталог</NavLink></li>
              <li><NavLink className={navClass} to="/books/new">Добавить книгу</NavLink></li>
              <li><NavLink className={navClass} to="/wishlist">Мой список <Badge>{items.length}</Badge></NavLink></li>
              <li>
                {user
                  ? <Button variant="link" onClick={logout}>Выйти ({user.name})</Button>
                  : <NavLink className={navClass} to="/login">Войти</NavLink>}
              </li>
              <li>
                <Button variant="secondary" onClick={toggle} label="Переключить тему">{theme === 'light' ? '🌙' : '☀️'}</Button>
              </li>
            </ul>
          </nav>
        </div>
      </header>
      <main className="main container" id="main">
        <Outlet />
      </main>
      <footer className="footer">
        <div className="footer__inner container">
          <p className="footer__text">© 2026 BookNest — электронная библиотека (React Router + формы)</p>
        </div>
      </footer>
    </div>
  );
}
