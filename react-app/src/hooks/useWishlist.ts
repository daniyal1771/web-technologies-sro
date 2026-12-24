import { useCallback, useEffect, useState } from 'react';
import { sanitizeWishlist, toggleWish } from '../lib/books';
import type { WishItem } from '../types';

const KEY = 'booknest:wishlist';

function load(): WishItem[] {
  try {
    return sanitizeWishlist(JSON.parse(localStorage.getItem(KEY) ?? '[]'));
  } catch {
    return [];
  }
}

/** Список желаемого: сохраняется в localStorage и восстанавливается при загрузке. */
export function useWishlist() {
  const [items, setItems] = useState<WishItem[]>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      // хранилище недоступно — не сохраняем
    }
  }, [items]);

  const toggle = useCallback((book: WishItem) => setItems((list) => toggleWish(list, book)), []);
  const remove = useCallback((id: string) => setItems((list) => list.filter((item) => item.id !== id)), []);
  return { items, toggle, remove };
}
