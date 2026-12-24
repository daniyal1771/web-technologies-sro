-- BookNest: схема базы данных (ЛР 8, часть A). PostgreSQL 14+.
-- Запуск: psql -U postgres -d booknest -f db/schema.sql

DROP TABLE IF EXISTS loans, book_genres, profiles, users, books, genres, authors CASCADE;

-- Авторы
CREATE TABLE authors (
    id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name        varchar(100) NOT NULL,
    country     varchar(60)  NOT NULL,
    birth_year  smallint,
    created_at  timestamptz  NOT NULL DEFAULT now(),
    CONSTRAINT authors_name_len   CHECK (char_length(btrim(name)) >= 2),
    CONSTRAINT authors_birth_year CHECK (birth_year BETWEEN 1000 AND 2100)
);

-- Жанры (справочник)
CREATE TABLE genres (
    id    smallint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code  varchar(20) NOT NULL,
    name  varchar(50) NOT NULL,
    CONSTRAINT genres_code_uq UNIQUE (code),
    CONSTRAINT genres_name_uq UNIQUE (name),
    CONSTRAINT genres_code_fmt CHECK (code ~ '^[a-z]+$')
);

-- Книги: 1:N с авторами
CREATE TABLE books (
    id           integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title        varchar(200) NOT NULL,
    author_id    integer      NOT NULL,
    isbn         varchar(13)  NOT NULL,
    year         smallint     NOT NULL,
    pages        integer      NOT NULL,
    copies_total integer      NOT NULL DEFAULT 1,
    created_at   timestamptz  NOT NULL DEFAULT now(),
    -- RESTRICT: автора нельзя удалить, пока у него есть книги (в API это 409)
    CONSTRAINT books_author_fk FOREIGN KEY (author_id) REFERENCES authors (id) ON DELETE RESTRICT,
    CONSTRAINT books_isbn_uq   UNIQUE (isbn),
    CONSTRAINT books_isbn_fmt  CHECK (isbn ~ '^([0-9]{10}|[0-9]{13})$'),
    CONSTRAINT books_title_len CHECK (char_length(btrim(title)) >= 1),
    CONSTRAINT books_year      CHECK (year BETWEEN 1450 AND 2100),
    CONSTRAINT books_pages     CHECK (pages BETWEEN 1 AND 10000),
    CONSTRAINT books_copies    CHECK (copies_total BETWEEN 0 AND 1000)
);

-- Жанры книги: M:N, составной первичный ключ
CREATE TABLE book_genres (
    book_id    integer  NOT NULL,
    genre_id   smallint NOT NULL,
    is_primary boolean  NOT NULL DEFAULT false,
    CONSTRAINT book_genres_pk PRIMARY KEY (book_id, genre_id),
    -- CASCADE: связь без книги не имеет смысла
    CONSTRAINT book_genres_book_fk  FOREIGN KEY (book_id)  REFERENCES books (id)  ON DELETE CASCADE,
    -- RESTRICT: жанр, который используется, удалить нельзя
    CONSTRAINT book_genres_genre_fk FOREIGN KEY (genre_id) REFERENCES genres (id) ON DELETE RESTRICT
);
-- у книги ровно один основной жанр (не больше одного)
CREATE UNIQUE INDEX book_genres_one_primary ON book_genres (book_id) WHERE is_primary;

-- Читатели
CREATE TABLE users (
    id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email      varchar(254) NOT NULL,
    created_at timestamptz  NOT NULL DEFAULT now(),
    CONSTRAINT users_email_uq  UNIQUE (email),
    CONSTRAINT users_email_fmt CHECK (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);

-- Профиль: 1:1 с users (первичный ключ = внешний ключ)
CREATE TABLE profiles (
    user_id    integer      PRIMARY KEY,
    full_name  varchar(100) NOT NULL,
    phone      varchar(20),
    birth_date date,
    -- CASCADE: профиль удаляется вместе с пользователем
    CONSTRAINT profiles_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT profiles_phone_fmt CHECK (phone ~ '^\+?[0-9]{10,15}$')
);

-- Выдачи книг
CREATE TABLE loans (
    id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    book_id     integer     NOT NULL,
    user_id     integer     NOT NULL,
    loaned_at   timestamptz NOT NULL DEFAULT now(),
    due_at      timestamptz NOT NULL,
    returned_at timestamptz,
    -- RESTRICT: история выдач не должна пропадать при удалении книги или читателя
    CONSTRAINT loans_book_fk FOREIGN KEY (book_id) REFERENCES books (id) ON DELETE RESTRICT,
    CONSTRAINT loans_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT,
    CONSTRAINT loans_due_after_loan     CHECK (due_at > loaned_at),
    CONSTRAINT loans_return_after_loan  CHECK (returned_at IS NULL OR returned_at >= loaned_at)
);

-- Индекс 1: внешний ключ books.author_id (PostgreSQL сам его не создаёт).
-- Нужен для «книги автора» и соединения books с authors.
CREATE INDEX books_author_id_idx ON books (author_id);

-- Индекс 2: частичный индекс по сроку для невозвращённых выдач.
-- Нужен для запроса «просроченные выдачи» и подсчёта выданных экземпляров.
CREATE INDEX loans_active_due_idx ON loans (due_at) WHERE returned_at IS NULL;
