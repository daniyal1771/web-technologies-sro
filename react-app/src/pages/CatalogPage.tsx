import { listMyBooks } from '../api/myBooks';
import type { MyBook } from '../api/types';
import { CatalogResults } from '../features/catalog/CatalogResults';
import { applyFilters, normalizeQuery } from '../features/catalog/filters';
import { FiltersPanel } from '../features/catalog/FiltersPanel';
import { MyBooksList } from '../features/catalog/MyBooksList';
import { useBooks } from '../features/catalog/useBooks';
import { useCatalogParams } from '../features/catalog/useCatalogParams';
import { useWishlist } from '../features/wishlist/useWishlist';
import { useDebounce } from '../shared/hooks/useDebounce';
import { useFetch } from '../shared/hooks/useFetch';

/** Каталог: фильтры и страница берутся из URL, запрос — через хук useBooks. */
export function CatalogPage() {
  const { filters, page, setFilters, setPage, reset } = useCatalogParams();
  const query = useDebounce(filters.query, 350);
  const { state, reload } = useBooks(query, page);
  const wishlist = useWishlist();
  const mine = useFetch<MyBook[]>('my-books', listMyBooks);

  // производные данные считаются при рендере
  const visible = state.status === 'success' ? applyFilters(state.data.books, filters) : [];
  const q = normalizeQuery(filters.query).toLowerCase();
  const myBooks = mine.state.status === 'success'
    ? mine.state.data.filter((b) => !q || `${b.title} ${b.author}`.toLowerCase().includes(q)) : [];

  return (
    <>
      <h1 className="main__title">Каталог книг</h1>
      <p className="main__lead">Найдите книгу в Open Library или добавьте свою. Ссылку на отфильтрованный каталог можно скопировать.</p>
      <FiltersPanel filters={filters} onChange={setFilters} onReset={reset} />
      <MyBooksList books={myBooks} />
      <section className="catalog" aria-live="polite">
        <CatalogResults state={state} visible={visible} page={page} isInWishlist={wishlist.has}
          onPage={(p) => { setPage(p); window.scrollTo(0, 0); }} onRetry={reload} onToggleWish={wishlist.toggle} />
      </section>
    </>
  );
}
