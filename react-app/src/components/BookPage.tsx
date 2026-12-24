import type { WishItem } from '../types';
import { useBook } from '../hooks/useBook';
import { isInWishlist } from '../lib/books';
import { Badge } from './Badge';
import { Button } from './Button';
import { EmptyState } from './EmptyState';
import { ErrorBox } from './ErrorBox';
import { Spinner } from './Spinner';

interface BookPageProps {
  id: string;
  wishlist: WishItem[];
  onToggleWish: (item: WishItem) => void;
  onBack: () => void;
}

/** Страница деталей: отдельный запрос по идентификатору, 404 → «Книга не найдена». */
export function BookPage({ id, wishlist, onToggleWish, onBack }: BookPageProps) {
  const { state, retry } = useBook(id);
  const back = <Button variant="secondary" onClick={onBack}>← Вернуться в каталог</Button>;

  if (state.status === 'loading') return <Spinner label="Загрузка сведений о книге…" />;
  if (state.status === 'error') return <><ErrorBox error={state.error} onRetry={retry} />{back}</>;
  if (state.status === 'empty') {
    return <EmptyState title="Книга не найдена (код 404)" hint={`В Open Library нет книги с идентификатором «${id}».`} action={back} />;
  }

  const book = state.data;
  const inList = isInWishlist(wishlist, book.id);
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
          <Button variant={inList ? 'active' : 'wish'} pressed={inList}
            onClick={() => onToggleWish({ id: book.id, title: book.title, author: book.authors })}>
            {inList ? '✓ В моём списке' : '♡ Хочу прочитать'}
          </Button>
          {back}
        </div>
      </div>
    </article>
  );
}
