import { useParams } from 'react-router';
import { borrowBook, getLibraryBook, isLibraryId, type LibraryBook } from '../api/library';
import { useAuth } from '../app/AuthContext';
import { BookDetailsView } from '../features/book-details/BookDetailsView';
import { useBookDetails } from '../features/book-details/useBookDetails';
import { ActionMessage } from '../features/library/ActionMessage';
import { LibraryBookView } from '../features/library/LibraryBookView';
import { useAction } from '../features/library/useAction';
import { useWishlist } from '../features/wishlist/useWishlist';
import { useFetch } from '../shared/hooks/useFetch';
import { ButtonLink } from '../shared/ui/ButtonLink';
import { EmptyState } from '../shared/ui/EmptyState';
import { ErrorBox } from '../shared/ui/ErrorBox';
import { Spinner } from '../shared/ui/Spinner';

function LibraryBookPage({ id }: { id: string }) {
  const { user } = useAuth();
  const { state, reload } = useFetch<LibraryBook>(`lib|${id}`, (s) => getLibraryBook(id, s));
  const { busy, result, run } = useAction();
  if (state.status === 'idle' || state.status === 'loading') return <Spinner label="Загрузка…" />;
  if (state.status === 'error') {
    return state.error.kind === 'not-found'
      ? <EmptyState title="Книга не найдена (код 404)" hint={`Нет книги с id ${id}.`} action={<ButtonLink to="/library">В библиотеку</ButtonLink>} />
      : <ErrorBox error={state.error} onRetry={reload} />;
  }
  const book = state.data;
  const borrow = async () => { if (await run(book.id, () => borrowBook(book.id), 'Книга выдана на 14 дней')) reload(); };
  return <><ActionMessage result={result} /><LibraryBookView book={book} role={user?.role ?? null} busy={busy === book.id} onBorrow={borrow} /></>;
}

function OpenLibraryBookPage({ id }: { id: string }) {
  const { state, reload } = useBookDetails(id);
  const wishlist = useWishlist();
  const back = <ButtonLink to="/books" variant="secondary">← В каталог</ButtonLink>;
  if (state.status === 'idle' || state.status === 'loading') return <Spinner label="Загрузка сведений о книге…" />;
  if (state.status === 'error') {
    return state.error.kind === 'not-found'
      ? <EmptyState title="Книга не найдена (код 404)" hint={`Нет книги с идентификатором «${id}».`} action={back} />
      : <><ErrorBox error={state.error} onRetry={reload} />{back}</>;
  }
  const book = state.data;
  return <BookDetailsView book={book} inWishlist={wishlist.has(book.id)}
    onToggleWish={() => wishlist.toggle({ id: book.id, title: book.title, author: book.authors })} />;
}

/** /books/:bookId — числовой id: книга нашей библиотеки, иначе Open Library. */
export function BookPage() {
  const { bookId = '' } = useParams();
  return isLibraryId(bookId) ? <LibraryBookPage key={bookId} id={bookId} /> : <OpenLibraryBookPage key={bookId} id={bookId} />;
}
