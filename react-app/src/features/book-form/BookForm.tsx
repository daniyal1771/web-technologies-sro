import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { GENRES } from '../../api/types';
import { Button } from '../../shared/ui/Button';
import { FormField } from './FormField';
import { bookSchema, GENRE_LABELS, type BookFormValues } from './schema';
import { applyServerError } from './serverErrors';

interface BookFormProps {
  mode: 'create' | 'edit';
  defaultValues?: BookFormValues;
  onSave: (values: BookFormValues) => Promise<void>;
}

const EMPTY = { title: '', author: '', isbn: '', description: '' };

/** Одна форма для создания и редактирования; в режиме edit поля заполнены заранее. */
export function BookForm({ mode, defaultValues, onSave }: BookFormProps) {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<BookFormValues>({
    resolver: zodResolver(bookSchema),
    defaultValues: defaultValues ?? EMPTY,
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
      <FormField id="author" label="Автор *" error={errors.author?.message}>
        {(a) => <input className="form__input" {...a} {...register('author')} />}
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
        <FormField id="pagesRead" label="Прочитано страниц *" error={errors.pagesRead?.message}>
          {(a) => <input className="form__input" type="number" {...a} {...register('pagesRead', { valueAsNumber: true })} />}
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
      <FormField id="description" label="Описание" hint="До 500 символов, без ссылок" error={errors.description?.message}>
        {(a) => <textarea className="form__input" rows={4} {...a} {...register('description')} />}
      </FormField>

      <div className="form__actions">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Сохраняем…' : mode === 'create' ? 'Добавить книгу' : 'Сохранить изменения'}
        </Button>
      </div>
    </form>
  );
}
