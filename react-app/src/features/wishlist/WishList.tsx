import { Badge } from '../../shared/ui/Badge';
import { Button } from '../../shared/ui/Button';
import { EmptyState } from '../../shared/ui/EmptyState';
import type { WishItem } from './wishlistStore';

interface WishListProps {
  items: WishItem[];
  onRemove: (id: string) => void;
  onOpen: (id: string) => void;
}

export function WishList({ items, onRemove, onOpen }: WishListProps) {
  return (
    <section className="wishlist" aria-labelledby="wishlist-title">
      <h2 className="wishlist__title" id="wishlist-title">Мой список <Badge tone="ok">{items.length}</Badge></h2>
      {items.length === 0 ? (
        <EmptyState title="Список пуст" hint="Нажмите «Хочу прочитать» на карточке книги в каталоге." />
      ) : (
        <ul className="wishlist__list">
          {items.map((item) => (
            <li className="wishlist__item" key={item.id}>
              <a className="wishlist__name" href={`?id=${encodeURIComponent(item.id)}`}
                onClick={(e) => { e.preventDefault(); onOpen(item.id); }}>{item.title} — {item.author}</a>
              <Button variant="link" label={`Удалить «${item.title}» из моего списка`} onClick={() => onRemove(item.id)}>Удалить</Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
