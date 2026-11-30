import type { Topic } from "../../types/content";

export const systemDesignIntermediateTopics: Topic[] = [
  {
    id: "databases",
    title: "Databases",
    level: "intermediate",
    description: "Where an app's data lives safely between requests.",
    explanation: `
A running program keeps its variables in memory, but memory is wiped when
the program stops or restarts. That's no good for a user's account, posts
or orders.

A **database** is software built to store data reliably on disk, find it
quickly, and keep it consistent while many things read and write at once.
Almost every real app has one behind its server.
    `.trim(),
    analogy:
      "If the server is the chef, the database is the pantry and fridge: an organized place where ingredients (data) are kept, still there when the kitchen reopens the next day.",
    examples: [
      {
        title: "A server reading from a database",
        code: `// Simplified example
async function getUser(id) {
  const user = await database.query(
    "SELECT * FROM users WHERE id = ?",
    [id]
  );
  return user;
}`,
        explanation:
          "The server doesn't store user data itself. It asks the database, which stores and returns it reliably.",
        walkthrough: [
          { code: "async function getUser(id) {", explanation: "Defines a function that fetches one user from the database." },
          { code: 'database.query("SELECT * FROM users WHERE id = ?", [id])', explanation: "Asks the database for the row with this id and waits for the (possibly slow) answer." },
          { code: "return user;", explanation: "Returns the result to the caller." },
        ],
      },
    ],
    howItWorks: `
A database organizes data (often into tables, or collections of documents)
and gives you a query language or API to read and write it.

It also handles the hard parts for you: two simultaneous writes don't
corrupt each other, and data survives a crash or restart.
    `.trim(),
    whyItExists: `
Apps need data that survives crashes, restarts and many users at once.
Building that from scratch for every app would be a huge waste, so every app
relies on the same well-tested foundation instead.
    `.trim(),
    whenToUse: `
Use a database whenever data must outlive a single request or process: user
accounts, orders, posts, anything that must still be there tomorrow or on
another server.
    `.trim(),
    whenNotToUse: `
For data needed only during one request (a temporary calculation, a value
passed between two functions), a database is unnecessary overhead. Keep it
in memory.
    `.trim(),
    commonMistakes: [
      "Keeping important data only in server memory, so it's lost on every restart.",
      "Not planning how the database will scale once data grows into millions of records.",
      "Putting user input directly into a query, which opens security holes like SQL injection.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Explain why a to-do list app needs a database instead of keeping tasks in the browser's memory." },
      { difficulty: "Medium", prompt: "Describe the data you'd store for a simple blog (posts, authors, comments) and how the pieces relate." },
      { difficulty: "Hard", prompt: "Explain what could go wrong if two users buy the last item in stock at the same moment, and how a database might prevent it." },
    ],
    interviewQuestions: [
      { question: "What does ACID stand for, and why does it matter for a transaction?", answer: "Atomicity, Consistency, Isolation, Durability. A transaction applies fully or not at all, leaves data valid, doesn't interfere with other concurrent transactions, and survives a crash once committed." },
      { question: "What is a database index, and why isn't every column simply indexed by default?", answer: "An index is a separate sorted structure that finds matching rows without scanning the whole table. But every index must be updated on every write and takes its own storage, so indexing everything slows writes for little gain on rarely queried columns." },
      { question: "What's the difference between optimistic and pessimistic concurrency control?", answer: "Pessimistic control locks a row upfront so no other transaction can touch it. Optimistic control lets transactions run freely and checks at commit time whether the data changed, retrying if so. Optimistic is better when conflicts are rare." },
      { question: "What is a deadlock, and how does a database typically handle it?", answer: "Two transactions each hold a lock the other needs, so neither can continue. The database detects the cycle and aborts (rolls back) one of them." },
      { question: "What does normalizing a schema mean, and what's the tradeoff of deliberately denormalizing it?", answer: "Normalizing splits data across tables so each fact is stored once, keeping it consistent by design. Denormalizing duplicates data for faster reads (fewer joins), but every copy must be kept in sync on writes." },
      { question: "What is the N+1 query problem, and how do you fix it?", answer: "Fetching N records, then running one extra query per record in a loop for related data: 1 + N queries where one would do. Fix it by loading the related data in one query (a join, or one `WHERE id IN (...)` batch fetch)." },
      { question: "What's the difference between OLTP and OLAP databases?", answer: "OLTP (Online Transaction Processing) handles many small, frequent reads and writes, like placing an order. OLAP (Online Analytical Processing) runs fewer, much larger queries over lots of historical data for reporting. The workloads differ enough that they're often served by different systems." },
      { question: "Why isn't replication a substitute for backups, even though both involve keeping copies of data?", answer: "A replica copies changes as they happen, including a mistaken delete or corruption on the primary. A backup is a separate point-in-time snapshot you can restore from later, which replication doesn't give you." },
      { question: "Why is directly building a SQL query string from user input dangerous, and what's the standard fix?", answer: "If input is concatenated into a query, an attacker can craft input that changes its meaning (SQL injection), for example by ending the string early and adding their own clause. The fix is parameterized queries (prepared statements): input is always passed as data and can never become part of the query's structure." },
      { question: "Scenario: you need to add a `NOT NULL` column to a table with 200 million existing rows, with zero downtime allowed. What has to be handled carefully?", answer: "Adding a `NOT NULL` column with no default in one step on a table that size usually means a long lock or a table rewrite. Safer: add the column as nullable, backfill existing rows in small batches so the whole table isn't locked, then add the `NOT NULL` constraint once every row has a value." },
    ],
    prerequisites: ["rest-apis"],
    relatedTopics: ["sql-vs-nosql", "caching", "rest-apis", "database-replication"],
    keywords: ["database", "persistence", "query", "storage"],
  },
  {
    id: "sql-vs-nosql",
    title: "SQL vs NoSQL",
    level: "intermediate",
    description: "Two ways to organize and store data, each suited to different problems.",
    explanation: `
Databases don't all organize data the same way.

- **SQL** databases are **relational**. They store data in strict tables with
  fixed columns and are very good at keeping relationships between data
  consistent. (SQL, Structured Query Language, is the language used to query
  them, and the name stuck to the whole category.)
- **NoSQL** ("not only SQL") databases are more flexible. They store data as
  loose documents, key-value pairs or other shapes, trading some structure
  and consistency for flexibility and easier scaling across many machines.
  Most still support querying, just not with SQL.

Neither is always "better". The right choice depends on how structured your
data is and how it needs to scale.
    `.trim(),
    analogy:
      "A SQL database is like a set of strict spreadsheets with fixed columns: great for consistency. A NoSQL database is like a stack of index cards where each card can have whatever fields it needs: great for flexibility.",
    examples: [
      {
        title: "The same data, two different shapes",
        code: `-- SQL: fixed columns, a strict table
-- users(id, name, email)
SELECT * FROM users WHERE id = 1;

// NoSQL (document-style): flexible shape per document
{
  "id": 1,
  "name": "Amara",
  "email": "amara@example.com",
  "preferences": { "theme": "dark" } // easy to add, no schema change needed
}`,
        walkthrough: [
          { code: "-- users(id, name, email)", explanation: "Defines a strict table shape: every row must have exactly these columns." },
          { code: "SELECT * FROM users WHERE id = 1;", explanation: "Reads the row with id 1 from that table." },
          { code: '{ "id": 1, "name": ..., "preferences": {...} }', explanation: "The same data as a flexible document. New fields can be added without changing other records." },
        ],
      },
    ],
    howItWorks: `
SQL databases enforce a schema (every row in a table has the same columns)
and are built around relationships between tables: a user has many orders,
an order has many items.

NoSQL databases usually don't enforce a fixed schema, so each record's shape
can vary. They often give up some cross-record consistency to make it easier
to spread data across many servers.
    `.trim(),
    whyItExists: `
Some data is naturally tabular and full of relationships (financial records,
inventory), which suits SQL's structure and guarantees. Other data is less
structured or must scale to huge volumes across many servers (logs, activity
feeds), which suits NoSQL's flexibility.
    `.trim(),
    whenToUse: `
Choose SQL when data is naturally tabular, relationships matter (orders
belong to users, items belong to orders) and you want strong consistency.

Choose NoSQL when the data's shape varies or changes often, or it needs to
scale out across many machines more easily than one relational database can.
    `.trim(),
    whenNotToUse: `
Don't pick NoSQL because it feels more modern. If your data is truly
relational, a document store often means rebuilding SQL's features yourself.

And don't force rigid SQL tables onto data that keeps changing shape: frequent
schema migrations become a maintenance burden.
    `.trim(),
    commonMistakes: [
      "Assuming NoSQL is always 'faster' or 'more modern'. It's a different trade-off, not an upgrade.",
      "Using a rigid SQL schema for data that changes shape constantly, causing painful migrations.",
      "Using NoSQL for data with many strict relationships, then rebuilding relational logic by hand in app code.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List two kinds of data that fit naturally into SQL tables and two that fit better as flexible NoSQL documents." },
      { difficulty: "Medium", prompt: "Explain what a 'schema' is and why enforcing one has both benefits and costs." },
      { difficulty: "Hard", prompt: "Describe a case where you might use both a SQL and a NoSQL database in one app, and why." },
    ],
    interviewQuestions: [
      { question: "What's the main structural difference between SQL and NoSQL databases?", answer: "SQL databases enforce a fixed schema and organize data into related tables. NoSQL databases usually allow flexible, schema-less structures like documents or key-value pairs." },
      { question: "What are the main categories of NoSQL databases, and what's each typically good at?", answer: "Document stores (e.g. MongoDB) suit flexible, nested records whose shape varies. Key-value stores (e.g. Redis, DynamoDB) suit simple, very fast lookups by one key. Wide-column stores (e.g. Cassandra) suit huge, sparse, write-heavy datasets. Graph databases (e.g. Neo4j) suit data defined mainly by relationships, like a social network." },
      { question: "Scenario: you're building the ledger for a banking app that must guarantee an account's balance is never double-spent across two concurrent transfers. SQL or NoSQL?", answer: "SQL. This needs strong multi-row ACID transactions: a debit and credit both apply or neither does, and no other transaction can see a half-applied state. Many NoSQL databases don't support multi-document transactions, or added them later at a real performance cost because they work against their scaling model." },
      { question: "Why do most NoSQL databases avoid supporting joins, and what does that push you to do instead?", answer: "When data is spread across many machines, a join may need data from several nodes, which is expensive. So NoSQL data is usually denormalized: related data is embedded in the document the query needs, duplicated rather than joined at read time." },
      { question: "What does BASE (as a contrast to ACID) stand for, and what philosophy does it represent?", answer: "Basically Available, Soft state, Eventually consistent. It's the philosophy behind many NoSQL systems: stay available and responsive rather than guarantee every read is up to date." },
      { question: "Why is horizontal scaling often easier to achieve with NoSQL databases than with a traditional relational database?", answer: "Many NoSQL databases are designed for distribution from the start. Their data model discourages cross-node joins and transactions, so partitioning across machines doesn't fight the model. Relational databases were designed for a single node, with distribution (sharding, distributed SQL) added later at real complexity cost." },
      { question: "What's the difference between a key-value store and a document store, given both can look like \"a big dictionary\"?", answer: "A key-value store treats the value as an opaque blob: the database can't see or query inside it. A document store understands the value's structure and can query or index individual fields." },
      { question: "Scenario: a social feature needs to find \"mutual friends of these two users,\" potentially traversing several hops of relationships. What's purpose-built for this, and why would a relational database struggle?", answer: "A graph database, which follows direct pointers between connected nodes. A relational database needs repeated self-joins on a friendship table, and the cost grows quickly with each extra hop." },
      { question: "How does the CAP theorem relate to why many NoSQL databases default to eventual consistency?", answer: "CAP says a distributed system can't guarantee both perfect consistency and availability during a network partition; it must give one up. Many NoSQL databases were built to keep serving requests when parts of the cluster can't talk, so they favor availability and accept eventual consistency." },
      { question: "What's a common trap when migrating an existing relational schema \"as-is\" into a NoSQL document store?", answer: "Turning each SQL table into its own collection and still joining them at query time. You lose the document model's strengths (it has no efficient joins) and keep none of SQL's transactional guarantees. Redesign the schema around the app's real query patterns instead." },
    ],
    prerequisites: ["databases"],
    relatedTopics: ["databases", "scalability"],
    keywords: ["SQL", "NoSQL", "relational", "schema", "document database"],
  },
  {
    id: "caching",
    title: "Caching",
    level: "intermediate",
    description: "Keep a copy of often-needed data somewhere fast, so you don't redo expensive work.",
    explanation: `
Some operations are expensive: a complex database query, a slow
calculation, a call to a faraway service. Redoing that work every time the
same result is needed is wasteful.

**Caching** stores a copy of the result somewhere fast (often memory) so
later requests can reuse it instead of recomputing it.
    `.trim(),
    analogy:
      "It's like keeping a jug of cold brew in the fridge instead of brewing a fresh pot for every cup. Grabbing a cup is faster; you just have to refill the jug now and then.",
    examples: [
      {
        title: "A simple cache in front of a slow lookup",
        code: `const cache = new Map();

async function getUser(id) {
  if (cache.has(id)) {
    return cache.get(id); // fast — no database call
  }

  const user = await database.query("SELECT * FROM users WHERE id = ?", [id]);
  cache.set(id, user);
  return user;
}`,
        walkthrough: [
          { code: "const cache = new Map();", explanation: "A simple in-memory cache, empty at first." },
          { code: "if (cache.has(id)) { return cache.get(id); }", explanation: "If this id is already cached, return it right away with no database call." },
          { code: 'const user = await database.query(...);', explanation: "The expensive lookup. Runs only on a cache miss." },
          { code: "cache.set(id, user);", explanation: "Saves the result for next time, then returns it." },
        ],
      },
    ],
    howItWorks: `
Before doing expensive work, the system checks the cache:

- **Cache hit**: the data is there and is returned immediately.
- **Cache miss**: the expensive work runs and the result is stored in the
  cache for next time.

Cached data usually gets an expiration time so it doesn't stay stale
forever.
    `.trim(),
    diagram: `
Request comes in
       ↓
 Is it in the cache?
   ↓yes            ↓no
return cached    do expensive work
  value             ↓
                store result in cache
                     ↓
                return result
    `.trim(),
    whyItExists: `
Caching greatly reduces load on slow or expensive resources (like
databases) and makes responses feel instant. The cost is sometimes serving
slightly outdated data, which is usually fine for data that doesn't change
every second.
    `.trim(),
    whenToUse: `
Use caching when the same expensive result is requested again and again and
doesn't need to be perfectly fresh every time: a product page, a popular
search, a computed report.
    `.trim(),
    whenNotToUse: `
Don't cache data that changes constantly and must always be exact, like a
live account balance mid-transaction. If you must, keep the cache lifetime
very short and invalidate it whenever the underlying data changes.
    `.trim(),
    commonMistakes: [
      "Caching fast-changing data without a short enough expiration, so users see stale information.",
      "Forgetting to invalidate (clear) a cached value when the underlying data changes.",
      "Putting sensitive or user-specific data in a shared cache without keeping it separate per user.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Explain the difference between a 'cache hit' and a 'cache miss'." },
      { difficulty: "Medium", prompt: "Add an expiration time to the cache example above, so cached values are only reused for 60 seconds." },
      { difficulty: "Hard", prompt: "Describe a real case where stale cached data could cause a user-facing problem, and how you'd reduce the risk." },
    ],
    interviewQuestions: [
      { question: "What is caching, in simple terms?", answer: "Storing a copy of a result somewhere fast, so repeated requests don't redo expensive work." },
      { question: "What is the cache-aside (lazy-loading) pattern?", answer: "The app checks the cache first. On a miss, it reads from the data source itself, writes the result into the cache, then returns it. The cache only holds what's been requested, and the app (not the cache) owns this logic." },
      { question: "What is write-through caching, and how does it differ from cache-aside in when data enters the cache?", answer: "In write-through, every write updates the cache and the underlying store together in one operation, so the cache always has the latest value. In cache-aside, data only enters the cache on a later read after a miss; a write alone doesn't populate it." },
      { question: "What is write-back (write-behind) caching, and what risk does it introduce that write-through avoids?", answer: "Writes go to the cache and are confirmed right away; the write to the underlying store happens later, asynchronously. It's faster, but if the cache crashes before that write finishes, the data is lost. Write-through avoids this by confirming only once both are durably updated." },
      { question: "What is cache stampede (thundering herd), and give a concrete scenario where it happens.", answer: "When a popular key expires or is evicted, many concurrent requests miss at once and all hit the data source to recompute the same value. For example, a busy product page's entry expires just as a traffic spike hits, sending thousands of identical queries for the same row to the database." },
      { question: "What's the difference between LRU and LFU eviction policies, and when would LFU beat LRU?", answer: "LRU (Least Recently Used) evicts what hasn't been accessed for the longest time. LFU (Least Frequently Used) evicts what has been accessed the fewest times overall. LFU wins when a truly popular item goes briefly unused: LRU might evict it in favor of a rarely used item that was touched more recently." },
      { question: "What's the difference between a local (in-process) cache and a distributed cache like Redis, and what does each trade off?", answer: "A local cache lives in one server's memory: very fast with no network hop, but only that server sees it and it's lost on restart. A distributed cache is a separate shared service all servers use: consistent across servers, but it adds a network round trip and another dependency to run." },
      { question: "What is cache key design, and why does a poorly designed key silently break caching correctness?", answer: "The key must capture everything that affects the result. If two logically different requests (different filters, users or locales) map to the same key, one can silently get the other's result. That's a correctness bug, not just a performance one." },
      { question: "What's the relationship between cache hit ratio and total system load, and what does a \"good\" hit ratio depend on?", answer: "Each hit is a request the underlying system never handles, so a higher hit ratio directly cuts its load. What's \"good\" depends on how often the workload repeats requests: if nearly every request is for unique data, no tuning gives a high hit ratio." },
      { question: "What is consistent hashing, and why does a distributed cache often use it when adding or removing nodes?", answer: "Consistent hashing places keys and cache nodes on the same ring; each key belongs to the next node around it. Adding or removing a node only moves the keys near that node. With naive `hash(key) % nodeCount`, changing the node count remaps almost every key and causes a mass cache miss." },
    ],
    prerequisites: ["databases"],
    relatedTopics: ["databases", "load-balancing", "cdn"],
    keywords: ["cache", "cache hit", "cache miss", "invalidation", "TTL"],
  },
  {
    id: "database-replication",
    title: "Database Replication",
    level: "intermediate",
    description: "Keep several copies of a database in sync, so no single database is a point of failure.",
    explanation: `
A single database server is a risk: if it goes down, the app loses its data.
**Replication** continuously copies data from one database (the **primary**)
to one or more others (**replicas**), so there's always more than one copy.

Replicas help even when nothing fails. Reads usually far outnumber writes,
so spreading reads across several replicas handles much more traffic than
one database could.
    `.trim(),
    analogy:
      "It's like a company keeping copies of an important ledger in several offices, updated as changes come in. If the main office burns down, another office already has an up-to-date copy. Meanwhile, staff in every office read their local copy instead of all calling the main office.",
    examples: [
      {
        title: "Reads from a replica, writes to the primary",
        code: `// Simplified pattern
async function getUser(id) {
  return replicaDb.query("SELECT * FROM users WHERE id = ?", [id]);
}

async function createUser(data) {
  return primaryDb.query("INSERT INTO users ...", [data]);
  // this change then gets replicated to replicaDb automatically
}`,
        walkthrough: [
          { code: "replicaDb.query(...) inside getUser", explanation: "Reads go to a replica, taking read traffic off the primary." },
          { code: "primaryDb.query(...) inside createUser", explanation: "Writes must go to the primary, because replicas are read-only copies." },
          { code: "this change then gets replicated", explanation: "The primary sends the change to every replica, usually after a short delay." },
        ],
      },
    ],
    howItWorks: `
The primary records every change (often in a log) and streams that log to
each replica, which applies the same changes in the same order.

Streaming takes a little time, so a replica is usually slightly behind the
primary. This delay is called **replication lag**.
    `.trim(),
    whyItExists: `
Replication protects you from losing your only database (a replica can be
promoted to take over). It also lets read-heavy apps scale far beyond one
server by spreading reads across many replicas.
    `.trim(),
    whenToUse: `
Add replication once a single database is a reliability risk you can't
accept, or a read bottleneck. Most production databases run at least one
replica for these reasons.
    `.trim(),
    whenNotToUse: `
For a small, early-stage app with low traffic, where brief downtime is
acceptable, one database is simpler to run and reason about. Replication
adds real complexity (replication lag, failover logic) that isn't worth it
until the risk or read load justifies it.
    `.trim(),
    commonMistakes: [
      "Reading from a replica right after writing and being surprised the new data isn't there yet. That's replication lag.",
      "Forgetting that replicas are (usually) read-only and sending writes to one.",
      "Treating replication as a backup. A mistaken delete on the primary reaches every replica just as fast as a real change.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Explain why spreading reads across replicas helps an app handle more traffic." },
      { difficulty: "Medium", prompt: "Describe what 'replication lag' is and a real case where it could cause a confusing bug." },
      { difficulty: "Hard", prompt: "Explain why replication is not a substitute for backups, even though both keep copies of your data." },
    ],
    interviewQuestions: [
      { question: "What is database replication?", answer: "Continuously copying data from a primary database to one or more replicas, so there's more than one up-to-date copy." },
      { question: "What is replication lag?", answer: "The short delay between a change on the primary and that change appearing on a replica, since replication isn't instant." },
      { question: "What's the difference between synchronous and asynchronous replication?", answer: "In synchronous replication, the primary waits for at least one replica to confirm the write before telling the client it succeeded, so confirmed data exists in more than one place. In asynchronous replication, the primary confirms immediately and streams to replicas afterward. That's faster, but a just-confirmed write may briefly exist only on the primary." },
      { question: "What is \"split-brain\" in a replicated system, and how does it happen?", answer: "Two nodes both believe they're the primary. Often a network partition makes the old primary unreachable, a replica is promoted, then the old primary comes back still thinking it's in charge. Both accept writes independently, and those writes can conflict or be lost when the partition heals." },
      { question: "What is the \"read-after-write\" (read-your-writes) consistency problem in replicated systems, and how might a system solve it?", answer: "A user writes data and immediately reads it back, but the read hits a replica that hasn't caught up, so their change seems missing. Common fixes: send that user's reads to the primary for a short time after their write, or always route their reads to the replica they wrote through." },
      { question: "What's the difference between single-leader, multi-leader, and leaderless replication topologies?", answer: "Single-leader: one primary takes all writes and replicas are read-only. Simple, with no write conflicts, but the primary is a write bottleneck and single point of failure. Multi-leader: several nodes accept writes and replicate to each other. Better write availability across regions, but concurrent writes to the same data on different leaders can conflict. Leaderless: any node accepts writes and read/write quorums keep things consistent enough. No leader bottleneck, but conflict resolution and consistency become the client's or system's job." },
      { question: "How is a write conflict typically resolved in a multi-leader or leaderless system?", answer: "Common strategies: last-write-wins (keep the later timestamp and silently drop the other), merging the versions with app-specific logic, or surfacing the conflict for a human or the app to resolve. There's no universally right answer, only tradeoffs." },
      { question: "What is log-based (WAL-shipping) replication versus statement-based replication, and what's the tradeoff?", answer: "Log-based replication ships the primary's low-level write-ahead log entries (the exact bytes changed), which replicas apply directly. It's exact and deterministic but tied to the storage engine and version. Statement-based replication ships the SQL statements for each replica to re-run. It's more portable and compact, but any non-deterministic statement can give different results on each replica." },
      { question: "Why does adding more read replicas not help with write scalability?", answer: "Every replica must apply every write to stay in sync. More replicas means more places each write must land, not faster writes on the primary. Write throughput depends on the primary (or another strategy like sharding); replicas only spread reads." },
      { question: "Why can it be risky to promote a replica that was itself lagging at the time the primary failed?", answer: "It's missing writes that hadn't reached it yet. Promoting it can lose not only writes no replica had, but also writes that more caught-up replicas already had, once it becomes the new source of truth." },
    ],
    prerequisites: ["databases"],
    relatedTopics: ["databases", "sharding", "consistency-models"],
    keywords: ["replication", "primary", "replica", "replication lag", "read scaling"],
  },
  {
    id: "sharding",
    title: "Database Sharding",
    level: "intermediate",
    description: "Split one huge dataset across several databases, so no single database holds all of it.",
    explanation: `
Replication copies the same data many times, which helps reliability and
read scaling. But a dataset can grow so large that its writes, or just its
storage, outgrow any single server, however good the hardware.

**Sharding** splits the data itself into pieces (**shards**), each on a
separate database. A rule decides where each piece goes, usually a
**shard key** such as a user id.
    `.trim(),
    analogy:
      "It's like splitting a huge filing system across cabinets by last name: A-M in one, N-Z in another. Neither holds everything, but together they hold it all, and each only needs room for its share.",
    examples: [
      {
        title: "Routing to the right shard by user id",
        code: `function getShardForUser(userId) {
  const shardCount = 4;
  return userId % shardCount; // simple hash-based routing
}

async function getUser(userId) {
  const shard = getShardForUser(userId);
  return databases[shard].query("SELECT * FROM users WHERE id = ?", [userId]);
}`,
        walkthrough: [
          { code: "userId % shardCount", explanation: "A simple way to map any user id to the same shard every time." },
          { code: "databases[shard].query(...)", explanation: "Only the database holding this user's data is queried." },
        ],
      },
    ],
    howItWorks: `
The shard key decides which shard a piece of data belongs to, often through
a hash function so data spreads roughly evenly.

Every read or write for that data goes to its one shard, so each database
only holds and processes a fraction of the total.
    `.trim(),
    whyItExists: `
Some datasets are too large, in size or write traffic, for any single
server. Sharding scales a database horizontally (more machines) instead of
vertically (a bigger machine), the same idea as scalability in general.
    `.trim(),
    whenToUse: `
Shard once a dataset's size or write throughput has truly outgrown a single
(even well-replicated) database. It's usually a late-stage scaling decision.
    `.trim(),
    whenNotToUse: `
Don't shard too early. It adds real complexity: queries that need data from
several shards get much harder, and re-sharding later is painful. Most apps
never reach that scale.

Try simpler options first: a bigger server, replication and caching.
    `.trim(),
    commonMistakes: [
      "Choosing a shard key that spreads data unevenly, e.g. sharding by signup date when most users signed up recently, overloading one shard.",
      "Writing queries that join or aggregate across many shards, which sharding makes much more expensive or awkward.",
      "Sharding before it's needed, taking on real operational complexity for scale you haven't reached.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Explain the difference between sharding and replication." },
      { difficulty: "Medium", prompt: "Describe a bad shard key for a table of orders, and why it would cause uneven load." },
      { difficulty: "Hard", prompt: "Explain why counting all rows across every shard costs more than the same query on an unsharded database." },
    ],
    interviewQuestions: [
      { question: "What is database sharding?", answer: "Splitting a dataset into pieces, each on a separate database, based on a shard key, so no single database holds all the data." },
      { question: "What's the difference between sharding and replication?", answer: "Replication copies the same data to several databases. Sharding splits different pieces of data across several databases. They solve different scaling problems and are often used together." },
      { question: "What makes a good shard key?", answer: "One that spreads data and load roughly evenly across shards, and that most queries can use to go straight to the right shard without needing others." },
      { question: "What's the difference between range-based and hash-based sharding?", answer: "Range-based sharding gives each shard a continuous range of the key (e.g. user ids 1–1000 on shard A, 1001–2000 on shard B). Related or sequential data stays together and range queries are efficient. Hash-based sharding hashes the key to pick a shard, spreading data roughly evenly but scattering sequential or related data across unrelated shards." },
      { question: "What is consistent hashing, and how does it solve the resharding problem of a naive modulo scheme?", answer: "Consistent hashing places keys and shard nodes on the same ring; each key belongs to the next node around it. Adding or removing a node only reassigns the keys near that node, instead of remapping almost every key like plain modulo (where `userId % 4` and `userId % 5` disagree for almost every user)." },
      { question: "Why do cross-shard joins become expensive or impossible, and what's the usual workaround?", answer: "A join compares matching rows, but if they live on different machines the database can't do it locally. Data must be fetched from several shards and joined in the app or a coordinating layer. The usual workaround is denormalizing so data needed together lives on the same shard, or replacing joins with separate queries the app stitches together." },
      { question: "What is a distributed transaction across shards, and why is achieving atomicity harder there than within a single database?", answer: "A transaction whose writes span several shards (separate databases), which must all commit or all roll back. Each shard can succeed or fail on its own and there's no shared transaction log to decide the outcome, so the shards must explicitly coordinate to agree." },
      { question: "What is two-phase commit (2PC), briefly, and what's its main operational downside?", answer: "A coordinator asks every shard to \"prepare\" (confirm it can commit), and only when all agree tells them to commit. The main downside: if the coordinator crashes after some shards prepared but before telling them to commit, those shards hold locks indefinitely and can't safely commit or abort on their own." },
      { question: "Scenario: a shard holding a very popular user's data on a social app becomes overloaded while other shards sit idle. What's this called, and how might you fix it without resharding everyone?", answer: "A hot shard (also called a hotspot or the \"celebrity problem\"). A targeted fix is moving that one heavy key to its own dedicated shard, or splitting its data further (e.g. by content id instead of user id for that user), instead of resharding everything for a few outlier keys." },
      { question: "What's a common mistake teams make by sharding too early?", answer: "Taking on cross-shard queries, harder transactions and operational overhead before the data or write volume has outgrown a single well-tuned, replicated database. Simpler options (better indexes, caching, a bigger server, read replicas) often would have bought plenty of headroom first." },
    ],
    prerequisites: ["databases", "database-replication"],
    relatedTopics: ["database-replication", "consistent-hashing", "scalability"],
    keywords: ["sharding", "shard key", "partitioning", "horizontal scaling"],
  },
  {
    id: "consistency-models",
    title: "Consistency Models",
    level: "intermediate",
    description: "How quickly and how strictly every copy of your data must agree.",
    explanation: `
Once data is copied across databases (replication) or regions, a question
comes up: after you change one copy, when will every other copy show it,
and how reliably? A system's answer is its **consistency model**.

- **Strong consistency**: every read, everywhere, always sees the latest
  write, as if there were only one copy.
- **Eventual consistency**: a write may take a moment to reach every copy,
  but given enough time (and no new writes), all copies agree.
    `.trim(),
    analogy:
      "Strong consistency is like one shared whiteboard everyone reads directly: the moment someone writes, everyone sees it. Eventual consistency is like everyone taking their own photo of the whiteboard and syncing later: for a while some photos are a version behind, but eventually they all match.",
    examples: [
      {
        title: "The same read, two different consistency guarantees",
        code: `// Strong consistency: guaranteed to see the write immediately
await write(userId, { balance: 100 });
const balance1 = await strictRead(userId); // always 100

// Eventual consistency: might briefly see a stale value
await write(userId, { balance: 100 });
const balance2 = await eventualRead(userId); // could still be the old value, briefly`,
        walkthrough: [
          { code: "await write(userId, ...)", explanation: "Changes one copy of the data." },
          { code: "strictRead(userId)", explanation: "Always reflects that write immediately, whichever copy answers." },
          { code: "eventualRead(userId)", explanation: "Might be answered by a copy that hasn't received the update yet." },
        ],
      },
    ],
    howItWorks: `
Strong consistency usually routes every read through one source of truth,
or requires several copies to confirm a write before it counts. That costs
latency, and availability during network problems.

Eventual consistency lets each copy apply a write at its own pace. That's
faster and more resilient to failures, but there's a short window where
reads can return stale data.
    `.trim(),
    whyItExists: `
There's an unavoidable tradeoff between how fast and reliable a system
stays under failures and how up to date every read is guaranteed to be.
Each app picks its spot based on how much staleness it can tolerate.
    `.trim(),
    whenToUse: `
Use strong consistency where staleness causes real harm: an account balance
checked before a withdrawal, an inventory count at checkout.

Use eventual consistency where a short delay doesn't matter: a like count, a
follower count, a search index.
    `.trim(),
    whenNotToUse: `
Don't default to strong consistency everywhere "to be safe". It costs real
latency and availability, and most data (activity feeds, view counts,
recommendations) doesn't need it.
    `.trim(),
    commonMistakes: [
      "Assuming all databases are strongly consistent by default. Many popular distributed databases default to eventual consistency for performance.",
      "Using eventually consistent reads for something that truly needs strong consistency, like a payment balance.",
      "Treating 'eventual' as 'never'. In a healthy system it usually resolves in milliseconds to seconds.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Give one example of data where eventual consistency is fine, and one where it isn't." },
      { difficulty: "Medium", prompt: "Explain why strong consistency tends to cost more latency than eventual consistency." },
      { difficulty: "Hard", prompt: "Describe a real bug that could happen if a signup flow read a user's data with eventual consistency right after writing it." },
    ],
    interviewQuestions: [
      { question: "What's the difference between strong and eventual consistency?", answer: "Strong consistency guarantees every read sees the latest write immediately. Eventual consistency allows a short delay before all copies agree, trading immediacy for speed and resilience." },
      { question: "What is linearizability, and how is it a stronger guarantee than what people often casually call \"strong consistency\"?", answer: "Every operation appears to happen atomically at a single instant between its call and its return, and all clients agree on one global order, as if there were one copy updated one operation at a time. It's the strictest, most precisely defined form of strong consistency, not just \"reads see recent writes\"." },
      { question: "What's the difference between strong consistency and causal consistency?", answer: "Strong consistency requires everyone to see every operation in the same real-time order. Causal consistency only requires that causally related operations (one happened because of, or after seeing, another) appear in the same order to everyone. Unrelated operations can appear in different orders to different observers, which is cheaper to guarantee." },
      { question: "What does quorum-based consistency (R + W > N) mean, and why does that formula guarantee an overlap?", answer: "N is the number of replicas holding the data, W is how many must acknowledge a write, and R is how many a read consults. If R + W > N, any W replicas that accepted a write and any R replicas a read consults share at least one replica, so every read reaches at least one replica with the latest write." },
      { question: "What is PACELC, and how does it extend the CAP theorem's tradeoff?", answer: "CAP only covers the tradeoff during a network Partition (Availability vs Consistency). PACELC adds that Else, with no partition, a system still trades Latency vs Consistency, because waiting for more replicas to agree always costs latency. So consistency is a tradeoff almost all the time, not just during failures." },
      { question: "Explain CAP theorem precisely — what does it actually claim?", answer: "In a distributed system, during a network partition (some nodes can't reach others), you must choose between Consistency (every node sees the same latest data) and Availability (every request gets a response). You can't guarantee both at that moment. It says nothing about normal operation, where both are often possible." },
      { question: "What is a CRDT (Conflict-free Replicated Data Type), and how does it let replicas merge conflicting writes without coordination?", answer: "A data structure designed so merging any two independently updated copies always gives the same result, whatever the merge order. For example, an increment-only counter merges by summing each replica's increments. Replicas accept writes independently and merge later, with no locking or coordination during the write." },
      { question: "What is \"tunable consistency\" (as in systems like Cassandra), and why might different requests in the same app choose different levels?", answer: "Each read or write sets its own consistency level (e.g. how many replicas must respond) instead of one system-wide setting. An app might use a strong, higher-quorum read for a payment balance and a fast single-replica read for a view counter, paying for the guarantee only where the data needs it." },
      { question: "Scenario: an inventory count uses eventual consistency across regions. Two customers in different regions both see \"1 in stock\" and both complete checkout. What went wrong, and how would you prevent overselling?", answer: "Neither region's replica had seen the other's near-simultaneous decrement, so both saw stock that no longer existed once both writes landed. That's a classic result of concurrent writes under eventual consistency. Prevent it with a strongly consistent check for the decrement-and-reserve step (through a single source of truth), or accept it and handle oversells afterward (e.g. refund or backorder one order)." },
      { question: "Why is achieving strict linearizability across multiple geographically distant data centers particularly costly, and what do most geo-distributed systems do instead?", answer: "It needs coordination with distant replicas on every operation, and the speed of light sets a floor on that round trip across continents, often tens to low hundreds of milliseconds per operation. Most geo-distributed systems use a weaker model for most operations (causal consistency, or strong consistency within a region plus async cross-region replication) and keep global linearizability for the few operations that truly need it." },
    ],
    prerequisites: ["database-replication"],
    relatedTopics: ["cap-theorem", "database-replication", "sharding"],
    keywords: ["consistency", "strong consistency", "eventual consistency", "staleness"],
  },
  {
    id: "rate-limiting",
    title: "Rate Limiting",
    level: "intermediate",
    description: "Cap how many requests a client can make in a set time window.",
    explanation: `
Without a limit, one client (malicious, buggy or just very active) could
send so many requests that the service slows down for everyone.

**Rate limiting** caps how many requests a client (by user, API key or IP
address) can make in a time window. Requests over the cap are rejected or
delayed.
    `.trim(),
    analogy:
      "It's like a nightclub bouncer who lets in only so many people per minute, however long the line. Not because the club dislikes visitors, but because letting everyone in at once would be a disaster for those already inside.",
    examples: [
      {
        title: "A simple fixed-window rate limiter",
        code: `const requestCounts = new Map(); // key: userId, value: { count, windowStart }

function isAllowed(userId, limit = 100, windowMs = 60000) {
  const now = Date.now();
  const entry = requestCounts.get(userId);

  if (!entry || now - entry.windowStart > windowMs) {
    requestCounts.set(userId, { count: 1, windowStart: now });
    return true;
  }

  if (entry.count >= limit) return false; // over the limit
  entry.count++;
  return true;
}`,
        walkthrough: [
          { code: "!entry || now - entry.windowStart > windowMs", explanation: "Starts a new counting window if there isn't one yet or the last one has expired." },
          { code: "entry.count >= limit", explanation: "Rejects the request if this window's limit is already reached." },
          { code: "entry.count++", explanation: "Otherwise counts this request and lets it through." },
        ],
      },
    ],
    howItWorks: `
Each request is checked against a counter for that client over a time
window: fixed windows (like "per minute") or smoother sliding windows.

If the client is under the limit, the counter goes up and the request
proceeds. At or over the limit, the request is rejected, usually with HTTP
429 "Too Many Requests", until the window resets.
    `.trim(),
    whyItExists: `
Rate limiting stops a service from being overwhelmed, whether by a real
traffic spike, a buggy client stuck in a retry loop, or deliberate abuse. It
also stops one client's heavy use from hurting everyone else.
    `.trim(),
    whenToUse: `
Add rate limiting to any public API, especially for expensive operations
(search, sending emails, calling a paid third-party service) or ones open
to abuse (login attempts, password resets).
    `.trim(),
    whenNotToUse: `
Don't set limits so tight that normal use gets rejected. Base them on real
usage, and tell clients clearly how long until the limit resets so
well-behaved ones can adapt.
    `.trim(),
    commonMistakes: [
      "Setting limits so low that normal use gets rejected, frustrating real users.",
      "Limiting only by IP address. That fails when many users share one IP (like an office) and is easy to dodge with many IPs.",
      "Not telling the client why the request was rejected and when to retry, so the limit feels arbitrary.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Explain why an API with no rate limit is vulnerable to a single misbehaving client." },
      { difficulty: "Medium", prompt: "Describe the difference between rate limiting by IP address and by authenticated user id, and a downside of each." },
      { difficulty: "Hard", prompt: "Explain why a 'fixed window' rate limiter can allow twice the intended limit at the boundary between two windows, and how a 'sliding window' avoids that." },
    ],
    interviewQuestions: [
      { question: "What problem does rate limiting solve?", answer: "It stops one client from overwhelming a service with too many requests, whether from abuse, bugs or unexpectedly heavy legitimate use." },
      { question: "What HTTP status code typically indicates a rate limit was hit?", answer: "429 Too Many Requests." },
      { question: "What is the token bucket algorithm, mechanically?", answer: "A bucket holds tokens and is refilled at a steady rate up to a maximum capacity. Each request uses one token; if the bucket is empty, the request is rejected (or queued). It allows short bursts up to the capacity while the refill rate enforces a steady average." },
      { question: "What is the leaky bucket algorithm, and how does it differ from token bucket in the traffic pattern it produces?", answer: "Requests enter a queue (the bucket) and are processed (leak out) at a strictly constant rate, however bursty the input. Token bucket lets a burst through immediately up to its capacity; leaky bucket smooths bursts into a steady output. That suits a downstream system that needs even load, not just a fair average." },
      { question: "What's the fixed window counter's boundary problem? Walk through it with a concrete example.", answer: "With 100 requests per minute, a client could send 100 in the last second of one window (11:00:59) and 100 more in the first second of the next (11:01:00): 200 requests in about 2 seconds, while each window's limit is technically respected. Fixed windows only look at aligned clock-minute buckets, not any rolling one-minute span." },
      { question: "What is the sliding window counter, and how does it approximate a true rolling window cheaply?", answer: "It keeps only two fixed-window counters (current and previous) and estimates the rolling count by weighting the previous window's count by how much of it still overlaps the sliding window. Close to a full per-request log's accuracy with two numbers instead of a list of timestamps." },
      { question: "Why is distributed rate limiting harder than single-server rate limiting, and what's the standard fix?", answer: "One server can keep a counter in memory, but if a client's traffic is spread across many servers, each local counter sees only part of it and none knows the true total, so the effective limit is quietly multiplied by the number of servers handling that client. The fix is moving the counter out of each server's memory into one shared, fast store (commonly Redis) that every server checks and updates atomically." },
      { question: "What's the difference between rate limiting and backpressure/load shedding?", answer: "Rate limiting caps how much a given client may send, by a policy set in advance, regardless of current server load. Backpressure/load shedding is the server slowing or rejecting requests based on its own real-time capacity, whichever client they're from. A rate limit can still let through traffic that overwhelms an already struggling server." },
      { question: "Why doesn't rate limiting alone fully protect against a DDoS attack distributed across many different IPs or accounts?", answer: "It caps each client's rate, but an attack from thousands of IPs or fake accounts can keep each one under its limit while the total still overwhelms the service. Rate limiting bounds per-client abuse, not total volume from many coordinated sources, which needs other defenses (traffic filtering, anomaly detection, a CDN/DDoS mitigation layer)." },
      { question: "Common misconception: \"rate limiting is only about stopping malicious abuse.\" Why is this incomplete?", answer: "It just as often protects a service from its own legitimate clients: a buggy retry loop, a misconfigured cron job, or simply more real usage than a downstream dependency (like a third-party API with its own limits) can handle. It's basic self-protection against ordinary bugs and success, not only an anti-abuse tool." },
    ],
    prerequisites: ["rest-apis"],
    relatedTopics: ["api-gateway", "load-balancing"],
    keywords: ["rate limiting", "throttling", "429", "abuse prevention"],
  },
  {
    id: "microservices-vs-monolith",
    title: "Microservices vs Monolith",
    level: "intermediate",
    description: "Two ways to structure and deploy an app: as one unit, or as many independent pieces.",
    explanation: `
Early on, it's simplest to build everything (users, payments,
notifications) as one application, deployed and scaled as one unit. This is
a **monolith**.

As the system and team grow, some organizations split it into many smaller
services that are deployed independently, each owning one part of the
system and talking over the network. This is **microservices**.

Neither is always right. A monolith is simpler to build, test and deploy.
Microservices allow independent scaling and deployment, at the cost of real
operational complexity.
    `.trim(),
    analogy:
      "A monolith is like one big kitchen where the same staff make every dish in the same space. Microservices are like a food court where each stall specializes and runs on its own. You can scale one popular stall without touching the others, but now you have to coordinate many separate operations instead of one.",
    examples: [
      {
        title: "The same feature, two different structures",
        code: `// Monolith: one codebase, one deployment
function handleOrder(order) {
  chargePayment(order);   // same process
  updateInventory(order); // same process
  sendConfirmationEmail(order); // same process
}

// Microservices: separate services, communicating over the network
async function handleOrderMicroservices(order) {
  await paymentService.charge(order);       // a network call
  await inventoryService.update(order);     // another service
  await notificationService.notify(order);  // yet another
}`,
        walkthrough: [
          { code: "chargePayment(order); (monolith)", explanation: "A normal function call in the same process: fast, but tightly coupled." },
          { code: "await paymentService.charge(order); (microservices)", explanation: "A network call to a separate, independently deployed service." },
        ],
      },
    ],
    howItWorks: `
In a monolith, the whole app runs as one process, sharing memory and
usually one database, so calling another part is just a function call.

In microservices, each service is its own process (often with its own
database) and talks to others over the network, usually via HTTP APIs or
message queues. That brings network latency, partial failure (one service
down while others work) and the need for careful API contracts.
    `.trim(),
    whyItExists: `
As a codebase and team grow, a monolith gets hard to work on: every change
risks breaking unrelated parts, and everything must be deployed together.
Microservices let teams own, deploy and scale their own piece
independently, at the cost of much more operational complexity.
    `.trim(),
    whenToUse: `
Start most new projects as a monolith. It's simpler, easier to reason about
and faster to change early on.

Consider microservices once the team is big enough that separate teams need
to deploy independently, or parts of the system have very different scaling
needs.
    `.trim(),
    whenNotToUse: `
Don't choose microservices just because big companies use them. For a small
team or early product, the overhead (network calls, service discovery,
distributed debugging) usually costs far more than it's worth. Many
successful products run as a monolith for years.
    `.trim(),
    commonMistakes: [
      "Adopting microservices too early, taking on distributed-systems complexity before the team or product needs it.",
      "Splitting services along lines that don't match how teams are organized, so every feature still needs changes across many services.",
      "Forgetting that a network call between services can fail in ways a function call never could, and not handling those failures.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Explain the main tradeoff between a monolith and microservices." },
      { difficulty: "Medium", prompt: "Describe a warning sign that a monolith is becoming hard for a growing team to work in." },
      { difficulty: "Hard", prompt: "Explain why one feature (like placing an order) is harder to reason about when split across three microservices instead of one monolith." },
    ],
    interviewQuestions: [
      { question: "What is the main difference between a monolith and microservices?", answer: "A monolith is one deployable app containing everything. Microservices split it into many independently deployable services that talk over the network." },
      { question: "What's a real cost of microservices that a monolith doesn't have?", answer: "Network calls between services can fail independently, add latency, and need careful handling of partial failures. A single in-process monolith never faces these." },
      { question: "What does \"each microservice owns its own data\" mean, and why is a shared database across microservices considered an anti-pattern?", answer: "Only the owning service reads or writes its storage directly; others go through its API, never its database. A shared database re-couples services at the data layer: one service's schema change can silently break another, and nobody can tell which service is responsible for the data's integrity." },
      { question: "What is Conway's Law, and how does it argue for aligning service boundaries with team boundaries?", answer: "Conway's Law says a system's architecture tends to mirror the communication structure of the organization that built it. So draw service boundaries around how teams are actually organized, letting one team own and change a service without constant cross-team coordination, rather than drawing boundaries first and hoping teams reorganize around them." },
      { question: "What is the \"monolith-first\" approach, and why do many experienced teams recommend it even when they expect to eventually need microservices?", answer: "Start as a single, well-structured monolith and split out services only once real usage shows where the boundaries and scaling needs are. The right boundaries are hard to guess upfront, and restructuring a monolith internally is far cheaper than undoing badly drawn service boundaries." },
      { question: "What is the saga pattern, and what problem does it solve for a \"transaction\" that spans multiple microservices?", answer: "A saga splits a multi-service business operation into a sequence of local transactions, each with a compensating action that undoes it if a later step fails. With no shared database to wrap everything in one ACID transaction, it gets an equivalent all-or-nothing result through explicit forward and backward steps." },
      { question: "Why does distributed tracing become necessary in microservices in a way it isn't for a monolith?", answer: "In a monolith, one stack trace or profiler within one process can diagnose a slow request. In microservices, one request can fan out across many services, each with its own logs, and there's no single process to inspect. Distributed tracing stitches the request's full path (with per-hop timing) into one view instead of manually correlating scattered logs." },
      { question: "What is a circuit breaker, and why does calling another microservice over the network need one when calling a function within a monolith doesn't?", answer: "A circuit breaker notices calls to a downstream service keep failing or timing out and fails fast (without trying the call) for a cooldown period, instead of letting callers keep waiting on a struggling service. In a monolith, a function call succeeds, throws, or the whole process crashes together. There's no \"the other side is down but I'm up\" state to protect against, because there's no network in between." },
      { question: "What is the \"premature decomposition\" trap, and why does it commonly happen to teams inspired by big tech blog posts?", answer: "Adopting microservices because a much larger company uses them well, without that company's scale, team size or bottlenecks that justified it. The blog post shows the payoff, not the years of pain or the organizational scale that made the tradeoff worth it for them." },
      { question: "Common misconception: \"microservices make a system more reliable.\" Why is this not automatically true?", answer: "Splitting into many services multiplies what can fail (each service, each network hop). Without deliberate resilience patterns (circuit breakers, retries with backoff, graceful degradation), a microservices system can be less reliable than a monolith, since a failure in any one dependency can cascade. It's more reliable only when that added failure surface is actively engineered for." },
    ],
    prerequisites: ["scalability"],
    relatedTopics: ["api-gateway", "circuit-breaker", "scalability"],
    keywords: ["microservices", "monolith", "architecture", "distributed systems"],
  },
  {
    id: "pub-sub",
    title: "Publish/Subscribe (Pub/Sub)",
    level: "intermediate",
    description: "Broadcast one event to many listeners, without the sender knowing who they are.",
    explanation: `
A queue works when exactly one worker should handle each piece of work. But
sometimes every interested party needs the event: a new order might trigger
an email, an inventory update and an analytics event at once.

With **publish/subscribe** (pub/sub), a publisher sends a message to a named
**topic**, and every subscriber listening to that topic gets its own copy.
    `.trim(),
    analogy:
      "It's like a radio broadcast. The station (publisher) doesn't know who's listening; it just broadcasts on its frequency (the topic). Anyone tuned in (a subscriber) hears the same broadcast, independently of everyone else.",
    examples: [
      {
        title: "One event, multiple independent subscribers",
        code: `// Publisher
eventBus.publish("order.created", { orderId: 42 });

// Subscriber 1
eventBus.subscribe("order.created", (event) => {
  sendConfirmationEmail(event.orderId);
});

// Subscriber 2 — completely independent of subscriber 1
eventBus.subscribe("order.created", (event) => {
  updateAnalytics(event.orderId);
});`,
        walkthrough: [
          { code: 'eventBus.publish("order.created", ...)', explanation: "Announces an event on a named topic, with no idea who (if anyone) is listening." },
          { code: 'eventBus.subscribe("order.created", ...) (first)', explanation: "Subscribes to that topic; runs on its own whenever the event fires." },
          { code: 'eventBus.subscribe("order.created", ...) (second)', explanation: "A separate subscriber that gets the same event, with no coordination with the first." },
        ],
      },
    ],
    howItWorks: `
A pub/sub system keeps a set of topics, each with zero or more subscribers.
When a publisher sends a message to a topic, every current subscriber gets
its own copy.

Publishers and subscribers never talk directly, and neither needs to know
the other exists.
    `.trim(),
    whyItExists: `
Pub/sub lets you add a new reaction to an existing event (a new notification
type, a new analytics hook) without touching the publishing code. The
publisher and each subscriber can be built, deployed and scaled
independently.
    `.trim(),
    whenToUse: `
Use pub/sub when one event needs to trigger several independent reactions,
especially across services or teams, and when new subscribers may be added
later without changing the publisher.
    `.trim(),
    whenNotToUse: `
If exactly one worker should handle each message (like processing a payment
exactly once), use a queue. Pub/sub is for broadcasting to many listeners,
not handing work to exactly one.
    `.trim(),
    commonMistakes: [
      "Confusing pub/sub (every subscriber gets every message) with a queue (exactly one worker gets each message). They solve different problems.",
      "Assuming a subscriber that's offline when a message is published will get it later. Depending on the system, it may simply be missed unless durability/replay is configured.",
      "Publishing event data that assumes exactly which subscribers exist, which defeats the point of the publisher not needing to know who's listening.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Explain the difference between a queue and pub/sub." },
      { difficulty: "Medium", prompt: "Pick a real feature (e.g. a new order) and list three independent subscribers that might react to it via pub/sub." },
      { difficulty: "Hard", prompt: "Explain what could go wrong if a subscriber is down when an important event is published, and how a system might avoid losing that event." },
    ],
    interviewQuestions: [
      { question: "What is publish/subscribe (pub/sub)?", answer: "A messaging pattern where a publisher sends messages to a named topic and every current subscriber gets its own copy, without publisher and subscriber knowing about each other." },
      { question: "What's the key difference between pub/sub and a message queue?", answer: "A queue delivers each message to exactly one consumer. Pub/sub delivers each message to every subscriber of the topic." },
      { question: "Why is pub/sub useful for adding new features?", answer: "You can add a new subscriber to react to an existing event without changing the code that publishes it." },
    ],
    prerequisites: ["queues"],
    relatedTopics: ["queues", "microservices-vs-monolith"],
    keywords: ["pub/sub", "publish subscribe", "topic", "event-driven", "broadcast"],
  },
];
