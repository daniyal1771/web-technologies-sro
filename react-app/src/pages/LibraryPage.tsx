import { useState } from 'react';
import { Link } from 'react-router';
import { borrowBook, deleteBook, listBooks, type LibraryBook, type Page } from '../api/library';
import { useAuth } from '../app/AuthContext';
import { Pagination } from '../features/catalog/Pagination';
import { ActionMessage } from '../features/library/ActionMessage';
import { LibraryTable } from '../features/library/LibraryTable';
import { useAction } from '../features/library/useAction';
import { useDebounce } from '../shared/hooks/useDebounce';
import { useFetch } from '../shared/hooks/useFetch';
import { EmptyState } from '../shared/ui/EmptyState';
import { ErrorBox } from '../shared/ui/ErrorBox';
import { Spinner } from '../shared/ui/Spinner';

/** Каталог нашей библиотеки (backend). Читать может любой, брать — читатель, менять — библиотекарь. */
export function LibraryPage() {
  const { user } = useAuth();
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const query = useDebounce(q.trim(), 350);
  const { state, reload } = useFetch<Page<LibraryBook>>(`library|${query}|${page}`, (s) => listBooks(page, query, s));
  const { busy, result, run } = useAction();

  const borrow = async (b: LibraryBook) => {
    if (await run(b.id, () => borrowBook(b.id), `Книга «${b.title}» выдана на 14 дней`)) reload();
  };
  const remove = async (b: LibraryBook) => {
    if (await run(b.id, () => deleteBook(b.id), `Книга «${b.title}» удалена`)) reload();
  };

  return (
    <>
      <h1 className="main__title">Библиотека BookNest</h1>
      <p className="main__lead">
        {user ? `Вы вошли как ${user.full_name ?? user.email}.` : <>Каталог можно смотреть без входа. Чтобы взять книгу, <Link to="/login">войдите</Link>.</>}
      </p>
      <div className="form search">
        <label className="form__label" htmlFor="lib-q">Поиск по названию</label>
        <input className="form__input" id="lib-q" type="search" value={q}
          onChange={(e) => { setQ(e.target.value); setPage(1); }} />
      </div>
      <ActionMessage result={result} />
      <section className="catalog" aria-live="polite">
        {state.status === 'error' && <ErrorBox error={state.error} onRetry={reload} />}
        {(state.status === 'loading' || state.status === 'idle') && <Spinner label="Загружаем каталог…" />}
        {state.status === 'success' && (state.data.items.length === 0
          ? <EmptyState title="Ничего не найдено" hint="Измените запрос." />
          : <>
              <h2 className="catalog__title">Книг: {state.data.total}</h2>
              <LibraryTable books={state.data.items} role={user?.role ?? null} busy={busy} onBorrow={borrow} onDelete={remove} />
              <Pagination page={page} pages={Math.max(1, Math.ceil(state.data.total / state.data.size))} onChange={setPage} />
            </>)}
      </section>
    </>
  );
}
