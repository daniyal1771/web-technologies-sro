import { useNavigate, useParams } from 'react-router';
import { createBook, getLibraryBook, listAuthors, updateBook, type Author, type LibraryBook, type Page } from '../api/library';
import { BookForm } from '../features/book-form/BookForm';
import type { BookFormValues } from '../features/book-form/schema';
import { useFetch } from '../shared/hooks/useFetch';
import { EmptyState } from '../shared/ui/EmptyState';
import { ErrorBox } from '../shared/ui/ErrorBox';
import { Spinner } from '../shared/ui/Spinner';

/** /books/new и /books/:bookId/edit — только для библиотекаря (RequireAuth + проверка на сервере). */
export function BookFormPage() {
  const { bookId } = useParams();
  const navigate = useNavigate();
  const editable = bookId !== undefined;
  const authors = useFetch<Page<Author>>('authors', listAuthors);
  const book = useFetch<LibraryBook>(editable ? `lib|${bookId}` : null, (s) => getLibraryBook(bookId ?? '', s));

  const save = async (values: BookFormValues) => {
    const saved = bookId ? await updateBook(bookId, values) : await createBook(values);
    navigate(`/books/${saved.id}`);
  };

  if (authors.state.status === 'error') return <ErrorBox error={authors.state.error} onRetry={authors.reload} />;
  if (book.state.status === 'error') {
    return book.state.error.kind === 'not-found'
      ? <EmptyState title="Книга не найдена (код 404)" hint={book.state.error.hint} />
      : <ErrorBox error={book.state.error} onRetry={book.reload} />;
  }
  if (authors.state.status !== 'success' || (editable && book.state.status !== 'success')) return <Spinner label="Загрузка…" />;

  const list = authors.state.data.items;
  if (list.length === 0) return <EmptyState title="Сначала добавьте автора" hint="Книгу нельзя создать без автора." />;
  if (!editable) return <><h1 className="main__title">Новая книга</h1><BookForm mode="create" authors={list} onSave={save} /></>;
  if (book.state.status !== 'success') return null;
  const b = book.state.data;
  const values: BookFormValues = { title: b.title, author_id: b.author_id, isbn: b.isbn, year: b.year,
    pages: b.pages, copies_total: b.copies_total, genre: b.genre };
  return <><h1 className="main__title">Редактирование: {b.title}</h1><BookForm key={bookId} mode="edit" authors={list} defaultValues={values} onSave={save} /></>;
}
