import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { GENRES, type Author } from '../../api/library';
import { Button } from '../../shared/ui/Button';
import { FormField } from './FormField';
import { bookSchema, GENRE_LABELS, type BookFormValues } from './schema';
import { applyServerError } from './serverErrors';

interface BookFormProps {
  mode: 'create' | 'edit';
  authors: Author[];
  defaultValues?: BookFormValues;
  onSave: (values: BookFormValues) => Promise<void>;
}

/** Одна форма для создания и редактирования книги каталога. */
export function BookForm({ mode, authors, defaultValues, onSave }: BookFormProps) {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<BookFormValues>({
    resolver: zodResolver(bookSchema),
    defaultValues: defaultValues ?? { title: '', isbn: '', copies_total: 1 },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await onSave(values);
    } catch (error) {
      applyServerError(error, setError);
    }
  });

  return (
    <form className="form book-form" noValidate onSubmit={submit}>
      {errors.root?.server && <div className="form-error" role="alert">{errors.root.server.message}</div>}
      <FormField id="title" label="Название *" error={errors.title?.message}>
        {(a) => <input className="form__input" {...a} {...register('title')} />}
      </FormField>
      <FormField id="author_id" label="Автор *" error={errors.author_id?.message}>
        {(a) => (
          <select className="form__input" {...a} {...register('author_id', { valueAsNumber: true })}>
            <option value="">— выберите —</option>
            {authors.map((au) => <option key={au.id} value={au.id}>{au.name}</option>)}
          </select>
        )}
      </FormField>
      <FormField id="isbn" label="ISBN *" hint="10 или 13 цифр" error={errors.isbn?.message}>
        {(a) => <input className="form__input" inputMode="numeric" {...a} {...register('isbn')} />}
      </FormField>
      <div className="form__row">
        <FormField id="year" label="Год издания *" error={errors.year?.message}>
          {(a) => <input className="form__input" type="number" {...a} {...register('year', { valueAsNumber: true })} />}
        </FormField>
        <FormField id="pages" label="Страниц *" error={errors.pages?.message}>
          {(a) => <input className="form__input" type="number" {...a} {...register('pages', { valueAsNumber: true })} />}
        </FormField>
        <FormField id="copies_total" label="Экземпляров *" error={errors.copies_total?.message}>
          {(a) => <input className="form__input" type="number" {...a} {...register('copies_total', { valueAsNumber: true })} />}
        </FormField>
      </div>
      <FormField id="genre" label="Жанр *" error={errors.genre?.message}>
        {(a) => (
          <select className="form__input" {...a} {...register('genre')}>
            <option value="">— выберите —</option>
            {GENRES.map((g) => <option key={g} value={g}>{GENRE_LABELS[g]}</option>)}
          </select>
        )}
      </FormField>
      <div className="form__actions">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Сохраняем…' : mode === 'create' ? 'Добавить книгу' : 'Сохранить изменения'}
        </Button>
      </div>
    </form>
  );
}
