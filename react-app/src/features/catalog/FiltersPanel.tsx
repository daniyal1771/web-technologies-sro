import type { Filters, SortKey } from './filters';
import { MIN_QUERY } from './filters';
import { Button } from '../../shared/ui/Button';

interface FiltersPanelProps {
  filters: Filters;
  onChange: (next: Filters) => void;
  onReset: () => void;
}

const SORTS: { value: SortKey; label: string }[] = [
  { value: 'relevance', label: 'По релевантности' },
  { value: 'title', label: 'По названию (A–Z)' },
  { value: 'year', label: 'По году (новые сначала)' },
];

/** Панель фильтров. Состояние фильтров хранится в App, здесь только отображение. */
export function FiltersPanel({ filters, onChange, onReset }: FiltersPanelProps) {
  return (
    <form className="form search" role="search" onSubmit={(e) => e.preventDefault()}>
      <label className="form__label" htmlFor="search">Поиск в Open Library</label>
      <input
        className="form__input" id="search" type="search" autoComplete="off"
        placeholder="Название книги или автор, например: Tolkien"
        value={filters.query}
        onChange={(e) => onChange({ ...filters, query: e.target.value })}
      />
      <p className="form__hint">Поиск начинается сам через 0,35 с после ввода, минимум {MIN_QUERY} символа.</p>
      <div className="search__row">
        <label className="form__check">
          <input type="checkbox" checked={filters.onlyWithCover}
            onChange={(e) => onChange({ ...filters, onlyWithCover: e.target.checked })} />
          {' '}Только с обложкой
        </label>
        <label className="form__label" htmlFor="sort">Сортировка</label>
        <select className="form__input" id="sort" value={filters.sort}
          onChange={(e) => onChange({ ...filters, sort: e.target.value as SortKey })}>
          {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <Button variant="secondary" onClick={onReset}>Сбросить</Button>
      </div>
    </form>
  );
}
