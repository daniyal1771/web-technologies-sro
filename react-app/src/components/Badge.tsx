import type { ReactNode } from 'react';
import type { BadgeTone } from '../types';

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
}

/** Метка: используется в карточке книги, в шапке (счётчик) и в списке желаемого. */
export function Badge({ children, tone = 'info' }: BadgeProps) {
  return <span className={`badge badge--${tone}`}>{children}</span>;
}
