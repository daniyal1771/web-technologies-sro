-- Планы запросов до и после создания индексов.
-- На 30 книгах PostgreSQL всегда читает таблицу целиком, поэтому внутри транзакции
-- временно добавляются 20 000 книг и 200 000 выдач. В конце ROLLBACK — данные не сохраняются.

BEGIN;
DROP INDEX books_author_id_idx;
DROP INDEX loans_active_due_idx;

INSERT INTO books (title, author_id, isbn, year, pages)
SELECT 'Тестовая книга ' || i, CASE WHEN i % 100 = 0 THEN 3 ELSE 1 + i % 2 END, lpad(i::text, 13, '0'), 1900 + i % 120, 100 + i % 500
FROM generate_series(1, 20000) AS i;

-- у автора 3 мало книг (1 %), у авторов 1 и 2 — почти все
-- большинство выдач возвращено, невозвращённых около 1 %
INSERT INTO loans (book_id, user_id, loaned_at, due_at, returned_at)
SELECT t.first_id + i % 20000, 1 + i % 10,
       now() - (i % 365) * interval '1 day',
       now() - (i % 365) * interval '1 day' + interval '14 days',
       CASE WHEN i % 100 = 0 THEN NULL ELSE now() - (i % 365) * interval '1 day' + interval '7 days' END
FROM generate_series(1, 200000) AS i,
     (SELECT min(id) AS first_id FROM books WHERE title LIKE 'Тестовая книга %') AS t;
ANALYZE books;
ANALYZE loans;

\echo '===== ДО: книги автора ====='
EXPLAIN ANALYZE SELECT id, title FROM books WHERE author_id = 3;
\echo '===== ДО: просроченные выдачи ====='
EXPLAIN ANALYZE SELECT id, book_id, due_at FROM loans WHERE returned_at IS NULL AND due_at < now() - interval '300 days';

CREATE INDEX books_author_id_idx ON books (author_id);
CREATE INDEX loans_active_due_idx ON loans (due_at) WHERE returned_at IS NULL;
ANALYZE books;
ANALYZE loans;

\echo '===== ПОСЛЕ: книги автора ====='
EXPLAIN ANALYZE SELECT id, title FROM books WHERE author_id = 3;
\echo '===== ПОСЛЕ: просроченные выдачи ====='
EXPLAIN ANALYZE SELECT id, book_id, due_at FROM loans WHERE returned_at IS NULL AND due_at < now() - interval '300 days';

ROLLBACK;
