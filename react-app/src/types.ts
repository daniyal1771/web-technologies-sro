// Типы предметной области.

export interface Book {
  id: string;
  title: string;
  author: string;
  year: number | null;
  cover: string;
  editions: number;
}

export interface BookDetails {
  id: string;
  title: string;
  authors: string;
  year: string | null;
  subjects: string[];
  description: string;
  cover: string;
}

/** Элемент списка желаемого (хранится в localStorage). */
export interface WishItem {
  id: string;
  title: string;
  author: string;
}

export type SortKey = 'relevance' | 'title' | 'year';

export interface Filters {
  query: string;
  onlyWithCover: boolean;
  sort: SortKey;
}

export type ErrorKind = 'network' | 'not-found' | 'client' | 'server' | 'unknown';

export interface ErrorInfo {
  kind: ErrorKind;
  title: string;
  hint: string;
}

/** Четыре взаимоисключающих состояния загрузки. */
export type LoadState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'empty'; reason: 'short-query' | 'no-results' }
  | { status: 'error'; error: ErrorInfo };

export interface SearchResult {
  total: number;
  books: Book[];
}

export type Variant = 'primary' | 'secondary' | 'wish' | 'active' | 'link';
export type BadgeTone = 'ok' | 'busy' | 'info';
