import { useEffect, useState } from 'react';

/** Значение обновляется через delay мс после последнего изменения. */
export function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer); // очистка: старый таймер отменяется
  }, [value, delay]);
  return debounced;
}
