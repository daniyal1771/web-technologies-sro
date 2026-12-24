import { Badge } from './Badge';

interface HeaderProps {
  wishCount: number;
  onHome: () => void;
}

export function Header({ wishCount, onHome }: HeaderProps) {
  return (
    <header className="header">
      <div className="header__inner container">
        <a className="logo" href="./" onClick={(e) => { e.preventDefault(); onHome(); }} aria-label="BookNest — на главную">
          Book<span className="logo__accent">Nest</span>
        </a>
        <nav className="nav" aria-label="Основная навигация">
          <ul className="nav__list">
            <li><a className="nav__link" aria-current="page" href="./">Каталог</a></li>
            <li><a className="nav__link" href="#wishlist">Мой список <Badge>{wishCount}</Badge></a></li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
