import type { Book, WishItem } from '../types';
import { isInWishlist } from '../lib/books';
import { BookCard } from './BookCard';

interface BookListProps {
  books: Book[];
  wishlist: WishItem[];
  onToggleWish: (book: Book) => void;
  onOpen: (id: string) => void;
}

export function BookList({ books, wishlist, onToggleWish, onOpen }: BookListProps) {
  return (
    <ul className="catalog__list">
      {books.map((book) => (
        <BookCard key={book.id} book={book} inWishlist={isInWishlist(wishlist, book.id)} onToggleWish={onToggleWish} onOpen={onOpen} />
      ))}
    </ul>
  );
}
