// Каталог: поиск через Open Library с debounce, отменой запросов и пагинацией.
import { searchBooks } from './api/books.js';
import { describeError, isSearchable, normalizeQuery, toggleWish } from './lib/books.js';
import { loadWishlist, saveWishlist } from './storage.js';
import { render } from './ui/render.js';

const DEBOUNCE_MS = 350;

const state = {
  query: '',
  page: 1,
  status: 'empty', // loading | success | empty | error
  books: [],
  total: 0,
  error: null,
  wishlist: loadWishlist(),
};

const $ = (selector) => document.querySelector(selector);
const dom = {
  form: $('#search-form'),
  input: $('#search'),
  count: $('#catalog-title'),
  loading: $('#state-loading'),
  results: $('#state-success'),
  list: $('#catalog-list'),
  pageInfo: $('#page-info'),
  prev: $('#page-prev'),
  next: $('#page-next'),
  empty: $('#state-empty'),
  emptyTitle: $('#empty-title'),
  emptyHint: $('#empty-hint'),
  error: $('#state-error'),
  errorTitle: $('#error-title'),
  errorHint: $('#error-hint'),
  wishCounter: $('#wish-counter'),
  wishTitle: $('#wishlist-title'),
  wishList: $('#wishlist-list'),
  wishEmpty: $('#wishlist-empty'),
};

let controller = null;
let timer = null;

async function load() {
  const query = normalizeQuery(state.query);
  controller?.abort(); // старый запрос больше не нужен — в Network он будет canceled
  if (!isSearchable(query)) {
    state.status = 'empty';
    render(state, dom);
    return;
  }

  const current = new AbortController();
  controller = current;
  state.status = 'loading';
  render(state, dom);

  try {
    const { books, total } = await searchBooks(query, state.page, { signal: current.signal });
    state.books = books;
    state.total = total;
    state.status = books.length > 0 ? 'success' : 'empty';
  } catch (error) {
    if (error.name === 'AbortError') return; // отмена — не ошибка интерфейса
    state.error = describeError(error, navigator.onLine);
    state.status = 'error';
  } finally {
    // индикатор загрузки снимается здесь, если этот запрос не был заменён новым
    if (controller === current) {
      controller = null;
      render(state, dom);
    }
  }
}

// Поиск с debounce: запрос уходит через 350 мс после последнего нажатия клавиши.
dom.form.addEventListener('input', () => {
  state.query = dom.input.value;
  clearTimeout(timer);
  timer = setTimeout(() => {
    state.page = 1;
    load();
  }, DEBOUNCE_MS);
});

dom.form.addEventListener('submit', (event) => {
  event.preventDefault();
  clearTimeout(timer);
  state.page = 1;
  load();
});

// Делегирование: один обработчик кликов на всю основную часть.
$('#main').addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const { action, id } = target.dataset;

  if (action === 'retry') load();
  if (action === 'prev' && state.page > 1) { state.page -= 1; load(); scrollTo(0, 0); }
  if (action === 'next') { state.page += 1; load(); scrollTo(0, 0); }
  if (action === 'toggle-wish') {
    const book = state.books.find((b) => b.id === id);
    if (book) state.wishlist = toggleWish(state.wishlist, book);
  }
  if (action === 'remove-wish') {
    state.wishlist = state.wishlist.filter((b) => b.id !== id);
  }
  if (action === 'toggle-wish' || action === 'remove-wish') {
    saveWishlist(state.wishlist);
    render(state, dom);
  }
});

render(state, dom);
