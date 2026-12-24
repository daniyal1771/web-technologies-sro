import type { Book, LoadState, SearchResult, WishItem } from '../types';
import { PAGE_SIZE } from '../api/books';
import { MIN_QUERY, pageCount, pluralBooks } from '../lib/books';
import { BookList } from './BookList';
import { EmptyState } from './EmptyState';
import { ErrorBox } from './ErrorBox';
import { Pagination } from './Pagination';
import { Spinner } from './Spinner';

interface CatalogResultsProps {
  state: LoadState<SearchResult>;
  visible: Book[];
  page: number;
  wishlist: WishItem[];
  onPage: (page: number) => void;
  onRetry: () => void;
  onToggleWish: (book: Book) => void;
  onOpen: (id: string) => void;
}

/** Показывает ровно одно из четырёх состояний. */
export function CatalogResults({ state, visible, page, wishlist, onPage, onRetry, onToggleWish, onOpen }: CatalogResultsProps) {
  switch (state.status) {
    case 'loading':
      return <Spinner label="Загружаем книги из Open Library…" />;
    case 'error':
      return <ErrorBox error={state.error} onRetry={onRetry} />;
    case 'empty':
      return state.reason === 'short-query'
        ? <EmptyState title="Начните поиск" hint={`Введите название книги или имя автора — не меньше ${MIN_QUERY} символов.`} />
        : <EmptyState title="Ничего не найдено" hint="Проверьте написание или введите имя автора." />;
    case 'success':
      return (
        <>
          <h2 className="catalog__title">
            Найдено: {state.data.total.toLocaleString('ru-RU')} {pluralBooks(state.data.total)} · на странице: {visible.length}
          </h2>
          {visible.length === 0
            ? <EmptyState title="На этой странице нет книг с обложкой" hint="Снимите галочку «Только с обложкой» или перейдите на другую страницу." />
            : <BookList books={visible} wishlist={wishlist} onToggleWish={onToggleWish} onOpen={onOpen} />}
          <Pagination page={page} pages={pageCount(state.data.total, PAGE_SIZE)} onChange={onPage} />
        </>
      );
  }
}
