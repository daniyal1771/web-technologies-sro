import { BookDetailsView } from '../features/book-details/BookDetailsView';
import { useBookDetails } from '../features/book-details/useBookDetails';
import { useWishlist } from '../features/wishlist/useWishlist';
import { Button } from '../shared/ui/Button';
import { EmptyState } from '../shared/ui/EmptyState';
import { ErrorBox } from '../shared/ui/ErrorBox';
import { Spinner } from '../shared/ui/Spinner';

interface BookPageProps {
  id: string;
  onBack: () => void;
}

export function BookPage({ id, onBack }: BookPageProps) {
  const { state, reload } = useBookDetails(id);
  const wishlist = useWishlist();
  const back = <Button variant="secondary" onClick={onBack}>← Вернуться в каталог</Button>;
  if (state.status === 'idle' || state.status === 'loading') return <Spinner label="Загрузка сведений о книге…" />;
  if (state.status === 'error') {
    return state.error.kind === 'not-found'
      ? <EmptyState title="Книга не найдена (код 404)" hint={`Нет книги с идентификатором «${id}».`} action={back} />
      : <><ErrorBox error={state.error} onRetry={reload} />{back}</>;
  }
  const book = state.data;
  return <BookDetailsView book={book} inWishlist={wishlist.has(book.id)} onBack={onBack}
    onToggleWish={() => wishlist.toggle({ id: book.id, title: book.title, author: book.authors })} />;
}
