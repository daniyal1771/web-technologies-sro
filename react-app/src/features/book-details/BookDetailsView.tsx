import type { BookDetails } from '../../api/types';
import { Badge } from '../../shared/ui/Badge';
import { Button } from '../../shared/ui/Button';
import { ButtonLink } from '../../shared/ui/ButtonLink';

interface BookDetailsViewProps {
  book: BookDetails;
  inWishlist: boolean;
  onToggleWish: () => void;
}

export function BookDetailsView({ book, inWishlist, onToggleWish }: BookDetailsViewProps) {
  return (
    <article className="book">
      {book.cover && <img className="book__cover-img" src={book.cover} alt={`Обложка книги «${book.title}»`} />}
      <div className="book__info">
        <h1 className="book__title">{book.title}</h1>
        <p className="book__author">{book.authors}</p>
        {book.year && <p className="card__meta">Первая публикация: {book.year}</p>}
        <p className="tags">{book.subjects.map((s) => <Badge key={s}>{s}</Badge>)}</p>
        <p className="book__description">{book.description}</p>
        <div className="form__actions">
          <Button variant={inWishlist ? 'active' : 'wish'} pressed={inWishlist} onClick={onToggleWish}>
            {inWishlist ? '✓ В моём списке' : '♡ Хочу прочитать'}
          </Button>
          {book.own && <ButtonLink to={`/books/${book.id}/edit`}>Редактировать</ButtonLink>}
          <ButtonLink to="/books" variant="secondary">← Вернуться в каталог</ButtonLink>
        </div>
      </div>
    </article>
  );
}
