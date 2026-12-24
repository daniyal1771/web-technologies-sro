-- 12 запросов к базе BookNest (ЛР 8, часть A)

-- 1. Каталог: книга, автор, жанры, сколько экземпляров свободно (агрегаты), страница 1 по 10
SELECT b.id, b.title, a.name AS author,
       string_agg(g.code, ', ' ORDER BY bg.is_primary DESC, g.code) AS genres,
       b.copies_total - (SELECT count(*) FROM loans l WHERE l.book_id = b.id AND l.returned_at IS NULL) AS available
FROM books b
JOIN authors a ON a.id = b.author_id
JOIN book_genres bg ON bg.book_id = b.id
JOIN genres g ON g.id = bg.genre_id
GROUP BY b.id, a.name
ORDER BY b.title, b.id
LIMIT 10 OFFSET 0;

-- 2. Просроченные выдачи: кто, что и на сколько дней
SELECT l.id, p.full_name, b.title, l.due_at::date AS due,
       (current_date - l.due_at::date) AS days_overdue
FROM loans l
JOIN users u ON u.id = l.user_id
JOIN profiles p ON p.user_id = u.id
JOIN books b ON b.id = l.book_id
WHERE l.returned_at IS NULL AND l.due_at < now()
ORDER BY days_overdue DESC;

-- 3. Топ авторов по количеству выдач
SELECT a.name, count(l.id) AS loans_count
FROM authors a
JOIN books b ON b.author_id = a.id
LEFT JOIN loans l ON l.book_id = b.id
GROUP BY a.id
ORDER BY loans_count DESC, a.name
LIMIT 3;

-- 4. Читатели без выдач
SELECT u.id, u.email, p.full_name
FROM users u
JOIN profiles p ON p.user_id = u.id
WHERE NOT EXISTS (SELECT 1 FROM loans l WHERE l.user_id = u.id)
ORDER BY u.id;

-- 5. Статистика по жанрам: книг, среднее число страниц, выдач
SELECT g.name, count(DISTINCT b.id) AS books, round(avg(b.pages)) AS avg_pages, count(l.id) AS loans
FROM genres g
LEFT JOIN book_genres bg ON bg.genre_id = g.id
LEFT JOIN books b ON b.id = bg.book_id
LEFT JOIN loans l ON l.book_id = b.id
GROUP BY g.id
ORDER BY books DESC;

-- 6. Пагинация по ключу (keyset): следующая страница после книги с id = 10
SELECT id, title FROM books WHERE id > 10 ORDER BY id LIMIT 10;

-- 7. Книги, которые ни разу не выдавали
SELECT b.title, a.name AS author
FROM books b JOIN authors a ON a.id = b.author_id
LEFT JOIN loans l ON l.book_id = b.id
WHERE l.id IS NULL
ORDER BY b.title;

-- 8. Книги, у которых сейчас нет свободных экземпляров
SELECT b.title, b.copies_total, count(l.id) AS on_hand
FROM books b JOIN loans l ON l.book_id = b.id AND l.returned_at IS NULL
GROUP BY b.id
HAVING count(l.id) >= b.copies_total;

-- 9. История выдач каждого читателя с номером выдачи (оконная функция)
SELECT p.full_name, b.title, l.loaned_at::date,
       row_number() OVER (PARTITION BY l.user_id ORDER BY l.loaned_at) AS n
FROM loans l JOIN profiles p ON p.user_id = l.user_id JOIN books b ON b.id = l.book_id
ORDER BY p.full_name, n;

-- 10. Количество выдач по неделям
SELECT date_trunc('week', loaned_at)::date AS week, count(*) AS loans
FROM loans GROUP BY 1 ORDER BY 1;

-- 11. Поиск книг по части названия без учёта регистра
SELECT id, title, year FROM books WHERE title ILIKE '%убийство%' ORDER BY year;

-- 12. Авторы, у которых больше 5 книг: число книг и средний год издания
SELECT a.name, count(*) AS books, round(avg(b.year)) AS avg_year
FROM authors a JOIN books b ON b.author_id = a.id
GROUP BY a.id
HAVING count(*) > 5
ORDER BY books DESC;
