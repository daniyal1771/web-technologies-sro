import { createBrowserRouter, Navigate } from 'react-router';
import { BookFormPage } from '../pages/BookFormPage';
import { BookPage } from '../pages/BookPage';
import { CatalogPage } from '../pages/CatalogPage';
import { LibraryPage } from '../pages/LibraryPage';
import { LoansPage } from '../pages/LoansPage';
import { LoginPage } from '../pages/LoginPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { RegisterPage } from '../pages/RegisterPage';
import { WishlistPage } from '../pages/WishlistPage';
import { Layout } from './Layout';
import { RequireAuth } from './RequireAuth';

/** Маршруты приложения. Все страницы вложены в общий Layout. */
export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Navigate to="/library" replace /> },
      { path: '/library', element: <LibraryPage /> },
      { path: '/books', element: <CatalogPage /> },
      { path: '/books/:bookId', element: <BookPage /> },
      {
        element: <RequireAuth roles={['librarian']} />,
        children: [
          { path: '/books/new', element: <BookFormPage /> },
          { path: '/books/:bookId/edit', element: <BookFormPage /> },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          { path: '/loans', element: <LoansPage /> },
          { path: '/wishlist', element: <WishlistPage /> },
        ],
      },
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
], { basename: import.meta.env.BASE_URL.replace(/\/$/, '') });
