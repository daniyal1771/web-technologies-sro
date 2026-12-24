import { Button } from '../../shared/ui/Button';

interface PaginationProps {
  page: number;
  pages: number;
  onChange: (page: number) => void;
}

/** Пагинация: кнопки блокируются на первой и последней странице. */
export function Pagination({ page, pages, onChange }: PaginationProps) {
  return (
    <nav className="pagination" aria-label="Страницы результатов">
      <Button variant="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>← Назад</Button>
      <span className="pagination__info">Страница {page} из {pages}</span>
      <Button variant="secondary" disabled={page >= pages} onClick={() => onChange(page + 1)}>Вперёд →</Button>
    </nav>
  );
}
