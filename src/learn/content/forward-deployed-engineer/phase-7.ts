import type { Topic } from "../../types/content";
import { md } from "../ai-engineering/md";

export const phase7Topics: Topic[] = [
  {
    id: "authentication-vs-authorization",
    title: "Authentication vs authorization",
    level: "beginner",
    description: "Phase 7 (Security engineering): authentication proves who you are; authorization decides what you may do.",
    explanation: md(
      "**Authentication** (authn) answers \"who are you?\". The user proves their identity with a password, a one-time code or a token. **Authorization** (authz) answers \"what are you allowed to do?\". It runs after you know who the user is.",
      "- A request with no valid login should get **401 Unauthorized** (really \"unauthenticated\").\n- A logged-in user who lacks permission should get **403 Forbidden**.\n- Check authorization on every request, on the server. Hiding a button in the UI is not security.",
    ),
    analogy: "Showing your ID at the airport is authentication; your boarding pass deciding which plane you can board is authorization.",
    examples: [
      {
        title: "Two separate checks in an Express-style handler",
        language: "javascript",
        code: `function requireLogin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "login required" });
  next();
}

function requireOwner(req, res, next) {
  if (req.user.id !== req.document.ownerId) {
    return res.status(403).json({ error: "not your document" });
  }
  next();
}`,
        explanation: "The first function checks identity (401); the second checks permission (403).",
      },
    ],
    howItWorks: "The client sends credentials once and gets a session cookie or token back. On each later request, the server validates that token (authn), loads the user, then checks the user's roles or ownership against the requested action (authz).",
    whyItExists: "Knowing who someone is does not mean they may do everything. Splitting the two lets you change permissions without changing how people log in.",
    whenToUse: "Always. Every endpoint that returns or changes private data needs both checks.",
    whenNotToUse: "Truly public endpoints (a health check, a public docs page) need neither, but decide that on purpose.",
    commonMistakes: [
      "Checking login but never checking that the record belongs to the user (an IDOR bug).",
      "Doing authorization only in the front end.",
      "Returning 401 when 403 is correct, which confuses clients and monitoring.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List five endpoints of an app you know and mark which need authentication only and which also need authorization." },
      { difficulty: "Medium", prompt: "Write middleware for /documents/:id that returns 401, 403 or 404 correctly using an in-memory array of users and documents." },
    ],
    interviewQuestions: [
      { question: "What is the difference between 401 and 403?", answer: "401 means the caller is not authenticated (missing or bad credentials). 403 means the caller is known but not allowed to do this." },
      { question: "What is an IDOR?", answer: "Insecure direct object reference: the server trusts an id in the URL without checking the user may access that record. The fix is an ownership or permission check on every request." },
    ],
    relatedTopics: ["role-based-access-control", "api-authentication"],
    keywords: ["authn", "authz", "401", "403", "IDOR"],
  },
  {
    id: "role-based-access-control",
    title: "Role-based access control",
    level: "beginner",
    description: "Phase 7 (Security engineering): give permissions to roles, then assign roles to users.",
    explanation: md(
      "**Role-based access control (RBAC)** groups permissions into **roles** such as admin, editor and viewer. Users get roles, and roles carry permissions. You check \"does any of this user's roles allow this action?\".",
      "- Easy to explain to customers and to audit.\n- Adding a person means assigning a role, not editing many permissions.\n- Roles can grow too many (\"role explosion\") when you need fine-grained rules.",
    ),
    analogy: "A school gives teachers a key set and students another; you hand out the set, not individual keys.",
    examples: [
      {
        title: "A role-to-permission table",
        language: "javascript",
        code: `const rolePermissions = {
  admin: ["read", "write", "delete"],
  editor: ["read", "write"],
  viewer: ["read"],
};

function can(user, action) {
  return user.roles.some((role) => rolePermissions[role]?.includes(action));
}

console.log(can({ roles: ["viewer"] }, "write"));
console.log(can({ roles: ["viewer", "editor"] }, "write"));`,
        explanation: "A user can do an action if any of their roles lists it.",
      },
    ],
    howItWorks: "Store roles per user (often per tenant or project). On each request, load the user's roles, look up their permissions, and allow or deny. Deny by default when a role or permission is unknown.",
    whyItExists: "Managing permissions per person does not scale and is easy to get wrong. Roles give a small, understandable set of access levels.",
    whenToUse: "Most business apps with a handful of clearly different user types.",
    whenNotToUse: "When access depends on data, such as owner, department or time of day. Use attribute-based rules for that.",
    commonMistakes: [
      "Checking role names (\"if admin\") all over the code instead of checking a permission in one place.",
      "Creating a new role for every special request until nobody knows what each does.",
      "Defaulting to allow when a role is missing.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Design roles and permissions for a ticketing tool with customers, agents and managers." },
      { difficulty: "Medium", prompt: "Extend the can() function so roles are scoped per project: a user can be editor in project A and viewer in project B." },
    ],
    interviewQuestions: [
      { question: "What is role explosion?", answer: "Too many narrow roles created to handle special cases. It makes access hard to understand and audit; attribute-based rules often replace many roles." },
      { question: "Why check permissions instead of roles in code?", answer: "Permissions describe what an action needs, so you can change which roles have them without touching the code." },
    ],
    relatedTopics: ["attribute-based-access-control", "least-privilege-permissions"],
    keywords: ["RBAC", "roles", "permissions", "access control"],
  },
  {
    id: "attribute-based-access-control",
    title: "Attribute-based access control",
    level: "intermediate",
    description: "Phase 7 (Security engineering): decide access from attributes of the user, the resource and the context.",
    explanation: md(
      "**Attribute-based access control (ABAC)** makes a decision from facts (attributes) about the **user** (department), the **resource** (owner, sensitivity) and the **context** (time, location). A rule looks like \"managers may approve invoices in their own department under 10,000\".",
      "- More flexible than roles.\n- Rules can be hard to read and test, so keep them few and written in one place.",
    ),
    analogy: "A club bouncer who checks your age, your guest-list entry and the time, not just which membership card you hold.",
    examples: [
      {
        title: "A small policy function",
        language: "javascript",
        code: `function canApprove(user, invoice) {
  return (
    user.role === "manager" &&
    user.department === invoice.department &&
    invoice.amount < 10000
  );
}

const manager = { role: "manager", department: "sales" };
console.log(canApprove(manager, { department: "sales", amount: 500 }));
console.log(canApprove(manager, { department: "hr", amount: 500 }));`,
        explanation: "The decision uses attributes of the user and the invoice, not only a role.",
      },
    ],
    howItWorks: "A policy engine (or one function) receives the user, resource, action and context, evaluates the rules, and returns allow or deny. Rules are kept apart from business code so they can be reviewed and changed.",
    whyItExists: "Real customer rules are about data (\"own department\", \"own tenant\"), which roles alone cannot express.",
    whenToUse: "When permission depends on ownership, department, amount, region or similar facts, which is common in customer integrations.",
    whenNotToUse: "For a simple app with three user types, plain roles are easier to maintain.",
    commonMistakes: [
      "Scattering rules across many handlers so no one can see the full policy.",
      "Trusting attributes sent by the client (like department) instead of loading them on the server.",
      "Not testing deny cases.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write three plain-English ABAC rules for a hospital record system." },
      { difficulty: "Medium", prompt: "Implement canApprove with a table of 6 test cases (allow and deny) and make sure all pass." },
    ],
    interviewQuestions: [
      { question: "RBAC or ABAC?", answer: "Use roles for broad access levels and add attribute checks for data-dependent rules. Many systems combine both." },
      { question: "Where should attributes come from?", answer: "From trusted server-side sources such as the database or the verified token, never from user-supplied request fields." },
    ],
    relatedTopics: ["role-based-access-control", "tenant-isolation"],
    keywords: ["ABAC", "policy", "attributes", "authorization"],
  },
  {
    id: "owasp-top-10",
    title: "OWASP Top 10",
    level: "beginner",
    description: "Phase 7 (Security engineering): the community list of the most common web application security risks.",
    explanation: md(
      "The **OWASP Top 10** is a regularly updated list of the most common and serious web app security risks, published by the Open Worldwide Application Security Project. It is a checklist for awareness, not a full standard.",
      "Recurring themes you should know:",
      "- **Broken access control**: users reach data they should not.\n- **Injection**: untrusted input runs as code or queries (SQL, command).\n- **Cryptographic failures** and weak authentication.\n- **Insecure design**, **security misconfiguration** and **vulnerable dependencies**.\n- **Logging and monitoring failures**, and **SSRF**.",
      "The exact ranking changes between editions, so check the current list on owasp.org.",
    ),
    analogy: "A building inspector's list of the most common ways houses fail, used to check every house.",
    examples: [],
    howItWorks: "Use the list as a review checklist. For each category ask: where does our system have this risk, and what control stops it? Then turn the answers into tests, code review items and monitoring.",
    whyItExists: "Most breaches come from the same well-known mistakes. A shared list helps teams and customers speak about them.",
    whenToUse: "During design review, code review and security questionnaires from customers.",
    whenNotToUse: "It is not a full security program. It does not cover business-logic flaws or your own threats, so pair it with threat modeling.",
    commonMistakes: [
      "Treating the list as a pass/fail certificate.",
      "Fixing only the top item and ignoring the others.",
      "Memorizing names without finding the matching code in your own system.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Open the current OWASP Top 10 and write one sentence per item on how it could appear in an API you have built." },
      { difficulty: "Medium", prompt: "Pick one small service, review it against the list and write three concrete fixes with the file that changes." },
    ],
    interviewQuestions: [
      { question: "What is the top web risk category you would check first?", answer: "Broken access control, since a missing permission check exposes data directly and is easy to miss in code review." },
      { question: "How do dependencies relate to the Top 10?", answer: "Using libraries with known vulnerabilities is its own category. Scan dependencies and update them regularly." },
    ],
    relatedTopics: ["sql-injection", "threat-modeling"],
    keywords: ["OWASP", "web security", "checklist", "vulnerabilities"],
  },
  {
    id: "sql-injection",
    title: "SQL injection",
    level: "beginner",
    description: "Phase 7 (Security engineering): untrusted input changes the meaning of a database query; fix it with parameters.",
    explanation: md(
      "**SQL injection** happens when you build a query by gluing user text into the SQL string. An attacker sends text such as `' OR '1'='1` and the database treats it as part of the command, not as data.",
      "The fix is **parameterized queries** (also called prepared statements): the SQL and the values travel separately, so values can never become commands. Escaping by hand and blocklists are not reliable.",
    ),
    analogy: "Writing a note \"give the bearer $10\" where the customer is allowed to add words to your sentence.",
    examples: [
      {
        title: "Unsafe vs safe query (node-postgres style)",
        language: "javascript",
        code: `async function findUserUnsafe(db, email) {
  return db.query("SELECT * FROM users WHERE email = '" + email + "'");
}

async function findUserSafe(db, email) {
  return db.query("SELECT * FROM users WHERE email = $1", [email]);
}`,
        explanation: "The safe version sends email as a value, so it cannot change the query.",
      },
    ],
    howItWorks: "With a parameterized query, the database parses the SQL first and fills in values afterward. Table or column names cannot be parameters, so for those, check against a fixed allow-list.",
    whyItExists: "Early code built SQL as strings. It is simple but unsafe, and the mistake still appears.",
    whenToUse: "Use parameters for every query that includes outside input, always. An ORM does this for you in normal use.",
    whenNotToUse: "There is no case for string-built SQL with user input. Raw ORM escape hatches still need parameters.",
    commonMistakes: [
      "Concatenating values \"just for sorting or column names\" without an allow-list.",
      "Trusting that front-end validation is enough.",
      "Giving the app database user admin rights, which makes an injection far worse.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Find three places in a project that build SQL with string concatenation or template strings, and rewrite them with parameters." },
      { difficulty: "Medium", prompt: "Write a sort endpoint where the ORDER BY column comes from the request and is checked against an allow-list." },
    ],
    interviewQuestions: [
      { question: "How do you prevent SQL injection?", answer: "Use parameterized queries or an ORM, validate input, use a least-privilege database account, and allow-list anything that cannot be a parameter." },
      { question: "Does escaping quotes solve it?", answer: "Not reliably. Parameters are the correct fix because they keep code and data separate." },
    ],
    relatedTopics: ["owasp-top-10", "least-privilege-permissions"],
    keywords: ["SQL injection", "parameterized queries", "prepared statements"],
  },
  {
    id: "cross-site-scripting",
    title: "Cross-site scripting",
    level: "intermediate",
    description: "Phase 7 (Security engineering): attacker-supplied script runs in another user's browser; output encoding stops it.",
    explanation: md(
      "**Cross-site scripting (XSS)** is when a page shows untrusted text as HTML, so an attacker's `<script>` runs in the victim's browser with that site's access. It can steal session data or act as the user.",
      "- **Stored XSS**: the bad text is saved (a comment) and shown to others.\n- **Reflected XSS**: the text comes from a URL and is echoed back.\n- **DOM XSS**: front-end code writes it into the page.",
      "Defence: **encode output** for its context, render user text as text, sanitize HTML you must allow, and add a Content Security Policy (CSP) as a second layer.",
    ),
    analogy: "A guestbook where someone writes instructions that every later reader's assistant carries out.",
    examples: [
      {
        title: "Text vs HTML in the browser",
        language: "javascript",
        code: `const userInput = "<img src=x onerror=alert(1)>";

const safe = document.createElement("p");
safe.textContent = userInput;

const unsafe = document.createElement("p");
unsafe.innerHTML = userInput;

document.body.append(safe, unsafe);`,
        explanation: "textContent shows the string as text; innerHTML would run the attacker's handler.",
      },
    ],
    howItWorks: "The browser cannot tell your HTML from injected HTML. Frameworks such as React escape values by default, so danger appears with raw-HTML features (like dangerouslySetInnerHTML or v-html). If you must render HTML, clean it with a sanitizer such as DOMPurify.",
    whyItExists: "Pages mix data and markup, and a missed encoding step lets data become code.",
    whenToUse: "Think about it whenever you display user, customer or third-party data, including data from an integration.",
    whenNotToUse: "It does not apply to server-to-server JSON that no browser renders, but whoever renders it later must still encode.",
    commonMistakes: [
      "Using innerHTML or raw-HTML features with untrusted text.",
      "Writing your own regex \"sanitizer\" instead of a maintained library.",
      "Storing tokens in places scripts can read when an HttpOnly cookie would do.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Make a tiny page with a comment box and show that textContent is safe while innerHTML runs the payload." },
      { difficulty: "Medium", prompt: "Add DOMPurify so the page allows only bold and italic tags in comments and prove a script tag is removed." },
    ],
    interviewQuestions: [
      { question: "How do you prevent XSS?", answer: "Encode or escape output for its context, avoid raw HTML sinks, sanitize any HTML you allow, and add a CSP as defence in depth." },
      { question: "What does HttpOnly do on a cookie?", answer: "It hides the cookie from JavaScript, so an XSS bug cannot read it directly." },
    ],
    relatedTopics: ["csrf", "owasp-top-10"],
    keywords: ["XSS", "output encoding", "sanitization", "CSP"],
  },
  {
    id: "csrf",
    title: "CSRF",
    level: "intermediate",
    description: "Phase 7 (Security engineering): a malicious site makes your browser send a request using your logged-in cookies.",
    explanation: md(
      "**Cross-site request forgery (CSRF)** tricks a logged-in user's browser into sending a request to a site they trust. Browsers attach cookies automatically, so the server thinks the user did it.",
      "It matters when authentication uses **cookies**. APIs that need an `Authorization` header set by your own code are not exposed in the same way.",
      "Defences: the **SameSite** cookie attribute (Lax or Strict), a **CSRF token** the server checks, checking the `Origin` header, and never changing data on GET requests.",
    ),
    analogy: "Someone slips a payment form in front of you while your bank is already logged in, and signs it with your saved signature.",
    examples: [
      {
        title: "Setting a safer session cookie",
        language: "javascript",
        code: `res.cookie("session", sessionId, {
  httpOnly: true,
  secure: true,
  sameSite: "lax",
});`,
        explanation: "SameSite stops most cross-site requests from carrying the cookie; HttpOnly and Secure protect it further.",
      },
    ],
    howItWorks: "With a CSRF token, the server gives each session a random value, the page sends it back in a header or hidden field, and the server rejects requests where it is missing or wrong. A foreign site cannot read that value.",
    whyItExists: "Browsers send cookies for any request to a site, no matter which page triggered it.",
    whenToUse: "Any app using cookie-based sessions with state-changing requests (POST, PUT, DELETE).",
    whenNotToUse: "Pure token APIs where the client adds a bearer header itself usually do not need CSRF tokens, though SameSite and origin checks are cheap extras.",
    commonMistakes: [
      "Changing data in GET handlers.",
      "Relying on SameSite alone for old browsers or cross-site embeds.",
      "Skipping CSRF checks on JSON endpoints that accept cookies.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List which of your own apps use cookie sessions and which set SameSite on them." },
      { difficulty: "Medium", prompt: "Add a CSRF token check to a small Express app: issue a token per session and reject POSTs without the matching header." },
    ],
    interviewQuestions: [
      { question: "Why is CSRF a cookie problem?", answer: "Browsers add cookies automatically to every request to the site, even those started from another site. Headers added by your own code are not added automatically." },
      { question: "Name two defences.", answer: "SameSite cookies and anti-CSRF tokens. Checking the Origin header is a good addition." },
    ],
    relatedTopics: ["cross-site-scripting", "cors", "headers-cookies-and-sessions"],
    keywords: ["CSRF", "SameSite", "cookies", "token"],
  },
  {
    id: "ssrf",
    title: "SSRF",
    level: "advanced",
    description: "Phase 7 (Security engineering): an attacker makes your server fetch a URL, often one that reaches internal systems.",
    explanation: md(
      "**Server-side request forgery (SSRF)** happens when your server fetches a URL that a user controls (a webhook URL, an image import, a link preview). The attacker points it at internal addresses such as `http://localhost`, a private network host or a cloud metadata endpoint, and reads the answer.",
      "This matters a lot for integration work, where customers give you callback URLs.",
      "Defences: allow-list hosts when possible, block private and loopback IP ranges after DNS resolution, limit protocols to https, disable or re-check redirects, set timeouts, and run the fetcher with no access to internal secrets.",
    ),
    analogy: "A receptionist who will phone any number a visitor writes down, including the internal line to the vault.",
    examples: [
      {
        title: "Reject obviously internal hosts",
        language: "javascript",
        code: `import { lookup } from "node:dns/promises";
import net from "node:net";

function isPrivate(ip) {
  return net.isIPv4(ip) && /^(10\\.|127\\.|192\\.168\\.|169\\.254\\.|172\\.(1[6-9]|2\\d|3[01])\\.)/.test(ip);
}

export async function assertSafeUrl(raw) {
  const url = new URL(raw);
  if (url.protocol !== "https:") throw new Error("https only");
  const { address } = await lookup(url.hostname);
  if (isPrivate(address)) throw new Error("private address blocked");
}`,
        explanation: "A starting point only: it checks IPv4, so a real version also handles IPv6 and rechecks the address at connect time.",
      },
    ],
    howItWorks: "The check must use the resolved IP, not the hostname text, because a name can point to an internal address. Redirects can also lead inside, so check each hop. The strongest defence is network-level: the fetching service cannot reach internal hosts at all.",
    whyItExists: "Servers sit inside trusted networks and can reach things attackers cannot, so a fetch-any-URL feature becomes a door.",
    whenToUse: "Apply these checks to any feature where a user supplies a URL your server calls.",
    whenNotToUse: "If URLs are fixed in your own config and users cannot influence them, simple validation is enough.",
    commonMistakes: [
      "Checking the hostname string instead of the resolved IP.",
      "Following redirects without checking the new target.",
      "Forgetting IPv6 and alternate IP formats.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List three features in a typical integration product that fetch a user-supplied URL." },
      { difficulty: "Medium", prompt: "Extend assertSafeUrl to also block IPv6 loopback and unique-local addresses, and test it with six URLs." },
    ],
    interviewQuestions: [
      { question: "What is SSRF and why is it dangerous in the cloud?", answer: "It makes your server request a URL of the attacker's choice. In the cloud it can reach metadata services that hold credentials, so the impact can be large." },
      { question: "How do you defend against it?", answer: "Allow-list destinations, block private IP ranges using the resolved address, restrict redirects and protocols, and isolate the fetcher on the network." },
    ],
    relatedTopics: ["webhook-architecture", "owasp-top-10"],
    keywords: ["SSRF", "webhooks", "metadata endpoint", "allow-list"],
  },
  {
    id: "cors",
    title: "CORS",
    level: "intermediate",
    description: "Phase 7 (Security engineering): the browser rule that decides which sites may read your API's responses.",
    explanation: md(
      "Browsers use the **same-origin policy**: a page can only read responses from its own origin (scheme + host + port). **Cross-Origin Resource Sharing (CORS)** lets a server say which other origins may read its responses, using headers like `Access-Control-Allow-Origin`.",
      "- CORS is enforced by the **browser**. It does not stop curl or another server from calling your API.\n- It is **not** authentication. Never rely on it to protect data.\n- For some requests the browser first sends a **preflight** `OPTIONS` request to ask permission.",
    ),
    analogy: "A nightclub list: the club (server) names which other clubs' guests (origins) may come in and look around, but it does nothing about people who do not use the front door.",
    examples: [
      {
        title: "Allow-list of origins in Express",
        language: "javascript",
        code: `const allowed = new Set(["https://app.example.com"]);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (allowed.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});`,
        explanation: "Only listed origins get the header; Vary tells caches the answer depends on Origin.",
      },
    ],
    howItWorks: "The browser adds an Origin header. The server replies with an allow header naming that origin (or none). If it does not match, the browser hides the response from the page's JavaScript. Requests with cookies need an exact origin and `Access-Control-Allow-Credentials: true`, never a wildcard.",
    whyItExists: "Without the same-origin policy, any site you visit could read your logged-in data from other sites. CORS is the controlled way to relax it.",
    whenToUse: "When your front end and API live on different origins, or you offer an API to browser clients from other domains.",
    whenNotToUse: "Same-origin apps need no CORS. Do not open it with a wildcard just to \"make the error go away\".",
    commonMistakes: [
      "Reflecting any Origin header back as allowed.",
      "Thinking CORS protects the API from non-browser callers.",
      "Using a wildcard together with credentials (browsers reject it).",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Explain in your own words why a CORS error appears in the browser but the same request works in curl." },
      { difficulty: "Medium", prompt: "Run two tiny servers on different ports, trigger a CORS error from a page, then fix it with an allow-list." },
    ],
    interviewQuestions: [
      { question: "Does CORS protect my API?", answer: "No. It only controls what browsers let page scripts read. Protect the API with authentication and authorization." },
      { question: "What is a preflight request?", answer: "An OPTIONS request the browser sends first for non-simple cross-origin requests, asking whether the real request is allowed." },
    ],
    relatedTopics: ["csrf", "secure-api-design"],
    keywords: ["CORS", "same-origin policy", "preflight", "Origin"],
  },
  {
    id: "secure-api-design",
    title: "Secure API design",
    level: "intermediate",
    description: "Phase 7 (Security engineering): habits that make an API hard to misuse, from validation to limits.",
    explanation: md(
      "A secure API assumes every request is hostile. A short checklist covers most risk:",
      "- **Authenticate** every non-public route and **authorize** each object access.\n- **Validate** input against a schema and reject extras.\n- Return only the fields the caller needs, not whole database rows.\n- Apply **rate limits** and **size limits**.\n- Use HTTPS only, and keep secrets out of URLs and logs.\n- Return errors that help the caller but do not leak internals.",
    ),
    analogy: "A shop counter with a window: customers can ask for specific items, never walk into the stockroom.",
    examples: [
      {
        title: "Validate input and shape the output",
        language: "javascript",
        code: `import { z } from "zod";

const CreateNote = z.object({ title: z.string().min(1).max(100) }).strict();

app.post("/notes", requireLogin, (req, res) => {
  const parsed = CreateNote.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "invalid body" });
  const note = saveNote(req.user.id, parsed.data);
  res.status(201).json({ id: note.id, title: note.title });
});`,
        explanation: "Unknown fields are rejected, and the response lists only chosen fields.",
      },
    ],
    howItWorks: "Defence works in layers: the gateway handles TLS and rate limits, middleware handles authentication, handlers check authorization and validate bodies, and the database account has only the rights it needs.",
    whyItExists: "Every API is a public surface once it is reachable, and customers will connect their own, often untrusted, systems to it.",
    whenToUse: "On every API you build or integrate, from the first endpoint.",
    whenNotToUse: "No exceptions; for private internal tools you may relax limits, but not validation or authorization.",
    commonMistakes: [
      "Returning the whole user record, including internal fields.",
      "Verbose error messages with stack traces or SQL.",
      "Accepting any JSON body and passing it straight to the database (mass assignment).",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Review one endpoint and list every field it returns that the caller does not need." },
      { difficulty: "Medium", prompt: "Add schema validation and a request size limit to a POST endpoint, then show that an extra field is rejected." },
    ],
    interviewQuestions: [
      { question: "What is mass assignment?", answer: "Copying request fields directly into a model, so a caller can set fields like isAdmin. Allow-list the fields you accept." },
      { question: "Why limit request size and rate?", answer: "To stop abuse and accidental overload such as huge bodies or brute-force attempts." },
    ],
    relatedTopics: ["rate-limiting", "request-validation", "owasp-top-10"],
    keywords: ["API security", "validation", "mass assignment", "least data"],
  },
  {
    id: "password-hashing",
    title: "Password hashing",
    level: "beginner",
    description: "Phase 7 (Security engineering): store passwords with a slow, salted hash so a leak does not reveal them.",
    explanation: md(
      "Never store passwords in plain text, or with a fast hash such as MD5 or plain SHA-256. Use a **slow password hash** designed for this: **Argon2id**, **bcrypt** or **scrypt**.",
      "- A **salt** is random data added per password, so equal passwords get different hashes. Good libraries add and store it for you.\n- The **cost** setting makes each guess slow for attackers, who must try millions.\n- Encryption is wrong here: hashing is one-way, so you can only check a guess, never read the password.",
    ),
    analogy: "A shredder that always produces the same confetti for the same paper, so you can check a guess without keeping the original.",
    examples: [
      {
        title: "Hash and verify with bcrypt",
        language: "javascript",
        code: `import bcrypt from "bcrypt";

const hash = await bcrypt.hash("correct horse battery", 12);
console.log(await bcrypt.compare("correct horse battery", hash));
console.log(await bcrypt.compare("wrong guess", hash));`,
        explanation: "The hash includes the salt and cost; compare reads them back and checks the guess.",
      },
    ],
    howItWorks: "At sign-up you hash the password and store only the hash. At login you hash the typed password with the stored salt and cost, then compare. Raise the cost over time as hardware gets faster.",
    whyItExists: "Databases leak. Slow salted hashes keep a leaked table from becoming a list of working passwords.",
    whenToUse: "Any time you store passwords yourself.",
    whenNotToUse: "If you can, avoid storing passwords at all and use SSO or an identity provider. Do not hash API keys the same way if they are high-entropy random strings; a fast hash is fine for those.",
    commonMistakes: [
      "Using MD5, SHA-1 or unsalted SHA-256.",
      "Inventing your own scheme.",
      "Logging passwords or putting them in error messages.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Hash the same password twice with bcrypt and explain why the two hashes differ but both verify." },
      { difficulty: "Medium", prompt: "Time bcrypt at costs 8, 10, 12 and 14 on your machine and choose a cost that takes roughly a quarter of a second." },
    ],
    interviewQuestions: [
      { question: "Why not just SHA-256 the password?", answer: "It is very fast, so attackers can try billions of guesses per second. Password hashes are intentionally slow and salted." },
      { question: "What is a salt for?", answer: "It makes each hash unique, which stops precomputed tables and hides which users share a password." },
    ],
    relatedTopics: ["authentication-vs-authorization", "encryption-at-rest"],
    keywords: ["bcrypt", "Argon2", "salt", "hashing"],
  },
  {
    id: "encryption-at-rest",
    title: "Encryption at rest",
    level: "intermediate",
    description: "Phase 7 (Security engineering): protect stored data (disks, databases, backups) with encryption keys managed separately.",
    explanation: md(
      "**Encryption at rest** means data on disk, in databases, object storage and backups is stored encrypted, so a stolen disk or backup is unreadable without the key.",
      "- Cloud services offer it for volumes, databases and buckets, often with one setting.\n- **Key management** is the hard part. Keep keys in a key management service (KMS), not next to the data.\n- For very sensitive fields you can also encrypt in the application (field-level).",
    ),
    analogy: "Locking valuables in a safe, with the key kept in a different place than the safe.",
    examples: [
      {
        title: "Encrypt a value with AES-256-GCM",
        language: "javascript",
        code: `import { randomBytes, createCipheriv, createDecipheriv } from "node:crypto";

const key = randomBytes(32);

function encrypt(text) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return { iv, data, tag: cipher.getAuthTag() };
}

function decrypt({ iv, data, tag }) {
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
}

console.log(decrypt(encrypt("customer SSN 123")));`,
        explanation: "GCM also detects tampering; in real systems the key lives in a KMS, never in code.",
      },
    ],
    howItWorks: "Usually a data key encrypts the data, and a master key in the KMS encrypts the data key (envelope encryption). Access to the master key is controlled and logged, and keys can be rotated.",
    whyItExists: "Disks, snapshots and backups get lost or copied. Encryption limits the damage and is often required by customer contracts and regulations.",
    whenToUse: "For all production storage, and extra field-level encryption for secrets and highly sensitive personal data.",
    whenNotToUse: "It does not protect against a logged-in attacker or a vulnerable app, since the app decrypts data for them. It adds to access control; it does not replace it.",
    commonMistakes: [
      "Storing the key in the same repo, config or database as the data.",
      "Reusing an IV (nonce) with the same key.",
      "Believing disk encryption protects against SQL injection.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Find where a cloud database or bucket of your choice turns on encryption at rest and what key it uses." },
      { difficulty: "Medium", prompt: "Run the example, then change one byte of data and show decryption fails because of the auth tag." },
    ],
    interviewQuestions: [
      { question: "What threat does encryption at rest address?", answer: "Theft or exposure of storage media, snapshots and backups. It does not stop attacks through the running application." },
      { question: "What is envelope encryption?", answer: "Data is encrypted with a data key, and that key is encrypted with a master key held in a KMS, which makes rotation and access control easier." },
    ],
    relatedTopics: ["encryption-in-transit", "secret-rotation", "secrets-manager"],
    keywords: ["encryption at rest", "KMS", "AES-GCM", "envelope encryption"],
  },
  {
    id: "encryption-in-transit",
    title: "Encryption in transit",
    level: "beginner",
    description: "Phase 7 (Security engineering): encrypt data as it moves between clients, services and databases.",
    explanation: md(
      "**Encryption in transit** protects data while it travels over a network, using **TLS** (the protocol behind HTTPS). Without it, anyone on the path can read or change the traffic.",
      "- Use HTTPS for all public traffic and redirect HTTP to it.\n- Encrypt internal traffic too: service-to-service calls and database connections.\n- Always **verify certificates**. Turning verification off removes most of the protection.\n- HSTS tells browsers to use HTTPS only.",
    ),
    analogy: "Sending a letter in a sealed, tamper-evident envelope instead of a postcard.",
    examples: [
      {
        title: "Require TLS to a database",
        language: "javascript",
        code: `import pg from "pg";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: true },
});`,
        explanation: "rejectUnauthorized keeps certificate checking on. Never set it to false in production.",
      },
    ],
    howItWorks: "In the TLS handshake, the server proves its identity with a certificate, and both sides agree on session keys. Data is then encrypted and checked for tampering.",
    whyItExists: "Networks are shared and untrusted, including Wi-Fi and cloud-internal paths.",
    whenToUse: "For every connection that carries anything non-public, including internal ones.",
    whenNotToUse: "There are very few cases to skip it; local development on one machine is one.",
    commonMistakes: [
      "Disabling certificate verification to silence an error.",
      "Encrypting the public site but not internal or database traffic.",
      "Letting certificates expire with no monitoring.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Use a browser or curl -v to view the certificate and TLS version of a site you use." },
      { difficulty: "Medium", prompt: "Create a self-signed certificate, serve a small HTTPS server with it, and show a client rejects it until you trust that certificate." },
    ],
    interviewQuestions: [
      { question: "Why is turning off certificate verification dangerous?", answer: "The client can no longer tell if it is talking to the real server, so an attacker in the middle can read and change everything." },
      { question: "What does HSTS do?", answer: "It tells browsers to always use HTTPS for a site, which blocks downgrade attacks." },
    ],
    relatedTopics: ["tls-and-certificates", "encryption-at-rest"],
    keywords: ["TLS", "HTTPS", "HSTS", "certificates"],
  },
  {
    id: "secret-rotation",
    title: "Secret rotation",
    level: "intermediate",
    description: "Phase 7 (Security engineering): replace keys, tokens and passwords regularly and without downtime.",
    explanation: md(
      "**Secret rotation** means replacing credentials (API keys, database passwords, signing keys) on a schedule and right away after a leak. It limits how long a stolen secret is useful.",
      "- Store secrets in a secrets manager, not in code or images.\n- Rotate **without downtime**: accept both the old and new secret for a short overlap, move clients over, then retire the old one.\n- Practise it, so a real leak is routine, not a panic.",
    ),
    analogy: "Changing the locks while keeping the old key working for a few days so nobody is locked out.",
    examples: [
      {
        title: "Verify with the current or previous key",
        language: "javascript",
        code: `import { createHmac, timingSafeEqual } from "node:crypto";

const keys = [process.env.SIGNING_KEY_NEW, process.env.SIGNING_KEY_OLD].filter(Boolean);

function sign(key, body) {
  return createHmac("sha256", key).update(body).digest();
}

export function isValid(body, signature) {
  return keys.some((key) => {
    const expected = sign(key, body);
    return expected.length === signature.length && timingSafeEqual(expected, signature);
  });
}`,
        explanation: "During rotation both keys are valid; after clients switch, you remove the old key.",
      },
    ],
    howItWorks: "A rotation has four steps: create the new secret, deploy it so consumers can use it, switch producers over, then revoke the old one. Secrets managers can automate this for supported services.",
    whyItExists: "Secrets leak through logs, laptops and ex-employees. Short-lived credentials shrink the window of damage.",
    whenToUse: "On a regular schedule, when someone with access leaves, and immediately on any suspected exposure.",
    whenNotToUse: "Do not rotate by hand with no overlap plan, because it causes outages. Prefer short-lived tokens where the platform supports them.",
    commonMistakes: [
      "Rotating the secret but forgetting a service that still uses the old one.",
      "Leaving old keys valid forever.",
      "Committing a secret to git and only deleting the file; the key must be revoked.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List every secret your favourite project uses and where each is stored." },
      { difficulty: "Medium", prompt: "Run the example with two keys, show both verify, then remove the old key and show old signatures fail." },
    ],
    interviewQuestions: [
      { question: "How do you rotate a secret with no downtime?", answer: "Support two valid secrets during an overlap, move all clients to the new one, then revoke the old one." },
      { question: "A key was committed to git. What now?", answer: "Revoke and replace it first, because history keeps it. Then remove it from the repo and check logs for misuse." },
    ],
    relatedTopics: ["secrets-manager", "credential-management", "webhook-signature-verification"],
    keywords: ["rotation", "secrets", "overlap", "revocation"],
  },
  {
    id: "tenant-isolation",
    title: "Tenant isolation",
    level: "advanced",
    description: "Phase 7 (Security engineering): make sure one customer can never see or change another customer's data.",
    explanation: md(
      "In a **multi-tenant** system many customers share the same app. **Tenant isolation** guarantees each tenant only touches its own data. A leak between tenants is among the worst failures a B2B product can have.",
      "- Put a **tenant id** on every row and filter by it on every query.\n- Take the tenant id from the verified session, never from the request body.\n- Stronger options: a schema or database per tenant, or database **row-level security** (RLS) so the database enforces the filter.",
    ),
    analogy: "An apartment building: shared walls and plumbing, but every door has its own lock.",
    examples: [
      {
        title: "Row-level security in PostgreSQL",
        language: "sql",
        code: `ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON invoices
  USING (tenant_id = current_setting('app.tenant_id')::uuid);

SET app.tenant_id = '11111111-1111-1111-1111-111111111111';
SELECT * FROM invoices;`,
        explanation: "After the setting is applied, the database returns only that tenant's rows, even if a query forgets the filter.",
      },
    ],
    howItWorks: "The app authenticates the user, learns the tenant, and applies it everywhere: in query filters, caches keys, file paths, queues and logs. RLS adds a second guard inside the database. Note that table owners and superusers bypass RLS unless it is forced.",
    whyItExists: "One missed WHERE clause in shared tables exposes everyone. Isolation makes that mistake hard to make.",
    whenToUse: "Any shared-infrastructure product serving several customers.",
    whenNotToUse: "A single-customer deployment has no tenant boundary, but each deployment still needs its own isolated data and secrets.",
    commonMistakes: [
      "Forgetting the tenant in cache keys or object-storage paths.",
      "Trusting a tenant id sent by the client.",
      "Running the app as a database superuser that bypasses row-level security.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a list of places in a SaaS app where tenant data could leak besides the main database (cache, files, search, logs)." },
      { difficulty: "Medium", prompt: "Create two tenants in a local Postgres table, add a row-level policy and show a session for tenant A cannot read tenant B rows." },
    ],
    interviewQuestions: [
      { question: "How do you stop cross-tenant data leaks?", answer: "Derive the tenant from the verified session, filter every query by it, enforce it in the database with RLS where possible, and test with two tenants." },
      { question: "Schema per tenant or shared tables?", answer: "Shared tables are cheaper and simpler to operate; separate schemas or databases give stronger isolation and easier per-customer restore at higher cost." },
    ],
    relatedTopics: ["multi-tenant-architecture", "attribute-based-access-control"],
    keywords: ["multi-tenant", "row-level security", "isolation", "tenant id"],
  },
  {
    id: "audit-logging",
    title: "Audit logging",
    level: "intermediate",
    description: "Phase 7 (Security engineering): keep a trustworthy record of who did what, and when, for security and compliance.",
    explanation: md(
      "An **audit log** records important actions: who did it, what they did, on which object, when, and from where. It is separate from debug logs and is used for investigations, customer questions and compliance.",
      "- Log logins, permission changes, data exports and deletions.\n- Never log secrets, passwords or full personal data.\n- Make it append-only and limit who can change or read it.",
    ),
    analogy: "A building's visitor book that records each entry and cannot be edited by the visitors.",
    examples: [
      {
        title: "A structured audit event",
        language: "javascript",
        code: `function audit(actor, action, target, extra = {}) {
  const event = {
    at: new Date().toISOString(),
    actorId: actor.id,
    tenantId: actor.tenantId,
    action,
    target,
    ...extra,
  };
  console.log(JSON.stringify({ type: "audit", ...event }));
}

audit({ id: "u1", tenantId: "t1" }, "invoice.delete", "inv_42");`,
        explanation: "One structured line with the actor, action and target is easy to search later.",
      },
    ],
    howItWorks: "Write events from the server at the moment an action succeeds or is denied, with a stable schema. Ship them to storage the application cannot rewrite, and keep them for the period your customer or law requires.",
    whyItExists: "When something goes wrong, or an auditor asks, you must be able to show what happened and who did it.",
    whenToUse: "For sensitive actions in every customer-facing system, especially admin and data-access features.",
    whenNotToUse: "Do not use it as a dumping ground for every click or for debugging; that is application logging.",
    commonMistakes: [
      "Logging secrets or full personal data into the audit trail.",
      "Letting admins edit or delete their own audit entries.",
      "Free-text messages with no stable fields to search.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List ten actions in a typical admin console that should be audited." },
      { difficulty: "Medium", prompt: "Add an audit() call to three endpoints of a small app and write a script that filters events by actor." },
    ],
    interviewQuestions: [
      { question: "What belongs in an audit event?", answer: "Who (actor), what (action), on what (target), when, from where, and the outcome, without secrets." },
      { question: "How is an audit log different from an application log?", answer: "It records business and security actions for accountability, is kept longer, and is protected from change." },
    ],
    relatedTopics: ["data-privacy", "error-monitoring"],
    keywords: ["audit log", "compliance", "accountability", "append-only"],
  },
  {
    id: "data-privacy",
    title: "Data privacy",
    level: "intermediate",
    description: "Phase 7 (Security engineering): handle personal data lawfully by collecting little, protecting it and deleting it on time.",
    explanation: md(
      "**Personal data (PII)** is anything that identifies a person: names, emails, phone numbers, IDs. Privacy laws such as GDPR set rules for it. As a forward deployed engineer you often touch customer data, so you must know the habits.",
      "- **Minimise**: collect and copy only what the task needs.\n- **Mask or remove** personal data in logs, test data and prompts sent to AI services.\n- Support **retention and deletion**: data is removed when no longer needed or when a person asks.\n- Know where data lives and which vendors process it. Ask the customer's privacy or legal team about specific legal duties.",
    ),
    analogy: "Borrowing a neighbour's house key: take only what you need, guard it, and give it back when done.",
    examples: [
      {
        title: "Mask personal data before logging",
        language: "javascript",
        code: `function maskEmail(email) {
  const [name, domain] = email.split("@");
  return name.slice(0, 1) + "***@" + domain;
}

console.log(maskEmail("jane.doe@example.com"));`,
        explanation: "Logs stay useful for debugging without exposing the full address.",
      },
    ],
    howItWorks: "Map what personal data you hold and where it flows, limit access to it, protect it in storage and transit, set retention periods, and provide a way to export or delete a person's data when required.",
    whyItExists: "People and laws expect control over personal information, and a leak harms real people and the customer's business.",
    whenToUse: "In every integration that reads, copies or sends customer or employee data, including prompts to LLM providers.",
    whenNotToUse: "Data that is truly anonymous and cannot be linked back to a person is outside most privacy rules, but real anonymization is hard to achieve.",
    commonMistakes: [
      "Copying production data into dev or test systems.",
      "Sending personal data to a third-party AI service without checking the contract.",
      "Keeping data forever because deletion was never built.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Draw a simple map of where one user's email is stored or sent in an app you know." },
      { difficulty: "Medium", prompt: "Write a function that redacts emails and phone numbers from free text with regular expressions and test it on five samples." },
    ],
    interviewQuestions: [
      { question: "What does data minimisation mean?", answer: "Collect and keep only the personal data you really need for the purpose, and for no longer than needed." },
      { question: "How do you handle personal data in logs?", answer: "Avoid logging it, or mask it, and restrict who can read the logs and how long they are kept." },
    ],
    relatedTopics: ["audit-logging", "call-recording-and-consent"],
    keywords: ["PII", "GDPR", "minimisation", "retention"],
  },
  {
    id: "least-privilege-permissions",
    title: "Least-privilege permissions",
    level: "intermediate",
    description: "Phase 7 (Security engineering): give every user, service and token only the access it needs, nothing more.",
    explanation: md(
      "The **principle of least privilege** says each person, service or token gets the minimum access required for its job. If it is stolen or misused, the damage stays small.",
      "- A reporting service gets read-only database access.\n- A cloud role allows named actions on named resources, not wildcards.\n- API keys given to integrations are scoped (read orders only).\n- Review access regularly and remove what is unused.",
    ),
    analogy: "A hotel key card that opens only your room, not every room in the hotel.",
    examples: [
      {
        title: "A narrow AWS IAM policy",
        language: "json",
        code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject"],
      "Resource": "arn:aws:s3:::acme-reports/exports/*"
    }
  ]
}`,
        explanation: "It allows reading objects under one prefix of one bucket, and nothing else.",
      },
    ],
    howItWorks: "Start with no access and add only the actions a job proves it needs. Use separate identities per service, short-lived credentials, and logs of access to tighten policies over time.",
    whyItExists: "Mistakes and breaches are inevitable. Narrow permissions turn a total compromise into a small one.",
    whenToUse: "For every database user, cloud role, API token and employee account.",
    whenNotToUse: "Do not make permissions so fine-grained that nobody can maintain them; start sensible and tighten using real usage.",
    commonMistakes: [
      "Using one admin credential for all services.",
      "Wildcard actions and resources (\"*\") in cloud policies.",
      "Never removing access when a project or person moves on.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "For a service that reads a queue and writes to one table, list the exact permissions it needs." },
      { difficulty: "Medium", prompt: "Create a database role with SELECT on one table only and prove an INSERT and a read of another table fail." },
    ],
    interviewQuestions: [
      { question: "What is least privilege?", answer: "Granting only the access needed for a task, so a stolen or misused credential can do limited harm." },
      { question: "How do you find the right permissions for a new service?", answer: "Start with none, add what errors show is required, and review access logs to remove anything unused." },
    ],
    relatedTopics: ["aws-iam", "role-based-access-control"],
    keywords: ["least privilege", "IAM", "scoped tokens", "permissions"],
  },
  {
    id: "secure-file-handling",
    title: "Secure file handling",
    level: "intermediate",
    description: "Phase 7 (Security engineering): treat uploaded files as hostile, from name and type to size and storage.",
    explanation: md(
      "Uploaded files can hide attacks: giant sizes, wrong types, path tricks in names, malware, or scripts. Handle them as untrusted:",
      "- **Limit size** and count, and reject early.\n- **Check the type** by content (magic bytes) and an allow-list, not only the extension or the declared Content-Type.\n- **Generate your own file name**; never use the user's name in a path (`../../` attacks).\n- Store files **outside the web root** or in object storage, and serve them with a safe `Content-Type` and `Content-Disposition: attachment`.\n- Scan for malware when files are shared with others.",
    ),
    analogy: "A mailroom that opens every parcel at a checkpoint, relabels it, and stores it in a separate room.",
    examples: [
      {
        title: "Check size, magic bytes and name",
        language: "javascript",
        code: `import { randomUUID } from "node:crypto";

