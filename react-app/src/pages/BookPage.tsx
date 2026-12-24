import { useParams } from 'react-router';
import { BookDetailsView } from '../features/book-details/BookDetailsView';
import { useBookDetails } from '../features/book-details/useBookDetails';
import { useWishlist } from '../features/wishlist/useWishlist';
import { ButtonLink } from '../shared/ui/ButtonLink';
import { EmptyState } from '../shared/ui/EmptyState';
import { ErrorBox } from '../shared/ui/ErrorBox';
import { Spinner } from '../shared/ui/Spinner';

/** Страница деталей /books/:bookId; работает и при открытии по прямой ссылке. */
export function BookPage() {
  const { bookId = '' } = useParams();
  const { state, reload } = useBookDetails(bookId);
  const wishlist = useWishlist();
  const back = <ButtonLink to="/books" variant="secondary">← Вернуться в каталог</ButtonLink>;

  if (state.status === 'idle' || state.status === 'loading') return <Spinner label="Загрузка сведений о книге…" />;
  if (state.status === 'error') {
    return state.error.kind === 'not-found'
      ? <EmptyState title="Книга не найдена (код 404)" hint={`Нет книги с идентификатором «${bookId}».`} action={back} />
      : <><ErrorBox error={state.error} onRetry={reload} />{back}</>;
  }
  const book = state.data;
  return (
    <BookDetailsView book={book} inWishlist={wishlist.has(book.id)}
      onToggleWish={() => wishlist.toggle({ id: book.id, title: book.title, author: book.authors })} />
  );
}
