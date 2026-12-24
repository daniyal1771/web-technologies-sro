import { useCallback, useEffect, useState } from 'react';
import type { Book, Filters } from './types';
import { applyFilters, DEFAULT_FILTERS } from './lib/books';
import { useBookSearch } from './hooks/useBookSearch';
import { useDebounce } from './hooks/useDebounce';
import { useWishlist } from './hooks/useWishlist';
import { BookPage } from './components/BookPage';
import { CatalogResults } from './components/CatalogResults';
import { FiltersPanel } from './components/FiltersPanel';
import { Header } from './components/Header';
import { WishList } from './components/WishList';

const readId = (): string | null => new URLSearchParams(window.location.search).get('id');

/**
 * Корневой компонент. Здесь хранится состояние, которое нужно нескольким потомкам:
 * фильтры (FiltersPanel и CatalogResults), страница, открытая книга, список желаемого.
 */
export default function App() {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [bookId, setBookId] = useState<string | null>(readId);
  const wishlist = useWishlist();

  // кнопка «Назад» браузера: подписка на внешнее событие
  useEffect(() => {
    const onPop = () => setBookId(readId());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const query = useDebounce(filters.query, 350);
  const { state, retry } = useBookSearch(query, page);
  // отфильтрованный список — производное значение, вычисляется при рендере
  const visible = state.status === 'success' ? applyFilters(state.data.books, filters) : [];

  const changeFilters = useCallback((next: Filters) => {
    setFilters((prev) => {
      if (next.query !== prev.query) setPage(1);
      return next;
    });
  }, []);

  const openBook = useCallback((id: string) => {
    window.history.pushState(null, '', `?id=${encodeURIComponent(id)}`);
    setBookId(id);
    window.scrollTo(0, 0);
  }, []);
  const goHome = useCallback(() => {
    window.history.pushState(null, '', window.location.pathname);
    setBookId(null);
  }, []);
  const toggleWish = useCallback((book: Book) => wishlist.toggle(book), [wishlist]);

  return (
    <>
      <a className="skip-link" href="#main">Перейти к содержимому</a>
      <Header wishCount={wishlist.items.length} onHome={goHome} />
      <main className="main container" id="main">
        {bookId ? (
          <BookPage key={bookId} id={bookId} wishlist={wishlist.items} onToggleWish={wishlist.toggle} onBack={goHome} />
        ) : (
          <>
            <h1 className="main__title">Каталог книг</h1>
            <p className="main__lead">Найдите книгу в открытой библиотеке Open Library и добавьте её в свой список.</p>
            <FiltersPanel filters={filters} onChange={changeFilters} onReset={() => { setFilters(DEFAULT_FILTERS); setPage(1); }} />
            <section className="catalog" aria-live="polite">
              <CatalogResults state={state} visible={visible} page={page} wishlist={wishlist.items}
                onPage={(p) => { setPage(p); window.scrollTo(0, 0); }} onRetry={retry} onToggleWish={toggleWish} onOpen={openBook} />
            </section>
            <WishList items={wishlist.items} onRemove={wishlist.remove} onOpen={openBook} />
          </>
        )}
      </main>
      <footer className="footer">
        <div className="footer__inner container">
          <p className="footer__text">© 2026 BookNest — электронная библиотека (React + TypeScript)</p>
        </div>
      </footer>
    </>
  );
}
