import { getBook } from '../../api/books';
import type { BookDetails } from '../../api/types';
import { useFetch } from '../../shared/hooks/useFetch';

/** Детали книги из Open Library. */
export function useBookDetails(id: string) {
  return useFetch<BookDetails>(`book|${id}`, (signal) => getBook(id, signal));
}
