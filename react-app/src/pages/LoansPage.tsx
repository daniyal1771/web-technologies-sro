import { useState } from 'react';
import { listLoans, returnBook, type Loan, type Page } from '../api/library';
import { useAuth } from '../app/AuthContext';
import { Pagination } from '../features/catalog/Pagination';
import { ActionMessage } from '../features/library/ActionMessage';
import { useAction } from '../features/library/useAction';
import { useFetch } from '../shared/hooks/useFetch';
import { Badge } from '../shared/ui/Badge';
import { Button } from '../shared/ui/Button';
import { EmptyState } from '../shared/ui/EmptyState';
import { ErrorBox } from '../shared/ui/ErrorBox';
import { Spinner } from '../shared/ui/Spinner';

const date = (iso: string) => new Date(iso).toLocaleDateString('ru-RU');

/** Выдачи: сервер сам решает, какие показать (читателю — только его). */
export function LoansPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const { state, reload } = useFetch<Page<Loan>>(`loans|${page}`, (s) => listLoans(page, s));
  const { busy, result, run } = useAction();

  const giveBack = async (loan: Loan) => {
    if (await run(loan.id, () => returnBook(loan.id), `Выдача №${loan.id} закрыта`)) reload();
  };

  return (
    <>
      <h1 className="main__title">{user?.role === 'librarian' ? 'Все выдачи' : 'Мои выдачи'}</h1>
      <ActionMessage result={result} />
      {state.status === 'error' && <ErrorBox error={state.error} onRetry={reload} />}
      {(state.status === 'loading' || state.status === 'idle') && <Spinner label="Загружаем выдачи…" />}
      {state.status === 'success' && (state.data.items.length === 0
        ? <EmptyState title="Выдач нет" hint="Возьмите книгу в разделе «Библиотека»." />
        : <>
            <ul className="wishlist__list">
              {state.data.items.map((l) => (
                <li className="wishlist__item library__item" key={l.id}>
                  <div>
                    <p className="wishlist__name">Выдача №{l.id}: книга {l.book_id}{user?.role === 'librarian' ? `, читатель ${l.user_id}` : ''}</p>
                    <p className="card__meta">Выдана {date(l.loaned_at)}, вернуть до {date(l.due_at)}</p>
                    {l.returned_at ? <Badge>Возвращена {date(l.returned_at)}</Badge>
                      : l.overdue ? <Badge tone="busy">Просрочена</Badge> : <Badge tone="ok">На руках</Badge>}
                  </div>
                  {!l.returned_at && (
                    <Button variant="secondary" disabled={busy === l.id} onClick={() => giveBack(l)}>
                      {busy === l.id ? 'Возвращаем…' : 'Вернуть'}
                    </Button>
                  )}
                </li>
              ))}
            </ul>
            <Pagination page={page} pages={Math.max(1, Math.ceil(state.data.total / state.data.size))} onChange={setPage} />
          </>)}
    </>
  );
}
