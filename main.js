// Точка входа: один объект state, обработчики событий и вызов render().
import { BOOKS } from './data/books.js';
import { DEFAULT_FILTERS, toggleId } from './lib/books.js';
import { loadState, saveState } from './storage.js';
import { render } from './ui/render.js';

const saved = loadState(BOOKS);

const state = {
  books: BOOKS,
  filters: saved.filters,
  wishlist: saved.wishlist,
};

const dom = {
  form: document.querySelector('#filters-form'),
  count: document.querySelector('#catalog-title'),
  list: document.querySelector('#catalog-list'),
  empty: document.querySelector('#catalog-empty'),
  wishCounter: document.querySelector('#wish-counter'),
  wishTitle: document.querySelector('#wishlist-title'),
  wishList: document.querySelector('#wishlist-list'),
  wishEmpty: document.querySelector('#wishlist-empty'),
};

function update() {
  saveState(state);
  render(state, dom);
}

// Одно событие на форме фильтров: input срабатывает и для поля, и для select, и для чекбокса.
dom.form.addEventListener('input', () => {
  const f = dom.form.elements;
  state.filters = {
    query: f.query.value,
    genre: f.genre.value,
    onlyAvailable: f.onlyAvailable.checked,
    sort: f.sort.value,
  };
  update();
});

// Без preventDefault нажатие Enter перезагружало бы страницу.
dom.form.addEventListener('submit', (event) => event.preventDefault());

// Делегирование: один обработчик кликов на всю основную часть страницы.
document.querySelector('#main').addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const { action } = target.dataset;
  if (action === 'toggle-wish' || action === 'remove-wish') {
    state.wishlist = toggleId(state.wishlist, Number(target.dataset.id));
  } else if (action === 'reset') {
    state.filters = { ...DEFAULT_FILTERS };
  }
  update();
});

render(state, dom);
