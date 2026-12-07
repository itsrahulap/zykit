import type { Topic } from "../../types/content";

export const databasesBeginnerTopics: Topic[] = [
  {
    id: "what-is-a-database",
    title: "What is a Database?",
    level: "beginner",
    description: "Software that stores data in an organized shape you can search, filter, and change directly.",
    explanation: `
Keep all your app's data in one big text file, and finding "all orders
Amara placed last week" means reading every line yourself, every time.

A **database** stores data in organized, labeled structures (usually
**tables**, which look like spreadsheets) and has its own language for
questions like "every order from Amara, sorted by date." It does the
searching for you, fast, even across millions of records.

You don't just store data in a database. You *query* it.
    `.trim(),
    analogy:
      "A shoebox of receipts 'stores' your spending, but finding anything means digging through the whole box. A database is a filing cabinet with labeled folders, an index at the front, and a clerk who hands you the folder you ask for.",
    examples: [
      {
        title: "Asking a database a question directly",
        code: `SELECT name, email
FROM users
WHERE signed_up_at > '2026-01-01';`,
        language: "sql",
        explanation: "A real query. It asks for every user who signed up after a date, and the database does the searching.",
        walkthrough: [
          { code: "SELECT name, email", explanation: "Which columns you want back." },
          { code: "FROM users", explanation: "Which table to look in." },
          { code: "WHERE signed_up_at > '2026-01-01';", explanation: "Keeps only the rows that match this condition." },
        ],
      },
      {
        title: "A database holds many related tables",
        code: `-- A single small database might contain:
users        (people who use the app)
orders       (purchases people have made)
products     (items available to buy)
reviews      (feedback people left on products)`,
        explanation: "A database is usually a collection of related tables that together hold your app's data.",
      },
    ],
    howItWorks: `
A database runs as its own program (PostgreSQL, MySQL, SQLite), usually
separate from your app. Your app connects and sends a query written in
**SQL** (Structured Query Language). The database works out the fastest
way to find and return the data.

It knows the data's structure (columns, types, how tables relate), so it
searches, filters, sorts, and combines data far faster than your own code
scanning everything.
    `.trim(),
    whyItExists: `
Apps need data that:

- outlives a single run of the program
- many users can read and write at once
- can be searched in ways nobody predicted up front

Plain files fail all three: slow to search, corrupted by concurrent
writes, and each new question needs new one-off code. A database solves
storage, search, and safe concurrent access together, with one standard
query language.
    `.trim(),
    whenToUse: `
Once data must persist between runs, may be read or written by several
people or processes at once, or needs searching in ways you can't predict.
    `.trim(),
    whenNotToUse: `
Tiny, single-user, throwaway scripts (a quick calculation, a config file
that never changes). A plain file or in-memory variable is simpler.
    `.trim(),
    commonMistakes: [
      "Thinking a database is 'a place files are stored' instead of a system you query.",
      "Writing custom search code when the database can already filter and sort.",
      "Treating a spreadsheet file as a database. It has no query language and no safe way for several people to write at once.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List three questions you might ask about data in a to-do list app (e.g. 'show me all incomplete tasks'). For each, name the data you'd need." },
      { difficulty: "Medium", prompt: "Explain why searching a large text file by hand is slower than asking a database." },
      { difficulty: "Hard", prompt: "Describe the tables a simple blog app would need, and a question you'd ask each one." },
    ],
    interviewQuestions: [
      { question: "What is a database, in plain terms?", answer: "Software that stores data in an organized structure and gives you a query language to search, filter, and change it, instead of scanning it by hand." },
      { question: "Why not just store application data in a plain text file?", answer: "Plain files are slow to search (you scan the whole file every time), can be corrupted when two processes write at once, and need new code for every new question. A database solves all three by understanding the data's structure and offering a shared query language." },
      { question: "What's the difference between a database and a spreadsheet file like Excel?", answer: "A spreadsheet is a single file with no query language and no safe way for several people to write at once; 'querying' it means filtering or scrolling by hand. A database is running software that understands the data's structure and lets many clients read and write at once through a language like SQL." },
      { question: "What does it mean to *query* a database, as opposed to just reading data from it?", answer: "You describe *what* you want ('every order from Amara, sorted by date') and the database works out *how* to find it. Your code doesn't loop through the data." },
      { question: "What is SQL, and why does it matter that so many different databases understand it?", answer: "SQL (Structured Query Language) is a standard language for saying what data you want or how to change it. Most relational databases understand it (with small dialect differences), so your skills and much of your query code carry over between PostgreSQL, MySQL, and SQLite." },
      { question: "Is a database the same thing as a table?", answer: "No. A table holds one kind of record (like `users`). A database is the whole system: a named collection of related tables like `users`, `orders`, and `products` you can query together." },
      { question: "When would a plain file or an in-memory variable actually be the right choice over a database?", answer: "A tiny, single-user, throwaway script: a quick calculation or a config file nobody else writes to. A database earns its keep once data must persist, be shared, or be queried flexibly." },
    ],
    relatedTopics: ["tables-rows-columns", "basic-sql-queries"],
    keywords: ["database", "SQL", "data storage", "query"],
  },
  {
    id: "tables-rows-columns",
    title: "Tables, Rows & Columns",
    level: "beginner",
    description: "The spreadsheet-like grid that relational databases use to organize data.",
    explanation: `
In a **relational database**, data lives in **tables**, each shaped like
a spreadsheet.

- **Columns** define what is tracked (\`name\`, \`email\`, \`age\`) and the
type of each value.
- **Rows** are individual records: one user, one order, one product.

Every row has a value for every column (or is explicitly left empty). A
\`users\` table with columns \`id\`, \`name\`, and \`email\` has one row per
person who signed up.
    `.trim(),
    analogy:
      "A table is a class attendance sheet. The columns are the headers across the top (name, student ID, grade); each row is one student's details.",
    examples: [
      {
        title: "A users table",
        code: `CREATE TABLE users (
  id INTEGER,
  name TEXT,
  email TEXT,
  age INTEGER
);`,
        language: "sql",
        explanation: "Defines the table's shape: every row has exactly these four columns, each holding a specific kind of value.",
        walkthrough: [
          { code: "CREATE TABLE users (", explanation: "Starts a new table named users." },
          { code: "id INTEGER,", explanation: "A column id that always holds a whole number." },
          { code: "name TEXT,", explanation: "A column name that holds text." },
          { code: "email TEXT,", explanation: "A column email, also text." },
          { code: "age INTEGER", explanation: "A column age, another whole number." },
          { code: ");", explanation: "Closes the table definition." },
        ],
      },
      {
        title: "What the data actually looks like",
        code: `id | name    | email               | age
---+---------+---------------------+----
1  | Amara   | amara@example.com   | 29
2  | Kenji   | kenji@example.com   | 34
3  | Priya   | priya@example.com   | 41`,
        explanation: "Each row is one complete record under the columns the table defines.",
      },
    ],
    howItWorks: `
The table's designer picks the columns up front: names and the type each
holds (text, integer, date, and so on). After that, every row must fit:
one value per column, of the right type.

The database stores rows efficiently on disk and tracks the table's
structure (its **schema**), so it always knows what a row looks like.
    `.trim(),
    whyItExists: `
Same shape for every row means the database always knows that, in
\`users\`, column 3 is an email and is text, without checking each row.
That consistency makes fast, predictable queries possible.
    `.trim(),
    whenToUse: `
Many similar records with the same fields: users, orders, products, log
entries. That covers most app data.
    `.trim(),
    whenNotToUse: `
When every record has a different, unpredictable set of fields, fixed
columns get awkward. A document-style structure (used by some NoSQL
databases) may fit better.
    `.trim(),
    commonMistakes: [
      "Mixing up columns and rows. A column is a field shared by all records; a row is one record.",
      "Cramming several unrelated pieces of information into one column.",
      "Assuming every row looks identical in the raw file. The database, not the disk layout, guarantees the row shape.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Design the columns for a 'books' table in a personal library app. List each column name and the kind of value it holds." },
      { difficulty: "Medium", prompt: "Write three example rows (as a small text table) that fit your 'books' table." },
      { difficulty: "Hard", prompt: "Explain why one combined 'first name and last name' column is usually worse than two columns." },
    ],
    interviewQuestions: [
      { question: "What is the difference between a row and a column in a database table?", answer: "A column is one field shared by every record (like email). A row is one record, with a value for each column." },
      { question: "What is a table's schema?", answer: "The definition of a table's structure: its columns and the type each holds." },
      { question: "What does it mean for a column to hold `NULL`, versus an empty string or the number 0?", answer: "`NULL` means 'no value, unknown, or not applicable'. It's a distinct marker, not an empty string (a real, zero-length text value) or 0 (a real number). Comparisons and calculations treat `NULL` specially." },
      { question: "Why is storing money as an integer number of cents safer than storing it as a floating-point number of dollars?", answer: "Binary floating point can't represent many decimal fractions exactly, so 0.10 + 0.20 may not be exactly 0.30. A whole number of cents has no fraction to round wrongly." },
      { question: "What breaks if you cram multiple unrelated pieces of information into one column, like a single text value holding a name, age, and city together?", answer: "The database allows it (it's just text), but you can't filter, sort, or update one piece on its own. Any query needing just the age or city must parse the value apart first." },
      { question: "Can you add a new column to a table that already has rows in it? What happens to those existing rows for the new column?", answer: "Yes, with `ALTER TABLE ... ADD COLUMN`. Existing rows get `NULL` (or the column's `DEFAULT`, if set), since nobody knows what value they should have had." },
      { question: "What's the risk of designing a `tags` column that holds a comma-separated list of values?", answer: "You can't filter for 'rows with tag X' with a simple, index-friendly condition, can't enforce uniqueness or consistent formatting inside the string, and every query must split it apart first. Use a related table (or an array/JSON type, if supported)." },
      { question: "Why does storing a date in a proper `DATE` or `TIMESTAMP` type matter, rather than storing it as `TEXT`?", answer: "A date type checks the value is a real calendar date, compares and range-filters correctly regardless of format, and supports date functions like extracting the year. With `TEXT`, correctness depends on consistent formatting, and nothing stops '13/45/2026'." },
    ],
    prerequisites: ["what-is-a-database"],
    relatedTopics: ["what-is-a-database", "primary-and-foreign-keys", "basic-sql-queries"],
    keywords: ["table", "row", "column", "schema", "relational database"],
  },
  {
    id: "primary-and-foreign-keys",
    title: "Primary Keys & Foreign Keys",
    level: "beginner",
    description: "How a database identifies one exact row, and how rows in different tables point to each other.",
    explanation: `
If two customers are both named "Sam Lee," how does the database tell them
apart? It needs a column whose value is unique per row: the **primary
key**, usually an auto-generated \`id\` number.

With unique ids, tables can *reference* each other. An \`orders\` table
doesn't copy the user's name and email into every order. It stores the
user's \`id\` in a column like \`user_id\`. That's a **foreign key**: it
points to a primary key in another table, linking rows without
duplicating data.
    `.trim(),
    analogy:
      "A primary key is a student ID number: no two students share one, even with the same name. A foreign key is writing that ID on a library checkout card instead of the student's full name and address. It points back to the one record with all the details.",
    examples: [
      {
        title: "A primary key",
        code: `CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  name TEXT,
  email TEXT
);`,
        language: "sql",
        explanation: "PRIMARY KEY means id uniquely identifies each row. Two rows with the same id are not allowed.",
        walkthrough: [
          { code: "CREATE TABLE users (", explanation: "Begins the users table." },
          { code: "id INTEGER PRIMARY KEY,", explanation: "Uniquely identifies each row. A duplicate id is rejected." },
          { code: "name TEXT,", explanation: "A regular column, not required to be unique." },
          { code: "email TEXT", explanation: "Another regular column." },
          { code: ");", explanation: "Closes the definition." },
        ],
      },
      {
        title: "A foreign key linking two tables",
        code: `CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  total_cents INTEGER
);

-- orders table:
-- id | user_id | total_cents
-- 1  | 2       | 4599
-- 2  | 2       | 1200
-- 3  | 3       | 800`,
        language: "sql",
        explanation: "Each order stores only the id of the user who placed it. Orders 1 and 2 both belong to user 2, without repeating that user's name or email.",
      },
    ],
    howItWorks: `
The database enforces the primary key: it refuses any insert or update
that would duplicate a value in that column. Most tables use an
auto-incrementing integer id, since it's unique and never changes.

A foreign key is a regular column whose values should match a primary key
in another table. Many databases enforce this too, refusing an order whose
user_id doesn't exist in users.
    `.trim(),
    whyItExists: `
Without a unique id, you can't safely update or delete "this one record."
You might match several similar rows by accident.

Without foreign keys, you'd copy full details (name, email, address) into
every related table. That wastes space and becomes a mess as soon as the
copied data changes.
    `.trim(),
    whenToUse: `
Give almost every table a primary key. It's the basis for updating,
deleting, and linking specific rows. Add a foreign key whenever a row
"belongs to" or references a row in another table, like an order to a
user.
    `.trim(),
    whenNotToUse: `
Rarely skip a primary key on a real table. Foreign keys can be skipped for
small, throwaway, or deliberately denormalized datasets where tables don't
need to stay in sync.
    `.trim(),
    commonMistakes: [
      "Using a real-world value like an email as the primary key. It breaks when the user changes their email.",
      "Skipping the foreign key column and copying a related row's full details everywhere.",
      "Thinking a foreign key keeps data in sync on its own. It only links rows; queries still need a join to show combined data.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Explain why an auto-incrementing id is usually a better primary key than a person's name." },
      { difficulty: "Medium", prompt: "Design a 'comments' table that belongs to both a 'posts' table and a 'users' table (who wrote it, on which post). Name the foreign key columns you'd add." },
      { difficulty: "Hard", prompt: "Describe what could go wrong if you inserted a comment whose user_id matches no real user." },
    ],
    interviewQuestions: [
      { question: "What is a primary key?", answer: "A column (or set of columns) whose value uniquely identifies each row. The database enforces that it never has duplicates." },
      { question: "What is a foreign key?", answer: "A column that stores the primary key value of a row in another table, linking the two without duplicating data." },
      { question: "Why use a generated id instead of a real-world value like an email as a primary key?", answer: "Real-world values can change (an email gets updated), which breaks anything referencing them. A generated id never changes." },
      { question: "What is a composite primary key?", answer: "A primary key made of several columns. The combination must be unique, even though no single column is. `order_items` could use `(order_id, product_id)`, so a product appears only once per order." },
      { question: "What is referential integrity, in plain terms?", answer: "The guarantee that every foreign key value matches a real row in the table it references. No order can point at a `user_id` that doesn't exist." },
      { question: "What does `ON DELETE CASCADE` do on a foreign key?", answer: "When the referenced row (a user) is deleted, the database also deletes every row referencing it (that user's orders), instead of leaving them pointing at nothing." },
      { question: "What is the difference between a natural key and a surrogate key?", answer: "A natural key is a real-world value already unique to the row, like a national ID or email. A surrogate key is an artificial value the database generates just to identify the row, like an auto-incrementing id, with no meaning outside the database." },
      { question: "What's the difference between a `UNIQUE` constraint and a `PRIMARY KEY` constraint?", answer: "Both enforce uniqueness, but a table has one primary key and can have many `UNIQUE` constraints. A `UNIQUE` column can usually hold `NULL`, often more than once in most databases, since `NULL` never equals another `NULL`." },
    ],
    prerequisites: ["tables-rows-columns"],
    relatedTopics: ["tables-rows-columns", "basic-sql-queries", "joins", "normalization"],
    keywords: ["primary key", "foreign key", "unique identifier", "relationships"],
  },
  {
    id: "basic-sql-queries",
    title: "Basic SQL Queries",
    level: "beginner",
    description: "The four core commands (SELECT, INSERT, UPDATE, DELETE) for reading and changing data.",
    explanation: `
**SQL** (Structured Query Language) is the language almost every
relational database understands. Its four core operations are known as
**CRUD** (Create, Read, Update, Delete):

- \`SELECT\`: read existing rows
- \`INSERT\`: add a new row
- \`UPDATE\`: change values in existing rows
- \`DELETE\`: remove rows

These four, plus ways to filter which rows they touch, cover most everyday
database work.
    `.trim(),
    analogy:
      "A table is a shared notebook. SELECT is reading a page. INSERT is writing a new entry on a fresh line. UPDATE is crossing out part of an entry and writing a correction. DELETE is tearing an entry out.",
    examples: [
      {
        title: "All four operations on a users table",
        code: `-- Read every user
SELECT * FROM users;

-- Add a new user
INSERT INTO users (name, email) VALUES ('Amara', 'amara@example.com');

-- Change an existing user's email
UPDATE users SET email = 'amara@newmail.com' WHERE id = 1;

-- Remove a user
DELETE FROM users WHERE id = 1;`,
        language: "sql",
        explanation: "Each statement is a complete command, one operation at a time, ending in a semicolon.",
        walkthrough: [
          { code: "SELECT * FROM users;", explanation: "Every column of every row in users. * means 'all columns'." },
          { code: "INSERT INTO users (name, email) VALUES ('Amara', 'amara@example.com');", explanation: "Adds one row with the given name and email." },
          { code: "UPDATE users SET email = 'amara@newmail.com' WHERE id = 1;", explanation: "Changes only the email of the row with id 1." },
          { code: "DELETE FROM users WHERE id = 1;", explanation: "Removes the row with id 1." },
        ],
      },
      {
        title: "Selecting specific columns",
        code: `SELECT name, email FROM users;

UPDATE users SET age = age + 1 WHERE id = 3;`,
        language: "sql",
        explanation: "SELECT can list just the columns you need. UPDATE can compute a new value from the current one, like adding 1 to age.",
      },
    ],
    howItWorks: `
The database parses each statement into a plan: which table, which rows
match, and what to do with them.

\`SELECT\` only reads. \`INSERT\`, \`UPDATE\`, and \`DELETE\` change the table.
Without a \`WHERE\` clause, UPDATE and DELETE apply to *every* row, which
makes forgetting WHERE one of the most dangerous mistakes in SQL.
    `.trim(),
    whyItExists: `
No custom code for every read or change. You describe *what* you want
("all users older than 30") and the database works out *how*. The same
standard language works across almost every relational database.
    `.trim(),
    whenToUse: `
- SELECT: reading data.
- INSERT: new data (a signup, an order).
- UPDATE: existing data changes (a new address, a status change).
- DELETE: data should be removed for good.
    `.trim(),
    whenNotToUse: `
For huge one-time loads (millions of rows), many databases offer faster
bulk-loading tools than individual INSERTs. For data you might need to
recover, consider a "soft delete" (marking a row inactive) instead of a
real DELETE.
    `.trim(),
    commonMistakes: [
      "Running UPDATE or DELETE without a WHERE clause, which changes every row.",
      "SELECT * fetches every column, even unneeded ones, wasting bandwidth on large tables.",
      "Thinking INSERT must list every column. Columns with defaults or that allow NULL can be left out.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a SELECT that gets the name and email of every row in a users table." },
      { difficulty: "Medium", prompt: "Write an INSERT that adds a product with a name and price to a products table, then an UPDATE that changes its price." },
      { difficulty: "Hard", prompt: "Explain step by step what happens if you run `DELETE FROM users;` with no WHERE clause, and why that's dangerous." },
    ],
    interviewQuestions: [
      { question: "What do the four basic SQL commands SELECT, INSERT, UPDATE, and DELETE each do?", answer: "SELECT reads rows, INSERT adds a row, UPDATE modifies values in existing rows, DELETE removes rows." },
      { question: "What happens if you run an UPDATE statement with no WHERE clause?", answer: "It changes every row in the table. A common and dangerous mistake." },
      { question: "How do you insert multiple new rows using a single INSERT statement?", answer: "List several value groups after `VALUES`, separated by commas: `INSERT INTO products (name, price_cents) VALUES ('Pen', 150), ('Notebook', 300), ('Eraser', 50);` inserts three rows." },
      { question: "What does adding `RETURNING *` (or specific columns) to an INSERT statement do?", answer: "Returns the row as stored, including database-generated values (an auto-incremented id, a default timestamp), in the same round trip. No separate SELECT needed." },
      { question: "If an UPDATE or DELETE's WHERE clause matches zero rows, is that an error?", answer: "No. The statement succeeds and changes zero rows. Most databases report a rows-affected count of 0." },
      { question: "What's the difference between `DELETE FROM orders;` with no WHERE and `TRUNCATE TABLE orders;`?", answer: "Both remove every row. DELETE removes rows one by one and accepts a WHERE clause. TRUNCATE resets the whole table at once: often faster, but no WHERE clause, and it may treat auto-increment counters differently depending on the database." },
      { question: "What's the difference between `INSERT INTO ... VALUES (...)` and `INSERT INTO ... SELECT ...`?", answer: "VALUES inserts rows you write out literally. INSERT INTO ... SELECT inserts whatever rows a query returns, useful for copying or transforming data between tables without pulling it into the app." },
      { question: "Why might using `SELECT *` in application code be riskier than listing exact column names?", answer: "If columns are later added, removed, or reordered, SELECT * silently returns different data. Naming columns keeps the query stable through schema changes and avoids fetching data you don't need." },
    ],
    prerequisites: ["tables-rows-columns"],
    relatedTopics: ["tables-rows-columns", "filtering-and-sorting", "transactions-and-acid"],
    keywords: ["SQL", "SELECT", "INSERT", "UPDATE", "DELETE", "CRUD"],
  },
  {
    id: "filtering-and-sorting",
    title: "Filtering & Sorting",
    level: "beginner",
    description: "Pick the rows you want with WHERE, and set the order they come back in with ORDER BY.",
    explanation: `
\`SELECT * FROM orders\` returns every order. Usually you want narrower:
orders from this month, the five most expensive, users whose name starts
with "A."

- \`WHERE\` keeps only rows that match a condition.
- \`ORDER BY\` sorts results by any column, ascending or descending.

Often used together: filter to the rows you care about, then sort them.
    `.trim(),
    analogy:
      "WHERE is sorting a laundry basket down to just the socks. ORDER BY is lining those socks up from smallest to biggest. Either alone, or both.",
    examples: [
      {
        title: "Filtering with WHERE",
        code: `SELECT name, total_cents
FROM orders
WHERE total_cents > 5000;`,
        language: "sql",
        explanation: "Returns only orders over 5000 cents ($50).",
        walkthrough: [
          { code: "SELECT name, total_cents", explanation: "Which columns to return." },
          { code: "FROM orders", explanation: "Which table to read from." },
          { code: "WHERE total_cents > 5000;", explanation: "Keep only rows where this is true." },
        ],
      },
      {
        title: "Combining filtering, sorting, and limiting",
        code: `SELECT name, total_cents
FROM orders
WHERE total_cents > 5000
ORDER BY total_cents DESC
LIMIT 3;`,
        language: "sql",
        explanation: "Orders over $50, sorted highest total first (DESC means descending), then the top 3.",
      },
    ],
    howItWorks: `
The database checks the \`WHERE\` condition against each row and keeps the
rows where it's true. Combine conditions with \`AND\` and \`OR\`. \`ORDER BY\`
sorts the remaining rows by one or more columns, \`ASC\` (ascending, the
default) or \`DESC\` (descending). \`LIMIT\` caps how many sorted rows come
back.

Without an index (a topic of its own), the database usually checks every
row against WHERE. Indexes exist to speed up exactly that lookup.
    `.trim(),
    whyItExists: `
Apps rarely want "everything, in whatever order it's stored." Filtering and
sorting in the database beats fetching every row and doing it in memory,
which is slower and more code.
    `.trim(),
    whenToUse: `
WHERE whenever you want only some rows. ORDER BY whenever order matters:
recent-first feeds, cheapest-first product lists, alphabetical names.
    `.trim(),
    whenNotToUse: `
When you need every row and order doesn't matter (a batch job processing
rows in any order), skip WHERE and ORDER BY to save the database work.
    `.trim(),
    commonMistakes: [
      "ORDER BY defaults to ascending, which looks 'backwards' for dates when you want newest first.",
      "Fetching all rows and filtering in app code instead of WHERE. Much slower on large tables.",
      "Assuming rows come back in some order automatically. Without ORDER BY, no order is guaranteed.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a query that selects all products with a price less than 20 from a products table." },
      { difficulty: "Medium", prompt: "Write a query that returns the 5 most recently created rows from an orders table with a created_at column." },
      { difficulty: "Hard", prompt: "Using WHERE and ORDER BY, find the 3 cheapest in-stock products in a products table with price and in_stock columns." },
    ],
    interviewQuestions: [
      { question: "What does the WHERE clause do?", answer: "Filters which rows a query applies to, keeping only rows where the condition is true." },
      { question: "What does ORDER BY control, and what's the default direction?", answer: "The order results come back in, by one or more columns. Default is ascending (ASC) unless DESC is given." },
      { question: "If you don't use ORDER BY, is the order of returned rows guaranteed?", answer: "No. Without ORDER BY, no particular row order is guaranteed." },
      { question: "What does `WHERE age = NULL` actually do, and why doesn't it match rows where age is NULL?", answer: "It never matches anything. Comparing to NULL with `=` (or any comparison) gives unknown, not true or false, since you can't know whether an unknown value equals something. Use `WHERE age IS NULL`." },
      { question: "Does AND bind more tightly than OR in a WHERE clause, and why does that matter?", answer: "Yes. Without parentheses AND runs first, so `WHERE a = 1 OR b = 2 AND c = 3` means `WHERE a = 1 OR (b = 2 AND c = 3)`, not `WHERE (a = 1 OR b = 2) AND c = 3`. Write explicit parentheses." },
      { question: "What do `%` and `_` mean inside a LIKE pattern?", answer: "`%` matches zero or more characters; `_` matches exactly one. `LIKE 'A%'` matches anything starting with A; `LIKE 'A_'` matches exactly two characters starting with A." },
      { question: "What does `LIMIT 5` do to a query's results?", answer: "Returns at most 5 rows and drops the rest." },
      { question: "What does `OFFSET 10` do when combined with `LIMIT 5`?", answer: "Skips the first 10 sorted rows and returns up to the next 5. The classic way to fetch a later page." },
    ],
    prerequisites: ["basic-sql-queries"],
    relatedTopics: ["basic-sql-queries", "indexes", "aggregation"],
    keywords: ["WHERE", "ORDER BY", "filtering", "sorting", "LIMIT"],
  },
];
