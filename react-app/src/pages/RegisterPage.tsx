import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router';
import { z } from 'zod';
import { ApiError } from '../api/errors';
import { useAuth } from '../app/AuthContext';
import { FormField } from '../features/book-form/FormField';
import { errorMessage } from '../shared/lib/state';
import { Button } from '../shared/ui/Button';

// те же правила, что на сервере (сервер всё равно проверяет сам)
const registerSchema = z.object({
  full_name: z.string().trim().min(2, 'Имя — минимум 2 символа').max(100),
  email: z.string().trim().min(1, 'Введите email').email('Неверный формат email'),
  password: z.string().min(8, 'Пароль — минимум 8 символов').max(72, 'Пароль — не больше 72 символов')
    .regex(/[A-Za-zА-Яа-я]/, 'Нужна хотя бы одна буква').regex(/\d/, 'Нужна хотя бы одна цифра'),
  confirm: z.string(),
}).refine((v) => v.password === v.confirm, { message: 'Пароли не совпадают', path: ['confirm'] });
type RegisterValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const { user, register: signUp } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema), defaultValues: { full_name: '', email: '', password: '', confirm: '' },
  });

  if (user) return <Navigate to="/library" replace />;

  const submit = handleSubmit(async (v) => {
    try {
      await signUp(v.email, v.password, v.full_name);
      navigate('/library', { replace: true });
    } catch (error) {
      // 409 (email занят) и 422 приходят с полями в details — показываем ошибку у нужного поля
      const fields = error instanceof ApiError ? error.fields : {};
      const known = (['full_name', 'email', 'password'] as const).filter((f) => fields[f]);
      known.forEach((f) => setError(f, { message: fields[f] }));
      if (known.length === 0) setError('root.server', { message: errorMessage(error) });
    }
  });

  return (
    <>
      <h1 className="main__title">Регистрация читателя</h1>
      <form className="form book-form" noValidate onSubmit={submit}>
        {errors.root?.server && <div className="form-error" role="alert">{errors.root.server.message}</div>}
        <FormField id="full_name" label="Имя и фамилия" error={errors.full_name?.message}>
          {(a) => <input className="form__input" autoComplete="name" {...a} {...register('full_name')} />}
        </FormField>
        <FormField id="email" label="Email" error={errors.email?.message}>
          {(a) => <input className="form__input" type="email" autoComplete="email" {...a} {...register('email')} />}
        </FormField>
        <FormField id="password" label="Пароль" hint="Минимум 8 символов, буквы и цифры" error={errors.password?.message}>
          {(a) => <input className="form__input" type="password" autoComplete="new-password" {...a} {...register('password')} />}
        </FormField>
        <FormField id="confirm" label="Повторите пароль" error={errors.confirm?.message}>
          {(a) => <input className="form__input" type="password" autoComplete="new-password" {...a} {...register('confirm')} />}
        </FormField>
        <div className="form__actions">
          <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Регистрируем…' : 'Зарегистрироваться'}</Button>
          <Link className="button button--secondary" to="/login">Уже есть аккаунт</Link>
        </div>
      </form>
    </>
  );
}
