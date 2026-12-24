import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/errors';
import { AuthContext, type AuthValue } from '../app/AuthContext';
import { LoginPage } from './LoginPage';

function renderLogin(login: AuthValue['login']) {
  const auth: AuthValue = { user: null, loading: false, login, register: vi.fn(), logout: vi.fn() };
  return render(
    <AuthContext value={auth}>
      <MemoryRouter><LoginPage /></MemoryRouter>
    </AuthContext>,
  );
}

describe('Страница входа', () => {
  it('не отправляет пустую форму и показывает ошибки у полей', async () => {
    const login = vi.fn();
    renderLogin(login);
    await userEvent.click(screen.getByRole('button', { name: 'Войти' }));
    expect(await screen.findByText('Введите email')).toBeInTheDocument();
    expect(screen.getByText('Введите пароль')).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it('показывает сообщение сервера при неверном пароле', async () => {
    const login = vi.fn().mockRejectedValue(
      new ApiError(401, 'unauthorized', 'Неверный email или пароль', {}, 'req-0001'),
    );
    renderLogin(login);
    await userEvent.type(screen.getByLabelText('Email'), 'aigerim@example.kz');
    await userEvent.type(screen.getByLabelText('Пароль'), 'Wrong2026');
    await userEvent.click(screen.getByRole('button', { name: 'Войти' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Неверный email или пароль');
    expect(login).toHaveBeenCalledWith('aigerim@example.kz', 'Wrong2026');
  });
});
