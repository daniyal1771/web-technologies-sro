-- Проверка ограничений: три заведомо неверные вставки. Каждая должна завершиться ошибкой.
\set ON_ERROR_STOP off

-- 1. Повтор ISBN (UNIQUE books_isbn_uq)
INSERT INTO books (title, author_id, isbn, year, pages) VALUES ('Копия Хоббита', 1, '9785170809233', 2000, 100);

-- 2. Несуществующий автор (FOREIGN KEY books_author_fk)
INSERT INTO books (title, author_id, isbn, year, pages) VALUES ('Книга без автора', 999, '1111111111', 2000, 100);

-- 3. Срок возврата раньше даты выдачи (CHECK loans_due_after_loan)
INSERT INTO loans (book_id, user_id, loaned_at, due_at) VALUES (1, 1, now(), now() - interval '1 day');

-- 4. Удаление автора, у которого есть книги (ON DELETE RESTRICT)
DELETE FROM authors WHERE id = 1;
