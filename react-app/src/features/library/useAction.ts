import { useCallback, useState } from 'react';
import { errorMessage } from '../../shared/lib/state';

export type ActionResult = { kind: 'ok' | 'error'; text: string } | null;

/** Выполнение действия (взять, вернуть, удалить) с блокировкой кнопки и сообщением о результате. */
export function useAction() {
  const [busy, setBusy] = useState<number | null>(null);
  const [result, setResult] = useState<ActionResult>(null);

  const run = useCallback(async (id: number, action: () => Promise<unknown>, okText: string) => {
    setBusy(id);
    setResult(null);
    try {
      await action();
      setResult({ kind: 'ok', text: okText });
      return true;
    } catch (error) {
      setResult({ kind: 'error', text: errorMessage(error) });
      return false;
    } finally {
      setBusy(null);
    }
  }, []);

  return { busy, result, run };
}
