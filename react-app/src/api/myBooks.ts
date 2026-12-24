// Книги пользователя: создание, чтение и изменение через сервер-заглушку.
import type { BookDetails, MyBook, MyBookInput } from './types';
import { request } from './client';

export const isMyBookId = (id: string): boolean => id.startsWith('my-');

export const listMyBooks = (signal?: AbortSignal) => request<MyBook[]>('local', '/books', { signal });

export const getMyBook = (id: string, signal?: AbortSignal) =>
  request<MyBook>('local', `/books/${encodeURIComponent(id)}`, { signal });

export const createMyBook = (input: MyBookInput) => request<MyBook>('local', '/books', { method: 'POST', body: input });

export const updateMyBook = (id: string, input: MyBookInput) =>
  request<MyBook>('local', `/books/${encodeURIComponent(id)}`, { method: 'PUT', body: input });

/** Приводит книгу пользователя к формату страницы деталей. */
export function toDetails(book: MyBook): BookDetails {
  return {
    id: book.id,
    title: book.title,
    authors: book.author,
    year: String(book.year),
    subjects: [book.genre, `${book.pagesRead} из ${book.pages} стр.`, `ISBN ${book.isbn}`],
    description: book.description || 'Описание отсутствует.',
    cover: '',
    own: true,
  };
}
