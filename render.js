// Отображение: интерфейс полностью строится из объекта state.
// Пользовательские данные выводятся только через textContent.
import { getGenres, pluralBooks, selectVisibleBooks, selectWishlistBooks } from '../lib/books.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function createCard(book, inWishlist) {
  const item = el('li', 'catalog__item');
  const card = el('article', 'card');
  const body = el('div', 'card__body');
  body.append(
    el('p', 'card__genre', book.genre),
    el('h3', 'card__title', book.title),
    el('p', 'card__meta', `${book.author}, ${book.year}`),
    el('p', 'card__rating', `Рейтинг: ${book.rating.toFixed(1)} ★`),
    el('span', book.available ? 'badge badge--ok' : 'badge badge--busy', book.available ? 'В наличии' : 'Выдана'),
  );

  const wish = el('button', inWishlist ? 'button button--wish button--active card__action' : 'button button--wish card__action',
    inWishlist ? '✓ В моём списке' : '♡ Хочу прочитать');
  wish.type = 'button';
  wish.dataset.action = 'toggle-wish';
  wish.dataset.id = String(book.id);
  wish.setAttribute('aria-pressed', String(inWishlist));

  card.append(body, wish);
  item.append(card);
  return item;
}

function syncForm(form, filters, genres) {
  const select = form.elements.genre;
  if (select.options.length !== genres.length + 1) {
    select.replaceChildren(el('option', '', 'Все жанры'));
    select.options[0].value = '';
    genres.forEach((genre) => {
      const option = el('option', '', genre);
      option.value = genre;
      select.append(option);
    });
  }
  if (form.elements.query.value !== filters.query) form.elements.query.value = filters.query;
  select.value = filters.genre;
  form.elements.onlyAvailable.checked = filters.onlyAvailable;
  form.elements.sort.value = filters.sort;
}

export function render(state, dom) {
  const visible = selectVisibleBooks(state.books, state.filters);
  const wishBooks = selectWishlistBooks(state.books, state.wishlist);

  syncForm(dom.form, state.filters, getGenres(state.books));

  dom.count.textContent = `Найдено: ${visible.length} ${pluralBooks(visible.length)} из ${state.books.length}`;
  dom.list.replaceChildren(...visible.map((book) => createCard(book, state.wishlist.includes(book.id))));
  dom.empty.hidden = visible.length > 0;
  dom.list.hidden = visible.length === 0;

  dom.wishCounter.textContent = String(wishBooks.length);
  dom.wishTitle.textContent = `Мой список (${wishBooks.length})`;
  dom.wishEmpty.hidden = wishBooks.length > 0;
  dom.wishList.replaceChildren(...wishBooks.map((book) => {
    const item = el('li', 'wishlist__item');
    const remove = el('button', 'wishlist__remove', 'Удалить');
    remove.type = 'button';
    remove.dataset.action = 'remove-wish';
    remove.dataset.id = String(book.id);
    remove.setAttribute('aria-label', `Удалить «${book.title}» из моего списка`);
    item.append(el('span', 'wishlist__name', `${book.title} — ${book.author}`), remove);
    return item;
  }));
}
