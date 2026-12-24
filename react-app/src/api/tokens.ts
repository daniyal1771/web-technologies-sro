// Хранение токенов. localStorage выбран ради простоты учебного проекта
// (минусы и защита от XSS описаны в docs/security-review.md).

const ACCESS = 'booknest:access';
const REFRESH = 'booknest:refresh';

export interface Tokens {
  access_token: string;
  refresh_token: string;
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export const tokenStore = {
  access: (): string | null => read(ACCESS),
  refresh: (): string | null => read(REFRESH),
  save(tokens: Tokens): void {
    try {
      localStorage.setItem(ACCESS, tokens.access_token);
      localStorage.setItem(REFRESH, tokens.refresh_token);
    } catch { /* недоступно */ }
  },
  clear(): void {
    try {
      localStorage.removeItem(ACCESS);
      localStorage.removeItem(REFRESH);
    } catch { /* недоступно */ }
  },
};
