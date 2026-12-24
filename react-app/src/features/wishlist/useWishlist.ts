import { useSyncExternalStore } from 'react';
import { wishlistStore } from './wishlistStore';

/** Список желаемого; все компоненты видят одни и те же данные. */
export function useWishlist() {
  const items = useSyncExternalStore(wishlistStore.subscribe, wishlistStore.getSnapshot);
  return {
    items,
    has: (id: string) => items.some((i) => i.id === id),
    toggle: wishlistStore.toggle,
    remove: wishlistStore.remove,
  };
}
