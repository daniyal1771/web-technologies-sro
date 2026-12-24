import type { Role } from '../../api/auth';
import type { LibraryBook } from '../../api/library';
import { Badge } from '../../shared/ui/Badge';
import { Button } from '../../shared/ui/Button';
import { ButtonLink } from '../../shared/ui/ButtonLink';

interface Props {
  book: LibraryBook;
  role: Role | null;
  busy: boolean;
  onBorrow: () => void;
}

export function LibraryBookView({ book, role, busy, onBorrow }: Props) {
  return (
    <article className="book">
      <div className="book__info">
        <h1 className="book__title">{book.title}</h1>
        <p className="book__author">{book.author.name}</p>
        <p className="card__meta">Год: {book.year} · Страниц: {book.pages} · ISBN {book.isbn}</p>
        <p className="tags">{book.genres.map((g) => <Badge key={g}>{g}</Badge>)}
          <Badge tone={book.available ? 'ok' : 'busy'}>Свободно: {book.copies_available} из {book.copies_total}</Badge></p>
        <div className="form__actions">
          {role === 'member' && <Button disabled={!book.available || busy} onClick={onBorrow}>{busy ? 'Оформляем…' : 'Взять книгу'}</Button>}
          {role === 'librarian' && <ButtonLink to={`/books/${book.id}/edit`}>Редактировать</ButtonLink>}
          {!role && <ButtonLink to="/login">Войти, чтобы взять книгу</ButtonLink>}
          <ButtonLink to="/library" variant="secondary">← В библиотеку</ButtonLink>
        </div>
      </div>
    </article>
  );
}
