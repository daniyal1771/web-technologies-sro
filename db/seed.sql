-- Тестовые данные: 5 авторов, 5 жанров, 30 книг, 10 читателей с профилями, 20 выдач.
-- Запускать сразу после schema.sql (идентификаторы начинаются с 1).

INSERT INTO authors (name, country, birth_year) VALUES
    ('Дж. Р. Р. Толкин', 'Великобритания', 1892),
    ('Агата Кристи',     'Великобритания', 1890),
    ('Абай Кунанбаев',   'Казахстан',      1845),
    ('Фёдор Достоевский','Россия',         1821),
    ('Айзек Азимов',     'США',            1920);

INSERT INTO genres (code, name) VALUES
    ('fantasy', 'Фэнтези'), ('classic', 'Классика'), ('science', 'Научная литература'),
    ('detective', 'Детектив'), ('other', 'Другое');

INSERT INTO books (title, author_id, isbn, year, pages, copies_total) VALUES
    ('Хоббит, или Туда и обратно',        1, '9785170809233', 1937,  320, 3),
    ('Братство Кольца',                   1, '9785170901425', 1954,  576, 2),
    ('Две крепости',                      1, '9785170901432', 1954,  448, 2),
    ('Возвращение короля',                1, '9785170901449', 1955,  512, 2),
    ('Сильмариллион',                     1, '9785170901456', 1977,  432, 1),
    ('Дети Хурина',                       1, '9785170901463', 2007,  320, 1),
    ('Убийство в «Восточном экспрессе»',  2, '9785040897766', 1934,  256, 4),
    ('Десять негритят',                   2, '9785040897773', 1939,  288, 3),
    ('Смерть на Ниле',                    2, '9785040897780', 1937,  352, 2),
    ('Убийство Роджера Экройда',          2, '9785040897797', 1926,  320, 2),
    ('Загадочное происшествие в Стайлзе', 2, '9785040897803', 1920,  256, 1),
    ('Пять поросят',                      2, '9785040897810', 1942,  272, 1),
    ('Слова назидания',                   3, '9786010312345', 1918,  180, 2),
    ('Стихотворения',                     3, '9786010312352', 1909,  240, 1),
    ('Избранные поэмы',                   3, '9786010312369', 1945,  200, 1),
    ('Переводы',                          3, '9786010312376', 1954,  160, 1),
    ('Песни',                             3, '9786010312383', 1961,  120, 1),
    ('Мысли',                             3, '9786010312390', 1970,  150, 1),
    ('Преступление и наказание',          4, '9785171182489', 1866,  672, 3),
    ('Идиот',                             4, '9785171182496', 1869,  640, 2),
    ('Бесы',                              4, '9785171182502', 1872,  768, 1),
    ('Братья Карамазовы',                 4, '9785171182519', 1880,  992, 2),
    ('Записки из подполья',               4, '9785171182526', 1864,  160, 1),
    ('Белые ночи',                        4, '9785171182533', 1848,   96, 2),
    ('Я, робот',                          5, '9785699901234', 1950,  320, 2),
    ('Основание',                         5, '9785699901241', 1951,  288, 2),
    ('Конец Вечности',                    5, '9785699901258', 1955,  256, 1),
    ('Стальные пещеры',                   5, '9785699901265', 1954,  272, 1),
    ('Сами боги',                         5, '9785699901272', 1972,  352, 1),
    ('Путеводитель по науке',             5, '9785699901289', 1960,  640, 1);

-- основной жанр каждой книги + несколько дополнительных (связь M:N)
INSERT INTO book_genres (book_id, genre_id, is_primary)
SELECT b.id,
       CASE b.author_id WHEN 1 THEN 1 WHEN 2 THEN 4 WHEN 3 THEN 2 WHEN 4 THEN 2 ELSE 3 END,
       true
FROM books b;
INSERT INTO book_genres (book_id, genre_id) VALUES
    (1, 2), (2, 2), (19, 4), (22, 4), (25, 1), (26, 1), (30, 5), (13, 5);

INSERT INTO users (email) VALUES
    ('daniyal@example.kz'), ('aigerim@example.kz'), ('timur@example.kz'), ('dana@example.kz'),
    ('arman@example.kz'), ('madina@example.kz'), ('ruslan@example.kz'), ('aliya@example.kz'),
    ('nurlan@example.kz'), ('zarina@example.kz');

INSERT INTO profiles (user_id, full_name, phone, birth_date) VALUES
    (1, 'Даниял Дауренулы', '+77011234567', '2007-03-14'),
    (2, 'Айгерим Серикова', '+77012345678', '2006-07-02'),
    (3, 'Тимур Ахметов',    '+77013456789', '2005-11-20'),
    (4, 'Дана Касымова',    NULL,           '2007-01-09'),
    (5, 'Арман Жуманов',    '+77015678901', NULL),
    (6, 'Мадина Оспанова',  '+77016789012', '2006-05-30'),
    (7, 'Руслан Ибраев',    NULL,           NULL),
    (8, 'Алия Нурланова',   '+77018901234', '2004-12-12'),
    (9, 'Нурлан Беков',     '+77019012345', '2003-08-08'),
    (10,'Зарина Алиева',    NULL,           '2007-10-01');

-- 20 выдач: 8 возвращены, 6 просрочены (не возвращены, срок прошёл), 6 активны (срок не прошёл)
INSERT INTO loans (book_id, user_id, loaned_at, due_at, returned_at) VALUES
    -- возвращены
    (1,  1, now() - interval '60 days', now() - interval '46 days', now() - interval '50 days'),
    (7,  2, now() - interval '55 days', now() - interval '41 days', now() - interval '42 days'),
    (19, 3, now() - interval '50 days', now() - interval '36 days', now() - interval '30 days'),
    (25, 1, now() - interval '45 days', now() - interval '31 days', now() - interval '35 days'),
    (8,  4, now() - interval '40 days', now() - interval '26 days', now() - interval '28 days'),
    (2,  5, now() - interval '38 days', now() - interval '24 days', now() - interval '25 days'),
    (13, 6, now() - interval '35 days', now() - interval '21 days', now() - interval '22 days'),
    (20, 2, now() - interval '33 days', now() - interval '19 days', now() - interval '20 days'),
    -- просрочены
    (1,  3, now() - interval '30 days', now() - interval '16 days', NULL),
    (5,  4, now() - interval '28 days', now() - interval '14 days', NULL),
    (7,  5, now() - interval '25 days', now() - interval '11 days', NULL),
    (21, 6, now() - interval '22 days', now() - interval '8 days',  NULL),
    (26, 1, now() - interval '20 days', now() - interval '6 days',  NULL),
    (9,  2, now() - interval '18 days', now() - interval '4 days',  NULL),
    -- активны
    (1,  4, now() - interval '5 days',  now() + interval '9 days',  NULL),
    (19, 5, now() - interval '4 days',  now() + interval '10 days', NULL),
    (22, 3, now() - interval '3 days',  now() + interval '11 days', NULL),
    (25, 6, now() - interval '2 days',  now() + interval '12 days', NULL),
    (6,  1, now() - interval '2 days',  now() + interval '12 days', NULL),
    (27, 2, now() - interval '1 day',   now() + interval '13 days', NULL);
