// Страница деталей книги: отдельный запрос по идентификатору с обработкой 404.
import { getBook } from './api/books.js';
import { describeError, isInWishlist, toggleWish } from './lib/books.js';
import { loadWishlist, saveWishlist } from './storage.js';
import { el, renderWishlist } from './ui/render.js';

const id = new URLSearchParams(location.search).get('id') ?? '';
const root = document.querySelector('#book-root');
const counter = { wishCounter: document.querySelector('#wish-counter') };
let wishlist = loadWishlist();

function showMessage(title, hint, withRetry) {
  const box = el('div', withRetry ? 'empty empty--error' : 'empty');
  box.setAttribute('role', withRetry ? 'alert' : 'status');
  box.append(el('p', 'empty__title', title), el('p', 'empty__hint', hint));
  if (withRetry) {
    const retry = el('button', 'button', 'Повторить');
    retry.type = 'button';
    retry.addEventListener('click', load);
    box.append(retry);
  }
  const back = el('a', 'button button--secondary', '← Вернуться в каталог');
  back.href = 'index.html';
  box.append(back);
  root.replaceChildren(box);
}

function showBook(book) {
  document.title = `${book.title} — BookNest`;
  const wrap = el('article', 'book');
  if (book.cover) {
    const img = el('img', 'book__cover-img');
    img.src = book.cover;
    img.alt = `Обложка книги «${book.title}»`;
    wrap.append(img);
  }
  const info = el('div', 'book__info');
  info.append(el('h1', 'book__title', book.title), el('p', 'book__author', book.authors));
  if (book.year) info.append(el('p', 'card__meta', `Первая публикация: ${book.year}`));
  if (book.subjects.length) info.append(el('p', 'card__meta', `Темы: ${book.subjects.join(', ')}`));
  info.append(el('p', 'book__description', book.description));

  const wish = el('button', 'button button--wish');
  wish.type = 'button';
  const paint = () => {
    const on = isInWishlist(wishlist, book.id);
    wish.textContent = on ? '✓ В моём списке' : '♡ Хочу прочитать';
    wish.classList.toggle('button--active', on);
    wish.setAttribute('aria-pressed', String(on));
    renderWishlist(wishlist, counter);
  };
  wish.addEventListener('click', () => {
    wishlist = toggleWish(wishlist, { id: book.id, title: book.title, author: book.authors });
    saveWishlist(wishlist);
    paint();
  });
  const back = el('a', 'button button--secondary', '← В каталог');
  back.href = 'index.html';
  const actions = el('div', 'form__actions');
  actions.append(wish, back);
  info.append(actions);
  wrap.append(info);
  root.replaceChildren(wrap);
  paint();
}

async function load() {
  if (!id) {
    showMessage('Книга не выбрана', 'Откройте книгу из каталога.', false);
    return;
  }
  const loading = el('p', 'loading', 'Загрузка сведений о книге…');
  loading.setAttribute('role', 'status');
  root.replaceChildren(loading);
  try {
    showBook(await getBook(id));
  } catch (error) {
    if (error.name === 'ApiError' && error.status === 404) {
      showMessage('Книга не найдена (код 404)', `В Open Library нет книги с идентификатором «${id}».`, false);
    } else {
      const { title, hint } = describeError(error, navigator.onLine);
      showMessage(title, hint, true);
    }
  } finally {
    loading.remove();
  }
}

renderWishlist(wishlist, counter);
load();
