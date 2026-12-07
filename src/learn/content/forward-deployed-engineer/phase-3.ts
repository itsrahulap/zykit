import type { Topic } from "../../types/content";

export const phase3Topics: Topic[] = [
  {
    "id": "relational-database-fundamentals",
    "title": "Relational database fundamentals",
    "level": "beginner",
    "description": "Phase 3 (Databases): how tables, keys and SQL model data, how the engine answers a query, and the NULL and transaction traps that bite in production.",
    "explanation": "A **relational database** stores facts as **rows** in **tables**. Each table has typed **columns**, a **primary key** that identifies a row, and **foreign keys** that point at rows in other tables. You query with **SQL**, which is **declarative**: you describe the result you want, and the **query planner** picks the algorithm (which index, which join order).\n\nWhy it still dominates: a fixed **schema** plus **constraints** keep bad data out, **transactions** keep multi-step changes all-or-nothing, and one shared store lets many applications ask questions nobody planned for. The price is that you must model the data up front and that scaling writes past one machine is hard. Customers usually already run PostgreSQL, MySQL, SQL Server or Oracle, so learn their data first.\n\nMental model for a query: **FROM/JOIN** builds the working rows, **WHERE** filters them, **GROUP BY** buckets them, **HAVING** filters buckets, **SELECT** computes columns, **ORDER BY** and **LIMIT** shape the output. Logical order is not the written order, which is why you cannot use a SELECT alias in WHERE.\n\n**NULL** means unknown, not zero or empty. Any comparison with NULL (`= NULL`, `<> 5`) yields unknown, and WHERE keeps only true. So `x = NULL` matches nothing (use `IS NULL`), and `NOT IN (subquery)` returns no rows if the subquery contains one NULL (use `NOT EXISTS`). Aggregates skip NULLs.\n\n**What actually goes wrong in production**\n1. **Wrong totals from a join.** Joining orders to items then summing order totals counts each order once per item. Fix: aggregate at the right grain before joining.\n2. **Half-applied change.** A script inserts the order, crashes, never inserts the lines. Fix: wrap related writes in one transaction so the failure rolls everything back.\n3. **Money in floats.** `0.1 + 0.2` drifts. Fix: integer cents or `NUMERIC`, never float.",
    "analogy": "A set of strict spreadsheets where every row has an ID, one sheet can point at rows in another, and a clerk (the planner) works out the quickest way to answer whatever you ask.",
    "examples": [
      {
        "title": "Join, group and keep customers with no orders (runs on Python sqlite3)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.executescript(\"\"\"\nCREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);\nCREATE TABLE orders (\n  id INTEGER PRIMARY KEY,\n  customer_id INTEGER NOT NULL REFERENCES customers(id),\n  total_cents INTEGER NOT NULL\n);\nINSERT INTO customers VALUES (1, 'Asha'), (2, 'Ben'), (3, 'Chen');\nINSERT INTO orders VALUES (1, 1, 2500), (2, 1, 1500), (3, 2, 900);\n\"\"\")\n\nquery = \"\"\"\nSELECT c.name, COUNT(o.id) AS orders, COALESCE(SUM(o.total_cents), 0) AS spent\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nGROUP BY c.id\nORDER BY spent DESC\n\"\"\"\nfor row in db.execute(query):\n    print(row)",
        "explanation": "Chen has no orders but still appears, because LEFT JOIN keeps every customer and COALESCE turns the NULL sum into 0.",
        "walkthrough": [
          {
            "code": "CREATE TABLE orders (... customer_id INTEGER NOT NULL REFERENCES customers(id) ...)",
            "explanation": "A foreign key links each order to exactly one customer. The link is data, a plain value, not a pointer."
          },
          {
            "code": "FROM customers c LEFT JOIN orders o ON o.customer_id = c.id",
            "explanation": "Start with every customer, attach matching orders. No match means the o.* columns are NULL."
          },
          {
            "code": "GROUP BY c.id",
            "explanation": "Collapse the joined rows into one bucket per customer so aggregates work per customer."
          },
          {
            "code": "COUNT(o.id) ... COALESCE(SUM(o.total_cents), 0)",
            "explanation": "COUNT(o.id) skips NULLs so Chen gets 0 orders. SUM of nothing is NULL, so COALESCE supplies 0."
          },
          {
            "code": "ORDER BY spent DESC",
            "explanation": "Sorting happens last, after aggregates exist, which is why it can use the spent alias."
          }
        ]
      },
      {
        "title": "NULL traps and a rolled-back transaction (failure case, runs on sqlite3)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT UNIQUE, banned_by INTEGER)\")\ndb.executemany(\"INSERT INTO users (email, banned_by) VALUES (?, ?)\", [(\"a@x.io\", None), (\"b@x.io\", 1), (\"c@x.io\", None)])\ndb.commit()\n\nprint(\"= NULL      :\", db.execute(\"SELECT COUNT(*) FROM users WHERE banned_by = NULL\").fetchone())\nprint(\"IS NULL     :\", db.execute(\"SELECT COUNT(*) FROM users WHERE banned_by IS NULL\").fetchone())\nprint(\"NOT IN w/ NULL:\", db.execute(\"SELECT COUNT(*) FROM users WHERE id NOT IN (SELECT banned_by FROM users)\").fetchone())\nprint(\"NOT EXISTS  :\", db.execute(\"SELECT COUNT(*) FROM users u WHERE NOT EXISTS (SELECT 1 FROM users b WHERE b.banned_by = u.id)\").fetchone())\n\ntry:\n    with db:\n        db.execute(\"INSERT INTO users (email) VALUES ('d@x.io')\")\n        db.execute(\"INSERT INTO users (email) VALUES ('a@x.io')\")\nexcept sqlite3.IntegrityError as error:\n    print(\"rolled back :\", error)\nprint(\"rows after  :\", db.execute(\"SELECT COUNT(*) FROM users\").fetchone())",
        "explanation": "Two users have banned_by NULL, yet `= NULL` finds none and NOT IN returns 0 because the subquery holds a NULL. The failed duplicate insert rolls back both statements, so d@x.io is not saved (3 rows remain)."
      }
    ],
    "howItWorks": "A query is **parsed**, **analyzed** (do the tables and columns exist), **planned** (the optimizer estimates row counts from statistics and picks the cheapest plan), then **executed**. Stale statistics can make the same SQL suddenly slow.\n\nStorage is typically a **heap** of fixed-size pages plus **indexes** (usually B-trees) that map key values to rows. A write goes to a **transaction log** first, then to pages later. Constraints are checked during the write, so the database, not your app, has the last word on integrity.",
    "whyItExists": "Before relational databases, programs read and wrote their own file formats and every layout change broke every program. Codd's relational model split the logical shape of data from how it is stored, so queries survive storage changes. The alternative, document or key-value stores, trades that flexibility for easier horizontal scaling and looser structure.",
    "whenToUse": "Reach for a relational database when data has clear entities and relationships, when correctness matters (money, inventory, accounts), and when people will ask ad-hoc questions.",
    "whenNotToUse": "Avoid it as the only store for huge append-only event streams, blobs, or simple caches, where object storage, a log, or Redis fits better. If the shape of records changes every week with no relationships, a document store may be less friction, though many teams still do fine with a JSONB column.",
    "commonMistakes": [
      "Writing `WHERE col = NULL` instead of `IS NULL`, so the filter silently matches nothing.",
      "Using `NOT IN (subquery)` on a nullable column and getting an empty result; use `NOT EXISTS`.",
      "Summing after a join that multiplies rows, so totals are inflated by the number of matches.",
      "Storing money in FLOAT or DOUBLE instead of integer minor units or NUMERIC.",
      "Running multi-statement changes without a transaction, so a crash leaves half the data written.",
      "Building SQL by string concatenation of user input, which invites SQL injection; pass parameters instead."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the tables for a library (members, books, loans) with primary and foreign keys. Say which side holds the foreign key, and write down the logical order SQL evaluates FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY."
      },
      {
        "difficulty": "Medium",
        "prompt": "In Python sqlite3, create customers and orders, insert 5 rows each, and write queries for: total spent per customer, customers with no orders, and the top 2 customers. Use parameters (?), never string formatting."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take a customer's CSV export (invent 200 rows with duplicates and blanks), load it into a staging table, then write cleaning SQL that deduplicates and reports rows with NULLs in required fields."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: reproduce the NOT IN with NULL bug, an inflated join total, and a half-applied two-insert script. For each, write the fix and a query that would have caught it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page SQL checklist for onboarding onto an unfamiliar customer database: how to find tables, row counts, keys, nullable columns, and which three sanity queries to run before trusting any number."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between INNER JOIN and LEFT JOIN?",
        "answer": "INNER JOIN returns only rows with a match on both sides. LEFT JOIN returns every left row and fills right columns with NULL when nothing matches. Use LEFT when 'no matches' is itself an answer, such as customers with no orders."
      },
      {
        "question": "Why does `WHERE x NOT IN (SELECT y ...)` sometimes return nothing?",
        "answer": "If the subquery returns any NULL, `x <> NULL` is unknown for every row, so none qualify. Use NOT EXISTS with a correlated subquery, or filter the NULLs out of the subquery. This is a classic silent bug because no error is raised."
      },
      {
        "question": "A report total is much bigger than finance's number. How do you debug it?",
        "answer": "Suspect join fan-out first: count rows before and after each join and compare to the grain you meant. Then check duplicate keys, time zones on date filters, and NULL handling. Fix by aggregating at the correct grain before joining, and keep a reconciliation query."
      },
      {
        "question": "What does declarative mean for SQL, and what is the catch?",
        "answer": "You state the result and the planner chooses how. The catch is you cannot see or force the plan from the SQL alone, so you read EXPLAIN output, keep statistics fresh and index for the real access patterns."
      },
      {
        "question": "When would you not use a relational database?",
        "answer": "For caches, high-volume event logs, large blobs, or workloads needing massive horizontal write scale with simple access paths. I would still ask what the customer already runs: introducing a second datastore adds operations cost that must be justified."
      },
      {
        "question": "A customer asks you to store prices as decimals in a FLOAT column. What do you say?",
        "answer": "Binary floats cannot represent most decimal fractions exactly, so sums drift by fractions of a cent. Use integer minor units or NUMERIC, and agree on rounding rules. It is cheap to fix now and painful after data exists."
      }
    ],
    "relatedTopics": [
      "postgresql-architecture",
      "tables-constraints-and-relationships",
      "joins-and-subqueries",
      "transactions"
    ],
    "keywords": [
      "SQL",
      "tables",
      "NULL",
      "joins",
      "schema",
      "declarative"
    ]
  },
  {
    "id": "postgresql-architecture",
    "title": "PostgreSQL architecture",
    "level": "beginner",
    "description": "Phase 3 (Databases): processes, shared buffers, the write-ahead log, MVCC and vacuum, and what each means when a customer's database misbehaves.",
    "explanation": "PostgreSQL is one **postmaster** process that forks a separate **backend process** per client connection, plus background workers: the **checkpointer**, **background writer**, **WAL writer**, **autovacuum** launcher and workers, and a **WAL sender** if you replicate. Each connection costs a whole OS process, so a pooler such as PgBouncer is standard in front of busy apps.\n\nData lives in files of 8 KB **pages**. A table is a **heap** of pages and each row version is a **tuple**. **Shared buffers** (a memory cache, commonly sized to a fraction of RAM) holds hot pages; the OS page cache sits underneath it. A changed page is **dirty** and written to disk lazily.\n\nDurability comes from the **write-ahead log (WAL)**: before a dirty page may reach disk, the log record describing the change must be flushed. A commit returns once its WAL is flushed (`fsync`), not once the data page is written. After a crash, Postgres replays WAL from the last **checkpoint**, so committed work survives and uncommitted work disappears. The same WAL feeds **streaming replicas** and **point-in-time recovery**.\n\n**MVCC** (multi-version concurrency control) means an UPDATE does not overwrite a row: it writes a new tuple version and marks the old one as ended by that transaction id. Each query sees a **snapshot**, the set of versions visible to it, so readers never block writers. The cost is **dead tuples**: old versions nobody can see anymore. **VACUUM** reclaims their space for reuse and **autovacuum** runs it automatically. Normal vacuum does not shrink files; `VACUUM FULL` rewrites the table under an exclusive lock.\n\n**What actually goes wrong in production**\n1. **Connection exhaustion** (`too many clients`): each app instance opens a large pool. Fix: pool centrally, cap per instance, and watch `pg_stat_activity`.\n2. **Table bloat and slow queries.** A long-open transaction or an abandoned replication slot stops vacuum from removing dead tuples, and WAL piles up until the disk fills. Fix: alert on transaction age and slot lag; set timeouts.\n3. **Lost data after a 'safe' tuning change.** Setting `synchronous_commit = off` or `fsync = off` makes commits fast but can lose recent commits or corrupt data on a crash. Fix: document exactly what durability you traded.",
    "analogy": "A library that writes every change in a logbook first, so if the lights go out it can rebuild the shelves from the log; old editions of a book stay on the shelf until a janitor removes them.",
    "examples": [
      {
        "title": "Inspect a live server (PostgreSQL SQL, not run here)",
        "language": "sql",
        "code": "SELECT pid, state, wait_event_type, now() - xact_start AS xact_age, left(query, 40) AS query\nFROM pg_stat_activity\nWHERE datname = current_database()\nORDER BY xact_start NULLS LAST;\n\nSHOW shared_buffers;\nSHOW max_connections;\n\nSELECT relname, n_live_tup, n_dead_tup, last_autovacuum\nFROM pg_stat_user_tables\nORDER BY n_dead_tup DESC\nLIMIT 5;",
        "explanation": "Not run here; try it on a real PostgreSQL. It lists connections and transaction age, key limits, and tables ranked by dead tuples.",
        "walkthrough": [
          {
            "code": "FROM pg_stat_activity WHERE datname = current_database()",
            "explanation": "One row per connection (backend process) to this database."
          },
          {
            "code": "now() - xact_start AS xact_age",
            "explanation": "How long each transaction has been open. Old ones, especially 'idle in transaction', block vacuum."
          },
          {
            "code": "SHOW shared_buffers; SHOW max_connections;",
            "explanation": "Two core settings: the page cache size and the hard cap on backend processes."
          },
          {
            "code": "ORDER BY n_dead_tup DESC LIMIT 5",
            "explanation": "The five tables with the most dead row versions, the first suspects for bloat."
          }
        ]
      },
      {
        "title": "Write-ahead log: crash and replay (model in Python, runs)",
        "language": "python",
        "code": "import json\nimport os\ndata = {}\n\ndef commit(wal, key, value, crash=False):\n    wal.write(json.dumps({\"k\": key, \"v\": value}) + \"\\n\")\n    wal.flush()\n    os.fsync(wal.fileno())\n    if crash:\n        raise RuntimeError(\"crash after log, before data write\")\n    data[key] = value\n\nwith open(\"wal.log\", \"w\") as wal:\n    commit(wal, \"balance\", 100)\n    try:\n        commit(wal, \"balance\", 70, crash=True)\n    except RuntimeError as error:\n        print(error)\n    wal.write('{\"k\": \"other\", \"v\"')\n\nprint(\"memory after crash:\", data)\nrebuilt = {}\nfor line in open(\"wal.log\"):\n    try:\n        record = json.loads(line)\n    except json.JSONDecodeError:\n        break\n    rebuilt[record[\"k\"]] = record[\"v\"]\nprint(\"after WAL replay  :\", rebuilt)",
        "explanation": "A toy model, not Postgres code. The second commit is logged and fsynced, then a crash hits before the data update, leaving a torn record at the end. Replay restores balance 70 and ignores the torn tail."
      }
    ],
    "howItWorks": "A write: the backend finds the page in shared buffers (reading it from disk if absent), creates the new tuple version, appends a WAL record, and marks the page dirty. At COMMIT it flushes WAL up to that point and replies. Later the background writer and checkpointer flush dirty pages. A checkpoint means all earlier changes are on disk, so recovery starts there.\n\nA read: the backend takes a snapshot, scans pages (via an index or sequentially), and for each tuple checks its creating and ending transaction ids against the snapshot to decide if it is visible.",
    "whyItExists": "A database must survive crashes, let many users work at once, and still be fast. WAL gives durability without writing every page at commit, and MVCC gives concurrency without readers waiting on writers. The trade-off is vacuum work and process-per-connection overhead; engines like MySQL InnoDB make different choices (an undo log and threads).",
    "whenToUse": "Knowing this matters whenever you size, tune or debug a customer's PostgreSQL: connection limits, slow queries from bloat, disk filling with WAL, replication lag, backup strategy. It also guides your choice of PostgreSQL as the default system of record.",
    "whenNotToUse": "Do not tune internals before measuring: defaults plus the right indexes and a pooler fix most problems. For managed services (RDS, Cloud SQL) many settings are provider-controlled, so check what you may change before planning around it.",
    "commonMistakes": [
      "Opening one large connection pool per app instance until max_connections is hit, instead of pooling centrally.",
      "Leaving transactions open (a debug session, an app bug), which stops vacuum and bloats tables.",
      "Ignoring unused replication slots; they make the server retain WAL until the disk is full.",
      "Disabling fsync or synchronous_commit for speed without accepting the data-loss risk.",
      "Running VACUUM FULL during business hours; it takes an exclusive lock and blocks the table.",
      "Assuming UPDATE is cheap: every update writes a new tuple, so hot rows and wide rows cost more than expected."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the path of an UPDATE from client to disk and label where WAL is flushed, where dirty pages are written later, and where a crash would be recovered from."
      },
      {
        "difficulty": "Medium",
        "prompt": "Run PostgreSQL locally (Docker is fine), create a table, update one row 10,000 times, and watch n_dead_tup in pg_stat_user_tables before and after VACUUM."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: put PgBouncer in front of a small app, load-test with 200 client connections, and record how many real backends Postgres sees and what changes in latency."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: leave a transaction open with BEGIN and a SELECT, keep updating a table, and show vacuum cannot clean it. Then create a replication slot with no consumer and watch WAL retention grow. Write the alert for each."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook for 'database disk is filling up': ordered checks (WAL directory, slots, bloat, logs), safe actions, dangerous actions to avoid, and who to escalate to."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the write-ahead log and why does commit not wait for data pages?",
        "answer": "WAL is a sequential log of changes flushed before the matching data page may be written. Sequential log writes are cheap, and after a crash the log is replayed, so a commit is durable once its log record is flushed. Random page writes can happen later in batches."
      },
      {
        "question": "What is MVCC and what does it cost?",
        "answer": "Each update creates a new row version and each query reads from a snapshot, so readers and writers do not block each other. The cost is dead tuples that vacuum must clean, extra storage, and possible bloat if vacuum is blocked."
      },
      {
        "question": "The app throws 'too many clients already'. What do you do?",
        "answer": "Check pg_stat_activity for idle and idle-in-transaction connections and which app owns them. Short term, kill the offenders and raise the limit cautiously; long term, add a pooler in transaction mode, cap pool sizes per instance and set idle_in_transaction_session_timeout."
      },
      {
        "question": "Disk usage on the primary keeps growing though data is not. Where do you look?",
        "answer": "Check the WAL directory and replication slots first for a stalled consumer, then long-running transactions blocking vacuum, then table and index bloat, then logs and temp files. Drop a dead slot only after confirming nothing needs it."
      },
      {
        "question": "When is it acceptable to set synchronous_commit to off?",
        "answer": "When losing the last fraction of a second of commits after a crash is acceptable, for example for a metrics table, and the setting is applied per transaction or per role. The database stays consistent; you risk recent commits, not corruption. Document it with the owner."
      },
      {
        "question": "A customer wants zero-downtime major version upgrades. What are the options?",
        "answer": "pg_upgrade is fast but needs a restart window. For near-zero downtime use logical replication to a new-version server, test it, then switch traffic. Plan for sequences, schema changes and replication lag, and rehearse with a rollback path."
      }
    ],
    "relatedTopics": [
      "connection-pooling",
      "database-backups-and-recovery",
      "isolation-levels",
      "locks-and-deadlocks"
    ],
    "keywords": [
      "PostgreSQL",
      "WAL",
      "MVCC",
      "vacuum",
      "shared buffers",
      "checkpoint"
    ]
  },
  {
    "id": "tables-constraints-and-relationships",
    "title": "Tables, constraints and relationships",
    "level": "beginner",
    "description": "Phase 3 (Databases): using types, constraints and foreign keys so the database refuses bad data, and modelling one-to-many and many-to-many links.",
    "explanation": "**Constraints** are rules the database enforces on every write, from every client, including scripts, migrations and the bug you have not written yet. App validation gives friendly messages; constraints are the last line of defense.\n\n- **Types**: choose the narrowest honest type (integer, `NUMERIC`, `TIMESTAMPTZ`, `BOOLEAN`), not text for everything.\n- **NOT NULL**: a value is required. Default to it; allow NULL only when 'unknown' is real.\n- **UNIQUE**: no duplicates (email), possibly across several columns.\n- **CHECK**: a rule such as `price_cents >= 0`.\n- **FOREIGN KEY**: the value must exist in another table, and you choose what happens on delete: `RESTRICT`/`NO ACTION` (refuse), `CASCADE` (delete children), `SET NULL`.\n\n**Relationships.** **One-to-many**: the foreign key sits on the many side (`orders.customer_id`). **Many-to-many**: a **join table** holds two foreign keys, and its composite primary key stops duplicate pairs; it can carry its own columns, like `quantity`. **One-to-one**: a foreign key that is also UNIQUE. PostgreSQL does not index the referencing column automatically; add one or deletes and joins get slow.\n\nKeys: a **surrogate key** (generated id) is stable and compact; a **natural key** (SKU, email) has meaning but can change. Common pattern: surrogate primary key plus UNIQUE on the natural key.\n\n**What actually goes wrong in production**\n1. **Orphans and duplicates already in the data.** A customer's old system never enforced rules. Adding a constraint then fails. Fix: find violators by query, clean them, then add the constraint (PostgreSQL `NOT VALID` then `VALIDATE CONSTRAINT` limits locking).\n2. **Foreign keys silently off.** Some engines (SQLite) do not enforce them unless enabled per connection. Fix: test that a bad insert is rejected in each environment.\n3. **CASCADE surprise.** Deleting one parent erases thousands of children. Fix: default to RESTRICT; CASCADE only for true ownership.",
    "analogy": "Constraints are guard rails on a road: they work even when the driver is not paying attention, and a foreign key is a rule that every ticket must name a real passenger.",
    "examples": [
      {
        "title": "A many-to-many schema with cascade (runs on sqlite3)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"PRAGMA foreign_keys = ON\")\ndb.executescript(\"\"\"\nCREATE TABLE products (\n  id INTEGER PRIMARY KEY,\n  sku TEXT NOT NULL UNIQUE,\n  price_cents INTEGER NOT NULL CHECK (price_cents >= 0)\n);\nCREATE TABLE orders (id INTEGER PRIMARY KEY);\nCREATE TABLE order_items (\n  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,\n  product_id INTEGER NOT NULL REFERENCES products(id),\n  quantity INTEGER NOT NULL CHECK (quantity > 0),\n  PRIMARY KEY (order_id, product_id)\n);\nINSERT INTO products VALUES (1, 'MUG', 800), (2, 'CAP', 1500);\nINSERT INTO orders VALUES (1);\nINSERT INTO order_items VALUES (1, 1, 2), (1, 2, 1);\n\"\"\")\nprint(\"items:\", db.execute(\"SELECT product_id, quantity FROM order_items\").fetchall())\ndb.execute(\"DELETE FROM orders WHERE id = 1\")\nprint(\"items after deleting the order:\", db.execute(\"SELECT COUNT(*) FROM order_items\").fetchone())",
        "explanation": "order_items is a join table between orders and products. Its composite primary key blocks the same product twice in one order. Deleting the order cascades to its lines (2 items, then 0).",
        "walkthrough": [
          {
            "code": "PRAGMA foreign_keys = ON",
            "explanation": "SQLite needs this per connection to enforce foreign keys. PostgreSQL always enforces them."
          },
          {
            "code": "price_cents INTEGER NOT NULL CHECK (price_cents >= 0)",
            "explanation": "A required value with a sanity rule: negative prices cannot exist."
          },
          {
            "code": "PRIMARY KEY (order_id, product_id)",
            "explanation": "The pair identifies a line and prevents duplicate lines for one product."
          },
          {
            "code": "REFERENCES orders(id) ON DELETE CASCADE",
            "explanation": "Lines belong to the order: delete the order and its lines go too."
          },
          {
            "code": "DELETE FROM orders WHERE id = 1",
            "explanation": "One statement removes the order and both lines, with no cleanup code."
          }
        ]
      },
      {
        "title": "Violations rejected, and what changes when foreign keys are off (failure case, runs)",
        "language": "python",
        "code": "import sqlite3\n\nschema = \"\"\"\nCREATE TABLE teams (id INTEGER PRIMARY KEY);\nCREATE TABLE members (\n  id INTEGER PRIMARY KEY,\n  team_id INTEGER NOT NULL REFERENCES teams(id),\n  age INTEGER CHECK (age >= 18)\n);\nINSERT INTO teams VALUES (1);\n\"\"\"\nattempts = [\n    \"INSERT INTO members (team_id, age) VALUES (99, 30)\",\n    \"INSERT INTO members (team_id, age) VALUES (1, 12)\",\n    \"INSERT INTO members (team_id, age) VALUES (NULL, 30)\",\n]\nfor enforce in (False, True):\n    db = sqlite3.connect(\":memory:\")\n    db.execute(\"PRAGMA foreign_keys = \" + (\"ON\" if enforce else \"OFF\"))\n    db.executescript(schema)\n    print(\"foreign_keys enforced:\", enforce)\n    for sql in attempts:\n        try:\n            db.execute(sql)\n            print(\"  accepted:\", sql.split(\"VALUES\")[1])\n        except sqlite3.IntegrityError as error:\n            print(\"  rejected:\", error)",
        "explanation": "With enforcement off, the member pointing at team 99 is accepted: an orphan. CHECK and NOT NULL are always enforced. With enforcement on, all three bad rows are rejected, each with a specific message you can surface to the user."
      }
    ],
    "howItWorks": "Constraints are checked inside the write. For UNIQUE and PRIMARY KEY the engine keeps an index and rejects a duplicate key. For a foreign key it looks up the parent row on insert and update of the child, and looks for child rows when a parent is deleted or its key changes, which is why an index on the child column matters.\n\nA violation aborts the statement and raises a specific error (in PostgreSQL a coded error such as unique_violation), so your code can catch it and respond precisely. This settles races: two concurrent signups with one email cannot both succeed, which app-level 'check then insert' cannot guarantee.",
    "whyItExists": "Data outlives applications, and many programs write to one database. Rules kept only in app code get bypassed by the next script or service, and bad data spreads. Constraints centralize the rules. The trade-off is stricter writes and harder bulk loads; some teams drop foreign keys for scale, accepting orphan risk and writing their own checks.",
    "whenToUse": "Use NOT NULL, UNIQUE, CHECK and foreign keys by default for any system of record. Add constraints before loading migrated data so bad rows fail early.",
    "whenNotToUse": "Skip foreign keys on very high-write or sharded tables where cross-table checks are too costly, or for loose raw staging tables. Do not use CHECK for rules that change often or depend on other rows; use application logic or triggers, and write down why.",
    "commonMistakes": [
      "Leaving every column nullable, so required data quietly goes missing.",
      "Enforcing uniqueness only in app code, which races under concurrency; add a UNIQUE constraint.",
      "Forgetting an index on the foreign key column, making parent deletes and child lookups slow.",
      "Using ON DELETE CASCADE everywhere, so one delete wipes far more data than intended.",
      "Storing a comma-separated list of ids in one column instead of a join table.",
      "Using email or other mutable natural data as the primary key, so a change must update every child row."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For students, courses and enrolments, classify each relationship (one-to-many, many-to-many), name the table that holds each foreign key, and say what ON DELETE rule you would pick for each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a sqlite3 script for a blog (users, posts, tags, post_tags) with NOT NULL, UNIQUE, CHECK and foreign keys. Prove each constraint works by catching sqlite3.IntegrityError on a bad insert."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: design the schema for a customer's support-ticket system (tickets, agents, comments, labels). Include an ER sketch, the DDL, and five bad inserts that must be rejected."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: load 1,000 rows with orphans and duplicate emails, then try adding the foreign key and UNIQUE constraint. Write the queries that find the violators and a plan to fix and add the constraints safely."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page schema decision record: key choices, delete rules per relationship, nullable columns and why, and the index on every foreign key."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why enforce rules in the database when the app already validates?",
        "answer": "Several programs, migrations and manual fixes write to the same tables, and the app has bugs. Constraints apply to all of them and are race-free; app validation is for friendly messages. I do both."
      },
      {
        "question": "How do you model a many-to-many relationship?",
        "answer": "A join table with a foreign key to each side and a composite primary key over the pair. It can carry attributes of the link, such as quantity or role. A comma-separated list in one column breaks integrity and cannot be indexed or joined properly."
      },
      {
        "question": "What are the ON DELETE options and when do you pick each?",
        "answer": "RESTRICT or NO ACTION refuses the delete while children exist and is the safe default. CASCADE deletes children and suits true ownership such as order lines. SET NULL detaches children when the link is optional. For audit-sensitive data I prefer soft deletes."
      },
      {
        "question": "A customer's table has duplicate emails and you must add UNIQUE. What is your plan?",
        "answer": "Find duplicates with GROUP BY HAVING COUNT > 1, agree with the customer which record wins or how to merge, back up first, fix the data, then add the constraint, building the unique index concurrently where supported to avoid blocking writes."
      },
      {
        "question": "Does PostgreSQL index foreign key columns automatically?",
        "answer": "No. It indexes the referenced primary key or unique column, not the referencing column. Without an index on the child column, deleting a parent or joining children scans the whole child table, so you add it yourself."
      },
      {
        "question": "Surrogate or natural primary key?",
        "answer": "Usually a surrogate key for stability and small foreign keys, plus a UNIQUE constraint on the natural key so the business rule is still enforced. Natural keys are fine when truly immutable, like a country code."
      }
    ],
    "relatedTopics": [
      "primary-and-foreign-keys",
      "database-normalization",
      "relational-database-fundamentals",
      "database-migrations"
    ],
    "keywords": [
      "constraints",
      "foreign key",
      "UNIQUE",
      "CHECK",
      "join table",
      "ON DELETE"
    ]
  },
  {
    "id": "database-normalization",
    "title": "Database normalization",
    "level": "beginner",
    "description": "Phase 3 (Databases): storing each fact once to avoid anomalies, and denormalizing deliberately when measurements justify it.",
    "explanation": "**Normalization** is structuring tables so each fact is stored in exactly one place. The goal is to prevent **anomalies**: an **update anomaly** (change a customer's city in one row, miss the others, now the data disagrees), an **insert anomaly** (you cannot record a customer without an order) and a **delete anomaly** (deleting their last order erases the customer).\n\nThe normal forms, in plain terms:\n- **1NF**: each cell holds one value, rows are identifiable, no repeating groups or lists in a column.\n- **2NF**: with a composite key, every non-key column depends on the whole key, not part of it.\n- **3NF**: non-key columns depend on the key and nothing else. 'The key, the whole key, and nothing but the key.'\n\nA quick way to find violations: ask for each column 'what determines this?'. If `city` is determined by `customer`, not by `order_id`, it belongs in a customers table. That is a **functional dependency**: customer determines city.\n\n**Denormalization** is copying data on purpose, such as a stored `comment_count` or a copied `customer_name` on an order, to make reads faster or to freeze history. It is a trade: faster reads and simpler queries, in exchange for write work and a duplicated fact you must keep in sync. Legitimate cases: **snapshots** (the price at order time must not follow the product), reporting tables, measured hot paths.\n\n**What actually goes wrong in production**\n1. **Drifting copies.** A stored counter or copied name disagrees with the source after a missed code path. Fix: one update path (trigger or single service) plus a reconciliation query.\n2. **Over-normalizing.** Twelve joins for a simple page and slow queries. Fix: EXPLAIN, add indexes, then consider a view or one denormalized column.\n3. **Importing a customer's spreadsheet as-is.** Repeating groups and free-text addresses make joins and reports wrong. Fix: normalize in a staging step; keep the raw import.",
    "analogy": "Keeping one address book entry per person instead of writing their address on every letter you ever sent: when they move, you change one line.",
    "examples": [
      {
        "title": "Update anomaly: flat table vs normalized tables (runs on sqlite3)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.executescript(\"\"\"\nCREATE TABLE flat (order_id INT, customer TEXT, city TEXT, item TEXT);\nINSERT INTO flat VALUES (1, 'Asha', 'Pune', 'mug'), (2, 'Asha', 'Pune', 'cap'), (3, 'Ben', 'Oslo', 'mug');\nCREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT UNIQUE, city TEXT);\nCREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INT REFERENCES customers(id), item TEXT);\nINSERT INTO customers (name, city) SELECT DISTINCT customer, city FROM flat;\nINSERT INTO orders SELECT f.order_id, c.id, f.item FROM flat f JOIN customers c ON c.name = f.customer;\n\"\"\")\n\ndb.execute(\"UPDATE flat SET city = 'Delhi' WHERE order_id = 1\")\nprint(\"flat   :\", db.execute(\"SELECT DISTINCT customer, city FROM flat WHERE customer = 'Asha'\").fetchall())\n\ndb.execute(\"UPDATE customers SET city = 'Delhi' WHERE name = 'Asha'\")\nprint(\"normal :\", db.execute(\"SELECT DISTINCT c.name, c.city FROM orders o JOIN customers c ON c.id = o.customer_id WHERE c.name = 'Asha'\").fetchall())",
        "explanation": "In the flat table the city is repeated on each order, so updating one row leaves Asha in two cities. After normalizing, the city lives once in customers and a single UPDATE fixes every order.",
        "walkthrough": [
          {
            "code": "CREATE TABLE flat (order_id INT, customer TEXT, city TEXT, item TEXT)",
            "explanation": "Customer facts are repeated on every order row. This is the 'before' design."
          },
          {
            "code": "INSERT INTO customers (name, city) SELECT DISTINCT customer, city FROM flat",
            "explanation": "Extract each customer fact once. This is the migration step, and it assumes the repeated data agreed."
          },
          {
            "code": "INSERT INTO orders SELECT f.order_id, c.id, f.item FROM flat f JOIN customers c ...",
            "explanation": "Orders now keep only the foreign key to the customer."
          },
          {
            "code": "UPDATE flat SET city = 'Delhi' WHERE order_id = 1",
            "explanation": "A partial update in the flat table: Pune and Delhi now coexist for one person."
          },
          {
            "code": "UPDATE customers SET city = 'Delhi' WHERE name = 'Asha'",
            "explanation": "One row changed, and every order sees the new city through the join."
          }
        ]
      },
      {
        "title": "Denormalized counter drifts, then trigger and reconcile (failure case, runs)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.executescript(\"\"\"\nCREATE TABLE posts (id INTEGER PRIMARY KEY, comment_count INTEGER NOT NULL DEFAULT 0);\nCREATE TABLE comments (id INTEGER PRIMARY KEY, post_id INTEGER NOT NULL REFERENCES posts(id));\nINSERT INTO posts (id) VALUES (1), (2);\nINSERT INTO comments (post_id) VALUES (1), (1), (2);\nUPDATE posts SET comment_count = (SELECT COUNT(*) FROM comments WHERE post_id = posts.id);\n\"\"\")\n\ndb.execute(\"DELETE FROM comments WHERE id = 1\")\n\ndrift = \"SELECT p.id, p.comment_count, (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS real FROM posts p WHERE p.comment_count <> real\"\nprint(\"drifted:\", db.execute(drift).fetchall())\n\ndb.executescript(\"\"\"\nCREATE TRIGGER comments_after_delete AFTER DELETE ON comments\nBEGIN UPDATE posts SET comment_count = comment_count - 1 WHERE id = OLD.post_id; END;\nUPDATE posts SET comment_count = (SELECT COUNT(*) FROM comments WHERE post_id = posts.id);\n\"\"\")\ndb.execute(\"DELETE FROM comments WHERE id = 2\")\nprint(\"after repair + trigger:\", db.execute(drift).fetchall(), db.execute(\"SELECT id, comment_count FROM posts\").fetchall())",
        "explanation": "comment_count is a deliberate copy. Deleting a comment without updating it leaves post 1 reporting 2 but having 1; the drift query catches it. A trigger keeps it in sync and the reconcile UPDATE repairs old drift. SQLite syntax; PostgreSQL triggers need a function."
      }
    ],
    "howItWorks": "To normalize, list the facts the system records, find what determines each (the functional dependencies), and give each determinant its own table with that determinant as the key. Then link tables with foreign keys. Joining the tables back reproduces the original, so nothing is lost.\n\nDenormalizing is the reverse, applied selectively: you start normalized, measure, and copy only the specific columns a hot query needs. Decide how the copy stays correct: same transaction, trigger, scheduled refresh, or a frozen snapshot.",
    "whyItExists": "Duplicated data caused real corruption, and Codd's normal forms gave a systematic way to remove it. Storage is cheap now, so correctness comes first; document stores and warehouses relax normalization on purpose to speed reads, at the cost of consistency work.",
    "whenToUse": "Normalize to about 3NF for transactional systems of record, where correctness and frequent updates matter. Denormalize deliberately for snapshots such as order line prices, for read-heavy reporting and for measured hot paths.",
    "whenNotToUse": "Do not split analytics or event data into dozens of tables; wide fact tables scan faster. Do not denormalize pre-emptively 'for speed' with no measurement: indexes, caching or a view usually solve it with less risk.",
    "commonMistakes": [
      "Storing lists in one column ('red,blue,green'), which breaks 1NF and makes filtering and joins painful.",
      "Copying a value for convenience with no plan to keep the copies in sync.",
      "Denormalizing before measuring, then living with drift for a speed gain nobody needed.",
      "Treating a snapshot as a bug: an order must keep the price it was bought at, not follow the current price.",
      "Normalizing a reporting or event table into so many joins that every dashboard is slow.",
      "Skipping foreign keys after splitting tables, so orphans appear."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Given a table (order_id, customer, customer_email, product, product_price, qty), list the functional dependencies and name the update, insert and delete anomaly each one causes."
      },
      {
        "difficulty": "Medium",
        "prompt": "In sqlite3, create that flat table with 6 rows, then write the SQL that splits it into customers, products, orders and order_items, and a query proving the joined result equals the original."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take a messy CSV export (repeated addresses, a comma-separated 'tags' column), design a 3NF schema, and load it through a staging table."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: keep a stored order total and a comments counter, then change rows through three code paths. Show the drift, write the detection query, and compare a trigger with computing on read."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page design record for one denormalized column: what is copied, the measured need, how it stays in sync, how drift is detected, and the rollback plan."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What problem does normalization solve?",
        "answer": "Duplicated facts that fall out of sync, shown as update, insert and delete anomalies. Storing each fact once means one place to change, and the schema itself enforces consistency."
      },
      {
        "question": "Explain 1NF, 2NF and 3NF briefly.",
        "answer": "1NF: one atomic value per cell. 2NF: every non-key column depends on the whole composite key. 3NF: non-key columns depend only on the key, not on other non-key columns. A shortcut: the key, the whole key, and nothing but the key."
      },
      {
        "question": "When would you denormalize?",
        "answer": "After measuring a real read bottleneck that indexes, caching or a view cannot fix, or when history must be frozen, like the price on an order line. I decide how the copy stays in sync and add a drift check."
      },
      {
        "question": "An order's price changed after the product price changed. Is that a normalization bug?",
        "answer": "It is the opposite: the order should store its own price snapshot. The product's current price and the price paid are different facts, so copying the price onto the order line is correct design."
      },
      {
        "question": "A page with 9 joins is slow. What first?",
        "answer": "Run EXPLAIN ANALYZE, check for missing foreign key indexes, and fetch only needed columns. Then consider a view or materialized view. Denormalize one column only if measurements still demand it."
      },
      {
        "question": "A customer's flat export has the same customer spelled three ways. How do you load it?",
        "answer": "Load raw data into staging untouched, standardize and match names with reviewable rules, put unique customers in their own table, and keep a raw-to-clean id mapping so every decision can be traced."
      }
    ],
    "relatedTopics": [
      "tables-constraints-and-relationships",
      "primary-and-foreign-keys",
      "joins-and-subqueries",
      "caching-strategies"
    ],
    "keywords": [
      "normalization",
      "3NF",
      "denormalization",
      "anomalies",
      "functional dependency"
    ]
  },
  {
    "id": "primary-and-foreign-keys",
    "title": "Primary and foreign keys",
    "level": "beginner",
    "description": "Phase 3 (Databases): the columns that identify a row and link it to rows in other tables, and the rules the database enforces for you.",
    "explanation": "A **primary key** (PK) is the column (or columns) that uniquely identifies a row: it must be unique and never NULL, and a table has exactly one. A **foreign key** (FK) is a column whose values must exist as a primary key (or unique key) in another table, so every `orders.customer_id` points at a real customer. The database enforces this on every write. That is the point: the rule lives in one place instead of in every service that touches the data.\n\n**Choosing the key.** A **natural key** is real-world data (email, tax id, SKU). A **surrogate key** is a meaningless identifier the database or app generates (auto-increment integer, UUID). Natural keys change (people change emails) and every FK that copied the old value must change with them, so most systems use a surrogate PK and put a `UNIQUE` constraint on the natural identifier. Integers are compact; random UUIDs merge across databases but are bigger and scatter index inserts.\n\n**What the FK does when the parent changes.** You choose per relationship:\n- `RESTRICT` / `NO ACTION`: refuse to delete or change a parent that still has children (the safe default).\n- `CASCADE`: delete or update the children too. Fine for owned data (an order and its lines), dangerous for shared data.\n- `SET NULL`: keep the child, clear the link (the column must be nullable).\n\n**What actually goes wrong in production**\n- **Orphans from a missing or disabled FK.** Teams skip FKs 'for speed' or in a microservice split, then find child rows with no parent. Detect with `LEFT JOIN ... WHERE parent.id IS NULL`, clean up, then add the constraint (PostgreSQL: `NOT VALID` then `VALIDATE CONSTRAINT` avoids a long lock). SQLite ships with FK enforcement off per connection until you run `PRAGMA foreign_keys = ON`.\n- **Slow deletes and lock pile-ups.** PostgreSQL does not index the FK column for you. Deleting one parent has to find its children, so without an index on the child column it scans the whole child table, holding locks while it does. Index every FK column you join or delete through.\n- **Accidental mass deletion via CASCADE.** One delete on a parent silently removes thousands of rows. Use CASCADE only for rows that cannot exist without the parent; prefer soft delete for business records.",
    "analogy": "A primary key is a passport number that no two people share. A foreign key is a visa form that must quote a real passport number, and the border officer (the database) checks it every time.",
    "examples": [
      {
        "title": "Enforced keys: bad inserts and deletes are rejected (runnable)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"PRAGMA foreign_keys = ON\")\ndb.execute(\"CREATE TABLE customers (id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE)\")\ndb.execute(\"\"\"CREATE TABLE orders (\n  id INTEGER PRIMARY KEY,\n  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT\n)\"\"\")\ndb.execute(\"INSERT INTO customers (email) VALUES ('ana@example.com')\")\ndb.execute(\"INSERT INTO orders (customer_id) VALUES (1)\")\n\nfor sql in (\n    \"INSERT INTO orders (customer_id) VALUES (99)\",\n    \"INSERT INTO customers (id, email) VALUES (1, 'dup@example.com')\",\n    \"DELETE FROM customers WHERE id = 1\",\n):\n    try:\n        db.execute(sql)\n    except sqlite3.IntegrityError as error:\n        print(\"rejected:\", error)\nprint(db.execute(\"SELECT COUNT(*) FROM orders\").fetchone()[0], \"order kept\")",
        "explanation": "Run it: three writes are rejected and the one valid order survives. The orphan fails the FK, the duplicate id fails the PK, and the parent delete fails because of RESTRICT.",
        "walkthrough": [
          {
            "code": "db.execute(\"PRAGMA foreign_keys = ON\")",
            "explanation": "SQLite checks foreign keys only when this is on for the connection. PostgreSQL always enforces them."
          },
          {
            "code": "id INTEGER PRIMARY KEY",
            "explanation": "Declares the surrogate key. Duplicates and NULL are rejected."
          },
          {
            "code": "customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT",
            "explanation": "The foreign key. NOT NULL means every order must have a customer, and RESTRICT blocks deleting a customer who has orders."
          },
          {
            "code": "except sqlite3.IntegrityError as error:",
            "explanation": "Constraint violations surface as a specific, catchable error, so the app can show a useful message instead of guessing."
          }
        ]
      },
      {
        "title": "Failure case: enforcement off, orphans, find them, then CASCADE (runnable)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.executescript(\"\"\"\nCREATE TABLE customers (id INTEGER PRIMARY KEY, email TEXT NOT NULL);\nCREATE TABLE orders (\n  id INTEGER PRIMARY KEY,\n  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE\n);\nINSERT INTO customers (id, email) VALUES (1, 'ana@example.com');\nINSERT INTO orders (customer_id) VALUES (1), (77);\n\"\"\")\norphans = db.execute(\"\"\"\n  SELECT o.id FROM orders o\n  LEFT JOIN customers c ON c.id = o.customer_id\n  WHERE c.id IS NULL\n\"\"\").fetchall()\nprint(\"orphans with enforcement off:\", orphans)\nprint(\"pragma check:\", db.execute(\"PRAGMA foreign_key_check\").fetchall())\n\ndb.execute(\"DELETE FROM orders WHERE customer_id = 77\")\ndb.commit()\ndb.execute(\"PRAGMA foreign_keys = ON\")\ndb.execute(\"DELETE FROM customers WHERE id = 1\")\nprint(\"orders left after cascade:\", db.execute(\"SELECT COUNT(*) FROM orders\").fetchone()[0])",
        "explanation": "With enforcement off the orphan order (customer 77) is accepted. The LEFT JOIN query and `PRAGMA foreign_key_check` both find it. After the orphan is removed and enforcement is on, deleting customer 1 cascades to that customer's order. The `db.commit()` matters: SQLite ignores this pragma inside an open transaction."
      }
    ],
    "howItWorks": "On `INSERT` or `UPDATE` of a child row, the database looks up the referenced key in the parent and rejects the write if it is missing. On `DELETE` or key `UPDATE` of a parent row, it looks for children and applies the declared action (`RESTRICT`, `CASCADE`, `SET NULL`). Each check is an index lookup, which is why the parent key is always indexed (a PK or unique constraint creates one) and the child FK column should be too.",
    "whyItExists": "Application code alone cannot guarantee integrity: a second service, a script or a manual fix will eventually write bad data. Keys put the guarantee in the one component every writer passes through. The alternative (app-level checks, common in sharded setups) needs periodic orphan audits.",
    "whenToUse": "Use a PK on every table and an FK on every relationship inside one database. Choose CASCADE only for rows that are owned by the parent and meaningless alone.",
    "whenNotToUse": "Skip FKs across separate databases or services (the database cannot see the other side); use IDs plus reconciliation jobs instead. In extremely write-heavy bulk loads you may drop and re-add constraints around the load, but validate afterward.",
    "commonMistakes": [
      "Using a mutable natural key (email, phone) as the PK, then needing to update it across every referencing table.",
      "Forgetting to index the FK column in PostgreSQL, making joins and parent deletes scan the child table.",
      "Using ON DELETE CASCADE everywhere and discovering that one delete removed far more than intended.",
      "Assuming the database enforces FKs when it does not (SQLite default, a disabled constraint, or a bulk-load that skipped them), so orphans appear.",
      "Making the FK column nullable by accident, so 'every order has a customer' is not actually enforced."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw tables users, posts and comments with their PKs and FKs. For each FK say what should happen when the parent is deleted (RESTRICT, CASCADE or SET NULL) and why."
      },
      {
        "difficulty": "Medium",
        "prompt": "In SQLite, create authors and books with a FK. Write a script that tries an orphan insert, a duplicate PK and a parent delete, and prints which constraint rejected each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: model a small shop (customers, orders, order_items, products). Choose keys, mark UNIQUE natural identifiers, and justify each delete rule. In PostgreSQL, add an index for every FK column."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: turn enforcement off, insert 1,000 orphans, then write the detection query, clean them up and re-enable the constraint. Time a parent delete with and without an index on the child FK column."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record 'Keys and delete rules for our schema' covering surrogate vs natural keys, integer vs UUID, the default delete rule, when CASCADE is allowed, and how to audit for orphans."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between a primary key and a unique constraint?",
        "answer": "Both guarantee uniqueness and are backed by an index. A table has one PK, never NULL, the default FK target. It can have many unique constraints, which usually allow NULLs. Use PK for identity and UNIQUE for identifiers like email."
      },
      {
        "question": "Surrogate or natural key?",
        "answer": "Usually a surrogate PK plus UNIQUE on the natural key, since natural keys change and are copied into every FK."
      },
      {
        "question": "Customer deletes their account. How do you handle their orders?",
        "answer": "Not with a blind CASCADE: orders are financial records you may need for tax and disputes. Use RESTRICT on the FK and anonymize or soft-delete the customer instead, or SET NULL if the order can live without a customer."
      },
      {
        "question": "Deleting one row from a parent table takes minutes. Why?",
        "answer": "Likely the child table's FK column has no index, so the database scans the whole child table to check or cascade. Confirm with EXPLAIN ANALYZE or the lock views, add an index on the FK column (CREATE INDEX CONCURRENTLY in PostgreSQL to avoid blocking writes), and retest."
      },
      {
        "question": "A customer's microservices each own a database. Can you use FKs between them?",
        "answer": "No, a foreign key cannot span databases. Store the other service's ID as a plain column, validate on write through the owning service's API, and run reconciliation to find dangling references."
      },
      {
        "question": "You inherit a database with no FKs and suspect bad data. What do you do?",
        "answer": "Measure first with LEFT JOIN orphan queries per relationship. Fix or archive the bad rows with the client's agreement, then add constraints safely: in PostgreSQL add them NOT VALID, then VALIDATE to avoid a long exclusive lock. Add a recurring integrity check."
      }
    ],
    "relatedTopics": [
      "tables-constraints-and-relationships",
      "database-normalization",
      "joins-and-subqueries",
      "indexes-and-b-tree-indexes"
    ],
    "keywords": [
      "primary key",
      "foreign key",
      "surrogate key",
      "referential integrity",
      "cascade",
      "orphan rows",
      "constraint"
    ]
  },
  {
    "id": "joins-and-subqueries",
    "title": "Joins and subqueries",
    "level": "beginner",
    "description": "Phase 3 (Databases): combining rows from several tables and nesting one query inside another, including the pitfalls that return wrong answers.",
    "explanation": "A **join** pairs rows from two tables whenever the `ON` condition is true. Think of it as: take every combination of rows, keep the ones where the condition holds. The kinds differ in what happens to rows with no match:\n- **INNER JOIN**: keep only pairs that match.\n- **LEFT JOIN**: keep every left row; unmatched ones get NULLs for the right columns.\n- **FULL OUTER JOIN**: keep unmatched rows from both sides (not in every engine).\n- **CROSS JOIN**: every combination, no condition (a bug when you did not mean it).\n\nA **subquery** is a query inside another. Three common shapes: a scalar subquery returns one value (`WHERE total > (SELECT AVG(total) ...)`); `IN (SELECT ...)` tests membership; `EXISTS (SELECT 1 ...)` tests whether any row matches. A **correlated** subquery refers to the outer row, so it conceptually runs per outer row (modern planners often turn it into a join). A **CTE** (`WITH name AS (...)`) names a subquery so it reads top to bottom.\n\n**Mental model.** SQL is declarative: you describe the result, and the planner picks the join algorithm (nested loop with an index, hash join, merge join). Your job is to get the *meaning* right first, then check the plan. Most wrong-answer bugs are meaning bugs: how many rows the join produces, and what NULL does.\n\n**What actually goes wrong in production**\n- **Fan-out double counting.** Joining orders to payments (one order, many payments) repeats each order per payment, so `SUM(orders.total)` is inflated and a dashboard is silently wrong. Aggregate each side separately in a subquery or CTE first, then join, and compare the total to a known figure.\n- **`NOT IN` with a NULL returns nothing.** If the subquery returns even one NULL, `x NOT IN (...)` is never true, so the 'customers not blocked' report is empty. Use `NOT EXISTS`, or filter NULLs out.\n- **LEFT JOIN turned into INNER JOIN.** Putting a filter on the right table in `WHERE` (`WHERE o.status = 'paid'`) removes the NULL rows you wanted to keep. Put it in the `ON` clause instead.",
    "analogy": "A join is matching the guest list against the seating chart by name. An inner join lists only guests who have a seat; a left join lists every guest and leaves the seat blank for the unseated.",
    "examples": [
      {
        "title": "INNER vs LEFT join and NOT EXISTS (runnable)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.executescript(\"\"\"\nCREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);\nCREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, total INTEGER);\nINSERT INTO customers VALUES (1, 'Ana'), (2, 'Ben'), (3, 'Cleo');\nINSERT INTO orders VALUES (10, 1, 50), (11, 1, 20), (12, 2, 70);\n\"\"\")\n\nprint(\"INNER:\")\nfor row in db.execute(\"SELECT c.name, o.id FROM customers c JOIN orders o ON o.customer_id = c.id\"):\n    print(\" \", row)\n\nprint(\"LEFT:\")\nfor row in db.execute(\"SELECT c.name, o.id FROM customers c LEFT JOIN orders o ON o.customer_id = c.id\"):\n    print(\" \", row)\n\nprint(\"no orders (NOT EXISTS):\")\nfor row in db.execute(\"\"\"SELECT name FROM customers c\n  WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)\"\"\"):\n    print(\" \", row[0])",
        "explanation": "Cleo has no orders, so she disappears from the INNER join, appears with None in the LEFT join, and is the only result of the NOT EXISTS query. Ana appears twice: one row per matching pair.",
        "walkthrough": [
          {
            "code": "FROM customers c JOIN orders o ON o.customer_id = c.id",
            "explanation": "Plain JOIN is an INNER JOIN. The ON clause defines which pairs match; aliases c and o keep it short."
          },
          {
            "code": "('Ana', 10), ('Ana', 11)",
            "explanation": "One customer with two orders produces two rows. Remember this when you aggregate."
          },
          {
            "code": "FROM customers c LEFT JOIN orders o ON o.customer_id = c.id",
            "explanation": "Keeps every customer. Cleo's order columns come back as NULL (None in Python)."
          },
          {
            "code": "WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)",
            "explanation": "A correlated subquery asking: is there no matching order for this customer? It returns each customer at most once."
          }
        ]
      },
      {
        "title": "Failure cases: join fan-out and NOT IN with NULL (runnable)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.executescript(\"\"\"\nCREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, total INTEGER);\nCREATE TABLE payments (id INTEGER PRIMARY KEY, order_id INTEGER, amount INTEGER);\nCREATE TABLE blocked (customer_id INTEGER);\nINSERT INTO orders VALUES (1, 1, 100), (2, 2, 40);\nINSERT INTO payments VALUES (1, 1, 60), (2, 1, 40), (3, 2, 40);\nINSERT INTO blocked VALUES (2), (NULL);\n\"\"\")\n\nwrong = db.execute(\"\"\"SELECT SUM(o.total) FROM orders o\n  JOIN payments p ON p.order_id = o.id\"\"\").fetchone()[0]\nright = db.execute(\"SELECT SUM(total) FROM orders\").fetchone()[0]\nprint(\"fan-out sum:\", wrong, \"| real sum:\", right)\n\nnot_in = db.execute(\"\"\"SELECT id FROM orders\n  WHERE customer_id NOT IN (SELECT customer_id FROM blocked)\"\"\").fetchall()\nnot_exists = db.execute(\"\"\"SELECT id FROM orders o\n  WHERE NOT EXISTS (SELECT 1 FROM blocked b WHERE b.customer_id = o.customer_id)\"\"\").fetchall()\nprint(\"NOT IN with a NULL:\", not_in, \"| NOT EXISTS:\", not_exists)",
        "explanation": "The fan-out sum is 240 instead of 140 because order 1 has two payments and is counted twice. The NOT IN query returns nothing because the blocked list contains a NULL, while NOT EXISTS correctly returns order 1. Neither bug raises an error."
      }
    ],
    "howItWorks": "The planner picks an algorithm per join. A **nested loop** takes each row of the outer side and looks up matches in the inner side (fast with an index on the join column, ideal for few outer rows). A **hash join** builds an in-memory hash table of the smaller side and probes it (good for large, unindexed equality joins). A **merge join** walks two sorted inputs in step (good when both are already sorted). You can see which it chose with `EXPLAIN`.",
    "whyItExists": "Normalized data keeps each fact once, in its own table, so answering a real question means recombining tables at read time. The alternative is denormalizing (copying columns around) to avoid joins, which is faster to read but risks the copies disagreeing and complicates writes.",
    "whenToUse": "Use joins to read related data in one round trip instead of looping and querying per row from application code (the 'N+1' pattern). Use EXISTS for presence checks and CTEs to make multi-step logic readable.",
    "whenNotToUse": "Avoid joining across huge tables for a feed that is read constantly; precompute with a summary table or materialized view, or denormalize deliberately. Avoid stacking deeply nested subqueries when a CTE or a join says the same thing clearly.",
    "commonMistakes": [
      "Summing a column after joining to a many-side table, so values are counted once per child row.",
      "Using NOT IN against a column that can contain NULL.",
      "Filtering the right table of a LEFT JOIN in WHERE, which silently makes it an INNER JOIN.",
      "Joining on a column with no index and no thought for row counts, then wondering why the query takes minutes.",
      "Forgetting the ON clause (or using a comma join) and producing a cross product of millions of rows."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Given customers {Ana, Ben, Cleo} and orders for Ana (2) and Ben (1), write down by hand the result of INNER JOIN, LEFT JOIN and the 'customers without orders' query."
      },
      {
        "difficulty": "Medium",
        "prompt": "In SQLite, create customers, orders and order_items. Write queries for: customers with no orders, total spent per customer including customers with 0, and the top 3 customers by spend."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a revenue report for a small shop (orders, payments, refunds). Aggregate each child table in its own CTE before joining, and assert that the report total equals SELECT SUM(total) FROM orders."
      },
      {
        "difficulty": "Hard",
        "prompt": "Reproduce the three production failures on purpose: fan-out inflation, NOT IN with a NULL, and a LEFT JOIN with a WHERE filter that drops rows. Write a test for each that fails on the buggy query and passes on the fix."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page 'SQL review checklist' for your team: row-count reasoning for each join, NULL handling, NOT EXISTS over NOT IN, aggregate-before-join, and how to verify totals against a trusted number."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between INNER JOIN and LEFT JOIN?",
        "answer": "INNER returns only pairs where the condition matches on both sides. LEFT returns every left row, and fills the right columns with NULL when nothing matches. Use LEFT when 'no match' is meaningful, such as customers without orders."
      },
      {
        "question": "Why is `NOT IN (subquery)` dangerous?",
        "answer": "If the subquery returns any NULL, the comparison becomes unknown for every row and the result is empty. NOT EXISTS has no such trap, since it only checks whether a row exists. Prefer NOT EXISTS, or exclude NULLs explicitly."
      },
      {
        "question": "JOIN or EXISTS when you only need to filter?",
        "answer": "EXISTS: it cannot multiply rows and states intent. Use a join when you need the other table's columns. Planners often produce the same plan, so choose for correctness first and check EXPLAIN."
      },
      {
        "question": "A dashboard total is higher than finance's number after you added a join. What happened?",
        "answer": "Probably fan-out: the join to a one-to-many table repeated parent rows, so the parent's amounts were summed more than once. Confirm by counting rows before and after the join, then aggregate the many-side in a subquery or CTE and join the pre-aggregated result."
      },
      {
        "question": "A report runs one query per customer from application code. What would you change?",
        "answer": "That is the N+1 pattern: one query for the list plus N more. Replace it with one query using a join or `IN` over the ID list, then group in code. Measure round trips, since network latency usually dominates."
      },
      {
        "question": "How do you check a join is correct before shipping it?",
        "answer": "Reason about cardinality (one-to-one, one-to-many), compare row counts and totals against a trusted figure on real data, test with empty and NULL cases, then EXPLAIN it on a production-sized copy. Review the plan for sequential scans on large tables."
      }
    ],
    "relatedTopics": [
      "primary-and-foreign-keys",
      "tables-constraints-and-relationships",
      "query-execution-plans",
      "indexes-and-b-tree-indexes"
    ],
    "keywords": [
      "inner join",
      "left join",
      "subquery",
      "exists",
      "cte",
      "fan-out",
      "null",
      "n+1"
    ]
  },
  {
    "id": "indexes-and-b-tree-indexes",
    "title": "Indexes and B-tree indexes",
    "level": "beginner",
    "description": "Phase 3 (Databases): the sorted structures that let the database find rows without reading the whole table, and what they cost.",
    "explanation": "An **index** is a separate data structure the database maintains alongside a table so it can find rows by some column without reading every row. Without one, a query like `WHERE email = ...` does a **sequential scan** (reads every row, work grows with table size). With one it does an **index lookup** (a few reads, nearly constant).\n\nThe default index type in PostgreSQL, MySQL (InnoDB) and SQLite is a **B-tree**: a balanced tree of sorted keys. Each node holds many keys (fits a disk page), so even a table of hundreds of millions of rows is typically only about 3 to 5 levels deep. Because keys are kept *sorted*, a B-tree serves equality (`=`), ranges (`<`, `BETWEEN`, prefix `LIKE 'abc%'`) and `ORDER BY` without a sort. It cannot help with `LIKE '%abc'` or functions applied to the column.\n\n**The trade-off.** Every index speeds reads but taxes writes: each INSERT, UPDATE of an indexed column and DELETE must also update every index on the table, and each index uses disk and memory (cache). So the rule is not 'index everything' but 'index what your real queries filter, join and sort on, and no more'. Primary keys and unique constraints get an index automatically; foreign key columns do not in PostgreSQL.\n\n**What actually goes wrong in production**\n- **The index exists but is not used.** A function on the column (`WHERE lower(email) = ...`), a leading wildcard, an implicit type cast, or a filter that matches most of the table makes the planner scan instead (reading most rows through an index is slower than a straight scan). Check with `EXPLAIN`; fix the query or add an expression index.\n- **Too many indexes slow writes and bloat.** A table with ten indexes makes every insert ten times the index work, and unused indexes still cost. Review index usage statistics (in PostgreSQL, `pg_stat_user_indexes`) and drop the unused ones.\n- **Creating an index locks the table.** A plain `CREATE INDEX` blocks writes in PostgreSQL while it builds. On a busy table use `CREATE INDEX CONCURRENTLY` (slower; if it fails it leaves an invalid index you must drop).",
    "analogy": "It is the index at the back of a textbook: sorted terms with page numbers. You flip straight to the page, but the author has to update the index every time the book changes.",
    "examples": [
      {
        "title": "Before and after: SCAN becomes SEARCH (runnable)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT, name TEXT)\")\ndb.executemany(\n    \"INSERT INTO users (email, name) VALUES (?, ?)\",\n    [(f\"user{i}@example.com\", f\"User {i}\") for i in range(20000)],\n)\n\ndef plan(sql):\n    return db.execute(\"EXPLAIN QUERY PLAN \" + sql).fetchone()[3]\n\nquery = \"SELECT name FROM users WHERE email = 'user19999@example.com'\"\nprint(\"before:\", plan(query))\ndb.execute(\"CREATE INDEX idx_users_email ON users (email)\")\nprint(\"after: \", plan(query))\nprint(\"range: \", plan(\"SELECT id FROM users WHERE email BETWEEN 'user1' AND 'user2'\"))\nprint(\"order: \", plan(\"SELECT id FROM users ORDER BY email LIMIT 5\"))",
        "explanation": "EXPLAIN QUERY PLAN is SQLite's version of EXPLAIN. Before the index it says SCAN (reads all 20,000 rows). After, SEARCH ... USING INDEX. 'Covering' means the query needed only indexed columns.",
        "walkthrough": [
          {
            "code": "db.executemany(...range(20000)...)",
            "explanation": "Bulk-load 20,000 rows so the difference is real, not imaginary."
          },
          {
            "code": "db.execute(\"EXPLAIN QUERY PLAN \" + sql)",
            "explanation": "Ask the database how it would run the query without running it. The fourth column is the readable plan."
          },
          {
            "code": "CREATE INDEX idx_users_email ON users (email)",
            "explanation": "Builds the B-tree over email, sorted, with a pointer to each row."
          },
          {
            "code": "print(\"after: \", plan(query))",
            "explanation": "Now SEARCH users USING INDEX: a few tree steps instead of a full read."
          }
        ]
      },
      {
        "title": "Failure case: queries that cannot use the index, and the fix (runnable)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT)\")\ndb.execute(\"CREATE INDEX idx_users_email ON users (email)\")\ndb.executemany(\"INSERT INTO users (email) VALUES (?)\", [(f\"User{i}@Example.com\",) for i in range(5000)])\n\ndef plan(sql):\n    return db.execute(\"EXPLAIN QUERY PLAN \" + sql).fetchone()[3]\n\nqueries = {\n    \"exact match\": \"SELECT id FROM users WHERE email = 'User7@Example.com'\",\n    \"function on column\": \"SELECT id FROM users WHERE lower(email) = 'user7@example.com'\",\n    \"leading wildcard\": \"SELECT id FROM users WHERE email LIKE '%7@Example.com'\",\n}\nfor label, sql in queries.items():\n    print(f\"{label:20}\", plan(sql))\n\ndb.execute(\"CREATE INDEX idx_users_email_lower ON users (lower(email))\")\nprint(f\"{'expression index':20}\", plan(queries[\"function on column\"]))",
        "explanation": "Only the exact match uses the index. Wrapping the column in lower() or starting a LIKE pattern with % forces a SCAN, because the sorted order no longer lines up with the question. An expression index on lower(email) fixes the function case; the leading-wildcard case needs a different tool (for example trigram or full-text search in PostgreSQL)."
      }
    ],
    "howItWorks": "A B-tree search starts at the root page, compares the key against sorted separators to pick a child, and repeats until it reaches a **leaf**, which holds the key and a pointer to the table row (or the row itself in a clustered index such as InnoDB's primary key). Leaves are linked, so a range scan finds the start once and then walks sideways. Inserts add a key to a leaf; a full page **splits**, keeping the tree balanced.\n\nThe planner decides whether to use an index from **statistics** about how selective a filter is. If a filter matches a few rows it uses the index; if it matches a large share it scans, since jumping around is costlier than reading sequentially. Stale statistics cause bad plans: run `ANALYZE`.",
    "diagram": "query: WHERE email = 'x'\n\n          [ root:  m | t ]\n          /       |       \\\n   [ a..l ]   [ m..s ]   [ t..z ]     <- internal pages\n     |          |           |\n  leaves (sorted, linked):  ... <-> ... <-> ...\n     each key -> pointer to table row",
    "whyItExists": "Tables are stored in insertion order, which says nothing about where a value is. Scanning is fine at 1,000 rows and unusable at 100 million. Indexes trade space and write cost for read speed; caching or summaries do not help ad-hoc queries.",
    "whenToUse": "Index columns that real queries use in WHERE, JOIN ON and ORDER BY, especially on tables that grow, and foreign key columns in PostgreSQL. Prove the need first with EXPLAIN on realistic data.",
    "whenNotToUse": "Skip indexes on tiny tables, on low-selectivity columns alone, and on write-heavy tables where the read is rare. Measure, add, then re-measure.",
    "commonMistakes": [
      "Indexing every column instead of the columns real queries use, slowing writes for no read benefit.",
      "Wrapping the indexed column in a function or cast in WHERE, so the planner cannot use the index.",
      "Assuming an index is used without checking EXPLAIN, or testing on a tiny dev table where scanning always wins.",
      "Using a leading wildcard LIKE '%term' and expecting a B-tree to help.",
      "Running CREATE INDEX (without CONCURRENTLY) on a busy PostgreSQL table and blocking writes."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain in your own words why a B-tree needs only a few steps to find one row among a hundred million, and draw a three-level tree for the numbers 1 to 20."
      },
      {
        "difficulty": "Medium",
        "prompt": "In SQLite, load 100,000 rows, time a lookup by an unindexed column, add an index, and time it again. Print EXPLAIN QUERY PLAN before and after."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take a 'users' table with a login-by-email query, a 'recent signups' page and a case-insensitive search. Decide which indexes the three queries need and justify each against its write cost."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: write five queries that have an index available but do not use it (function, wildcard, low selectivity, OR, wrong column order) and show each in EXPLAIN. Then fix or accept each one."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page 'indexing runbook': how to find slow queries, read a plan, add an index safely (CONCURRENTLY, off-peak), verify it is used, and find and drop unused indexes."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is an index and what does it cost?",
        "answer": "A separate sorted structure (usually a B-tree) that lets the database find rows without scanning the table. Cost: disk and cache space, and slower writes because every insert, delete and update of indexed columns must maintain each index. So you index for actual query patterns only."
      },
      {
        "question": "Why a B-tree rather than a binary tree or hash table?",
        "answer": "B-tree nodes are wide, matching disk page size, so the tree is shallow and each lookup reads few pages. Sorted keys also support ranges and ORDER BY, which a hash table cannot. A hash index is only for equality."
      },
      {
        "question": "You added an index but the query is still slow. What do you check?",
        "answer": "Run EXPLAIN (ANALYZE in PostgreSQL) to see whether the index is used. If not, look for a function on the column, a type mismatch, a leading wildcard, stale statistics, or a filter matching most rows."
      },
      {
        "question": "How do you add an index to a large production table safely?",
        "answer": "In PostgreSQL use CREATE INDEX CONCURRENTLY so writes are not blocked, run it off-peak, watch for failure leaving an invalid index, and verify with EXPLAIN afterward. In MySQL, check online DDL support for your version."
      },
      {
        "question": "Why might the planner ignore an index on a boolean column?",
        "answer": "When a value matches a large share of rows, jumping to many scattered rows costs more than one sequential scan, so scanning is right. A partial index for the rare value is the usual fix."
      },
      {
        "question": "A table has 15 indexes and inserts are slow. What would you do?",
        "answer": "Look at index usage statistics to find unused, duplicate or prefix-redundant indexes, confirm with query logs that nothing relies on them, and drop them one at a time with a rollback plan. Consider merging overlapping ones into a composite index."
      }
    ],
    "relatedTopics": [
      "composite-and-partial-indexes",
      "query-execution-plans",
      "explain-and-explain-analyze",
      "primary-and-foreign-keys",
      "joins-and-subqueries"
    ],
    "keywords": [
      "index",
      "b-tree",
      "sequential scan",
      "selectivity",
      "explain",
      "create index concurrently",
      "expression index"
    ]
  },
  {
    "id": "composite-and-partial-indexes",
    "title": "Composite and partial indexes",
    "level": "beginner",
    "description": "Phase 3 (Databases): indexes over several columns, over only some rows, or carrying extra columns, for precise speed-ups at lower cost.",
    "explanation": "A **composite index** (multi-column index) is a single B-tree sorted by the first column, then by the second within equal first values, and so on, like a phone book sorted by last name then first name. `CREATE INDEX ON orders (customer_id, created_at)` serves 'orders for customer 7 since June' very well because matching rows sit together in sorted order.\n\n**The leftmost-prefix rule.** The index helps queries that filter on its first column, or the first two, and so on. It helps `WHERE customer_id = 7` and `WHERE customer_id = 7 AND created_at > ...` but generally not `WHERE created_at = ...` alone, just as a phone book is no help for finding everyone named 'Anna' regardless of surname. Put **equality** columns first, then the **range or sort** column. A range column stops later columns from narrowing the search.\n\nA **partial index** includes only rows matching a condition: `CREATE INDEX ON jobs (run_at) WHERE status = 'pending'`. If 0.5% of jobs are pending, the index is tiny, cheap to update, and fast. A query only uses it if the planner can see its `WHERE` implies the index condition. A partial **unique** index also enforces rules like 'one active subscription per customer'.\n\nA **covering index** contains every column a query reads, so the database answers from the index alone without visiting the table (PostgreSQL 11+ adds `INCLUDE (cols)` for payload columns). The cost is a bigger index.\n\n**What actually goes wrong in production**\n- **Wrong column order.** An index on (created_at, customer_id) does not serve the customer lookup; the team added it because 'it has both columns'. Check the query's equality filters and design the order from them.\n- **Partial index never used.** The query says `status = $1` with a parameter, or a slightly different condition, so the planner cannot prove it matches the predicate. Make the query's condition match the index condition literally.\n- **Index sprawl.** Ten overlapping composites. An index on (a, b) already serves queries on `a`, so a separate index on (a) is redundant. Consolidate and drop.",
    "analogy": "A composite index is a phone book sorted by last name, then first name: great for 'Smith, John', useless for 'everyone called John'. A partial index is a short list of only the people on tonight's guest list.",
    "examples": [
      {
        "title": "Leftmost prefix and a covering index (runnable)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INT, created_at TEXT, total INT)\")\ndb.executemany(\n    \"INSERT INTO orders (customer_id, created_at, total) VALUES (?, ?, ?)\",\n    [(i % 500, f\"2026-{1 + i % 12:02}-{1 + i % 28:02}\", i) for i in range(20000)],\n)\ndb.execute(\"CREATE INDEX idx_cust_date ON orders (customer_id, created_at)\")\n\ndef plan(sql):\n    return db.execute(\"EXPLAIN QUERY PLAN \" + sql).fetchone()[3]\n\nprint(\"1:\", plan(\"SELECT id FROM orders WHERE customer_id = 7 AND created_at >= '2026-06-01'\"))\nprint(\"2:\", plan(\"SELECT id FROM orders WHERE customer_id = 7 ORDER BY created_at DESC LIMIT 5\"))\nprint(\"3:\", plan(\"SELECT total FROM orders WHERE created_at = '2026-06-01'\"))\nprint(\"4a:\", plan(\"SELECT total FROM orders WHERE customer_id = 7 AND created_at >= '2026-06-01'\"))\ndb.execute(\"CREATE INDEX idx_cust_date_total ON orders (customer_id, created_at, total)\")\nprint(\"4b:\", plan(\"SELECT total FROM orders WHERE customer_id = 7 AND created_at >= '2026-06-01'\"))",
        "explanation": "Queries 1 and 2 use idx_cust_date because they start with customer_id (query 2 can also avoid a sort). Query 3 filters only on created_at, the second column, so it SCANs. Query 4a needs total, which is not in the index; adding it (4b) makes it COVERING (PostgreSQL: `INCLUDE (total)`).",
        "walkthrough": [
          {
            "code": "CREATE INDEX idx_cust_date ON orders (customer_id, created_at)",
            "explanation": "Sorted by customer_id first, then created_at inside each customer."
          },
          {
            "code": "WHERE customer_id = 7 AND created_at >= '2026-06-01'",
            "explanation": "Equality on the first column, range on the second: the ideal shape, so the plan shows both used for the search."
          },
          {
            "code": "WHERE created_at = '2026-06-01'",
            "explanation": "Skips the leading column, so the index cannot narrow the search and the plan falls back to SCAN."
          },
          {
            "code": "ON orders (customer_id, created_at, total)",
            "explanation": "Adding the selected column lets the query be answered from the index alone: USING COVERING INDEX."
          }
        ]
      },
      {
        "title": "Partial index: tiny, fast, but only for matching queries (runnable)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE jobs (id INTEGER PRIMARY KEY, status TEXT NOT NULL, run_at TEXT)\")\ndb.executemany(\n    \"INSERT INTO jobs (status, run_at) VALUES (?, ?)\",\n    [(\"pending\" if i % 200 == 0 else \"done\", f\"2026-01-{1 + i % 28:02}\") for i in range(20000)],\n)\ndb.execute(\"CREATE INDEX idx_jobs_pending ON jobs (run_at) WHERE status = 'pending'\")\n\ndef plan(sql):\n    return db.execute(\"EXPLAIN QUERY PLAN \" + sql).fetchone()[3]\n\nprint(\"matches predicate :\", plan(\"SELECT id FROM jobs WHERE status = 'pending' ORDER BY run_at\"))\nprint(\"other status      :\", plan(\"SELECT id FROM jobs WHERE status = 'done' ORDER BY run_at\"))\nprint(\"no predicate      :\", plan(\"SELECT id FROM jobs ORDER BY run_at\"))\nsizes = db.execute(\"SELECT COUNT(*) FROM jobs WHERE status = 'pending'\").fetchone()[0]\nprint(\"rows in the partial index:\", sizes, \"of 20000\")",
        "explanation": "Only 100 of 20,000 rows are pending, so the partial index holds just those 100. The pending query reads it; the same query for status 'done' cannot, because those rows are not in the index. PostgreSQL syntax is identical. The query's WHERE must imply the index predicate."
      }
    ],
    "howItWorks": "A composite B-tree compares keys as tuples, left to right. The search descends using the first column; equal first values are then ordered by the second. Rows for `customer_id = 7` are therefore one contiguous run, and within that run `created_at` is already sorted, which is why one index serves both the filter and the `ORDER BY`.",
    "whyItExists": "Real queries filter on several columns and touch a small slice of a table. Single-column indexes combine poorly, and a full index on a skewed column wastes space on rows nobody queries. These variants give index speed with a smaller structure.",
    "whenToUse": "Composite when queries consistently filter on the same column set; put equality columns first. Partial for queues, soft-deleted rows, 'active' flags and uniqueness among a subset. Covering when a hot query reads a few columns and table lookups dominate.",
    "whenNotToUse": "Do not build a composite for every query variant; one well-ordered index often covers several. Avoid partial indexes when queries use varying or parameterized predicates the planner cannot match. Avoid wide covering indexes on write-heavy tables, since they make every write pricier.",
    "commonMistakes": [
      "Ordering composite columns by habit (alphabetical, or as in the table) instead of equality first, then range or sort.",
      "Expecting an (a, b) index to help queries that only filter on b.",
      "Keeping a single-column index on a that is redundant given an (a, b) index.",
      "Writing a partial index and a query whose condition does not literally match, so the index is never used.",
      "Making covering indexes so wide they duplicate the table and slow every write."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Given an index on (country, city, name), say for each of these filters whether it can use the index well: country; city; country + name; country + city; name."
      },
      {
        "difficulty": "Medium",
        "prompt": "In SQLite, create an orders table with 100,000 rows. Design one composite index for 'latest 10 orders for a customer' and show with EXPLAIN QUERY PLAN that it needs no sort."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a job-queue table with status, run_at and priority. Create a partial index for pending jobs, write the worker's 'next job' query so it uses it, and compare the index size with a full index."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: swap the column order, change the query predicate so the partial index no longer matches, and use a parameter in the predicate. Capture each plan, explain why it changed, and fix it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page index design record for one table: its top five queries, the index chosen for each (with column order rationale), the write cost accepted, and the planned review of unused indexes."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the leftmost-prefix rule?",
        "answer": "A composite index on (a, b, c) can narrow searches that constrain a, or a and b, or a, b and c, because it is sorted in that order. It cannot efficiently serve a filter on b alone. So design the order from your queries: equality columns first, then the range or sort column."
      },
      {
        "question": "How do you decide column order in a composite index?",
        "answer": "List the queries. Put columns compared with equality first, preferring the more selective or most shared ones, then the range or ORDER BY column. Confirm with EXPLAIN on realistic data."
      },
      {
        "question": "When would you use a partial index?",
        "answer": "When queries target a small, well-defined slice, such as pending jobs, unprocessed events, or non-deleted rows. It is smaller and cheaper on writes than a full index."
      },
      {
        "question": "What is a covering index and its downside?",
        "answer": "An index holding every column the query needs, so the table is never read (index-only scan). The downside is a larger index and costlier writes."
      },
      {
        "question": "A query has an index on (status, created_at) but is still slow. What do you check?",
        "answer": "Look at the plan for whether it is used and how many rows it still touches. If status has few distinct values, the index narrows little; a partial index on the rare status or a different column order may be better. Also check whether the query fetches columns not in the index, causing many table lookups."
      },
      {
        "question": "You are asked to 'just add an index on every column' for a slow report. What do you do?",
        "answer": "Decline politely and measure instead. Get the actual slow query and its plan, find the filter, join or sort causing the cost, and add one targeted index, ideally composite. Explain that each index slows writes, and re-run the report to confirm."
      }
    ],
    "relatedTopics": [
      "indexes-and-b-tree-indexes",
      "query-execution-plans",
      "explain-and-explain-analyze",
      "joins-and-subqueries"
    ],
    "keywords": [
      "composite index",
      "partial index",
      "covering index",
      "leftmost prefix",
      "index-only scan",
      "include",
      "column order"
    ]
  },
  {
    "id": "query-execution-plans",
    "title": "Query execution plans",
    "level": "beginner",
    "description": "Phase 3 (Databases): how the planner chooses scans, joins and orders from cost estimates, and how to read and steer that choice.",
    "explanation": "A **query plan** is the tree of steps the database runs to answer your SQL. SQL says *what* you want; the **planner** (optimizer) decides *how*: which indexes to use, in what order to join tables, and with which algorithm.\n\nThe planner is **cost-based**. It enumerates candidate plans, estimates each one's cost (pages read, rows processed, CPU) using **statistics** about your tables (row counts, distinct values, value histograms, most common values), and picks the cheapest. The key word is *estimate*: the plan is only as good as the statistics behind it.\n\nBuilding blocks you must recognise:\n- **Sequential scan**: read every row. Best when you need a large fraction of the table, or the table is small.\n- **Index scan / index-only scan / bitmap scan**: use an index to find matching rows. Great for **selective** predicates (few rows match), poor when most rows match, because jumping around is slower than reading in order.\n- **Nested loop join**: for each outer row, look up matches in the inner side. Fast when the outer side is small and the inner side is indexed.\n- **Hash join**: build a hash table of one side, probe with the other. Good for large unsorted inputs with equality conditions.\n\nTwo ideas explain most surprises. **Selectivity** is the fraction of rows a condition keeps; an index on a column where 90% of rows match is useless. **Sargability** means a predicate can use an index: `WHERE lower(email) = ...` or `WHERE created_at::date = ...` wraps the column in a function, so a plain index on the column cannot be used (an expression index can).\n\n**What actually goes wrong in production.**\n1. A report was fast for months, then times out. The table grew and the data skewed; **stale statistics** made the planner expect 100 rows and pick a nested loop over 50,000. Fix: run `ANALYZE` (autovacuum normally does it, but bulk loads can outrun it), and raise the statistics target for skewed columns.\n2. The index exists but is ignored. The query wraps the column in a function or compares mismatched types. Fix: rewrite the predicate or add an expression index, then confirm in the plan.",
    "analogy": "The planner is a GPS: the same trip has many routes, and it picks the one it believes is fastest from its map of traffic. If the map is out of date, it confidently sends you down a closed road.",
    "examples": [
      {
        "title": "Watch the plan change when an index is added (Python sqlite3, runs as-is)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INT, total INT)\")\ndb.executemany(\"INSERT INTO orders (customer_id, total) VALUES (?, ?)\",\n               [(i % 1000, i) for i in range(50000)])\n\ndef plan(sql):\n    for row in db.execute(\"EXPLAIN QUERY PLAN \" + sql):\n        print(\"  \", row[3])\n\nquery = \"SELECT total FROM orders WHERE customer_id = 7\"\nprint(\"before index:\")\nplan(query)\ndb.execute(\"CREATE INDEX idx_orders_customer ON orders (customer_id)\")\nprint(\"after index:\")\nplan(query)",
        "explanation": "SQLite's EXPLAIN QUERY PLAN is simpler than PostgreSQL's, but the idea is identical: the same SQL, a different strategy once an index exists. Expected output: SCAN orders before, SEARCH ... USING INDEX after.",
        "walkthrough": [
          {
            "code": "db.executemany(\"INSERT INTO orders ...\", [...50000 rows...])",
            "explanation": "Enough rows that scanning everything is genuinely wasteful. Plans on tiny tables prove little."
          },
          {
            "code": "plan(query)  # before index",
            "explanation": "With no index on customer_id the only option is SCAN: read all 50,000 rows and filter."
          },
          {
            "code": "CREATE INDEX idx_orders_customer ON orders (customer_id)",
            "explanation": "Gives the planner a new, cheaper access path. It does not change the SQL at all."
          },
          {
            "code": "plan(query)  # after index",
            "explanation": "Now the plan says SEARCH using the index: jump straight to customer 7's rows."
          }
        ]
      },
      {
        "title": "Failure case: predicates that cannot use the index (Python sqlite3, runs as-is)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT)\")\ndb.executemany(\"INSERT INTO users (email) VALUES (?)\",\n               [(\"User%d@Example.com\" % i,) for i in range(20000)])\ndb.execute(\"CREATE INDEX idx_users_email ON users (email)\")\n\ndef plan(label, sql):\n    detail = [row[3] for row in db.execute(\"EXPLAIN QUERY PLAN \" + sql)]\n    print(label, \"->\", detail[0])\n\nplan(\"wrapped in function \", \"SELECT id FROM users WHERE lower(email) = 'user5@example.com'\")\ndb.execute(\"CREATE INDEX idx_users_email_lower ON users (lower(email))\")\nplan(\"expression index    \", \"SELECT id FROM users WHERE lower(email) = 'user5@example.com'\")\nplan(\"leading wildcard    \", \"SELECT id FROM users WHERE email LIKE '%5@Example.com'\")",
        "explanation": "An index on email exists, yet wrapping the column in lower() forces a SCAN. An expression index on lower(email) fixes it, but a leading wildcard still scans. Check the plan after every fix, never assume."
      }
    ],
    "howItWorks": "The query is parsed, then rewritten (views expanded). The planner generates candidate plans: for each table the possible scans, for joins the possible orders and algorithms (it prunes heavily, since join orders grow factorially). Each candidate gets a cost from statistics: estimated rows out of each node, times per-page and per-row cost constants.",
    "whyItExists": "Declarative SQL lets you describe results without coding access paths, and lets the database change strategy as data grows. The alternative, hand-written access paths, is faster only until the data changes shape, and then it silently becomes the bottleneck.",
    "whenToUse": "Read the plan whenever a query is slow, whenever you add an index, and before shipping any query that touches a large or fast-growing table. As an FDE, read it on the customer's real data volume, because their distribution is rarely like your test data.",
    "whenNotToUse": "Do not tune plans for queries that run rarely on small tables; the effort costs more than the saving. Do not reach for planner hints or forced settings first: fix statistics, the predicate, or the index, because forcing a plan breaks when the data changes.",
    "commonMistakes": [
      "Tuning on an empty or tiny dev database, where a sequential scan is correctly chosen, then being surprised in production.",
      "Adding an index without checking the plan uses it; wrapped columns, type mismatches and leading wildcards silently bypass it.",
      "Assuming an index scan is always faster than a seq scan; for low-selectivity filters the seq scan is often cheaper and the planner is right.",
      "Ignoring stale statistics after a bulk load or big delete, and never running ANALYZE.",
      "Optimising one parameter value without testing the skewed ones (the largest tenant, a very common status)."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the plan tree for a query joining customers to orders with a filter on orders.status. Label each node as a scan or a join, and say which join algorithm you would expect for a tiny outer side with an indexed inner side, and which for two large unsorted inputs."
      },
      {
        "difficulty": "Medium",
        "prompt": "In Python with sqlite3, create a table with 100,000 rows, run EXPLAIN QUERY PLAN for three queries (equality filter, range filter, function-wrapped filter), add indexes until each uses one, and print before/after plans."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take a customer-style schema (accounts, invoices, line_items) with a slow monthly report query. Generate realistic volumes, capture the plan, propose the smallest set of indexes, and record plan before/after for each."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: load a skewed column (99% 'done', 1% 'open'), query for each value, and compare plans. Then bulk-insert a new skew without running ANALYZE and show the plan degrading. Write down how you would detect and fix each case."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook, 'Slow query triage': how to capture the real plan safely, a checklist (statistics, predicate shape, index, join order, parameter skew), when to add an index vs rewrite SQL, and what to hand the customer's DBA."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a query plan and who decides it?",
        "answer": "It is the tree of operations the database executes to answer a query. The cost-based planner picks it by estimating the cost of candidate plans from table statistics. You describe the result in SQL and the planner chooses the access paths and join algorithms."
      },
      {
        "question": "Why might the database ignore an index you created?",
        "answer": "Common causes: the predicate is not sargable (function on the column, mismatched types, leading wildcard), the filter is not selective so a seq scan is cheaper, the table is small, or statistics are stale. I confirm with the plan, then fix the predicate, add an expression or partial index, or run ANALYZE."
      },
      {
        "question": "Compare nested loop, hash and merge joins.",
        "answer": "Nested loop probes the inner side per outer row, so it wins with a small outer side and an indexed inner. Hash join builds a hash table of one input and suits large, unsorted equality joins. Merge join walks two sorted inputs, good when indexes already provide order. The planner picks by estimated row counts, so bad estimates lead to the wrong one."
      },
      {
        "question": "A query got 50x slower overnight with no code change. What do you check?",
        "answer": "First the actual plan versus the last known good one, and estimated versus actual rows. Likely suspects are stale statistics after a bulk load, data skew, or a plan flip at a row-count threshold. I run ANALYZE, compare plans, and only then consider index or query changes."
      },
      {
        "question": "Why is an index scan not always better than a sequential scan?",
        "answer": "An index lookup does random page reads per matching row. When a large fraction of the table matches, reading sequentially is cheaper. The planner models this, so a seq scan on a low-selectivity filter is usually correct."
      },
      {
        "question": "The customer wants you to add an index on every column. What do you say?",
        "answer": "Every index slows inserts and updates, uses storage, and adds maintenance. I would ask for the slow queries, check their plans on real data, and add only indexes that the plans justify. I would also review for unused indexes afterwards."
      }
    ],
    "relatedTopics": [
      "explain-and-explain-analyze",
      "indexes-and-b-tree-indexes",
      "composite-and-partial-indexes",
      "joins-and-subqueries"
    ],
    "keywords": [
      "query plan",
      "planner",
      "cost-based optimizer",
      "seq scan",
      "index scan",
      "hash join",
      "statistics",
      "sargable"
    ]
  },
  {
    "id": "explain-and-explain-analyze",
    "title": "EXPLAIN and EXPLAIN ANALYZE",
    "level": "beginner",
    "description": "Phase 3 (Databases): reading estimated versus actual plans, spotting the real bottleneck, and running ANALYZE safely.",
    "explanation": "`EXPLAIN` asks the database to print the plan it would use, with **estimates**, without running the query. `EXPLAIN ANALYZE` (PostgreSQL syntax; other databases use similar names, and the output varies by engine) **runs** the query for real and adds **actual** times and row counts per node. Estimated numbers tell you what the planner believed; actual numbers tell you what happened.\n\nHow to read PostgreSQL-style output. Each node shows `cost=start..total`, estimated `rows` and `width`, and with ANALYZE: `actual time=first..last`, actual `rows`, and `loops`. Read from the most indented node upward. **Times are per loop and averaged**, so a node inside a nested loop with `loops=10000` costs its time multiplied by 10,000.\n\nA routine for finding the problem:\n1. Find the node with the biggest **actual** total time (remember the loops multiplier).\n2. Compare estimated and actual rows on it and its children. A gap of 10x or more means the planner was misled, usually by stale or insufficient statistics, or correlated columns.\n3. Look for `Rows Removed by Filter` far larger than rows returned: you scan a lot to keep a little, so an index is probably missing.\n4. Look for sorts or hashes spilling to disk, and for high `read` buffers meaning cold cache.\n\n**ANALYZE really executes the statement.** `EXPLAIN ANALYZE DELETE ...` deletes rows. Wrap writes in `BEGIN; ... ROLLBACK;`. Also, timing overhead and a warm cache mean a single run is a sample, not a benchmark; run twice and compare.\n\n**What actually goes wrong in production.**\n1. Someone runs EXPLAIN ANALYZE on an UPDATE against production and changes data. Fix: always use a transaction with rollback, and a read-only role for investigation.\n2. The team trusts plain EXPLAIN, which looks fine (cheap index scan), while the real run is slow because estimates were wrong by 1000x. Fix: use ANALYZE on a realistic copy, and compare estimated to actual.\n3. The plan is fast in the SQL console but slow in the app because the app uses a prepared statement with a generic plan or different parameters. Fix: capture the plan for the app's real parameters (and consider auto_explain for slow queries).",
    "analogy": "EXPLAIN is the route on a map with predicted travel times. EXPLAIN ANALYZE is the same drive with a stopwatch, and it reveals which stretch really took the time.",
    "examples": [
      {
        "title": "Plan is not execution: see the plan, then the real count (Python sqlite3, runs as-is)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE events (id INTEGER PRIMARY KEY, kind TEXT)\")\ndb.executemany(\"INSERT INTO events (kind) VALUES (?)\",\n               [(\"click\" if i % 100 else \"purchase\",) for i in range(200000)])\ndb.execute(\"CREATE INDEX idx_events_kind ON events (kind)\")\n\nsql = \"SELECT count(*) FROM events WHERE kind = 'purchase'\"\nprint(\"plan only (nothing executed):\")\nfor row in db.execute(\"EXPLAIN QUERY PLAN \" + sql):\n    print(\"  \", row[3])\n\nprint(\"actual rows counted:\", db.execute(sql).fetchone()[0])",
        "explanation": "EXPLAIN QUERY PLAN prints the strategy and executes nothing; only the second statement touches the rows. SQLite has no ANALYZE-style timing output, so the PostgreSQL example next shows that part (not run here).",
        "walkthrough": [
          {
            "code": "CREATE INDEX idx_events_kind ON events (kind)",
            "explanation": "Index on a column where 'purchase' is rare (1%), a selective filter."
          },
          {
            "code": "db.execute(\"EXPLAIN QUERY PLAN \" + sql)",
            "explanation": "Asks only for the plan. No rows are counted, so this is safe and instant, like plain EXPLAIN."
          },
          {
            "code": "row[3]",
            "explanation": "The plan text: it reports SEARCH using the covering index, not a scan."
          },
          {
            "code": "db.execute(sql).fetchone()[0]",
            "explanation": "Only now is the query executed and the real answer (2000) obtained, the analogue of EXPLAIN ANALYZE adding actuals."
          }
        ]
      },
      {
        "title": "Failure case: ANALYZE on a write, rolled back safely (PostgreSQL, not run here)",
        "language": "sql",
        "code": "BEGIN;\nEXPLAIN (ANALYZE, BUFFERS)\nDELETE FROM sessions WHERE expires_at < now();\nROLLBACK;\n\nSET LOCAL statement_timeout = '5s';\nEXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT)\nSELECT * FROM events WHERE user_id = 42 ORDER BY created_at DESC LIMIT 20;",
        "explanation": "EXPLAIN ANALYZE executes the DELETE, so the BEGIN and ROLLBACK pair keeps the data intact while still showing real timings and row counts. SET LOCAL statement_timeout bounds how long an investigation can hurt. In the output, compare 'rows=' with 'actual rows=' on each node; PostgreSQL syntax shown, other engines differ. This script was not run against a live server."
      }
    ],
    "howItWorks": "Plain EXPLAIN stops after planning and prints the chosen plan tree with cost estimates. EXPLAIN ANALYZE plans, then executes the query to completion while the executor records per node: time to first and last row, rows produced, and loop count; results are discarded and the plan printed with those actuals alongside the estimates.",
    "whyItExists": "Without it, tuning is guessing. The planner's choice is invisible in the SQL, so the database exposes it, and ANALYZE adds ground truth so you can see where the planner's beliefs and reality part ways.",
    "whenToUse": "Use plain EXPLAIN for a quick, safe look at the strategy or to check an index is picked. Use EXPLAIN ANALYZE, on a replica or inside a rolled-back transaction, when you need to know where the time actually goes or whether estimates are wrong.",
    "whenNotToUse": "Do not run ANALYZE on destructive or very long statements against production without a transaction, timeout and a plan to stop it. Do not treat one run's timings as a benchmark; use proper load testing, or slow-query logging such as auto_explain, to capture real traffic behaviour.",
    "commonMistakes": [
      "Running EXPLAIN ANALYZE on INSERT, UPDATE or DELETE without BEGIN and ROLLBACK, and changing live data.",
      "Reading only the top total cost and ignoring the loops multiplier on inner nodes.",
      "Looking only at estimates from plain EXPLAIN and trusting them without comparing actual rows.",
      "Benchmarking from a single cold or warm run; the first run reads from disk and later runs hit cache.",
      "Tuning against a tiny dev database whose plans differ completely from production volumes."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Given a sample EXPLAIN ANALYZE output (find one in the PostgreSQL docs), annotate it: which node is slowest, what loops means, and where estimated and actual rows differ."
      },
      {
        "difficulty": "Medium",
        "prompt": "Using Python sqlite3, write a helper that prints the plan for any SQL and then times the real execution with time.perf_counter, run it for three queries, and print a two-column comparison."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take a slow dashboard query, capture its plan with ANALYZE and BUFFERS in a rolled-back transaction on a copy of realistic data, change one thing at a time (index, rewrite, ANALYZE), and keep a table of plan time per change."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: create a skewed table, make estimates wrong by bulk-loading after the last ANALYZE, show estimated 100 rows versus actual 50,000, fix with ANALYZE, then show the DELETE-without-rollback mistake on a throwaway database and explain how you would prevent it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page 'Reading a plan' guide for a customer's team: safe-capture steps (transaction, timeout, replica), a node-by-node reading order, the estimated-vs-actual check, and the information to attach to a slow-query ticket."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between EXPLAIN and EXPLAIN ANALYZE?",
        "answer": "EXPLAIN shows the planner's chosen plan with estimated costs and rows and does not run the query. EXPLAIN ANALYZE executes it and adds actual times, row counts and loops. The comparison between the two shows where the planner's estimates were wrong."
      },
      {
        "question": "A plan shows estimated rows=10 and actual rows=100000. What does that tell you and what do you do?",
        "answer": "The planner was badly misled, so it probably chose the wrong join type or scan. Common causes are stale statistics, skew, or correlated columns. I run ANALYZE, consider a higher statistics target or extended statistics, and re-check the plan."
      },
      {
        "question": "Is it safe to run EXPLAIN ANALYZE on production?",
        "answer": "Not by default. It executes the statement, so writes happen and long queries consume resources. I wrap writes in a transaction and roll back, set a statement timeout, use a read-only role, and prefer a replica or a restored copy."
      },
      {
        "question": "The query is fast in psql but slow from the application. How do you investigate?",
        "answer": "Check whether the app uses prepared statements or an ORM that sends different parameters or types, so the plan differs from what I ran. I capture the plan with the app's actual parameters, perhaps via auto_explain or slow-query logs, compare, and look for implicit casts or generic plans."
      },
      {
        "question": "What does loops mean in a node, and why does it matter?",
        "answer": "It is how many times the node executed, typically as the inner side of a nested loop. The reported actual time and rows are per-loop averages, so the true cost is time multiplied by loops. A cheap-looking node with a large loop count is often the real bottleneck."
      },
      {
        "question": "How would you hand a plan investigation to a customer DBA?",
        "answer": "I would give them the SQL with real parameters, server version, table sizes, the plan from ANALYZE with BUFFERS, what I changed and the before/after timings. That makes the finding reproducible and lets them judge the index or statistics change against their wider workload."
      }
    ],
    "relatedTopics": [
      "query-execution-plans",
      "indexes-and-b-tree-indexes",
      "transactions",
      "connection-pooling"
    ],
    "keywords": [
      "EXPLAIN",
      "EXPLAIN ANALYZE",
      "BUFFERS",
      "actual rows",
      "loops",
      "statement_timeout",
      "auto_explain"
    ]
  },
  {
    "id": "transactions",
    "title": "Transactions",
    "level": "beginner",
    "description": "Phase 3 (Databases): grouping statements so they commit or roll back together, and keeping them short, safe and retry-friendly.",
    "explanation": "x `BEGIN` starts it, `COMMIT` makes every change permanent at once, and `ROLLBACK` discards them all.\n\nMental model: inside a transaction you work on a private view of the data. Other sessions do not see your changes until commit (exactly what they see depends on the **isolation level**). If your code crashes, the connection drops, or a statement fails, the database rolls the transaction back and nothing partial remains.\n\nRules a senior follows:\n- **Keep transactions short.** An open transaction holds locks and (in MVCC systems like PostgreSQL) stops old row versions being cleaned up. Open, do the work, commit.\n- **Never call slow external services inside one** (HTTP calls, emails, queues). The database sits holding locks while the network is slow, and you cannot roll back an email.\n- **Be ready to retry.** Deadlocks and serialization failures are normal; the database aborts one transaction and the application must run the whole thing again.\n\n**What actually goes wrong in production.**\n1. A request opens a transaction, then calls a slow third-party API. Under load, connections pile up holding locks, the pool is exhausted, and the whole app stalls. Fix: do the external call before or after, and keep the transaction to database work only.\n2. A client retries after a timeout though the first attempt had committed, so the payment is recorded twice. Fix: a unique idempotency key checked inside the transaction, as in the second example.",
    "analogy": "A transaction is a shopping basket at the till: you pay for everything and walk out, or you put it all back. There is no leaving with half the items paid for.",
    "examples": [
      {
        "title": "Money transfer: commit, and rollback when a rule fails (Python sqlite3, runs as-is)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\", isolation_level=None)\ndb.execute(\"CREATE TABLE accounts (id TEXT PRIMARY KEY, balance INT CHECK (balance >= 0))\")\ndb.execute(\"INSERT INTO accounts VALUES ('alice', 100), ('bob', 20)\")\n\ndef transfer(src, dst, amount):\n    db.execute(\"BEGIN\")\n    try:\n        db.execute(\"UPDATE accounts SET balance = balance - ? WHERE id = ?\", (amount, src))\n        db.execute(\"UPDATE accounts SET balance = balance + ? WHERE id = ?\", (amount, dst))\n        db.execute(\"COMMIT\")\n        return \"committed\"\n    except sqlite3.IntegrityError as error:\n        db.execute(\"ROLLBACK\")\n        return \"rolled back: \" + str(error)\n\nprint(transfer(\"alice\", \"bob\", 30))\nprint(transfer(\"alice\", \"bob\", 500))\nprint(db.execute(\"SELECT * FROM accounts ORDER BY id\").fetchall())",
        "explanation": "The second transfer would take Alice below zero, the CHECK constraint fails on the first UPDATE, and ROLLBACK leaves balances unchanged (70 and 50 after the first transfer only).",
        "walkthrough": [
          {
            "code": "CHECK (balance >= 0)",
            "explanation": "A constraint the database enforces, so a bad change fails loudly instead of corrupting data."
          },
          {
            "code": "db.execute(\"BEGIN\")",
            "explanation": "Start the unit of work. Both UPDATEs belong to it."
          },
          {
            "code": "UPDATE ... balance - ? ; UPDATE ... balance + ?",
            "explanation": "Debit then credit. If only one applied, money would vanish or appear."
          },
          {
            "code": "db.execute(\"COMMIT\")",
            "explanation": "Both changes become permanent together."
          },
          {
            "code": "except sqlite3.IntegrityError: db.execute(\"ROLLBACK\")",
            "explanation": "Any failure undoes everything in the transaction. Catching the narrow error means unexpected bugs still surface."
          }
        ]
      },
      {
        "title": "Failure case: crash mid-transaction and a duplicate retry (Python sqlite3, runs as-is)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\", isolation_level=None)\ndb.execute(\"CREATE TABLE payments (key TEXT PRIMARY KEY, amount INT)\")\ndb.execute(\"CREATE TABLE ledger (id INTEGER PRIMARY KEY, amount INT)\")\n\ndef record_payment(key, amount, crash_after_ledger=False):\n    db.execute(\"BEGIN\")\n    try:\n        db.execute(\"INSERT INTO payments VALUES (?, ?)\", (key, amount))\n        db.execute(\"INSERT INTO ledger (amount) VALUES (?)\", (amount,))\n        if crash_after_ledger:\n            raise RuntimeError(\"process died before commit\")\n        db.execute(\"COMMIT\")\n        return \"applied\"\n    except sqlite3.IntegrityError:\n        db.execute(\"ROLLBACK\")\n        return \"duplicate ignored\"\n    except RuntimeError as error:\n        db.execute(\"ROLLBACK\")\n        return \"failed: \" + str(error)\n\nprint(record_payment(\"pay-1\", 50, crash_after_ledger=True))\nprint(db.execute(\"SELECT count(*) FROM ledger\").fetchone()[0], \"ledger rows after crash\")\nprint(record_payment(\"pay-1\", 50))\nprint(record_payment(\"pay-1\", 50))\nprint(db.execute(\"SELECT count(*) FROM ledger\").fetchone()[0], \"ledger rows after retries\")",
        "explanation": "The first attempt dies after writing the ledger row, but the rollback removes it, so 0 rows remain. The retry applies once, and the repeat is rejected by the primary key on the idempotency key. This is the pattern for safe client retries."
      }
    ],
    "howItWorks": "Databases implement atomicity with a **write-ahead log** (WAL): changes are recorded in a sequential log before data files are touched. Commit means the log record is flushed to durable storage. On crash, the database replays committed work from the log and discards uncommitted work. PostgreSQL uses **MVCC** (multi-version concurrency control): writers create new row versions and readers see a consistent snapshot, so readers rarely block writers.",
    "whyItExists": "Real operations span several rows, and failures (crashes, constraint violations, lost connections) happen at any point. Transactions give an all-or-nothing guarantee so application code does not need hand-written cleanup for every partial state.",
    "whenToUse": "Use one whenever several writes must succeed or fail together, or when a read-then-write must be consistent (check balance, then debit). Use a transaction per business action, with constraints and unique keys as the safety net.",
    "whenNotToUse": "Do not hold one across user think-time, network calls, or large batch jobs; split batches into chunks that each commit.",
    "commonMistakes": [
      "Calling an external API or sending an email inside an open transaction, holding locks for as long as the network takes.",
      "Assuming two autocommit statements are atomic because they ran back to back.",
      "Catching an error and continuing without rolling back, leaving a PostgreSQL transaction in an aborted state or committing half the work.",
      "No retry logic for deadlocks or serialization failures, which are expected under concurrency.",
      "Leaving a transaction open (idle in transaction) after an error path, which blocks other sessions and cleanup."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain in your own words what happens to each of these if the process crashes: a COMMIT already returned, a COMMIT in flight, and a transaction with no COMMIT yet. Then classify five operations (transfer, send email, insert order+items, read a page, cache update) as needing a transaction or not."
      },
      {
        "difficulty": "Medium",
        "prompt": "Using sqlite3, implement place_order(items) that inserts an order row and its item rows and decrements stock in one transaction, rolling back if stock would go negative. Print table state after success and failure."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a tiny payments service function with an idempotency key table, the transaction around ledger writes, and a transactional outbox table for 'send receipt'. A separate loop drains the outbox and marks rows sent."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: simulate a crash after the first of two writes (no transaction, then with one), a duplicate retry, and a slow call inside the transaction with two connections to show a blocked writer. Record what you observe in each case."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record 'Transaction boundaries in service X': where BEGIN and COMMIT live, what is forbidden inside, retry policy for deadlocks, idempotency approach, and how external side effects are handled (outbox)."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a transaction and why use one?",
        "answer": "A transaction groups statements so they commit or roll back as one unit. It prevents partial updates when something fails midway, and with the right isolation it keeps concurrent work from seeing half-done changes."
      },
      {
        "question": "Why should you not call an external API inside a transaction?",
        "answer": "The transaction holds locks and a connection for as long as the call takes, and the call is unpredictable. Under load that exhausts the pool and blocks other writers. Also a rollback cannot undo the external effect. I would do the call outside, or use an outbox so a worker does it after commit."
      },
      {
        "question": "A payment was recorded twice after a client timeout. What happened and how do you prevent it?",
        "answer": "The first request committed but the response was lost, so the client retried. Prevent it with an idempotency key stored under a unique constraint inside the same transaction, so a repeat returns the earlier result or is ignored instead of doing the work again."
      },
      {
        "question": "Two statements in an app both ran, but only one change persisted. How?",
        "answer": "Likely autocommit or a missing transaction boundary: the first statement committed on its own and the second failed, or an error was swallowed and the session rolled back. I would check the driver's autocommit behaviour and wrap the business action in one explicit transaction."
      },
      {
        "question": "What should the application do on a deadlock or serialization failure?",
        "answer": "Treat it as retryable: roll back, then rerun the entire transaction, ideally with a small randomised backoff and a retry limit. The transaction body must be safe to re-run, so avoid external side effects inside it."
      },
      {
        "question": "How would you make a multi-step workflow across a database and a message queue reliable?",
        "answer": "Use the transactional outbox: write the data and an event row in one local transaction, and have a relay publish events with retries. Consumers should be idempotent because delivery is at least once. A single transaction cannot span both systems."
      }
    ],
    "relatedTopics": [
      "acid-properties",
      "isolation-levels",
      "locks-and-deadlocks",
      "optimistic-and-pessimistic-locking",
      "connection-pooling"
    ],
    "keywords": [
      "transaction",
      "COMMIT",
      "ROLLBACK",
      "savepoint",
      "autocommit",
      "idempotency key",
      "outbox",
      "WAL"
    ]
  },
  {
    "id": "acid-properties",
    "title": "ACID properties",
    "level": "beginner",
    "description": "Phase 3 (Databases): what atomicity, consistency, isolation and durability each guarantee, what they do not, and how they break.",
    "explanation": "**ACID** is the checklist of guarantees a transactional database gives. Each letter answers a different failure.\n\n- **Atomicity**: all of a transaction's changes happen or none do. Defends against crashes and errors midway.\n- **Consistency**: a transaction takes the database from one valid state to another, meaning every declared constraint (primary key, foreign key, CHECK, NOT NULL, unique) holds at commit. The database enforces the rules you declare; it cannot know business rules you never encoded.\n- **Isolation**: concurrent transactions do not interfere in ways the isolation level forbids. Each behaves, to a degree, as if it ran alone.\n- **Durability**: once COMMIT returns, the data survives a crash or power loss, usually because the write-ahead log was flushed to disk before returning.\n\nThe honest nuances a senior should know. **Isolation is a dial, not a switch**: weaker levels (read committed, the common default in PostgreSQL) allow anomalies such as non-repeatable reads, and even stronger ones differ by engine. **Durability has settings**: turning off the synchronous flush (for example PostgreSQL's `synchronous_commit` off) trades a small window of possible loss for speed, and a single disk is not durable against its own failure without replication or backups. **ACID consistency is not distributed or eventual consistency.**",
    "analogy": "A bank teller completes your whole transfer or none of it (atomic), refuses transfers that break the rules (consistent), serves each customer without mixing slips (isolated), and writes the result in a ledger that survives a power cut (durable).",
    "examples": [
      {
        "title": "Atomicity and consistency: the schema rejects an invalid reservation (Python sqlite3, runs as-is)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\", isolation_level=None)\ndb.execute(\"\"\"CREATE TABLE stock (\n    sku TEXT PRIMARY KEY,\n    on_hand INT NOT NULL CHECK (on_hand >= 0))\"\"\")\ndb.execute(\"\"\"CREATE TABLE reservations (\n    id INTEGER PRIMARY KEY,\n    sku TEXT NOT NULL REFERENCES stock (sku),\n    qty INT NOT NULL)\"\"\")\ndb.execute(\"INSERT INTO stock VALUES ('widget', 5)\")\n\ndef reserve(sku, qty):\n    db.execute(\"BEGIN\")\n    try:\n        db.execute(\"INSERT INTO reservations (sku, qty) VALUES (?, ?)\", (sku, qty))\n        db.execute(\"UPDATE stock SET on_hand = on_hand - ? WHERE sku = ?\", (qty, sku))\n        db.execute(\"COMMIT\")\n        return \"reserved\"\n    except sqlite3.IntegrityError as error:\n        db.execute(\"ROLLBACK\")\n        return \"rejected: \" + str(error)\n\nprint(reserve(\"widget\", 3))\nprint(reserve(\"widget\", 3))\nprint(db.execute(\"SELECT on_hand FROM stock\").fetchone()[0], \"on hand,\",\n      db.execute(\"SELECT count(*) FROM reservations\").fetchone()[0], \"reservations\")",
        "explanation": "The first reservation succeeds. The second would drive on_hand below zero; the CHECK fails on the UPDATE after the INSERT already happened, and ROLLBACK also removes that INSERT. Final state: 2 on hand, 1 reservation, consistent.",
        "walkthrough": [
          {
            "code": "on_hand INT NOT NULL CHECK (on_hand >= 0)",
            "explanation": "The business rule 'no negative stock' lives in the schema, so every code path obeys it."
          },
          {
            "code": "REFERENCES stock (sku)",
            "explanation": "A foreign key ties each reservation to a real product. This is consistency declared as data."
          },
          {
            "code": "reserve(\"widget\", 3)  # first call",
            "explanation": "Stock goes 5 to 2 and a reservation row exists. Commit makes both permanent."
          },
          {
            "code": "reserve(\"widget\", 3)  # second call",
            "explanation": "3 > 2 so the CHECK raises. The earlier INSERT in this transaction is rolled back too, leaving no orphan reservation."
          }
        ]
      },
      {
        "title": "Isolation and durability: uncommitted changes stay private, committed ones survive (Python sqlite3, runs as-is)",
        "language": "python",
        "code": "import os, sqlite3, tempfile\n\npath = os.path.join(tempfile.mkdtemp(), \"demo.db\")\nwriter = sqlite3.connect(path, isolation_level=None)\nreader = sqlite3.connect(path, isolation_level=None)\nwriter.execute(\"CREATE TABLE notes (body TEXT)\")\n\nwriter.execute(\"BEGIN\")\nwriter.execute(\"INSERT INTO notes VALUES ('draft')\")\nprint(\"reader sees before commit:\", reader.execute(\"SELECT count(*) FROM notes\").fetchone()[0])\nwriter.execute(\"COMMIT\")\nprint(\"reader sees after commit :\", reader.execute(\"SELECT count(*) FROM notes\").fetchone()[0])\n\nwriter.close()\nreopened = sqlite3.connect(path)\nprint(\"after reopening the file :\", reopened.execute(\"SELECT body FROM notes\").fetchall())",
        "explanation": "Two connections to one file. The reader sees 0 rows until the writer commits, then 1. After closing and reopening the file, the row is still there. This is a small model of isolation plus durability; SQLite's locking differs from PostgreSQL's MVCC, and real durability depends on fsync settings and storage."
      }
    ],
    "howItWorks": "**Atomicity and durability** commonly rely on the write-ahead log: log the change, flush the log on commit, apply to data files later. After a crash, recovery replays committed log records and ignores uncommitted ones. **Isolation** is implemented with locks, with MVCC snapshots, or both, depending on the engine and level. **Consistency** is enforced by checking constraints and triggers as statements run or at commit (deferrable constraints are checked at commit).",
    "whyItExists": "Applications need data they can trust under crashes and concurrency. ACID packages the guarantees so developers reason about one unit of work at a time instead of every failure interleaving. The alternative, application-level recovery code, is hard to get right.",
    "whenToUse": "Rely on ACID for money, inventory, bookings, identity and anything where partial or lost writes cause real harm. Use a relational database with proper constraints and transactions as the default system of record.",
    "whenNotToUse": "Strict ACID across many nodes costs latency and availability. For high-volume event logs, caches, analytics or feeds, eventual consistency or relaxed durability may be the better trade, provided the customer accepts the failure modes explicitly.",
    "commonMistakes": [
      "Believing 'ACID' means fully serialized execution; at the default isolation level anomalies like non-repeatable reads and write skew still occur.",
      "Confusing ACID consistency with distributed or eventual consistency.",
      "Enforcing invariants only in application code, not in constraints, so a second service or a script can break them.",
      "Assuming a commit is on disk when synchronous commit or fsync is relaxed, or when the disk write cache lies.",
      "Equating durability with backups; durability survives a crash, backups survive deletion, corruption and disasters."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For each of A, C, I and D, write one sentence on what it protects against and give one concrete failure you would see if it were missing (for example a crash between two UPDATEs)."
      },
      {
        "difficulty": "Medium",
        "prompt": "With sqlite3, build an order system whose schema enforces: unique order numbers, line items referencing real orders, quantity > 0. Write tests showing each violation is rejected and that the failed transaction leaves no partial rows."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: model a ticket-booking table for a small venue. Prevent double-booking with a UNIQUE constraint on (event, seat) and show two concurrent connections racing for the same seat, with one losing cleanly."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: demonstrate a lost update by two sessions doing read-modify-write, then fix it three ways (atomic UPDATE, row lock, version column). Also write down what a crash would lose if synchronous commit were off."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page 'Data guarantees' note for a customer system: which tables rely on which ACID properties, the isolation level and commit settings in use, the constraints that guard invariants, and the backup and recovery expectations."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Explain ACID with an example.",
        "answer": "In a bank transfer, atomicity means debit and credit both happen or neither. Consistency means constraints like non-negative balance hold afterwards. Isolation means other transactions don't see the half-finished state. Durability means once the commit returns, the transfer survives a crash."
      },
      {
        "question": "Which ACID property is the odd one out and why?",
        "answer": "Consistency. A, I and D are guarantees the database engine provides on its own, while C depends on the constraints and rules you define in the schema. The database enforces declared invariants; it cannot enforce rules you never expressed."
      },
      {
        "question": "Does ACID mean transactions run one at a time?",
        "answer": "No. Isolation levels are a spectrum. Only serializable guarantees results equivalent to some serial order, and it can require retries. Defaults like read committed allow anomalies, so for read-modify-write logic you need atomic updates, locks, or a stronger level."
      },
      {
        "question": "How does a database provide durability?",
        "answer": "Commonly through a write-ahead log: the change is appended to the log and flushed to stable storage before COMMIT returns, and data files are updated later. After a crash, recovery replays the log. Settings like asynchronous commit trade a small loss window for speed, and replication or backups protect against disk loss."
      },
      {
        "question": "Two users bought the last item. What went wrong and how do you fix it?",
        "answer": "Both transactions read stock = 1, then wrote, a classic lost update under read committed. I would use an atomic conditional update (`UPDATE ... SET qty = qty - 1 WHERE qty > 0` and check the row count), or lock the row with SELECT FOR UPDATE, or use optimistic versioning, and keep a CHECK constraint as a final safety net."
      },
      {
        "question": "A customer asks if they can disable fsync to make writes faster. What do you say?",
        "answer": "It can speed writes a lot, but a crash or power loss may lose or corrupt data, so we only do it for data that can be rebuilt, such as a staging load or a cache. For the system of record I would keep durable commits, and fix performance via batching, indexes, hardware or a relaxed per-transaction setting where small loss is acceptable."
      }
    ],
    "relatedTopics": [
      "transactions",
      "isolation-levels",
      "locks-and-deadlocks",
      "tables-constraints-and-relationships",
      "database-backups-and-recovery"
    ],
    "keywords": [
      "ACID",
      "atomicity",
      "consistency",
      "isolation",
      "durability",
      "write-ahead log",
      "MVCC",
      "constraints"
    ]
  },
  {
    "id": "isolation-levels",
    "title": "Isolation levels",
    "level": "beginner",
    "description": "Phase 3 (Databases): how much concurrent transactions can see of each other, the anomalies each level allows, and how to retry safely.",
    "explanation": "**Isolation** is the I in ACID: how much one running transaction can see of another's work. Perfect isolation (every transaction behaves as if it ran alone) is expensive, so SQL defines levels that trade safety for concurrency. You pick a level per transaction, and the default is rarely the one you would choose after thinking about the problem.\n\nThe levels are defined by the **anomalies** they allow:\n- **Non-repeatable read**: a row read twice changes because someone committed in between.\n- **Phantom**: a re-run query returns new matching rows.\n- **Lost update**: two transactions read a value, both write, and one overwrites the other.\n- **Write skew**: two transactions read overlapping data, write different rows, and together break a rule neither broke alone.\n\nThe levels, as commonly implemented (varies by engine):\n- **Read Committed**: each statement sees data committed before it started. The PostgreSQL default. Allows everything above.\n- **Repeatable Read**: one snapshot per transaction. In PostgreSQL it prevents phantoms but still allows write skew.\n- **Serializable**: the result equals some one-at-a-time order. PostgreSQL detects dangerous patterns and **aborts** a transaction with SQLSTATE `40001`, so your code must retry.\n\nEngines use **MVCC**: readers use the row version matching their snapshot, so readers do not block writers.\n\n**What actually goes wrong in production**\n- **Check-then-act at Read Committed**: code reads a balance, checks it is enough, then updates. Two requests both pass the check and the account goes negative. Fix: an atomic `UPDATE ... WHERE balance >= x`, `SELECT ... FOR UPDATE`, or Serializable with retry.\n- **Write skew**: two doctors both go off call because each saw the other still on. Fix: Serializable, or lock the rows the rule depends on.\n- **Serializable without retry**: users see random 500s with `40001`. Fix: a bounded retry loop around the whole transaction, with no external side effects inside.",
    "analogy": "Two people editing a shared spreadsheet: Read Committed is seeing every saved change the moment it appears, Repeatable Read is working from a printout taken when you started, and Serializable is a librarian who makes you redo your work whenever someone else's change would have made it wrong.",
    "examples": [
      {
        "title": "A transaction keeps its snapshot (SQLite, WAL mode)",
        "code": "import sqlite3, os, tempfile\npath = os.path.join(tempfile.mkdtemp(), \"app.db\")\nsetup = sqlite3.connect(path, isolation_level=None)\nsetup.execute(\"PRAGMA journal_mode=WAL\")\nsetup.execute(\"CREATE TABLE account (id INTEGER PRIMARY KEY, balance INTEGER)\")\nsetup.execute(\"INSERT INTO account VALUES (1, 100)\")\nreader = sqlite3.connect(path, isolation_level=None)\nwriter = sqlite3.connect(path, isolation_level=None)\nreader.execute(\"BEGIN\")\nprint(\"first read:\", reader.execute(\"SELECT balance FROM account\").fetchone()[0])\nwriter.execute(\"UPDATE account SET balance = 40 WHERE id = 1\")\nprint(\"same transaction, second read:\", reader.execute(\"SELECT balance FROM account\").fetchone()[0])\nreader.execute(\"COMMIT\")\nprint(\"new transaction:\", reader.execute(\"SELECT balance FROM account\").fetchone()[0])",
        "language": "python",
        "explanation": "Runs as written. In WAL mode a SQLite reader keeps the snapshot from its first read, like PostgreSQL Repeatable Read.",
        "walkthrough": [
          {
            "code": "reader = sqlite3.connect(path, isolation_level=None)\nwriter = sqlite3.connect(path, isolation_level=None)",
            "explanation": "Two connections to one WAL-mode file; isolation_level=None lets us send BEGIN ourselves."
          },
          {
            "code": "reader.execute(\"BEGIN\")\nprint(\"first read:\", reader.execute(\"SELECT balance FROM account\").fetchone()[0])",
            "explanation": "BEGIN, then read. The first read pins the snapshot: 100."
          },
          {
            "code": "writer.execute(\"UPDATE account SET balance = 40 WHERE id = 1\")",
            "explanation": "Another connection commits 40 while the reader is still open."
          },
          {
            "code": "print(\"same transaction, second read:\", reader.execute(\"SELECT balance FROM account\").fetchone()[0])",
            "explanation": "Same transaction, second read: still 100."
          }
        ]
      },
      {
        "title": "Write skew caught as an aborted transaction, then retried",
        "code": "import sqlite3, os, tempfile\npath = os.path.join(tempfile.mkdtemp(), \"app.db\")\ndb = sqlite3.connect(path, isolation_level=None)\ndb.execute(\"PRAGMA journal_mode=WAL\")\ndb.execute(\"CREATE TABLE doctor (name TEXT PRIMARY KEY, on_call INTEGER)\")\ndb.execute(\"INSERT INTO doctor VALUES ('ann', 1), ('bob', 1)\")\ndef connect():\n    return sqlite3.connect(path, isolation_level=None, timeout=0)\ndef count_on_call(conn):\n    conn.execute(\"BEGIN\")\n    return conn.execute(\"SELECT COUNT(*) FROM doctor WHERE on_call = 1\").fetchone()[0]\nann, bob = connect(), connect()\nprint(\"ann sees\", count_on_call(ann), \"on call\")\nprint(\"bob sees\", count_on_call(bob), \"on call\")\nann.execute(\"UPDATE doctor SET on_call = 0 WHERE name = 'ann'\")\nann.execute(\"COMMIT\")\ntry:\n    bob.execute(\"UPDATE doctor SET on_call = 0 WHERE name = 'bob'\")\n    bob.execute(\"COMMIT\")\nexcept sqlite3.OperationalError as error:\n    bob.execute(\"ROLLBACK\")\n    print(\"bob aborted, retry from the start:\", error)\nprint(\"on call now:\", db.execute(\"SELECT COUNT(*) FROM doctor WHERE on_call = 1\").fetchone()[0])",
        "language": "python",
        "explanation": "Runs as written. Both read the same count, then write different rows. SQLite is serializable, so the stale second writer is refused. PostgreSQL Serializable fails this way with SQLSTATE 40001. Roll back and rerun the whole transaction."
      }
    ],
    "howItWorks": "Each write creates a new row version stamped with its transaction. A reader uses the newest version visible to its snapshot. Read Committed takes a snapshot per statement, Repeatable Read one per transaction.\n\nSerializable adds tracking of **read-write dependencies** between concurrent transactions. When a cycle appears (A read what B overwrote, and B read what A overwrote) one transaction is aborted. Lock-based engines reach the same goal by locking the ranges they read, which causes waiting instead of aborts.",
    "whyItExists": "Full isolation would force transactions to run one at a time. Levels let each workload trade anomaly risk for throughput. The alternative, hand-written locking in the application, is far easier to get wrong.",
    "whenToUse": "Keep Read Committed for ordinary requests and make critical statements atomic. Use Repeatable Read for reports needing one consistent view. Use Serializable for multi-row invariants (inventory, scheduling) when you can afford retries.",
    "whenNotToUse": "Do not use Serializable on hot, long transactions without measuring: aborts climb with contention. Do not raise the level to hide a missing constraint; a unique index or CHECK is cheaper. A single-row counter needs only an atomic UPDATE.",
    "commonMistakes": [
      "Assuming the default level prevents lost updates. At Read Committed a read-modify-write in application code can overwrite someone else's change.",
      "Using Serializable and not retrying `40001` (or deadlock) errors, so they surface to users as failures.",
      "Doing non-repeatable work inside a retried transaction, such as sending an email or calling a payment API, so a retry repeats the side effect.",
      "Assuming 'Repeatable Read' means the same everywhere. PostgreSQL, MySQL InnoDB and SQL Server differ.",
      "Holding a transaction open while waiting for user input or a slow HTTP call, which keeps snapshots and locks alive."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw a two-transaction timeline for each anomaly (non-repeatable read, phantom, lost update, write skew) and mark which levels allow it in PostgreSQL."
      },
      {
        "difficulty": "Medium",
        "prompt": "With two sqlite3 connections, reproduce a lost update via read-modify-write in Python, then fix it with one atomic UPDATE."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a ticket-booking function that never oversells a show, using a conditional UPDATE or unique constraint plus a retry wrapper."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: 20 threads book the last seat; count oversells before and after the fix. If you have PostgreSQL, run the write skew example at Serializable and observe 40001."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record titled 'Which isolation level do we use?' It must list the invariants, the level per transaction type, the retry policy and how you test it."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does an isolation level actually control?",
        "answer": "It controls which anomalies a transaction may observe because of concurrent transactions: dirty reads, non-repeatable reads, phantoms and, depending on the engine, lost updates and write skew. Higher levels forbid more anomalies at the cost of more blocking or more aborted transactions."
      },
      {
        "question": "Two requests both check stock then decrement it, and stock goes negative. Why, and how do you fix it?",
        "answer": "At Read Committed both read the same value before either writes, so both checks pass. The cleanest fix is one atomic statement, `UPDATE stock SET qty = qty - 1 WHERE id = ? AND qty > 0`, and checking the affected row count."
      },
      {
        "question": "What is write skew and why does Repeatable Read not prevent it?",
        "answer": "Two transactions read overlapping data, each updates a different row, and together they violate an invariant, like two doctors both leaving the on-call rota. Snapshot isolation only detects conflicting writes to the same row, and here the writes are to different rows."
      },
      {
        "question": "How do you make code safe to run under Serializable?",
        "answer": "Wrap the whole transaction in a retry loop for serialization failures and deadlocks, with a small attempt limit and jittered backoff. Keep the transaction free of side effects and short, so a retry is cheap and safe."
      },
      {
        "question": "A report running at Read Committed shows totals that do not add up. What is going on?",
        "answer": "Each statement takes a fresh snapshot, so data committed between the report's queries makes the numbers disagree. Run the report in one Repeatable Read (or read-only Serializable) transaction so every query sees the same snapshot."
      },
      {
        "question": "Would you just set everything to Serializable to be safe?",
        "answer": "Not blindly. It is correct but turns contention into aborts, so throughput can drop and every code path needs retries."
      }
    ],
    "relatedTopics": [
      "transactions",
      "acid-properties",
      "locks-and-deadlocks",
      "optimistic-and-pessimistic-locking"
    ],
    "keywords": [
      "isolation level",
      "MVCC",
      "write skew",
      "phantom read",
      "serializable",
      "snapshot isolation",
      "read committed"
    ]
  },
  {
    "id": "locks-and-deadlocks",
    "title": "Locks and deadlocks",
    "level": "beginner",
    "description": "Phase 3 (Databases): how the database stops conflicting writes, how waiting turns into deadlock, and how to design around it.",
    "explanation": "A **lock** is a claim on a piece of data (a row, a table, a range of an index) that makes other transactions wait or fail until it is released. Databases take most locks for you: an UPDATE locks the rows it changes until the transaction commits or rolls back. Because locks are held until the **end of the transaction**, how long you keep a transaction open is how long you block others.\n\nLock modes you should know:\n- **Shared (read) locks** allow other readers but block writers. **Exclusive (write) locks** block everyone touching the row for writing.\n- **Row locks** are cheap and fine-grained. **Table locks** (some DDL, explicit `LOCK TABLE`) block much more.\n- In PostgreSQL plain SELECTs take no row locks thanks to MVCC. `SELECT ... FOR UPDATE` locks the rows you read so you can change them safely, `FOR UPDATE SKIP LOCKED` skips rows someone else holds (useful for job queues), and `NOWAIT` fails immediately.\n\nA **deadlock** is a cycle of waiting: A holds row 1 and wants row 2, B holds row 2 and wants row 1. Nobody can progress. The database periodically builds a wait-for graph, finds the cycle, and aborts one transaction as the victim (PostgreSQL checks after `deadlock_timeout`, one second by default). The victim gets an error and **must retry**. Deadlocks are not bugs in the database, they are bugs in lock ordering.\n\n**What actually goes wrong in production**\n- **Opposite-order updates**: a transfer function locks the sender then the receiver, so A-to-B and B-to-A at once deadlock. Fix: sort the two account ids and lock the lower one first.\n- **Idle transaction blocking a queue**: one idle-in-transaction session holds a lock and the pool fills up. Fix: statement and idle-in-transaction timeouts; find the session in `pg_stat_activity` and `pg_locks`.\n- **ALTER TABLE queued behind a long query**, and then every new query queues behind it. Fix: a short `lock_timeout` and retry off-peak.",
    "analogy": "Two cars meet nose to nose on a one-lane bridge and neither can reverse. The fix is a rule everyone follows, like always yielding to the car from the north, rather than hoping the cars never meet.",
    "examples": [
      {
        "title": "A second writer waits (here, fails fast) on a locked database",
        "code": "import sqlite3, os, tempfile\npath = os.path.join(tempfile.mkdtemp(), \"app.db\")\nfirst = sqlite3.connect(path, isolation_level=None, timeout=0)\nsecond = sqlite3.connect(path, isolation_level=None, timeout=0)\nfirst.execute(\"CREATE TABLE seat (id INTEGER PRIMARY KEY, holder TEXT)\")\nfirst.execute(\"INSERT INTO seat VALUES (1, NULL)\")\nfirst.execute(\"BEGIN IMMEDIATE\")\nfirst.execute(\"UPDATE seat SET holder = 'ann' WHERE id = 1\")\ntry:\n    second.execute(\"BEGIN IMMEDIATE\")\nexcept sqlite3.OperationalError as error:\n    print(\"second writer blocked:\", error)\nfirst.execute(\"COMMIT\")\nsecond.execute(\"BEGIN IMMEDIATE\")\nsecond.execute(\"UPDATE seat SET holder = 'bob' WHERE id = 1 AND holder IS NULL\")\nprint(\"second updated rows:\", second.execute(\"SELECT changes()\").fetchone()[0])\nsecond.execute(\"COMMIT\")\nprint(\"holder:\", first.execute(\"SELECT holder FROM seat\").fetchone()[0])",
        "language": "python",
        "explanation": "Runs as written. SQLite has one writer lock per database (PostgreSQL locks per row), shown here failing fast with timeout=0.",
        "walkthrough": [
          {
            "code": "first = sqlite3.connect(path, isolation_level=None, timeout=0)\nsecond = sqlite3.connect(path, isolation_level=None, timeout=0)",
            "explanation": "Two connections, neither willing to wait for a lock (timeout=0)."
          },
          {
            "code": "first.execute(\"BEGIN IMMEDIATE\")\nfirst.execute(\"UPDATE seat SET holder = 'ann' WHERE id = 1\")",
            "explanation": "First connection starts a write and holds the lock until commit."
          },
          {
            "code": "try:\n    second.execute(\"BEGIN IMMEDIATE\")\nexcept sqlite3.OperationalError as error:\n    print(\"second writer blocked:\", error)",
            "explanation": "Second is refused: database is locked."
          },
          {
            "code": "second.execute(\"UPDATE seat SET holder = 'bob' WHERE id = 1 AND holder IS NULL\")\nprint(\"second updated rows:\", second.execute(\"SELECT changes()\").fetchone()[0])",
            "explanation": "After the first commits, the guard matches no row: zero rows change."
          }
        ]
      },
      {
        "title": "Deadlock cycle detection and the lock-ordering fix (in-memory model, not a real database)",
        "code": "def find_cycle(waits_for):\n    for start in waits_for:\n        seen, node = [], start\n        while node in waits_for and node not in seen:\n            seen.append(node)\n            node = waits_for[node]\n        if node == start:\n            return seen\n    return None\nholders = {\"row1\": \"A\", \"row2\": \"B\"}\nwaits_for = {}\nwanted = {\"A\": \"row2\", \"B\": \"row1\"}\nfor txn, row in wanted.items():\n    waits_for[txn] = holders[row]\nprint(\"wait-for graph:\", waits_for)\nprint(\"deadlock cycle:\", find_cycle(waits_for))\ndef lock_in_order(txn, rows, holders):\n    for row in sorted(rows):\n        if holders.setdefault(row, txn) != txn:\n            return {txn: holders[row]}\n    return {}\nholders = {}\nprint(\"A:\", lock_in_order(\"A\", [\"row1\", \"row2\"], holders))\nprint(\"B:\", lock_in_order(\"B\", [\"row2\", \"row1\"], holders))\nprint(\"cycle possible:\", find_cycle({**lock_in_order(\"B\", [\"row2\", \"row1\"], holders)}))",
        "language": "python",
        "explanation": "Runs as written; an in-memory model, not a database. It builds a wait-for graph and finds the cycle. Locking in sorted order makes the later transaction wait, so no cycle forms."
      }
    ],
    "howItWorks": "Each lock request checks a lock table. If it conflicts with a lock held by another transaction, the requester is queued and records 'I wait for T'. A background check builds the graph of these waits-for edges and looks for cycles. If one exists, the engine picks a victim, rolls it back (releasing its locks) and raises an error such as PostgreSQL `40P01`, MySQL error 1213 or SQL Server error 1205.\n\nLocks are released only at commit or rollback (two-phase locking), which is why transaction length matters more than statement speed.",
    "whyItExists": "Without locks, two writers could change the same row at once and corrupt data. Locks serialise conflicting writes cheaply. The price is waiting and deadlock, and the alternatives (optimistic versioning, queues, partitioning work so nobody conflicts) trade that price for retries or complexity.",
    "whenToUse": "Rely on UPDATE's implicit row locks for normal writes. Use `FOR UPDATE` when you read a row then decide what to write, `SKIP LOCKED` for work queues, and advisory locks for app-level mutual exclusion such as one migration runner.",
    "whenNotToUse": "Do not use explicit table locks as a general safety net, since they stall unrelated work. Do not hold locks across network calls or user think time; use optimistic versioning for that. For high-contention counters, consider an atomic UPDATE, sharded counters or an append-only log rather than one hot locked row.",
    "commonMistakes": [
      "Locking resources in different orders in different code paths, which creates deadlocks only under concurrent load.",
      "Not retrying after a deadlock victim error. The database did its job, and the application must re-run the transaction.",
      "Leaving a transaction open (`idle in transaction`) while doing slow application work, so its locks block everyone else.",
      "Running `ALTER TABLE` or index builds on a busy table without a lock timeout, causing a lock queue that stalls the whole app.",
      "Assuming SELECT never blocks. Under some levels or with FOR UPDATE it does, and in lock-based engines readers can block."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the wait-for graph for three transactions where A waits for B, B waits for C and C waits for A. Say who could be the victim and why a two-transaction ordering rule still prevents this."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a sqlite3 money transfer using BEGIN IMMEDIATE, with a retry wrapper on 'database is locked' using jittered backoff."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a job queue table with several workers. Design the claim query with `FOR UPDATE SKIP LOCKED` and say what happens when a worker dies after claiming."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: in two psql sessions create a deadlock with opposite-order UPDATEs, find a blocker via pg_locks, then apply sorted locking."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook 'Database is stuck on locks'. It must cover finding the blocker, what is safe to kill, timeouts, and prevention."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a deadlock and how does a database handle it?",
        "answer": "Two or more transactions each hold a lock another needs, forming a cycle, so none can proceed. The engine detects the cycle in its wait-for graph, aborts one transaction as the victim and releases its locks."
      },
      {
        "question": "How do you prevent deadlocks in application code?",
        "answer": "Acquire locks in a consistent global order (sort by primary key), keep transactions short, touch as few rows as possible, and avoid waiting on external calls while holding locks. Even then, treat deadlock as possible and retry on it, because ordering cannot cover every access path, such as foreign key checks."
      },
      {
        "question": "Production is slow and connections are exhausted. Where do you look for locking problems?",
        "answer": "Query the activity view (`pg_stat_activity`) for sessions in `idle in transaction` or waiting on a lock, and join to `pg_locks` to find the blocker. Then fix the root cause, usually a transaction that stays open or a long migration, rather than just killing sessions."
      },
      {
        "question": "What is SELECT ... FOR UPDATE SKIP LOCKED good for?",
        "answer": "Work queues. Each worker claims a batch of unclaimed rows, and rows already locked by another worker are skipped, so workers do not block or duplicate work."
      },
      {
        "question": "Why can an ALTER TABLE take down a busy site even though it is fast?",
        "answer": "It needs a strong lock, so it queues behind any long-running query on that table, and while it waits, all new queries queue behind it. The table effectively freezes."
      },
      {
        "question": "Pessimistic locks or retries on deadlock: how do you choose?",
        "answer": "They are complementary. Take explicit locks, in a fixed order, where a read-then-write must not interleave."
      }
    ],
    "relatedTopics": [
      "isolation-levels",
      "optimistic-and-pessimistic-locking",
      "transactions",
      "connection-pooling"
    ],
    "keywords": [
      "deadlock",
      "row lock",
      "FOR UPDATE",
      "SKIP LOCKED",
      "lock timeout",
      "wait-for graph",
      "lock ordering"
    ]
  },
  {
    "id": "optimistic-and-pessimistic-locking",
    "title": "Optimistic and pessimistic locking",
    "level": "beginner",
    "description": "Phase 3 (Databases): two ways to handle concurrent edits, locking first or checking a version at write time, and when each wins.",
    "explanation": "When two people or processes change the same record, one change can silently overwrite the other (a **lost update**). There are two ways to stop it. **Pessimistic locking** assumes conflict is likely, so you lock the row when you read it (`SELECT ... FOR UPDATE`) and others wait until you commit. **Optimistic locking** assumes conflict is rare, so you read without locking and, at write time, check the row has not changed.\n\nOptimistic locking is usually a **version column** (or an `updated_at` timestamp, or an ETag over HTTP). The pattern:\n1. Read the row and remember its `version`.\n2. Do your work, with no lock held.\n3. `UPDATE ... SET ..., version = version + 1 WHERE id = ? AND version = ?`.\n4. If the affected row count is 0, someone else got there first: reload and retry, or tell the user.\n\nThe trade-off is where the cost lands. Pessimistic locking costs **waiting** and risks deadlock and held locks, but a transaction that gets the lock will succeed. Optimistic costs **wasted work and retries** under contention, but holds nothing while the user thinks or a remote call runs, so it scales across requests and services and works over HTTP, where you cannot hold a database transaction between two requests.\n\n**What actually goes wrong in production**\n- **Retry storm**: under heavy contention every attempt fails and retries immediately, so load grows while progress shrinks. Fix: a bounded attempt count, jittered backoff, and for hot rows switch to pessimistic or an atomic update.\n- **Forgetting to check the row count**: the UPDATE matches zero rows, code carries on, and the user's edit vanishes silently. Fix: treat 0 rows as a conflict error every time, ideally inside a shared helper.\n- **Writers that skip the version**: one background job updates the row without the version check or increment, so other clients' checks pass wrongly. Fix: route all writes through one data layer, and bump the version in a trigger if you cannot.",
    "analogy": "Optimistic is editing a shared document and being told on save that someone else changed it. Pessimistic is a library book you check out so nobody else can borrow it while you have it.",
    "examples": [
      {
        "title": "Version-checked update (optimistic locking)",
        "code": "import sqlite3\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE doc (id INTEGER PRIMARY KEY, body TEXT, version INTEGER NOT NULL)\")\ndb.execute(\"INSERT INTO doc VALUES (1, 'draft', 1)\")\ndef save(doc_id, new_body, version_read):\n    cursor = db.execute(\n        \"UPDATE doc SET body = ?, version = version + 1 WHERE id = ? AND version = ?\",\n        (new_body, doc_id, version_read),\n    )\n    return cursor.rowcount == 1\nprint(\"ann saves:\", save(1, \"ann edit\", 1))\nprint(\"bob saves:\", save(1, \"bob edit\", 1))\nprint(db.execute(\"SELECT body, version FROM doc\").fetchone())",
        "language": "python",
        "explanation": "Runs as written.",
        "walkthrough": [
          {
            "code": "db.execute(\"CREATE TABLE doc (id INTEGER PRIMARY KEY, body TEXT, version INTEGER NOT NULL)\")\ndb.execute(\"INSERT INTO doc VALUES (1, 'draft', 1)\")",
            "explanation": "The row carries a version, starting at 1."
          },
          {
            "code": "        \"UPDATE doc SET body = ?, version = version + 1 WHERE id = ? AND version = ?\",\n        (new_body, doc_id, version_read),",
            "explanation": "The WHERE clause makes the update conditional on the version read, and version + 1 bumps it in the same statement."
          },
          {
            "code": "    return cursor.rowcount == 1",
            "explanation": "One row changed means success, zero means someone got there first."
          },
          {
            "code": "print(\"ann saves:\", save(1, \"ann edit\", 1))\nprint(\"bob saves:\", save(1, \"bob edit\", 1))",
            "explanation": "Both read version 1. Ann wins, Bob gets False."
          }
        ]
      },
      {
        "title": "Bounded retry when other writers keep interfering",
        "code": "import sqlite3\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE stock (sku TEXT PRIMARY KEY, qty INTEGER, version INTEGER)\")\ndb.execute(\"INSERT INTO stock VALUES ('mug', 10, 1)\")\ninterfering = {\"left\": 2}\ndef buy(sku, amount, max_attempts=3):\n    for attempt in range(1, max_attempts + 1):\n        qty, version = db.execute(\"SELECT qty, version FROM stock WHERE sku = ?\", (sku,)).fetchone()\n        if interfering[\"left\"] > 0:\n            interfering[\"left\"] -= 1\n            db.execute(\"UPDATE stock SET qty = qty - 1, version = version + 1 WHERE sku = ?\", (sku,))\n        if qty < amount:\n            raise ValueError(\"out of stock\")\n        cursor = db.execute(\n            \"UPDATE stock SET qty = ?, version = version + 1 WHERE sku = ? AND version = ?\",\n            (qty - amount, sku, version),\n        )\n        if cursor.rowcount == 1:\n            return attempt\n    raise RuntimeError(\"too much contention, giving up\")\nprint(\"succeeded on attempt\", buy(\"mug\", 3))\nprint(\"qty:\", db.execute(\"SELECT qty FROM stock\").fetchone()[0])\ninterfering[\"left\"] = 5\ntry:\n    buy(\"mug\", 3)\nexcept RuntimeError as error:\n    print(\"error:\", error)",
        "language": "python",
        "explanation": "Runs as written. Another buyer interferes between read and write: the first call succeeds on attempt 3, the second hits the attempt limit and raises instead of looping."
      }
    ],
    "howItWorks": "Optimistic locking depends on the database making the conditional UPDATE atomic: the engine locks the row for the instant of the write, evaluates `version = ?` against the latest committed row, and either applies the change or matches nothing. No lock outlives the statement.\n\nPessimistic locking takes a row lock at read time and keeps it until commit or rollback. Other writers (and other `FOR UPDATE` readers) queue behind it. That makes the read-modify-write safe at any isolation level, at the cost of holding the lock for the whole transaction.",
    "whyItExists": "Read-modify-write sequences are not atomic, so concurrent users overwrite each other. These two patterns give the application a way to detect or prevent that. Optimistic exists for web and API workloads where a lock cannot span requests, and pessimistic for places where conflict is expected and failure is expensive.",
    "whenToUse": "Use optimistic locking for user-facing edits (profiles, documents, admin forms), REST APIs with ETag or If-Match, and any case with low contention. Use pessimistic locking for inventory or balance updates on hot rows, queue claiming, and operations that call something costly or irreversible after reading.",
    "whenNotToUse": "Avoid optimistic on rows many writers hit constantly, since retries pile up. Avoid pessimistic when the lock would be held across user input, a slow API call or a long computation. If a single conditional or atomic UPDATE solves it, use that, with no version or lock at all.",
    "commonMistakes": [
      "Not checking the number of rows affected, so conflicts pass silently as successes.",
      "Reading the version in one request and sending a fresh read's version back in the write, which defeats the check. The version must travel with the data the user actually saw.",
      "Retrying forever or without backoff, causing a retry storm under contention.",
      "Using a timestamp with coarse resolution as the version, so two writes in the same tick look identical. A counter is safer.",
      "Mixing both styles on the same table with some writers ignoring the version column."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For three cases (profile edit form, flash-sale stock counter, background job claiming rows), say whether you would choose optimistic, pessimistic or an atomic statement and justify each in one sentence."
      },
      {
        "difficulty": "Medium",
        "prompt": "Add a version column to a table in sqlite3 and write update_with_version() that raises a ConflictError when zero rows match. Show two simulated users where the second one gets the error."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a notes API where GET returns an ETag and PUT requires If-Match, returning 412 on conflict."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: 50 threads doing optimistic increments on one row with immediate retries; measure attempts, then add backoff, then switch to an atomic UPDATE."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record 'Concurrency control for record edits'. It must state the style per use, the conflict response, and retry limits."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Explain optimistic versus pessimistic locking.",
        "answer": "Pessimistic locking locks the row at read time so others wait, which prevents conflicts but holds locks and risks deadlock. Optimistic locking reads freely and checks at write time, usually through a version column in the WHERE clause, and treats zero updated rows as a conflict."
      },
      {
        "question": "Why is optimistic locking the usual choice over HTTP?",
        "answer": "A database transaction cannot sensibly stay open between a user loading a form and submitting it. A version or ETag travels with the data, and the server checks it at save time, returning 409 or 412 on conflict."
      },
      {
        "question": "Your optimistic update succeeds but customers report lost edits. What do you check?",
        "answer": "First that every writer includes the version in WHERE and increments it, including batch jobs and admin scripts. Second that the code checks the affected row count rather than assuming success."
      },
      {
        "question": "A hot inventory row has constant contention. How do you handle it?",
        "answer": "Optimistic retries will thrash, so use a single atomic conditional UPDATE (`SET qty = qty - 1 WHERE qty > 0`) and check the count, or `FOR UPDATE` with a short transaction. If it is still the bottleneck, split stock into shards or serialise through a queue."
      },
      {
        "question": "How should the application respond to an optimistic conflict?",
        "answer": "It depends on the operation. Automatic operations such as counters can reload and retry a few times with backoff."
      },
      {
        "question": "Can you combine both approaches?",
        "answer": "Yes. Use optimistic versioning across requests for user edits, and inside a short server-side transaction use `FOR UPDATE` or an atomic statement for the critical section."
      }
    ],
    "relatedTopics": [
      "locks-and-deadlocks",
      "isolation-levels",
      "transactions",
      "caching-strategies"
    ],
    "keywords": [
      "optimistic locking",
      "pessimistic locking",
      "version column",
      "lost update",
      "ETag",
      "SELECT FOR UPDATE",
      "retry"
    ]
  },
  {
    "id": "database-migrations",
    "title": "Database migrations",
    "level": "beginner",
    "description": "Phase 3 (Databases): versioned, repeatable schema changes, and how to ship them to a live system without downtime.",
    "explanation": "A **migration** is a small, ordered script that moves the schema one version forward (create a table, add a column, backfill data). A tool applies pending scripts in order and records each in a history table, often with a checksum, so every environment ends up with the same schema. Migrations live in version control next to the code.\n\nCore rules:\n- **Never edit an applied migration.** Other environments already ran the old version and will drift. Add a new one; checksums make the tool refuse an edit.\n- **One purpose per migration**, small and, where supported, in a transaction. PostgreSQL DDL is transactional; MySQL DDL commonly commits implicitly, so a half-applied migration is possible.\n- **Large backfills** belong in batched jobs, not one giant transaction.\n\nOn a live system, code and schema change at different times, so there is a window where old code runs against the new schema or new code against the old. Use **expand and contract** (parallel change):\n1. **Expand**: add the new column or table, nullable or with a default, so old code still works.\n2. **Migrate**: deploy code that writes both and reads the new one, and backfill old rows in batches.\n3. **Contract**: once nothing reads the old column, drop it in a later release.\nA rename becomes add, copy, switch, drop.\n\nLocks matter. Many DDL statements need a strong table lock. In PostgreSQL a plain `CREATE INDEX` blocks writes while `CREATE INDEX CONCURRENTLY` does not (but cannot run in a transaction). Adding `NOT NULL` or a foreign key can scan the whole table under lock, and behaviour varies by version, so check first.\n\n**What actually goes wrong in production**\n- **Half-applied migration** after an error midway. Fix: transactional DDL where available, small migrations, idempotent steps otherwise.\n- **Migration locks a hot table** and the site stalls. Fix: `lock_timeout`, concurrent index builds, batched backfills, a rehearsal on production-sized data.\n- **Code and schema out of step during deploy**: new code needs a column that is not there yet, or old code breaks on a dropped one. Fix: expand and contract; add before the code needs it, drop after nothing uses it.\n- **Rollback cannot restore data**: Fix: back up first and prefer roll-forward fixes.",
    "analogy": "Renovating a restaurant while it stays open: you build the new counter next to the old one, move customers over, and only then tear the old counter out, rather than closing for a weekend.",
    "examples": [
      {
        "title": "A tiny migration runner with checksums (SQLite)",
        "code": "import sqlite3, hashlib\nMIGRATIONS = [\n    (\"001_create_user\", \"CREATE TABLE user (id INTEGER PRIMARY KEY, name TEXT)\"),\n    (\"002_add_email\", \"ALTER TABLE user ADD COLUMN email TEXT\"),\n]\ndef checksum(sql):\n    return hashlib.sha256(sql.encode()).hexdigest()[:12]\ndef migrate(db, migrations):\n    db.execute(\"CREATE TABLE IF NOT EXISTS schema_migration (name TEXT PRIMARY KEY, checksum TEXT)\")\n    applied = dict(db.execute(\"SELECT name, checksum FROM schema_migration\"))\n    for name, sql in migrations:\n        if name in applied:\n            if applied[name] != checksum(sql):\n                raise RuntimeError(f\"{name} was edited after it was applied\")\n            continue\n        db.execute(\"BEGIN\")\n        try:\n            db.execute(sql)\n            db.execute(\"INSERT INTO schema_migration VALUES (?, ?)\", (name, checksum(sql)))\n            db.execute(\"COMMIT\")\n        except sqlite3.Error:\n            db.execute(\"ROLLBACK\")\n            raise\n        print(\"applied\", name)\ndb = sqlite3.connect(\":memory:\", isolation_level=None)\nmigrate(db, MIGRATIONS)\nmigrate(db, MIGRATIONS)\nprint([row[1] for row in db.execute(\"PRAGMA table_info(user)\")])",
        "language": "python",
        "explanation": "Runs as written.",
        "walkthrough": [
          {
            "code": "    (\"001_create_user\", \"CREATE TABLE user (id INTEGER PRIMARY KEY, name TEXT)\"),\n    (\"002_add_email\", \"ALTER TABLE user ADD COLUMN email TEXT\"),",
            "explanation": "Ordered (name, SQL) pairs; the prefix defines the order."
          },
          {
            "code": "def checksum(sql):\n    return hashlib.sha256(sql.encode()).hexdigest()[:12]",
            "explanation": "A hash of the SQL detects later edits."
          },
          {
            "code": "    applied = dict(db.execute(\"SELECT name, checksum FROM schema_migration\"))",
            "explanation": "Load what has already been applied."
          },
          {
            "code": "        if name in applied:\n            if applied[name] != checksum(sql):\n                raise RuntimeError(f\"{name} was edited after it was applied\")\n            continue",
            "explanation": "Applied ones are skipped, but a changed checksum raises."
          },
          {
            "code": "        db.execute(\"BEGIN\")\n        try:\n            db.execute(sql)\n            db.execute(\"INSERT INTO schema_migration VALUES (?, ?)\", (name, checksum(sql)))\n            db.execute(\"COMMIT\")",
            "explanation": "The migration and its bookkeeping row commit together or not at all."
          }
        ]
      },
      {
        "title": "A failing migration rolls back completely",
        "code": "import sqlite3, hashlib\ndef checksum(sql):\n    return hashlib.sha256(sql.encode()).hexdigest()[:12]\ndef apply(db, name, statements):\n    db.execute(\"BEGIN\")\n    try:\n        for sql in statements:\n            db.execute(sql)\n        db.execute(\"INSERT INTO schema_migration VALUES (?, ?)\", (name, checksum(\"\".join(statements))))\n        db.execute(\"COMMIT\")\n        print(\"applied\", name)\n    except sqlite3.Error as error:\n        db.execute(\"ROLLBACK\")\n        print(\"failed\", name, \"->\", error)\ndb = sqlite3.connect(\":memory:\", isolation_level=None)\ndb.execute(\"CREATE TABLE schema_migration (name TEXT PRIMARY KEY, checksum TEXT)\")\ndb.execute(\"CREATE TABLE user (id INTEGER PRIMARY KEY, full_name TEXT)\")\ndb.execute(\"INSERT INTO user VALUES (1, 'Ann Lee')\")\napply(db, \"003_expand\", [\n    \"ALTER TABLE user ADD COLUMN first_name TEXT\",\n    \"UPDATE user SET first_name = substr(full_name, 1, instr(full_name, ' ') - 1)\",\n    \"ALTER TABLE user ADD COLUMN first_name TEXT\",\n])\nprint(\"columns:\", [row[1] for row in db.execute(\"PRAGMA table_info(user)\")])\nprint(\"recorded:\", db.execute(\"SELECT COUNT(*) FROM schema_migration\").fetchone()[0])",
        "language": "python",
        "explanation": "Runs as written. A mistaken third statement fails, so the whole migration, including the first ALTER, rolls back and nothing is recorded. MySQL DDL commonly cannot roll back like this, so keep one DDL statement per migration there."
      }
    ],
    "howItWorks": "At deploy time the tool takes a lock so two instances do not migrate at once, compares the history table with the files, and runs pending ones in order. Tools differ (Flyway, Liquibase, Alembic, Prisma Migrate, Rails and Django migrations) but the shape is the same.\n\nExpand and contract spreads one change over several deployments so running code always matches the current schema.",
    "whyItExists": "Hand-run SQL is unrepeatable, unreviewed and differs per machine. Migrations make schema change a reviewed, automatic part of the deploy. Auto-syncing ORM models hides destructive changes and gives no control over locking.",
    "whenToUse": "Use migrations for every schema change in every environment, including reference data code depends on. Use expand and contract when you cannot take downtime or run several instances during deploys.",
    "whenNotToUse": "Do not push huge backfills through the migration tool in one transaction; use batched, resumable jobs. Do not auto-sync models in production. For a throwaway prototype, plain scripts are fine.",
    "commonMistakes": [
      "Editing a migration that has already been applied elsewhere instead of adding a new one.",
      "Renaming or dropping a column in the same release as the code change, breaking instances that still run the old code during rollout.",
      "Adding an index or constraint on a large table without checking its locking, such as non-concurrent index creation.",
      "Running an unbatched UPDATE backfill over millions of rows.",
      "Assuming a down migration restores dropped data."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Write the expand, migrate and contract steps, by release, for renaming users.name to users.full_name."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the runner to reject duplicate numeric prefixes and add a --dry-run that lists pending migrations."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: three migrations (create table, add column with backfill, add index) with a real tool, run before app start."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: on a million-row PostgreSQL table, run a plain CREATE INDEX while another session inserts, then repeat with CONCURRENTLY and a lock_timeout."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page README 'How we change the schema'. It must cover ordering, review checklist, expand and contract, lock timeouts, backfills and who runs production migrations."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why must you never edit a migration that has already run?",
        "answer": "Environments that applied it will not rerun it, so they keep the old schema while new environments get the edited one, and they drift silently. The fix is a new migration that makes the further change."
      },
      {
        "question": "How do you rename a column with zero downtime?",
        "answer": "Expand and contract. Add the new column, deploy code that writes to both and reads the new one, backfill old rows in batches, switch reads fully, then drop the old column in a later release."
      },
      {
        "question": "A migration is hanging in production and the app is timing out. What do you do?",
        "answer": "Find the blocking session; the migration is probably queued behind a long transaction and blocking new queries. Cancel it to release the queue, then rerun off-peak with a short lock_timeout."
      },
      {
        "question": "Should migrations run on app startup or as a separate deploy step?",
        "answer": "A separate step is safer: one runner, its own permissions and logs, before the new code rolls out. On startup, instances race and a slow migration looks like a failed start."
      },
      {
        "question": "How do you handle a bad migration that already reached production?",
        "answer": "Stop, assess whether it is half-applied, and prefer a roll-forward migration that fixes the state. Restore from backup only if data was destroyed."
      },
      {
        "question": "How would you test migrations?",
        "answer": "Apply all migrations from scratch in CI, and the latest ones to a previous-version snapshot with realistic data. Time heavy ones on production-sized data, and test old code against the new schema."
      }
    ],
    "relatedTopics": [
      "transactions",
      "locks-and-deadlocks",
      "tables-constraints-and-relationships",
      "database-backups-and-recovery"
    ],
    "keywords": [
      "migration",
      "expand and contract",
      "schema change",
      "zero downtime",
      "Alembic",
      "Flyway",
      "backfill",
      "checksum"
    ]
  },
  {
    "id": "connection-pooling",
    "title": "Connection pooling",
    "level": "beginner",
    "description": "Phase 3 (Databases): reusing a limited set of database connections instead of opening one per request, and surviving when the pool runs dry.",
    "explanation": "A **database connection** is a long-lived session (handshake, authentication, server-side state). In PostgreSQL each connection is typically served by its own server process that uses real memory, so a database can only handle a limited number (the `max_connections` setting, commonly in the low hundreds). A **connection pool** keeps a small set of already-open connections and lends them out: the app **borrows**, runs its queries, and **returns** the connection for the next caller.\n\nThe mental model is a queue in front of a scarce resource. If the pool has 10 connections and 50 requests arrive, 10 run and 40 wait. That waiting is a feature: it protects the database from overload. A bigger pool is not automatically faster. Past the point where the database's CPU and disk are busy, extra connections only add contention, so pool sizes are usually tens, not thousands. Size from measurement (concurrent queries the database can actually run) rather than from the number of web threads.\n\nWhere pools live:\n- **In-process pool** (the driver or ORM, for example `pg`, SQLAlchemy, HikariCP). Each app instance has its own pool, so total connections = instances x pool size.\n- **External pooler** (for example **PgBouncer** or a managed proxy such as RDS Proxy). Many app instances share a small number of real database connections.\n- **Pooler modes** (PgBouncer): *session* pooling holds a server connection per client session; *transaction* pooling lends one only for the duration of a transaction, which multiplexes far better but breaks session state such as session-level prepared statements, `SET` values and advisory locks. Behaviour varies by pooler and version.\n\nAlways release in a `finally` block, set an **acquire timeout** so a full pool fails fast, and never hold a connection during a slow external call.\n\n**What actually goes wrong in production**\n- **Connection leak**: a code path forgets to release (an early return, an unhandled exception). The pool slowly drains, then every request times out at once. Fix: context managers, a pool metric for in-use connections, and an alert when it stays near the maximum.\n- **Connection storm**: 30 app instances x 20 connections = 600 against a database that allows 100. New deploys or autoscaling fail with 'too many clients'. Fix: budget `instances x pool size` below the limit, or put PgBouncer in front.",
    "analogy": "It is a bike-share dock: a few bikes serve many riders, as long as people bring them back. A rider who walks off with a bike makes the dock look empty for everyone else.",
    "examples": [
      {
        "title": "A tiny pool that always gives connections back (runnable, sqlite3)",
        "language": "python",
        "code": "import queue\nimport sqlite3\nfrom contextlib import contextmanager\n\npool = queue.Queue()\nfor _ in range(2):\n    pool.put(sqlite3.connect(\":memory:\", check_same_thread=False))\n\n@contextmanager\ndef borrow(timeout=1.0):\n    conn = pool.get(timeout=timeout)\n    try:\n        yield conn\n    finally:\n        conn.rollback()\n        pool.put(conn)\n\nwith borrow() as conn:\n    print(conn.execute(\"select 1 + 1\").fetchone())\nprint(\"idle:\", pool.qsize())\n\ntry:\n    with borrow() as conn:\n        conn.execute(\"select * from missing_table\")\nexcept sqlite3.OperationalError as error:\n    print(\"query failed:\", error)\nprint(\"idle after error:\", pool.qsize())",
        "explanation": "The pool is a queue of open connections. The context manager returns the connection in a finally block, so even a failed query leaves the pool at full size. The rollback clears any half-finished transaction before the next borrower gets it.",
        "walkthrough": [
          {
            "code": "pool = queue.Queue()\nfor _ in range(2):\n    pool.put(sqlite3.connect(\":memory:\", check_same_thread=False))",
            "explanation": "Open a fixed number of connections up front and store them in a thread-safe queue."
          },
          {
            "code": "conn = pool.get(timeout=timeout)",
            "explanation": "Borrowing takes one connection. If none is free, it waits, then raises queue.Empty instead of hanging forever."
          },
          {
            "code": "yield conn",
            "explanation": "The caller runs its queries with the borrowed connection while holding it exclusively."
          },
          {
            "code": "finally:\n    conn.rollback()\n    pool.put(conn)",
            "explanation": "Whatever happened, undo unfinished work and hand the connection back."
          },
          {
            "code": "print(\"idle after error:\", pool.qsize())",
            "explanation": "After the failed query the pool is still full: no leak."
          }
        ]
      },
      {
        "title": "Leaks and exhaustion: failing fast with a timeout (runnable)",
        "language": "python",
        "code": "import queue\nimport threading\nimport time\n\npool = queue.Queue()\nfor connection_id in range(2):\n    pool.put(connection_id)\n\ndef handle_request(request_id, leak):\n    try:\n        conn = pool.get(timeout=0.2)\n    except queue.Empty:\n        print(\"request\", request_id, \"-> 503 pool exhausted\")\n        return\n    time.sleep(0.05)\n    if not leak:\n        pool.put(conn)\n    print(\"request\", request_id, \"-> ok on connection\", conn)\n\nfor request_id in range(4):\n    handle_request(request_id, leak=request_id < 2)\nprint(\"idle connections:\", pool.qsize())",
        "explanation": "The first two requests never return their connection (a leak). Later requests wait 0.2 seconds, then get a clear 503 instead of hanging. Idle at 0 is the metric to alert on."
      }
    ],
    "howItWorks": "The pool opens its minimum connections at startup. `acquire` hands out an idle one; if none is idle and the pool is below its maximum it opens a new one; otherwise the caller waits in a queue until one is released or the timeout hits. `release` resets the connection (rollback, clear state) and returns it to the idle set. Background housekeeping closes connections past a max lifetime or idle time and replaces broken ones.",
    "whyItExists": "Connection setup costs latency and the server pays memory and process overhead per connection, so opening one per request is slow and can take a database down at modest traffic. Pooling caps and reuses that cost. The alternative, a connection per request, works for scripts and very low traffic.",
    "whenToUse": "Any long-running service that talks to a database: always use the driver's pool, and add an external pooler when many instances, serverless functions or autoscaling would otherwise exceed the database's connection limit.",
    "whenNotToUse": "Short one-off scripts and migrations can use a single connection. Transaction-mode poolers are a poor fit for code relying on session state (advisory locks, LISTEN/NOTIFY, session prepared statements); use session mode or a direct connection for those.",
    "commonMistakes": [
      "Setting the pool size to 'as high as possible'. More connections than the database can run in parallel just adds contention and memory use.",
      "Forgetting that pool size is per instance: 20 connections on 40 pods is 800 connections.",
      "Not releasing on the error path, so one bad query type slowly drains the pool.",
      "Holding a connection across a slow HTTP call or a user-facing wait inside a transaction.",
      "No acquire timeout, so a saturated pool turns into hung requests instead of fast, visible errors."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain in your own words why 100 requests sharing 10 connections can be faster overall than 100 connections. Draw the borrow/run/return cycle and mark where waiting happens."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the pool from example 1 with a max lifetime: connections older than N seconds are closed and replaced on borrow. Write a small test with a fake clock."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a small API (any framework) backed by PostgreSQL or SQLite. Add a pool, an acquire timeout that returns 503, and a /health endpoint reporting idle, in-use and waiting counts."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: add one endpoint that leaks a connection on an exception, load it with a script, and watch the pool drain. Then add a connection-budget check (instances x pool size vs max_connections) and an alert rule on in-use near max."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook 'Pool exhausted / too many connections': symptoms, the queries to run (pg_stat_activity grouped by state), how to find leaks and idle-in-transaction sessions, safe mitigation, and the pool sizing rule for this system."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why do we pool database connections?",
        "answer": "Opening a connection costs handshakes and authentication, and each PostgreSQL connection uses server memory and a process. A pool reuses a bounded set, which cuts latency and protects the database from connection overload."
      },
      {
        "question": "How do you choose a pool size?",
        "answer": "Start small and measure. The useful number is closer to the database's real parallelism (cores, disk) than to the web server's thread count. Also check the budget: instances x pool size must stay below max_connections with room for admin and migrations."
      },
      {
        "question": "Requests suddenly all time out and the database CPU is idle. What do you check?",
        "answer": "A pool leak or saturation. Check in-use vs max pool metrics, and pg_stat_activity for sessions idle in transaction held by the app. Find the code path that skips release or holds a connection over slow I/O, mitigate by restarting or raising limits briefly, then fix with context managers and timeouts."
      },
      {
        "question": "What is PgBouncer transaction pooling and what does it break?",
        "answer": "It assigns a server connection only for the duration of a transaction, so many clients share few connections. Anything bound to a session, such as SET, session advisory locks, LISTEN/NOTIFY or some prepared statement usage, may not behave as expected. Check your driver and pooler versions for supported features."
      },
      {
        "question": "Your autoscaler tripled app instances and the database now rejects connections. Fix?",
        "answer": "Immediate: reduce pool size or instance cap to fit the connection limit. Durable: put an external pooler in front so instance count no longer maps to database connections, and document the connection budget so scaling rules respect it."
      },
      {
        "question": "How do you handle connections killed by a failover or firewall idle timeout?",
        "answer": "Use a max lifetime shorter than the network idle timeout, validate on borrow where the cost is acceptable, and retry idempotent operations once on a connection error. Non-idempotent writes need an idempotency key before you retry them."
      }
    ],
    "relatedTopics": [
      "postgresql-architecture",
      "transactions",
      "locks-and-deadlocks",
      "redis-fundamentals"
    ],
    "keywords": [
      "connection pool",
      "PgBouncer",
      "max_connections",
      "acquire timeout",
      "connection leak",
      "transaction pooling",
      "pool sizing"
    ]
  },
  {
    "id": "redis-fundamentals",
    "title": "Redis fundamentals",
    "level": "beginner",
    "description": "Phase 3 (Databases): an in-memory data store used for caching, counters, locks, queues and fast shared state, and where it bites.",
    "explanation": "**Redis** is an in-memory data structure server. You store values under string **keys**, and the value has a type with its own commands: **strings** (also numbers), **hashes** (small objects), **lists**, **sets**, **sorted sets** (ordered by a score, used for leaderboards and delay queues) and **streams** (append-only logs). Data lives in RAM and commands run on a largely single-threaded loop, so simple commands are very fast.\n\nMental model: a shared, fast, small scratchpad for many app servers. Its two superpowers are **atomic commands** (`INCR` or `SET key value NX EX 30` happen as one indivisible step, even from 100 servers) and **expiry** (a key set with a **TTL**, time to live, disappears on its own). Memory is finite, so you also choose an **eviction policy** (`maxmemory-policy`, for example `allkeys-lru`) for what happens when it fills, or Redis refuses writes under `noeviction`.\n\nCommon uses: **cache** with TTLs, **counters and rate limits** (`INCR` plus `EXPIRE`), a simple **lock** (`SET lock token NX EX ttl`, released only if the token still matches; good to avoid duplicate work, not a hard correctness guarantee), sessions, pub/sub and queues via lists or streams.\n\n**Durability** is optional and weaker than a database. **RDB** snapshots save the dataset periodically; **AOF** logs writes (fsync policy decides how much a crash can lose). Replication is asynchronous, so a failover can lose recent writes.\n\n**What actually goes wrong in production**\n- **Memory full**: a cache without TTLs or limits grows until eviction drops useful keys or writes start failing. Fix: TTL on every cache key, set `maxmemory` and a policy, watch memory and eviction metrics.\n- **Slow commands block everyone**: `KEYS *`, huge sets, or a giant `LRANGE` stall the single-threaded loop, so unrelated requests time out. Fix: use `SCAN`, bound collection sizes, find slow commands with the slowlog.\n- **Non-atomic multi-step logic**: `INCR` then `EXPIRE` as two calls; a crash between them leaves a counter that never expires. Fix: one Lua script, `SET ... EX`, or a transaction.",
    "analogy": "It is a whiteboard next to your desk: much faster to read than going to the filing cabinet, but smaller and easier to wipe.",
    "examples": [
      {
        "title": "A miniature Redis: TTL, INCR and SET NX (runnable model)",
        "language": "python",
        "code": "import time\n\nclass MiniRedis:\n    def __init__(self):\n        self.data = {}\n        self.expires = {}\n\n    def _alive(self, key):\n        deadline = self.expires.get(key)\n        if deadline is not None and deadline <= time.monotonic():\n            self.data.pop(key, None)\n            self.expires.pop(key, None)\n        return key in self.data\n\n    def set(self, key, value, ex=None, nx=False):\n        if nx and self._alive(key):\n            return None\n        self.data[key] = value\n        self.expires.pop(key, None)\n        if ex is not None:\n            self.expires[key] = time.monotonic() + ex\n        return \"OK\"\n\n    def get(self, key):\n        return self.data[key] if self._alive(key) else None\n\n    def incr(self, key):\n        value = int(self.data[key]) + 1 if self._alive(key) else 1\n        self.data[key] = str(value)\n        return value\n\n    def ttl(self, key):\n        if not self._alive(key):\n            return -2\n        if key not in self.expires:\n            return -1\n        return round(self.expires[key] - time.monotonic())\n\nr = MiniRedis()\nprint(r.set(\"session:42\", \"asha\", ex=1))\nprint(r.get(\"session:42\"), r.ttl(\"session:42\"))\nprint([r.incr(\"hits\") for _ in range(3)])\nprint(r.set(\"lock:job\", \"worker-a\", ex=5, nx=True))\nprint(r.set(\"lock:job\", \"worker-b\", ex=5, nx=True))\ntime.sleep(1.1)\nprint(r.get(\"session:42\"), r.ttl(\"session:42\"))",
        "explanation": "An in-memory model of the real command semantics, not Redis itself. Keys expire lazily when touched, INCR creates a missing key at 1, and SET NX refuses to overwrite a live key, which is how a simple lock works. TTL returns -2 for a missing key and -1 for a key with no expiry, as in Redis.",
        "walkthrough": [
          {
            "code": "self.data = {}\nself.expires = {}",
            "explanation": "Values and their expiry deadlines are kept separately, as Redis does conceptually."
          },
          {
            "code": "def _alive(self, key): ...",
            "explanation": "Before any read, check the deadline and delete the key if it has passed (lazy expiry)."
          },
          {
            "code": "def set(self, key, value, ex=None, nx=False):",
            "explanation": "ex sets a TTL in seconds; nx means set only if the key does not already exist."
          },
          {
            "code": "value = int(self.data[key]) + 1 if self._alive(key) else 1",
            "explanation": "INCR reads, adds and writes as one step. In real Redis this is atomic across all clients."
          },
          {
            "code": "print(r.set(\"lock:job\", \"worker-b\", ex=5, nx=True))",
            "explanation": "The second worker gets None: it did not get the lock, so it must skip or retry later."
          }
        ]
      },
      {
        "title": "Atomic lock and rate limit with redis-cli (not run, needs a Redis server)",
        "language": "bash",
        "code": "redis-cli SET lock:report:2026-12 worker-a NX EX 30\nredis-cli SET lock:report:2026-12 worker-b NX EX 30\nredis-cli EVAL \"if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) else return 0 end\" 1 lock:report:2026-12 worker-a\nredis-cli EVAL \"local n = redis.call('INCR', KEYS[1]) if n == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end return n\" 1 rate:user42 60\nredis-cli TTL rate:user42",
        "explanation": "Not run. The first SET returns OK, the second returns nil because the key exists. The Lua script deletes the lock only if it still holds this worker's token. The rate-limit script does INCR and the first-time EXPIRE in one atomic step, avoiding a counter with no TTL if a client dies between two calls."
      }
    ],
    "howItWorks": "Clients send commands over TCP (RESP protocol). A single main thread executes commands one at a time, which is why each command is atomic and why one slow command delays all others. Expiry is lazy (checked on access) plus a background sampler. Replicas copy the write stream asynchronously; Redis Cluster shards keys by hash slot.",
    "whyItExists": "Databases are durable but each query costs disk, locking and planning. Many workloads (counters, sessions, hot reads, coordination) need microsecond-scale shared state that tolerates loss. Redis fills that gap; the alternative for pure caching is a local in-process cache (faster, but not shared) or Memcached (simpler, strings only).",
    "whenToUse": "Caching hot reads, rate limiting, short-lived sessions, deduplication keys, simple leaderboards, lightweight queues and cross-instance coordination where a few lost entries are acceptable.",
    "whenNotToUse": "As the only copy of important business data, or where you need rich queries, joins or strict transactional guarantees: use PostgreSQL. For durable high-volume messaging with replay and consumer groups at scale, a log system such as Kafka may fit better.",
    "commonMistakes": [
      "Caching without TTLs, then being surprised when memory fills or stale data lives forever.",
      "Using KEYS in production instead of SCAN, which blocks the server on large keyspaces.",
      "Treating Redis as durable storage without configuring and testing persistence and replication limits.",
      "Doing read-modify-write in app code (GET, then SET) instead of an atomic command, so concurrent updates are lost.",
      "Building a lock with SET then EXPIRE, or releasing it with an unconditional DEL, so one client frees another's lock."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For each need, choose a Redis type and command and say why: page-view counter, user session blob, top-10 scores, 'seen this webhook id' check, job queue."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a fixed-window rate limiter on top of the MiniRedis class (allow 5 calls per 10 seconds per user) using INCR and an expiry set only on the first call. Test the boundary."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: add Redis (docker or local) to a small API as a cache plus a per-IP rate limiter, with a fallback that serves from the database if Redis is unreachable."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: fill Redis to maxmemory under each of noeviction and allkeys-lru, run KEYS on 1M keys while measuring other command latency, and kill the process to see what RDB or AOF recovers. Record what each failure looks like in metrics."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record 'Where Redis is allowed in our system': what may live there, what may not, TTL and memory policy, persistence setting and the rebuild procedure after a flush."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What makes Redis fast and what is the catch?",
        "answer": "Data is in memory and commands are simple and run on a single thread without locking. The catch is that memory is limited and expensive, one slow command blocks all clients, and durability is weaker than a database."
      },
      {
        "question": "How do you implement a safe counter or rate limiter across many servers?",
        "answer": "Use atomic server-side commands such as INCR with EXPIRE (set the expiry on the first increment, ideally in one Lua script) rather than reading and writing in the app. That avoids lost updates and counters that never expire."
      },
      {
        "question": "Is a Redis lock safe for correctness?",
        "answer": "A single-key SET NX EX lock with a token is fine to avoid duplicate work. It is not a strict guarantee, because a paused process can outlive its TTL and two holders may overlap, and failover can lose the key. For correctness use a database constraint or fencing tokens."
      },
      {
        "question": "Redis memory is at 100% and latency is spiking. What do you do?",
        "answer": "Check eviction and memory metrics, find the largest keys and keys without TTL, and look at the slowlog. Short term, add TTLs or evict safely, or scale up. Long term, set maxmemory with a suitable policy and cap value and collection sizes."
      },
      {
        "question": "Redis restarted and users were logged out. How do you prevent that?",
        "answer": "Decide whether sessions must survive. If yes, enable and test persistence (and replication), or store sessions in the database. If sessions are disposable, accept it and make re-login cheap. The real fix is to be explicit about Redis being ephemeral."
      },
      {
        "question": "When would you pick Redis over a local in-process cache?",
        "answer": "When many instances must share state (rate limits, locks, one consistent cache) or when instances restart often and a cold local cache would hammer the database. If data is read-mostly and per-instance staleness is fine, a local cache is faster and has no network dependency."
      }
    ],
    "relatedTopics": [
      "caching-strategies",
      "connection-pooling",
      "transactions"
    ],
    "keywords": [
      "Redis",
      "TTL",
      "INCR",
      "SET NX EX",
      "eviction policy",
      "RDB and AOF",
      "Lua script",
      "SCAN"
    ]
  },
  {
    "id": "caching-strategies",
    "title": "Caching strategies",
    "level": "beginner",
    "description": "Phase 3 (Databases): keeping copies of hot data nearby to speed up reads, keeping them fresh, and surviving stampedes.",
    "explanation": "A **cache** stores a copy of data that is expensive to get (a database query, a remote API, a computation) in a place that is cheap to read (memory). A **hit** is served from the copy; a **miss** goes to the source. The price is that a copy can be **stale**: out of date with the source. Every caching decision is a trade between speed, load on the source, and how stale you can tolerate.\n\nThe main patterns:\n- **Cache-aside** (lazy loading): the app checks the cache, on a miss reads the database, stores the result and returns it. Simple and resilient (a cache outage only slows you down). Most common.\n- **Read-through**: the cache layer itself loads from the source on a miss; the app only talks to the cache.\n- **Write-through**: writes go to the cache and the database together, so reads are fresh, at the cost of slower writes.\n- **Write-behind**: writes go to the cache and are saved to the database later. Fast, but data can be lost if the cache dies first.\n- **Invalidation**: on update, delete the key (usually safer than rewriting it) so the next read refetches; plus a **TTL** as a safety net.\n\nInvalidation is hard because the writer must know every cache key that holds a copy of the changed data, and because of races: a reader can fetch the old value, a writer can update and delete the key, and then the reader stores the old value, leaving stale data until the TTL.\n\n**What actually goes wrong in production**\n- **Stale data**: a price or permission changes but the cache still serves the old value. Fix: delete the key on write, keep TTLs short for data where staleness hurts, and never cache authorization decisions for long.\n- **Cache stampede** (thundering herd): a hot key expires and hundreds of requests all miss at once and hit the database together. Fix: single-flight (one loader, others wait), TTL jitter, or refresh before expiry.\n- **Cache penetration**: requests for keys that do not exist always miss and always reach the database (often an attack). Fix: cache 'not found' briefly, validate input, or use a Bloom filter.",
    "analogy": "It is keeping your most-used books on your desk instead of walking to the library each time. It is quick, until the library issues a new edition and your copy is quietly out of date.",
    "examples": [
      {
        "title": "Cache-aside with TTL and invalidation on write (runnable, sqlite3)",
        "language": "python",
        "code": "import sqlite3\nimport time\n\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"create table products (id integer primary key, price integer)\")\ndb.execute(\"insert into products values (1, 100)\")\ndb_reads = 0\ncache = {}\n\ndef get_price(product_id, ttl=60):\n    global db_reads\n    entry = cache.get(product_id)\n    if entry and entry[1] > time.monotonic():\n        return entry[0]\n    db_reads += 1\n    row = db.execute(\"select price from products where id = ?\", (product_id,)).fetchone()\n    if row is None:\n        return None\n    cache[product_id] = (row[0], time.monotonic() + ttl)\n    return row[0]\n\ndef set_price(product_id, price):\n    db.execute(\"update products set price = ? where id = ?\", (price, product_id))\n    cache.pop(product_id, None)\n\nprint(get_price(1), get_price(1), \"db reads:\", db_reads)\nset_price(1, 120)\nprint(get_price(1), \"db reads:\", db_reads)\nprint(get_price(99), get_price(99), \"db reads:\", db_reads)",
        "explanation": "The second read of product 1 is a hit (one database read in total). After set_price the key is deleted, so the next read goes to the database and sees 120, not the stale 100. The last line shows penetration: missing ids are never cached.",
        "walkthrough": [
          {
            "code": "entry = cache.get(product_id)\nif entry and entry[1] > time.monotonic():\n    return entry[0]",
            "explanation": "Hit path: the value exists and its TTL deadline has not passed, so return without touching the database."
          },
          {
            "code": "db_reads += 1\nrow = db.execute(...).fetchone()",
            "explanation": "Miss path: read the source of truth. The counter lets the output prove how many reads happened."
          },
          {
            "code": "cache[product_id] = (row[0], time.monotonic() + ttl)",
            "explanation": "Store the value with an expiry as a safety net against missed invalidations."
          },
          {
            "code": "db.execute(\"update products ...\")\ncache.pop(product_id, None)",
            "explanation": "On write, update the database then delete the cached copy so the next read refetches."
          },
          {
            "code": "print(get_price(99), get_price(99), \"db reads:\", db_reads)",
            "explanation": "Unknown ids are never cached, so both lookups hit the database: the penetration problem."
          }
        ]
      },
      {
        "title": "Stampede protection with single-flight (runnable)",
        "language": "python",
        "code": "import threading\nimport time\n\ncache = {}\nin_flight = {}\nguard = threading.Lock()\ndb_reads = 0\n\ndef slow_database_read(key):\n    global db_reads\n    db_reads += 1\n    time.sleep(0.2)\n    return \"value-for-\" + key\n\ndef get(key):\n    with guard:\n        if key in cache:\n            return cache[key]\n        gate = in_flight.get(key)\n        leader = gate is None\n        if leader:\n            gate = in_flight[key] = threading.Event()\n    if leader:\n        try:\n            cache[key] = slow_database_read(key)\n        finally:\n            with guard:\n                del in_flight[key]\n            gate.set()\n    else:\n        gate.wait(timeout=2)\n    return cache.get(key)\n\nthreads = [threading.Thread(target=get, args=(\"hot-key\",)) for _ in range(20)]\nfor t in threads:\n    t.start()\nfor t in threads:\n    t.join()\nprint(\"requests: 20, database reads:\", db_reads)",
        "explanation": "Twenty threads ask for the same cold key at once. The first becomes the leader and does the slow database read; the rest wait on an event and then read the cached value. Output: one database read instead of twenty."
      }
    ],
    "howItWorks": "A read does: look up key; if present and fresh, return; if absent, load from the source, write to the cache with a TTL, return. A write does: update the source, then delete (or overwrite) the key. Eviction under memory pressure is commonly LRU or LFU. Pick the TTL from how stale the business can tolerate, and add jitter so keys do not expire together.",
    "whyItExists": "Databases and remote APIs have limited throughput and noticeable latency, and a small portion of data usually serves most reads. A cache absorbs repeat reads cheaply. The alternatives are scaling the database (read replicas, indexes, better queries), which should usually be tried first.",
    "whenToUse": "Read-heavy data that changes rarely or tolerates bounded staleness: catalogue and config data, expensive aggregates, results of slow third-party API calls, rendered fragments.",
    "whenNotToUse": "Data that must always be exact (balances, inventory at checkout, permissions), write-heavy data with low reuse, or when a missing index or a bad query is the real problem. Fix the query first.",
    "commonMistakes": [
      "Caching before measuring, adding invalidation complexity for data that was fast enough or rarely re-read.",
      "No TTL, so one missed invalidation serves wrong data forever.",
      "Updating the cache before the database commit, so a failed write leaves the cache holding data that never existed.",
      "Giving every key the same TTL with no jitter, causing synchronized expiry and stampedes.",
      "Caching per-user or permission-dependent responses under a shared key, leaking one user's data to another."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify each as cache-aside, write-through or write-behind and name its main risk: (a) read config on miss, (b) save order to cache and DB together, (c) buffer click counts then flush every minute."
      },
      {
        "difficulty": "Medium",
        "prompt": "Add negative caching and TTL jitter to the cache-aside example, and add a hit/miss counter. Show the hit ratio for a workload of 1000 reads over 20 products."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: put cache-aside in front of the slowest endpoint of a small API (use a local map or Redis), with invalidation on update and a header or log field showing hit or miss."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: reproduce the race where a reader stores an old value after a writer deleted the key, reproduce a stampede on a hot key, and a penetration attack on missing ids. For each, show the symptom in metrics and apply the fix."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page caching decision record for one service: what is cached, the TTL and why, how each entry is invalidated, what happens when the cache is down, and the metrics (hit ratio, evictions, latency) that show it is working."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Explain cache-aside and its main weakness.",
        "answer": "The app reads the cache, on a miss loads from the database and fills the cache. It is simple and tolerates cache outages. The weakness is staleness and races: the cache can hold old data between a write and the next refresh, so you need invalidation on write and a TTL."
      },
      {
        "question": "Why delete the key on update instead of writing the new value?",
        "answer": "Deleting is simpler and avoids races where two concurrent writers leave the cache with an older value. The next read repopulates from the source of truth. The cost is one extra miss."
      },
      {
        "question": "A hot key expires and the database falls over. What happened and what do you do?",
        "answer": "A stampede: many requests missed at once and all queried the database. Add single-flight so one request reloads while others wait or serve stale data, add TTL jitter, and consider refreshing before expiry for known hot keys."
      },
      {
        "question": "How do you decide the TTL?",
        "answer": "Ask the business how stale each data type can be, then pick the shortest TTL whose hit ratio still helps. Money and permissions get tiny or no caching; catalogue data can live longer. Pair the TTL with explicit invalidation on write, so the TTL is only the backstop."
      },
      {
        "question": "Your cache hit ratio is 20 percent. Keep it?",
        "answer": "Probably investigate before keeping it. Check key design (too specific keys), TTLs too short, or data with little reuse. If the hit ratio cannot be raised meaningfully, remove it: it adds latency on every miss and an invalidation burden for little gain."
      },
      {
        "question": "How do you cache safely for multi-tenant or per-user data?",
        "answer": "Include the tenant or user identifier in the key and never cache across permission boundaries under a shared key. Test with two users that cross-reading is impossible, and keep TTLs short for authorization-related data."
      }
    ],
    "relatedTopics": [
      "redis-fundamentals",
      "connection-pooling",
      "indexes-and-b-tree-indexes",
      "explain-and-explain-analyze"
    ],
    "keywords": [
      "cache-aside",
      "write-through",
      "write-behind",
      "TTL",
      "invalidation",
      "cache stampede",
      "hit ratio",
      "negative caching"
    ]
  },
  {
    "id": "database-backups-and-recovery",
    "title": "Database backups and recovery",
    "level": "beginner",
    "description": "Phase 3 (Databases): taking backups, replaying logs to a point in time, and proving you can actually restore them.",
    "explanation": "A backup is only useful if you can **restore** it, in time, to a working system. Two numbers drive the plan: **RPO** (recovery point objective: how much recent data you can afford to lose, for example 5 minutes) and **RTO** (recovery time objective: how long you can afford to be down, for example 1 hour). The backup design must meet them, and you must demonstrate that it does.\n\nBackup types, using PostgreSQL as the example:\n- **Logical backup** (`pg_dump`): exports schema and data as SQL or an archive. Portable across versions, can restore a single table, but slow to dump and restore on large databases.\n- **Physical backup** (base backup, for example `pg_basebackup`): a copy of the data files. Fast restore of the whole cluster, tied to the major version.\n- **WAL archiving + point-in-time recovery (PITR)**: the **WAL** (write-ahead log) records every change. Restore a base backup, then replay archived WAL up to a chosen moment, such as one minute before an accidental `DELETE`. This gives an RPO of seconds to minutes.\n\n\nA **replica is not a backup**. Replication copies mistakes instantly: a bad `DROP TABLE` or a corrupting bug appears on the replica within moments. Replicas protect against hardware failure (availability); backups protect against human error, bugs, corruption and ransomware (recovery). Keep backups off-site with separate credentials, and encrypt them.\n\nRule of thumb **3-2-1**: three copies, two systems, one off-site. A backup you have not restored is a hope: run restore drills into a scratch environment, verify (row counts, key queries) and record the real time as your measured RTO.\n\n**What actually goes wrong in production**\n- **Backup silently failing**: the job errors for weeks (disk full, expired credentials) and nobody notices until the day it is needed. Fix: alert on backup age and size, not on job launch.\n- **Restore never tested**: the dump is corrupt, incomplete, or needs an extension or role that is missing, and the restore takes 9 hours against an RTO of 1. Fix: automated restore drills with measured time.\n- **Bad delete found late**: the nightly backup is 18 hours old, so a day of orders is lost. Fix: WAL archiving for PITR, matching RPO to the business need.",
    "analogy": "A backup is a spare house key: it only counts if you have tested that it opens the door, and it is no use if you keep it inside the house.",
    "examples": [
      {
        "title": "Back up, lose data, restore, verify (runnable, sqlite3 backup API)",
        "language": "python",
        "code": "import sqlite3\n\nlive = sqlite3.connect(\":memory:\")\nlive.execute(\"create table orders (id integer primary key, total integer)\")\nlive.executemany(\"insert into orders (total) values (?)\", [(10,), (20,), (30,)])\nlive.commit()\n\nbackup = sqlite3.connect(\":memory:\")\nlive.backup(backup)\n\nlive.execute(\"delete from orders\")\nlive.commit()\nprint(\"after bad delete:\", live.execute(\"select count(*) from orders\").fetchone()[0])\nprint(\"backup still has:\", backup.execute(\"select count(*) from orders\").fetchone()[0])\n\nrestored = sqlite3.connect(\":memory:\")\nbackup.backup(restored)\ncount, total = restored.execute(\"select count(*), sum(total) from orders\").fetchone()\nassert (count, total) == (3, 60), \"restore check failed\"\nprint(\"restore verified:\", count, \"rows, total\", total)",
        "explanation": "SQLite's online backup API stands in for a real backup tool. The point is the sequence: take a copy, simulate an accidental delete, restore from the copy, and verify with a concrete assertion (row count and total), not just 'no error'.",
        "walkthrough": [
          {
            "code": "live.backup(backup)",
            "explanation": "Take a consistent copy of the database while it is open."
          },
          {
            "code": "live.execute(\"delete from orders\")\nlive.commit()",
            "explanation": "Simulate the accident: the live database loses all rows."
          },
          {
            "code": "print(\"backup still has:\", ...)",
            "explanation": "The backup is independent of the live database, so it still holds the data."
          },
          {
            "code": "backup.backup(restored)",
            "explanation": "Restore into a fresh database, as you would into a scratch environment."
          },
          {
            "code": "assert (count, total) == (3, 60), \"restore check failed\"",
            "explanation": "Verify known facts about the data. An unverified restore proves nothing."
          }
        ]
      },
      {
        "title": "PostgreSQL dump, restore drill and PITR setup (not run, needs PostgreSQL)",
        "language": "bash",
        "code": "pg_dump --format=custom --file=app_2026-12-07.dump \"$DATABASE_URL\"\ncreatedb restore_check\npg_restore --dbname=restore_check --exit-on-error app_2026-12-07.dump\npsql restore_check -tc \"select count(*) from orders\"\ndropdb restore_check\npsql \"$DATABASE_URL\" -c \"ALTER SYSTEM SET archive_mode = on\"\npsql \"$DATABASE_URL\" -c \"ALTER SYSTEM SET archive_command = 'test ! -f /backups/wal/%f && cp %p /backups/wal/%f'\"\necho \"restore_command = 'cp /backups/wal/%f %p'\" >> \"$PGDATA/postgresql.conf\"\necho \"recovery_target_time = '2026-12-07 14:29:00'\" >> \"$PGDATA/postgresql.conf\"\ntouch \"$PGDATA/recovery.signal\"\npg_ctl -D \"$PGDATA\" start",
        "explanation": "Not executed here; shows the commands. The first block takes a custom-format dump, restores it into a scratch database, runs a sanity query and drops it: that is the restore drill. The second block enables WAL archiving (archive_mode needs a server restart) and shows the recovery settings for PITR: restore a base backup into PGDATA, set restore_command and recovery_target_time, create recovery.signal and start the server. Settings vary by version."
      }
    ],
    "howItWorks": "PostgreSQL writes every change to the WAL before applying it to data files. A **base backup** plus the **continuous WAL archive** is enough to rebuild the database at any moment covered by the archive. Recovery starts from the base backup, fetches WAL segments through `restore_command`, replays them, and stops at the target time (or end of WAL). A logical dump instead reads data through SQL at one consistent snapshot, which is why it is portable but slow to reload. Monitor last-success age and keep an off-site copy with separate credentials.",
    "whyItExists": "Hardware fails, but more often people and code do: wrong DELETE, bad migration, buggy release, ransomware. Replication cannot undo those because it faithfully copies them. Backups give a way back to a known good state, and the RPO and RTO make the cost of recovery explicit.",
    "whenToUse": "Always, for any system holding data you cannot recreate. Use logical dumps for portability and small databases, physical backups with WAL archiving (or managed PITR) when RPO is minutes, and restore drills for everything.",
    "whenNotToUse": "Do not rely on backups for availability: failing over to a replica is faster than restoring. And do not treat a backup of a cache or fully rebuildable data as necessary; spend the effort on the source of truth instead.",
    "commonMistakes": [
      "Counting replicas or RAID as backups; they copy deletions and corruption immediately.",
      "Never testing a restore, so problems (missing roles, extensions, corrupt files, slow restore) appear during the incident.",
      "Alerting on 'job started' rather than 'a valid backup of expected size completed in the last N hours'.",
      "Storing backups in the same account, region or credentials as production, so a compromise or outage takes both.",
      "Choosing a nightly backup when the business expects to lose at most minutes (RPO mismatch)."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Define RPO and RTO with an example each. For a nightly dump with 4-hour restore time, state the worst-case RPO and RTO, and explain why a replica does not change them for an accidental DELETE."
      },
      {
        "difficulty": "Medium",
        "prompt": "Script a backup and verified restore with sqlite3 or PostgreSQL: dump, restore to a scratch database, compare row counts and one checksum query, and exit non-zero on mismatch."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: for a small app with PostgreSQL in docker, schedule daily pg_dump to another location, keep 7 copies, and add a check that fails if the newest backup is older than 26 hours."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: truncate a table at a known time, then recover to just before it using a base backup and archived WAL. Also corrupt a dump file and show how your verification catches it. Record the measured RTO."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page disaster recovery runbook: RPO and RTO targets, what is backed up and where, who can restore, step-by-step restore and PITR commands, verification queries, escalation contacts, and the date and result of the last drill."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What are RPO and RTO and how do they shape the backup design?",
        "answer": "RPO is how much data loss is acceptable, RTO is how long recovery may take. A 5-minute RPO needs continuous WAL archiving, not a nightly dump. A short RTO needs fast restore paths (physical backups, warm standby) and rehearsed procedures."
      },
      {
        "question": "Why is a replica not a backup?",
        "answer": "Replication faithfully copies every change, including accidental deletes, bad migrations and corruption, usually within seconds. A replica gives availability. A backup with history (and ideally PITR) lets you go back to before the mistake."
      },
      {
        "question": "Someone ran DELETE without WHERE at 14:30. How do you recover?",
        "answer": "Stop further damage, then restore the latest base backup to a separate instance and replay WAL to just before 14:30. Verify the data, then either swap it in or extract the lost rows and merge them into production."
      },
      {
        "question": "How do you know your backups work?",
        "answer": "By restoring them regularly into a scratch environment and verifying with real checks: row counts, key queries, an application smoke test. Also alert on backup freshness and size. Record the measured restore time to validate RTO."
      },
      {
        "question": "pg_dump versus physical backup, which would you choose?",
        "answer": "pg_dump for small to medium databases, portability across versions or restoring a single table. Physical backups plus WAL for large databases, fast full restore and PITR. Many systems use both, or managed snapshots plus PITR."
      },
      {
        "question": "A customer says they back up nightly. What do you ask?",
        "answer": "Where the backups live and who can delete them, when a restore was last tested and how long it took, what the RPO is versus a 24-hour gap, and whether non-database state (uploads, secrets, config) is covered."
      }
    ],
    "relatedTopics": [
      "postgresql-architecture",
      "transactions",
      "database-migrations",
      "redis-fundamentals"
    ],
    "keywords": [
      "RPO",
      "RTO",
      "pg_dump",
      "PITR",
      "WAL archiving",
      "restore drill",
      "3-2-1 rule",
      "base backup"
    ]
  }
];
