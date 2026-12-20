// Список желаемого хранится локально в localStorage.
import { sanitizeWishlist } from './lib/books.js';

const KEY = 'booknest:wishlist';

export function loadWishlist() {
  try {
    return sanitizeWishlist(JSON.parse(localStorage.getItem(KEY) ?? '[]'));
  } catch {
    return [];
  }
}

export function saveWishlist(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // хранилище недоступно — не сохраняем
  }
}
