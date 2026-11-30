import type { CaseStudy } from "../../types/caseStudy";

export const urlShortenerCaseStudy: CaseStudy = {
  id: "url-shortener",
  title: "URL Shortener",
  difficulty: "Easy",
  summary:
    "Turn a long URL into a short code that redirects back to it. The classic first system design question.",
  problemStatement: `
A user pastes a long URL like
\`https://example.com/blog/2026/08/29/a-very-long-post-title-about-something\`
and gets back a short one, like \`https://sho.rt/aZ9k2\`. Visiting the short
link lands on the original URL.

"Generate a short code and redirect" hides real decisions. How do codes
never collide? How fast can a redirect be at scale? What if the same URL
is shortened twice?

It's often the first system design question people get: small enough to
design fully in 45 minutes, yet it covers capacity estimation, data
modeling, caching, and real trade-offs.
  `.trim(),
  requirements: {
    functional: [
      "Given a long URL, generate a unique short code and return the short URL.",
      "Given a short URL, redirect the visitor to the original long URL.",
      "Optionally let a user pick a custom alias instead of a generated code.",
      "Optionally let a user set an expiration date, after which the link stops working.",
      "Track basic analytics: visits per short link.",
    ],
    nonFunctional: [
      "Redirects must be very low latency; every extra millisecond is felt on every click.",
      "Heavily read-skewed: far more redirects than new links.",
      "High availability for redirects beats strong consistency. A slightly stale click count is fine; a broken redirect is not.",
      "Short codes must never collide: two long URLs must never resolve from one code.",
    ],
  },
  capacityEstimation: [
    {
      label: "New URLs shortened per day",
      value: "~1 million",
      note: "A reasonable assumption for a moderately popular service, stated up front rather than derived.",
    },
    {
      label: "Read:write ratio",
      value: "100:1",
      note: "A link is shortened once but a popular one is clicked far more. This ratio pushes the design toward aggressive caching on the read path.",
    },
    {
      label: "Redirects per day",
      value: "~100 million",
      note: "1 million writes/day * 100:1 ratio.",
    },
    {
      label: "Redirects per second (average)",
      value: "~1,200 QPS",
      note: "100 million / 86,400 seconds in a day, rounded.",
    },
    {
      label: "Storage growth per year",
      value: "~150 GB/year",
      note: "1M URLs/day * 365 days * ~400 bytes/row (long URL + short code + metadata) ≈ 146 GB. Storage is never the bottleneck; read throughput is.",
    },
  ],
  capacityNotes:
    "Read-heavy with tiny data: exactly what caching is for. Cache the few hot links behind most of the 1,200 redirects/second and the database barely feels the read load.",
  apiDesign: [
    { method: "POST", path: "/api/v1/shorten", description: "Body: { longUrl, customAlias?, expiresAt? }. Returns the short URL." },
    { method: "GET", path: "/{shortCode}", description: "Looks up shortCode and responds with an HTTP redirect to the long URL." },
    { method: "GET", path: "/api/v1/urls/{shortCode}/stats", description: "Returns click count and creation date for a short code." },
    { method: "DELETE", path: "/api/v1/urls/{shortCode}", description: "Deactivates a short link before its natural expiration." },
  ],
  dataModel: `
A single table carries almost the whole system:

- **urls**: \`short_code\` (primary key, e.g. "aZ9k2"), \`long_url\`, \`created_at\`,
  \`expires_at\` (nullable), \`user_id\` (nullable, the creator).
- **click_events** (optional, for analytics): \`short_code\`, \`timestamp\`,
  \`referrer\`, \`user_agent\`. Written asynchronously so logging never slows
  the redirect.

What's *not* here: no foreign keys, no joins. A redirect is one lookup by
primary key, which is what makes the workload so cache-friendly.
  `.trim(),
  highLevelDesign: `
Two paths with almost nothing in common.

**Write path** (rare): a client POSTs a long URL. The server generates a
unique short code, writes \`{short_code, long_url}\` to the database, and
returns the short URL.

**Read path** (99% of traffic): a client GETs \`/{shortCode}\`. The server
looks it up and responds with an HTTP redirect, ideally straight from the
cache without touching the database.

A load balancer fronts a pool of stateless app servers, so any server can
handle either request. They share a cache (e.g. Redis) in front of the
database.
  `.trim(),
  highLevelDiagram: `
                      ┌───────────────┐
   Client  ────────▶  │ Load Balancer │
                      └───────┬───────┘
                              │
                 ┌────────────┼────────────┐
                 ▼            ▼            ▼
            ┌─────────┐ ┌─────────┐ ┌─────────┐
            │  App    │ │  App    │ │  App    │   (stateless,
            │ Server  │ │ Server  │ │ Server  │    horizontally scaled)
            └────┬────┘ └────┬────┘ └────┬────┘
                 │            │            │
                 └────────────┼────────────┘
                               ▼
                       ┌───────────────┐
        cache hit ◀──  │  Cache (Redis) │
                       └───────┬───────┘
                               │ cache miss
                               ▼
                       ┌───────────────┐
                       │   Database     │
                       │ (short_code ->│
                       │   long_url)    │
                       └───────────────┘
  `,
  deepDives: [
    {
      title: "Generating short codes without collisions",
      explanation: `
Three common ways to make a short code:

- **Hash the long URL** (e.g. MD5, first 7 characters, base62-encoded).
  The same URL always gets the same code. But a truncated hash lets two
  *different* URLs collide, so every write needs a "does this code
  exist?" check and a retry with a different slice of the hash.
- **Random string** (7 random base62 characters). Easier to reason about,
  but collisions are still possible, just rarer. Every write still needs
  a uniqueness check.
- **A counter, base62-encoded**, which most real systems use. A
  monotonically increasing counter (from a dedicated ID service, or
  pre-allocated ranges per app server) is converted to base62 (0-9, a-z,
  A-Z). Counter 125 becomes "cb". Uniqueness is *guaranteed* by
  construction, with no collision check. The cost: codes are sequential
  and predictable, which leaks how many URLs exist and their order.

Most production systems pick the counter and accept the predictability
as a minor leak.
      `.trim(),
    },
    {
      title: "Making the redirect itself fast",
      explanation: `
Reads outnumber writes 100:1, so performance is all about the read path.
The redirect handler looks up \`short_code\` and responds with a 301 or
302. To keep that fast at 1,200+ QPS:

- Put a cache (Redis or Memcached) in front of the database, keyed by
  \`short_code\`, holding the hottest links.
- The mapping is a pure key-value lookup, so a key-value store or even a
  CDN edge cache can serve most redirects without the origin.
- Popularity follows a power law: a few links (say, a viral tweet's) get
  most clicks. Caches handle this well: misses stay rare even with a
  modest cache, because the long tail adds little traffic.
      `.trim(),
    },
    {
      title: "301 vs 302 redirect, and why it matters here",
      explanation: `
A 301 ("Moved Permanently") lets the browser cache the redirect and skip
your server next time. A 302 ("Found" / temporary) makes the browser ask
your server every time.

301 cuts server load a lot, since repeat visitors never hit you again.
But you can't count those clicks, and you can't repoint the link until
browser caches expire. 302 keeps control of every click and its count,
but you serve every redirect yourself.
      `.trim(),
    },
    {
      title: "Handling custom aliases and expiration",
      explanation: `
A custom alias (\`/my-brand\` instead of a generated code) is a short code
the client supplies. It needs a real uniqueness check against the
database, because two users could ask for the same alias. This is the
one write that can't be collision-free by construction.

Expiration needs no background job scanning the table. Store \`expires_at\`
on each row and check it at read time (expired means "not found"). An
occasional cleanup job or TTL-based cache eviction removes expired rows
lazily. The read path doesn't change.
      `.trim(),
    },
  ],
  bottlenecksAndScaling: `
At the estimated traffic, one well-indexed database and a modest cache
suffice. The real risk is a "hot key": one viral link taking a large
share of the 1,200 QPS at once.

The cache absorbs that, since the hot value is just a short string. If
app servers or the cache become the bottleneck, both scale out: add app
servers behind the load balancer, and shard the cache (later the
database) by hashing \`short_code\`, so each key always lands on one
shard.

Click analytics writes go to a queue and are processed asynchronously,
so a click spike never slows redirects.
  `.trim(),
  tradeOffs: [
    {
      decision: "Counter-based ID generation vs. hashing the long URL",
      explanation:
        "Choose the counter. It guarantees uniqueness with no collision check, but codes are sequential and guessable. Hashing avoids that but adds a collision-retry loop to every write, a worse trade when writes are already rare.",
    },
    {
      decision: "301 (permanent) vs. 302 (temporary) redirect",
      explanation:
        "Default to 302, despite the extra load. It keeps click analytics accurate and links changeable, both requirements here. A shortener without analytics could choose 301 to cut load.",
    },
    {
      decision: "SQL vs. NoSQL for the urls table",
      explanation:
        "Either works. The access pattern is a key-value lookup with no joins, so the choice barely matters. A key-value store (DynamoDB, Cassandra) fits slightly better and scales out more easily than hand-sharding SQL, but one well-indexed SQL table handles the estimated load too.",
    },
  ],
  interviewTips: [
    "Do the capacity estimation early and out loud. It justifies every later decision (why caching matters, why writes don't).",
    "Name the read:write ratio. It's the number that most shapes this design.",
    "Raise the collision problem before the interviewer does, and compare at least two ID-generation strategies.",
    "Mention 301 vs 302 unprompted. It signals real HTTP knowledge.",
    "Don't over-engineer. No microservices, a queue for every write, or multi-region active-active on day one. Say so, and explain what growth would force them.",
  ],
  relatedTopics: ["caching", "database-replication", "sharding", "load-balancing", "consistent-hashing"],
  keywords: ["url shortener", "tinyurl", "bitly", "base62", "redirect", "system design interview"],
};
