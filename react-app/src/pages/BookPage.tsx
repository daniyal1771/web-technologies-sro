import { useParams } from 'react-router';
import { borrowBook, getLibraryBook, type LibraryBook } from '../api/library';
import { useAuth } from '../app/AuthContext';
import { ActionMessage } from '../features/library/ActionMessage';
import { LibraryBookView } from '../features/library/LibraryBookView';
import { useAction } from '../features/library/useAction';
import { useFetch } from '../shared/hooks/useFetch';
import { ButtonLink } from '../shared/ui/ButtonLink';
import { EmptyState } from '../shared/ui/EmptyState';
import { ErrorBox } from '../shared/ui/ErrorBox';
import { Spinner } from '../shared/ui/Spinner';

/** /books/:bookId — книга библиотеки: загрузка, успех, «не найдена» (404) и ошибка. */
export function BookPage() {
  const { bookId = '' } = useParams();
  const { user } = useAuth();
  const { state, reload } = useFetch<LibraryBook>(`book|${bookId}`, (s) => getLibraryBook(bookId, s));
  const { busy, result, run } = useAction();
  if (state.status === 'idle' || state.status === 'loading') return <Spinner label="Загружаем книгу…" />;
  if (state.status === 'error') {
    return state.error.kind === 'not-found'
      ? <EmptyState title="Книга не найдена (код 404)" hint={state.error.hint} action={<ButtonLink to="/library">В библиотеку</ButtonLink>} />
      : <ErrorBox error={state.error} onRetry={reload} />;
  }
  const book = state.data;
  const borrow = async () => { if (await run(book.id, () => borrowBook(book.id), 'Книга выдана на 14 дней')) reload(); };
  return <><ActionMessage result={result} /><LibraryBookView book={book} role={user?.role ?? null} busy={busy === book.id} onBorrow={borrow} /></>;
}
