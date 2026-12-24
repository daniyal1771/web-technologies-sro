import { Link } from 'react-router';
import type { MyBook } from '../../api/types';
import { Badge } from '../../shared/ui/Badge';

interface MyBooksListProps {
  books: MyBook[];
}

/** Книги, добавленные пользователем через форму. */
export function MyBooksList({ books }: MyBooksListProps) {
  if (books.length === 0) return null;
  return (
    <section className="my-books" aria-labelledby="my-books-title">
      <h2 className="catalog__title" id="my-books-title">Добавленные мной <Badge tone="ok">{books.length}</Badge></h2>
      <ul className="wishlist__list">
        {books.map((b) => (
          <li className="wishlist__item" key={b.id}>
            <Link className="wishlist__name" to={`/books/${b.id}`}>{b.title} — {b.author}, {b.year}</Link>
            <Link className="wishlist__remove" to={`/books/${b.id}/edit`}>Изменить</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
