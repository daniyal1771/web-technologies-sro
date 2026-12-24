import { getBook } from '../../api/books';
import { getMyBook, isMyBookId, toDetails } from '../../api/myBooks';
import type { BookDetails } from '../../api/types';
import { useFetch } from '../../shared/hooks/useFetch';

/** Детали книги: своя книга — с сервера-заглушки, остальные — из Open Library. */
export function useBookDetails(id: string) {
  return useFetch<BookDetails>(`book|${id}`, async (signal) =>
    isMyBookId(id) ? toDetails(await getMyBook(id, signal)) : getBook(id, signal));
}
