import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { z } from 'zod';
import { useAuth } from '../app/AuthContext';
import { FormField } from '../features/book-form/FormField';
import { describeError } from '../shared/lib/state';
import { Button } from '../shared/ui/Button';

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Введите email').email('Неверный формат email'),
  password: z.string().min(1, 'Введите пароль'),
});
type LoginValues = z.infer<typeof loginSchema>;

/** Вход: POST /auth/token. При ошибке сервер всегда отвечает одним сообщением. */
export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/library';
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' },
  });

  if (user) return <Navigate to={from} replace />;

  const submit = handleSubmit(async ({ email, password }) => {
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (error) {
      const info = describeError(error, navigator.onLine);
      setError('root.server', { message: info.kind === 'client' ? info.hint : info.title });
    }
  });

  return (
    <>
      <h1 className="main__title">Вход</h1>
      <form className="form book-form" noValidate onSubmit={submit}>
        {errors.root?.server && <div className="form-error" role="alert">{errors.root.server.message}</div>}
        <FormField id="email" label="Email" error={errors.email?.message}>
          {(a) => <input className="form__input" type="email" autoComplete="username" {...a} {...register('email')} />}
        </FormField>
        <FormField id="password" label="Пароль" error={errors.password?.message}>
          {(a) => <input className="form__input" type="password" autoComplete="current-password" {...a} {...register('password')} />}
        </FormField>
        <div className="form__actions">
          <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Входим…' : 'Войти'}</Button>
          <Link className="button button--secondary" to="/register">Регистрация</Link>
        </div>
      </form>
    </>
  );
}
