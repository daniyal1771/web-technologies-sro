import type { ReactNode } from 'react';
import { useWishlist } from '../features/wishlist/useWishlist';
import { Badge } from '../shared/ui/Badge';
import { Button } from '../shared/ui/Button';
import { useAuth } from './AuthContext';
import { useTheme } from './ThemeContext';

interface HeaderProps {
  onHome: () => void;
  children: ReactNode;
}

/** Каркас страницы. Тема и пользователь берутся из Context, а не передаются через props. */
export function Header({ onHome, children }: HeaderProps) {
  const { theme, toggle } = useTheme();
  const { user, login, logout } = useAuth();
  const { items } = useWishlist();
  return (
    <div className="app" data-theme={theme}>
      <header className="header">
        <div className="header__inner container">
          <a className="logo" href="./" onClick={(e) => { e.preventDefault(); onHome(); }}>Book<span className="logo__accent">Nest</span></a>
          <nav className="nav" aria-label="Основная навигация">
            <ul className="nav__list">
              <li><a className="nav__link" href="#wishlist">Мой список <Badge>{items.length}</Badge></a></li>
              <li>
                {user
                  ? <Button variant="link" onClick={logout}>Выйти ({user.name})</Button>
                  : <Button variant="link" onClick={() => login('Гость')}>Войти (заглушка)</Button>}
              </li>
              <li><Button variant="secondary" onClick={toggle} label="Переключить тему">{theme === 'light' ? '🌙' : '☀️'}</Button></li>
            </ul>
          </nav>
        </div>
      </header>
      <main className="main container" id="main">{children}</main>
      <footer className="footer"><div className="footer__inner container">
        <p className="footer__text">© 2026 BookNest — электронная библиотека (хуки и Context)</p>
      </div></footer>
    </div>
  );
}
