/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** базовый адрес API; по умолчанию относительный /api/v1 */
  readonly VITE_API_URL?: string;
}
