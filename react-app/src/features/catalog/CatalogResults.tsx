import { PAGE_SIZE } from '../../api/books';
import type { Book, SearchResult } from '../../api/types';
import { pluralBooks, type LoadState } from '../../shared/lib/state';
import { EmptyState } from '../../shared/ui/EmptyState';
import { ErrorBox } from '../../shared/ui/ErrorBox';
import { Spinner } from '../../shared/ui/Spinner';
import { BookList } from './BookList';
import { MIN_QUERY, pageCount } from './filters';
import { Pagination } from './Pagination';

interface CatalogResultsProps {
  state: LoadState<SearchResult>;
  visible: Book[];
  page: number;
  isInWishlist: (id: string) => boolean;
  onPage: (page: number) => void;
  onRetry: () => void;
  onToggleWish: (book: Book) => void;
  onOpen: (id: string) => void;
}

/** Показывает ровно одно состояние: ожидание запроса, загрузка, ошибка, пусто, успех. */
export function CatalogResults({ state, visible, page, isInWishlist, onPage, onRetry, onToggleWish, onOpen }: CatalogResultsProps) {
  switch (state.status) {
    case 'idle':
      return <EmptyState title="Начните поиск" hint={`Введите название книги или имя автора — не меньше ${MIN_QUERY} символов.`} />;
    case 'loading':
      return <Spinner label="Загружаем книги из Open Library…" />;
    case 'error':
      return <ErrorBox error={state.error} onRetry={onRetry} />;
    case 'success':
      if (state.data.books.length === 0) {
        return <EmptyState title="Ничего не найдено" hint="Проверьте написание или введите имя автора." />;
      }
      return (
        <>
          <h2 className="catalog__title">
            Найдено: {state.data.total.toLocaleString('ru-RU')} {pluralBooks(state.data.total)} · на странице: {visible.length}
          </h2>
          {visible.length === 0
            ? <EmptyState title="На этой странице нет книг с обложкой" hint="Снимите галочку «Только с обложкой» или перейдите на другую страницу." />
            : <BookList books={visible} isInWishlist={isInWishlist} onToggleWish={onToggleWish} onOpen={onOpen} />}
          <Pagination page={page} pages={pageCount(state.data.total, PAGE_SIZE)} onChange={onPage} />
        </>
      );
  }
}
