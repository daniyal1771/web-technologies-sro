// Сервер-заглушка для книг пользователя. Работает как REST API:
// принимает Request и возвращает Response с задержкой и кодами 200/201/404/409/422/500.
// Данные хранятся в localStorage.
import type { MyBook, MyBookInput } from './types';

const KEY = 'booknest:mybooks';
const DELAY = 700;

const SEED: MyBook[] = [{
  id: 'my-1', title: 'Хоббит, или Туда и обратно', author: 'Дж. Р. Р. Толкин', isbn: '9785170809233',
  year: 1937, pages: 320, pagesRead: 120, genre: 'fantasy', description: 'Моя первая добавленная книга.',
}];

function load(): MyBook[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as MyBook[]) : SEED;
  } catch {
    return SEED;
  }
}
function save(books: MyBook[]): void {
  try { localStorage.setItem(KEY, JSON.stringify(books)); } catch { /* хранилище недоступно */ }
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

function wait(signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, DELAY);
    signal.addEventListener('abort', () => { clearTimeout(timer); reject(new DOMException('Aborted', 'AbortError')); });
  });
}

/** Проверки, которые делает только сервер (их нет в схеме формы). */
function serverCheck(input: MyBookInput, books: MyBook[], selfId?: string): Response | null {
  if (input.title.trim() === '500') return json(500, { message: 'Внутренняя ошибка сервера (код 500)' });
  if (books.some((b) => b.isbn === input.isbn && b.id !== selfId)) {
    return json(409, { message: 'Книга с таким ISBN уже есть в каталоге', field: 'isbn' });
  }
  const errors: Record<string, string> = {};
  if (/https?:\/\//i.test(input.description)) errors.description = 'Ссылки в описании запрещены';
  if (/\d/.test(input.author)) errors.author = 'Имя автора не может содержать цифры';
  if (Object.keys(errors).length) return json(422, { message: 'Сервер не принял данные', errors });
  return null;
}

export async function mockServer(req: Request): Promise<Response> {
  await wait(req.signal);
  const path = new URL(req.url).pathname.replace('/api', '');
  const books = load();
  const id = decodeURIComponent(path.split('/')[2] ?? '');

  if (req.method === 'GET' && path === '/books') return json(200, books);
  if (req.method === 'GET' && id) {
    const book = books.find((b) => b.id === id);
    return book ? json(200, book) : json(404, { message: 'Книга не найдена' });
  }
  if (req.method === 'POST' && path === '/books') {
    const input = (await req.json()) as MyBookInput;
    const error = serverCheck(input, books);
    if (error) return error;
    const book: MyBook = { ...input, id: `my-${Date.now()}` };
    save([...books, book]);
    return json(201, book);
  }
  if (req.method === 'PUT' && id) {
    if (!books.some((b) => b.id === id)) return json(404, { message: 'Книга не найдена' });
    const input = (await req.json()) as MyBookInput;
    const error = serverCheck(input, books, id);
    if (error) return error;
    const book: MyBook = { ...input, id };
    save(books.map((b) => (b.id === id ? book : b)));
    return json(200, book);
  }
  return json(404, { message: 'Неизвестный адрес' });
}
