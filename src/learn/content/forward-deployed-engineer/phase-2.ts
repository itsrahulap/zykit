import type { Topic } from "../../types/content";

export const phase2Topics: Topic[] = [
  {
    "id": "rest-api-architecture",
    "title": "REST API architecture",
    "level": "beginner",
    "description": "Phase 2 (Backend): designing HTTP APIs around resources, verbs, status codes and idempotency so other systems can rely on them.",
    "explanation": "A **REST API** is a contract between two programs over HTTP. You model your domain as **resources** (nouns such as `/orders` and `/orders/42`) and let clients act on them with standard **methods**. The value is not purity, it is predictability: any developer or tool that knows HTTP can guess how your API behaves, which is what lets a customer integrate without a call with you.\n\nThe mental model has four parts:\n- **Resources and URLs**: plural nouns, nested only when ownership is real (`/orders/42/items`). Verbs belong in the method, not the path.\n- **Methods with defined semantics**: GET is **safe** (no side effects), PUT and DELETE are **idempotent** (repeating them leaves the same end state), POST is neither, so it is the one that needs protection from retries.\n- **Status codes** as the machine-readable outcome: 200 OK, 201 Created (plus a `Location` header), 204 No Content, 400 malformed, 401 unauthenticated, 403 forbidden, 404 not found, 409 conflict, 422 well-formed but invalid, 429 slow down.\n- **Statelessness**: each request carries its own credentials and context, so any server instance can answer it and you can scale by adding instances.\n\n**What actually goes wrong in production**\n1. **Duplicate POSTs.** A client times out, retries, and you create two orders. Fix: accept an `Idempotency-Key` header, store the first result under it, replay it on repeats.\n2. **Wrong status codes.** Returning 200 with `{\"error\": ...}` makes clients, proxies and monitoring treat failures as success. Fix: use the real code and a consistent error body, and alert on 5xx rates.\n3. **Unbounded or malformed bodies.** One invalid JSON payload throws inside a handler and crashes or hangs the request. Fix: cap body size, check the content type, catch parse errors and answer 400, 413 or 415 explicitly.",
    "analogy": "A REST API is a restaurant menu with house rules: fixed names for what you can order, the same words work for every customer, and the kitchen does not remember you between visits unless you show your ticket.",
    "examples": [
      {
        "title": "A resource router with correct status codes (runnable, no framework)",
        "code": "const orders = new Map([[1, { id: 1, item: \"book\" }]]);\nlet nextId = 2;\n\nfunction handle(method, path, body) {\n  const [, collection, id] = path.split(\"/\");\n  if (collection !== \"orders\") return { status: 404, body: { error: \"not_found\" } };\n  if (method === \"GET\" && id) {\n    const order = orders.get(Number(id));\n    return order ? { status: 200, body: order } : { status: 404, body: { error: \"not_found\" } };\n  }\n  if (method === \"POST\" && !id) {\n    const order = { id: nextId++, item: body.item };\n    orders.set(order.id, order);\n    return { status: 201, body: order, headers: { location: \"/orders/\" + order.id } };\n  }\n  return { status: 405, body: { error: \"method_not_allowed\" } };\n}\n\nconsole.log(handle(\"GET\", \"/orders/1\"));\nconsole.log(handle(\"POST\", \"/orders\", { item: \"pen\" }));\nconsole.log(handle(\"GET\", \"/orders/2\").status);\nconsole.log(handle(\"PUT\", \"/orders\", {}).status);\nconsole.log(handle(\"GET\", \"/users/1\").status);",
        "explanation": "Models an `/orders` API as a pure function from method and path to status, body and headers, so you can see the contract without a server. Run with `node`.",
        "walkthrough": [
          {
            "code": "  const [, collection, id] = path.split(\"/\");\n  if (collection !== \"orders\") return { status: 404, body: { error: \"not_found\" } };",
            "explanation": "Split the path into collection and id; anything outside `/orders` is a 404."
          },
          {
            "code": "  if (method === \"GET\" && id) {\n    const order = orders.get(Number(id));\n    return order ? { status: 200, body: order } : { status: 404, body: { error: \"not_found\" } };",
            "explanation": "GET on an item returns 200 with the resource, or 404 if missing."
          },
          {
            "code": "  if (method === \"POST\" && !id) {\n    const order = { id: nextId++, item: body.item };\n    orders.set(order.id, order);\n    return { status: 201, body: order, headers: { location: \"/orders/\" + order.id } };",
            "explanation": "POST on the collection creates a resource: 201 plus a `Location` header."
          },
          {
            "code": "  return { status: 405, body: { error: \"method_not_allowed\" } };",
            "explanation": "Anything else is 405: wrong method for that resource."
          }
        ]
      },
      {
        "title": "Failure case: hostile and malformed request bodies (runnable)",
        "code": "const MAX_BYTES = 1024;\n\nfunction createOrder(headers, rawBody) {\n  if (Buffer.byteLength(rawBody) > MAX_BYTES) return { status: 413, error: \"payload_too_large\" };\n  if (!(headers[\"content-type\"] || \"\").startsWith(\"application/json\")) {\n    return { status: 415, error: \"unsupported_media_type\" };\n  }\n  let body;\n  try {\n    body = JSON.parse(rawBody);\n  } catch {\n    return { status: 400, error: \"invalid_json\" };\n  }\n  if (typeof body?.item !== \"string\") return { status: 422, error: \"item_required\" };\n  return { status: 201, order: { id: 1, item: body.item } };\n}\n\nconst json = { \"content-type\": \"application/json; charset=utf-8\" };\nconsole.log(createOrder(json, '{\"item\":\"pen\"}'));\nconsole.log(createOrder(json, \"{oops\"));\nconsole.log(createOrder(json, \"null\"));\nconsole.log(createOrder({ \"content-type\": \"text/plain\" }, \"item=pen\"));\nconsole.log(createOrder(json, JSON.stringify({ item: \"x\".repeat(5000) })));",
        "explanation": "Checks run in order of cost: size, then content type, then parse, then shape. Note the 422 branch: `JSON.parse(\"null\")` succeeds, so `body?.item` is needed or the handler crashes on valid JSON that is not an object. In a real server you must also stop reading the stream once the limit is exceeded, not only measure afterwards."
      }
    ],
    "howItWorks": "A request arrives with a method, path, headers and body. The HTTP layer (framework or router) matches the path to a handler, authenticates the caller, parses and validates the body, then calls domain logic. The handler maps the result or error to a status code, headers and a serialized body. Caches and proxies rely on method semantics (they may cache GETs and retry idempotent calls), so a state-changing GET is dangerous.",
    "whyItExists": "Before shared conventions every integration had its own protocol and needed bespoke glue. Standard HTTP semantics let generic infrastructure (caches, load balancers, retries, monitoring) work for any API. Alternatives are RPC (simpler internally) and GraphQL (flexible reads).",
    "whenToUse": "Use REST-style resources when you expose data and actions to other teams or customers and want caching and tooling support. It is the safest default for a customer integration because anyone can call it with curl.",
    "whenNotToUse": "Prefer RPC or gRPC for chatty internal calls and action-heavy operations, GraphQL when clients need very different slices of nested data, and webhooks or queues when the server must push events.",
    "commonMistakes": [
      "Putting verbs in URLs (`/getOrders`, `/createOrder`) so every endpoint is a one-off the client has to learn.",
      "Returning 200 for errors, or 500 for client mistakes, which breaks retries, dashboards and alerts.",
      "Using GET for anything that changes state; crawlers and retrying proxies will repeat it.",
      "Making POST retryable without an idempotency key, then paying for duplicate charges or orders.",
      "Exposing table names in URLs and JSON, so renames break clients."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify GET, PUT, DELETE, POST and PATCH as safe, idempotent, both or neither. Draw the request/response for creating an order, labelling method, status and `Location`."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a `/tasks` resource (list, create, read, update, delete) with Node's `http` and an in-memory store, with correct status codes and a JSON error body for 404 and 405."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: an orders API with an `Idempotency-Key` header on POST that replays the stored response. Send the same request three times and check only one order exists."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it: send invalid JSON, a 10 MB body, a wrong content type, a duplicate POST and a client that disconnects mid-body. Record what happens and fix every crash or hang."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page API design record: resources, method and status table, error body, idempotency and retry rules, and what counts as a breaking change."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between PUT and POST, and why does idempotency matter?",
        "answer": "PUT replaces a resource at a known URL, so repeating it leaves the same state; POST usually creates something new, so repeating it creates duplicates. Idempotency matters because networks fail: clients and proxies must be able to retry, and for non-idempotent calls you add an idempotency key."
      },
      {
        "question": "When do you return 400, 422 and 409?",
        "answer": "400 means the request could not be understood (bad JSON, wrong types at parse level). 422 means it parsed but breaks a rule (quantity must be positive). 409 means it conflicts with current state (duplicate unique value, stale version). Choose one convention and document it; consistency matters more than the exact split."
      },
      {
        "question": "A client says it was charged twice. How do you investigate and prevent it?",
        "answer": "Check the logs for two POSTs with the same business data and whether the first timed out. The usual cause is a client retry after a timeout while the first request actually succeeded. Prevent it with an idempotency key stored with the result, and make the downstream payment call idempotent too."
      },
      {
        "question": "What does stateless mean and what is the trade-off?",
        "answer": "The server keeps no per-client session between requests; each carries its credentials, so you can scale by adding instances. The cost is larger requests and state living in a database or token."
      },
      {
        "question": "A customer wants to cancel 500 orders in one call. How do you model it?",
        "answer": "A `POST /order-cancellations` resource taking a list and returning per-item results, so partial failure is visible; for long work return 202 with a job URL to poll."
      },
      {
        "question": "When would you push back on REST for a customer integration?",
        "answer": "If the customer needs events as they happen, I would offer webhooks or a stream instead of polling. If their reads need many nested lookups, a purpose-built aggregate endpoint or GraphQL may avoid chatty calls. I weigh that against the cost of a second interface to maintain and document."
      }
    ],
    "relatedTopics": [
      "api-versioning",
      "request-validation",
      "response-serialization",
      "error-handling-and-error-contracts",
      "pagination-and-filtering"
    ],
    "keywords": [
      "REST",
      "HTTP methods",
      "status codes",
      "idempotency",
      "resources",
      "stateless",
      "idempotency key"
    ]
  },
  {
    "id": "api-versioning",
    "title": "API versioning",
    "level": "beginner",
    "description": "Phase 2 (Backend): changing an API without breaking the customers who already depend on it.",
    "explanation": "**API versioning** is how you evolve a contract that other people's code already depends on. A customer's integration is a program you cannot see and cannot redeploy. If a field disappears or changes type, their code breaks in production, at a time of their choosing, and you find out from an angry message. Versioning lets old clients keep the old shape while new clients opt into the new one.\n\nThe key idea is separating **breaking** from **non-breaking** changes.\n- **Non-breaking (additive)**: new optional request field, new response field, new endpoint, new enum value only if clients are told to tolerate unknown values. These need no new version.\n- **Breaking**: removing or renaming a field, changing a type or unit (dollars to cents), making an optional field required, changing status codes or error shapes, tightening validation, changing default behaviour.\nThe rule that makes additive changes safe is the **tolerant reader**: clients must ignore fields they do not know.\n\nWhere the version lives:\n- **URL** (`/v1/orders`): visible, cacheable, easy to test with curl, and the usual choice for integrations.\n- **Header or media type** (`Accept: application/vnd.acme.v2+json`): cleaner URLs, but harder to share and debug.\nInside the codebase keep **one domain model** and per-version **serializers and validators** at the edge, so v1 and v2 are two views of the same data and not two applications.\n\n**What actually goes wrong in production**\n1. **A 'harmless' change breaks a customer.** You rename `total` to `totalCents`. Fix: contract tests against the published schema in CI, and treat any diff of the response shape as breaking until proven otherwise.\n2. **Nobody can retire v1.** You never measured usage. Fix: log version and customer id per request, and publish a sunset date early.\n3. **A strict client rejects additive fields.** Fix: document the tolerant-reader rule.",
    "analogy": "It is like printing a new edition of a textbook while keeping the old edition in the library until every class using it has finished the course.",
    "examples": [
      {
        "title": "Two versions as views of one stored record (runnable)",
        "code": "const stored = { id: 7, first_name: \"Ada\", last_name: \"Lovelace\", total_cents: 1250 };\n\nconst serializers = {\n  v1: (o) => ({ id: o.id, name: o.first_name + \" \" + o.last_name, total: o.total_cents / 100 }),\n  v2: (o) => ({ id: o.id, firstName: o.first_name, lastName: o.last_name, totalCents: o.total_cents }),\n};\n\nfunction versionFrom(headers, path) {\n  const fromPath = /^\\/(v\\d+)\\//.exec(path);\n  if (fromPath) return fromPath[1];\n  const fromHeader = /application\\/vnd\\.acme\\.(v\\d+)\\+json/.exec(headers.accept || \"\");\n  return fromHeader ? fromHeader[1] : \"v1\";\n}\n\nfunction getOrder(headers, path) {\n  const version = versionFrom(headers, path);\n  const serialize = serializers[version];\n  if (!serialize) return { status: 400, body: { error: \"unsupported_version\", supported: Object.keys(serializers) } };\n  const response = { status: 200, headers: {}, body: serialize(stored) };\n  if (version === \"v1\") {\n    response.headers.deprecation = \"true\";\n    response.headers.sunset = \"Wed, 01 Jul 2026 00:00:00 GMT\";\n  }\n  return response;\n}\n\nconsole.log(getOrder({}, \"/v1/orders/7\"));\nconsole.log(getOrder({}, \"/v2/orders/7\").body);\nconsole.log(getOrder({ accept: \"application/vnd.acme.v2+json\" }, \"/orders/7\").body);\nconsole.log(getOrder({}, \"/v9/orders/7\"));",
        "explanation": "One domain record, two serializers, version taken from the URL or `Accept` header. Run with `node`.",
        "walkthrough": [
          {
            "code": "const serializers = {\n  v1: (o) => ({ id: o.id, name: o.first_name + \" \" + o.last_name, total: o.total_cents / 100 }),\n  v2: (o) => ({ id: o.id, firstName: o.first_name, lastName: o.last_name, totalCents: o.total_cents }),\n};",
            "explanation": "One stored record, one serializer per version (different names and units)."
          },
          {
            "code": "  const fromPath = /^\\/(v\\d+)\\//.exec(path);\n  if (fromPath) return fromPath[1];\n  const fromHeader = /application\\/vnd\\.acme\\.(v\\d+)\\+json/.exec(headers.accept || \"\");\n  return fromHeader ? fromHeader[1] : \"v1\";",
            "explanation": "Read the version from the path, else from the vendor media type, default v1."
          },
          {
            "code": "  const serialize = serializers[version];\n  if (!serialize) return { status: 400, body: { error: \"unsupported_version\", supported: Object.keys(serializers) } };",
            "explanation": "Unknown version: a clear 400 listing what is supported."
          },
          {
            "code": "  const response = { status: 200, headers: {}, body: serialize(stored) };\n  if (version === \"v1\") {\n    response.headers.deprecation = \"true\";\n    response.headers.sunset = \"Wed, 01 Jul 2026 00:00:00 GMT\";\n  }",
            "explanation": "Serialize for that version; v1 also carries deprecation and sunset headers."
          }
        ]
      },
      {
        "title": "Failure case: additive vs breaking change against two kinds of client (runnable)",
        "code": "const responseV1 = { id: 7, name: \"Ada Lovelace\", total: 12.5, coupon: \"SPRING\" };\nconst responseV2 = { id: 7, firstName: \"Ada\", lastName: \"Lovelace\", totalCents: 1250 };\n\nfunction strictClient(body) {\n  const allowed = [\"id\", \"name\", \"total\"];\n  const extra = Object.keys(body).filter((key) => !allowed.includes(key));\n  if (extra.length) throw new Error(\"unexpected fields: \" + extra.join(\", \"));\n  return body.name + \" owes \" + body.total;\n}\n\nfunction tolerantClient(body) {\n  if (typeof body.name !== \"string\" || typeof body.total !== \"number\") {\n    throw new Error(\"contract changed: need name and total, got \" + Object.keys(body).join(\", \"));\n  }\n  return body.name + \" owes \" + body.total;\n}\n\nfor (const [label, fn, body] of [\n  [\"strict client, additive change\", strictClient, responseV1],\n  [\"tolerant client, additive change\", tolerantClient, responseV1],\n  [\"tolerant client, breaking change\", tolerantClient, responseV2],\n]) {\n  try {\n    console.log(label + \": \" + fn(body));\n  } catch (error) {\n    console.log(label + \" -> \" + error.message);\n  }\n}",
        "explanation": "A strict client breaks on a harmless additive change; a tolerant one survives it and fails with a clear message only on a real breaking change. Hence 'ignore unknown fields' belongs in the integration guide."
      }
    ],
    "howItWorks": "Requests are routed by version before any business logic runs. The edge layer picks the matching validator and serializer, the domain layer is shared, and the response is shaped for that version. Retirement: deprecate, announce, add headers, watch usage fall, then remove.",
    "whyItExists": "You cannot coordinate a deploy with every customer, so the API must stay stable while the product changes. Versioning gives room to fix design mistakes without a flag day. The cheaper alternative is additive-only evolution, which eventually accumulates awkward fields.",
    "whenToUse": "Add a version for genuinely breaking changes to a contract that external or slow-to-update clients depend on. Put a version in the URL from the first public release so you never have to retrofit it.",
    "whenNotToUse": "Do not bump the version for additive changes. For internal APIs where you control every client, a coordinated deploy plus contract tests is cheaper than running two versions.",
    "commonMistakes": [
      "Treating a renamed or retyped field as a minor tweak; any change an existing client's code would notice is breaking.",
      "Versioning every small change, leaving five live versions nobody can test properly.",
      "Tightening validation or changing defaults without calling it breaking.",
      "No deprecation signals: no `Sunset` header, no usage logging, no announcement, then a surprise shutdown.",
      "Letting clients depend on undocumented behaviour (field order, error text) and then being unable to change it."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify as breaking or not: add an optional response field; rename `total`; change dollars to cents; add an endpoint; make `phone` required; add an enum value. Justify each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Add `/v3/` to the example while v1 still works from the same record, and test that every version serializes one fixture without throwing."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: write a contract test comparing live responses to a saved JSON Schema that fails on a removed or retyped field but passes on an added one."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it: in staging, retire v1 with a ten-minute brownout (410) and simulate an old SDK. Record what the customer sees, what your logs show and how you would contact them."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page deprecation policy: definition of breaking, notice period, headers, usage tracking, support handling and who approves a new version."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What counts as a breaking change?",
        "answer": "Anything that can make a correct existing client fail: removing or renaming a field, changing a type or unit, adding a required request field, tightening validation, changing status codes or error shapes. Adding optional fields is not breaking only if clients tolerate unknown fields, so I state that in the docs."
      },
      {
        "question": "URL or header versioning?",
        "answer": "I commonly pick URL versioning for integrations: visible, testable with curl, cacheable. Header versioning is cleaner but harder to debug; consistency matters most."
      },
      {
        "question": "How do you retire an old version safely?",
        "answer": "Announce with a date, send `Deprecation` and `Sunset` headers, log usage by customer, contact the remaining callers directly, and optionally run short planned brownouts. Remove only when usage is near zero or the date has passed with agreement, and keep a rollback."
      },
      {
        "question": "A customer's integration broke after your release. What do you do?",
        "answer": "First restore service, usually by rolling back or restoring the old behaviour behind the old version. Then diff the response against the published contract to find what changed, add a contract test so it cannot recur, and agree a migration path with the customer."
      },
      {
        "question": "How do you avoid duplicating code across versions?",
        "answer": "One domain model, with thin per-version validators and serializers at the edge, so fixes happen in one place."
      },
      {
        "question": "When would you avoid versioning altogether?",
        "answer": "For internal services where all consumers deploy together, I would use additive evolution and consumer-driven contract tests instead. Versioning adds long-lived cost, so I only pay it when I cannot control the clients."
      }
    ],
    "relatedTopics": [
      "rest-api-architecture",
      "api-compatibility-and-deprecation",
      "response-serialization",
      "api-documentation-with-openapi"
    ],
    "keywords": [
      "API versioning",
      "breaking change",
      "deprecation",
      "sunset header",
      "tolerant reader",
      "backward compatibility"
    ]
  },
  {
    "id": "request-validation",
    "title": "Request validation",
    "level": "beginner",
    "description": "Phase 2 (Backend): checking and cleaning incoming data at the edge so bad input never reaches your logic.",
    "explanation": "**Request validation** is checking that incoming data has the right shape and values before any business logic touches it. Everything arriving over the network is **untrusted**: it may be malformed, malicious, or just a client bug. Validation is the single place where 'whatever bytes came in' become 'a typed value my code can rely on'.\n\nThink of validation as three layers, in order:\n1. **Syntax**: is it parseable (valid JSON, correct content type, within a size limit)?\n2. **Shape and types**: is it an object, are required fields present, are types correct (an integer, not the string `\"2\"`), are unknown fields dropped?\n3. **Semantics**: are values in range, is the email well formed, does the referenced customer exist, is the state transition allowed?\nLayers 1 and 2 are cheap and belong at the edge. Layer 3 partly needs the database, so it lives in domain code, and some of it can only be enforced by the database itself (a unique constraint is the only real defence against two simultaneous signups with one email).\n\nDesign choices a senior makes:\n- **Allowlist, not blocklist**: copy only the fields you expect into a fresh object. This stops **mass assignment**, where a client sends `isAdmin: true` or `priceCents: 1` and your code saves it.\n- **Collect all errors** and return them together with field names, so a client fixes everything in one round trip.\n- **Normalize after validating**: trim and lowercase emails, so later comparisons are consistent.\n- **Status**: 400 for unparseable, 422 for valid-but-wrong, with an error body shaped the same everywhere.\n\n**What actually goes wrong in production**\n1. **Type confusion.** `{\"quantity\": \"2\"}` passes a loose check, then `\"2\" + 1` becomes `\"21\"` in pricing. Fix: check `typeof` or use a schema, and do not silently coerce.\n2. **Mass assignment and prototype pollution.** Spreading the whole body into a model or merging into an object lets clients set protected fields. Fix: build the clean object from an allowlist, reject `__proto__` style keys, and use `Object.hasOwn`.\n3. **Giant or pathological input.** A huge body or deep nesting exhausts memory, and a catastrophic regex hangs the CPU. Fix: cap size and lengths, use linear-time patterns.",
    "analogy": "It is a bouncer at the door who checks tickets, turns away anyone with the wrong one, and only lets in what is on the guest list.",
    "examples": [
      {
        "title": "A validator that collects every field error (runnable)",
        "code": "function validateOrder(input) {\n  const errors = [];\n  if (input === null || typeof input !== \"object\" || Array.isArray(input)) {\n    return { ok: false, errors: [{ field: \"body\", message: \"must be a JSON object\" }] };\n  }\n  if (typeof input.email !== \"string\" || !/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(input.email)) {\n    errors.push({ field: \"email\", message: \"must be a valid email address\" });\n  }\n  if (!Number.isInteger(input.quantity) || input.quantity < 1 || input.quantity > 100) {\n    errors.push({ field: \"quantity\", message: \"must be a whole number from 1 to 100\" });\n  }\n  if (input.note !== undefined && (typeof input.note !== \"string\" || input.note.length > 200)) {\n    errors.push({ field: \"note\", message: \"must be text of at most 200 characters\" });\n  }\n  if (errors.length) return { ok: false, errors };\n  return { ok: true, value: { email: input.email.trim().toLowerCase(), quantity: input.quantity, note: input.note } };\n}\n\nconsole.log(validateOrder({ email: \"Ada@Example.com\", quantity: 3 }));\nconsole.log(validateOrder({ email: \"nope\", quantity: 0 }));\nconsole.log(validateOrder([]));",
        "explanation": "Returns either a clean, normalized value or a list of `{field, message}` errors. Run with `node`.",
        "walkthrough": [
          {
            "code": "  if (input === null || typeof input !== \"object\" || Array.isArray(input)) {\n    return { ok: false, errors: [{ field: \"body\", message: \"must be a JSON object\" }] };\n  }",
            "explanation": "Reject non-objects first so later property reads cannot crash."
          },
          {
            "code": "  if (typeof input.email !== \"string\" || !/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(input.email)) {\n    errors.push({ field: \"email\", message: \"must be a valid email address\" });\n  }",
            "explanation": "Bad type or format becomes an error entry, never a throw."
          },
          {
            "code": "  if (!Number.isInteger(input.quantity) || input.quantity < 1 || input.quantity > 100) {\n    errors.push({ field: \"quantity\", message: \"must be a whole number from 1 to 100\" });\n  }",
            "explanation": "Quantity must be a real integer in range; the string \"3\" fails, no coercion."
          },
          {
            "code": "  if (errors.length) return { ok: false, errors };\n  return { ok: true, value: { email: input.email.trim().toLowerCase(), quantity: input.quantity, note: input.note } };",
            "explanation": "Return all errors together, or a new normalized object with only known fields."
          }
        ]
      },
      {
        "title": "Failure case: coercion, extra fields and prototype pollution (runnable)",
        "code": "function parseOrder(raw) {\n  const input = JSON.parse(raw);\n  if (typeof input.quantity !== \"number\" || !Number.isInteger(input.quantity)) {\n    return { status: 422, error: \"quantity must be an integer\" };\n  }\n  const allowed = [\"quantity\", \"coupon\"];\n  const clean = {};\n  for (const key of allowed) {\n    if (Object.hasOwn(input, key)) clean[key] = input[key];\n  }\n  return { status: 200, value: clean };\n}\n\nconst attempts = [\n  '{\"quantity\": 2, \"coupon\": \"SPRING\"}',\n  '{\"quantity\": \"2\"}',\n  '{\"quantity\": 2, \"isAdmin\": true, \"priceCents\": 1}',\n  '{\"quantity\": 2, \"__proto__\": {\"isAdmin\": true}}',\n  '{\"quantity\": 1e400}',\n  '{\"quantity\": null}',\n];\n\nfor (const raw of attempts) {\n  const result = parseOrder(raw);\n  console.log(JSON.stringify(result), \"| polluted:\", ({}).isAdmin === true);\n}",
        "explanation": "`clean` is built from an allowlist, so `isAdmin`, `priceCents` and `__proto__` never reach the model; the string `\"2\"`, `null` and `1e400` (Infinity) are rejected. The last column shows `Object.prototype` is untouched."
      }
    ],
    "howItWorks": "The edge layer parses the body, runs a schema or validator, and produces either a typed value or an error list. On failure it returns 400 or 422 with field-level messages and never calls domain code. On success it passes only the cleaned object inward. Database constraints (NOT NULL, UNIQUE, CHECK, foreign keys) act as a last line of defence for rules that depend on other data or on concurrent requests.",
    "diagram": "raw bytes\n   |  size + content-type   --> 413 / 415\n   v\nparse JSON                --> 400\n   |\n   v\nschema: types, allowlist  --> 422 + field errors\n   |\n   v\ndomain rules (needs data) --> 409 / 422\n   |\n   v\nDB constraints (last line)",
    "whyItExists": "Without a boundary check bad data crashes handlers, corrupts the database and opens security holes. Validating once at the edge lets the rest of the code assume well-formed input; scattered defensive checks are slower to write and still miss cases.",
    "whenToUse": "Validate every external input: bodies, query strings, headers, path params, uploads and webhook payloads, plus third-party API responses you depend on.",
    "whenNotToUse": "Do not re-validate between internal functions that already receive typed data. Do not rely on the validator alone for rules depending on live data (use constraints). Avoid over-strict rules that reject real customers.",
    "commonMistakes": [
      "Validating only on the front end and trusting the API to receive clean data.",
      "Spreading the request body straight into a database model, allowing mass assignment of protected fields.",
      "Accepting loose types (`\"2\"` as a number) and relying on JavaScript coercion later.",
      "Returning one error at a time, or a vague 'bad request', forcing clients to guess.",
      "Skipping size and depth limits, so a single request can exhaust memory."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Name the three validation layers and say where each is caught: invalid JSON, `quantity: \"2\"`, `quantity: -5`, an already-registered email, a 50 MB body."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a validator for `POST /customers` (name, email, optional age, up to 5 string tags) returning all field errors and a normalized value."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: wire it into a small HTTP server returning 422 with `{errors}`, and write ten cases including nulls, arrays, huge strings and unicode names."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it: send `__proto__` keys, deeply nested JSON, `1e400`, duplicate keys and 100000 `a` characters through the email regex. Time each and fix anything slow or unsafe."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page validation standard: error format, 400 vs 422 rule, allowlist policy, size limits, and which rules belong in the database."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why validate on the server if the front end already does?",
        "answer": "Anyone can call the API directly with any payload, so the server must enforce every rule that matters."
      },
      {
        "question": "What is mass assignment and how do you prevent it?",
        "answer": "It is saving client-supplied fields you never meant to expose, such as `isAdmin` or `price`. Prevent it by copying only an allowlist of known fields into a new object, and by separating request DTOs from database models."
      },
      {
        "question": "Should you coerce `\"2\"` to `2`?",
        "answer": "At a boundary I prefer to reject: silent coercion hides client bugs. For query strings, coerce explicitly and validate the result."
      },
      {
        "question": "400 or 422 for a request with a negative quantity?",
        "answer": "I use 400 when the request cannot be parsed and 422 when it parses but breaks a rule, so negative quantity is 422. Many teams use 400 for both; the important part is one documented convention and a consistent error body."
      },
      {
        "question": "Two users sign up with the same email at the same instant. Validation says it is free. What happens?",
        "answer": "Both pass a check-then-insert validation, so one must fail at the database. A UNIQUE constraint is the real guard; the handler catches the violation and returns 409. Validation cannot replace constraints for race conditions."
      },
      {
        "question": "A webhook from a vendor changed shape and crashed your handler. What would you do?",
        "answer": "Treat third-party payloads as untrusted too: validate them with a schema, store the raw payload, and answer 2xx only once it is safely recorded or log and alert on schema mismatches. Then add a tolerant parse and a contract test using a sample of the real payload."
      }
    ],
    "relatedTopics": [
      "rest-api-architecture",
      "error-handling-and-error-contracts",
      "response-serialization",
      "webhook-implementation"
    ],
    "keywords": [
      "validation",
      "schema",
      "mass assignment",
      "untrusted input",
      "422",
      "allowlist",
      "prototype pollution"
    ]
  },
  {
    "id": "response-serialization",
    "title": "Response serialization",
    "level": "beginner",
    "description": "Phase 2 (Backend): turning internal data into the exact, stable wire format your API promises.",
    "explanation": "**Serialization** converts your in-memory objects into bytes on the wire, usually JSON. **Response serialization** is the deliberate step where you decide what a customer sees. The central rule: the response is a **public contract**, not a dump of your database row or domain object. Anything you emit, a customer may eventually depend on, so you want to choose it, not leak it.\n\nCore decisions:\n- **Explicit public shape**: build the response from an allowlist of fields (a DTO or serializer function). A raw row exposes `password_hash`, internal notes, and column names you will want to rename.\n- **Types that survive JSON**: JSON has only strings, numbers, booleans, null, arrays and objects. Dates become ISO 8601 UTC strings (`2025-01-31T10:00:00Z`). Money is best sent as integer minor units plus a currency, not a float. Large 64-bit ids should be strings, because JavaScript numbers lose precision above 2^53.\n- **Null versus absent**: pick a rule (always include the key, using null) and keep it; `JSON.stringify` silently drops `undefined`.\n- **Stable naming and casing**: one convention (camelCase or snake_case) everywhere.\n\nDetails a senior watches:\n- **Envelopes**: either return the resource directly or wrap lists as `{ \"data\": [...], \"nextCursor\": ... }`. Wrapping lists leaves room to add paging metadata later without a breaking change.\n- **Content type and encoding**: `Content-Type: application/json; charset=utf-8`; escape output by serializing properly instead of building strings.\n- **Performance**: serializing huge lists blocks the event loop, so paginate; a serializer that lazily loads relations per row causes N+1 queries.\n- **Contract tests**: check responses against a schema so accidental shape changes fail CI.\n\n**What actually goes wrong in production**\n1. **Data leak.** A serializer returns the whole model and a new sensitive column ships to every customer. Fix: allowlist serializers and a test that fails on unexpected keys.\n2. **Serialization crashes.** `JSON.stringify` throws on BigInt, and `Date.toISOString()` throws on an invalid date, turning one bad row into a 500 for the whole list. Fix: convert at the boundary, validate dates, and decide a fallback (null or skip with an error log).\n3. **Silent corruption.** `NaN` and `Infinity` become `null`, `undefined` disappears, big integers round, floats show `0.30000000000000004`. Fix: integer money, string ids, explicit null handling.",
    "analogy": "It is packing a gift box: you choose exactly what goes in and wrap it neatly, instead of handing over your whole desk drawer.",
    "examples": [
      {
        "title": "An explicit public serializer (runnable)",
        "code": "const row = {\n  id: 7,\n  email: \"ada@example.com\",\n  password_hash: \"$2b$12$abc\",\n  total_cents: 1250,\n  created_at: new Date(\"2025-01-31T10:00:00Z\"),\n  internal_notes: \"VIP, call before refund\",\n};\n\nfunction toPublicOrder(record) {\n  return {\n    id: String(record.id),\n    email: record.email,\n    total: { amount: record.total_cents, currency: \"USD\" },\n    createdAt: record.created_at.toISOString(),\n  };\n}\n\nconsole.log(\"leaky   :\", JSON.stringify(row));\nconsole.log(\"explicit:\", JSON.stringify(toPublicOrder(row)));",
        "explanation": "Compares the leaky `JSON.stringify(row)` with a serializer that picks fields, stringifies the id, nests money with a currency, and renames to camelCase. Run with `node`.",
        "walkthrough": [
          {
            "code": "  password_hash: \"$2b$12$abc\",",
            "explanation": "Sensitive columns exist in the row and must never leave the server."
          },
          {
            "code": "  return {\n    id: String(record.id),",
            "explanation": "The serializer builds a brand new object, so nothing leaks by default; id becomes a string."
          },
          {
            "code": "    total: { amount: record.total_cents, currency: \"USD\" },\n    createdAt: record.created_at.toISOString(),",
            "explanation": "Money is integer cents plus currency; the date is ISO 8601 UTC."
          },
          {
            "code": "console.log(\"explicit:\", JSON.stringify(toPublicOrder(row)));",
            "explanation": "Printing the explicit shape shows which private fields were removed."
          }
        ]
      },
      {
        "title": "Failure case: values JSON cannot represent (runnable)",
        "code": "const raw = { id: 9007199254740993n, ratio: NaN, nickname: undefined, shippedAt: new Date(\"not a date\"), tags: new Set([\"a\"]) };\n\ntry {\n  JSON.stringify(raw);\n} catch (error) {\n  console.log(\"naive failed:\", error.name, \"-\", error.message);\n}\n\nfunction toWire(record) {\n  const shipped = record.shippedAt instanceof Date && !Number.isNaN(record.shippedAt.getTime())\n    ? record.shippedAt.toISOString()\n    : null;\n  return {\n    id: record.id.toString(),\n    ratio: Number.isFinite(record.ratio) ? record.ratio : null,\n    nickname: record.nickname ?? null,\n    shippedAt: shipped,\n    tags: [...record.tags],\n  };\n}\n\nconsole.log(JSON.stringify(toWire(raw)));\nconsole.log(JSON.stringify({ n: NaN, u: undefined, d: new Date(0), s: new Set([1]) }));",
        "explanation": "A BigInt id makes the naive `JSON.stringify` throw, an invalid Date would throw in `toISOString` if unguarded, and NaN, undefined and Set silently turn into `null`, nothing and `{}`. `toWire` converts each one deliberately. The last line shows the silent losses."
      }
    ],
    "howItWorks": "The handler gets a domain object or database row, passes it through a serializer that selects and converts fields, then the framework calls `JSON.stringify` (or another encoder) and writes the body with status, content type and caching headers. Compression and caching layers operate on the finished bytes. Because the serializer is the only code that builds responses, it is the right place for contract tests and for the version-specific shapes that API versioning needs.",
    "whyItExists": "Internal models change constantly; a public API cannot. A separate serialization step decouples the two, so a table rename does not break customers and secrets are not exposed by accident. The alternative is returning models directly, which is faster to write and a recurring source of leaks and breaking changes.",
    "whenToUse": "Use an explicit serializer or response model for every public or customer-facing endpoint, and for webhooks you send. It is especially important when the data model contains sensitive or internal fields, or when you expect to version the API.",
    "whenNotToUse": "For a throwaway internal tool, returning a small plain object is fine, but still never return raw database rows with credentials. Do not add a heavy mapping framework when a 10-line function does the job. For very large exports, stream newline-delimited JSON or CSV instead of building one giant object.",
    "commonMistakes": [
      "Returning the ORM or database object directly, exposing hashes, internal flags and future columns.",
      "Sending money as floating point numbers, then arguing over cent differences.",
      "Mixing date formats or local time zones instead of ISO 8601 in UTC.",
      "Omitting a key in some responses and sending null in others, so clients cannot rely on either.",
      "Sending 64-bit ids as JSON numbers; JavaScript clients silently round them."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For a row with `id, email, password_hash, created_at, is_admin`, decide which fields appear in a customer-facing response, their JSON types, and the date and id formats. Say why for each exclusion."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write `serializeOrder` and `serializeOrderList` for orders with line items, using integer cents, ISO dates and a `{data, nextCursor}` envelope. Test with a fixture."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: add a serializer layer to a small orders API, plus a test that fails if any response contains a key outside an allowlist."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: feed it BigInt ids, invalid dates, NaN, Infinity, nested cycles and a 100k-row list. Record which crash or silently corrupt, and add handling and a size cap."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page response format guide for a customer: casing, null rules, date and money formats, id types, envelope shape, and the rule for what counts as a breaking response change."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why not return the database row directly?",
        "answer": "It couples the public contract to your schema and risks exposing sensitive or internal fields, including any column added later. An explicit serializer makes every exposed field a conscious decision and lets the schema change freely."
      },
      {
        "question": "How should you represent money and dates in JSON?",
        "answer": "Money as integer minor units (cents) plus a currency code, because floats cannot represent decimals exactly. Dates as ISO 8601 strings in UTC, which every language parses and sorts correctly."
      },
      {
        "question": "A single bad row causes the whole list endpoint to return 500. What do you do?",
        "answer": "Find the row and the exact serialization failure, such as an invalid date or an unexpected type. Fix the data and make the serializer robust, usually with a null fallback and an error log for that field, rather than failing the entire list. Add a test with that bad shape."
      },
      {
        "question": "Why wrap list responses in an object?",
        "answer": "A top-level array cannot grow metadata. With `{data: [...], nextCursor}` you can add paging, totals or warnings later without a breaking change. It also avoids older JSON-array security concerns."
      },
      {
        "question": "A customer reports an id that changed digits. Why?",
        "answer": "The id exceeds 2^53 and was sent as a JSON number, so a JavaScript client rounded it. Send large ids as strings from the start; changing that later is a breaking change that needs a new version."
      },
      {
        "question": "How do you keep serializers from drifting from the docs?",
        "answer": "Generate or validate against the OpenAPI schema in CI, with contract tests that serialize fixtures and compare to it. Drift then fails a build instead of surprising a customer."
      }
    ],
    "relatedTopics": [
      "rest-api-architecture",
      "api-versioning",
      "request-validation",
      "pagination-and-filtering",
      "api-documentation-with-openapi"
    ],
    "keywords": [
      "serialization",
      "JSON",
      "DTO",
      "ISO 8601",
      "contract",
      "BigInt",
      "public API shape"
    ]
  },
  {
    "id": "pagination-and-filtering",
    "title": "Pagination and filtering",
    "level": "beginner",
    "description": "Phase 2 (Backend): returning big lists in small, stable pages and letting clients narrow results safely, with cursors instead of offsets at scale.",
    "explanation": "**Pagination** means returning a long list in small **pages** instead of all at once. **Filtering** (and sorting) lets the client narrow the list. Without both, one `GET /orders` on a customer's real data returns hundreds of thousands of rows: the database scans everything, the server buffers it, the network ships it, and.\n\nTwo main styles:\n- **Offset/limit** (`?limit=20&offset=40`, SQL `LIMIT 20 OFFSET 40`): simple, lets users jump to page 7, but the database must read and discard all skipped rows, so deep pages get slower, and an insert or delete between requests shifts every later page.\n- **Cursor/keyset** (`?limit=20&after=<cursor>`): the cursor encodes the last row seen, and the query becomes `WHERE (created_at, id) < (?, ?) ORDER BY created_at DESC, id DESC LIMIT 21`. With an index on those columns the database jumps straight there. Cost stays flat and pages stay stable under inserts. Trade-off: no jump-to-page-N, and the sort must be fixed and unique.\n\nDetails a senior must get right:\n- **Total order**: always add a unique tie-breaker (usually `id`) to the sort, or rows with equal values repeat or vanish between pages.\n- **Fetch limit + 1** rows to know whether a next page exists without a separate `COUNT(*)`, which is slow on big tables. Offer a total count only if truly needed.\n- **Opaque cursors**: encode them (commonly base64 of the sort keys, ideally signed) so clients do not build them by hand and you can change internals later.\n- **Cap and default** `limit` (for example default 20, max 100) on the server.\n- **Filtering**: allowlist the filterable and sortable fields, validate values, and make sure each has an index. Never splice client text into SQL, including the `ORDER BY` column name.\n\n**What actually goes wrong in production:**\n1. **Duplicates and gaps with offset.** An integration syncing orders pages through while new orders arrive; every insert shifts rows down, so the client sees one order twice and, after deletes, silently misses another. Fix: keyset pagination on a stable sort, or sync by an `updated_since` filter.\n2. **Deep pages time out.** A script walks `offset=900000`; each request scans 900k rows and hammers the database. Fix: cursors, a max depth, rate limits.\n3. **Unindexed filter or sort.** A new `?status=` filter works in staging, then does a full scan on a 50M-row table. Fix: allowlist filters, add the index first, check the query plan.",
    "analogy": "Offset is asking a librarian to count to the 900,000th book on the shelf every time you want the next ten. A cursor is a bookmark: you open straight to where you stopped.",
    "examples": [
      {
        "title": "Cursor pagination over an in-memory list (runnable)",
        "code": "const items = Array.from({ length: 25 }, (_, i) => ({ id: i + 1, name: \"item\" + (i + 1) }));\n\nfunction listItems({ limit = 10, after = null } = {}) {\n  const size = Math.min(Math.max(Number(limit) || 10, 1), 100);\n  const afterId = after === null ? 0 : Number(Buffer.from(after, \"base64url\").toString());\n  const rows = items.filter((item) => item.id > afterId).slice(0, size + 1);\n  const page = rows.slice(0, size);\n  const hasMore = rows.length > size;\n  const nextCursor = hasMore ? Buffer.from(String(page.at(-1).id)).toString(\"base64url\") : null;\n  return { data: page, nextCursor };\n}\n\nlet cursor = null;\ndo {\n  const result = listItems({ limit: 10, after: cursor });\n  console.log(result.data.map((item) => item.id).join(\",\"), \"next:\", result.nextCursor);\n  cursor = result.nextCursor;\n} while (cursor);",
        "explanation": "Prints three pages (10, 10 and 5 items) and ends when nextCursor is null. A real endpoint does the same with an indexed WHERE id > ? ORDER BY id LIMIT ? query.",
        "walkthrough": [
          {
            "code": "const size = Math.min(Math.max(Number(limit) || 10, 1), 100);",
            "explanation": "Clamp the client's limit to 1-100 and default to 10, so nobody can request a million rows or send garbage."
          },
          {
            "code": "const afterId = after === null ? 0 : Number(Buffer.from(after, \"base64url\").toString());",
            "explanation": "Decode the opaque cursor back into the last id seen. No cursor means start from the beginning."
          },
          {
            "code": "const rows = items.filter((item) => item.id > afterId).slice(0, size + 1);",
            "explanation": "Take rows strictly after the cursor and fetch one extra. In SQL this is WHERE id > ? ORDER BY id LIMIT size+1."
          },
          {
            "code": "const nextCursor = hasMore ? Buffer.from(String(page.at(-1).id)).toString(\"base64url\") : null;",
            "explanation": "Encode the last row of this page as the next cursor, or null to signal the end."
          }
        ]
      },
      {
        "title": "Why offset breaks under inserts, and a bad cursor (runnable)",
        "code": "const table = [5, 4, 3, 2, 1].map((id) => ({ id }));\n\nconst byOffset = (offset, size) => table.slice(offset, offset + size).map((row) => row.id);\nconst byCursor = (afterId, size) =>\n  table.filter((row) => afterId === null || row.id < afterId).slice(0, size).map((row) => row.id);\n\nconst offsetPage1 = byOffset(0, 2);\nconst cursorPage1 = byCursor(null, 2);\ntable.unshift({ id: 6 });\nconsole.log(\"offset:\", offsetPage1, byOffset(2, 2));\nconsole.log(\"cursor:\", cursorPage1, byCursor(cursorPage1.at(-1), 2));\n\nfunction decodeCursor(raw) {\n  const value = Number(Buffer.from(String(raw), \"base64url\").toString());\n  if (!Number.isInteger(value) || value < 0) {\n    const error = new Error(\"Invalid cursor\");\n    error.status = 400;\n    throw error;\n  }\n  return value;\n}\ntry {\n  decodeCursor(\"not-a-cursor!\");\n} catch (error) {\n  console.log(error.status, error.message);\n}",
        "explanation": "A new row arrives between page 1 and page 2. Offset shows item 4 twice; the cursor continues cleanly with 3, 2. The last lines show a malformed cursor rejected as a 400 instead of crashing or returning wrong data."
      }
    ],
    "howItWorks": "The request carries limit, an optional cursor, and allowlisted filters. The server validates each, builds one query with a fixed total order, runs it with LIMIT limit+1, and trims the extra row. The response returns the items plus a next cursor (or null), commonly in an envelope like {data, nextCursor}, or in a Link header.\n\nA composite index (filter columns first, then sort columns) lets the database walk from the cursor and stop after limit+1 entries.",
    "whyItExists": "Unbounded lists crash clients, waste bandwidth and let one request load the database. A page-size contract keeps latency and memory predictable. Offset is the easy default, cursors are what you move to when tables grow or data changes while clients read.",
    "whenToUse": "Any endpoint returning a list that can grow, and every export or sync API an integration will loop over. Use cursors for large, fast-changing or sync-style data, and offset for small admin tables where people want to jump to page N.",
    "whenNotToUse": "Tiny fixed lists (countries, roles) need no paging. For full bulk exports use an async job that produces a file, and for incremental sync consider an updated_since filter or change feed rather than paging the live table.",
    "commonMistakes": [
      "Sorting by a non-unique column (such as created_at) with no id tie-breaker, so rows repeat or vanish across pages.",
      "Offset on huge tables, so page 10,000 is far slower than page 1.",
      "Running COUNT(*) on every request to show 'page X of Y' when a has-more flag is enough.",
      "Accepting any sort or filter field from the client, so users hit unindexed columns or inject SQL through the column name.",
      "No server-side max limit, so ?limit=1000000 is a denial-of-service switch."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain in your own words why offset pagination shows a duplicate when a row is inserted between page 1 and page 2, and why a cursor does not. Draw the list before and after."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement GET /items?limit=&after=&status= as a small Node or Python server over an in-memory array: clamp limit, allowlist status, return {data, nextCursor}, and return 400 for a bad cursor."
      },
      {
        "difficulty": "Medium",
        "prompt": "Project: add pagination to a mini orders API on SQLite sorted by (created_at DESC, id DESC) with a composite index. Use EXPLAIN QUERY PLAN to show the index is used."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: seed 200k rows and time offset=190000 against a cursor. Then insert rows while paging and count duplicates. Finally send forged cursors and limit=-5, and confirm clean 400s."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page API note for an integrator: paging contract, cursor rules, max limit, sort guarantee, how to resume after a failure, and the filter allowlist."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why prefer cursor pagination to offset for a big table?",
        "answer": "Offset makes the database read and discard every skipped row, so cost grows with page depth, and inserts or deletes shift pages, causing duplicates and gaps. A cursor turns the position into an indexed WHERE clause, so cost is flat and pages are stable. You lose jump-to-page-N."
      },
      {
        "question": "Why add id to the ORDER BY when sorting by created_at?",
        "answer": "created_at is rarely unique, so rows with equal timestamps can come back in different orders on different queries. A unique tie-breaker gives a total order, so keyset comparison on (created_at, id) never repeats or skips a row."
      },
      {
        "question": "A partner says their nightly sync is missing orders. How do you investigate?",
        "answer": "Check whether they page by offset on a changing table, which silently skips rows after deletes or shifts. Compare their counts with a stable query, then move them to cursor paging or an updated_since filter with a stable sort. Document that contract."
      },
      {
        "question": "How do you handle 'total count' requests?",
        "answer": "Ask whether the UI really needs it. COUNT(*) on a filtered large table is expensive, so offer a has-more flag by default, and if a count is required, make it optional, cached or explicitly approximate."
      },
      {
        "question": "How would you let customers filter and sort on many fields safely?",
        "answer": "Allowlist fields, map each to a known column, validate types, and only expose ones with a supporting index. Build SQL with bound parameters, and map the sort name to a fixed ORDER BY fragment instead of using client text."
      },
      {
        "question": "What should a cursor contain, and what if it is tampered with?",
        "answer": "Commonly the last row's sort keys, encoded so clients treat it as opaque, optionally signed and with a filter hash so it cannot be reused on a different query. On any decode or signature failure return 400 INVALID_CURSOR, never a 500."
      }
    ],
    "relatedTopics": [
      "rest-api-architecture",
      "request-validation",
      "indexes-and-b-tree-indexes",
      "rate-limiting"
    ],
    "keywords": [
      "pagination",
      "cursor",
      "keyset",
      "offset",
      "filtering",
      "sorting"
    ]
  },
  {
    "id": "error-handling-and-error-contracts",
    "title": "Error handling and error contracts",
    "level": "beginner",
    "description": "Phase 2 (Backend): returning every error in one predictable, safe shape that clients can act on, and keeping internals out of responses.",
    "explanation": "An **error contract** is the promise about what your API returns when something fails: the HTTP status, a stable machine-readable **code**, a human **message**, optional **details**, and a **request id**. Clients write code against it: show the user a form error, retry later, or page someone. If errors come back in five shapes (a bare string, an HTML stack trace, `{err: ...}`), every integration needs special cases and breaks on each change.\n\nA common shape, and a good default (the IETF standard **RFC 9457 Problem Details**, formerly 7807, is a similar format worth knowing):\n`{\"error\": {\"code\": \"VALIDATION_FAILED\", \"message\": \"Invalid input\", \"details\": [{\"field\": \"email\", \"problem\": \"not an email\"}], \"requestId\": \"req-123\"}}`\nThe **status** says the class of problem, the **code** says exactly which, and the code is the part clients branch on. Renaming a code is a breaking change; messages can be reworded freely.\n\nChoosing statuses: **4xx** means the client can fix it (400 malformed, 401 not authenticated, 403 not allowed, 404 not found, 409 conflict, 422 semantically invalid, 429 slow down). **5xx** means your side failed (500 bug, 502/503/504 dependency down or timed out). Do not return 200 with an error inside, and do not return 500 for bad input.\n\nImplementation pattern: define typed errors (an `AppError` with status, code, message), throw them anywhere in business code, and let **one central handler** (an error middleware) convert them to the contract. Anything it does not recognise becomes a generic 500: log the full exception with the request id server-side, and tell the client only the id. Never leak stack traces, SQL or paths.\n\n**What actually goes wrong in production:**\n1. **Leaked internals.** A DB error message in a response reveals table names, helping attackers and confusing customers. Fix: central handler; details only in logs.\n2. **Retry storms and double charges.** A client retries every 5xx, including a POST /payments that actually succeeded. Fix: honest statuses, Retry-After, and idempotency keys for writes.\n3. **Unfixable support tickets.** 'It just says error' with no id means digging through logs blind. Fix: a requestId in every error body and log line.",
    "analogy": "An error contract is a hospital triage tag: a colour for urgency (status), a precise diagnosis code (code), a note a patient can read (message), and a chart number (requestId) so staff can find the full record.",
    "examples": [
      {
        "title": "One central function turns any failure into the contract (runnable)",
        "code": "class AppError extends Error {\n  constructor(status, code, message, details) {\n    super(message);\n    this.status = status;\n    this.code = code;\n    this.details = details;\n  }\n}\n\nfunction toErrorResponse(error, requestId) {\n  if (error instanceof AppError) {\n    const body = { code: error.code, message: error.message, requestId };\n    if (error.details) body.details = error.details;\n    return { status: error.status, body: { error: body } };\n  }\n  console.error(requestId, error.message);\n  const body = { code: \"INTERNAL\", message: \"Something went wrong. Quote this requestId to support.\", requestId };\n  return { status: 500, body: { error: body } };\n}\n\nconst cases = [\n  new AppError(422, \"VALIDATION_FAILED\", \"Invalid input\", [{ field: \"email\", problem: \"not an email\" }]),\n  new AppError(404, \"ORDER_NOT_FOUND\", \"No order with that id\"),\n  new TypeError(\"Cannot read properties of undefined (reading 'total')\"),\n];\ncases.forEach((error, i) => console.log(JSON.stringify(toErrorResponse(error, \"req-\" + i))));",
        "explanation": "Known AppErrors keep their status and code. The unexpected TypeError is logged server-side with the request id and returned as a generic 500, with no property names or stack trace in the response.",
        "walkthrough": [
          {
            "code": "class AppError extends Error {",
            "explanation": "A typed error carries the HTTP status and a stable code, so business code can throw it from anywhere."
          },
          {
            "code": "if (error instanceof AppError) {",
            "explanation": "Expected failures are safe to show: we wrote their messages."
          },
          {
            "code": "console.error(requestId, error.message);",
            "explanation": "Anything else is a bug. Log it with the request id for the engineers."
          },
          {
            "code": "const body = { code: \"INTERNAL\", message: \"Something went wrong. Quote this requestId to support.\", requestId };",
            "explanation": "The client gets a generic message and the id. "
          }
        ]
      },
      {
        "title": "A client that branches on status and code (runnable, localhost)",
        "code": "const http = require(\"node:http\");\nconst responses = { \"/limited\": [429, \"RATE_LIMITED\"], \"/bad\": [422, \"VALIDATION_FAILED\"], \"/bug\": [500, \"INTERNAL\"] };\nconst server = http.createServer((req, res) => {\n  const [status, code] = responses[req.url];\n  res.writeHead(status, { \"content-type\": \"application/json\" });\n  res.end(JSON.stringify({ error: { code, requestId: \"req-\" + status } }));\n});\nconst get = (url) =>\n  new Promise((resolve) =>\n    http.get(url, async (res) => {\n      let text = \"\";\n      for await (const chunk of res) text += chunk;\n      resolve({ status: res.statusCode, error: JSON.parse(text).error });\n    }),\n  );\nasync function callWithRetry(url) {\n  for (let attempt = 1; attempt <= 3; attempt++) {\n    const { status, error } = await get(url);\n    const retryable = status === 429 || status >= 500;\n    console.log(url.split(\"/\").pop(), \"attempt\", attempt, error.code, retryable ? \"-> retry\" : \"-> give up\");\n    if (!retryable) return;\n  }\n}\nserver.listen(0, async () => {\n  const base = \"http://127.0.0.1:\" + server.address().port;\n  for (const path of Object.keys(responses)) await callWithRetry(base + path);\n  server.close();\n});",
        "explanation": "A tiny local server returns three failures. The client retries 429 and 5xx a bounded number of times and gives up immediately on 422, because the same request will never succeed. In production add backoff, and idempotency keys for writes."
      }
    ],
    "howItWorks": "A request enters, handlers and services throw typed errors (or an unexpected exception escapes). The framework routes the exception to the error handler registered last. It maps AppError to status, code and message, logs with the request id, and serialises the body. Async errors must reach it too: older Express needed next(err) or a wrapper, Express 5 forwards rejected promises.\n\nValidation errors list every failing field in details. Rate-limit and overload errors add Retry-After. Log 4xx at info or warn and 5xx at error, so alerts fire on your bugs, not a user's typo.",
    "whyItExists": "Clients cannot handle failures they cannot predict. A single contract lets frontends, partner integrations and monitoring react by code, keeps secrets out of responses, and gives support a handle (the request id) to find the cause quickly.",
    "whenToUse": "Every API from day one, and especially ones other teams or customers integrate with. Publish the list of codes in the API docs and treat adding or renaming one like any API change.",
    "whenNotToUse": "Internal-only throwaway scripts do not need a formal envelope. GraphQL reports errors in the response's errors array, so follow that protocol's conventions there.",
    "commonMistakes": [
      "Returning 200 with {success: false}, which breaks caches, proxies, monitors and client retry logic.",
      "Using 500 for validation or not-found cases, which pages on-call for user mistakes.",
      "Sending raw exception messages or stack traces to the client.",
      "Making clients parse the human message instead of a stable code, so rewording text breaks integrations.",
      "Empty catch blocks or catching everything and continuing as if nothing failed."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify these into the right status and code: missing auth token, valid token but wrong tenant, duplicate email, malformed JSON, payment gateway timeout, a null-pointer bug. Say which are retryable."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement an AppError class and a central error handler in a small Node or Python HTTP server. Cover validation, not found, and an unexpected exception, all in one JSON shape with a requestId."
      },
      {
        "difficulty": "Medium",
        "prompt": "Project: take a mini orders API and replace every ad hoc res.status(...).send(...) error with thrown typed errors. Add the request id to logs and responses."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: throw inside an async handler, inside a middleware, and with a malformed body. Verify none escapes as an HTML page or stack trace, and the process does not crash."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the error catalogue for your API as one page: each code, status, meaning, retryable yes/no, and what the client should do. Include the versioning rule for adding or removing codes."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What belongs in an error response, and what must stay out?",
        "answer": "Include status, a stable code, a human message, field-level details when relevant, and a request id. Keep out stack traces, SQL, internal paths and hostnames."
      },
      {
        "question": "401 versus 403?",
        "answer": "401 means the caller is not authenticated (missing or invalid credentials). 403 means they are authenticated but not allowed. Returning 404 instead of 403 hides that a resource exists, a deliberate trade-off."
      },
      {
        "question": "A customer's retry logic double-charged cards after your API returned 500. What do you change?",
        "answer": "Make writes idempotent with a client-supplied idempotency key stored server-side, so a retry returns the original result. Return honest statuses, document which are safe to retry, and look at why the first request returned 500 after the charge succeeded."
      },
      {
        "question": "Why do clients branch on code, not message?",
        "answer": "The message is for humans and may be reworded or translated. The code is a versioned contract: changing it is breaking, changing a message is not."
      },
      {
        "question": "Where should error handling live in the codebase?",
        "answer": "Business code throws typed errors, and one central handler at the edge translates them to HTTP and logs. That keeps domain code free of HTTP, avoids inconsistent formats, and gives one place to fix leaks."
      },
      {
        "question": "When is catching and swallowing an error acceptable?",
        "answer": "Rarely: for a best-effort, non-critical action such as a cache write or analytics event, and even then log it. Catch the narrowest error you can handle, and rethrow or surface everything else."
      }
    ],
    "relatedTopics": [
      "rest-api-architecture",
      "request-validation",
      "middleware",
      "rate-limiting"
    ],
    "keywords": [
      "error contract",
      "RFC 9457",
      "status codes",
      "requestId",
      "idempotency",
      "error handler"
    ]
  },
  {
    "id": "middleware",
    "title": "Middleware",
    "level": "beginner",
    "description": "Phase 2 (Backend): composable functions around your handler that implement shared concerns like auth, logging and error handling, and why their order matters.",
    "explanation": "**Middleware** is a function that sits between the incoming request and your final handler. Each one receives the request context and a **next** function. It can do work before calling next (check auth, parse the body, start a timer), after next returns (log the status, add headers), or skip next and respond itself (reject with 401). Chained together they form a **pipeline**, so cross-cutting concerns are written once instead of in every route.\n\nTypical concerns: request id and logging, CORS and security headers, body parsing, authentication then authorisation, rate limiting, input validation, response compression, and a final **error handler**. Express, Koa, Fastify (hooks), ASP.NET Core and Django all have this idea in different forms. Express passes `(req, res, next)`; Koa's middleware is async and awaits `next()`, so code after it runs on the way back out like an onion.\n\n**Order is behaviour.** The chain runs in the order registered: request id first (so everything can log it), then logging, then security and rate limiting (cheap rejections early), then parsing, auth, validation, the handler, and the error handler last. Put auth after a route and that route is public. Put the body parser after a middleware that reads the body and it sees nothing.\n\nContract rules: every middleware must do exactly one of three things on every path: call next, send a response, or throw. Call next at most once. Async middleware must propagate rejections to the error handler. Pass data forward on the request context (for example `ctx.user`), not globals.\n\n**What actually goes wrong in production:**\n1. **Hung requests.** A middleware takes a branch where it neither responds nor calls next, so requests wait until a proxy times out. Fix: tests for every branch, and a request timeout.\n2. **Auth bypass by ordering.** A route or static folder is mounted above the auth middleware, exposing data. Fix: apply auth at the router level by default and allowlist public routes, plus an integration test that hits each protected route without a token.\n3. **Double response or double next.** Calling next twice runs the handler twice (two charges) or errors with 'headers already sent'. Fix: return after responding, and guard in tests.\n4. **Unhandled async errors.** A rejected promise in a middleware crashes the process or hangs. Fix: an error boundary that catches everything and turns it into the error contract.",
    "analogy": "Middleware is airport security: each checkpoint (ticket check, ID, scanner) can wave you through, stop you, or add a sticker, and the order matters. Boarding the plane (your handler) comes last.",
    "examples": [
      {
        "title": "A compose function with timing, auth and a handler (runnable)",
        "code": "function compose(middlewares) {\n  const run = async (ctx, i) => {\n    if (i < middlewares.length) await middlewares[i](ctx, () => run(ctx, i + 1));\n  };\n  return (ctx) => run(ctx, 0);\n}\nconst timing = async (ctx, next) => {\n  const start = Date.now();\n  await next();\n  console.log(ctx.path, ctx.status, \"took\", Date.now() - start, \"ms\");\n};\nconst auth = async (ctx, next) => {\n  if (ctx.headers.token !== \"secret\") {\n    ctx.status = 401;\n    return;\n  }\n  ctx.user = \"ana\";\n  await next();\n};\nconst handler = async (ctx) => {\n  ctx.status = 200;\n  ctx.body = \"hello \" + ctx.user;\n};\nconst app = compose([timing, auth, handler]);\n(async () => {\n  await app({ path: \"/me\", headers: { token: \"secret\" } });\n  await app({ path: \"/me\", headers: {} });\n})();",
        "explanation": "The authorised request runs timing, auth, handler, then timing resumes and logs 200. The unauthorised one stops in auth (401), the handler never runs, and timing still logs on the way back out.",
        "walkthrough": [
          {
            "code": "const run = async (ctx, i) => {",
            "explanation": "run(i) executes middleware number i. Each gets the shared context and a next function."
          },
          {
            "code": "if (i < middlewares.length) await middlewares[i](ctx, () => run(ctx, i + 1));",
            "explanation": "next simply runs the following middleware. Awaiting it lets code after next() execute on the way back."
          },
          {
            "code": "await next();\n  console.log(ctx.path, ctx.status, \"took\", Date.now() - start, \"ms\");",
            "explanation": "Timing wraps everything inside it: start, run the rest of the chain, then log with the final status."
          },
          {
            "code": "ctx.status = 401;\n    return;",
            "explanation": "Auth rejects by setting a status and not calling next. Everything after it is skipped."
          },
          {
            "code": "ctx.user = \"ana\";",
            "explanation": "Auth passes its result forward on the context so the handler can use it."
          }
        ]
      },
      {
        "title": "Error boundary and the double-next guard (runnable)",
        "code": "function compose(middlewares) {\n  return async (ctx) => {\n    let last = -1;\n    const run = async (i) => {\n      if (i <= last) throw new Error(\"next() called twice\");\n      last = i;\n      if (i < middlewares.length) await middlewares[i](ctx, () => run(i + 1));\n    };\n    await run(0);\n  };\n}\nconst errorBoundary = async (ctx, next) => {\n  try {\n    await next();\n  } catch (error) {\n    ctx.status = 500;\n    console.log(\"caught:\", error.message);\n  }\n};\nconst buggyRetry = async (ctx, next) => { await next(); await next(); };\nconst slowDb = async () => Promise.reject(new Error(\"db timeout\"));\nconst stacks = [[errorBoundary, slowDb], [errorBoundary, buggyRetry, async () => {}]];\n(async () => {\n  for (const stack of stacks) {\n    const ctx = {};\n    await compose(stack)(ctx);\n    console.log(ctx.status);\n  }\n})();",
        "explanation": "Case 1: a failing downstream call rejects and the outer error boundary turns it into a 500 instead of crashing. Case 2: a buggy middleware calls next twice, which would run the handler twice, so the compose function throws and the boundary reports it."
      }
    ],
    "howItWorks": "The framework keeps an ordered list. For each request it calls the first function with the request context and a next callback; next calls the second, and so on, ending at the route handler. When the handler returns, control unwinds back through each middleware, which is why Koa-style code placed after await next() sees the response. Express runs middleware without that async unwinding, so it hooks response events (like finish) for post-handler work.\n\nErrors travel a separate path: a throw or rejected promise skips to the next error-handling middleware (in Express, four arguments, registered after the routes). Routers apply middleware to a path prefix, such as auth on /api.",
    "whyItExists": "Authentication, logging and error formatting apply to nearly every route. Without a pipeline they get copy-pasted into each handler, drift apart, and get forgotten on the one route that matters. Middleware gives one place to implement and one place to fix.",
    "whenToUse": "Cross-cutting concerns that apply to many routes: auth, request ids, logging, rate limits, CORS, parsing, validation, metrics and error handling.",
    "whenNotToUse": "Logic specific to one use case belongs in the handler or service, not a middleware that has to guess which route it is on. Heavy business rules in the pipeline are hard to test and reason about, so keep domain logic in services.",
    "commonMistakes": [
      "Registering auth after the routes or static files it should protect.",
      "A branch that neither calls next nor sends a response, hanging the request.",
      "Calling next() after already sending a response, or twice.",
      "Putting the error handler before the routes, so it never sees their errors.",
      "Doing slow work (a network call per request) in a global middleware without a timeout or caching."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the middleware order for a JSON API with logging, CORS, rate limiting, auth, validation and an error handler. Explain what breaks if auth and the body parser swap places."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write request-id and logging middleware with Node's http module, giving each request an id that appears in every log line and the X-Request-Id response header."
      },
      {
        "difficulty": "Medium",
        "prompt": "Project: build a mini notes API with an auth middleware (a token to user lookup), a validation middleware for POST bodies, and a central error handler, all in one pipeline."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: add a middleware that forgets next(), one that calls it twice, one that throws asynchronously, and one mounted too late. Show each symptom and add a test or guard for it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a short runbook: the canonical middleware order for your service with the reason for each position, how to add a new one safely, and the checklist (next/respond/throw, async errors, tests) for review."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is middleware, in one sentence?",
        "answer": "A function in a request pipeline that can act before and after the handler, short-circuit with its own response, or pass control on via next, used for cross-cutting concerns like auth and logging."
      },
      {
        "question": "Why does the order of middleware matter?",
        "answer": "They run in registration order, so each depends on work done earlier: auth needs parsed headers, validation needs a parsed body, and anything mounted after a route never protects it. Wrong order causes both bugs and security holes."
      },
      {
        "question": "Users report some requests hang forever after a new middleware shipped. What do you check?",
        "answer": "Look for a code path that neither calls next nor responds, often an early return or an unawaited async call whose rejection is lost. Add a request timeout, reproduce with the failing input, and add a test for each branch."
      },
      {
        "question": "How do you handle errors thrown inside middleware?",
        "answer": "Route them to a single error handler registered last, which maps known typed errors to the error contract and everything else to a generic 500 plus a log. Make sure async rejections are caught or forwarded, which depends on the framework version."
      },
      {
        "question": "Where would you put authentication versus authorisation?",
        "answer": "Authentication (who are you) is a global or router-level middleware that sets the user on the context. Authorisation (may you do this) is usually per route or in the service, since it depends on the resource and action."
      },
      {
        "question": "When is middleware the wrong tool?",
        "answer": "When the logic is about one specific use case or needs domain data, such as pricing rules. Hiding that in the pipeline makes the flow implicit and hard to test, so put it in a service called from the handler."
      }
    ],
    "relatedTopics": [
      "error-handling-and-error-contracts",
      "request-validation",
      "rate-limiting",
      "rest-api-architecture"
    ],
    "keywords": [
      "middleware",
      "pipeline",
      "next",
      "Express",
      "Koa",
      "auth",
      "error handler"
    ]
  },
  {
    "id": "dependency-injection",
    "title": "Dependency injection",
    "level": "beginner",
    "description": "Phase 2 (Backend): passing a component's collaborators in from outside, with a composition root, so code is easy to swap, test and reason about.",
    "explanation": "A **dependency** is anything your code needs to do its job: a database, a payment gateway, the clock, a logger, an HTTP client. **Dependency injection (DI)** means a component receives its dependencies from the outside (usually as constructor or function arguments) instead of creating them or reaching for globals. `new StripeClient()` inside `checkout()` hard-wires you to Stripe; `checkout({paymentGateway})` lets the caller decide.\n\nWhy bother: the same service now runs with the real database in production and an in-memory **fake** in a unit test, with a sandbox gateway for a customer demo, or with a different vendor per customer. When a customer swaps their CRM or identity provider, you write one adapter and change one line of wiring.\n\nPieces to know:\n- **Interface (or just a shape)**: what the component needs, such as `charge(amount)`, not which vendor provides it.\n- **Composition root**: the single place near startup where real implementations are created and wired together. Everything else just receives things.\n- **DI container** (NestJS, Spring, .NET): a library that builds the object graph for you from declarations. Optional. Plain constructor or factory injection ('poor man's DI') is enough for most services and is easier to debug.\n- **Lifetimes**: singleton (one shared instance, like a connection pool), per-request (new each request, holds request state), transient (new each use).\n\nTrade-offs: DI adds indirection and wiring. Inject things that do I/O, are non-deterministic (time, randomness, ids), or that you want to swap. Pure helpers (`formatMoney`) can be imported directly.\n\n**What actually goes wrong in production:**\n1. **Hidden globals.** A service imports a module-level database client, so tests hit the real DB or need module mocking, and a config change touches ten files. Fix: inject it and wire in one root.\n2. **Lifetime bugs.** A singleton stores the current user, and two simultaneous requests see each other's data (a serious leak). Fix: keep request state in per-request objects or the context, and share only stateless or thread-safe things like pools.\n3. **Fakes that lie.** Tests pass against an in-memory fake that never times out, then production dies on the first gateway timeout. Fix: make fakes able to fail, and keep a few contract tests that run against the real thing.",
    "analogy": "A lamp that is hard-wired into the wall only works in that house. A lamp with a plug works with any socket, and in a test you can plug it into a safe test socket. The composition root is the electrician who decides which socket each plug goes in.",
    "examples": [
      {
        "title": "A service with injected repo, gateway and clock, tested with fakes (runnable)",
        "code": "function makeOrderService({ orderRepo, paymentGateway, clock }) {\n  return {\n    async checkout(orderId) {\n      const order = await orderRepo.find(orderId);\n      if (!order) throw new Error(\"ORDER_NOT_FOUND\");\n      const receipt = await paymentGateway.charge(order.total);\n      await orderRepo.save({ ...order, paidAt: clock.now(), receipt });\n      return receipt;\n    },\n  };\n}\n\nconst saved = [];\nconst fakes = {\n  orderRepo: { find: async (id) => (id === 1 ? { id, total: 40 } : null), save: async (o) => saved.push(o) },\n  paymentGateway: { charge: async (amount) => \"rcpt-\" + amount },\n  clock: { now: () => \"2024-01-01T00:00:00Z\" },\n};\n\n(async () => {\n  const service = makeOrderService(fakes);\n  console.log(await service.checkout(1), saved);\n  await service.checkout(2).catch((e) => console.log(e.message));\n})();",
        "explanation": "The service never imports a database or a vendor. The same makeOrderService runs here with fakes and in production with real adapters. The fixed clock makes the paidAt value predictable in the assertion.",
        "walkthrough": [
          {
            "code": "function makeOrderService({ orderRepo, paymentGateway, clock }) {",
            "explanation": "The factory declares its three dependencies in the signature, so anyone reading it knows what the service needs."
          },
          {
            "code": "const receipt = await paymentGateway.charge(order.total);",
            "explanation": "The service talks to a shape (charge), not a vendor. Stripe, a bank or a fake all fit."
          },
          {
            "code": "await orderRepo.save({ ...order, paidAt: clock.now(), receipt });",
            "explanation": "Time comes from an injected clock, so tests can freeze it instead of depending on the real time."
          },
          {
            "code": "const service = makeOrderService(fakes);",
            "explanation": "Here the test is the composition root: it chooses the implementations and builds the service."
          }
        ]
      },
      {
        "title": "Injecting a failing gateway, and a shared vs per-request scope (runnable)",
        "code": "function makeService({ gateway }) {\n  return {\n    async pay(amount) {\n      try {\n        return await gateway.charge(amount);\n      } catch (error) {\n        if (error.code === \"TIMEOUT\") return \"PENDING\";\n        throw error;\n      }\n    },\n  };\n}\nconst failingGateway = (code) => ({\n  charge: async () => {\n    throw Object.assign(new Error(\"gateway \" + code), { code });\n  },\n});\nfunction makeRequestScope(sharedPool) {\n  const requestState = { userId: null };\n  return { pool: sharedPool, requestState };\n}\nconst pool = { name: \"db-pool\" };\nconst a = makeRequestScope(pool);\nconst b = makeRequestScope(pool);\na.requestState.userId = \"ana\";\nconsole.log(a.pool === b.pool, b.requestState.userId);\n(async () => {\n  console.log(await makeService({ gateway: failingGateway(\"TIMEOUT\") }).pay(5));\n  await makeService({ gateway: failingGateway(\"DECLINED\") }).pay(5).catch((e) => console.log(e.message));\n})();",
        "explanation": "Because the gateway is injected, we can simulate a timeout (the service degrades to PENDING) and a decline (it rethrows) without any network. The middle lines show the lifetime rule: the pool is shared, but request state must be created per request, or the second scope would see 'ana'."
      }
    ],
    "howItWorks": "At startup the composition root creates the leaf dependencies first (config, database pool, HTTP clients), then the services that need them, then the handlers or controllers that need the services, passing each one what it needs. Request handlers receive ready-made services. In a test, you build the same service with fakes and call it directly.\n\nA container automates this: it resolves the graph by type or token, reuses singletons, and fails at boot if something is missing. The cost is implicit wiring. For small services prefer explicit factories.",
    "whyItExists": "Code that builds its own collaborators cannot be tested without the real ones and cannot be changed without editing it. DI reverses that: components state their needs and a single root decides the implementations, which gives fast isolated tests and cheap swaps of vendors, environments or customer systems.",
    "whenToUse": "Services that do I/O or depend on time or randomness, anywhere you have more than one implementation (real and fake, vendor A and B, per-customer integrations), and any code you want unit tests for.",
    "whenNotToUse": "Small scripts, pure functions and glue code do not need injection, and a DI container for a 200-line service is overkill. Do not wrap everything in interfaces speculatively: add the seam when a second implementation or a test needs it.",
    "commonMistakes": [
      "Importing a global database or client inside business logic and then fighting to mock modules in tests.",
      "Calling the container from inside classes (service locator), which hides dependencies again.",
      "Singletons that hold per-request state such as the current user.",
      "Fakes that always succeed, so failure paths like timeouts are never exercised.",
      "Interfaces for everything, one implementation each, adding indirection without a benefit."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List the hidden dependencies of a function that calls new Date() and a hard-coded API client, and rewrite its signature to take them in."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a notification service that takes an emailSender and a clock, then test it with a fake sender that records messages and a fixed clock."
      },
      {
        "difficulty": "Medium",
        "prompt": "Project: build a mini invoice app with a repository, a tax-rate provider and a PDF renderer, wired in one main() root, with one swap (in-memory repo for a SQLite repo) changing a single line."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: make the fake gateway time out, return malformed data, and succeed twice. Show the service handles each, then add a singleton that leaks request state and write a test that catches it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a short design record: when this codebase injects versus imports directly, where the composition root lives, how lifetimes are assigned, and whether a container is justified."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is dependency injection and why use it?",
        "answer": "A component receives its collaborators from outside instead of creating them. It makes the code testable with fakes, lets you swap implementations (vendor, environment, customer) without editing the component, and makes its needs explicit."
      },
      {
        "question": "Is a DI container required?",
        "answer": "No. Passing arguments to a constructor or factory and wiring in one composition root is DI. Containers help in large apps with many providers and lifetimes, but they add magic and startup-time failures, so many teams do fine without one."
      },
      {
        "question": "A customer wants to replace Salesforce with HubSpot next quarter. How does DI help?",
        "answer": "Define the small interface the app needs (createLead, findContact), put each vendor behind an adapter, and pick one in the composition root from config. Business code does not change."
      },
      {
        "question": "What is the service locator anti-pattern?",
        "answer": "Classes ask a global container for their dependencies at runtime. The dependencies become invisible in signatures, tests must configure a global, and missing ones fail late. Prefer receiving them explicitly."
      },
      {
        "question": "How do you avoid leaking data between requests?",
        "answer": "Never store request-specific state in singletons. Share only stateless or concurrency-safe objects such as pools, and create per-request objects or carry data on the request context. Add a concurrent-request test."
      },
      {
        "question": "What do you inject versus import directly?",
        "answer": "Inject I/O, time, randomness, id generation and anything with multiple implementations or that you need to fake. Import pure functions and constants directly, since injecting them only adds noise."
      }
    ],
    "relatedTopics": [
      "modular-monolith-architecture",
      "middleware",
      "rest-api-architecture",
      "background-jobs"
    ],
    "keywords": [
      "dependency injection",
      "composition root",
      "fakes",
      "inversion of control",
      "lifetimes",
      "container"
    ]
  },
  {
    "id": "background-jobs",
    "title": "Background jobs",
    "level": "beginner",
    "description": "Phase 2 (Backend): moving slow or retryable work out of the request so users do not wait, and surviving crashes, retries and duplicates.",
    "explanation": "A **background job** is work done outside the web request by a separate **worker** process. The request writes a job to a **queue** (a durable list of pending work) and returns at once. Workers pull jobs, run them, and report success or failure.\n\nThe mental model is a small state machine: **queued -> running -> succeeded**, or **running -> failed -> retry (after a delay) -> ... -> dead**. A **dead-letter queue** (DLQ) holds jobs that exhausted their retries so a human can inspect and replay them. A **visibility timeout** (or lease) hides a job from other workers while one works on it; if the worker dies, the lease expires and the job becomes available again.\n\nMost queues give **at-least-once delivery**: a job runs one or more times, never silently zero. Exactly-once is not something you can buy, so you build it: make the job **idempotent** (running it twice has the same effect as once), usually with an **idempotency key** stored alongside the side effect, or by doing the effect and recording it in one database transaction.\n\nRetries need **exponential backoff with jitter** (wait 1s, 2s, 4s... plus randomness) so a recovering partner is not hit by a synchronized stampede. Separate **retryable** errors (timeouts, 503, 429) from **permanent** ones (400, validation failure): retrying a permanent error only burns capacity.\n\n**What actually goes wrong in production**\n\n- **Duplicate side effects**: a worker sends the email, crashes before acknowledging, the lease expires and a second worker sends it again. Fix: idempotency key per logical action, checked before the effect.\n- **Poison job**: one malformed job crashes the worker every time and blocks the line. Fix: a max attempt count, then the DLQ with an alert.\n- **Silent backlog**: workers are down or slow and nobody notices for a day. Fix: alert on queue depth and on the age of the oldest job, not only on errors.\n- **Job outlives its lease**: a slow job runs past the visibility timeout and runs twice at once. Fix: extend the lease with heartbeats or size the timeout above the p99 runtime.\n\nPass **IDs, not payloads**, so a late retry re-reads current state. Put a **timeout** on every job and outbound call.",
    "analogy": "It is dropping a letter in a mailbox: you walk away while the postal service delivers it, and a good postal service tells you when a letter could not be delivered.",
    "examples": [
      {
        "title": "A queue and worker with retries and a dead-letter list (runnable)",
        "language": "javascript",
        "code": "const queue = [];\nconst dead = [];\nlet calls = 0;\n\nasync function sendEmail(job) {\n  calls++;\n  if (calls < 3) throw Object.assign(new Error(\"503 from provider\"), { retryable: true });\n  console.log(\"sent to\", job.to, \"after\", calls, \"calls\");\n}\n\nasync function work(maxAttempts = 4) {\n  while (queue.length) {\n    const job = queue.shift();\n    try {\n      await sendEmail(job);\n    } catch (err) {\n      job.attempts = (job.attempts || 0) + 1;\n      if (!err.retryable || job.attempts >= maxAttempts) { dead.push(job); continue; }\n      const delay = Math.min(1000, 10 * 2 ** job.attempts) * Math.random();\n      console.log(\"retry\", job.attempts, \"in\", Math.round(delay), \"ms\");\n      await new Promise((r) => setTimeout(r, delay));\n      queue.push(job);\n    }\n  }\n  console.log(\"dead letters:\", dead.length);\n}\n\nqueue.push({ to: \"ada@example.com\" });\nwork();",
        "explanation": "The first two calls fail with a retryable error, so the job goes back on the queue after a randomized, growing delay, then succeeds on the third try. A non-retryable error or too many attempts lands the job in `dead`. Real queues persist this state; here it is in memory, so this is a model, not production code.",
        "walkthrough": [
          {
            "code": "queue.push({ to: \"ada@example.com\" });",
            "explanation": "The request handler would do only this, then return 202 to the user."
          },
          {
            "code": "const job = queue.shift();",
            "explanation": "The worker takes the next job. A real queue also hides it behind a lease."
          },
          {
            "code": "await sendEmail(job);",
            "explanation": "The slow, failure-prone work runs here, outside any user request."
          },
          {
            "code": "if (!err.retryable || job.attempts >= maxAttempts) { dead.push(job); continue; }",
            "explanation": "Permanent errors and exhausted retries stop retrying and go to the dead-letter list."
          },
          {
            "code": "Math.min(1000, 10 * 2 ** job.attempts) * Math.random()",
            "explanation": "Exponential backoff, capped, with jitter so many workers do not retry in lockstep."
          }
        ]
      },
      {
        "title": "Failure case: redelivery after a crash, made safe with an idempotency key (runnable)",
        "language": "javascript",
        "code": "const done = new Set();\nconst charges = [];\n\nfunction chargeCustomer(job) {\n  if (done.has(job.key)) return \"skipped duplicate \" + job.key;\n  charges.push({ customer: job.customer, cents: job.cents });\n  done.add(job.key);\n  return \"charged \" + job.customer;\n}\n\nconst job = { key: \"order-42-charge\", customer: \"acme\", cents: 5000 };\n\nconsole.log(chargeCustomer(job));\nconsole.log(\"worker crashed before ack; queue redelivers\");\nconsole.log(chargeCustomer(job));\nconsole.log(\"total charges:\", charges.length);",
        "explanation": "Without the key check the customer is charged twice. In production the key and the effect must be recorded atomically (one DB transaction, or a unique constraint on the key) because an in-memory Set is lost on restart; the Set here only illustrates the logic. If the external system supports idempotency keys itself, pass the same key through."
      }
    ],
    "howItWorks": "1. The API handler validates input, writes the job (type, IDs, idempotency key) to the queue, and returns `202 Accepted` with a job or status id.\n2. A worker polls or is pushed a job and takes a lease on it.\n3. The worker runs it with a timeout. On success it **acknowledges**, which deletes the job. On failure it records the error and schedules a retry with backoff.\n4. After the max attempts the job moves to the DLQ and an alert fires. Someone fixes the cause and **replays** it.\n\nStacks vary: a broker (SQS, RabbitMQ), Redis libraries, or a Postgres table polled with `FOR UPDATE SKIP LOCKED`. A table often suffices at modest volume and lets you enqueue in the same transaction as your data, avoiding 'saved the order, lost the job' (the **outbox pattern**).",
    "whyItExists": "Web requests must answer in seconds, but real work is slow, flaky or bursty. Queues decouple the user's wait from the work, absorb traffic spikes, and give you retries for free. Doing everything inline makes every partner outage your outage.",
    "whenToUse": "Use jobs when work takes over a second or two, calls an unreliable external system, can be retried safely, or must survive a deploy or crash.",
    "whenNotToUse": "Do not queue work the user needs the result of right now (validation, a price quote): do it inline or poll for status. Do not add a broker for a tiny app where a cron job or a database-backed table is enough.",
    "commonMistakes": [
      "Assuming a job runs exactly once; with at-least-once delivery, non-idempotent jobs eventually double-charge or double-email.",
      "Retrying every error forever, including permanent 4xx failures, instead of classifying errors and capping attempts.",
      "Retrying immediately with no backoff or jitter, which hammers a struggling dependency.",
      "Putting large or stale payloads in the job instead of an ID the worker re-reads.",
      "No dead-letter queue and no alert on queue age, so failures pile up unseen.",
      "Enqueueing after the database commit in a separate step, so a crash between the two loses the job."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the lifecycle of a job from queued to succeeded or dead. Mark where the lease, the retry delay and the DLQ appear, and list three kinds of work in a customer system that belong in a job."
      },
      {
        "difficulty": "Medium",
        "prompt": "Build a worker that processes jobs from a JSON file, retries retryable errors with capped exponential backoff and jitter, and moves jobs to a dead-letter file after 5 attempts."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a CSV-import endpoint that returns 202 and a job id, processes rows in a worker, and exposes GET /imports/:id with progress and per-row errors."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: kill the worker after the effect but before the ack, run a job longer than its lease, and enqueue a poison job. Show duplicates, double runs and a stuck queue, then fix each with idempotency keys, heartbeats and a max-attempt DLQ."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook for the queue: how to check depth and oldest-job age, how to inspect and replay the DLQ safely, what alerts exist, and who to page."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a background job and why use one?",
        "answer": "It is work executed by a worker outside the request, fed by a queue. It keeps responses fast, isolates slow or flaky dependencies, and gives retries and buffering during spikes."
      },
      {
        "question": "Why must jobs be idempotent?",
        "answer": "Most queues guarantee at-least-once delivery, so crashes, lease expiry and retries cause the same job to run twice. Idempotency (a stored key, a unique constraint, or a natural upsert) makes the second run harmless."
      },
      {
        "question": "How do you design retries?",
        "answer": "Classify errors as retryable or permanent, use capped exponential backoff with jitter, set a max attempts, and route exhausted jobs to a DLQ with an alert."
      },
      {
        "question": "A customer says they were emailed twice. How do you investigate?",
        "answer": "Check job logs for the same logical action running twice: a redelivery after a crash, a lease shorter than the job, or two enqueues from a client retry. Then add an idempotency key at enqueue time and before the side effect, and compare lease length to job p99 runtime."
      },
      {
        "question": "The queue is growing and workers look healthy. What do you do?",
        "answer": "Compare arrival rate to throughput, check for a slow or blocked downstream, a poison job being retried, or a few huge jobs starving the rest. Scale workers only if the downstream can take it; otherwise add rate limits, separate queues by priority, and fix the bottleneck."
      },
      {
        "question": "Postgres table, Redis or a managed broker: how do you choose?",
        "answer": "At low to moderate volume a Postgres table is simple and lets you enqueue transactionally. A managed broker gives durability, scaling and DLQs with less operational work. I pick the least infrastructure the customer's team can run and on-call after I leave."
      }
    ],
    "relatedTopics": [
      "webhook-implementation",
      "rate-limiting",
      "error-handling-and-error-contracts",
      "service-to-service-communication"
    ],
    "keywords": [
      "queue",
      "worker",
      "retry",
      "idempotency",
      "dead-letter queue",
      "backoff",
      "at-least-once",
      "outbox"
    ]
  },
  {
    "id": "file-uploads-and-downloads",
    "title": "File uploads and downloads",
    "level": "beginner",
    "description": "Phase 2 (Backend): accepting and serving files safely, with size caps, type checks, streaming and permission checks.",
    "explanation": "A file upload is the one place where a stranger hands your server arbitrary bytes. Treat it as hostile input. Browsers send forms with files as **multipart/form-data**: the body is split by a boundary string into parts, each with its own headers (field name, filename, content type) and bytes. APIs also accept a raw body (`PUT` with the file as the body), which is simpler to parse and to stream.\n\nTwo rules shape the design. First, **stream, do not buffer**: read the body in chunks and write it straight to disk or object storage, because loading a 2 GB file into memory takes down the process. Second, **never trust the client**: the filename, the `Content-Type` header and the extension are all attacker-controlled.\n\nValidate on the server with these checks: a hard **size cap** enforced while streaming (a `Content-Length` header can lie or be absent); an **allowlist of types** confirmed by sniffing the first bytes (**magic bytes**, such as `%PDF` for PDF or `89 50 4E 47` for PNG); and **your own storage name** (a random id) instead of the user's filename, which prevents **path traversal** (`../../etc/passwd`) and overwrites.\n\nFor big files, avoid proxying through your app: have the API return a **pre-signed URL**, a time-limited URL signed by your cloud credentials, and let the client upload directly to object storage (S3 and equivalents). Then the app only records metadata and, after upload, verifies size and type.\n\nDownloads need **authorization** on every request (not just an unguessable URL), `Content-Disposition: attachment; filename=...` with a sanitized name, a correct `Content-Type`, and ideally `X-Content-Type-Options: nosniff`. Serve uploaded HTML or SVG as attachments or from another domain, or you host stored XSS.\n\n**What actually goes wrong in production**\n\n- **Memory blowup**: a handler buffers the whole upload; three concurrent 1 GB files crash the pod. Fix: stream with a size cap and a per-route body limit, or use pre-signed uploads.\n- **Disguised file**: an `.jpg` that is really an HTML or executable file. Fix: sniff magic bytes, store under a random name, serve as attachment with nosniff.\n- **Half-written files**: the client disconnects mid-upload and a truncated file looks complete. Fix: write to a temp name, rename only after the length and checksum match, and clean up on abort.",
    "analogy": "It is a loading dock: you inspect every delivery against a checklist, and heavy freight goes to the warehouse door instead of through the front office.",
    "examples": [
      {
        "title": "Validate type and choose a safe storage name (runnable)",
        "language": "javascript",
        "code": "const crypto = require(\"node:crypto\");\nconst path = require(\"node:path\");\n\nconst SIGNATURES = {\n  png: Buffer.from([0x89, 0x50, 0x4e, 0x47]),\n  pdf: Buffer.from(\"%PDF\"),\n};\n\nfunction checkUpload(clientName, bytes, maxBytes = 1024) {\n  if (bytes.length > maxBytes) return { ok: false, reason: \"too large\" };\n  const kind = Object.keys(SIGNATURES).find((k) => bytes.subarray(0, 4).equals(SIGNATURES[k]));\n  if (!kind) return { ok: false, reason: \"unsupported file type\" };\n  const storedAs = crypto.randomUUID() + \".\" + kind;\n  return { ok: true, kind, storedAs, display: path.basename(clientName) };\n}\n\nconst png = Buffer.concat([SIGNATURES.png, Buffer.alloc(8)]);\nconsole.log(checkUpload(\"../../etc/cron.d/evil.png\", png));\nconsole.log(checkUpload(\"invoice.pdf\", Buffer.from(\"<html>not a pdf</html>\")));\nconsole.log(checkUpload(\"big.png\", Buffer.concat([SIGNATURES.png, Buffer.alloc(5000)])));",
        "explanation": "The traversal-style filename never touches the filesystem: storage uses a random UUID, and `path.basename` strips directories from the display name. The second file claims to be a PDF but its first bytes say otherwise, so it is rejected. Magic bytes check only the start of the file; they are one layer, not a guarantee.",
        "walkthrough": [
          {
            "code": "if (bytes.length > maxBytes) return { ok: false, reason: \"too large\" };",
            "explanation": "Enforce the size cap first and cheaply."
          },
          {
            "code": "bytes.subarray(0, 4).equals(SIGNATURES[k])",
            "explanation": "Compare the real leading bytes to an allowlist of known formats instead of trusting the extension or Content-Type."
          },
          {
            "code": "crypto.randomUUID() + \".\" + kind",
            "explanation": "The stored name is generated by you, with an extension from the detected type, so users cannot choose paths or overwrite files."
          },
          {
            "code": "path.basename(clientName)",
            "explanation": "If you keep the original name for display, strip any directory parts."
          }
        ]
      },
      {
        "title": "Failure case: abort a streamed upload that exceeds the cap (runnable, localhost)",
        "language": "javascript",
        "code": "const http = require(\"node:http\");\nconst LIMIT = 100;\n\nconst server = http.createServer((req, res) => {\n  let received = 0;\n  req.on(\"data\", (chunk) => {\n    received += chunk.length;\n    if (received > LIMIT) {\n      res.writeHead(413, { Connection: \"close\" });\n      res.end(\"payload too large\");\n      req.destroy();\n    }\n  });\n  req.on(\"end\", () => {\n    if (!res.writableEnded) res.end(\"stored \" + received + \" bytes\");\n  });\n});\n\nserver.listen(0, () => {\n  const port = server.address().port;\n  let pending = 2;\n  for (const size of [50, 5000]) {\n    const req = http.request({ port, method: \"PUT\" }, (res) => {\n      res.on(\"data\", (d) => console.log(size, \"->\", res.statusCode, String(d)));\n      res.on(\"end\", () => --pending || server.close());\n    });\n    req.on(\"error\", (e) => console.log(size, \"-> cut:\", e.code));\n    req.end(Buffer.alloc(size));\n  }\n});",
        "explanation": "The server counts bytes as they stream in and stops at the limit without ever holding the file in memory. The client may see a 413 or a cut connection; a real handler would also delete any partial temp file."
      }
    ],
    "howItWorks": "1. Client sends the file (multipart form or raw body), or asks your API for a pre-signed URL and uploads to storage directly.\n2. The server streams chunks, counting bytes, and writes to a temp location. Over the cap: abort with `413`.\n3. After the stream ends, verify length and checksum, sniff the type, optionally scan, then move to the final random name and record metadata (owner, size, type, hash) in the database.\n4. Downloads authorize the caller against that metadata, then stream the file or redirect to a short-lived signed URL.",
    "whyItExists": "Files are large, binary and untrusted, which breaks assumptions that work for small JSON bodies: memory, timeouts, content sniffing and path handling. Handling them deliberately avoids outages and some of the most common web vulnerabilities.",
    "whenToUse": "Use streaming uploads for anything beyond a few hundred KB, and pre-signed URLs for large or high-volume files and mobile clients. Use server-side proxying only when you must inspect or transform every byte.",
    "whenNotToUse": "Do not store large files in your relational database or on a single app server's local disk if you run multiple instances; use object storage. Do not accept uploads at all if a link to a document the customer already hosts will do.",
    "commonMistakes": [
      "Trusting the filename or `Content-Type` header, which allows traversal, overwrites and disguised executables.",
      "Reading the whole upload into memory or relying on `Content-Length` as the only size limit.",
      "Serving uploaded HTML or SVG inline from your main domain, creating stored XSS.",
      "Using a public, guessable download URL without checking that the caller owns the file.",
      "Leaving temp files behind when a client disconnects, slowly filling the disk.",
      "Making pre-signed URLs long-lived or reusable, so a leaked link stays valid for days."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain why the filename, Content-Type and extension of an upload cannot be trusted. List four server-side checks that replace them."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a small HTTP server that accepts a raw-body upload, streams it to a temp file, enforces a size cap, and renames it to a random id only if the magic bytes match PNG or PDF."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a document-intake API with POST /documents, owner-only GET /documents/:id download and a list endpoint, metadata in SQLite."
      },
      {
        "difficulty": "Hard",
        "prompt": "Attack your own endpoint: send a traversal filename, a 1 GB body, a PNG-named HTML file and a disconnect halfway. Record what each does to memory, disk and responses, then fix every hole."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a decision record comparing proxy-through-API versus pre-signed direct upload for a customer, covering size limits, security checks, cost, resumability and failure handling."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why stream uploads instead of buffering them?",
        "answer": "Buffering holds the entire file in memory per request, so a few large or concurrent uploads exhaust memory. Streaming keeps memory flat and lets you enforce the size cap as bytes arrive."
      },
      {
        "question": "How do you validate an uploaded file's type?",
        "answer": "Check an allowlist against the file's leading magic bytes rather than the extension or header, and for risky formats re-encode or scan. Store it under a generated name and serve it with a fixed Content-Type and nosniff."
      },
      {
        "question": "What is path traversal in this context?",
        "answer": "A client supplies a filename like `../../app/config` and the server uses it to build a path, writing or reading outside the intended folder. Prevent it by never using client names for paths and by resolving and checking the final path stays inside the upload root."
      },
      {
        "question": "When do you use pre-signed URLs?",
        "answer": "When files are big or numerous, because the bytes bypass your servers and storage scales independently. You still validate afterwards, keep URLs short-lived and scoped to one object, and record metadata only after the upload is confirmed."
      },
      {
        "question": "A customer's uploads fail only on large files behind their proxy. What do you check?",
        "answer": "Body-size limits and timeouts at each hop: reverse proxy, load balancer, app server and framework. Many default to 1 MB or 60 seconds. Then consider chunked or resumable uploads so one dropped connection does not restart everything."
      },
      {
        "question": "How would you protect downloads of sensitive files?",
        "answer": "Authorize every request against ownership or role, never rely on obscure URLs, use short-lived signed links for storage redirects, set attachment disposition and nosniff, and log access for audit."
      }
    ],
    "relatedTopics": [
      "request-validation",
      "rest-api-architecture",
      "error-handling-and-error-contracts",
      "middleware"
    ],
    "keywords": [
      "multipart",
      "streaming",
      "pre-signed URL",
      "magic bytes",
      "path traversal",
      "content-disposition",
      "object storage"
    ]
  },
  {
    "id": "webhook-implementation",
    "title": "Webhook implementation",
    "level": "beginner",
    "description": "Phase 2 (Backend): sending and receiving HTTP callbacks that tell another system an event happened, verified, deduplicated and retried.",
    "explanation": "A **webhook** is an HTTP request one system sends to another when something happens, such as `payment.succeeded`. It replaces **polling** (asking every minute whether anything changed). You expose a URL; the sender `POST`s a JSON event to it. As a forward deployed engineer you will mostly **receive** webhooks from a customer's vendors, and sometimes **send** them to the customer.\n\nReceiving safely rests on three ideas. **Authenticity**: anyone can POST to a public URL, so the sender signs the raw body with a shared secret using **HMAC** (a keyed hash, commonly HMAC-SHA256) and puts the result in a header. You recompute it over the exact raw bytes and compare with a **constant-time** comparison. Parsing and re-serializing JSON first changes the bytes and breaks the signature. **Freshness**: the signature often covers a timestamp, and you reject old ones, so a captured request cannot be **replayed** later. **Idempotency**: senders retry, so the same event can arrive several times and out of order; dedupe by event id.\n\nRespond fast. Senders wait only a few seconds before treating a non-2xx or timeout as failure. The pattern is: verify the signature, store the raw event (or enqueue a job), return `200`, and process asynchronously. Heavy work inline causes timeouts, which cause retries, which cause duplicate load.\n\nSending webhooks well means the mirror image: sign the body, include an event id and timestamp, retry with exponential backoff for a bounded period, give a way to see delivery logs and manually redeliver, and disable endpoints that fail for days. Guard against **SSRF** (a customer URL pointing at your internal network).\n\n**What actually goes wrong in production**\n\n- **Signature mismatch**: middleware parsed the JSON before you hashed it, or a proxy altered whitespace. Fix: capture the raw body bytes and verify those.\n- **Duplicate and out-of-order events**: `order.updated` arrives before `order.created`, or twice. Fix: dedupe by event id and, where order matters, fetch current state from the vendor API or compare versions.\n- **Timeout storms**: slow processing causes the sender to retry, doubling load. Fix: acknowledge immediately, queue the work.\n- **Lost events while you were down**: retries eventually stop. Fix: keep a reconciliation job that periodically lists recent events from the vendor and replays missing ones.",
    "analogy": "It is a doorbell: instead of checking the porch every minute, the visitor tells you when they arrive. You still check who is there before opening the door.",
    "examples": [
      {
        "title": "Sign and verify a webhook with a timestamp (runnable)",
        "language": "javascript",
        "code": "const crypto = require(\"node:crypto\");\nconst SECRET = \"whsec_demo\";\n\nfunction sign(body, timestamp) {\n  return crypto.createHmac(\"sha256\", SECRET).update(timestamp + \".\" + body).digest(\"hex\");\n}\n\nfunction verify(body, timestamp, signature, now = Date.now() / 1000) {\n  if (Math.abs(now - Number(timestamp)) > 300) return \"rejected: stale timestamp\";\n  const expected = Buffer.from(sign(body, timestamp), \"hex\");\n  const given = Buffer.from(signature, \"hex\");\n  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return \"rejected: bad signature\";\n  return \"accepted\";\n}\n\nconst body = JSON.stringify({ id: \"evt_1\", type: \"payment.succeeded\" });\nconst ts = String(Math.floor(Date.now() / 1000));\nconst sig = sign(body, ts);\nconsole.log(verify(body, ts, sig));\nconsole.log(verify(body.replace(\"evt_1\", \"evt_2\"), ts, sig));\nconsole.log(verify(body, ts, sig, Date.now() / 1000 + 3600));",
        "explanation": "The first call is accepted. The second has a tampered body, so the recomputed HMAC differs. The third replays a valid request an hour later and is rejected on the timestamp. Real vendors define their own header names and signed string; copy their exact scheme.",
        "walkthrough": [
          {
            "code": "crypto.createHmac(\"sha256\", SECRET).update(timestamp + \".\" + body)",
            "explanation": "The signature covers the timestamp and the exact body, so neither can be changed without detection."
          },
          {
            "code": "Math.abs(now - Number(timestamp)) > 300",
            "explanation": "Reject requests outside a five-minute window to block replays."
          },
          {
            "code": "Buffer.from(sign(body, timestamp), \"hex\")",
            "explanation": "Recompute the expected signature yourself; never trust the one in the request."
          },
          {
            "code": "crypto.timingSafeEqual(expected, given)",
            "explanation": "Constant-time comparison avoids leaking how many leading characters matched. It throws on unequal lengths, hence the length check first."
          }
        ]
      },
      {
        "title": "Failure case: duplicate and replayed deliveries, acknowledged fast (runnable)",
        "language": "javascript",
        "code": "const seen = new Set();\nconst jobs = [];\n\nfunction receive(event) {\n  if (!event.id || !event.type) return { status: 400 };\n  if (seen.has(event.id)) return { status: 200, note: \"duplicate ignored\" };\n  seen.add(event.id);\n  jobs.push(event);\n  return { status: 200, note: \"queued\" };\n}\n\nconst deliveries = [\n  { id: \"evt_1\", type: \"invoice.paid\" },\n  { id: \"evt_1\", type: \"invoice.paid\" },\n  { id: \"evt_2\", type: \"invoice.voided\" },\n  { type: \"garbage\" },\n];\n\nfor (const event of deliveries) console.log(event.id || \"(no id)\", receive(event));\nconsole.log(\"jobs to process:\", jobs.map((j) => j.id));",
        "explanation": "The handler never does the business work inline: it validates, dedupes by event id, enqueues and returns 200 so the sender stops retrying. The duplicate is acknowledged (not an error, or the sender would keep retrying) but not processed twice. In production the `seen` set must be a database table with a unique constraint on the event id, written in the same transaction as the enqueue."
      }
    ],
    "howItWorks": "1. Register your public HTTPS URL and secret with the sender, and subscribe to the event types you need.\n2. Event happens; sender builds the JSON, signs it, and POSTs with the signature and timestamp headers.\n3. Your endpoint reads the raw body, verifies the signature and timestamp, inserts the event id into a dedupe table, enqueues a job, returns `2xx`.\n4. If you reply non-2xx or time out, the sender retries on its schedule (commonly exponential backoff over hours or days). A worker processes the job idempotently.",
    "whyItExists": "Polling wastes requests and adds delay for rare, time-sensitive events like payments. Webhooks push the news the moment it happens. The cost is that you now run a public endpoint that must defend itself.",
    "whenToUse": "Use webhooks when a vendor can notify you of infrequent events and you want near-real-time reaction. Pair them with a periodic reconciliation poll for anything you cannot afford to miss.",
    "whenNotToUse": "Do not use webhooks for high-frequency streams or when you need ordered, guaranteed delivery; use a message queue or streaming API. Do not rely on them alone for critical state; polling or reconciliation is the safety net.",
    "commonMistakes": [
      "Skipping signature verification because the URL is 'secret', so anyone who finds it can forge events.",
      "Verifying a re-serialized JSON body instead of the raw bytes, causing random signature failures.",
      "Comparing signatures with `===` instead of a constant-time comparison.",
      "Doing slow work inside the handler, causing timeouts and retry storms.",
      "Treating events as unique and ordered, so duplicates double-apply and out-of-order updates overwrite newer state.",
      "Returning a non-2xx for a duplicate or an ignorable event type, which makes the sender retry forever."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain webhook versus polling. For each of signature, timestamp and event id, state which attack or failure it prevents."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a receiver with Node's http module that verifies an HMAC over the raw body, checks a timestamp window, dedupes by event id, and returns 200 quickly."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a small sender service that posts signed events to a customer URL with exponential backoff, stores a delivery log, and offers a manual redeliver endpoint."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break your receiver: send a tampered body, a replayed old request, the same event five times, events out of order, and a 30-second slow handler. Document what each does and the fix."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page integration README for a customer: URL and secret setup, headers, verification steps, retry behavior, idempotency advice, reconciliation job and how to debug a missed event."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How do you secure a webhook endpoint?",
        "answer": "Verify an HMAC signature over the raw body with a shared secret, compare in constant time, and check a timestamp to stop replays. Use HTTPS, rotate secrets, and optionally restrict by sender IP ranges when the vendor publishes them."
      },
      {
        "question": "Why respond quickly and process later?",
        "answer": "Senders time out after a few seconds and retry, so slow inline work creates duplicates and load. Verify, persist or enqueue, return 200, and process in a worker."
      },
      {
        "question": "How do you handle duplicates and ordering?",
        "answer": "Dedupe on the event id with a unique constraint, and make handlers idempotent. For ordering, do not trust arrival order: use event timestamps or version numbers, or re-fetch the object's current state from the vendor API."
      },
      {
        "question": "Signatures fail in production but pass locally. What do you check?",
        "answer": "Whether a body parser or proxy altered the raw bytes, wrong secret for the environment, clock skew breaking the timestamp check, and header name or encoding differences. Log the received header and body length, never the secret."
      },
      {
        "question": "We were down for three hours. How do we avoid losing events?",
        "answer": "Rely on the sender's retries where they cover the gap, and run a reconciliation job that lists events or objects changed since the last checkpoint and processes any missing. Keep processing idempotent so replays are safe."
      },
      {
        "question": "What do you build when you must send webhooks to a customer?",
        "answer": "Signed payloads with event id and timestamp, retry with backoff and a cap, delivery logs with manual redeliver, endpoint auto-disable after sustained failure, timeouts, and SSRF protection on the target URL."
      }
    ],
    "relatedTopics": [
      "background-jobs",
      "rate-limiting",
      "api-versioning",
      "error-handling-and-error-contracts"
    ],
    "keywords": [
      "webhook",
      "HMAC",
      "signature",
      "replay attack",
      "idempotency",
      "retries",
      "event id",
      "reconciliation"
    ]
  },
  {
    "id": "api-documentation-with-openapi",
    "title": "API documentation with OpenAPI",
    "level": "beginner",
    "description": "Phase 2 (Backend): describing an API in a standard contract file that powers docs, clients, mocks and tests, and keeping it true.",
    "explanation": "**OpenAPI** (formerly Swagger) is a standard, machine-readable format, written in YAML or JSON, that describes an HTTP API: its **paths**, the **operations** (methods) on each, the **parameters** and request bodies, the **responses** with status codes, and the **schemas** (the shapes of data, written in a JSON Schema dialect). The same file can generate docs, client SDKs, mocks, validators and contract tests.\n\nWhy it matters to an FDE: the spec is the **contract** between you and a customer's developers. They can start building against a mock before your code exists, and a diff of two spec versions shows exactly what you changed. Vague docs turn into support tickets; a precise spec turns into generated clients.\n\nTwo workflows. **Design-first**: write the spec, agree on it, then implement (good when several teams build in parallel). **Code-first**: generate the spec from annotations or framework types (fast, and less likely to drift when done in CI). Either way the key risk is **drift**: the spec says one thing and the server does another. Defend against it by validating real responses against the spec in tests, or by validating requests against it at runtime, and by failing CI when the generated spec changes unexpectedly.\n\nA useful spec has more than the happy path. Include **examples**, a shared `components/schemas` section reused with `$ref`, a consistent **error schema** for 4xx and 5xx responses, the **security scheme** (API key, bearer token, OAuth 2.0), enum values, `required` fields, formats (`date-time`, `uuid`), and descriptions that explain meaning, not just repeat names.\n\n**What actually goes wrong in production**\n\n- **Drift**: a field is renamed in code and not in the spec, and the customer's generated client breaks. Fix: contract tests in CI that compare real responses to the schema.\n- **Breaking change disguised as a doc edit**: making an optional field required or removing an enum value. Fix: run a spec-diff tool in CI that flags breaking changes and require a version bump.\n- **Lying nullability and types**: the spec says `string`, the API returns `null` sometimes. Fix: model nullable fields explicitly and test with realistic data, including empty and edge cases.",
    "analogy": "It is an instruction manual that machines can also read, so the manual can build the toolbox and check that the tools match.",
    "examples": [
      {
        "title": "A minimal OpenAPI spec (YAML, not run: static file)",
        "language": "yaml",
        "code": "openapi: 3.0.3\ninfo: { title: Orders API, version: 1.0.0 }\npaths:\n  /orders/{id}:\n    get:\n      summary: Fetch one order\n      parameters:\n        - { name: id, in: path, required: true, schema: { type: string } }\n      responses:\n        \"200\":\n          description: The order\n          content:\n            application/json: { schema: { $ref: \"#/components/schemas/Order\" } }\n        \"404\":\n          description: No such order\n          content:\n            application/json: { schema: { $ref: \"#/components/schemas/Error\" } }\ncomponents:\n  schemas:\n    Order:\n      type: object\n      required: [id, status]\n      properties:\n        id: { type: string }\n        status: { type: string, enum: [open, shipped, cancelled] }\n    Error:\n      type: object\n      required: [code, message]\n      properties: { code: { type: string }, message: { type: string } }",
        "explanation": "This file is static YAML: validate it with an OpenAPI linter or load it in a docs viewer. It documents one operation, its success and not-found responses, and reusable schemas with a required list and an enum.",
        "walkthrough": [
          {
            "code": "openapi: 3.0.3",
            "explanation": "Declares the spec version, which decides which keywords tools understand."
          },
          {
            "code": "/orders/{id}:\n    get:",
            "explanation": "A path with a path parameter and the GET operation on it."
          },
          {
            "code": "parameters:\n        - { name: id, in: path, required: true, schema: { type: string } }",
            "explanation": "Describes the input: where it lives, whether it is required and its type."
          },
          {
            "code": "\"404\":\n          description: No such order",
            "explanation": "Errors are part of the contract, with their own schema."
          },
          {
            "code": "$ref: \"#/components/schemas/Order\"",
            "explanation": "Reuse one schema everywhere instead of copying it, so a change happens once."
          }
        ]
      },
      {
        "title": "Failure case: detect drift between spec and response (runnable)",
        "language": "javascript",
        "code": "const schema = {\n  type: \"object\",\n  required: [\"id\", \"status\"],\n  properties: {\n    id: { type: \"string\" },\n    status: { type: \"string\", enum: [\"open\", \"shipped\", \"cancelled\"] },\n  },\n};\n\nfunction check(value, s) {\n  const errors = [];\n  for (const key of s.required) {\n    if (!(key in value)) errors.push(\"missing required field: \" + key);\n  }\n  for (const [key, rule] of Object.entries(s.properties)) {\n    if (!(key in value)) continue;\n    if (typeof value[key] !== rule.type) errors.push(key + \" should be \" + rule.type);\n    else if (rule.enum && !rule.enum.includes(value[key])) errors.push(key + \" not in \" + rule.enum.join(\"|\"));\n  }\n  return errors;\n}\n\nconsole.log(check({ id: \"42\", status: \"shipped\" }, schema));\nconsole.log(check({ id: 42, status: \"returned\" }, schema));\nconsole.log(check({ status: \"open\" }, schema));",
        "explanation": "A tiny validator stands in for a real schema library: it flags a wrong type, an enum value the spec never promised, and a missing required field. In a real project, run a proper OpenAPI response validator against your test suite so a code change that breaks the contract fails CI instead of the customer's integration."
      }
    ],
    "howItWorks": "1. The spec is parsed into a tree of paths, operations, parameters and schemas, with `$ref` pointers resolved.\n2. Tools consume the tree: a docs renderer (Swagger UI, Redoc) builds an interactive page; a generator emits client SDKs and server stubs; a mock server answers with the examples; a linter enforces style rules.\n3. In CI, tests call the real API and validate each response against the operation's response schema, and a diff tool compares the new spec to the last released one to catch breaking changes.\n4. The published spec is versioned alongside the API and linked from the customer handover.",
    "whyItExists": "Prose docs go stale and cannot be checked by a machine. A shared, structured contract lets people and tools agree on what an API does, lets frontends and customers build in parallel with mocks, and gives you something testable to keep honest.",
    "whenToUse": "Use OpenAPI for any HTTP API that another team or customer will integrate with, especially when you want generated clients, mocks or contract tests. Keep it in the repo and review spec changes like code.",
    "whenNotToUse": "Skip it for a throwaway internal script or an API that is truly private and tiny. For GraphQL use its schema and introspection, for event-driven systems use AsyncAPI, and for RPC use protobuf definitions.",
    "commonMistakes": [
      "Writing the spec once and never updating it, so it drifts from the real behavior.",
      "Documenting only the 200 response and omitting error responses and their schema.",
      "Copy-pasting schemas instead of using `$ref`, so each fix has to be repeated and some copies get missed.",
      "Leaving out `required`, enums and formats, which makes generated clients accept anything.",
      "Marking a field optional in the spec while the code always sends it, or the reverse, hiding breaking changes.",
      "Treating a spec diff as harmless; removing or tightening a field is a breaking change that needs a version bump."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take a spec file and label its info, paths, parameters, responses and components. Explain what drift is and name two tools that consume the spec."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write an OpenAPI 3 spec for a notes API (list, create, get, delete) with a shared Note schema, an Error schema and examples, and render it in a docs viewer."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: add a CI step to a small API that validates every test response against the spec and fails when a field type or required property differs."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break the contract on purpose: rename a field, make an optional field required, return null for a string, and remove an enum value. Show which are caught by response validation and which by a spec diff, and fix the gaps."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the customer-facing API handover page: how to get the spec, auth setup, a worked request and response, the error format, versioning and deprecation policy, and who to contact."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is OpenAPI and what do you use it for?",
        "answer": "A machine-readable description of an HTTP API in YAML or JSON. It drives documentation, client and server code generation, mocks, request and response validation, and contract tests, and it serves as the agreement with consumers."
      },
      {
        "question": "Design-first or code-first?",
        "answer": "Design-first fits when several teams build in parallel or the customer must approve the interface early. Code-first is faster for a single team, provided the spec is generated and checked in CI. The real requirement is that spec and behavior cannot diverge unnoticed."
      },
      {
        "question": "How do you stop the spec and the API from drifting apart?",
        "answer": "Validate real responses against the spec in automated tests, optionally validate requests at runtime, generate the spec from code where possible, and review spec diffs in pull requests."
      },
      {
        "question": "How do you spot a breaking change in a spec diff?",
        "answer": "Removing or renaming fields, operations or enum values, making an optional field required, narrowing types, and adding required request parameters. Tools like spec-diff checkers automate this; the response is a new version or a compatible alternative."
      },
      {
        "question": "A customer's generated client crashes on one response. How do you investigate?",
        "answer": "Compare the actual payload against the schema: usually a null where the spec says non-null, an undocumented enum value, or a missing required field. Fix the code or the spec, and add a contract test that reproduces it."
      },
      {
        "question": "What belongs in a handover for an API you built?",
        "answer": "The versioned spec, auth instructions, example requests, the error contract, rate limits, a changelog and deprecation policy, and a way to reach the owning team. The customer should be able to integrate without asking you."
      }
    ],
    "relatedTopics": [
      "rest-api-architecture",
      "api-versioning",
      "request-validation",
      "error-handling-and-error-contracts",
      "api-compatibility-and-deprecation"
    ],
    "keywords": [
      "OpenAPI",
      "Swagger",
      "schema",
      "contract testing",
      "$ref",
      "design-first",
      "API docs"
    ]
  },
  {
    "id": "graphql-fundamentals",
    "title": "GraphQL fundamentals",
    "level": "beginner",
    "description": "Phase 2 (Backend): a typed query language where the client asks for exactly the fields it needs from one endpoint, and the server pays for it in resolvers.",
    "explanation": "**GraphQL** is a query language and runtime for APIs. The server publishes a typed **schema** (types, fields, relationships) and usually exposes one endpoint, typically `POST /graphql`. The client sends a **query** naming exactly the fields it wants and gets JSON in that shape. That removes **over-fetching** (the endpoint returns 40 fields, you need 3) and **under-fetching** (3 round trips to build one screen).\n\nA **query** reads, a **mutation** changes data (top-level mutation fields run one after another), a **subscription** pushes updates, usually over a WebSocket. Every field has a **resolver**, a function returning its value. The executor walks the query top-down and calls resolvers only for requested fields.\n\nThe senior-level fact: GraphQL moves control from server to client, which is both the feature and the risk. A list of 100 posts with an `author` field calls the author resolver 100 times: the **N+1 problem** (1 list query plus N child queries). The standard fix is **batching**: collect keys requested in one tick and load them in one call (the DataLoader pattern, with a per-request cache).\n\nAlso know: errors come back in an `errors` array while HTTP is often still 200, so status-code monitoring misses failures. Caching is harder because everything is a POST to one URL. Evolve the schema by **deprecating** fields, not versioning the API.\n\n**What actually goes wrong in production**\n\n- **N+1 melts the database.** Fast with 10 rows, slow with 1,000. Count database calls per request in tests and batch child lookups.\n- **Abusive or accidental expensive queries.** A client nests `author { posts { author { ... } } }`. Enforce depth and cost limits and a timeout, and use persisted queries for public APIs.\n- **Authorization leaks.** Checking permission only on the top-level query exposes data through nested fields. Check access per sensitive field, in the resolver or data layer.",
    "analogy": "REST is a set meal where each dish comes as served; GraphQL is a buffet where you pick exactly what goes on the plate, but you must watch for someone loading the whole buffet onto it.",
    "examples": [
      {
        "title": "A tiny executor: only requested fields, and the N+1 count (runnable)",
        "code": "const authors = { 1: { id: 1, name: \"Ada\", email: \"ada@x.io\" }, 2: { id: 2, name: \"Lin\", email: \"lin@x.io\" } };\nconst posts = [\n  { id: 10, title: \"Intro\", authorId: 1 },\n  { id: 11, title: \"Deep dive\", authorId: 2 },\n  { id: 12, title: \"Recap\", authorId: 1 },\n];\nlet dbCalls = 0;\nconst resolvers = {\n  Query: { posts: () => (dbCalls++, posts) },\n  Post: { author: (post) => (dbCalls++, authors[post.authorId]) },\n};\nconst typeOfField = { posts: \"Post\", author: \"Author\" };\nfunction execute(type, source, selection) {\n  const out = {};\n  for (const [field, sub] of Object.entries(selection)) {\n    const value = resolvers[type]?.[field] ? resolvers[type][field](source) : source[field];\n    const childType = typeOfField[field];\n    if (sub === true) out[field] = value;\n    else if (Array.isArray(value)) out[field] = value.map((item) => execute(childType, item, sub));\n    else out[field] = execute(childType, value, sub);\n  }\n  return out;\n}\nconst query = { posts: { title: true, author: { name: true } } };\nconst data = execute(\"Query\", {}, query);\nconsole.log(JSON.stringify(data));\nconsole.log(\"database calls:\", dbCalls);",
        "explanation": "A dependency-free model of an executor: the query is a selection tree and only selected fields appear in the output. It prints 4 database calls for 3 posts, the N+1 problem in miniature.",
        "walkthrough": [
          {
            "code": "const resolvers = { Query: { posts }, Post: { author } };",
            "explanation": "Fields needing work get resolvers; others are read from the object."
          },
          {
            "code": "for (const [field, sub] of Object.entries(selection))",
            "explanation": "Only selected fields run. Unrequested ones like email never execute."
          },
          {
            "code": "value.map((item) => execute(childType, item, sub))",
            "explanation": "For a list, the child selection runs once per item, so author fires once per post."
          },
          {
            "code": "console.log(\"database calls:\", dbCalls);",
            "explanation": "Prints 4: one for posts plus three author lookups."
          }
        ]
      },
      {
        "title": "Fixing N+1 with batching and rejecting deep queries (runnable)",
        "code": "const authors = { 1: \"Ada\", 2: \"Lin\", 3: \"Kay\" };\nlet batchCalls = 0;\nfunction createLoader(batchFn) {\n  let queue = [];\n  return (key) =>\n    new Promise((resolve) => {\n      queue.push({ key, resolve });\n      if (queue.length > 1) return;\n      queueMicrotask(async () => {\n        const batch = queue;\n        queue = [];\n        const values = await batchFn(batch.map((item) => item.key));\n        batch.forEach((item, i) => item.resolve(values[i]));\n      });\n    });\n}\nconst loadAuthor = createLoader(async (ids) => {\n  batchCalls++;\n  return ids.map((id) => authors[id] ?? null);\n});\nfunction depth(selection) {\n  return 1 + Math.max(0, ...Object.values(selection).map((s) => (s === true ? 0 : depth(s))));\n}\nfunction checkDepth(selection, max) {\n  if (depth(selection) > max) throw new Error(\"Query too deep: \" + depth(selection) + \" > \" + max);\n}\nasync function main() {\n  const names = await Promise.all([1, 2, 1, 3, 2].map(loadAuthor));\n  console.log(names.join(\",\"), \"batched calls:\", batchCalls);\n  checkDepth({ posts: { author: { name: true } } }, 3);\n  try {\n    checkDepth({ a: { b: { c: { d: { e: true } } } } }, 3);\n  } catch (error) {\n    console.log(\"rejected:\", error.message);\n  }\n}\nmain();",
        "explanation": "Five author lookups in one tick collapse into one batched call; a too-deep query is rejected before any resolver runs. Real systems use the DataLoader library and validation rules; this models the idea."
      }
    ],
    "howItWorks": "A request goes through three phases: **parse** the query text into a tree, **validate** it against the schema (do these fields and arguments exist, do the types match, is it within depth limits), then **execute** by calling resolvers from the root down. Fields at the same level may resolve in parallel, which is why batching by tick works. The result is assembled in query order. A field that throws becomes `null` plus an entry in `errors`; if the field is declared non-null, the null bubbles up to the nearest nullable parent.",
    "whyItExists": "Facebook built it for mobile apps on slow networks that needed many screens served from many backends. One typed contract lets frontend teams change what they fetch without waiting for new endpoints. The trade-off is cost control moves onto the server.",
    "whenToUse": "Reach for it when many clients (web, mobile, partners) need different slices of the same connected data, or when screens need data from several services in one round trip.",
    "whenNotToUse": "Skip it for simple CRUD, a single client, file uploads or heavy HTTP caching needs, where REST with a CDN is simpler and cheaper to operate. For service-to-service calls with strict contracts, gRPC or plain REST is often a better fit.",
    "commonMistakes": [
      "Ignoring N+1 because the demo data is small. It only shows up at real data sizes.",
      "Returning HTTP 200 with an errors array and having no alert on the errors, so outages look healthy.",
      "Putting authorization only at the top-level query instead of on sensitive fields.",
      "Leaving introspection and unlimited depth on for a public endpoint.",
      "Designing the schema as a mirror of database tables instead of the client's use cases.",
      "Removing a field the clients still use instead of marking it deprecated and watching usage first."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take a REST endpoint you know. Write what one screen needs as a GraphQL query and list the REST calls and extra fields it replaces."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the first example with a field argument (posts(authorId: 1)) and a nested comments resolver. Print the database call count before and after batching."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a GraphQL server (real library) over two mock customer systems, CRM and billing. Expose a Customer type that joins both and batch the billing lookups."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: send a deeply nested query, a 10,000-item list query and a query for a field you should not see. Add depth limit, timeout, page-size cap and a field permission check."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record: GraphQL vs REST for a named customer integration (clients, caching, N+1 and cost controls, auth, error monitoring)."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What problems does GraphQL solve compared with REST?",
        "answer": "It removes over- and under-fetching: the client names exact fields and gets related data in one round trip, against a typed contract. The cost is server complexity: cost control, harder HTTP caching, per-field authorization."
      },
      {
        "question": "Explain the N+1 problem and how you fix it.",
        "answer": "A list resolver returns N items, then a child resolver runs once per item: 1 plus N backend calls. Fix by batching keys requested in the same tick into one call (DataLoader) with a per-request cache, or join in the parent resolver."
      },
      {
        "question": "A GraphQL API returns 200 but users see failures. How do you find it?",
        "answer": "GraphQL often returns HTTP 200 with an errors array, so status dashboards stay green. I would metric and alert on the errors array by operation and code, and trace resolver timings to find the failing field."
      },
      {
        "question": "How do you protect a public GraphQL endpoint from expensive queries?",
        "answer": "Layer defenses: depth and cost limits, page-size caps, execution timeout, per-client rate limits, persisted queries for known clients, and introspection off if the schema is private."
      },
      {
        "question": "How do you evolve a GraphQL schema without breaking clients?",
        "answer": "Adding fields is non-breaking. To remove one, deprecate it with a reason, track which clients still request it by operation name, and delete at zero usage. Do not change a field's type or nullability in place."
      },
      {
        "question": "A customer asks for GraphQL over their three legacy SOAP and REST systems. What do you do?",
        "answer": "First ask whether clients need flexible queries; fixed screens may be simpler as REST. If yes, design the schema around client use cases, keep resolvers thin over per-system adapters, batch lookups, set per-upstream timeouts, and budget for cost control and monitoring."
      }
    ],
    "relatedTopics": [
      "websocket-implementation",
      "rate-limiting",
      "api-gateway-fundamentals"
    ],
    "keywords": [
      "graphql",
      "schema",
      "resolver",
      "n+1",
      "dataloader",
      "query",
      "mutation",
      "subscription"
    ]
  },
  {
    "id": "websocket-implementation",
    "title": "WebSocket implementation",
    "level": "beginner",
    "description": "Phase 2 (Backend): keeping a two-way connection open for live updates, and surviving dead connections, reconnect storms and scaling out.",
    "explanation": "A **WebSocket** is one long-lived TCP connection where client and server can send **messages** at any time. It starts as an HTTP request with `Upgrade: websocket`; the server replies `101 Switching Protocols`, and the connection then speaks WebSocket **frames** (text, binary, ping, pong, close). Alternatives: **polling** (simple, wasteful) and **Server-Sent Events** (one-way push over plain HTTP).\n\nIn the handshake the client sends a random `Sec-WebSocket-Key` and the server returns `Sec-WebSocket-Accept`, the base64 SHA-1 of the key plus a fixed GUID. On servers you almost always use a library such as `ws` rather than hand-rolling frames.\n\nA WebSocket is **stateful**: the server holds memory and a socket per client, so connections are a budgeted resource. Authenticate at the handshake (browsers cannot set custom headers on `new WebSocket`, so commonly a cookie plus Origin check, a short-lived token in the URL, or a first auth message). Scaling out needs a way to reach a user connected to another server: shared pub/sub such as Redis, or sticky routing.\n\nConnections die silently (lid closed, network switched, no close frame). Use **heartbeats**: ping every N seconds and drop the connection if no pong returns. Clients **reconnect with exponential backoff and jitter** (random delay below a growing ceiling) and resume from the last message id seen.\n\n**What actually goes wrong in production**\n\n- **Reconnect storm.** A deploy restarts the server and 50,000 clients return in one second. Use client backoff with jitter and a server connection-rate limit.\n- **Ghost connections and memory growth.** Without heartbeats, size limits and buffer caps, dead sockets and slow consumers pile up. Ping/pong, max message size, and closing clients with huge buffered output.\n- **Missed messages after reconnect.** Give messages sequence numbers and let the client ask for everything after the last one it saw.",
    "analogy": "A WebSocket is a phone call instead of letters: the line stays open and either side can speak, but you must check the other person is still on the line and know how to call back if it drops.",
    "examples": [
      {
        "title": "The upgrade handshake and one frame, with no library (runnable)",
        "code": "const http = require(\"http\");\nconst net = require(\"net\");\nconst crypto = require(\"crypto\");\nconst GUID = \"258EAFA5-E914-47DA-95CA-C5AB0DC85B11\";\nconst server = http.createServer();\nserver.on(\"upgrade\", (req, socket) => {\n  const accept = crypto.createHash(\"sha1\").update(req.headers[\"sec-websocket-key\"] + GUID).digest(\"base64\");\n  socket.write(\"HTTP/1.1 101 Switching Protocols\\r\\nUpgrade: websocket\\r\\nConnection: Upgrade\\r\\nSec-WebSocket-Accept: \" + accept + \"\\r\\n\\r\\n\");\n  const payload = Buffer.from(\"hello from server\");\n  socket.write(Buffer.concat([Buffer.from([0x81, payload.length]), payload]));\n});\nserver.listen(0, () => {\n  const key = crypto.randomBytes(16).toString(\"base64\");\n  const client = net.connect(server.address().port, \"127.0.0.1\", () => {\n    client.write(\"GET /live HTTP/1.1\\r\\nHost: localhost\\r\\nUpgrade: websocket\\r\\nConnection: Upgrade\\r\\nSec-WebSocket-Version: 13\\r\\nSec-WebSocket-Key: \" + key + \"\\r\\n\\r\\n\");\n  });\n  let buffer = Buffer.alloc(0);\n  client.on(\"data\", (chunk) => {\n    buffer = Buffer.concat([buffer, chunk]);\n    const headerEnd = buffer.indexOf(\"\\r\\n\\r\\n\");\n    if (headerEnd === -1 || buffer.length < headerEnd + 4 + 2) return;\n    const head = buffer.slice(0, headerEnd).toString();\n    const expected = crypto.createHash(\"sha1\").update(key + GUID).digest(\"base64\");\n    console.log(head.split(\"\\r\\n\")[0], \"| accept ok:\", head.includes(expected));\n    const frame = buffer.slice(headerEnd + 4);\n    console.log(\"opcode:\", frame[0] & 0x0f, \"text:\", frame.slice(2, 2 + (frame[1] & 0x7f)).toString());\n    client.destroy();\n    server.close();\n  });\n});",
        "explanation": "A raw-TCP client does the real handshake against Node's upgrade event, checks the accept key and decodes one unmasked server frame (payloads under 126 bytes only). Real code uses a library; this shows what it hides.",
        "walkthrough": [
          {
            "code": "server.on(\"upgrade\", (req, socket) => {",
            "explanation": "Node emits upgrade for protocol-switch requests and hands you the raw socket."
          },
          {
            "code": "createHash(\"sha1\").update(key + GUID).digest(\"base64\")",
            "explanation": "The accept value proves the server speaks WebSocket."
          },
          {
            "code": "Buffer.from([0x81, payload.length])",
            "explanation": "0x81 means final frame, opcode 1 (text); the second byte is the length."
          },
          {
            "code": "frame[0] & 0x0f",
            "explanation": "The low four bits are the opcode; the client prints 1 for text."
          }
        ]
      },
      {
        "title": "Heartbeat timeout and reconnect backoff (runnable model)",
        "code": "function backoffDelay(attempt, random = Math.random) {\n  const ceiling = Math.min(30000, 500 * 2 ** attempt);\n  return Math.floor(random() * ceiling);\n}\nfunction createHeartbeat({ intervalMs, now, ping, terminate }) {\n  let lastPong = now();\n  return {\n    onPong() { lastPong = now(); },\n    tick() {\n      if (now() - lastPong > intervalMs * 2) return terminate();\n      ping();\n    },\n  };\n}\nlet clock = 0;\nconst events = [];\nconst heartbeat = createHeartbeat({\n  intervalMs: 1000,\n  now: () => clock,\n  ping: () => events.push(\"ping@\" + clock),\n  terminate: () => events.push(\"dead@\" + clock),\n});\nfor (clock = 1000; clock <= 5000; clock += 1000) {\n  if (clock <= 2000) heartbeat.onPong();\n  heartbeat.tick();\n}\nconsole.log(events.join(\" \"));\nconst delays = [0, 1, 2, 3, 10].map((attempt) => backoffDelay(attempt, () => 0.999));\nconsole.log(\"max delay per attempt:\", delays.join(\",\"));",
        "explanation": "A fake clock drives a heartbeat: pongs stop after 2s so the connection is declared dead at 5s. The backoff ceiling grows 500ms, 1s, 2s... capped at 30s, with random jitter below it."
      }
    ],
    "howItWorks": "Client opens an HTTP GET with upgrade headers. Server validates the origin and credentials, answers 101, and registers the connection (user id, rooms) in memory. Messages flow as frames; the server runs a ping timer per connection, and on close or timeout removes it from all rooms. To reach users across several servers, each server publishes outgoing messages to a shared pub/sub channel and every server forwards to its own local connections.",
    "whyItExists": "HTTP is request-response, so the server cannot speak first. WebSockets give low-latency push for chat, live dashboards, collaborative editing and streaming AI tokens without the overhead of repeated polling. The price is connection state on servers.",
    "whenToUse": "Use them for frequent, low-latency, two-way messages: chat, presence, multiplayer or collaborative apps, trading screens. For one-way push, compare Server-Sent Events first.",
    "whenNotToUse": "Avoid them when updates are rare or one-way: polling or SSE is simpler, works through more proxies and needs no sticky state. If you only need request-response, plain HTTP is easier to cache, load balance and debug.",
    "commonMistakes": [
      "No heartbeat, so half-dead connections stay registered for hours.",
      "Authenticating after the socket opens, or accepting any Origin, which allows cross-site WebSocket hijacking.",
      "Reconnecting immediately in a loop with no backoff or jitter.",
      "Assuming messages are delivered exactly once and in order across reconnects, with no ids or resume.",
      "Keeping all connections in one process's memory and then scaling to two servers, so half the users never get broadcasts.",
      "Not capping message size or buffered output, so one slow client exhausts memory."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the sequence from HTTP request to 101 to first frame. Classify stock ticker, hourly order check, chat and AI token streaming as WebSocket, SSE or polling."
      },
      {
        "difficulty": "Medium",
        "prompt": "Build a chat room with the ws library: a server that broadcasts, and a browser client that reconnects with backoff and jitter."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a live order-status dashboard. The server pushes events with sequence numbers; a reconnecting client sends its last number and receives missed events."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: kill the server with 200 clients connected, cut a client's network silently, send a 100 MB message, connect from a foreign Origin. Add heartbeats, size limit, origin check, connection-rate limit."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook: client auth, heartbeat and backoff settings, scaling beyond one server, metrics (open connections, reconnects per minute, lag), and what to do in a mass disconnect."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How does a WebSocket connection start?",
        "answer": "The client sends an HTTP GET with Upgrade: websocket and a random Sec-WebSocket-Key. The server replies 101 with a Sec-WebSocket-Accept derived from it, then the same TCP connection carries frames both ways."
      },
      {
        "question": "How do you detect a dead connection?",
        "answer": "Dead networks often send no close frame, so use ping/pong heartbeats. If no pong arrives within a couple of intervals, terminate the socket and clean up its state; the client does the same and reconnects."
      },
      {
        "question": "How would you authenticate a WebSocket?",
        "answer": "At the handshake, since browsers cannot set custom headers. Commonly the session cookie with an Origin check, or a short-lived single-use token in the URL or first message. Avoid long-lived tokens in URLs because they land in logs."
      },
      {
        "question": "Your WebSocket service works on one instance but breaks on two. Why?",
        "answer": "Connection state lives per process, so a broadcast on A never reaches clients on B. Add shared pub/sub (such as Redis) so each server fans out locally, and check the load balancer allows upgrades and idle timeouts longer than the heartbeat."
      },
      {
        "question": "A deploy caused a reconnect storm. What do you do?",
        "answer": "Admit connections at a limited rate immediately. Long term: client backoff with jitter, gradual connection draining on deploys, capacity sized for a full reconnect, and a reconnects-per-minute metric."
      },
      {
        "question": "When would you choose SSE over WebSockets for a customer's streaming feature?",
        "answer": "When data flows only server to client, such as notifications or AI output. SSE runs on plain HTTP, auto-reconnects with Last-Event-ID and passes proxies more easily. WebSockets only if the client also sends frequent low-latency messages."
      }
    ],
    "relatedTopics": [
      "graphql-fundamentals",
      "rate-limiting",
      "api-gateway-fundamentals"
    ],
    "keywords": [
      "websocket",
      "upgrade",
      "heartbeat",
      "reconnect",
      "backoff",
      "pub/sub",
      "sse",
      "handshake"
    ]
  },
  {
    "id": "rate-limiting",
    "title": "Rate limiting",
    "level": "beginner",
    "description": "Phase 2 (Backend): capping how many requests a client can make so one caller cannot hurt everyone, and choosing the algorithm and key that fit.",
    "explanation": "**Rate limiting** restricts how many requests a caller may make in a period, for example 100 per minute per API key. Over the limit, return **429 Too Many Requests** and ideally a `Retry-After` header. It protects shared capacity, downstream systems and paid dependencies, slows brute force and scraping, and enforces plan tiers.\n\nChoose the **key** first: API key or user id (best), IP address (weak: NATs share IPs, attackers rotate them), or per endpoint (login is limited tighter than reads). Then the **algorithm**:\n- **Fixed window**: count per calendar minute. Simple, but allows a double burst across a boundary.\n- **Sliding window**: counts the last N seconds. Smooth, costs more memory or math.\n- **Token bucket**: holds up to `capacity` tokens, refills steadily, each request takes one. Allows short bursts, enforces the average. The common choice.\n- **Concurrency limit**: cap in-flight requests, good for slow expensive calls.\n\nWith several servers, counters must be **shared** or the real limit is limit times server count. Typically Redis, with an atomic update (Lua script or atomic increment with expiry), at the cost of a network hop. Decide what happens if the limiter fails: **fail open** (risk overload) or **fail closed** (risk an outage you caused). Most APIs fail open with an alert; login may fail closed.\n\n**What actually goes wrong in production**\n\n- **Retry storms.** Clients retry 429s immediately, worsening load. Return `Retry-After` and have clients use jittered exponential backoff.\n- **Wrong key.** Limiting by IP blocks a whole office behind one NAT while a botnet passes. Limit by authenticated identity first.\n- **Race bugs.** A non-atomic read-then-write in a shared store lets concurrent requests all pass. Use atomic operations and test with concurrent requests.",
    "analogy": "It is a turnstile at a stadium: it lets people through at a steady pace and tells the crowd roughly how long to wait, so the stands never get overcrowded.",
    "examples": [
      {
        "title": "A token bucket with an injected clock (runnable)",
        "code": "function createTokenBucket({ capacity, refillPerSecond, now }) {\n  let tokens = capacity;\n  let last = now();\n  return function take() {\n    const current = now();\n    tokens = Math.min(capacity, tokens + ((current - last) / 1000) * refillPerSecond);\n    last = current;\n    if (tokens >= 1) {\n      tokens -= 1;\n      return { allowed: true, retryAfterSeconds: 0 };\n    }\n    return { allowed: false, retryAfterSeconds: Math.ceil((1 - tokens) / refillPerSecond) };\n  };\n}\nlet clock = 0;\nconst take = createTokenBucket({ capacity: 3, refillPerSecond: 1, now: () => clock });\nconst log = [];\nfor (const at of [0, 0, 0, 0, 500, 1000, 4000]) {\n  clock = at;\n  const result = take();\n  log.push(at + \"ms:\" + (result.allowed ? \"ok\" : \"429 retry \" + result.retryAfterSeconds + \"s\"));\n}\nconsole.log(log.join(\"\\n\"));",
        "explanation": "Capacity 3, 1 token per second: three calls pass, the fourth is rejected with a computed retry time, a half-second later is still rejected, and one second after the start a token has refilled.",
        "walkthrough": [
          {
            "code": "tokens = Math.min(capacity, tokens + elapsedSeconds * refillPerSecond);",
            "explanation": "Add tokens earned since the last call, capped at capacity. No timer needed."
          },
          {
            "code": "if (tokens >= 1) { tokens -= 1; ... }",
            "explanation": "A request costs one token; if one is available, it is allowed."
          },
          {
            "code": "Math.ceil((1 - tokens) / refillPerSecond)",
            "explanation": "When empty, the wait is the time to earn the missing fraction. This becomes Retry-After."
          },
          {
            "code": "now: () => clock",
            "explanation": "An injected clock makes the limiter testable without sleeping."
          }
        ]
      },
      {
        "title": "A per-key sliding window on a real HTTP server, with 429 (runnable)",
        "code": "const http = require(\"http\");\nconst WINDOW_MS = 1000;\nconst LIMIT = 3;\nconst hits = new Map();\nconst server = http.createServer((req, res) => {\n  const key = req.headers[\"x-api-key\"];\n  if (!key) {\n    res.writeHead(401).end(\"missing key\");\n    return;\n  }\n  const now = Date.now();\n  const recent = (hits.get(key) || []).filter((t) => now - t < WINDOW_MS);\n  if (recent.length >= LIMIT) {\n    const retryAfter = Math.ceil((recent[0] + WINDOW_MS - now) / 1000);\n    res.writeHead(429, { \"Retry-After\": String(retryAfter) }).end(\"slow down\");\n    return;\n  }\n  recent.push(now);\n  hits.set(key, recent);\n  res.writeHead(200).end(\"ok\");\n});\nfunction call(port, key) {\n  return new Promise((resolve) => {\n    const headers = key ? { \"x-api-key\": key } : {};\n    http.get({ port, headers }, (res) => {\n      res.resume();\n      resolve(res.statusCode + (res.headers[\"retry-after\"] ? \" retry-after=\" + res.headers[\"retry-after\"] : \"\"));\n    });\n  });\n}\nserver.listen(0, async () => {\n  const port = server.address().port;\n  const results = [];\n  for (let i = 0; i < 5; i++) results.push(await call(port, \"alice\"));\n  results.push(\"bob:\" + (await call(port, \"bob\")));\n  results.push(\"nokey:\" + (await call(port, null)));\n  console.log(results.join(\" | \"));\n  server.close();\n});",
        "explanation": "A localhost server keeps recent timestamps per API key. Alice's 4th and 5th requests get 429 with Retry-After, Bob is unaffected, and a keyless request gets 401. In-memory only; behind several servers use a shared store."
      }
    ],
    "howItWorks": "For each request: derive the key, load that key's state (count, window start, or tokens plus last refill time), update it, and decide. On allow, pass the request on, often adding `RateLimit` style headers that show the remaining quota (header names vary by provider). On deny, return 429 with Retry-After and do no further work, which keeps rejection cheap. State has an expiry so idle keys do not accumulate. In a cluster, the update must be atomic in the shared store.",
    "whyItExists": "Capacity is finite and callers are not equally well behaved. Without limits, one buggy loop or one greedy tenant takes the service down for everyone and runs up your costs. Limits turn overload into a clear, per-client signal instead of random failure for all.",
    "whenToUse": "Put limits on every public or multi-tenant API, and tighter ones on login, password reset, search and any expensive or paid operation. Also add client-side limits when you call third-party APIs with their own quotas.",
    "whenNotToUse": "A rate limit does not fix a slow endpoint or replace capacity planning; use caching, autoscaling or load shedding for that. For internal trusted batch jobs, a concurrency limit or queue can fit better than per-request limits.",
    "commonMistakes": [
      "Using a fixed window and being surprised by double bursts at the boundary.",
      "Limiting only by IP, which punishes shared networks and misses distributed attackers.",
      "Keeping counters in each server's memory behind a load balancer, so the effective limit multiplies.",
      "Returning 429 without Retry-After, so well-behaved clients cannot back off sensibly.",
      "A non-atomic read-then-write on the shared counter, so concurrent requests slip through.",
      "No decision for when the limiter store is down, so an outage of Redis takes the whole API down."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For fixed window, sliding window and token bucket write one sentence on burst behavior and memory cost each. Which for a login endpoint, and why?"
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a sliding-window-counter limiter with an injected clock and write 5 test cases around the window boundary."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: per-API-key limits on a small Express or Flask service with tiers (free 10 per minute, paid 100), 429 plus Retry-After, and a /usage endpoint."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: 200 concurrent requests, two instances behind a proxy, clock moved backwards, shared store stopped. Fix leaks with an atomic operation and choose fail open or closed."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record for a customer API: key, algorithm and numbers, where enforced, headers returned, failure mode, and how clients should handle 429."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Compare fixed window and token bucket.",
        "answer": "Fixed window counts per calendar interval: trivial, but allows up to double the limit across a boundary. Token bucket refills continuously and spends a token per request: bounded bursts and a steady average, for two numbers of state per key."
      },
      {
        "question": "How do you rate limit across several servers?",
        "answer": "Share state, typically Redis, updated atomically (Lua script or atomic increment with expiry) so concurrent requests cannot race. The trade-off is a network hop and a new dependency; local limiters with split quotas are cheaper but less accurate."
      },
      {
        "question": "What should a 429 response contain?",
        "answer": "Status 429 and a Retry-After header with seconds to wait, plus a short clear body. Many APIs also return limit and remaining-quota headers, though names vary."
      },
      {
        "question": "Your limiter's Redis goes down. What happens?",
        "answer": "It depends on the failure mode chosen in advance. Most APIs fail open and alert, because blocking everything is worse; login or costly operations may fail closed or use a conservative local limit. It must be a deliberate, tested decision."
      },
      {
        "question": "A customer's integration keeps getting 429s. What do you check?",
        "answer": "Check whether they honor Retry-After and back off with jitter, whether many workers share one key, and whether their traffic is bursty. Then batch or queue their calls or raise the limit, rather than just raising numbers."
      },
      {
        "question": "Why is limiting by IP address alone a poor choice?",
        "answer": "Many legitimate users share an IP behind a NAT, so you block innocents, while attackers rotate IPs. Limit by authenticated identity and use IP only as a coarse extra layer for unauthenticated endpoints."
      }
    ],
    "relatedTopics": [
      "api-gateway-fundamentals",
      "websocket-implementation",
      "graphql-fundamentals"
    ],
    "keywords": [
      "rate limit",
      "token bucket",
      "sliding window",
      "429",
      "retry-after",
      "throttling",
      "redis",
      "backoff"
    ]
  },
  {
    "id": "api-gateway-fundamentals",
    "title": "API gateway fundamentals",
    "level": "beginner",
    "description": "Phase 2 (Backend): a single front door that routes, secures and monitors calls to many backend services, and the failure behavior it must own.",
    "explanation": "An **API gateway** is a server in front of your backend services and the single entry point for clients. It authenticates the request, applies limits, picks the backend by path or host, forwards the call and returns the response. It is a **reverse proxy** (a server that fronts other servers) with API-specific features.\n\nIt handles **cross-cutting concerns** once: TLS termination, authentication (API keys or JWTs), rate limiting, request ids and logging, CORS, size limits, routing, and sometimes caching or **aggregation** (combining several service calls for one client call). Examples: NGINX, Kong, AWS API Gateway.\n\nThe mental model: a gateway is **shared infrastructure on the critical path of everything**. It is a single point of failure unless you run several instances, every millisecond it adds is paid by every request, and putting business logic in it turns it into a distributed monolith where every team's change needs a gateway deploy. Keep it about the request envelope.\n\nIt must also own **failure behavior** toward upstreams: per-route **timeouts**, **retries** only for idempotent requests, and a **circuit breaker** (after repeated failures, stop calling for a while and fail fast). Return honest codes: 502 for a refused connection or invalid response, 503 when unavailable or shedding load, 504 when the upstream is too slow.\n\n**What actually goes wrong in production**\n\n- **Slow upstream exhausts the gateway.** One hung service holds all connections and healthy routes fail too. Tight per-route timeouts, per-upstream connection caps and a circuit breaker.\n- **Auth bypass.** Services trust a user header the gateway sets, but are reachable directly, so attackers set it. Strip incoming internal headers and keep upstreams private or verify a signed token.\n- **Retry amplification.** The gateway retries a timed-out POST and the customer is charged twice. Retry only idempotent methods or requests with an idempotency key.",
    "analogy": "It is a hotel reception desk: guests check in once and are shown to the right room, but the desk does not cook the meals.",
    "examples": [
      {
        "title": "A gateway with auth, routing and header injection (runnable)",
        "code": "const http = require(\"http\");\nfunction upstream(name) {\n  return http.createServer((req, res) => res.end(name + \" handled \" + req.url + \" as \" + req.headers[\"x-user\"]));\n}\nconst routes = { \"/orders\": 4101, \"/users\": 4102 };\nconst gateway = http.createServer((req, res) => {\n  if (req.headers.authorization !== \"Bearer demo\") {\n    res.writeHead(401).end(\"unauthorized\");\n    return;\n  }\n  const prefix = Object.keys(routes).find((p) => req.url.startsWith(p));\n  if (!prefix) {\n    res.writeHead(404).end(\"no route\");\n    return;\n  }\n  const proxied = http.request(\n    { port: routes[prefix], path: req.url.slice(prefix.length) || \"/\", headers: { \"x-user\": \"alice\" } },\n    (back) => back.pipe(res)\n  );\n  proxied.end();\n});\nconst servers = [upstream(\"orders\").listen(4101), upstream(\"users\").listen(4102), gateway.listen(4100)];\nfunction get(path, token) {\n  return new Promise((resolve) => {\n    const headers = token ? { authorization: token } : {};\n    http.get({ port: 4100, path, headers }, (res) => {\n      let body = \"\";\n      res.on(\"data\", (c) => (body += c));\n      res.on(\"end\", () => resolve(res.statusCode + \" \" + body));\n    });\n  });\n}\n(async () => {\n  console.log(await get(\"/orders/7\", \"Bearer demo\"));\n  console.log(await get(\"/users/me\", \"Bearer demo\"));\n  console.log(await get(\"/orders/7\"));\n  console.log(await get(\"/billing\", \"Bearer demo\"));\n  servers.forEach((s) => s.close());\n})();",
        "explanation": "Two upstreams and a gateway on localhost ports 4100-4102. The gateway rejects missing tokens (401), maps prefixes to upstreams (404 if unknown), strips the prefix and sets x-user. The token is a fake; real gateways verify credentials.",
        "walkthrough": [
          {
            "code": "if (req.headers.authorization !== \"Bearer demo\")",
            "explanation": "Authentication happens once at the edge; unauthenticated calls never reach a service."
          },
          {
            "code": "Object.keys(routes).find((p) => req.url.startsWith(p))",
            "explanation": "Routing is a lookup from path prefix to upstream; no match is a 404 from the gateway."
          },
          {
            "code": "headers: { \"x-user\": \"alice\" }",
            "explanation": "The gateway builds the identity header itself instead of forwarding the client's copy."
          },
          {
            "code": "back.pipe(res)",
            "explanation": "The upstream response is streamed back without buffering."
          }
        ]
      },
      {
        "title": "Timeouts and a circuit breaker for a hung upstream (runnable)",
        "code": "const http = require(\"http\");\nconst slow = http.createServer(() => {}).listen(4201);\nconst TIMEOUT_MS = 150;\nconst breaker = { failures: 0, openUntil: 0 };\nfunction callUpstream() {\n  return new Promise((resolve) => {\n    const request = http.get({ port: 4201 }, () => resolve({ status: 200 }));\n    request.setTimeout(TIMEOUT_MS, () => {\n      request.destroy();\n      resolve({ status: 504 });\n    });\n    request.on(\"error\", () => resolve({ status: 502 }));\n  });\n}\nasync function viaGateway() {\n  if (Date.now() < breaker.openUntil) return { status: 503, note: \"circuit open, failed fast\" };\n  const result = await callUpstream();\n  if (result.status === 200) {\n    breaker.failures = 0;\n    return result;\n  }\n  breaker.failures++;\n  if (breaker.failures >= 2) breaker.openUntil = Date.now() + 5000;\n  return result;\n}\n(async () => {\n  for (let i = 1; i <= 4; i++) {\n    const started = Date.now();\n    const result = await viaGateway();\n    console.log(\"call\", i, result.status, result.note || \"\", Date.now() - started < TIMEOUT_MS * 2 ? \"(fast)\" : \"(slow)\");\n  }\n  slow.close();\n  process.exit(0);\n})();",
        "explanation": "The upstream accepts connections but never replies. The first two calls fail with 504 after 150 ms, which opens the breaker; later calls return 503 instantly. A real breaker adds a half-open trial request after the cool-down."
      }
    ],
    "howItWorks": "Each request passes through a chain of steps (often called filters or plugins): TLS termination, request id assignment, authentication, rate limiting, route matching, request transformation, then the upstream call with timeout, retry and circuit-breaker policy, then response transformation and access logging.",
    "whyItExists": "With many services, every team would otherwise reimplement TLS, auth, limits and logging, differently and with different bugs. A gateway gives clients one stable address and gives operators one place to enforce policy and observe traffic.",
    "whenToUse": "Use one when several services sit behind one address and need uniform auth, limits and logging.",
    "whenNotToUse": "For a single small service, a gateway is extra latency and another thing to run; the framework's own middleware or a plain reverse proxy is enough. Do not put business logic in it; service-to-service traffic is better served by direct calls or a service mesh.",
    "commonMistakes": [
      "Putting business rules in the gateway, turning it into a bottleneck owned by no one.",
      "Trusting identity headers while backends are still reachable directly from outside.",
      "Using one global timeout for every route instead of tuning per upstream.",
      "Retrying non-idempotent requests such as POST payments.",
      "Running a single gateway instance, making it the outage for the whole platform.",
      "Returning a generic 500 for upstream failures instead of distinct 502, 503 and 504 that guide debugging."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw a client, a gateway and three services. Label what belongs in the gateway (TLS, auth, limits, routing, logging) and what belongs in services (pricing rules, business validation)."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write an NGINX or Node gateway config routing two path prefixes to two backends with a request id header."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a gateway in front of two mock customer systems, one fast and one slow, with API-key auth, per-key rate limits, per-route timeouts and an access log with latency and status."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: make an upstream hang, return garbage and refuse connections; send a forged identity header to the gateway and directly to a service. Verify 504, 502 and 503, header stripping, and healthy routes staying fast."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page README: route table, auth model, timeout and retry policy per route, limits, how to add and roll back a route, what to monitor, and who owns it."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does an API gateway do and why use one?",
        "answer": "It is the single entry point handling shared concerns (TLS, auth, rate limits, routing, logging) before forwarding to services. That avoids reimplementing them everywhere and gives clients one stable address, at the cost of an extra hop and a critical shared component."
      },
      {
        "question": "What is the difference between a gateway, a load balancer and a reverse proxy?",
        "answer": "A reverse proxy forwards requests to servers; a load balancer is one focused on spreading traffic across instances of one service; an API gateway adds API policy such as auth, quotas and path routing across different services. Products blur these lines."
      },
      {
        "question": "What status codes should a gateway return for upstream problems?",
        "answer": "502 for a refused connection or invalid upstream response, 503 for unavailable, load shedding or an open breaker, 504 when the upstream exceeds the timeout. Distinct codes show where to look."
      },
      {
        "question": "Where should business logic live relative to the gateway?",
        "answer": "In the services. The gateway handles the request envelope: identity, limits, routing, observability. Logic there couples every team to gateway releases. Light aggregation for one client belongs in a separate backend-for-frontend."
      },
      {
        "question": "Backends trust an x-user-id header set by the gateway. What is the risk?",
        "answer": "If attackers reach a backend directly, or the gateway forwards a client-supplied copy, they can impersonate anyone. Strip those headers, restrict network access to the gateway, and preferably pass a signed token the service verifies."
      },
      {
        "question": "A customer wants one gateway for their ten internal services. How do you approach it?",
        "answer": "Start from the policies needed, pick a mainstream product they can operate, run two or more instances, set per-route timeouts and breakers, and migrate one route at a time with rollback."
      }
    ],
    "relatedTopics": [
      "rate-limiting",
      "graphql-fundamentals",
      "websocket-implementation"
    ],
    "keywords": [
      "api gateway",
      "reverse proxy",
      "routing",
      "circuit breaker",
      "timeout",
      "authentication",
      "nginx",
      "kong"
    ]
  },
  {
    "id": "microservices-fundamentals",
    "title": "Microservices fundamentals",
    "level": "beginner",
    "description": "Phase 2 (Backend): splitting a system into small independently deployed services, and the costs of doing so.",
    "explanation": "A **microservice** is a small service that owns one business capability (billing, orders, identity) **and its own data**, and is built, deployed and scaled on its own. Services talk over the network through APIs or events. The point is not small code: it is **independent change**. A team can ship its service without coordinating a release with ten other teams.\n\nThe mental model: every boundary turns a function call into a network call and a database transaction into a distributed problem. A call can be slow, fail, or time out after succeeding. Each split must buy something worth that price.\n\nRules that make a split work:\n- **Own your data**: no two services share a database or reach into each other's tables. Otherwise you have a distributed monolith, with all the cost and none of the independence.\n- **Split by business capability**, not by layer. 'The database service' and 'the UI service' force every feature to touch both.\n- **Contracts are the product**: other teams depend on your API, so changes must stay backward compatible.\n- **Automate everything**: per-service CI/CD, health checks, centralised logs, metrics and **distributed tracing** (one request id followed across services), or debugging becomes guesswork.\n\n**What actually goes wrong in production**\n- **Distributed monolith**: services must deploy together because they share a schema or call each other in long chains. Fix: give each its own data and an explicit contract, or merge them.\n- **No atomic transaction**: an order is saved but the payment fails, leaving inconsistent state. Fix: a **saga**, a sequence of local steps where each has a compensating undo (release the stock), plus idempotent steps so retries are safe.\n- **Cascading failure**: one slow dependency ties up every caller's threads and the whole system stalls. Fix: timeouts, bulkheads and circuit breakers on every call.",
    "analogy": "A food court with separate stalls instead of one kitchen: each stall runs and expands on its own, but a single meal now means walking between stalls, and a stall that closes can leave your order half-finished.",
    "examples": [
      {
        "title": "Two services, each owning its data (runnable, Node 18+)",
        "language": "javascript",
        "code": "const http = require(\"http\");\n\nconst usersDb = { u1: { id: \"u1\", name: \"Asha\" } };\nconst ordersDb = [];\n\nconst usersService = http.createServer((req, res) => {\n  const user = usersDb[req.url.split(\"/\")[2]];\n  res.writeHead(user ? 200 : 404, { \"content-type\": \"application/json\" });\n  res.end(JSON.stringify(user || { error: \"not_found\" }));\n});\n\nconst ordersService = http.createServer(async (req, res) => {\n  const userId = req.url.split(\"/\")[2];\n  const reply = await fetch(\"http://localhost:4001/users/\" + userId);\n  if (!reply.ok) {\n    res.writeHead(422);\n    return res.end(JSON.stringify({ error: \"unknown_user\" }));\n  }\n  const user = await reply.json();\n  ordersDb.push({ userId: user.id, item: \"book\" });\n  res.writeHead(201);\n  res.end(JSON.stringify({ placedFor: user.name, orders: ordersDb.length }));\n});\n\nusersService.listen(4001, async () => {\n  ordersService.listen(4002, async () => {\n    for (const id of [\"u1\", \"u9\"]) {\n      const r = await fetch(\"http://localhost:4002/orders/\" + id, { method: \"POST\" });\n      console.log(id, r.status, await r.text());\n    }\n    usersService.close();\n    ordersService.close();\n  });\n});",
        "explanation": "The orders service never touches the users data; it asks the users service over HTTP. An unknown user is handled as a normal business error (422), not a crash. Needs Node 18+ for global fetch.",
        "walkthrough": [
          {
            "code": "const reply = await fetch(\"http://localhost:4001/users/\" + userId);",
            "explanation": "The only way orders learns about a user is a network call to the owner."
          },
          {
            "code": "if (!reply.ok) { res.writeHead(422); ... }",
            "explanation": "The remote call can say no. The caller must map that to its own answer."
          },
          {
            "code": "ordersDb.push({ userId: user.id, item: \"book\" });",
            "explanation": "Orders stores only the user id, a reference, not a copy of the user's whole record."
          },
          {
            "code": "for (const id of [\"u1\", \"u9\"]) { ... }",
            "explanation": "Run one happy path and one unknown user to see both outcomes."
          }
        ]
      },
      {
        "title": "No shared transaction: compensate on failure (runnable)",
        "language": "python",
        "code": "inventory = {\"book\": 1}\npayments = {\"u1\": 5}\norders = []\n\ndef reserve(item):\n    if inventory[item] < 1:\n        raise RuntimeError(\"out of stock\")\n    inventory[item] -= 1\n\ndef release(item):\n    inventory[item] += 1\n\ndef charge(user, amount):\n    if payments[user] < amount:\n        raise RuntimeError(\"card declined\")\n    payments[user] -= amount\n\ndef place_order(user, item, price):\n    reserve(item)\n    try:\n        charge(user, price)\n    except RuntimeError as error:\n        release(item)\n        return \"failed: \" + str(error) + \" (stock restored)\"\n    orders.append((user, item))\n    return \"ok\"\n\nprint(place_order(\"u1\", \"book\", 20))\nprint(inventory, orders)\nprint(place_order(\"u1\", \"book\", 3))\nprint(inventory, orders)",
        "explanation": "Stock and payment would live in different services, so one database transaction cannot cover both. When the charge fails, the code runs a compensating step (release) so the system ends consistent. Real sagas also persist progress and make steps idempotent."
      }
    ],
    "howItWorks": "A request enters through an API gateway or a front service. That service calls others synchronously for data it needs now, or publishes events for work others do later. Each service reads and writes only its own store. Cross-service consistency is **eventual**: it converges after messages are processed, rather than being atomic.\n\nAround the services sits platform work: discovery, per-service pipelines, central logging, tracing and contract tests.",
    "whyItExists": "Big codebases owned by many teams create merge queues and shared release schedules. Services let teams deploy, scale and fail separately. The usual alternative is a modular monolith, which keeps ownership benefits without the network.",
    "whenToUse": "When several teams need independent release cycles, parts of the system have very different scaling or reliability needs, or a capability (such as a model-serving or document-parsing workload) needs its own runtime and hardware. You also need the operational maturity: CI/CD, observability, on-call.",
    "whenNotToUse": "For a small team, an early product, or a customer with one operations person. The operational overhead outweighs the gains; start with a modular monolith and extract a service only when a concrete pain justifies it.",
    "commonMistakes": [
      "Sharing one database between services 'for convenience'. Any schema change now needs every team, which defeats the purpose.",
      "Assuming the network is reliable: no timeouts, no retries with backoff, no handling of partial failure.",
      "Splitting by technical layer instead of business capability, so every feature spans all services.",
      "Splitting too fine, so one user action fans out to many calls.",
      "Skipping observability. Without a shared request id and tracing, a failing request is almost impossible to follow."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take an e-commerce app (catalogue, cart, orders, payments, users) and draw service boundaries and data ownership. Mark two former function calls and what can now go wrong with each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement two tiny HTTP services (users and orders) in your language of choice where orders stores only user ids and fetches names on demand. Add a test for the unknown-user path."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: split a 'support tickets' app into tickets and notifications services. Notifications must receive events and never read the tickets database. Add a request id header that appears in both services' logs."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: make the payment step fail, then crash the process between reserve and charge. Show the inconsistent state, then fix it with a compensating step and an idempotency key, and test the recovery."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record: monolith, modular monolith or microservices for a named customer. Include problem, team size, scaling needs, ops readiness, chosen and rejected options, and the trigger to revisit."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What defines a microservice, beyond 'small'?",
        "answer": "It owns a business capability and its own data, and is deployed independently. If services share a database or must release together, you have a distributed monolith. Independence of change is the test, not line count."
      },
      {
        "question": "Why can't you use one database transaction across services, and what do you do instead?",
        "answer": "Each service has its own store, so there is no single transaction. Use a saga: local transactions in order, each with a compensating action, and idempotent steps so retries are safe. Accept eventual consistency and design the user experience for it."
      },
      {
        "question": "A customer wants microservices for a 4-person team. What do you say?",
        "answer": "Ask what pain they are solving. With four people, deploy contention is rarely the problem and operations overhead is real. I would propose a modular monolith with clear boundaries and agree on the signals (team growth, scaling hot spot) that would justify extracting a service later."
      },
      {
        "question": "How do you stop one slow service from taking down the rest?",
        "answer": "Set timeouts on every call, limit concurrency per dependency (bulkhead), use a circuit breaker that fails fast when a dependency is unhealthy, and provide a degraded fallback where the business allows it. Test it by injecting latency."
      },
      {
        "question": "How would you find service boundaries in a customer system?",
        "answer": "Look at who owns which data and what changes together or on different schedules. Cut where teams and release cadence already differ, and never through a transaction that must stay atomic."
      },
      {
        "question": "How do you debug a request that crosses five services?",
        "answer": "Propagate a correlation or trace id on every call and message, log it in each service, and use distributed tracing to see the timeline. Without it you are matching timestamps by hand."
      }
    ],
    "relatedTopics": [
      "modular-monolith-architecture",
      "service-to-service-communication",
      "knowing-when-not-to-use-microservices",
      "api-gateway-fundamentals"
    ],
    "keywords": [
      "microservices",
      "service boundaries",
      "saga",
      "distributed monolith",
      "eventual consistency",
      "bounded context",
      "service ownership"
    ]
  },
  {
    "id": "modular-monolith-architecture",
    "title": "Modular monolith architecture",
    "level": "beginner",
    "description": "Phase 2 (Backend): one deployable app with strict internal boundaries between business modules.",
    "explanation": "A **modular monolith** is one deployable application whose code is divided into **modules** by business capability (orders, billing, users). Each module has a small **public interface** and hides everything else: its tables, internal classes and helpers. Other modules may call only that interface.\n\nThe key word is *enforced*. A folder structure alone is not modular; within a month someone imports an internal helper 'just this once'. A real modular monolith checks boundaries automatically (lint rules, import checks, architecture tests) so a violation fails CI.\n\nRules that keep it modular:\n- **Public API per module**: one entry file or interface; deep imports are forbidden.\n- **Own your data**: a module owns its tables. Others get data through the interface, not by joining your tables. (A shared database is fine; shared *tables* are not.)\n- **Dependencies point one way**: no cycles. If orders needs billing and billing needs orders, extract a third concept or use an event.\n- **Cross-module consistency**: simple calls inside one process and one transaction where truly needed; events for things that can be eventual.\n\n**What actually goes wrong in production**\n- **Boundary erosion**: deep imports and cross-module joins creep in, and the 'modules' become a tangled ball. Fix: automated import checks in CI and code review ownership per module.\n- **Shared tables**: two modules write the same table, so neither can change its schema. Fix: assign one owner and expose reads through its interface or a read model.\n- **Cyclic dependencies**: A calls B calls A, and nothing can be extracted or tested alone. Fix: invert one direction with an event or an interface owned by the caller.",
    "analogy": "An apartment building: one structure with one set of utilities, but every flat has its own locked door and you knock rather than walking through the walls.",
    "examples": [
      {
        "title": "Modules that expose only a public interface (runnable)",
        "language": "javascript",
        "code": "const billing = (() => {\n  const invoices = [];\n  return {\n    createInvoice(orderId, amount) {\n      invoices.push({ orderId, amount, paid: false });\n      return invoices.length;\n    },\n    totalOwed: () => invoices.filter((i) => !i.paid).reduce((s, i) => s + i.amount, 0),\n  };\n})();\n\nconst orders = (() => {\n  const rows = [];\n  return {\n    place(item, price) {\n      const id = rows.push({ item, price });\n      billing.createInvoice(id, price);\n      return id;\n    },\n  };\n})();\n\norders.place(\"book\", 20);\norders.place(\"pen\", 5);\nconsole.log(\"owed:\", billing.totalOwed());\nconsole.log(\"billing exposes:\", Object.keys(billing).join(\", \"));",
        "explanation": "Each module hides its array inside a closure and returns only the functions other modules may use. Orders calls billing.createInvoice and cannot touch the invoices array.",
        "walkthrough": [
          {
            "code": "const invoices = [];",
            "explanation": "Private state, invisible outside the billing module."
          },
          {
            "code": "return { createInvoice(...), totalOwed: ... };",
            "explanation": "The returned object is the module's public interface and nothing else leaks."
          },
          {
            "code": "billing.createInvoice(id, price);",
            "explanation": "Orders asks billing to act; it does not write invoice rows itself."
          },
          {
            "code": "orders.place(\"book\", 20);",
            "explanation": "A call inside one process: fast, and it can share a transaction if needed."
          },
          {
            "code": "Object.keys(billing)",
            "explanation": "Prints only the two exposed functions, proving the internals are hidden."
          }
        ]
      },
      {
        "title": "A boundary check that fails the build (runnable)",
        "language": "javascript",
        "code": "const files = {\n  \"orders/index.js\": ['import { createInvoice } from \"../billing/index.js\";'],\n  \"orders/service.js\": ['import { db } from \"./db.js\";'],\n  \"billing/index.js\": ['import { submit } from \"./internal/ledger.js\";'],\n  \"users/index.js\": ['import { rows } from \"../billing/internal/ledger.js\";'],\n};\n\nfunction violations(files) {\n  const found = [];\n  for (const [file, imports] of Object.entries(files)) {\n    const owner = file.split(\"/\")[0];\n    for (const line of imports) {\n      const target = line.match(/from \"([^\"]+)\"/)[1];\n      const parts = target.split(\"/\").filter((p) => p !== \".\" && p !== \"..\");\n      const [targetModule, ...rest] = target.startsWith(\"..\") ? parts : [owner];\n      const deep = rest.length > 0 && rest[0] !== \"index.js\";\n      if (targetModule !== owner && deep) found.push(file + \" -> \" + target);\n    }\n  }\n  return found;\n}\n\nconst bad = violations(files);\nconsole.log(bad.length ? \"BOUNDARY VIOLATIONS:\\n\" + bad.join(\"\\n\") : \"clean\");\nprocess.exitCode = bad.length ? 1 : 0;",
        "explanation": "A tiny architecture test: imports of another module's index are allowed, imports of its internals are reported and set a failing exit code. Real projects use a lint rule or tools that do the same on actual files; this model uses an in-memory file list. Limitation: it only looks at relative import lines."
      }
    ],
    "howItWorks": "The whole app runs as one process and one deployment. Each module exposes an interface (functions, a facade class, or published events). Callers depend on that interface only. Module-owned tables live in the shared database, typically in a per-module schema or with a naming prefix, and only the owning module's code queries them.\n\nEnforcement happens at build time: import rules, dependency-graph checks and tests. When a module must become a service, its interface becomes an HTTP or message API and its tables move to their own database.",
    "diagram": "+------------------- one deployable app -------------------+\n|  [Orders]  --public API-->  [Billing]  --public API--> ...|\n|     |                           |                         |\n|  orders tables              billing tables                |\n+-----------------------------------------------------------+\n  deep imports and cross-module joins are blocked in CI",
    "whyItExists": "Teams wanted clear ownership without paying the network, deployment and consistency cost of microservices. It also gives you a way to learn the right boundaries cheaply before committing to services.",
    "whenToUse": "Small to mid-size teams, new products, and customer projects where one team or a few teams own the system and operations capacity is limited. Also as a stepping stone before extracting a service.",
    "whenNotToUse": "When parts of the system need genuinely different runtimes, scaling, or independent release by separate organisations. Then separate services or a managed component are warranted.",
    "commonMistakes": [
      "Relying on folders and naming only, with no automated boundary check, so boundaries erode within weeks.",
      "Letting modules join each other's tables 'for performance', which ties their schemas together.",
      "Creating a 'shared' or 'common' module that everything depends on and that grows into a dumping ground.",
      "Allowing dependency cycles between modules instead of breaking them with an event or an interface.",
      "Making module interfaces too chatty or too wide, so callers effectively depend on internals.",
      "Treating it as a half-way house with no plan: no module owners, no rules, and no criteria for extraction."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List which of these are allowed in a modular monolith and explain why: import orders/index, import billing/internal/ledger, join users and orders tables in a query, publish an OrderPlaced event."
      },
      {
        "difficulty": "Medium",
        "prompt": "Take the boundary-check example and extend it to report import cycles between modules. Add test inputs with and without a cycle."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: structure a small clinic-booking API into patients, appointments and billing modules, each with an index file as its only entry point. Add a CI script that fails on deep imports."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: add a deep import and a cross-module join, show your check catching the import, then find a way the join still slips through and decide how to detect it (schema per module with separate DB roles is one option)."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the module guide for a customer team: module list and owners, allowed dependency directions, how to add a module, how to expose data, and the written criteria for extracting a module into a service."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How is a modular monolith different from a normal monolith?",
        "answer": "Both deploy as one unit. The modular one has enforced boundaries: public interfaces per module, owned data, one-way dependencies, and automated checks. A normal monolith usually lets any code call any code, so changes ripple unpredictably."
      },
      {
        "question": "How do you enforce boundaries rather than just agree on them?",
        "answer": "Automate it. Use lint or architecture tests that fail CI on deep imports and dependency cycles, and use separate schemas or database roles per module where possible. Review ownership via CODEOWNERS."
      },
      {
        "question": "Two modules need each other's data. What do you do?",
        "answer": "Prefer one direction. Expose a query on the owner's interface, or have the other module keep its own read model fed by events. Avoid reading the owner's tables directly, since that couples schemas and blocks later extraction."
      },
      {
        "question": "What do you gain over microservices, and what do you give up?",
        "answer": "You gain in-process calls, real transactions, simple deployment and easy debugging. You give up independent deploys and per-module scaling, and one bad module can still crash the process."
      },
      {
        "question": "How do you prepare a module for later extraction?",
        "answer": "Keep its interface coarse-grained and serialisable, avoid sharing transactions across it, own its data, and communicate through events where eventual consistency is acceptable. Then extraction mostly swaps in-process calls for network calls."
      },
      {
        "question": "A customer team keeps bypassing module boundaries. What would you do?",
        "answer": "Find out why: usually the interface is missing something they need. Add it, then make the check blocking in CI. Enforcement without fixing the gap just breeds workarounds."
      }
    ],
    "relatedTopics": [
      "microservices-fundamentals",
      "knowing-when-not-to-use-microservices",
      "dependency-injection",
      "building-reusable-solutions"
    ],
    "keywords": [
      "modular monolith",
      "module boundaries",
      "public interface",
      "architecture tests",
      "dependency cycles",
      "bounded context"
    ]
  },
  {
    "id": "service-to-service-communication",
    "title": "Service-to-service communication",
    "level": "beginner",
    "description": "Phase 2 (Backend): how services call each other, using sync requests or async messages, and survive failures.",
    "explanation": "Services communicate in two basic styles.\n- **Synchronous** (HTTP/REST, gRPC): the caller sends a request and **waits** for the reply. Simple to reason about, but the caller's speed and availability now depend on the callee.\n- **Asynchronous** (message queues, event streams): the caller publishes a message and moves on; a consumer handles it later. More resilient and decoupled, but results are delayed and ordering and duplicates need handling.\n\nChoose by whether the caller needs the answer **to continue**. Fetching a price to render a page is a synchronous question. Sending a confirmation email after an order is asynchronous work. \n\nBecause a network call can fail in ways a function call cannot, every remote call needs a policy:\n- **Timeout**: never wait forever. Pick it from the caller's own deadline.\n- **Retry with exponential backoff and jitter**: wait longer after each failure, with randomness so many clients do not retry in lockstep. Retry only **idempotent** operations (safe to repeat) or ones protected by an **idempotency key**.\n- **Circuit breaker**: after repeated failures, stop calling for a while and fail fast, so you neither hammer a struggling service nor tie up your own threads.\n- **Fallback or degrade**: serve cached or partial data when the business allows.\n\nMessage delivery is commonly **at-least-once**: a message may arrive more than once, so consumers must be **idempotent** (processing it twice has the same effect as once). Exactly-once delivery is generally not something you can assume across services; you build exactly-once *effects* with idempotency keys or a dedup table.\n\n**What actually goes wrong in production**\n- **Retry storm**: a service slows down, every client retries, load multiplies and it never recovers. Fix: jittered backoff, retry budgets, circuit breakers, and a cap on attempts.\n- **Timeout after success**: the callee processed the request but the reply was lost, so a retry charges the customer twice. Fix: idempotency keys on every non-idempotent call.\n- **Poison message**: one bad message fails forever and blocks the queue. Fix: a retry limit and a **dead-letter queue** for manual review, with alerts.",
    "analogy": "A phone call needs the other person to answer right now, while a text message can wait until they are free. Either way you decide what to do if they never reply.",
    "examples": [
      {
        "title": "Timeout, retry and backoff against a flaky service (runnable, Node 18+)",
        "language": "javascript",
        "code": "const http = require(\"http\");\nlet calls = 0;\nconst server = http.createServer((req, res) => {\n  calls++;\n  if (calls === 1) return;\n  if (calls === 2) { res.writeHead(503); return res.end(); }\n  res.end(JSON.stringify({ price: 42 }));\n});\n\nasync function callWithRetry(url, attempts = 4) {\n  for (let attempt = 1; attempt <= attempts; attempt++) {\n    try {\n      const res = await fetch(url, { signal: AbortSignal.timeout(200) });\n      if (res.status < 500) return await res.json();\n      console.log(\"attempt\", attempt, \"got\", res.status);\n    } catch (error) {\n      console.log(\"attempt\", attempt, \"failed:\", error.name);\n    }\n    const delay = Math.min(50 * 2 ** attempt, 1000) * (0.5 + Math.random() / 2);\n    await new Promise((r) => setTimeout(r, delay));\n  }\n  throw new Error(\"giving up after \" + attempts + \" attempts\");\n}\n\nserver.listen(4003, async () => {\n  console.log(await callWithRetry(\"http://localhost:4003/price\"));\n  server.close();\n});",
        "explanation": "The fake server hangs on the first request and answers 503 on the second, then succeeds. The client times out after 200 ms, retries 5xx and network errors with jittered exponential backoff, and gives up after a limit. It does not retry 4xx, which retrying cannot fix. Needs Node 18+.",
        "walkthrough": [
          {
            "code": "if (calls === 1) return;",
            "explanation": "The server never replies to the first request, simulating a hang."
          },
          {
            "code": "fetch(url, { signal: AbortSignal.timeout(200) })",
            "explanation": "Abort the request after 200 ms instead of waiting forever."
          },
          {
            "code": "if (res.status < 500) return await res.json();",
            "explanation": "Success and client errors are final; only server errors are worth retrying."
          },
          {
            "code": "const delay = Math.min(50 * 2 ** attempt, 1000) * (0.5 + Math.random() / 2);",
            "explanation": "Backoff doubles up to a cap; jitter spreads clients out."
          },
          {
            "code": "throw new Error(\"giving up after \" + attempts + \" attempts\");",
            "explanation": "Bounded retries: after the limit, surface the failure to the caller."
          }
        ]
      },
      {
        "title": "Duplicate delivery handled with an idempotency key (runnable)",
        "language": "python",
        "code": "processed = {}\nbalance = 100\n\ndef handle_payment(message):\n    global balance\n    key = message[\"idempotency_key\"]\n    if key in processed:\n        return processed[key]\n    balance -= message[\"amount\"]\n    processed[key] = {\"status\": \"charged\", \"balance\": balance}\n    return processed[key]\n\nqueue = [\n    {\"idempotency_key\": \"pay-1\", \"amount\": 30},\n    {\"idempotency_key\": \"pay-1\", \"amount\": 30},\n    {\"idempotency_key\": \"pay-2\", \"amount\": 10},\n    {\"idempotency_key\": \"pay-1\", \"amount\": 30},\n]\n\nfor message in queue:\n    print(message[\"idempotency_key\"], handle_payment(message))\nprint(\"final balance:\", balance)",
        "explanation": "The queue delivers pay-1 three times, as at-least-once delivery or client retries can. The handler remembers each key and returns the stored result instead of charging again, so the balance drops only once per payment. In production the key store must be durable and the check-and-write atomic (a unique constraint)."
      }
    ],
    "howItWorks": "Synchronous: the client sends a request, the callee processes and replies, and the client enforces a deadline. Asynchronous: the producer writes a message to a broker, the broker stores it durably, a consumer reads it, processes it, and **acknowledges** it; if no ack arrives the broker redelivers.\n\nResilience wraps each edge: timeout, bounded retry, circuit breaker, and a dead-letter queue. Trace ids ride along so you can follow a request.",
    "whyItExists": "Once a system is split across processes, parts must still cooperate. Different communication styles trade simplicity against resilience, and the policies exist because networks fail in partial, ambiguous ways.",
    "whenToUse": "Use synchronous calls when the caller needs the answer now and the dependency is reliable and fast. Use messages when work can happen later, must survive downstream outages, or fans out to many consumers.",
    "whenNotToUse": "Avoid long synchronous chains (A calls B calls C calls D), since latency and failure multiply. Avoid queues for simple request-response needs where a user is waiting, or you add delay and complexity for little gain.",
    "commonMistakes": [
      "No timeout, so a hung dependency hangs the caller, then its callers, until the whole system stalls.",
      "Retrying non-idempotent calls (payments, order creation) without an idempotency key, causing duplicates.",
      "Retrying immediately and without limits, which turns a small outage into a retry storm.",
      "Retrying 4xx responses, which fail the same way every time.",
      "No dead-letter queue or retry limit, so one poison message blocks everything behind it."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify as sync or async and justify: show a price, send a welcome email, generate a PDF report, validate a coupon at checkout, update a search index."
      },
      {
        "difficulty": "Medium",
        "prompt": "Add a circuit breaker to the retry example: after 3 consecutive failures, fail fast for 5 seconds, then allow one trial call. Show the state transitions in logs."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a producer and consumer with an in-memory queue where the consumer fails randomly 30% of the time. Implement acknowledgement, a retry limit of 3 and a dead-letter list."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: make a payment endpoint that charges, then drops the response. Show the duplicate charge from a naive retry, then fix it with idempotency keys and test that 100 concurrent retries charge once."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a runbook for 'service X is slow and callers time out': confirming a retry storm, dashboards and traces to use, shedding load, opening a breaker, safe recovery."
      }
    ],
    "interviewQuestions": [
      {
        "question": "When would you pick a message queue over a direct HTTP call?",
        "answer": "When the caller does not need the result to continue, when work should survive the consumer being down, or when many consumers react to one event. The cost is eventual results and the need for idempotent consumers and monitoring of backlog and dead letters."
      },
      {
        "question": "What makes a retry safe?",
        "answer": "The operation is idempotent, or it carries an idempotency key the server uses to deduplicate. Also the error must be transient (timeouts, 503s), attempts bounded, and delays jittered. Never blindly retry non-idempotent writes."
      },
      {
        "question": "Explain at-least-once delivery and what it means for your code.",
        "answer": "The broker guarantees a message is delivered one or more times, redelivering if it does not get an ack. So handlers must be idempotent, usually via a dedup key stored with the effect in one transaction. Exactly-once effects come from idempotency, not from the transport."
      },
      {
        "question": "What is a circuit breaker?",
        "answer": "It stops calling a failing dependency. Closed: calls pass. Open: calls fail fast for a cool-down. Half-open: trial calls decide whether to close. It protects both sides."
      },
      {
        "question": "Your service slows down whenever a partner API is slow. What do you change?",
        "answer": "Add a timeout shorter than your own deadline, limit concurrent calls to that partner so they cannot exhaust your threads, add a breaker, and cache or degrade if acceptable. Consider moving the call to a background job if the user does not need the answer."
      },
      {
        "question": "How do you handle a poison message?",
        "answer": "Cap retries, then route it to a dead-letter queue with the error and payload, alert on its depth, and give operators a safe way to inspect and replay after fixing the bug. Never let one message block the queue."
      }
    ],
    "relatedTopics": [
      "microservices-fundamentals",
      "background-jobs",
      "webhook-implementation",
      "rate-limiting",
      "distributed-tracing"
    ],
    "keywords": [
      "synchronous",
      "asynchronous",
      "idempotency key",
      "circuit breaker",
      "backoff and jitter",
      "dead-letter queue",
      "at-least-once"
    ]
  },
  {
    "id": "api-compatibility-and-deprecation",
    "title": "API compatibility and deprecation",
    "level": "beginner",
    "description": "Phase 2 (Backend): changing an API safely and retiring old behaviour without surprising customers.",
    "explanation": "**Backward compatibility** means clients written against the old API keep working after you change it. **Deprecation** is the announced, scheduled retirement of something old; **sunset** is the date it stops working. You cannot update customers' code, so every change you ship is a promise you keep or break.\n\nClassify changes before shipping:\n- **Usually safe (additive)**: new endpoints, new optional request fields, new response fields, new optional headers.\n- **Breaking**: removing or renaming a field, changing a type (`id` from number to string), making an optional field required, tightening validation, changing defaults, changing error codes clients branch on, or removing an enum value.\n- **Subtle**: adding a new enum value is additive for the server but can break clients that switch on a closed set. Document that clients must tolerate unknown values.\n\nCompatibility is two-sided. A **tolerant reader** client ignores unknown fields and enum values, and servers keep old fields beside new ones during a transition (both `name` and `fullName`) rather than replacing in place.\n\nThe deprecation process:\n1. Ship the replacement first and document the migration.\n2. Announce with a date, and add `Deprecation` and `Sunset` response headers (standard HTTP headers) plus a `Link` header to the successor.\n3. **Measure usage per client** (API key, user agent) so you know who is still on the old path.\n4. Contact remaining users directly; for important customers, offer help.\n5. Brown-out (short planned failures) if needed, then remove after the sunset date.\n\n**What actually goes wrong in production**\n- **Silent breaking change**: a field becomes a string and a partner's parser crashes at night. Fix: automated schema diff in CI (OpenAPI diff), contract tests with consumers, and a rule that breaking changes need a new version.\n- **Sunset with unknown users**: you remove an endpoint and an unmonitored integration dies. Fix: usage metrics keyed by client before the date, and warnings in responses.\n- **Eternal deprecation**: nothing is ever removed, so you support five versions. Fix: a published support policy with dates, and enforcement of it.",
    "analogy": "Closing a shop branch: you post notice weeks ahead, tell regular customers directly, point them to the new branch, and lock the door only when almost nobody still comes.",
    "examples": [
      {
        "title": "Additive change plus deprecation headers (runnable, Node 18+)",
        "language": "javascript",
        "code": "const http = require(\"http\");\n\nconst server = http.createServer((req, res) => {\n  const body = { id: 7, name: \"Asha\", fullName: \"Asha Rao\", plan: \"pro\", region: \"eu\" };\n  res.setHeader(\"Deprecation\", \"true\");\n  res.setHeader(\"Sunset\", \"Sat, 31 Jan 2027 00:00:00 GMT\");\n  res.setHeader(\"Link\", '</v2/customers/7>; rel=\"successor-version\"');\n  res.end(JSON.stringify(body));\n});\n\nserver.listen(4004, async () => {\n  const res = await fetch(\"http://localhost:4004/v1/customers/7\");\n  const customer = await res.json();\n  const { id, name } = customer;\n  console.log(\"old client reads:\", { id, name });\n  console.log(\"deprecated:\", res.headers.get(\"deprecation\"));\n  console.log(\"sunset:\", res.headers.get(\"sunset\"));\n  console.log(\"successor:\", res.headers.get(\"link\"));\n  server.close();\n});",
        "explanation": "The server added fullName and plan without removing name, so an old client that reads only id and name still works. It also advertises the deprecation and a sunset date, and links the successor. Needs Node 18+.",
        "walkthrough": [
          {
            "code": "const body = { id: 7, name: \"Asha\", fullName: \"Asha Rao\", plan: \"pro\", region: \"eu\" };",
            "explanation": "New fields were added next to the old name field, so nothing was removed or renamed."
          },
          {
            "code": "res.setHeader(\"Sunset\", \"Sat, 31 Jan 2027 00:00:00 GMT\");",
            "explanation": "The date after which the endpoint may stop working."
          },
          {
            "code": "const { id, name } = customer;",
            "explanation": "A tolerant reader picks only the fields it knows and ignores the rest."
          },
          {
            "code": "res.headers.get(\"link\")",
            "explanation": "The Link header with rel successor-version tells clients where to migrate."
          }
        ]
      },
      {
        "title": "Detect breaking changes between two schemas (runnable)",
        "language": "python",
        "code": "def breaking_changes(old, new):\n    problems = []\n    for field, kind in old[\"fields\"].items():\n        if field not in new[\"fields\"]:\n            problems.append(\"removed field: \" + field)\n        elif new[\"fields\"][field] != kind:\n            problems.append(\"type changed: %s %s -> %s\" % (field, kind, new[\"fields\"][field]))\n    for field in new[\"required\"] - old[\"required\"]:\n        problems.append(\"newly required: \" + field)\n    for field, values in old[\"enums\"].items():\n        if not set(values) <= set(new[\"enums\"].get(field, [])):\n            problems.append(\"enum value removed: \" + field)\n    return problems\n\nv1 = {\"fields\": {\"id\": \"int\", \"name\": \"str\", \"status\": \"str\"}, \"required\": {\"id\"},\n      \"enums\": {\"status\": [\"active\", \"closed\"]}}\nv2 = {\"fields\": {\"id\": \"str\", \"status\": \"str\", \"region\": \"str\"}, \"required\": {\"id\", \"region\"},\n      \"enums\": {\"status\": [\"active\"]}}\n\nfound = breaking_changes(v1, v2)\nprint(\"\\n\".join(found) or \"compatible\")\nraise SystemExit(1 if found else 0)",
        "explanation": "A small schema diff flags removed fields, type changes, newly required fields and removed enum values; v2 here breaks in all four ways, so the script exits non-zero and would fail CI. Real teams use an OpenAPI diff tool; it cannot see behaviour changes like new defaults."
      }
    ],
    "howItWorks": "A compatible change keeps every request and response that old clients rely on valid. You evolve by adding, running old and new side by side, and removing only after usage reaches zero or the sunset date passes.\n\nTooling helps: a schema diff in CI blocks accidental breaks, consumer-driven contract tests check real client needs, versioning carries unavoidable breaks, and per-client metrics say when removal is safe.",
    "whyItExists": "Consumers deploy on their own schedule. Without compatibility discipline every release risks breaking someone, and teams freeze the API from fear. Deprecation lets you change without surprises.",
    "whenToUse": "For any API with consumers you do not deploy together with it: public APIs, partner integrations, mobile apps (old versions linger), and internal services owned by other teams.",
    "whenNotToUse": "A private API deployed in lockstep with its only client (for example a single-repo frontend and backend released together) can change freely. Do not add versioning ceremony where nobody can be broken.",
    "commonMistakes": [
      "Treating a rename as harmless. To clients, a renamed field is a removed field plus a new one.",
      "Changing a field's type or meaning (units, time zone, rounding) without a new field or version.",
      "Adding a new enum value without telling clients to handle unknown values.",
      "Never removing anything, so every fix is made in several versions.",
      "Setting a sunset date with no per-client usage tracking, so you cannot tell who will break."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify each as safe or breaking and explain: add optional query parameter, rename `phone` to `phoneNumber`, change `amount` from cents (integer) to a decimal string, add a new status value `refunded`, make `email` required."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the schema diff to also flag a response field changing from required to optional, and to allow adding new fields. Provide test pairs for each rule."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take a small customers API and rename a field the safe way: add the new field, keep the old one, add Deprecation and Sunset headers, and log which API keys still use the old one."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: ship a change that tightens validation (max name length 50), then replay recorded old-client requests against it and show which fail. Add a contract test that would have caught it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the deprecation policy for a customer API: support period, announcement channels, telemetry required before removal, brown-out plan, who approves exceptions."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Which API changes are backward compatible?",
        "answer": "Additive ones: new endpoints, new optional request fields, new response fields, loosened validation. Removing or renaming fields, changing types or meaning, new required inputs, tighter validation and changed error codes break clients. Enum additions are a grey area that depends on whether clients tolerate unknown values."
      },
      {
        "question": "How do you deprecate an endpoint with 200 external clients?",
        "answer": "Ship and document the replacement, announce a dated plan, send Deprecation and Sunset headers, measure usage per client, contact the remaining ones directly, run short brown-outs to flush out silent users, then remove after the date. I would also publish the support policy so dates are predictable."
      },
      {
        "question": "Versioning or additive evolution: which do you choose?",
        "answer": "Prefer additive evolution because it avoids maintaining parallel versions. Cut a new version only for unavoidable breaks. Each live version is a cost: tests, docs, bug fixes and support, so keep the number small and retire versions on a schedule."
      },
      {
        "question": "How do you stop breaking changes reaching production by accident?",
        "answer": "Run an OpenAPI or schema diff in CI that fails on breaking changes, add consumer-driven contract tests for key clients, and require review for any change touching the public contract. Also replay real traffic in staging."
      },
      {
        "question": "What is a tolerant reader?",
        "answer": "A client that reads only the fields it needs and ignores unknown fields and enum values, so servers can add things safely."
      },
      {
        "question": "A partner says your change broke them, but you believed it was additive. What now?",
        "answer": "Restore service first, with a rollback or a compatibility shim. Then find out what they relied on, often an unstated assumption such as ordering or a closed enum. Add it to the contract tests and docs so it is explicit going forward."
      }
    ],
    "relatedTopics": [
      "api-versioning",
      "api-documentation-with-openapi",
      "error-handling-and-error-contracts",
      "rest-api-architecture",
      "webhook-implementation"
    ],
    "keywords": [
      "backward compatibility",
      "deprecation",
      "sunset header",
      "breaking change",
      "tolerant reader",
      "contract testing",
      "API lifecycle"
    ]
  }
];
