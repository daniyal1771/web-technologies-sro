import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import type { Role } from '../../api/auth';
import type { LibraryBook } from '../../api/library';
import { LibraryTable } from './LibraryTable';

const BOOK: LibraryBook = {
  id: 7, title: 'Белые ночи', author_id: 2, author: { id: 2, name: 'Фёдор Достоевский' }, isbn: '9785170000007',
  year: 1848, genre: 'classic', genres: ['classic'], pages: 96, copies_total: 2, copies_available: 1, available: true,
};

function renderTable(role: Role | null, onBorrow = vi.fn()) {
  render(
    <MemoryRouter>
      <LibraryTable books={[BOOK]} role={role} busy={null} onBorrow={onBorrow} onDelete={vi.fn()} />
    </MemoryRouter>,
  );
  return onBorrow;
}

describe('Каталог: действия по роли', () => {
  it('гость видит книгу, но без кнопок действий', () => {
    renderTable(null);
    expect(screen.getByRole('link', { name: 'Белые ночи' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Взять книгу' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Изменить' })).not.toBeInTheDocument();
  });

  it('читатель может взять книгу', async () => {
    const onBorrow = renderTable('member');
    await userEvent.click(screen.getByRole('button', { name: 'Взять книгу' }));
    expect(onBorrow).toHaveBeenCalledWith(BOOK);
    expect(screen.queryByRole('link', { name: 'Изменить' })).not.toBeInTheDocument();
  });

  it('библиотекарь видит «Изменить» и «Удалить», но не «Взять книгу»', () => {
    renderTable('librarian');
    expect(screen.getByRole('link', { name: 'Изменить' })).toHaveAttribute('href', '/books/7/edit');
    expect(screen.getByRole('button', { name: 'Удалить' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Взять книгу' })).not.toBeInTheDocument();
  });
});
