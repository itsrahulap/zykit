import type { Topic } from "../../types/content";
import { md } from "../ai-engineering/md";

export const phase2Topics: Topic[] = [
  {
    id: "rest-api-architecture",
    title: "REST API architecture",
    level: "beginner",
    description: "Phase 2 (Backend): designing HTTP APIs around resources, verbs and status codes so other systems can use them.",
    explanation: md(
      "A **REST API** lets one program talk to another over HTTP. You model your data as **resources** (nouns like `/orders` and `/orders/42`) and use HTTP **methods** (verbs) to act on them.",
      "- **GET** reads, **POST** creates, **PUT/PATCH** updates, **DELETE** removes.\n- **Status codes** say what happened: 200 OK, 201 Created, 400 bad request, 404 not found, 500 server error.\n- Each request is **stateless**: it carries everything the server needs, such as an auth token.",
    ),
    analogy: "A REST API is a restaurant menu: fixed names for what you can order, and the same words work for every customer.",
    examples: [
      {
        title: "A tiny orders API",
        language: "javascript",
        code: `import express from "express";
const app = express();
app.use(express.json());
const orders = new Map();
app.get("/orders/:id", (req, res) => {
  const order = orders.get(req.params.id);
  if (!order) return res.status(404).json({ error: "not_found" });
  res.json(order);
});
app.post("/orders", (req, res) => {
  const id = String(orders.size + 1);
  orders.set(id, { id, ...req.body });
  res.status(201).json(orders.get(id));
});
app.listen(3000);`,
        explanation: "Nouns in the URL, verbs in the method, and the right status code for each outcome.",
      },
    ],
    howItWorks: md("The client sends a method, a URL, headers and an optional JSON body. The server routes it to a handler, does the work and replies with a status code and JSON. Because requests are stateless, you can run many server copies behind a load balancer."),
    whyItExists: "Customers' systems need a predictable, language-neutral way to call yours. HTTP and JSON are understood everywhere.",
    whenToUse: "Use REST for most public and internal integrations, especially when customers write the clients.",
    whenNotToUse: "For live two-way updates use WebSockets. For many shapes of the same data in one call, consider GraphQL.",
    commonMistakes: [
      "Putting verbs in URLs, like /createOrder, instead of POST /orders.",
      "Returning 200 with an error message in the body, so clients can't tell failures apart.",
      "Using GET for actions that change data.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Design the URLs and methods for a books API: list, get one, create, update and delete. Write which status code each returns." },
      { difficulty: "Medium", prompt: "Extend the orders example with PATCH /orders/:id and DELETE /orders/:id. Return 404 when the order is missing and test with curl." },
    ],
    interviewQuestions: [
      { question: "What does stateless mean in REST?", answer: "The server keeps no session between requests. Every request carries what is needed, such as a token, so any server copy can answer it." },
      { question: "PUT vs PATCH?", answer: "PUT replaces the whole resource. PATCH changes only the fields you send." },
    ],
    relatedTopics: ["api-versioning", "error-handling-and-error-contracts"],
    keywords: ["REST", "HTTP", "resources", "status codes"],
  },
  {
    id: "api-versioning",
    title: "API versioning",
    level: "beginner",
    description: "Phase 2 (Backend): giving an API a version so you can change it without breaking customers.",
    explanation: md(
      "**API versioning** means labelling the shape of your API (v1, v2) so old clients keep working while new ones use the new shape.",
      "- **URL version**: `/v1/orders`. Simple and easy to see.\n- **Header version**: `Accept: application/vnd.acme.v2+json`. Cleaner URLs, harder to test by hand.\n- Only create a new version for a **breaking change**. Adding an optional field is not breaking.",
    ),
    analogy: "It is like printing a new edition of a textbook while keeping the old edition on the shelf for students still using it.",
    examples: [
      {
        title: "Two versions side by side",
        language: "javascript",
        code: `import express from "express";
const app = express();
const v1 = express.Router();
const v2 = express.Router();
v1.get("/users/1", (req, res) => res.json({ name: "Ada Lovelace" }));
v2.get("/users/1", (req, res) => res.json({ firstName: "Ada", lastName: "Lovelace" }));
app.use("/v1", v1);
app.use("/v2", v2);
app.listen(3000);`,
        explanation: "v2 splits the name field. v1 clients keep getting the old shape.",
      },
    ],
    howItWorks: md("The version is part of the request (URL or header). The server routes it to the matching handler. Often v1 and v2 share the same business code and differ only in how data is shaped."),
    whyItExists: "Customers cannot change their code on your schedule. Versions let you improve the API without breaking them.",
    whenToUse: "Use it as soon as outside clients depend on your API, and cut a new version only for breaking changes.",
    whenNotToUse: "Skip it for a private API where you control every client and can deploy them together.",
    commonMistakes: [
      "Making a new version for every small change instead of adding optional fields.",
      "Changing v1 behaviour in place and calling it a fix.",
      "Never retiring old versions, so you maintain many copies forever.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List five changes to a user API and mark each as breaking or non-breaking." },
      { difficulty: "Medium", prompt: "Add a v2 route that returns a renamed field while v1 keeps working. Share one function that loads the data." },
    ],
    interviewQuestions: [
      { question: "What counts as a breaking change?", answer: "Removing or renaming a field, changing a type, or making an optional input required. Adding an optional field is safe." },
      { question: "URL or header versioning?", answer: "URL versions are easy to see and test. Headers keep URLs stable but are less visible. Pick one and stay consistent." },
    ],
    relatedTopics: ["api-compatibility-and-deprecation", "rest-api-architecture"],
    keywords: ["versioning", "breaking change", "backward compatibility"],
  },
  {
    id: "request-validation",
    title: "Request validation",
    level: "beginner",
    description: "Phase 2 (Backend): checking incoming data at the edge so bad input never reaches your logic.",
    explanation: md(
      "**Request validation** checks that incoming data has the right shape before you use it. Treat every request as untrusted, because it comes from outside.",
      "- Check **required fields**, **types**, **ranges** and **formats** (email, date).\n- Reject early with a **400** or **422** status and a message saying which field is wrong.\n- Validate on the server even if the front end also validates.",
    ),
    analogy: "It is a bouncer at the door checking tickets before anyone gets inside.",
    examples: [
      {
        title: "Validating with a schema (zod)",
        language: "javascript",
        code: `import { z } from "zod";
const OrderInput = z.object({
  email: z.string().email(),
  quantity: z.number().int().min(1).max(100),
});
const result = OrderInput.safeParse({ email: "bad", quantity: 0 });
if (!result.success) {
  console.log(result.error.issues.map((i) => i.path.join(".") + ": " + i.message));
}`,
        explanation: "One schema describes the rules and reports every failing field at once.",
      },
    ],
    howItWorks: md("A schema describes valid input. The handler parses the body against it. If parsing fails, return an error listing the problems. If it passes, the rest of your code gets typed, trusted data."),
    whyItExists: "Bad input causes crashes, corrupt data and security holes such as injection. Catching it at the door is cheapest.",
    whenToUse: "Always, for every body, query string, header and path parameter.",
    whenNotToUse: "Do not repeat the same validation deep inside every function. Validate once at the edge.",
    commonMistakes: [
      "Trusting the front end to validate.",
      "Returning only the first error, so users fix one problem per try.",
      "Not limiting size, so huge strings or arrays slip through.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a schema for a signup form (name, email, age 18-120) and test five good and bad inputs." },
      { difficulty: "Medium", prompt: "Add middleware that validates req.body with a schema and returns 400 with a list of field errors." },
    ],
    interviewQuestions: [
      { question: "Why validate on the server if the UI validates?", answer: "Anyone can call your API directly and skip the UI. The server is the only place you control." },
      { question: "400 or 422?", answer: "400 means the request is malformed. 422 means it is well formed but fails rules. Many teams use either consistently." },
    ],
    relatedTopics: ["error-handling-and-error-contracts", "middleware"],
    keywords: ["validation", "schema", "zod", "untrusted input"],
  },
  {
    id: "response-serialization",
    title: "Response serialization",
    level: "beginner",
    description: "Phase 2 (Backend): turning internal data into the exact JSON your API promises.",
    explanation: md(
      "**Serialization** turns your internal objects into text (usually JSON) to send back. The key rule is to send a deliberate **public shape**, not your raw database row.",
      "- Pick fields explicitly so secrets (password hashes) never leak.\n- Use ISO 8601 strings for dates, like `2025-01-31T10:00:00Z`.\n- Keep names and types stable, because customers depend on them.",
    ),
    analogy: "It is packing a gift box: you choose what goes in and wrap it neatly instead of handing over your whole drawer.",
    examples: [
      {
        title: "Mapping a database row to a response",
        language: "javascript",
        code: `function toUserResponse(row) {
  return {
    id: row.id,
    email: row.email,
    createdAt: row.created_at.toISOString(),
  };
}
const row = { id: 7, email: "a@x.com", password_hash: "secret", created_at: new Date() };
console.log(JSON.stringify(toUserResponse(row)));`,
        explanation: "The password hash never leaves, and the date has a standard format.",
      },
    ],
    howItWorks: md("The handler loads data, passes it through a mapper function that picks and renames fields, then the framework converts the result to JSON and sets the content type."),
    whyItExists: "Database shape and API shape change for different reasons. A mapper lets you change one without breaking the other.",
    whenToUse: "Use an explicit mapper for every response that leaves your system.",
    whenNotToUse: "Do not hand-build complex output in many places. Keep mappers in one spot.",
    commonMistakes: [
      "Returning the raw database row and leaking private fields.",
      "Mixing date formats between endpoints.",
      "Sending numbers like big IDs that overflow JSON numbers instead of strings.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a mapper that hides password_hash and renames created_at to createdAt." },
      { difficulty: "Medium", prompt: "Add a test that fails if any response object contains a key named password or token." },
    ],
    interviewQuestions: [
      { question: "Why not return database rows directly?", answer: "It can leak private fields and ties your public contract to your table layout, so any schema change breaks customers." },
      { question: "Best way to send dates in JSON?", answer: "ISO 8601 strings in UTC, since JSON has no date type." },
    ],
    relatedTopics: ["rest-api-architecture", "request-validation"],
    keywords: ["serialization", "JSON", "DTO", "mapper"],
  },
  {
    id: "pagination-and-filtering",
    title: "Pagination and filtering",
    level: "beginner",
    description: "Phase 2 (Backend): returning big lists in small pages and letting clients narrow results.",
    explanation: md(
      "**Pagination** returns a list in small chunks so responses stay fast. **Filtering** lets clients ask for only the rows they want.",
      "- **Offset**: `?limit=20&offset=40`. Simple, but slow and unstable on big or changing data.\n- **Cursor**: `?limit=20&after=abc`. The cursor marks the last item seen. Faster and stable.\n- **Filters**: `?status=paid&sort=-createdAt`. Always whitelist allowed fields.",
    ),
    analogy: "It is reading a long book one page at a time with a bookmark, instead of carrying the whole book.",
    examples: [
      {
        title: "Cursor pagination in SQL",
        language: "sql",
        code: `SELECT id, total, created_at
FROM orders
WHERE status = 'paid'
  AND id > 100
ORDER BY id
LIMIT 20;`,
        explanation: "id > 100 is the cursor. The database jumps there using the index instead of counting skipped rows.",
      },
    ],
    howItWorks: md("The client sends a limit and a cursor. The server fetches limit + 1 rows to know if there is a next page, returns the first limit rows, and includes the next cursor in the response."),
    whyItExists: "Returning a million rows would crash clients, waste bandwidth and hammer the database.",
    whenToUse: "Any endpoint that returns a list that can grow.",
    whenNotToUse: "Tiny fixed lists, like a dozen countries, need no pagination.",
    commonMistakes: [
      "Using offset on huge tables, which gets slower on each page.",
      "Sorting by a non-unique column, so rows repeat or vanish between pages.",
      "Letting clients filter or sort on any column, including unindexed ones.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write the SQL for page 3 of a list with 10 items per page using offset, then with a cursor." },
      { difficulty: "Medium", prompt: "Build GET /items?limit=&after= over an in-memory array that returns items and a nextCursor, or null on the last page." },
    ],
    interviewQuestions: [
      { question: "Why is cursor pagination better than offset?", answer: "Offset must skip rows each time, so it slows down, and new inserts shift pages. A cursor jumps straight to a position." },
      { question: "Why add a tie-breaker to the sort?", answer: "A unique column such as id makes the order stable, so no row is repeated or skipped." },
    ],
    relatedTopics: ["rest-api-architecture", "indexes-and-b-tree-indexes"],
    keywords: ["pagination", "cursor", "offset", "filtering"],
  },
  {
    id: "error-handling-and-error-contracts",
    title: "Error handling and error contracts",
    level: "beginner",
    description: "Phase 2 (Backend): returning errors in one predictable shape that clients can act on.",
    explanation: md(
      "An **error contract** is a promise about what errors look like. Clients write code against it, so keep it the same everywhere.",
      "- Use the right **status code**: 4xx means the caller can fix it, 5xx means you failed.\n- Return a stable **machine code** (`out_of_stock`) plus a human **message**.\n- Never leak stack traces or SQL. Log them privately with a request ID.",
    ),
    analogy: "It is a warning light on a car dashboard: the same symbol always means the same thing.",
    examples: [
      {
        title: "A central error handler",
        language: "javascript",
        code: `class AppError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}
app.use((err, req, res, next) => {
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: { code: err.code, message: err.message } });
  }
  console.error(err);
  res.status(500).json({ error: { code: "internal", message: "Something went wrong" } });
});`,
        explanation: "Known errors get their own status and code. Unknown ones become a safe 500.",
      },
    ],
    howItWorks: md("Code throws a typed error. One handler at the end of the chain catches it, picks the status and body, and logs details. This keeps every endpoint consistent."),
    whyItExists: "Clients must decide whether to retry, show a message or give up. A stable shape makes that possible.",
    whenToUse: "Define the contract before the first endpoint ships.",
    whenNotToUse: "Do not expose internals to be helpful. Detail belongs in logs, not responses.",
    commonMistakes: [
      "Returning 200 for failures.",
      "Changing error codes later, which breaks client logic.",
      "Swallowing errors in an empty catch so nobody knows something failed.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a table of five error cases with status code, machine code and message." },
      { difficulty: "Medium", prompt: "Add the central handler to a small server and confirm a thrown AppError and a random crash return different safe bodies." },
    ],
    interviewQuestions: [
      { question: "What is the difference between 4xx and 5xx?", answer: "4xx means the client sent something wrong and should change the request. 5xx means the server failed and the client may retry later." },
      { question: "Why return a machine code as well as a message?", answer: "Messages change and may be translated. A stable code lets client code branch reliably." },
    ],
    relatedTopics: ["request-validation", "middleware"],
    keywords: ["errors", "status codes", "error contract"],
  },
  {
    id: "middleware",
    title: "Middleware",
    level: "beginner",
    description: "Phase 2 (Backend): small functions that run before or after your handler for shared concerns like auth and logging.",
    explanation: md(
      "**Middleware** is a function that sits between the request and your handler. It can read or change the request, stop it, or pass it on with `next()`.",
      "- Typical jobs: logging, authentication, parsing bodies, CORS, rate limiting, error handling.\n- Middleware runs **in order**, so order matters. Auth must come before the routes it protects.",
    ),
    analogy: "It is airport security: every passenger goes through the same checkpoints in order before reaching the gate.",
    examples: [
      {
        title: "Logging and auth middleware",
        language: "javascript",
        code: `app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => console.log(req.method, req.url, res.statusCode, Date.now() - start + "ms"));
  next();
});
app.use((req, res, next) => {
  if (req.headers.authorization !== "Bearer secret") return res.status(401).json({ error: "unauthorized" });
  next();
});`,
        explanation: "The first logs every request. The second blocks requests without a token and never calls next().",
      },
    ],
    howItWorks: md("The framework keeps a list of functions. A request goes through them one by one. Each either calls next() to continue or sends a response to end the chain."),
    whyItExists: "Without it you would copy auth, logging and parsing into every handler.",
    whenToUse: "For any logic that applies to many routes.",
    whenNotToUse: "Business rules for one endpoint belong in that handler or a service, not in middleware.",
    commonMistakes: [
      "Forgetting to call next(), so requests hang.",
      "Putting auth after the routes it should protect.",
      "Calling next() and also sending a response.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write middleware that adds an X-Request-Id header to every response." },
      { difficulty: "Medium", prompt: "Write auth middleware that checks a token, attaches req.user and returns 401 otherwise. Apply it to only /admin routes." },
    ],
    interviewQuestions: [
      { question: "Why does middleware order matter?", answer: "Requests pass through in registration order, so a check registered after a route will not protect it." },
      { question: "How do you handle errors in middleware?", answer: "Pass the error to next(err) so a final error handler can format the response." },
    ],
    relatedTopics: ["error-handling-and-error-contracts", "rate-limiting"],
    keywords: ["middleware", "Express", "next", "auth"],
  },
  {
    id: "dependency-injection",
    title: "Dependency injection",
    level: "beginner",
    description: "Phase 2 (Backend): passing a component's collaborators in from outside so code is easy to swap and test.",
    explanation: md(
      "**Dependency injection (DI)** means a function or class receives what it needs (a database, an email sender) as arguments instead of creating it itself.",
      "- Code depends on a small interface, not a concrete service.\n- In production you pass the real thing. In tests you pass a fake.\n- You do not need a framework. Plain function arguments are DI.",
    ),
    analogy: "A lamp has a plug: it does not care which power station feeds the wall socket.",
    examples: [
      {
        title: "Injecting an email sender",
        language: "javascript",
        code: `function makeSignupService({ db, mailer }) {
  return {
    async signup(email) {
      const user = await db.insertUser(email);
      await mailer.send(email, "Welcome!");
      return user;
    },
  };
}
const sent = [];
const service = makeSignupService({
  db: { insertUser: async (email) => ({ id: 1, email }) },
  mailer: { send: async (to, body) => sent.push(to) },
});
service.signup("a@x.com").then(() => console.log(sent));`,
        explanation: "The test passes fakes, so no real database or email is touched.",
      },
    ],
    howItWorks: md("At startup one place (the composition root) builds the real objects and passes them into the services that need them. Services never call new on their own dependencies."),
    whyItExists: "Hard-wired dependencies make code impossible to test without real services and hard to change.",
    whenToUse: "For anything that talks to the outside: databases, APIs, clocks, mailers.",
    whenNotToUse: "Do not wrap simple pure functions in containers. Plain arguments are enough.",
    commonMistakes: [
      "Importing a global database client inside business code.",
      "Adding a heavy DI framework for a small app.",
      "Creating dependencies in many places instead of one composition root.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Refactor a function that calls fetch directly so it receives a fetchFn argument." },
      { difficulty: "Medium", prompt: "Write a service that takes a clock and a store, then test a 24-hour expiry with a fake clock." },
    ],
    interviewQuestions: [
      { question: "What problem does DI solve?", answer: "It decouples code from concrete services, which makes it testable with fakes and lets you swap implementations." },
      { question: "Do you need a DI framework?", answer: "No. Passing dependencies as arguments or constructor parameters is DI. Frameworks only help at large scale." },
    ],
    relatedTopics: ["modular-monolith-architecture", "middleware"],
    keywords: ["DI", "testing", "composition root", "mocks"],
  },
  {
    id: "background-jobs",
    title: "Background jobs",
    level: "beginner",
    description: "Phase 2 (Backend): moving slow or retryable work out of the request so users do not wait.",
    explanation: md(
      "A **background job** is work done outside the web request, by a separate **worker** process. The request just puts a job on a **queue** and returns quickly.",
      "- Good for emails, reports, image processing and calls to slow partner systems.\n- Jobs can **retry** on failure, usually with growing delays.\n- Jobs may run **more than once**, so make them **idempotent** (safe to repeat).",
    ),
    analogy: "It is dropping a letter in a mailbox: you walk away while the postal service does the delivery.",
    examples: [
      {
        title: "A queue and worker with retries",
        language: "javascript",
        code: `const queue = [{ id: "j1", tries: 0 }];
const done = new Set();
async function handle(job) {
  if (done.has(job.id)) return;
  if (job.tries < 2) throw new Error("partner down");
  done.add(job.id);
  console.log("sent", job.id);
}
while (queue.length) {
  const job = queue.shift();
  try { await handle(job); }
  catch (e) { job.tries++; queue.push(job); }
}`,
        explanation: "The job fails twice, is retried, then succeeds. The done set stops duplicates.",
      },
    ],
    howItWorks: md("The app writes a job to a queue (Redis or a database table). Workers pull jobs, run them and mark them done. Failed jobs go back with a delay, and after too many attempts move to a **dead-letter queue** for a human to inspect."),
    whyItExists: "Web requests should be fast. Slow work blocks users and fails when the connection drops.",
    whenToUse: "When work takes more than about a second, can fail, or can be done later.",
    whenNotToUse: "When the user needs the result in the same response, do it inline.",
    commonMistakes: [
      "Writing jobs that are not idempotent, so retries charge twice.",
      "Retrying forever with no dead-letter queue.",
      "Putting large payloads in the job instead of an ID.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List five tasks in an order system and say which should be background jobs." },
      { difficulty: "Medium", prompt: "Add exponential backoff (1s, 2s, 4s) and a max of 5 tries to the example, then log jobs that give up." },
    ],
    interviewQuestions: [
      { question: "What does idempotent mean for a job?", answer: "Running it twice has the same effect as once. This matters because queues often deliver a job more than once." },
      { question: "What is a dead-letter queue?", answer: "A holding place for jobs that keep failing, so they do not block others and can be examined later." },
    ],
    relatedTopics: ["webhook-implementation", "service-to-service-communication"],
    keywords: ["queue", "worker", "retry", "idempotency"],
  },
  {
    id: "file-uploads-and-downloads",
    title: "File uploads and downloads",
    level: "beginner",
    description: "Phase 2 (Backend): accepting and serving files safely without overloading your server.",
    explanation: md(
      "Files are handled differently from JSON. Uploads use **multipart/form-data**, and large files should be **streamed** instead of loaded fully into memory.",
      "- Limit **size** and allowed **types**. Never trust the filename or the declared type.\n- For big files, give the client a **pre-signed URL** so it uploads straight to object storage like S3.\n- Serve downloads with `Content-Disposition` and check permissions first.",
    ),
    analogy: "It is a loading dock: you check each delivery, and heavy freight goes to the warehouse door instead of through the front office.",
    examples: [
      {
        title: "Upload with limits (multer)",
        language: "javascript",
        code: `import multer from "multer";
const upload = multer({
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, file.mimetype === "application/pdf"),
});
app.post("/documents", upload.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "pdf_required" });
  res.status(201).json({ size: req.file.size });
});`,
        explanation: "Files over 5 MB or not PDFs are rejected before your code handles them.",
      },
    ],
    howItWorks: md("The server reads the multipart body as a stream, enforces limits, and writes to disk or object storage. With a pre-signed URL the file never touches your server, which only records the result."),
    whyItExists: "Customer integrations often need documents: invoices, exports, images. Careless handling causes crashes and security holes.",
    whenToUse: "Stream for anything over a few MB, and use pre-signed URLs for large or frequent uploads.",
    whenNotToUse: "Do not store big files in the database or send them as base64 inside JSON.",
    commonMistakes: [
      "Using the user's filename as the storage path, allowing path traversal like ../../etc.",
      "Reading the whole file into memory.",
      "Trusting the file extension instead of checking the content type and size.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write down the checks you would apply to an uploaded profile picture." },
      { difficulty: "Medium", prompt: "Build an upload endpoint that stores files under random IDs and a download endpoint that streams them back." },
    ],
    interviewQuestions: [
      { question: "Why use pre-signed URLs?", answer: "The client uploads directly to storage, so large files do not use your server's memory or bandwidth." },
      { question: "What is path traversal?", answer: "An attacker uses names like ../ to write or read outside the intended folder. Generate your own file names to prevent it." },
    ],
    relatedTopics: ["request-validation", "background-jobs"],
    keywords: ["multipart", "streaming", "pre-signed URL", "S3"],
  },
  {
    id: "webhook-implementation",
    title: "Webhook implementation",
    level: "beginner",
    description: "Phase 2 (Backend): sending and receiving HTTP callbacks that tell another system an event happened.",
    explanation: md(
      "A **webhook** is an HTTP call that one system makes to another when something happens, such as `payment.succeeded`. It saves the receiver from polling.",
      "- **Verify the signature**: the sender signs the body with a shared secret (HMAC) and you recompute it.\n- **Reply fast** with 2xx, then process in a background job.\n- Senders **retry**, so you will get duplicates. Dedupe by event ID.",
    ),
    analogy: "It is a doorbell: instead of checking the porch every minute, the visitor tells you when they arrive.",
    examples: [
      {
        title: "Verifying a webhook signature",
        language: "javascript",
        code: `import crypto from "node:crypto";
function isValid(rawBody, signature, secret) {
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
console.log(isValid("{}", "bad", "s3cret"));`,
        explanation: "Use the raw body bytes and a constant-time compare so attackers cannot forge events.",
      },
    ],
    howItWorks: md("You register a URL with the sender. On each event it POSTs JSON with a signature header. Your endpoint verifies, stores the event ID, returns 200 and hands the work to a queue. If you do not answer 2xx, the sender retries later."),
    whyItExists: "Polling wastes calls and is slow. Webhooks give near real-time updates between systems.",
    whenToUse: "When a customer or vendor system must react to your events, or you must react to theirs.",
    whenNotToUse: "When you need guaranteed ordering or huge volume, consider a queue or streaming service.",
    commonMistakes: [
      "Skipping signature verification, so anyone can post fake events.",
      "Doing slow work before replying, causing timeouts and retries.",
      "Assuming each event arrives exactly once and in order.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Compute an HMAC-SHA256 of a sample body and show that changing one character changes the signature." },
      { difficulty: "Medium", prompt: "Write a receiver that verifies the signature, ignores duplicate event IDs and returns 200 quickly." },
    ],
    interviewQuestions: [
      { question: "How do you make a webhook receiver safe?", answer: "Verify the HMAC signature on the raw body, use HTTPS, dedupe by event ID, and respond fast." },
      { question: "Why are duplicates possible?", answer: "Senders retry when they miss your response, so the same event can arrive more than once." },
    ],
    relatedTopics: ["background-jobs", "service-to-service-communication"],
    keywords: ["webhook", "HMAC", "idempotency", "callbacks"],
  },
  {
    id: "api-documentation-with-openapi",
    title: "API documentation with OpenAPI",
    level: "beginner",
    description: "Phase 2 (Backend): describing an API in a standard file that powers docs, clients and tests.",
    explanation: md(
      "**OpenAPI** is a standard format (YAML or JSON) that describes your API: paths, methods, inputs, outputs and errors. Tools turn it into docs pages, client libraries and mock servers.",
      "- It is the **contract** between you and the customer.\n- Write it first (design-first) or generate it from code, but keep it in sync with reality.\n- Include examples and error responses, not only the happy path.",
    ),
    analogy: "It is an instruction manual that machines can also read.",
    examples: [
      {
        title: "A minimal OpenAPI file",
        language: "yaml",
        code: `openapi: 3.0.3
info:
  title: Orders API
  version: 1.0.0
paths:
  /orders/{id}:
    get:
      parameters:
        - { name: id, in: path, required: true, schema: { type: string } }
      responses:
        "200":
          description: The order
        "404":
          description: Not found`,
        explanation: "One endpoint with a path parameter and two documented responses.",
      },
    ],
    howItWorks: md("The spec lists each path, method, parameter and response schema. Tools read it to render docs (Swagger UI), generate clients, validate requests, and check that your server matches the file."),
    whyItExists: "Customers' engineers need accurate docs, and hand-written docs drift out of date.",
    whenToUse: "For every API that someone outside your team will call.",
    whenNotToUse: "Do not hand-edit a generated spec. Fix the source and regenerate.",
    commonMistakes: [
      "Letting the spec drift from the real behaviour.",
      "Documenting only success responses.",
      "Writing no examples, so readers must guess the shape.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write an OpenAPI file for GET /health returning a JSON status and open it in an online Swagger viewer." },
      { difficulty: "Medium", prompt: "Describe POST /orders with a request schema and 201 and 400 responses, including an example body." },
    ],
    interviewQuestions: [
      { question: "Design-first or code-first?", answer: "Design-first agrees the contract before coding. Code-first generates the spec from code. Either works if the spec stays accurate." },
      { question: "What can you generate from an OpenAPI file?", answer: "Documentation, client SDKs, server stubs, mock servers and request validators." },
    ],
    relatedTopics: ["rest-api-architecture", "api-compatibility-and-deprecation"],
    keywords: ["OpenAPI", "Swagger", "API contract", "docs"],
  },
  {
    id: "graphql-fundamentals",
    title: "GraphQL fundamentals",
    level: "beginner",
    description: "Phase 2 (Backend): a query language where the client asks for exactly the fields it needs from one endpoint.",
    explanation: md(
      "**GraphQL** exposes one endpoint and a typed **schema**. The client sends a **query** that names the exact fields it wants, and gets back JSON of that shape.",
      "- **Query** reads data, **mutation** changes data, **subscription** streams updates.\n- **Resolvers** are functions that fetch each field.\n- Watch for the **N+1 problem**: a list of 100 items causing 100 extra database calls. Batch with a tool like DataLoader.",
    ),
    analogy: "REST is a set meal; GraphQL is a buffet where you pick only what you want on the plate.",
    examples: [
      {
        title: "A query and its answer",
        language: "graphql",
        code: `query {
  order(id: "42") {
    id
    total
    customer {
      name
    }
  }
}`,
        explanation: "One request returns the order and its customer name, and nothing else.",
      },
    ],
    howItWorks: md("The server validates the query against the schema, then calls resolvers for each requested field and assembles the result. The client controls the shape, the server controls what is allowed."),
    whyItExists: "Apps with many screens often need different slices of the same data. GraphQL avoids many round trips and over-fetching.",
    whenToUse: "When many clients need flexible views of connected data, such as a mobile app and a web app.",
    whenNotToUse: "For simple CRUD or file downloads, REST is simpler and easier to cache.",
    commonMistakes: [
      "Ignoring N+1 queries in resolvers.",
      "Allowing unlimited query depth, which lets clients overload the server.",
      "Skipping authorization checks inside resolvers.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a GraphQL query for a book with its title and its author's name." },
      { difficulty: "Medium", prompt: "Define a schema for books and authors and write resolvers over in-memory arrays. Count how many times the author lookup runs for 5 books." },
    ],
    interviewQuestions: [
      { question: "What is the N+1 problem?", answer: "Fetching a list triggers one extra query per item. Batching with DataLoader or joins reduces it to a few queries." },
      { question: "GraphQL vs REST?", answer: "GraphQL gives clients flexible queries from one endpoint, but caching and security take more care. REST is simpler for plain resources." },
    ],
    relatedTopics: ["rest-api-architecture", "websocket-implementation"],
    keywords: ["GraphQL", "schema", "resolvers", "N+1"],
  },
  {
    id: "websocket-implementation",
    title: "WebSocket implementation",
    level: "beginner",
    description: "Phase 2 (Backend): keeping a two-way connection open for live updates.",
    explanation: md(
      "A **WebSocket** is a long-lived connection where both sides can send messages at any time. It starts as an HTTP request that is **upgraded**.",
      "- Good for chat, live dashboards, notifications and streaming AI output.\n- You must handle **disconnects**: clients should reconnect with backoff.\n- Send **heartbeats** (ping/pong) to detect dead connections.\n- Authenticate during the handshake, not after.",
    ),
    analogy: "It is a phone call instead of sending letters: the line stays open and either person can speak.",
    examples: [
      {
        title: "A broadcast server (ws)",
        language: "javascript",
        code: `import { WebSocketServer } from "ws";
const wss = new WebSocketServer({ port: 8080 });
wss.on("connection", (socket) => {
  socket.on("message", (data) => {
    for (const client of wss.clients) {
      if (client.readyState === 1) client.send(data.toString());
    }
  });
});`,
        explanation: "Every message from one client is sent to all connected clients.",
      },
    ],
    howItWorks: md("The client sends an HTTP request with an Upgrade header. The server agrees and the same TCP connection becomes a message channel. Each open socket uses server memory, so scaling needs sticky routing or a shared message bus like Redis pub/sub."),
    whyItExists: "HTTP is request and response only. Polling for live data is slow and wasteful.",
    whenToUse: "When users need updates pushed within a second or two, or when data flows both ways.",
    whenNotToUse: "For occasional updates, polling or server-sent events are simpler.",
    commonMistakes: [
      "Not handling reconnects, so one network blip ends the feature.",
      "Skipping authentication on the handshake.",
      "Keeping all state in one server so scaling out breaks.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Open a WebSocket to an echo server from the browser console and send three messages." },
      { difficulty: "Medium", prompt: "Extend the broadcast server with a ping every 30 seconds that closes sockets that do not reply." },
    ],
    interviewQuestions: [
      { question: "How does a WebSocket connection start?", answer: "As a normal HTTP request with an Upgrade header. The server replies 101 and the connection switches protocol." },
      { question: "How do you scale WebSockets?", answer: "Run several servers and share messages between them with a bus such as Redis pub/sub, since each connection lives on one server." },
    ],
    relatedTopics: ["graphql-fundamentals", "redis-fundamentals"],
    keywords: ["WebSocket", "real-time", "heartbeat", "pub/sub"],
  },
  {
    id: "rate-limiting",
    title: "Rate limiting",
    level: "beginner",
    description: "Phase 2 (Backend): capping how many requests a client can make so one caller cannot hurt everyone.",
    explanation: md(
      "**Rate limiting** restricts calls per client in a time window, for example 100 per minute per API key. Over the limit, return **429 Too Many Requests**.",
      "- **Fixed window**: count per minute. Simple, but allows bursts at window edges.\n- **Token bucket**: tokens refill steadily and each call uses one. Allows short bursts.\n- Tell clients with a `Retry-After` header.\n- Keep counters in a shared store like Redis when you run several servers.",
    ),
    analogy: "It is a turnstile that lets people in one at a time so the room never gets overcrowded.",
    examples: [
      {
        title: "A token bucket",
        language: "javascript",
        code: `function makeBucket(capacity, refillPerSecond) {
  let tokens = capacity;
  let last = Date.now();
  return function allow() {
    const now = Date.now();
    tokens = Math.min(capacity, tokens + ((now - last) / 1000) * refillPerSecond);
    last = now;
    if (tokens < 1) return false;
    tokens -= 1;
    return true;
  };
}
const allow = makeBucket(3, 1);
console.log([1, 2, 3, 4].map(allow));`,
        explanation: "Three quick calls pass, the fourth is blocked until tokens refill.",
      },
    ],
    howItWorks: md("For each request, identify the caller (API key or IP), look up their counter or bucket, and either allow and update it or reject with 429. With many servers, the counter must be shared."),
    whyItExists: "A bug, a scraper or a greedy customer can overload your service and slow everyone else.",
    whenToUse: "On every public API, with stricter limits on expensive or sensitive endpoints such as login.",
    whenNotToUse: "It is not a substitute for authentication or for fixing slow queries.",
    commonMistakes: [
      "Limiting by IP only, which blocks many users behind one office address.",
      "Keeping counters in server memory when running several servers.",
      "Returning 429 without Retry-After, so clients retry instantly.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Decide sensible limits for login, search and a bulk export endpoint, and justify each." },
      { difficulty: "Medium", prompt: "Wrap the token bucket in middleware that keys by API key and returns 429 with Retry-After." },
    ],
    interviewQuestions: [
      { question: "Fixed window vs token bucket?", answer: "Fixed window is simple but allows a double burst around the boundary. A token bucket smooths traffic and allows controlled bursts." },
      { question: "Where do you store counters with many servers?", answer: "In a shared fast store such as Redis, so all servers see the same count." },
    ],
    relatedTopics: ["api-gateway-fundamentals", "redis-fundamentals", "middleware"],
    keywords: ["rate limit", "429", "token bucket", "throttling"],
  },
  {
    id: "api-gateway-fundamentals",
    title: "API gateway fundamentals",
    level: "beginner",
    description: "Phase 2 (Backend): a single front door that routes, secures and monitors calls to many backend services.",
    explanation: md(
      "An **API gateway** is one entry point in front of your services. Clients call the gateway, which forwards each request to the right backend.",
      "- Handles shared concerns once: **authentication**, **rate limiting**, **logging**, **TLS** and **routing**.\n- Can combine or reshape responses for clients.\n- Examples: Kong, NGINX, AWS API Gateway.\n- Keep business logic out of it.",
    ),
    analogy: "It is a hotel reception desk: guests check in once and are directed to the right room.",
    examples: [
      {
        title: "Path-based routing (NGINX)",
        language: "nginx",
        code: `server {
  listen 80;
  location /orders/ {
    proxy_pass http://orders-service:3000/;
  }
  location /users/ {
    proxy_pass http://users-service:3000/;
  }
}`,
        explanation: "Requests are sent to different services based on the URL prefix.",
      },
    ],
    howItWorks: md("The gateway receives the request, checks credentials and limits, picks a backend by path or host, forwards the call, and returns the response. It also records metrics and logs for every call."),
    whyItExists: "Without it, every service would repeat auth and limits, and clients would need to know every service address.",
    whenToUse: "When you have several services or many external clients that need one consistent entry point.",
    whenNotToUse: "A single small app does not need one. A reverse proxy or the framework is enough.",
    commonMistakes: [
      "Putting business logic in the gateway so it becomes a bottleneck.",
      "Running only one gateway instance, creating a single point of failure.",
      "Trusting the gateway alone and leaving services with no auth of their own.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Draw a diagram of a gateway in front of three services and list which checks happen at the gateway." },
      { difficulty: "Medium", prompt: "Run NGINX in Docker with two path routes to two tiny local servers and confirm routing with curl." },
    ],
    interviewQuestions: [
      { question: "What does an API gateway do?", answer: "It is the single entry point that routes requests and applies shared policies such as auth, rate limits and logging." },
      { question: "What is the main risk?", answer: "It can become a bottleneck or single point of failure, so run several instances and keep it thin." },
    ],
    relatedTopics: ["rate-limiting", "microservices-fundamentals"],
    keywords: ["API gateway", "reverse proxy", "routing", "Kong"],
  },
  {
    id: "microservices-fundamentals",
    title: "Microservices fundamentals",
    level: "beginner",
    description: "Phase 2 (Backend): splitting a system into small independently deployed services, and the costs of doing so.",
    explanation: md(
      "**Microservices** split an application into small services, each owning one business area and its own data, deployed on its own.",
      "- **Benefits**: teams deploy independently, services scale separately, one failure is easier to contain.\n- **Costs**: network calls fail, debugging spans many services, data is split across databases, and operations get harder.\n- Split along **business boundaries** (billing, orders), not technical layers.",
    ),
    analogy: "It is a food court with separate stalls instead of one kitchen: each stall works alone, but customers now need to walk between them.",
    examples: [],
    howItWorks: md("Each service has its own code, database and deploy pipeline. Services talk through APIs or events. You need monitoring, tracing and retries because any call can fail."),
    whyItExists: "Large teams working on one codebase slow each other down. Services let teams move independently.",
    whenToUse: "When separate teams need independent releases or parts of the system have very different scale needs.",
    whenNotToUse: "For small teams or new products. Start with a modular monolith and split later if needed.",
    commonMistakes: [
      "Splitting too early, before boundaries are clear.",
      "Sharing one database between services, which keeps them tightly coupled.",
      "Ignoring failures between services, so one outage cascades.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Take an e-commerce app and list the services you would create and what data each owns." },
      { difficulty: "Medium", prompt: "Write down what happens, step by step, when the payment service is down during checkout and how the order service should react." },
    ],
    interviewQuestions: [
      { question: "When would you not use microservices?", answer: "For small teams or early products. A well-structured monolith is simpler to build, run and debug." },
      { question: "Why should each service own its data?", answer: "A shared database couples services through the schema, so one change can break many services." },
    ],
    relatedTopics: ["modular-monolith-architecture", "service-to-service-communication"],
    keywords: ["microservices", "service boundaries", "distributed systems"],
  },
  {
    id: "modular-monolith-architecture",
    title: "Modular monolith architecture",
    level: "beginner",
    description: "Phase 2 (Backend): one deployable app with strict internal boundaries between business modules.",
    explanation: md(
      "A **modular monolith** is one deployed application organised into **modules** (orders, billing, users) that talk only through small public interfaces.",
      "- Modules do not reach into each other's tables or internals.\n- You get simple deployment and debugging, with clear seams.\n- If a module ever needs to become a service, the boundary already exists.",
    ),
    analogy: "It is an apartment building: one structure, but each flat has its own door and you knock instead of walking through walls.",
    examples: [
      {
        title: "Module with a public interface",
        language: "javascript",
        code: `export function createBilling({ db }) {
  return {
    async charge(orderId, amount) {
      await db.insertCharge(orderId, amount);
      return { orderId, status: "charged" };
    },
  };
}
export function createOrders({ billing }) {
  return {
    async checkout(orderId, amount) {
      return billing.charge(orderId, amount);
    },
  };
}`,
        explanation: "Orders calls billing only through its public charge function, never its tables.",
      },
    ],
    howItWorks: md("Group code by business area. Each module exposes a few functions and hides the rest. Lint rules or folder conventions block imports across the boundary, and each module owns its own tables."),
    whyItExists: "It gives most of the structure of microservices without network failures and operational cost.",
    whenToUse: "For most new products and small to medium teams.",
    whenNotToUse: "When teams need fully independent deploys or wildly different scaling per part.",
    commonMistakes: [
      "Letting modules query each other's tables directly.",
      "Calling it modular but sharing models and helpers everywhere.",
      "Not enforcing boundaries, so they erode within months.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Sort a list of ten features of a shop app into modules and name each module's public functions." },
      { difficulty: "Medium", prompt: "Add a lint rule or a test that fails if one module imports another module's internal files." },
    ],
    interviewQuestions: [
      { question: "Why prefer a modular monolith to microservices at first?", answer: "It avoids distributed system costs while keeping clean boundaries you can split along later." },
      { question: "How do you keep modules separate?", answer: "Expose a small public interface, forbid cross-module imports of internals and give each module its own data." },
    ],
    relatedTopics: ["microservices-fundamentals", "dependency-injection"],
    keywords: ["monolith", "modules", "boundaries", "architecture"],
  },
  {
    id: "service-to-service-communication",
    title: "Service-to-service communication",
    level: "beginner",
    description: "Phase 2 (Backend): how services call each other, using sync requests or async messages, and survive failures.",
    explanation: md(
      "Services talk in two main ways.",
      "- **Synchronous** (HTTP or gRPC): the caller waits for an answer. Simple, but the caller is slow or fails when the callee does.\n- **Asynchronous** (queues or events): the caller sends a message and moves on. More resilient, but results arrive later.",
      "Networks fail, so always set **timeouts**, **retry** with backoff only for safe calls, and use a **circuit breaker** that stops calling a service that keeps failing.",
    ),
    analogy: "A phone call needs the other person to answer now, while a text message can wait until they are free.",
    examples: [
      {
        title: "A call with timeout and retry",
        language: "javascript",
        code: `async function callWithRetry(url, tries = 3) {
  for (let attempt = 1; attempt <= tries; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(2000) });
      if (res.ok) return res.json();
    } catch (error) {
      if (attempt === tries) throw error;
    }
    await new Promise((r) => setTimeout(r, 200 * 2 ** attempt));
  }
  throw new Error("service unavailable");
}`,
        explanation: "Each try has a 2 second timeout and waits longer between attempts.",
      },
    ],
    howItWorks: md("For sync calls, service A sends a request to B and waits. For async, A publishes an event to a broker (Kafka, RabbitMQ, SQS) and B consumes it later. Messages can repeat, so consumers must be idempotent."),
    whyItExists: "Once a system is split, parts must exchange data reliably even when some parts are down.",
    whenToUse: "Use sync when the answer is needed right now. Use async for work that can wait or must survive outages.",
    whenNotToUse: "Avoid long chains of sync calls, where one slow service slows all the others.",
    commonMistakes: [
      "Calling another service with no timeout.",
      "Retrying non-idempotent calls, causing duplicate charges.",
      "Building long synchronous chains that fail together.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "For five interactions in a shop (payment, email, stock check, search, receipt), choose sync or async and explain." },
      { difficulty: "Medium", prompt: "Add a simple circuit breaker to the retry helper that stops calling for 10 seconds after 3 failures." },
    ],
    interviewQuestions: [
      { question: "Sync or async communication?", answer: "Sync is simpler and gives an immediate answer. Async is more resilient and decouples services, but adds complexity and delay." },
      { question: "What is a circuit breaker?", answer: "It stops calls to a failing service for a while so failures do not pile up, then tests it again." },
    ],
    relatedTopics: ["microservices-fundamentals", "background-jobs"],
    keywords: ["gRPC", "messaging", "circuit breaker", "timeouts"],
  },
  {
    id: "api-compatibility-and-deprecation",
    title: "API compatibility and deprecation",
    level: "beginner",
    description: "Phase 2 (Backend): changing an API safely and retiring old behaviour without surprising customers.",
    explanation: md(
      "**Backward compatibility** means old clients keep working after you change the API. **Deprecation** is the planned, announced retirement of something old.",
      "- **Safe**: adding optional fields, new endpoints, new enum values clients can ignore.\n- **Breaking**: removing or renaming fields, changing types, tightening validation.\n- Deprecate in steps: **announce**, add `Deprecation` and `Sunset` headers, **measure usage**, contact remaining users, then remove.",
    ),
    analogy: "It is closing a shop branch: you post notice weeks ahead, tell regulars, and shut the door only when almost nobody comes.",
    examples: [
      {
        title: "Marking an endpoint as deprecated",
        language: "javascript",
        code: `app.get("/v1/orders", (req, res) => {
  res.set("Deprecation", "true");
  res.set("Sunset", "Wed, 01 Jul 2026 00:00:00 GMT");
  res.set("Link", '</v2/orders>; rel="successor-version"');
  console.log("v1 orders called by", req.get("x-api-key"));
  res.json([]);
});`,
        explanation: "Headers warn clients, and the log shows who still depends on it.",
      },
    ],
    howItWorks: md("Treat the public API as a contract. Make additive changes freely. For breaking changes, ship the new way first, announce a date, log who still uses the old way, help them migrate, then remove it."),
    whyItExists: "Customers build real systems on your API. Surprise breakage costs them money and trust.",
    whenToUse: "Every time you change a public or customer-facing API.",
    whenNotToUse: "Internal APIs deployed together can change faster, but still tell the owners.",
    commonMistakes: [
      "Removing a field because it seems unused, without checking real traffic.",
      "Giving too little notice.",
      "Deprecating without offering a replacement.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a customer email announcing a field rename, with a timeline and migration steps." },
      { difficulty: "Medium", prompt: "Add logging that counts calls per API key to a deprecated endpoint and produce a list of customers still using it." },
    ],
    interviewQuestions: [
      { question: "How do you retire an endpoint safely?", answer: "Announce it, add deprecation headers, measure who still calls it, help them move, and remove only after a stated date." },
      { question: "Is adding a field breaking?", answer: "Usually no, if clients ignore unknown fields. Making a new field required in requests is breaking." },
    ],
    relatedTopics: ["api-versioning", "api-documentation-with-openapi"],
    keywords: ["deprecation", "Sunset header", "compatibility", "migration"],
  },
];
