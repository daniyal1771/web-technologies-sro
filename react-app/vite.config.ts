/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Адрес backend для dev-proxy берётся из окружения (react-app/.env, образец — .env.example).
// Клиент обращается к относительному /api/v1, а Vite пересылает такие запросы на backend,
// поэтому в разработке браузер видит один источник и CORS не нужен.
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.API_PROXY_TARGET;
  if (command === 'serve' && !process.env.VITEST && !target) {
    throw new Error('Не задан API_PROXY_TARGET. Скопируйте react-app/.env.example в .env');
  }
  return {
    plugins: [react()],
    server: {
      port: Number(env.VITE_DEV_PORT) || undefined,
      strictPort: Boolean(env.VITE_DEV_PORT),
      proxy: target ? { '/api': { target, changeOrigin: true } } : undefined,
    },
    build: { outDir: 'dist' },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      restoreMocks: true,
    },
  };
});
