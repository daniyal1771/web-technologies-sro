import { ButtonLink } from '../shared/ui/ButtonLink';
import { EmptyState } from '../shared/ui/EmptyState';

/** Маршрут * — страница не найдена. */
export function NotFoundPage() {
  return (
    <EmptyState title="Страница не найдена (404)" hint="Такого адреса в BookNest нет."
      action={<ButtonLink to="/books">Перейти в каталог</ButtonLink>} />
  );
}
