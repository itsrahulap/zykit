import type { Topic } from "../../types/content";

export const backendBeginnerTopics: Topic[] = [
  {
    id: "what-is-backend",
    title: "What is Backend Development?",
    level: "beginner",
    description: "The part of an app that runs on a server, not in the browser. It handles the logic, data and rules users should never see or control.",
    explanation: `
On a shopping site, much of what you see runs in your browser: buttons
animate, forms check input, pages update. But charging your card,
checking real stock or checking your password can't safely happen on
your device. They must run somewhere the user can't see or tamper with,
with access to a shared database.

That place is a **server**: another computer, usually in a data center,
that the browser sends requests to over the internet. The code running
there is the **backend**. The code in the user's browser is the
**frontend**.

A backend's usual jobs:

- Store and read data, usually in a database.
- Apply business logic ("can this user cancel this order?").
- Talk to other systems, like payment providers or email services.
- Decide what to send back to the caller.
    `.trim(),
    analogy:
      "A restaurant. The dining room (menu, table, the person taking your order) is the frontend: what you see and use. The kitchen is the backend: food is made, the fridge (database) is opened, substitutions and sold-out items are decided. You never enter the kitchen; you send a request through a waiter and wait for a response.",
    examples: [
      {
        title: "A frontend action that needs a backend",
        code: `// In the browser (frontend): the user clicks "Place Order"
button.addEventListener("click", async () => {
  const response = await fetch("https://api.shop.com/orders", {
    method: "POST",
    body: JSON.stringify({ itemId: 42, quantity: 2 }),
  });
  const result = await response.json();
  showConfirmation(result);
});`,
        explanation: "The browser can't safely check stock or charge a card itself, so it sends a request to a server and waits for an answer.",
        walkthrough: [
          { code: 'fetch("https://api.shop.com/orders", { ... })', explanation: "The frontend sends a request over the network to a server whose internals it doesn't control." },
          { code: "method: \"POST\"", explanation: "Tells the server to create something (an order), not just fetch data." },
          { code: "const result = await response.json();", explanation: "The frontend waits for the backend's reply before showing the user anything." },
        ],
      },
      {
        title: "What the backend does with that request",
        code: `// On the server (backend): receiving that same request
app.post("/orders", async (req, res) => {
  const { itemId, quantity } = req.body;
  const item = await db.items.findById(itemId);

  if (item.stock < quantity) {
    return res.status(400).json({ error: "Not enough stock" });
  }

  const order = await db.orders.create({ itemId, quantity });
  res.status(201).json(order);
});`,
        explanation: "This runs only on the server, where it can be trusted to check real, shared, current data before deciding what happens.",
      },
    ],
    howItWorks: `
A backend is a program that waits for incoming requests instead of
being opened by a user. For each request it does some work (reads a
database, runs a calculation, calls another service) and sends a reply.
It runs all the time and serves many users, often at once.
    `.trim(),
    whyItExists: `
Code on a user's device can't be trusted: anyone with browser dev
tools can inspect, change or skip it. Backends keep sensitive logic,
shared data and trust checks on a server the business owns or rents,
not in every user's hands.
    `.trim(),
    whenToUse: `
Put logic on a backend when the app must store data beyond one visit,
enforce a rule users can't bypass, keep a secret (an API key or password
hash), or show many users the same shared state.
    `.trim(),
    whenNotToUse: `
Purely visual behavior needs no server round trip: animating a menu,
checking a field isn't empty before submit, remembering a UI preference
for one session. Sending these to the backend when nothing shared or
sensitive is involved only adds network delay.
    `.trim(),
    commonMistakes: [
      "Assuming a rule is enforced because the frontend JavaScript checks it. A user can bypass frontend code entirely.",
      "Thinking 'backend' means one technology. It's a role a program plays, not a language or framework.",
      "Putting secrets (API keys, database passwords) in frontend code, where anyone can see them, instead of on the server.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List three things a shopping app's backend needs to do that its frontend cannot safely do alone." },
      { difficulty: "Medium", prompt: "Explain, in your own words, why checking a discount code's validity should happen on the backend rather than in the browser." },
      { difficulty: "Hard", prompt: "Describe what could go wrong if a banking app calculated your account balance entirely in frontend JavaScript instead of on a backend." },
    ],
    interviewQuestions: [
      { question: "What is backend development?", answer: "Building the part of an app that runs on a server: business logic, data storage and talking to other systems. The frontend, by contrast, runs in the user's browser." },
      { question: "Why can't sensitive business logic be trusted to run only in the browser?", answer: "Browser code runs on the user's device, where dev tools can inspect, change or skip it. Anything that must be trusted, kept secret or checked against shared data has to run on a server the business controls." },
      { question: "Give an example of something that must happen on a backend, and explain why.", answer: "Charging a payment. It needs a secret API key for the payment provider and the real, current price and total. None of that can safely be given to, or checked by, code on the customer's device." },
      { question: "Why does checking whether an item is \"in stock\" need to happen on a backend rather than in the browser?", answer: "Stock is shared data that changes as other people buy. A browser only has the data it was last given, so only a backend talking to the live, shared database can give a trustworthy answer." },
      { question: "A backend trusts a `role: \"admin\"` value sent by the frontend in the request body to decide access. What's wrong with this?", answer: "Users can edit anything the frontend sends, so trusting a client-supplied role lets anyone make themselves admin. The backend must look up the user's real role from its own trusted data, like a session or database record." },
      { question: "Why does validating a form field in frontend JavaScript still have value even though it isn't a real security measure?", answer: "It gives the user instant feedback without a network round trip. But the backend must repeat the same check, because the frontend check can be bypassed." },
      { question: "What risk does hardcoding a database password directly into frontend source code create?", answer: "Frontend code runs in every user's browser, where dev tools show the full source. A secret there is visible to anyone who looks, so the password is effectively public." },
      { question: "What's the practical consequence of a backend being the one thing every user's frontend talks to, rather than each user running their own private copy of the logic?", answer: "One place enforces the rules and holds the source of truth, so all users see consistent results. A fix or rule change on the backend applies to everyone at once, without updating any device." },
    ],
    relatedTopics: ["servers-and-web-frameworks", "request-response-lifecycle"],
    keywords: ["backend", "server-side", "frontend vs backend", "client-server"],
  },
  {
    id: "servers-and-web-frameworks",
    title: "Servers & Web Frameworks",
    level: "beginner",
    description: "What a web framework like Express does for you, compared with the repetitive plumbing you'd otherwise write by hand.",
    explanation: `
A web server listens for connections, reads each request and sends back
a response. Node.js can do this with its built-in \`http\` module, but
then *everything* is your job: working out the URL and HTTP method,
parsing the body, and handling errors so one bad request doesn't crash
the server.

A **web framework** is a library that solves this plumbing. Express is
the most common one for Node.js. You say "when a GET request comes in
for /users, run this function" and it handles the parsing, so you can
focus on what your app does.
    `.trim(),
    analogy:
      "Raw Node.js is like building a house by mining your own ore to forge nails. Express is a stocked hardware store: nails, screws and pre-cut lumber already exist, so you spend your time designing the house.",
    examples: [
      {
        title: "Raw Node.js — doing everything yourself",
        code: `const http = require("http");

const server = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/hello") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Hello!");
  } else {
    res.writeHead(404);
    res.end("Not found");
  }
});

server.listen(3000);`,
        explanation: "You must check the method and URL, set status codes and headers, and handle every unmatched path yourself.",
        walkthrough: [
          { code: "http.createServer((req, res) => {...})", explanation: "Creates a raw server. Every request goes through this one function, whatever its URL or method." },
          { code: 'if (req.method === "GET" && req.url === "/hello")', explanation: "You check the method and path yourself. There's no built-in routing." },
          { code: 'res.writeHead(200, { "Content-Type": "text/plain" });', explanation: "You set the status code and headers by hand for every response." },
        ],
      },
      {
        title: "The same server with Express",
        code: `const express = require("express");
const app = express();

app.get("/hello", (req, res) => {
  res.send("Hello!");
});

app.listen(3000);`,
        explanation: "Express matches the method and path for you, defaults to a 200 status and sensible headers, and returns a 404 for anything unmatched.",
      },
    ],
    howItWorks: `
Express is built on Node's \`http\` module, not a replacement for it.
When a request arrives, Express finds the route whose method and path
match and calls your function with \`req\` and \`res\` objects that carry
helpers like \`res.json()\` and \`res.status()\`.
    `.trim(),
    whyItExists: `
Almost every backend needs the same scaffolding: routing, body parsing,
consistent headers and error handling. Frameworks solve it once instead
of from scratch each time, and make code across projects look familiar.
    `.trim(),
    whenToUse: `
Use a web framework for almost any real backend, even a small one, so
you don't hand-roll routing and error handling. It's the default unless
you have a specific reason not to.
    `.trim(),
    whenNotToUse: `
For a tiny script that answers one fixed request (like a health check
with no other logic), a full framework can be overkill. Node's \`http\`
module or a minimal library may be enough.
    `.trim(),
    commonMistakes: [
      "Thinking a framework replaces Node.js. It's built on top of it.",
      "Assuming Express is the only option. Fastify, Koa and NestJS solve the same problem with different trade-offs.",
      "Forgetting that a framework still runs your code. It organizes things, but you still write the business logic.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a raw Node.js `http` server that responds with \"pong\" to any request." },
      { difficulty: "Medium", prompt: "Rewrite that same server using Express, and add a second route that returns JSON." },
      { difficulty: "Hard", prompt: "List three things Express does automatically that you'd otherwise write by hand in raw Node.js." },
    ],
    interviewQuestions: [
      { question: "What problem does a web framework solve?", answer: "It handles a server's repetitive low-level plumbing (routing, parsing request data, response helpers, error handling), so developers focus on app logic instead of rebuilding it each project." },
      { question: "Is Express a replacement for Node.js?", answer: "No. Express is a library on top of Node's built-in `http` module. It simplifies raw requests and responses, but Node still creates the server and handles connections." },
      { question: "Name one thing you'd have to write manually with raw Node.js that a framework provides out of the box.", answer: "Routing requests by method and path. In raw Node you check `req.method` and `req.url` with if-statements; a framework lets you write `app.get(\"/path\", handler)`." },
      { question: "Why does raw `http.createServer` funnel every request through a single callback function, and what problem does that create as an app grows?", answer: "Node's http module is low-level: one entry point, and you branch on method and URL yourself. As endpoints grow, that function fills with if-statements and gets hard to read and maintain." },
      { question: "In raw Node.js, what happens to a request for a URL you never explicitly checked with an if-statement?", answer: "It falls into whatever `else` branch you wrote, if any. If you didn't handle it, the response may hang, because Node has no automatic \"not found\" behavior." },
      { question: "Name two other Node.js web frameworks besides Express, and what does having multiple options tell you about framework choice?", answer: "Fastify and Koa (also NestJS). Having several shows there's no single \"correct\" choice: each makes different trade-offs (performance, structure, minimalism) for the same routing and request-handling problem." },
      { question: "Why does Express automatically respond with 404 to an unmatched route, when raw `http.createServer` does not do this automatically?", answer: "\"No route matched\" is so common that Express handles it once, in its routing system, so no project has to write that catch-all by hand." },
      { question: "What does it mean that \"a framework still runs your own code\"? What decisions does it not make for you?", answer: "The framework handles structure (matching requests to handlers, formatting responses), but it doesn't know what your app should do. The business logic in each handler (what to fetch, compute, or enforce) is still yours." },
    ],
    prerequisites: ["what-is-backend"],
    relatedTopics: ["what-is-backend", "routing", "middleware"],
    keywords: ["express", "node.js", "http module", "web framework"],
  },
  {
    id: "routing",
    title: "Routing",
    level: "beginner",
    description: "How a server decides which code handles a given URL and HTTP method.",
    explanation: `
A backend does many things: list users, create orders, delete comments.
Every request carries a **path** (\`/users\`, \`/orders/42\`) and a
**method** (GET, POST, PUT, DELETE...). Together they say what the
caller wants, and the server uses them to pick which function runs.

That mapping from "method + path" to a handler is **routing**. Each
mapping ("GET /users runs this function") is a **route**.
    `.trim(),
    analogy:
      "A router is the directory board in an office lobby: you say who you want and why (a delivery or a meeting), and it tells you the floor and room. Without it, you'd knock on every door.",
    examples: [
      {
        title: "Basic routes by method and path",
        code: `app.get("/users", (req, res) => {
  res.json(allUsers);
});

app.post("/users", (req, res) => {
  const newUser = createUser(req.body);
  res.status(201).json(newUser);
});

app.delete("/users/:id", (req, res) => {
  deleteUser(req.params.id);
  res.status(204).end();
});`,
        explanation: "The same path, /users, does different things depending on the HTTP method. Routing tells them apart.",
        walkthrough: [
          { code: 'app.get("/users", ...)', explanation: "Registers a route: when a GET request arrives for /users, call this function." },
          { code: 'app.post("/users", ...)', explanation: "Same path, different method: this route creates a user instead of listing them." },
          { code: 'app.delete("/users/:id", ...)', explanation: "The :id part is a route parameter. It matches any value in that position, like /users/42, and is available as req.params.id." },
        ],
      },
      {
        title: "Route parameters and query strings",
        code: `// GET /products/17?color=red
app.get("/products/:id", (req, res) => {
  const productId = req.params.id;   // "17"
  const color = req.query.color;     // "red"
  res.json(findProduct(productId, color));
});`,
        explanation: "Route parameters (:id) capture parts of the path. Query strings (?color=red) carry optional extras after a question mark.",
      },
    ],
    howItWorks: `
The framework checks your routes in the order you defined them,
comparing each one's method and path pattern. At the first match it runs
that handler and stops (unless the handler passes control on). If
nothing matches, it sends a default "not found" response.
    `.trim(),
    whyItExists: `
Without routing, one giant function would check method and path with
endless if-statements. Routing declares which code handles which
request, so the codebase stays navigable at dozens or hundreds of
endpoints.
    `.trim(),
    whenToUse: `
Every endpoint needs a route. Whenever a client should reach some server
logic through a specific URL and method, define a route for it.
    `.trim(),
    whenNotToUse: `
Logic not triggered by a request doesn't need a route. A scheduled job
or internal helper isn't called by URL.
    `.trim(),
    commonMistakes: [
      "Defining a general route (like /users/:id) before a specific one (like /users/me). The general one matches first and swallows requests meant for the specific one.",
      "Forgetting that the same path can mean different things for different HTTP methods.",
      "Confusing route parameters (part of the path, like :id) with query strings (the ?key=value part after the path).",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a route that responds to a GET request at /ping with the text \"pong\"." },
      { difficulty: "Medium", prompt: "Write a route /articles/:slug that reads the slug from the URL and returns it in a JSON response." },
      { difficulty: "Hard", prompt: "Explain why putting app.get(\"/users/:id\") before app.get(\"/users/me\") causes a bug, and show how to fix the order." },
    ],
    interviewQuestions: [
      { question: "What is routing in a web server?", answer: "The mechanism that maps an incoming request's method and URL path to the specific function that should handle it." },
      { question: "What's the difference between a route parameter and a query string?", answer: "A route parameter is a named part of the path itself, like `:id` in `/users/:id`, while a query string is optional key-value data appended after a question mark, like `?sort=asc`." },
      { question: "What typically happens if no route matches an incoming request?", answer: "The framework falls back to a default handler, usually responding with a 404 Not Found status." },
      { question: "Why does the exact same URL path behave completely differently depending on the HTTP method used?", answer: "A route is method *and* path together. `GET /users` and `POST /users` are two separate routes that share a path, each with its own handler." },
      { question: "Given `app.get(\"/users/:id\", handler1)` registered before `app.get(\"/users/me\", handler2)`, which handler runs for a GET request to `/users/me`, and why?", answer: "`handler1` runs. `:id` matches any value there, including the text \"me\". The framework checks routes in registration order and stops at the first match, so the general pattern wins even though `/users/me` was meant for `handler2`." },
      { question: "In `app.get(\"/users/:id\", ...)`, what does `req.params.id` contain for a request to `/users/42`?", answer: "The string `\"42\"`. Route parameters are strings taken from the URL; they aren't converted to numbers or other types." },
      { question: "Why does it matter that a route to delete a resource uses the DELETE method rather than just reusing GET for everything?", answer: "Routing uses the method as well as the path, so DELETE lets one URL safely support several operations. It also lets tools, caches and other developers see what a request does without reading its body." },
      { question: "What general rule of thumb avoids the \"general route matches before specific route\" bug?", answer: "Register specific, literal routes before general, parameterized ones that could match the same requests." },
    ],
    prerequisites: ["servers-and-web-frameworks"],
    relatedTopics: ["servers-and-web-frameworks", "middleware", "request-response-lifecycle"],
    keywords: ["routing", "route parameters", "http methods", "endpoints"],
  },
  {
    id: "middleware",
    title: "Middleware",
    level: "beginner",
    description: "Small functions that run before a request reaches its route handler. Each one can inspect, change or stop the request.",
    explanation: `
Some work must happen on almost every request, whatever the route:
logging, checking the user is logged in, parsing the raw body. Repeating
it in every handler is tedious and error-prone.

**Middleware** are functions that sit between the request and its route
handler. Each can inspect the request, do some work, then pass control
to the next function or stop the chain (say, rejecting an
unauthenticated request before it reaches the route).
    `.trim(),
    analogy:
      "Airport security between the entrance and your gate: one checkpoint checks your ticket, another scans your bag, another checks your ID. Each waves you on or stops you. The route handler is the gate; middleware is everything you pass through to reach it.",
    examples: [
      {
        title: "A simple logging middleware",
        code: `function logger(req, res, next) {
  console.log(\`\${req.method} \${req.url}\`);
  next(); // pass control to the next function in line
}

app.use(logger);

app.get("/users", (req, res) => {
  res.json(allUsers);
});`,
        explanation: "logger runs before every route in this app, because it's registered with app.use() instead of tied to one path.",
        walkthrough: [
          { code: "function logger(req, res, next) {", explanation: "Middleware receives req and res, like a route handler, plus a third argument: next." },
          { code: "console.log(`${req.method} ${req.url}`);", explanation: "Does its one job (recording the request) without knowing what happens after it." },
          { code: "next();", explanation: "Hands control to the next function in the chain. Without this line, the request hangs forever." },
        ],
      },
      {
        title: "Middleware that can stop the chain",
        code: `function requireAuth(req, res, next) {
  if (!req.headers.authorization) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  next();
}

app.get("/orders", requireAuth, (req, res) => {
  res.json(getOrdersFor(req.user));
});`,
        explanation: "requireAuth is attached to this one route only. If the check fails, it sends a response and never calls next(), so the route handler never runs.",
      },
    ],
    howItWorks: `
Middleware runs in registration order, forming a chain. Each function
receives \`(req, res, next)\`: the same request and response as a route
handler, plus a \`next\` function.

\`next()\` moves on to the next middleware, or to the matching route
handler at the end of the chain. *Not* calling it (say, because you
called \`res.send()\`) stops the chain; nothing after it runs for that
request.
    `.trim(),
    diagram: `
Request
   │
   ▼
[logger]  → calls next()
   │
   ▼
[requireAuth]  → calls next() OR sends 401 and stops
   │
   ▼
[route handler]  → sends the final response
    `.trim(),
    whyItExists: `
Middleware lets you write cross-cutting behavior once (logging, auth
checks, body parsing, response compression) and apply it to many routes
instead of copy-pasting it into every handler.
    `.trim(),
    whenToUse: `
Use middleware for anything that should happen the same way across many
routes: auth checks, request logging, parsing JSON bodies, or rejecting
malformed requests before they reach your business logic.
    `.trim(),
    whenNotToUse: `
Logic specific to one route, and unlikely to be reused, is usually
simpler to write inside that route's handler.
    `.trim(),
    commonMistakes: [
      "Forgetting to call `next()`, which leaves the request hanging with no response.",
      "Calling `next()` *after* sending a response, which causes confusing \"headers already sent\" errors.",
      "Registering middleware in the wrong order, such as putting a route before the auth middleware meant to protect it.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a middleware function that logs the current timestamp for every request." },
      { difficulty: "Medium", prompt: "Write a middleware function that rejects any request missing an `x-api-key` header with a 401 response." },
      { difficulty: "Hard", prompt: "Explain what happens if a middleware function neither calls `next()` nor sends a response, and why that's a bug." },
    ],
    interviewQuestions: [
      { question: "What is middleware in a web framework?", answer: "A function that runs between an incoming request and its route handler. It can inspect, change, or stop the request before it continues down the chain." },
      { question: "What does calling `next()` do?", answer: "It passes control to the next middleware in the chain, or to the matching route handler if none are left." },
      { question: "What three parameters does an Express middleware function typically receive, and what is each one for?", answer: "`req` (the incoming request, to read), `res` (the outgoing response, to write or send), and `next` (a function that hands control to whatever comes next in the chain)." },
      { question: "What happens to a request if a middleware function never calls `next()` and never sends a response?", answer: "It hangs. Nothing later in the chain runs, and with no response sent, the client waits until it times out." },
      { question: "What's the difference between middleware registered with `app.use(middleware)` and middleware attached to just one route, like `app.get(\"/orders\", requireAuth, handler)`?", answer: "`app.use(middleware)` runs for every request that reaches it, whatever the path. Middleware passed as an extra argument to a route only runs for that route." },
      { question: "A developer registers `app.get(\"/admin\", handler)` before the `requireAuth` middleware meant to protect it. What's the consequence?", answer: "`requireAuth` never runs for `/admin`, because the route already matched, ran and responded. The protection is bypassed completely." },
      { question: "Can a middleware function modify the `req` object before passing it on? Give an example of why that's useful.", answer: "Yes. Middleware can attach properties to `req` for later code. For example, `requireAuth` can set `req.user` after checking credentials, so the handler can use `req.user` without re-checking." },
      { question: "With middleware order `[express.json(), logger, requireAuth, routeHandler]`, why must `express.json()` run before anything that reads `req.body`?", answer: "`req.body` doesn't exist until something reads and parses the raw body. `express.json()` does that, so anything using `req.body`, including `requireAuth` or the handler, must run after it." },
    ],
    prerequisites: ["routing"],
    relatedTopics: ["routing", "request-response-lifecycle", "error-handling-apis"],
    keywords: ["middleware", "next()", "request chain", "app.use"],
  },
  {
    id: "request-response-lifecycle",
    title: "Request/Response Lifecycle",
    level: "beginner",
    description: "The full journey of a request, from arriving at your server to the response being sent back.",
    explanation: `
Every backend interaction has the same shape: something asks (a
**request**) and the server answers (a **response**). In between, steps
happen in a predictable order.

That sequence is the **request/response lifecycle**. Knowing it tells
you where logging and auth checks belong, and why a response sometimes
never arrives.
    `.trim(),
    analogy:
      "A drive-through: your car pulls up (a request arrives), you pass the ordering speaker and payment window (middleware), your order reaches the kitchen (the route handler), the food is made (business logic runs), and it's handed to you at the pickup window (the response is sent). If any step fails, you never reach the end.",
    examples: [
      {
        title: "Tracing one request through the whole lifecycle",
        code: `app.use(express.json());          // 1. parse the request body
app.use(logger);                  // 2. log the request

app.get("/products/:id", (req, res) => {  // 3. matched route runs
  const product = findProduct(req.params.id); // 4. business logic
  if (!product) {
    return res.status(404).json({ error: "Not found" }); // 5a. response
  }
  res.json(product);             // 5b. response
});`,
        explanation: "Every request to this server goes through the same numbered stages, whatever the data.",
        walkthrough: [
          { code: "app.use(express.json());", explanation: "Stage 1: the raw body arrives as bytes and is parsed into a JavaScript object before anything else uses it." },
          { code: "app.use(logger);", explanation: "Stage 2: cross-cutting middleware runs; here it just records the request." },
          { code: 'app.get("/products/:id", (req, res) => {', explanation: "Stage 3: the framework matched this request to one route handler by method and path." },
          { code: "const product = findProduct(req.params.id);", explanation: "Stage 4: the business logic, the reason this endpoint exists, runs here." },
          { code: "res.json(product);", explanation: "Stage 5: a response is built and sent, ending the lifecycle for this request." },
        ],
      },
      {
        title: "A request that ends early",
        code: `app.use((req, res, next) => {
  if (isBlocked(req.ip)) {
    return res.status(403).send("Forbidden"); // lifecycle ends here
  }
  next();
});

app.get("/data", (req, res) => {
  res.json(getData()); // never reached for blocked IPs
});`,
        explanation: "The lifecycle doesn't always reach the route handler. Any middleware can send a response and end it early.",
      },
    ],
    howItWorks: `
A request usually goes through these steps:

- It arrives at the server.
- The framework parses headers and the body.
- Global middleware runs, in order.
- The framework matches a route by method and path.
- Route-specific middleware runs.
- The route handler runs the app logic, often with a database call.
- A response is built with a status code, headers and a body.
- The response is sent back over the network, closing the request.

Once a response is sent, nothing more can be sent for that request.
    `.trim(),
    diagram: `
Client
  │  request
  ▼
[Parsing] → [Global middleware] → [Route matching]
                                        │
                                        ▼
                              [Route-specific middleware]
                                        │
                                        ▼
                                 [Route handler]
                                        │
                                        ▼
                                 [Build response]
                                        │
                                        ▼
Client ◄──────────────── response ─────┘
    `.trim(),
    whyItExists: `
A fixed lifecycle gives every developer a shared picture of where each
piece of code runs relative to the rest. That's essential for debugging
(why was this request never logged?) and for deciding where new logic
belongs.
    `.trim(),
    whenToUse: `
Use it when deciding where new logic belongs (global middleware, one
route, or inside the handler) or when debugging an unexpected request.
    `.trim(),
    whenNotToUse: `
You don't "use" the lifecycle; every request already runs through it.
It applies to any HTTP backend, though a very different system (a raw
TCP server with no framework) may be structured differently.
    `.trim(),
    commonMistakes: [
      "Sending a second response after one was already sent, which causes a runtime error.",
      "Not noticing that earlier middleware or a handler already ended the lifecycle, so later code never runs.",
      "Putting expensive, request-specific work in global middleware, so it runs on every request, even ones that don't need it.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List, in order, the stages a GET request goes through in an Express app with one logging middleware and one route." },
      { difficulty: "Medium", prompt: "Write a small Express app where middleware blocks requests without a specific header. Trace what happens to a blocked request and an allowed one." },
      { difficulty: "Hard", prompt: "Explain what error you'd expect if a route handler calls `res.json()` twice for the same request, and why." },
    ],
    interviewQuestions: [
      { question: "What is the request/response lifecycle?", answer: "The ordered steps a request goes through from arriving at a server to a response being sent: parsing, middleware, routing, the handler, and the final response." },
      { question: "Can the lifecycle end before reaching the route handler?", answer: "Yes. Any middleware can send a response itself and not call `next()`, ending the lifecycle early." },
      { question: "What happens if code tries to send a response after one has already been sent for the same request?", answer: "It typically causes a runtime error, since a single request can only be answered with one response." },
      { question: "List, in order, the main stages a request passes through in a typical Express app, from arrival to response.", answer: "Arrival, parsing (headers and body), global middleware, route matching, route-specific middleware, the route handler running the app logic, building the response (status, headers, body), and sending it back over the network." },
      { question: "Why does body-parsing like `express.json()` need to run before any middleware or handler that reads `req.body`?", answer: "`req.body` only exists after something reads and parses the raw bytes. Anything registered before the parser sees `req.body` as undefined." },
      { question: "Why is understanding the lifecycle useful for debugging \"why did this request never get logged\"?", answer: "If logging middleware comes after something that can short-circuit the request (an early auth check or blocklist), rejected requests never reach the logger. Knowing the fixed order tells you exactly which stages a request passed through." },
      { question: "Give an example where a request not reaching the route handler is the intended, correct behavior.", answer: "Middleware rejecting an unauthenticated request with a 401 before a protected route. Ending early is the desired outcome here, not a bug." },
      { question: "Why does the lifecycle model apply to essentially every HTTP-based backend, regardless of framework or language?", answer: "HTTP is request in, response out. Any server built on it, in any language or framework, must receive a request, process it, and send exactly one response. Middleware and routing are details layered on that shape." },
    ],
    prerequisites: ["middleware"],
    relatedTopics: ["routing", "middleware", "error-handling-apis"],
    keywords: ["request lifecycle", "response cycle", "http flow"],
  },
  {
    id: "nodejs-runtime",
    title: "How Node.js Works",
    level: "beginner",
    description: "The runtime that lets JavaScript run outside a browser, and the single-threaded, event-driven model behind it.",
    explanation: `
JavaScript was built to run in a browser, reacting to clicks and typing.
**Node.js** is a runtime that lets it run elsewhere, such as a server
handling HTTP requests. It pairs Chrome's **V8** engine (which turns
JavaScript into fast machine instructions) with features a browser
lacks, like reading files and opening network connections.

The surprise: Node runs your JavaScript on a **single thread**, one line
at a time. It stays fast because most backend work (reading files,
querying databases, waiting on the network) is *waiting*, not computing.
Node hands the waiting off, does other work, and returns to your code
when the result is ready.

That loop (run code, hand off anything that waits, run whatever is ready
next) is the **event loop**.
    `.trim(),
    analogy:
      "Node.js is one waiter serving a whole restaurant. Instead of standing at one table until the kitchen finishes, the waiter takes the order, moves to the next table, and returns when each dish is ready. One waiter serves far more tables this way, as long as no single task (arguing with a customer for twenty minutes) hogs their attention.",
    examples: [
      {
        title: "Blocking vs. non-blocking file reads",
        code: `const fs = require("fs");

// Blocking: nothing else runs until this finishes
const data = fs.readFileSync("large-file.txt");
console.log("done reading");

// Non-blocking: Node moves on immediately, and runs
// this callback later, once the file is ready
fs.readFile("large-file.txt", (err, data) => {
  console.log("done reading");
});
console.log("this logs first, before the read finishes");`,
        explanation: "The sync version freezes the single thread until the disk read finishes. The async version hands the read off, keeps running other code, and returns when the result is ready.",
        walkthrough: [
          { code: "fs.readFileSync(...)", explanation: "Blocks: the whole process waits here and can do nothing else until the file is read." },
          { code: "fs.readFile(..., callback)", explanation: "Starts the read and returns at once, so the rest of the program continues." },
          { code: '"this logs first..."', explanation: "Shows the non-blocking call didn't wait: the next line runs before the callback." },
        ],
      },
      {
        title: "Why this matters for a server",
        code: `app.get("/report", (req, res) => {
  // While this database query is pending, Node is
  // free to handle other incoming requests on the
  // same single thread.
  db.query("SELECT * FROM big_table", (err, rows) => {
    res.json(rows);
  });
});`,
        explanation: "A slow query for one user doesn't stop the server answering other users meanwhile. The thread isn't idle waiting for it.",
      },
    ],
    howItWorks: `
Node runs your JavaScript on one main thread. When your code does
something that waits (reading a file, querying a database, making an
HTTP request), Node hands the work to the operating system or to a
background thread pool called *libuv*, and keeps running the next
JavaScript.

When the background work finishes, its callback (or promise) goes into a
queue. The **event loop** keeps checking "is the main thread free, and
is a finished callback waiting?" and runs the callback when both are
true.

That's how one Node process can have thousands of queries or file reads
"in flight" at once while running one line of your JavaScript at any
instant.
    `.trim(),
    diagram: `
 Your code            Background (libuv / OS)
 ─────────            ───────────────────────
 fs.readFile() ──────▶  reading disk...
    │
    ▼
 (keeps running
  other requests)
                        disk read finishes
                              │
                              ▼
 callback queued ◀────────────
    │
    ▼
 event loop runs it
 once the thread is free
    `.trim(),
    whyItExists: `
Older server designs gave each connection its own thread. That works
but gets expensive: thousands of connections mean thousands of threads,
each with memory and scheduling overhead. Node handles huge numbers of
*I/O-bound* connections (network and disk work, not heavy computation)
on one thread by never letting it sit idle.
    `.trim(),
    whenToUse: `
Node fits backends that mostly wait on I/O: REST APIs, real-time apps
(chat, live dashboards), and services that mostly move data between a
client and a database or another service.
    `.trim(),
    whenNotToUse: `
CPU-heavy work (image or video processing, large in-memory computation,
hashing huge payloads) occupies the single thread and blocks everything
else. Offload it to worker threads, a separate service, or a language
built for multi-threaded computation.
    `.trim(),
    commonMistakes: [
      "Running a long, synchronous, CPU-heavy loop in a request handler, which freezes the server for every other user until it ends.",
      "Assuming Node is multi-threaded because it handles many requests at once. Only the waiting happens concurrently, not your JavaScript.",
      "Using a sync file method (like `readFileSync`) in a production request handler, blocking every other request while it runs.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Explain in one sentence why fs.readFile lets other code run sooner than fs.readFileSync." },
      { difficulty: "Medium", prompt: "Write a snippet with three console.log calls (one before, one inside a setTimeout callback, one after) and predict the order they print." },
      { difficulty: "Hard", prompt: "Explain why one expensive synchronous loop (like sorting a huge array) in a request handler slows responses for every other concurrent user, even though Node handles many requests." },
    ],
    interviewQuestions: [
      { question: "Is Node.js single-threaded or multi-threaded?", answer: "Your JavaScript runs on one main thread, but Node hands I/O work (file access, network calls) to the operating system or a background thread pool, so it can handle many things concurrently." },
      { question: "What is the event loop?", answer: "The mechanism that keeps checking whether the main thread is free and whether background work has finished, and runs the matching callback when both are true." },
      { question: "Why is a CPU-heavy operation bad for Node.js performance?", answer: "It occupies the single main thread, so nothing else (including other users' responses) runs until it finishes. I/O work, by contrast, is handed off while it waits." },
      { question: "What is V8, and what job does it do inside Node.js?", answer: "V8 is Chrome's JavaScript engine. In Node it parses and runs your JavaScript as fast machine instructions. Node pairs it with APIs a browser doesn't need, like filesystem and networking." },
      { question: "What does libuv do, and why does Node need it if JavaScript runs on a single thread?", answer: "libuv provides Node's event loop and a thread pool for work the OS can't do asynchronously on its own (like some filesystem calls). Node hands waiting work to it without blocking the JavaScript thread, and it reports back when the work is done." },
      { question: "Between `fs.readFileSync(...)` followed by a `console.log`, and `fs.readFile(..., callback)` followed by the same `console.log`, which logs first relative to the file finishing?", answer: "With `readFileSync`, the log runs only after the whole file is read, because the call blocks. With `readFile`, the log runs immediately, before the read finishes, because the call returns right away and the callback runs later." },
      { question: "Why doesn't a slow database query for one user necessarily block the server from responding to other users at the same time?", answer: "The query is handed to the database (and the background/OS layer waiting on it), not run on Node's main thread. The thread stays free for other requests while it waits." },
      { question: "Why is it misleading to say \"Node.js is multi-threaded because it can handle many requests concurrently\"?", answer: "The concurrency comes from handing I/O waiting elsewhere, not from running your JavaScript on several threads. Your code still runs one line at a time; only the waiting happens in parallel." },
    ],
    prerequisites: ["servers-and-web-frameworks"],
    relatedTopics: ["servers-and-web-frameworks", "request-response-lifecycle", "background-jobs"],
    keywords: ["Node.js", "event loop", "non-blocking I/O", "V8", "single-threaded", "libuv", "runtime"],
  },
  {
    id: "project-structure",
    title: "Backend Project Structure",
    level: "beginner",
    description: "The folder layout that keeps routes, business logic and data access apart as a backend grows.",
    explanation: `
A backend with two or three routes fits in one file. Add validation,
error handling, a database and a dozen endpoints, and it grows to
hundreds of lines mixing three concerns: parsing HTTP requests, deciding
what should happen, and talking to the database.

**Project structure** gives each concern its own folder, so every piece
of code has one job and a predictable home. A common layout:

- \`routes/\`: which URLs exist.
- \`controllers/\`: turn a request into a plain function call and a response.
- \`services/\`: the business logic.
- \`models/\`: talking to the database.
    `.trim(),
    analogy:
      "A restaurant: the host (routes) seats each guest, the server (controller) takes the order and carries it back, the chef (service) cooks from the recipe, and the pantry (model) holds the ingredients. One person could do it all, but split roles let the kitchen serve more than a few tables without chaos.",
    examples: [
      {
        title: "Before: everything in one file",
        code: `// server.js — every concern tangled together
app.post("/users", async (req, res) => {
  if (!req.body.email || !req.body.email.includes("@")) {
    return res.status(400).json({ error: "invalid email" });
  }
  const existing = await db.query("SELECT * FROM users WHERE email = $1", [req.body.email]);
  if (existing.rows.length > 0) {
    return res.status(409).json({ error: "email taken" });
  }
  const result = await db.query(
    "INSERT INTO users (email) VALUES ($1) RETURNING *",
    [req.body.email]
  );
  res.status(201).json(result.rows[0]);
});`,
        explanation: "Validation, business rules and raw SQL are crammed into the route. Fine for one endpoint, unmanageable for fifty.",
      },
      {
        title: "After: split across layers",
        code: `// routes/users.js
router.post("/users", usersController.create);

// controllers/usersController.js
async function create(req, res) {
  const user = await usersService.createUser(req.body.email);
  res.status(201).json(user);
}

// services/usersService.js
async function createUser(email) {
  if (!email.includes("@")) throw new ValidationError("invalid email");
  if (await usersModel.findByEmail(email)) throw new ConflictError("email taken");
  return usersModel.insert(email);
}

// models/usersModel.js
function findByEmail(email) {
  return db.query("SELECT * FROM users WHERE email = $1", [email]);
}`,
        explanation: "Each file has one job. The route maps a URL to a controller, the controller only translates HTTP in and out, the service holds the rule ('emails must be unique'), and the model is the only place that knows SQL.",
        walkthrough: [
          { code: "routes/users.js", explanation: "Declares which URL and method trigger this behavior and hands off at once. No logic here." },
          { code: "controllers/usersController.js", explanation: "Reads what it needs from the request, calls the service, and shapes the HTTP response. No business rules or SQL." },
          { code: "services/usersService.js", explanation: "Makes the decisions ('is this email valid and unique?'). Reusable anywhere, not tied to HTTP." },
          { code: "models/usersModel.js", explanation: "The only file that knows how a user is stored. If you swapped databases, only this layer would change." },
        ],
      },
      {
        title: "The full folder tree, and how it actually gets run",
        code: `my-api/
├── package.json          # scripts.dev = "node src/server.js"
├── src/
│   ├── server.js          # entry point: starts the app, calls app.listen()
│   ├── app.js             # creates the Express app, wires up middleware + routes
│   ├── routes/
│   │   └── users.js
│   ├── controllers/
│   │   └── usersController.js
│   ├── services/
│   │   └── usersService.js
│   ├── models/
│   │   └── usersModel.js
│   └── config/
│       └── db.js          # database connection setup
└── .env                   # DATABASE_URL, PORT, etc.

# Run it with:
$ npm run dev`,
        explanation: "server.js is the one file that runs; everything else (app.js and the folders below) is code it requires, directly or indirectly. npm run dev is a package.json shortcut for node src/server.js, so nobody has to remember the entry-file path.",
      },
    ],
    howItWorks: `
A request flows down the layers and the response flows back up. The
route matches a URL to a controller. The controller takes what it needs
from the request and calls a service. The service applies business rules
and calls a model for data. Only the model knows how data is stored.

Each layer talks only to the one directly below it, so you can change
one layer (swap databases) without rewriting the others.
    `.trim(),
    diagram: `
Route  →  Controller  →  Service  →  Model  →  Database
(URL)     (HTTP in/out)  (business    (data
                          rules)       access)
    `.trim(),
    whyItExists: `
Without structure, HTTP handling, business rules and database queries
get tangled in the same functions. The code becomes:

- Hard to test: you can't test a rule without faking a whole HTTP request.
- Hard to change: a database swap touches every route.
- Hard to navigate: there's no predictable place for each kind of logic.
    `.trim(),
    whenToUse: `
Use a layered structure once a project has more than a handful of
endpoints, or once the same logic (like "is this email taken?") is needed
in more than one place.
    `.trim(),
    whenNotToUse: `
For a tiny prototype, quick script, or two or three endpoints, four
folders are pure overhead. One tidy file is easier to follow than five
nearly empty ones. Add structure when you feel the pain, not before.
    `.trim(),
    commonMistakes: [
      "Putting raw database queries in route handlers or controllers, defeating the point of a data-access layer.",
      "Letting controllers grow their own business logic instead of using a service, so the same rule is duplicated across controllers.",
      "Using the full layered structure for a two-endpoint prototype, adding indirection before there's real complexity.",
      "Not knowing which file is the entry point, and guessing how to start the app instead of checking package.json's scripts.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Which layer (route, controller, service or model) should hold a function that checks whether a discount code has expired? Why?" },
      { difficulty: "Medium", prompt: "Take a route handler that queries a database and formats a JSON response, and split it into a controller and a model function." },
      { difficulty: "Hard", prompt: "Explain the trade-off between a full layered structure and a single file for a 3-endpoint prototype, and describe the signal that it's time to split it up." },
    ],
    interviewQuestions: [
      { question: "Why split a backend project into routes, controllers, services, and models instead of one file?", answer: "To separate concerns: each layer has one job and a predictable place, so the code is easier to test, change and navigate as it grows." },
      { question: "What's the difference between a controller and a service?", answer: "A controller turns an HTTP request into a plain function call and shapes the response. A service holds the business logic, independent of HTTP." },
      { question: "How does a command like `npm run dev` know which file to actually run?", answer: "It's a shortcut in the `scripts` section of `package.json` that points at the real entry file: the one that calls `app.listen()` and starts the server." },
      { question: "Which single layer should be the only one that knows actual SQL or database queries directly, and why does that matter?", answer: "The model layer. With database access in one layer, a change in storage or queries only touches that layer, instead of scattered queries across routes, controllers and services." },
      { question: "Why is it bad practice for the same business rule, like \"email must be unique,\" to be duplicated inside multiple controllers?", answer: "When the rule changes or gets a bug fix, every copy must be found and updated. Missing one makes endpoints that should enforce the same rule behave differently." },
      { question: "What does it mean for each layer to \"only talk to the one directly below it,\" and why does that make swapping a layer out easier?", answer: "Routes only call controllers, controllers only call services, services only call models; no layer skips a level. So replacing one layer (changing databases in the model) doesn't ripple upward, because the layers above depend only on its interface, not its internals." },
      { question: "What's the difference between `server.js` and `app.js` in the example project structure?", answer: "`app.js` creates the Express app and wires up middleware and routes. `server.js` is the entry point that imports `app.js` and calls `app.listen()`. Keeping them apart lets you import and test the app without starting a live server." },
      { question: "A service throws an error because a requested resource doesn't exist. Whose job is it to turn that into an HTTP 404 — the service or the controller?", answer: "The controller's. The service shouldn't know about HTTP status codes, since it should be reusable outside HTTP. The controller translates a business outcome (\"not found\") into the right HTTP response." },
    ],
    prerequisites: ["routing", "middleware"],
    relatedTopics: ["routing", "middleware", "dependency-injection", "npm-and-packages"],
    keywords: ["project structure", "MVC", "layered architecture", "separation of concerns", "controllers", "services", "models"],
  },
  {
    id: "npm-and-packages",
    title: "npm & Package Management",
    level: "beginner",
    description: "How Node.js projects declare, install and lock their dependencies with npm and package.json.",
    explanation: `
Almost no backend is written from scratch. A project uses a web
framework, a database driver, a validation library, and dozens of
packages those depend on. **npm** (Node Package Manager) installs and
manages all of it.

Every Node project has a \`package.json\` listing:

- Its name.
- **dependencies**: code needed in production, like a web framework.
- **devDependencies**: tools needed only while developing, like a test runner.
- \`scripts\`: shortcuts like \`npm run dev\`.

\`npm install\` reads that file and downloads everything listed (plus what
*those* packages depend on) into a \`node_modules\` folder.
    `.trim(),
    analogy:
      "package.json is the shopping list: 'this framework, this validator, and this test tool only while building.' node_modules is the pantry stocked from that list. The lock file is the receipt, recording the exact brand and size of everything, so the next trip buys the same items.",
    examples: [
      {
        title: "A minimal package.json",
        code: `{
  "name": "my-api",
  "version": "1.0.0",
  "scripts": {
    "dev": "node server.js",
    "test": "jest"
  },
  "dependencies": {
    "express": "^4.19.0",
    "pg": "^8.11.0"
  },
  "devDependencies": {
    "jest": "^29.7.0"
  }
}`,
        explanation: "express and pg are needed to run the app in production. jest is only used for development and testing, so it's kept separate.",
        walkthrough: [
          { code: '"scripts": { "dev": "node server.js" }', explanation: "Defines a shortcut: npm run dev is the same as typing node server.js." },
          { code: '"dependencies": { "express": "^4.19.0" }', explanation: "The ^ lets npm install newer compatible versions (any 4.x.x), never a breaking major version." },
          { code: '"devDependencies": { "jest": "^29.7.0" }', explanation: "Installed locally for development, but skipped when installing only production dependencies for deployment." },
        ],
      },
      {
        title: "Common npm commands",
        code: `npm install              # install everything listed in package.json
npm install express      # add express as a dependency
npm install -D jest      # add jest as a devDependency
npm run dev              # run the "dev" script
npx some-cli-tool        # run a package's command without installing it globally`,
        explanation: "npm install with no arguments sets up a project you just cloned. With a package name, it adds that package and updates package.json for you.",
      },
    ],
    howItWorks: `
\`npm install <package>\` looks up the package (and every package *it*
depends on) in the public npm registry, downloads them into
\`node_modules\`, and adds an entry to \`package.json\`.

It also writes the exact resolved version of every package, direct and
transitive, into \`package-lock.json\`, which makes installs
reproducible. Without it, two developers running \`npm install\` weeks
apart could get different versions of the same "^4.19.0" dependency as
new compatible releases come out.
    `.trim(),
    whyItExists: `
Before package managers, reusing code meant downloading and copying
files by hand, with no easy way to track versions or get updates. npm
standardizes declaring what a project needs, finding packages, and
installing everything (transitive dependencies included) reproducibly.
    `.trim(),
    whenToUse: `
Every real Node.js project uses npm. Even with one dependency,
package.json documents what the project needs and scripts standardize
how to run it.
    `.trim(),
    whenNotToUse: `
The real question is when to skip a dependency. A package for something
trivial you could write in a few lines (checking if a number is even) is
one more thing to update and trust, for little gain.
    `.trim(),
    commonMistakes: [
      "Committing node_modules to git instead of adding it to .gitignore and letting npm install rebuild it from package.json.",
      "Hand-editing package-lock.json, which npm manages and expects to match actual installs.",
      "Installing a test or build tool as a regular dependency instead of a devDependency, bloating what ships to production.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Explain the difference between dependencies and devDependencies in package.json." },
      { difficulty: "Medium", prompt: "A package.json has express under dependencies and jest under devDependencies. Name the command that installs only what's needed to run the app in production." },
      { difficulty: "Hard", prompt: "Explain how two developers without a package-lock.json could get different versions of the same dependency, and how committing that file prevents it." },
    ],
    interviewQuestions: [
      { question: "What is package.json?", answer: "A file describing a Node.js project: its name, dependencies and devDependencies, and shortcut commands under scripts." },
      { question: "What's the difference between dependencies and devDependencies?", answer: "dependencies are needed for the app to run in production; devDependencies are only needed while developing, like test runners or build tools." },
      { question: "What is package-lock.json for?", answer: "It records the exact resolved version of every installed package, direct and transitive, so future installs are reproducible instead of drifting as new compatible versions come out." },
      { question: "Why shouldn't `node_modules` be committed to version control, given that `npm install` can regenerate it?", answer: "It can be fully rebuilt from `package.json` (and `package-lock.json`) on any machine. Committing it bloats the repo with a huge derived folder that adds no information." },
      { question: "What does the caret (`^`) in `\"express\": \"^4.19.0\"` allow npm to install, and what does it forbid?", answer: "It allows any backward-compatible version under semantic versioning: any `4.x.x` at or above `4.19.0`. It forbids a new major version like `5.0.0`, which may have breaking changes." },
      { question: "What does `npm install express` do differently from `npm install` with no arguments?", answer: "`npm install` alone installs everything already in package.json. `npm install express` also adds `express` as a new entry under dependencies, then installs it." },
      { question: "What does the `-D` flag do in `npm install -D jest`, and why does it matter which category a package ends up in?", answer: "`-D` installs the package as a devDependency. It matters because production-only installs (for deployment) skip devDependencies, so the wrong category changes what ships." },
      { question: "You clone a teammate's project and run `npm install`, but there's also a `.env` file needed with a `DATABASE_URL`. Why isn't `npm install` alone enough to run the app?", answer: "`npm install` only installs the code dependencies in package.json. Environment config like connection strings is kept out of version control (often in a gitignored `.env`) and must be set up separately." },
    ],
    prerequisites: ["servers-and-web-frameworks"],
    relatedTopics: ["servers-and-web-frameworks", "project-structure", "deployment-and-cicd"],
    keywords: ["npm", "package.json", "package-lock.json", "node_modules", "dependencies", "devDependencies", "semver"],
  },
];
