// GitHub Pages отдаёт 404.html для неизвестных адресов.
// Копия index.html позволяет открывать /books/OL27448W по прямой ссылке и обновлять страницу.
import { copyFileSync } from 'node:fs';
copyFileSync('../docs/index.html', '../docs/404.html');
console.log('docs/404.html создан');
