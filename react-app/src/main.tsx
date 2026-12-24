import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { AuthProvider } from './app/AuthProvider';
import { router } from './app/router';
import { ThemeProvider } from './app/ThemeProvider';
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/app.css';

/** Сессия истекла (refresh не помог): на /login, а после входа — обратно на ту же страницу. */
const toLogin = () => {
  const { pathname, search } = router.state.location;
  if (pathname !== '/login') void router.navigate('/login', { replace: true, state: { from: pathname + search } });
};

const root = document.getElementById('root');
if (!root) throw new Error('Не найден элемент #root');

createRoot(root).render(
  <StrictMode>
    <ThemeProvider>
      <AuthProvider onSessionExpired={toLogin}>
        <RouterProvider router={router} />
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
);
