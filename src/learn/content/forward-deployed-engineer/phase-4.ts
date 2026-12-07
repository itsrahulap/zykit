import type { Topic } from "../../types/content";
import { md } from "../ai-engineering/md";

export const phase4Topics: Topic[] = [
  {
    id: "understanding-unfamiliar-applications",
    title: "Understanding unfamiliar applications",
    level: "beginner",
    description: "Phase 4 (Enterprise integration): how to quickly learn what a customer's system does, who uses it and where its data lives.",
    explanation: md(
      "At a customer site you will often meet software you have never seen. Your job is to build a working mental model fast, before you write any integration code.",
      "Look at four things:\n- **Users and purpose**: who uses it and what job it does.\n- **Data**: the main things it stores (customers, orders, tickets) and how they relate.\n- **Entry points**: its UI, its API, its database, its files, its emails.\n- **Owners**: who can answer questions and who can grant access.",
    ),
    analogy: "It is like moving into a new house: you find the front door, the fuse box and the water shutoff before you hang any pictures.",
    examples: [],
    howItWorks: md(
      "Start as a user: click through the main flows and write down what you see. Then find the technical surface: docs, an API, network calls in the browser, a database schema. Draw a small box-and-arrow sketch of the system and its neighbours, and confirm it with someone who owns the system.",
    ),
    whyItExists: "Integrations break when you misunderstand what the other system really does. A short exploration up front saves days of rework.",
    whenToUse: "Use it at the start of every customer engagement and every time you touch a new system.",
    whenNotToUse: "Do not explore forever. Stop when you can explain the system's main data and entry points in a few sentences, then go deeper only where you integrate.",
    commonMistakes: [
      "Reading only the documentation and never using the app, so you miss how people really work.",
      "Trusting your own guesses instead of asking an owner to confirm the sketch.",
      "Starting to code before you know which system holds the source of truth for each piece of data.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Pick any web app you did not build. Spend 20 minutes using it and write down its main data types and three things a user can do." },
      { difficulty: "Medium", prompt: "For the same app, open the browser network tab, list the API calls behind two actions, and draw a one-page sketch of the app and its data." },
    ],
    interviewQuestions: [
      { question: "You are dropped into an unfamiliar customer system. What do you do in the first day?", answer: "Use it as a user, list its main data and entry points, find the owners, and draw a simple sketch. Then confirm the sketch with someone who knows the system." },
      { question: "How do you find where the source of truth for a piece of data is?", answer: "Ask which system creates and edits it, then check that system's data directly. Copies in other systems are not the source of truth." },
    ],
    relatedTopics: ["api-discovery", "reading-api-documentation"],
    keywords: ["discovery", "customer systems", "mental model", "integration"],
  },
  {
    id: "reading-api-documentation",
    title: "Reading API documentation",
    level: "beginner",
    description: "Phase 4 (Enterprise integration): how to read API docs fast and find what matters before writing code.",
    explanation: md(
      "API documentation tells you how to talk to another system. Good docs are long, so read them in a smart order instead of top to bottom.",
      "Read in this order:\n- **Overview and concepts**: what the main objects are.\n- **Authentication**: how to prove who you are.\n- **One endpoint end to end**: request, response and errors.\n- **Limits**: rate limits, page sizes, payload sizes.\n- **Changelog and versioning**: how and when things change.",
    ),
    analogy: "It is like a manual for a new appliance: you read the safety page and the quick start before the full list of settings.",
    examples: [
      {
        title: "Turn a doc example into a real call",
        code: "curl -s https://api.example.com/v1/customers/42 \\\n  -H \"Authorization: Bearer $TOKEN\" \\\n  -H \"Accept: application/json\"",
        language: "bash",
        explanation: "Copy the docs' example, swap in your own token and ID, and run it before writing any code.",
      },
    ],
    howItWorks: md(
      "Docs usually describe each endpoint with a method, a path, parameters, a sample request and a sample response. Try the sample first. Compare the real response to the docs: they are sometimes out of date, and the real response wins.",
    ),
    whyItExists: "Without docs you would guess how an API behaves. Docs are the contract between you and the provider.",
    whenToUse: "Use them before every new integration and again when something behaves in a surprising way.",
    whenNotToUse: "Do not trust docs blindly. When docs and real responses disagree, test the real API and note the difference.",
    commonMistakes: [
      "Skipping the sections on limits and errors, then being surprised in production.",
      "Copying sample code without checking which API version it targets.",
      "Never calling the API by hand before building on top of it.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Open the docs of a public API and write down its auth method, base URL, one endpoint and its rate limit." },
      { difficulty: "Medium", prompt: "Call two endpoints of that API with curl and note one place where the real response differs from the docs or is missing a documented field." },
    ],
    interviewQuestions: [
      { question: "How do you approach a new API's docs?", answer: "Read the concepts and auth first, then run one endpoint end to end. Check limits, errors and versioning before building anything." },
      { question: "What do you do when the docs and the real API disagree?", answer: "Trust the real behaviour, record the difference, and ask the provider or report it if it matters." },
    ],
    relatedTopics: ["openapi-and-swagger", "api-authentication"],
    keywords: ["API docs", "endpoints", "curl", "versioning"],
  },
  {
    id: "openapi-and-swagger",
    title: "OpenAPI and Swagger",
    level: "beginner",
    description: "Phase 4 (Enterprise integration): the standard file format that describes a REST API so tools can read it.",
    explanation: md(
      "**OpenAPI** is a standard format (a YAML or JSON file) that describes a REST API: its paths, parameters, request bodies, responses and auth. **Swagger** is the older name for the spec, and now mostly the name of tools such as Swagger UI that turn the file into a clickable page.",
      "With one OpenAPI file you can browse the API, generate client code, generate mock servers and validate requests.",
    ),
    analogy: "It is like a restaurant menu with exact prices and ingredients, so anyone can order without asking the waiter.",
    examples: [
      {
        title: "Read paths from an OpenAPI document",
        code: "const spec = {\n  openapi: \"3.0.0\",\n  paths: {\n    \"/customers\": { get: {}, post: {} },\n    \"/customers/{id}\": { get: {}, delete: {} },\n  },\n};\nfor (const [path, methods] of Object.entries(spec.paths)) {\n  console.log(path, Object.keys(methods).join(\", \").toUpperCase());\n}",
        explanation: "A spec is plain data, so a few lines can list every operation an API offers.",
      },
    ],
    howItWorks: md(
      "The file has a `paths` section listing every URL and the methods it supports, and a `components` section holding shared shapes called schemas. Tools read it to draw docs or generate code. Many APIs publish the file at a URL such as `/openapi.json`.",
    ),
    whyItExists: "A machine-readable contract removes guesswork and lets tools generate docs, clients and tests automatically.",
    whenToUse: "Use it when the customer or provider has a spec: import it into a client tool, and generate types or mocks.",
    whenNotToUse: "Do not treat it as proof of behaviour. A spec can be incomplete or stale, so still test real calls.",
    commonMistakes: [
      "Assuming the spec is correct without calling the real API.",
      "Mixing up Swagger the old spec name with Swagger UI the tool.",
      "Hand-writing client code for a large API that could be generated from the spec.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Find a public OpenAPI file, open it in Swagger UI or an online viewer and list its first five endpoints." },
      { difficulty: "Medium", prompt: "Write a script that loads an OpenAPI JSON file and prints every path with its methods, like the example." },
    ],
    interviewQuestions: [
      { question: "What is the difference between OpenAPI and Swagger?", answer: "OpenAPI is the specification format. Swagger is its former name and now a family of tools, such as Swagger UI, that use it." },
      { question: "How would you use an OpenAPI file in an integration?", answer: "Generate a typed client or mock server from it and use it to validate requests. I would still test against the real API." },
    ],
    relatedTopics: ["reading-api-documentation", "api-discovery"],
    keywords: ["OpenAPI", "Swagger", "spec", "REST"],
  },
  {
    id: "api-discovery",
    title: "API discovery",
    level: "intermediate",
    description: "Phase 4 (Enterprise integration): finding out what an API can do when docs are missing or incomplete.",
    explanation: md(
      "Sometimes a system has an API but no good docs. **API discovery** means finding out its endpoints and behaviour by other means.",
      "Ways to discover:\n- Ask the vendor or team for specs, Postman collections or sample calls.\n- Look for `/openapi.json`, `/swagger` or `/docs` paths.\n- Watch the browser network tab while using the app's UI.\n- Read the app's own front-end code or logs.",
      "Only do this for systems you are allowed to inspect, and with accounts you were given.",
    ),
    analogy: "It is like mapping a building by walking its halls when no floor plan exists.",
    examples: [
      {
        title: "Probe common spec locations",
        code: "const base = \"https://api.example.com\";\nfor (const path of [\"/openapi.json\", \"/swagger.json\", \"/docs\"]) {\n  const res = await fetch(base + path);\n  console.log(path, res.status);\n}",
        explanation: "A 200 on one of these paths often means the API publishes its own description.",
      },
    ],
    howItWorks: md(
      "Start with people and documents, then move to what you can observe. Record every call you find: method, URL, headers, body and response. Keep notes in a shared file so the customer can correct them.",
    ),
    whyItExists: "Many enterprise systems grew over years and their docs did not. You still need to integrate with them.",
    whenToUse: "Use it when docs are missing, outdated or clearly incomplete.",
    whenNotToUse: "Do not rely on undocumented endpoints for critical flows without telling the owner, because they can change without warning.",
    commonMistakes: [
      "Exploring a system without permission from its owner.",
      "Depending on an undocumented endpoint and never telling anyone.",
      "Not recording what you found, so the next person starts over.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Open a web app you may inspect, use the network tab during one action and list the API calls you see." },
      { difficulty: "Medium", prompt: "Turn those calls into a short markdown table of method, URL, purpose and sample response fields." },
    ],
    interviewQuestions: [
      { question: "An API has no docs. How do you learn what it does?", answer: "Ask for specs or sample calls first, check for published spec paths, then observe real traffic from the app. I document everything I find and confirm it with the owner." },
      { question: "What is the risk of using undocumented endpoints?", answer: "They can change or disappear without notice. I tell the owner and avoid depending on them for critical work." },
    ],
    relatedTopics: ["openapi-and-swagger", "understanding-unfamiliar-applications"],
    keywords: ["API discovery", "network tab", "undocumented API"],
  },
  {
    id: "api-authentication",
    title: "API authentication",
    level: "beginner",
    description: "Phase 4 (Enterprise integration): the main ways an API checks who is calling it.",
    explanation: md(
      "**Authentication** proves who is calling. **Authorization** decides what they may do. APIs use several authentication styles:",
      "- **API key**: one secret string sent with each request.\n- **Basic auth**: username and password, base64 encoded (not encrypted).\n- **Bearer token**: a token sent in the `Authorization` header, often from OAuth 2.0.\n- **Mutual TLS**: both sides present certificates.",
      "Always send credentials over HTTPS.",
    ),
    analogy: "It is like showing a badge at the building door: the badge proves who you are, and the guard separately decides which rooms you can enter.",
    examples: [
      {
        title: "Send a bearer token",
        code: "const res = await fetch(\"https://api.example.com/v1/me\", {\n  headers: { Authorization: \"Bearer \" + process.env.API_TOKEN },\n});\nconsole.log(res.status);",
        explanation: "The token comes from an environment variable, never from the source code.",
      },
    ],
    howItWorks: md(
      "The client adds credentials to each request, usually in a header. The server checks them and returns 401 if they are missing or wrong, or 403 if they are valid but not allowed. Tokens often expire, so the client must refresh or request new ones.",
    ),
    whyItExists: "Without it anyone could read or change customer data through the API.",
    whenToUse: "Pick the style the provider supports. Prefer short-lived tokens over long-lived shared secrets when you have a choice.",
    whenNotToUse: "Do not use Basic auth or API keys over plain HTTP, and do not send secrets in URLs, where logs record them.",
    commonMistakes: [
      "Confusing 401 (who are you?) with 403 (you may not do this).",
      "Putting secrets in source code or URLs.",
      "Treating base64 in Basic auth as if it were encryption.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List which auth style three public APIs you know use, and where each expects the credential." },
      { difficulty: "Medium", prompt: "Write a small function that calls an API with a bearer token from an env var and prints a clear message on 401 and 403." },
    ],
    interviewQuestions: [
      { question: "What is the difference between authentication and authorization?", answer: "Authentication proves who you are. Authorization decides what that identity may do." },
      { question: "When do you get 401 and when 403?", answer: "401 means credentials are missing or invalid. 403 means they are valid but do not permit the action." },
    ],
    relatedTopics: ["api-keys", "oauth-2-0"],
    keywords: ["authentication", "bearer token", "401", "403"],
  },
  {
    id: "api-keys",
    title: "API keys",
    level: "beginner",
    description: "Phase 4 (Enterprise integration): simple secret strings used to identify and authorize an API caller.",
    explanation: md(
      "An **API key** is a secret string that identifies your app to an API. It is the simplest auth style: send the key and you are in.",
      "Treat a key like a password:\n- Store it in a secret manager or environment variable.\n- Give each app or environment its own key.\n- Rotate it (replace it) on a schedule and after any leak.\n- Prefer keys with limited permissions.",
    ),
    analogy: "It is like a hotel key card: whoever holds it can open the door, so you guard it and report it if it is lost.",
    examples: [
      {
        title: "Send an API key in a header",
        code: "const res = await fetch(\"https://api.example.com/v1/items\", {\n  headers: { \"X-API-Key\": process.env.EXAMPLE_API_KEY },\n});\nconsole.log(res.status);",
        explanation: "Header names vary by provider, so check the docs. Never hard-code the key.",
      },
    ],
    howItWorks: md(
      "The provider generates a random string and links it to your account and permissions. On each request the server looks the key up and applies your limits. Keys do not expire by themselves, which is why rotation matters.",
    ),
    whyItExists: "It is easy to issue and use, which suits server-to-server calls and quick starts.",
    whenToUse: "Use it for server-side calls to services that offer keys, with scoped permissions where possible.",
    whenNotToUse: "Do not put keys in browser or mobile code, where anyone can read them. Use OAuth or a backend proxy instead.",
    commonMistakes: [
      "Committing a key to Git, even in a private repo.",
      "Sharing one key across all environments and teammates.",
      "Never rotating keys, so a leaked key works forever.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write down five places a key must never appear (for example Git, logs, front-end code) and one safe place for it." },
      { difficulty: "Medium", prompt: "Write a function that reads an API key from an env var, throws a clear error if it is missing, and attaches it to a request." },
    ],
    interviewQuestions: [
      { question: "Why are API keys risky in front-end code?", answer: "Anyone can read the code and copy the key. Keys that must stay secret belong on a server." },
      { question: "What do you do if a key leaks?", answer: "Revoke it, issue a new one, update the secret store and check logs for misuse." },
    ],
    relatedTopics: ["credential-management", "api-authentication"],
    keywords: ["API key", "secret", "rotation"],
  },
  {
    id: "oauth-2-0",
    title: "OAuth 2.0",
    level: "intermediate",
    description: "Phase 4 (Enterprise integration): how an app gets limited access to a user's data without learning their password.",
    explanation: md(
      "**OAuth 2.0** lets a user give an app limited access to their account on another service, without sharing their password. The app receives an **access token** with specific **scopes** (permissions) and a limited lifetime.",
      "Main roles:\n- **Resource owner**: the user.\n- **Client**: your app.\n- **Authorization server**: issues tokens.\n- **Resource server**: the API that accepts tokens.",
      "Common flows: **authorization code** (with PKCE) for apps acting for a user, and **client credentials** for server-to-server calls with no user.",
    ),
    analogy: "It is like a valet key: it starts the car and parks it, but cannot open the trunk or glove box.",
    examples: [
      {
        title: "Client credentials token request",
        code: "const res = await fetch(\"https://auth.example.com/oauth/token\", {\n  method: \"POST\",\n  headers: { \"Content-Type\": \"application/x-www-form-urlencoded\" },\n  body: new URLSearchParams({\n    grant_type: \"client_credentials\",\n    client_id: process.env.CLIENT_ID,\n    client_secret: process.env.CLIENT_SECRET,\n    scope: \"orders.read\",\n  }),\n});\nconst { access_token } = await res.json();",
        explanation: "The server-to-server flow: swap your client ID and secret for a short-lived access token.",
      },
    ],
    howItWorks: md(
      "In the authorization code flow, your app sends the user to the provider to log in and approve scopes. The provider redirects back with a one-time **code**. Your backend swaps the code for tokens. You then call the API with the access token and use a refresh token to get new ones.",
    ),
    whyItExists: "Before OAuth, apps asked for passwords, which gave them full access and no way to revoke just one app.",
    whenToUse: "Use it when the provider supports it and when you act on behalf of users or need scoped, expiring access.",
    whenNotToUse: "Do not use it for simple internal calls where a scoped key is enough, and never use the old implicit flow in new apps.",
    commonMistakes: [
      "Requesting more scopes than the app needs.",
      "Skipping the `state` parameter and PKCE, which protect against forged redirects and stolen codes.",
      "Storing tokens in places such as logs or browser local storage.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Draw the authorization code flow as five steps between user, your app, the auth server and the API." },
      { difficulty: "Medium", prompt: "Write a function that gets a client-credentials token, caches it until shortly before it expires, and reuses it." },
    ],
    interviewQuestions: [
      { question: "What problem does OAuth 2.0 solve?", answer: "It gives apps limited, revocable access to a user's data without sharing their password." },
      { question: "When do you use client credentials instead of authorization code?", answer: "Use client credentials for server-to-server calls with no user. Use authorization code when acting for a specific user." },
    ],
    relatedTopics: ["openid-connect", "jwt-and-refresh-tokens"],
    keywords: ["OAuth 2.0", "scopes", "access token", "PKCE"],
  },
  {
    id: "openid-connect",
    title: "OpenID Connect",
    level: "intermediate",
    description: "Phase 4 (Enterprise integration): the identity layer on top of OAuth 2.0 that tells an app who the user is.",
    explanation: md(
      "OAuth 2.0 says what an app may do. It does not say who the user is. **OpenID Connect (OIDC)** adds that. Along with the access token, the provider returns an **ID token**, a signed JWT with claims about the user such as `sub` (a stable user ID), `email` and `name`.",
      "OIDC also defines a standard `userinfo` endpoint and a discovery document at `/.well-known/openid-configuration` that lists the provider's URLs and keys.",
    ),
    analogy: "OAuth is the key to a room, OIDC is the photo ID that shows who is holding it.",
    examples: [
      {
        title: "Read an ID token's claims",
        code: "const idToken = process.env.ID_TOKEN;\nconst payload = idToken.split(\".\")[1];\nconst claims = JSON.parse(Buffer.from(payload, \"base64url\").toString());\nconsole.log(claims.sub, claims.iss, claims.aud);",
        explanation: "This only reads the claims. A real app must first verify the token's signature, issuer, audience and expiry with a library.",
      },
    ],
    howItWorks: md(
      "The flow is OAuth's authorization code flow with the `openid` scope added. The app receives an ID token and must validate it: check the signature using the provider's public keys, the issuer (`iss`), the audience (`aud`, your client ID) and the expiry (`exp`).",
    ),
    whyItExists: "Apps need login and identity, and OAuth alone was never designed for that. OIDC standardizes it.",
    whenToUse: "Use it for \"Sign in with ...\" and enterprise single sign-on.",
    whenNotToUse: "Do not use an access token as proof of identity, and do not use OIDC for plain machine-to-machine calls.",
    commonMistakes: [
      "Using the access token to learn who the user is instead of the ID token.",
      "Decoding the ID token without verifying its signature.",
      "Not checking that `aud` matches your own client ID.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Fetch the discovery document of a public identity provider and list its authorization, token and keys URLs." },
      { difficulty: "Medium", prompt: "Take a sample ID token and write down which claims you must validate and why, then decode its payload with the example code." },
    ],
    interviewQuestions: [
      { question: "How is OIDC different from OAuth 2.0?", answer: "OAuth 2.0 is about authorization to access resources. OIDC adds authentication: an ID token that says who the user is." },
      { question: "What must you check on an ID token?", answer: "The signature, the issuer, the audience, and that it has not expired." },
    ],
    relatedTopics: ["oauth-2-0", "sso-fundamentals", "jwt-and-refresh-tokens"],
    keywords: ["OIDC", "ID token", "claims", "login"],
  },
  {
    id: "jwt-and-refresh-tokens",
    title: "JWT and refresh tokens",
    level: "intermediate",
    description: "Phase 4 (Enterprise integration): signed tokens that carry claims, and the long-lived tokens used to renew them.",
    explanation: md(
      "A **JWT** (JSON Web Token) is a string with three base64 parts: a header, a payload of claims, and a signature. The server signs it, so anyone can read the claims but nobody can change them without the signature failing.",
      "JWTs are usually **access tokens**: short-lived (minutes). A **refresh token** is a longer-lived secret used only to get a new access token without asking the user to log in again.",
      "A JWT is encoded, not encrypted. Do not put secrets in it.",
    ),
    analogy: "An access token is a day pass that expires tonight, and a refresh token is the membership card you show to get a new day pass.",
    examples: [
      {
        title: "Refresh an expired access token",
        code: "async function refresh(refreshToken) {\n  const res = await fetch(\"https://auth.example.com/oauth/token\", {\n    method: \"POST\",\n    headers: { \"Content-Type\": \"application/x-www-form-urlencoded\" },\n    body: new URLSearchParams({ grant_type: \"refresh_token\", refresh_token: refreshToken }),\n  });\n  if (!res.ok) throw new Error(\"refresh failed: \" + res.status);\n  return res.json();\n}",
        explanation: "When the API returns 401 for an expired token, call this once and retry. If refresh fails, ask the user to sign in again.",
      },
    ],
    howItWorks: md(
      "The API verifies the JWT's signature and checks `exp` (expiry), `iss` and `aud`. No database lookup is needed, which is fast. Some providers rotate refresh tokens: each use returns a new one and invalidates the old one, so always store the newest.",
    ),
    whyItExists: "Short-lived access tokens limit damage if stolen, and refresh tokens keep users from logging in constantly.",
    whenToUse: "Use JWT access tokens for stateless API auth and refresh tokens to renew them in backend services.",
    whenNotToUse: "Do not store sensitive data in a JWT, and do not keep refresh tokens in places scripts can read.",
    commonMistakes: [
      "Believing JWT contents are private because they look scrambled.",
      "Accepting a JWT without checking signature, expiry and audience.",
      "Losing a rotated refresh token by not saving the new one.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Decode the payload of a sample JWT by hand with base64 and identify its `exp` time as a date." },
      { difficulty: "Medium", prompt: "Write a fetch wrapper that retries once with a refreshed token after a 401, and gives up clearly if refresh fails." },
    ],
    interviewQuestions: [
      { question: "Is a JWT encrypted?", answer: "No. It is signed, so it cannot be changed, but anyone can read the payload. Never put secrets in it." },
      { question: "Why have both access and refresh tokens?", answer: "Access tokens are short-lived to limit damage if stolen. Refresh tokens let the app get new ones without another login." },
    ],
    relatedTopics: ["oauth-2-0", "openid-connect"],
    keywords: ["JWT", "refresh token", "access token", "expiry"],
  },
  {
    id: "sso-fundamentals",
    title: "SSO fundamentals",
    level: "intermediate",
    description: "Phase 4 (Enterprise integration): letting employees log in once and use many apps, with SAML and OIDC.",
    explanation: md(
      "**Single sign-on (SSO)** lets people log in once with their company account and use many apps. A central **identity provider (IdP)**, such as Okta or Microsoft Entra ID, handles login. Each app, called a **service provider (SP)**, trusts the IdP.",
      "Two common protocols:\n- **SAML 2.0**: older, XML based, very common in enterprises.\n- **OIDC**: newer, JSON and JWT based.",
      "Enterprises often also use **SCIM** to create and remove user accounts automatically.",
    ),
    analogy: "It is like one wristband at a festival: you prove who you are once at the gate and every stage accepts it.",
    examples: [],
    howItWorks: md(
      "The user opens your app, which redirects them to the IdP. The IdP signs them in, using multi-factor authentication if the company requires it, and sends back a signed assertion (SAML) or ID token (OIDC). Your app verifies it and starts a session. Setup means exchanging metadata: URLs, certificates and which user attributes to send.",
    ),
    whyItExists: "Companies want one place to manage logins, enforce security rules and remove access when someone leaves.",
    whenToUse: "Use it when enterprise customers ask for it, which they nearly always do.",
    whenNotToUse: "Do not build your own password system for enterprise customers who already have an IdP.",
    commonMistakes: [
      "Not verifying the signature on the SAML assertion or ID token.",
      "Matching users by email only, even though emails can change.",
      "Forgetting how to remove access, so ex-employees keep working accounts.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Explain in five sentences how SSO login works for a user opening your app, naming the IdP and the app." },
      { difficulty: "Medium", prompt: "List the metadata you would ask a customer's IT team for to set up OIDC SSO: URLs, client ID, secret, redirect URI and claims." },
    ],
    interviewQuestions: [
      { question: "What is the difference between SAML and OIDC?", answer: "Both do SSO. SAML uses XML assertions and is common in older enterprise setups. OIDC uses JSON and JWTs on top of OAuth 2.0." },
      { question: "How do you identify a user across SSO logins?", answer: "Use the stable subject identifier from the IdP, not the email, which can change." },
    ],
    relatedTopics: ["openid-connect", "oauth-2-0"],
    keywords: ["SSO", "SAML", "identity provider", "SCIM"],
  },
  {
    id: "webhook-architecture",
    title: "Webhook architecture",
    level: "intermediate",
    description: "Phase 4 (Enterprise integration): how one system pushes events to your HTTP endpoint when something happens.",
    explanation: md(
      "A **webhook** is an HTTP request that a provider sends to your URL when an event happens, such as a payment succeeding. Instead of asking repeatedly, you get told.",
      "A reliable receiver:\n- Checks the signature first.\n- Replies fast with 2xx and does the heavy work later in a queue.\n- Handles duplicates, because providers retry.\n- Does not assume events arrive in order.",
    ),
    analogy: "It is like leaving your phone number with a shop so they call you when your order is ready, instead of you visiting every hour.",
    examples: [
      {
        title: "A minimal webhook receiver",
        code: "import express from \"express\";\nconst app = express();\nconst queue = [];\napp.post(\"/webhooks/orders\", express.json(), (req, res) => {\n  queue.push(req.body);\n  res.sendStatus(202);\n});\napp.listen(3000);",
        explanation: "It accepts the event, stores it for later processing and answers right away. A real version verifies the signature first.",
      },
    ],
    howItWorks: md(
      "You register your URL with the provider. When an event happens, the provider POSTs a JSON body, often with a signature header. If you answer 2xx it counts as delivered. If not, or if you are too slow, it retries later, so you may see the same event more than once.",
    ),
    whyItExists: "Pushing events is faster and cheaper than checking repeatedly for changes.",
    whenToUse: "Use it when the provider supports events and you need to react quickly.",
    whenNotToUse: "Do not rely on webhooks alone. Events can be lost, so reconcile occasionally by fetching current data.",
    commonMistakes: [
      "Doing slow work before replying, so the provider times out and retries.",
      "Trusting the request without verifying its signature.",
      "Assuming each event arrives once and in order.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run the example receiver and send it a JSON body with curl. Confirm you get 202." },
      { difficulty: "Medium", prompt: "Extend it to store event IDs in a set and ignore any ID it has already seen." },
    ],
    interviewQuestions: [
      { question: "How do you make a webhook receiver reliable?", answer: "Verify the signature, return 2xx quickly, process in a background queue, and handle duplicates and out-of-order events." },
      { question: "What if a webhook is never delivered?", answer: "Run a periodic reconciliation job that fetches recent data from the API and fixes any gaps." },
    ],
    relatedTopics: ["webhook-signature-verification", "idempotency", "polling-vs-event-driven-integrations"],
    keywords: ["webhook", "callback", "events", "queue"],
  },
  {
    id: "webhook-signature-verification",
    title: "Webhook signature verification",
    level: "intermediate",
    description: "Phase 4 (Enterprise integration): proving a webhook really came from the provider and was not changed.",
    explanation: md(
      "Your webhook URL is public, so anyone can send fake events to it. Providers solve this by signing each request. They compute an **HMAC** (a keyed hash) of the request body using a secret only you and they know, and send it in a header.",
      "You compute the same HMAC over the **raw body** and compare. If they match, the request is genuine. Many providers also include a timestamp in the signed data so old requests cannot be replayed.",
    ),
    analogy: "It is like a wax seal on a letter: only the sender has the stamp, and a broken or wrong seal tells you not to trust the letter.",
    examples: [
      {
        title: "Verify an HMAC signature",
        code: "import crypto from \"node:crypto\";\nfunction isValid(rawBody, signatureHex, secret) {\n  const expected = crypto.createHmac(\"sha256\", secret).update(rawBody).digest(\"hex\");\n  const a = Buffer.from(expected);\n  const b = Buffer.from(signatureHex);\n  return a.length === b.length && crypto.timingSafeEqual(a, b);\n}",
        explanation: "Use timingSafeEqual so the comparison time does not leak information. Header names and formats differ by provider, so follow their docs.",
      },
    ],
    howItWorks: md(
      "Read the raw bytes of the body before any JSON parsing, because re-serialized JSON can differ. Compute the HMAC, compare in constant time, and reject mismatches with 401 or 400. If a timestamp is signed, reject requests older than a few minutes.",
    ),
    whyItExists: "Without verification, attackers can forge events such as fake payments or deleted accounts.",
    whenToUse: "Use it on every webhook endpoint, always, before doing anything with the payload.",
    whenNotToUse: "Do not skip it in development because it is annoying. Use the provider's test secret instead.",
    commonMistakes: [
      "Verifying a parsed and re-serialized body instead of the raw body.",
      "Comparing signatures with a normal string comparison.",
      "Hard-coding the secret instead of reading it from a secret store.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Compute an HMAC-SHA256 of a short string with a secret in Node and print the hex result." },
      { difficulty: "Medium", prompt: "Write an Express handler that reads the raw body, verifies the signature header and returns 401 on mismatch." },
    ],
    interviewQuestions: [
      { question: "Why must you verify the raw body?", answer: "The signature covers the exact bytes sent. Parsing and re-serializing can change them and make a genuine signature fail." },
      { question: "How do you stop replay attacks?", answer: "Include a signed timestamp and reject requests older than a short window, and also ignore duplicate event IDs." },
    ],
    relatedTopics: ["webhook-architecture", "credential-management"],
    keywords: ["HMAC", "signature", "webhook security", "replay"],
  },
  {
    id: "polling-vs-event-driven-integrations",
    title: "Polling vs event-driven integrations",
    level: "intermediate",
    description: "Phase 4 (Enterprise integration): choosing between asking a system for changes and being told about them.",
    explanation: md(
      "There are two ways to learn that data changed in another system.",
      "- **Polling**: you call the API on a schedule and ask \"anything new since last time?\".\n- **Event-driven**: the other system sends you an event (a webhook or a message) when something changes.",
      "Polling is simple and works anywhere, but is slower and wastes calls. Event-driven is fast and efficient, but needs a public endpoint and careful handling of lost or duplicate events. Many solid integrations combine both: events for speed, polling to catch anything missed.",
    ),
    analogy: "Polling is checking your mailbox every hour. Event-driven is the doorbell ringing when a parcel arrives.",
    examples: [
      {
        title: "Poll for changes since the last run",
        code: "let lastSeen = new Date(0).toISOString();\nasync function poll() {\n  const res = await fetch(\"https://api.example.com/v1/orders?updated_since=\" + lastSeen);\n  const orders = await res.json();\n  for (const order of orders) console.log(\"changed:\", order.id);\n  if (orders.length) lastSeen = orders[orders.length - 1].updated_at;\n}\nsetInterval(poll, 60000);",
        explanation: "Keep a cursor such as the last update time so each poll fetches only new changes.",
      },
    ],
    howItWorks: md(
      "For polling, store a cursor and respect rate limits. For events, expose an endpoint, verify and queue events. A common hybrid is to process webhooks immediately and run a slower poll as a safety net.",
    ),
    whyItExists: "Systems differ in what they offer, and each style trades simplicity for speed and cost.",
    whenToUse: "Poll when the provider has no events, changes are rare or delay is acceptable. Use events when speed matters and the provider supports them.",
    whenNotToUse: "Do not poll aggressively for fast-changing data, and do not use events alone for critical data you cannot afford to lose.",
    commonMistakes: [
      "Polling too often and hitting rate limits.",
      "Polling without a cursor and re-fetching everything each time.",
      "Using webhooks with no fallback when events are missed.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Pick three integrations (payments, HR system, chat) and decide polling or events for each, with one sentence of reasoning." },
      { difficulty: "Medium", prompt: "Modify the polling example to persist the cursor to a file so it survives a restart." },
    ],
    interviewQuestions: [
      { question: "When would you choose polling over webhooks?", answer: "When the provider has no webhooks, when I cannot expose a public endpoint, or when a few minutes of delay is fine." },
      { question: "Why combine both?", answer: "Webhooks give speed, and a periodic poll catches events that were lost." },
    ],
    relatedTopics: ["webhook-architecture", "rate-limit-handling-phase-4"],
    keywords: ["polling", "events", "webhooks", "cursor"],
  },
  {
    id: "idempotency",
    title: "Idempotency",
    level: "intermediate",
    description: "Phase 4 (Enterprise integration): making sure repeating the same request does not repeat its effect.",
    explanation: md(
      "An operation is **idempotent** if doing it many times has the same effect as doing it once. Networks fail and clients retry, so without this a retry could charge a customer twice.",
      "GET, PUT and DELETE are meant to be idempotent in HTTP. POST usually is not. To make it safe, many APIs accept an **idempotency key**: a unique ID you generate per logical action. The server remembers the key and returns the original result if it sees it again.",
    ),
    analogy: "It is like pressing the lift button repeatedly: pressing it five times still calls the lift once.",
    examples: [
      {
        title: "Server side: ignore a repeated key",
        code: "const results = new Map();\nfunction createPayment(key, amount) {\n  if (results.has(key)) return results.get(key);\n  const payment = { id: \"pay_\" + results.size, amount };\n  results.set(key, payment);\n  return payment;\n}\nconsole.log(createPayment(\"abc\", 50));\nconsole.log(createPayment(\"abc\", 50));",
        explanation: "The second call returns the same payment instead of creating a new one.",
      },
    ],
    howItWorks: md(
      "The client creates a unique key (such as a UUID) per action and reuses the same key on every retry of that action. The server stores the key with the result, usually for a limited time. For webhooks you do the same with the event ID: store processed IDs and skip repeats.",
    ),
    whyItExists: "Timeouts leave you unsure whether a request worked. Retrying must be safe.",
    whenToUse: "Use it for any action with side effects that you might retry: payments, orders, emails, record creation.",
    whenNotToUse: "You do not need it for pure reads, which are already safe to repeat.",
    commonMistakes: [
      "Generating a new key on every retry, which defeats the purpose.",
      "Reusing one key for different actions.",
      "Storing processed IDs after the work instead of together with it, which leaves a gap if the system crashes.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List which of GET, POST, PUT and DELETE are idempotent by definition, with a one-line reason each." },
      { difficulty: "Medium", prompt: "Write a webhook handler that skips events whose ID has been processed before, using a Set, and test it with a duplicate." },
    ],
    interviewQuestions: [
      { question: "What is an idempotency key?", answer: "A unique ID the client sends with a request so the server can detect repeats and return the first result instead of acting again." },
      { question: "Why does idempotency matter for retries?", answer: "A timeout does not tell you whether the first request succeeded. With idempotency, retrying cannot double the effect." },
    ],
    relatedTopics: ["retries-and-exponential-backoff", "webhook-architecture"],
    keywords: ["idempotency", "idempotency key", "duplicates", "retries"],
  },
  {
    id: "retries-and-exponential-backoff",
    title: "Retries and exponential backoff",
    level: "intermediate",
    description: "Phase 4 (Enterprise integration): trying failed calls again, with growing waits so you do not make things worse.",
    explanation: md(
      "Some failures are temporary: a timeout, a 503, a dropped connection. Retrying often works. But retrying instantly, many times, can overload a struggling service.",
      "**Exponential backoff** waits longer after each failure, for example 1s, 2s, 4s, 8s. Add **jitter** (a random bit of extra delay) so many clients do not retry at the same moment. Set a maximum number of attempts.",
      "Only retry errors that can change: network errors, 429, 502, 503, 504. Do not retry 400, 401, 403 or 404.",
    ),
    analogy: "It is like redialing a busy phone line: you wait a bit longer each time instead of dialing again every second.",
    examples: [
      {
        title: "Retry with backoff and jitter",
        code: "async function withRetry(fn, maxAttempts = 5) {\n  for (let attempt = 1; ; attempt++) {\n    try {\n      return await fn();\n    } catch (error) {\n      if (attempt >= maxAttempts) throw error;\n      const delay = 2 ** attempt * 500 + Math.random() * 250;\n      await new Promise((resolve) => setTimeout(resolve, delay));\n    }\n  }\n}",
        explanation: "Wrap a call that throws on transient errors. Make sure the action is idempotent before retrying it.",
      },
    ],
    howItWorks: md(
      "Catch an error, decide if it is retryable, wait, and try again up to a limit. If the server sends a `Retry-After` header, wait at least that long. After the last attempt, surface a clear error or park the work for later.",
    ),
    whyItExists: "Distributed systems fail briefly all the time. Careful retries hide those blips from users without causing storms.",
    whenToUse: "Use it for calls to other systems that fail with temporary errors, as long as the action is safe to repeat.",
    whenNotToUse: "Do not retry permanent errors or non-idempotent actions, and do not retry forever.",
    commonMistakes: [
      "Retrying instantly in a tight loop.",
      "Retrying errors such as 400 or 401 that will never succeed.",
      "Retrying non-idempotent requests without an idempotency key.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write down the delays of five attempts with a base of 1 second and doubling, without jitter." },
      { difficulty: "Medium", prompt: "Extend the example to retry only on 429 and 5xx responses, and to honor a Retry-After header when present." },
    ],
    interviewQuestions: [
      { question: "Why add jitter to backoff?", answer: "Without it, many clients that failed together retry at the same moments and overload the service again. Randomness spreads them out." },
      { question: "Which errors should you retry?", answer: "Temporary ones: network errors, timeouts, 429 and 502-504. Not client mistakes such as 400, 401, 403 or 404." },
    ],
    relatedTopics: ["idempotency", "rate-limit-handling-phase-4", "third-party-api-failure-handling"],
    keywords: ["retry", "backoff", "jitter", "429"],
  },
  {
    id: "rate-limit-handling-phase-4",
    title: "Rate-limit handling",
    level: "intermediate",
    description: "Phase 4 (Enterprise integration): staying within an external API's request limits and recovering when you hit them.",
    explanation: md(
      "External APIs limit how many requests you can send, for example 100 per minute. Go over and you get **429 Too Many Requests**, and sometimes a temporary block.",
      "How to stay within limits:\n- Read the docs and response headers (often `Retry-After` or `X-RateLimit-Remaining`).\n- Slow down on purpose with a queue or throttle.\n- Use batch endpoints and caching to send fewer calls.\n- On 429, wait as told, then continue.",
    ),
    analogy: "It is like a turnstile that lets only a few people through each minute: pushing harder does not help, waiting does.",
    examples: [
      {
        title: "A simple request throttle",
        code: "function createThrottle(perSecond) {\n  const gap = 1000 / perSecond;\n  let next = 0;\n  return async function wait() {\n    const now = Date.now();\n    const start = Math.max(now, next);\n    next = start + gap;\n    await new Promise((resolve) => setTimeout(resolve, start - now));\n  };\n}\nconst wait = createThrottle(5);\nfor (let i = 0; i < 10; i++) {\n  await wait();\n  console.log(\"call\", i);\n}",
        explanation: "Awaiting wait() before each call spaces requests to at most five per second.",
      },
    ],
    howItWorks: md(
      "Limits can be per second, per minute or per day, and per key, user or IP. Track your own request rate, share one throttle across all workers that use the same credentials, and treat 429 as a signal to pause.",
    ),
    whyItExists: "Providers protect their systems and keep service fair for all customers.",
    whenToUse: "Use throttling whenever you make many calls to an external API, such as syncs and bulk jobs.",
    whenNotToUse: "Do not hammer the API and rely on retries alone. Prevent 429s where you can.",
    commonMistakes: [
      "Ignoring the Retry-After header and retrying right away.",
      "Running several workers that each think they have the full limit.",
      "Fetching one record at a time when a batch endpoint exists.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Look up the rate limit of a public API and work out how long 1,000 calls would take at that limit." },
      { difficulty: "Medium", prompt: "Wrap a fetch call so a 429 response waits for Retry-After seconds and then retries once." },
    ],
    interviewQuestions: [
      { question: "What do you do when an API returns 429?", answer: "Stop sending, wait for the time in Retry-After or back off, then continue at a lower rate." },
      { question: "How do you avoid 429s in a bulk sync?", answer: "Throttle requests to the known limit, use batch endpoints, cache, and share the limit across all workers." },
    ],
    relatedTopics: ["retries-and-exponential-backoff", "pagination-across-external-apis"],
    keywords: ["rate limit", "429", "throttle", "Retry-After"],
  },
  {
    id: "pagination-across-external-apis",
    title: "Pagination across external APIs",
    level: "intermediate",
    description: "Phase 4 (Enterprise integration): fetching all records from APIs that return data in pages.",
    explanation: md(
      "APIs return big lists in **pages**. To get everything, you keep asking for the next page. Each API picks a style:",
      "- **Offset/limit**: `?offset=100&limit=50`. Simple, but can skip or repeat items if data changes while you read.\n- **Page number**: `?page=3`.\n- **Cursor**: each response includes a token for the next page. This is the most reliable.\n- **Link headers or `next` URL**: follow the URL you are given.",
      "Stop when there is no next cursor or the page is empty.",
    ),
    analogy: "It is like reading a long book one page at a time, using a bookmark to remember where you stopped.",
    examples: [
      {
        title: "Fetch every page with a cursor",
        code: "async function fetchAll(url) {\n  const items = [];\n  let cursor = null;\n  do {\n    const res = await fetch(cursor ? url + \"?cursor=\" + cursor : url);\n    const page = await res.json();\n    items.push(...page.data);\n    cursor = page.next_cursor;\n  } while (cursor);\n  return items;\n}",
        explanation: "The loop ends when the server stops returning a next_cursor.",
      },
    ],
    howItWorks: md(
      "Read the docs for the style, the maximum page size and the response field that holds the next token. Process each page as it arrives instead of holding everything in memory, and save the cursor so a failed job can resume.",
    ),
    whyItExists: "Returning millions of rows in one response would be slow and could crash both sides.",
    whenToUse: "Use it for every list endpoint on external APIs, even when today's data fits in one page.",
    whenNotToUse: "Do not fetch whole datasets when you only need changes. Use filters like updated_since.",
    commonMistakes: [
      "Assuming everything fits in the first page.",
      "Using offset pagination on data that changes while you read, which skips or duplicates items.",
      "Not saving progress, so a failure restarts a long job from zero.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Pick a public API with pages and write down its pagination style, page size limit and the field holding the next page." },
      { difficulty: "Medium", prompt: "Write a loop that fetches all pages of that API, and stop early after 5 pages while saving the last cursor." },
    ],
    interviewQuestions: [
      { question: "Why is cursor pagination better than offset?", answer: "Offsets shift when records are added or removed, causing skipped or repeated items. A cursor marks an exact position." },
      { question: "How do you make a long paginated sync resumable?", answer: "Persist the last cursor or page after each page and start from it on restart." },
    ],
    relatedTopics: ["rate-limit-handling-phase-4", "data-transformation-and-mapping"],
    keywords: ["pagination", "cursor", "offset", "pages"],
  },
  {
    id: "data-transformation-and-mapping",
    title: "Data transformation and mapping",
    level: "intermediate",
    description: "Phase 4 (Enterprise integration): converting one system's data shape into another's.",
    explanation: md(
      "Two systems rarely describe the same thing the same way. One has `first_name` and `last_name`, another has `fullName`. Dates, currencies, statuses and IDs differ too.",
      "A **mapping** says how each source field becomes a target field. A **transformation** is any change along the way: renaming, converting types, merging or splitting fields, and translating values (for example `\"A\"` to `\"active\"`).",
      "Write mappings as clear, testable code and decide up front what happens to missing or invalid values.",
    ),
    analogy: "It is like translating a recipe from cups to grams: same dish, different units, so you convert each ingredient carefully.",
    examples: [
      {
        title: "Map a CRM contact to our customer shape",
        code: "const statusMap = { A: \"active\", I: \"inactive\" };\nfunction toCustomer(contact) {\n  return {\n    name: contact.first_name + \" \" + contact.last_name,\n    email: contact.email.toLowerCase(),\n    status: statusMap[contact.status] ?? \"unknown\",\n    createdAt: new Date(contact.created).toISOString(),\n  };\n}\nconsole.log(toCustomer({ first_name: \"Ada\", last_name: \"Lovelace\", email: \"ADA@X.COM\", status: \"A\", created: \"2024-01-05\" }));",
        explanation: "One pure function holds the whole mapping, so it is easy to test.",
      },
    ],
    howItWorks: md(
      "Keep mapping code in one place per integration. Validate input before mapping, convert types explicitly, and keep the source ID so you can link records back. Log records that fail mapping instead of dropping them silently.",
    ),
    whyItExists: "Integration is mostly about making different systems agree on what the data means.",
    whenToUse: "Use it at every boundary where data enters or leaves your system.",
    whenNotToUse: "Do not spread mapping logic through the app. Keep it at the edge so the rest of the code uses one shape.",
    commonMistakes: [
      "Ignoring time zones and date formats.",
      "Dropping records that fail to map instead of reporting them.",
      "Losing the source ID, so you cannot update or trace the record later.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write the mapping table for five fields between two made-up systems, with a note on any type conversion." },
      { difficulty: "Medium", prompt: "Extend the example to return an error list for contacts with a missing email instead of throwing." },
    ],
    interviewQuestions: [
      { question: "Where should mapping code live?", answer: "In one adapter layer at the edge of each integration, so the rest of the app only sees the internal shape." },
      { question: "How do you handle bad records during a sync?", answer: "Skip and report them with their IDs and reasons, so they can be fixed, and let the rest continue." },
    ],
    relatedTopics: ["schema-evolution", "api-connector-architecture"],
    keywords: ["mapping", "transformation", "ETL", "normalization"],
  },
  {
    id: "schema-evolution",
    title: "Schema evolution",
    level: "intermediate",
    description: "Phase 4 (Enterprise integration): coping with changes to another system's data fields over time.",
    explanation: md(
      "Systems change. A provider adds a field, renames one, changes a type or retires an endpoint. If your integration breaks every time, you will spend your life on repairs.",
      "Safer habits:\n- **Be tolerant when reading**: ignore unknown fields and use defaults for missing optional ones.\n- **Be strict where it matters**: fail loudly if a required field disappears.\n- **Pin an API version** where the provider offers it.\n- **Watch changelogs** and deprecation notices.",
    ),
    analogy: "It is like a road that gets a new lane or a detour: a good driver adapts to small changes and stops when the road is closed.",
    examples: [
      {
        title: "Tolerant reader with a required check",
        code: "function readOrder(raw) {\n  if (typeof raw.id !== \"string\") throw new Error(\"order.id missing\");\n  return {\n    id: raw.id,\n    total: Number(raw.total ?? 0),\n    currency: raw.currency ?? \"USD\",\n  };\n}\nconsole.log(readOrder({ id: \"o1\", total: \"12.5\", extra: true }));",
        explanation: "Extra fields are ignored and optional ones get defaults, but a missing id fails clearly.",
      },
    ],
    howItWorks: md(
      "Providers describe changes as backward compatible (adding fields) or breaking (removing or renaming). Validate responses at the edge, store the API version you built against, add monitoring for validation failures, and test against the new version before the old one is retired.",
    ),
    whyItExists: "Both sides evolve on their own schedules, and integrations sit between them.",
    whenToUse: "Apply these habits to every external integration from day one.",
    whenNotToUse: "Do not accept anything silently. A tolerant reader still needs to alert when something truly required is gone.",
    commonMistakes: [
      "Failing on any unknown field, so harmless additions break the integration.",
      "Defaulting a missing required field and sending bad data downstream.",
      "Missing the deprecation notice and discovering it on shutdown day.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Classify these changes as backward compatible or breaking: add a field, rename a field, change a string to a number, add an endpoint." },
      { difficulty: "Medium", prompt: "Add validation to the example so it logs a warning when total is not a number and rejects negative totals." },
    ],
    interviewQuestions: [
      { question: "What is a backward-compatible API change?", answer: "One that existing clients keep working with, such as adding an optional field. Removing or renaming fields breaks them." },
      { question: "What does being tolerant when reading mean?", answer: "Ignore fields you do not know and use defaults for optional ones, while still failing on missing required data." },
    ],
    relatedTopics: ["data-transformation-and-mapping", "third-party-api-failure-handling"],
    keywords: ["schema", "versioning", "deprecation", "compatibility"],
  },
  {
    id: "third-party-api-failure-handling",
    title: "Third-party API failure handling",
    level: "intermediate",
    description: "Phase 4 (Enterprise integration): keeping your system useful and honest when an external API is slow or down.",
    explanation: md(
      "Every external API will fail sometimes. Plan for it so one outage does not take your whole product down.",
      "Core tools:\n- **Timeouts**: never wait forever for a response.\n- **Retries with backoff** for temporary errors.\n- **Circuit breaker**: after repeated failures, stop calling for a short time and fail fast.\n- **Fallbacks**: serve cached data, queue the work for later, or show a clear message.\n- **Alerts and logs** so you know before the customer does.",
    ),
    analogy: "It is like a fuse box: when one circuit keeps failing, it trips so the rest of the house keeps its power.",
    examples: [
      {
        title: "Timeout with a cached fallback",
        code: "const cache = new Map();\nasync function getRate(currency) {\n  try {\n    const res = await fetch(\"https://api.example.com/rates/\" + currency, {\n      signal: AbortSignal.timeout(3000),\n    });\n    if (!res.ok) throw new Error(\"status \" + res.status);\n    const rate = await res.json();\n    cache.set(currency, rate);\n    return rate;\n  } catch (error) {\n    if (cache.has(currency)) return cache.get(currency);\n    throw error;\n  }\n}",
        explanation: "A slow or failed call falls back to the last good value, and only throws if there is none.",
      },
    ],
    howItWorks: md(
      "Decide per call what failure means: can the user continue without it, can the work wait in a queue, or must you stop? Add timeouts everywhere, retry only safe cases, and trip a circuit breaker so a dead API does not tie up your workers.",
    ),
    whyItExists: "You do not control the other side, but your customers still hold you responsible.",
    whenToUse: "Use these patterns on every call to a system you do not own.",
    whenNotToUse: "Do not hide failures. A fallback should tell users when data is stale, and logs should show every failure.",
    commonMistakes: [
      "Having no timeout, so a hung API freezes your own service.",
      "Serving stale data without saying it is stale.",
      "Retrying so aggressively that you keep a failing API down.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "For three features that use an external API, write what the user should see if that API is down." },
      { difficulty: "Medium", prompt: "Add a tiny circuit breaker to the example that skips calls for 30 seconds after three failures in a row." },
    ],
    interviewQuestions: [
      { question: "What is a circuit breaker?", answer: "It stops calls to a failing service for a short time so you fail fast and give it room to recover, then tries again." },
      { question: "A critical partner API is down. What happens in your system?", answer: "Calls time out quickly, work is queued or served from cache, users see a clear message and alerts fire. The queue is replayed when the API returns." },
    ],
    relatedTopics: ["retries-and-exponential-backoff", "external-api-sandbox-environments"],
    keywords: ["timeout", "circuit breaker", "fallback", "resilience"],
  },
  {
    id: "external-api-sandbox-environments",
    title: "External API sandbox environments",
    level: "beginner",
    description: "Phase 4 (Enterprise integration): safe test copies of external APIs where you can try things without real consequences.",
    explanation: md(
      "A **sandbox** is a test version of an API with fake data and fake money. You can build and test freely without charging real cards or emailing real customers.",
      "Sandboxes usually have their own base URL and their own credentials. Know their limits: they may be slower, have less data and differ from production in small ways.",
      "Keep sandbox and production settings separate, and make it obvious in logs which one you are talking to.",
    ),
    analogy: "It is like a flight simulator: you can crash as many times as you like and nobody gets hurt.",
    examples: [
      {
        title: "Choose the base URL from config",
        code: "const config = {\n  sandbox: { baseUrl: \"https://sandbox.api.example.com\", key: process.env.SANDBOX_KEY },\n  production: { baseUrl: \"https://api.example.com\", key: process.env.PROD_KEY },\n};\nconst env = process.env.APP_ENV === \"production\" ? \"production\" : \"sandbox\";\nconsole.log(\"using\", env, config[env].baseUrl);",
        explanation: "Default to the sandbox, so a missing setting can never send test traffic to production.",
      },
    ],
    howItWorks: md(
      "Create a sandbox account, get test credentials, and use the provider's test data and special test values (such as test card numbers). Run your integration tests there. Before go-live, do a final check in production with a small, safe, real action.",
    ),
    whyItExists: "Testing against live systems risks real money, real data and real customers.",
    whenToUse: "Use it for development, automated tests and demos.",
    whenNotToUse: "Do not assume a passing sandbox means production works. Behaviour and limits can differ, so verify after launch.",
    commonMistakes: [
      "Mixing sandbox keys and production URLs.",
      "Assuming production behaves exactly like the sandbox.",
      "Testing destructive actions against production because the sandbox lacked the data.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Find a public API with a sandbox and write down its base URL, how to get test credentials and one test value it documents." },
      { difficulty: "Medium", prompt: "Write a config loader like the example that refuses to start in production without all production variables." },
    ],
    interviewQuestions: [
      { question: "Why use a sandbox?", answer: "It lets you build and test without real money, customers or data being affected." },
      { question: "What are the risks of relying on a sandbox?", answer: "It may differ from production in data, limits and speed, so some problems appear only after launch." },
    ],
    relatedTopics: ["integration-testing-phase-4", "credential-management"],
    keywords: ["sandbox", "test environment", "staging"],
  },
  {
    id: "mcp-fundamentals",
    title: "MCP fundamentals",
    level: "intermediate",
    description: "Phase 4 (Enterprise integration): the Model Context Protocol, a standard way to connect AI apps to tools and data.",
    explanation: md(
      "The **Model Context Protocol (MCP)** is an open standard for connecting AI applications to external tools and data. Instead of writing a custom integration for every pair of app and system, a system exposes an **MCP server** once and any MCP-capable app can use it.",
      "An MCP server can offer:\n- **Tools**: actions the model can call, such as \"create_ticket\".\n- **Resources**: data the app can read, such as files or records.\n- **Prompts**: reusable prompt templates.",
      "The AI app contains an **MCP client** that connects to servers, lists what they offer and calls them.",
    ),
    analogy: "It is like a USB port: one standard plug lets many devices work with many computers.",
    examples: [],
    howItWorks: md(
      "The client connects to the server (locally over standard input and output, or remotely over HTTP). It asks which tools exist, receives names, descriptions and input schemas, and passes them to the model. When the model asks for a tool, the client calls the server and returns the result. Treat tool results and server descriptions as untrusted input, and apply permission checks.",
    ),
    whyItExists: "Without a standard, every AI app and every system needs its own custom connector.",
    whenToUse: "Use it when AI apps need access to your systems or customer systems through a common interface.",
    whenNotToUse: "Do not add it for a single simple call you can make directly with a normal API client, and never expose powerful tools without access controls.",
    commonMistakes: [
      "Exposing broad tools such as arbitrary SQL with no limits.",
      "Trusting tool descriptions and results from third-party servers as safe.",
      "Giving the server one powerful credential instead of scoped access.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Choose a system you know and list three tools and two resources an MCP server for it could offer." },
      { difficulty: "Medium", prompt: "For one of those tools, write its name, a clear description and a JSON Schema for its inputs, and decide what permission it needs." },
    ],
    interviewQuestions: [
      { question: "What problem does MCP solve?", answer: "It standardizes how AI apps connect to tools and data, so one server works with many clients instead of one custom integration per pair." },
      { question: "What are the security concerns with MCP?", answer: "Servers may expose powerful actions, and their descriptions and results can contain malicious instructions. Use least-privilege access, approvals for risky actions and treat outputs as untrusted." },
    ],
    relatedTopics: ["api-connector-architecture", "api-authentication"],
    keywords: ["MCP", "tools", "resources", "AI integration"],
  },
  {
    id: "api-connector-architecture",
    title: "API connector architecture",
    level: "advanced",
    description: "Phase 4 (Enterprise integration): structuring reusable code that connects your system to an external API.",
    explanation: md(
      "A **connector** is a module that owns all communication with one external system. The rest of your app talks to the connector, never to the external API directly.",
      "A good connector has clear layers:\n- **Client**: HTTP calls, auth, timeouts, retries and rate limits.\n- **Mapper**: converts external data to your internal shape.\n- **Sync logic**: pagination, cursors, scheduling and webhooks.\n- **Interface**: a small set of methods your app uses, such as `listCustomers`.",
    ),
    analogy: "It is like a travel adapter: your devices keep one plug shape, and the adapter handles each country's socket.",
    examples: [
      {
        title: "A connector interface hides the vendor",
        code: "class CrmConnector {\n  constructor(client) {\n    this.client = client;\n  }\n  async listCustomers() {\n    const rows = await this.client.get(\"/contacts\");\n    return rows.map((row) => ({ id: String(row.id), name: row.full_name }));\n  }\n}\nconst fakeClient = { get: async () => [{ id: 1, full_name: \"Ada\" }] };\nconsole.log(await new CrmConnector(fakeClient).listCustomers());",
        explanation: "The app calls listCustomers and never sees the vendor's field names, and the client can be faked in tests.",
      },
    ],
    howItWorks: md(
      "Inject the HTTP client and the credentials so tests can replace them. Keep vendor details inside the connector. Log requests with correlation IDs, and expose health and last-sync status so you can see problems early. When the customer switches vendors, only the connector changes.",
    ),
    whyItExists: "Scattered API calls make code fragile and hard to test. One place per integration keeps changes small.",
    whenToUse: "Use it for any integration you expect to maintain, reuse across customers or test thoroughly.",
    whenNotToUse: "Do not build a large framework for a one-off script. A single small function can be enough.",
    commonMistakes: [
      "Calling the vendor API directly from many places in the app.",
      "Letting vendor field names leak into the rest of the code.",
      "Hard-wiring credentials and the HTTP client so nothing can be tested.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List the methods a connector for a ticketing system should expose to your app, using your own names." },
      { difficulty: "Medium", prompt: "Write a connector like the example for a made-up API, plus a fake client and a check that it maps fields correctly." },
    ],
    interviewQuestions: [
      { question: "Why isolate an external API behind a connector?", answer: "It keeps vendor details in one place, makes the code testable with a fake, and means a vendor change touches only the connector." },
      { question: "What belongs inside a connector?", answer: "Auth, HTTP, retries, rate limits, mapping, pagination and sync logic. The app sees only a small interface." },
    ],
    relatedTopics: ["data-transformation-and-mapping", "credential-management", "integration-testing-phase-4"],
    keywords: ["connector", "adapter", "integration architecture"],
  },
  {
    id: "credential-management",
    title: "Credential management",
    level: "intermediate",
    description: "Phase 4 (Enterprise integration): storing, using and rotating customer and API secrets safely.",
    explanation: md(
      "Integrations run on secrets: API keys, client secrets, tokens, passwords and certificates. Losing one can expose a customer's data, so handle them with care.",
      "Good practice:\n- Store secrets in a **secret manager** or encrypted store, not in code, Git or chat.\n- Give each customer and environment its own credentials.\n- Request the **least permissions** needed.\n- **Rotate** secrets regularly and after any suspected leak.\n- Never print secrets in logs or error messages.",
    ),
    analogy: "It is like keys in a locked key cabinet: each person signs out only the key they need and returns it.",
    examples: [
      {
        title: "Load a required secret and redact it for logs",
        code: "function requireSecret(name) {\n  const value = process.env[name];\n  if (!value) throw new Error(name + \" is not set\");\n  return value;\n}\nfunction redact(secret) {\n  return secret.slice(0, 4) + \"...\";\n}\nconst key = requireSecret(\"EXAMPLE_API_KEY\");\nconsole.log(\"using key\", redact(key));",
        explanation: "Fail early with a clear message when a secret is missing, and show only a short prefix in logs.",
      },
    ],
    howItWorks: md(
      "Secrets are injected at runtime from the secret manager. Access is limited by role and audited. Rotation means creating a new secret, deploying it, then revoking the old one. For customer credentials, store them encrypted per tenant and tell the customer how to revoke access.",
    ),
    whyItExists: "Leaked credentials are one of the most common causes of data breaches.",
    whenToUse: "Apply it to every secret from the first prototype onward.",
    whenNotToUse: "There is no case where plain-text secrets in code are acceptable, not even in a private repo.",
    commonMistakes: [
      "Committing secrets to Git, where they stay in history even after deletion.",
      "Sharing one powerful credential across customers and environments.",
      "Logging full requests, including Authorization headers.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a short checklist of where secrets must never appear and one safe place to keep each type." },
      { difficulty: "Medium", prompt: "Add a startup check to a small app that verifies all required secrets are set and prints only redacted values." },
    ],
    interviewQuestions: [
      { question: "A secret was committed to Git. What do you do?", answer: "Treat it as leaked: revoke and rotate it immediately, then remove it from the code. Deleting the commit alone is not enough." },
      { question: "How do you handle credentials for many customers?", answer: "Store each customer's credentials separately and encrypted, use least-privilege scopes, and make rotation and revocation easy." },
    ],
    relatedTopics: ["api-keys", "webhook-signature-verification"],
    keywords: ["secrets", "rotation", "secret manager", "least privilege"],
  },
  {
    id: "integration-testing-phase-4",
    title: "Integration testing",
    level: "intermediate",
    description: "Phase 4 (Enterprise integration): checking that your code really works with the external systems it connects to.",
    explanation: md(
      "**Integration tests** check that your code works with another system: the right requests go out, and real responses are handled correctly. Unit tests alone cannot show that.",
      "Common approaches:\n- **Sandbox tests**: call the provider's test environment.\n- **Mock servers**: a fake HTTP server returning recorded or hand-written responses.\n- **Contract tests**: check that responses still match the shape you expect.\n- **Failure tests**: simulate timeouts, 429s, 500s and malformed bodies.",
    ),
    analogy: "It is like a dress rehearsal with the full cast before opening night, instead of each actor practicing alone.",
    examples: [
      {
        title: "Test a call against a local fake server",
        code: "import http from \"node:http\";\nimport assert from \"node:assert\";\nconst server = http.createServer((req, res) => {\n  res.setHeader(\"Content-Type\", \"application/json\");\n  res.end(JSON.stringify({ id: \"c1\", full_name: \"Ada\" }));\n}).listen(0);\nconst { port } = server.address();\nconst res = await fetch(\"http://localhost:\" + port + \"/contacts/c1\");\nassert.deepStrictEqual(await res.json(), { id: \"c1\", full_name: \"Ada\" });\nserver.close();\nconsole.log(\"ok\");",
        explanation: "A tiny local server stands in for the vendor, so the test is fast and repeatable.",
      },
    ],
    howItWorks: md(
      "Keep most tests on mocks for speed and control, including error cases. Run a smaller set against the sandbox to catch real differences. Keep test data identifiable and clean it up afterward. Run tests in CI so schema changes show up early.",
    ),
    whyItExists: "Most integration bugs live at the boundary: wrong field names, unexpected nulls, auth failures and rate limits.",
    whenToUse: "Use it for every integration, especially before go-live and after changing connector code.",
    whenNotToUse: "Do not run heavy tests against production or against real customer data.",
    commonMistakes: [
      "Testing only the happy path and never timeouts or bad responses.",
      "Relying only on mocks that drift away from the real API.",
      "Leaving test data behind in shared sandboxes.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List five failure cases you would test for a payments integration, for example timeout, 429, malformed JSON." },
      { difficulty: "Medium", prompt: "Extend the fake server example to return 500 on the first call and success on the second, and test that your retry code handles it." },
    ],
    interviewQuestions: [
      { question: "Mocks or a sandbox for integration tests?", answer: "Both. Mocks are fast and let you simulate failures. A smaller set of sandbox tests catches differences between the mock and the real API." },
      { question: "What is a contract test?", answer: "A test that checks the other system's responses still match the shape your code expects, so changes are caught early." },
    ],
    relatedTopics: ["external-api-sandbox-environments", "api-connector-architecture"],
    keywords: ["integration testing", "mock server", "contract test", "sandbox"],
  },
];
