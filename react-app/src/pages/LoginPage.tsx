import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router';
import { z } from 'zod';
import { useAuth } from '../app/AuthContext';
import { FormField } from '../features/book-form/FormField';
import { Button } from '../shared/ui/Button';

const loginSchema = z.object({ name: z.string().trim().min(2, 'Введите имя — минимум 2 символа') });
type LoginValues = z.infer<typeof loginSchema>;

/** Заглушка входа (настоящая авторизация — в ЛР 9). */
export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/wishlist';
  const { register, handleSubmit, formState: { errors } } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { name: '' } });

  const submit = handleSubmit(({ name }) => {
    login(name);
    navigate(from, { replace: true });
  });

  return (
    <>
      <h1 className="main__title">Вход</h1>
      <p className="main__lead">Раздел «Мой список» доступен только после входа. Пока это заглушка: достаточно ввести имя.</p>
      <form className="form book-form" noValidate onSubmit={submit}>
        <FormField id="name" label="Имя" error={errors.name?.message}>
          {(a) => <input className="form__input" autoComplete="name" {...a} {...register('name')} />}
        </FormField>
        <div className="form__actions"><Button type="submit">Войти</Button></div>
      </form>
    </>
  );
}
