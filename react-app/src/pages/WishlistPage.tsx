import { useAuth } from '../app/AuthContext';
import { WishList } from '../features/wishlist/WishList';
import { useWishlist } from '../features/wishlist/useWishlist';

/** Защищённая страница: доступна только после входа. */
export function WishlistPage() {
  const { user } = useAuth();
  const { items, remove } = useWishlist();
  return (
    <>
      <h1 className="main__title">Хочу прочитать</h1>
      <p className="main__lead">Вы вошли как {user?.full_name ?? user?.email}.</p>
      <WishList items={items} onRemove={remove} />
    </>
  );
}
