// Сохранение и чтение состояния из localStorage.
// Чтение защищено try/catch: при испорченных данных берутся значения по умолчанию.
import { DEFAULT_FILTERS, sanitizeFilters, sanitizeIds } from './lib/books.js';

const KEY = 'booknest:lab3';

export function loadState(books) {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return {
      filters: sanitizeFilters(raw?.filters),
      wishlist: sanitizeIds(raw?.wishlist, books),
    };
  } catch {
    return { filters: { ...DEFAULT_FILTERS }, wishlist: [] };
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ filters: state.filters, wishlist: state.wishlist }));
  } catch {
    // хранилище недоступно (приватный режим) — просто не сохраняем
  }
}
