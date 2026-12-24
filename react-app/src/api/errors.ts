// Ошибки слоя API. Сервер отвечает в едином формате {code, message, details, request_id}.

export type FieldErrors = Partial<Record<string, string>>;

/** Тело ошибки сервера. */
export interface ErrorBody {
  code?: string;
  message?: string;
  details?: { field: string; message: string }[] | null;
  request_id?: string;
}

export class ApiError extends Error {
  readonly status: number;
  /** машинный код: not_found, conflict, validation_error… */
  readonly code: string;
  /** ошибки по полям (422, 409) */
  readonly fields: FieldErrors;
  /** идентификатор запроса — по нему запись находится в логе сервера */
  readonly requestId: string | null;
  constructor(status: number, code: string, message: string, fields: FieldErrors = {}, requestId: string | null = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields;
    this.requestId = requestId;
  }

  /** Разбор ответа с ошибкой. Если тело не в нашем формате (например, ответил прокси) — общий текст. */
  static fromBody(status: number, body: ErrorBody, headerId: string | null): ApiError {
    const fields: FieldErrors = Object.fromEntries((body.details ?? []).map((d) => [d.field, d.message]));
    return new ApiError(
      status,
      body.code ?? 'http_error',
      body.message ?? `Сервер ответил кодом ${status}`,
      fields,
      body.request_id ?? headerId,
    );
  }
}

export class NetworkError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NetworkError';
  }
}

export const isAbort = (error: unknown): boolean =>
  error instanceof DOMException && error.name === 'AbortError';
