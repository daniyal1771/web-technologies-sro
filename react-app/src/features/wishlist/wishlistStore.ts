// Хранилище списка желаемого: localStorage + подписка (useSyncExternalStore).
// Это не Context: данные берутся из внешнего хранилища там, где нужны.

export interface WishItem {
  id: string;
  title: string;
  author: string;
}

const KEY = 'booknest:wishlist';
const listeners = new Set<() => void>();

function read(): WishItem[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    if (!Array.isArray(raw)) return [];
    return raw.flatMap((item: unknown) => {
      if (typeof item !== 'object' || item === null) return [];
      const { id, title, author } = item as Record<string, unknown>;
      return typeof id === 'string' && typeof title === 'string'
        ? [{ id, title, author: typeof author === 'string' ? author : '' }] : [];
    });
  } catch {
    return [];
  }
}

let snapshot: WishItem[] = read();

function write(next: WishItem[]): void {
  snapshot = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* недоступно */ }
  listeners.forEach((l) => l());
}

export const wishlistStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener); // отписка
  },
  getSnapshot: (): WishItem[] => snapshot,
  /** Иммутабельное обновление: всегда новый массив. */
  toggle(book: WishItem): void {
    write(snapshot.some((i) => i.id === book.id)
      ? snapshot.filter((i) => i.id !== book.id)
      : [...snapshot, { id: book.id, title: book.title, author: book.author }]);
  },
  remove(id: string): void {
    write(snapshot.filter((i) => i.id !== id));
  },
};
