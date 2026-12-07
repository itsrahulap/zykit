import type { Topic } from "../../types/content";
import { md } from "../ai-engineering/md";

export const phase3Topics: Topic[] = [
  {
    id: "relational-database-fundamentals",
    title: "Relational database fundamentals",
    level: "beginner",
    description: "Phase 3 (Databases): storing data in tables of rows and columns and querying it with SQL.",
    explanation: md(
      "A **relational database** stores data in **tables**. A table has **columns** (the fields) and **rows** (the records). Tables link to each other through shared values, and you ask questions with **SQL**.",
      "- A schema fixes each column's name and type, so bad data is rejected.\n- SQL is declarative: you say what you want, and the database decides how to get it.\n- Popular choices: PostgreSQL, MySQL, SQL Server, Oracle. Customers often already run one.",
    ),
    analogy: "It is a set of spreadsheets with strict column rules, where one sheet can point at rows in another.",
    examples: [
      {
        title: "Create, insert, query",
        language: "sql",
        code: `CREATE TABLE customers (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  country TEXT
);
INSERT INTO customers (name, country) VALUES ('Ada', 'UK'), ('Lin', 'SG');
SELECT name FROM customers WHERE country = 'UK';`,
        explanation: "Define the shape once, add rows, then filter them with WHERE.",
      },
    ],
    howItWorks: md("You send SQL. The database parses it, plans the fastest way to run it, reads or writes the data, and returns rows. It also enforces the schema rules and keeps writes safe through transactions."),
    whyItExists: "Business data such as orders and payments needs structure, correctness and flexible questions. Tables and SQL give all three.",
    whenToUse: "For most business applications with related data and a need for correctness.",
    whenNotToUse: "For huge raw event streams, caches or free-form documents, other stores may fit better.",
    commonMistakes: [
      "Using SELECT * everywhere instead of needed columns.",
      "Skipping constraints and relying on app code to keep data clean.",
      "Storing lists in one text column instead of related rows.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Create a books table, insert five rows and query books published after 2000, sorted by title." },
      { difficulty: "Medium", prompt: "Add an authors table and link books to it. Write a query that counts books per author." },
    ],
    interviewQuestions: [
      { question: "What is a relational database?", answer: "It stores data in tables with defined columns and relates tables through keys, queried with SQL." },
      { question: "What does declarative mean in SQL?", answer: "You describe the result you want, and the database chooses the steps to produce it." },
    ],
    relatedTopics: ["postgresql-architecture", "tables-constraints-and-relationships"],
    keywords: ["SQL", "tables", "rows", "schema"],
  },
  {
    id: "postgresql-architecture",
    title: "PostgreSQL architecture",
    level: "beginner",
    description: "Phase 3 (Databases): how PostgreSQL runs queries, stores data and keeps it safe.",
    explanation: md(
      "PostgreSQL uses a **process per connection** model: a main process accepts connections and starts a backend process for each one. That is why connections are costly.",
      "- **Shared buffers** cache data pages in memory.\n- **WAL** (write-ahead log) records each change to disk before it is applied, so the database can recover after a crash.\n- **MVCC** keeps old row versions so readers do not block writers.\n- **Autovacuum** cleans up dead old row versions.",
    ),
    analogy: "It is a library that writes every change in a logbook first, so if the lights go out it can rebuild the shelves from the log.",
    examples: [
      {
        title: "Peek at server internals",
        language: "sql",
        code: `SHOW shared_buffers;
SELECT pid, state, query FROM pg_stat_activity;
SELECT relname, n_dead_tup FROM pg_stat_user_tables;`,
        explanation: "See cache size, running connections and dead rows waiting for vacuum.",
      },
    ],
    howItWorks: md("A query goes to a backend process. It plans, reads pages through shared buffers, and writes changes to the WAL first. Dirty pages are flushed to disk later. Updates create new row versions, and autovacuum removes the old ones."),
    whyItExists: "Knowing the pieces explains behaviour you see in production: why connections are limited, why tables bloat and why crashes lose no committed data.",
    whenToUse: "Learn it when tuning, debugging slow systems or sizing a customer's database.",
    whenNotToUse: "Do not tune internals before checking queries and indexes, which solve most problems.",
    commonMistakes: [
      "Opening hundreds of direct connections instead of pooling.",
      "Turning autovacuum off to save load.",
      "Leaving transactions open, which blocks cleanup.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run the three queries above on a local Postgres and write one sentence about each result." },
      { difficulty: "Medium", prompt: "Update the same row 1000 times and watch n_dead_tup grow, then run VACUUM and watch it drop." },
    ],
    interviewQuestions: [
      { question: "What is the WAL for?", answer: "It logs changes before they hit data files so the database can recover committed work after a crash and support replication." },
      { question: "What is MVCC?", answer: "Multi-version concurrency control keeps several versions of a row, so readers and writers do not block each other." },
    ],
    relatedTopics: ["connection-pooling", "database-backups-and-recovery", "isolation-levels"],
    keywords: ["PostgreSQL", "WAL", "MVCC", "vacuum"],
  },
  {
    id: "tables-constraints-and-relationships",
    title: "Tables, constraints and relationships",
    level: "beginner",
    description: "Phase 3 (Databases): using column types, constraints and links between tables to keep data correct.",
    explanation: md(
      "**Constraints** are rules the database enforces so bad data cannot get in, even if the app has a bug.",
      "- **NOT NULL**: a value is required.\n- **UNIQUE**: no duplicates (such as email).\n- **CHECK**: a custom rule, like `price >= 0`.\n- **FOREIGN KEY**: must point to an existing row elsewhere.",
      "Relationships come in three kinds: **one-to-many** (a customer has many orders), **many-to-many** (students and courses, using a join table) and **one-to-one**.",
    ),
    analogy: "Constraints are guard rails on a road: they work even when the driver is not paying attention.",
    examples: [
      {
        title: "Tables with constraints",
        language: "sql",
        code: `CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  sku TEXT NOT NULL UNIQUE,
  price NUMERIC(10,2) NOT NULL CHECK (price >= 0)
);
CREATE TABLE order_items (
  order_id INT NOT NULL,
  product_id INT NOT NULL REFERENCES products(id),
  quantity INT NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (order_id, product_id)
);`,
        explanation: "order_items is a join table with rules: valid product, positive quantity, no duplicate pair.",
      },
    ],
    howItWorks: md("On every insert or update the database checks constraints and rejects the change with an error if one fails. Foreign keys also stop you deleting a row that others still point to, unless you set a cascade rule."),
    whyItExists: "App code changes and has bugs. Database rules protect data for every app, script and person that touches it.",
    whenToUse: "Add constraints at design time for every rule that is always true.",
    whenNotToUse: "Do not encode rules that change often or need outside data, such as a daily discount, as constraints.",
    commonMistakes: [
      "Using floats for money instead of NUMERIC or integer cents.",
      "Skipping foreign keys for speed, then getting orphan rows.",
      "Allowing NULL everywhere by default.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a users table with NOT NULL name, UNIQUE email and a CHECK that age is at least 18." },
      { difficulty: "Medium", prompt: "Model students and courses with a join table, then try inserting a duplicate enrolment and a missing course to see the errors." },
    ],
    interviewQuestions: [
      { question: "Why enforce rules in the database and not only in code?", answer: "Many programs write to the database, and any can have bugs. Constraints guarantee the rule for all of them." },
      { question: "How do you model many-to-many?", answer: "With a join table holding a foreign key to each side, usually with a composite primary key." },
    ],
    relatedTopics: ["primary-and-foreign-keys", "database-normalization"],
    keywords: ["constraints", "foreign key", "UNIQUE", "CHECK"],
  },
  {
    id: "database-normalization",
    title: "Database normalization",
    level: "beginner",
    description: "Phase 3 (Databases): organising tables so each fact is stored once, and knowing when to bend the rule.",
    explanation: md(
      "**Normalization** means structuring tables so each fact lives in one place. This stops the same data from being copied and then going out of sync.",
      "- **1NF**: one value per cell, no lists in a column.\n- **2NF**: every column depends on the whole key.\n- **3NF**: columns depend only on the key, not on other non-key columns.",
      "**Denormalizing** means copying data on purpose to make reads faster. Do it only after measuring a real problem.",
    ),
    analogy: "It is keeping one address book entry per person instead of writing their address on every letter you have sent.",
    examples: [
      {
        title: "Before and after",
        language: "sql",
        code: `CREATE TABLE orders_bad (
  id INT, customer_name TEXT, customer_email TEXT, items TEXT
);

CREATE TABLE customers (id INT PRIMARY KEY, name TEXT, email TEXT);
CREATE TABLE orders (id INT PRIMARY KEY, customer_id INT REFERENCES customers(id));
CREATE TABLE order_lines (order_id INT REFERENCES orders(id), sku TEXT, qty INT);`,
        explanation: "The bad table repeats customer details and packs items into one cell. The split tables store each fact once.",
      },
    ],
    howItWorks: md("Find facts that repeat, move them into their own table and link back with a foreign key. Reads then join tables, while updates touch just one row."),
    whyItExists: "Duplicated data causes update, insert and delete anomalies: change an email in one place and it is wrong in ten others.",
    whenToUse: "Normalize to about 3NF for transactional systems by default.",
    whenNotToUse: "For reporting or very read-heavy paths, denormalize a few measured hot spots.",
    commonMistakes: [
      "Storing comma-separated values in one column.",
      "Denormalizing before measuring any performance problem.",
      "Normalizing so far that simple reads need ten joins.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Take a spreadsheet of orders with customer name, email and items on every row and list the repeated facts." },
      { difficulty: "Medium", prompt: "Convert that spreadsheet into three or four 3NF tables and write a query that rebuilds the original view." },
    ],
    interviewQuestions: [
      { question: "What problem does normalization solve?", answer: "It removes duplicate data so updates cannot leave copies inconsistent." },
      { question: "When would you denormalize?", answer: "When measurements show joins are too slow for a hot read path, and you accept the work of keeping copies in sync." },
    ],
    relatedTopics: ["tables-constraints-and-relationships", "joins-and-subqueries"],
    keywords: ["normalization", "3NF", "denormalization", "schema design"],
  },
  {
    id: "primary-and-foreign-keys",
    title: "Primary and foreign keys",
    level: "beginner",
    description: "Phase 3 (Databases): the columns that identify a row and link it to rows in other tables.",
    explanation: md(
      "A **primary key** uniquely identifies each row. It must be unique and never NULL. A **foreign key** is a column that refers to another table's primary key, which links the rows.",
      "- Use a **surrogate key** (an auto number or UUID) that has no business meaning, so it never needs to change.\n- Foreign keys can say what happens on delete: `RESTRICT` blocks, `CASCADE` deletes the children.\n- The database does not index foreign key columns automatically in PostgreSQL. Add an index for joins.",
    ),
    analogy: "A primary key is your passport number, and a foreign key is a visa form that writes down that number.",
    examples: [
      {
        title: "Linked tables",
        language: "sql",
        code: `CREATE TABLE customers (id BIGSERIAL PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE orders (
  id BIGSERIAL PRIMARY KEY,
  customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE RESTRICT
);
CREATE INDEX orders_customer_id_idx ON orders (customer_id);`,
        explanation: "Orders must belong to a real customer, who cannot be deleted while orders exist.",
      },
    ],
    howItWorks: md("The primary key is backed by a unique index, which makes lookups fast. On each insert the foreign key is checked against the parent table, and on parent delete the chosen action runs."),
    whyItExists: "Without identity and links, you cannot tell rows apart or keep related data consistent.",
    whenToUse: "Every table gets a primary key. Every reference between tables gets a foreign key.",
    whenNotToUse: "Avoid natural keys like email as primary keys, since they can change.",
    commonMistakes: [
      "Using an email or name as the primary key.",
      "Forgetting an index on the foreign key column.",
      "Using CASCADE delete without thinking and wiping lots of data.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Add primary keys to three tables you have designed and say why each key is suitable." },
      { difficulty: "Medium", prompt: "Create parent and child tables, try deleting a parent with RESTRICT and with CASCADE, and describe the difference." },
    ],
    interviewQuestions: [
      { question: "Primary key vs unique key?", answer: "A table has one primary key which cannot be NULL. It can have many unique constraints." },
      { question: "Why index foreign key columns?", answer: "Joins and parent deletes look up child rows by that column, and without an index they scan the whole table." },
    ],
    relatedTopics: ["tables-constraints-and-relationships", "indexes-and-b-tree-indexes"],
    keywords: ["primary key", "foreign key", "surrogate key", "referential integrity"],
  },
  {
    id: "joins-and-subqueries",
    title: "Joins and subqueries",
    level: "beginner",
    description: "Phase 3 (Databases): combining rows from several tables and using one query inside another.",
    explanation: md(
      "A **join** combines rows from two tables where a condition matches.",
      "- **INNER JOIN**: only rows that match on both sides.\n- **LEFT JOIN**: all rows from the left table, with NULL when there is no match.\n- A **subquery** is a query inside another, for example in `WHERE id IN (SELECT ...)`.\n- Use **EXISTS** to ask whether any matching row exists.",
    ),
    analogy: "A join is matching guest names on a list with their seat numbers on another list.",
    examples: [
      {
        title: "Customers and their orders",
        language: "sql",
        code: `SELECT c.name, COUNT(o.id) AS order_count
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.name;

SELECT name FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.total > 100);`,
        explanation: "The LEFT JOIN keeps customers with zero orders. The EXISTS query finds customers with at least one big order.",
      },
    ],
    howItWorks: md("The database picks a join method (nested loop, hash or merge) based on table sizes and indexes. Indexes on the join columns let it find matches without scanning everything."),
    whyItExists: "Normalized data is split across tables. Joins put it back together when you ask a question.",
    whenToUse: "Use joins to combine related rows, and EXISTS or subqueries for yes/no checks.",
    whenNotToUse: "Avoid joining without an ON condition, which creates every pair of rows.",
    commonMistakes: [
      "Using INNER JOIN and losing rows that have no match.",
      "Filtering the right table of a LEFT JOIN in WHERE, which turns it into an inner join.",
      "Forgetting join conditions and creating a huge cross product.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List every customer with their order totals, including customers who never ordered." },
      { difficulty: "Medium", prompt: "Find customers whose total spend is above the average spend, once with a subquery and once with a join." },
    ],
    interviewQuestions: [
      { question: "INNER vs LEFT JOIN?", answer: "INNER returns only matched rows. LEFT returns all left rows and fills NULL where the right side has no match." },
      { question: "Why prefer EXISTS to IN with a big subquery?", answer: "EXISTS can stop at the first match, and it handles NULLs more safely, so it is often faster and more predictable." },
    ],
    relatedTopics: ["database-normalization", "query-execution-plans"],
    keywords: ["JOIN", "LEFT JOIN", "subquery", "EXISTS"],
  },
  {
    id: "indexes-and-b-tree-indexes",
    title: "Indexes and B-tree indexes",
    level: "beginner",
    description: "Phase 3 (Databases): data structures that let the database find rows without reading the whole table.",
    explanation: md(
      "An **index** is a separate, sorted structure that points to table rows, like the index of a book. The default type is a **B-tree**, which keeps values sorted in a shallow tree so lookups need only a few steps.",
      "- Speeds up `WHERE`, `JOIN`, `ORDER BY` on indexed columns.\n- Works for equality and ranges (`=`, `<`, `BETWEEN`).\n- Costs: extra disk space and slower writes, since every insert must update each index.",
    ),
    analogy: "It is the index at the back of a textbook: you jump to the page instead of reading every page.",
    examples: [
      {
        title: "Adding an index",
        language: "sql",
        code: `CREATE INDEX orders_customer_id_idx ON orders (customer_id);
EXPLAIN SELECT * FROM orders WHERE customer_id = 42;`,
        explanation: "With the index, the plan shows an index scan instead of reading the whole table.",
      },
    ],
    howItWorks: md("A B-tree keeps keys sorted in pages. The database walks from the root down to a leaf in a few steps, then follows a pointer to the row. A table with a million rows needs only a few page reads."),
    whyItExists: "Scanning every row is fine for small tables but too slow when tables grow.",
    whenToUse: "On columns used often in filters, joins and sorts of large tables.",
    whenNotToUse: "On tiny tables, columns with very few distinct values, or write-heavy tables where extra indexes cost too much.",
    commonMistakes: [
      "Indexing every column.",
      "Wrapping the column in a function, like WHERE lower(email) = ..., so the plain index is not used.",
      "Never checking whether the index is actually used.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Create a table with 100,000 rows, time a lookup by one column before and after adding an index." },
      { difficulty: "Medium", prompt: "Show with EXPLAIN that a query using lower(email) ignores a normal index, then fix it with an expression index." },
    ],
    interviewQuestions: [
      { question: "Why not index every column?", answer: "Each index uses space and must be updated on every write, so too many indexes slow down inserts and updates." },
      { question: "What queries does a B-tree help?", answer: "Equality, range and sorted queries on the indexed column." },
    ],
    relatedTopics: ["composite-and-partial-indexes", "query-execution-plans"],
    keywords: ["index", "B-tree", "scan", "performance"],
  },
  {
    id: "composite-and-partial-indexes",
    title: "Composite and partial indexes",
    level: "beginner",
    description: "Phase 3 (Databases): indexes on several columns, or on only some rows, for precise speed-ups.",
    explanation: md(
      "A **composite index** covers several columns, like `(customer_id, created_at)`. **Column order matters**: it helps queries that filter on the leftmost columns first.",
      "A **partial index** covers only rows that match a condition, such as `WHERE status = 'pending'`. It is small and fast when you mostly query that slice.",
      "A **covering index** includes the extra columns a query needs, so the database can answer from the index alone.",
    ),
    analogy: "A composite index is a phone book sorted by last name, then first name. It helps when you know the last name, but not when you know only the first.",
    examples: [
      {
        title: "Composite and partial",
        language: "sql",
        code: `CREATE INDEX orders_customer_date_idx ON orders (customer_id, created_at);
CREATE INDEX orders_pending_idx ON orders (created_at) WHERE status = 'pending';

SELECT * FROM orders WHERE customer_id = 42 ORDER BY created_at DESC LIMIT 10;
SELECT * FROM orders WHERE status = 'pending' ORDER BY created_at;`,
        explanation: "The first query uses both columns of the composite index. The second uses the small partial index.",
      },
    ],
    howItWorks: md("A composite B-tree sorts by the first column, then the second within it. So a filter on the second column alone cannot use it well. A partial index stores only matching rows, and the query's WHERE must imply the index condition."),
    whyItExists: "One-column indexes are not enough for queries that filter and sort on several columns, and full indexes waste space when only a slice matters.",
    whenToUse: "When a frequent query filters on several columns, or targets a small status slice such as unprocessed jobs.",
    whenNotToUse: "Do not create one for every query. Check plans first and drop unused ones.",
    commonMistakes: [
      "Putting columns in the wrong order.",
      "Creating a composite index and also a redundant single-column index on its first column.",
      "Writing a query whose condition does not match the partial index condition.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "For WHERE country = ? AND city = ?, decide column order for a composite index and explain." },
      { difficulty: "Medium", prompt: "Create a jobs table with mostly done rows, add a partial index on pending jobs, and compare its size with a full index." },
    ],
    interviewQuestions: [
      { question: "Why does column order matter in a composite index?", answer: "It is sorted by the first column first, so queries must filter on the leftmost columns to use it efficiently." },
      { question: "When is a partial index useful?", answer: "When queries target a small, predictable subset of rows, like pending items, so the index stays small and fast." },
    ],
    relatedTopics: ["indexes-and-b-tree-indexes", "explain-and-explain-analyze"],
    keywords: ["composite index", "partial index", "covering index", "column order"],
  },
  {
    id: "query-execution-plans",
    title: "Query execution plans",
    level: "beginner",
    description: "Phase 3 (Databases): how the database decides to run a query, and how to read that decision.",
    explanation: md(
      "A **query plan** is the step-by-step strategy the database picks for your SQL. The **planner** estimates the cost of options and chooses the cheapest.",
      "- **Seq Scan**: read the whole table.\n- **Index Scan**: use an index to find rows.\n- **Join methods**: Nested Loop, Hash Join, Merge Join.\n- The planner relies on **statistics** about your data. Stale statistics lead to bad plans.",
    ),
    analogy: "It is a GPS route: the same destination can be reached many ways, and the app picks the one it believes is quickest.",
    examples: [
      {
        title: "Reading a plan",
        language: "sql",
        code: `EXPLAIN SELECT * FROM orders WHERE customer_id = 42;

Index Scan using orders_customer_id_idx on orders  (cost=0.29..8.31 rows=1 width=40)
  Index Cond: (customer_id = 42)`,
        explanation: "The first line is the SQL. Below it is the plan: an index scan with an estimated cost and row count.",
      },
    ],
    howItWorks: md("The planner reads table statistics, lists possible plans (which index, which join order) and estimates each one's cost. It runs the cheapest. Run ANALYZE to refresh statistics after big data changes."),
    whyItExists: "You write what you want, not how. The planner lets the same SQL stay fast as data and indexes change.",
    whenToUse: "Whenever a query is slow, read its plan before changing anything.",
    whenNotToUse: "Do not force plans or add hints before checking statistics and indexes.",
    commonMistakes: [
      "Assuming a Seq Scan is always bad. For small tables it is the best choice.",
      "Guessing at fixes without reading the plan.",
      "Ignoring a big gap between estimated and actual row counts.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run EXPLAIN on three queries and label each node as scan, join or sort." },
      { difficulty: "Medium", prompt: "Load a big table, run a query, then add an index and ANALYZE, and describe how the plan changed." },
    ],
    interviewQuestions: [
      { question: "How does the planner choose a plan?", answer: "It estimates the cost of candidate plans using table statistics and picks the cheapest." },
      { question: "Why might the planner choose a Seq Scan over an index?", answer: "When the table is small or the query reads a large share of rows, scanning is cheaper than jumping through an index." },
    ],
    relatedTopics: ["explain-and-explain-analyze", "indexes-and-b-tree-indexes"],
    keywords: ["query plan", "planner", "Seq Scan", "statistics"],
  },
  {
    id: "explain-and-explain-analyze",
    title: "EXPLAIN and EXPLAIN ANALYZE",
    level: "beginner",
    description: "Phase 3 (Databases): the commands that show a query's plan, and real timings when it is run.",
    explanation: md(
      "`EXPLAIN` shows the plan and **estimates** without running the query. `EXPLAIN ANALYZE` actually **runs** it and adds real times and row counts.",
      "- Compare **estimated rows** to **actual rows**. A big gap means bad statistics.\n- Look for the node with the most **actual time**.\n- Use `BUFFERS` to see how much data was read.\n- ANALYZE really executes the query, so wrap writes in a transaction you roll back.",
    ),
    analogy: "EXPLAIN is the planned route on a map. EXPLAIN ANALYZE is the same route with a stopwatch on a real drive.",
    examples: [
      {
        title: "Measuring a real query safely",
        language: "sql",
        code: `BEGIN;
EXPLAIN (ANALYZE, BUFFERS)
UPDATE orders SET status = 'done' WHERE customer_id = 42;
ROLLBACK;`,
        explanation: "The update runs and is timed, then ROLLBACK undoes it so no data changes.",
      },
    ],
    howItWorks: md("The output is a tree. Child nodes run first and feed their parent. Each node shows cost, estimated rows, and with ANALYZE the actual time and rows. Read from the innermost node outward."),
    whyItExists: "You cannot fix performance by guessing. These commands show where time really goes.",
    whenToUse: "On any slow query, and to confirm that a new index is used.",
    whenNotToUse: "Do not run ANALYZE on a destructive statement in production without a rollback.",
    commonMistakes: [
      "Running EXPLAIN ANALYZE on an UPDATE or DELETE without a transaction.",
      "Trusting estimates alone without ANALYZE.",
      "Testing on a tiny dev database whose plans differ from production.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run EXPLAIN and EXPLAIN ANALYZE on the same SELECT and list what extra information ANALYZE adds." },
      { difficulty: "Medium", prompt: "Find a query where estimated and actual rows differ a lot, run ANALYZE on the table and compare the new plan." },
    ],
    interviewQuestions: [
      { question: "EXPLAIN vs EXPLAIN ANALYZE?", answer: "EXPLAIN shows the planned strategy only. EXPLAIN ANALYZE executes the query and reports actual time and rows." },
      { question: "What does a big gap between estimated and actual rows mean?", answer: "The statistics are stale or misleading, so the planner may pick a poor plan. Run ANALYZE or improve statistics." },
    ],
    relatedTopics: ["query-execution-plans", "composite-and-partial-indexes"],
    keywords: ["EXPLAIN", "ANALYZE", "performance", "BUFFERS"],
  },
  {
    id: "transactions",
    title: "Transactions",
    level: "beginner",
    description: "Phase 3 (Databases): grouping several changes so they all happen or none do.",
    explanation: md(
      "A **transaction** groups several SQL statements into one unit. **COMMIT** makes all of them permanent. **ROLLBACK** undoes all of them.",
      "- Needed whenever one business action touches several rows or tables, such as moving money.\n- Keep transactions **short**. Long ones hold locks and block others.\n- Never call slow external APIs while a transaction is open.",
    ),
    analogy: "It is a shopping cart at the till: you either pay for everything and leave, or put it all back.",
    examples: [
      {
        title: "Transfer money safely",
        language: "sql",
        code: `BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;`,
        explanation: "If anything fails before COMMIT, both updates are undone, so money is never lost or created.",
      },
    ],
    howItWorks: md("Changes made inside a transaction are invisible to others until COMMIT. The database logs them so a crash after COMMIT loses nothing, and a crash before COMMIT leaves no trace."),
    whyItExists: "Without transactions, a failure halfway through leaves data in a broken, half-updated state.",
    whenToUse: "For any multi-step change that must stay consistent.",
    whenNotToUse: "A single statement is already atomic, so no extra transaction is needed.",
    commonMistakes: [
      "Keeping a transaction open while waiting on an API or a user.",
      "Forgetting to roll back after an error, leaving the connection stuck.",
      "Assuming separate statements without BEGIN are atomic together.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run the transfer in psql, then repeat it with ROLLBACK and compare balances." },
      { difficulty: "Medium", prompt: "Write code that uses a transaction to create an order and its items, and make it roll back if any item insert fails." },
    ],
    interviewQuestions: [
      { question: "What is a transaction?", answer: "A group of operations treated as one unit: either all are committed or all are rolled back." },
      { question: "Why keep transactions short?", answer: "They hold locks and block cleanup, so long ones slow other users and can cause deadlocks." },
    ],
    relatedTopics: ["acid-properties", "isolation-levels"],
    keywords: ["transaction", "COMMIT", "ROLLBACK", "atomicity"],
  },
  {
    id: "acid-properties",
    title: "ACID properties",
    level: "beginner",
    description: "Phase 3 (Databases): the four guarantees that make database transactions trustworthy.",
    explanation: md(
      "**ACID** names four guarantees of a transaction.",
      "- **Atomicity**: all changes happen, or none do.\n- **Consistency**: a transaction moves the database from one valid state to another, respecting all constraints.\n- **Isolation**: concurrent transactions do not see each other's half-done work.\n- **Durability**: once committed, data survives crashes and power loss.",
    ),
    analogy: "It is a bank teller who completes your whole transfer or none of it, follows the rules, keeps customers from seeing each other's slips, and writes it in the ledger permanently.",
    examples: [
      {
        title: "Atomicity and constraints in action",
        language: "sql",
        code: `CREATE TABLE accounts (id INT PRIMARY KEY, balance INT CHECK (balance >= 0));
INSERT INTO accounts VALUES (1, 50), (2, 0);
BEGIN;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
COMMIT;`,
        explanation: "The second update breaks the CHECK rule, so the transaction fails and the first update is undone too.",
      },
    ],
    howItWorks: md("Atomicity and durability come from the write-ahead log. Consistency comes from constraints. Isolation comes from locks or row versions (MVCC), controlled by the isolation level."),
    whyItExists: "Applications need to trust that money, stock and records stay correct despite crashes and concurrent users.",
    whenToUse: "Rely on ACID for payments, inventory, bookings and any data where being wrong is costly.",
    whenNotToUse: "If you can accept stale or lost data, such as view counters, you may relax guarantees for speed.",
    commonMistakes: [
      "Thinking consistency means every user sees the same data at once. It means rules are respected.",
      "Assuming caches or other stores share the same guarantees.",
      "Turning off durability settings for speed without understanding the risk.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "For a ticket booking system, give one example of what goes wrong without each of the four properties." },
      { difficulty: "Medium", prompt: "Run the example and show that after the failure both balances are unchanged." },
    ],
    interviewQuestions: [
      { question: "What does ACID stand for?", answer: "Atomicity, Consistency, Isolation, Durability: all-or-nothing, rules respected, no interference between transactions, and committed data persists." },
      { question: "How is durability achieved?", answer: "By writing changes to a log on disk before confirming the commit, so they can be replayed after a crash." },
    ],
    relatedTopics: ["transactions", "isolation-levels"],
    keywords: ["ACID", "atomicity", "durability", "consistency"],
  },
  {
    id: "isolation-levels",
    title: "Isolation levels",
    level: "beginner",
    description: "Phase 3 (Databases): how much concurrent transactions can see of each other, and the anomalies each level allows.",
    explanation: md(
      "An **isolation level** sets how strictly concurrent transactions are kept apart. Stronger isolation is safer but can cause more waiting or retries.",
      "- **Read Committed** (PostgreSQL default): each statement sees only committed data. A repeated read can change.\n- **Repeatable Read**: the transaction sees one snapshot for its whole life.\n- **Serializable**: behaves as if transactions ran one after another. May abort one, so you must retry.",
      "Known problems: **dirty read** (see uncommitted data), **non-repeatable read** (a row changes between reads), **phantom** (new rows appear), **lost update** (two writers overwrite each other).",
    ),
    analogy: "It is how thick the walls between hotel rooms are: thin walls are cheap but you hear your neighbours.",
    examples: [
      {
        title: "Serializable with retry",
        language: "javascript",
        code: `async function withRetry(runTransaction) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      return await runTransaction();
    } catch (error) {
      if (error.code !== "40001" || attempt === 3) throw error;
    }
  }
}`,
        explanation: "PostgreSQL reports serialization failures with code 40001. Retrying the whole transaction is the expected response.",
      },
    ],
    howItWorks: md("PostgreSQL uses MVCC: each transaction reads from a snapshot of committed row versions. Read Committed takes a new snapshot per statement, Repeatable Read one per transaction, and Serializable adds checks that abort conflicting transactions."),
    whyItExists: "Perfect isolation costs speed, so databases let you choose the trade-off per workload.",
    whenToUse: "Keep the default for most work. Raise it for reports needing a stable snapshot or logic like check-then-write.",
    whenNotToUse: "Do not use Serializable everywhere without retry logic. Failures will reach users.",
    commonMistakes: [
      "Assuming the default level prevents lost updates.",
      "Using Serializable without retrying aborted transactions.",
      "Mixing up isolation levels with locks, which are a tool, not a level.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write down which anomaly each of the four named problems describes, with a one-line example." },
      { difficulty: "Medium", prompt: "Open two psql sessions and show a non-repeatable read at Read Committed, then show it disappears at Repeatable Read." },
    ],
    interviewQuestions: [
      { question: "What is a lost update?", answer: "Two transactions read the same value and both write back, so one change overwrites the other. Locks, atomic updates or a stronger level prevent it." },
      { question: "Why must Serializable code retry?", answer: "The database may abort a transaction to avoid a conflict. The app should rerun it." },
    ],
    relatedTopics: ["acid-properties", "locks-and-deadlocks", "optimistic-and-pessimistic-locking"],
    keywords: ["isolation", "Read Committed", "Serializable", "anomalies"],
  },
  {
    id: "locks-and-deadlocks",
    title: "Locks and deadlocks",
    level: "beginner",
    description: "Phase 3 (Databases): how the database stops conflicting writes, and what happens when transactions wait on each other.",
    explanation: md(
      "A **lock** stops two transactions from changing the same thing at once. Writers lock the rows they change until they commit.",
      "- A second writer on the same row **waits**.\n- A **deadlock** happens when A waits for B and B waits for A. The database detects it and aborts one transaction.\n- Prevent deadlocks by locking rows in the **same order** everywhere and keeping transactions short.\n- `SELECT ... FOR UPDATE` locks rows you read so you can safely change them.",
    ),
    analogy: "A deadlock is two people in a narrow hallway, each waiting for the other to step aside.",
    examples: [
      {
        title: "Locking rows in a fixed order",
        language: "sql",
        code: `BEGIN;
SELECT id FROM accounts WHERE id IN (1, 2) ORDER BY id FOR UPDATE;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;`,
        explanation: "Always locking in id order means two transfers can never wait on each other in a circle.",
      },
    ],
    howItWorks: md("The database keeps a lock table. A blocked transaction waits in line. A background check looks for cycles of waiting, and when it finds one it cancels one transaction with an error. Your code should retry that transaction."),
    whyItExists: "Without locks, concurrent writes would corrupt each other.",
    whenToUse: "Use explicit locks like FOR UPDATE when a read decides a following write, such as reserving stock.",
    whenNotToUse: "Avoid locking more rows than needed, and avoid long lock holds.",
    commonMistakes: [
      "Locking rows in different orders in different code paths.",
      "Holding locks while calling external services.",
      "Not retrying after a deadlock error.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Open two psql sessions, update the same row in both and watch the second wait until the first commits." },
      { difficulty: "Medium", prompt: "Create a deadlock between two sessions on two rows, read the error, then fix it by ordering the locks." },
    ],
    interviewQuestions: [
      { question: "How do you avoid deadlocks?", answer: "Lock resources in a consistent order, keep transactions short, and retry when one is aborted." },
      { question: "What does SELECT FOR UPDATE do?", answer: "It locks the selected rows so other transactions cannot change them until yours finishes." },
    ],
    relatedTopics: ["optimistic-and-pessimistic-locking", "transactions"],
    keywords: ["locks", "deadlock", "FOR UPDATE", "concurrency"],
  },
  {
    id: "optimistic-and-pessimistic-locking",
    title: "Optimistic and pessimistic locking",
    level: "beginner",
    description: "Phase 3 (Databases): two ways to handle concurrent edits, by locking first or by checking at write time.",
    explanation: md(
      "**Pessimistic locking** assumes conflicts are likely. It locks the row up front (`SELECT ... FOR UPDATE`) so others must wait.",
      "**Optimistic locking** assumes conflicts are rare. It keeps a **version** number on the row, and an update only succeeds if the version is unchanged. If it fails, the app reloads and retries or tells the user.",
      "Optimistic suits web forms where users take minutes to edit, since no lock is held while they type.",
    ),
    analogy: "Pessimistic is reserving a meeting room first. Optimistic is booking nothing and checking nobody else took it when you arrive.",
    examples: [
      {
        title: "Optimistic update with a version column",
        language: "sql",
        code: `UPDATE documents
SET body = 'new text', version = version + 1
WHERE id = 7 AND version = 3;`,
        explanation: "If another user already saved, version is no longer 3, zero rows update, and your code knows there was a conflict.",
      },
    ],
    howItWorks: md("Optimistic: read the row with its version, edit, then update with a version check and increment. Check the affected row count. Pessimistic: lock at read time, change, commit, which releases the lock."),
    whyItExists: "Two users editing the same record would silently overwrite each other. Both methods prevent lost updates.",
    whenToUse: "Optimistic for low-conflict, long-lived edits. Pessimistic for high-conflict, short operations like stock decrements.",
    whenNotToUse: "Do not use pessimistic locks across user think time. Do not use optimistic where conflicts are constant and retries would pile up.",
    commonMistakes: [
      "Not checking the affected row count after the optimistic update.",
      "Holding pessimistic locks while waiting for a user.",
      "Forgetting to increment the version.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Explain which approach you would use for a wiki page edit and which for a ticket stock counter, and why." },
      { difficulty: "Medium", prompt: "Implement the version-check update in code and simulate two users saving the same document, showing the second one is rejected." },
    ],
    interviewQuestions: [
      { question: "Optimistic vs pessimistic locking?", answer: "Pessimistic locks up front and makes others wait. Optimistic checks a version at write time and retries on conflict." },
      { question: "How do you detect an optimistic conflict?", answer: "The UPDATE with the version condition affects zero rows." },
    ],
    relatedTopics: ["locks-and-deadlocks", "isolation-levels"],
    keywords: ["optimistic locking", "version column", "FOR UPDATE", "lost update"],
  },
  {
    id: "database-migrations",
    title: "Database migrations",
    level: "beginner",
    description: "Phase 3 (Databases): versioned scripts that change a schema safely and repeatably.",
    explanation: md(
      "A **migration** is a small, numbered script that changes the schema, such as adding a column. A tool applies them in order and records which have run.",
      "- Commit migrations with the code so every environment ends up the same.\n- Never edit a migration that has already been applied. Add a new one.\n- For live systems use **expand and contract**: add the new thing, move traffic and data, then remove the old thing in a later release.",
    ),
    analogy: "It is a recipe revision log: each numbered step says exactly how to turn the old kitchen into the new one.",
    examples: [
      {
        title: "A safe, two-step column change",
        language: "sql",
        code: `ALTER TABLE customers ADD COLUMN phone TEXT;

CREATE INDEX CONCURRENTLY customers_phone_idx ON customers (phone);`,
        explanation: "Adding a nullable column is quick. CONCURRENTLY builds the index without blocking writes (run it outside a transaction block).",
      },
    ],
    howItWorks: md("The tool keeps a table of applied migration names. On deploy it runs any new ones in order. Some changes, like adding a NOT NULL column with a default on old versions or changing a type, can lock a big table, so plan them carefully."),
    whyItExists: "Schemas must evolve with the code, and manual changes drift between environments.",
    whenToUse: "For every schema change in every environment, including local development.",
    whenNotToUse: "Do not hand-run SQL in production outside the migration flow.",
    commonMistakes: [
      "Editing an old migration that already ran elsewhere.",
      "Dropping a column in the same release that stops using it, breaking old app copies still running.",
      "Running a long locking change on a big table during busy hours.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write two numbered migration files: create a table, then add a column. Write the matching rollback for each." },
      { difficulty: "Medium", prompt: "Plan an expand and contract rename of a column across three releases and list what each release deploys." },
    ],
    interviewQuestions: [
      { question: "What is expand and contract?", answer: "Add the new schema alongside the old, move code and data over, then remove the old schema later. It avoids downtime." },
      { question: "Why never edit an applied migration?", answer: "Other environments already ran the old version, so their schemas would differ. Add a new migration instead." },
    ],
    relatedTopics: ["database-backups-and-recovery", "tables-constraints-and-relationships"],
    keywords: ["migrations", "schema change", "expand and contract", "zero downtime"],
  },
  {
    id: "connection-pooling",
    title: "Connection pooling",
    level: "beginner",
    description: "Phase 3 (Databases): reusing a limited set of database connections instead of opening one per request.",
    explanation: md(
      "Opening a database connection is slow, and each PostgreSQL connection uses real memory. A **connection pool** keeps a small set of open connections and lends them out.",
      "- The app **borrows** a connection, runs queries, and **returns** it.\n- Pool size is small, often tens, not thousands.\n- With many app servers, an external pooler such as **PgBouncer** keeps total connections under the database limit.\n- Always release connections, even on errors.",
    ),
    analogy: "It is a bike-share dock: a few bikes serve many riders, as long as people bring them back.",
    examples: [
      {
        title: "Using a pool (node-postgres)",
        language: "javascript",
        code: `import pg from "pg";
const pool = new pg.Pool({ max: 10 });

const client = await pool.connect();
try {
  const result = await client.query("SELECT now()");
  console.log(result.rows[0]);
} finally {
  client.release();
}`,
        explanation: "The finally block returns the connection even if the query throws.",
      },
    ],
    howItWorks: md("The pool opens connections on demand up to a maximum. When all are busy, new requests wait in line. Idle connections are reused or closed after a timeout."),
    whyItExists: "Without pooling, traffic spikes open hundreds of connections and the database runs out of memory or hits its connection limit.",
    whenToUse: "Always, in any service that talks to a database.",
    whenNotToUse: "Do not use a huge pool hoping for more speed. More connections often make the database slower.",
    commonMistakes: [
      "Forgetting to release connections, which leaks the pool dry.",
      "Setting the pool size so that all app servers together exceed the database limit.",
      "Holding a connection while waiting on a slow external call.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Compute the max pool size per app server if the database allows 100 connections and you run 5 servers, leaving a safety margin." },
      { difficulty: "Medium", prompt: "Write a loop with a pool of 2 that runs 10 slow queries and observe them queue. Then deliberately skip release and see the program hang." },
    ],
    interviewQuestions: [
      { question: "Why pool connections?", answer: "Connecting is costly and the database can only handle a limited number, so reusing a small set is faster and safer." },
      { question: "What happens when the pool is exhausted?", answer: "New requests wait for a free connection and may time out, which is often caused by leaked connections." },
    ],
    relatedTopics: ["postgresql-architecture", "transactions"],
    keywords: ["connection pool", "PgBouncer", "max connections", "leak"],
  },
  {
    id: "redis-fundamentals",
    title: "Redis fundamentals",
    level: "beginner",
    description: "Phase 3 (Databases): an in-memory data store used for caching, counters, queues and fast shared state.",
    explanation: md(
      "**Redis** is a very fast **in-memory** key-value store. Values can be strings, hashes, lists, sets and sorted sets.",
      "- Keys can **expire** automatically with a TTL (time to live).\n- Commands are **atomic**, so counters like `INCR` are safe across many servers.\n- Common uses: caching, sessions, rate limiting, job queues, pub/sub messaging.\n- Data lives in memory, so size is limited and persistence is optional.",
    ),
    analogy: "It is a whiteboard next to your desk: much faster to read than going to the filing cabinet, but smaller and easier to wipe.",
    examples: [
      {
        title: "Counter with expiry",
        language: "bash",
        code: `redis-cli SET greeting "hello" EX 60
redis-cli GET greeting
redis-cli INCR page:views
redis-cli EXPIRE page:views 3600
redis-cli TTL greeting`,
        explanation: "SET with EX stores a value for 60 seconds. INCR atomically adds one and EXPIRE limits the counter's life.",
      },
    ],
    howItWorks: md("Redis keeps data in RAM and handles commands one at a time on a single main thread, which is why each command is atomic. It can save snapshots or append to a log on disk if you want persistence."),
    whyItExists: "Databases are too slow for data read thousands of times per second, like sessions and rate counters.",
    whenToUse: "For caches, short-lived state, counters, queues and sharing state between servers.",
    whenNotToUse: "Do not use it as your only copy of important data unless you accept the persistence limits.",
    commonMistakes: [
      "Storing data without a TTL and filling memory.",
      "Treating Redis as a durable primary database.",
      "Using the KEYS command in production, which blocks the server on big datasets.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Start Redis locally, set a key with a 30 second expiry and watch TTL count down." },
      { difficulty: "Medium", prompt: "Implement a per-user rate limit of 5 requests per minute using INCR and EXPIRE." },
    ],
    interviewQuestions: [
      { question: "Why is Redis fast?", answer: "It keeps data in memory and uses simple data structures, with a single-threaded command loop that avoids locking." },
      { question: "Why are INCR counters safe across servers?", answer: "Each command runs atomically on the Redis server, so concurrent increments cannot overwrite each other." },
    ],
    relatedTopics: ["caching-strategies", "rate-limiting"],
    keywords: ["Redis", "in-memory", "TTL", "key-value"],
  },
  {
    id: "caching-strategies",
    title: "Caching strategies",
    level: "beginner",
    description: "Phase 3 (Databases): keeping copies of hot data nearby to speed up reads, and keeping them fresh.",
    explanation: md(
      "A **cache** stores a copy of data that is slow to get. The main patterns are:",
      "- **Cache-aside**: the app checks the cache first. On a miss it reads the database, stores the result in the cache and returns it. Most common.\n- **Write-through**: writes go to the cache and database together.\n- **Write-behind**: writes go to the cache and are saved to the database later. Faster, riskier.",
      "The hard part is **invalidation**: removing or updating stale entries. Use a **TTL** and delete the key when the data changes.",
    ),
    analogy: "It is keeping your most-used tools on the workbench instead of walking to the shed each time.",
    examples: [
      {
        title: "Cache-aside",
        language: "javascript",
        code: `const cache = new Map();
async function getUser(id, loadFromDb) {
  const hit = cache.get(id);
  if (hit && hit.expires > Date.now()) return hit.value;
  const value = await loadFromDb(id);
  cache.set(id, { value, expires: Date.now() + 60_000 });
  return value;
}
function invalidateUser(id) {
  cache.delete(id);
}`,
        explanation: "Reads use the cache for 60 seconds. Updating a user calls invalidateUser so the next read is fresh.",
      },
    ],
    howItWorks: md("On a read, look in the cache. A hit returns instantly. A miss loads from the source and fills the cache. Entries expire by TTL, and writers delete or update the key. When memory is full the cache evicts the least recently used items."),
    whyItExists: "Reads from memory are far faster and cheaper than repeated database queries for the same data.",
    whenToUse: "For read-heavy data that changes rarely and can be briefly stale.",
    whenNotToUse: "For data that must always be exact, like account balances, or data that is rarely read twice.",
    commonMistakes: [
      "Caching without any invalidation or TTL, serving stale data forever.",
      "Cache stampede: many requests reload an expired hot key at once.",
      "Caching per-user data under a shared key and leaking it between users.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List three kinds of data in an online shop and say whether each is safe to cache and for how long." },
      { difficulty: "Medium", prompt: "Add a hit and miss counter to the cache-aside example and report the hit rate for a loop of 100 reads over 10 keys." },
    ],
    interviewQuestions: [
      { question: "What is cache-aside?", answer: "The app checks the cache, and on a miss loads from the database and stores the result in the cache." },
      { question: "Why is invalidation hard?", answer: "Every code path that changes the data must also clear or update the cached copy, and any miss serves stale data." },
    ],
    relatedTopics: ["redis-fundamentals", "database-backups-and-recovery"],
    keywords: ["cache", "cache-aside", "TTL", "invalidation"],
  },
  {
    id: "database-backups-and-recovery",
    title: "Database backups and recovery",
    level: "beginner",
    description: "Phase 3 (Databases): saving copies of data and proving you can restore them.",
    explanation: md(
      "A backup is only useful if you can **restore** it. Two key numbers guide the plan: **RPO** (how much data you can afford to lose) and **RTO** (how long you can afford to be down).",
      "- **Logical backup** (`pg_dump`): SQL or archive of the data. Portable, slower on big databases.\n- **Physical backup**: copy of data files plus WAL.\n- **Point-in-time recovery (PITR)**: restore a base backup and replay the WAL to a chosen moment, such as just before a bad delete.\n- **Replicas** help availability but are **not** backups, because bad deletes copy to them too.",
    ),
    analogy: "A backup is a spare house key: it only counts if you have tested that it opens the door.",
    examples: [
      {
        title: "Backup and restore test",
        language: "bash",
        code: `pg_dump --format=custom --file=shop.dump shop
createdb shop_restore_test
pg_restore --dbname=shop_restore_test shop.dump
psql shop_restore_test -c "SELECT count(*) FROM orders"`,
        explanation: "Dump the database, restore it into a fresh one, and check the data is there.",
      },
    ],
    howItWorks: md("Take regular base backups and keep the WAL files. To recover, restore the latest base backup and replay the WAL up to the target time. Store backups in a different place than the database."),
    whyItExists: "Hardware fails, people delete the wrong rows and attacks happen. Backups are the last line of defence.",
    whenToUse: "On every production database from day one, with restores tested on a schedule.",
    whenNotToUse: "Do not rely on backups alone for high availability. Use replicas for failover too.",
    commonMistakes: [
      "Never testing a restore.",
      "Storing backups on the same server or account as the database.",
      "Treating replication as a backup.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Define an RPO and RTO for a customer's order database and say what they imply for backup frequency." },
      { difficulty: "Medium", prompt: "Run the backup and restore commands on a local database, then compare row counts in both." },
    ],
    interviewQuestions: [
      { question: "What are RPO and RTO?", answer: "RPO is the most data you can lose, measured in time. RTO is the longest outage you can accept." },
      { question: "Why is a replica not a backup?", answer: "It copies every change, including mistakes and deletes, so it cannot bring back lost data." },
    ],
    relatedTopics: ["postgresql-architecture", "database-migrations"],
    keywords: ["backup", "restore", "PITR", "RPO", "RTO"],
  },
];
