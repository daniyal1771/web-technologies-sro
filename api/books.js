// Слой API для книг: превращает ответы Open Library в удобные объекты.
import { request } from './client.js';

export const PAGE_SIZE = 20;
const FIELDS = 'key,title,author_name,first_publish_year,cover_i,edition_count';

/** Ссылка на обложку по её номеру. */
export function coverUrl(coverId, size = 'M') {
  return coverId ? `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg` : '';
}

function toBook(doc) {
  return {
    id: doc.key.replace('/works/', ''),
    title: doc.title ?? 'Без названия',
    author: doc.author_name?.join(', ') ?? 'Автор неизвестен',
    year: doc.first_publish_year ?? null,
    cover: coverUrl(doc.cover_i),
    editions: doc.edition_count ?? 0,
  };
}

/** Поиск книг: страница page по PAGE_SIZE записей. */
export async function searchBooks(query, page, { signal } = {}) {
  const data = await request('/search.json', {
    q: query,
    page: String(page),
    limit: String(PAGE_SIZE),
    fields: FIELDS,
  }, { signal });
  return {
    total: data.numFound ?? 0,
    books: (data.docs ?? []).map(toBook),
  };
}

function readDescription(value) {
  if (!value) return 'Описание отсутствует.';
  return typeof value === 'string' ? value : value.value ?? 'Описание отсутствует.';
}

/** Детали книги. Имена авторов — отдельные независимые запросы через Promise.all. */
export async function getBook(id, { signal } = {}) {
  const work = await request(`/works/${encodeURIComponent(id)}.json`, {}, { signal });
  const authorKeys = (work.authors ?? []).map((a) => a.author?.key).filter(Boolean).slice(0, 3);
  const authors = await Promise.all(
    authorKeys.map((key) => request(`${key}.json`, {}, { signal }).then((a) => a.name)),
  );
  return {
    id,
    title: work.title ?? 'Без названия',
    authors: authors.length ? authors.join(', ') : 'Автор неизвестен',
    year: work.first_publish_date ?? null,
    subjects: (work.subjects ?? []).slice(0, 8),
    description: readDescription(work.description),
    cover: coverUrl(work.covers?.[0], 'L'),
  };
}
