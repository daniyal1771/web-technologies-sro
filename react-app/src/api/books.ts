// Слой API для книг Open Library.
import type { Book, BookDetails, SearchResult } from '../types';
import { request } from './client';

export const PAGE_SIZE = 20;
const FIELDS = 'key,title,author_name,first_publish_year,cover_i,edition_count';

interface SearchDoc {
  key: string;
  title?: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
  edition_count?: number;
}
interface SearchResponse { numFound?: number; docs?: SearchDoc[] }
interface WorkResponse {
  title?: string;
  authors?: { author?: { key?: string } }[];
  first_publish_date?: string;
  subjects?: string[];
  description?: string | { value?: string };
  covers?: number[];
}
interface AuthorResponse { name?: string }

export function coverUrl(coverId: number | undefined, size: 'M' | 'L' = 'M'): string {
  return coverId ? `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg` : '';
}

function toBook(doc: SearchDoc): Book {
  return {
    id: doc.key.replace('/works/', ''),
    title: doc.title ?? 'Без названия',
    author: doc.author_name?.join(', ') ?? 'Автор неизвестен',
    year: doc.first_publish_year ?? null,
    cover: coverUrl(doc.cover_i),
    editions: doc.edition_count ?? 0,
  };
}

export async function searchBooks(query: string, page: number, signal?: AbortSignal): Promise<SearchResult> {
  const data = await request<SearchResponse>('/search.json', {
    q: query, page: String(page), limit: String(PAGE_SIZE), fields: FIELDS,
  }, signal);
  return { total: data.numFound ?? 0, books: (data.docs ?? []).map(toBook) };
}

function readDescription(value: WorkResponse['description']): string {
  if (!value) return 'Описание отсутствует.';
  return typeof value === 'string' ? value : value.value ?? 'Описание отсутствует.';
}

/** Детали книги; авторы — независимые запросы через Promise.all. */
export async function getBook(id: string, signal?: AbortSignal): Promise<BookDetails> {
  const work = await request<WorkResponse>(`/works/${encodeURIComponent(id)}.json`, {}, signal);
  const keys = (work.authors ?? []).map((a) => a.author?.key).filter((k): k is string => Boolean(k)).slice(0, 3);
  const authors = await Promise.all(keys.map((key) => request<AuthorResponse>(`${key}.json`, {}, signal)));
  const names = authors.map((a) => a.name).filter((n): n is string => Boolean(n));
  return {
    id,
    title: work.title ?? 'Без названия',
    authors: names.length ? names.join(', ') : 'Автор неизвестен',
    year: work.first_publish_date ?? null,
    subjects: (work.subjects ?? []).slice(0, 8),
    description: readDescription(work.description),
    cover: coverUrl(work.covers?.[0], 'L'),
  };
}
