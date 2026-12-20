// Отображение каталога: всё строится из объекта state.
// На экране всегда ровно одно состояние: loading, success, empty или error.
import { isInWishlist, MIN_QUERY, pageCount, pluralBooks } from '../lib/books.js';
import { PAGE_SIZE } from '../api/books.js';

export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function createCard(book, inWishlist) {
  const item = el('li', 'catalog__item');
  const card = el('article', 'card');
  if (book.cover) {
    const img = el('img', 'card__cover');
    img.src = book.cover;
    img.alt = `Обложка книги «${book.title}»`;
    img.loading = 'lazy';
    img.width = 120;
    img.height = 180;
    card.append(img);
  }
  const body = el('div', 'card__body');
  body.append(
    el('h3', 'card__title', book.title),
    el('p', 'card__meta', book.year ? `${book.author}, ${book.year}` : book.author),
    el('p', 'card__rating', `Изданий: ${book.editions}`),
  );
  const more = el('a', 'button button--secondary card__action', 'Подробнее');
  more.href = `book.html?id=${encodeURIComponent(book.id)}`;
  const wish = el('button', inWishlist ? 'button button--wish button--active card__action' : 'button button--wish card__action',
    inWishlist ? '✓ В моём списке' : '♡ Хочу прочитать');
  wish.type = 'button';
  wish.dataset.action = 'toggle-wish';
  wish.dataset.id = book.id;
  wish.setAttribute('aria-pressed', String(inWishlist));
  card.append(body, more, wish);
  item.append(card);
  return item;
}

export function renderWishlist(wishlist, dom) {
  dom.wishCounter.textContent = String(wishlist.length);
  if (!dom.wishList) return;
  dom.wishTitle.textContent = `Мой список (${wishlist.length})`;
  dom.wishEmpty.hidden = wishlist.length > 0;
  dom.wishList.replaceChildren(...wishlist.map((book) => {
    const item = el('li', 'wishlist__item');
    const link = el('a', 'wishlist__name', `${book.title} — ${book.author}`);
    link.href = `book.html?id=${encodeURIComponent(book.id)}`;
    const remove = el('button', 'wishlist__remove', 'Удалить');
    remove.type = 'button';
    remove.dataset.action = 'remove-wish';
    remove.dataset.id = book.id;
    remove.setAttribute('aria-label', `Удалить «${book.title}» из моего списка`);
    item.append(link, remove);
    return item;
  }));
}

export function render(state, dom) {
  const { status } = state;
  dom.loading.hidden = status !== 'loading';
  dom.results.hidden = status !== 'success';
  dom.empty.hidden = status !== 'empty';
  dom.error.hidden = status !== 'error';

  if (status === 'loading') dom.count.textContent = 'Загрузка…';
  if (status === 'empty') {
    const tooShort = state.query.trim().length < MIN_QUERY;
    dom.count.textContent = tooShort ? 'Поиск книг' : 'Найдено: 0 книг';
    dom.emptyTitle.textContent = tooShort ? 'Начните поиск' : 'Ничего не найдено';
    dom.emptyHint.textContent = tooShort
      ? `Введите название книги или имя автора — не меньше ${MIN_QUERY} символов.`
      : 'Попробуйте изменить запрос: проверьте написание или введите имя автора.';
  }
  if (status === 'error') {
    dom.count.textContent = 'Ошибка загрузки';
    dom.errorTitle.textContent = state.error.title;
    dom.errorHint.textContent = state.error.hint;
  }
  if (status === 'success') {
    const pages = pageCount(state.total, PAGE_SIZE);
    dom.count.textContent = `Найдено: ${state.total.toLocaleString('ru-RU')} ${pluralBooks(state.total)}`;
    dom.list.replaceChildren(...state.books.map((book) => createCard(book, isInWishlist(state.wishlist, book.id))));
    dom.pageInfo.textContent = `Страница ${state.page} из ${pages}`;
    dom.prev.disabled = state.page <= 1;
    dom.next.disabled = state.page >= pages;
  }
  renderWishlist(state.wishlist, dom);
}
