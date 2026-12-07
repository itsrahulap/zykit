import type { Topic } from "../../types/content";

export const phase4Topics: Topic[] = [
  {
    "id": "understanding-unfamiliar-applications",
    "title": "Understanding unfamiliar applications",
    "level": "beginner",
    "description": "Phase 4 (Enterprise integration): how to quickly learn what a customer's system does, who uses it and where its data lives.",
    "explanation": "At a customer site you will often meet software you have never seen. Your job is to build a working mental model fast, before you write any integration code.\n\nLook at four things:\n- **Users and purpose**: who uses it and what job it does.\n- **Data**: the main things it stores (customers, orders, tickets) and how they relate.\n- **Entry points**: its UI, its API, its database, its files, its emails.\n- **Owners**: who can answer questions and who can grant access.",
    "analogy": "It is like moving into a new house: you find the front door, the fuse box and the water shutoff before you hang any pictures.",
    "examples": [],
    "howItWorks": "Start as a user: click through the main flows and write down what you see. Then find the technical surface: docs, an API, network calls in the browser, a database schema. Draw a small box-and-arrow sketch of the system and its neighbours, and confirm it with someone who owns the system.",
    "whyItExists": "Integrations break when you misunderstand what the other system really does. A short exploration up front saves days of rework.",
    "whenToUse": "Use it at the start of every customer engagement and every time you touch a new system.",
    "whenNotToUse": "Do not explore forever. Stop when you can explain the system's main data and entry points in a few sentences, then go deeper only where you integrate.",
    "commonMistakes": [
      "Reading only the documentation and never using the app, so you miss how people really work.",
      "Trusting your own guesses instead of asking an owner to confirm the sketch.",
      "Starting to code before you know which system holds the source of truth for each piece of data."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Pick any web app you did not build. Spend 20 minutes using it and write down its main data types and three things a user can do."
      },
      {
        "difficulty": "Medium",
        "prompt": "For the same app, open the browser network tab, list the API calls behind two actions, and draw a one-page sketch of the app and its data."
      }
    ],
    "interviewQuestions": [
      {
        "question": "You are dropped into an unfamiliar customer system. What do you do in the first day?",
        "answer": "Use it as a user, list its main data and entry points, find the owners, and draw a simple sketch. Then confirm the sketch with someone who knows the system."
      },
      {
        "question": "How do you find where the source of truth for a piece of data is?",
        "answer": "Ask which system creates and edits it, then check that system's data directly. Copies in other systems are not the source of truth."
      }
    ],
    "relatedTopics": [
      "api-discovery",
      "reading-api-documentation"
    ],
    "keywords": [
      "discovery",
      "customer systems",
      "mental model",
      "integration"
    ]
  },
  {
    "id": "reading-api-documentation",
    "title": "Reading API documentation",
    "level": "beginner",
    "description": "Phase 4 (Enterprise integration): how to read API docs fast and find what matters before writing code.",
    "explanation": "API documentation tells you how to talk to another system. Good docs are long, so read them in a smart order instead of top to bottom.\n\nRead in this order:\n- **Overview and concepts**: what the main objects are.\n- **Authentication**: how to prove who you are.\n- **One endpoint end to end**: request, response and errors.\n- **Limits**: rate limits, page sizes, payload sizes.\n- **Changelog and versioning**: how and when things change.",
    "analogy": "It is like a manual for a new appliance: you read the safety page and the quick start before the full list of settings.",
    "examples": [
      {
        "title": "Turn a doc example into a real call",
        "code": "curl -s https://api.example.com/v1/customers/42 \\\n  -H \"Authorization: Bearer $TOKEN\" \\\n  -H \"Accept: application/json\"",
        "language": "bash",
        "explanation": "Copy the docs' example, swap in your own token and ID, and run it before writing any code."
      }
    ],
    "howItWorks": "Docs usually describe each endpoint with a method, a path, parameters, a sample request and a sample response. Try the sample first. Compare the real response to the docs: they are sometimes out of date, and the real response wins.",
    "whyItExists": "Without docs you would guess how an API behaves. Docs are the contract between you and the provider.",
    "whenToUse": "Use them before every new integration and again when something behaves in a surprising way.",
    "whenNotToUse": "Do not trust docs blindly. When docs and real responses disagree, test the real API and note the difference.",
    "commonMistakes": [
      "Skipping the sections on limits and errors, then being surprised in production.",
      "Copying sample code without checking which API version it targets.",
      "Never calling the API by hand before building on top of it."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Open the docs of a public API and write down its auth method, base URL, one endpoint and its rate limit."
      },
      {
        "difficulty": "Medium",
        "prompt": "Call two endpoints of that API with curl and note one place where the real response differs from the docs or is missing a documented field."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How do you approach a new API's docs?",
        "answer": "Read the concepts and auth first, then run one endpoint end to end. Check limits, errors and versioning before building anything."
      },
      {
        "question": "What do you do when the docs and the real API disagree?",
        "answer": "Trust the real behaviour, record the difference, and ask the provider or report it if it matters."
      }
    ],
    "relatedTopics": [
      "openapi-and-swagger",
      "api-authentication"
    ],
    "keywords": [
      "API docs",
      "endpoints",
      "curl",
      "versioning"
    ]
  },
  {
    "id": "openapi-and-swagger",
    "title": "OpenAPI and Swagger",
    "level": "beginner",
    "description": "Phase 4 (Enterprise integration): the standard file format that describes a REST API so tools can read it.",
    "explanation": "**OpenAPI** is a standard format (a YAML or JSON file) that describes a REST API: its paths, parameters, request bodies, responses and auth. **Swagger** is the older name for the spec, and now mostly the name of tools such as Swagger UI that turn the file into a clickable page.\n\nWith one OpenAPI file you can browse the API, generate client code, generate mock servers and validate requests.",
    "analogy": "It is like a restaurant menu with exact prices and ingredients, so anyone can order without asking the waiter.",
    "examples": [
      {
        "title": "Read paths from an OpenAPI document",
        "code": "const spec = {\n  openapi: \"3.0.0\",\n  paths: {\n    \"/customers\": { get: {}, post: {} },\n    \"/customers/{id}\": { get: {}, delete: {} },\n  },\n};\nfor (const [path, methods] of Object.entries(spec.paths)) {\n  console.log(path, Object.keys(methods).join(\", \").toUpperCase());\n}",
        "explanation": "A spec is plain data, so a few lines can list every operation an API offers."
      }
    ],
    "howItWorks": "The file has a `paths` section listing every URL and the methods it supports, and a `components` section holding shared shapes called schemas. Tools read it to draw docs or generate code. Many APIs publish the file at a URL such as `/openapi.json`.",
    "whyItExists": "A machine-readable contract removes guesswork and lets tools generate docs, clients and tests automatically.",
    "whenToUse": "Use it when the customer or provider has a spec: import it into a client tool, and generate types or mocks.",
    "whenNotToUse": "Do not treat it as proof of behaviour. A spec can be incomplete or stale, so still test real calls.",
    "commonMistakes": [
      "Assuming the spec is correct without calling the real API.",
      "Mixing up Swagger the old spec name with Swagger UI the tool.",
      "Hand-writing client code for a large API that could be generated from the spec."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Find a public OpenAPI file, open it in Swagger UI or an online viewer and list its first five endpoints."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a script that loads an OpenAPI JSON file and prints every path with its methods, like the example."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between OpenAPI and Swagger?",
        "answer": "OpenAPI is the specification format. Swagger is its former name and now a family of tools, such as Swagger UI, that use it."
      },
      {
        "question": "How would you use an OpenAPI file in an integration?",
        "answer": "Generate a typed client or mock server from it and use it to validate requests. I would still test against the real API."
      }
    ],
    "relatedTopics": [
      "reading-api-documentation",
      "api-discovery"
    ],
    "keywords": [
      "OpenAPI",
      "Swagger",
      "spec",
      "REST"
    ]
  },
  {
    "id": "api-discovery",
    "title": "API discovery",
    "level": "intermediate",
    "description": "Phase 4 (Enterprise integration): finding out what an API can do when docs are missing or incomplete.",
    "explanation": "Sometimes a system has an API but no good docs. **API discovery** means finding out its endpoints and behaviour by other means.\n\nWays to discover:\n- Ask the vendor or team for specs, Postman collections or sample calls.\n- Look for `/openapi.json`, `/swagger` or `/docs` paths.\n- Watch the browser network tab while using the app's UI.\n- Read the app's own front-end code or logs.\n\nOnly do this for systems you are allowed to inspect, and with accounts you were given.",
    "analogy": "It is like mapping a building by walking its halls when no floor plan exists.",
    "examples": [
      {
        "title": "Probe common spec locations",
        "code": "const base = \"https://api.example.com\";\nfor (const path of [\"/openapi.json\", \"/swagger.json\", \"/docs\"]) {\n  const res = await fetch(base + path);\n  console.log(path, res.status);\n}",
        "explanation": "A 200 on one of these paths often means the API publishes its own description."
      }
    ],
    "howItWorks": "Start with people and documents, then move to what you can observe. Record every call you find: method, URL, headers, body and response. Keep notes in a shared file so the customer can correct them.",
    "whyItExists": "Many enterprise systems grew over years and their docs did not. You still need to integrate with them.",
    "whenToUse": "Use it when docs are missing, outdated or clearly incomplete.",
    "whenNotToUse": "Do not rely on undocumented endpoints for critical flows without telling the owner, because they can change without warning.",
    "commonMistakes": [
      "Exploring a system without permission from its owner.",
      "Depending on an undocumented endpoint and never telling anyone.",
      "Not recording what you found, so the next person starts over."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Open a web app you may inspect, use the network tab during one action and list the API calls you see."
      },
      {
        "difficulty": "Medium",
        "prompt": "Turn those calls into a short markdown table of method, URL, purpose and sample response fields."
      }
    ],
    "interviewQuestions": [
      {
        "question": "An API has no docs. How do you learn what it does?",
        "answer": "Ask for specs or sample calls first, check for published spec paths, then observe real traffic from the app. I document everything I find and confirm it with the owner."
      },
      {
        "question": "What is the risk of using undocumented endpoints?",
        "answer": "They can change or disappear without notice. I tell the owner and avoid depending on them for critical work."
      }
    ],
    "relatedTopics": [
      "openapi-and-swagger",
      "understanding-unfamiliar-applications"
    ],
    "keywords": [
      "API discovery",
      "network tab",
      "undocumented API"
    ]
  },
  {
    "id": "api-authentication",
    "title": "API authentication",
    "level": "beginner",
    "description": "Phase 4 (Enterprise integration): the main ways an API checks who is calling it.",
    "explanation": "**Authentication** proves who is calling. **Authorization** decides what they may do. APIs use several authentication styles:\n\n- **API key**: one secret string sent with each request.\n- **Basic auth**: username and password, base64 encoded (not encrypted).\n- **Bearer token**: a token sent in the `Authorization` header, often from OAuth 2.0.\n- **Mutual TLS**: both sides present certificates.\n\nAlways send credentials over HTTPS.",
    "analogy": "It is like showing a badge at the building door: the badge proves who you are, and the guard separately decides which rooms you can enter.",
    "examples": [
      {
        "title": "Send a bearer token",
        "code": "const res = await fetch(\"https://api.example.com/v1/me\", {\n  headers: { Authorization: \"Bearer \" + process.env.API_TOKEN },\n});\nconsole.log(res.status);",
        "explanation": "The token comes from an environment variable, never from the source code."
      }
    ],
    "howItWorks": "The client adds credentials to each request, usually in a header. The server checks them and returns 401 if they are missing or wrong, or 403 if they are valid but not allowed. Tokens often expire, so the client must refresh or request new ones.",
    "whyItExists": "Without it anyone could read or change customer data through the API.",
    "whenToUse": "Pick the style the provider supports. Prefer short-lived tokens over long-lived shared secrets when you have a choice.",
    "whenNotToUse": "Do not use Basic auth or API keys over plain HTTP, and do not send secrets in URLs, where logs record them.",
    "commonMistakes": [
      "Confusing 401 (who are you?) with 403 (you may not do this).",
      "Putting secrets in source code or URLs.",
      "Treating base64 in Basic auth as if it were encryption."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List which auth style three public APIs you know use, and where each expects the credential."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a small function that calls an API with a bearer token from an env var and prints a clear message on 401 and 403."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between authentication and authorization?",
        "answer": "Authentication proves who you are. Authorization decides what that identity may do."
      },
      {
        "question": "When do you get 401 and when 403?",
        "answer": "401 means credentials are missing or invalid. 403 means they are valid but do not permit the action."
      }
    ],
    "relatedTopics": [
      "api-keys",
      "oauth-2-0"
    ],
    "keywords": [
      "authentication",
      "bearer token",
      "401",
      "403"
    ]
  },
  {
    "id": "api-keys",
    "title": "API keys",
    "level": "beginner",
    "description": "Phase 4 (Enterprise integration): simple secret strings used to identify and authorize an API caller.",
    "explanation": "An **API key** is a secret string that identifies your app to an API. It is the simplest auth style: send the key and you are in.\n\nTreat a key like a password:\n- Store it in a secret manager or environment variable.\n- Give each app or environment its own key.\n- Rotate it (replace it) on a schedule and after any leak.\n- Prefer keys with limited permissions.",
    "analogy": "It is like a hotel key card: whoever holds it can open the door, so you guard it and report it if it is lost.",
    "examples": [
      {
        "title": "Send an API key in a header",
        "code": "const res = await fetch(\"https://api.example.com/v1/items\", {\n  headers: { \"X-API-Key\": process.env.EXAMPLE_API_KEY },\n});\nconsole.log(res.status);",
        "explanation": "Header names vary by provider, so check the docs. Never hard-code the key."
      }
    ],
    "howItWorks": "The provider generates a random string and links it to your account and permissions. On each request the server looks the key up and applies your limits. Keys do not expire by themselves, which is why rotation matters.",
    "whyItExists": "It is easy to issue and use, which suits server-to-server calls and quick starts.",
    "whenToUse": "Use it for server-side calls to services that offer keys, with scoped permissions where possible.",
    "whenNotToUse": "Do not put keys in browser or mobile code, where anyone can read them. Use OAuth or a backend proxy instead.",
    "commonMistakes": [
      "Committing a key to Git, even in a private repo.",
      "Sharing one key across all environments and teammates.",
      "Never rotating keys, so a leaked key works forever."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Write down five places a key must never appear (for example Git, logs, front-end code) and one safe place for it."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a function that reads an API key from an env var, throws a clear error if it is missing, and attaches it to a request."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why are API keys risky in front-end code?",
        "answer": "Anyone can read the code and copy the key. Keys that must stay secret belong on a server."
      },
      {
        "question": "What do you do if a key leaks?",
        "answer": "Revoke it, issue a new one, update the secret store and check logs for misuse."
      }
    ],
    "relatedTopics": [
      "credential-management",
      "api-authentication"
    ],
    "keywords": [
      "API key",
      "secret",
      "rotation"
    ]
  },
  {
    "id": "oauth-2-0",
    "title": "OAuth 2.0",
    "level": "intermediate",
    "description": "Phase 4 (Enterprise integration): how an app gets limited, revocable access to a user's data without learning their password - and how it breaks in production.",
    "explanation": "**OAuth 2.0** is a delegation protocol. A user (or an organisation) lets your app call another service's API on their behalf, with limited permissions and for a limited time, without ever handing over a password. Your app ends up holding an **access token**: an opaque-looking string the API accepts as proof that someone allowed this. OAuth answers 'may this app do this?'. It does not, by itself, answer 'who is this person?' - that is **OpenID Connect**, a thin identity layer built on top of OAuth.\n\nFour roles, and you must be able to point at each one in any integration:\n- **Resource owner**: the user or organisation who owns the data.\n- **Client**: your app (the thing asking for access).\n- **Authorization server**: the service that authenticates the owner, shows the consent screen and issues tokens.\n- **Resource server**: the API that checks tokens and serves data. Often the same company as the authorization server, but a different component.\n\nVocabulary you will hear daily: a **scope** is a named permission such as `contacts.read`; **consent** is the owner approving those scopes; a **redirect URI** is the exact URL on your app where the browser returns after approval; a **client ID** identifies your app, and a **client secret** proves it really is your app (only confidential clients such as a backend can keep one - a mobile app or single-page app is a **public client** and cannot).\n\nPick the **grant type** (flow) by who is acting:\n- **Authorization code with PKCE**: a user is present and your app acts for them. The default for almost everything with a human. PKCE (Proof Key for Code Exchange, 'pixy') makes a stolen authorization code useless. The OAuth 2.1 draft makes PKCE mandatory and removes the older **implicit** and **password** grants; do not use those.\n- **Client credentials**: machine to machine, no user. Your service authenticates as itself and gets a token for its own permissions. Typical for back-office sync jobs.\n- **Device code**: input-limited devices (a CLI, a TV). The device shows a short code, the user approves on their phone.\n- **Refresh token**: not a way to log in, but a way to get a new access token silently after the old one expires.\n\nThe key design idea is **short-lived access plus long-lived renewal**. Access tokens live for minutes to an hour, so a leaked one is a small problem. The **refresh token** (commonly days to months, sometimes until revoked) lives only on your server and is exchanged at the token endpoint for fresh access tokens. Some providers **rotate** refresh tokens: each refresh returns a new refresh token and the old one stops working. That is safer, but it makes concurrency bugs painful (see failures below).\n\nTwo parameters protect the browser leg of authorization code. **state** is a random value you generate and store in the user's session, then compare when the browser comes back; it stops an attacker from tricking a user into finishing the attacker's login (CSRF). The **PKCE verifier/challenge** pair ties the code request to the code exchange: you send `SHA256(verifier)` up front and reveal the verifier only when exchanging, so whoever intercepts the code cannot redeem it. Use both. Also, redirect URIs must be **registered and matched exactly** by the provider; that is a security feature, not an annoyance.\n\n**What actually goes wrong in production** (rehearse these before go-live):\n1. **Refresh token revoked or expired** (`invalid_grant`): the user removed your app, an admin disabled it, the user changed password, or the provider expires unused tokens. Retrying never helps. Mark the connection `needs_reauth`, stop calling, alert the customer, and give them a reconnect button. Never loop on a dead refresh token.\n2. **Concurrent refresh with rotation**: two workers see an expired token and both refresh; the second uses an already-spent refresh token and the provider may revoke the whole grant. Fix with a per-connection lock or single-flight refresh, and persist the new refresh token before using the new access token.\n3. **Redirect URI or environment mismatch**: it works on localhost and fails in staging with `redirect_uri_mismatch`, or an OAuth app registered in the customer's tenant points at your old domain. Keep one registered app per environment and document the exact URIs.\n4. **Scope drift and admin consent**: the vendor adds a scope you now need, existing tokens lack it and calls return 403 `insufficient_scope`; or an enterprise admin policy blocks user consent entirely. Request the minimum scopes up front, detect 403s, and re-run consent for the missing scope only.\n5. **Clock skew and edge-of-expiry calls**: a token that expires in 2 seconds dies mid-request. Refresh a little early (30-60 seconds) and, on a single 401, refresh once and retry once rather than failing the job.\n6. **Tokens in logs**: a debug line printing a request URL or `Authorization` header copies a bearer token to every log sink. Redact, and treat logs as a secret store.",
    "analogy": "It is like a hotel key card: the front desk (authorization server) checks your identity once, then gives you a card that opens only your room (scopes) and stops working at checkout (expiry), and you never get the master key.",
    "examples": [
      {
        "title": "Start authorization code + PKCE: verifier, challenge, state, URL",
        "code": "const crypto = require(\"node:crypto\");\n\nconst b64url = (buffer) => buffer.toString(\"base64url\");\nconst sha256 = (text) => crypto.createHash(\"sha256\").update(text).digest();\n\nfunction makePkce() {\n  const verifier = b64url(crypto.randomBytes(32));\n  return { verifier, challenge: b64url(sha256(verifier)) };\n}\n\nfunction buildAuthorizeUrl(config, pkce, state) {\n  const url = new URL(config.authorizeEndpoint);\n  url.search = new URLSearchParams({\n    response_type: \"code\",\n    client_id: config.clientId,\n    redirect_uri: config.redirectUri,\n    scope: config.scopes.join(\" \"),\n    state,\n    code_challenge: pkce.challenge,\n    code_challenge_method: \"S256\",\n  }).toString();\n  return url.toString();\n}\n\nconst config = {\n  authorizeEndpoint: \"https://auth.example.com/oauth/authorize\",\n  clientId: \"zykit-sync\",\n  redirectUri: \"https://app.example.com/oauth/callback\",\n  scopes: [\"contacts.read\", \"offline_access\"],\n};\nconst pkce = makePkce();\nconst state = b64url(crypto.randomBytes(16));\nconsole.log(buildAuthorizeUrl(config, pkce, state));\nconsole.log(\"verifier length:\", pkce.verifier.length);\nconsole.log(\"challenge matches verifier:\", b64url(sha256(pkce.verifier)) === pkce.challenge);",
        "explanation": "This is the first half of the flow, runnable offline. In a real app you store the verifier and state in the user's server-side session (never in the URL) and redirect the browser to the printed URL. The scope `offline_access` is a common convention for 'also give me a refresh token', but the exact scope name varies by provider.",
        "walkthrough": [
          {
            "code": "const verifier = b64url(crypto.randomBytes(32));",
            "explanation": "The verifier is a high-entropy random secret, 43 characters once base64url-encoded. It stays on your server until the code exchange."
          },
          {
            "code": "challenge: b64url(sha256(verifier))",
            "explanation": "The challenge is a one-way hash of the verifier. Sending it up front commits you to the verifier without revealing it. Method S256 is the one to use; plain is for legacy clients."
          },
          {
            "code": "scope: config.scopes.join(\" \")",
            "explanation": "Scopes are sent as one space-separated string. Ask only for what the integration needs; every extra scope is a bigger blast radius and a harder consent conversation."
          },
          {
            "code": "const state = b64url(crypto.randomBytes(16));",
            "explanation": "State is an unguessable value tied to this browser session. When the provider redirects back with the same state, you know the flow was started by you."
          },
          {
            "code": "console.log(buildAuthorizeUrl(config, pkce, state));",
            "explanation": "The user's browser opens this URL, logs in and consents, and the provider redirects to your redirect URI with a short-lived `code` and your `state`."
          }
        ]
      },
      {
        "title": "Client credentials token cache with single-flight refresh",
        "code": "let tokenRequests = 0;\nasync function fetchToken() {\n  tokenRequests += 1;\n  await new Promise((resolve) => setTimeout(resolve, 20));\n  return { access_token: \"token-\" + tokenRequests, expires_in: 60 };\n}\n\nfunction createTokenProvider(fetchToken, now, skewMs) {\n  let cached = null;\n  let inFlight = null;\n  return async function getToken() {\n    if (cached && now() < cached.expiresAt - skewMs) return cached.value;\n    if (!inFlight) {\n      inFlight = fetchToken()\n        .then((token) => {\n          cached = { value: token.access_token, expiresAt: now() + token.expires_in * 1000 };\n          return cached.value;\n        })\n        .finally(() => {\n          inFlight = null;\n        });\n    }\n    return inFlight;\n  };\n}\n\nlet clock = 0;\nconst getToken = createTokenProvider(fetchToken, () => clock, 30000);\n\n(async () => {\n  const burst = await Promise.all([getToken(), getToken(), getToken()]);\n  console.log(burst, \"requests:\", tokenRequests);\n  clock = 20000;\n  console.log(await getToken(), \"requests:\", tokenRequests);\n  clock = 40000;\n  console.log(await getToken(), \"requests:\", tokenRequests);\n})();",
        "explanation": "Three concurrent callers share one token request (single-flight), a call at 20s reuses the cache, and a call at 40s refreshes because the token is within 30s of its 60s expiry. If `fetchToken` rejects, `finally` clears `inFlight`, so the next call retries instead of caching the failure forever. The same shape protects refresh-token rotation: one refresh per connection at a time."
      },
      {
        "title": "Handle the callback: provider error, state mismatch, replay",
        "code": "function handleCallback(callbackUrl, session) {\n  const params = new URL(callbackUrl).searchParams;\n  if (params.get(\"error\")) {\n    return { ok: false, reason: \"provider_error:\" + params.get(\"error\") };\n  }\n  if (!session.state || params.get(\"state\") !== session.state) {\n    return { ok: false, reason: \"state_mismatch\" };\n  }\n  const code = params.get(\"code\");\n  if (!code) return { ok: false, reason: \"missing_code\" };\n  session.state = null;\n  return { ok: true, code, codeVerifier: session.verifier };\n}\n\nconst base = \"https://app.example.com/oauth/callback\";\nconst fresh = () => ({ state: \"abc123\", verifier: \"verifier-value\" });\n\nconsole.log(handleCallback(base + \"?error=access_denied&state=abc123\", fresh()));\nconsole.log(handleCallback(base + \"?code=xyz&state=attacker\", fresh()));\nconsole.log(handleCallback(base + \"?state=abc123\", fresh()));\n\nconst session = fresh();\nconsole.log(handleCallback(base + \"?code=xyz&state=abc123\", session));\nconsole.log(handleCallback(base + \"?code=xyz&state=abc123\", session));",
        "explanation": "This shows the failure cases a callback endpoint must handle before it ever calls the token endpoint: the user clicked Deny, the state does not match (possible CSRF), the code is missing, and a replayed callback (state is cleared after first use). Only the fourth call succeeds. Note the messages are for your logs; show the user a plain 'connection failed, try again' instead of raw provider error text."
      }
    ],
    "howItWorks": "**Authorization code with PKCE, step by step:**\n1. Your backend generates `state`, a PKCE `verifier` and `challenge`, stores `state` and `verifier` in the user's session, and redirects the browser to the authorization endpoint.\n2. The user logs in at the provider and approves the scopes. Your app never sees the password.\n3. The provider redirects the browser to your registered redirect URI with `code` and `state`.\n4. Your callback verifies `state`, then POSTs `code`, `redirect_uri`, `client_id`, the `code_verifier` (and client authentication such as the secret) to the **token endpoint**, server to server.\n5. The provider checks that `SHA256(verifier)` equals the stored challenge and returns `access_token`, `expires_in`, often `refresh_token` and the granted `scope`.\n6. You store tokens encrypted against the connection, call the API with `Authorization: Bearer <access_token>`, and refresh before expiry.\n\nThe **authorization code** is deliberately weak: single use, valid for about a minute, and worthless without the verifier. That is why it is the only secret that travels through the browser. Tokens travel only over back-channel HTTPS between servers.\n\nResource servers validate access tokens in one of two ways. **Opaque tokens** are random strings the API checks by calling the authorization server's **introspection** endpoint (RFC 7662) or a shared database; revocation is immediate. **JWT access tokens** are verified locally from a signature with no network call, which is fast but means revocation only takes effect when the token expires (see the JWT topic). Providers also expose a **revocation** endpoint (RFC 7009); call it when a customer disconnects the integration.\n\nOn the **client credentials** flow there is no browser: your service POSTs `grant_type=client_credentials` with its client authentication (a secret via HTTP Basic or the form body, or a signed JWT assertion for stronger setups) and gets an access token for its own permissions. There is usually no refresh token; you just ask again when it expires, which is why the cache pattern above matters.",
    "diagram": "  Browser        Your backend         Auth server      Resource API\n     |  click Connect   |                    |                |\n     |----------------->| make state,        |                |\n     |                  | verifier, challenge|                |\n     |<-- 302 to /authorize?challenge&state--|                |\n     |---------------- login + consent ----->|                |\n     |<-- 302 to redirect_uri?code&state ----|                |\n     |----------------->| check state        |                |\n     |                  |-- POST /token ---->|                |\n     |                  |   code+verifier    |                |\n     |                  |<-- access+refresh -|                |\n     |                  |-- GET /v1/data, Bearer access ----->|\n     |                  |<------------------ 200 data --------|\n     |                  |  (later) 401 -> POST /token         |\n     |                  |    grant_type=refresh_token         |\n     |                  |<-- new access (+ new refresh) ------|",
    "whyItExists": "Before OAuth, integrating with a service meant asking users for their password. The app then had full, permanent access, the user could not limit it or revoke it without changing their password everywhere, and a breach of the app leaked credentials that worked on the whole account.\n\nOAuth moves the trust decision to the service that owns the data. The user approves specific scopes, the app only ever holds revocable tokens, and the owner can cut access in one click. For a forward deployed engineer it is also the language every enterprise system speaks, so reading its error codes quickly is a core skill.",
    "whenToUse": "Use authorization code with PKCE whenever your integration acts on behalf of a person or a customer organisation against a third-party API that offers OAuth: CRMs, calendars, ticketing, cloud suites. Use client credentials for service-to-service calls where no user is involved, such as a nightly sync with an app-level identity. Prefer OAuth over API keys when you need per-user permissions, scoped access, easy revocation, or when the vendor offers it as the supported route.\n\nThe alternative for simple server-to-server cases is an API key (see the API keys topic): fewer moving parts, but usually all-or-nothing and long-lived.",
    "whenNotToUse": "Do not reach for OAuth when the vendor only supports API keys and a single service account is genuinely enough; a full redirect flow adds state, storage and failure modes you must operate. Do not use OAuth alone for 'log users in to my app': use OpenID Connect so you get a verified identity token, not just API access. Never use the implicit or password grants in new work.\n\nAlso avoid building your own authorization server for a handful of integrations. Use the customer's identity provider or a hosted one; running one correctly (key management, revocation, abuse protection) is a product in itself.",
    "commonMistakes": [
      "Skipping the `state` check, or generating it but never comparing it, which leaves the login flow open to CSRF.",
      "Treating OAuth as authentication; an access token says an app may call an API, not who the person is. Use OpenID Connect for identity.",
      "Putting the client secret in a browser, mobile app or public repo. Public clients must rely on PKCE, not on a secret.",
      "Retrying `invalid_grant` in a loop. The refresh token is dead; flag the connection for re-authorisation instead.",
      "Refreshing in several workers at once with rotating refresh tokens, so one worker's refresh invalidates another's and the grant gets revoked.",
      "Requesting every scope 'just in case', which fails enterprise security reviews and increases damage if a token leaks.",
      "Logging full request URLs, callback query strings or `Authorization` headers, which writes codes and tokens into log storage."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the authorization code flow with PKCE as a sequence diagram with four participants (browser, your backend, authorization server, API). Mark which messages travel through the browser, which are server to server, and which secret (code, verifier, token) appears where."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the callback example into a function that, on success, POSTs to a fake token endpoint (a local function) with the code and verifier, validates that the returned `scope` contains what you asked for, and stores `{ accessToken, refreshToken, expiresAt }` in an in-memory map keyed by connection id."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a 'connect your CRM' flow against a small local Node `http` server that you write to act as the authorization server (authorize, token, and a protected `/contacts` endpoint). Implement PKCE, state, token expiry at 30 seconds, and automatic refresh on 401 with exactly one retry."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: make the fake token endpoint (a) reject the refresh token with `invalid_grant`, (b) rotate refresh tokens and revoke the grant if an old one is reused, (c) return 403 `insufficient_scope`. Fire 10 concurrent API calls on an expired token and show your client sends exactly one refresh, marks the connection `needs_reauth` on (a), and never loops. Record what each failure looked like in logs."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page OAuth runbook for your integration: registered redirect URIs per environment, scopes requested and why, token lifetimes, where tokens are stored, how to rotate the client secret, how a customer disconnects, the exact steps when a connection shows `invalid_grant`, and who to contact at the vendor. Hand it to someone else and have them follow it."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between OAuth 2.0 and OpenID Connect?",
        "answer": "OAuth 2.0 is about authorisation: it gives an app an access token to call an API with limited scopes. OpenID Connect adds an ID token (a signed JWT with claims about who logged in) and a userinfo endpoint on top of OAuth, so it is the right choice for authentication. If you only need to log a user in, use OIDC, not a bare access token."
      },
      {
        "question": "Why do we need PKCE if we already have a client secret?",
        "answer": "PKCE protects the authorization code in transit through the browser, where it can be intercepted (for example by another app on a phone or a malicious redirect). Public clients have no secret at all, and even confidential clients benefit because a stolen code is useless without the verifier. Current guidance, and the OAuth 2.1 draft, is to use PKCE for all authorization code flows."
      },
      {
        "question": "What is the state parameter for?",
        "answer": "It binds the browser callback to the login attempt you started. You store a random value in the session, send it with the authorize request, and require the identical value on return. Without it an attacker can craft a callback with their own code and get a victim's session linked to the attacker's account (a login CSRF)."
      },
      {
        "question": "A customer's integration suddenly fails with invalid_grant on refresh. What do you do?",
        "answer": "Stop retrying, because the refresh token is no longer valid: the user revoked access, an admin disabled the app, a password change invalidated it, or the token expired from disuse. Mark that connection as needing re-authorisation, alert the customer with a reconnect link, and queue or pause the work that depended on it. Then check whether it is one customer or many; if many, suspect a client secret rotation or an app-level change at the vendor."
      },
      {
        "question": "Two workers refresh the same token at the same moment and the provider rotates refresh tokens. What happens and how do you prevent it?",
        "answer": "The first refresh succeeds and invalidates the old refresh token; the second presents the spent token. Some providers treat that as theft and revoke the entire grant, forcing the user to reconnect. Prevent it with a per-connection lock or a single-flight refresher, always persist the new refresh token before using the new access token, and consider a short grace window if you control the server side."
      },
      {
        "question": "When would you choose client credentials over authorization code?",
        "answer": "When there is no user in the loop and the app acts under its own identity, such as a scheduled sync or a backend calling an internal API. The permissions belong to the app registration, not a person, so scope them tightly and rotate the secret. If the data must be filtered per user or the vendor requires user consent, use authorization code."
      },
      {
        "question": "Opaque access tokens versus JWT access tokens: how do you decide as a resource server?",
        "answer": "Opaque tokens need an introspection call or shared store on each check, but revocation is immediate and nothing leaks in the token body. JWTs verify locally and scale well, but they stay valid until expiry unless you add a denylist, so keep them short-lived. For high-risk APIs I lean to short JWT lifetimes plus revocation checks on sensitive routes."
      },
      {
        "question": "You are onboarding a large enterprise and their security team blocks user consent for third-party apps. What are your options?",
        "answer": "Ask their admin to pre-approve (admin consent) the exact scopes for your app registration, or to allow-list the client ID, after sharing a clear scope justification. If the vendor supports it, use a service principal with client credentials for background sync. Document the minimal scopes and have a fallback, since admin approval cycles can take weeks and should be planned into the rollout."
      }
    ],
    "relatedTopics": [
      "api-authentication",
      "openid-connect",
      "jwt-and-refresh-tokens",
      "credential-management",
      "sso-fundamentals"
    ],
    "keywords": [
      "oauth",
      "oauth2",
      "pkce",
      "authorization code",
      "client credentials",
      "refresh token",
      "scopes",
      "access token"
    ]
  },
  {
    "id": "openid-connect",
    "title": "OpenID Connect",
    "level": "intermediate",
    "description": "Phase 4 (Enterprise integration): the identity layer on top of OAuth 2.0 that tells an app who the user is.",
    "explanation": "OAuth 2.0 says what an app may do. It does not say who the user is. **OpenID Connect (OIDC)** adds that. Along with the access token, the provider returns an **ID token**, a signed JWT with claims about the user such as `sub` (a stable user ID), `email` and `name`.\n\nOIDC also defines a standard `userinfo` endpoint and a discovery document at `/.well-known/openid-configuration` that lists the provider's URLs and keys.",
    "analogy": "OAuth is the key to a room, OIDC is the photo ID that shows who is holding it.",
    "examples": [
      {
        "title": "Read an ID token's claims",
        "code": "const idToken = process.env.ID_TOKEN;\nconst payload = idToken.split(\".\")[1];\nconst claims = JSON.parse(Buffer.from(payload, \"base64url\").toString());\nconsole.log(claims.sub, claims.iss, claims.aud);",
        "explanation": "This only reads the claims. A real app must first verify the token's signature, issuer, audience and expiry with a library."
      }
    ],
    "howItWorks": "The flow is OAuth's authorization code flow with the `openid` scope added. The app receives an ID token and must validate it: check the signature using the provider's public keys, the issuer (`iss`), the audience (`aud`, your client ID) and the expiry (`exp`).",
    "whyItExists": "Apps need login and identity, and OAuth alone was never designed for that. OIDC standardizes it.",
    "whenToUse": "Use it for \"Sign in with ...\" and enterprise single sign-on.",
    "whenNotToUse": "Do not use an access token as proof of identity, and do not use OIDC for plain machine-to-machine calls.",
    "commonMistakes": [
      "Using the access token to learn who the user is instead of the ID token.",
      "Decoding the ID token without verifying its signature.",
      "Not checking that `aud` matches your own client ID."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Fetch the discovery document of a public identity provider and list its authorization, token and keys URLs."
      },
      {
        "difficulty": "Medium",
        "prompt": "Take a sample ID token and write down which claims you must validate and why, then decode its payload with the example code."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How is OIDC different from OAuth 2.0?",
        "answer": "OAuth 2.0 is about authorization to access resources. OIDC adds authentication: an ID token that says who the user is."
      },
      {
        "question": "What must you check on an ID token?",
        "answer": "The signature, the issuer, the audience, and that it has not expired."
      }
    ],
    "relatedTopics": [
      "oauth-2-0",
      "sso-fundamentals",
      "jwt-and-refresh-tokens"
    ],
    "keywords": [
      "OIDC",
      "ID token",
      "claims",
      "login"
    ]
  },
  {
    "id": "jwt-and-refresh-tokens",
    "title": "JWT and refresh tokens",
    "level": "intermediate",
    "description": "Phase 4 (Enterprise integration): signed tokens that carry claims, the long-lived tokens that renew them, and the mistakes that make them unsafe.",
    "explanation": "A **JWT** (JSON Web Token, said 'jot') is a compact string made of three base64url parts joined by dots: `header.payload.signature`. The **header** says how it is signed (`alg`) and which key (`kid`). The **payload** is a JSON object of **claims**: statements such as who the subject is and when the token expires. The **signature** is computed over the first two parts with a secret or private key, so anyone can read the claims but nobody can change them without invalidating the signature.\n\nThe most important sentence about JWTs: **signed is not encrypted**. Base64url is an encoding, not a lock. Anyone holding the token can decode the payload in one line. Never put passwords, secrets or sensitive personal data in a JWT. (There is an encrypted variant, JWE, but it is rare in integrations.)\n\nStandard claims you will see constantly:\n- `iss` (issuer): who created the token.\n- `sub` (subject): who it is about, usually a user or client id.\n- `aud` (audience): who it is meant for. Your API must check that its own identifier is in here.\n- `exp` (expiry), `nbf` (not before), `iat` (issued at): Unix timestamps in seconds.\n- `jti` (token id): unique id, useful for denylists and replay checks.\n- `scope` or `scp`: permissions (name varies by provider).\n\nTwo ways to sign, and the difference matters. **HS256** is symmetric: one shared secret both signs and verifies, so every service that can verify can also forge tokens. **RS256 / ES256** are asymmetric: the issuer signs with a private key and publishes the public key, usually as a **JWKS** (JSON Web Key Set) document at a well-known URL. Verifiers choose the right key by the `kid` header. Use asymmetric signing whenever the verifier is a different team or company than the issuer.\n\n**Access token plus refresh token** is the pattern that makes stateless tokens workable. The **access token** is short-lived (commonly 5-60 minutes), sent on every API call, and verified without a database lookup. The **refresh token** is long-lived, stored only server-side or in secure storage, sent only to the token endpoint, and traded for a new access token. It is usually an opaque random string tracked in a database, so it can be revoked. The trade-off: stateless verification is fast and scalable, but you cannot instantly revoke a JWT; you shrink the damage window with a short expiry.\n\nA verifier must do all of these, in this order of concern: **pin the algorithm** to what you expect (never trust the header's `alg` blindly), verify the signature with the right key, then check `exp`/`nbf` with a small clock-skew allowance (commonly a minute or less), `iss`, and `aud`. Use a maintained library for this in production; the examples here use raw `crypto` only so you can see every check.\n\n**What actually goes wrong in production:**\n1. **`alg: none` and algorithm confusion**: a verifier that accepts whatever `alg` the token claims can be fooled with an unsigned token, or tricked into using an RSA public key as an HMAC secret. Pin the allowed algorithms per issuer in code.\n2. **Token theft from the browser**: tokens in `localStorage` are readable by any injected script (XSS). Prefer an `HttpOnly`, `Secure`, `SameSite` cookie for browser sessions, or keep tokens on the backend; keep access tokens short.\n3. **Refresh token replay**: a stolen refresh token mints access tokens forever. Use **rotation with reuse detection**: each refresh returns a new refresh token and invalidates the old one; if an old one is presented again, revoke the whole token family and force re-login.\n4. **Key rotation breaks verification**: the issuer rolls its signing key and your cached JWKS does not contain the new `kid`. On an unknown `kid`, refetch the JWKS once (rate-limited) before rejecting; keep old keys until tokens signed by them have expired.\n5. **Clock skew and wrong audience**: a service whose clock drifts rejects fresh tokens as not-yet-valid or expired, and an API that skips `aud` accepts tokens minted for a different service. Sync clocks with NTP, allow small leeway, and always check `aud`.\n6. **Stale claims**: a user's role changes but their JWT still says `admin` for 30 more minutes. Keep access tokens short or re-check sensitive permissions against the source of truth on risky actions.",
    "analogy": "An access token is a festival wristband that expires tonight and is checked by a glance at the colour, and a refresh token is the paper ticket you keep in your pocket at the box office to get a fresh wristband tomorrow.",
    "examples": [
      {
        "title": "Sign and verify an HS256 JWT with every claim check",
        "code": "const crypto = require(\"node:crypto\");\nconst encode = (value) => Buffer.from(JSON.stringify(value)).toString(\"base64url\");\nconst decode = (part) => JSON.parse(Buffer.from(part, \"base64url\").toString());\nconst mac = (data, secret) => crypto.createHmac(\"sha256\", secret).update(data).digest();\n\nfunction sign(claims, secret) {\n  const body = encode({ alg: \"HS256\", typ: \"JWT\" }) + \".\" + encode(claims);\n  return body + \".\" + mac(body, secret).toString(\"base64url\");\n}\n\nfunction verify(token, secret, expected) {\n  const parts = token.split(\".\");\n  if (parts.length !== 3) throw new Error(\"malformed token\");\n  if (decode(parts[0]).alg !== \"HS256\") throw new Error(\"algorithm not allowed\");\n  const given = Buffer.from(parts[2], \"base64url\");\n  const good = mac(parts[0] + \".\" + parts[1], secret);\n  if (given.length !== good.length || !crypto.timingSafeEqual(given, good)) throw new Error(\"bad signature\");\n  const claims = decode(parts[1]);\n  const now = Math.floor(Date.now() / 1000);\n  if (typeof claims.exp !== \"number\" || claims.exp + 5 <= now) throw new Error(\"expired\");\n  if (claims.iss !== expected.iss) throw new Error(\"wrong issuer\");\n  if (claims.aud !== expected.aud) throw new Error(\"wrong audience\");\n  return claims;\n}\n\nconst secret = \"demo-secret-do-not-use\";\nconst expected = { iss: \"https://auth.example.com\", aud: \"orders-api\" };\nconst now = Math.floor(Date.now() / 1000);\nconst token = sign({ ...expected, sub: \"user_42\", scope: \"orders.read\", exp: now + 300 }, secret);\nconsole.log(decode(token.split(\".\")[1]));\nconsole.log(\"verified:\", verify(token, secret, expected).sub);\nfor (const claims of [{ ...expected, exp: now - 60 }, { ...expected, aud: \"billing-api\", exp: now + 300 }]) {\n  try { verify(sign(claims, secret), secret, expected); } catch (error) { console.log(\"rejected:\", error.message); }\n}",
        "explanation": "The first print shows how anyone can read the payload without the secret. Verification then pins the algorithm, compares the signature in constant time, and checks `exp`, `iss` and `aud`. The last loop shows an expired token and a token minted for a different audience both being rejected. In production use a vetted library and keep this order: algorithm, signature, then claims.",
        "walkthrough": [
          {
            "code": "const body = encode({ alg: \"HS256\", typ: \"JWT\" }) + \".\" + encode(claims);",
            "explanation": "A JWT is just two JSON documents, each base64url-encoded and joined by a dot. Nothing here is secret yet."
          },
          {
            "code": "mac(body, secret).toString(\"base64url\")",
            "explanation": "The signature is an HMAC-SHA256 over the header and payload text. Change one character of either and the signature no longer matches."
          },
          {
            "code": "if (decode(parts[0]).alg !== \"HS256\") throw ...",
            "explanation": "Pin the algorithm in the verifier. Never let the token tell you how to verify it; that is how `alg: none` attacks work."
          },
          {
            "code": "crypto.timingSafeEqual(given, good)",
            "explanation": "Constant-time comparison avoids leaking how many leading bytes matched. Length is checked first because timingSafeEqual throws on unequal lengths."
          },
          {
            "code": "if (claims.iss !== expected.iss) ... claims.aud !== expected.aud",
            "explanation": "A valid signature only proves the issuer made the token. You must still check it was meant for you (`aud`) and has not expired."
          }
        ]
      },
      {
        "title": "Failure case: tampered payload and alg none",
        "code": "const crypto = require(\"node:crypto\");\nconst encode = (value) => Buffer.from(JSON.stringify(value)).toString(\"base64url\");\nconst mac = (data, secret) => crypto.createHmac(\"sha256\", secret).update(data).digest(\"base64url\");\n\nfunction verifySignature(token, secret) {\n  const [header, payload, signature] = token.split(\".\");\n  const alg = JSON.parse(Buffer.from(header, \"base64url\").toString()).alg;\n  if (alg !== \"HS256\") throw new Error(\"algorithm not allowed: \" + alg);\n  if (mac(header + \".\" + payload, secret) !== signature) throw new Error(\"bad signature\");\n  return JSON.parse(Buffer.from(payload, \"base64url\").toString());\n}\n\nconst secret = \"demo-secret-do-not-use\";\nconst header = encode({ alg: \"HS256\", typ: \"JWT\" });\nconst payload = encode({ sub: \"user_42\", role: \"viewer\" });\nconst token = header + \".\" + payload + \".\" + mac(header + \".\" + payload, secret);\nconsole.log(\"genuine:\", verifySignature(token, secret));\n\nconst forgedPayload = encode({ sub: \"user_42\", role: \"admin\" });\nconst tampered = header + \".\" + forgedPayload + \".\" + token.split(\".\")[2];\nconst unsigned = encode({ alg: \"none\", typ: \"JWT\" }) + \".\" + forgedPayload + \".\";\n\nfor (const [label, candidate] of [[\"tampered\", tampered], [\"alg none\", unsigned]]) {\n  try {\n    console.log(label, \"accepted:\", verifySignature(candidate, secret));\n  } catch (error) {\n    console.log(label, \"rejected:\", error.message);\n  }\n}",
        "explanation": "An attacker edits the payload to say `admin` while keeping the old signature, or strips the signature and claims `alg: none`. Both fail because the verifier recomputes the HMAC itself and refuses any algorithm it did not choose. Note the string comparison here is only to keep the demo short; use constant-time comparison (as in the first example) in real code."
      },
      {
        "title": "Refresh token rotation with reuse detection (Python)",
        "language": "python",
        "code": "import hashlib\nimport secrets\n\n\ndef fingerprint(token):\n    return hashlib.sha256(token.encode()).hexdigest()\n\n\nclass RefreshStore:\n    def __init__(self):\n        self.records = {}\n        self.revoked_families = set()\n    def issue(self, user, family=None):\n        token = secrets.token_urlsafe(32)\n        family = family or secrets.token_hex(4)\n        self.records[fingerprint(token)] = {\"user\": user, \"family\": family, \"used\": False}\n        return token\n\n    def rotate(self, token):\n        record = self.records.get(fingerprint(token))\n        if record is None:\n            raise PermissionError(\"unknown refresh token\")\n        if record[\"family\"] in self.revoked_families:\n            raise PermissionError(\"family already revoked, log in again\")\n        if record[\"used\"]:\n            self.revoked_families.add(record[\"family\"])\n            raise PermissionError(\"reuse detected, family revoked\")\n        record[\"used\"] = True\n        return self.issue(record[\"user\"], record[\"family\"])\n\n\nstore = RefreshStore()\nfirst = store.issue(\"user_42\")\nsecond = store.rotate(first)\nprint(\"rotated ok:\", second != first)\nfor label, token in [(\"replay old\", first), (\"use newest\", second)]:\n    try:\n        store.rotate(token)\n        print(label, \"accepted\")\n    except PermissionError as error:\n        print(label, \"->\", error)",
        "explanation": "Each refresh token works once. Using the old token a second time is the signature of theft or a bug, so the whole family is revoked and even the newest token stops working, forcing a fresh login. Only a SHA-256 fingerprint of each token is stored, so a database leak does not hand out usable tokens. Real systems add expiry, persistence, and often a few seconds of grace for a legitimate double-submit caused by a network retry."
      }
    ],
    "howItWorks": "**Issuing:** after login (or an OAuth code exchange) the authorization server builds the claims, signs `base64url(header).base64url(payload)` with its private key, and returns `access_token` (a JWT or opaque string), `expires_in`, and a `refresh_token`.\n\n**Using:** the client sends `Authorization: Bearer <access_token>`. The API picks the verification key (the shared secret, or the JWKS entry matching `kid`), recomputes or verifies the signature, then checks `exp`, `nbf`, `iss`, `aud` and scopes. No database call is needed, which is the whole appeal. Scope and role claims drive authorisation decisions.\n\n**Renewing:** when the API answers 401, or the client sees `exp` approaching, it POSTs `grant_type=refresh_token` with the refresh token to the token endpoint. The server looks the refresh token up (hashed), checks it is unused, unexpired and not revoked, then issues a new access token and, with rotation, a new refresh token while marking the old one used.\n\n**Revoking:** because JWTs are self-contained, cutting one off early needs extra machinery: a short expiry (the main defence), a `jti` denylist checked by the API, or per-user 'tokens valid after' timestamps. Refresh tokens are easy to revoke because they are database rows.",
    "diagram": "   JWT:  eyJhbGciOi...  .  eyJzdWIiOi...  .  SflKxwRJSM...\n          header            payload             signature\n          alg, typ, kid     iss sub aud exp     HMAC or RSA over\n          (base64url JSON)  scope (readable!)   header.payload\n\n   Client                  Auth server                   API\n     |-- login ------------->|                            |\n     |<-- access(JWT 15m) ---|                            |\n     |<-- refresh (opaque) --|                            |\n     |-- Bearer access ------------------------------->   | verify:\n     |<------------------------------ 200 ------------    |  alg, sig,\n     |   ... 15 minutes later ...                |  exp,iss,aud\n     |-- Bearer access ------------------------------->   |\n     |<------------------------------ 401 expired -----   |\n     |-- refresh token ----->| rotate: old=used           |\n     |<-- new access+refresh-| reuse of old => revoke all |",
    "whyItExists": "Server-side sessions need a lookup on every request, which couples every API to a shared session store. A signed token lets any service that has the verification key accept a request on its own, which suits distributed systems, microservices and third-party APIs.\n\nThe cost of that statelessness is revocation, so refresh tokens exist to split the problem: a throwaway credential on the hot path, and a revocable, tightly guarded credential on the cold path. Together they give speed for the common case and control for the sensitive one.",
    "whenToUse": "Use JWT access tokens when several services or companies must verify identity or permissions without calling back to a central store, when you need short-lived delegated access (OAuth and OpenID Connect both use them), or when signed claims need to travel between systems. Pair them with refresh tokens whenever sessions must outlast the access token lifetime, such as a mobile app or a background connector.\n\nIn integrations you will mostly consume JWTs issued by a customer's identity provider, so knowing how to verify them against a JWKS is the practical skill.",
    "whenNotToUse": "For a single web app with one backend, a plain server-side session with an opaque id in an HttpOnly cookie is simpler and gives instant revocation; JWT sessions add complexity without a benefit. Do not use JWTs as a general database for user data, do not store secrets or large payloads in them (they ride on every request), and do not use long-lived JWTs because you cannot revoke them.\n\nIf you need immediate revocation on every request, choose opaque tokens with introspection instead, and accept the extra network call.",
    "commonMistakes": [
      "Trusting the `alg` header or accepting `none`, instead of fixing the allowed algorithm in verifier code.",
      "Decoding a JWT and using its claims without verifying the signature (for example, only calling a 'decode' function).",
      "Skipping `aud` and `iss` checks, so a token issued for another service or tenant is accepted.",
      "Storing tokens in `localStorage` where XSS can read them, or putting secrets and personal data in the payload because 'it is encrypted'.",
      "Giving access tokens long lifetimes (days) to avoid dealing with refresh, which turns every leak into a long outage of trust.",
      "Not rotating refresh tokens or not detecting reuse, so a stolen refresh token works indefinitely and silently.",
      "Hard-coding a single signing key with no `kid` and no rotation plan, so replacing a leaked key takes everything down."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take any JWT (make one with the sign function) and decode its three parts by hand with `base64 -d` or Node. List which claims you see, which of them the API must check, and explain why a user can read their own token but cannot change it."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a `verifyJwt(token, { keys, alg, iss, aud, leewaySeconds })` function for RS256 or HS256 that picks the key by `kid`, checks exp/nbf with leeway, and returns typed errors (`expired`, `bad_signature`, `wrong_audience`). Cover each error with a one-line assert."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a tiny login service with `/login`, `/refresh` and a protected `/me` using only Node `http`. Access tokens last 60 seconds, refresh tokens rotate and are stored hashed. Add a client script that logs in, waits past expiry, and recovers via refresh automatically."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: try the alg none token, a token with a changed payload, an expired token, a token for another audience, an old refresh token replayed after rotation, and a token signed with a rotated-away `kid`. Show each is rejected with the right reason and that reuse revokes the family."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a short decision record: 'Session strategy for our integration portal'. Compare server sessions, JWT-only, and JWT plus rotating refresh tokens on revocation, scalability, XSS/CSRF exposure and operational cost. State your choice, token lifetimes, storage location, key rotation plan and what you would monitor."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Is a JWT encrypted?",
        "answer": "No. A standard signed JWT (JWS) is only base64url-encoded, so anyone with the token can read the claims; the signature just prevents tampering. Do not place secrets or sensitive personal data in it. If confidentiality is needed, use JWE or keep the data server-side and send only an opaque reference."
      },
      {
        "question": "Why pin the algorithm when verifying?",
        "answer": "The header is attacker-controlled input. If a verifier honours it, an attacker can send `alg: none` with no signature, or switch from RS256 to HS256 and sign with the public key as the HMAC secret. Fixing the allowed algorithm per issuer in your verifier removes that whole class of bug."
      },
      {
        "question": "Why have both access tokens and refresh tokens?",
        "answer": "Access tokens are verified statelessly on every call, so they must be short-lived because they cannot be revoked easily. Refresh tokens are long-lived but sent only to the token endpoint and stored server-side, so they can be revoked and guarded closely. The pair gives fast verification without long exposure."
      },
      {
        "question": "How do you revoke a JWT before it expires?",
        "answer": "You mostly cannot, which is why lifetimes are short. Options are a `jti` denylist checked by the API, a per-user 'not valid before' timestamp, switching sensitive endpoints to introspection of opaque tokens, or revoking the refresh token so no new access tokens appear. Each adds state or a lookup, so choose per risk level."
      },
      {
        "question": "A user says they were logged out and their account shows suspicious refresh activity. What would you check?",
        "answer": "Look for refresh token reuse events: a family revoked by reuse detection means an old token was replayed, so either the token was stolen or a client retried unsafely. Review IP, user agent and timing of the refresh calls, force re-authentication, and rotate anything the token could reach. Then confirm the client stores tokens safely and does not double-submit refreshes."
      },
      {
        "question": "Where should a browser app keep its tokens?",
        "answer": "Avoid `localStorage` and `sessionStorage` for long-lived credentials because any XSS can read them. A common safer pattern is a backend-for-frontend that holds tokens and gives the browser an HttpOnly, Secure, SameSite cookie. The trade-off is that cookies need CSRF protection, which SameSite and anti-CSRF tokens address."
      },
      {
        "question": "Your API starts rejecting valid tokens right after the identity provider rotated its signing keys. Why, and how do you fix it?",
        "answer": "Your cached JWKS does not contain the new `kid`. Fix by fetching the JWKS again on an unknown `kid` (with rate limiting to avoid hammering), caching keys by `kid` with a sensible TTL, and keeping old keys until the tokens they signed expire. Also alert on rising `unknown kid` counts so you notice rotations."
      },
      {
        "question": "HS256 or RS256 for tokens that several services verify?",
        "answer": "RS256 or ES256. With HS256 every verifier holds the same secret that signs tokens, so compromise of any service lets an attacker mint valid tokens. Asymmetric signing keeps the private key in one place and distributes only the public key, usually via JWKS. HS256 is fine when issuer and verifier are the same service."
      }
    ],
    "relatedTopics": [
      "oauth-2-0",
      "openid-connect",
      "api-authentication",
      "sso-fundamentals",
      "credential-management"
    ],
    "keywords": [
      "jwt",
      "jws",
      "jwks",
      "refresh token",
      "token rotation",
      "claims",
      "bearer token",
      "access token"
    ]
  },
  {
    "id": "sso-fundamentals",
    "title": "SSO fundamentals",
    "level": "intermediate",
    "description": "Phase 4 (Enterprise integration): letting employees log in once and use many apps, with SAML and OIDC.",
    "explanation": "**Single sign-on (SSO)** lets people log in once with their company account and use many apps. A central **identity provider (IdP)**, such as Okta or Microsoft Entra ID, handles login. Each app, called a **service provider (SP)**, trusts the IdP.\n\nTwo common protocols:\n- **SAML 2.0**: older, XML based, very common in enterprises.\n- **OIDC**: newer, JSON and JWT based.\n\nEnterprises often also use **SCIM** to create and remove user accounts automatically.",
    "analogy": "It is like one wristband at a festival: you prove who you are once at the gate and every stage accepts it.",
    "examples": [],
    "howItWorks": "The user opens your app, which redirects them to the IdP. The IdP signs them in, using multi-factor authentication if the company requires it, and sends back a signed assertion (SAML) or ID token (OIDC). Your app verifies it and starts a session. Setup means exchanging metadata: URLs, certificates and which user attributes to send.",
    "whyItExists": "Companies want one place to manage logins, enforce security rules and remove access when someone leaves.",
    "whenToUse": "Use it when enterprise customers ask for it, which they nearly always do.",
    "whenNotToUse": "Do not build your own password system for enterprise customers who already have an IdP.",
    "commonMistakes": [
      "Not verifying the signature on the SAML assertion or ID token.",
      "Matching users by email only, even though emails can change.",
      "Forgetting how to remove access, so ex-employees keep working accounts."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain in five sentences how SSO login works for a user opening your app, naming the IdP and the app."
      },
      {
        "difficulty": "Medium",
        "prompt": "List the metadata you would ask a customer's IT team for to set up OIDC SSO: URLs, client ID, secret, redirect URI and claims."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between SAML and OIDC?",
        "answer": "Both do SSO. SAML uses XML assertions and is common in older enterprise setups. OIDC uses JSON and JWTs on top of OAuth 2.0."
      },
      {
        "question": "How do you identify a user across SSO logins?",
        "answer": "Use the stable subject identifier from the IdP, not the email, which can change."
      }
    ],
    "relatedTopics": [
      "openid-connect",
      "oauth-2-0"
    ],
    "keywords": [
      "SSO",
      "SAML",
      "identity provider",
      "SCIM"
    ]
  },
  {
    "id": "webhook-architecture",
    "title": "Webhook architecture",
    "level": "intermediate",
    "description": "Phase 4 (Enterprise integration): how one system pushes events to your HTTP endpoint, and how to build a receiver that survives retries, bursts, duplicates and reordering.",
    "explanation": "A **webhook** is an HTTP request that a **provider** (the system that owns the event, such as a payment processor, a CRM or a ticketing tool) sends to a URL **you** own when something happens. It is the reverse of an API call: instead of you asking 'did anything change?' on a timer (**polling**), the provider tells you the moment it does. You register an endpoint URL, choose which **event types** you care about (for example `invoice.paid`), and the provider sends a POST with a JSON body describing the event.\n\nThe key mental shift: **you are now the server, and the provider is an unreliable client you do not control.** It decides when to call, how often, and how hard to retry. Its delivery promise is almost always **at-least-once**: it will keep trying until it sees a 2xx, so you may receive the same event more than once, and if your endpoint is down for a while you will receive a burst of old events when it comes back. 'Exactly once' delivery does not exist over a network; you get exactly-once *effects* by deduplicating on your side (see the idempotency topic).\n\nThe shape of a good receiver is **verify, store, acknowledge, process later**:\n1. **Verify** the signature over the raw body (see the signature verification topic). Reject with 401/400 if it fails.\n2. **Persist** the raw event somewhere durable: a database table or a queue. This is the only work done before replying.\n3. **Acknowledge** with a 2xx immediately. Providers commonly time out after a few seconds (varies by provider), and a slow handler looks like a failure, which triggers retries and makes the burst worse.\n4. **Process asynchronously** in a worker that reads from the stored events, does the real work (call your database, call an LLM, update the CRM), and records success or failure.\n\nWhy not just do the work inside the request handler? Because the handler's lifetime is owned by the provider's timeout, but the work's duration is owned by your dependencies. If processing calls a slow third-party API, the provider gives up, retries, and now two handlers race on the same event. Splitting 'received' from 'processed' decouples those clocks. It also gives you a **replay** ability: because the raw event is stored, you can fix a bug and re-run processing for yesterday's events without asking the provider to resend.\n\nDesign rules a senior applies by default:\n- **Treat the event as a hint, not the truth, when ordering matters.** Events can arrive out of order (a `updated` before the `created`). Either compare a version or timestamp carried in the event, or on receipt fetch the current state from the provider's API by object id.\n- **Deduplicate on the event id** with a unique constraint, not an in-memory set, so it survives restarts and multiple instances.\n- **Return a status code that matches your intent.** 2xx means 'I have it, stop sending'. 4xx (except 429, and 408 on some providers) generally means 'do not retry, this is bad'. 5xx means 'try again later'. Returning 200 for an event you failed to store silently loses it.\n- **Keep the endpoint dumb and fast, and make it cheap to scale**: no business logic, no outbound calls, small body limit.\n- **Be able to reconcile.** Webhooks can still be lost (provider outage, your long downtime past their retry window). Run a periodic job that lists recent objects through the API and fills gaps. Webhooks for speed, polling for correctness.\n\n**What actually goes wrong in production**\n\n- **Slow handler causes duplicate storms.** Your handler calls a downstream API that takes 12 seconds, the provider times out at 10 and retries, each retry also takes 12 seconds, and the queue of in-flight handlers grows. Fix: ack after persisting, process in a worker, and dedupe on event id.\n- **Your deploy or outage drops a day of events.** The provider retries for a bounded window (commonly hours to days), then stops, sometimes disabling the endpoint. Fix: alert on 5xx rate and on 'no events received for N minutes', and run a reconciliation job that backfills from the API.\n- **Out-of-order events corrupt state.** `order.cancelled` arrives before `order.shipped` is processed, and the worker overwrites 'cancelled' with 'shipped'. Fix: compare a monotonic version/sequence from the payload, or re-fetch current state, and never apply an older version over a newer one.\n- **A burst overwhelms the worker or the database.** A customer bulk-imports 200,000 records and the provider fires 200,000 events in minutes. Fix: the queue absorbs the burst, workers pull at a bounded rate with concurrency limits, and a poison event goes to a dead letter table after N attempts instead of blocking the line.\n- **The endpoint is a public attack surface.** Anyone who finds the URL can post fake events or huge bodies. Fix: verify signatures, cap body size, and rate limit by source where the provider publishes IP ranges.\n\nAs a forward deployed engineer you will often be the one choosing between building a webhook receiver and polling because the customer's system is old or behind a firewall. Webhooks need a **publicly reachable HTTPS URL**; if the customer can only call out, or your service sits in a private network, polling or a relay may be the only option. State that constraint in the first design conversation, not after the build.",
    "analogy": "A webhook is a courier who rings your doorbell when a parcel arrives instead of you checking the depot every hour. A good doorbell receiver signs for the parcel at the door (acknowledge), puts it in a tray (queue), and unpacks it later. If the courier rings twice for the same parcel, you notice the label number, so you do not unpack it twice.",
    "examples": [
      {
        "title": "Acknowledge fast, process later (runnable: local server plus self-test)",
        "code": "const http = require(\"node:http\");\n\nconst queue = [];\n\nconst server = http.createServer((req, res) => {\n  let body = \"\";\n  req.on(\"data\", (chunk) => (body += chunk));\n  req.on(\"end\", () => {\n    try {\n      queue.push(JSON.parse(body));\n      res.writeHead(202).end();\n    } catch {\n      res.writeHead(400).end(\"body is not JSON\");\n    }\n  });\n});\n\nfunction drain() {\n  while (queue.length) console.log(\"processing\", queue.shift().type);\n}\n\nserver.listen(0, async () => {\n  const url = \"http://127.0.0.1:\" + server.address().port;\n  const post = (body) => fetch(url, { method: \"POST\", body });\n  const ok = await post(JSON.stringify({ id: \"evt_1\", type: \"invoice.paid\" }));\n  console.log(\"good event ->\", ok.status, \"| queued:\", queue.length);\n  const bad = await post(\"not json\");\n  console.log(\"bad body   ->\", bad.status);\n  setTimeout(() => {\n    drain();\n    server.closeAllConnections();\n    server.close();\n  }, 50);\n});",
        "explanation": "The handler does only three things: parse, enqueue, reply. The 202 comes back before any business logic runs, and a malformed body gets a 400 so the provider does not retry garbage forever. In production the array would be a durable table or queue, because a process restart would lose this one.",
        "walkthrough": [
          {
            "code": "const queue = [];",
            "explanation": "Stands in for durable storage. The handler writes here and a separate step reads from it."
          },
          {
            "code": "req.on(\"data\", (chunk) => (body += chunk));",
            "explanation": "Node delivers the request body in chunks. Production code also caps the total size and rejects oversized bodies."
          },
          {
            "code": "queue.push(JSON.parse(body));\nres.writeHead(202).end();",
            "explanation": "Store the event, then reply 202 (accepted). No outbound calls happen here, so the reply is fast and predictable."
          },
          {
            "code": "} catch {\n  res.writeHead(400).end(\"body is not JSON\");",
            "explanation": "A body that cannot be parsed is the sender's problem. 4xx tells a well-behaved provider not to keep retrying it."
          },
          {
            "code": "function drain() {\n  while (queue.length) console.log(\"processing\", queue.shift().type);\n}",
            "explanation": "The worker side. It runs later and independently, so a slow step here never delays the acknowledgement."
          }
        ]
      },
      {
        "title": "Duplicates and out-of-order events (runnable)",
        "code": "const seen = new Set();\nconst latestVersion = new Map();\n\nfunction handle(event) {\n  if (seen.has(event.id)) return \"duplicate, ignored\";\n  const current = latestVersion.get(event.objectId) ?? 0;\n  seen.add(event.id);\n  if (event.version <= current) return \"stale v\" + event.version + \", ignored\";\n  latestVersion.set(event.objectId, event.version);\n  return \"applied v\" + event.version;\n}\n\nconst arrivals = [\n  { id: \"e1\", objectId: \"order_9\", version: 1 },\n  { id: \"e3\", objectId: \"order_9\", version: 3 },\n  { id: \"e2\", objectId: \"order_9\", version: 2 },\n  { id: \"e1\", objectId: \"order_9\", version: 1 },\n];\n\nfor (const event of arrivals) {\n  console.log(event.id, \"->\", handle(event));\n}\nconsole.log(\"final version:\", latestVersion.get(\"order_9\"));",
        "explanation": "Version 3 arrives before version 2, and e1 is delivered twice. The receiver applies v1 and v3, ignores the late v2 so state is not rolled back, and ignores the repeated e1. The id set is in memory here for brevity; in production it must be a unique constraint in a shared database. Note the id is recorded only after the stale check passes in the same step; if applying could fail, record the id in the same transaction as the effect."
      },
      {
        "title": "A durable inbox table and a safe worker claim (PostgreSQL, not run here)",
        "language": "sql",
        "code": "CREATE TABLE webhook_inbox (\n  event_id    text PRIMARY KEY,\n  received_at timestamptz NOT NULL DEFAULT now(),\n  payload     jsonb NOT NULL,\n  status      text NOT NULL DEFAULT 'pending',\n  attempts    int NOT NULL DEFAULT 0\n);\n\nINSERT INTO webhook_inbox (event_id, payload)\nVALUES ($1, $2)\nON CONFLICT (event_id) DO NOTHING;\n\nUPDATE webhook_inbox\nSET status = 'processing', attempts = attempts + 1\nWHERE event_id = (\n  SELECT event_id FROM webhook_inbox\n  WHERE status = 'pending'\n  ORDER BY received_at\n  LIMIT 1\n  FOR UPDATE SKIP LOCKED\n)\nRETURNING event_id, payload;\n\nUPDATE webhook_inbox SET status = 'done' WHERE event_id = $1;",
        "explanation": "PostgreSQL syntax; it is shown for the pattern and was not executed here. The primary key plus ON CONFLICT DO NOTHING makes duplicate deliveries harmless at the database level. FOR UPDATE SKIP LOCKED lets many workers claim different rows without blocking each other. A real worker also resets stuck 'processing' rows after a timeout and moves rows with too many attempts to a 'dead' status."
      }
    ],
    "howItWorks": "**Registration.** You give the provider a URL (and often a signing secret), and select event types. Some providers let you send a test event from their dashboard; others only fire on real activity, so confirm how to get a sample payload before you build.\n\n**Delivery.** When the event occurs, the provider enqueues a delivery job on its side and POSTs the payload with headers such as a signature, an event id, and a timestamp. Header names and retry schedules vary by provider. It waits for a response up to a timeout. 2xx marks the delivery done; a timeout, connection error or 5xx schedules a retry with growing delays, up to a limit, after which many providers mark the event failed and may disable the endpoint.\n\n**Receipt and processing.** Your edge verifies, stores and acknowledges. A worker pool claims stored events, runs the business logic, and marks them done or failed. Failures retry with backoff on your side too, and exhausted events land in a dead letter state for a human to inspect and replay.\n\n**Reconciliation.** A scheduled job asks the provider's API for objects changed since the last checkpoint and processes anything missing. This is the safety net for lost events, and it doubles as your initial backfill when you first connect a customer.",
    "diagram": "Provider                 Your system\n--------                 -----------\nevent happens\n   |\n   v        POST (signed)\ndelivery  ---------------> [ Receiver ]\njob                           | 1 verify signature\n   ^                          | 2 store raw event\n   |  2xx = done              | 3 reply 2xx fast\n   +--------------------------+\n   |  timeout/5xx -> retry later\n                              v\n                       [ Inbox table / queue ]\n                              |\n                              v\n                       [ Worker pool ] -> your DB, CRM, LLM...\n                              |\n                  fail x N -> [ Dead letters ] -> human replay\n\n      [ Reconcile job ] -> provider API -> fills any gaps",
    "whyItExists": "Polling wastes calls and adds latency: to see a change within a minute you would poll every minute for every customer, and most polls return nothing. Webhooks invert the cost so the provider spends one request per real event and you learn about it in seconds.\n\nThe trade-off is operational responsibility. With polling you control the schedule and run in a private network. With webhooks you must expose a public endpoint, secure it, and cope with the provider's retry behavior. That is the price of near-real-time, low-waste integration, and it is why mature APIs offer both.",
    "whenToUse": "Use webhooks when an external system owns the events you care about and latency matters: payment status, a ticket assigned, a document signed, a build finished. They fit best when events are sparse relative to the number of objects, and when the provider documents retries and signing.\n\nPair them with a reconciliation poll whenever missing an event has a real cost, such as money or compliance. Prefer webhooks as the trigger and the API as the source of truth for the final state.",
    "whenNotToUse": "Do not use webhooks when your system cannot accept inbound internet traffic (a customer's locked-down network, an on-prem box). Poll, or run a small relay in a place the provider can reach, such as a cloud function that stores events for you to pull.\n\nDo not rely on webhooks alone when events are the only record and loss is unacceptable, or when you need strict ordering across many event types. For high volumes between systems you control, a message broker (queue or log) with consumer acknowledgements is the sturdier tool; webhooks are the public-internet adapter in front of one.",
    "commonMistakes": [
      "Doing the real work inside the request handler, so a slow dependency triggers provider timeouts, retries and duplicate processing.",
      "Returning 200 before the event is safely stored, then crashing and losing it with no retry coming.",
      "Parsing and re-serializing the body before verifying the signature, which changes the bytes and breaks the check (covered in the next topic).",
      "Deduplicating with an in-memory set, which forgets everything on restart and does not work across multiple instances.",
      "Assuming events arrive in order and applying each one as the newest truth.",
      "Having no monitoring for 'zero events received', so a silently disabled endpoint goes unnoticed for days.",
      "Treating every non-2xx as the provider's fault: replying 500 for a permanently malformed event causes endless retries, while replying 200 for an event you could not parse hides the bug."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "In your own words, explain 'at-least-once delivery' and draw the sequence from 'event happens' to 'worker finishes' for a webhook receiver. Mark the exact point where you reply 2xx and say what happens, step by step, if your server crashes just before and just after that point."
      },
      {
        "difficulty": "Medium",
        "prompt": "Build the receiver from the first example with a body size limit and a durable inbox (SQLite or a JSON-lines file is fine). Add a worker loop that processes pending events and marks them done. Confirm that restarting the process between receipt and processing does not lose events."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a receiver for a fictional 'order management' provider that sends order.created, order.updated and order.cancelled. Keep a local orders table, apply events with version checks, and add a reconcile command that fetches orders from a mock API server and repairs any difference. Include a README section on how a customer's IT team should allow-list your endpoint."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose with a script that plays provider: send the same event 5 times concurrently, send versions 3,1,2, send a body with a stalled connection, send a 10 MB body, stop your worker for 10 minutes while sending 1,000 events, and kill the process mid-processing. For each, state the expected behavior first, run it, and fix every case where the real behavior differs."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page runbook for the receiver. It must contain: the endpoint and what it does, where events are stored and for how long, how to see backlog size and age, how to replay a single event and a time range, what the dead letter state means and who triages it, the alerts and their thresholds, and the steps to rotate the signing secret."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a webhook, and how does it differ from polling?",
        "answer": "A webhook is the provider calling your HTTP endpoint when an event occurs; polling is you calling the provider's API on a schedule to look for changes. Webhooks give lower latency and fewer wasted calls, but you must run a public, secured endpoint and handle the provider's retry behavior. Polling is simpler to operate and works from private networks, at the cost of delay and extra calls."
      },
      {
        "question": "Why should a webhook handler acknowledge quickly and process later?",
        "answer": "The provider enforces a short response timeout and treats a slow or failed response as a delivery failure, then retries. If you do heavy work inline, you cause retries and concurrent duplicate processing. Persisting the event and replying fast decouples the provider's timeout from your processing time and also gives you a stored copy to replay after a bug fix."
      },
      {
        "question": "The provider says delivery is 'at-least-once'. What does that force you to build?",
        "answer": "Deduplication: a unique constraint on the event id (or an idempotent effect) so repeated deliveries do not repeat their effect. It also implies you cannot assume order or that an event arrives only once, so handlers must be safe to run twice and tolerate late events. I would put the dedupe in the database so it survives restarts and works across instances."
      },
      {
        "question": "Events can arrive out of order. How do you keep your data correct?",
        "answer": "Use a version or sequence number or an event timestamp from the payload, and only apply an event that is newer than what you have stored. If the provider offers no such field, treat the event as a notification and fetch the object's current state from the API, which is always the latest. The second approach costs an API call but removes ordering assumptions entirely."
      },
      {
        "question": "Your endpoint was down for two hours during a deploy. How do you recover?",
        "answer": "First check how the provider retries: many keep trying for a window, so some events will arrive on their own, and I would let dedupe handle repeats. Then run a reconciliation over that two-hour window using the provider's list API to find anything missing or still failed. Afterwards I would fix the deploy process so the endpoint stays up (rolling deploys, or a thin always-on receiver in front of the app) and add an alert on missing traffic."
      },
      {
        "question": "What status codes should the receiver return, and when?",
        "answer": "2xx (usually 200 or 202) once the event is verified and durably stored. 400 or 401 for malformed or unauthenticated requests so the provider stops retrying them. 5xx or 429 only when I genuinely want a retry, for example storage is temporarily unavailable. The mistake to avoid is returning 200 when I did not store the event, since that tells the provider to stop and the event is gone."
      },
      {
        "question": "A customer says they cannot expose a public URL. What do you propose?",
        "answer": "Options in order of preference: a small relay in my cloud that receives webhooks and stores them for the customer-side agent to pull outbound, polling the provider's API on a schedule if latency allows, or a tunnel/private link if their security team approves it. I would explain the latency and operational trade-off of each and choose with the customer, since their network policy is usually the fixed constraint."
      },
      {
        "question": "How do you know your webhook integration is healthy in production?",
        "answer": "Metrics and alerts on: events received per minute versus a baseline (including zero), 4xx and 5xx rate on the endpoint, inbox backlog size and oldest pending age, worker failure rate, and dead letter count. I also run the reconciliation job on a schedule and alert when it finds a gap, because that is direct evidence that events are being lost somewhere."
      }
    ],
    "relatedTopics": [
      "webhook-signature-verification",
      "idempotency",
      "polling-vs-event-driven-integrations",
      "retries-and-exponential-backoff"
    ],
    "keywords": [
      "webhook",
      "callback",
      "at-least-once delivery",
      "inbox pattern",
      "event ordering",
      "reconciliation"
    ]
  },
  {
    "id": "webhook-signature-verification",
    "title": "Webhook signature verification",
    "level": "intermediate",
    "description": "Phase 4 (Enterprise integration): proving a webhook really came from the provider, was not altered, and is not a replay.",
    "explanation": "Your webhook URL is a public door. Anyone who learns it can POST a fake `payment.succeeded` and, if you trust it, make your system ship goods, grant access or move money. **Signature verification** is how the provider proves each request is genuine. You need three guarantees: **authenticity** (it came from the provider), **integrity** (nobody changed it in transit) and **freshness** (it is not an old request being replayed).\n\nThe usual mechanism is an **HMAC** (hash-based message authentication code). At setup the provider and you share a **secret** (a long random string only you two know). For each delivery, the provider computes `HMAC-SHA256(secret, message)` and sends the result in a header. You compute the same value yourself and compare. An attacker without the secret cannot produce a matching value, and changing even one byte of the body changes the HMAC completely. The secret is never sent over the wire; only the result is.\n\nDetails that decide whether your check is actually secure:\n- **Sign the raw bytes.** The HMAC covers the exact bytes the provider sent. If your framework parses the JSON first and you re-serialize it (different key order, whitespace, number formatting, unicode escapes), the bytes differ and verification fails, or worse, you 'fix' it by verifying a normalized form that an attacker can exploit. Capture the raw body before any parsing.\n- **Compare in constant time.** A normal string comparison stops at the first differing character, so response timing can leak how many leading characters were right. Use a constant-time compare (`crypto.timingSafeEqual` in Node, `hmac.compare_digest` in Python). Note `timingSafeEqual` throws if lengths differ, so check length first.\n- **Include a timestamp in the signed message.** Many providers sign `timestamp + '.' + body` and send the timestamp in a header. You then reject requests whose timestamp is outside a tolerance (commonly around five minutes). Without this, a captured valid request can be replayed forever. Remember the tolerance check must fail closed: a missing or non-numeric timestamp is a rejection, not a pass.\n- **Verify before doing anything else.** No parsing into business objects, no database writes, no logging of the body at info level, until the signature is valid.\n- **Support secret rotation.** Providers can give a new secret while the old one is still valid for a while, and may send multiple signatures in one header. Your verifier should accept any of several configured secrets during rotation.\n\nHeader formats and algorithms vary by provider: some send a bare hex digest, some send `t=...,v1=...` pairs, some use base64, and a few use asymmetric signatures (the provider signs with a private key and you verify with their published public key, so you hold no shared secret). Read the provider's documentation and follow it exactly, including which bytes are signed. Never invent your own scheme when the provider has one.\n\nTwo things signatures do **not** give you. They do not stop **duplicates**: a legitimate event is delivered twice with two valid signatures, so you still need idempotency. And within the tolerance window a replay still passes, so a replay of a valid event must be absorbed by deduplicating on event id. Signature, timestamp and event-id dedupe together close the gap.\n\n**What actually goes wrong in production**\n\n- **Verification fails for every real event after a framework upgrade or a middleware change.** A JSON body parser now runs first and the raw body is gone. Fix: a raw-body capture on that route only, and a test that signs a real fixture with odd whitespace and unicode and asserts it verifies.\n- **Intermittent failures from clock skew.** Your server clock drifts several minutes, so valid requests look expired. Fix: NTP on the hosts, a sensible tolerance, and an alert on timestamp rejections specifically (log the skew in seconds, not the secret).\n- **The secret leaks or is hard-coded.** It is in a repo, a screenshot, or a log line. Fix: store it in a secrets manager, rotate on exposure, never log headers wholesale, and support two active secrets so rotation needs no downtime.\n- **A bypass left in for testing.** A `SKIP_SIGNATURE=true` flag or an 'if no header, accept' branch reaches production. Fix: fail closed on a missing header, put test bypasses only behind code paths that cannot be enabled by a request, and have a test that asserts an unsigned request gets 401.\n- **A throwing comparison becomes a crash or a bypass.** `timingSafeEqual` throws on mismatched lengths and a catch-all swallows it as success, or the process dies on a hostile header. Fix: validate length and format first, and make every failure path return an explicit rejection.\n\nIn an FDE engagement you will frequently set this up against a provider you have never used. Do it from their documented test vector if they give one (a sample body, secret and expected signature), because matching a known answer proves your byte handling is right before real traffic arrives.",
    "analogy": "A wax seal on a letter. Only the sender owns the ring, so a seal that matches proves who wrote it, and a broken seal shows tampering. The date on the seal stops someone reusing last year's genuine letter. You must compare the seal carefully and completely, not glance at the first few marks.",
    "examples": [
      {
        "title": "Sign and verify with a timestamp and constant-time compare (runnable)",
        "code": "const crypto = require(\"node:crypto\");\n\nconst secret = \"whsec_demo_secret\";\nconst toleranceSeconds = 300;\n\nfunction sign(rawBody, timestamp) {\n  return crypto.createHmac(\"sha256\", secret).update(timestamp + \".\" + rawBody).digest(\"hex\");\n}\n\nfunction verify(rawBody, timestamp, signature, nowSeconds) {\n  if (!(Math.abs(nowSeconds - Number(timestamp)) <= toleranceSeconds)) return \"rejected: timestamp outside tolerance\";\n  const expected = Buffer.from(sign(rawBody, timestamp), \"hex\");\n  const received = Buffer.from(signature, \"hex\");\n  if (expected.length !== received.length) return \"rejected: bad signature length\";\n  return crypto.timingSafeEqual(expected, received) ? \"accepted\" : \"rejected: signature mismatch\";\n}\n\nconst now = Math.floor(Date.now() / 1000);\nconst body = '{\"id\":\"evt_1\",\"amount\":500}';\nconst ts = String(now);\nconst goodSignature = sign(body, ts);\n\nconsole.log(\"genuine   :\", verify(body, ts, goodSignature, now));\nconsole.log(\"tampered  :\", verify(body.replace(\"500\", \"5000\"), ts, goodSignature, now));\nconst oldTs = String(now - 3600);\nconsole.log(\"replayed  :\", verify(body, oldTs, sign(body, oldTs), now));\nconsole.log(\"short sig :\", verify(body, ts, \"abcd\", now));\nconsole.log(\"bad stamp :\", verify(body, \"abc\", goodSignature, now));",
        "explanation": "Five cases: only the first is accepted. The tampered body fails because the HMAC changes, the replay fails because its timestamp is an hour old even though its signature is valid for that timestamp, and the malformed inputs are rejected explicitly. Note the timestamp check is written so a NaN (non-numeric stamp) fails the test; the more obvious 'greater than tolerance' form would let NaN through.",
        "walkthrough": [
          {
            "code": "crypto.createHmac(\"sha256\", secret).update(timestamp + \".\" + rawBody).digest(\"hex\")",
            "explanation": "The signed message is the timestamp, a dot, then the exact raw body. Binding the timestamp into the signature is what makes freshness enforceable."
          },
          {
            "code": "if (!(Math.abs(nowSeconds - Number(timestamp)) <= toleranceSeconds)) return ...",
            "explanation": "Check freshness first and cheaply. The negated 'less than or equal' form also rejects NaN, so a garbage timestamp fails closed."
          },
          {
            "code": "const expected = Buffer.from(sign(rawBody, timestamp), \"hex\");",
            "explanation": "Recompute the signature yourself from the raw body and your copy of the secret. Never trust the header to tell you what is correct."
          },
          {
            "code": "if (expected.length !== received.length) return ...",
            "explanation": "timingSafeEqual throws on different lengths, so compare lengths first. Length is not secret, so this early exit leaks nothing useful."
          },
          {
            "code": "crypto.timingSafeEqual(expected, received)",
            "explanation": "Compares every byte in constant time so response timing cannot be used to guess the signature gradually."
          }
        ]
      },
      {
        "title": "Header parsing, secret rotation and re-serialized bodies (Python, runnable)",
        "language": "python",
        "code": "import hashlib\nimport hmac\nimport json\n\n\ndef parse(header):\n    pairs = [part.split(\"=\", 1) for part in header.split(\",\")]\n    timestamp = next(value for key, value in pairs if key == \"t\")\n    signatures = [value for key, value in pairs if key == \"v1\"]\n    return timestamp, signatures\n\n\ndef verify(secrets, raw_body, header, now, tolerance=300):\n    try:\n        timestamp, signatures = parse(header)\n        age = abs(now - int(timestamp))\n    except (ValueError, StopIteration):\n        return False\n    if age > tolerance:\n        return False\n    signed = timestamp.encode() + b\".\" + raw_body\n    for secret in secrets:\n        expected = hmac.new(secret, signed, hashlib.sha256).hexdigest().encode()\n        if any(hmac.compare_digest(expected, s.encode()) for s in signatures):\n            return True\n    return False\n\n\nold, new = b\"old-secret\", b\"new-secret\"\nraw = b'{\"id\": \"evt_7\",  \"amount\": 500}'\nnow = 1_700_000_000\nsigned_with_old = hmac.new(old, b\"1700000000.\" + raw, hashlib.sha256).hexdigest()\nheader = \"t=1700000000,v1=\" + signed_with_old\n\nprint(\"rotation window :\", verify([new, old], raw, header, now))\nprint(\"old secret gone :\", verify([new], raw, header, now))\nreserialized = json.dumps(json.loads(raw)).encode()\nprint(\"re-serialized   :\", verify([new, old], reserialized, header, now))\nprint(\"malformed header:\", verify([new, old], raw, \"garbage\", now))\nprint(\"no signature    :\", verify([new, old], raw, \"t=1700000000\", now))",
        "explanation": "During rotation the verifier is given both secrets and accepts a signature made with either; once the old secret is removed, old-secret signatures stop working. Re-serializing the JSON changes the bytes (the original has two spaces after a comma), so the check fails: this is the classic parsed-body bug. A malformed header or a missing v1 value returns False rather than raising, so hostile input cannot crash the handler or sneak through."
      },
      {
        "title": "A receiver that verifies the raw body before parsing (runnable)",
        "code": "const http = require(\"node:http\");\nconst crypto = require(\"node:crypto\");\n\nconst secret = \"whsec_demo\";\nconst sign = (buffer) => crypto.createHmac(\"sha256\", secret).update(buffer).digest(\"hex\");\n\nconst server = http.createServer(async (req, res) => {\n  const chunks = [];\n  for await (const chunk of req) chunks.push(chunk);\n  const raw = Buffer.concat(chunks);\n  const given = Buffer.from(req.headers[\"x-signature\"] || \"\", \"hex\");\n  const expected = Buffer.from(sign(raw), \"hex\");\n  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) {\n    return res.writeHead(401).end(\"bad signature\");\n  }\n  try {\n    res.writeHead(200).end(JSON.parse(raw.toString(\"utf8\")).type);\n  } catch {\n    res.writeHead(400).end(\"not json\");\n  }\n});\n\nserver.listen(0, async () => {\n  const url = \"http://127.0.0.1:\" + server.address().port;\n  const send = async (label, body, signature) => {\n    const headers = signature ? { \"x-signature\": signature } : {};\n    const response = await fetch(url, { method: \"POST\", body, headers });\n    console.log(label, \"->\", response.status, await response.text());\n  };\n  const body = '{\"type\":\"invoice.paid\"}';\n  await send(\"signed     \", body, sign(Buffer.from(body)));\n  await send(\"unsigned   \", body);\n  await send(\"pretty body\", JSON.stringify(JSON.parse(body), null, 2), sign(Buffer.from(body)));\n  server.closeAllConnections();\n  server.close();\n});",
        "explanation": "The handler collects the body as bytes, verifies, and only then parses. The third request carries a valid signature for the compact body but is sent pretty-printed, so the bytes differ and it is rejected, which is exactly what a re-serializing proxy or middleware would cause in production. Parsing happens inside its own try block so a validly signed but non-JSON body returns 400 instead of crashing the process."
      }
    ],
    "howItWorks": "**Setup.** You and the provider share a secret (generated by them and shown once, or generated by you and entered in their dashboard). You store it in a secrets manager and load it into the receiver's configuration.\n\n**Signing (provider).** For each delivery they build a message, often `timestamp + '.' + raw_body`, compute `HMAC-SHA256(secret, message)`, and put the hex or base64 result, plus the timestamp, in headers.\n\n**Verifying (you).** Read the raw bytes, pull the timestamp and signature(s) from the headers, reject stale timestamps, rebuild the identical message, compute your own HMAC, and compare in constant time against each candidate signature. Only on a match do you parse and enqueue the event.\n\n**Asymmetric variant.** Some providers sign with a private key and publish a public key (or a JWKS endpoint). You verify the signature with the public key, so there is no shared secret to leak from your side. Fetch and cache their keys, and handle key rotation by key id.",
    "diagram": "Provider                              Your receiver\n--------                              -------------\nbody = raw bytes\nts   = now\nsig  = HMAC(secret, ts + \".\" + body)\n   |\n   | POST body\n   | headers: timestamp, signature\n   +-------------------------------> read RAW bytes (no parsing yet)\n                                     |\n                                     v\n                                  ts within tolerance? --no--> 400\n                                     | yes\n                                     v\n                                  expected = HMAC(secret, ts+\".\"+body)\n                                     |\n                                     v\n                                  constant-time compare\n                                     | match            | mismatch\n                                     v                  v\n                                  parse + enqueue      401, log reason\n                                  reply 2xx            (never the secret)",
    "whyItExists": "HTTPS protects the channel but does not tell you who is on the other end of a request to a public URL. Without a signature, any internet host can claim to be the provider. Signatures move trust from 'the request reached my URL' to 'the sender holds the secret'.\n\nThe alternatives are weaker or heavier: allow-listing provider IP addresses (they change, are shared, and can be spoofed on some networks), a secret token in the URL or a static header (it appears in logs and cannot protect against body tampering or replay), or mutual TLS (strong but operationally heavy and rarely offered). HMAC signing is the common balance of strength and simplicity.",
    "whenToUse": "Always, for any webhook that causes a side effect or reads private data, which is nearly all of them. Treat an unsigned webhook as untrusted input even if it arrives from the right IP.\n\nIf a provider offers several options, prefer signed payloads with a timestamp. If it only offers a shared token header, use it, add IP allow-listing where the provider publishes ranges, and compensate by re-fetching the object from the provider's API before acting on it, so a forged event can at most trigger a harmless lookup.",
    "whenNotToUse": "Signature checking is not a substitute for other controls. It does not replace deduplication (a genuine event can arrive twice), authorization of what the event is allowed to change, or input validation of the payload's fields.\n\nDo not roll your own cryptography or scheme. If the provider has no signing at all, do not invent one on the receiving side; instead use the 'treat as a hint, fetch the truth from the API' pattern, a hard-to-guess per-customer URL as a minor extra layer, and raise the gap with the provider.",
    "commonMistakes": [
      "Verifying against JSON.stringify(parsedBody) instead of the raw bytes, so failures appear whenever formatting differs.",
      "Comparing signatures with == or a normal string compare, which is not constant time.",
      "Skipping the timestamp check, so any captured request is valid forever, or writing it so NaN or a missing header passes.",
      "Failing open: accepting the request when the signature header is absent or the comparison throws.",
      "Logging the secret, the full headers or full request bodies containing personal data while debugging.",
      "Using a single hard-coded secret with no rotation plan, so replacing a leaked one means downtime.",
      "Using a different secret per environment but pointing a test provider account at production, or reusing the production secret in a shared test config."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain in your own words what an HMAC is, why the secret is never sent, and what each of authenticity, integrity and freshness protects against. For each, name the part of the scheme that provides it (the secret, the body in the signed message, the timestamp)."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement sign and verify for a provider scheme of your choice in Node or Python, including constant-time comparison, a timestamp tolerance and support for two secrets. Check your implementation against a published test vector from a real provider's documentation if available."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: add signature verification to the webhook receiver from the architecture topic as a reusable function, with a configuration file listing the active secrets. Add a small CLI that signs a sample payload so you can hit your own endpoint with curl during development."
      },
      {
        "difficulty": "Hard",
        "prompt": "Attack your own receiver: send a tampered body, a stale timestamp, a future timestamp, a missing header, a header with 10,000 signatures, non-hex characters, a pretty-printed body, a body with a BOM, and a valid-but-replayed request. Write down what each should do, run them, and fix any case that crashes, passes, or leaks information in the error message."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page runbook for secret rotation and signature failures. It must include: how to generate and store a new secret, the exact order of steps for a zero-downtime rotation using two active secrets, how to tell clock skew from a wrong secret from a body-handling bug using logs, who to contact at the provider, and what you will never paste into a ticket or chat."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why do providers sign webhooks, and what does the signature prove?",
        "answer": "The endpoint URL is public, so anyone can send requests to it. The signature, an HMAC of the payload using a shared secret, proves the sender knows the secret (authenticity) and that the body is unchanged (integrity). With a timestamp in the signed data it also limits replays to a short window."
      },
      {
        "question": "Why must you verify against the raw request body rather than the parsed JSON?",
        "answer": "The signature covers exact bytes. Parsing and re-serializing can change key order, whitespace, number formats or escapes, so the bytes you hash differ from what the provider signed and valid requests fail. The temptation is then to loosen the check, which is unsafe. I capture the raw body first, verify, and only then parse."
      },
      {
        "question": "What is a timing attack on signature comparison and how do you prevent it?",
        "answer": "An ordinary comparison returns at the first mismatching byte, so how long the response takes can reveal how much of a guessed signature was correct, allowing an attacker to recover it gradually. Prevent it with a constant-time comparison such as crypto.timingSafeEqual or hmac.compare_digest. In practice network noise makes it hard to exploit remotely, but the fix is free, so you always do it."
      },
      {
        "question": "How do you protect against replay attacks?",
        "answer": "Include a timestamp in the signed message and reject requests older than a tolerance of a few minutes. Within that window a replay still validates, so I also dedupe on the event id so a replayed event has no second effect. The two together cover both stale replays and fresh duplicates."
      },
      {
        "question": "Verification suddenly fails for all events after a deploy. How do you debug it?",
        "answer": "I check what changed: a body parser or proxy now altering the body is the most likely cause, then a changed or wrongly loaded secret, then clock skew if the error is about timestamps. I log non-sensitive facts (body length, hash of the body, the timestamp skew, the header format) and compare with a fixture of a known good request. I would add a regression test that verifies a stored sample payload through the real route."
      },
      {
        "question": "How would you rotate a webhook signing secret with no downtime?",
        "answer": "Support two secrets in the verifier. Add the new secret alongside the old one, deploy, then have the provider switch to (or also send) signatures with the new secret, confirm traffic verifies with it, and finally remove the old secret. Providers that send multiple signatures during a rotation make this simpler. I would also record the date and owner of each rotation."
      },
      {
        "question": "The provider only supports a static token header, no signature. What do you do?",
        "answer": "Compare the token in constant time, restrict by the provider's published IP ranges if they exist, and keep the endpoint's trust minimal: treat the payload as a notification and fetch the object from the provider's API before acting, so a forged request cannot inject data. I would also use a long random per-customer URL and ask the provider about signing, documenting the residual risk for the customer."
      },
      {
        "question": "Where do you keep the signing secret and who can see it?",
        "answer": "In a secrets manager or the platform's encrypted configuration, injected into the service at runtime, with access limited to the service and the few people who operate it. It never goes in source control, logs, tickets or chat. I keep separate secrets for each environment and customer, and rotate immediately if there is any sign of exposure."
      }
    ],
    "relatedTopics": [
      "webhook-architecture",
      "idempotency",
      "credential-management",
      "api-keys"
    ],
    "keywords": [
      "HMAC",
      "signature",
      "timing attack",
      "replay attack",
      "raw body",
      "secret rotation",
      "constant-time compare"
    ]
  },
  {
    "id": "polling-vs-event-driven-integrations",
    "title": "Polling vs event-driven integrations",
    "level": "intermediate",
    "description": "Phase 4 (Enterprise integration): choosing between asking a system for changes and being told about them.",
    "explanation": "There are two ways to learn that data changed in another system.\n\n- **Polling**: you call the API on a schedule and ask \"anything new since last time?\".\n- **Event-driven**: the other system sends you an event (a webhook or a message) when something changes.\n\nPolling is simple and works anywhere, but is slower and wastes calls. Event-driven is fast and efficient, but needs a public endpoint and careful handling of lost or duplicate events. Many solid integrations combine both: events for speed, polling to catch anything missed.",
    "analogy": "Polling is checking your mailbox every hour. Event-driven is the doorbell ringing when a parcel arrives.",
    "examples": [
      {
        "title": "Poll for changes since the last run",
        "code": "let lastSeen = new Date(0).toISOString();\nasync function poll() {\n  const res = await fetch(\"https://api.example.com/v1/orders?updated_since=\" + lastSeen);\n  const orders = await res.json();\n  for (const order of orders) console.log(\"changed:\", order.id);\n  if (orders.length) lastSeen = orders[orders.length - 1].updated_at;\n}\nsetInterval(poll, 60000);",
        "explanation": "Keep a cursor such as the last update time so each poll fetches only new changes."
      }
    ],
    "howItWorks": "For polling, store a cursor and respect rate limits. For events, expose an endpoint, verify and queue events. A common hybrid is to process webhooks immediately and run a slower poll as a safety net.",
    "whyItExists": "Systems differ in what they offer, and each style trades simplicity for speed and cost.",
    "whenToUse": "Poll when the provider has no events, changes are rare or delay is acceptable. Use events when speed matters and the provider supports them.",
    "whenNotToUse": "Do not poll aggressively for fast-changing data, and do not use events alone for critical data you cannot afford to lose.",
    "commonMistakes": [
      "Polling too often and hitting rate limits.",
      "Polling without a cursor and re-fetching everything each time.",
      "Using webhooks with no fallback when events are missed."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Pick three integrations (payments, HR system, chat) and decide polling or events for each, with one sentence of reasoning."
      },
      {
        "difficulty": "Medium",
        "prompt": "Modify the polling example to persist the cursor to a file so it survives a restart."
      }
    ],
    "interviewQuestions": [
      {
        "question": "When would you choose polling over webhooks?",
        "answer": "When the provider has no webhooks, when I cannot expose a public endpoint, or when a few minutes of delay is fine."
      },
      {
        "question": "Why combine both?",
        "answer": "Webhooks give speed, and a periodic poll catches events that were lost."
      }
    ],
    "relatedTopics": [
      "webhook-architecture",
      "rate-limit-handling-phase-4"
    ],
    "keywords": [
      "polling",
      "events",
      "webhooks",
      "cursor"
    ]
  },
  {
    "id": "idempotency",
    "title": "Idempotency",
    "level": "intermediate",
    "description": "Phase 4 (Enterprise integration): designing operations and consumers so that repeating the same request or event has the same effect as doing it once.",
    "explanation": "An operation is **idempotent** if running it many times leaves the system in the same state as running it once. Setting a field to 'shipped' is idempotent; adding 500 to a balance is not. This matters because distributed systems cannot tell 'my request was lost' from 'the response was lost'. A client that times out does not know whether the server did the work, so the only safe options are to give up or to retry, and retrying is only safe if repeats are harmless.\n\nIn HTTP, `GET`, `PUT` and `DELETE` are defined to be idempotent (repeating them has the same intended effect), and `POST` is not. That is a convention about semantics, not a guarantee: a badly written `PUT` can still append data. The real work is in your design. Three common techniques:\n- **Natural idempotency**: model the operation as 'set state to X' instead of 'change state by Y'. 'Set status to paid' is safe to repeat; 'increment paid count' is not.\n- **Idempotency key**: the client generates a unique id (commonly a UUID) per *logical action* and sends it, often in an `Idempotency-Key` header. The server records the key together with the result. A second request with the same key returns the stored result without redoing the work.\n- **Deduplication on a natural id**: a consumer records the ids of events or messages it has processed (a unique constraint on `event_id`) and skips repeats. This is the receiver-side counterpart used for webhooks and queues.\n\nHow an idempotency key works in detail: the client picks the key *once* when the user clicks 'Pay', and reuses the same key on every retry of that action. A new user action gets a new key. On the server, the key must be stored with a **fingerprint of the request** (a hash of the parameters), a **status** (in progress or complete) and the **stored response**. Then three cases arise on a repeat: same key and same payload and complete, so replay the stored response; same key but different payload, so reject (commonly with 422 or 409) because the client is reusing a key wrongly; same key and still in progress, so reject or wait (commonly 409) rather than run the work twice concurrently.\n\nThe hard part is **atomicity**. 'Check the key, do the work, store the key' as three separate steps has gaps. If the process crashes after the work but before storing the key, a retry redoes the work. If two requests check at the same moment, both see 'not found' and both run. The fix is to make the key claim and the effect succeed or fail **together**: put the key insert and the business change in one database transaction, and rely on a **unique constraint** to let exactly one concurrent request win. When the effect lives in another system (calling a payment provider), pass *their* idempotency key through so the downstream also dedupes, and store your own record before and after the call.\n\nKeys need a **lifetime**. You cannot keep them forever; providers commonly retain them for around a day or longer (varies by provider). Choose a retention that outlasts the longest realistic retry window plus a safety margin, and document it. Also decide what to store for *failed* attempts: if the first attempt failed with a validation error, replaying that same error is usually right; if it failed with a transient 500 before any effect, many designs delete the key so a retry can run for real.\n\n**What actually goes wrong in production**\n\n- **Double processing from a race.** Two retries arrive within milliseconds, both pass an 'already seen?' read, and both run. Fix: claim the key with an insert that fails on conflict (unique constraint) or a lock, not read-then-write.\n- **Key reuse with different data.** A client bug sends the same key for two different orders and the second silently gets the first order's response. Fix: store a request fingerprint and return an error on mismatch.\n- **Crash between effect and record.** The charge happened, the process died before saving the key, and the retry charges again. Fix: one transaction for effect plus key, or for external effects, use the downstream's idempotency key and a reconciliation job.\n- **Non-deterministic client keys.** The client generates a new random key on each retry (because it is created inside the retry loop), defeating the purpose. Fix: create the key once, outside the loop, and persist it with the pending action.\n- **Keys expire before the retry does.** A job retried after a long outage arrives after key retention ended and runs a second time. Fix: align retention with the maximum retry horizon and dead-letter anything older instead of auto-retrying it.\n\nFor an FDE, the practical rule is: **any time you write to someone else's system, or consume a message you did not generate, ask 'what happens if this runs twice?'** If the answer is 'something bad', add a key or a dedupe table before you ship, not after the first double charge or duplicate customer email.",
    "analogy": "An elevator button. Pressing 'floor 5' once or ten times takes you to floor 5 once, because the button sets a destination rather than adding a trip. An idempotency key is a numbered ticket for your request: show the same ticket again and the clerk hands back the same receipt instead of processing you twice.",
    "examples": [
      {
        "title": "Retrying a charge with and without an idempotency key (runnable)",
        "code": "const store = new Map();\nlet charges = 0;\n\nfunction charge(key, amount) {\n  if (key && store.has(key)) return { ...store.get(key), replayed: true };\n  charges += 1;\n  const result = { chargeId: \"ch_\" + charges, amount };\n  if (key) store.set(key, result);\n  return result;\n}\n\nfunction clientWithLostResponse(send) {\n  send();\n  const response = send();\n  return response;\n}\n\nconsole.log(\"--- no key ---\");\nconsole.log(clientWithLostResponse(() => charge(undefined, 500)));\nconsole.log(\"charges made:\", charges);\n\ncharges = 0;\nconsole.log(\"--- with key ---\");\nconst key = \"order-42-payment\";\nconsole.log(clientWithLostResponse(() => charge(key, 500)));\nconsole.log(\"charges made:\", charges);",
        "explanation": "The first send simulates a request whose response never reached the client, so the client sends it again. Without a key the server cannot tell the two requests are the same action and charges twice. With the same key, the second call returns the stored result flagged as replayed, and only one charge exists. The in-memory Map stands in for a database table.",
        "walkthrough": [
          {
            "code": "if (key && store.has(key)) return { ...store.get(key), replayed: true };",
            "explanation": "The first line of the handler: if this key was seen, return the original result and do no new work."
          },
          {
            "code": "charges += 1;\nconst result = { chargeId: \"ch_\" + charges, amount };",
            "explanation": "The real side effect. It runs only when the key is new or absent."
          },
          {
            "code": "if (key) store.set(key, result);",
            "explanation": "Remember the outcome under the key so the next identical request can replay it."
          },
          {
            "code": "function clientWithLostResponse(send) {\n  send();\n  const response = send();\n  return response;\n}",
            "explanation": "Models a client that retried because it never saw the first response: the same action is sent twice."
          },
          {
            "code": "const key = \"order-42-payment\";",
            "explanation": "The key is created once per logical action, outside the retry, and reused. A fresh key per attempt would defeat the protection."
          }
        ]
      },
      {
        "title": "Concurrent duplicates, key misuse and failed first attempts (runnable)",
        "code": "const records = new Map();\n\nasync function handle(key, payload, work) {\n  const fingerprint = JSON.stringify(payload);\n  const record = records.get(key);\n  if (record) {\n    if (record.fingerprint !== fingerprint) return { status: 422, body: \"key reused with different payload\" };\n    if (!record.done) return { status: 409, body: \"original request still in progress\" };\n    return { status: 200, body: record.result, replayed: true };\n  }\n  const fresh = { fingerprint, done: false };\n  records.set(key, fresh);\n  try {\n    fresh.result = await work(payload);\n    fresh.done = true;\n    return { status: 200, body: fresh.result };\n  } catch (error) {\n    records.delete(key);\n    throw error;\n  }\n}\n\nconst slow = async (p) => {\n  await new Promise((resolve) => setTimeout(resolve, 20));\n  return \"created \" + p.sku;\n};\n\n(async () => {\n  const [first, second] = await Promise.all([handle(\"k1\", { sku: \"A\" }, slow), handle(\"k1\", { sku: \"A\" }, slow)]);\n  console.log(\"concurrent :\", first.status, second.status, second.body);\n  console.log(\"replay     :\", await handle(\"k1\", { sku: \"A\" }, slow));\n  console.log(\"wrong data :\", await handle(\"k1\", { sku: \"B\" }, slow));\n  let attempts = 0;\n  const flaky = async () => { if (++attempts === 1) throw new Error(\"db down\"); return \"ok\"; };\n  await handle(\"k2\", {}, flaky).catch((e) => console.log(\"first try  :\", e.message));\n  console.log(\"retry      :\", await handle(\"k2\", {}, flaky));\n})();",
        "explanation": "Two simultaneous requests with one key: one runs, the other gets 409 because the record is claimed synchronously before the first await. A later repeat replays the stored result, a different payload under the same key gets 422, and a first attempt that failed releases its key so the retry can really run. Deleting the key on failure is only right when the failure happened before any lasting effect; if the effect may have partly happened, keep the key in an 'unknown' state and reconcile instead."
      },
      {
        "title": "Exactly-once effect with a dedupe table and a transaction (Python sqlite3, runnable)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE processed_events (event_id TEXT PRIMARY KEY)\")\ndb.execute(\"CREATE TABLE balances (account TEXT PRIMARY KEY, cents INTEGER)\")\ndb.execute(\"INSERT INTO balances VALUES ('acme', 0)\")\n\n\ndef apply_payment(event_id, account, cents, crash=False):\n    with db:\n        claimed = db.execute(\n            \"INSERT OR IGNORE INTO processed_events VALUES (?)\", (event_id,)\n        ).rowcount\n        if claimed == 0:\n            return \"duplicate, skipped\"\n        db.execute(\n            \"UPDATE balances SET cents = cents + ? WHERE account = ?\", (cents, account)\n        )\n        if crash:\n            raise RuntimeError(\"crashed after update\")\n        return \"applied\"\n\n\ndef balance():\n    return db.execute(\"SELECT cents FROM balances WHERE account = 'acme'\").fetchone()[0]\n\n\nprint(\"evt_1      :\", apply_payment(\"evt_1\", \"acme\", 500), \"| balance\", balance())\nprint(\"evt_1 again:\", apply_payment(\"evt_1\", \"acme\", 500), \"| balance\", balance())\ntry:\n    apply_payment(\"evt_2\", \"acme\", 500, crash=True)\nexcept RuntimeError as error:\n    print(\"evt_2 crash:\", error, \"| balance\", balance())\nprint(\"evt_2 retry:\", apply_payment(\"evt_2\", \"acme\", 500), \"| balance\", balance())",
        "explanation": "The event id claim and the balance update share one transaction (the with block commits on success and rolls back on an exception). A duplicate is skipped because the insert is ignored. A crash after the update rolls back both the update and the claim, so the retry applies the payment exactly once. Final balance is 1000, not 1500 or 500."
      }
    ],
    "howItWorks": "**Client side.** Create the key when the user (or job) *decides* to perform the action, store it with the pending action, and send it on every attempt of that action. Derive it from something stable if you can (for example the order id plus the purpose), or generate a random UUID and persist it first.\n\n**Server side, the claim.** Inside a transaction, insert a record `(key, request_fingerprint, status='in_progress')`. A unique constraint makes concurrent duplicates fail the insert. The winner proceeds; the loser reads the existing record and returns 409, or waits briefly and returns the stored result.\n\n**Server side, the effect and the result.** Perform the business change in the same transaction where possible, then save the response and mark the record complete. On a repeat with the same key and fingerprint, return exactly the stored status code and body. For an external call, send your key (or a derived one) to the downstream so it also dedupes, and record the outcome.\n\n**Cleanup.** A scheduled job deletes records older than the retention window. Index by key and creation time so lookups and cleanup are cheap.",
    "diagram": "Request(key=K, payload=P)\n        |\n        v\n  look up K in key store\n        |\n   +----+---------------------------+\n   | not found                      | found\n   v                                v\nclaim K (unique insert)       same payload P?\n   |                           | no          | yes\n   | lost the race?            v             v\n   |  -> treat as \"found\"    422/409      complete?\n   v                                      | yes        | no\nrun effect + store result                 v            v\n(same transaction)                  replay stored   409 in progress\n   |                                response\n   v\nrespond 200 (stored under K)",
    "whyItExists": "Networks fail in ways that hide whether work happened: timeouts, dropped responses, crashed workers, double-clicked buttons, at-least-once queues and webhooks. Retrying is the only way to be reliable under those failures, and retrying without idempotency turns reliability into duplicated payments, emails and records.\n\nThe alternative, 'exactly once' delivery, is not achievable end to end over an unreliable network. What systems actually provide is at-least-once delivery plus idempotent processing, which together give an exactly-once *effect*. That is why payment APIs, message brokers and workflow engines all expose idempotency keys or dedupe ids.",
    "whenToUse": "Use it for any operation with a side effect that can be retried: creating charges, orders, tickets or users, sending notifications, writing to external systems, and every consumer of webhooks and queue messages. Prefer natural idempotency (set state, upsert by a business key) when it is cheap; add keys when the operation is inherently additive or creates new resources.\n\nBuild it in from the start for money and customer-visible actions. For internal, easily reversible, low-stakes operations a simple unique constraint on a business key is often enough.",
    "whenNotToUse": "Do not build a full idempotency-key service for operations that are already naturally idempotent, such as overwriting a profile field or reading data; a key table there is pure overhead. Do not use it to hide a design where the operation should be a state transition with validation, such as 'cancel an order that has already shipped'.\n\nIdempotency is also not a substitute for concurrency control or business rules. Two different requests that each legitimately debit the same account still need locking or constraints, and an idempotency key will correctly let both through.",
    "commonMistakes": [
      "Generating a new key inside the retry loop, so every attempt looks like a new action.",
      "Check-then-act without a unique constraint or lock, which lets concurrent duplicates both run.",
      "Not comparing the request payload to the stored fingerprint, so a reused key silently returns the wrong response.",
      "Storing the key in a different transaction from the effect, leaving a crash window that causes duplicates or lost work.",
      "Keeping keys in process memory, which resets on deploy and differs between instances.",
      "Choosing a retention shorter than the longest retry horizon, so late retries run twice.",
      "Assuming PUT or DELETE are idempotent by magic while the handler appends, increments or sends an email each time."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify these as naturally idempotent or not, and explain why: set user email to X; add 10 loyalty points; delete invoice 7; create a ticket from an email; mark order as shipped; send a welcome email. For each non-idempotent one, say how you would make it safe to retry."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement an idempotent POST /payments handler (any language) backed by SQLite or Postgres with a unique key column, a request fingerprint, in-progress/complete status and stored response. Return 409 for in-progress and 422 for a fingerprint mismatch, and prove with a test that two concurrent identical requests produce one payment."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: make the webhook receiver's worker idempotent for a fictional 'invoice.paid' event that marks an invoice paid, adds a ledger entry and sends a receipt email. Use a dedupe table in one transaction with the ledger entry, and decide how to make the email effect safe (for example an outbox row sent by a separate process)."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: fire 50 concurrent identical requests, kill the process between the effect and the key save, reuse a key with different data, expire a key and retry, and fail the downstream call after it succeeded. For each, predict the outcome, observe the real one, and fix every case that double-applies or loses work. Record which cases need reconciliation rather than a code fix."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record for how your integration handles idempotency. It must cover: which operations use natural idempotency versus keys, how keys are generated and persisted on the client, key retention and its justification, behavior for in-progress and mismatched keys, how external side effects are made safe, and how you will detect duplicates in production (a query or alert)."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does idempotent mean, and why does it matter in distributed systems?",
        "answer": "An operation is idempotent if repeating it leaves the same final state as doing it once. It matters because a client cannot distinguish a lost request from a lost response, so it must retry, and retries are only safe when repeats are harmless. Without idempotency, reliability mechanisms like retries and at-least-once delivery produce duplicate effects."
      },
      {
        "question": "Which HTTP methods are idempotent, and does that guarantee your handler is?",
        "answer": "GET, PUT, DELETE (and HEAD, OPTIONS) are defined as idempotent, POST and usually PATCH are not. It is only a contract: a PUT handler that appends to a list or sends an email each call breaks it. I design handlers as 'set the state' or add a key or dedupe record, then test by calling twice."
      },
      {
        "question": "Walk me through how an idempotency key works end to end.",
        "answer": "The client creates one key per logical action and reuses it on every retry. The server atomically claims the key with a request fingerprint, runs the effect, stores the response, and marks it complete. A repeat with the same key and payload returns the stored response; a different payload is rejected; an in-progress one gets a conflict. Keys are retained for a defined window and then cleaned up."
      },
      {
        "question": "Two identical requests arrive at the same moment. How do you ensure one effect?",
        "answer": "Not with read-then-write, which races. I claim the key with an insert protected by a unique constraint (or a row lock or advisory lock), so exactly one request succeeds and the other sees a conflict and either returns 409 or waits and replays the result. The effect and the claim should share a transaction so a crash cannot separate them."
      },
      {
        "question": "The effect is a call to an external payment API. How do you keep it exactly-once?",
        "answer": "I send the provider's idempotency key, derived from my own stable key, so their side dedupes too. I record an intent row before the call and the outcome after it, and run a reconciliation job that checks the provider for intents stuck in an unknown state, because I cannot make a network call and a local commit one atomic step. Reconciliation is the honest answer to the gap."
      },
      {
        "question": "How long should you keep idempotency keys, and what happens after?",
        "answer": "Long enough to cover the longest time a client or queue might retry the same action, plus margin; commonly on the order of a day or more, chosen from the real retry policy. After expiry a repeat is treated as new, so I make sure nothing automatically retries beyond that horizon and that very old messages go to a dead letter queue for review instead."
      },
      {
        "question": "A client reports duplicate customer records appearing a few per week. How do you investigate?",
        "answer": "I look for the common cause: duplicates created within seconds of each other point to a race or a client retry without a key; duplicates hours apart point to a re-run job or a replayed webhook. I check the logs for the same request id or event id twice, then look at whether creation has a unique constraint on a business key. The fix is usually an upsert on a natural key or a dedupe table, plus a cleanup of the existing duplicates."
      },
      {
        "question": "When would you not bother with idempotency keys?",
        "answer": "When the operation is naturally idempotent (a PUT that sets a value, an upsert on a business key), when it is a pure read, or when a duplicate is harmless and cheap to detect later. A key table adds storage, cleanup and complexity, so I reserve it for additive, money-like or customer-visible actions where a duplicate is costly."
      }
    ],
    "relatedTopics": [
      "webhook-architecture",
      "retries-and-exponential-backoff",
      "third-party-api-failure-handling",
      "rate-limit-handling-phase-4"
    ],
    "keywords": [
      "idempotency key",
      "deduplication",
      "exactly-once",
      "at-least-once",
      "unique constraint",
      "replay",
      "transaction"
    ]
  },
  {
    "id": "retries-and-exponential-backoff",
    "title": "Retries and exponential backoff",
    "level": "intermediate",
    "description": "Phase 4 (Enterprise integration): retrying transient failures safely, with growing, randomized waits, deadlines and limits so retries help instead of hurting.",
    "explanation": "A **transient failure** is one that may go away by itself: a connection reset, a timeout, a 503 from an overloaded server, a 429 telling you to slow down. A **permanent failure** will not: a 400 for bad input, a 401 for bad credentials, a 404 for something that does not exist. A **retry** is trying the same call again. Retries turn many transient failures into successes the user never sees, but done naively they are one of the most common ways to turn a small outage into a large one.\n\nThe naive loop, 'try again immediately, up to 10 times', has two problems. First, if the server is struggling, you multiply its load by up to ten exactly when it can least handle it. Second, if thousands of clients failed at the same moment (because the server blipped), they all retry at the same moment too, creating synchronized waves called a **thundering herd** that keep knocking the server over.\n\n**Exponential backoff** fixes the first problem: the wait doubles after each failure (for example 100 ms, 200 ms, 400 ms, 800 ms), giving the server room to recover, with a **cap** (say 30 seconds) so waits do not grow without bound. **Jitter** fixes the second: add randomness so clients spread out. A widely used form is **full jitter**: wait a random time between 0 and the current exponential ceiling, i.e. `random(0, min(cap, base * 2^attempt))`. Without jitter, clients that started together stay synchronized forever.\n\nRules a senior applies every time:\n- **Retry only what is retryable.** Network errors, timeouts, 408, 429, and 5xx (commonly 502, 503, 504) are candidates. Other 4xx never are; retrying a 400 just repeats the bug. Be careful with a plain 500: sometimes it is a transient fault, sometimes a deterministic bug, so cap attempts low.\n- **Only retry operations that are safe to repeat.** A timeout on a write does not tell you the write failed. Retry writes only with an **idempotency key** or when the operation is naturally idempotent (see the idempotency topic). Retries and idempotency are a pair.\n- **Honor `Retry-After`.** If a 429 or 503 carries a `Retry-After` header (seconds or a date), wait at least that long. The server knows its own recovery time better than your formula.\n- **Bound everything.** Set a maximum number of attempts **and** an overall **deadline** for the whole operation, plus a per-attempt timeout. A user-facing call might get 2 seconds total; a background job might get hours.\n- **Retry in one place.** If your code retries 3 times, calling a library that retries 3 times, calling a gateway that retries 3 times, one failure becomes 27 requests. Decide which layer owns retrying and turn it off in the others.\n- **Log every retry** with attempt number, delay and reason, so you can see retry storms in metrics.\n\nBackoff protects the callee. Two further tools protect you and the system: a **retry budget** (allow retries to be at most, say, 10 percent of your request volume, so a total outage cannot make you send ten times the traffic) and a **circuit breaker** (after enough consecutive failures, stop calling for a cool-down period and fail fast, then probe with a single request). They are the next step after backoff when a dependency stays down for a long time.\n\n**What actually goes wrong in production**\n\n- **Retry storm after a blip.** A dependency fails for 20 seconds; every client retries at once and it falls over again. Fix: exponential backoff with full jitter, a retry budget, and a circuit breaker.\n- **Duplicate side effects.** The request timed out after the server completed it; the retry creates a second order. Fix: idempotency key on writes, and do not retry non-idempotent calls blindly.\n- **Retrying a permanent error forever.** An expired API token gives 401 and the job retries all night. Fix: classify errors, fail fast on non-retryable ones and alert a human on auth failures.\n- **Stacked retries multiply load.** Three layers each retry three times. Fix: one owning layer, and a total attempt count visible in logs.\n- **Retries outlive their usefulness.** A user's request retries for a minute after they have left, or a job retries past the point where the data is stale. Fix: an overall deadline, propagate cancellation, and move exhausted work to a dead letter queue with the context needed to replay.\n\nIn an FDE role the customer's systems are often fragile (old ERP, rate-limited SaaS, a VPN that drops). Conservative defaults matter: few attempts, long cap, generous jitter, and a visible alert when a call has been failing for a while. Being a polite client is part of keeping the customer's system alive.",
    "analogy": "Knocking on a door where someone is busy. Knocking again every second makes it worse. A sensible person waits a bit, then a little longer each time, at slightly random moments so they do not knock in step with everyone else, and eventually gives up and leaves a note (the dead letter queue) instead of knocking all night.",
    "examples": [
      {
        "title": "A retry helper with full-jitter exponential backoff (runnable, fast)",
        "code": "function backoffCeiling(attempt, baseMs, capMs) {\n  return Math.min(capMs, baseMs * 2 ** attempt);\n}\n\nasync function retry(fn, { maxAttempts = 5, baseMs = 100, capMs = 5000, sleep } = {}) {\n  for (let attempt = 0; ; attempt++) {\n    try {\n      return await fn(attempt);\n    } catch (error) {\n      if (attempt + 1 >= maxAttempts) throw error;\n      const delay = Math.floor(Math.random() * backoffCeiling(attempt, baseMs, capMs));\n      console.log(\"attempt\", attempt + 1, \"failed:\", error.message, \"| waiting up to\", backoffCeiling(attempt, baseMs, capMs), \"ms, chose\", delay);\n      await sleep(delay);\n    }\n  }\n}\n\nconst noSleep = async () => {};\n\n(async () => {\n  const flaky = async (attempt) => {\n    if (attempt < 2) throw new Error(\"503 service unavailable\");\n    return \"ok on attempt \" + (attempt + 1);\n  };\n  console.log(await retry(flaky, { sleep: noSleep }));\n\n  const alwaysDown = async () => {\n    throw new Error(\"connection reset\");\n  };\n  await retry(alwaysDown, { maxAttempts: 3, sleep: noSleep }).catch((e) => console.log(\"gave up:\", e.message));\n\n  console.log(\"ceilings:\", [0, 1, 2, 3, 4, 5, 6].map((n) => backoffCeiling(n, 100, 5000)));\n})();",
        "explanation": "The helper retries up to maxAttempts times, waiting a random time below a ceiling that doubles each attempt and stops growing at the cap. The sleep function is injected so this demo finishes instantly; in real use pass setTimeout wrapped in a promise. The last line prints the ceilings: 100, 200, 400, 800, 1600, 3200, then capped at 5000. When attempts run out the last error is rethrown, never swallowed.",
        "walkthrough": [
          {
            "code": "Math.min(capMs, baseMs * 2 ** attempt)",
            "explanation": "The exponential part: the ceiling doubles each attempt, but the cap stops it from growing without limit."
          },
          {
            "code": "Math.random() * backoffCeiling(attempt, baseMs, capMs)",
            "explanation": "Full jitter: pick a random wait between 0 and the ceiling, so clients that failed together spread their retries apart."
          },
          {
            "code": "if (attempt + 1 >= maxAttempts) throw error;",
            "explanation": "A hard limit on attempts. When exhausted, surface the real error so the caller can alert or dead-letter, rather than hiding it."
          },
          {
            "code": "return await fn(attempt);",
            "explanation": "Passing the attempt number lets the operation (and your logs) know which try this is."
          },
          {
            "code": "await sleep(delay);",
            "explanation": "Injected sleep makes the helper testable without real waiting; production passes a timer-based version."
          }
        ]
      },
      {
        "title": "Only retry what is retryable, honor Retry-After, respect a deadline (runnable)",
        "code": "class HttpError extends Error {\n  constructor(status, retryAfterSeconds) {\n    super(\"HTTP \" + status);\n    this.status = status;\n    this.retryAfterSeconds = retryAfterSeconds;\n  }\n}\n\nconst isRetryable = (error) => error.status === 429 || error.status >= 500 || error.code === \"ETIMEDOUT\";\n\nasync function call(fn, { deadlineMs, clock }) {\n  const start = clock.now;\n  for (let attempt = 0; ; attempt++) {\n    try {\n      return await fn();\n    } catch (error) {\n      if (!isRetryable(error)) throw error;\n      const wait = error.retryAfterSeconds !== undefined\n        ? error.retryAfterSeconds * 1000\n        : Math.random() * Math.min(5000, 200 * 2 ** attempt);\n      if (clock.now - start + wait > deadlineMs) {\n        throw new Error(\"giving up, deadline would be exceeded after \" + error.message);\n      }\n      clock.now += wait;\n    }\n  }\n}\n\nconst script = (...outcomes) => async () => {\n  const next = outcomes.shift();\n  if (next instanceof Error) throw next;\n  return next;\n};\n\n(async () => {\n  const run = (label, fn, deadlineMs) =>\n    call(fn, { deadlineMs, clock: { now: 0 } }).then(\n      (value) => console.log(label, \"->\", value),\n      (error) => console.log(label, \"->\", error.message)\n    );\n  await run(\"bad input    \", script(new HttpError(400)), 10000);\n  await run(\"rate limited \", script(new HttpError(429, 2), \"ok\"), 10000);\n  await run(\"server down  \", script(...Array(20).fill(new HttpError(503))), 3000);\n})();",
        "explanation": "A 400 is thrown immediately with no retry. A 429 with Retry-After: 2 waits the full two seconds the server asked for, then succeeds. A permanently failing 503 keeps retrying with growing waits until the next wait would break the 3-second deadline, then gives up with a clear message. A fake clock advances instead of really sleeping so the demo is instant; real code would await a timer and use Date.now()."
      },
      {
        "title": "Retrying a write safely by reusing one idempotency key (Python, runnable)",
        "language": "python",
        "code": "import random\nimport uuid\n\n\ndef send_with_retries(send, attempts=4, base=0.2, cap=2.0, sleep=lambda seconds: None):\n    key = str(uuid.uuid4())\n    for attempt in range(attempts):\n        try:\n            return send(key)\n        except TimeoutError:\n            if attempt == attempts - 1:\n                raise\n            delay = random.uniform(0, min(cap, base * 2 ** attempt))\n            print(\"timeout on attempt\", attempt + 1, \"- retrying after\", round(delay, 3), \"s\")\n            sleep(delay)\n\n\nserver_effects = {}\n\n\ndef create_order(key):\n    first_time = key not in server_effects\n    server_effects.setdefault(key, \"order_created\")\n    if first_time:\n        raise TimeoutError(\"response lost after the server finished the work\")\n    return \"replayed stored result, no second order\"\n\n\nprint(send_with_retries(create_order))\nprint(\"orders created on the server:\", len(server_effects))",
        "explanation": "The first attempt does its work on the server but the response is lost, which looks like a timeout to the client. The helper retries with the same key (created once, before the loop), the server recognizes it and replays instead of creating another order, so exactly one order exists. Move the uuid line inside the loop and you get two orders, which is the classic bug. Sleep is a no-op here so the demo is instant."
      }
    ],
    "howItWorks": "**Decide.** After a failure the client classifies it: retryable or permanent, and is the operation safe to repeat? If not retryable, fail now with a clear error. If a write is not idempotent, either add a key or do not retry.\n\n**Wait.** Compute the delay as `random(0, min(cap, base * 2^attempt))` (full jitter), or use the server's `Retry-After` if present, whichever is larger in practice. Check the overall deadline and the attempt limit before sleeping.\n\n**Try again** with a per-attempt timeout so one hung call cannot eat the whole budget. Record the attempt number, delay and error type for metrics.\n\n**Give up cleanly.** On exhaustion, raise the last error, and for background work move the item to a dead letter queue or a failed state with its payload and error history, so a person or a later job can replay it. Optional guards around this loop: a retry budget and a circuit breaker.",
    "diagram": "call fails\n   |\n   v\nretryable? ---- no ----> fail now (400, 401, 404 ...)\n   | yes\n   v\nsafe to repeat? -- no --> add idempotency key, or fail\n   | yes\n   v\nattempts left AND deadline left? -- no --> give up:\n   | yes                                    raise / dead-letter\n   v\nRetry-After header?\n   | yes: wait that long\n   | no : wait random(0, min(cap, base * 2^attempt))\n   v\ntry again (with per-attempt timeout)\n   |\n   +--> success -> return\n   +--> fail    -> back to top\n\nattempt:  0     1     2     3     4     5\nceiling: 100   200   400   800  1600  3200  (ms, base=100)",
    "whyItExists": "Real networks and services fail briefly all the time: deploys, failovers, garbage collection pauses, packet loss, overloaded pools. Without retries every blip becomes a user-visible error or a failed job. With naive retries, every blip becomes an overload. Backoff with jitter is the standard compromise that recovers from transient faults while giving the callee time to heal.\n\nAlternatives exist at different layers: fail fast and let a human or a scheduler try later, push work through a durable queue that redelivers on its own schedule, or use a workflow engine that tracks retries as durable state. Those are the right choice when waits are long (minutes to hours) or the caller cannot hold state.",
    "whenToUse": "Use client-side retries with backoff for calls to remote services where failures are often brief: HTTP APIs, databases, queues, cloud SDKs. Make sure the operation is idempotent or keyed, set a small attempt limit, and add a deadline appropriate to who is waiting.\n\nFor background jobs and integrations, combine retries with a dead letter queue and monitoring, and increase the cap and attempts because nobody is waiting synchronously. Many SDKs already retry for you; configure them rather than wrapping them in another loop.",
    "whenNotToUse": "Do not retry permanent errors (bad input, auth failures, not found), non-idempotent writes without a key, or calls where the user has already gone. Do not retry inside every layer; pick one owner.\n\nIf a dependency is clearly down, more retries only add load: use a circuit breaker to fail fast and degrade gracefully (cached data, a queued request, a clear message). For very long waits or multi-step recovery, a durable queue or workflow engine is a better fit than a sleeping loop in a process that may restart.",
    "commonMistakes": [
      "Retrying immediately in a tight loop, which amplifies load on a service that is already struggling.",
      "Using exponential backoff without jitter, so all clients stay synchronized and hit together.",
      "Retrying non-idempotent writes with no idempotency key, causing duplicate orders or charges.",
      "Retrying every error, including 400, 401 and 404, which will never succeed.",
      "No cap on delay or attempts and no overall deadline, so a request or job can hang for hours.",
      "Ignoring the Retry-After header and hammering a server that explicitly said when to come back.",
      "Stacking retries across an SDK, your wrapper and a gateway, multiplying one failure into dozens of requests."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw a timeline for a client with base 100 ms, cap 1 s and 5 attempts, showing the maximum wait before each retry with and without jitter. Then classify these as retry or do not retry and justify: 400, 401, 404, 408, 429 with Retry-After, 500, 502, 503, a connection reset, a TLS certificate error."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a retry helper in your language with exponential backoff, full jitter, a max attempt count, an overall deadline, a retryable-error predicate and Retry-After support. Make time and randomness injectable and write tests that assert the delays without sleeping."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: wrap calls to a rate-limited mock 'CRM' API server (write it with random 503s, 429s with Retry-After and slow responses) in your helper, using an idempotency key for the create-contact call. Add per-attempt timeouts, structured logs for each retry and a counter of total attempts per logical call."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: make the mock server fail for 60 seconds while 200 clients call it, with and without jitter, and chart request rate over time. Then inject a lost-response failure on writes with and without idempotency keys, a permanent 401, and a hung connection. Record what each does to load, duplicates and latency, and tune base, cap and attempts accordingly. Add a circuit breaker and show how it changes the graph."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page retry policy README for your integration. It must contain: the error classification table (retry, do not retry, retry with care), base/cap/attempts/deadline values and why, which layer owns retries, how idempotency is guaranteed for writes, what happens on exhaustion (dead letter, alert, replay procedure), and the metrics that show a retry storm."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is exponential backoff and why add jitter?",
        "answer": "Exponential backoff increases the wait after each failure (for example doubling) up to a cap, giving a struggling service time to recover. Jitter adds randomness so many clients that failed together do not retry together, which would recreate the spike. Full jitter, a random wait between zero and the current ceiling, is a common and effective choice."
      },
      {
        "question": "How do you decide whether an error should be retried?",
        "answer": "I retry transient conditions: network errors, timeouts, 408, 429 and 5xx such as 502, 503 and 504. I do not retry client errors like 400, 401, 403 or 404 because repeating the same request gets the same answer. I also ask whether the operation is safe to repeat; for writes that means an idempotency key or a naturally idempotent design."
      },
      {
        "question": "Why are retries dangerous for writes, and what do you do about it?",
        "answer": "A timeout does not tell me whether the server processed the request, so a retry can duplicate the effect. I make the write idempotent with a key that the client creates once per logical action and reuses across attempts, and the server replays the stored result. Without server support, I do not blindly retry writes; I read back the state first to see if it happened."
      },
      {
        "question": "What is a thundering herd and how do you prevent it in client code?",
        "answer": "It is many clients taking the same action at the same instant, such as retrying right after an outage ends, which overloads the recovering service again. Prevent it with jitter on retry delays, backoff growth, a retry budget, and circuit breakers. Staggering scheduled jobs and cache expirations helps for the same reason."
      },
      {
        "question": "An API returns 429 with a Retry-After header. What should your client do?",
        "answer": "Wait at least the specified time before the next attempt for that resource, instead of using my own backoff formula, and ideally slow down all callers sharing that limit, not just the one request. I would also check whether I am exceeding the documented rate in general and add client-side throttling, since backing off after being limited is a symptom rather than a fix."
      },
      {
        "question": "A nightly sync keeps failing because the customer's system is down for hours some nights. How do you design the retries?",
        "answer": "In-process backoff is the wrong tool for hours-long outages. I would have the job record progress, retry with longer, capped delays through a queue or scheduler, and use a circuit breaker so it stops hammering a dead system. After a bounded time it moves to a failed state with an alert, and the next run resumes from a checkpoint. I would agree with the customer on their maintenance windows."
      },
      {
        "question": "How would you test your retry logic?",
        "answer": "Unit tests with an injected clock and random source assert attempt counts, delays, caps, deadline behavior, Retry-After handling and that non-retryable errors fail at once. Integration tests run against a fake server that fails on demand: transient 503s, lost responses after success, permanent 401s and hung connections. I also check metrics and logs during these runs, because a retry bug is often visible as load rather than as a wrong result."
      },
      {
        "question": "What is the difference between a retry, a circuit breaker and a retry budget?",
        "answer": "A retry repeats one failed call. A circuit breaker watches recent failures across calls and, past a threshold, stops calling for a cool-down so the system fails fast and the dependency can recover. A retry budget limits total retries to a fraction of normal traffic so a full outage cannot multiply load. Retries handle blips; the other two protect against sustained failure."
      }
    ],
    "relatedTopics": [
      "idempotency",
      "rate-limit-handling-phase-4",
      "third-party-api-failure-handling",
      "webhook-architecture"
    ],
    "keywords": [
      "retry",
      "exponential backoff",
      "jitter",
      "Retry-After",
      "circuit breaker",
      "thundering herd",
      "dead letter queue"
    ]
  },
  {
    "id": "rate-limit-handling-phase-4",
    "title": "Rate-limit handling",
    "level": "intermediate",
    "description": "Phase 4 (Enterprise integration): staying within an external API's request limits and recovering when you hit them.",
    "explanation": "External APIs limit how many requests you can send, for example 100 per minute. Go over and you get **429 Too Many Requests**, and sometimes a temporary block.\n\nHow to stay within limits:\n- Read the docs and response headers (often `Retry-After` or `X-RateLimit-Remaining`).\n- Slow down on purpose with a queue or throttle.\n- Use batch endpoints and caching to send fewer calls.\n- On 429, wait as told, then continue.",
    "analogy": "It is like a turnstile that lets only a few people through each minute: pushing harder does not help, waiting does.",
    "examples": [
      {
        "title": "A simple request throttle",
        "code": "function createThrottle(perSecond) {\n  const gap = 1000 / perSecond;\n  let next = 0;\n  return async function wait() {\n    const now = Date.now();\n    const start = Math.max(now, next);\n    next = start + gap;\n    await new Promise((resolve) => setTimeout(resolve, start - now));\n  };\n}\nconst wait = createThrottle(5);\nfor (let i = 0; i < 10; i++) {\n  await wait();\n  console.log(\"call\", i);\n}",
        "explanation": "Awaiting wait() before each call spaces requests to at most five per second."
      }
    ],
    "howItWorks": "Limits can be per second, per minute or per day, and per key, user or IP. Track your own request rate, share one throttle across all workers that use the same credentials, and treat 429 as a signal to pause.",
    "whyItExists": "Providers protect their systems and keep service fair for all customers.",
    "whenToUse": "Use throttling whenever you make many calls to an external API, such as syncs and bulk jobs.",
    "whenNotToUse": "Do not hammer the API and rely on retries alone. Prevent 429s where you can.",
    "commonMistakes": [
      "Ignoring the Retry-After header and retrying right away.",
      "Running several workers that each think they have the full limit.",
      "Fetching one record at a time when a batch endpoint exists."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Look up the rate limit of a public API and work out how long 1,000 calls would take at that limit."
      },
      {
        "difficulty": "Medium",
        "prompt": "Wrap a fetch call so a 429 response waits for Retry-After seconds and then retries once."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What do you do when an API returns 429?",
        "answer": "Stop sending, wait for the time in Retry-After or back off, then continue at a lower rate."
      },
      {
        "question": "How do you avoid 429s in a bulk sync?",
        "answer": "Throttle requests to the known limit, use batch endpoints, cache, and share the limit across all workers."
      }
    ],
    "relatedTopics": [
      "retries-and-exponential-backoff",
      "pagination-across-external-apis"
    ],
    "keywords": [
      "rate limit",
      "429",
      "throttle",
      "Retry-After"
    ]
  },
  {
    "id": "pagination-across-external-apis",
    "title": "Pagination across external APIs",
    "level": "intermediate",
    "description": "Phase 4 (Enterprise integration): fetching all records from APIs that return data in pages.",
    "explanation": "APIs return big lists in **pages**. To get everything, you keep asking for the next page. Each API picks a style:\n\n- **Offset/limit**: `?offset=100&limit=50`. Simple, but can skip or repeat items if data changes while you read.\n- **Page number**: `?page=3`.\n- **Cursor**: each response includes a token for the next page. This is the most reliable.\n- **Link headers or `next` URL**: follow the URL you are given.\n\nStop when there is no next cursor or the page is empty.",
    "analogy": "It is like reading a long book one page at a time, using a bookmark to remember where you stopped.",
    "examples": [
      {
        "title": "Fetch every page with a cursor",
        "code": "async function fetchAll(url) {\n  const items = [];\n  let cursor = null;\n  do {\n    const res = await fetch(cursor ? url + \"?cursor=\" + cursor : url);\n    const page = await res.json();\n    items.push(...page.data);\n    cursor = page.next_cursor;\n  } while (cursor);\n  return items;\n}",
        "explanation": "The loop ends when the server stops returning a next_cursor."
      }
    ],
    "howItWorks": "Read the docs for the style, the maximum page size and the response field that holds the next token. Process each page as it arrives instead of holding everything in memory, and save the cursor so a failed job can resume.",
    "whyItExists": "Returning millions of rows in one response would be slow and could crash both sides.",
    "whenToUse": "Use it for every list endpoint on external APIs, even when today's data fits in one page.",
    "whenNotToUse": "Do not fetch whole datasets when you only need changes. Use filters like updated_since.",
    "commonMistakes": [
      "Assuming everything fits in the first page.",
      "Using offset pagination on data that changes while you read, which skips or duplicates items.",
      "Not saving progress, so a failure restarts a long job from zero."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Pick a public API with pages and write down its pagination style, page size limit and the field holding the next page."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a loop that fetches all pages of that API, and stop early after 5 pages while saving the last cursor."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why is cursor pagination better than offset?",
        "answer": "Offsets shift when records are added or removed, causing skipped or repeated items. A cursor marks an exact position."
      },
      {
        "question": "How do you make a long paginated sync resumable?",
        "answer": "Persist the last cursor or page after each page and start from it on restart."
      }
    ],
    "relatedTopics": [
      "rate-limit-handling-phase-4",
      "data-transformation-and-mapping"
    ],
    "keywords": [
      "pagination",
      "cursor",
      "offset",
      "pages"
    ]
  },
  {
    "id": "data-transformation-and-mapping",
    "title": "Data transformation and mapping",
    "level": "intermediate",
    "description": "Phase 4 (Enterprise integration): converting one system's data shape into another's without losing, corrupting or silently inventing data.",
    "explanation": "Every system models the world its own way. The CRM has `FirstName`, `LastName` and a one-letter `Status`; your platform has `fullName` and `active | inactive`. A **mapping** is the table that says which source field feeds which target field. A **transformation** is any change on the way: renaming, converting types, splitting or merging fields, normalising formats, and translating values (`\"A\"` becomes `\"active\"`). Integration is mostly this work, and most data-quality incidents trace back to it.\n\nKinds of transformation you will write constantly:\n- **Structural**: rename, nest, flatten, split `\"Ada Lovelace\"` into two fields, merge address lines.\n- **Type and format**: strings to numbers, `\"03/04/2026\"` to an ISO date, phone numbers to E.164, booleans from `\"Y\"`/`\"true\"`/`1`.\n- **Value translation** (**code mapping**): a lookup table from the source's enum to yours, plus a decision about unknown values.\n- **Enrichment and derivation**: compute a field from others, add a tenant id, look up a foreign key.\n- **Normalisation**: trim whitespace, lowercase emails, strip invisible characters, unify Unicode.\n\nThe hard parts are not the renames. They are the semantic traps:\n- **Dates and time zones**: a date with no zone is ambiguous. Store instants in UTC ISO 8601 with an explicit offset, and keep pure calendar dates (birthdays) as dates, not midnight timestamps. `\"03/04/2026\"` is March 4th or April 3rd depending on the source's locale.\n- **Money**: never use binary floating point for currency (`0.1 + 0.2` is not `0.3`). Carry amounts as integers in the **minor unit** (cents) or as decimals, with an explicit currency code. Minor units differ: JPY has 0 decimals, USD 2, KWD 3.\n- **Identity**: keep the source id and the target id side by side (a **crosswalk** or id-mapping table) so you can update instead of duplicate and trace any record back.\n- **Null versus missing versus empty**: `null` may mean 'clear this field', an absent key may mean 'no change', and `\"\"` may mean 'unknown'. Decide per field and write it down, especially for updates (PATCH semantics).\n- **Text**: encodings, trailing spaces, casing and Unicode forms break equality checks and joins.\n\nDesign principles that keep mappings maintainable:\n1. **Pure functions**: `mapContact(source) -> { value, errors }` with no network or database inside, so tests are trivial.\n2. **Declarative where possible**: a table of `{ from, to, convert, required }` is easier to review with a customer than nested ifs.\n3. **Validate at the boundary twice**: check the incoming shape before mapping, and the outgoing shape before sending. Do not trust either side's documentation.\n4. **Decide the unknown-value policy explicitly**: reject, map to a documented `unknown`, or park the record in a **dead-letter queue** for a human. Never map unknowns to a plausible-looking default silently.\n5. **Be lossless where it matters**: keep the raw source payload (or unmapped fields in an `extra` bag) so you can re-map after you fix a bug without re-fetching.\n6. **Version your mappings**: when the mapping changes, existing data may need a backfill; record which mapping version produced each record.\n\n**What actually goes wrong in production:**\n1. **Unknown enum value**: the vendor adds status `\"S\"` (suspended). A lookup that falls back to `\"active\"` silently re-activates suspended customers. Reject or quarantine unknowns and alert on the count.\n2. **Silent data loss from truncation or type coercion**: a 300-character name into a 255-character column, `\"007\"` becoming the number 7, a 64-bit id passing through JavaScript numbers and losing precision. Carry ids as strings, validate lengths, test with ugly samples.\n3. **Time zone and DST errors**: a timestamp interpreted as local time shifts every record by hours; a nightly job misses an hour at DST changes. Normalise to UTC at the edge and test across a DST boundary.\n4. **Schema drift**: the source renames or retypes a field without notice and the mapper emits nulls. Validate input shape, count nulls per field per batch, and fail the batch (or alert) when a required field's null rate jumps.\n5. **One bad record poisons the batch**: a single malformed row throws and the whole sync stops. Process records independently, collect per-record errors, dead-letter the failures, and continue.\n6. **Duplicates from mismatched keys**: two systems identify a customer differently (email versus id), so each sync creates new rows. Use a stable crosswalk key and upsert by it.",
    "analogy": "It is like translating a recipe from cups to grams: same dish, different units, and you must decide in advance what to do when the recipe says 'a pinch' and your scale only knows numbers.",
    "examples": [
      {
        "title": "Map a CRM contact to our customer shape, collecting every error",
        "code": "const STATUS = { A: \"active\", I: \"inactive\", P: \"pending\" };\nconst text = (value) => (typeof value === \"string\" ? value.trim() : \"\");\n\nfunction mapContact(source) {\n  const errors = [];\n  const id = String(source.ContactId ?? \"\").trim();\n  if (!id) errors.push(\"ContactId is required\");\n  const email = text(source.Email).toLowerCase();\n  if (!email.includes(\"@\")) errors.push(\"Email is invalid: \" + JSON.stringify(source.Email));\n  const status = STATUS[source.Status];\n  if (!status) errors.push(\"Unknown Status: \" + JSON.stringify(source.Status));\n  const createdAt = new Date(source.CreatedAt);\n  if (Number.isNaN(createdAt.getTime())) errors.push(\"CreatedAt is not a date: \" + JSON.stringify(source.CreatedAt));\n  if (errors.length) return { ok: false, errors };\n  const fullName = (text(source.FirstName) + \" \" + text(source.LastName)).trim();\n  return { ok: true, value: { id: \"crm_\" + id, name: fullName, email, status, createdAt: createdAt.toISOString() } };\n}\n\nconsole.log(mapContact({\n  ContactId: 17,\n  FirstName: \" Ada \",\n  LastName: \"Lovelace\",\n  Email: \" Ada@Example.COM \",\n  Status: \"A\",\n  CreatedAt: \"2026-03-01T09:30:00+02:00\",\n}));\nconsole.log(mapContact({ ContactId: \"\", Email: \"nope\", Status: \"Z\", CreatedAt: \"yesterday\" }));",
        "explanation": "A pure function that returns either a clean target record or the full list of problems, instead of throwing on the first one. That is what lets a batch job dead-letter a bad row with a useful reason and keep going. The offset in `CreatedAt` is converted to a UTC ISO string; the unknown status `Z` is rejected rather than defaulted. Note that a date string with no zone, such as `2026-03-01 09:30`, is parsed in the machine's local zone by JavaScript, which is exactly the ambiguity to reject or resolve explicitly in real mappings.",
        "walkthrough": [
          {
            "code": "const STATUS = { A: \"active\", I: \"inactive\", P: \"pending\" };",
            "explanation": "The code table is data, so it can be reviewed with the customer and extended without touching logic."
          },
          {
            "code": "const id = String(source.ContactId ?? \"\").trim();",
            "explanation": "Ids are carried as strings. The nullish default keeps a missing id from becoming the text \"undefined\"."
          },
          {
            "code": "const status = STATUS[source.Status]; if (!status) errors.push(...)",
            "explanation": "Unknown codes become an error, not a guess. The failing value is included in the message so someone can fix the table."
          },
          {
            "code": "createdAt.toISOString()",
            "explanation": "Any parseable timestamp with an offset is normalised to UTC, so downstream systems never need to know the source's local time zone."
          },
          {
            "code": "if (errors.length) return { ok: false, errors };",
            "explanation": "Return all problems at once. The caller decides whether to retry, quarantine or alert; the mapper has no side effects."
          }
        ]
      },
      {
        "title": "Money and timestamps without float or zone bugs (Python)",
        "language": "python",
        "code": "from datetime import datetime, timezone\nfrom decimal import Decimal, InvalidOperation\n\nMINOR_UNITS = {\"USD\": 2, \"EUR\": 2, \"JPY\": 0, \"KWD\": 3}\n\n\ndef to_minor(amount, currency):\n    if currency not in MINOR_UNITS:\n        raise ValueError(\"unsupported currency \" + currency)\n    scaled = Decimal(amount) * (10 ** MINOR_UNITS[currency])\n    if scaled != scaled.to_integral_value():\n        raise ValueError(\"more decimals than \" + currency + \" allows: \" + amount)\n    return int(scaled)\n\n\ndef to_utc_iso(text):\n    parsed = datetime.fromisoformat(text)\n    if parsed.tzinfo is None:\n        raise ValueError(\"timestamp has no time zone: \" + text)\n    return parsed.astimezone(timezone.utc).isoformat()\n\n\nprint(\"float trap:\", 0.1 + 0.2)\ncases = [(\"19.99\", \"USD\"), (\"1500\", \"JPY\"), (\"1.250\", \"KWD\"), (\"19.999\", \"USD\"), (\"12,50\", \"EUR\"), (\"5\", \"XYZ\")]\nfor amount, currency in cases:\n    try:\n        print(amount, currency, \"->\", to_minor(amount, currency))\n    except (ValueError, InvalidOperation) as error:\n        print(amount, currency, \"-> rejected:\", type(error).__name__, error)\n\nprint(to_utc_iso(\"2026-03-01T09:30:00+02:00\"))\ntry:\n    to_utc_iso(\"2026-03-01T09:30:00\")\nexcept ValueError as error:\n    print(\"rejected:\", error)",
        "explanation": "Failure-case demo. Decimal arithmetic keeps `19.99` exact and turns it into 1999 minor units, `1500` yen stays 1500, and `1.250` dinars becomes 1250. Anything that would silently lose precision (`19.999` USD), uses a comma decimal separator, or has an unknown currency is rejected with a reason instead of being rounded or guessed. Timestamps must carry a zone and are normalised to UTC; a zoneless one is refused rather than assumed."
      },
      {
        "title": "Golden-file test that also keeps unmapped fields (no data loss)",
        "code": "const assert = require(\"node:assert\");\n\nconst KNOWN = [\"ContactId\", \"Email\"];\n\nfunction mapWithExtras(source) {\n  if (typeof source.Email !== \"string\") {\n    const error = new Error(\"Email must be a string\");\n    error.code = \"INVALID_SOURCE\";\n    throw error;\n  }\n  const extra = Object.fromEntries(Object.entries(source).filter(([key]) => !KNOWN.includes(key)));\n  return { id: String(source.ContactId), email: source.Email.trim().toLowerCase(), extra };\n}\n\nconst golden = [\n  {\n    input: { ContactId: 9007199254740993n.toString(), Email: \" A@B.com \", Tier: \"gold\" },\n    expected: { id: \"9007199254740993\", email: \"a@b.com\", extra: { Tier: \"gold\" } },\n  },\n  {\n    input: { ContactId: 2, Email: \"c@d.com\", NewVendorField: { nested: true } },\n    expected: { id: \"2\", email: \"c@d.com\", extra: { NewVendorField: { nested: true } } },\n  },\n];\n\ngolden.forEach((testCase, index) => {\n  assert.deepStrictEqual(mapWithExtras(testCase.input), testCase.expected);\n  console.log(\"golden case\", index, \"ok\");\n});\n\nassert.throws(() => mapWithExtras({ ContactId: 3, Email: null }), { code: \"INVALID_SOURCE\" });\nconsole.log(\"bad input is rejected with a typed error\");",
        "explanation": "Golden tests pin a mapper's behaviour to real sample payloads, so a refactor or a vendor change shows up as a failing diff. This one also shows two defensive habits: a large id is carried as a string (JavaScript numbers lose precision above 2^53), and unknown new vendor fields land in `extra` instead of vanishing or crashing the sync, so you can re-map later. Bad required input throws a typed error the caller can route to a dead-letter queue."
      }
    ],
    "howItWorks": "**A typical mapping pipeline** has five stages: **extract** the raw record, **validate its shape** (required fields present, types plausible), **map and transform** into the target model, **validate the output** against the target's schema and business rules, then **load** (create or update) using the crosswalk to find the existing target record. Records that fail any stage go to a **dead-letter store** with the raw payload, the error list and a mapping version, so they can be fixed and replayed.\n\n**Mapping specs** pair every target field with its source, transformation, required flag, default and null handling. Agree it with the customer in a shared document or a mapping file before coding; most arguments are about meaning ('what does Status P actually mean?'), not syntax. Keep the code table and the field table as data in the repo so changes are reviewed and versioned.\n\n**Testing** relies on pure functions: unit tests for each converter (dates, money, phone numbers), **golden tests** from anonymised real payloads, and **property-style tests** for invariants such as 'mapping the same input twice gives the same output' and 'no required target field is ever null on success'. In production, track per-batch counters: records in, mapped, rejected, and null rate per field. Sudden shifts are your drift alarm.",
    "diagram": "   source record            mapping version v3\n        |\n        v\n  +-------------+  bad shape   +--------------------+\n  | validate in |------------->|                    |\n  +------+------+              |   dead-letter      |\n         | ok                  |  raw + errors +    |\n         v                     |  mapping version   |\n  +-------------+  unknown     |                    |\n  |  map and    |  code/bad    |  (fix, then replay)|\n  |  transform  |------------->|                    |\n  +------+------+              +---------^----------+\n         | ok                            |\n         v                               | rejected\n  +-------------+                        |\n  |validate out |------------------------+\n  +------+------+\n         | ok\n         v\n  crosswalk lookup -> upsert into target -> metrics (in/ok/rejected)",
    "whyItExists": "No two systems agree on field names, formats, enums or even what a 'customer' is. Without an explicit mapping layer, those differences leak into the rest of your code as scattered special cases, and every new customer or vendor change multiplies the mess.\n\nPutting the translation in one tested, versioned place lets you reason about it, review it with the customer, and change it safely. It also gives you one spot to enforce what matters most in integrations: no silent data loss and no silent data invention.",
    "whenToUse": "Write an explicit mapping layer whenever data crosses a system boundary: syncing CRM contacts, importing spreadsheets, calling a vendor API, shaping data for an LLM or a vector index, or exposing your data in another system's format. Use a declarative mapping table when non-engineers need to review it or when the same logic repeats for many fields and customers.\n\nKeep a canonical internal model when you integrate with many systems: map each source to your model and your model to each target, instead of building N-by-N pairwise converters.",
    "whenNotToUse": "Do not build a heavy mapping engine, a generic rules DSL or a visual mapper for two or three fields; a plain function with tests is cheaper and easier to debug. Do not transform what you can pass through untouched: copying a payload verbatim into a raw column and mapping only what you need avoids accidental loss. Do not map in the database with ad hoc SQL when the logic needs real validation and testing.\n\nIf both sides already share a standard (an OpenAPI schema, an industry format such as FHIR or EDI), use the standard's tooling and validators rather than inventing fields.",
    "commonMistakes": [
      "Defaulting unknown enum or status values to something plausible, silently corrupting data instead of rejecting or quarantining them.",
      "Using floating-point numbers for money, or ignoring that currencies have different minor units.",
      "Treating zone-less timestamps as local or UTC without checking, shifting records by hours or days.",
      "Passing ids through numeric types and losing precision, or stripping leading zeros by coercing to numbers.",
      "Letting one malformed record throw and abort the whole batch instead of isolating failures per record.",
      "Mixing mapping logic with network calls and database writes, which makes it impossible to unit test.",
      "Confusing null, missing and empty string, so updates accidentally wipe data or never clear it."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take two real API payloads for 'a customer' (for example from two vendors' documentation). Draw a mapping table: source field, target field, transformation, required or not, and what happens when it is null. Circle every field where the meaning, not just the name, differs."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement `mapOrder(source)` that converts a vendor order (string amount, local timestamp with offset, status codes, nested line items with `qty` as a string) into your model, returning `{ ok, value | errors }`. Write ten asserts: normal, each missing required field, bad currency, bad date, unknown status."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: import a messy 200-row CSV of contacts (duplicates, mixed date formats, odd casing, empty rows) into a clean JSON file. Produce `clean.json`, `rejected.json` (raw row plus reasons) and a summary line with counts. Make a re-run idempotent using the source id as the crosswalk key."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: feed the mapper a new enum value, a renamed field, an id above 2^53, a DST-boundary timestamp, a 5,000-character name, a null where a string is expected, and a batch where every tenth record is malformed. Show each outcome (rejected, quarantined, or accepted correctly) and that the batch always finishes."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the mapping specification document for a real or invented integration: the field table, code tables, unknown-value policy, null semantics, time and money rules, the crosswalk design, dead-letter handling, mapping versioning and a sign-off list of questions for the customer's data owner. It should be readable by someone who will never see the code."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between a mapping and a transformation?",
        "answer": "A mapping defines which source field feeds which target field; a transformation is any change applied on the way, such as renaming, type conversion, merging, splitting or value translation. In practice you maintain them together as a specification, because a mapping without its conversion and null rules is incomplete."
      },
      {
        "question": "How do you handle an enum value from the source that your mapping does not know?",
        "answer": "Do not guess a default. Reject or quarantine the record to a dead-letter queue with the raw value, alert on the count, and add the code to the table after confirming its meaning with the data owner. A silent fallback such as 'active' can hide a serious semantic error like suspended customers being re-enabled."
      },
      {
        "question": "Why should money not be a float, and how do you represent it?",
        "answer": "Binary floating point cannot represent most decimal fractions exactly, so sums and conversions drift (0.1 + 0.2 is not 0.3). Store integers in the currency's minor unit or use exact decimals, always with a currency code, and remember that minor units differ (JPY 0, USD 2, KWD 3). Round only at defined points with a stated rule."
      },
      {
        "question": "One bad row in a 50,000-row sync keeps crashing the job. What do you change?",
        "answer": "Isolate failures per record: wrap the map step so it returns errors instead of throwing, send failing records with their raw payload and reasons to a dead-letter store, and continue. Add counters for processed, rejected and retried so a rising reject rate triggers an alert, and provide a way to replay the fixed rows."
      },
      {
        "question": "How do you avoid creating duplicates when syncing between two systems?",
        "answer": "Maintain a crosswalk of source id to target id and upsert by it, rather than creating blindly. When no shared id exists, choose a stable natural key (such as normalised email plus tenant) and decide match rules with the customer. Make the sync idempotent so a retry or re-run produces the same result."
      },
      {
        "question": "A vendor silently renamed a field and your pipeline started writing nulls. How would you have caught it, and what do you do now?",
        "answer": "Validate input shape against an expected schema and track the null rate per field per batch; a jump on a required field should fail the batch or page someone. For now, stop or quarantine the affected records, fix the mapping, and replay from the stored raw payloads. Afterwards add a contract test with a fresh sample from the vendor's sandbox."
      },
      {
        "question": "Where do you keep the raw source data, and why?",
        "answer": "Store the raw payload (or an unmapped-fields bag) alongside the mapped record, for a bounded time and with the same access controls as the data. It lets you re-run a corrected mapping without re-fetching, debug disputes ('what did the vendor actually send?') and recover from mapping bugs. The trade-off is storage and the need to apply retention and privacy rules to the raw copy."
      },
      {
        "question": "Point-to-point converters or a canonical model when integrating many systems?",
        "answer": "With two systems, a direct mapping is simplest. With several, a canonical internal model means each system needs one mapping into it and one out, so adding a system is O(1) work instead of a new converter per pair. The cost is designing and maintaining the canonical model and sometimes losing source-specific detail, which the `extra` bag or raw storage can mitigate."
      }
    ],
    "relatedTopics": [
      "schema-evolution",
      "api-connector-architecture",
      "idempotency",
      "third-party-api-failure-handling",
      "integration-testing-phase-4"
    ],
    "keywords": [
      "data mapping",
      "etl",
      "transformation",
      "normalization",
      "crosswalk",
      "dead-letter queue",
      "golden tests",
      "schema drift"
    ]
  },
  {
    "id": "schema-evolution",
    "title": "Schema evolution",
    "level": "intermediate",
    "description": "Phase 4 (Enterprise integration): coping with changes to another system's data fields over time.",
    "explanation": "Systems change. A provider adds a field, renames one, changes a type or retires an endpoint. If your integration breaks every time, you will spend your life on repairs.\n\nSafer habits:\n- **Be tolerant when reading**: ignore unknown fields and use defaults for missing optional ones.\n- **Be strict where it matters**: fail loudly if a required field disappears.\n- **Pin an API version** where the provider offers it.\n- **Watch changelogs** and deprecation notices.",
    "analogy": "It is like a road that gets a new lane or a detour: a good driver adapts to small changes and stops when the road is closed.",
    "examples": [
      {
        "title": "Tolerant reader with a required check",
        "code": "function readOrder(raw) {\n  if (typeof raw.id !== \"string\") throw new Error(\"order.id missing\");\n  return {\n    id: raw.id,\n    total: Number(raw.total ?? 0),\n    currency: raw.currency ?? \"USD\",\n  };\n}\nconsole.log(readOrder({ id: \"o1\", total: \"12.5\", extra: true }));",
        "explanation": "Extra fields are ignored and optional ones get defaults, but a missing id fails clearly."
      }
    ],
    "howItWorks": "Providers describe changes as backward compatible (adding fields) or breaking (removing or renaming). Validate responses at the edge, store the API version you built against, add monitoring for validation failures, and test against the new version before the old one is retired.",
    "whyItExists": "Both sides evolve on their own schedules, and integrations sit between them.",
    "whenToUse": "Apply these habits to every external integration from day one.",
    "whenNotToUse": "Do not accept anything silently. A tolerant reader still needs to alert when something truly required is gone.",
    "commonMistakes": [
      "Failing on any unknown field, so harmless additions break the integration.",
      "Defaulting a missing required field and sending bad data downstream.",
      "Missing the deprecation notice and discovering it on shutdown day."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify these changes as backward compatible or breaking: add a field, rename a field, change a string to a number, add an endpoint."
      },
      {
        "difficulty": "Medium",
        "prompt": "Add validation to the example so it logs a warning when total is not a number and rejects negative totals."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a backward-compatible API change?",
        "answer": "One that existing clients keep working with, such as adding an optional field. Removing or renaming fields breaks them."
      },
      {
        "question": "What does being tolerant when reading mean?",
        "answer": "Ignore fields you do not know and use defaults for optional ones, while still failing on missing required data."
      }
    ],
    "relatedTopics": [
      "data-transformation-and-mapping",
      "third-party-api-failure-handling"
    ],
    "keywords": [
      "schema",
      "versioning",
      "deprecation",
      "compatibility"
    ]
  },
  {
    "id": "third-party-api-failure-handling",
    "title": "Third-party API failure handling",
    "level": "intermediate",
    "description": "Phase 4 (Enterprise integration): keeping your system useful and honest when an external API is slow, wrong or down, with timeouts, retries, circuit breakers and fallbacks.",
    "explanation": "A **third-party API** is a service you call but do not run: a CRM, a payment provider, an LLM vendor, a customer's ERP. You cannot fix it, restart it or see inside it, yet your product's behaviour now depends on it. **Failure handling** is the set of decisions you make in advance about what your system does when that dependency is slow, erroring, rate-limiting you, or returning nonsense. The goal is not to prevent failure (you can't). It is to make failure **bounded** (it cannot take everything down with it), **visible** (you know before the customer does) and **honest** (users and downstream systems are told the truth, not fed guesses).\n\nA useful mental model is that availability multiplies. If your feature calls three vendors in sequence and each is up 99.9% of the time, the feature is up roughly 99.7% of the time, about 26 hours of trouble a year, before any bug of your own. Every synchronous dependency in a request path lowers your ceiling. That is why the first design question is not 'how do I retry?' but 'does this call even need to be in the request path?'\n\nFirst, **classify the failure**, because each class needs a different response:\n- **Slow** (no answer within your budget): the nastiest, because it ties up your threads, sockets and users. Fix with **timeouts**.\n- **Transient errors**: 429 (rate limited), 500/502/503/504, connection reset, DNS blip. Usually gone in seconds. Fix with **retries with backoff and jitter**.\n- **Persistent errors**: 401/403 (credentials), 404 on something that should exist, 400/422 (you sent something invalid). Retrying makes no difference. Fix by failing fast, alerting, and fixing the cause.\n- **Sustained outage**: every call fails for minutes or hours. Retrying makes it worse for both sides. Fix with a **circuit breaker** and a **fallback**.\n- **Wrong but 200 OK**: a changed field, a null where you expected a string, an HTML maintenance page. Fix with response validation at the boundary.\n\nThe core toolkit, in the order you apply it on a single call:\n1. **Timeouts**, always two layers: a short connect timeout and an overall deadline for the whole call. No timeout means one hung vendor can pin every worker you have (this is the classic cascading failure).\n2. **A total time budget** for the user-facing operation, e.g. 'this request must answer in 3 seconds'. Retries spend from that budget; they do not extend it.\n3. **Retries** only for errors that are transient *and* safe to repeat (see the idempotency topic): exponential backoff, random **jitter** so a thousand clients do not retry in lockstep, a small attempt cap, and respect for the `Retry-After` header when the vendor sends one.\n4. **Circuit breaker**: after N failures in a window, stop calling for a cooldown and fail instantly, then let one probe through (half-open) to test recovery.\n5. **Fallback**: the planned degraded behaviour, which is the part people forget to design.\n\n**Fallbacks** come in a few honest flavours, and choosing one is a product decision you make with the customer, not a coding detail:\n- **Serve stale cached data**, clearly marked as stale (fine for exchange rates and product catalogues, dangerous for stock levels or balances).\n- **Queue the work** and process it when the vendor returns (fine for 'send this to the CRM', needs idempotency so replay does not duplicate).\n- **Degrade the feature**: hide the enrichment panel, skip the optional step, switch to a secondary vendor.\n- **Fail clearly**: for operations that must not guess (charging a card, signing a contract), say 'we couldn't complete this, nothing was charged', and make sure that statement is true.\n\n**Bulkheads** limit blast radius: give each vendor its own connection pool, concurrency limit or queue, so a slow vendor can exhaust only its own share. Without this, one stalled CRM call pool starves your payment calls. The same idea applies per customer in a multi-tenant integration: one tenant's broken credentials must not block everyone else's sync.\n\n**What actually goes wrong in production**, and what you do about each:\n1. **The retry storm.** The vendor has a 30-second brownout. Every client retries immediately, three times, so load triples exactly when the vendor is weakest, and the brownout becomes an outage. Fix: exponential backoff with full jitter, a low attempt cap, a retry budget (for example, retries may be at most 10% of traffic), and a circuit breaker.\n2. **The hung call with no timeout.** The vendor accepts the connection and never answers. Your workers pile up waiting, your own health check times out, and your whole service looks down though only one dependency is. Fix: connect and overall timeouts on every outbound call, plus bulkheads. Treat 'no timeout configured' as a bug in review.\n3. **The retried non-idempotent write.** A `POST /payments` times out at 10 seconds, you retry, and the first request had actually succeeded. The customer is charged twice. Fix: idempotency keys on writes, and treat a timeout as 'unknown outcome', not 'failed'; reconcile by reading state afterwards.\n4. **The silent fallback that lies.** The cache returns three-day-old stock levels and the UI shows them as live, so the customer sells inventory they don't have. Fix: stamp fallbacks with their age, show it, set a maximum staleness after which you fail instead, and alert when fallback mode starts.\n5. **The 200 OK that is really an error.** A vendor returns 200 with an HTML maintenance page or `{\"error\": ...}` and your parser stores nulls in the customer's database. Fix: validate every response against the shape you expect before using it, and treat a shape mismatch as a failure.\n\n**Observability** closes the loop: log every outbound call with vendor, endpoint, status, latency, attempt number and correlation id; chart error rate and p95/p99 latency per vendor; alert on breaker-open, on fallback usage and on queue depth growing. Subscribe to the vendor's status page, but never rely on it: status pages lag reality, and your own metrics are what you can act on. As the engineer embedded with a customer, write down the **failure matrix** (vendor x failure type x behaviour x who is alerted) and agree it with them; that document is what they will rely on at 2am after you've moved on.",
    "analogy": "It's like driving with a spare tyre, a fuel gauge and a rule for when to pull over. You don't expect a flat, but you decided in the garage, not on the motorway, what you'll do when it happens.",
    "examples": [
      {
        "title": "Timeout plus an honest stale fallback (runs offline against a local server)",
        "code": "import http from \"node:http\";\n\nconst server = http.createServer((req, res) => {\n  if (req.url === \"/slow\") return;\n  res.setHeader(\"Content-Type\", \"application/json\");\n  res.end(JSON.stringify({ rate: 1.08 }));\n}).listen(0);\nconst base = \"http://localhost:\" + server.address().port;\n\nlet lastKnown = { rate: 1.05, fetchedAt: \"2026-01-01T00:00:00Z\" };\n\nasync function getRate(path) {\n  try {\n    const res = await fetch(base + path, { signal: AbortSignal.timeout(300) });\n    if (!res.ok) throw new Error(\"HTTP \" + res.status);\n    lastKnown = { ...(await res.json()), fetchedAt: new Date().toISOString() };\n    return { ...lastKnown, stale: false };\n  } catch (err) {\n    console.log(\"call failed:\", err.name);\n    return { ...lastKnown, stale: true };\n  }\n}\n\nconsole.log(await getRate(\"/ok\"));\nconsole.log(await getRate(\"/slow\"));\nserver.close();\nserver.closeAllConnections();",
        "explanation": "A local server plays the vendor: /ok answers instantly, /slow never answers. The 300 ms timeout turns a hang into a TimeoutError, and the fallback returns the last known rate flagged stale: true so callers can show its age or refuse to use it. Needs Node 18+ for global fetch and AbortSignal.timeout.",
        "walkthrough": [
          {
            "code": "const server = http.createServer((req, res) => {\n  if (req.url === \"/slow\") return;\n  ...",
            "explanation": "The fake vendor never responds to /slow. That is how a hung dependency looks from the outside: an open connection and silence."
          },
          {
            "code": "fetch(base + path, { signal: AbortSignal.timeout(300) })",
            "explanation": "Every outbound call carries a deadline. When it passes, fetch aborts and rejects with a TimeoutError. Without this line the await could last forever."
          },
          {
            "code": "if (!res.ok) throw new Error(\"HTTP \" + res.status);",
            "explanation": "fetch only rejects on network failure. A 500 is a normal resolved response, so you must convert it into a failure yourself, or it will sail past your catch block."
          },
          {
            "code": "lastKnown = { ...(await res.json()), fetchedAt: new Date().toISOString() };",
            "explanation": "On success, remember the value together with when you got it. The timestamp is what makes a later fallback honest instead of silent."
          },
          {
            "code": "return { ...lastKnown, stale: true };",
            "explanation": "On failure, serve the old value but mark it. The caller decides whether stale is acceptable for its purpose."
          }
        ]
      },
      {
        "title": "A circuit breaker with an injectable clock (runs offline)",
        "code": "class CircuitBreaker {\n  constructor({ threshold, cooldownMs, now }) {\n    Object.assign(this, { threshold, cooldownMs, now, failures: 0, openedAt: null });\n  }\n  get state() {\n    if (this.openedAt === null) return \"closed\";\n    return this.now() - this.openedAt >= this.cooldownMs ? \"half-open\" : \"open\";\n  }\n  async call(fn) {\n    if (this.state === \"open\") throw new Error(\"circuit open: failing fast\");\n    try {\n      const result = await fn();\n      this.failures = 0;\n      this.openedAt = null;\n      return result;\n    } catch (err) {\n      this.failures += 1;\n      if (this.state === \"half-open\" || this.failures >= this.threshold) this.openedAt = this.now();\n      throw err;\n    }\n  }\n}\n\nlet clock = 0;\nconst breaker = new CircuitBreaker({ threshold: 3, cooldownMs: 1000, now: () => clock });\nlet vendorUp = false;\nconst vendor = async () => {\n  if (!vendorUp) throw new Error(\"vendor 503\");\n  return \"ok\";\n};\n\nfor (let i = 1; i <= 5; i++) {\n  const outcome = await breaker.call(vendor).catch((e) => e.message);\n  console.log(\"call\", i, \"->\", outcome, \"| state:\", breaker.state);\n}\nclock = 1500;\nvendorUp = true;\nconsole.log(\"after cooldown, state:\", breaker.state);\nconsole.log(\"probe ->\", await breaker.call(vendor), \"| state:\", breaker.state);",
        "explanation": "After 3 consecutive failures the breaker opens and calls 4 and 5 fail instantly without touching the vendor. After the cooldown it goes half-open and lets one probe through; the success closes it. The clock is injected so the cooldown can be tested without waiting. A production breaker usually also tracks a failure rate over a window and limits concurrent probes."
      },
      {
        "title": "Retry within a time budget, honouring Retry-After (Python, simulated clock)",
        "language": "python",
        "code": "class VendorError(Exception):\n    def __init__(self, status, retry_after=None):\n        super().__init__(f\"HTTP {status}\")\n        self.status, self.retry_after = status, retry_after\n\ndef call_with_budget(operation, budget_s, sleep, clock, base_delay_s=0.1):\n    deadline = clock() + budget_s\n    for attempt in range(1, 100):\n        try:\n            return operation()\n        except VendorError as err:\n            if err.status not in (429, 500, 502, 503, 504):\n                raise\n            wait = err.retry_after or base_delay_s * 2 ** (attempt - 1)\n            if clock() + wait > deadline:\n                raise TimeoutError(f\"gave up after {attempt} attempts: {err}\") from err\n            print(f\"attempt {attempt} failed ({err}); waiting {wait}s\")\n            sleep(wait)\n\ndef scripted(*outcomes):\n    queue = iter(outcomes)\n\n    def operation():\n        outcome = next(queue)\n        if isinstance(outcome, Exception):\n            raise outcome\n        return outcome\n\n    return operation\n\nnow = [0.0]\nsleep = lambda s: now.__setitem__(0, now[0] + s)\nclock = lambda: now[0]\n\nprint(call_with_budget(scripted(VendorError(503), VendorError(429, 2), \"ok\"), 5, sleep, clock))\nnow[0] = 0.0\ntry:\n    call_with_budget(scripted(VendorError(503, 60)), 5, sleep, clock)\nexcept TimeoutError as err:\n    print(\"use the fallback:\", err)",
        "explanation": "The first scenario survives a 503 and a 429 (waiting the 2 seconds the vendor asked for) and returns. The second shows the budget rule: the vendor says retry in 60 seconds but only 5 remain, so the function gives up immediately and the caller switches to its fallback instead of sleeping. Clock and sleep are injected so the demo is instant. Only transient statuses are retried; a 401 would be raised straight away. Real code adds jitter and caps the delay."
      }
    ],
    "howItWorks": "Wrap every vendor call in one client function rather than scattering `fetch` calls, so policy lives in a single place. The layers, outermost first: **breaker check** (fail fast if open) -> **bulkhead** (acquire a concurrency slot or reject) -> **retry loop** with a shared deadline -> **single attempt** with its own timeout -> **response validation** -> record metrics. Anything that exhausts the layers lands in the **fallback**.\n\n**Backoff** spaces retries: delays like 0.2s, 0.4s, 0.8s (doubling) capped at some maximum. **Jitter** randomises each delay (for example, a random value between zero and the computed delay, commonly called full jitter) so many clients drift apart. A server-supplied `Retry-After` (seconds or an HTTP date) overrides your own guess, and 429 handling is covered in detail in the rate-limit topic.\n\nThe **breaker state machine** has three states. **Closed**: calls pass; failures are counted. **Open**: calls fail instantly until the cooldown ends. **Half-open**: one or a few probe calls pass; success closes the circuit, failure reopens it for another cooldown. The point is twofold: protect the vendor from a flood while it recovers, and protect your own threads from waiting on a service known to be dead.\n\nFor work that can wait, prefer the **outbox pattern**: write the intended call to your own database in the same transaction as the business change, and let a worker deliver it with retries. Then a vendor outage delays the sync instead of failing the user's action, and nothing is lost if your process crashes mid-call.",
    "diagram": "  request\n     |\n  [breaker] --open--> FALLBACK (cache / queue / clear error)\n     | closed / half-open\n  [bulkhead: per-vendor concurrency limit] --full--> FALLBACK\n     |\n  +--> [attempt: connect + total timeout]\n  |         |\n  |     ok? --yes--> [validate shape] --ok--> return\n  |         | no (transient)                  | bad shape\n  |    [wait: backoff + jitter,               v\n  |     Retry-After, within budget]        count as failure\n  |         |\n  +---------+ attempts left?\n            | no\n            v\n     record failure -> breaker counts -> FALLBACK\n  (every step logs: vendor, status, latency, attempt, correlation id)",
    "whyItExists": "Distributed systems fail partially: the network, the vendor and your own process fail independently, and a caller often cannot tell 'slow' from 'dead' from 'succeeded but the reply was lost'. Without explicit policy, the default behaviour of most HTTP clients is to wait a very long time, or forever, and then throw an unhandled error.\n\nThe hard part is that failure spreads. A slow dependency holds resources, those resources run out, and then healthy parts of your system fail too. Timeouts, bulkheads and breakers exist to stop that spread. Fallbacks exist because a customer judges you on whether their business keeps working, not on whether the vendor's outage was your fault.",
    "whenToUse": "On every outbound call to a system you don't control, from day one: timeouts and error classification are not optional extras. Add retries when the operation is idempotent or protected by an idempotency key. Add a circuit breaker and a bulkhead when a vendor's failure could exhaust shared resources, or when call volume is high enough that retrying during an outage would hurt. Add a designed fallback wherever the feature has a sensible degraded mode the customer has agreed to.",
    "whenNotToUse": "Don't retry non-idempotent writes without an idempotency key, and don't retry client errors (400, 401, 403, 404, 422), which will fail identically. Don't build a circuit breaker for a low-volume batch job that calls a vendor a few times an hour; a timeout, a capped retry and an alert are enough. Don't add a fallback that fabricates data for operations that must be correct (payments, compliance); fail clearly instead. And don't layer retries at every level (client library, your wrapper, the queue, the cron) without a shared budget: nested retries multiply, so 3x3x3 is 27 calls for one user action.",
    "commonMistakes": [
      "Calling the vendor with no timeout, so one hung connection ties up a worker indefinitely and the failure cascades.",
      "Retrying immediately and without jitter, which synchronises clients into a retry storm that deepens the vendor's outage.",
      "Retrying POSTs that create things without an idempotency key, producing duplicate charges, tickets or emails when a timeout hid a success.",
      "Treating `fetch` or an HTTP library resolving as success: a 500 or a 200 with an error body is still a failure unless you check status and shape.",
      "Retrying 4xx errors such as 401 or 422 over and over, wasting quota and delaying the alert that someone must fix credentials or the payload.",
      "Serving cached fallback data silently, with no age, flag or alert, so users and downstream systems act on stale information as if it were live.",
      "Stacking retries in several layers with no shared deadline, so the real worst case is far longer than anyone configured."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify each as transient, persistent, sustained outage, or wrong-but-200, and say whether to retry: 503 with Retry-After: 5; 401 after a key rotation; connection reset by peer; 200 OK whose body is an HTML maintenance page; 422 'email invalid'; a call that never returns."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement `callWithRetry(fn, { maxAttempts, baseMs, deadlineMs })` in JavaScript with exponential backoff and full jitter that stops when the deadline would be exceeded. Make the random source and the sleep injectable, then show with a fake clock that it never exceeds the deadline."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a 'customer sync' that pushes new orders to a pretend CRM. Put the orders in a local outbox table (an array or SQLite file), have a worker deliver them with retries and a breaker, and show that orders are neither lost nor duplicated when the CRM is down for a minute and then returns."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: run a local fake vendor that (a) hangs, (b) returns 503 for 20 seconds, (c) returns 200 with garbage JSON, (d) succeeds server-side but drops the response. For each, record what your client did, how long a user would have waited, whether anything was duplicated, and whether an alert would have fired. Fix the worst gap you find."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page failure runbook for an integration you built: a table of vendor x failure mode x automated behaviour x fallback x alert threshold x who is paged, plus 'how to tell the vendor is down vs. us', 'how to drain the queue after recovery', and the customer-agreed meaning of 'degraded'."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why must every outbound call have a timeout?",
        "answer": "Without one, a hung dependency holds a thread, connection and request open indefinitely, so resources deplete and healthy parts of your system start failing too (a cascading failure). A timeout converts an unbounded wait into a bounded, handleable error. Use a short connect timeout and an overall deadline, and size them from the user-facing latency budget, not from the vendor's best case."
      },
      {
        "question": "What is the difference between a retry and a circuit breaker, and why do you want both?",
        "answer": "A retry handles an individual transient failure by trying again, which is right when failures are brief and independent. A circuit breaker handles a sustained failure by stopping calls entirely for a cooldown, which protects both the vendor and your resources. Retries alone amplify load during an outage, and a breaker alone gives up too easily on one-off blips."
      },
      {
        "question": "A POST to a payment API times out. Do you retry?",
        "answer": "Not blindly: a timeout means the outcome is unknown, not that it failed, and the charge may have happened. Retry only with the same idempotency key so the vendor deduplicates, or first query the vendor for the payment's state. If neither is possible, surface 'pending, we'll confirm' and reconcile asynchronously rather than risk a double charge."
      },
      {
        "question": "What is jitter and why does it matter?",
        "answer": "Jitter adds randomness to backoff delays. Without it, clients that failed at the same moment retry at the same moments (1s, 2s, 4s), producing synchronised spikes that can keep a recovering vendor down. Randomising each delay, for example uniformly between zero and the computed backoff, spreads the load."
      },
      {
        "question": "The vendor is down for two hours. What should your system do and what should the customer see?",
        "answer": "The breaker opens so calls fail fast, reads fall back to cache marked with its age (up to an agreed maximum), writes go to a durable queue, and the UI says the feature is delayed rather than showing errors or fake data. An alert fires on breaker-open and rising queue depth. On recovery the queue drains at a controlled rate with idempotent replays, then you reconcile counts."
      },
      {
        "question": "How do you decide between a cache fallback, a queue, and failing outright?",
        "answer": "Ask whether stale or delayed is acceptable for that operation. Reference data tolerates stale cache; fire-and-forget writes tolerate queuing; operations that must be correct and immediate, like charging a card or authorising access, should fail clearly. It is a product and risk decision that I'd confirm with the customer and write down per operation."
      },
      {
        "question": "A vendor returns 200 OK with an HTML page during maintenance. What went wrong in your integration and how do you prevent it?",
        "answer": "The client trusted the status code and parsed or stored the body without validating it. Validate content type and the expected shape at the boundary, treat a mismatch as a failure (retryable or not by policy), keep the raw body in a bounded log for diagnosis, and add a contract test with such a response so the behaviour is pinned."
      },
      {
        "question": "How would you stop one slow vendor from degrading your whole service?",
        "answer": "Isolate it with a bulkhead: a separate concurrency limit or connection pool per vendor, strict timeouts, and a circuit breaker, so only that vendor's calls queue or fail. Move non-essential calls off the request path onto a queue or background job. Then confirm it with a fault-injection test that makes the vendor slow and shows other endpoints stay healthy."
      }
    ],
    "relatedTopics": [
      "retries-and-exponential-backoff",
      "idempotency",
      "rate-limit-handling-phase-4",
      "external-api-sandbox-environments",
      "integration-testing-phase-4"
    ],
    "keywords": [
      "timeout",
      "circuit breaker",
      "bulkhead",
      "fallback",
      "retry storm",
      "jitter",
      "graceful degradation",
      "outbox"
    ]
  },
  {
    "id": "external-api-sandbox-environments",
    "title": "External API sandbox environments",
    "level": "beginner",
    "description": "Phase 4 (Enterprise integration): safe test copies of external APIs where you can try things without real consequences.",
    "explanation": "A **sandbox** is a test version of an API with fake data and fake money. You can build and test freely without charging real cards or emailing real customers.\n\nSandboxes usually have their own base URL and their own credentials. Know their limits: they may be slower, have less data and differ from production in small ways.\n\nKeep sandbox and production settings separate, and make it obvious in logs which one you are talking to.",
    "analogy": "It is like a flight simulator: you can crash as many times as you like and nobody gets hurt.",
    "examples": [
      {
        "title": "Choose the base URL from config",
        "code": "const config = {\n  sandbox: { baseUrl: \"https://sandbox.api.example.com\", key: process.env.SANDBOX_KEY },\n  production: { baseUrl: \"https://api.example.com\", key: process.env.PROD_KEY },\n};\nconst env = process.env.APP_ENV === \"production\" ? \"production\" : \"sandbox\";\nconsole.log(\"using\", env, config[env].baseUrl);",
        "explanation": "Default to the sandbox, so a missing setting can never send test traffic to production."
      }
    ],
    "howItWorks": "Create a sandbox account, get test credentials, and use the provider's test data and special test values (such as test card numbers). Run your integration tests there. Before go-live, do a final check in production with a small, safe, real action.",
    "whyItExists": "Testing against live systems risks real money, real data and real customers.",
    "whenToUse": "Use it for development, automated tests and demos.",
    "whenNotToUse": "Do not assume a passing sandbox means production works. Behaviour and limits can differ, so verify after launch.",
    "commonMistakes": [
      "Mixing sandbox keys and production URLs.",
      "Assuming production behaves exactly like the sandbox.",
      "Testing destructive actions against production because the sandbox lacked the data."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Find a public API with a sandbox and write down its base URL, how to get test credentials and one test value it documents."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a config loader like the example that refuses to start in production without all production variables."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why use a sandbox?",
        "answer": "It lets you build and test without real money, customers or data being affected."
      },
      {
        "question": "What are the risks of relying on a sandbox?",
        "answer": "It may differ from production in data, limits and speed, so some problems appear only after launch."
      }
    ],
    "relatedTopics": [
      "integration-testing-phase-4",
      "credential-management"
    ],
    "keywords": [
      "sandbox",
      "test environment",
      "staging"
    ]
  },
  {
    "id": "mcp-fundamentals",
    "title": "MCP fundamentals",
    "level": "intermediate",
    "description": "Phase 4 (Enterprise integration): the Model Context Protocol, a standard way to connect AI apps to tools and data.",
    "explanation": "The **Model Context Protocol (MCP)** is an open standard for connecting AI applications to external tools and data. Instead of writing a custom integration for every pair of app and system, a system exposes an **MCP server** once and any MCP-capable app can use it.\n\nAn MCP server can offer:\n- **Tools**: actions the model can call, such as \"create_ticket\".\n- **Resources**: data the app can read, such as files or records.\n- **Prompts**: reusable prompt templates.\n\nThe AI app contains an **MCP client** that connects to servers, lists what they offer and calls them.",
    "analogy": "It is like a USB port: one standard plug lets many devices work with many computers.",
    "examples": [],
    "howItWorks": "The client connects to the server (locally over standard input and output, or remotely over HTTP). It asks which tools exist, receives names, descriptions and input schemas, and passes them to the model. When the model asks for a tool, the client calls the server and returns the result. Treat tool results and server descriptions as untrusted input, and apply permission checks.",
    "whyItExists": "Without a standard, every AI app and every system needs its own custom connector.",
    "whenToUse": "Use it when AI apps need access to your systems or customer systems through a common interface.",
    "whenNotToUse": "Do not add it for a single simple call you can make directly with a normal API client, and never expose powerful tools without access controls.",
    "commonMistakes": [
      "Exposing broad tools such as arbitrary SQL with no limits.",
      "Trusting tool descriptions and results from third-party servers as safe.",
      "Giving the server one powerful credential instead of scoped access."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Choose a system you know and list three tools and two resources an MCP server for it could offer."
      },
      {
        "difficulty": "Medium",
        "prompt": "For one of those tools, write its name, a clear description and a JSON Schema for its inputs, and decide what permission it needs."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What problem does MCP solve?",
        "answer": "It standardizes how AI apps connect to tools and data, so one server works with many clients instead of one custom integration per pair."
      },
      {
        "question": "What are the security concerns with MCP?",
        "answer": "Servers may expose powerful actions, and their descriptions and results can contain malicious instructions. Use least-privilege access, approvals for risky actions and treat outputs as untrusted."
      }
    ],
    "relatedTopics": [
      "api-connector-architecture",
      "api-authentication"
    ],
    "keywords": [
      "MCP",
      "tools",
      "resources",
      "AI integration"
    ]
  },
  {
    "id": "api-connector-architecture",
    "title": "API connector architecture",
    "level": "advanced",
    "description": "Phase 4 (Enterprise integration): structuring reusable code that connects your system to an external API.",
    "explanation": "A **connector** is a module that owns all communication with one external system. The rest of your app talks to the connector, never to the external API directly.\n\nA good connector has clear layers:\n- **Client**: HTTP calls, auth, timeouts, retries and rate limits.\n- **Mapper**: converts external data to your internal shape.\n- **Sync logic**: pagination, cursors, scheduling and webhooks.\n- **Interface**: a small set of methods your app uses, such as `listCustomers`.",
    "analogy": "It is like a travel adapter: your devices keep one plug shape, and the adapter handles each country's socket.",
    "examples": [
      {
        "title": "A connector interface hides the vendor",
        "code": "class CrmConnector {\n  constructor(client) {\n    this.client = client;\n  }\n  async listCustomers() {\n    const rows = await this.client.get(\"/contacts\");\n    return rows.map((row) => ({ id: String(row.id), name: row.full_name }));\n  }\n}\nconst fakeClient = { get: async () => [{ id: 1, full_name: \"Ada\" }] };\nconsole.log(await new CrmConnector(fakeClient).listCustomers());",
        "explanation": "The app calls listCustomers and never sees the vendor's field names, and the client can be faked in tests."
      }
    ],
    "howItWorks": "Inject the HTTP client and the credentials so tests can replace them. Keep vendor details inside the connector. Log requests with correlation IDs, and expose health and last-sync status so you can see problems early. When the customer switches vendors, only the connector changes.",
    "whyItExists": "Scattered API calls make code fragile and hard to test. One place per integration keeps changes small.",
    "whenToUse": "Use it for any integration you expect to maintain, reuse across customers or test thoroughly.",
    "whenNotToUse": "Do not build a large framework for a one-off script. A single small function can be enough.",
    "commonMistakes": [
      "Calling the vendor API directly from many places in the app.",
      "Letting vendor field names leak into the rest of the code.",
      "Hard-wiring credentials and the HTTP client so nothing can be tested."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List the methods a connector for a ticketing system should expose to your app, using your own names."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a connector like the example for a made-up API, plus a fake client and a check that it maps fields correctly."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why isolate an external API behind a connector?",
        "answer": "It keeps vendor details in one place, makes the code testable with a fake, and means a vendor change touches only the connector."
      },
      {
        "question": "What belongs inside a connector?",
        "answer": "Auth, HTTP, retries, rate limits, mapping, pagination and sync logic. The app sees only a small interface."
      }
    ],
    "relatedTopics": [
      "data-transformation-and-mapping",
      "credential-management",
      "integration-testing-phase-4"
    ],
    "keywords": [
      "connector",
      "adapter",
      "integration architecture"
    ]
  },
  {
    "id": "credential-management",
    "title": "Credential management",
    "level": "intermediate",
    "description": "Phase 4 (Enterprise integration): storing, using, rotating and revoking customer and API secrets so a leak stays small and recoverable.",
    "explanation": "A **credential** is anything that proves your software may act: API keys, OAuth client secrets, access and refresh tokens, database passwords, signing keys, certificates, SSH keys. An integration is a pile of these. Some are **yours** (the keys you give customers, your own signing keys) and some are **theirs** (the tokens and keys a customer entrusts to you so you can call their systems). Losing a customer's credential can mean a breach of their data and their trust in you, so handling credentials is a core duty, not a side detail.\n\nThink in four stages, the **credential lifecycle**: **issue** (create it, give it the least access needed), **store** (somewhere safe), **use** (without leaking it), and **rotate/revoke** (replace it on a schedule and immediately after a suspected leak). Most incidents happen because one stage was never designed, usually rotation and revocation.\n\n**Where secrets live:**\n- **Never**: source code, Git history (deleting a commit does not undo exposure), chat, tickets, screenshots, container images, front-end bundles.\n- **Acceptable for local dev**: a git-ignored `.env` file with throwaway or low-privilege values.\n- **Production**: a **secret manager** (a service built to store, audit and hand out secrets, such as the cloud providers' managed services or HashiCorp Vault) or environment variables injected at deploy time from one. For secrets you store on behalf of customers, **encrypt at rest** with an **envelope scheme**: a data key encrypts each secret, and a key-encryption key held in a KMS (key management service) encrypts the data keys, so the database alone is useless to a thief.\n\n**Hash or encrypt?** If you only need to *check* a secret (the API keys you issue), store a **hash** (SHA-256 is fine for high-entropy random keys; use a slow password hash such as argon2 or bcrypt for human passwords) and show the key once at creation. If you must *send* the secret to someone else later (a customer's refresh token you replay to their API), you cannot hash it; you must encrypt it and decrypt on use. Show only a short prefix or last four characters in UIs and logs so humans can identify a key without exposing it.\n\n**Least privilege and isolation.** One credential per customer, per environment and per purpose. Production secrets never appear in staging; a leaked staging key then costs nothing. Request the narrowest scopes; prefer read-only keys for read-only jobs. Isolation also limits blast radius when you must rotate: you roll one customer's key, not everyone's.\n\n**Rotation without downtime.** Replacing a secret that is in use breaks things unless both old and new work for a short **overlap window**. The safe sequence: create the new credential, deploy consumers to use it, verify traffic on the new one, then revoke the old. For keys you issue, support two active keys per customer. For keys others issue to you, store the new one under a new version label and switch the pointer. Rotate on a schedule (for example 90 days or less, set by customer policy) and **immediately** when someone with access leaves or a leak is suspected. Short-lived, automatically issued credentials (OAuth tokens, cloud role credentials) beat long-lived static keys because rotation happens by itself.\n\n**What actually goes wrong in production:**\n1. **Committed to Git**: a key lands in a public or even private repo. Assume it is compromised the moment it is pushed: revoke and rotate first, clean history second. Prevent with a pre-commit or CI secret scanner and by keeping secrets out of the repo entirely.\n2. **Leaked through logs and errors**: a debug dump of a request object, an exception that includes a URL with `?api_key=`, or an analytics event captures secrets. Redact known keys and header names at the logging layer, avoid secrets in URLs, and never log full config objects.\n3. **Rotation outage**: the vendor rotates or you do, one consumer still holds the old value, and the sync fails at 3am. Use overlap windows, a per-credential owner, and an inventory of where each is used. Alert on authentication failures per credential.\n4. **Shared or over-privileged credential**: one admin key shared across customers means one leak exposes everyone, and you cannot tell whose job caused an action. Issue per-customer, per-environment, least-privilege credentials and keep audit logs of who used what.\n5. **Departed or reassigned person keeps access**: the engineer who set up the integration used a personal token. Use service accounts owned by the team, and revoke on offboarding.\n6. **Secret zero**: how does the app get the secret manager's own credential? Use platform identity (cloud workload roles, Kubernetes service accounts) rather than another static secret.",
    "analogy": "It is like a building's key system: each tenant gets their own key, copies are logged, locks are re-keyed when someone leaves, and the master key lives in a safe that opens only with two people.",
    "examples": [
      {
        "title": "Load required secrets and keep them out of logs",
        "code": "function requireSecrets(env, names) {\n  const missing = names.filter((name) => !env[name]);\n  if (missing.length) throw new Error(\"missing secrets: \" + missing.join(\", \"));\n  return Object.fromEntries(names.map((name) => [name, env[name]]));\n}\n\nclass Secret {\n  #value;\n  constructor(value) {\n    this.#value = value;\n  }\n  reveal() {\n    return this.#value;\n  }\n  toString() {\n    return \"[redacted]\";\n  }\n  toJSON() {\n    return \"[redacted]\";\n  }\n  [Symbol.for(\"nodejs.util.inspect.custom\")]() {\n    return \"Secret([redacted])\";\n  }\n}\n\nconst names = [\"CRM_CLIENT_ID\", \"CRM_CLIENT_SECRET\"];\nconst env = { CRM_CLIENT_ID: \"app-123\", CRM_CLIENT_SECRET: \"s3cr3t-value\" };\nconst values = requireSecrets(env, names);\nconst config = { clientId: values.CRM_CLIENT_ID, clientSecret: new Secret(values.CRM_CLIENT_SECRET) };\n\nconsole.log(config);\nconsole.log(JSON.stringify(config));\nconsole.log(\"connecting with \" + config.clientSecret);\nconsole.log(\"header uses real value:\", config.clientSecret.reveal().length, \"chars\");\n\ntry {\n  requireSecrets({ CRM_CLIENT_ID: \"app-123\" }, names);\n} catch (error) {\n  console.log(\"startup failed fast:\", error.message);\n}",
        "explanation": "Two habits in one file. Fail at startup with a clear message listing which secret names are missing (names only, never values), and wrap the secret in an object that prints as redacted through `console.log`, `JSON.stringify` and string concatenation, so an accidental log line cannot leak it. Only `reveal()` returns the real value, at the single place it is needed (building the request).",
        "walkthrough": [
          {
            "code": "const missing = names.filter((name) => !env[name]);",
            "explanation": "Validate at the edge, at process start. A missing secret found at 3am inside a job is far more expensive than a deploy that refuses to start."
          },
          {
            "code": "#value;",
            "explanation": "A private class field is not enumerable and not reachable from outside, so spreading or iterating the object cannot copy the secret by accident."
          },
          {
            "code": "toJSON() { return \"[redacted]\"; }",
            "explanation": "JSON.stringify calls toJSON, so structured loggers and error reporters that serialise config objects see the placeholder."
          },
          {
            "code": "[Symbol.for(\"nodejs.util.inspect.custom\")]()",
            "explanation": "This hook controls how Node's console.log and util.inspect print the object."
          },
          {
            "code": "config.clientSecret.reveal()",
            "explanation": "The real value is exposed only by an explicit call, which makes every use easy to find in code review."
          }
        ]
      },
      {
        "title": "Two active keys per customer for zero-downtime rotation (Python)",
        "language": "python",
        "code": "import hashlib\nimport hmac\nimport secrets\n\n\ndef digest(key):\n    return hashlib.sha256(key.encode()).hexdigest()\n\n\nclass CustomerKeys:\n    def __init__(self):\n        self.digests = {}\n\n    def issue(self, label):\n        key = \"zk_\" + secrets.token_urlsafe(24)\n        self.digests[label] = digest(key)\n        return key\n\n    def revoke(self, label):\n        self.digests.pop(label, None)\n\n    def check(self, key):\n        candidate = digest(key)\n        matched = None\n        for label, stored in self.digests.items():\n            if hmac.compare_digest(stored, candidate):\n                matched = label\n        return matched\n\n\nring = CustomerKeys()\nold_key = ring.issue(\"2026-01\")\nnew_key = ring.issue(\"2026-02\")\nprint(\"overlap window:\", ring.check(old_key), ring.check(new_key))\nring.revoke(\"2026-01\")\nprint(\"after revoke:\", ring.check(old_key), ring.check(new_key))\nprint(\"unknown key:\", ring.check(\"zk_guess\"))",
        "explanation": "For keys you issue, store only a SHA-256 digest (random 24-byte keys have enough entropy that a fast hash is fine; passwords would need argon2 or bcrypt). Both keys work during the overlap, so the customer can deploy the new key at their own pace, then you revoke the old one. `compare_digest` avoids timing leaks, and the loop does not stop at the first match for the same reason. Real systems also store a visible key prefix and created/last-used timestamps for auditing."
      },
      {
        "title": "Redact secrets from structured logs, including nested objects",
        "code": "const SENSITIVE_KEY = /pass(word)?|secret|token|authorization|api[-_]?key|cookie/i;\nconst BEARER = /Bearer +[A-Za-z0-9._~+/=-]+/g;\n\nfunction redact(value, depth = 0) {\n  if (depth > 6) return \"[too deep]\";\n  if (typeof value === \"string\") return value.replace(BEARER, \"Bearer [redacted]\");\n  if (Array.isArray(value)) return value.map((item) => redact(item, depth + 1));\n  if (value && typeof value === \"object\") {\n    return Object.fromEntries(\n      Object.entries(value).map(([key, item]) => [\n        key,\n        SENSITIVE_KEY.test(key) ? \"[redacted]\" : redact(item, depth + 1),\n      ])\n    );\n  }\n  return value;\n}\n\nconst failedRequest = {\n  url: \"https://api.vendor.example/v1/contacts\",\n  headers: { Authorization: \"Bearer eyJhbGciOiJIUzI1NiJ9.abc.def\", Accept: \"application/json\" },\n  body: { client_id: \"app-123\", client_secret: \"s3cr3t-value\", page: 2 },\n  error: \"401 from upstream while sending Bearer abc.def.ghi to vendor\",\n  attempts: [{ n: 1, apiKey: \"zk_live_999\" }],\n};\nconsole.log(JSON.stringify(redact(failedRequest), null, 2));",
        "explanation": "Failure case: a failed upstream call is exactly when engineers log everything. This redactor masks values under sensitive key names at any depth and scrubs bearer tokens that appear inside free text, such as error messages. Limits: it only knows the key names and patterns you list, so it is a safety net, not a substitute for never passing secrets into log calls, and it will not catch a secret embedded in an arbitrary string. Pair it with a CI secret scanner."
      }
    ],
    "howItWorks": "**Storing a customer's credential, end to end:**\n1. The customer pastes a key or completes an OAuth flow; the value arrives over HTTPS and is never written to logs.\n2. Your service generates a random **data key**, encrypts the secret with it (an authenticated cipher such as AES-GCM), and asks the **KMS** to encrypt the data key with a master key that never leaves the KMS.\n3. The database stores `ciphertext + encrypted data key + key version`, tagged with the customer id and environment.\n4. At use time, a worker with permission to call the KMS decrypts the data key, decrypts the secret in memory, makes the API call, and discards the plaintext. Every decrypt is an auditable KMS event.\n\n**Delivering secrets to your own services:** inject them at runtime from the secret manager using the platform's workload identity, so the deploy artifact (image, repo, CI config) contains references like `secret://crm/prod/client-secret`, never values. Prefer fetching at startup and on a refresh interval, so rotation reaches running processes without a redeploy.\n\n**Rotating:** keep a **version** on each credential. Add version N+1, switch consumers (deployment or pointer flip), watch authentication errors per version, then disable version N after the overlap. For automated rotation, a scheduled job creates the new credential at the vendor, writes it to the manager, and runs a health check before retiring the old one; if the check fails it rolls back by leaving the old one active.\n\n**Detecting problems:** inventory every credential with an owner, scope, environment, created date and last-used time. Alert on credentials unused for a long time (candidates for deletion), on credentials past their rotation age, and on bursts of auth failures. Run a secret scanner in CI and as a pre-commit hook so mistakes are caught before they leave a laptop.",
    "diagram": "   Customer pastes key                    Your services\n          |                                   |\n          v  HTTPS, no logging                |\n   +---------------+   data key   +-------+   |\n   |  API server   |------------->|  KMS  |   |\n   | encrypt (AES) |<-- wrapped --|(master|   |\n   +-------+-------+     key      |  key) |   |\n           |                      +-------+   |\n           v  ciphertext + wrapped key + ver  |\n   +---------------+                          |\n   |   database    |   (useless without KMS)  |\n   +-------+-------+                          |\n           |  worker needs to call vendor     |\n           v                                  v\n   fetch row -> KMS decrypt -> call API -> drop plaintext\n                    |\n                    +--> audit log: who, which credential, when",
    "whyItExists": "Integration work concentrates other people's keys in your systems. A single leaked, shared or never-rotated credential can turn a small bug into a customer data breach, a contract termination or a legal event. The practices exist to make a leak inevitable-but-survivable: small blast radius, quick detection, fast replacement.\n\nThey also remove human fragility. Secrets pasted in chat or tickets, or known only to one engineer, break when that person is on holiday or leaves. Managed storage, ownership and rotation make access repeatable and auditable instead of tribal.",
    "whenToUse": "Apply a proper credential process from the first integration, even a pilot, because pilots become production and old keys never die. Use a secret manager and per-customer, per-environment credentials as soon as you hold any customer's key; use envelope encryption when you store third-party tokens in your own database; use short-lived credentials (OAuth, cloud roles) wherever the platform offers them.\n\nTighten further for regulated customers: customer-managed keys, audit exports, rotation evidence, and approval for who can read production secrets.",
    "whenNotToUse": "Do not build your own secret store or invent your own encryption scheme; use a managed service and vetted libraries. Do not over-engineer for throwaway local prototypes: a git-ignored `.env` with a sandbox key is fine, provided it is never promoted to production. Do not rotate so aggressively by hand that engineers start working around the process; automate rotation or choose short-lived tokens instead.\n\nIf a credential never needs to be read back (you only verify it), hash it rather than building decryptable storage.",
    "commonMistakes": [
      "Committing `.env` files or keys to Git and assuming a later delete fixes it; once pushed, treat it as leaked and rotate.",
      "Using one shared admin credential for all customers or environments, so one leak is total and nothing is attributable.",
      "Logging whole request, header or config objects during debugging, which copies secrets into log storage that many people can read.",
      "Putting secrets in URLs or query strings, where proxies, browser history and server logs record them.",
      "Rotating by replacing the value in place with no overlap window, so any consumer still using the old one fails immediately.",
      "Storing a customer's refresh token or password in plaintext, or reversibly 'encoded' with base64, in the database.",
      "Sharing secrets over chat, email or tickets, or using a departed engineer's personal token for a production integration."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List ten secrets an integration with a CRM might involve. For each, classify: who owns it (you or the customer), whether you must hash or encrypt it, where it should live in production, and how it would be rotated."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement `CredentialVault` in Python or Node with `put(customerId, env, name, secret)` and `get(...)`, encrypting values with an authenticated cipher from the standard library or `crypto`, a key version field, and a `rotateKey(newKey)` method that re-encrypts everything. Show decrypt works after rotation."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: harden a small sync script that currently reads `API_KEY` from a committed file. Move to env-injected secrets with fail-fast validation, add the redact function to its logger, add a pre-commit scan for patterns like `zk_` and `Bearer `, and add a `.env.example` with fake values."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: leak a fake key into a log line, a URL and a Git commit in a scratch repo. Detect each with your redactor and a scanner, then run the full response drill: revoke, issue a new key with overlap, redeploy, verify, purge history, and write down how long each step took and what you missed."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the credential runbook for a customer deployment: inventory table (name, owner, scope, environment, rotation period, last rotated), storage design, rotation procedure with the overlap window, leak-response steps with timings, offboarding checklist, and the audit evidence you can export for the customer's security review."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Where should secrets live, and where must they never live?",
        "answer": "In production they belong in a secret manager or are injected at runtime from one, accessed through the workload's identity. They must never be in source code, Git history, container images, front-end bundles, chat or tickets. Local development can use a git-ignored `.env` with low-privilege values, never promoted to production."
      },
      {
        "question": "Should you hash or encrypt stored credentials?",
        "answer": "Hash when you only need to verify a secret, such as API keys you issue or user passwords (using a slow hash for passwords). Encrypt when you must retrieve the original to use it, such as a customer's OAuth refresh token you replay to their API. In both cases show the value only once at creation and display a short prefix afterwards."
      },
      {
        "question": "How do you rotate a credential with zero downtime?",
        "answer": "Create the new credential, make both valid for an overlap window, move all consumers to the new one, verify that traffic and authentication errors look healthy, then revoke the old one. For issued keys that means two active keys per customer; for vendor-issued keys it means versioned storage and a pointer switch. Automate it so rotation is routine."
      },
      {
        "question": "You find an API key committed to a repo. What do you do, in order?",
        "answer": "Revoke or rotate the key immediately, because it is already compromised once pushed, then check the vendor's access logs for use during the exposure window. After that remove it from history if appropriate, notify affected customers per policy, and add scanning to prevent repeats. Cleaning history first, or skipping the log review, are the typical mistakes."
      },
      {
        "question": "A customer asks how you protect the tokens you store for them. What do you say?",
        "answer": "Per-customer credentials encrypted at rest with envelope encryption and a KMS-held master key, access limited to the worker role that needs it, every decrypt audited, secrets redacted from logs, least-privilege scopes, rotation and a documented revocation process. I would also describe how they disconnect the integration and how fast we can purge their data."
      },
      {
        "question": "What is 'secret zero' and how do you handle it?",
        "answer": "It is the bootstrap problem: the credential needed to fetch other credentials. Avoid another static secret by using platform identity, such as cloud workload roles, Kubernetes service accounts or instance profiles, so the secret manager trusts the environment itself. Where a static bootstrap credential is unavoidable, scope it to read only its own secrets and monitor its use."
      },
      {
        "question": "How would you limit the blast radius if one customer's credential leaks?",
        "answer": "By issuing separate credentials per customer, environment and purpose, with least-privilege scopes, so a leak affects one tenant and one capability. Add per-credential audit logs and rate or anomaly alerts so use from an unexpected place is detected. Then revocation is a single targeted action rather than a company-wide rotation."
      },
      {
        "question": "Why prefer short-lived tokens over long-lived API keys when the vendor allows both?",
        "answer": "A short-lived token limits how long a leak is useful and rotation happens automatically, removing a manual process that often fails. The cost is more moving parts: a refresh flow, token storage and failure handling for expiry. For sensitive access I accept that complexity; for a low-risk read-only integration a scoped, rotated API key can be reasonable."
      }
    ],
    "relatedTopics": [
      "api-keys",
      "oauth-2-0",
      "api-authentication",
      "api-connector-architecture",
      "jwt-and-refresh-tokens"
    ],
    "keywords": [
      "secrets",
      "secret manager",
      "kms",
      "key rotation",
      "envelope encryption",
      "least privilege",
      "redaction",
      "revocation"
    ]
  },
  {
    "id": "integration-testing-phase-4",
    "title": "Integration testing",
    "level": "intermediate",
    "description": "Phase 4 (Enterprise integration): proving your code works with the external systems it connects to, including when they fail, with fakes, contract checks and sandbox runs.",
    "explanation": "An **integration test** checks that your code works correctly *together with* something it does not own: a vendor's HTTP API, a database, a queue, a customer's system. A **unit test** answers 'is my function right given these inputs?'. An integration test answers 'do the real request I send and the real response I receive actually fit together?'. Most integration bugs live exactly on that seam: a field renamed, a null where a string was promised, a header you forgot, a pagination cursor you misread, an auth token that expires after an hour. Unit tests with hand-written mocks can pass for years while the real API has quietly changed.\n\nThere are four main techniques, and a good suite mixes them because each trades realism against speed and control:\n- **Fakes / mock servers**: a small local HTTP server (or an interception library) that plays the vendor and returns scripted responses. Fast, free, deterministic, and the only practical way to test failures such as timeouts and 503s on demand.\n- **Sandbox tests**: calls to the vendor's own test environment. Realistic, but slow, rate-limited, sometimes flaky, and the sandbox may behave differently from production.\n- **Contract tests**: checks that the *shape* of a response (fields, types, optionality) still matches what your code expects, run against recorded samples and, periodically, against the live sandbox. They catch drift.\n- **End-to-end smoke tests**: a handful of tests through the whole path (your API, your queue, the vendor sandbox) to prove the wiring and credentials work.\n\nThe **test pyramid** logic applies: many fast unit tests, a solid layer of fake-server integration tests (where most of your failure-scenario tests live), a thin layer of sandbox and contract checks, and very few full end-to-end runs. Pushing everything to the sandbox makes the suite slow and flaky, so people stop running it. Mocking everything makes it fast and worthless, because the mocks only encode what you *believed* the API did.\n\nThe key discipline is to **test through the same code path production uses**: your real HTTP client, real serialisation, real retry and timeout settings, pointed at a different base URL. Make the base URL and credentials configuration, not constants. If your tests mock at the level of your own function (`getContact = jest.fn()`), you've tested nothing about HTTP, headers, status handling or parsing. A local server that speaks real HTTP exercises all of it.\n\n**Recorded fixtures** (sometimes called cassettes) capture real responses once and replay them. They are excellent for realism: a real payload with all its odd nulls and extra fields beats one you imagined. Their weakness is **staleness**: the recording is a photograph, and the API keeps moving. Pair fixtures with a scheduled contract check against the live sandbox that fails loudly when reality and the fixture diverge, and scrub secrets and personal data from anything you record or commit.\n\n**Failure tests** are where integration testing earns its keep, because failures are the things you can't safely provoke in a real vendor. With a scriptable fake you can test: a response slower than your timeout; a 429 with `Retry-After`; 503 then success (does retry work, and exactly once?); 500 on every call (does the breaker open, and does the fallback engage?); a 200 with malformed JSON or an HTML page; a missing or null required field; a 401 mid-run after a token expires (does it refresh once, not loop?); and a connection closed halfway through the body. Each is a short test, and each is a production incident you've prevented.\n\n**What actually goes wrong in production** when integration testing is weak:\n1. **The mock that drifted.** The vendor renamed `full_name` to `name`; your mocks still return the old field, so tests are green while production stores empty names. Fix: contract checks against the live sandbox on a schedule, shared sample payloads, and alerting on shape mismatch at runtime.\n2. **The happy-path-only suite.** Everything passes, then the first 429 sends the connector into a hot retry loop and the vendor blocks your key. Fix: a required failure-scenario table (timeout, 429, 5xx, malformed, 401) with a test for every cell, per vendor.\n3. **The flaky sandbox.** The sandbox is down or slow twice a week, CI turns red for reasons unrelated to the change, and the team starts ignoring red. Fix: keep sandbox tests in a separate job that does not block merges, retry them sparingly, and run the deterministic fake-based tests as the merge gate.\n4. **The test that pollutes or leaks.** A sandbox test creates 5,000 contacts nobody cleans up, collides with a colleague's run, or worse, runs against production credentials. Fix: unique, prefixed test data, cleanup in a `finally` or teardown, separate credentials with sandbox-only scope, and a hard guard that refuses to run if the base URL is not on an allow-list.\n5. **The time bomb.** Tests that depend on today's date, a token that expires, or real sleeps start failing at midnight or on a slow CI runner. Fix: inject the clock, use fake timers or short configurable timeouts, and avoid asserting on wall-clock durations tighter than the machine can guarantee.\n\nAs a forward deployed engineer you have an extra job: tests are part of what you **hand over**. The customer's team will change the connector after you leave. A suite they can run with one command, that needs no secret to pass its core tests, and that documents each vendor behaviour you discovered, is worth more than the clever code. Write the failure tests as living documentation of 'what this integration does when X goes wrong'.",
    "analogy": "It is a dress rehearsal with the full cast and a stagehand who sometimes drops the curtain on purpose. Practising each part alone tells you nothing about the handoffs, and you only learn what happens when things go wrong if you make them go wrong in rehearsal.",
    "examples": [
      {
        "title": "A fake vendor server and three integration tests (runs offline)",
        "code": "import http from \"node:http\";\nimport assert from \"node:assert/strict\";\n\nfunction startFakeVendor(script) {\n  const seen = [];\n  const server = http.createServer((req, res) => {\n    seen.push({ url: req.url, auth: req.headers.authorization });\n    const step = script[Math.min(seen.length, script.length) - 1];\n    res.writeHead(step.status, { \"Content-Type\": \"application/json\" });\n    res.end(JSON.stringify(step.body));\n  });\n  return new Promise((resolve) =>\n    server.listen(0, () => resolve({ server, seen, url: \"http://localhost:\" + server.address().port }))\n  );\n}\nasync function getContact(baseUrl, id, token) {\n  for (let attempt = 1; attempt <= 3; attempt++) {\n    const res = await fetch(baseUrl + \"/contacts/\" + id, { headers: { Authorization: \"Bearer \" + token } });\n    if (res.status === 503) continue;\n    if (!res.ok) throw new Error(\"vendor returned \" + res.status);\n    const body = await res.json();\n    return { id: body.id, name: body.full_name };\n  }\n  throw new Error(\"vendor unavailable\");\n}\nconst happy = await startFakeVendor([{ status: 200, body: { id: \"c1\", full_name: \"Ada\" } }]);\nassert.deepEqual(await getContact(happy.url, \"c1\", \"t0k\"), { id: \"c1\", name: \"Ada\" });\nassert.deepEqual(happy.seen[0], { url: \"/contacts/c1\", auth: \"Bearer t0k\" });\n\nconst flaky = await startFakeVendor([{ status: 503, body: {} }, { status: 200, body: { id: \"c2\", full_name: \"Grace\" } }]);\nassert.equal((await getContact(flaky.url, \"c2\", \"t0k\")).name, \"Grace\");\nassert.equal(flaky.seen.length, 2);\n\nconst denied = await startFakeVendor([{ status: 401, body: {} }]);\nawait assert.rejects(getContact(denied.url, \"c3\", \"bad\"), /vendor returned 401/);\nassert.equal(denied.seen.length, 1);\n\nconsole.log(\"all 3 integration tests passed\");\nfor (const f of [happy, flaky, denied]) f.server.close();",
        "explanation": "startFakeVendor spins up a real local HTTP server that replays a script of responses and records what it received. The tests drive the real connector function over real HTTP: the happy path also asserts the request that went out (path and bearer token), the flaky case proves a 503 is retried and then succeeds with exactly two calls, and the 401 case proves a bad credential is not retried. Needs Node 18+ for global fetch.",
        "walkthrough": [
          {
            "code": "const step = script[Math.min(seen.length, script.length) - 1];",
            "explanation": "The fake plays the next scripted response and repeats the last one when the script runs out. A test chooses its own sequence of vendor behaviour."
          },
          {
            "code": "seen.push({ url: req.url, auth: req.headers.authorization });",
            "explanation": "The fake records every request. That lets tests assert what your code sent, not just what it returned."
          },
          {
            "code": "server.listen(0, ...)",
            "explanation": "Port 0 asks the OS for a free port, so tests never collide with each other or with a real service."
          },
          {
            "code": "assert.deepEqual(await getContact(happy.url, \"c1\", \"t0k\"), { id: \"c1\", name: \"Ada\" });",
            "explanation": "The connector is pointed at the fake through its base URL parameter and the vendor's full_name field is mapped to your name field."
          },
          {
            "code": "assert.equal(flaky.seen.length, 2);",
            "explanation": "Counting calls proves retry behaviour precisely: one failure plus one success is two requests, not three and not one."
          },
          {
            "code": "await assert.rejects(getContact(denied.url, \"c3\", \"bad\"), /vendor returned 401/);",
            "explanation": "A failure test: a 401 must raise a clear error and must not be retried, which the call count on the next line confirms."
          }
        ]
      },
      {
        "title": "A contract check that catches API drift (runs offline)",
        "code": "import assert from \"node:assert/strict\";\n\nconst contactContract = {\n  id: \"string\",\n  full_name: \"string\",\n  email: \"string?\",\n  created_at: \"string\",\n};\n\nfunction checkContract(contract, payload) {\n  const problems = [];\n  for (const [field, spec] of Object.entries(contract)) {\n    const optional = spec.endsWith(\"?\");\n    const type = optional ? spec.slice(0, -1) : spec;\n    if (!(field in payload) || payload[field] === null) {\n      if (!optional) problems.push(\"missing required field: \" + field);\n    } else if (typeof payload[field] !== type) {\n      problems.push(field + \" expected \" + type + \", got \" + typeof payload[field]);\n    }\n  }\n  return problems;\n}\n\nconst recordedSample = { id: \"c1\", full_name: \"Ada\", email: null, created_at: \"2026-01-02T03:04:05Z\" };\nassert.deepEqual(checkContract(contactContract, recordedSample), []);\n\nconst liveToday = { id: \"c1\", name: \"Ada\", email: \"a@example.com\", created_at: 1767323045 };\nconst problems = checkContract(contactContract, liveToday);\nconsole.log(problems);\nassert.equal(problems.length, 2);\nconsole.log(\"contract check caught the drift\");",
        "explanation": "The contract lists the fields your code depends on, their types and which are optional. The recorded sample passes, even with a null optional email. The 'live today' payload has renamed full_name to name and changed created_at to a number, and the check reports both problems. In practice you would run this against a recorded sample in the normal suite and against the vendor sandbox in a scheduled job; libraries like JSON Schema validators do the same with more features."
      },
      {
        "title": "Failure-scenario tests: 500, maintenance page and timeout (Python unittest)",
        "language": "python",
        "code": "import json, threading, time, unittest, urllib.error, urllib.request\nfrom http.server import BaseHTTPRequestHandler, HTTPServer\n\ndef start_vendor(status, body, delay=0):\n    class Handler(BaseHTTPRequestHandler):\n        def do_GET(self):\n            time.sleep(delay)\n            self.send_response(status)\n            self.end_headers()\n            self.wfile.write(body)\n\n    server = HTTPServer((\"127.0.0.1\", 0), Handler)\n    threading.Thread(target=server.serve_forever, daemon=True).start()\n    return server\n\ndef fetch_total(base, timeout=0.3):\n    try:\n        with urllib.request.urlopen(base + \"/orders/1\", timeout=timeout) as resp:\n            return json.loads(resp.read())[\"total\"]\n    except urllib.error.HTTPError as err:\n        err.close()\n        raise RuntimeError(f\"vendor error {err.code}\") from err\n    except (TimeoutError, urllib.error.URLError) as err:\n        raise RuntimeError(\"vendor unreachable or too slow\") from err\n    except (json.JSONDecodeError, KeyError) as err:\n        raise RuntimeError(\"vendor response malformed\") from err\n\nclass FailureScenarios(unittest.TestCase):\n    def expect(self, message, status, body, delay=0):\n        server = start_vendor(status, body, delay)\n        self.addCleanup(server.server_close)\n        self.addCleanup(server.shutdown)\n        with self.assertRaisesRegex(RuntimeError, message):\n            fetch_total(f\"http://127.0.0.1:{server.server_port}\")\n\n    def test_500(self):\n        self.expect(\"vendor error 500\", 500, b\"{}\")\n\n    def test_html_maintenance_page(self):\n        self.expect(\"malformed\", 200, b\"<html>maintenance</html>\")\n\n    def test_timeout(self):\n        self.expect(\"too slow\", 200, b\"{}\", delay=1.0)\nunittest.main(verbosity=2)",
        "explanation": "A scriptable fake returns a configurable status, body and delay. The three tests prove that a 500 becomes a clear 'vendor error 500', that an HTML maintenance page with status 200 becomes 'malformed' instead of crashing the parser, and that a slow vendor produces 'too slow' within the 0.3 s timeout rather than hanging. Each failure is converted into one typed, user-safe error at the boundary. Uses only the standard library and takes about two seconds because of the deliberate one-second delay."
      }
    ],
    "howItWorks": "A sound strategy has layers with different jobs. **Layer 1, merge gate (fast, deterministic):** unit tests plus fake-server integration tests, including every failure scenario. No network, no secrets, finishes in seconds to a couple of minutes. **Layer 2, contract checks:** recorded fixtures validated against your expected shape in the gate, and the same checks run against the live sandbox on a schedule (nightly, or before a release). **Layer 3, sandbox smoke tests:** a few real calls that prove credentials, scopes, URLs and the happy path work end to end, run on demand and before go-live.\n\nTo make code testable, **inject the seams**: base URL, credentials, clock, sleep and random source come from configuration or parameters. A function that hard-codes `https://api.vendor.com`, calls `Date.now()` and `sleep(2000)` directly can only be tested slowly and against the real thing. A function that accepts them can be tested in milliseconds with a local fake.\n\n**Test data hygiene** matters against shared sandboxes: prefix everything you create with a recognisable run id, remove it in teardown even when the test fails, never reuse records another test might mutate, and keep production and sandbox credentials in separate stores with a guard that aborts if a test is configured with a production URL. Treat recorded fixtures as code: review them, scrub tokens, emails and personal data, and re-record on a schedule.\n\nWire it into **CI** so schema changes surface early: gate merges on the deterministic layer; run the live layer as a scheduled job that opens an alert, not a blocked pull request; and keep a short test report that records which vendor behaviours are covered.",
    "diagram": "  your code (real HTTP client, retries, parsing)\n        |  base URL comes from config\n        v\n  +------------------+------------------+------------------+\n  | FAKE SERVER      | RECORDED         | VENDOR SANDBOX   |\n  | scripted: 200,   | FIXTURES         | real, but slow,  |\n  | 429, 503, hang,  | real payloads    | shared, may      |\n  | garbage body     | replayed         | differ from prod |\n  +--------+---------+--------+---------+--------+---------+\n           |                  |                  |\n     merge gate         merge gate         scheduled and\n     (every PR)         shape asserted     pre-release runs\n     fast, no secrets                      contract + smoke\n           |                  |                  |\n           +------------------+------------------+\n                              v\n     CI report: failure matrix covered, drift found -> alert",
    "whyItExists": "Integration code is mostly glue, and glue fails at its joints. The vendor's documentation, its sandbox and its production behaviour are three different things, and your assumptions are a fourth. Unit tests can't see any of those mismatches because they test your code against your assumptions.\n\nFailure behaviour is also something you can only test deliberately: you can't ask a real vendor to time out on demand, and you don't want to discover your retry logic in the middle of their outage. Integration tests with scriptable fakes are the only safe place to rehearse the bad day, and they leave the customer's team with an executable description of how the system behaves.",
    "whenToUse": "For every integration, from the first connector: at least a fake-server test for the happy path and for each failure class (timeout, 429, 5xx, malformed body, auth failure). Add contract checks when the vendor's API changes without much notice or when several people consume the same endpoints. Run sandbox smoke tests before go-live, after credential or scope changes, and after any change to connector code. Re-run the whole layered suite when you hand the integration over, so the customer inherits a known-good baseline.",
    "whenNotToUse": "Don't run load or destructive tests against a vendor's production or against real customer data, and don't point a test suite at a sandbox you share with other teams without data isolation. Don't use the live sandbox as your merge gate: its flakiness will teach people to ignore red builds, so use fakes for the gate. Don't write integration tests for pure logic with no I/O (a date parser, a field mapper); a unit test is faster and clearer. And don't treat mocks of your own functions as integration tests: if no real HTTP request is made, you have a unit test with extra steps.",
    "commonMistakes": [
      "Testing only the happy path, so the first timeout, 429 or malformed response in production is also the first time that code runs.",
      "Mocking at the level of your own function instead of at the HTTP boundary, which skips serialisation, headers, status handling and parsing entirely.",
      "Using hand-written fixtures that were never compared with a real response, so tests encode your guess about the API rather than its behaviour.",
      "Letting recorded fixtures go stale with no live contract check, so the suite stays green while the vendor's API drifts.",
      "Making the sandbox a required merge gate, then tolerating a permanently red or flaky build until nobody trusts it.",
      "Leaving test data behind in shared sandboxes, or running against production credentials by accident because the base URL was hard-coded.",
      "Asserting on real time (sleep 2 seconds, expect it took under 2.1) instead of injecting a clock, which fails randomly on slow CI machines."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For each bug, say which test type would catch it best (unit, fake-server integration, contract, sandbox smoke): vendor renamed a field; retry loop never stops on 429; wrong bearer prefix in the Authorization header; date-format helper off by one day; sandbox credentials expired."
      },
      {
        "difficulty": "Medium",
        "prompt": "Take the fake-vendor example and add two scenarios: a 429 with a Retry-After header that your connector must honour (inject the sleep and assert the wait), and a 200 response with a body that is not valid JSON that must raise a clear error. Show both tests failing first against a naive connector, then passing."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a small 'invoice sync' connector that reads invoices from a pretend accounting API with pagination. Write a fake server that serves three pages, a contract file of the fields you rely on, and tests for the full-sync happy path, a page-two 503 that must be retried without duplicating page one, and an expired token that triggers exactly one refresh."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: build a fault-injecting proxy or fake that can add latency, drop connections mid-body, return truncated JSON, duplicate responses, and return 200 with an HTML error page. Run your connector through each fault. For every scenario record the observed behaviour, whether data was lost or duplicated, and whether a metric or log line would have alerted someone. Fix the worst two gaps and keep the tests."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the integration test plan and handover README for a connector: the test layers and what each proves, the failure-scenario matrix with a checkbox per vendor behaviour, how to run each layer (commands, required secrets, which need none), the sandbox data and cleanup rules, how to re-record fixtures safely, and what a red result means for each job."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between a unit test and an integration test for an API connector?",
        "answer": "A unit test checks your logic in isolation against inputs you supply, so it can only prove the code matches your assumptions. An integration test sends real requests over HTTP to a fake or sandbox and checks the whole path including headers, serialisation, status handling and parsing. The seam between you and the vendor is where connector bugs live, so the connector needs the second kind."
      },
      {
        "question": "Why not just mock the vendor client in all tests?",
        "answer": "Mocking your own wrapper function skips everything that can actually break: URL building, auth headers, retries, timeouts, parsing and error mapping. It also freezes your beliefs about the API into the tests. I'd mock at the HTTP boundary with a local fake server so the real client code runs, and keep unit-level mocks for logic that has no I/O."
      },
      {
        "question": "How do you test timeouts and retries without making the suite slow?",
        "answer": "Make timeouts, sleep and the clock injectable, then use tiny timeouts (a few hundred milliseconds) or a fake clock in tests. A fake server can hang or delay on command. Assert on the number of attempts and the computed waits rather than measuring real elapsed time, which avoids flaky timing assertions."
      },
      {
        "question": "What is a contract test and how is it different from just using a sandbox?",
        "answer": "A contract test asserts the structure your code depends on (fields, types, nullability) against a sample, and it can run offline against recorded payloads and, on a schedule, against the live API. A sandbox smoke test checks that real calls work. The contract check is narrow and fast and detects drift precisely, while sandbox runs are broad and slower, so I use both for different jobs."
      },
      {
        "question": "Your sandbox tests fail intermittently. What do you do?",
        "answer": "First separate vendor flakiness from my bugs by checking the failure reasons in logs. Then move the sandbox tests out of the merge gate into a scheduled or on-demand job, make the deterministic fake-based tests the gate, add limited retries only for clearly network-level errors, and track the failure rate. If the sandbox is unreliable enough, I raise it with the vendor and keep fixtures as the main safety net."
      },
      {
        "question": "How do you keep recorded fixtures trustworthy?",
        "answer": "Scrub secrets and personal data before committing, record from a sandbox rather than production where possible, store the date and API version with each fixture, and schedule a job that diffs the live response shape against the recording and alerts on mismatch. Fixtures that nobody ever compares with reality become comforting fiction."
      },
      {
        "question": "A customer wants you to test against their production system because the sandbox is useless. How do you respond?",
        "answer": "I'd first understand what the sandbox lacks and try to close the gap with richer fakes and recorded real payloads. If production access is unavoidable, I'd limit it to read-only calls with a scoped credential, use clearly tagged non-destructive operations, get written approval and a time window, avoid real customer data in logs, and have a rollback plan. I would never run load tests or writes there without explicit sign-off."
      },
      {
        "question": "What would you hand over to the customer so they can maintain the integration tests after you leave?",
        "answer": "A single documented command to run the deterministic suite with no secrets, a separate documented command for live checks with the secrets they need, the failure-scenario matrix showing which vendor behaviours are covered, instructions to re-record fixtures and clean sandbox data, and a note on what each failing job means. The tests should read as documentation of how the integration behaves."
      }
    ],
    "relatedTopics": [
      "external-api-sandbox-environments",
      "third-party-api-failure-handling",
      "api-connector-architecture",
      "credential-management",
      "retries-and-exponential-backoff"
    ],
    "keywords": [
      "integration test",
      "mock server",
      "contract test",
      "fixtures",
      "sandbox",
      "fault injection",
      "failure scenarios"
    ]
  }
];
