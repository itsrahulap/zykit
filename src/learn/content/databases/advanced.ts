import type { Topic } from "../../types/content";

export const databasesAdvancedTopics: Topic[] = [
  {
    id: "database-migrations",
    title: "Database Migrations",
    level: "advanced",
    description: "Small, versioned scripts that change a schema over time, so every environment gets the same structure in the same order.",
    explanation: `
A live app's schema keeps changing: new columns, new tables, renames.
Doing this by hand (logging into production and typing \`ALTER TABLE\`) is
risky. It's easy to forget a step, apply changes in the wrong order, or
let your development database drift from production.

A **migration** is a small script describing one schema change, like "add
a \`phone_number\` column to \`users\`." It's saved as a file, checked into
version control with your code, and numbered or timestamped so migrations
always run in a known order. A migration tool tracks which migrations a
database has already applied, so it only runs the new ones.
    `.trim(),
    analogy:
      "Editing a live schema by hand is like renovating a house without writing down what you changed; nobody can reproduce it. Migrations are numbered blueprints: 1 adds the garage, 2 adds a window. Any house (your laptop, staging, production) built from them in order ends up identical.",
    examples: [
      {
        title: "A migration file adding a column",
        code: `-- migrations/0007_add_phone_number_to_users.sql

ALTER TABLE users
ADD COLUMN phone_number TEXT;`,
        language: "sql",
        explanation: "One file, one schema change. The filename encodes the order (0007), so the tool runs it after 0006 and before 0008.",
        walkthrough: [
          { code: "-- migrations/0007_add_phone_number_to_users.sql", explanation: "The filename records the order and intent: migration number 7." },
          { code: "ALTER TABLE users", explanation: "Changes the existing users table." },
          { code: "ADD COLUMN phone_number TEXT;", explanation: "The one change this migration makes: a new column." },
        ],
      },
      {
        title: "A migration with an explicit rollback (using an ORM's migration tool, conceptually)",
        code: `// migrations/0008_create_reviews_table.js
exports.up = function (schema) {
  schema.createTable("reviews", (t) => {
    t.integer("id").primaryKey();
    t.integer("product_id").references("products.id");
    t.text("body");
  });
};

exports.down = function (schema) {
  schema.dropTable("reviews");
};`,
        explanation: "Many migration tools pair each change (up) with its exact opposite (down), so a migration can be cleanly rolled back.",
      },
      {
        title: "The same idea with Alembic (SQLAlchemy's migration tool)",
        code: `# migrations/versions/a1b2c3_add_phone_number.py

def upgrade():
    op.add_column("users", sa.Column("phone_number", sa.String()))

def downgrade():
    op.drop_column("users", "phone_number")`,
        language: "python",
        explanation: "Alembic is the migration tool most often paired with SQLAlchemy/FastAPI. upgrade() and downgrade() are the same up/down pair as the JavaScript example, in Python. Running `alembic upgrade head` applies every migration not yet recorded, in order.",
      },
    ],
    howItWorks: `
A migration tool keeps a small table in the database (often called
\`schema_migrations\`) listing which migration files have run. Each time
you run the tool, it compares that list with the files that exist and
applies only the missing ones, in order.

Because migrations are files in version control, every developer and
every environment (development, staging, production) runs the same
sequence and gets an identical schema, instead of drifting apart through
manual changes.
    `.trim(),
    whyItExists: `
Manual schema changes only work for one person on one database. Once
there are several developers, several environments, or schema changes
that must ship with code, changes need to be recorded, ordered, and
re-runnable. That's what migrations provide.
    `.trim(),
    whenToUse: `
Use migrations for nearly every schema change in any app with more than
one environment or contributor: adding columns, creating tables, changing
constraints, backfilling data as part of a schema change.
    `.trim(),
    whenNotToUse: `
For a throwaway local prototype with one developer and no shared
environments, formal migration files may not be worth it yet. Adopt them
as soon as the project is shared or deployed anywhere.
    `.trim(),
    commonMistakes: [
      "Editing a migration that's already been applied elsewhere instead of writing a new one. Environments that ran the old version fall out of sync.",
      "Changing the production schema directly to 'fix it quickly,' bypassing migrations and drifting from what the migration history says.",
      "Changing both schema and large amounts of data in one long-running migration, which can lock the table for a long time in production.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a migration that adds a boolean is_active column, defaulting to true, to a users table." },
      { difficulty: "Medium", prompt: "Write a migration that creates a tags table and a join table linking tags to posts (many-to-many)." },
      { difficulty: "Hard", prompt: "Explain why editing an already-applied migration, instead of writing a new one, can make a team's databases drift out of sync." },
    ],
    interviewQuestions: [
      { question: "What is a database migration?", answer: "A versioned script describing one schema change, saved as a file and run in a known order, so it applies the same way in every environment." },
      { question: "What do the `up` (or `upgrade`) and `down` (or `downgrade`) parts of a migration represent?", answer: "`up`/`upgrade` applies the change. `down`/`downgrade` should be its exact opposite, so the same file can apply the change and cleanly undo it." },
      { question: "How does a migration tool decide which migrations still need to run, and in what order?", answer: "It keeps a table in the database (often `schema_migrations`) listing applied migrations, compares it with the files that exist, and runs only the unapplied ones in filename order." },
      { question: "Why shouldn't you edit an already-applied migration file instead of writing a new one?", answer: "Environments that already ran the original never see the edit, so their schema silently drifts from any environment that runs the edited file fresh." },
      { question: "Describe the 'expand-contract' pattern for renaming a column without downtime.", answer: "*Expand*: add the new column (nullable), have the app write to both old and new columns, and backfill existing rows. Once every app instance reads the new column, *contract*: drop the old column in a later, separate migration." },
      { question: "Why can adding a `NOT NULL` column with no default be riskier than adding a nullable one?", answer: "Every existing row needs a value the instant the constraint applies. With no default there's nothing to put there, so the statement is rejected (or, where the engine must backfill every row, it can hold a long lock while rewriting the table). A nullable column just stores `NULL` for existing rows." },
      { question: "Why does a plain `CREATE INDEX` risk blocking writes on a large production table, and what's Postgres's alternative?", answer: "A normal index build takes a lock that blocks writes for the whole build. `CREATE INDEX CONCURRENTLY` avoids that exclusive lock, but takes longer and needs two passes over the table." },
      { question: "What's the risk of applying an autogenerated migration without reviewing it first?", answer: "Autogeneration diffs the ORM's models against the database and guesses the change. It can miss things it can't detect or generate something unsafe at production scale. Always review the generated SQL before running it." },
    ],
    prerequisites: ["orms"],
    relatedTopics: ["orms", "normalization"],
    keywords: ["migration", "schema change", "version control", "schema_migrations"],
  },
  {
    id: "query-optimization",
    title: "Query Optimization",
    level: "advanced",
    description: "Read the database's plan for a query to find out why it's slow and how to speed it up.",
    explanation: `
Guessing why a query is slow rarely works. You need to see what the
database is doing. Most databases explain their plan before (or while)
running a query, usually with an \`EXPLAIN\` command. It shows whether
they scan every row, whether they use an index, and the estimated cost of
each step.

**Query optimization** means reading that plan, spotting the expensive
parts (often a full table scan where an index would help, or a badly
ordered join), and fixing them. Usually that's adding an index, rewriting
the query, or sometimes restructuring the schema.
    `.trim(),
    analogy:
      "EXPLAIN is like asking a delivery driver for their route before they leave. If they say 'I'll drive past every house in the city checking addresses,' you know why it's slow, and you can hand them a map (an index).",
    examples: [
      {
        title: "Reading a query plan",
        code: `EXPLAIN SELECT * FROM orders WHERE customer_email = 'amara@example.com';

-- Output might show:
-- Seq Scan on orders  (cost=0.00..18334.00 rows=1 width=72)
--   Filter: (customer_email = 'amara@example.com'::text)`,
        language: "sql",
        explanation: "'Seq Scan' means a sequential (full table) scan: the database checks every row. On a large table, that's the part to fix.",
        walkthrough: [
          { code: "EXPLAIN SELECT * FROM orders WHERE customer_email = 'amara@example.com';", explanation: "Asks the database how it would run this query, without necessarily running it." },
          { code: "Seq Scan on orders  (cost=0.00..18334.00 rows=1 width=72)", explanation: "The plan is to scan the whole orders table. The estimated cost (18334) is high for finding one row." },
          { code: "Filter: (customer_email = 'amara@example.com'::text)", explanation: "It checks this condition against every row it scans." },
        ],
      },
      {
        title: "After adding an index",
        code: `CREATE INDEX idx_orders_customer_email ON orders (customer_email);

EXPLAIN SELECT * FROM orders WHERE customer_email = 'amara@example.com';

-- Output might now show:
-- Index Scan using idx_orders_customer_email on orders
--   (cost=0.42..8.44 rows=1 width=72)`,
        language: "sql",
        explanation: "With the index, the plan switches to an 'Index Scan' at a far lower estimated cost. The database jumps to matching rows instead of checking every one.",
      },
    ],
    howItWorks: `
Before running a query, the **query planner** considers several ways to
run it (scan the whole table, use this or that index, join in one order or
another). It estimates each one's cost and picks the cheapest, using
statistics it keeps about the data (like row counts, or how many distinct
values a column has).

\`EXPLAIN\` shows the chosen plan. \`EXPLAIN ANALYZE\` also runs the query and
shows the real measured cost. Common fixes:

- add a missing index
- rewrite the query to avoid something that blocks index use (like
wrapping an indexed column in a function)
- restructure an inefficient join
    `.trim(),
    whyItExists: `
The planner is sophisticated but works from statistics and heuristics. It
can choose badly, or a query can be written so it can't use an index it
otherwise would. Seeing the actual plan turns "this query is slow" from
guesswork into an evidence-based problem you can solve.
    `.trim(),
    whenToUse: `
Optimize when a query is measurably slow, or before shipping a new query
against a table you expect to grow. Checking the plan early can catch a
missing index before it hits production.
    `.trim(),
    whenNotToUse: `
Don't optimize a query that's already fast and touches little data;
premature optimization adds complexity for nothing. Focus on queries
measured to be slow or that run very often.
    `.trim(),
    commonMistakes: [
      "Adding an index without checking that the planner uses it. Sometimes the fix is rewriting the query, not adding an index.",
      "Optimizing on a guess instead of reading the EXPLAIN output, and fixing the wrong thing.",
      "Testing only on a small local database, where a full table scan is fast enough to hide a problem that appears at production scale.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Explain what a 'Seq Scan' in a query plan tells you about how the database runs that query." },
      { difficulty: "Medium", prompt: "A slow query filters on an unindexed column. Describe the steps you'd take to diagnose and fix it." },
      { difficulty: "Hard", prompt: "Explain why wrapping an indexed column in a function in a WHERE clause (e.g. LOWER(email) = ...) can stop the database using that column's index." },
    ],
    interviewQuestions: [
      { question: "What does the `EXPLAIN` command show you?", answer: "The plan the database will use for a query: whether it scans the whole table or uses an index, the order it joins tables, and the estimated cost of each step." },
      { question: "What's the difference between `EXPLAIN` and `EXPLAIN ANALYZE`?", answer: "`EXPLAIN` shows the plan and estimated costs without running the query. `EXPLAIN ANALYZE` runs it and adds the real row counts and timings." },
      { question: "What's the difference between a `Seq Scan` and an `Index Scan` in a query plan?", answer: "A `Seq Scan` reads every row in order and checks each one. An `Index Scan` uses an index to jump straight to matching rows and skips the rest." },
      { question: "Why might the planner choose a `Seq Scan` even when an index exists on the filtered column?", answer: "If the table is small, or the filter matches a large share of rows, scanning directly can be cheaper than many random-access index lookups. An index only pays off when it narrows the result a lot." },
      { question: "Why does wrapping an indexed column in a function (e.g. `LOWER(email) = ...`) typically prevent the planner from using an index on that column?", answer: "A standard index stores raw column values, not function results. The planner can't match `LOWER(email)` against an index on plain `email`, so it checks every row." },
      { question: "At a high level, what's the difference between a nested loop join, a hash join, and a merge join?", answer: "Nested loop: for each row of one input, look up matches in the other (cheap when one side is small or well-indexed). Hash join: build an in-memory hash table from one side and probe it with the other (good for larger unsorted inputs). Merge join: walk both inputs together in sorted order (good when both are already sorted on the join key)." },
      { question: "Why might adding an index make a table's writes slower, and how is that a tradeoff against faster reads?", answer: "Every insert, update, or delete must also update each index, so more indexes mean more work per write. Indexes trade some write throughput for faster reads on the columns they cover." },
      { question: "What happens to query plans if a table's statistics are stale, for example right after a large bulk load, and how do you fix it?", answer: "The planner keeps costing plans from old row counts and distributions, and may pick a plan wrong for the table's new size or shape. Run `ANALYZE` (many databases also do this automatically on a schedule) to refresh the statistics." },
    ],
    prerequisites: ["indexes", "joins"],
    relatedTopics: ["indexes", "joins", "connection-pooling"],
    keywords: ["EXPLAIN", "query plan", "query optimization", "seq scan", "index scan"],
  },
  {
    id: "connection-pooling",
    title: "Connection Pooling",
    level: "advanced",
    description: "Keep a small set of open database connections to reuse, instead of opening a new one for every request.",
    explanation: `
Opening a database connection isn't free. It needs a network handshake,
authentication, and setup on both sides, often tens of milliseconds. If a
web server opens and closes a connection for every request, it pays that
cost over and over. A traffic burst can also open so many connections that
the database is overwhelmed (every database has a hard limit on
simultaneous connections).

**Connection pooling** keeps a fixed-size set of open connections, a
**pool**, ready to go. Your code borrows a connection, uses it, and
returns it to the pool, instead of opening and closing a new one each
time.
    `.trim(),
    analogy:
      "A new connection per request is like renting a brand-new car (paperwork and all) for each errand, then scrapping it. A pool is a car-sharing fleet already fueled and ready: check one out, use it, return it for the next person.",
    examples: [
      {
        title: "Without pooling — a new connection per request",
        code: `// Conceptual, not real code:
app.get("/user/:id", async (req, res) => {
  const connection = await openNewDatabaseConnection(); // slow, every time
  const user = await connection.query("SELECT * FROM users WHERE id = $1", [req.params.id]);
  await connection.close();
  res.json(user);
});`,
        explanation: "Every request pays the full cost of opening and closing a connection, even under heavy traffic.",
      },
      {
        title: "With a connection pool",
        code: `const pool = createConnectionPool({ min: 2, max: 10 });

app.get("/user/:id", async (req, res) => {
  const connection = await pool.acquire(); // reuses an existing connection
  try {
    const user = await connection.query("SELECT * FROM users WHERE id = $1", [req.params.id]);
    res.json(user);
  } finally {
    pool.release(connection); // returns it for the next request to use
  }
});`,
        explanation: "The pool keeps 2 to 10 connections open. Each request borrows one, uses it, and gives it back, with no repeated setup cost.",
        walkthrough: [
          { code: "const pool = createConnectionPool({ min: 2, max: 10 });", explanation: "Keeps at least 2 connections open and never more than 10." },
          { code: "const connection = await pool.acquire();", explanation: "Borrows an open connection (or opens a new one if none are free and the pool is under its max)." },
          { code: "const user = await connection.query(...)", explanation: "Runs the query on the borrowed connection, like any direct connection." },
          { code: "pool.release(connection);", explanation: "Returns the connection instead of closing it, so the next request can reuse it right away." },
        ],
      },
    ],
    howItWorks: `
The pool keeps between a configured minimum and maximum number of open
connections. When code borrows one, the pool hands over an idle
connection, or opens a new one if none are free and it's under the max.
If it's at the max and all are busy, the request waits until one is
returned. When done, code "releases" the connection back to the pool
instead of closing it.

This caps how many connections the database sees at once (protecting it
from overload) and avoids paying setup cost for every unit of work.
    `.trim(),
    whyItExists: `
Databases limit simultaneous connections, and opening one is relatively
expensive. Without pooling, an app under real traffic either pays the
setup cost constantly or risks hitting the connection limit in a spike,
so new requests fail outright.
    `.trim(),
    whenToUse: `
Use pooling in almost any app server that talks to a database and handles
more than one request at a time. It's standard in production web apps,
and most drivers and ORMs build it in or support it.
    `.trim(),
    whenNotToUse: `
A short-lived script that opens one connection, does its work, and exits
doesn't need a pool. Pooling pays off under repeated, concurrent access.
    `.trim(),
    commonMistakes: [
      "Forgetting to release a borrowed connection. The pool eventually runs dry and every later request waits forever.",
      "Setting the pool's max above the database's connection limit, especially with many app instances that each have their own pool.",
      "Thinking pooling makes queries faster. It removes connection setup overhead; a slow query stays slow.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "In your own words, explain why opening a new database connection for every web request is wasteful." },
      { difficulty: "Medium", prompt: "Describe what happens to a database if 500 app server instances each open their own pool with a max of 20 connections." },
      { difficulty: "Hard", prompt: "Describe a bug where forgetting to release a connection eventually makes every request hang." },
    ],
    interviewQuestions: [
      { question: "What problem does connection pooling solve?", answer: "It avoids opening and closing a connection for every request, and caps how many simultaneous connections the database must handle." },
      { question: "What happens when all connections in a pool are in use and a new request needs one?", answer: "The request waits until a connection is released, or, if the pool is under its max, a new connection is opened for it." },
      { question: "Why can't you just set a connection pool's maximum size arbitrarily high?", answer: "The database has a hard limit on simultaneous connections. Exceeding it, especially with many app instances each running a pool, can overwhelm it or make it reject connections." },
      { question: "What's a common cause of pool exhaustion that isn't simply too much traffic?", answer: "Code that borrows a connection and never releases it: a bug, an unhandled exception that skips the release, or a missing `finally` block. It quietly shrinks the pool's usable capacity over time." },
      { question: "What's a commonly cited starting guideline for sizing a connection pool, and why is 'bigger is always better' wrong?", answer: "A common rule of thumb sizes the pool relative to the database's CPU cores; small pools on roughly that order tend to perform best. Past a point, more connections just compete for the same CPU and I/O, so throughput flattens or drops." },
      { question: "What's the difference between a connection pool built into the application/ORM and an external pooler like PgBouncer running as its own service?", answer: "A client-side pool is per app instance, so its `max` multiplies by the number of instances. An external pooler is one shared layer in front of the database, letting many app-side connections share far fewer real database connections." },
      { question: "Scenario: a service acquires one connection from a pool sized to 1, then tries to acquire a second connection before releasing the first. What happens?", answer: "The second `acquire()` waits forever, because the only connection is the one this request already holds. It's a classic pool self-deadlock: the pool is too small for code that needs two connections at once." },
      { question: "Why should you generally avoid holding a pooled connection open across a slow, non-database operation in the middle of a request (e.g. an external HTTP call)?", answer: "The connection sits idle but checked out for the whole slow operation, unavailable to every other request. A scarce shared resource is tied up for work unrelated to the database." },
    ],
    prerequisites: ["transactions-and-acid"],
    relatedTopics: ["transactions-and-acid", "query-optimization"],
    keywords: ["connection pool", "database connections", "concurrency", "resource limits"],
  },
  {
    id: "nosql-data-modeling",
    title: "NoSQL Data Modeling",
    level: "advanced",
    description: "Shape documents around how they'll be read, often embedding related data instead of splitting it across tables.",
    explanation: `
Relational design (normalization) starts from the data's structure and
removes duplication, relying on joins to reassemble it. **Document
databases** (like MongoDB) flip this. There's no cheap, universal join
across collections, so you shape each document around how it will be read.
It's normal, even encouraged, to **embed** related data inside one
document instead of **referencing** a separate one.

The key question: is this related data usually read with its parent?

- If yes, embed it (nest it in the same document) to avoid extra lookups.
- If it's large, changes independently, or is shared by many parents,
reference it (store just an id, like a foreign key).
    `.trim(),
    analogy:
      "A normalized schema is a filing cabinet where each fact lives in one folder, and you cross-reference folders for the full picture. A document database hands someone a ready-made packet with everything stapled together: faster to hand over, but if a stapled-in fact changes, you may have to redo several packets.",
    examples: [
      {
        title: "Embedding — a blog post with its comments",
        code: `// A single document in a "posts" collection
{
  "_id": "post_123",
  "title": "Why We Chose Postgres",
  "body": "...",
  "comments": [
    { "author": "Kenji", "text": "Great write-up!" },
    { "author": "Priya", "text": "Curious about your indexing strategy." }
  ]
}`,
        explanation: "Comments are almost always read with their post and rarely queried alone, so embedding them avoids a second lookup.",
        walkthrough: [
          { code: '"_id": "post_123",', explanation: "The document's unique id, like a primary key." },
          { code: '"title": "Why We Chose Postgres",', explanation: "A regular top-level field." },
          { code: '"comments": [', explanation: "Comments are nested inside the post as an array." },
          { code: '{ "author": "Kenji", "text": "Great write-up!" }', explanation: "Each comment is embedded inline, not stored in a separate collection referenced by id." },
        ],
      },
      {
        title: "Referencing — a post and its author",
        code: `// posts collection
{ "_id": "post_123", "title": "Why We Chose Postgres", "author_id": "user_45" }

// users collection
{ "_id": "user_45", "name": "Amara Musa", "bio": "Backend engineer..." }`,
        explanation: "An author is shared by many posts and has a full profile that changes on its own schedule. Referencing by id, instead of embedding the user into every post, avoids duplicating and re-syncing the profile everywhere.",
      },
    ],
    howItWorks: `
Document databases usually can't join across collections efficiently the
way relational databases can. Fetching a document cheaply returns only its
own fields. Embedded data comes along for free; referenced data needs a
follow-up query (or, in some databases, a more limited join-like
operation).

So modeling weighs that against the cost of duplication. Embedding trades
some duplicated, harder-to-update data for fewer, faster reads.
Referencing trades an extra lookup for a single source of truth, closer to
a normalized relational table.
    `.trim(),
    whyItExists: `
Some data is almost always "read all together" (a post and its comments,
a cart and its line items). Forcing it into a fully normalized,
multi-table design adds join overhead to avoid duplication that may barely
matter if the embedded data rarely changes on its own. Document modeling
lets the data's shape follow how it's actually read.
    `.trim(),
    whenToUse: `
Embed related data when it's almost always read with its parent, doesn't
grow without limit, and is rarely queried or updated on its own: comments
on a post, line items on an order, an address on a profile. Reference by
id when the data is large, shared by many parents, updated independently,
or often queried on its own.
    `.trim(),
    whenNotToUse: `
Don't embed data that grows without limit (like comments on a very
popular post, which can bloat a document or hit size limits), or data that
must be updated across many parent documents at once. Those belong in a
separate, referenced collection.
    `.trim(),
    commonMistakes: [
      "Embedding a list that can grow forever (like comments on a viral post), until the document hits a size limit or loads slowly.",
      "Carrying relational normalization habits into a document database, ending up with too many references and losing the performance documents offer.",
      "Embedding data shared by many parents (like product details inside every order containing it), then updating it in many places when it changes.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "For a shopping cart with line items, decide whether to embed the line items in the cart document or reference them, and explain why." },
      { difficulty: "Medium", prompt: "Design a document shape for a 'product review' in an e-commerce app, deciding whether the reviewer's profile should be embedded or referenced." },
      { difficulty: "Hard", prompt: "Describe a realistic case where embedding seemed convenient at first but caused problems as the app grew, and how you'd redesign it." },
    ],
    interviewQuestions: [
      { question: "What's the difference between embedding and referencing in document database design?", answer: "Embedding nests related data inside the parent document, so one read fetches both. Referencing stores just an id pointing to a separate document, which costs an extra lookup." },
      { question: "Why is NoSQL document modeling often described as designing around access patterns rather than around normalization?", answer: "Without cheap joins across collections, the right shape depends on how the data is read together, not on removing duplication as relational normalization does." },
      { question: "What's a risk of embedding an unbounded list inside a document?", answer: "The document keeps growing until it's slow to load or hits the database's maximum document size." },
      { question: "What's the 'extended reference' pattern, and what problem does it solve?", answer: "Storing a few duplicated fields (e.g. a customer's name) from a referenced document next to its id. Common reads then skip the extra lookup for fields that are needed constantly and rarely change." },
      { question: "How would you model a many-to-many relationship, like articles and tags, in a document database?", answer: "Store an array of tag ids (or names) on each article. You don't need arrays on both sides, only the direction you query from. A separate `tags` collection can hold tag details if needed." },
      { question: "Why can updating a single fact that's duplicated across many parent documents become expensive or error-prone?", answer: "Every document holding a copy must be found and updated, instead of changing one row in one place. Miss one and it silently goes stale." },
      { question: "What does 'atomic update' mean for a single document, and why does that favor embedding data you need to update consistently together?", answer: "Most document databases make an update to one document all-or-nothing. Data embedded in one document gets that guarantee for free. Updating two referenced documents consistently needs extra coordination (like a transaction) that isn't automatic." },
      { question: "Scenario: a social app embeds a `likes` array of user ids directly inside each post document. What happens as a post goes viral, and how would you redesign it?", answer: "The array grows without limit, so the post gets slower to load and update and may approach the document size limit. Move likes to a separate `likes` collection (one small document per like, referencing the post id) so the post stops growing." },
    ],
    prerequisites: ["normalization"],
    relatedTopics: ["normalization", "joins"],
    keywords: ["NoSQL", "document database", "embedding", "referencing", "MongoDB", "denormalization"],
  },
  {
    id: "window-functions",
    title: "Window Functions",
    level: "advanced",
    description: "Calculate across related rows, like a running total or a rank, without collapsing them as GROUP BY does.",
    explanation: `
Aggregation collapses rows into one summary per group: one row per
customer, one per category. Sometimes you want to keep every row but add a
value computed *from* its group: "each order plus the customer's running
total so far," or "each product's price plus its rank in its category."

A **window function** does this with \`OVER (...)\`, optionally using
\`PARTITION BY\` (which rows form a group) and \`ORDER BY\` (their order
within the group). Unlike \`GROUP BY\`, it doesn't merge rows. Every row
stays, with an extra computed column.
    `.trim(),
    analogy:
      "GROUP BY hands a customer one combined receipt total. A window function hands back every line item, each with a running total (or a rank against everything else they bought) printed on it. Nothing is merged away; each line just gains context.",
    examples: [
      {
        title: "Ranking within a partition",
        code: `SELECT name, category, price,
  RANK() OVER (PARTITION BY category ORDER BY price DESC) AS price_rank
FROM products;`,
        language: "sql",
        explanation: "Every product row is kept, and each also shows its price rank within its category, highest first.",
        walkthrough: [
          { code: "PARTITION BY category", explanation: "Defines the 'window' each rank is computed in. Counting restarts for each category instead of running across the whole table." },
          { code: "ORDER BY price DESC", explanation: "Sets the order RANK() counts through within each partition." },
          { code: "RANK() OVER (...)", explanation: "Computes the current row's rank in that partition and order, while still returning every product, not just the top one per category." },
        ],
      },
      {
        title: "A running total",
        code: `SELECT id, amount,
  SUM(amount) OVER (ORDER BY id) AS running_total
FROM payments;`,
        language: "sql",
        explanation: "Each row shows its amount plus the cumulative sum of every row up to and including it, in id order. No GROUP BY, no rows merged.",
      },
    ],
    howItWorks: `
For each output row, the database finds its "window": the rows that
belong with it (from \`PARTITION BY\`), in the order from \`ORDER BY\`. It
computes the function (\`RANK\`, \`SUM\`, \`ROW_NUMBER\`, \`LAG\`/\`LEAD\`, and
others) over that window.

The original row is still returned as-is, with the result as an extra
column. That's the core difference from \`GROUP BY\`, which discards the
individual rows and returns one row per group.
    `.trim(),
    whyItExists: `
Before window functions, "rank within category" or "running total" needed
a self-join or a correlated subquery per row. That's verbose and slow at
scale, because related rows are reprocessed for every output row instead
of computed in one pass.
    `.trim(),
    whenToUse: `
Use window functions for leaderboards and rankings, running totals or
moving averages, comparing a row with the previous or next one
(\`LAG\`/\`LEAD\`), and "top N rows per group" queries.
    `.trim(),
    whenNotToUse: `
If you want one summary row per group and don't need the individual rows,
plain \`GROUP BY\` is simpler and says exactly that.
    `.trim(),
    commonMistakes: [
      "Leaving out PARTITION BY, so the rank or total runs across the whole table instead of restarting per group.",
      "Mixing up RANK (gaps after ties), DENSE_RANK (no gaps after ties), and ROW_NUMBER (always unique and sequential, ties broken arbitrarily).",
      "Filtering on a window function's result in WHERE. That's not allowed, because WHERE runs before window functions are computed.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Use ROW_NUMBER() to number each customer's orders in the order they were placed." },
      { difficulty: "Medium", prompt: "Show each employee's salary with their salary rank within their department." },
      { difficulty: "Hard", prompt: "Explain why WHERE price_rank = 1 fails right after a window function that computes price_rank, and rewrite the query with a CTE so it works." },
    ],
    interviewQuestions: [
      { question: "What's the fundamental difference between GROUP BY and a window function?", answer: "GROUP BY collapses rows into one summary row per group. A window function keeps every row and still computes a value using the row's group as context." },
      { question: "What's the difference between RANK, DENSE_RANK, and ROW_NUMBER?", answer: "RANK leaves gaps after a tie (1, 1, 3), DENSE_RANK doesn't (1, 1, 2), and ROW_NUMBER always gives a unique sequential number, ties or not." },
      { question: "Why can't you filter directly on a window function's result in a WHERE clause?", answer: "WHERE runs before window functions, so the value doesn't exist yet. Compute it in a subquery or CTE and filter in the outer query." },
      { question: "What does PARTITION BY control, and what happens if you omit it entirely?", answer: "It sets which rows form one group for the calculation. Without it, the whole result is one partition, so the function runs across every row instead of restarting per group." },
      { question: "What does LAG() return for the very first row in its partition, by default, and why?", answer: "NULL. The first row has no previous row, and LAG returns NULL in that case unless you give a default." },
      { question: "What is a window function's 'frame', and how does it differ from its partition?", answer: "The partition is the whole group a row belongs to. The frame is the subset of rows *within* it (e.g. 'from the start to the current row') that the function computes over for that row. One partition has many frames as you move from row to row." },
      { question: "How would you get the top 2 highest-priced products per category using a window function?", answer: "Compute `ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC) AS rn` in a CTE or subquery, then filter the outer query with `WHERE rn <= 2`." },
      { question: "How does a window function's performance generally compare to an equivalent correlated subquery computing the same per-row value, and why?", answer: "A window function usually runs in one pass over partitioned, sorted data. A correlated subquery reruns its inner query for every outer row, usually doing far more repeated work." },
    ],
    prerequisites: ["aggregation", "subqueries-and-ctes"],
    relatedTopics: ["aggregation", "subqueries-and-ctes", "joins"],
    keywords: ["window function", "OVER", "PARTITION BY", "RANK", "ROW_NUMBER", "running total", "LAG", "LEAD"],
  },
  {
    id: "upsert-and-conflicts",
    title: "Upsert & Conflict Handling",
    level: "advanced",
    description: "Insert a row, or update it if it already exists, in one atomic statement.",
    explanation: `
Sometimes you don't know whether a row exists yet, like when syncing a
record from another system or incrementing a page-view counter that may
not have started. A \`SELECT\` to check, then an \`INSERT\` or \`UPDATE\`,
isn't safe. Two requests at once can both see "doesn't exist" and both
insert, causing a duplicate-key error or one update silently overwriting
the other.

An **upsert** (\`INSERT ... ON CONFLICT\` in Postgres, \`MERGE\` in standard
SQL and SQL Server) does the check and the write as one atomic operation,
removing that race.
    `.trim(),
    analogy:
      "It's a hotel desk that creates or updates a guest's reservation in one motion, instead of an agent looking the guest up, stepping away, and someone double-booking the room before the agent acts on what they saw.",
    examples: [
      {
        title: "Insert, or update the existing row on conflict",
        code: `INSERT INTO page_views (page_id, views)
VALUES ('home', 1)
ON CONFLICT (page_id)
DO UPDATE SET views = page_views.views + 1;`,
        language: "sql",
        explanation: "If no 'home' row exists, it's inserted with 1 view. If one exists, its views are incremented instead, atomically, with no gap for a race.",
        walkthrough: [
          { code: "INSERT INTO page_views (page_id, views) VALUES ('home', 1)", explanation: "Tries a normal insert, as if no row for this page_id existed." },
          { code: "ON CONFLICT (page_id)", explanation: "Names the unique constraint (on page_id) to watch. If the insert would break it, the fallback runs instead of an error." },
          { code: "DO UPDATE SET views = page_views.views + 1", explanation: "Updates the existing row. page_views.views means the value already in the table, not the attempted new row." },
        ],
      },
      {
        title: "Ignore instead of update",
        code: `INSERT INTO users (email, name)
VALUES ('a@example.com', 'Alice')
ON CONFLICT (email) DO NOTHING;`,
        language: "sql",
        explanation: "If a user with this email exists, the statement does nothing instead of erroring or overwriting. Useful for safe, repeatable deduplication.",
      },
    ],
    howItWorks: `
The database tries the insert. If it would break a unique constraint or
primary key named in \`ON CONFLICT\`, it runs the fallback (\`DO UPDATE\` or
\`DO NOTHING\`) on the existing row instead of raising an error, all as one
atomic operation.

Because it's atomic, no other transaction can slip a conflicting write in
between "check" and "write." A separate SELECT-then-INSERT in app code
can't guarantee that.
    `.trim(),
    whyItExists: `
It removes the race in "check, then act" logic in app code, and saves the
extra round trip of a SELECT before deciding to INSERT or UPDATE.
    `.trim(),
    whenToUse: `
Use an upsert when syncing external data that may already exist,
maintaining counters, building "create or update settings" endpoints, or
deduplicating on a unique column like email.
    `.trim(),
    whenNotToUse: `
When insert and update should trigger different app behavior (like a
"welcome" email only on real creation), an upsert hides which branch ran
unless you inspect what it returned. Separate insert and update logic can
be clearer.
    `.trim(),
    commonMistakes: [
      "Naming a column in ON CONFLICT that has no real unique constraint or primary key. Postgres needs an actual constraint to detect the conflict.",
      "Forgetting that DO UPDATE must use the table name (like page_views.views) to mean the existing row's value, not the attempted new one.",
      "Keeping SELECT-then-INSERT/UPDATE app logic where there's real concurrency, and hitting rare but real races an upsert would avoid.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write an upsert that inserts a product by sku, or increments its stock count if the sku exists." },
      { difficulty: "Medium", prompt: "Write an upsert with ON CONFLICT DO NOTHING that safely deduplicates email signups." },
      { difficulty: "Hard", prompt: "Step by step, show how two simultaneous requests using SELECT-then-INSERT (no upsert) could both succeed and create two rows despite an intended uniqueness rule." },
    ],
    interviewQuestions: [
      { question: "What problem does an upsert solve that a SELECT followed by INSERT or UPDATE doesn't?", answer: "It removes the race between checking whether a row exists and writing it, by making check-and-write one atomic operation." },
      { question: "What must the column(s) named in ON CONFLICT correspond to?", answer: "A real unique constraint or unique index on the table, not just columns that happen to be unique in practice." },
      { question: "What's the difference between ON CONFLICT DO NOTHING and DO UPDATE?", answer: "DO NOTHING silently skips the write on a conflict. DO UPDATE changes fields on the existing conflicting row." },
      { question: "Walk through how two concurrent SELECT-then-INSERT sequences can both 'see' no existing row and both attempt to insert.", answer: "Both run their SELECT at nearly the same moment, before either inserts, so both correctly see no row and both INSERT. The check was right when it ran but stale by the time of the write." },
      { question: "What is the `EXCLUDED` pseudo-table in Postgres's INSERT ... ON CONFLICT DO UPDATE, and what does it refer to?", answer: "The row proposed for insertion: the new values from VALUES that hit the conflict. DO UPDATE can use it to refer to the attempted new data, separate from the existing row." },
      { question: "How would you find out, after running an upsert, whether it actually inserted a new row or updated an existing one?", answer: "Add a RETURNING clause with something that differs between paths (like `xmax = 0` in Postgres, true only for a fresh insert), or use the value change itself if it's distinguishable." },
      { question: "Debugging: an upsert meant to catch duplicate emails inserted a new row for what looks like the same email, just different casing, instead of updating the existing one. What's the likely explanation?", answer: "The unique constraint is on the raw `email` column, and values differing in case aren't equal to it. You'd need a case-insensitive unique index (e.g. `UNIQUE (LOWER(email))`) with a matching ON CONFLICT target." },
      { question: "Why would separate, explicit INSERT and UPDATE logic still be preferable over an upsert in some cases, despite the upsert being safer against races?", answer: "When insert and update need different behavior (different validation, or side effects like a welcome email), two explicit paths keep the branching obvious, instead of hiding it in one statement whose outcome must be inferred from its return value." },
    ],
    prerequisites: ["transactions-and-acid"],
    relatedTopics: ["transactions-and-acid", "basic-sql-queries"],
    keywords: ["upsert", "ON CONFLICT", "MERGE", "race condition", "atomic", "idempotent write"],
  },
];
