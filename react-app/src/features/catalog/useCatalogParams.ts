import { useCallback } from 'react';
import { useSearchParams } from 'react-router';
import { isSortKey, type Filters } from './filters';

/**
 * Фильтры и номер страницы хранятся в URL (?q=...&page=2&cover=1&sort=year),
 * поэтому ссылка на отфильтрованный каталог восстанавливает то же состояние.
 */
export function useCatalogParams() {
  const [params, setParams] = useSearchParams();

  const sort = params.get('sort');
  const filters: Filters = {
    query: params.get('q') ?? '',
    onlyWithCover: params.get('cover') === '1',
    sort: isSortKey(sort) ? sort : 'relevance',
  };
  // useSearchParams отдаёт строку — переводим в число и проверяем
  const rawPage = Number(params.get('page'));
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const setFilters = useCallback((next: Filters) => {
    setParams((prev) => {
      const p = new URLSearchParams();
      if (next.query) p.set('q', next.query);
      if (next.onlyWithCover) p.set('cover', '1');
      if (next.sort !== 'relevance') p.set('sort', next.sort);
      // при смене запроса страница сбрасывается на первую
      const samePage = (prev.get('q') ?? '') === next.query ? prev.get('page') : null;
      if (samePage) p.set('page', samePage);
      return p;
    }, { replace: true });
  }, [setParams]);

  const setPage = useCallback((value: number) => {
    setParams((prev) => {
      const p = new URLSearchParams(prev);
      if (value > 1) p.set('page', String(value)); else p.delete('page');
      return p;
    });
  }, [setParams]);

  const reset = useCallback(() => setParams(new URLSearchParams()), [setParams]);

  return { filters, page, setFilters, setPage, reset };
}
