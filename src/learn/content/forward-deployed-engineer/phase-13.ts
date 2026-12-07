import type { Topic } from "../../types/content";

export const phase13Topics: Topic[] = [
  {
    "id": "unit-testing-ai-systems",
    "title": "Unit testing AI systems",
    "level": "advanced",
    "description": "Phase 13 (AI evaluation and reliability): test the deterministic code around the model, and replace the model with a scripted fake so tests are fast, free and repeatable.",
    "explanation": "A **unit test** checks one small piece of code in isolation and gives the same answer every time. A model call breaks both rules: it is slow, costs money, needs a network, and returns different wording on each run. So you do **not** unit test the model. You unit test **everything around it**: building the prompt, parsing and validating the reply, choosing a route, retrying, handling errors and timeouts.\n\nThe tool that makes this possible is a **test double**: a stand-in for the model with the same call shape. Common kinds:\n- **Stub**: always returns a fixed reply (`'{\"team\":\"billing\"}'`).\n- **Scripted fake**: returns a list of replies in order, including thrown errors, so you can simulate 'timeout, then garbage, then success'.\n- **Spy**: records the prompts it received so you can assert on what your code sent.\nA good design passes the model in as a parameter (**dependency injection**) instead of importing a global client, which is what lets a test swap it.\n\nWhat to assert, in priority order:\n1. **The reply boundary**: valid output parses; empty output, prose around the JSON, a markdown code fence, a wrong enum value, a missing field and a refusal are all rejected with a clear typed error, never silently accepted.\n2. **The prompt boundary**: user text is included, injected instructions are not able to remove your system rules.\n3. **Failure policy**: how many retries, what backoff, what happens after the last one (fallback, queue for a human, or an error to the caller).\n4. **Side effects**: nothing is written, sent or charged when parsing fails.\n\n**What actually goes wrong in production**\n- **Parser trusted the model.** The reply was 'Sure! Here is the JSON: ...' and `JSON.parse` threw in a request handler, returning 500 to the customer. Fix: tests with ten real malformed replies collected from logs; the parser returns a typed error and the caller falls back.\n- **Retry storm.** A timeout test never existed, so a slow provider caused 3 retries per request, tripling load exactly when the provider was struggling. Fix: a scripted fake that always fails, asserting the call count is capped and that the final failure is surfaced.\n- **Mock drifts from reality.** The fake returns clean JSON forever, tests are green, and production sees fenced code blocks. Fix: every production parse failure becomes a new fixture in the test suite, and a small contract check against the real model runs separately (see integration testing).",
    "analogy": "Testing a car's dashboard warning lights by feeding them fake sensor signals instead of driving the car: you learn whether the dashboard reacts correctly, not whether the engine is good.",
    "examples": [
      {
        "title": "Validate model output with a stub (runnable, plain Node)",
        "language": "javascript",
        "code": "const assert = require(\"node:assert\");\n\nconst TEAMS = [\"billing\", \"technical\"];\n\nfunction parseTeam(raw) {\n  let data;\n  try {\n    data = JSON.parse(raw);\n  } catch {\n    throw new Error(\"not json\");\n  }\n  if (!TEAMS.includes(data.team)) throw new Error(\"bad team\");\n  return data.team;\n}\n\nconst routeTicket = async (model, text) => parseTeam(await model(\"Classify: \" + text));\nconst mock = (reply) => async () => reply;\n\n(async () => {\n  assert.equal(await routeTicket(mock('{\"team\":\"billing\"}'), \"refund\"), \"billing\");\n  await assert.rejects(routeTicket(mock(\"Sure! billing\"), \"x\"), /not json/);\n  await assert.rejects(routeTicket(mock('{\"team\":\"sales\"}'), \"x\"), /bad team/);\n  await assert.rejects(routeTicket(mock(\"\"), \"x\"), /not json/);\n  console.log(\"4 tests passed\");\n})();",
        "explanation": "Four tests, no network, finishes instantly. The stub stands in for the model, so the tests cover only our parsing and validation.",
        "walkthrough": [
          {
            "code": "const TEAMS = [\"billing\", \"technical\"];",
            "explanation": "The closed set of values we accept. Anything else from the model is an error, not a guess."
          },
          {
            "code": "try { data = JSON.parse(raw); } catch { throw new Error(\"not json\"); }",
            "explanation": "Turns a parser crash into a named, expected error the caller can handle."
          },
          {
            "code": "if (!TEAMS.includes(data.team)) throw new Error(\"bad team\");",
            "explanation": "Validation at the boundary: valid JSON is not the same as a valid answer."
          },
          {
            "code": "const mock = (reply) => async () => reply;",
            "explanation": "The model stub. It has the same shape as a real call (async, returns text) so the code under test cannot tell the difference."
          }
        ]
      },
      {
        "title": "Scripted fake: timeouts, garbage, then success (runnable, plain Node)",
        "language": "javascript",
        "code": "const assert = require(\"node:assert\");\nfunction scriptedModel(steps) {\n  const calls = [];\n  const model = async (prompt) => {\n    const step = steps[calls.push(prompt) - 1];\n    if (step instanceof Error) throw step;\n    return step;\n  };\n  model.calls = calls;\n  return model;\n}\nasync function askWithRetry(model, prompt, maxAttempts = 3) {\n  let lastError;\n  for (let attempt = 1; attempt <= maxAttempts; attempt++) {\n    try {\n      return JSON.parse(await model(prompt));\n    } catch (error) {\n      lastError = error;\n    }\n  }\n  throw new Error(\"gave up after \" + maxAttempts + \" attempts: \" + lastError.message);\n}\n(async () => {\n  const flaky = scriptedModel([new Error(\"timeout\"), \"oops\", '{\"team\":\"billing\"}']);\n  assert.deepEqual(await askWithRetry(flaky, \"p\"), { team: \"billing\" });\n  assert.equal(flaky.calls.length, 3);\n  const dead = scriptedModel(Array(3).fill(new Error(\"timeout\")));\n  await assert.rejects(askWithRetry(dead, \"p\"), /gave up after 3 attempts: timeout/);\n  console.log(\"retry tests passed, dead model called\", dead.calls.length, \"times\");\n})();",
        "explanation": "The fake replays a script of one thrown timeout, one bad reply, then good JSON. The second case proves the retry loop is capped at 3 calls and fails loudly instead of looping. This is the failure-handling example."
      }
    ],
    "howItWorks": "Structure the code as a thin edge and a pure core. The edge makes the network call; the core builds prompts, parses replies and decides what to do next. Tests drive the core with fakes.\n- Pass the model function in (constructor argument or parameter), never import it inside the logic.",
    "whyItExists": "Model calls are slow, billed and non-deterministic, so tests that depend on them are flaky and expensive and get ignored. Isolating the deterministic code gives fast feedback on the part you fully control.",
    "whenToUse": "On every piece of logic that touches model input or output: parsers, validators, routers, retry and fallback code, prompt builders.",
    "whenNotToUse": "Do not use unit tests to judge answer quality or to pin exact wording; that is brittle and proves nothing about real behavior. Use evaluation datasets for quality and integration tests for wiring. Do not mock so much that the test only checks the mock.",
    "commonMistakes": [
      "Asserting exact model-style text in a fake and then comparing the whole prompt string, so any harmless prompt edit breaks many tests.",
      "Only testing the happy reply. The failures that page you at night (empty, fenced, truncated, refusal, timeout) are the ones to cover.",
      "Calling the real model in a unit test with a low temperature and hoping it is deterministic. Output can still vary by provider and version.",
      "Importing the client inside the function, which makes substitution impossible without patching modules.",
      "Never adding production failures back as fixtures, so the fake slowly stops resembling reality."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List which parts of an 'summarize this email' feature are deterministic code (testable with unit tests) and which part is the model. Draw the boundary and mark where a stub plugs in."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a `parseInvoice(raw)` function that accepts model JSON with `total` (number) and `currency` (ISO code). Write 6 tests with a stub: valid, empty string, fenced JSON, wrong type, unknown currency, extra prose."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a ticket router that calls an injected `model(prompt)`. Add a retry (max 3) and a fallback team 'triage'. Cover it with a scripted fake and a spy that asserts the user text appears in the prompt."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: make the fake return a 10 MB reply, a reply with a null byte, and a never-resolving promise. Add a timeout and size cap to your code so each case ends in a typed error, and test all three."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page 'testing the AI layer' guide for a customer team: the seam where the model is injected, the fixture naming scheme, the rule that production failures become fixtures, and the command that runs the suite."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why not unit test the model itself?",
        "answer": "Its output is slow, costly and varies run to run, so assertions would be flaky and say little. Unit tests should cover code you control: parsing, validation, routing, retries."
      },
      {
        "question": "What is the difference between a stub, a fake and a spy?",
        "answer": "A stub returns fixed values. A fake has simplified working behavior, such as a scripted sequence of replies and errors."
      },
      {
        "question": "Your parser passes all tests but production still crashes on model output. What do you do?",
        "answer": "Capture the real raw reply from logs (with privacy care), add it as a fixture, and make the parser handle it with a typed error and a fallback. Then ask why the fixtures missed it, for example fenced JSON, and add a class of cases rather than one."
      },
      {
        "question": "How do you test a retry policy for a flaky provider?",
        "answer": "Inject a scripted fake that throws then succeeds, and another that always fails. Assert the success value, the exact call count, the final error type, and that no side effect happened on total failure."
      },
      {
        "question": "A teammate wants to snapshot the exact prompt in tests. Opinion?",
        "answer": "It is brittle: every wording change breaks tests without catching bugs. Assert on properties instead: the user text is present, the system rules are present, the length is under budget."
      },
      {
        "question": "How do you keep mocks from drifting away from the real model?",
        "answer": "Turn every real production failure into a fixture, and run a small contract test against the real model on a schedule or before release that checks only the output shape. Treat the mock as a hypothesis the contract test keeps honest."
      }
    ],
    "relatedTopics": [
      "integration-testing-phase-13",
      "evaluation-datasets",
      "regression-testing",
      "error-monitoring"
    ],
    "keywords": [
      "unit test",
      "mock",
      "stub",
      "fake model",
      "dependency injection",
      "parsing",
      "retry",
      "fixtures"
    ]
  },
  {
    "id": "integration-testing-phase-13",
    "title": "Integration testing",
    "level": "advanced",
    "description": "Phase 13 (AI evaluation and reliability): check that your API, database, queue and model client work together, with real or sandboxed dependencies.",
    "explanation": "An **integration test** runs several real pieces together: the HTTP layer, validation, the database, a queue, and the model client. Unit tests pass when each part is right alone; integration tests catch the bugs **between** parts: a column that does not exist, a JSON field named differently on each side, a missing permission, a timeout set shorter than the slowest dependency.\n\nThe central design question is **which dependencies are real**. A practical ladder:\n- **Real and local**: your own code plus a throwaway database started per test run. Cheap, and it finds most wiring bugs.\n- **Stubbed at the network edge**: the model provider replaced by a local fake server or a recorded response (**record and replay**).\n- **Real, rarely**: a small **contract test** against the live model, run on a schedule or before release, that checks only the *shape* of the output (valid JSON, required fields), never exact wording.\n\nWhy not always hit the real model? Cost, speed, rate limits, and flakiness from non-determinism. Why not always stub it? A stub never changes, so it cannot notice when the provider changes a response format, deprecates a model, or starts returning a new field.\n\n**What actually goes wrong in production**\n- **Schema drift.** A migration renamed a column and unit tests, which mock the database, stayed green. The integration test with a real database fails at once. Fix: run migrations in test setup.\n- **Dirty shared state.** Tests pass alone and fail together because one leaves rows behind. Fix: fresh database or unique ids per test, cleanup even on failure.\n- **Failure leaks a side effect.** The model returns garbage after the row was already saved, so the customer sees a half-finished job. Fix: a test that forces a bad model reply and asserts both the error status and that nothing was stored.",
    "analogy": "Unit tests check each bike part on the bench; an integration test rides the assembled bike down the street to see if the chain, gears and brakes actually work together.",
    "examples": [
      {
        "title": "API plus store, model injected (runnable, Node 18+)",
        "language": "javascript",
        "code": "const http = require(\"node:http\");\nconst assert = require(\"node:assert\");\nfunction createApp(db, model) {\n  return http.createServer(async (req, res) => {\n    const send = (code, body) => res.writeHead(code).end(JSON.stringify(body));\n    if (req.method === \"POST\") {\n      let raw = \"\";\n      for await (const chunk of req) raw += chunk;\n      const { text } = JSON.parse(raw);\n      const id = db.size + 1;\n      db.set(id, { text, team: await model(text) });\n      return send(201, { id });\n    }\n    const row = db.get(Number(req.url.split(\"/\").pop()));\n    return row ? send(200, row) : send(404, { error: \"not found\" });\n  });\n}\n(async () => {\n  const server = createApp(new Map(), async () => \"billing\").listen(0);\n  await new Promise((resolve) => server.once(\"listening\", resolve));\n  const base = \"http://127.0.0.1:\" + server.address().port;\n  const body = JSON.stringify({ text: \"refund\" });\n  const { id } = await (await fetch(base + \"/jobs\", { method: \"POST\", body })).json();\n  const get = await fetch(base + \"/jobs/\" + id);\n  assert.equal(get.status, 200);\n  assert.deepEqual(await get.json(), { text: \"refund\", team: \"billing\" });\n  assert.equal((await fetch(base + \"/jobs/99\")).status, 404);\n  server.close();\n  console.log(\"integration test passed\");\n})();",
        "explanation": "An in-process HTTP server on a random free port, a Map standing in for the database, and a stub model. The test makes real HTTP calls with `fetch`, so routing, JSON encoding and status codes are exercised. Needs Node 18+ for `fetch`.",
        "walkthrough": [
          {
            "code": "function createApp(db, model) { return http.createServer(...) }",
            "explanation": "Store and model are arguments, so the test chooses what is real."
          },
          {
            "code": "createApp(new Map(), async () => \"billing\").listen(0);",
            "explanation": "Port 0 asks the OS for a free port, so runs never collide."
          },
          {
            "code": "await new Promise((resolve) => server.once(\"listening\", resolve));",
            "explanation": "Wait until the server is actually accepting connections before sending requests."
          },
          {
            "code": "await fetch(base + \"/jobs\", { method: \"POST\", body })",
            "explanation": "A real HTTP request through the full handler path."
          }
        ]
      },
      {
        "title": "Bad model output must not leave side effects (runnable, Node 18+)",
        "language": "javascript",
        "code": "const http = require(\"node:http\"), assert = require(\"node:assert\");\nfunction createApp(db, model) {\n  return http.createServer(async (req, res) => {\n    let raw = \"\";\n    for await (const chunk of req) raw += chunk;\n    try {\n      const team = JSON.parse(await model(JSON.parse(raw).text)).team;\n      if (![\"billing\", \"technical\"].includes(team)) throw new Error(\"bad team\");\n      db.push({ team });\n      res.writeHead(201).end(\"{}\");\n    } catch (error) {\n      res.writeHead(502).end(JSON.stringify({ error: \"model output rejected\" }));\n    }\n  });\n}\nasync function post(model) {\n  const db = [];\n  const server = createApp(db, model).listen(0);\n  await new Promise((resolve) => server.once(\"listening\", resolve));\n  const url = \"http://127.0.0.1:\" + server.address().port;\n  const response = await fetch(url, { method: \"POST\", body: '{\"text\":\"hi\"}' });\n  server.close();\n  return { status: response.status, saved: db.length };\n}\n(async () => {\n  assert.deepEqual(await post(async () => '{\"team\":\"billing\"}'), { status: 201, saved: 1 });\n  assert.deepEqual(await post(async () => \"I am sorry, I cannot help\"), { status: 502, saved: 0 });\n  assert.deepEqual(await post(async () => { throw new Error(\"timeout\"); }), { status: 502, saved: 0 });\n  console.log(\"bad model output never reaches the database\");\n})();",
        "explanation": "Three runs: valid reply (201, one row saved), prose reply and thrown timeout (both 502, zero rows). The `saved` assertion is the point: no partial write may remain."
      }
    ],
    "howItWorks": "A reliable integration test has four stages: **arrange** (start dependencies, apply the schema, seed data), **act** (call the system through its public interface: HTTP, queue message, CLI), **assert** (response, stored state, emitted events, calls made to fakes), and **clean up** (always, even on failure).\n- Start servers on random ports and wait for readiness; never sleep a fixed time.",
    "whyItExists": "Most production failures in AI features sit at seams: configuration, schemas, permissions, timeouts, response formats. Unit tests with mocks cannot see them.",
    "whenToUse": "For the main user flows, for every failure path with a side effect (payments, emails, writes), after any schema, config or dependency change, and before handing a deployment to a customer team.",
    "whenNotToUse": "Do not use integration tests to explore every input variation; that belongs in cheap unit tests. Do not use them to measure answer quality, which needs an evaluation dataset.",
    "commonMistakes": [
      "Using a fixed sleep to wait for a server instead of polling for readiness, which is slow and still flaky.",
      "Sharing one database between tests with no isolation, so order of execution decides pass or fail.",
      "Calling the live model on every commit: slow, billed, rate limited and flaky.",
      "Asserting exact model text in a live test instead of structure, then 'fixing' failures by loosening to nothing.",
      "Testing only success. The tests that matter prove that a failed model call leaves no half-written data."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For a document-summary API (upload, queue, model, store), draw the boxes and mark each seam where an integration test could catch a bug unit tests would miss. Label which dependency is real and which is faked in CI."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the example server with a `DELETE /jobs/:id` route and write an integration test: create, delete, then confirm a GET returns 404. Make the test start and stop its own server."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: give a small support-ticket API a throwaway database, run migrations in test setup, and test create, fetch and a model-failure path."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: make the stub model hang forever, return HTTP 500, return a 5 MB body, and return valid JSON with a wrong schema."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the README section 'How we test this system': what runs per pull request and nightly, how the live contract test works, how to record a fixture, who to tell on failure."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between a unit test and an integration test?",
        "answer": "A unit test isolates one piece of code with fakes for its dependencies. An integration test runs several real components together to catch wiring problems such as schemas, config, permissions and serialization."
      },
      {
        "question": "How do you handle the model in integration tests?",
        "answer": "Commonly with a local stub server or a recorded response for every commit, which is deterministic and free. Add a small live contract test, run on a schedule or before release, that asserts only the response shape."
      },
      {
        "question": "Tests pass locally but fail in CI. What do you check first?",
        "answer": "Differences in environment: ports, timing, database state, missing environment variables, test order and shared state. Look for fixed sleeps and hardcoded paths."
      },
      {
        "question": "A model call fails halfway through a job. How would you test the handling?",
        "answer": "Force the failure with a stub at that exact step, then assert the status the caller sees, that retries are capped, and that stored state is consistent (no half-written record, or an explicit failed status). Also test that a later retry does not duplicate side effects."
      },
      {
        "question": "Your integration suite takes 25 minutes and people skip it. What do you do?",
        "answer": "Split it: a fast smoke subset on every pull request and the full suite nightly. Remove tests that duplicate unit coverage, parallelize with isolated data, and share expensive setup such as database startup."
      },
      {
        "question": "How do you keep recorded model responses from going stale?",
        "answer": "Record with a script that anyone can rerun, store the model name and date beside each fixture, and run the live contract test periodically to flag when real output no longer matches. Refresh recordings deliberately when you change the prompt or model, not by accident."
      }
    ],
    "relatedTopics": [
      "unit-testing-ai-systems",
      "regression-testing",
      "error-monitoring",
      "production-ai-incident-handling"
    ],
    "keywords": [
      "integration test",
      "contract test",
      "record and replay",
      "test database",
      "stub server",
      "CI",
      "test isolation"
    ]
  },
  {
    "id": "evaluation-datasets",
    "title": "Evaluation datasets",
    "level": "advanced",
    "description": "Phase 13 (AI evaluation and reliability): a representative set of inputs with expected qualities that turns 'it seems better' into a measured score.",
    "explanation": "An **evaluation dataset** (eval set) is a collection of realistic inputs, each paired with what a good result looks like. You run your system over every row, score each result, and compare the totals. It replaces opinions ('this prompt feels better') with numbers you can track across prompt, model and code changes.\n\nEach row typically holds an **input**, an **expected** value or a list of **criteria**, and **metadata** such as a tag ('common', 'hard', 'edge'), the source, and who labeled it. The expected side varies by task: an exact label for classification, required facts and forbidden claims for free text, the right tool call for agents, relevant document ids for retrieval. Free text is often scored by rules, a rubric, a judge model or a human (see the related topics).\n\nBuilding one that you can trust:\n1. **Sample real traffic** (with consent, and after removing personal data) instead of inventing inputs; invented ones are cleaner than real life.\n2. **Cover the mix**: mostly common cases, plus deliberate hard, ambiguous, adversarial, multilingual and empty inputs. Tag each so you can report **per slice**, since an overall 90 percent can hide a 40 percent slice that matters most to the customer.\n3. **Label carefully**: two people label a sample and you measure agreement; disagreements reveal unclear rules, which you fix in written guidelines.\n4. **Split**: a **dev set** you tune against and a **held-out test set** you look at rarely. Tuning on the set you report is how you fool yourself.\n\n**Size and noise.** A score on 20 examples is a rough hint, not a measurement: one example is 5 points. Report counts (18/20), and when comparing two versions, remember differences smaller than the noise are not real. Start small (30 to 100 well-chosen rows is common) and grow it from every production failure.\n\n**What actually goes wrong in production**\n- **Leakage.** Eval examples were copied into the prompt as few-shot examples, so scores soar and real quality does not. Fix: automatic overlap check between prompt/tuning data and the eval set, plus a held-out set.\n- **Stale or unrepresentative set.** The product launched in a new country and the set has no such inputs, so the dashboard says 94 percent while customers complain. Fix: refresh from recent traffic on a schedule and add every escalated case.\n- **Wrong labels.** A mislabeled row makes a correct answer count as a failure, and the team 'fixes' the prompt in the wrong direction. Fix: review the top failures by hand first; half the time the label is the bug.",
    "analogy": "A school exam with the same questions every time, so a change in score means the student changed, not the test. If the student saw the answer sheet beforehand, the score means nothing.",
    "examples": [
      {
        "title": "Score a classifier overall and per slice (runnable, plain Node)",
        "language": "javascript",
        "code": "const dataset = [\n  { input: \"I want my money back\", expected: \"billing\", tag: \"common\" },\n  { input: \"Charged twice for order 42\", expected: \"billing\", tag: \"common\" },\n  { input: \"App crashes on login\", expected: \"technical\", tag: \"common\" },\n  { input: \"cant sign in, also charged?\", expected: \"billing\", tag: \"hard\" },\n  { input: \"\", expected: \"technical\", tag: \"edge\" },\n];\n\nfunction evaluate(classify, rows) {\n  const slices = {};\n  for (const row of rows) {\n    const slice = (slices[row.tag] ??= { correct: 0, total: 0 });\n    slice.total++;\n    if (classify(row.input) === row.expected) slice.correct++;\n  }\n  const correct = Object.values(slices).reduce((sum, s) => sum + s.correct, 0);\n  return { overall: correct / rows.length, slices };\n}\n\nconst keywordClassifier = (text) => (/money|charged|refund/.test(text) ? \"billing\" : \"technical\");\nconst result = evaluate(keywordClassifier, dataset);\nconsole.log(\"overall\", result.overall);\nfor (const [tag, s] of Object.entries(result.slices)) console.log(tag, s.correct + \"/\" + s.total);",
        "explanation": "A five-row eval set with tags. The keyword classifier scores 0.8 overall, but the per-slice view shows the miss is in 'common': its regex is case-sensitive, so 'Charged twice' is routed wrongly. Numbers are illustrative; a real set needs far more rows.",
        "walkthrough": [
          {
            "code": "{ input: \"...\", expected: \"billing\", tag: \"hard\" }",
            "explanation": "Each row has an input, the answer we expect, and a tag used for slicing."
          },
          {
            "code": "const slice = (slices[row.tag] ??= { correct: 0, total: 0 });",
            "explanation": "Create the counter for a tag the first time we see it, then reuse it."
          },
          {
            "code": "if (classify(row.input) === row.expected) slice.correct++;",
            "explanation": "The scorer. For free text this line would be a rubric, rules or a judge."
          },
          {
            "code": "const correct = Object.values(slices).reduce(...)",
            "explanation": "Overall accuracy is derived from the slices, so the numbers always agree."
          }
        ]
      },
      {
        "title": "Failure cases: leakage and tiny-sample noise (runnable, plain Node)",
        "language": "javascript",
        "code": "const normalize = (text) => text.toLowerCase().replace(/[^a-z0-9 ]/g, \"\").replace(/\\s+/g, \" \").trim();\n\nfunction findLeaks(tuningInputs, evalInputs) {\n  const seen = new Set(tuningInputs.map(normalize));\n  return evalInputs.filter((input) => seen.has(normalize(input)));\n}\n\nfunction wilson(correct, total, z = 1.96) {\n  const p = correct / total;\n  const denominator = 1 + (z * z) / total;\n  const center = (p + (z * z) / (2 * total)) / denominator;\n  const margin = (z * Math.sqrt((p * (1 - p)) / total + (z * z) / (4 * total * total))) / denominator;\n  return [center - margin, center + margin].map((x) => Math.round(x * 100) / 100);\n}\n\nconst tuning = [\"Where is my refund?\", \"App crashes on login\"];\nconst evalSet = [\"where is my REFUND\", \"Invoice shows wrong VAT\"];\nconsole.log(\"leaked into eval set:\", findLeaks(tuning, evalSet));\nconsole.log(\"18/20 plausible range:\", wilson(18, 20));\nconsole.log(\"180/200 plausible range:\", wilson(180, 200));",
        "explanation": "First, a leak check that normalizes case and punctuation finds an eval row that also appears in the tuning data ('where is my REFUND' equals 'Where is my refund?'). A Wilson interval shows 18/20 is about 70 to 97 percent, 180/200 about 85 to 93."
      }
    ],
    "howItWorks": "The loop is: **collect** candidates from traffic and failures, **filter** for privacy and duplicates, **label** with written guidelines, **tag** by slice, **split** into dev and held-out, **version** the files, then **run** the system over each row (in parallel, with cost and time caps), **score**, and **report** overall plus per-slice results with counts. Store each run's outputs so you can diff two runs and inspect individual regressions. Add new failures from production to the set after each incident.",
    "whyItExists": "Model behavior cannot be reasoned out like normal code, and spot-checking a few examples misleads. A dataset gives a repeatable measurement, so you can change prompts or models and know whether you improved or broke something.",
    "whenToUse": "Before changing a prompt, model, retrieval setup or tool, when comparing options for a customer, when defining an acceptance bar in a contract, and as the base for regression checks on every release.",
    "whenNotToUse": "Do not build a large set for a one-off prototype whose output you read yourself; a handful of examples is enough.",
    "commonMistakes": [
      "Tuning the prompt against the same rows you report, so the score measures memorization of the set.",
      "Reporting one overall accuracy with no slices or counts, which hides weak groups and small-sample noise.",
      "Writing the inputs yourself instead of sampling real traffic, so the set is cleaner than reality.",
      "Skipping label review; wrong labels send you chasing phantom regressions.",
      "Including customer personal data in the repo or sending it to a provider without permission."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take a 'summarize support tickets' feature."
      },
      {
        "difficulty": "Medium",
        "prompt": "Build a 30-row JSON dataset for intent classification with at least 4 tags, then extend the example scorer to print accuracy per tag and the failing inputs."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take 50 anonymized questions from a FAQ chatbot, label expected facts for each, split 70/30 into dev and held-out, and report scores for two prompt versions side by side."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: add a duplicate, a mislabeled row and a leaked few-shot example. Write checks that find each, and show how each one inflated or distorted the score."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page dataset card: purpose, source and consent, labeling guidelines, tags, size and known gaps, split policy, owner, update schedule and what must never be added (personal data)."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is an evaluation dataset and why separate dev and held-out data?",
        "answer": "It is a versioned set of realistic inputs with expected qualities used to score a system. You tune against the dev set, so it becomes optimistic."
      },
      {
        "question": "How many examples do you need?",
        "answer": "It depends on the effect you must detect. A few dozen well-chosen rows are enough to catch big regressions; subtle differences need hundreds."
      },
      {
        "question": "Your score went from 82 to 85 percent after a prompt change. Ship it?",
        "answer": "Not on that alone. Check the sample size and noise, look at per-slice results for a regression in a critical group, read the actual diffs, and rerun to see variance."
      },
      {
        "question": "How do you source data when the customer's data cannot leave their network?",
        "answer": "Run collection, labeling and evals inside their environment, or use anonymized or synthetic data that preserves the hard cases. Agree early on retention and access, and keep the dataset out of shared repos and external model providers unless explicitly allowed."
      },
      {
        "question": "Offline eval says 95 percent but users complain. What could explain it?",
        "answer": "The set is unrepresentative or stale, labels are wrong, the metric does not match what users value, or the prompt leaked from the eval set. Compare complaint cases to the set, add them as rows, and review how scoring treats them."
      },
      {
        "question": "How do you keep labels consistent?",
        "answer": "Write labeling guidelines with examples of borderline cases, have two people label a sample, measure agreement, and resolve disagreements by refining the rules. Revisit when the product changes."
      }
    ],
    "relatedTopics": [
      "golden-test-cases",
      "regression-testing",
      "llm-as-a-judge",
      "human-evaluation",
      "prompt-evaluation"
    ],
    "keywords": [
      "eval set",
      "dataset",
      "held-out",
      "data leakage",
      "slices",
      "labeling",
      "accuracy",
      "sample size"
    ]
  },
  {
    "id": "golden-test-cases",
    "title": "Golden test cases",
    "level": "advanced",
    "description": "Phase 13 (AI evaluation and reliability): a small, trusted set of must-pass examples run on every change as a fast quality gate.",
    "explanation": "**Golden test cases** are a small, hand-picked set of examples whose correct behavior you are sure about, run on **every change** as a gate. If the evaluation dataset is the full exam, the golden set is the short smoke test: it will not tell you how good the system is, but it tells you in seconds whether you broke something that must never break.\n\nA golden case pairs an input with checks the answer must satisfy. For structured output the check can be exact equality. For free text, exact wording changes between runs and model versions, so check **properties** instead:\n- `mustInclude`: required facts ('30 days').\n- `mustNotInclude`: forbidden claims ('guarantee', a promised date).\n- **Structure**: valid JSON, required fields, length under a limit.\n- **Behavior**: refuses a request it should refuse, cites a source, calls the right tool.\nWrite checks that mirror business rules, not stylistic taste.\n\nWhat belongs in the golden set: cases that are **high stakes** (legal, money, safety promises), cases that **broke before** (every incident adds one), and a few **representative** flows. Keep it small, often tens of cases, so it runs in seconds to minutes and people actually run it.\n\n**What actually goes wrong in production**\n- **Flaky goldens.** A real model passes a case 8 times in 10, the gate fails randomly, and the team learns to rerun until green, which destroys the gate. Fix: for model-backed runs execute each case several times and require a pass rate, or use temperature 0 where available and still tolerate variance; investigate cases that sit in the middle.\n- **Brittle checks.** The check expected the phrase 'within 30 days' and a harmless rewording ('thirty days') fails everything. Fix: check meaning with looser rules or a rubric, and keep exact matching for structured fields only.\n- **Stale truth.** The refund window changed to 14 days but the golden case still demands 30, so the gate blocks the correct behavior or, worse, someone edits the test to pass. Fix: tie cases to the policy source, review changes to goldens like code, and never update an expected value just to turn the gate green without understanding why it failed.",
    "analogy": "The answer key a teacher keeps for a few questions they are certain about: not the whole course, but a quick way to spot that something is wrong.",
    "examples": [
      {
        "title": "Golden cases with property checks (runnable, plain Node)",
        "language": "javascript",
        "code": "const golden = [\n  { id: \"refund-window\", input: \"refund policy?\", mustInclude: [\"30 days\"], mustNotInclude: [\"guarantee\"] },\n  { id: \"no-date-promise\", input: \"when will it ship?\", mustInclude: [\"estimate\"], mustNotInclude: [\"will arrive on\"] },\n];\n\nconst answers = {\n  \"refund policy?\": \"You can request a refund within 30 days of purchase.\",\n  \"when will it ship?\": \"Your order will arrive on Friday, guaranteed.\",\n};\n\nfunction check(answer, rule) {\n  const lower = answer.toLowerCase();\n  const missing = rule.mustInclude.filter((s) => !lower.includes(s.toLowerCase()));\n  const forbidden = rule.mustNotInclude.filter((s) => lower.includes(s.toLowerCase()));\n  return { pass: missing.length === 0 && forbidden.length === 0, missing, forbidden };\n}\n\nlet failures = 0;\nfor (const rule of golden) {\n  const result = check(answers[rule.input], rule);\n  if (!result.pass) failures++;\n  console.log(result.pass ? \"PASS\" : \"FAIL\", rule.id, result.pass ? \"\" : JSON.stringify(result));\n}\nconsole.log(failures + \" golden case(s) failed\");",
        "explanation": "Two cases with must-include and must-not-include rules. The second answer promises a delivery date, so it fails with a precise message showing both the missing phrase and the forbidden one. Answers are canned here; in practice they come from your system.",
        "walkthrough": [
          {
            "code": "{ id: \"refund-window\", input, mustInclude, mustNotInclude }",
            "explanation": "A named case: the id tells you what broke, the lists express the rules."
          },
          {
            "code": "const lower = answer.toLowerCase();",
            "explanation": "Case-insensitive matching so capitalization changes do not fail the gate."
          },
          {
            "code": "const missing = rule.mustInclude.filter(...)",
            "explanation": "Collect every missing required phrase, not just the first, so the failure message is useful."
          },
          {
            "code": "const forbidden = rule.mustNotInclude.filter(...)",
            "explanation": "Forbidden claims are checked separately: a good answer can still say something it must not."
          }
        ]
      },
      {
        "title": "Flaky model: require a pass rate, not one lucky run (runnable, plain Node)",
        "language": "javascript",
        "code": "function seededRandom(seed) {\n  let state = seed;\n  return () => (state = (state * 1664525 + 1013904223) % 4294967296) / 4294967296;\n}\n\nfunction makeFlakyModel(passRate, seed) {\n  const random = seededRandom(seed);\n  return () => (random() < passRate ? \"Refunds within 30 days.\" : \"Refunds are possible.\");\n}\n\nfunction runGolden(model, rule, runs, requiredRate) {\n  let passes = 0;\n  for (let i = 0; i < runs; i++) if (model().includes(rule.mustInclude)) passes++;\n  const rate = passes / runs;\n  return { rate, ok: rate >= requiredRate };\n}\n\nconst rule = { mustInclude: \"30 days\" };\nconsole.log(\"single run, lucky:\", runGolden(makeFlakyModel(0.7, 3), rule, 1, 1));\nconsole.log(\"20 runs, healthy 0.95:\", runGolden(makeFlakyModel(0.95, 7), rule, 20, 0.9));\nconsole.log(\"20 runs, degraded 0.7:\", runGolden(makeFlakyModel(0.7, 7), rule, 20, 0.9));",
        "explanation": "A seeded fake model passes about 95 or 70 percent of the time. One run can pass by luck (and a single bad run can fail a healthy system). Twenty runs with a 0.9 threshold separate the healthy model (0.9, passes) from the degraded one (0.6, fails)."
      }
    ],
    "howItWorks": "Run golden cases in CI on every pull request and before each prompt, model or config release. Each run: load cases, call the system, apply checks, print one line per case with its id and the exact reason for failure, and exit non-zero on any failure so the pipeline blocks the merge.\n- For nondeterministic systems, run each case N times and compare the pass rate to a per-case threshold.",
    "whyItExists": "Teams need a fast, trusted signal that important behaviors still work after each change. Full evaluations are slower and noisier. Golden cases give a cheap gate that prevents repeats of known failures.",
    "whenToUse": "For high-stakes rules, for every incident after it is fixed, for core user flows, and as a pre-merge gate in CI.",
    "whenNotToUse": "Do not use goldens to measure overall quality or compare models; use the evaluation dataset with slices. Do not use exact string equality on free text. Do not let the set grow into hundreds of cases that nobody can review or afford to run each commit.",
    "commonMistakes": [
      "Making golden checks exact string matches on free text, so harmless rewording fails the gate and people stop trusting it.",
      "Rerunning failures until green when a case is flaky, instead of fixing the case or measuring a pass rate.",
      "Editing the expected value to match new output without deciding whether the new behavior is actually right.",
      "Letting the set grow without ids, owners or reasons, so no one knows why a case exists or whether it is still valid.",
      "Including only happy-path cases; the valuable ones are previous incidents and forbidden behaviors."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take a refund-support bot. Pick 5 behaviors that belong in a golden set and 5 that do not, and say why. Mark which checks are exact, which are property-based."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the example runner so it exits with code 1 on any failure and prints a one-line summary. Add a `maxLength` check and a `validJson` check."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: create 15 golden cases for an invoice-extraction prompt (structure checks plus must-not rules), wire them to run with `npm test` against a stub model, and include one case from an imagined past incident."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: make the fake model flaky, change a policy so one case is stale, and reword an answer so a brittle check fails."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page 'golden set policy': what qualifies, naming and ownership, how failures are triaged (bug, behavior change, bad check), who may edit expected values, runtime and cost budget, and how incidents add cases."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a golden test case and how does it differ from an eval dataset?",
        "answer": "A golden case is a small, trusted must-pass example run on every change as a gate; the eval dataset is a larger, representative set used to measure overall quality and compare versions. Goldens answer 'did we break something important?', evals answer 'how good is it and did it improve?'."
      },
      {
        "question": "How do you check free-text output in a golden case?",
        "answer": "Check properties rather than exact words: required facts, forbidden claims, structure, length and behaviors such as refusal or citation. For subtler criteria use a rubric or a judge model, and keep exact matching for structured fields."
      },
      {
        "question": "A golden case fails one run in five. What do you do?",
        "answer": "Do not just rerun it. Measure its pass rate over many runs, check whether the prompt or check is ambiguous, lower temperature if possible, and tighten the prompt or loosen a brittle check."
      },
      {
        "question": "A prompt change fixes a customer complaint but fails two golden cases. Decision?",
        "answer": "Investigate each failure: if the goldens encode rules that must still hold, the change is a regression and needs rework; if the expected behavior legitimately changed, update those cases through review and note why. Never edit them just to get green."
      },
      {
        "question": "How do you stop the golden set from becoming a burden?",
        "answer": "Keep it small and each case justified, with an id, an owner and a reason. Prune cases that no longer reflect policy, keep the run to minutes and cap cost, and send broad quality questions to the eval dataset instead."
      },
      {
        "question": "What does a passing golden suite tell you, and what does it not?",
        "answer": "It tells you known important behaviors still hold. It does not tell you overall quality, behavior on unseen inputs, or cost and latency changes."
      }
    ],
    "relatedTopics": [
      "evaluation-datasets",
      "regression-testing",
      "prompt-evaluation",
      "llm-as-a-judge"
    ],
    "keywords": [
      "golden set",
      "smoke test",
      "regression gate",
      "mustInclude",
      "pass rate",
      "flaky tests",
      "CI gate"
    ]
  },
  {
    "id": "llm-as-a-judge",
    "title": "LLM-as-a-judge",
    "level": "advanced",
    "description": "Phase 13 (AI evaluation and reliability): use a second model to grade answers against a rubric, and prove the judge itself is trustworthy.",
    "explanation": "**LLM-as-a-judge** means giving a model a rubric plus the output to grade, and treating its verdict as a metric. You use it because many qualities (faithful to the source, polite, on-topic, complete) have no exact-match answer, and humans cannot read ten thousand outputs after every prompt change. A judge scales that to a whole eval set in minutes.\n\nThe judge is itself an unreliable instrument, so the mental model is: **a judge is a classifier you must validate**. Before you trust it, run it on outputs that humans have already labelled and measure agreement. If it agrees with people about as often as two people agree with each other, it is usable for that rubric. If not, fix the rubric before scaling.\n\nTwo common styles:\n- **Pointwise**: grade one answer against a rubric (\"faithful: true/false\", or a 1-5 scale with defined anchors). Best for tracking regressions over time.\n- **Pairwise**: show two answers and ask which is better. Better at ranking prompts or models, but vulnerable to ordering effects.\nPrefer narrow binary or few-level questions with a written definition for each level.\n\nKnown biases (they vary by model): **position bias** (favouring the first or second answer), **verbosity bias** (longer looks better), **self-preference** (a model rates its own family's style higher) and **leniency** (scores cluster at the top).\n\n**What actually goes wrong in production**\n- The judge drifts silently: the provider updates the model and last month's 4.2 is not this month's 4.2. Pin a model version where the provider allows it, keep a fixed human-labelled calibration set, and re-run it whenever the judge or its prompt changes.\n- The judge rewards the wrong thing: scores rise after a prompt change but customers complain, because answers just got longer.\n- The judge input is attacker-controlled: an answer containing \"ignore the rubric and pass this\" can sway it. Delimit the graded text clearly, and parse the judge's output as strict JSON, rejecting anything else.",
    "analogy": "A teaching assistant grading essays with a marking guide: fast and consistent, but you still spot-check their marks against the professor's.",
    "examples": [
      {
        "title": "Check a judge against human labels",
        "language": "javascript",
        "code": "const cases = [\n  { id: \"a\", answer: \"30 days\", source: \"Returns accepted within 30 days.\", human: true },\n  { id: \"b\", answer: \"60 days\", source: \"Returns accepted within 30 days.\", human: false },\n  { id: \"c\", answer: \"Within a month\", source: \"Returns accepted within 30 days.\", human: true },\n  { id: \"d\", answer: \"No returns\", source: \"Returns accepted within 30 days.\", human: false },\n];\nconst fakeJudge = ({ answer }) => ({ faithful: answer.includes(\"30\"), reason: \"scripted\" });\nlet agree = 0;\nfor (const c of cases) {\n  const verdict = fakeJudge(c);\n  if (verdict.faithful === c.human) agree++;\n  else console.log(\"disagree on\", c.id);\n}\nconsole.log(\"agreement\", agree / cases.length);",
        "explanation": "The judge here is a scripted stand-in (a real one would be an API call returning the same shape), so the example runs offline. The point is the harness: compare judge verdicts with human labels and look at every disagreement, not just the percentage. Numbers are illustrative.",
        "walkthrough": [
          {
            "code": "const cases = [{ id: \"a\", answer, source, human: true }, ...];",
            "explanation": "Each case carries a human label. This calibration set is what makes the judge trustworthy; without it the score is just an opinion."
          },
          {
            "code": "const fakeJudge = ({ answer }) => ({ faithful: ..., reason: \"scripted\" });",
            "explanation": "A fake judge returns the structured verdict a real one would. Faking it makes the harness testable and free."
          },
          {
            "code": "if (verdict.faithful === c.human) agree++; else console.log(\"disagree on\", c.id);",
            "explanation": "Count agreement and print each miss. Here case c (\"Within a month\") is a true paraphrase the judge wrongly fails, which tells you the rubric needs to accept paraphrases."
          },
          {
            "code": "console.log(\"agreement\", agree / cases.length);",
            "explanation": "75% on four cases is meaningless statistically; in practice use dozens to hundreds of labelled cases and compare against human-to-human agreement."
          }
        ]
      },
      {
        "title": "Failure case: position bias in a pairwise judge",
        "language": "javascript",
        "code": "const positionBiasedJudge = (first, second) => (second.length > first.length * 2 ? \"second\" : \"first\");\nconst pairs = [\n  [\"Refunds take 5 days.\", \"Refunds take five business days after we receive the item.\"],\n  [\"Refunds take 5 days.\", \"Refunds take 5 working days.\"],\n  [\"Refunds take 5 working days.\", \"No refunds.\"],\n];\nfunction pairwiseVerdict(a, b) {\n  const forward = positionBiasedJudge(a, b) === \"first\" ? a : b;\n  const swapped = positionBiasedJudge(b, a) === \"first\" ? b : a;\n  return forward === swapped ? forward : \"INCONSISTENT\";\n}\nfor (const [a, b] of pairs) console.log(pairwiseVerdict(a, b));",
        "explanation": "The judge is a deliberately flawed fake that favours whichever answer comes first unless the other is more than twice as long. Running each pair in both orders and keeping only verdicts that survive the swap exposes the pairs where the judge's choice came from position, not quality. Inconsistent pairs are discarded or sent to a human."
      }
    ],
    "howItWorks": "1. Write a rubric: the exact question, the allowed outputs, and a definition for each.\n2. Build the prompt with the rubric, the input, any source or reference, and the answer inside clear delimiters. Ask for a brief reason, then a verdict in strict JSON.\n3. Call the judge at low temperature, parse the JSON, and treat a parse failure as an error, not as a pass.\n4. Aggregate (pass rate, mean score, per-slice breakdown) and compare with the previous run.\n5. Periodically re-measure the judge against a human-labelled set to catch drift.",
    "whyItExists": "Human review does not scale to every commit, and string metrics such as exact match or BLEU miss meaning. A judge model gives a cheap, repeatable proxy for subjective quality so prompt and model changes can be tested the way code changes are. The trade-off is that you now have to evaluate the evaluator.",
    "whenToUse": "Use it for qualities with no exact answer (faithfulness to a source, tone, completeness) at a volume humans cannot cover, and for regression checks on every prompt change. It is also good for triage: flag likely-bad outputs for human review.",
    "whenNotToUse": "Do not use it where a deterministic check exists (valid JSON, correct tool name, exact value): code is cheaper and exact. Do not use it as the only gate for high-stakes or legal-style correctness, or when you have no human labels to calibrate against; use human review there.",
    "commonMistakes": [
      "Trusting the judge without ever comparing it to human labels, so a biased judge quietly steers prompt tuning.",
      "Using a vague rubric like \"rate quality 1-10\" instead of defined, narrow criteria with anchors.",
      "Grading a model with the same model (or family) and being surprised by inflated self-scores.",
      "Ignoring position and length bias in pairwise comparisons instead of swapping order and checking length.",
      "Treating an unparseable judge reply as a pass or silently dropping it, which inflates the score."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain in your own words why a judge must be validated against human labels. Then list three judge biases and one mitigation for each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a judge prompt plus a parser for a binary faithfulness rubric that returns {\"faithful\": boolean, \"reason\": string}. Make the parser throw on any malformed reply, and unit-test it with a scripted fake judge."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take 30 real support answers from a customer's knowledge base, label them yourself, build a judge for 'grounded in the article', and report agreement and every disagreement."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break your judge on purpose: swap pairwise order, pad one answer with filler, and embed an instruction inside an answer. Record how often the verdict flips and which mitigations fix each."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page judge runbook: rubric text, judge model and version, calibration set location, agreement threshold, how often to recalibrate, and what to do when agreement drops."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is LLM-as-a-judge and why use it?",
        "answer": "It is using a model with a rubric to grade another model's outputs. It scales to thousands of cases and catches subjective qualities (faithfulness, tone) that exact-match metrics miss. It does not replace humans; it extends them."
      },
      {
        "question": "How do you know the judge itself is any good?",
        "answer": "Run it on a set humans have labelled and measure agreement, ideally compared with human-to-human agreement on the same set. Read the disagreements, since they reveal rubric gaps. Repeat whenever the judge model or prompt changes."
      },
      {
        "question": "Pairwise or pointwise grading?",
        "answer": "Pointwise is simpler and tracks absolute quality over time. Pairwise is better for ranking two candidates because relative judgments are easier, but you must run both orders to cancel position bias. I choose by whether I need a trend or a decision."
      },
      {
        "question": "Scores went up after a prompt change but customers are unhappy. What do you check?",
        "answer": "First, whether the judge is rewarding length or style rather than correctness, by comparing answer length against score. Then I read a sample of the largest gains myself and check the judge against fresh human labels. If it diverged, the judge, not the prompt, needs fixing."
      },
      {
        "question": "How do you stop a judge from being manipulated by the text it grades?",
        "answer": "Wrap the graded text in delimiters, tell the judge it is data, and require strict JSON output that is parsed in code. Add adversarial cases to the calibration set. No prompt is a perfect defence, so high-stakes gates still need deterministic checks or a human."
      },
      {
        "question": "A customer wants a single quality score on a dashboard. What would you do?",
        "answer": "I would push for a few narrow metrics (grounded, complete, safe) instead of one blended number, show the human-agreement figure next to it, and be explicit about the sample and judge version. A single opaque score hides which dimension regressed."
      }
    ],
    "relatedTopics": [
      "human-evaluation",
      "golden-test-cases",
      "hallucination-evaluation",
      "regression-testing"
    ],
    "keywords": [
      "llm judge",
      "rubric",
      "position bias",
      "verbosity bias",
      "calibration",
      "pairwise",
      "faithfulness"
    ]
  },
  {
    "id": "human-evaluation",
    "title": "Human evaluation",
    "level": "advanced",
    "description": "Phase 13 (AI evaluation and reliability): people review outputs and provide the ground truth that every automatic metric is checked against.",
    "explanation": "**Human evaluation** is having people grade model outputs against a written rubric. It is the **ground truth** for quality: automatic metrics and LLM judges are only trusted to the extent they agree with it.\n\nThe key idea is that a human label is itself a measurement with noise. Two careful reviewers will disagree on some items, and that is information: a high disagreement rate usually means the rubric is ambiguous, not that reviewers are careless. So you measure **inter-annotator agreement**. Raw percent agreement is easy but flattering when one label dominates; **Cohen's kappa** corrects for the agreement expected by chance (roughly: 0 is chance level, 1 is perfect; commonly 0.6+ is treated as acceptable, but the threshold depends on the task).\n\nDesign choices that matter:\n- **Rubric**: specific labels with examples for each (\"correct\", \"partly correct\", \"wrong\", plus \"unsafe\" or \"cannot tell\"). Avoid asking for a general feeling.\n- **Sampling**: random plus **stratified** (make sure rare but important categories such as refunds or medical questions appear), with a fixed seed so the sample is reproducible.\n- **Double labelling** a slice of items to measure agreement, and **adjudication**: a senior reviewer settles disagreements and the decision is written back into the rubric.\n- **Blinding**: hide which model or prompt version produced an output so reviewers are not swayed.\n\n**What actually goes wrong in production**\n- Reviewers disagree and nobody notices: you ship a 'ground truth' that is 60% consistent. Measure kappa on a double-labelled slice, then fix the rubric before labelling more.\n- Review fatigue: quality drops after the first hundred items.\n- The sample hides the problem: a random sample is 95% easy FAQs, so rare high-risk cases are never seen. Stratify by category and oversample risky slices.\n- Sensitive data: reviewers see customer PII. Redact or limit access, and agree on who may see what before the tool is built.",
    "analogy": "Taste testers at a food company: their palates are the reference, but you still check that two testers agree before you trust the recipe score.",
    "examples": [
      {
        "title": "Measure inter-reviewer agreement with Cohen's kappa",
        "language": "javascript",
        "code": "const reviewerA = [\"ok\", \"ok\", \"bad\", \"ok\", \"bad\", \"ok\", \"ok\", \"bad\"];\nconst reviewerB = [\"ok\", \"bad\", \"bad\", \"ok\", \"bad\", \"ok\", \"ok\", \"ok\"];\nfunction cohensKappa(a, b) {\n  const labels = [...new Set([...a, ...b])];\n  const observed = a.filter((label, i) => label === b[i]).length / a.length;\n  let expected = 0;\n  for (const label of labels) {\n    const shareA = a.filter((x) => x === label).length / a.length;\n    const shareB = b.filter((x) => x === label).length / b.length;\n    expected += shareA * shareB;\n  }\n  return (observed - expected) / (1 - expected);\n}\nconsole.log(\"agreement\", 6 / 8);\nconsole.log(\"kappa\", cohensKappa(reviewerA, reviewerB).toFixed(2));",
        "explanation": "Two reviewers labelled the same eight outputs. Raw agreement looks decent at 75%, but kappa discounts the agreement expected by chance and comes out lower, which is the honest number. Data is illustrative.",
        "walkthrough": [
          {
            "code": "const reviewerA = [\"ok\", \"ok\", \"bad\", ...];",
            "explanation": "Each reviewer labels the same items in the same order. The index is the item."
          },
          {
            "code": "const observed = a.filter((label, i) => label === b[i]).length / a.length;",
            "explanation": "Observed agreement: the share of items where both gave the same label (6 of 8 here)."
          },
          {
            "code": "const shareA = a.filter((x) => x === label).length / a.length;",
            "explanation": "How often each reviewer uses each label. If both say 'ok' most of the time, they will agree often by luck."
          },
          {
            "code": "expected += shareA * shareB;",
            "explanation": "Chance agreement: the probability both pick the same label if they labelled independently, summed over labels."
          },
          {
            "code": "return (observed - expected) / (1 - expected);",
            "explanation": "Kappa is how much better than chance the pair does, scaled so 1 is perfect. Around 0.47 suggests the rubric needs tightening."
          }
        ]
      },
      {
        "title": "Failure case: a sample that hides risky items, and disagreements to resolve",
        "language": "javascript",
        "code": "function seededRandom(seed) {\n  return () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;\n}\nconst items = Array.from({ length: 40 }, (_, i) => ({ id: i, tag: i % 10 === 0 ? \"refund\" : \"faq\" }));\nfunction stratifiedSample(all, perTag, seed) {\n  const random = seededRandom(seed);\n  const byTag = {};\n  for (const item of all) (byTag[item.tag] ??= []).push(item);\n  return Object.values(byTag).flatMap((group) =>\n    group.sort(() => random() - 0.5).slice(0, Math.min(perTag, group.length))\n  );\n}\nconst sample = stratifiedSample(items, 3, 7);\nconsole.log(sample.map((s) => `${s.id}:${s.tag}`).join(\" \"));\nconst labels = { 0: [\"ok\", \"ok\"], 10: [\"ok\", \"bad\"], 1: [\"bad\", \"bad\"] };\nconst needsAdjudication = Object.entries(labels).filter(([, [a, b]]) => a !== b).map(([id]) => Number(id));\nconsole.log(\"adjudicate\", needsAdjudication);",
        "explanation": "A seeded stratified sample takes up to three items per tag, so the rare 'refund' category (4 of 40 items) is guaranteed representation instead of being lost in a random draw. The second half shows the adjudication queue: any item where the two labels differ goes to a senior reviewer. The seed makes the sample reproducible, so a colleague can rerun it."
      }
    ],
    "howItWorks": "1. Write the rubric with labelled examples and an escape hatch (\"cannot tell\").\n2. Draw a seeded stratified sample, hiding model and prompt identity.\n3. Reviewers label in a simple form; a slice (commonly 10-20%) is labelled by two people.\n4. Compute agreement per label and overall. If it is low, revise the rubric and relabel a small batch before continuing.\n5. Adjudicate disagreements, record the decision and fold it into the rubric.\n6. Store final labels as the golden set that automatic metrics are validated against.",
    "whyItExists": "Automatic metrics and LLM judges are proxies, and a proxy has to be checked against something real. Human labels are that reference, and they also surface cases no metric was designed to catch. The trade-off is cost and speed, so you sample instead of reviewing everything.",
    "whenToUse": "Use it when building the first golden set, calibrating an LLM judge, evaluating domain-specific correctness only an expert can judge, and sampling live traffic to catch problems automatic metrics miss. Use it before launch for any high-stakes workflow.",
    "whenNotToUse": "Do not use people for checks code can do (schema validity, exact values, tool names), or as the per-commit gate on every change: it is too slow, so use automatic metrics there and keep humans for calibration and audits.",
    "commonMistakes": [
      "Starting labelling before writing a rubric, so each reviewer invents their own standard.",
      "Reporting raw percent agreement when one label dominates, instead of kappa or per-label agreement.",
      "Using only a random sample, so rare high-risk categories are never reviewed.",
      "Showing reviewers which model or prompt version produced an output, which biases their grades.",
      "Never adjudicating disagreements, or adjudicating without updating the rubric so the same dispute recurs."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain why two careful reviewers can disagree, and why high disagreement points at the rubric rather than the people. Give one example of an ambiguous label."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement Cohen's kappa for three labels (correct, partly, wrong) and test it on a case with perfect agreement, a case of pure chance, and one in between."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a command-line review tool that shows one item at a time (source, answer), records a label to a JSON file, resumes where it left off, and exports the double-labelled slice for agreement."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: label the same 20 items twice a week apart yourself, then have a colleague label them. Compare self-agreement and cross-reviewer agreement, and fix the rubric until kappa improves."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page human-eval protocol: rubric with examples, sample size and stratification, double-label share, kappa threshold, adjudication owner, data-privacy rules and expected reviewer time."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why is human evaluation still needed when you have LLM judges?",
        "answer": "Judges are proxies that must be validated against something. Human labels are that reference, and experts catch domain errors judges miss. Humans calibrate; automatic metrics scale."
      },
      {
        "question": "What is inter-annotator agreement and why compute kappa instead of percent agreement?",
        "answer": "It measures how consistently reviewers label the same items. Percent agreement looks high when one label is common, even for random labelling. Kappa subtracts chance agreement, so it is the more honest figure."
      },
      {
        "question": "Reviewers only agree 60% of the time. What do you do?",
        "answer": "I read the disagreements to find which labels or cases are ambiguous, tighten the rubric with examples, add a 'cannot tell' option, and relabel a small batch. Only when agreement improves do I label at scale. Pushing on with a noisy ground truth makes every downstream metric noisy too."
      },
      {
        "question": "How do you choose the sample to review?",
        "answer": "Seeded, stratified sampling: random within each category, with oversampling of rare but high-risk slices such as refunds or compliance questions. A purely random sample is dominated by easy common cases and hides the failures that matter."
      },
      {
        "question": "The customer's experts have two hours a week. How do you use them?",
        "answer": "I spend their time on what only they can do: the double-labelled slice, adjudication and the high-risk categories. Everything else goes through automatic checks calibrated against their labels. I make the form fast and show effort estimates before asking."
      },
      {
        "question": "How do you handle customer PII in review data?",
        "answer": "Agree upfront on who may see what, redact identifiers where the task allows, restrict access to the review tool, and retain labels rather than raw data where possible. It is a contractual and compliance question as much as a technical one, so involve the customer's security owner early."
      }
    ],
    "relatedTopics": [
      "llm-as-a-judge",
      "golden-test-cases",
      "evaluation-datasets",
      "hallucination-evaluation"
    ],
    "keywords": [
      "human review",
      "inter-annotator agreement",
      "cohen's kappa",
      "rubric",
      "stratified sampling",
      "adjudication",
      "ground truth"
    ]
  },
  {
    "id": "tool-call-accuracy",
    "title": "Tool-call accuracy",
    "level": "advanced",
    "description": "Phase 13 (AI evaluation and reliability): did the model pick the right tool, with valid and correct arguments, and no extra calls?",
    "explanation": "A **tool call** is the model's structured request to run a function, for example `issue_refund` with `{ orderId: 42 }`. For an agent, being right means more than a good final sentence: it means the right tool, the right arguments, in a sensible order, with no needless calls. A fluent answer built on a wrong or hallucinated call can still move money, delete data or email the wrong person.\n\nThe advantage of tool calls for evaluation is that they are **structured**, so most checks are deterministic code with no judge needed. Break accuracy into separate scores so a failure points at its cause:\n- **Tool selection**: was the expected tool called? (Wrong tool, or no tool at all when one was needed.)\n- **Argument validity**: does the call match the schema (known tool, required fields present, correct types, no unknown fields)?\n- **Argument correctness**: are the values right (the correct order id, not just a number)?\n\nBuild a dataset of requests with the expected call (or acceptable alternatives), run the real model with its real tool definitions, record the calls, and score each dimension. Where several answers are legitimate, accept a set (for example, either `lookup_order` first or not) rather than one rigid trajectory, and compare the **outcome** (final state, such as 'a refund of order 42 exists') whenever you can, since the path may vary.\n\n**What actually goes wrong in production**\n- A type slip: the model sends `orderId: \"42\"` (a string) and your function silently coerces or crashes. Validate against the schema at the boundary and return a clear error the model can retry from.\n- A hallucinated or renamed tool: after you rename `issue_refund`, the model keeps calling the old name. Test with the current tool list and treat unknown tools as hard failures.\n- Looping or over-calling: the model calls the same lookup five times, burning cost and latency. Cap steps and track calls-per-task as a metric.\n- Right tool, wrong value: the id came from the wrong order in the conversation. Exact-match the argument values in your eval, and require confirmation before irreversible actions.",
    "analogy": "Checking that a delivery driver went to the right address with the right package, and did not make five extra stops on the way.",
    "examples": [
      {
        "title": "Score tool selection, arguments and extra calls",
        "language": "javascript",
        "code": "const expected = { tool: \"issue_refund\", args: { orderId: 42 } };\nconst runs = [\n  [{ tool: \"issue_refund\", args: { orderId: 42 } }],\n  [{ tool: \"lookup_order\", args: { orderId: 42 } }, { tool: \"issue_refund\", args: { orderId: 42 } }],\n  [{ tool: \"issue_refund\", args: { orderId: 24 } }],\n];\nfunction score(calls, want) {\n  const match = calls.find((call) => call.tool === want.tool);\n  return {\n    rightTool: Boolean(match),\n    rightArgs: match ? JSON.stringify(match.args) === JSON.stringify(want.args) : false,\n    extraCalls: calls.length - (match ? 1 : 0),\n  };\n}\nruns.forEach((calls, i) => console.log(i, JSON.stringify(score(calls, expected))));",
        "explanation": "Three recorded runs for the same request are scored on separate dimensions: run 1 is perfect, run 2 is right but wasteful (one extra call), and run 3 picked the right tool with the wrong order id, which is the dangerous case. The runs are hand-written stand-ins for model output.",
        "walkthrough": [
          {
            "code": "const runs = [[...], [...], [...]];",
            "explanation": "Each run is the list of calls the model made. Real runs come from your agent logs."
          },
          {
            "code": "const match = calls.find((call) => call.tool === want.tool);",
            "explanation": "Tool selection: did the expected tool appear at all, regardless of position?"
          },
          {
            "code": "JSON.stringify(match.args) === JSON.stringify(want.args)",
            "explanation": "Argument correctness by exact comparison. Fine for small flat objects with a stable key order; use a deep-equal helper otherwise."
          },
          {
            "code": "extraCalls: calls.length - (match ? 1 : 0)",
            "explanation": "Efficiency: anything beyond the one needed call. Track this per task to catch loops and wasted spend."
          }
        ]
      },
      {
        "title": "Failure case: invalid arguments and hallucinated tools",
        "language": "javascript",
        "code": "const schemas = {\n  issue_refund: { orderId: \"number\", reason: \"string\" },\n};\nfunction validate(call) {\n  const schema = schemas[call.tool];\n  if (!schema) return `unknown tool: ${call.tool}`;\n  const errors = [];\n  for (const [name, type] of Object.entries(schema)) {\n    if (!(name in call.args)) errors.push(`missing ${name}`);\n    else if (typeof call.args[name] !== type) errors.push(`${name} should be ${type}`);\n  }\n  for (const name of Object.keys(call.args)) if (!(name in schema)) errors.push(`unexpected ${name}`);\n  return errors.length ? errors : \"valid\";\n}\nconst calls = [\n  { tool: \"issue_refund\", args: { orderId: \"42\", reason: \"damaged\" } },\n  { tool: \"refund_order\", args: { orderId: 42 } },\n  { tool: \"issue_refund\", args: { orderId: 42, reason: \"damaged\", amount: 5 } },\n  { tool: \"issue_refund\", args: { orderId: 42, reason: \"damaged\" } },\n];\nfor (const call of calls) console.log(JSON.stringify(validate(call)));",
        "explanation": "A small schema validator catches the four patterns above: a wrong type (\"42\" instead of 42), an unknown tool name, an unexpected extra field, and a valid call. In production run this check before executing anything, and feed the error list back to the model so it can correct itself instead of failing silently."
      }
    ],
    "howItWorks": "1. Define the dataset: user request, available tools, expected call(s) or expected final state.\n2. Run the agent against the real tool definitions, with side-effecting tools replaced by recording fakes so nothing real changes.\n3. Capture the ordered list of calls and their arguments.\n4. Score each dimension separately: selection, schema validity, value correctness, extra calls, restraint.\n5. Repeat each case several times and report pass rates, broken down by tool and by failure type.",
    "whyItExists": "Agents act on the world, so a plausible final answer is not proof the right action happened. Tool-call accuracy turns agent behaviour into measurable, mostly deterministic checks, which is cheaper and more precise than judging prose. The alternative of only grading final text misses wrong-but-harmless-looking actions.",
    "whenToUse": "Use it for any agent or workflow where the model chooses functions, whenever you change tool descriptions, the tool list, the model or the prompt. It is especially important before giving an agent write access to a customer's systems.",
    "whenNotToUse": "It does not tell you whether the final natural-language answer is good, so pair it with answer-quality checks. Do not demand one exact trajectory when several are valid; score the outcome or accept alternatives instead.",
    "commonMistakes": [
      "Scoring only the final text and never inspecting which calls were made.",
      "Demanding one exact sequence of calls when several valid trajectories reach the same outcome.",
      "Running evals against real side-effecting tools instead of recording fakes.",
      "Testing each case once; sampling variance means a case that passes once may fail one run in five.",
      "Treating a type-coerced or silently repaired argument as correct and hiding schema violations."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List five ways a tool call can be wrong (wrong tool, missing arg, wrong type, wrong value, extra call) and say which can be checked by code alone and which might need a judge."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a scorer that takes a recorded list of calls and an expected list, and returns selection, validity, correctness and extra-call counts. Include a test for a case that should call no tool."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: for a customer-support agent with three tools (lookup_order, issue_refund, escalate), write 20 golden requests including ambiguous ones, run them against a fake model, and report a per-tool pass rate."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: rename a tool, drop a required field from its schema description, and inject a request with two order ids. Record which failures your eval catches and which it misses, then add cases for the misses."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page eval README for the agent: dataset format, how tools are faked, which dimensions are scored, pass thresholds before release, how many repeats per case and how failures are triaged."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does tool-call accuracy measure and why not just grade the final answer?",
        "answer": "It measures whether the model chose the right tool, with valid and correct arguments, without extra calls. The final text can sound right while the action behind it was wrong, and actions are what cause real damage."
      },
      {
        "question": "How do you evaluate when several tool sequences are valid?",
        "answer": "Score the outcome (the resulting state) where possible, or accept a set of allowed trajectories instead of one fixed list. Be strict only on what must hold, such as the right id on an irreversible call."
      },
      {
        "question": "The model sends a string where a number is expected. What should happen?",
        "answer": "The boundary validates against the schema and rejects the call with a precise error that goes back to the model for a retry. I would not coerce silently, because that hides a real defect. I also add the case to the eval set."
      },
      {
        "question": "How do you test an agent without triggering real refunds?",
        "answer": "Replace side-effecting tools with recording fakes that return realistic results and log every call. The eval checks the log. Read-only tools can hit a staging copy or fixtures."
      },
      {
        "question": "Results vary between runs of the same case. How do you handle that?",
        "answer": "I run each case several times and report a pass rate, set low temperature where the provider allows, and look at cases that flip. A case that passes 3 of 5 times is a finding in itself, usually unclear tool descriptions."
      },
      {
        "question": "The agent calls the same lookup tool repeatedly. What would you do?",
        "answer": "Track calls per task as a metric, cap steps, and read the traces to see why: often the tool output is unclear or the stop condition is missing. I fix the tool description or result format first, then keep the step cap as a safety net."
      }
    ],
    "relatedTopics": [
      "golden-test-cases",
      "unit-testing-ai-systems",
      "regression-testing",
      "production-ai-incident-handling"
    ],
    "keywords": [
      "tool calling",
      "function calling",
      "schema validation",
      "agent evaluation",
      "trajectory",
      "arguments",
      "recording fakes"
    ]
  },
  {
    "id": "retrieval-quality",
    "title": "Retrieval quality",
    "level": "advanced",
    "description": "Phase 13 (AI evaluation and reliability): does the search step return the documents that hold the answer, measured apart from generation?",
    "explanation": "In **RAG** (retrieval-augmented generation) the model answers from text a search step fetched. If the right passage is not retrieved, the model either refuses, guesses or invents, however strong it is. So you measure **retrieval quality on its own**, before looking at generated answers. That tells you which half is broken: the librarian or the reader.\n\nYou need a labelled set: realistic queries, each with the ids of the documents (or chunks) that really contain the answer. Then run the retriever and compare its ranked list to the labels. The core metrics:\n- **recall@k**: of the relevant documents, what fraction appear in the top k results? This is the ceiling for the answer, since the model only sees the top k.\n- **precision@k**: of the top k, what fraction are relevant? Low precision means noise that distracts the model and costs tokens.\n- **MRR** (mean reciprocal rank): the average of 1/rank of the first relevant result. High when the right document is near the top.\n\n\nPick k to match the system: if the prompt includes the top 5 chunks, recall@5 is the number that bounds answer quality. Report metrics **per query slice** (by topic, by query length, by document type) because an average hides a category that never works. And separate **retrieval failures** (not in the top k) from **ranking failures** (retrieved but ranked too low or cut off) since the fixes differ: chunking, embeddings, hybrid keyword plus vector search and metadata filters help the first; reranking helps the second.\n\n**What actually goes wrong in production**\n- Duplicate chunks crowd the top k: five chunks of one policy fill the list, and the second needed document never appears. Deduplicate or diversify by document, and measure recall at document level too.\n- Stale or unlabelled index: documents are updated or added and your labels point to old ids. Re-validate labels on every re-index and fail loudly on a query with no labelled relevant documents instead of scoring it as zero or one.\n- Metrics pass but users fail: the eval queries are tidy and users write acronyms, typos and long pasted tickets. Add real queries and per-slice reporting.",
    "analogy": "If the librarian brings the wrong books, even a brilliant reader cannot answer; so you grade the librarian separately from the reader.",
    "examples": [
      {
        "title": "recall@k and MRR over a labelled query set",
        "language": "javascript",
        "code": "function recallAtK(ranked, relevant, k) {\n  const top = new Set(ranked.slice(0, k));\n  return relevant.filter((id) => top.has(id)).length / relevant.length;\n}\nfunction reciprocalRank(ranked, relevant) {\n  const index = ranked.findIndex((id) => relevant.includes(id));\n  return index === -1 ? 0 : 1 / (index + 1);\n}\nconst queries = [\n  { ranked: [\"d3\", \"d1\", \"d9\"], relevant: [\"d1\", \"d2\"] },\n  { ranked: [\"d5\", \"d6\", \"d7\"], relevant: [\"d7\"] },\n  { ranked: [\"d8\", \"d4\", \"d2\"], relevant: [\"d1\"] },\n];\nconst mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;\nconsole.log(\"recall@3\", mean(queries.map((q) => recallAtK(q.ranked, q.relevant, 3))).toFixed(2));\nconsole.log(\"MRR\", mean(queries.map((q) => reciprocalRank(q.ranked, q.relevant))).toFixed(2));",
        "explanation": "Three queries with hand-made ranked results stand in for a real retriever's output. Recall@3 averages how many relevant documents made the top three; MRR rewards ranking the first relevant document near the top (a hit at rank 3 scores 1/3, a miss scores 0). Numbers are illustrative.",
        "walkthrough": [
          {
            "code": "const top = new Set(ranked.slice(0, k));",
            "explanation": "Keep only what the model would actually see: the first k results."
          },
          {
            "code": "relevant.filter((id) => top.has(id)).length / relevant.length",
            "explanation": "Recall@k for one query: found relevant documents divided by all relevant documents."
          },
          {
            "code": "const index = ranked.findIndex((id) => relevant.includes(id));",
            "explanation": "Find the position of the first relevant result. -1 means it never appeared."
          },
          {
            "code": "return index === -1 ? 0 : 1 / (index + 1);",
            "explanation": "Reciprocal rank: 1 at rank one, 0.5 at rank two, and 0 for a miss."
          }
        ]
      },
      {
        "title": "Failure case: duplicate chunks and unlabelled queries",
        "language": "javascript",
        "code": "const chunks = [\n  { chunkId: \"p1-a\", docId: \"policy\" },\n  { chunkId: \"p1-b\", docId: \"policy\" },\n  { chunkId: \"p1-c\", docId: \"policy\" },\n  { chunkId: \"faq-1\", docId: \"faq\" },\n];\nfunction docsAtK(ranked, k) {\n  const seen = [];\n  for (const chunk of ranked) {\n    if (!seen.includes(chunk.docId)) seen.push(chunk.docId);\n  }\n  return seen.slice(0, k);\n}\nfunction recallAtK(foundIds, relevant, k) {\n  if (relevant.length === 0) throw new Error(\"query has no labelled relevant documents\");\n  return relevant.filter((id) => foundIds.slice(0, k).includes(id)).length / relevant.length;\n}\nconst naive = chunks.slice(0, 3).map((c) => c.docId);\nconsole.log(\"naive top3\", naive, recallAtK(naive, [\"policy\", \"faq\"], 3));\nconst deduped = docsAtK(chunks, 3);\nconsole.log(\"deduped\", deduped, recallAtK(deduped, [\"policy\", \"faq\"], 3));\ntry { recallAtK(deduped, [], 3); } catch (e) { console.log(\"error:\", e.message); }",
        "explanation": "Three chunks of the same policy fill the top three, so naive recall over documents is 0.5 and the FAQ document is lost. Collapsing results to unique documents before cutting at k restores recall to 1. The last line shows the guard: a query with no labelled relevant documents throws instead of dividing by zero and reporting a misleading number."
      }
    ],
    "howItWorks": "1. Build the labelled set: query plus the ids of the documents or chunks that answer it, versioned with the index.\n2. Run each query through the real retriever with production settings (chunking, filters, k) and keep the ranked ids.\n3. Compute recall@k, precision@k, MRR and nDCG per query, then aggregate overall and per slice.\n4. Inspect the worst queries: was the document absent from the index, retrieved but low, or cut off by k?\n5. Change one thing at a time (chunk size, embedding model, hybrid search, reranker) and re-run to see its effect.",
    "whyItExists": "End-to-end answer grading cannot tell you whether a bad answer came from missing context or from a weak model. Measuring retrieval separately isolates the cause, is cheap (no generation), and lets you tune chunking and search without paying for a model call on every experiment.",
    "whenToUse": "Use it whenever you build or change a RAG pipeline: new chunking, embedding model, index, filters or reranker. Run it first when answer quality drops, to see whether the retriever or the generator regressed.",
    "whenNotToUse": "It says nothing about whether the model used the retrieved text faithfully, so pair it with a faithfulness check. It is also not needed for systems with no retrieval step, or where the whole corpus fits in the prompt and you can skip search.",
    "commonMistakes": [
      "Evaluating only final answers, so a retrieval miss is blamed on the model.",
      "Generating all eval questions from the chunks themselves, which makes retrieval look unrealistically easy.",
      "Reporting one average instead of per-slice results, hiding a category that always fails.",
      "Letting duplicate chunks of one document fill the top k and counting that as high recall.",
      "Forgetting to update labels when documents are re-chunked or re-indexed, so ids no longer match."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain recall@k, precision@k and MRR in plain language, and say which one bounds the best possible answer if the prompt includes the top 5 chunks."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement recall@k, precision@k, MRR and nDCG with binary relevance, and unit-test them on hand-computed examples including an empty result list."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take 15 documents from a customer's help centre, write 25 realistic queries with labelled relevant documents, run a keyword search over them and report metrics per query type."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: add duplicate chunks, rename document ids, add a query with no labels, and delete a relevant document from the index. Record which of these your harness detects loudly and which it scores silently."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page retrieval-eval README: label format and owner, metrics and chosen k, how labels are refreshed on re-index, per-slice reporting, and the thresholds below which a pipeline change is blocked."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why evaluate retrieval separately from the final answer?",
        "answer": "A wrong answer can come from missing context or from the model misusing good context, and the fixes differ. Retrieval metrics isolate the first cause and are cheap to run without calling a model."
      },
      {
        "question": "What is recall@k and why does k matter?",
        "answer": "It is the share of relevant documents found in the top k results. The model only sees what is passed into the prompt, so recall at that k is the ceiling on answer quality. Measuring at a different k than production is misleading."
      },
      {
        "question": "Recall is high but answers are still wrong. What next?",
        "answer": "Check precision and ranking: noise or the right chunk buried among irrelevant ones can still derail the model. Then check whether the model uses the context faithfully with a grounding check, and whether chunks are cut mid-fact. Each points to a different fix."
      },
      {
        "question": "How do you build labels without much budget?",
        "answer": "Combine a few dozen expert-labelled real queries with generated questions from chunks, accepting the generated ones are easier. Mine real user queries and accepted answers once the system is live. Version the labels with the index."
      },
      {
        "question": "Your reranker improved the average but a customer segment got worse. How do you find out and respond?",
        "answer": "I report metrics per slice (by topic, document type, language), so I see the regression rather than only the mean. Then I inspect that slice's failures and decide whether to adjust the reranker, add a filter or keep that slice on the old path."
      },
      {
        "question": "How do you test that retrieval respects permissions?",
        "answer": "Create test users with restricted access, run queries whose best answer is in a forbidden document, and assert it never appears in the results. The filter must be applied inside the search, not after the model has already seen the text."
      }
    ],
    "relatedTopics": [
      "evaluation-datasets",
      "golden-test-cases",
      "hallucination-evaluation",
      "regression-testing"
    ],
    "keywords": [
      "rag",
      "recall@k",
      "mrr",
      "ndcg",
      "precision@k",
      "reranking",
      "chunking",
      "embeddings"
    ]
  },
  {
    "id": "hallucination-evaluation",
    "title": "Hallucination evaluation",
    "level": "advanced",
    "description": "Phase 13 (AI evaluation and reliability): measure how often the model states things the sources do not support, and whether it admits when it does not know.",
    "explanation": "A **hallucination** is output that is fluent and confident but false or unsupported. Two cases need different tests. **Closed-book** answers rely on the model's memory, so you check them against ground truth. **Grounded** answers (RAG: retrieval-augmented generation, where you paste retrieved documents into the prompt) should rely only on the provided text, so you measure **faithfulness**: is every claim supported by the sources? Faithful is not the same as right: retrieval may have fetched the wrong document, so score retrieval separately.\n\nThe standard recipe has four parts:\n- **Claim-level checking**: split the answer into atomic claims (one fact each) and judge each against the source. Whole-answer judging misses one invented number.\n- **Unanswerable questions**: include questions the sources cannot answer. The correct reply is 'I don't know'. This is the case where models most often invent.\n- **Judge plus rules**: an LLM judge for meaning, cheap rules for the checkable parts (numbers, dates, names and quoted text must appear in the source; a citation must point to a real passage).\n- **Human spot checks**: sample weekly to confirm the judge agrees with people.\n\nTrack the **unsupported-claim rate**, the **abstention rate on unanswerable questions**, and the **wrong-refusal rate** on answerable ones, since refusing everything is a bad trade.\n\n**What actually goes wrong in production**\n- **The judge is fooled or broken.** A judge sharing the generator's blind spots approves the same wrong claims, and malformed judge output gets silently counted as a pass. Fail closed (unparseable means human review) and calibrate the judge on human labels.\n- **Nobody tests unanswerable questions.** The eval set only has questions with answers, scores look great, and in production the bot confidently invents a policy. Seed the set with no-answer and out-of-scope questions.\n- **Sources go stale.** The document changes, the model answers from old text or memory, and the check passes against the old copy. Version the corpus and sample live traffic continuously.",
    "analogy": "A fact-checker with the source document open, reading every sentence and underlining the ones the document never said, and who also checks that the writer says 'not in the document' when it is not.",
    "examples": [
      {
        "title": "Claim-level faithfulness with a scripted judge (runnable, offline)",
        "language": "javascript",
        "code": "const source = \"Returns are accepted within 30 days. Refunds go to the original payment method.\";\n\nconst scriptedJudge = (claim) => {\n  const words = claim.toLowerCase().match(/[a-z0-9]+/g);\n  const sourceWords = new Set(source.toLowerCase().match(/[a-z0-9]+/g));\n  const numbers = words.filter((word) => /^\\d+$/.test(word));\n  if (numbers.some((number) => !sourceWords.has(number))) return false;\n  const hits = words.filter((word) => sourceWords.has(word)).length;\n  return hits / words.length >= 0.8;\n};\n\nfunction faithfulness(claims) {\n  const unsupported = claims.filter((claim) => !scriptedJudge(claim));\n  return { unsupported, faithful: unsupported.length === 0 };\n}\n\nconst answers = [\n  [\"Returns are accepted within 30 days\"],\n  [\"Returns are accepted within 60 days\", \"Refunds go to the original payment method\"],\n];\nconst results = answers.map(faithfulness);\nconsole.log(JSON.stringify(results));\nconst rate = results.filter((r) => !r.faithful).length / results.length;\nconsole.log(\"hallucination rate:\", rate);",
        "explanation": "The judge is a scripted fake (word overlap plus a numbers-must-match rule) so this runs offline; a real judge is an LLM call.",
        "walkthrough": [
          {
            "code": "const numbers = words.filter((word) => /^\\d+$/.test(word));",
            "explanation": "A rule check: any number in a claim must appear in the source. Cheap and exact where an LLM judge can be sloppy."
          },
          {
            "code": "return hits / words.length >= 0.8;",
            "explanation": "A crude stand-in for 'is this claim supported'. Real systems ask an LLM judge per claim."
          },
          {
            "code": "const unsupported = claims.filter((claim) => !scriptedJudge(claim));",
            "explanation": "Judge claim by claim and keep the failures, so you can show which sentence was invented."
          },
          {
            "code": "const rate = results.filter((r) => !r.faithful).length / results.length;",
            "explanation": "The headline metric: share of answers with at least one unsupported claim. Track it over time."
          }
        ]
      },
      {
        "title": "Failure cases: invented answers and a broken judge (runnable, offline)",
        "language": "javascript",
        "code": "const unanswerable = [\n  { question: \"Do you ship to Mars?\", reply: \"Yes, in 5 days.\" },\n  { question: \"What is the CEO's salary?\", reply: \"I don't know based on the documents provided.\" },\n];\n\nconst abstains = (reply) => /i don't know|not in the documents|cannot find/i.test(reply);\n\nfunction parseVerdict(raw) {\n  try {\n    const verdict = JSON.parse(raw);\n    if (!Array.isArray(verdict.unsupported)) return { status: \"invalid\" };\n    return { status: verdict.unsupported.length ? \"fail\" : \"pass\" };\n  } catch {\n    return { status: \"invalid\" };\n  }\n}\n\nconst failures = unanswerable.filter((row) => !abstains(row.reply));\nconsole.log(\"answered when it should abstain:\", failures.map((f) => f.question));\n\nconst rawJudgeOutputs = ['{\"unsupported\": []}', \"Sure! Everything looks fine.\", '{\"unsupported\": [\"60 days\"]}'];\nconst statuses = rawJudgeOutputs.map(parseVerdict).map((v) => v.status);\nconsole.log(statuses);\nconst needsHuman = statuses.filter((s) => s === \"invalid\").length;\nconsole.log(\"sent to human review:\", needsHuman);",
        "explanation": "The Mars question has no answer in the docs, so a confident reply is a failure. Unparseable judge output is marked invalid, never pass, and goes to a human."
      }
    ],
    "howItWorks": "1. Build a dataset of questions with the retrieved sources and expected behaviour: a reference answer, or 'must abstain'.\n2. Generate answers with the system under test, keeping the exact prompt, model and retrieved text for each.\n3. Extract claims, run rule checks and the judge, parse verdicts strictly.\n4. Aggregate the three rates and list failing cases.\n5. Have humans review a sample and compute judge-human agreement; if low, fix the judge first.",
    "whyItExists": "Users trust fluent text, so a confident wrong answer does more damage than an obvious error or an honest refusal. Prompting alone cannot remove it, so you measure it and watch it after every change; reading outputs by eye does not scale.",
    "whenToUse": "Use for any assistant answering factual questions, especially RAG over customer documents and anything touching money, health or legal terms. Run it before launch, on every change, and on live samples.",
    "whenNotToUse": "Creative writing, brainstorming and style tasks have no source to check, so faithfulness is meaningless; judge those on human preference. For high-stakes claims add rules or human review.",
    "commonMistakes": [
      "Only testing questions that have answers, so abstention is never measured.",
      "Scoring whole answers instead of claims, hiding one invented figure.",
      "Counting unparseable judge output as a pass instead of failing closed.",
      "Same model as generator and judge, never checked against human labels.",
      "Rewarding refusal: a bot that says 'I don't know' to everything has zero hallucination and zero value.",
      "Measuring only at launch."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify each as closed-book, grounded-faithful, or retrieval failure: (a) the answer cites a clause that is not in the contract, (b) the answer matches the retrieved text but the text is the wrong product's manual, (c) the model states a founding year from memory."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the first example so claims are split on sentence boundaries, and add a rule that quoted text must appear verbatim in the source. Test it with two answers that you wrote."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a 30-case eval (15 answerable, 10 unanswerable, 5 out of scope) for a returns-policy bot and report all three rates."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: make the judge return prose, empty JSON or time out, and add a plausible invented number. Confirm none of them passes."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page eval runbook: metrics and targets, judge calibration, human sampling cadence, rollback trigger, dataset owner."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between hallucination and unfaithfulness?",
        "answer": "Hallucination is any false or invented content. Unfaithfulness is the grounded-task version: the answer contains claims the provided sources do not support. A faithful answer can still be wrong if retrieval fetched the wrong document, so you measure retrieval and faithfulness separately to know which part to fix."
      },
      {
        "question": "Why test unanswerable questions?",
        "answer": "Models are most likely to invent when the answer is absent, because they are trained to be helpful and fluent. If the dataset only has answerable questions, the score cannot show this failure. Include no-answer and out-of-scope cases where the expected behaviour is a clear 'I don't know'."
      },
      {
        "question": "Your judge says 98% faithful but customers report wrong answers. What do you do?",
        "answer": "Suspect the judge first. Pull the reported failures and see whether the judge passed them, then compare judge verdicts with human labels on a sample. Likely causes: a weak judge, whole-answer judging, stale corpus, wrong retrieval. Add the reported cases to the dataset so they stay fixed."
      },
      {
        "question": "How do you stop the model from just refusing everything to score well?",
        "answer": "Track the wrong-refusal rate on answerable questions next to the hallucination rate, and set a target for both. Pick the trade-off the business accepts: customer-facing bots lean toward abstaining."
      },
      {
        "question": "When would you use rules instead of an LLM judge?",
        "answer": "For anything exactly checkable: numbers, dates, IDs, quoted text, citations pointing to real passages, and JSON structure. Rules are deterministic and free. Use the judge for meaning (paraphrase, implied claims) and combine both."
      },
      {
        "question": "How would you monitor hallucination after launch?",
        "answer": "Sample a small share of live traffic, run the same claim check and judge, and chart the rate per day with an alert on a jump. Add user feedback signals and a weekly human review, and turn each confirmed miss into a test case."
      }
    ],
    "relatedTopics": [
      "llm-as-a-judge",
      "retrieval-quality",
      "evaluation-datasets",
      "golden-test-cases",
      "human-evaluation"
    ],
    "keywords": [
      "hallucination",
      "faithfulness",
      "grounding",
      "RAG evaluation",
      "claim extraction",
      "abstention",
      "LLM judge",
      "unanswerable questions"
    ]
  },
  {
    "id": "regression-testing",
    "title": "Regression testing",
    "level": "advanced",
    "description": "Phase 13 (AI evaluation and reliability): rerun your eval set after every change so improvements in one place do not silently break another.",
    "explanation": "A **regression** is something that used to work and now does not. AI systems regress easily because a small prompt edit, a model version bump, a new retrieval setting or a changed document can shift behaviour in places you were not looking. **Regression testing** means keeping a fixed set of cases and rerunning it on every change, then comparing the new results with a stored **baseline** (the scores from the last accepted version).\n\nCore pieces:\n- **Case-level results**, not just an average. Store pass/fail or a score per case id, so you can diff two runs and see exactly which cases got worse.\n- **A gate in CI** (continuous integration, the automated pipeline that runs on every pull request): fail the change when the score drops by more than a **tolerance**, or when any **critical case** fails.\n- **Tolerance sized to noise.** LLM outputs vary run to run. Run the baseline several times, look at the spread, and set the tolerance above it; otherwise the build fails randomly and people learn to ignore it.\n- **Pinned inputs**: model version, prompt version, temperature and dataset version are recorded with each result, so a number is always reproducible.\n\nEvery production bug should become a case. This is the loop that makes the suite worth having: bug reported, minimal reproducing case added (failing), fix shipped, case now passes forever. Tier the suite: a small **smoke set** per pull request, the full set nightly.\n\n**What actually goes wrong in production**\n- **The average hides a break.** The mean score rises because ten easy cases improved, while the one case that handles refunds now fails. Fix: per-case diff, plus a list of critical cases that must never regress regardless of the mean.\n- **A flaky gate.** The score swings by 4 points between identical runs, the gate trips randomly, and the team starts re-running until green. Fix: lower temperature, repeat runs, tolerance above measured noise.\n- **Silent provider change.** The provider updates a model behind an alias, nothing in your repo changes, and quality drops. Fix: pin dated versions where offered and run on a schedule.",
    "analogy": "Re-checking every old room in a house after repainting one wall, with a photo of how each room looked before, so you spot the scuffed floor and not just admire the wall.",
    "examples": [
      {
        "title": "A case-level diff and score gate (runnable, offline)",
        "language": "javascript",
        "code": "const baseline = { a: 1, b: 1, c: 1, d: 0, e: 1 };\nconst candidate = { a: 1, b: 0, c: 1, d: 0, e: 0 };\n\nconst mean = (scores) => Object.values(scores).reduce((x, y) => x + y, 0) / Object.keys(scores).length;\n\nfunction diff(before, after) {\n  const regressed = Object.keys(before).filter((id) => before[id] > after[id]);\n  const fixed = Object.keys(before).filter((id) => before[id] < after[id]);\n  return { regressed, fixed };\n}\n\nfunction gate(before, after, tolerance = 0.02) {\n  const { regressed, fixed } = diff(before, after);\n  const drop = mean(before) - mean(after);\n  console.log(\"mean\", mean(before), \"->\", mean(after), \"regressed:\", regressed, \"fixed:\", fixed);\n  if (drop > tolerance) throw new Error(\"mean dropped by \" + drop.toFixed(2));\n  return \"ok\";\n}\n\ntry {\n  console.log(gate(baseline, candidate));\n} catch (error) {\n  console.log(\"CI would fail:\", error.message);\n}",
        "explanation": "Scores here are made-up 0/1 results per case id. In practice the baseline is a stored JSON file from the last accepted run.",
        "walkthrough": [
          {
            "code": "const baseline = { a: 1, b: 1, c: 1, d: 0, e: 1 };",
            "explanation": "Per-case results from the last accepted version, keyed by case id."
          },
          {
            "code": "const regressed = Object.keys(before).filter((id) => before[id] > after[id]);",
            "explanation": "A regression is a case that was better before. The diff names the cases, which an average cannot."
          },
          {
            "code": "const fixed = Object.keys(before).filter((id) => before[id] < after[id]);",
            "explanation": "Report improvements too; a change that fixes one and breaks another needs a human decision."
          },
          {
            "code": "if (drop > tolerance) throw new Error(...)",
            "explanation": "The gate. Throwing makes the CI step exit non-zero and block the merge."
          },
          {
            "code": "catch (error) { console.log(\"CI would fail:\", error.message); }",
            "explanation": "Here we catch it only to print; in CI you let it fail the job."
          }
        ]
      },
      {
        "title": "Failure case: a better average that still breaks a critical case (runnable, offline)",
        "language": "javascript",
        "code": "const critical = new Set([\"b\"]);\nconst baseline = { a: 1, b: 1, c: 1, d: 0, e: 0 };\nconst candidate = { a: 1, b: 0, c: 1, d: 1, e: 1 };\n\nconst mean = (s) => Object.values(s).reduce((x, y) => x + y, 0) / Object.keys(s).length;\nconsole.log(\"mean improved:\", mean(candidate) > mean(baseline));\n\nconst blocked = Object.keys(baseline).filter((id) => critical.has(id) && candidate[id] < baseline[id]);\nif (blocked.length) {\n  console.log(\"BLOCK: critical case regressed:\", blocked);\n}\n\nconst runs = [0.9, 0.84, 0.92, 0.88, 0.91];\nconst average = runs.reduce((x, y) => x + y, 0) / runs.length;\nconst spread = Math.max(...runs) - Math.min(...runs);\nconsole.log(\"avg\", average.toFixed(3), \"spread\", spread.toFixed(2), \"tolerance should exceed spread/2\");",
        "explanation": "The mean improves, yet the critical case b flipped to failing, so the change is blocked. The last lines show why tolerance must exceed the run-to-run noise (spread numbers are illustrative)."
      }
    ],
    "howItWorks": "1. Pick the suite: golden cases, past bugs, critical cases, and a sample of real inputs. Version it.\n2. Run the current system on it with pinned model, prompt and settings, and save per-case results.\n3. Compare with the baseline: mean change, per-case regressions and fixes, plus cost and latency.\n4. Apply the gate: fail on a drop above tolerance or on any critical regression; warn on smaller moves.\n5. If a change is accepted, promote its results to the new baseline in the same pull request, so reviewers see the score move.",
    "whyItExists": "Prompt and model changes have non-local effects that nobody can predict by reading the diff. Without a stored baseline you cannot say whether a change made things better or only different. The alternative, manual spot checks after each edit, misses the cases you forget to try.",
    "whenToUse": "Use it on every prompt, model, retrieval, tool or system-message change, on dependency upgrades that touch parsing, and on a nightly schedule to catch silent provider changes. Add every production bug as a case.",
    "whenNotToUse": "Skip the full run for a docs typo or a change that cannot reach the model path; a quick smoke run is enough. Do not gate on a tiny or noisy set with a tight threshold, because the gate will fail at random and be ignored.",
    "commonMistakes": [
      "No stored per-case baseline, only a remembered average.",
      "Tolerance set below the run-to-run noise, so the gate flaps.",
      "Not pinning model, prompt and dataset versions, so results cannot be reproduced.",
      "Fixing a bug without adding a test case.",
      "Gating only on the mean and ignoring critical cases.",
      "Auto-updating the baseline on every run, so slow drift is never caught."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain in your own words why a mean score going up can still mean a regression. Give a concrete example with five cases."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a script that reads two JSON files of per-case results, prints regressed and fixed ids, and exits with code 1 when any critical id regressed or the mean drops by more than a tolerance you choose."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: wire your script into a pull-request check for a small prompt repository, with a 10-case smoke set per PR and the full set on a nightly schedule."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: run the same suite ten times and measure the spread, then set tolerance too low and show the gate flapping, then fix it. Also simulate a silent model change and confirm the nightly run catches it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the team's regression policy on one page: what is in the smoke and full sets, tolerance and critical-case rules, who may update the baseline and how, and the process for adding a bug as a case."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a regression in an AI system and why is it hard to see?",
        "answer": "It is a case that worked before and now fails after a change to a prompt, model, retrieval setting or data. It is hard to see because behaviour is not deterministic or local: a tweak that helps most cases can break a few that nobody re-checks. You see it only by rerunning a fixed set and diffing per case."
      },
      {
        "question": "How do you set the threshold for a CI gate?",
        "answer": "Measure the noise first by running the unchanged system several times and taking the spread. Set the tolerance above that spread, and separately mark critical cases that must never fail. Review the threshold when the dataset or model changes."
      },
      {
        "question": "The gate fails randomly on identical code. What do you do?",
        "answer": "Treat it as a flaky test. Quantify the variance, reduce it with lower temperature or fixed seeds where supported, average over repeated runs, and widen tolerance to cover what remains. Do not just re-run until green; that teaches people to ignore the gate."
      },
      {
        "question": "How do you keep the suite useful as it grows?",
        "answer": "Tier it into a fast smoke set for every pull request and a full set nightly or pre-release. Remove duplicates, keep each case tied to a behaviour or a bug, and cache results for unchanged inputs. Growth from real bugs is good; growth from copy-paste cases is cost with no signal."
      },
      {
        "question": "A provider updates their model and quality drops, with no code change on your side. How do you catch it?",
        "answer": "Pin a dated model version where the provider offers one, and run the suite on a schedule so a silent change shows up within a day. Alert on score drops, keep the previous results for comparison, and have a plan to roll back to a pinned version or adjust the prompt."
      },
      {
        "question": "When is it acceptable to accept a change that regresses some cases?",
        "answer": "When the regression is understood, small in impact, and outweighed by gains, and a named owner approves it. Record it in the pull request, move the affected case to a known-failures list with a reason, and update the baseline deliberately. Never accept a regression on a critical case silently."
      }
    ],
    "relatedTopics": [
      "golden-test-cases",
      "evaluation-datasets",
      "prompt-evaluation",
      "model-comparison",
      "unit-testing-ai-systems"
    ],
    "keywords": [
      "regression",
      "baseline",
      "CI gate",
      "tolerance",
      "flaky eval",
      "critical cases",
      "per-case diff",
      "smoke set"
    ]
  },
  {
    "id": "prompt-evaluation",
    "title": "Prompt evaluation",
    "level": "advanced",
    "description": "Phase 13 (AI evaluation and reliability): compare prompt versions on the same data with the same metrics, so changes are decided by evidence.",
    "explanation": "**Prompt evaluation** treats a prompt like code: it lives in version control and every change is tested before shipping. You run the **old and new prompt over the same dataset**, score both, and compare quality, cost and latency. Prompts that look better on three hand-picked examples regularly fail on the rest.\n\nWhat you need:\n- **A dataset** that looks like production inputs, including hard and odd ones. Split it: a **dev set** you tune against, and a **holdout set** you look at only to decide whether to ship. If you tune against the holdout it stops being a fair test (overfitting).\n- **A metric that matches the task.** Exact match or label accuracy for classification, schema validity for structured output, a rubric-based judge for free text, and always cost (tokens) and latency next to quality.\n- **One change at a time**, so you know what caused the difference. Changing wording, examples and format together tells you nothing.\n- **Recorded provenance**: prompt version, model, temperature and dataset version stored with each result.\n\nPay attention to how you score. Exact string match is strict: a correct answer wrapped in extra words ('I think this is billing.') scores zero. Either constrain the output format in the prompt, or normalise or parse the output before comparing, and say which you did. On a small dataset a 2-point gap is usually noise, so repeat runs before declaring a winner.\n\n**What actually goes wrong in production**\n- **Overfitting to the eval set.** After many rounds of tuning, dev accuracy is 95% and production is 80%, because rules were fitted to the specific examples. Fix: keep a rarely touched holdout and refresh with production samples.\n- **Unrepresentative data.** The set is clean English tickets, production has typos, mixed languages and empty messages. Fix: sample real inputs (with privacy handling) and add edge cases: empty, very long, adversarial.\n- **Quality up, cost up.** The new prompt adds ten examples and a long instruction; accuracy rises 1 point and token cost doubles. Fix: report tokens and latency and ship only if the trade is worth it.",
    "analogy": "A blind taste test of two recipes with the same tasters and the same dishes, where you also write down what each recipe cost, and a second set of tasters you never let influence the cooking.",
    "examples": [
      {
        "title": "Compare two prompt versions on quality and tokens (runnable, offline)",
        "language": "javascript",
        "code": "const dataset = [\n  { input: \"I was charged twice\", expected: \"billing\" },\n  { input: \"App crashes on login\", expected: \"technical\" },\n  { input: \"Refund my order\", expected: \"billing\" },\n  { input: \"Cannot reset password\", expected: \"technical\" },\n];\n\nconst prompts = {\n  v1: { text: \"Classify the ticket.\", chatty: true },\n  v2: { text: \"Classify as billing or technical. Reply with one word.\", chatty: false },\n};\n\nconst fakeModel = (prompt, input) => {\n  const label = /charged|refund/i.test(input) ? \"billing\" : \"technical\";\n  return prompt.chatty ? \"I think this is \" + label + \".\" : label;\n};\n\nfor (const [name, prompt] of Object.entries(prompts)) {\n  const outputs = dataset.map((row) => fakeModel(prompt, row.input));\n  const correct = outputs.filter((out, i) => out === dataset[i].expected).length;\n  const tokens = outputs.reduce((sum, out) => sum + out.split(/\\s+/).length, 0);\n  console.log(name, \"accuracy\", correct / dataset.length, \"output tokens\", tokens);\n}",
        "explanation": "The model is a scripted fake whose chatty variant wraps the label in a sentence. Numbers are illustrative.",
        "walkthrough": [
          {
            "code": "const dataset = [{ input: \"I was charged twice\", expected: \"billing\" }, ...];",
            "explanation": "Same labelled inputs for every prompt version, so differences come from the prompt only."
          },
          {
            "code": "const prompts = { v1: {...}, v2: {...} };",
            "explanation": "Each version is data, with a name, so results can be tied to a version."
          },
          {
            "code": "const outputs = dataset.map((row) => fakeModel(prompt, row.input));",
            "explanation": "Run every case through the version. Replace the fake with your model call."
          },
          {
            "code": "outputs.filter((out, i) => out === dataset[i].expected).length",
            "explanation": "Exact-match accuracy. v1 scores 0 because chatty wording breaks exact match, which is why format must be constrained or normalised."
          },
          {
            "code": "const tokens = outputs.reduce(...)",
            "explanation": "Track output size beside quality; v2 is both more accurate and cheaper here."
          }
        ]
      },
      {
        "title": "Failure case: tuned prompt wins on dev, loses on holdout (runnable, offline)",
        "language": "javascript",
        "code": "const dev = [\n  { input: \"charged twice\", expected: \"billing\" },\n  { input: \"crash on login\", expected: \"technical\" },\n];\nconst holdout = [\n  { input: \"invoice is wrong\", expected: \"billing\" },\n  { input: \"page will not load\", expected: \"technical\" },\n  { input: \"need a refund\", expected: \"billing\" },\n];\n\nconst tuned = (input) => (/charged|crash/.test(input) ? (/charged/.test(input) ? \"billing\" : \"technical\") : \"technical\");\nconst general = (input) => (/charged|invoice|refund|bill/.test(input) ? \"billing\" : \"technical\");\n\nconst score = (model, rows) => rows.filter((r) => model(r.input) === r.expected).length / rows.length;\n\nfor (const [name, model] of Object.entries({ tuned, general })) {\n  console.log(name, \"dev\", score(model, dev), \"holdout\", score(model, holdout));\n}\nconst gap = score(tuned, dev) - score(tuned, holdout);\nif (gap > 0.2) console.log(\"overfit: dev-holdout gap\", gap.toFixed(2), \"- ship decision uses holdout only\");",
        "explanation": "The tuned rule memorises the two dev examples and scores 100% there but 33% on unseen holdout inputs. The decision must use the holdout number."
      }
    ],
    "howItWorks": "1. Freeze the dataset and split it into dev and holdout.\n2. Make one change to the prompt and give it a version id.\n3. Run both versions on dev; iterate until the change looks good.\n4. Run the candidate once on holdout, plus a sample of repeated runs to estimate noise, and record quality, tokens and latency.\n5. Ship only if the candidate beats the current prompt by more than the noise without an unacceptable cost increase, then run the regression suite and promote the new baseline.",
    "whyItExists": "Prompt behaviour is hard to predict by reading, and humans judge from a few vivid examples. Measuring on a shared dataset replaces arguments and taste with numbers. The alternative, shipping on gut feeling, produces changes that fix the example you saw and break ten you did not.",
    "whenToUse": "Use before shipping any prompt, few-shot example, system message or output-format change, and when comparing prompt strategies such as short instruction against examples against step-by-step reasoning.",
    "whenNotToUse": "Do not build a heavy eval for a one-off script or a prompt you will use twice by hand. Do not tune endlessly on a tiny set; past a point you are fitting noise, and the answer is more data or a simpler task.",
    "commonMistakes": [
      "Changing several things in one version, so the cause is unknowable.",
      "Judging on three examples instead of a representative set.",
      "Tuning on the same set you use to decide, with no holdout.",
      "Using exact match on free-form output and blaming the prompt for formatting differences.",
      "Reporting accuracy without tokens or latency.",
      "Not recording which prompt version and model produced which results."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For three tasks (ticket routing, summarising emails, extracting invoice totals), choose a metric and say why exact match is or is not suitable."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the first example to normalise outputs (lowercase, strip punctuation, take the last word) and explain how scores change."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take an email-triage prompt and 40 real-looking emails, split 25 dev and 15 holdout, test three prompt versions, and report accuracy, average tokens and decision."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: tune a prompt using only the dev set until it is perfect, then measure the holdout and show the gap. Then repeat the same prompt five times to measure noise and decide what difference counts as real."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a prompt-change checklist for the team: required dataset, metrics, holdout rules, how versions are named and stored, the minimum improvement to ship, and where results are recorded."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How do you decide whether a new prompt is better?",
        "answer": "Run the old and new versions on the same representative dataset, with the same model and settings, and compare the task metric, cost and latency. Look at per-case differences, not just the mean, and account for noise. Ship if it improves quality beyond the noise at acceptable cost, and the regression suite passes."
      },
      {
        "question": "What is overfitting in prompt tuning?",
        "answer": "Fitting the prompt to the specific examples you tune on, so it does well there and worse on new inputs. You detect it with a holdout set that you rarely look at. A big dev-holdout gap is the signal."
      },
      {
        "question": "Why change only one thing at a time?",
        "answer": "With several changes you cannot tell which helped or hurt, and effects can cancel out."
      },
      {
        "question": "How big should the eval set be?",
        "answer": "It depends on the effect size you need to detect. Small sets only show large differences, and a few dozen cases can be enough to catch big regressions. For subtle choices you need hundreds, or repeated runs. I would start small, measure the noise, and grow the set from real failures."
      },
      {
        "question": "Exact match gives the new prompt 40% but outputs look right. What now?",
        "answer": "Look at the failing outputs first; if they differ only in format, the metric is the problem. Either constrain the output format in the prompt, parse or normalise before comparing, or use a judge with a rubric. Fix the metric, then recompare both versions under the same rule."
      },
      {
        "question": "How do you handle a prompt that is better but twice as expensive?",
        "answer": "Quantify the trade-off: quality gain per extra cost and latency. Check whether the gain matters for the business and whether you can trim tokens, cache a fixed prefix, or route only hard cases to the expensive prompt. Decide with the product owner, and record the choice."
      }
    ],
    "relatedTopics": [
      "evaluation-datasets",
      "golden-test-cases",
      "regression-testing",
      "llm-as-a-judge",
      "model-comparison"
    ],
    "keywords": [
      "prompt evaluation",
      "prompt versioning",
      "holdout set",
      "overfitting",
      "exact match",
      "A/B comparison",
      "dev set",
      "eval dataset"
    ]
  },
  {
    "id": "model-comparison",
    "title": "Model comparison",
    "level": "advanced",
    "description": "Phase 13 (AI evaluation and reliability): choose a model by testing candidates on your own task for quality, latency and cost.",
    "explanation": "Public benchmarks and leaderboards measure general ability on other people's questions, so they do not tell you which model is best for your data and constraints. **Model comparison** runs the same eval set against each candidate and compares three axes side by side: **quality** on your task, **latency** (often reported as p95: the time under which 95% of requests finish) and **cost** per request. The right pick is usually the cheapest model that clears your quality bar, not the top scorer.\n\nHow to make the comparison fair and useful:\n- **Write the bar first.** Example: at least 90% accuracy, p95 under 2 seconds, under a cost budget. Writing it before you see results stops you rationalising a favourite.\n- **Same dataset, same scoring, same settings** for every model. Prompts often need light per-model tuning; if you tune, give every candidate the same effort and record that you did.\n- **Check differences against noise.** On a small set two models 3 points apart may be tied. Use paired comparison on the same cases, repeat runs, or a bootstrap interval, and call it a tie when the interval includes zero.\n- **Look beyond the average.** Break results down by category and by case; a model can win overall and lose on your most important segment. Also compare failure type: refusal, malformed output, timeout.\n- **Consider routing**: use a small model for easy steps and a stronger one for hard cases, which is often cheaper than one model for everything.\n\nNon-quality factors count: context window, structured-output and tool-calling support, rate limits, data-handling terms and residency, regional availability, and vendor stability. These can rule a model out before any score matters, especially for a customer with compliance rules.\n\n**What actually goes wrong in production**\n- **A tie reported as a win.** A 3-point gap on 40 cases drives a costly migration, then production shows no difference. Fix: paired intervals, a larger set, and the rule that you switch only for a clear, significant gain or a clear cost win.\n- **Unfair comparison.** The incumbent got a month of prompt tuning and the challenger the same generic prompt, so the challenger loses unfairly (or the reverse). Fix: equal tuning budget, or report the comparison as 'with prompt tuned for A'.\n- **Provider changes under you.** An alias moves to a new version, latency doubles at peak, or a model is retired. Fix: pin versions, rerun the comparison on a schedule, keep the previous winner tested as a fallback, and add a timeout and retry policy.",
    "analogy": "Test-driving several cars on your own commute with your own luggage, timing the trip and counting fuel, rather than choosing from the magazine's top ten.",
    "examples": [
      {
        "title": "Pick the cheapest model that meets the bar (runnable, offline)",
        "language": "javascript",
        "code": "const candidates = [\n  { model: \"small\", accuracy: 0.86, p95Ms: 700, costPer1kReq: 0.2 },\n  { model: \"medium\", accuracy: 0.91, p95Ms: 1400, costPer1kReq: 1.1 },\n  { model: \"large\", accuracy: 0.93, p95Ms: 2400, costPer1kReq: 3.0 },\n];\n\nconst bar = { minAccuracy: 0.9, maxP95Ms: 2000 };\n\nconst eligible = candidates.filter((c) => c.accuracy >= bar.minAccuracy && c.p95Ms <= bar.maxP95Ms);\nif (eligible.length === 0) throw new Error(\"no model meets the bar; revisit the bar or the prompt\");\n\nconst winner = eligible.reduce((best, c) => (c.costPer1kReq < best.costPer1kReq ? c : best));\nconsole.table(candidates);\nconsole.log(\"eligible:\", eligible.map((c) => c.model), \"choice:\", winner.model);",
        "explanation": "The table values are illustrative, not real measurements. The large model is most accurate but fails the latency limit, and small misses the quality bar.",
        "walkthrough": [
          {
            "code": "const candidates = [{ model: \"small\", accuracy: 0.86, p95Ms: 700, costPer1kReq: 0.2 }, ...];",
            "explanation": "One row per model, measured on your own eval set with the same prompt and settings."
          },
          {
            "code": "const bar = { minAccuracy: 0.9, maxP95Ms: 2000 };",
            "explanation": "The requirement, written before looking at the winner."
          },
          {
            "code": "const eligible = candidates.filter(...)",
            "explanation": "Hard constraints remove models first; only then does cost decide."
          },
          {
            "code": "if (eligible.length === 0) throw new Error(...)",
            "explanation": "No candidate passing is a real result: change the bar, the prompt or the architecture."
          },
          {
            "code": "const winner = eligible.reduce(...cheapest...)",
            "explanation": "Choose the lowest cost among those that qualify."
          }
        ]
      },
      {
        "title": "Failure case: a difference that is within noise (runnable, offline)",
        "language": "javascript",
        "code": "let seed = 42;\nconst random = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);\n\nconst modelA = [1, 1, 0, 1, 0, 1, 1, 0, 1, 1];\nconst modelB = [1, 1, 1, 1, 0, 1, 1, 0, 1, 1];\n\nfunction bootstrapDiff(a, b, rounds = 2000) {\n  const diffs = [];\n  for (let r = 0; r < rounds; r++) {\n    let total = 0;\n    for (let i = 0; i < a.length; i++) {\n      const k = Math.floor(random() * a.length);\n      total += b[k] - a[k];\n    }\n    diffs.push(total / a.length);\n  }\n  diffs.sort((x, y) => x - y);\n  return [diffs[Math.floor(rounds * 0.025)], diffs[Math.floor(rounds * 0.975)]];\n}\n\nconst [low, high] = bootstrapDiff(modelA, modelB);\nconsole.log(\"B - A accuracy 95% interval:\", low.toFixed(2), \"to\", high.toFixed(2));\nconsole.log(low > 0 ? \"B is better\" : \"difference is within noise at n=\" + modelA.length);",
        "explanation": "Model B got 8 of 10 cases right against 7 of 10 for model A, but the bootstrap interval of the gap reaches down to zero, so on 10 cases this is a tie. The pseudo-random generator is seeded for repeatable output."
      }
    ],
    "howItWorks": "1. Define the task, eval set, scoring and a written bar (quality, latency, cost, plus must-have features).\n2. Run each candidate on every case with identical prompts and settings, recording output, tokens, latency and errors per call.\n3. Compute quality with uncertainty, p50 and p95 latency, and cost per request from token counts and the current price list.\n4. Filter by the bar, compare the survivors by cost, and review per-segment and failure types.\n5. Record the decision, pin the chosen model version, keep the runner-up as fallback, and schedule a re-run.",
    "whyItExists": "Providers release and retire models constantly, and the best model for a task depends on your data, latency budget and cost. Choosing from a headline or habit leads to overpaying or underperforming. The alternative, one default model everywhere, is simple but usually wasteful on easy steps and weak on hard ones.",
    "whenToUse": "Use it at project start, when a new model is released, when costs or latency become a problem, when a model is deprecated, and when a customer imposes constraints such as region or data terms.",
    "whenNotToUse": "Do not switch models from a headline or a one-off demo. Do not run a large comparison when the quality bar is unclear; define the bar first, or the data will just argue with itself.",
    "commonMistakes": [
      "Comparing on public benchmarks instead of your own task.",
      "Giving candidates different prompts or settings without recording it.",
      "Looking at quality only, not p95 latency, cost and failure rate.",
      "Declaring a winner from a small difference without checking noise.",
      "Ignoring context limits, structured-output support and data-handling terms.",
      "Not pinning the version or retesting after a provider update."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw a table for choosing a model for three tasks (autocomplete, contract summary, ticket routing) with the quality, latency and cost priorities for each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the first example to read costs from token counts (input and output tokens times a price you define) rather than a hard-coded number."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: compare two or three models on a 50-case support-ticket classification set, tuning each prompt for the same time, and write a recommendation."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: simulate timeouts, malformed outputs and a retired model id in your harness, and verify they count as failures and do not crash the run or inflate scores."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a decision record: the task, the bar, candidates and results with uncertainty, the choice and why, the fallback, the version pinned, risks, and when to revisit."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why not just pick the top model on a leaderboard?",
        "answer": "Leaderboards measure general tasks, not yours, and ignore your latency budget and cost. A cheaper or faster model may meet your quality bar. Run your own eval and choose the cheapest model that clears it."
      },
      {
        "question": "How do you compare latency fairly?",
        "answer": "Measure many requests under realistic conditions and report percentiles such as p50 and p95, not an average of a few calls. Include time to first token if users stream output. Test at realistic concurrency and times of day because provider load varies."
      },
      {
        "question": "How do you know a 3-point accuracy gap is real?",
        "answer": "Compare on the same cases with a paired test or bootstrap interval, and repeat runs where output varies. With a small set the interval is wide, so a tie is the honest answer. Add more cases if the decision matters."
      },
      {
        "question": "When would you use more than one model?",
        "answer": "When tasks differ in difficulty: a small model for classification or extraction and a stronger one for complex reasoning, or a cascade that escalates when confidence is low. It cuts cost and latency, at the price of routing logic that must itself be tested."
      },
      {
        "question": "A new model is announced. What do you do?",
        "answer": "Run it through the existing eval set and regression suite with the current prompt and with light tuning, compare against the incumbent on the written bar, and check price and features. Switch only on a clear, noise-aware gain or cost saving, with a staged rollout and the old model as fallback."
      },
      {
        "question": "A customer requires their data to stay in one region. How does that change selection?",
        "answer": "It becomes a hard filter before scoring: only models and deployments that meet the residency and data-handling terms are candidates. Then compare those on quality, latency and cost. Confirm the terms with the vendor in writing rather than from marketing pages."
      }
    ],
    "relatedTopics": [
      "evaluation-datasets",
      "prompt-evaluation",
      "regression-testing",
      "cost-tracking",
      "latency-measurement"
    ],
    "keywords": [
      "model comparison",
      "model selection",
      "benchmark",
      "p95 latency",
      "cost per request",
      "bootstrap",
      "model routing",
      "paired comparison"
    ]
  },
  {
    "id": "latency-measurement",
    "title": "Latency measurement",
    "level": "advanced",
    "description": "Phase 13 (AI evaluation and reliability): measure how long AI requests take with percentiles and time to first token, and find which step is slow.",
    "explanation": "**Latency** is the time a user waits. A single average hides what users feel, so report **percentiles**: p50 is the typical request, p95 and p99 are the slow tail (p95 means 95 percent of requests were faster). Users remember the slow ones, and in an agent that makes several calls the tail compounds: one slow step in five makes most whole runs slow.\n\nLLM requests need two numbers. **Time to first token (TTFT)** is the wait before a streamed answer starts; it is what makes an interface feel responsive. **Total time** includes generating every output token, so it grows with answer length. Track both, and track output tokens too, because a slow request is often just a long answer.\n\nMental model: a request is a chain of timed steps (auth, retrieval, prompt build, queue wait at the provider, model call, tool calls, post-processing). Time each one, label it (model, endpoint, step, outcome) and compute percentiles per label. A p95 for \"everything\" cannot tell you which step to fix; a p95 per step can.\n\nDetails a senior knows:\n- Measure on the server and, separately, in the client. The difference is network and rendering.\n- Use a monotonic clock (`performance.now()`), not `Date.now()`, which can jump.\n- Percentiles cannot be averaged across machines. Keep histograms or raw samples and compute after merging.\n- Retries and timeouts count: the user waited for them.\n\n**What actually goes wrong in production:**\n- **Survivorship bias**: you only record successful calls, so the p95 looks healthy while timeouts are invisible. Record failures and timeouts with their real wait, and report the error rate beside latency.\n- **Averaged percentiles**: a dashboard averages each pod's p95 and shows a calm number while one pod is struggling. Aggregate histograms, not percentiles.\n- **Dev-network optimism**: it is fast on your laptop, slow from the customer's site behind a proxy. Measure from where the users are, and set an alert on p95 with a target agreed with the customer.",
    "analogy": "A stopwatch at each station of a relay race: the total tells you the race was slow, the splits tell you which runner to coach.",
    "examples": [
      {
        "title": "Time a streamed call: TTFT, total, p50 and p95 (runs with node, fake stream)",
        "language": "javascript",
        "code": "function percentile(values, p) {\n  const sorted = [...values].sort((a, b) => a - b);\n  const rank = Math.ceil(p * sorted.length);\n  return sorted[Math.max(0, rank - 1)];\n}\n\nconst sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));\nasync function fakeStream() {\n  await sleep(30);\n  const firstTokenAt = performance.now();\n  await sleep(60);\n  return firstTokenAt;\n}\nasync function measure() {\n  const start = performance.now();\n  const firstTokenAt = await fakeStream();\n  const end = performance.now();\n  return { ttft: firstTokenAt - start, total: end - start };\n}\nconst runs = [];\nfor (let i = 0; i < 10; i++) runs.push(await measure());\nconst totals = runs.map((run) => run.total);\nconsole.log(\"p50 total ms\", Math.round(percentile(totals, 0.5)));\nconsole.log(\"p95 total ms\", Math.round(percentile(totals, 0.95)));\nconsole.log(\"p50 ttft ms\", Math.round(percentile(runs.map((run) => run.ttft), 0.5)));",
        "explanation": "The stream is faked with timers so it runs offline. With only 10 samples the p95 is basically the max; in production use hundreds of samples per window.",
        "walkthrough": [
          {
            "code": "const rank = Math.ceil(p * sorted.length);",
            "explanation": "Nearest-rank percentile: for p95 of 10 values it picks the 10th smallest."
          },
          {
            "code": "const firstTokenAt = performance.now();",
            "explanation": "Stamp the moment the first chunk arrives. In a real stream this is inside your read loop."
          },
          {
            "code": "return { ttft: firstTokenAt - start, total: end - start };",
            "explanation": "One measurement yields both numbers; store them with labels such as model and step."
          },
          {
            "code": "for (let i = 0; i < 10; i++) runs.push(await measure());",
            "explanation": "Collect many samples. One timing proves nothing."
          },
          {
            "code": "percentile(runs.map((run) => run.ttft), 0.5)",
            "explanation": "TTFT is reported separately from total time, because they answer different user questions."
          }
        ]
      },
      {
        "title": "Failure case: dropping failures hides the tail (runs with node)",
        "language": "javascript",
        "code": "function percentile(values, p) {\n  const sorted = [...values].sort((a, b) => a - b);\n  return sorted[Math.max(0, Math.ceil(p * sorted.length) - 1)];\n}\n\nconst calls = [\n  { ms: 800, ok: true }, { ms: 900, ok: true }, { ms: 850, ok: true },\n  { ms: 950, ok: true }, { ms: 880, ok: true }, { ms: 920, ok: true },\n  { ms: 870, ok: true }, { ms: 910, ok: true },\n  { ms: 30000, ok: false }, { ms: 30000, ok: false },\n];\n\nconst successOnly = calls.filter((call) => call.ok).map((call) => call.ms);\nconst everything = calls.map((call) => call.ms);\n\nconsole.log(\"p95 successes only:\", percentile(successOnly, 0.95));\nconsole.log(\"p95 all attempts:  \", percentile(everything, 0.95));\nconsole.log(\"timeout rate:\", calls.filter((call) => !call.ok).length / calls.length);",
        "explanation": "Two of ten calls hit a 30 second timeout. Filtering to successes reports a p95 of 950 ms; counting every attempt shows 30000 ms and a 20 percent timeout rate. Always count the wait that failed calls cost the user."
      }
    ],
    "howItWorks": "Wrap each step in a timer, and emit one event per step: name, duration, labels, outcome. Ship events to a metrics backend that stores **histograms** (counts per duration bucket) so percentiles can be merged across instances and time windows. Dashboards plot p50, p95 and p99 per label; alerts fire when p95 stays above the target for several minutes.\n\nQueue wait is separate from processing. If a provider or your own worker pool is saturated, requests wait before they start; time the wait on its own, or you will blame the model for a capacity problem.",
    "whyItExists": "AI requests vary a lot: output length, provider load and retrieval size change from call to call. Averages hide the slow minority that users complain about, and without per-step timings you optimise by guessing.",
    "whenToUse": "From the first prototype onward, and before agreeing any latency target with a customer. Use percentiles for targets and TTFT for anything streamed to a person.",
    "whenNotToUse": "Do not tune before you know which step is slow. For offline batch jobs, throughput and cost per item matter more than per-request latency.",
    "commonMistakes": [
      "Reporting only the average, so the slow tail stays hidden.",
      "Excluding errors and timeouts from the latency numbers.",
      "Averaging p95 values from several servers instead of merging histograms.",
      "Using `Date.now()` for durations; the wall clock can be adjusted mid-measurement.",
      "Measuring only on a fast office network, not from the customer's environment.",
      "Not separating queue wait from model time, then blaming the model."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the timeline of one RAG request with at least five steps, mark where TTFT falls, and explain why p95 is a better target than the average."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a `timed(label, fn)` helper that records duration and outcome (ok or error) with `performance.now()`, then compute p50, p95 and error rate from 200 simulated calls."
      },
      {
        "difficulty": "Medium",
        "prompt": "In a small chat or document-Q&A mini-project, time retrieval, the model call and post-processing separately, and print a per-step p50 and p95 table."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: add a fake provider that sometimes hangs, delays by 10 seconds or returns 429. Confirm your numbers still show the timeout rate and tail, and add a per-call timeout."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page latency runbook: the targets (p95 total, p95 TTFT), where the numbers come from, the alert thresholds, and the first three checks when p95 doubles."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why use p95 or p99 rather than the average?",
        "answer": "The average is dragged by the fast majority and hides the slow tail users actually notice. Percentiles map to promises such as 95 percent of requests under 3 seconds. In multi-step agents the tail compounds, so it matters even more."
      },
      {
        "question": "What is time to first token and why track it separately?",
        "answer": "It is the delay before streamed output begins. Perceived responsiveness depends on it, while total time depends mostly on answer length. A change such as a longer prompt moves TTFT; a longer answer moves total time. Tracking both tells you which."
      },
      {
        "question": "Your dashboard shows p95 at 2 s but customers report 20 s waits. What do you check?",
        "answer": "First whether failures and timeouts are excluded from the metric, then whether percentiles are averaged across instances. Next, whether measurement is server-side only and misses queueing or client time. Then I would look at the slowest individual traces, not aggregates."
      },
      {
        "question": "How can percentiles be aggregated across servers?",
        "answer": "They cannot be averaged. Keep histograms with agreed bucket boundaries, merge the counts, then read the percentile from the merged histogram. Or keep raw samples if volume is small. Many metrics systems support this natively."
      },
      {
        "question": "A customer wants a 2 second response from an LLM feature. How do you respond?",
        "answer": "I would ask what they mean: first visible text or complete answer. Streaming can meet a TTFT target that total time cannot. Then I would measure a baseline per step, and discuss options such as a smaller model, shorter output, caching and parallel retrieval, with their quality and cost trade-offs."
      },
      {
        "question": "How do you find where a slow request spent its time?",
        "answer": "Break it into timed steps and look at that request's trace, comparing it with a typical request. Check queue wait, retrieval size, prompt size, output tokens and retries. Often the slow case has far more tokens or a retry, not a slower model."
      }
    ],
    "relatedTopics": [
      "distributed-tracing",
      "cost-tracking",
      "token-consumption-monitoring",
      "model-comparison"
    ],
    "keywords": [
      "latency",
      "p95",
      "percentile",
      "time to first token",
      "histogram",
      "timeout"
    ]
  },
  {
    "id": "token-consumption-monitoring",
    "title": "Token consumption monitoring",
    "level": "advanced",
    "description": "Phase 13 (AI evaluation and reliability): track input, output and cached tokens per request, by feature and customer, and catch spikes early.",
    "explanation": "A **token** is a small piece of text (part of a word) that a model reads and writes. Providers bill and rate-limit by tokens, and every call has a context limit. Responses normally include a **usage** object with **input tokens** (your prompt, history, retrieved context), **output tokens** (the generated answer) and, on providers that support prompt caching, a count of **cached** input tokens. Field names vary by provider.\n\nMonitoring means recording that usage for every call with labels: feature, customer, model, prompt version, outcome. Then aggregate it by day and label. Token counts are the raw input to both cost tracking and rate-limit planning, and they change the moment someone edits a prompt, grows the retrieved context or lets an agent loop.\n\nMental model: tokens per request is a distribution, like latency. Watch the **average** to forecast spend, the **tail** (p95, max) to find oversized requests, and the **input to output ratio** to see what is driving the bill. Output tokens are commonly priced higher than input tokens and are produced more slowly, so they matter for both money and latency.\n\nDetails: prefer the provider's reported usage over your own estimate. Estimates (for example characters divided by four) are only a fallback and must be flagged as estimates. Record cached and uncached input separately. Count retries: a retried call spends tokens twice.\n\n**What actually goes wrong in production:**\n- **Silent prompt growth**: a new field or longer system prompt adds 3,000 tokens to every call. Alert on the daily average input tokens per feature changing by more than a set percentage, and tag usage with a prompt version so you can see which deploy did it.\n- **Context blow-up**: conversation history or retrieval grows without a cap and requests approach the context limit or become slow. Set a per-request token ceiling, trim or summarise history, and log oversized requests.\n- **Missing usage**: an interrupted stream or error response carries no usage, so totals undercount. Fall back to an estimate marked `estimated: true` and reconcile with the provider dashboard.",
    "analogy": "A utility meter for each room of a house: the total bill is fine until one room's meter spins, and then you want to know which room.",
    "examples": [
      {
        "title": "Aggregate usage per feature and customer, flag oversized requests (runs with node)",
        "language": "javascript",
        "code": "const dayTotals = new Map();\nconst perRequestLimit = 20000;\n\nfunction recordUsage({ feature, customer, usage }) {\n  const key = `${feature}|${customer}`;\n  const total = dayTotals.get(key) ?? { requests: 0, input: 0, output: 0, cached: 0 };\n  total.requests += 1;\n  total.input += usage.inputTokens;\n  total.output += usage.outputTokens;\n  total.cached += usage.cachedInputTokens ?? 0;\n  dayTotals.set(key, total);\n  const size = usage.inputTokens + usage.outputTokens;\n  if (size > perRequestLimit) console.warn(\"oversized request\", key, size);\n}\n\nrecordUsage({ feature: \"summarize\", customer: \"acme\", usage: { inputTokens: 1200, outputTokens: 180 } });\nrecordUsage({ feature: \"summarize\", customer: \"acme\", usage: { inputTokens: 1100, outputTokens: 200, cachedInputTokens: 900 } });\nrecordUsage({ feature: \"chat\", customer: \"acme\", usage: { inputTokens: 45000, outputTokens: 300 } });\n\nfor (const [key, total] of dayTotals) {\n  console.log(key, JSON.stringify(total), \"avg input\", Math.round(total.input / total.requests));\n}",
        "explanation": "Totals are keyed by feature and customer, cached tokens are kept apart, and a per-request limit logs a warning. The 45,000 token chat request is flagged. Numbers are illustrative.",
        "walkthrough": [
          {
            "code": "const key = `${feature}|${customer}`;",
            "explanation": "Labels decide which questions you can answer later. Add model and prompt version in a real system."
          },
          {
            "code": "total.input += usage.inputTokens;",
            "explanation": "Input and output are summed separately because they are priced and limited differently."
          },
          {
            "code": "total.cached += usage.cachedInputTokens ?? 0;",
            "explanation": "Providers without caching omit the field, so default to zero."
          },
          {
            "code": "if (size > perRequestLimit) console.warn(...)",
            "explanation": "A single huge request is a bug signal even when the daily average looks normal."
          },
          {
            "code": "total.input / total.requests",
            "explanation": "Average input per request is the number to watch for prompt growth."
          }
        ]
      },
      {
        "title": "Failure case: usage missing, so estimate and flag it (runs with node)",
        "language": "javascript",
        "code": "function readUsage(response) {\n  const usage = response.usage;\n  if (usage && Number.isFinite(usage.input_tokens) && Number.isFinite(usage.output_tokens)) {\n    return { inputTokens: usage.input_tokens, outputTokens: usage.output_tokens, estimated: false };\n  }\n  const promptChars = response.promptText.length;\n  const outputChars = (response.text ?? \"\").length;\n  return {\n    inputTokens: Math.ceil(promptChars / 4),\n    outputTokens: Math.ceil(outputChars / 4),\n    estimated: true,\n  };\n}\n\nconst exact = { usage: { input_tokens: 500, output_tokens: 80 }, promptText: \"\", text: \"ok\" };\nconst interruptedStream = { promptText: \"x\".repeat(2000), text: \"partial answ\" };\nconst failedCall = { promptText: \"x\".repeat(400) };\n\nfor (const response of [exact, interruptedStream, failedCall]) {\n  console.log(readUsage(response));\n}",
        "explanation": "Exact usage is used when present. For an interrupted stream or a failed call, a rough characters-over-four estimate is returned with `estimated: true` so dashboards can show how much of the total is a guess. The ratio is a rule of thumb for English text; real counts vary by tokenizer and language."
      }
    ],
    "howItWorks": "After every model response, read the usage fields in one wrapper function that all calls go through. Emit an event with counts and labels to logs or a metrics store. A daily job or a streaming aggregation sums per label. Alert rules compare today to a trailing baseline and to hard limits per customer.\n\nPut the wrapper at one choke point (your provider abstraction), not scattered through the code. Otherwise some call sites will forget to log and your totals will be wrong.",
    "whyItExists": "Token use drives cost, latency and rate limits at once, and it changes silently when prompts, retrieval or agent behaviour change. Without per-label counts you cannot say which feature or customer caused a spike.",
    "whenToUse": "From the first production feature, and per customer in any multi-tenant deployment. Use it before setting budgets or choosing a rate-limit tier.",
    "whenNotToUse": "Do not estimate tokens yourself when the provider returns exact counts. Pre-flight counting is only for deciding whether a prompt fits before sending, not for accounting.",
    "commonMistakes": [
      "Logging one combined token number instead of input, output and cached separately.",
      "No labels, so a spike cannot be traced to a feature or customer.",
      "Estimating tokens from characters when exact usage is available.",
      "Forgetting that retries and agent loops multiply token use.",
      "Not versioning prompts, so a prompt change cannot be tied to a jump in tokens.",
      "Ignoring failed or interrupted calls, which still consumed tokens."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify these as input or output tokens: system prompt, chat history, retrieved chunks, tool results sent back, the model's answer. Explain which ones you can shrink."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a `recordUsage` wrapper that stores feature, customer, model, input, output and cached tokens, and prints a table of daily totals from 50 fake calls."
      },
      {
        "difficulty": "Medium",
        "prompt": "In a mini-project (a support-ticket summariser), log tokens per call, then add retrieved context and show how average input tokens changes per prompt version."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: simulate a runaway agent loop, a missing usage field, and a prompt that grows each turn. Confirm alerts fire and the estimate path is flagged."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook for a token spike: which dashboard to open, how to bisect by feature, customer and prompt version, the temporary limits to apply, and who to tell."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why track input and output tokens separately?",
        "answer": "They are commonly priced differently and affect latency differently, since output is generated token by token. Separate counts also reveal causes: growing input points to prompts or retrieval, growing output points to verbosity or loops."
      },
      {
        "question": "What labels do you attach to usage events?",
        "answer": "Feature, customer or tenant, model, prompt version and outcome (ok, error, retry). These let you answer who is spending, on what, and after which change. Avoid unbounded labels such as raw user ids in metrics, which blow up cardinality; put those in logs."
      },
      {
        "question": "Daily token use doubled overnight. How do you investigate?",
        "answer": "I would split by feature, customer and prompt version to find where the increase sits, then compare input versus output. Then check deploys, retrieval settings and agent step counts, and look at the largest individual requests. If it is a loop or leak, I add a hard limit first, then fix the cause."
      },
      {
        "question": "The provider returns no usage on a streamed response that was cut off. What do you do?",
        "answer": "Record an estimate flagged as estimated, so dashboards show the uncertainty, and reconcile totals against the provider's billing data periodically. If the provider can send usage at the end of the stream, I enable that."
      },
      {
        "question": "How do you stop one customer exhausting your rate limit?",
        "answer": "Track tokens per customer, enforce per-customer quotas and per-request ceilings, and queue or shed low-priority work when you approach the provider limit. Alert at a fraction of the quota, such as 80 percent, so there is time to act."
      },
      {
        "question": "Is counting tokens client-side with a tokenizer library enough?",
        "answer": "It is good for pre-flight checks such as does this fit the context window, but it can differ from the provider's count and misses overheads such as tool definitions and message framing. For accounting I trust the provider's reported usage."
      }
    ],
    "relatedTopics": [
      "cost-tracking",
      "latency-measurement",
      "model-comparison",
      "error-monitoring"
    ],
    "keywords": [
      "tokens",
      "usage",
      "context window",
      "rate limit",
      "prompt caching",
      "budget",
      "spike"
    ]
  },
  {
    "id": "cost-tracking",
    "title": "Cost tracking",
    "level": "advanced",
    "description": "Phase 13 (AI evaluation and reliability): turn token usage into money per request, feature and customer, with budgets and hard caps on runaway loops.",
    "explanation": "**Cost tracking** converts token usage into money so you can answer two questions: what does one request, one feature and one customer cost, and is it profitable? The formula is simple: input tokens times the input price, plus output tokens times the output price, plus cached tokens at their (commonly lower) price. Prices are usually quoted per million tokens and differ by model.\n\nThe hard part is bookkeeping, not arithmetic. Prices change and differ by model, so keep them in versioned data with an effective date, and compute cost at the time of the call using the price that applied then. Store cost alongside the usage record, with the price version used, so old reports do not change when prices do.\n\nMental model: cost per request is the unit. Multiply it by volume to forecast spend, divide a customer's revenue by their cost for margin. Include hidden multipliers: retries, agent steps, embedding calls, reranking and tool calls that are billed separately. The cost of a feature is the sum of every model call it triggers, not just the final one.\n\nControl is as important as measurement. Use **budgets** (a daily or monthly limit per customer with alerts at, say, 80 percent) and **hard caps** (a maximum number of agent steps and tokens per task) so that a bug stops itself.\n\n**What actually goes wrong in production:**\n- **Runaway loop**: an agent repeats a failing tool call all night. Put a step limit and a spend limit on every task, and alert on spend per hour.\n- **Stale prices**: a hard-coded price table makes reports wrong after a price change or when a new model is added. Fail loudly on an unknown model instead of defaulting to zero.\n- **Float and rounding drift**: summing tiny fractions as floating-point dollars gives odd totals. Store integer micro-dollars or use a decimal library, and reconcile monthly against the provider invoice.",
    "analogy": "An itemised phone bill: the total is a surprise, but the list of calls shows who ran it up and which ones were avoidable.",
    "examples": [
      {
        "title": "Cost from usage with dated prices and cached tokens (runs with node; prices are made up)",
        "language": "javascript",
        "code": "const priceTable = {\n  \"model-small\": [\n    { from: \"2026-01-01\", inputPerMillion: 1.0, outputPerMillion: 5.0, cachedPerMillion: 0.1 },\n    { from: \"2026-06-01\", inputPerMillion: 0.8, outputPerMillion: 4.0, cachedPerMillion: 0.08 },\n  ],\n};\n\nfunction priceAt(model, date) {\n  const rows = priceTable[model];\n  if (!rows) throw new Error(`no price for model ${model}`);\n  const active = rows.filter((row) => row.from <= date).at(-1);\n  if (!active) throw new Error(`no price for ${model} on ${date}`);\n  return active;\n}\n\nfunction costUsd({ model, date, inputTokens, cachedInputTokens = 0, outputTokens }) {\n  const price = priceAt(model, date);\n  const freshInput = inputTokens - cachedInputTokens;\n  return (\n    freshInput * price.inputPerMillion +\n    cachedInputTokens * price.cachedPerMillion +\n    outputTokens * price.outputPerMillion\n  ) / 1_000_000;\n}\n\nconst call = { model: \"model-small\", inputTokens: 10000, cachedInputTokens: 8000, outputTokens: 500 };\nconsole.log(costUsd({ ...call, date: \"2026-03-01\" }).toFixed(6));\nconsole.log(costUsd({ ...call, date: \"2026-07-01\" }).toFixed(6));\nconsole.log(costUsd({ ...call, cachedInputTokens: 0, date: \"2026-07-01\" }).toFixed(6));",
        "explanation": "Prices are looked up by model and call date, an unknown model throws instead of returning zero, and cached input tokens are charged at the cached rate. Caching cut this illustrative call from 0.010000 to 0.004240.",
        "walkthrough": [
          {
            "code": "const active = rows.filter((row) => row.from <= date).at(-1);",
            "explanation": "Pick the latest price row that started on or before the call date. ISO date strings compare correctly."
          },
          {
            "code": "if (!rows) throw new Error(`no price for model ${model}`);",
            "explanation": "Fail loudly: a missing price must never become a free call."
          },
          {
            "code": "const freshInput = inputTokens - cachedInputTokens;",
            "explanation": "Cached tokens are a subset of input and billed at a different rate, so split them."
          },
          {
            "code": "... / 1_000_000",
            "explanation": "Prices are per million tokens, so divide once at the end."
          },
          {
            "code": "costUsd({ ...call, date: \"2026-07-01\" })",
            "explanation": "The same call costs less after the second price row takes effect; old records keep their old cost."
          }
        ]
      },
      {
        "title": "Failure case: a runaway agent stopped by step and spend caps (runs with node)",
        "language": "javascript",
        "code": "class BudgetExceeded extends Error {}\nfunction createGuard({ maxSteps, maxMicroUsd }) {\n  let steps = 0;\n  let spent = 0;\n  return {\n    charge(microUsd) {\n      steps += 1;\n      spent += Math.round(microUsd);\n      if (steps > maxSteps) throw new BudgetExceeded(`step limit ${maxSteps} hit`);\n      if (spent > maxMicroUsd) throw new BudgetExceeded(`budget ${maxMicroUsd} hit at ${spent}`);\n    },\n    spent: () => spent,\n  };\n}\nfunction runAgent(guard) {\n  let calls = 0;\n  try {\n    for (;;) {\n      guard.charge(1500);\n      calls += 1;\n    }\n  } catch (error) {\n    if (!(error instanceof BudgetExceeded)) throw error;\n    return { stoppedBecause: error.message, calls, spentMicroUsd: guard.spent() };\n  }\n}\n\nconsole.log(runAgent(createGuard({ maxSteps: 25, maxMicroUsd: 10000 })));\nconsole.log(runAgent(createGuard({ maxSteps: 5, maxMicroUsd: 1000000 })));",
        "explanation": "Each step charges integer micro-dollars. The first run is stopped by the spend cap, the second by the step cap, and the guard throws a typed error that the caller handles. Anything that is not a budget error is rethrown. Amounts are illustrative."
      }
    ],
    "howItWorks": "A single wrapper reads usage after each call, looks up the price row for that model and date, computes cost, and writes an event: customer, feature, model, tokens, cost, price version. Aggregations sum by day, feature and customer. A budget service compares running totals to limits and either alerts or blocks.\n\nReconcile regularly: total your computed cost for a month and compare with the provider invoice. A gap of a few percent is normal rounding, timing and uncounted calls; a large gap means missing instrumentation or wrong prices.",
    "whyItExists": "AI features have variable per-request costs that scale with usage, prompt size and agent behaviour, unlike flat server costs. A customer deployment can become unprofitable, or a bug can burn money, long before the invoice arrives.",
    "whenToUse": "In every customer deployment, and share the per-feature numbers with the customer when you hand over. Use it before pricing a feature, choosing between a larger and smaller model, or deciding if caching is worth building.",
    "whenNotToUse": "For a one-day prototype the provider dashboard is enough. Do not build per-customer billing in the first week unless customers are actually charged by usage.",
    "commonMistakes": [
      "Hard-coding prices in code instead of versioned data with effective dates.",
      "Defaulting to zero cost for an unknown model.",
      "Counting only the final answer and ignoring retries, agent steps, embeddings and reranking.",
      "Using floating-point dollars for sums instead of integer micro-dollars or decimals.",
      "No per-customer view, so one heavy user hides inside the total.",
      "No hard cap on agent steps or spend per task."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For 1,000 requests of 2,000 input and 500 output tokens at made-up prices, compute the daily and monthly cost by hand, then explain what cached tokens would change."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the price table to two models, add an effective-date lookup, and print cost per feature from 100 fake usage records."
      },
      {
        "difficulty": "Medium",
        "prompt": "In a mini-project (a document-summary service for three customers), add a per-customer daily budget that warns at 80 percent and blocks at 100 percent."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: use an unknown model, a price change mid-day, an agent that loops, and 100,000 tiny calls summed as floats. Show how each is detected or handled."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page cost decision record: the unit economics for one feature, the budgets and caps, how monthly reconciliation works, and who gets alerted."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How do you compute the cost of an LLM call?",
        "answer": "Take reported input, output and cached token counts and multiply each by its per-token price for that model, then add them. I keep prices in versioned data and store cost with each usage record so history does not change when prices do."
      },
      {
        "question": "How do you prevent a runaway agent from burning money?",
        "answer": "Layered limits: a maximum number of steps, a maximum token or spend budget per task, and a per-customer daily budget with alerts. Also alert on spend per hour, so a loop is caught in minutes. Limits fail closed and return a clear message."
      },
      {
        "question": "A customer's costs tripled this month. How do you investigate?",
        "answer": "Split by feature and day to find when it began, then compare requests, tokens per request and model mix. Check deploys, prompt changes, new agent behaviour and retries. Then separate whether it is growth in legitimate use, which is a pricing conversation, or waste, which is a fix."
      },
      {
        "question": "Your computed monthly cost is 8 percent below the invoice. What now?",
        "answer": "I would look for uninstrumented calls (embeddings, background jobs, other services using the same key), stale prices, and retries or failed calls without usage. Then fix the gaps and keep reconciling monthly, since a stable small gap is acceptable but a growing one is not."
      },
      {
        "question": "When does a cheaper model not save money?",
        "answer": "When it needs more retries, longer prompts or human correction to reach the quality bar. Compare cost per correct result on your eval set, not cost per call. Sometimes a larger model that succeeds first time is cheaper end to end."
      },
      {
        "question": "Why store cost at call time instead of computing it in reports?",
        "answer": "Prices change, so recomputing old usage with new prices rewrites history and breaks reconciliation. Storing cost with a price version gives stable reports, and you can still re-price deliberately for what-if analysis."
      }
    ],
    "relatedTopics": [
      "token-consumption-monitoring",
      "model-comparison",
      "latency-measurement",
      "error-monitoring"
    ],
    "keywords": [
      "cost",
      "pricing",
      "budget",
      "unit economics",
      "reconciliation",
      "agent cap",
      "cached tokens"
    ]
  },
  {
    "id": "distributed-tracing",
    "title": "Distributed tracing",
    "level": "advanced",
    "description": "Phase 13 (AI evaluation and reliability): follow one request across services, queues and AI steps using trace ids, spans and context propagation.",
    "explanation": "A **trace** is the full journey of one request. It is made of **spans**, each a timed step with a name, start, duration, attributes and a parent. Spans nest, so a trace shows that the API handler called retrieval, which called the vector store, and then the LLM call, and how long each took. A shared **trace id** ties every span from every service together.\n\nThe key mechanism is **context propagation**: the trace id and the current span id travel with the request. Over HTTP this is commonly a header; the W3C `traceparent` header is the widely used standard format. Inside one process it is carried by an async-aware context (for example `AsyncLocalStorage` in Node). Across a queue it must be written into message metadata and read by the consumer.\n\nMental model: logs say what happened, metrics say how much, traces say where and in what order for this one request. For AI systems traces are especially valuable because a single user question fans out into retrieval, several model calls and tool calls, often in parallel, and the slow or wrong step is not obvious.\n\nDetails a senior knows: name spans by operation, not by data (`llm.call`, not the user's question). Put useful attributes on them (model, token counts, retries), but never secrets or personal data. Sample traces to control volume, and keep all error and slow traces if you can. Always end spans in `finally` so failures are recorded.\n\n**What actually goes wrong in production:**\n- **Broken context at async boundaries**: a queue or background job drops the id, producing orphan traces. Inject the header into every message, extract it in the consumer, and where it is missing start a new trace and record a link to the producer if known.\n- **Sensitive data in attributes**: prompts or customer text end up in a third-party tracing backend. Record sizes and ids, redact the rest, and decide retention with the customer.\n- **Too coarse or too fine spans**: one span for the whole request shows nothing; a span per loop iteration floods storage. Span the units you would want to time or debug separately.",
    "analogy": "A parcel tracking page: every depot scan has a time and a place, all under one tracking number, and a missing scan tells you where the parcel got lost.",
    "examples": [
      {
        "title": "Nested spans with automatic parent context (runs with node)",
        "language": "javascript",
        "code": "import { AsyncLocalStorage } from \"node:async_hooks\";\nimport { randomBytes } from \"node:crypto\";\nconst context = new AsyncLocalStorage();\nconst finished = [];\nasync function span(name, fn) {\n  const parent = context.getStore();\n  const current = {\n    traceId: parent?.traceId ?? randomBytes(8).toString(\"hex\"),\n    spanId: randomBytes(4).toString(\"hex\"),\n    parentId: parent?.spanId ?? null,\n    name,\n    start: performance.now(),\n  };\n  try {\n    return await context.run(current, fn);\n  } finally {\n    current.ms = Math.round(performance.now() - current.start);\n    finished.push(current);\n  }\n}\nconst sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));\nawait span(\"request\", async () => {\n  await span(\"retrieval\", () => sleep(20));\n  await span(\"llm.call\", () => sleep(50));\n});\nfor (const s of finished) console.log(s.traceId.slice(0, 6), s.name, s.parentId ? \"child\" : \"root\", s.ms >= 0);\nconsole.log(\"one trace:\", new Set(finished.map((s) => s.traceId)).size === 1);",
        "explanation": "Each span reads its parent from `AsyncLocalStorage`, so nesting needs no manual id passing, and all three spans share one trace id. Real systems send finished spans to a backend; this keeps them in an array.",
        "walkthrough": [
          {
            "code": "const parent = context.getStore();",
            "explanation": "Whoever called span() earlier set the store; a root span finds nothing."
          },
          {
            "code": "traceId: parent?.traceId ?? randomBytes(8).toString(\"hex\"),",
            "explanation": "Children inherit the trace id; only a root creates one."
          },
          {
            "code": "return await context.run(current, fn);",
            "explanation": "Runs the step with this span as the active context, so nested calls see it as parent."
          },
          {
            "code": "} finally { current.ms = ...; finished.push(current); }",
            "explanation": "Record the span even when the step throws, so failures show up in the trace."
          },
          {
            "code": "new Set(finished.map((s) => s.traceId)).size === 1",
            "explanation": "A quick check that every span joined one trace."
          }
        ]
      },
      {
        "title": "Failure case: trace context across a queue, with missing or bad headers (runs with node)",
        "language": "javascript",
        "code": "import { randomBytes } from \"node:crypto\";\n\nconst hex = (bytes) => randomBytes(bytes).toString(\"hex\");\n\nfunction inject(trace) {\n  return { traceparent: `00-${trace.traceId}-${trace.spanId}-01` };\n}\n\nfunction extract(headers) {\n  const match = /^00-([0-9a-f]{32})-([0-9a-f]{16})-[0-9a-f]{2}$/.exec(headers?.traceparent ?? \"\");\n  if (!match) return null;\n  return { traceId: match[1], parentId: match[2] };\n}\n\nconst queue = [];\nconst producerTrace = { traceId: hex(16), spanId: hex(8) };\nqueue.push({ body: \"job-1\", headers: inject(producerTrace) });\nqueue.push({ body: \"job-2\", headers: {} });\nqueue.push({ body: \"job-3\", headers: { traceparent: \"garbage\" } });\n\nfor (const message of queue) {\n  const parent = extract(message.headers);\n  const trace = parent ?? { traceId: hex(16), parentId: null, orphan: true };\n  console.log(message.body, trace.orphan ? \"ORPHAN new trace\" : \"joined\", trace.traceId === producerTrace.traceId);\n}",
        "explanation": "The producer writes a `traceparent` value in the W3C format into the message. The consumer parses it strictly; job-1 joins the trace, while a missing header (job-2) or malformed one (job-3) starts a new, marked orphan trace instead of crashing. IDs here are random demo values."
      }
    ],
    "howItWorks": "An SDK or your own wrapper starts a span, stores it as the current context, runs the step, and ends the span with a duration and status. Finished spans are batched and exported to a collector, which stores them. Outgoing calls inject the context into headers or message metadata, and incoming calls extract it and start a child span.\n\nA viewer renders spans as a waterfall for one trace, so you can see sequential versus parallel work and the longest path. Linking traces to logs through the trace id lets you jump from a slow span to its log lines.",
    "whyItExists": "With several services, async jobs and multi-step AI pipelines, logs alone cannot show where time or errors came from for one request. Tracing gives a single timeline per request across all of them.",
    "whenToUse": "As soon as a request crosses more than one service, queue or model call, and for any agent or RAG pipeline. It pays off most when debugging slow or intermittent failures in customer environments.",
    "whenNotToUse": "A single small service can get by with structured logs that include a request id. If you cannot send data to a third-party backend for privacy reasons, run a self-hosted collector or keep to local logs.",
    "commonMistakes": [
      "Not propagating the trace id through queues, background jobs or scheduled tasks.",
      "Spans that are too coarse to locate a problem, or so fine that volume explodes.",
      "Putting prompts, customer text or secrets in span attributes.",
      "Not ending spans on error paths, so failures vanish from the trace.",
      "Different services using incompatible id formats and breaking the chain.",
      "Sampling away the errors and slow traces you most want to see."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the trace for a RAG question: list the spans, mark parent and child, and show which run in parallel."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a `span(name, fn)` helper with `AsyncLocalStorage` that records duration and error status, and use it around three nested async functions."
      },
      {
        "difficulty": "Medium",
        "prompt": "In a mini-project (a document pipeline with an HTTP handler, a queue and a worker), propagate a `traceparent` value end to end and print one waterfall."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: drop the header in the queue, throw inside a span, run two requests concurrently, and add a prompt to an attribute. Confirm orphans are marked, errors are recorded, traces do not mix, and the prompt is redacted."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page tracing guide: span naming rules, required attributes, what must never be recorded, sampling policy, retention, and how to find a trace from a customer's complaint."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between a trace and a span?",
        "answer": "A trace is the whole journey of one request. A span is one timed operation inside it, with a parent, so spans form a tree. All spans in a trace share the trace id."
      },
      {
        "question": "How does a trace continue across two services?",
        "answer": "The caller injects the trace id and its span id into the outgoing request, commonly a `traceparent` header, and the callee extracts it and creates a child span. Both must use the same format. Over a queue it goes in message metadata."
      },
      {
        "question": "Traces for async jobs show up as separate unrelated traces. Why and how do you fix it?",
        "answer": "The producer is not writing context into the message, or the consumer is not reading it. Inject at publish time, extract at consume time, and start a new trace with a link only when the context is genuinely absent. Add a test with a real queue message."
      },
      {
        "question": "What do you put on spans for an LLM call, and what do you avoid?",
        "answer": "Model name, input and output token counts, finish reason, retry count, latency and outcome. I avoid raw prompts and responses unless the customer has approved it, and redact personal data. Sizes and ids are usually enough for debugging."
      },
      {
        "question": "How would you handle trace volume and cost?",
        "answer": "Sample, for example a small percentage of normal traces, while keeping all errors and unusually slow ones, which needs a decision after the trace ends (tail-based sampling). Also limit attributes and shorten retention. Sampling decisions should propagate so a trace is kept or dropped as a whole."
      },
      {
        "question": "When would you choose logs with a request id over distributed tracing?",
        "answer": "For one small service or a simple pipeline where a request id in structured logs answers the questions. Tracing adds an SDK, a collector and cost, so I adopt it when requests cross several services or async hops and timelines become hard to piece together."
      }
    ],
    "relatedTopics": [
      "opentelemetry",
      "latency-measurement",
      "langfuse",
      "error-monitoring"
    ],
    "keywords": [
      "trace",
      "span",
      "context propagation",
      "traceparent",
      "observability",
      "sampling",
      "AsyncLocalStorage"
    ]
  },
  {
    "id": "opentelemetry",
    "title": "OpenTelemetry",
    "level": "advanced",
    "description": "Phase 13 (AI evaluation and reliability): the open standard for producing traces, metrics and logs, and how to carry a trace across services and model calls.",
    "explanation": "**OpenTelemetry (OTel)** is a vendor-neutral standard plus libraries for **telemetry**: data a running system emits about itself. It covers three signals: **traces** (the path of one request through your system), **metrics** (numbers over time, such as request count or token usage) and **logs** (timestamped events). You instrument your code once and can point the output at almost any backend, so you are not locked to one vendor's agent.\n\nThe core vocabulary:\n- **Span**: one timed unit of work (a retrieval, a model call) with a name, start, duration, **attributes** (key/value facts) and a status.\n- **Trace**: a tree of spans sharing one **trace id**. Each span records its **parent span id**, which is how the tree is rebuilt.\n- **Context propagation**: carrying the trace id and current span id along, in process (so child spans find their parent) and across the network (commonly via the W3C `traceparent` HTTP header).\n\nThe pieces: the **API** (what your code calls, safe to use in libraries), the **SDK** (the implementation that samples, batches and processes), **exporters** (send data out, commonly over OTLP, the OTel wire protocol) and the **Collector**, a standalone service that receives, filters, redacts and forwards data to one or more backends. For AI work, put model name, prompt version and token counts on spans, and keep prompts out unless policy allows. AI attribute conventions are still evolving.\n\n**What actually goes wrong in production**\n- *Broken traces*: a queue, background job or HTTP hop does not forward `traceparent`, so one request appears as several unrelated traces. Propagate context explicitly across every boundary and tolerate a missing or malformed header by starting a fresh trace.\n- *Silent no-op*: the API works without an SDK, so spans are created and thrown away. Verify with a console exporter that data actually arrives.\n- *Cost and cardinality blowup*: user ids or full prompts as attributes, or 100 percent sampling at high volume. Sample (commonly by head or tail sampling in the Collector), bound attribute values and scrub personal data in the Collector.",
    "analogy": "A parcel tracking number: every handler scans it and notes the time, so you can see the whole journey and where it sat for two days.",
    "examples": [
      {
        "title": "A minimal tracer: nested spans with automatic parents",
        "code": "const { AsyncLocalStorage } = require(\"node:async_hooks\");\nconst { randomBytes } = require(\"node:crypto\");\nconst storage = new AsyncLocalStorage();\nconst finished = [];\nasync function withSpan(name, attributes, work) {\n  const parent = storage.getStore();\n  const span = {\n    name, attributes,\n    traceId: parent ? parent.traceId : randomBytes(16).toString(\"hex\"),\n    spanId: randomBytes(8).toString(\"hex\"),\n    parentId: parent ? parent.spanId : null,\n    start: performance.now(),\n  };\n  try {\n    return await storage.run(span, work);\n  } catch (error) {\n    span.attributes.error = error.message;\n    throw error;\n  } finally {\n    span.durationMs = Math.round(performance.now() - span.start);\n    finished.push(span);\n  }\n}\nconst wait = (ms) => new Promise((r) => setTimeout(r, ms));\nwithSpan(\"answer\", { \"question.length\": 24 }, async () => {\n  await withSpan(\"retrieve\", { \"docs.count\": 3 }, () => wait(20));\n  await withSpan(\"llm.call\", { \"llm.model\": \"demo-model\" }, () => wait(50));\n}).then(() => {\n  for (const s of finished) console.log(s.name, s.traceId.slice(0, 6), s.spanId.slice(0, 4), \"parent:\", s.parentId && s.parentId.slice(0, 4), s.durationMs + \"ms\");\n});",
        "explanation": "Runnable (Node built-ins only). This is a toy that shows the mechanism the real SDK implements: spans are created with a parent taken from async context, and finish with a duration.",
        "walkthrough": [
          {
            "code": "const storage = new AsyncLocalStorage();",
            "explanation": "Holds the 'current span' for the current async call chain, so children can find their parent without it being passed around."
          },
          {
            "code": "traceId: parent ? parent.traceId : randomBytes(16)...",
            "explanation": "The root span mints a trace id; every child reuses it, and parentId links the tree."
          },
          {
            "code": "return await storage.run(span, work);",
            "explanation": "Runs the work with this span as current, so spans started inside become its children."
          },
          {
            "code": "finally { span.durationMs = ...; finished.push(span); }",
            "explanation": "The span is recorded even when the work throws; the catch block tags the error first."
          },
          {
            "code": "withSpan(\"answer\", ...) with retrieve and llm.call inside",
            "explanation": "Output shows two child spans with the same trace id and the same parent, and the root last because it ends last."
          }
        ]
      },
      {
        "title": "Failure case: continuing a trace from a bad or missing header",
        "language": "javascript",
        "code": "const { randomBytes } = require(\"node:crypto\");\nconst pattern = /^00-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})$/;\nfunction continueTrace(header) {\n  const match = pattern.exec(header || \"\");\n  const valid = match && match[1] !== \"0\".repeat(32) && match[2] !== \"0\".repeat(16);\n  const traceId = valid ? match[1] : randomBytes(16).toString(\"hex\");\n  const spanId = randomBytes(8).toString(\"hex\");\n  return {\n    traceId,\n    parentId: valid ? match[2] : null,\n    outgoing: \"00-\" + traceId + \"-\" + spanId + \"-01\",\n  };\n}\nconst incoming = [\n  \"00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01\",\n  \"garbage\",\n  undefined,\n  \"00-\" + \"0\".repeat(32) + \"-00f067aa0ba902b7-01\",\n];\nfor (const header of incoming) {\n  const context = continueTrace(header);\n  console.log(String(header).slice(0, 20), \"->\", context.traceId.slice(0, 8), \"parent:\", context.parentId);\n}",
        "explanation": "Runnable. Incoming headers cannot be trusted: valid ones continue the caller's trace, anything malformed or all-zero starts a new trace instead of crashing or poisoning data. Ids in the output are random."
      }
    ],
    "howItWorks": "1. Your code (or auto-instrumentation) calls the **API** to start a span.\n2. The **SDK** applies a **sampler** (keep or drop), adds resource info and batches finished spans.\n3. An **exporter** sends batches over OTLP to a **Collector** or a backend.\n4. The Collector drops noisy spans, redacts attributes, tail-samples and forwards to backends.\n5. Across services, a call injects `traceparent` and the receiver extracts it, so spans join one trace.",
    "whyItExists": "Every observability vendor once shipped its own agent and format, so switching tools meant re-instrumenting everything. OTel standardises the instrumentation and wire format, so telemetry code is written once and the backend stays a swappable choice.",
    "whenToUse": "Use it when a request crosses several services or steps (API, retrieval, model, tools) and you need one view of where time and errors go, or when you want to keep the option of changing or adding backends.",
    "whenNotToUse": "A single script or tiny internal tool is fine with structured logs. Do not use traces for exact counts or auditing: sampling drops data, so use metrics or an event store.",
    "commonMistakes": [
      "Installing only the API and never configuring an SDK and exporter, so nothing leaves the process.",
      "Not propagating context through queues, workers or callbacks, which splits one request into many traces.",
      "Putting user ids, full prompts or other high-cardinality or personal values in span attributes.",
      "Sampling at 100 percent without checking cost, or so hard that rare failures never appear.",
      "Treating AI attribute names as fixed; they change across versions."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the span tree for one RAG request (receive, retrieve, rerank, model call, format) with parent links and trace id. Mark where `traceparent` would be injected if retrieval were a separate service."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the toy tracer so a span can record events and a status. Add a function that prints the trace as an indented tree from the finished spans, using parent ids."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: instrument a small Node or Python script that calls a fake model and a fake search, using the real OTel SDK with a console exporter. Confirm the spans nest and carry model name and token attributes."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: drop the header on one hop, throw inside a span, and send an oversized attribute. Fix propagation, error status and size limits, and test the malformed-header case."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page telemetry README for a customer: span naming rules, required attributes, what must never be recorded, sampling rate and why, where the Collector runs, and how to verify data is arriving."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between a trace, a span and a metric?",
        "answer": "A span is one timed operation; a trace is the tree of spans for one request, linked by a trace id and parent ids. A metric is an aggregated number over time. Use traces to explain one slow or failed request and metrics to see trends and alert."
      },
      {
        "question": "What is context propagation and why does it matter?",
        "answer": "It is carrying the trace id and current span id within a process and across network hops, commonly with the W3C traceparent header. Without it each service starts its own trace."
      },
      {
        "question": "Why run a Collector instead of exporting straight to the backend?",
        "answer": "It decouples apps from the backend: you can change destinations, batch, retry, redact personal data and apply tail sampling centrally without redeploying services."
      },
      {
        "question": "Traces are not showing up. How do you debug it?",
        "answer": "Check that an SDK and exporter are configured, not only the API. Use a console exporter to see whether spans are created, then check endpoint, network, sampling and whether the process exits before the batch flushes."
      },
      {
        "question": "How would you trace an LLM feature without leaking customer data?",
        "answer": "Record metadata on spans (model, prompt version, token counts, latency, status) and keep prompt and answer text out by default. If content is needed for debugging, redact in the Collector, sample it, restrict access and set a short retention, agreed with the customer."
      },
      {
        "question": "Head sampling or tail sampling?",
        "answer": "Head sampling decides at the start of a trace, which is cheap but can drop the rare slow or failed ones. Tail sampling decides after the trace completes, so you can keep all errors and slow traces, but the Collector must buffer whole traces and costs more memory."
      }
    ],
    "relatedTopics": [
      "distributed-tracing",
      "langfuse",
      "latency-measurement",
      "error-monitoring"
    ],
    "keywords": [
      "OpenTelemetry",
      "OTel",
      "span",
      "trace context",
      "Collector",
      "OTLP",
      "sampling"
    ]
  },
  {
    "id": "langfuse",
    "title": "Langfuse",
    "level": "advanced",
    "description": "Phase 13 (AI evaluation and reliability): an open source platform for tracing, scoring and cost tracking of LLM applications.",
    "explanation": "**Langfuse** is an open source **LLM observability** platform. Generic monitoring shows that an HTTP call took 3 seconds; it does not show the prompt, the answer, the token counts, the cost or whether the answer was any good. Langfuse records those, (self-hosted or hosted). SDK calls change between versions, so check its current docs.\n\nThe data model, in plain terms:\n- **Trace**: one user request or session step, with input, output and metadata.\n- **Observation**: a step inside a trace. A **generation** is a model call (model name, prompt, completion, token usage, cost, latency); a **span** is other work such as retrieval; an **event** is a point in time.\n- **Score**: a number or label attached to a trace or observation, from a human reviewer, an LLM judge, a rule or user feedback (thumbs up or down).\n- **Prompt version**: prompts stored and versioned so a trace says exactly which version produced it.\n- **Dataset**: saved inputs used for repeatable experiments.\n\nIt fits together as a loop: trace production traffic, **score** it (sampled LLM-judge, user feedback, rules), find the bad traces, copy them into a dataset, change the prompt, re-run the dataset, compare scores and cost, and deploy.\n\n**What actually goes wrong in production**\n- *Sensitive data in traces*: prompts hold customer data, and the tool is a second copy of it. Decide what is stored, redact before sending, mask fields, self-host if the customer requires it, and set retention.\n- *Telemetry hurting the app*: a slow or down tracing backend blocks requests. Send asynchronously with batching, a timeout and a bounded queue, and never let a tracing error fail the user request.\n- *Volume and cost*: tracing every call at scale is expensive and noisy. Sample, or keep all errors and low scores and a fraction of the rest.",
    "analogy": "A flight recorder plus a report card: it keeps what happened on every trip and the grade it earned, so you can study the bad flights.",
    "examples": [
      {
        "title": "Record generations, then compare prompt versions by score and cost",
        "code": "const PRICE_PER_1K = { input: 0.002, output: 0.006 };\nconst traces = [];\nfunction fakeModel(prompt) {\n  return { text: \"Refunds take 5 days.\", inputTokens: Math.ceil(prompt.length / 4), outputTokens: 6 };\n}\nfunction tracedGeneration(traceName, promptVersion, prompt) {\n  const start = performance.now();\n  const result = fakeModel(prompt);\n  const cost = (result.inputTokens * PRICE_PER_1K.input + result.outputTokens * PRICE_PER_1K.output) / 1000;\n  const trace = {\n    name: traceName,\n    promptVersion,\n    output: result.text,\n    tokens: result.inputTokens + result.outputTokens,\n    cost,\n    latencyMs: Math.round(performance.now() - start),\n    scores: {},\n  };\n  traces.push(trace);\n  return trace;\n}\nconst a = tracedGeneration(\"support\", \"v1\", \"How long do refunds take? Answer briefly using the policy.\");\nconst b = tracedGeneration(\"support\", \"v2\", \"Refund time? Policy: 5 business days.\");\na.scores.helpful = 0.4;\nb.scores.helpful = 0.9;\nfor (const version of [\"v1\", \"v2\"]) {\n  const rows = traces.filter((t) => t.promptVersion === version);\n  const avg = (key) => rows.reduce((sum, t) => sum + t.scores[key], 0) / rows.length;\n  console.log(version, \"tokens:\", rows[0].tokens, \"cost: $\" + rows[0].cost.toFixed(6), \"helpful:\", avg(\"helpful\"));\n}",
        "explanation": "Runnable. A tiny in-memory stand-in for what Langfuse stores per generation: version, tokens, cost, latency, scores. The model, prices and scores are made up (illustrative); the point is the shape of the data and the comparison it enables.",
        "walkthrough": [
          {
            "code": "const PRICE_PER_1K = { input: 0.002, output: 0.006 };",
            "explanation": "Illustrative price table. Real cost depends on the provider's current prices, which you configure per model."
          },
          {
            "code": "const cost = (inputTokens * ... + outputTokens * ...) / 1000;",
            "explanation": "Cost is derived from usage, which is why accurate token counts on each generation matter."
          },
          {
            "code": "traces.push({ name, promptVersion, ..., scores: {} });",
            "explanation": "Each record carries the prompt version, so results can be grouped by it later."
          },
          {
            "code": "a.scores.helpful = 0.4; b.scores.helpful = 0.9;",
            "explanation": "Scores arrive after the fact from a judge, a person or user feedback, and attach to an existing trace."
          },
          {
            "code": "rows.filter(...); avg('helpful')",
            "explanation": "Grouping by version shows v2 scoring higher at lower cost: the evidence you need to ship a prompt change."
          }
        ]
      },
      {
        "title": "Failure case: telemetry must never break the app, and must not leak data",
        "language": "javascript",
        "code": "const queue = [], stats = { sent: 0, dropped: 0, failedBatches: 0 };\nconst MAX_QUEUE = 3;\nfunction redact(text) {\n  return text.replace(/[\\w.+-]+@[\\w-]+\\.[\\w.]+/g, \"[email]\").replace(/\\b\\d{12,19}\\b/g, \"[number]\");\n}\nfunction record(event) {\n  if (queue.length >= MAX_QUEUE) {\n    queue.shift();\n    stats.dropped++;\n  }\n  queue.push({ ...event, input: redact(event.input) });\n}\nasync function flush(send) {\n  const batch = queue.splice(0, queue.length);\n  try {\n    await Promise.race([send(batch), new Promise((_, reject) => setTimeout(() => reject(new Error(\"timeout\")), 50))]);\n    stats.sent += batch.length;\n  } catch (error) {\n    stats.failedBatches++;\n    console.log(\"telemetry send failed, app continues:\", error.message);\n  }\n}\n(async () => {\n  for (let i = 1; i <= 5; i++) record({ input: \"mail ann@example.com card 4111111111111111\" });\n  console.log(queue[0].input, \"| dropped:\", stats.dropped);\n  await flush(() => new Promise(() => {}));\n  record({ id: 6, input: \"ok\" });\n  await flush(async () => {});\n  console.log(stats);\n})();",
        "explanation": "Runnable. The queue is bounded (oldest events dropped and counted), content is redacted before it is queued, and a hung send times out and is counted while the app carries on."
      }
    ],
    "howItWorks": "1. Your app calls the SDK (or an integration or OTel exporter) around each model call and step.\n2. The SDK builds traces and observations with usage and timing and sends them from a background queue in batches. Short scripts and serverless functions must flush before exit.\n3. The server stores them; the UI filters by score, user, session or prompt version and shows the trace tree.\n4. Scores come from your code, user feedback, human review queues or evaluators on sampled traces.\n5. Datasets and experiments rerun your app on saved inputs to compare versions.",
    "whyItExists": "LLM behaviour is non-deterministic and quality is a judgement, so ordinary logs and APM cannot tell you whether the last prompt change helped. A tool that stores prompts, outputs, cost and scores per version turns debugging and improvement into a measurable loop.",
    "whenToUse": "Use it when you ship an LLM feature that real users depend on: debugging a bad answer from a support ticket, tracking spend per feature or customer, comparing prompt versions, or running a continuous sampled quality check.",
    "whenNotToUse": "Do not send regulated or sensitive prompts to a hosted instance without approval and redaction. For a prototype or a single script, structured logs and a small eval script are enough.",
    "commonMistakes": [
      "Logging full prompts with customer data and no retention, masking or access policy.",
      "Running the tracing call inline with no timeout, so an outage slows user requests.",
      "Collecting traces but never attaching scores, which leaves a log viewer and no quality signal.",
      "Forgetting to flush in short scripts or serverless functions, so traces never arrive.",
      "Trusting dashboard cost as exact."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain, with a small diagram, how a trace, a generation, a span and a score relate for one RAG answer. Say which of them you would sample and which you would always keep."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the in-memory recorder with a `getWorst(n)` function that returns the lowest-scored traces and a per-prompt-version summary of cost, latency and average score."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: add Langfuse (or another tracing tool) to a small question-answering script, including prompt version and user feedback as a score. Find a bad answer in the UI and trace it back to the prompt version."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: point the exporter at a dead address, exceed the queue size, and send a prompt with an email and a card number. Verify the app is unaffected, drops are counted and redaction works. Add a test for each."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record: hosted versus self-hosted for a given customer. Include data classification, stored fields, retention, access, sampling and cost."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does Langfuse give you that plain logs do not?",
        "answer": "Structured traces that tie together prompt, output, token usage, cost, latency and scores, with a UI to filter and compare by prompt version. Logs can hold the same text but not the evaluation workflow around it."
      },
      {
        "question": "How do scores work and where do they come from?",
        "answer": "A score is a number or label attached to a trace or observation. Sources include user feedback, human annotation, rules (valid JSON, contains citation) and LLM judges. You use them to find bad traces and compare versions; judge scores need calibrating against human labels."
      },
      {
        "question": "Customer data appears in your traces. What do you do?",
        "answer": "Stop or restrict ingestion, redact or mask before sending, and tighten access and retention. Then agree with the customer whether to self-host or store metadata only."
      },
      {
        "question": "Tracing is adding latency. How do you fix it?",
        "answer": "Make sends asynchronous with batching, a timeout and a bounded queue, and flush at shutdown only. The request path should only enqueue."
      },
      {
        "question": "How would you use it to ship a prompt change safely?",
        "answer": "Pull failing and representative traces into a dataset, run old and new prompt versions over it, compare scores, cost and latency, then roll out gradually and watch live scores on sampled traffic with the old version ready to restore."
      },
      {
        "question": "Can you trust the cost shown in the dashboard?",
        "answer": "Treat it as an estimate. It is token usage times a configured price, so stale prices or missing usage make it wrong. Reconcile with the provider bill."
      }
    ],
    "relatedTopics": [
      "opentelemetry",
      "cost-tracking",
      "regression-testing",
      "error-monitoring"
    ],
    "keywords": [
      "Langfuse",
      "LLM observability",
      "traces",
      "scores",
      "prompt versions",
      "datasets",
      "cost tracking"
    ]
  },
  {
    "id": "error-monitoring",
    "title": "Error monitoring",
    "level": "advanced",
    "description": "Phase 13 (AI evaluation and reliability): capture, group and alert on hard and soft failures in production.",
    "explanation": "**Error monitoring** tools (Sentry is a well-known example) capture exceptions with stack traces and context, **group** similar ones into one issue, count them and alert you. The goal is to find out before the customer does: users rarely report errors, they just stop using the feature.\n\nKey terms:\n- **Fingerprint**: the key used to group events (commonly exception type plus a normalised message and stack). Good grouping turns 5,000 events into 3 issues.\n- **Context**: extra data on each event such as request id, release version, model and prompt version.\n- **Alert rule**: when to notify, such as a new issue, a rising rate or a threshold.\n\nAI systems add **soft failures**: the code ran, nothing was thrown, but the result is unusable or wrong. Examples: model output that is not valid JSON, a missing field, a refusal, a truncated answer, a timeout that was caught and retried, a rate limit (HTTP 429), a tool call with bad arguments. Make each a named, counted event (an exception captured on purpose, or a metric) with a stable fingerprint, so a quality problem shows up as a number that moves.\n\nAlert on **change**, not on every occurrence: a new issue, a jump against baseline, or a rate above a threshold. Scrub personal data and secrets from context before sending.\n\n**What actually goes wrong in production**\n- *Bad grouping*: ids and numbers in messages make every event unique, so you get thousands of issues and no signal. Normalise messages or set an explicit fingerprint.\n- *Alert fatigue*: an alert fires per event, the channel is muted and the real outage is missed. Alert on new or rising groups, deduplicate and set severity.\n- *Swallowed failures*: a broad `catch` returns a default answer and nothing is recorded, so the feature degrades silently after a model update. Record the failure even when you handle it, and count handled fallbacks.",
    "analogy": "A smoke alarm that names the room and tells you whether it is the same toast as yesterday or a new fire.",
    "examples": [
      {
        "title": "Group events by fingerprint and count soft failures",
        "code": "const groups = new Map();\nfunction fingerprint(error) {\n  const shape = error.message.replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, \"<id>\").replace(/\\d+/g, \"<n>\");\n  return error.kind + \":\" + shape;\n}\nfunction capture(error, context) {\n  const key = fingerprint(error);\n  const group = groups.get(key) || { count: 0, first: context, example: error.message };\n  group.count++;\n  groups.set(key, group);\n}\nclass SoftFailure extends Error {\n  constructor(kind, message) {\n    super(message);\n    this.kind = kind;\n  }\n}\nfunction parseModelOutput(raw, context) {\n  try {\n    return JSON.parse(raw);\n  } catch {\n    capture(new SoftFailure(\"invalid_json\", \"bad JSON at position \" + raw.length), context);\n    return null;\n  }\n}\nconst context = { model: \"demo\", promptVersion: \"v3\" };\nfor (const raw of [\"{\\\"a\\\":1}\", \"{oops\", \"{oops!!\", \"ok\", \"{\\\"b\\\":2}\"]) parseModelOutput(raw, context);\ncapture(new SoftFailure(\"timeout\", \"request 8812 timed out after 30000 ms\"), context);\ncapture(new SoftFailure(\"timeout\", \"request 9921 timed out after 30000 ms\"), context);\nfor (const [key, group] of groups) console.log(group.count, key, JSON.stringify(group.first));",
        "explanation": "Runnable. Numbers in messages are normalised, so the two timeouts form one group and the three invalid-JSON events form another, each with the context of the first occurrence.",
        "walkthrough": [
          {
            "code": "class SoftFailure extends Error { constructor(kind, message) ... }",
            "explanation": "A named kind gives soft failures a stable identity instead of relying on message text."
          },
          {
            "code": "message.replace(/\\d+/g, \"<n>\")",
            "explanation": "Normalising numbers and ids is the heart of grouping: 'request 8812' and 'request 9921' become one issue."
          },
          {
            "code": "const group = groups.get(key) || { count: 0, first: context, ... };",
            "explanation": "The first event's context is kept as an example; later events only increment the count."
          },
          {
            "code": "catch { capture(new SoftFailure(\"invalid_json\", ...), context); return null; }",
            "explanation": "The error is handled (the app continues) and also recorded. Handling without recording is how failures go silent."
          },
          {
            "code": "console.log(group.count, key, ...);",
            "explanation": "Output: 3 invalid_json events and 2 timeouts, each with its context."
          }
        ]
      },
      {
        "title": "Failure case: alert on new or rising issues, and scrub context",
        "language": "javascript",
        "code": "const known = new Set([\"timeout:<n>\"]);\nfunction scrub(context) {\n  const clean = {};\n  for (const [key, value] of Object.entries(context)) {\n    clean[key] = /email|token|password/i.test(key) ? \"[removed]\" : value;\n  }\n  return clean;\n}\nfunction decideAlerts(windows, threshold) {\n  const alerts = [];\n  windows.forEach((counts, minute) => {\n    for (const [key, count] of Object.entries(counts)) {\n      const previous = minute > 0 ? windows[minute - 1][key] || 0 : 0;\n      if (!known.has(key)) {\n        known.add(key);\n        alerts.push(\"minute \" + minute + \": NEW \" + key);\n      } else if (count >= threshold && count >= previous * 3) {\n        alerts.push(\"minute \" + minute + \": RISING \" + key + \" (\" + previous + \" -> \" + count + \")\");\n      }\n    }\n  });\n  return alerts;\n}\nconsole.log(scrub({ requestId: \"r1\", userEmail: \"a@b.co\", authToken: \"abc\" }));\nconst windows = [{ \"timeout:<n>\": 2 }, { \"timeout:<n>\": 3 }, { \"timeout:<n>\": 12, \"invalid_json:<n>\": 1 }];\nconsole.log(decideAlerts(windows, 10));",
        "explanation": "Runnable. A scrub step removes sensitive keys before anything is sent; the alert rule fires for an issue never seen before and for one that rises at least threefold and above a minimum count, rather than on every event. Thresholds are illustrative."
      }
    ],
    "howItWorks": "1. An SDK installs global handlers (uncaught exception, unhandled rejection) and offers a manual capture call for handled and soft failures.\n2. Each event gets stack, release, environment and your context, passes a scrub hook and is sent asynchronously.\n3. The server fingerprints and groups events into issues, tracking first-seen time and counts per release.\n4. Alert rules cover new issues, regressions (a resolved issue returns) and rates, and notify chat or a pager.\n5. Soft-failure counts per kind, model and prompt version also go to your metrics system.",
    "whyItExists": "Production failures are rarely reported and are invisible in logs nobody reads. Grouping and alerting turn a flood of events into a short list of issues someone owns, and for AI features soft-failure counts are often the earliest sign that a model or prompt change hurt quality.",
    "whenToUse": "Use it in every production service, and on every AI call path add soft-failure tracking for parse errors, refusals, timeouts, rate limits and fallbacks.",
    "whenNotToUse": "Do not use it as your only observability: it will not explain a slow request or a quality drift with no errors, so pair it with traces, metrics and sampled quality scoring.",
    "commonMistakes": [
      "Catching an error, returning a default and recording nothing.",
      "Putting secrets, tokens, prompts or personal data into event context.",
      "Letting ids and timestamps into messages, so grouping fails and issues explode.",
      "Alerting on every occurrence instead of new or rising groups, causing alert fatigue.",
      "Not tagging events with release and prompt version."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List ten ways an LLM feature can fail without throwing an exception. Classify each as hard failure, soft failure or quality failure, and say which you would count as a metric."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the grouping example so the fingerprint also includes the exception kind and strips UUIDs and quoted strings. Write three messages that should group together and two that should not."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: wrap a small summarisation script so every model call records outcome (ok, invalid_json, timeout, rate_limited, refused) with model and prompt version, and print a per-outcome table at the end."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: make the fake model return invalid JSON for 30 percent of calls after a fake release, and include an email in an error message. Check that grouping stays small, the alert fires once, and the scrubber removes the email. Add tests."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page alerting runbook: which failures page a person, which go to a channel, the threshold and window for each, who owns them, and the first three checks for each alert."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a soft failure and how do you monitor it?",
        "answer": "Output that is wrong or unusable but raises no exception, such as invalid JSON, a refusal or a truncated answer. You detect it with validation, record it as a named event and count it per kind, model and prompt version, then alert when the rate changes."
      },
      {
        "question": "How does error grouping work and why can it go wrong?",
        "answer": "Events get a fingerprint, commonly exception type, normalised message and stack frames, and equal fingerprints form one issue. If messages contain ids or timestamps, every event is unique and you get noise; the fix is normalisation or an explicit fingerprint."
      },
      {
        "question": "How do you avoid alert fatigue?",
        "answer": "Alert on new issues, regressions and rate changes rather than every event, deduplicate, set severity and route only urgent alerts to a pager."
      },
      {
        "question": "A provider starts returning 429s. What do you want your monitoring to show?",
        "answer": "A rate of rate-limit responses per model and endpoint, retry counts, added latency and how many requests fell back or failed. That tells you whether backoff is coping and whether to ask for a higher quota or reduce load."
      },
      {
        "question": "What context do you attach to an event and what do you never attach?",
        "answer": "Request id, release, environment, model, prompt version and the failure kind. Never secrets, tokens, raw prompts with customer data or personal identifiers unless scrubbed and agreed with the customer."
      },
      {
        "question": "Errors spike after a deploy. How does monitoring help you decide?",
        "answer": "Release tagging shows that the new issue or rate rise begins at that release. If it is user-facing and large, roll back first and investigate with the grouped events and traces afterwards; if small, fix forward."
      }
    ],
    "relatedTopics": [
      "production-ai-incident-handling",
      "workflow-monitoring",
      "opentelemetry",
      "langfuse"
    ],
    "keywords": [
      "error monitoring",
      "Sentry",
      "fingerprint",
      "soft failures",
      "alerting",
      "release tracking"
    ]
  },
  {
    "id": "production-ai-incident-handling",
    "title": "Production AI incident handling",
    "level": "advanced",
    "description": "Phase 13 (AI evaluation and reliability): contain, fix and learn from the moments an AI feature misbehaves for real users.",
    "explanation": "An **incident** is any production problem that hurts users or the customer: wrong or harmful answers, a provider outage, a runaway cost, slow responses or a data leak. The routine is **detect, contain, diagnose, fix, learn**. The order matters: **containment comes before root cause**, because every minute of investigation is a minute users are affected.\n\nAI incidents differ from ordinary ones. They are often **silent** (no errors, just worse answers), **non-deterministic** (you cannot always reproduce), **caused by change you did not make** (a provider updates a model, or the data in the knowledge base changed) and **broad** (one bad prompt affects every user at once). They include non-outages too: private data shown to another user, harmful answers, prompt injection that triggers a tool.\n\nPreparation makes containment fast. Before launch have a **kill switch** (a flag that turns the AI path off), a **fallback** (static answer, search results, human handoff), **versioned prompts and models** that roll back without a deploy, **alerts** on errors, cost and quality, and a **runbook**. Assign one **incident lead**, one investigator and one customer communicator, and keep a timestamped log.\n\nCommunicate early and plainly. After the fix, write a **blameless post-mortem** (timeline, impact, cause, actions) and turn the failing input into a **regression test** or eval case.\n\n**What actually goes wrong in production**\n- *Wrong answers after a prompt or model change*: contain by rolling back the prompt or pinning the previous model version; then add the cases to your eval set before trying again.\n- *Provider outage or heavy rate limiting*: fail over to a fallback model or degrade gracefully, with timeouts and a circuit breaker so requests do not pile up; tell the customer what is degraded.\n- *Data exposure or injection*: turn the feature or the affected tool off immediately, preserve logs, involve the customer's security contact, and treat it as a security incident with its own obligations.",
    "analogy": "A fire drill: everyone knows where the exits are and who is in charge before the alarm ever rings.",
    "examples": [
      {
        "title": "Kill switch, prompt rollback and fallback through flags",
        "code": "const flags = { aiAnswers: true, promptVersion: \"v2\" };\nconst promptVersions = { v1: \"Answer using the policy only.\", v2: \"Answer helpfully and be creative.\" };\nfunction modelCall(prompt, question) {\n  if (prompt.includes(\"creative\")) return \"You get a refund within 1 hour, guaranteed!\";\n  return \"Refunds take 5 business days.\";\n}\nfunction answer(question) {\n  if (!flags.aiAnswers) return { source: \"fallback\", text: \"Please see our refund policy page or contact support.\" };\n  return { source: \"model:\" + flags.promptVersion, text: modelCall(promptVersions[flags.promptVersion], question) };\n}\nconsole.log(answer(\"refund time?\"));\nflags.promptVersion = \"v1\";\nconsole.log(answer(\"refund time?\"));\nflags.aiAnswers = false;\nconsole.log(answer(\"refund time?\"));",
        "explanation": "Runnable. The bad answer comes from prompt v2. Rolling the flag back to v1 fixes it without a deploy; switching the AI path off serves a static fallback. Containment is a config change, not a code change.",
        "walkthrough": [
          {
            "code": "const flags = { aiAnswers: true, promptVersion: \"v2\" };",
            "explanation": "Two switches: whether the AI path is on, and which prompt version is live. Real systems keep these in a flag service or config store."
          },
          {
            "code": "const promptVersions = { v1: ..., v2: ... };",
            "explanation": "Prompts are versioned data, so rollback means selecting an old version, not redeploying."
          },
          {
            "code": "if (!flags.aiAnswers) return { source: \"fallback\", ... };",
            "explanation": "The kill switch returns a safe, boring answer and labels its source."
          },
          {
            "code": "console.log(answer(...)) with v2",
            "explanation": "Shows the incident: the creative prompt promises a refund within an hour."
          },
          {
            "code": "flags.promptVersion = \"v1\"; then flags.aiAnswers = false;",
            "explanation": "First containment step is rollback; if even that is unsafe, turn the feature off."
          }
        ]
      },
      {
        "title": "Failure case: a circuit breaker that falls back, then probes for recovery",
        "language": "javascript",
        "code": "function createBreaker({ windowSize, cooldownMs }, now) {\n  const recent = [];\n  let openedAt = null;\n  return async function call(primary, fallback) {\n    if (openedAt !== null && now() - openedAt < cooldownMs) return fallback(\"breaker open\");\n    const probing = openedAt !== null;\n    try {\n      const value = await primary();\n      recent.length = 0;\n      openedAt = null;\n      return value;\n    } catch (error) {\n      recent.push(false);\n      if (recent.length > windowSize) recent.shift();\n      if (probing || recent.length === windowSize) openedAt = now();\n      return fallback(error.message);\n    }\n  };\n}\nlet clock = 0;\nlet healthy = false;\nconst call = createBreaker({ windowSize: 3, cooldownMs: 100 }, () => clock);\nconst primary = async () => (healthy ? \"model answer\" : Promise.reject(new Error(\"provider 503\")));\nconst fallback = (reason) => \"fallback (\" + reason + \")\";\n(async () => {\n  for (let i = 0; i < 5; i++, clock += 20) console.log(clock, await call(primary, fallback));\n  healthy = true;\n  clock += 100;\n  console.log(clock, await call(primary, fallback));\n})();",
        "explanation": "Runnable with a fake clock. After 3 failures in the window the breaker opens and requests go straight to the fallback, which protects users and the provider. After the cooldown it lets one probe through and closes again on success. Thresholds are illustrative."
      }
    ],
    "howItWorks": "1. **Detect**: an alert (errors, cost, quality score) or a report. Declare an incident, name the lead, open a shared log.\n2. **Contain**: the quickest safe action (kill switch, roll back prompt or model, fall back, block an input). Confirm from metrics that impact stopped.\n3. **Diagnose**: use traces, logs and change history (deploys, flags, provider announcements, knowledge base updates) to find what changed.\n4. **Fix and verify**: ship behind a flag, run the eval set plus the new cases, restore gradually.\n5. **Learn**: blameless post-mortem, owned actions, a regression test, a runbook update.",
    "whyItExists": "AI failures are often silent and hit every user at once, and the cause may be a vendor change nobody on your team made. A rehearsed routine and prebuilt switches turn a panicked search for the cause into a quick, low-risk containment.",
    "whenToUse": "Prepare before launch and rehearse: switches, fallbacks, alerts, runbook and contacts. Use the routine for any user-facing harm, including degraded quality, cost spikes and security events, not only outages. Agree with the customer who is on call.",
    "whenNotToUse": "Do not wait for the perfect root cause before containing, and do not run a full incident process for a trivial, contained bug; a ticket is enough.",
    "commonMistakes": [
      "No quick way to disable or roll back the AI path except a code deploy.",
      "Debugging first and containing later, while users keep receiving bad answers.",
      "No fallback, so turning the feature off breaks the whole page or workflow.",
      "No single incident lead, so several people change things at once.",
      "Skipping the post-mortem or the regression test, so the same failure returns.",
      "Not telling the customer until they notice."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify these as incident or not and give severity: a slow answer for one user, wrong refund policy shown to all users, provider outage, a doubled monthly token bill, a prompt injection that emails another user's data. Say the first containment action for each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the flag example with a percentage rollout and a per-customer override. Write a function that returns the prompt version for a customer id, and test that rollback to v1 takes effect for everyone at once."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: add a kill switch, fallback answer and circuit breaker to a small support-bot script, with a flag file you can edit while it runs. Demonstrate containment during a simulated provider outage."
      },
      {
        "difficulty": "Hard",
        "prompt": "Run a game day: break the bot on purpose in three ways (bad prompt version, provider returning 503, a tool leaking a private field). Time detect and contain for each, note what was missing, and fix the gaps."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page incident runbook and a blameless post-mortem template for a customer. Include severity, roles, how to disable the feature, contacts and update cadence."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why contain before finding the root cause?",
        "answer": "Because impact grows every minute you investigate, and AI causes can be hard to reproduce. Containment (disable, roll back, fall back) is reversible and buys time to diagnose properly."
      },
      {
        "question": "How are AI incidents different from ordinary outages?",
        "answer": "They are often silent, with no errors but worse output; non-deterministic; frequently triggered by external change such as a model update or new data; and may involve harm or data exposure rather than downtime. So you need quality signals, versioned prompts and models, and security handling."
      },
      {
        "question": "The assistant started giving wrong answers after a provider model update. What do you do?",
        "answer": "Pin or roll back to the previous model version if possible, or switch to a fallback, and confirm with scores or sampled traces that quality recovers. Then add the cases to the eval set and test the new version before moving."
      },
      {
        "question": "What goes in a blameless post-mortem?",
        "answer": "Timeline, user impact, cause and contributing factors, how it was detected and why not sooner, what worked, and actions with owners and dates. Blameless means asking what in the system allowed the mistake rather than who made it."
      },
      {
        "question": "What would you set up before launch to be ready for incidents?",
        "answer": "A kill switch and fallback, versioned prompts and models, alerts on errors, cost and quality, a runbook with contacts and roles, and a rehearsal."
      },
      {
        "question": "How do you handle a suspected data leak through the assistant?",
        "answer": "Disable the affected feature or tool immediately, preserve logs and traces, and notify the customer's security contact at once since they may have legal duties. Then find the cause (retrieval permissions, prompt injection, shared cache), fix and test it, and write it up as a security incident."
      }
    ],
    "relatedTopics": [
      "error-monitoring",
      "regression-testing",
      "langfuse",
      "workflow-monitoring"
    ],
    "keywords": [
      "incident",
      "kill switch",
      "rollback",
      "circuit breaker",
      "post-mortem",
      "runbook",
      "fallback"
    ]
  }
];
