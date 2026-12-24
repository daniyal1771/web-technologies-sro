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
