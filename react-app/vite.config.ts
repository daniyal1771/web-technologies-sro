import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Сайт публикуется на GitHub Pages из папки /docs ветки lab-5/react
export default defineConfig({
  base: '/web-technologies-sro/',
  plugins: [react()],
  // minify: false — чтобы в React DevTools были видны настоящие имена компонентов
  build: { outDir: '../docs', emptyOutDir: false, minify: false },
});
