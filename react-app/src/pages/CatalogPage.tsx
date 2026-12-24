import { CatalogResults } from '../features/catalog/CatalogResults';
import { applyFilters } from '../features/catalog/filters';
import { FiltersPanel } from '../features/catalog/FiltersPanel';
import { useBooks } from '../features/catalog/useBooks';
import { useCatalogParams } from '../features/catalog/useCatalogParams';
import { useWishlist } from '../features/wishlist/useWishlist';
import { useDebounce } from '../shared/hooks/useDebounce';

/** Каталог: фильтры и страница берутся из URL, запрос — через хук useBooks. */
export function CatalogPage() {
  const { filters, page, setFilters, setPage, reset } = useCatalogParams();
  const query = useDebounce(filters.query, 350);
  const { state, reload } = useBooks(query, page);
  const wishlist = useWishlist();

  // производные данные считаются при рендере
  const visible = state.status === 'success' ? applyFilters(state.data.books, filters) : [];

  return (
    <>
      <h1 className="main__title">Каталог Open Library</h1>
      <p className="main__lead">Поиск по открытой библиотеке Open Library. Ссылку на отфильтрованный каталог можно скопировать.</p>
      <FiltersPanel filters={filters} onChange={setFilters} onReset={reset} />
      <section className="catalog" aria-live="polite">
        <CatalogResults state={state} visible={visible} page={page} isInWishlist={wishlist.has}
          onPage={(p) => { setPage(p); window.scrollTo(0, 0); }} onRetry={reload} onToggleWish={wishlist.toggle} />
      </section>
    </>
  );
}
