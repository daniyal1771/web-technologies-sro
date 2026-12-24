// Каталог библиотеки и выдачи на нашем backend (ЛР 7–9).
import { request } from './client';

export const GENRES = ['fantasy', 'classic', 'science', 'detective', 'other'] as const;
export type Genre = (typeof GENRES)[number];

export interface LibraryBook {
  id: number;
  title: string;
  author_id: number;
  author: { id: number; name: string };
  isbn: string;
  year: number;
  genre: Genre;
  genres: Genre[];
  pages: number;
  copies_total: number;
  copies_available: number;
  available: boolean;
}

export interface Author { id: number; name: string; country: string; birth_year: number | null; books_count: number }

export interface Loan {
  id: number;
  book_id: number;
  user_id: number;
  loaned_at: string;
  due_at: string;
  returned_at: string | null;
  overdue: boolean;
}

export interface Page<T> { items: T[]; total: number; page: number; size: number }

export interface BookInput {
  title: string;
  author_id: number;
  isbn: string;
  year: number;
  genre: Genre;
  pages: number;
  copies_total: number;
}

export const isLibraryId = (id: string): boolean => /^\d+$/.test(id);

export const listBooks = (page: number, q: string, signal?: AbortSignal) =>
  request<Page<LibraryBook>>('local', '/books', {
    params: { page: String(page), size: '10', ...(q ? { q } : {}) }, signal,
  });

export const getLibraryBook = (id: string, signal?: AbortSignal) => request<LibraryBook>('local', `/books/${id}`, { signal });

export const createBook = (input: BookInput) => request<LibraryBook>('local', '/books', { method: 'POST', body: input });

export const updateBook = (id: string, input: BookInput) =>
  request<LibraryBook>('local', `/books/${id}`, { method: 'PATCH', body: input });

export const deleteBook = (id: number) => request<void>('local', `/books/${id}`, { method: 'DELETE' });

export const listAuthors = (signal?: AbortSignal) =>
  request<Page<Author>>('local', '/authors', { params: { size: '100' }, signal });

export const listLoans = (page: number, signal?: AbortSignal) =>
  request<Page<Loan>>('local', '/loans', { params: { page: String(page), size: '20' }, signal });

export const borrowBook = (bookId: number) => request<Loan>('local', '/loans', { method: 'POST', body: { book_id: bookId } });

export const returnBook = (loanId: number) =>
  request<Loan>('local', `/loans/${loanId}`, { method: 'PATCH', body: { returned: true } });
