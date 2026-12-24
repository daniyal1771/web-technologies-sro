import type { ActionResult } from './useAction';

/** Сообщение о результате действия; ошибка связана с role="alert". */
export function ActionMessage({ result }: { result: ActionResult }) {
  if (!result) return null;
  return result.kind === 'ok'
    ? <p className="notice notice--ok" role="status">{result.text}</p>
    : <p className="form-error" role="alert">{result.text}</p>;
}
