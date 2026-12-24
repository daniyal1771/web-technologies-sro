import { useNavigate, useParams } from 'react-router';
import { createMyBook, getMyBook, isMyBookId, updateMyBook } from '../api/myBooks';
import type { MyBook } from '../api/types';
import { BookForm } from '../features/book-form/BookForm';
import type { BookFormValues } from '../features/book-form/schema';
import { useFetch } from '../shared/hooks/useFetch';
import { ButtonLink } from '../shared/ui/ButtonLink';
import { EmptyState } from '../shared/ui/EmptyState';
import { ErrorBox } from '../shared/ui/ErrorBox';
import { Spinner } from '../shared/ui/Spinner';

/** /books/new — создание, /books/:bookId/edit — редактирование. Компонент формы один. */
export function BookFormPage() {
  const { bookId } = useParams();
  const navigate = useNavigate();
  const editable = bookId !== undefined && isMyBookId(bookId);
  const { state, reload } = useFetch<MyBook>(editable ? `my|${bookId}` : null, (signal) => getMyBook(bookId ?? '', signal));

  const save = async (values: BookFormValues) => {
    const saved = bookId ? await updateMyBook(bookId, values) : await createMyBook(values);
    navigate(`/books/${saved.id}`); // после успеха — на страницу записи
  };

  if (!bookId) {
    return <><h1 className="main__title">Новая книга</h1><BookForm mode="create" onSave={save} /></>;
  }
  if (!editable) {
    return <EmptyState title="Эту книгу нельзя редактировать" hint="Редактировать можно только книги, добавленные вами."
      action={<ButtonLink to={`/books/${bookId}`} variant="secondary">К книге</ButtonLink>} />;
  }
  if (state.status === 'idle' || state.status === 'loading') return <Spinner label="Загружаем книгу…" />;
  if (state.status === 'error') return <ErrorBox error={state.error} onRetry={reload} />;

  const b = state.data;
  const values: BookFormValues = { title: b.title, author: b.author, isbn: b.isbn, year: b.year, pages: b.pages, pagesRead: b.pagesRead, genre: b.genre, description: b.description };
  return (
    <>
      <h1 className="main__title">Редактирование: {state.data.title}</h1>
      <BookForm key={bookId} mode="edit" defaultValues={values} onSave={save} />
    </>
  );
}
