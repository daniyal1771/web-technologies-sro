import type { ReactNode } from 'react';
import type { Variant } from '../types';

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: Variant;
  type?: 'button' | 'submit';
  disabled?: boolean;
  pressed?: boolean;
  label?: string;
}

const CLASSES: Record<Variant, string> = {
  primary: 'button',
  secondary: 'button button--secondary',
  wish: 'button button--wish',
  active: 'button button--wish button--active',
  link: 'wishlist__remove',
};

/** Кнопка. Презентационный компонент без состояния. */
export function Button({ children, onClick, variant = 'primary', type = 'button', disabled = false, pressed, label }: ButtonProps) {
  return (
    <button className={CLASSES[variant]} type={type} onClick={onClick} disabled={disabled} aria-pressed={pressed} aria-label={label}>
      {children}
    </button>
  );
}