const MAX_BYTES = 5 * 1024 * 1024;
const PNG = [0x89, 0x50, 0x4e, 0x47];

export function prepareUpload(buffer) {
  if (buffer.length > MAX_BYTES) throw new Error("file too large");
  if (!PNG.every((byte, i) => buffer[i] === byte)) throw new Error("not a PNG");
  return randomUUID() + ".png";
}`,
        explanation: "The size is capped, the real content is checked, and the stored name is generated by you.",
      },
    ],
    howItWorks: "Validate at the edge before saving: size, type, name. Then store with a generated key, process in a sandboxed worker (resizing, parsing), and serve through a separate domain or signed URL so uploaded content cannot run as part of your site.",
    whyItExists: "File upload is a common route to server compromise, stored XSS and denial of service.",
    whenToUse: "Every upload or download feature, including files that arrive from an integration or email.",
    whenNotToUse: "Not applicable if you never accept files, but then also check any file fetched from a customer system the same way.",
    commonMistakes: [
      "Trusting the file extension or the Content-Type header.",
      "Saving with the original file name.",
      "Serving uploaded HTML or SVG from your main domain.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List five ways a malicious upload could harm a server or other users." },
      { difficulty: "Medium", prompt: "Extend prepareUpload to accept PNG and JPEG by magic bytes and reject a text file renamed to .png." },
    ],
    interviewQuestions: [
      { question: "Why not trust the file extension?", answer: "Users control it. Check the actual content bytes against an allow-list and set the served type yourself." },
      { question: "What is path traversal?", answer: "Using sequences like ../ in a name to write or read outside the intended folder. Avoid it by generating names and never joining raw user input into paths." },
    ],
    relatedTopics: ["file-uploads-and-downloads", "cross-site-scripting"],
    keywords: ["file upload", "magic bytes", "path traversal", "malware scan"],
  },
  {
    id: "threat-modeling",
    title: "Threat modeling",
    level: "advanced",
    description: "Phase 7 (Security engineering): think through who would attack your system, how, and what to do about it before building.",
    explanation: md(
      "**Threat modeling** is a short structured conversation about security early in design. Four questions drive it:",
      "- What are we building? (sketch the parts, data flows and **trust boundaries**, where data crosses from one trust level to another)\n- What can go wrong? (a checklist such as **STRIDE**: spoofing, tampering, repudiation, information disclosure, denial of service, elevation of privilege)\n- What will we do about it? (fix, reduce, accept or transfer the risk)\n- Did we do a good job? (review and test)",
      "It is cheaper to find a design flaw on a whiteboard than in production.",
    ),
    analogy: "Walking around a house you plan to build and asking where a burglar would get in, before laying the bricks.",
    examples: [
      {
        title: "A tiny threat table",
        language: "typescript",
        code: `const threats = [
  { boundary: "browser -> API", threat: "Spoofing", control: "short-lived tokens, MFA" },
  { boundary: "API -> database", threat: "Tampering", control: "parameterized queries, least privilege" },
  { boundary: "webhook -> our endpoint", threat: "Spoofing", control: "verify signature" },
  { boundary: "upload -> storage", threat: "Denial of service", control: "size limits, rate limits" },
];`,
        explanation: "One row per boundary and threat with the control that answers it is often enough to start.",
      },
    ],
    howItWorks: "Draw a data-flow diagram, mark the trust boundaries, walk each boundary with STRIDE, list threats, rank them by likelihood and impact, assign owners and add the chosen controls to the backlog or tests.",
    whyItExists: "Teams tend to test the happy path. Threat modeling forces you to think like an attacker and finds design flaws that scanners cannot.",
    whenToUse: "When designing a new feature, integration or architecture, and when a customer asks how a system is secured.",
    whenNotToUse: "Skip a heavy process for tiny changes; a ten-minute check of the data flow is enough.",
    commonMistakes: [
      "Doing it once and never updating it.",
      "Producing a long list with no owners or decisions.",
      "Only considering outside attackers, not mistakes or insiders.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Draw the data flow of a login page and mark where the trust boundaries are." },
      { difficulty: "Medium", prompt: "Run STRIDE on a webhook receiver and write at least six threats with one control each." },
    ],
    interviewQuestions: [
      { question: "What is STRIDE?", answer: "A checklist of threat types: spoofing, tampering, repudiation, information disclosure, denial of service and elevation of privilege." },
      { question: "What is a trust boundary?", answer: "A line where data passes between parts with different trust levels, such as from the internet into your API. Most threats appear there." },
    ],
    relatedTopics: ["owasp-top-10", "architecture-reviews"],
    keywords: ["threat modeling", "STRIDE", "trust boundary", "risk"],
  },
];