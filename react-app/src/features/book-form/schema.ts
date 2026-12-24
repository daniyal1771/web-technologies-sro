// Правила валидации формы книги — только здесь (одно место).
import { z } from 'zod';
import { GENRES } from '../../api/types';

const YEAR_NOW = new Date().getFullYear();
const num = (what: string) => z.number({ error: `Введите ${what} числом` }).int('Нужно целое число');

export const bookSchema = z.object({
  title: z.string().trim().min(2, 'Название — минимум 2 символа').max(120, 'Название — не больше 120 символов'),
  author: z.string().trim().min(2, 'Укажите автора (минимум 2 символа)'),
  isbn: z.string().trim().regex(/^(\d{10}|\d{13})$/, 'ISBN — 10 или 13 цифр без пробелов и дефисов'),
  year: num('год').min(1450, 'Год — не раньше 1450').max(YEAR_NOW, `Год — не позже ${YEAR_NOW}`),
  pages: num('количество страниц').min(1, 'Минимум 1 страница').max(5000, 'Не больше 5000 страниц'),
  pagesRead: num('количество страниц').min(0, 'Не может быть меньше 0'),
  genre: z.enum(GENRES, { error: 'Выберите жанр' }),
  description: z.string().trim().max(500, 'Описание — не больше 500 символов'),
})
  // межполевое правило: сравнение двух значений
  .refine((v) => v.pagesRead <= v.pages, {
    message: 'Прочитано не может быть больше, чем страниц в книге',
    path: ['pagesRead'],
  });

/** Тип значений формы выводится из схемы. */
export type BookFormValues = z.infer<typeof bookSchema>;

export const GENRE_LABELS: Record<BookFormValues['genre'], string> = {
  fantasy: 'Фэнтези', classic: 'Классика', science: 'Научная литература', detective: 'Детектив', other: 'Другое',
};
