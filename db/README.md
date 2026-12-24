# База данных BookNest

## ER-диаграмма

```mermaid
erDiagram
    authors ||--o{ books : "пишет (1:N)"
    books ||--o{ book_genres : ""
    genres ||--o{ book_genres : "M:N"
    users ||--|| profiles : "1:1"
    users ||--o{ loans : "берёт"
    books ||--o{ loans : "выдаётся"

    authors { int id PK
              varchar name
              varchar country
              smallint birth_year }
    books { int id PK
            varchar title
            int author_id FK
            varchar isbn UK
            smallint year
            int pages
            int copies_total }
    genres { smallint id PK
             varchar code UK
             varchar name UK }
    book_genres { int book_id PK,FK
                  smallint genre_id PK,FK
                  bool is_primary }
    users { int id PK
            varchar email UK }
    profiles { int user_id PK,FK
               varchar full_name
               varchar phone
               date birth_date }
    loans { int id PK
            int book_id FK
            int user_id FK
            timestamptz loaned_at
            timestamptz due_at
            timestamptz returned_at }
```

## Таблицы

| Таблица | Что хранит | Связь |
|---|---|---|
| authors | авторы | 1:N с books |
| books | книги, общее число экземпляров | N:1 с authors |
| genres | справочник жанров | M:N с books через book_genres |
| book_genres | жанры книги, у каждой книги ровно один основной (`is_primary`) | таблица-связка, составной ключ |
| users | читатели (email) | 1:1 с profiles, 1:N с loans |
| profiles | ФИО, телефон, дата рождения | 1:1: `user_id` — и первичный, и внешний ключ |
| loans | выдачи: когда выдана, срок, когда вернули | N:1 с books и users |

Схема в 3НФ: жанры не хранятся строкой через запятую, имя автора не повторяется в книгах.
Число свободных экземпляров не хранится, а считается: `copies_total` минус невозвращённые выдачи —
так оно никогда не разойдётся с таблицей loans.

## Ограничения (22)

* 7 первичных ключей, 6 внешних ключей;
* UNIQUE: `books.isbn`, `users.email`, `genres.code`, `genres.name`, уникальный основной жанр книги;
* CHECK: формат ISBN, email, телефона и кода жанра; диапазоны года, страниц, числа экземпляров, года рождения;
  длина названия и имени; `due_at > loaned_at`; `returned_at >= loaned_at`.

## ON DELETE

| Внешний ключ | Поведение | Почему |
|---|---|---|
| books.author_id → authors | RESTRICT | нельзя удалить автора и «потерять» его книги; API отвечает 409 |
| book_genres.book_id → books | CASCADE | связь с жанром без книги не нужна |
| book_genres.genre_id → genres | RESTRICT | жанр, который используется, удалять нельзя |
| profiles.user_id → users | CASCADE | профиль не существует без пользователя |
| loans.book_id → books | RESTRICT | история выдач должна сохраняться |
| loans.user_id → users | RESTRICT | то же: нельзя удалить читателя с историей выдач |

## Индексы

* `books_author_id_idx (author_id)` — PostgreSQL не создаёт индекс по внешнему ключу сам;
  нужен для «книг автора» и соединения books с authors.
* `loans_active_due_idx (due_at) WHERE returned_at IS NULL` — частичный индекс только по невозвращённым
  выдачам: маленький и подходит для запроса «просроченные выдачи».

Планы до и после — `explain.sql` (на 20 000 книгах и 200 000 выдачах, данные откатываются):
книги автора — Seq Scan 3,7 мс → Bitmap Index Scan 0,3 мс; просроченные — Parallel Seq Scan 20 мс → Bitmap Index Scan 0,5 мс.

## Порядок запуска (часть A, psql)

```bash
createdb -U postgres booknest
psql -U postgres -d booknest -f db/schema.sql
psql -U postgres -d booknest -f db/seed.sql
psql -U postgres -d booknest -f db/queries.sql
psql -U postgres -d booknest -f db/violations.sql
psql -U postgres -d booknest -f db/explain.sql
```
