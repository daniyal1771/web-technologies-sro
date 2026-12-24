import type { ReactNode } from 'react';
import { Link } from 'react-router';

interface ButtonLinkProps {
  to: string;
  children: ReactNode;
  variant?: 'primary' | 'secondary';
}

/** Ссылка внутри приложения, оформленная как кнопка (<Link>, а не <a href>). */
export function ButtonLink({ to, children, variant = 'primary' }: ButtonLinkProps) {
  return <Link className={variant === 'primary' ? 'button' : 'button button--secondary'} to={to}>{children}</Link>;
}
