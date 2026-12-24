import { createBrowserRouter, Navigate } from 'react-router';
import { BookFormPage } from '../pages/BookFormPage';
import { BookPage } from '../pages/BookPage';
import { CatalogPage } from '../pages/CatalogPage';
import { LoginPage } from '../pages/LoginPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { WishlistPage } from '../pages/WishlistPage';
import { Layout } from './Layout';
import { RequireAuth } from './RequireAuth';

/** Маршруты приложения. Все страницы вложены в общий Layout. */
export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Navigate to="/books" replace /> },
      { path: '/books', element: <CatalogPage /> },
      { path: '/books/new', element: <BookFormPage /> },
      { path: '/books/:bookId', element: <BookPage /> },
      { path: '/books/:bookId/edit', element: <BookFormPage /> },
      { element: <RequireAuth />, children: [{ path: '/wishlist', element: <WishlistPage /> }] },
      { path: '/login', element: <LoginPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
], { basename: import.meta.env.BASE_URL.replace(/\/$/, '') });
