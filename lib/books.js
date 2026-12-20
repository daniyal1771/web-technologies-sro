// Чистые функции: не меняют аргументы и не обращаются к DOM.

export const MIN_QUERY = 3;

/** Нормализация запроса: пробелы по краям убираются. */
export function normalizeQuery(query) {
  return query.trim().replace(/\s+/g, ' ');
}

/** Запрос достаточно длинный для поиска. */
export function isSearchable(query) {
  return normalizeQuery(query).length >= MIN_QUERY;
}

/** Число страниц для пагинации. */
export function pageCount(total, pageSize) {
  return Math.max(1, Math.ceil(total / pageSize));
}

/** Добавить книгу в список желаемого или убрать её. Возвращает новый массив. */
export function toggleWish(list, book) {
  return list.some((item) => item.id === book.id)
    ? list.filter((item) => item.id !== book.id)
    : [...list, { id: book.id, title: book.title, author: book.author }];
}

export function isInWishlist(list, id) {
  return list.some((item) => item.id === id);
}

/** Проверка списка желаемого, прочитанного из хранилища. */
export function sanitizeWishlist(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item) => item && typeof item.id === 'string' && typeof item.title === 'string')
    .map((item) => ({ id: item.id, title: item.title, author: typeof item.author === 'string' ? item.author : '' }));
}

/** Текст ошибки зависит от типа сбоя. */
export function describeError(error, online) {
  if (error.name === 'NetworkError' || !online) {
    return { title: 'Нет подключения к интернету', hint: 'Проверьте сеть и нажмите «Повторить».' };
  }
  if (error.name === 'ApiError' && error.status >= 500) {
    return { title: `Сервер Open Library недоступен (код ${error.status})`, hint: 'Это временная проблема на стороне сервера. Попробуйте ещё раз через минуту.' };
  }
  if (error.name === 'ApiError' && error.status === 404) {
    return { title: 'Ничего не найдено по этому адресу (код 404)', hint: 'Запрос отправлен по неверному адресу.' };
  }
  if (error.name === 'ApiError' && error.status >= 400) {
    return { title: `Ошибка запроса (код ${error.status})`, hint: 'Измените запрос и попробуйте снова.' };
  }
  return { title: 'Неизвестная ошибка', hint: 'Нажмите «Повторить».' };
}

/** Правильное окончание слова «книга». */
export function pluralBooks(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'книга';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'книги';
  return 'книг';
}
