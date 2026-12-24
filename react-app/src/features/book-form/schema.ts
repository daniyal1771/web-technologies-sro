// Правила валидации формы книги — только здесь (одно место).
import { z } from 'zod';
import { GENRES } from '../../api/library';

const YEAR_NOW = new Date().getFullYear();
const num = (what: string) => z.number({ error: `Введите ${what} числом` }).int('Нужно целое число');

export const bookSchema = z.object({
  title: z.string().trim().min(1, 'Укажите название').max(200, 'Название — не больше 200 символов'),
  author_id: num('автора').min(1, 'Выберите автора'),
  isbn: z.string().trim().regex(/^(\d{10}|\d{13})$/, 'ISBN — 10 или 13 цифр без пробелов и дефисов'),
  year: num('год').min(1450, 'Год — не раньше 1450').max(YEAR_NOW, `Год — не позже ${YEAR_NOW}`),
  pages: num('количество страниц').min(1, 'Минимум 1 страница').max(10000, 'Не больше 10000 страниц'),
  copies_total: num('число экземпляров').min(0, 'Не может быть меньше 0').max(1000, 'Не больше 1000'),
  genre: z.enum(GENRES, { error: 'Выберите жанр' }),
})
  // межполевое правило: у книги больше 1000 страниц не может быть больше 50 экземпляров (ограничение склада)
  .refine((v) => v.pages <= 1000 || v.copies_total <= 50, {
    message: 'Для книг больше 1000 страниц — не больше 50 экземпляров',
    path: ['copies_total'],
  });

/** Тип значений формы выводится из схемы. */
export type BookFormValues = z.infer<typeof bookSchema>;

export const GENRE_LABELS: Record<BookFormValues['genre'], string> = {
  fantasy: 'Фэнтези', classic: 'Классика', science: 'Научная литература', detective: 'Детектив', other: 'Другое',
};
