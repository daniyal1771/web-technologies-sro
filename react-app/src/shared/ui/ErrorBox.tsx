import type { ErrorInfo } from '../lib/state';
import { Button } from './Button';

interface ErrorBoxProps {
  error: ErrorInfo;
  onRetry: () => void;
}

/** Сообщение об ошибке: заголовок, пояснение, код запроса (если сервер его вернул) и кнопка «Повторить». */
export function ErrorBox({ error, onRetry }: ErrorBoxProps) {
  return (
    <div className="empty empty--error" role="alert" data-kind={error.kind}>
      <p className="empty__title">{error.title}</p>
      <p className="empty__hint">{error.hint}</p>
      {error.requestId && <p className="empty__hint request-id">Код запроса: <code>{error.requestId}</code></p>}
      <Button onClick={onRetry}>Повторить</Button>
    </div>
  );
}
