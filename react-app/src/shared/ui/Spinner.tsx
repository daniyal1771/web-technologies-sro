interface SpinnerProps {
  label: string;
}

/** Индикатор загрузки (каталог и страница книги). */
export function Spinner({ label }: SpinnerProps) {
  return (
    <div className="state" role="status">
      <span className="spinner" aria-hidden="true" /> {label}
    </div>
  );
}
