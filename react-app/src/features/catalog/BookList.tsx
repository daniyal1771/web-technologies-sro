import type { Book } from '../../api/types';
import { BookCard } from './BookCard';

interface BookListProps {
  books: Book[];
  isInWishlist: (id: string) => boolean;
  onToggleWish: (book: Book) => void;
}

export function BookList({ books, isInWishlist, onToggleWish }: BookListProps) {
  return (
    <ul className="catalog__list">
      {books.map((book) => (
        <BookCard key={book.id} book={book} inWishlist={isInWishlist(book.id)} onToggleWish={onToggleWish} />
      ))}
    </ul>
  );
}
