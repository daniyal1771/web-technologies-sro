import { useEffect, useState } from 'react';
import { applyFilters, type Filters } from '../features/catalog/filters';
import { CatalogResults } from '../features/catalog/CatalogResults';
import { FiltersPanel } from '../features/catalog/FiltersPanel';
import { useBooks } from '../features/catalog/useBooks';
import { WishList } from '../features/wishlist/WishList';
import { useWishlist } from '../features/wishlist/useWishlist';
import { useDebounce } from '../shared/hooks/useDebounce';
import { BookPage } from './BookPage';
import { Header } from './Header';

const DEFAULT_FILTERS: Filters = { query: '', onlyWithCover: false, sort: 'relevance' };
const readId = (): string | null => new URLSearchParams(window.location.search).get('id');

/** Часть A: запросы вынесены в хуки (useBooks, useBookDetails), Context — тема и пользователь. */
export default function App() {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [bookId, setBookId] = useState<string | null>(readId);
  const wishlist = useWishlist();
  const query = useDebounce(filters.query, 350);
  const { state, reload } = useBooks(query, page);
  const visible = state.status === 'success' ? applyFilters(state.data.books, filters) : [];

  useEffect(() => {
    const onPop = () => setBookId(readId());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop); // очистка подписки
  }, []);

  const open = (id: string) => { window.history.pushState(null, '', `?id=${encodeURIComponent(id)}`); setBookId(id); window.scrollTo(0, 0); };
  const home = () => { window.history.pushState(null, '', window.location.pathname); setBookId(null); };
  const change = (next: Filters) => { if (next.query !== filters.query) setPage(1); setFilters(next); };

  return (
    <Header onHome={home}>
      {bookId ? <BookPage key={bookId} id={bookId} onBack={home} /> : (
        <>
          <h1 className="main__title">Каталог книг</h1>
          <p className="main__lead">Найдите книгу в открытой библиотеке Open Library и добавьте её в свой список.</p>
          <FiltersPanel filters={filters} onChange={change} onReset={() => { setFilters(DEFAULT_FILTERS); setPage(1); }} />
          <section className="catalog" aria-live="polite">
            <CatalogResults state={state} visible={visible} page={page} isInWishlist={wishlist.has}
              onPage={(p) => { setPage(p); window.scrollTo(0, 0); }} onRetry={reload} onToggleWish={wishlist.toggle} onOpen={open} />
          </section>
          <WishList items={wishlist.items} onRemove={wishlist.remove} onOpen={open} />
        </>
      )}
    </Header>
  );
}
