// Типы данных, которые возвращает слой API.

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
  /** true — книга добавлена пользователем (её можно редактировать) */
  own: boolean;
}

export interface SearchResult {
  total: number;
  books: Book[];
}

export const GENRES = ['fantasy', 'classic', 'science', 'detective', 'other'] as const;
export type Genre = (typeof GENRES)[number];

/** Книга, добавленная пользователем (хранится на сервере-заглушке). */
export interface MyBook {
  id: string;
  title: string;
  author: string;
  isbn: string;
  year: number;
  pages: number;
  pagesRead: number;
  genre: Genre;
  description: string;
}

export type MyBookInput = Omit<MyBook, 'id'>;
