import { Link } from 'react-router';
import type { Role } from '../../api/auth';
import type { LibraryBook } from '../../api/library';
import { Badge } from '../../shared/ui/Badge';
import { Button } from '../../shared/ui/Button';

interface LibraryTableProps {
  books: LibraryBook[];
  role: Role | null;
  busy: number | null;
  onBorrow: (book: LibraryBook) => void;
  onDelete: (book: LibraryBook) => void;
}

/** Книги библиотеки. Кнопки показываются по роли: читатель берёт книгу, библиотекарь изменяет каталог. */
export function LibraryTable({ books, role, busy, onBorrow, onDelete }: LibraryTableProps) {
  return (
    <ul className="wishlist__list">
      {books.map((b) => (
        <li className="wishlist__item library__item" key={b.id}>
          <div>
            <Link className="wishlist__name" to={`/books/${b.id}`}>{b.title}</Link>
            <p className="card__meta">{b.author.name}, {b.year} · {b.genres.join(', ')}</p>
            <Badge tone={b.available ? 'ok' : 'busy'}>Свободно: {b.copies_available} из {b.copies_total}</Badge>
          </div>
          <div className="form__actions">
            {role === 'member' && (
              <Button disabled={!b.available || busy === b.id} onClick={() => onBorrow(b)}>
                {busy === b.id ? 'Оформляем…' : 'Взять книгу'}
              </Button>
            )}
            {role === 'librarian' && (
              <>
                <Link className="button button--secondary" to={`/books/${b.id}/edit`}>Изменить</Link>
                <Button variant="link" disabled={busy === b.id} onClick={() => onDelete(b)}>Удалить</Button>
              </>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
