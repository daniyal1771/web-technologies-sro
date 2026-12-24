import { Link } from 'react-router';
import type { Book } from '../../api/types';
import { Badge } from '../../shared/ui/Badge';
import { Button } from '../../shared/ui/Button';

interface BookCardProps {
  book: Book;
  inWishlist: boolean;
  onToggleWish: (book: Book) => void;
}

export function BookCard({ book, inWishlist, onToggleWish }: BookCardProps) {
  return (
    <li className="catalog__item">
      <article className="card">
        {book.cover && (
          <img className="card__cover" src={book.cover} alt={`Обложка книги «${book.title}»`} loading="lazy" width={120} height={180} />
        )}
        <div className="card__body">
          <h3 className="card__title">{book.title}</h3>
          <p className="card__meta">{book.year ? `${book.author}, ${book.year}` : book.author}</p>
          <Badge tone={book.editions > 100 ? 'ok' : 'info'}>Изданий: {book.editions}</Badge>
        </div>
        <Link className="button button--secondary" to={`/books/${encodeURIComponent(book.id)}`}>Подробнее</Link>
        <Button variant={inWishlist ? 'active' : 'wish'} pressed={inWishlist} onClick={() => onToggleWish(book)}>
          {inWishlist ? '✓ В моём списке' : '♡ Хочу прочитать'}
        </Button>
      </article>
    </li>
  );
}
