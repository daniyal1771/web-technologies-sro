import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  hint: string;
  action?: ReactNode;
}

/** Пустое состояние: нет результатов, короткий запрос, пустой список, книга не найдена. */
export function EmptyState({ title, hint, action }: EmptyStateProps) {
  return (
    <div className="empty" role="status">
      <p className="empty__title">{title}</p>
      <p className="empty__hint">{hint}</p>
      {action}
    </div>
  );
}
