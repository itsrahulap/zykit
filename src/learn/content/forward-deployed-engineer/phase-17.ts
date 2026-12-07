import type { Topic } from "../../types/content";

export const phase17Topics: Topic[] = [
  {
    "id": "production-release-management",
    "title": "Production release management",
    "level": "beginner",
    "description": "Phase 17 (Production operations): shipping changes to customers in a controlled, repeatable and reversible way.",
    "explanation": "A **release** is the act of making a change available to real users. Release management is the set of habits that makes it boring: a repeatable pipeline, small changes, a way to turn a change off, and a plan to go back. As a forward deployed engineer you often ship into a customer's environment, so you also own the coordination: who is told, when, and who can approve.\n\nThe key idea is separating two things people blur together. A **deploy** puts new code on servers. A **release** exposes it to users. A **feature flag** (a runtime switch read from config) lets you deploy dark code, then release it to 1 percent, then 100 percent, then turn it off in seconds without a new deploy. Rollback of a flag is far faster and safer than rolling back a build.\n\nA sound release flow commonly looks like this:\n1. Merge small change; CI builds one **immutable artifact** (a versioned image or package) once.\n2. The same artifact is promoted through staging to production; config differs, code does not.\n3. Run **smoke tests** (a handful of critical checks) right after deploy.\n4. Watch error rate, latency and business metrics for a set window.\n5. Roll back or flag off on the first bad signal; decide cause later.\n\nSenior details: keep a **release record** (version, time, owner, changes, rollback command); agree a **freeze window** for risky times such as month-end for a finance customer; make rollback a tested path, not a theory; and know which changes cannot be rolled back (data migrations, sent emails, external side effects) and give those extra review.\n\n**What actually goes wrong in production:**\n- **Rollback that does not work.** The old build cannot read data the new build wrote. Fix: make schema changes backward compatible and release them separately from code.\n- **Works in staging, fails in prod.** Config or data differs. Fix: promote the same artifact, diff config, and run smoke tests against production after deploy.\n- **Big-bang Friday release.** Many changes ship together, nobody can tell which broke things. Fix: small batches, ship early in the week, and one named owner watching.",
    "analogy": "It is like a flight checklist: the same steps every time, a watched takeoff, and an agreed way to turn back.",
    "examples": [
      {
        "title": "Percentage flag with a kill switch",
        "code": "const flags = { newCheckout: { enabled: true, percent: 25 } };\n\nfunction bucket(userId) {\n  let hash = 0;\n  for (const char of userId) hash = (hash * 31 + char.charCodeAt(0)) % 100;\n  return hash;\n}\n\nfunction isOn(flagName, userId) {\n  const flag = flags[flagName];\n  if (!flag || !flag.enabled) return false;\n  return bucket(userId) < flag.percent;\n}\n\nconst users = [\"ana\", \"bo\", \"chen\", \"dia\", \"eli\", \"fay\", \"gus\", \"hal\"];\nconsole.log(users.map((u) => u + \":\" + isOn(\"newCheckout\", u)).join(\" \"));\nflags.newCheckout.enabled = false;\nconsole.log(users.some((u) => isOn(\"newCheckout\", u)));",
        "explanation": "Runs as is. The same user always lands in the same bucket, so a 25 percent rollout is stable, and flipping enabled to false turns the feature off for everyone with no deploy.",
        "walkthrough": [
          {
            "code": "const flags = { newCheckout: { enabled: true, percent: 25 } };",
            "explanation": "Flag state is data, not code, so it can change without a deploy. In real systems it is loaded from a config service."
          },
          {
            "code": "hash = (hash * 31 + char.charCodeAt(0)) % 100;",
            "explanation": "Turn the user id into a stable number from 0 to 99. Same id, same bucket, every request."
          },
          {
            "code": "if (!flag || !flag.enabled) return false;",
            "explanation": "The kill switch comes first. Unknown flags default to off, the safe direction."
          },
          {
            "code": "return bucket(userId) < flag.percent;",
            "explanation": "Only users whose bucket is below the percentage see the feature. Raising percent adds users and never removes earlier ones."
          },
          {
            "code": "flags.newCheckout.enabled = false;",
            "explanation": "Releasing to nobody again is one config change. The final line prints false: no user sees the feature."
          }
        ]
      },
      {
        "title": "Failure case: smoke test triggers rollback",
        "code": "let current = \"v1\";\n\nfunction deploy(version, smokeTest) {\n  const previous = current;\n  current = version;\n  if (!smokeTest(version)) {\n    current = previous;\n    return { ok: false, reason: \"smoke test failed\", servingNow: previous };\n  }\n  return { ok: true, servingNow: version };\n}\n\nconst smokeTest = (version) => version !== \"v3\";\n\nconsole.log(deploy(\"v2\", smokeTest));\nconsole.log(deploy(\"v3\", smokeTest));\nconsole.log(current);",
        "explanation": "Runs as is. v2 passes the check and stays live; v3 fails it and the previous version is restored automatically. Real pipelines do the same with a health endpoint and the platform's rollback command."
      }
    ],
    "howItWorks": "A change moves through gates. Each gate either passes it forward or stops it, and every stage after deploy has an exit back to the previous version. Config and flags are the fast levers; redeploying the old artifact is the slower one.",
    "diagram": "commit -> CI build -> artifact v42 (immutable)\n                          |\n          staging deploy -> smoke tests\n                          |\n          prod deploy (flag OFF)\n                          |\n          smoke tests -> flag 1% -> 25% -> 100%\n                          |\n          bad signal at any step: flag off,\n          or redeploy artifact v41",
    "whyItExists": "Most outages follow a change, so the release process is where reliability is won. Customers also expect predictability: they plan around your releases. The alternative, manual copy-and-restart deploys, is cheap at first but unrepeatable and unreviewable.",
    "whenToUse": "Use disciplined releases for anything customers depend on, and use flags when a change is risky, needs gradual exposure, or must be switchable by someone who cannot deploy. Use release notes and customer notice whenever behavior or an integration contract changes.",
    "whenNotToUse": "Do not wrap every trivial change in a flag; each flag is code paths you must test and later delete. For a throwaway prototype or an internal script, a full gated pipeline is overhead. Prefer a simple deploy with a quick revert in those cases.",
    "commonMistakes": [
      "Bundling many changes in one release so a failure cannot be traced to a cause.",
      "Rebuilding the artifact per environment, so production runs something nobody tested.",
      "Never testing rollback, then discovering during an incident that it needs a manual database fix.",
      "Leaving old feature flags in the code for years until nobody knows what they do.",
      "Releasing right before a weekend or the customer's busiest period with nobody watching.",
      "Skipping release notes, so the customer's team learns about a behavior change from an incident."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain in your own words the difference between deploy and release, and draw a pipeline from commit to production marking where each happens. Name one thing a flag can do that a rollback cannot."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the flag example so percent can be set per customer id and so unknown flags log a warning. Add three assertions covering stable bucketing, kill switch and default-off."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: write a deploy script for a small service that records version and timestamp to a file, runs a health check, and restores the previous version automatically on failure."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: ship a version whose health check passes but whose database write fails, and a version that needs a new column. Show which of these rollback fixes and which it does not, and add a check that would have caught each."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page release runbook: pre-release checklist, owner and approver, watch window and metrics, rollback triggers with exact commands, customer communication template, and freeze rules."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between a deploy and a release?",
        "answer": "A deploy puts code on servers; a release makes it visible to users. Separating them with feature flags lets you ship dark, expose gradually and turn off instantly, which lowers the blast radius of each step."
      },
      {
        "question": "Why promote one artifact through environments instead of rebuilding?",
        "answer": "A rebuild can pull different dependency versions or inputs, so what ran in staging is not what runs in production. One immutable, versioned artifact with environment-specific config makes tests meaningful and rollback exact."
      },
      {
        "question": "A release caused errors 10 minutes after deploy. What do you do?",
        "answer": "Stop the investigation and restore service first: flag off or roll back, then confirm metrics recover. Communicate status, and only afterwards find the root cause and write it up. Debugging live on a burning release prolongs customer impact."
      },
      {
        "question": "When is rollback not enough?",
        "answer": "When the change had irreversible effects: a destructive migration, data written in a new format, emails or payments sent. Then you roll forward with a fix, or restore data. Avoid this by making data changes backward compatible and releasing them separately from code."
      },
      {
        "question": "How would you release a risky change into a customer's regulated environment?",
        "answer": "Agree a window and approver in advance, rehearse in a staging copy, use a flag or canary so exposure is gradual, keep a named person watching, and give the customer a rollback decision point. Trade-off: slower, but the customer keeps control."
      },
      {
        "question": "What are the costs of feature flags?",
        "answer": "Every flag doubles a code path to test and creates config that can be wrong. Stale flags become hidden bugs. Treat flags as temporary: owner, purpose and removal date, and delete them once fully rolled out."
      }
    ],
    "relatedTopics": [
      "zero-downtime-deployments",
      "canary-releases",
      "blue-green-deployments",
      "incident-response",
      "runbooks"
    ],
    "keywords": [
      "release",
      "deploy",
      "feature flag",
      "rollback",
      "smoke test",
      "artifact",
      "CI/CD"
    ]
  },
  {
    "id": "backward-compatibility",
    "title": "Backward compatibility",
    "level": "beginner",
    "description": "Phase 17 (Production operations): changing a system without breaking the clients that already depend on it.",
    "explanation": "A change is **backward compatible** when clients written against the old version keep working unchanged. It applies to anything with consumers you do not control: HTTP APIs, webhooks, message formats, database schemas, file formats, CLI flags. In a customer engagement the consumer is often a system you cannot see or redeploy on demand, so compatibility is how you avoid coordinated upgrades.\n\nTwo directions matter. **Backward compatible**: new server, old client. **Forward compatible**: old server, new client or data. During any rolling deploy, rollback or message replay, both versions coexist, so you need both. The working rule is **be conservative in what you send and liberal in what you accept**, called the **tolerant reader**: ignore unknown fields, apply defaults for missing optional ones, and validate only what you actually use.\n\nCommonly safe changes: adding an optional field, adding an endpoint, adding an enum value only if clients handle unknown values, widening accepted input. Commonly breaking: removing or renaming a field, changing a type or unit, making an optional field required, tightening validation, changing error codes or ordering that clients depend on, and changing the meaning of a value while keeping its name.\n\nWhen you must break something, use **expand then contract**: add the new shape alongside the old, migrate consumers, watch usage until the old one is unused, then remove it. Announce a **deprecation** with a date, emit a warning header or log, and track who still calls the old path. Versioning (`/v2`) is the last resort because you then maintain both.\n\n**What actually goes wrong in production:**\n- **Silent semantic change.** `amount` switches from dollars to cents; schemas still match, totals are wrong. Fix: new field name, contract tests with real examples.\n- **Strict client rejects a new field.** A customer's parser fails on an unknown key. Fix: document that clients must ignore extras, and test against the oldest client you support.\n- **Rollback reads new data.** Old code meets rows or messages written by new code. Fix: deploy readers before writers, and keep old code able to read the new format.",
    "analogy": "It is like a phone charger port: newer phones can add features, but the old cables should still fit.",
    "examples": [
      {
        "title": "Tolerant reader",
        "code": "function readOrder(payload) {\n  const order = JSON.parse(payload);\n  if (typeof order.id !== \"string\") throw new Error(\"order.id is required\");\n  return {\n    id: order.id,\n    total: Number(order.total ?? 0),\n    currency: order.currency ?? \"USD\",\n  };\n}\n\nconst old = '{\"id\":\"A1\",\"total\":\"19.5\"}';\nconst newer = '{\"id\":\"A2\",\"total\":20,\"currency\":\"EUR\",\"giftWrap\":true}';\nconsole.log(readOrder(old));\nconsole.log(readOrder(newer));\ntry {\n  readOrder('{\"total\":5}');\n} catch (error) {\n  console.log(\"rejected:\", error.message);\n}",
        "explanation": "Runs as is. The reader accepts an old payload without currency, a newer one with an extra giftWrap field, and fails clearly only when the one field it truly needs is missing.",
        "walkthrough": [
          {
            "code": "const order = JSON.parse(payload);",
            "explanation": "Parse once, then pick only what this reader needs."
          },
          {
            "code": "if (typeof order.id !== \"string\") throw new Error(\"order.id is required\");",
            "explanation": "Validate the minimum required field and fail with a clear message at the edge."
          },
          {
            "code": "total: Number(order.total ?? 0),",
            "explanation": "Missing optional values get a default, and old clients that send a numeric string still work."
          },
          {
            "code": "currency: order.currency ?? \"USD\",",
            "explanation": "A field added later has a default, so payloads from before it existed are still valid."
          },
          {
            "code": "giftWrap: true",
            "explanation": "The newer payload carries a field this reader does not know. It is ignored instead of rejected, so producers can evolve first."
          }
        ]
      },
      {
        "title": "Failure case: a breaking-change detector (Python)",
        "code": "def breaking_changes(old, new):\n    problems = []\n    for name, spec in old.items():\n        if name not in new:\n            problems.append(\"removed field \" + name)\n        elif new[name][\"type\"] != spec[\"type\"]:\n            problems.append(\"type of \" + name + \" changed\")\n    for name, spec in new.items():\n        if name not in old and spec[\"required\"]:\n            problems.append(\"new required field \" + name)\n    return problems\n\nv1 = {\"id\": {\"type\": \"string\", \"required\": True}, \"qty\": {\"type\": \"int\", \"required\": True}}\nv2 = {\"id\": {\"type\": \"string\", \"required\": True}, \"qty\": {\"type\": \"string\", \"required\": True},\n      \"region\": {\"type\": \"string\", \"required\": True}}\nv3 = dict(v1, note={\"type\": \"string\", \"required\": False})\nprint(breaking_changes(v1, v2))\nprint(breaking_changes(v1, v3))",
        "language": "python",
        "explanation": "Runs as is. It compares two schema versions and flags removed fields, type changes and new required fields. The optional note field in v3 is reported as safe. Wire something like this into CI to catch accidents."
      }
    ],
    "howItWorks": "Compatibility is judged from the consumer's side: does every request or message a deployed client can still produce get handled, and does every response still parse. You protect it with additive-only schema rules, defaults, tolerant parsing, and tests that replay old payloads against new code.",
    "diagram": "old client --v1 payload--> new server   must still work\nnew client --v2 payload--> old server   during rollout/rollback\n\nexpand:   add new field, keep old\nmigrate:  move consumers, watch usage\ncontract: remove old after zero use",
    "whyItExists": "You cannot upgrade every consumer simultaneously, and during deployments two versions run side by side anyway. Compatibility turns a risky all-at-once migration into independent, reversible steps. The alternative is lockstep releases with every customer, which does not scale.",
    "whenToUse": "Treat every public or cross-team interface as a compatibility contract: APIs, webhooks, events, database columns read by several services, exported files. Apply it especially to anything a customer integrated against.",
    "whenNotToUse": "A private function or an internal module with one caller in the same repo can change freely. Do not freeze a bad design forever for a client that is gone; with usage data and a deprecation window, a clean break is better than permanent shims.",
    "commonMistakes": [
      "Renaming a field because the name is nicer, instead of adding the new one and deprecating the old.",
      "Making a new field required, which rejects every existing client.",
      "Changing units or meaning while keeping the same field name and type.",
      "Adding an enum value without checking that clients handle unknown values.",
      "Removing the old path based on a guess instead of measured zero usage.",
      "Treating a version number as a free pass and never testing the old version again."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify each as safe or breaking and say why: add optional field, rename field, change int to string, add endpoint, tighten max length, add enum value, change a default."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the schema checker to also flag a field changing from optional to required and an enum losing a value. Add a test case for each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take a small JSON API, add a field splitting name into first and last using expand then contract, and keep a fixtures folder of old payloads that must always parse."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: roll the new reader back while data written by the new writer exists, and send a payload with unknown fields and wrong types to the tolerant reader. Record what fails and add handling."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page deprecation policy: what counts as breaking, notice period, how usage is measured, warning mechanism, who approves removal, and a customer-facing notice template."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a backward compatible change?",
        "answer": "One where existing clients keep working without modification. Adding optional fields or endpoints usually qualifies; removing or renaming fields, changing types, or making optional fields required does not."
      },
      {
        "question": "What is the tolerant reader pattern and its downside?",
        "answer": "Readers ignore unknown fields and default missing optional ones, so producers can evolve independently. The downside is that typos and real mistakes can pass silently, so you still validate the fields you rely on and monitor for unexpected input."
      },
      {
        "question": "How do you rename a database column with zero downtime?",
        "answer": "Expand then contract: add the new column, write both, backfill, switch reads, stop writing the old one, and drop it in a later release once nothing reads it. A direct rename breaks any running old version and makes rollback impossible."
      },
      {
        "question": "A customer says their integration broke after your release, but the schema did not change. What could it be?",
        "answer": "A semantic change: units, rounding, ordering, default values, error codes, rate limits or timing. Schemas do not capture behavior, so compare real before-and-after responses, restore the old behavior behind a flag, and add contract tests with recorded examples."
      },
      {
        "question": "When is API versioning the right choice?",
        "answer": "When a change cannot be expressed additively, such as a different resource model or semantics. Cost: you maintain and test both versions. So prefer additive evolution and keep versions for rare, planned breaks with a sunset date."
      },
      {
        "question": "How do you decide when to remove a deprecated field?",
        "answer": "Use data, not calendars alone: log callers of the old path, notify them directly, and remove when usage is zero or the agreed date passes with sign-off. Keep the removal in its own release so it is easy to revert."
      }
    ],
    "relatedTopics": [
      "database-migration-safety",
      "zero-downtime-deployments",
      "production-release-management",
      "long-term-maintenance"
    ],
    "keywords": [
      "backward compatibility",
      "tolerant reader",
      "deprecation",
      "expand and contract",
      "API versioning",
      "schema",
      "contract test"
    ]
  },
  {
    "id": "zero-downtime-deployments",
    "title": "Zero-downtime deployments",
    "level": "beginner",
    "description": "Phase 17 (Production operations): updating a running service without users noticing an outage, from rolling updates and health checks to draining and version skew.",
    "explanation": "**Zero-downtime deployment** means users keep getting correct responses while you replace the running version of a service. It is not magic and it is not free: it is a set of habits (more than one instance, honest health checks, graceful shutdown, backward-compatible changes) that together make a deploy look like nothing happened. A forward deployed engineer ships into customer environments where a 5-minute outage can mean a missed payroll run or a stalled warehouse, so this is a core skill, not a nicety.\n\nTerms you need first:\n- **Instance**: one running copy of your service (a process, container or pod).\n- **Load balancer (LB)**: the component that spreads incoming requests across instances and stops sending to ones it considers unhealthy.\n- **Rolling update**: replace instances gradually, a few at a time, so capacity never drops to zero.\n- **Readiness check**: an endpoint the LB or orchestrator polls to ask 'can you take traffic right now?'. Distinct from a **liveness check**, which asks 'are you stuck and in need of a restart?'.\n- **Draining** (connection draining): after an instance is told to stop, it finishes in-flight requests while the LB sends it no new ones.\n\nThe mental model: **a deploy is a long period where two versions are live at once**. During a rolling update of 10 instances, for minutes (or hours, for slow jobs) version N and version N+1 serve traffic together, read the same database, and talk to each other through queues and caches. Zero downtime is therefore two separate problems. The first is **mechanical**: never route a request to an instance that cannot answer it, and never kill an instance mid-request. The second is **compatibility**: version N and N+1 must both work against the shared state and shared contracts.\n\nThe mechanical sequence for one instance being replaced is almost always the same:\n1. Start the new instance. It is not in rotation yet.\n2. Wait until its **readiness check** passes (config loaded, connections to the database open, caches warm enough).\n3. Add it to the LB. Now you have N+1 instances of capacity.\n4. Tell an old instance to stop. It immediately flips its readiness to 'not ready' so the LB stops sending new requests.\n5. Wait a short propagation delay, because the LB and any DNS or service-mesh layer take seconds to notice.\n6. Finish in-flight requests (drain), close connections, exit. Anything still running after a hard deadline is killed.\n\nStrategies and their trade-offs. **Rolling** is the default: cheap (little extra capacity), simple, but old and new versions mix, and rollback means rolling again. **Blue-green** runs a full second environment and flips traffic at once: instant rollback and no version mixing at the LB layer, but double the capacity and the database is still shared. **Canary** sends a small percentage of real traffic to the new version first and watches error rate and latency before widening. Each is a different answer to 'how much blast radius am I willing to risk per step?'. The related topics cover blue-green and canary in depth.\n\nCompatibility rules for the mixed-version window. Anything old and new code both touch must tolerate both shapes: database schema (see the migration topic), message formats on queues, cache keys and serialized values, API request and response fields, and feature flags. The standard discipline is the **tolerant reader**: new code accepts old shapes, old code ignores unknown fields, and you only remove an old shape in a later release after nothing produces or reads it. Breaking changes are split into at least two deploys.\n\n**What actually goes wrong in production**\n- **Readiness passes too early.** The process answers /health with 200 before the database pool or model cache is ready, so the LB sends real traffic and users get 500s for the first 10 seconds of every deploy. Fix: make readiness check real dependencies the first request needs, and use a separate startup probe for slow boots.\n- **In-flight requests are killed.** The orchestrator sends SIGTERM, your process ignores it (or exits on it), and a 20-second report export dies halfway. Fix: handle SIGTERM by flipping readiness, waiting, then closing the server and letting active requests finish, with a hard timeout below the orchestrator's kill deadline.\n- **The LB keeps sending traffic after shutdown starts.** Endpoint removal is eventually consistent, so for a few seconds requests still arrive at a dying pod and get connection errors. Fix: a short delay between 'not ready' and closing the listener (commonly a `preStop` sleep of several seconds), and clients that retry idempotent requests.\n- **Version skew breaks a contract.** New code writes a field the old code cannot parse, or a migration drops a column old instances still query. Errors appear only during the deploy window and vanish after, which makes them easy to miss. Fix: expand-and-contract changes and a staging test that runs old and new versions together.\n- **Capacity dips under load.** With `maxUnavailable` too high, a rollout of 4 instances can briefly leave 2 serving peak traffic, and the survivors fall over. Fix: surge first (start new before killing old), and size rollout parameters against peak, not average, load.\n- **Long-lived connections and jobs.** WebSockets, streams and queue consumers do not end by themselves. Fix: send a close or reconnect signal, make consumers finish or release their current message, and make jobs resumable.\n\nHow you build and test it: write the shutdown and readiness behavior as code you can unit test (start server, open a slow request, send the shutdown signal, assert the request completes and readiness reports not-ready). Then rehearse the real thing: deploy under steady synthetic load in a staging environment and watch for any non-2xx during the rollout. A deploy that you have never watched under load is a deploy you hope works.",
    "analogy": "It is like replacing the engines of a ferry one at a time while it keeps crossing: you bring a new engine online, confirm it runs, then quietly retire an old one, and passengers on deck never notice. The dangerous part is not the swap itself, it is making sure both engines can drive the same propeller shaft.",
    "examples": [
      {
        "title": "Graceful shutdown: flip readiness, drain, then exit (runnable)",
        "code": "const http = require(\"http\");\nlet draining = false;\nconst server = http.createServer((req, res) => {\n  if (req.url === \"/ready\") {\n    res.statusCode = draining ? 503 : 200;\n    return res.end(draining ? \"draining\" : \"ready\");\n  }\n  setTimeout(() => res.end(\"done\"), 300);\n});\n\nfunction shutdown() {\n  draining = true;\n  setTimeout(() => {\n    server.close(() => {\n      console.log(\"closed, exiting\");\n      process.exit(0);\n    });\n  }, 100);\n  setTimeout(() => process.exit(1), 5000).unref();\n}\nprocess.on(\"SIGTERM\", shutdown);\n\nconst get = (url) => new Promise((resolve) => {\n  http.get(url, (res) => {\n    let body = \"\";\n    res.on(\"data\", (chunk) => (body += chunk));\n    res.on(\"end\", () => resolve(res.statusCode + \" \" + body));\n  });\n});\n\nserver.listen(0, async () => {\n  const base = \"http://127.0.0.1:\" + server.address().port;\n  const slow = get(base + \"/work\");\n  await new Promise((r) => setTimeout(r, 50));\n  process.kill(process.pid, \"SIGTERM\");\n  await new Promise((r) => setTimeout(r, 20));\n  console.log(\"ready probe:\", await get(base + \"/ready\"));\n  console.log(\"slow request:\", await slow);\n});",
        "explanation": "The script starts a server, begins a slow request, then sends itself SIGTERM, which is what an orchestrator sends before stopping an instance. The readiness probe immediately reports 503 so a load balancer would stop sending new work, the slow request still completes, and only then does the process exit. Real services use a longer pre-close delay (seconds, not 100 ms) to cover load balancer propagation.",
        "walkthrough": [
          {
            "code": "let draining = false;",
            "explanation": "One flag records that this instance has been told to stop. The readiness endpoint and the shutdown function share it."
          },
          {
            "code": "res.statusCode = draining ? 503 : 200;",
            "explanation": "Readiness flips to 503 as soon as draining starts, which tells the load balancer to stop sending new requests here."
          },
          {
            "code": "process.on(\"SIGTERM\", shutdown);",
            "explanation": "SIGTERM is the polite stop signal. If you do not handle it, Node exits immediately and in-flight requests are cut off."
          },
          {
            "code": "server.close(() => { ... process.exit(0); });",
            "explanation": "close() stops accepting new connections but waits for existing ones to finish; the callback runs only when they are done."
          },
          {
            "code": "setTimeout(() => process.exit(1), 5000).unref();",
            "explanation": "A hard deadline so a stuck request cannot keep the old instance alive forever. Keep it shorter than the orchestrator's own kill timeout."
          }
        ]
      },
      {
        "title": "Rolling update with readiness, surge and pre-stop (Kubernetes YAML, not run here)",
        "language": "yaml",
        "code": "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: orders-api\nspec:\n  replicas: 4\n  strategy:\n    type: RollingUpdate\n    rollingUpdate:\n      maxSurge: 1\n      maxUnavailable: 0\n  selector:\n    matchLabels:\n      app: orders-api\n  template:\n    metadata:\n      labels:\n        app: orders-api\n    spec:\n      terminationGracePeriodSeconds: 45\n      containers:\n        - name: api\n          image: registry.example.com/orders-api:2.4.0\n          ports:\n            - containerPort: 3000\n          readinessProbe:\n            httpGet:\n              path: /ready\n              port: 3000\n            periodSeconds: 5\n            failureThreshold: 2\n          lifecycle:\n            preStop:\n              exec:\n                command: [\"sleep\", \"10\"]",
        "explanation": "This is configuration, so it was checked for syntax only, not applied to a cluster. maxUnavailable 0 with maxSurge 1 means a new pod must become ready before an old one is removed, so capacity never drops below 4. The preStop sleep gives the load balancer time to stop routing to the pod; terminationGracePeriodSeconds must cover that sleep plus your drain time."
      },
      {
        "title": "Failure case: old and new versions share data (tolerant reader, runnable)",
        "code": "function readUser(record) {\n  const fullName = record.fullName ?? record.name;\n  if (typeof fullName !== \"string\") throw new Error(\"user has no name field\");\n  return { fullName, plan: record.plan ?? \"free\" };\n}\n\nfunction writeUserV2(user) {\n  return { name: user.fullName, fullName: user.fullName, plan: user.plan };\n}\n\nconst oldRow = { name: \"Asha Rao\" };\nconst newRow = writeUserV2({ fullName: \"Li Wei\", plan: \"pro\" });\nconst oldReaderSees = (row) => row.name;\n\nconsole.log(readUser(oldRow));\nconsole.log(readUser(newRow));\nconsole.log(\"old code reading new row:\", oldReaderSees(newRow));\n\ntry {\n  readUser({ id: 7 });\n} catch (err) {\n  console.log(\"bad row rejected:\", err.message);\n}",
        "explanation": "During a rolling deploy, version 2 writes both the old field (name) and the new one (fullName), and the reader accepts either. Old code reading a row written by new code still gets a name, and a malformed row fails loudly with a clear message instead of silently producing undefined. The old field is removed only in a later release, once no old version is running."
      }
    ],
    "howItWorks": "A deploy is orchestrated by something that owns desired state: a Kubernetes Deployment controller, an AWS ECS or auto scaling group, a platform like Heroku or Fly, or a script. You declare the new version; the controller converges toward it step by step, respecting limits such as how many extra instances may exist (surge) and how many may be missing (unavailable).\n\nFor each step it starts a new instance and polls the **readiness probe**. Only after enough consecutive successes does the instance join the load balancer. To remove an old instance it first deregisters it (or marks it not ready), waits the **deregistration delay**, sends SIGTERM, waits up to the **grace period**, and sends SIGKILL if the process is still alive. Your job in application code is to use that window well: stop accepting, finish what you started, release resources.\n\nIf the readiness check of new instances never passes, a good controller **stops the rollout** and leaves the old instances serving. That is a feature: a bad version should stall the deploy, not take down the service. Pair it with an automatic rollback or an alert so a stalled rollout does not sit unnoticed.",
    "diagram": "   new pod starts          LB view of pods\n   --------------          ---------------\n   boot, load config\n        |                  [old1][old2][old3][old4]\n   readiness probe? --no-->        (not in rotation)\n        | yes\n        v                  [old1][old2][old3][old4][new1]\n   joins load balancer\n        |\n   pick an old pod         [old1][old2][old3][new1]\n   readiness -> 503        (no new requests to old4)\n        |\n   preStop wait, SIGTERM\n        |\n   finish in-flight, exit  [old1][old2][old3][new1]\n        |\n   repeat until all new    [new1][new2][new3][new4]",
    "whyItExists": "Stopping a service to deploy forces a trade: either deploy rarely at night in big risky batches, or accept outages. Both are bad. Small, frequent, invisible deploys are safer because each change is small and easy to reason about, and they let you fix a bug at 2 p.m. without an announcement.\n\nCustomers also now expect services to be always on. Maintenance windows are hard to negotiate for global users, and an AI feature embedded in a customer's workflow may be in use at any hour. The alternative, scheduled downtime, is still the right answer for some systems (see below), but it should be a decision rather than a default.",
    "whenToUse": "Use it for any user-facing or integration-facing service where an outage has a real cost: APIs other systems call, web apps, webhook receivers, and background workers that must not lose messages. It matters most when you deploy often, because a few seconds of errors per deploy multiplies quickly.\n\nIt is also worth the effort when you hand a system to a customer's team: a deploy procedure that cannot cause an outage is far easier to hand over than one that needs careful timing.",
    "whenNotToUse": "Do not over-engineer it for a low-traffic internal tool, a nightly batch job, or a prototype where a 30-second blip is acceptable and a single instance is all you can afford. A simple stop-and-start with a notice is cheaper and less error-prone than a half-built rolling system with a wrong health check.\n\nSome changes cannot be done without a pause or a heavier process: a major database engine upgrade, a change to a strongly consistent single-writer store, or a migration that cannot be made backward compatible. There, schedule a maintenance window or use a controlled cutover with a replica, and say so honestly instead of forcing it into a rolling pattern.",
    "commonMistakes": [
      "Using a liveness-style endpoint that always returns 200 as the readiness check, so new instances get traffic before their dependencies are connected.",
      "Not handling SIGTERM at all, or exiting immediately on it, which cuts off in-flight requests on every deploy.",
      "Setting the orchestrator's grace period shorter than the longest legitimate request or the pre-stop delay, so the process is SIGKILLed mid-drain.",
      "Shipping a breaking schema or message-format change in the same release as the code that needs it, so old instances fail during the rollout.",
      "Rolling out with maxUnavailable above zero on a small fleet, so capacity during the deploy is lower than peak traffic needs.",
      "Making readiness depend on a flaky third-party service, so a vendor blip marks every instance not ready at once and turns a partial outage into a total one.",
      "Never rehearsing a rollback; the first time you need it is during an incident, and it turns out the previous version cannot read data the new one already wrote."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the timeline of replacing one instance in a 3-instance service: new instance start, readiness, joining the LB, old instance readiness flip, pre-stop wait, SIGTERM, drain, exit. Mark the points where a request could be lost if a step were skipped, and explain the difference between a readiness probe and a liveness probe in two sentences."
      },
      {
        "difficulty": "Medium",
        "prompt": "Take the graceful shutdown example and add a counter of in-flight requests plus a /ready endpoint that returns 503 while draining. Write a test script that opens three slow requests, sends SIGTERM, and asserts all three finish with 200 while new requests to /ready get 503. Add a hard shutdown timeout and test it with a request that never finishes."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a small HTTP API plus a Postgres or SQLite database, run as two instances behind a simple round-robin proxy you write (Node or Python). Implement a rolling restart script that replaces one instance at a time using readiness, and run a load generator during it that records any non-2xx response. The goal is zero failed requests."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose. Run your rolling restart with each of these faults and record what the load generator sees: readiness that always returns 200, a process that exits immediately on SIGTERM, a grace period shorter than a slow request, and a new version that renames a JSON field the old version reads. For each, write down the symptom, the metric or log that would reveal it, and the fix."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page deployment runbook for a service of your choice. It must contain: the deploy strategy and why, the readiness and shutdown contract (probe path, grace period, pre-stop delay), the pre-deploy compatibility checklist (schema, queues, cache, API), the exact rollback command and how long it takes, the metrics to watch during the rollout and their abort thresholds, and who to contact if it stalls."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does zero-downtime deployment actually require?",
        "answer": "Two things: mechanics and compatibility. Mechanically you need at least two instances, honest readiness checks so traffic only reaches ready instances, and graceful shutdown with draining so in-flight requests finish. For compatibility, old and new versions run together during the rollout, so schema, message formats and APIs must work for both. Missing either one gives you errors during the deploy even though the tool reports success."
      },
      {
        "question": "What is the difference between a readiness and a liveness probe, and why does mixing them up hurt?",
        "answer": "Readiness decides whether an instance receives traffic; liveness decides whether it should be restarted. If you use liveness for readiness, a booting instance gets requests too early. If you make liveness depend on a slow database, a database blip restarts every healthy instance and makes the outage worse. Readiness may check dependencies the first request needs; liveness should only check that the process itself is not wedged."
      },
      {
        "question": "A deploy shows a spike of 502s for a few seconds every time, then recovers. Where do you look?",
        "answer": "That pattern usually points at endpoint propagation or shutdown. Requests are still routed to instances that are already closing, because load balancer removal is eventually consistent. I would check whether the app handles SIGTERM, whether there is a pre-stop delay or deregistration delay, and whether readiness flips before the listener closes. Fixes are a short sleep before closing, draining in-flight requests, and client retries for idempotent calls."
      },
      {
        "question": "How do you ship a change that renames a database column without downtime?",
        "answer": "Split it across deploys using expand and contract. First add the new column and deploy code that writes both and reads either. Then backfill old rows in small batches. Then switch reads to the new column, and in a later release stop writing the old one and drop it. At no point does any running version depend on something that is missing."
      },
      {
        "question": "When would you choose blue-green over a rolling update, and when canary?",
        "answer": "Blue-green when you need near-instant rollback and want to test a full environment before cutover, and you can afford double capacity; the database is still shared so schema compatibility still matters. Canary when you want real production traffic to validate a risky change on a small slice before widening, which needs good metrics to judge the slice. Rolling is the cheap default when changes are small and well covered by tests."
      },
      {
        "question": "Your rollout stalls at 1 of 4 new pods because readiness never passes. What happens to users and what do you do?",
        "answer": "With a surge-first strategy the old pods keep serving, so users are mostly unaffected, but you are running below your intended capacity margin. I would read the new pod's logs and probe output, check whether the failure is config, a dependency, or a code bug, and roll back if it is not a quick fix. Then I would add an alert on stalled rollouts so it does not sit unnoticed."
      },
      {
        "question": "How do you handle long-lived connections like WebSockets during a deploy?",
        "answer": "They never finish on their own, so draining would hang until the kill deadline. I would send a close frame or a reconnect hint with a randomized delay so clients reconnect to a new instance without a thundering herd, and keep the grace period long enough for that. Clients need reconnect logic with backoff, and any session state must live outside the instance."
      },
      {
        "question": "A customer insists on a Saturday midnight maintenance window for a deploy. What would you do?",
        "answer": "I would find out why: often it is habit or a past bad experience. I would explain and demonstrate the zero-downtime process, offer a canary on a low-risk slice and an agreed rollback plan, and show the metrics we will watch. If the change really cannot be made backward compatible, a window is the honest answer and I would say so. Either way I would write down the plan so the customer team can run it without me."
      }
    ],
    "relatedTopics": [
      "blue-green-deployments",
      "canary-releases",
      "backward-compatibility",
      "database-migration-safety",
      "production-release-management"
    ],
    "keywords": [
      "rolling update",
      "graceful shutdown",
      "readiness probe",
      "connection draining",
      "SIGTERM",
      "load balancer",
      "version skew",
      "tolerant reader"
    ]
  },
  {
    "id": "database-migration-safety",
    "title": "Database migration safety",
    "level": "beginner",
    "description": "Phase 17 (Production operations): changing database schemas and data without losing rows, blocking the app, or breaking the running version.",
    "explanation": "A **migration** is a versioned change to a database: add a column, create an index, split a table, rewrite data. Application code can be rolled back in a minute; a dropped column or a half-rewritten table cannot. That asymmetry is why migrations deserve more care than almost any other change a forward deployed engineer ships, especially into a customer database you did not design and cannot easily restore.\n\nTwo separate dangers, and you need to think about both:\n- **Data danger**: the change loses, corrupts or mis-converts data (dropping a column, narrowing a type, a backfill that writes wrong values).\n- **Availability danger**: the change works but **blocks**. Many DDL statements (schema-changing SQL such as ALTER TABLE) take a lock that makes other queries on that table wait. On a busy table, one slow ALTER queues every read and write behind it, the connection pool fills, and the whole app stalls even though the migration is 'just a column'.\n\nThe core technique is **expand and contract** (also called parallel change):\n1. **Expand**: add the new structure alongside the old (nullable column, new table, new index). Nothing that exists changes. Old code still works.\n2. **Dual write**: deploy code that writes to both old and new, and reads from the old (or either).\n3. **Backfill**: copy existing rows to the new structure in small, resumable batches.\n4. **Switch reads**: deploy code that reads the new structure, after verifying the data matches.\n5. **Contract**: in a later release, stop writing the old structure, then drop it.\nEach step is its own deploy and each is safe to roll back on its own. Nothing ever requires 'migration and code change at the exact same moment', which is impossible during a rolling deploy.\n\nSafe versus risky operations. The exact behavior **varies by database and version**, so always check the docs for yours, but common patterns in PostgreSQL and MySQL are:\n- Usually safe and fast: adding a nullable column with no default; creating a new table; adding an index with the concurrent or online option (`CREATE INDEX CONCURRENTLY` in PostgreSQL).\n- Often risky: adding an index the plain way (blocks writes while it builds); adding a column with a default on older versions (can rewrite the table); changing a column type; adding a NOT NULL or foreign key constraint that must scan the whole table while holding a lock; renaming a column or table that running code uses.\n- Always destructive: DROP COLUMN, DROP TABLE, TRUNCATE, and lossy type changes. These get an extra step: confirm nothing reads or writes them, take a verified backup, and do them alone in their own release.\n\nTechniques that make risky operations safe. Set a **lock timeout** so the migration gives up quickly instead of queueing behind a long query and blocking everyone behind it (then retry). Add constraints in two phases: create as `NOT VALID` (new rows are checked, old rows are not), then `VALIDATE` in a separate step that takes a lighter lock. Run backfills in **batches** of a few thousand rows with a pause, keyed by primary key so the job is **idempotent** (safe to re-run) and **resumable** after a crash. Keep each transaction short so you do not hold locks or bloat the write-ahead log and replicas.\n\n**What actually goes wrong in production**\n- **A lock queue takes the app down.** A plain ALTER waits for a long-running report query, and every new query on the table queues behind the ALTER. Within seconds connections are exhausted. Fix: `SET lock_timeout`, run during low traffic, check for long transactions first, and retry rather than wait.\n- **Old code meets the new schema.** The migration runs first, drops or renames something, and instances still on the old version start throwing errors during the rollout. Fix: expand and contract; never rename or drop in one step; migration only adds in the release that introduces the new code.\n- **A backfill melts the database.** One giant UPDATE over 200 million rows holds locks for an hour, floods replication, and replicas fall minutes behind, so users read stale data. Fix: small batches, sleeping between them, monitoring replica lag, and a kill switch to pause.\n- **Backfill misses concurrent writes.** Rows inserted or updated while the backfill runs are never copied, so the new column is silently NULL for them. Fix: turn on dual write before you start the backfill, and run a final verification query that counts mismatches.\n- **Rollback is impossible.** The down migration drops the new column, but the application has already written real data to it. Fix: treat forward-fix as the default, make migrations additive so rollback of code is enough, and test the restore path of backups, not just taking them.\n- **Works on a laptop, hangs in production.** 5,000 test rows migrate instantly; 80 million rows do not. Fix: rehearse on a production-sized copy and record the real duration and lock behavior.\n\nProcess for a customer system: write down the plan (steps, expected duration, abort criteria), take a backup and prove you can restore it, rehearse on a copy, announce the window if any step is risky, run each step separately with monitoring on lock waits, error rate and replica lag, verify with queries, and keep the destructive step for a later release. A migration is done when the old structure is gone and the customer's team knows how the data is laid out now, not when the script exits with status 0.",
    "analogy": "It is like building a second bridge next to the old one, adding a temporary ramp so cars can use either, moving traffic across lane by lane, and only demolishing the old bridge after weeks of nobody using it. Dynamiting the old bridge first and hoping the new one is ready is the migration equivalent of a big-bang cutover.",
    "examples": [
      {
        "title": "Renaming a column safely with expand and contract (PostgreSQL SQL, not run here)",
        "language": "sql",
        "code": "ALTER TABLE users ADD COLUMN full_name text;\n\nUPDATE users\nSET full_name = name\nWHERE id BETWEEN 1 AND 5000 AND full_name IS NULL;\n\nSELECT count(*) AS mismatches\nFROM users\nWHERE full_name IS DISTINCT FROM name;\n\nALTER TABLE users\nADD CONSTRAINT users_full_name_present\nCHECK (full_name IS NOT NULL) NOT VALID;\n\nALTER TABLE users VALIDATE CONSTRAINT users_full_name_present;\n\nALTER TABLE users DROP COLUMN name;",
        "explanation": "This is a sequence of separate releases, not one script, and it was checked by reading, not executed against a database. The first statement is the expand step. The UPDATE is one batch of the backfill. The mismatch count is the verification gate before reads switch. The constraint is added as NOT VALID and validated separately to avoid a long exclusive lock. The final DROP belongs in a later release, after no running code references name.",
        "walkthrough": [
          {
            "code": "ALTER TABLE users ADD COLUMN full_name text;",
            "explanation": "Expand: a nullable column with no default is cheap on most databases and invisible to old code."
          },
          {
            "code": "UPDATE users SET full_name = name WHERE id BETWEEN 1 AND 5000 AND full_name IS NULL;",
            "explanation": "Backfill one slice by primary key. The IS NULL guard makes the statement safe to re-run."
          },
          {
            "code": "SELECT count(*) AS mismatches FROM users WHERE full_name IS DISTINCT FROM name;",
            "explanation": "Verify before trusting the new column. IS DISTINCT FROM treats NULLs correctly. Do not switch reads until this is zero."
          },
          {
            "code": "CHECK (full_name IS NOT NULL) NOT VALID;",
            "explanation": "NOT VALID enforces the rule for new writes without scanning old rows, so the lock is short."
          },
          {
            "code": "ALTER TABLE users VALIDATE CONSTRAINT users_full_name_present;",
            "explanation": "Validation scans existing rows under a weaker lock that does not block normal reads and writes."
          },
          {
            "code": "ALTER TABLE users DROP COLUMN name;",
            "explanation": "Contract: irreversible, so it ships alone, after a backup and after confirming no code reads name."
          }
        ]
      },
      {
        "title": "Batched, resumable backfill that survives concurrent writes (runnable)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT, full_name TEXT)\")\ndb.executemany(\"INSERT INTO users (id, name) VALUES (?, ?)\", [(i, \"user%d\" % i) for i in range(1, 11)])\ndb.commit()\n\ndef backfill(db, batch_size=4, after_id=0):\n    while True:\n        rows = db.execute(\n            \"SELECT id FROM users WHERE id > ? AND full_name IS NULL ORDER BY id LIMIT ?\",\n            (after_id, batch_size),\n        ).fetchall()\n        if not rows:\n            return after_id\n        last_id = rows[-1][0]\n        db.execute(\n            \"UPDATE users SET full_name = name WHERE id > ? AND id <= ? AND full_name IS NULL\",\n            (after_id, last_id),\n        )\n        db.commit()\n        after_id = last_id\n        print(\"backfilled up to id\", after_id)\n        if after_id == 4:\n            db.execute(\"INSERT INTO users (id, name, full_name) VALUES (11, 'new', 'new')\")\n            db.commit()\n\nbackfill(db)\nprint(\"remaining nulls:\", db.execute(\"SELECT COUNT(*) FROM users WHERE full_name IS NULL\").fetchone()[0])\nprint(\"rerun is a no-op:\", backfill(db))\nmismatch = db.execute(\"SELECT COUNT(*) FROM users WHERE full_name IS NOT name\").fetchone()[0]\nprint(\"rows where full_name differs from name:\", mismatch)",
        "explanation": "Uses SQLite from the standard library so it runs anywhere; the pattern is the same on PostgreSQL. Each batch is found by primary key, updated, and committed on its own, so locks are short and a crash resumes from the last id. A row is inserted by 'live traffic' halfway through (with dual write already filling full_name). The final checks show no NULLs remain, a second run changes nothing, and no row disagrees."
      },
      {
        "title": "Failure case: stop a blocking change from queueing (PostgreSQL SQL, not run here)",
        "language": "sql",
        "code": "SELECT pid, now() - xact_start AS running_for, left(query, 60) AS query\nFROM pg_stat_activity\nWHERE state <> 'idle' AND xact_start < now() - interval '30 seconds';\n\nSET lock_timeout = '3s';\nSET statement_timeout = '60s';\n\nALTER TABLE orders ADD COLUMN shipped_at timestamptz;\n\nCREATE INDEX CONCURRENTLY idx_orders_shipped_at ON orders (shipped_at);\n\nSELECT indexrelid::regclass AS broken_index\nFROM pg_index\nWHERE NOT indisvalid;",
        "explanation": "Syntax-checked by reading only; run against a PostgreSQL database you can afford to test on. First look for long transactions that would make the ALTER wait. With lock_timeout set, the ALTER fails fast with a lock error instead of silently blocking the whole table; you retry later. CREATE INDEX CONCURRENTLY cannot run inside a transaction and can leave an invalid index if it fails, so the last query finds leftovers to drop and retry."
      }
    ],
    "howItWorks": "Most teams run migrations through a tool (Flyway, Liquibase, Alembic, Rails or Django migrations, Prisma, and similar) that keeps a table recording which numbered migration files have been applied. At deploy time the tool compares the folder to that table and runs the missing ones in order. Because the same files run in every environment, you rehearse the exact change before production.\n\nInside the database, DDL takes locks of different strengths. A strong lock waits for all earlier queries on the table to finish, and while it waits, later queries line up behind it. That queueing, not the DDL's own runtime, is what causes most migration outages. Online or concurrent variants avoid the strong lock by building in the background and doing a short final swap.\n\nLarge data changes are done by an application-level job rather than a single statement: read a batch of keys, update them, commit, sleep, repeat, tracking a cursor. The job reports progress and can be paused. After it finishes, a verification query compares old and new, and only then does the next release switch reads.",
    "diagram": "  release 1     release 2       release 3      release 4     release 5\n  ---------     ---------       ---------      ---------     ---------\n  EXPAND        DUAL WRITE      BACKFILL       SWITCH READS  CONTRACT\n  add new       app writes      batches by     app reads     stop old\n  column        old + new       primary key    new column    writes,\n                                                             drop old\n\n  old schema: [name]-------------------------------------------X\n  new schema:   [full_name]--------------------------------------->\n  each arrow = old code AND new code both still work at this point",
    "whyItExists": "Schemas must change as products change, but the database is shared state: every running instance, report, ETL job and customer script reads it. You cannot atomically update the database and all its users at the same moment, so changes have to be arranged so that every intermediate state works.\n\nTeams used to solve this with downtime windows and big-bang scripts. That fails at scale (tables too large to rewrite in a window) and fails on risk (nothing is reversible). Expand and contract trades more steps and more releases for the guarantee that each step is small and reversible.",
    "whenToUse": "Use the full multi-step pattern for any change to a table that live traffic touches, any change that renames, removes or retypes something code depends on, and any data rewrite of non-trivial size. Use it on customer-owned databases without exception, since you may not be able to restore them quickly.\n\nFor a brand-new table or a nullable column nothing uses yet, a single additive migration is fine; the pattern collapses to its first step.",
    "whenNotToUse": "Do not run an elaborate five-release process for a small internal table with ten rows or a throwaway prototype; a single migration inside a short window is simpler and the risk is tiny. Also skip it for a system that is already offline for planned maintenance, where a direct change is faster and less error-prone.\n\nIt does not remove the need for other tools: when a change is fundamentally incompatible (major engine upgrade, changing the partitioning key of a huge table), use a replica-based cutover, a dual-database migration, or a managed migration service, and plan downtime honestly rather than pretending expand and contract fits.",
    "commonMistakes": [
      "Renaming or dropping a column in the same release as the code that stops using it, so instances still on the old version break during the rollout.",
      "Running a plain CREATE INDEX or ALTER on a large busy table without a lock timeout, so it queues behind a long query and blocks all traffic.",
      "Backfilling with one huge UPDATE instead of keyed batches, causing long locks, replica lag and a migration that cannot be resumed.",
      "Testing on a tiny dataset and discovering the real duration and locking behavior only in production.",
      "Writing a down migration that destroys data and trusting it as the rollback plan, rather than keeping changes additive and fixing forward.",
      "Taking backups but never restoring one, so the first restore attempt happens during the incident.",
      "Dropping the old column as soon as the new one looks right, without a verification query and a quiet period."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify each as safe, risky or destructive on PostgreSQL or MySQL (check the docs for your version) and explain why: add a nullable column, add a column with a default, create an index, change a column from int to bigint, add a foreign key, drop a column. Then draw the five expand and contract steps for renaming a column."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a Python or Node script, using SQLite or Postgres, that backfills a new column in batches by primary key, prints progress, can be stopped with Ctrl-C and resumed, and is safe to re-run. Add a verification step that counts mismatches and exits non-zero if any exist."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take a small app with a users table and split name into first_name and last_name using expand and contract. Write one migration file per release, make the app code work at every stage, and keep a test that runs both the old and the new version of the code against the intermediate schema."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose. On a table with a few million generated rows, run a plain index build while another session holds a long transaction and watch other queries queue. Repeat with lock_timeout and with a concurrent index build. Then crash your backfill halfway, insert rows during it with and without dual write, and measure which rows are missed. Record the symptoms and the queries that revealed them."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page migration runbook template for customer databases. It must contain: change description and risk class, backup and proven restore step, rehearsal results with duration, the ordered steps each with abort criteria and rollback, the monitors to watch (lock waits, error rate, replica lag), verification queries, the communication plan, and the follow-up contract step with its date."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is expand and contract and why is it used?",
        "answer": "It splits a breaking schema change into compatible steps: add the new structure, write to both, backfill, switch reads, then remove the old one in a later release. During a rolling deploy old and new code run together, so every intermediate state must work for both. Each step is small and individually reversible, which a single big migration is not."
      },
      {
        "question": "Why can a quick ALTER TABLE take down an application?",
        "answer": "Because of lock queueing. The ALTER needs a strong lock, so it waits for existing queries on the table, and all new queries wait behind it. If a long report is running, the table is effectively frozen and the connection pool fills. A lock timeout with retries, and checking for long transactions first, prevents it."
      },
      {
        "question": "How do you backfill hundreds of millions of rows safely?",
        "answer": "In an external job: select a batch of keys by primary key, update only rows that still need it, commit, sleep, and record the cursor. Make it idempotent and resumable, watch replica lag and lock waits, and have a pause switch. Turn on dual write first so rows created during the backfill are already correct, and verify mismatches at the end."
      },
      {
        "question": "A migration ran in staging in 2 seconds. Why might it take an hour in production?",
        "answer": "Table size, concurrent traffic, lock contention, index count and replication all differ. Staging data is small and idle, so locks never queue and rewrites are trivial. I would rehearse on a production-sized copy, measure duration and locks, and design the change to be online regardless."
      },
      {
        "question": "Would you rely on a down migration for rollback?",
        "answer": "Rarely. A down migration that drops a column loses any data written since, and some changes cannot be reversed at all. I prefer additive migrations so rolling back the code is enough, with fixing forward as the default and tested backups as the safety net for real disasters."
      },
      {
        "question": "How do you add a NOT NULL constraint to a large live table?",
        "answer": "Backfill so no NULLs remain, add a check constraint as NOT VALID so new writes are enforced without a long scan, then validate it separately under a lighter lock. Some databases can then convert it to a real NOT NULL cheaply, but that varies by engine and version, so check the docs."
      },
      {
        "question": "A customer asks you to drop an unused table today. What do you do?",
        "answer": "I would confirm it is unused: search code, check query logs or table statistics for reads and writes over a full business cycle, and ask who owns reports that might use it. Then take a backup and prove it restores, rename the table first as a soft delete, wait a defined period, and only then drop it. Writing this down protects both sides."
      },
      {
        "question": "How do you coordinate migrations with rolling deploys in CI/CD?",
        "answer": "Migrations that only add things run before the new code ships, since old code ignores them. Anything that removes or constrains runs after all instances are on the new version, in a later release. I keep migrations in the same repo, run them automatically in lower environments, and gate production runs on a review and a backup check."
      }
    ],
    "relatedTopics": [
      "backward-compatibility",
      "zero-downtime-deployments",
      "backup-verification",
      "production-release-management",
      "disaster-recovery"
    ],
    "keywords": [
      "expand and contract",
      "schema migration",
      "backfill",
      "lock timeout",
      "online DDL",
      "dual write",
      "idempotent",
      "rollback"
    ]
  },
  {
    "id": "blue-green-deployments",
    "title": "Blue-green deployments",
    "level": "beginner",
    "description": "Phase 17 (Production operations): running two identical environments and switching traffic between them.",
    "explanation": "In a **blue-green deployment** you run two complete, identical production environments. **Blue** serves users today. You install the new version in **green**, test it with no live traffic, then flip the router (load balancer, DNS record or service selector) so all traffic goes to green. Blue stays up, idle, as the instant way back.\n\nIts main strength is that the **switch is atomic and reversible**: users are never served by a half-deployed mix, and rollback is another flip, taking seconds rather than a rebuild. Its main costs are running about double the capacity during the window, and one thing it cannot do for you: shared state.\n\nThe hard part is the **database**. Blue and green normally share one datastore, so both versions must work with the same schema. That is why blue-green is paired with **expand then contract** migrations: add columns first (both versions tolerate them), switch traffic, and only much later remove old ones. Also consider sessions, caches, background workers, and queue consumers. If both colors consume the same queue, they briefly process jobs concurrently.\n\nPractical details: use a health check on green that exercises dependencies, not just a 200; warm caches and connection pools before the flip; drain in-flight requests on blue; keep blue for a soak period before reuse; and for DNS-based switching remember TTL and client caching mean a flip is not instant for everyone, so a load balancer or service-mesh switch is cleaner.\n\n**What actually goes wrong in production:**\n- **Rollback hits an incompatible schema.** Green ran a destructive migration, so blue cannot start. Fix: additive-only migrations until blue is retired.\n- **Green is healthy but cold.** First real traffic overloads it. Fix: warm-up, or shift gradually after the flip.\n- **Double processing.** Both colors run the same scheduled job or consumer. Fix: leader election or run jobs only on the live color.",
    "analogy": "It is like a spare stage: set up the next act behind the curtain, then swap stages in one move, keeping the old one ready.",
    "examples": [
      {
        "title": "Switching a pointer",
        "code": "const pools = {\n  blue: { version: \"v1\", healthy: true },\n  green: { version: \"v2\", healthy: false },\n};\nlet live = \"blue\";\n\nfunction handle(request) {\n  return request + \" served by \" + pools[live].version;\n}\n\nfunction switchTo(target) {\n  if (!pools[target].healthy) throw new Error(target + \" failed health check\");\n  live = target;\n}\n\nconsole.log(handle(\"req1\"));\ntry {\n  switchTo(\"green\");\n} catch (error) {\n  console.log(error.message);\n}\npools.green.healthy = true;\nswitchTo(\"green\");\nconsole.log(handle(\"req2\"));\nswitchTo(\"blue\");\nconsole.log(handle(\"req3\"));",
        "explanation": "Runs as is. Traffic is just a pointer to a pool. The switch refuses an unhealthy target, succeeds after green is healthy, and rollback is the same one-line switch back to blue.",
        "walkthrough": [
          {
            "code": "let live = \"blue\";",
            "explanation": "The only thing that decides who serves traffic is this pointer, standing in for a load balancer target."
          },
          {
            "code": "return request + \" served by \" + pools[live].version;",
            "explanation": "Every request reads the pointer at call time, so changing it moves all new traffic at once."
          },
          {
            "code": "if (!pools[target].healthy) throw new Error(target + \" failed health check\");",
            "explanation": "Never flip to an environment that is not verified healthy. The first attempt is rejected here."
          },
          {
            "code": "switchTo(\"green\");",
            "explanation": "After green passes, the flip is one assignment. req2 is served by v2."
          },
          {
            "code": "switchTo(\"blue\");",
            "explanation": "Rollback is the same operation in reverse. req3 is served by v1 again, since blue was never touched."
          }
        ]
      },
      {
        "title": "Failure case: rollback after a destructive migration (Python)",
        "code": "def run(migration):\n    rows = [{\"id\": 1, \"name\": \"Ada Lovelace\"}]\n    if migration == \"destructive\":\n        rows = [{\"id\": 1, \"first\": \"Ada\", \"last\": \"Lovelace\"}]\n    else:\n        rows[0].update(first=\"Ada\", last=\"Lovelace\")\n\n    def blue_read(row):\n        return row[\"name\"]\n\n    try:\n        return \"rollback ok: \" + blue_read(rows[0])\n    except KeyError as error:\n        return \"rollback broken, missing column \" + str(error)\n\nprint(\"rename in place:\", run(\"destructive\"))\nprint(\"add then drop later:\", run(\"additive\"))",
        "language": "python",
        "explanation": "Runs as is. When the migration replaces the name column in place, the blue version cannot read the data after rollback. Adding columns first and dropping the old one in a later release keeps blue working."
      }
    ],
    "howItWorks": "A router points at one environment. You deploy to the idle one, run health and smoke checks against it directly, flip the pointer, watch metrics, and keep the old environment on standby until you are confident. Then the old color becomes the next release's target.",
    "diagram": "            +---------+\nusers ----> | router  |\n            +----+----+\n        live     |     idle\n   +-------------+------------+\n   |  BLUE v1    |  GREEN v2  |\n   +------+------+------+-----+\n          \\            /\n           +-- shared DB --+",
    "whyItExists": "Rolling updates leave a mix of versions serving users and make rollback slow. Blue-green gives an all-at-once cutover with a very fast undo, at the price of extra infrastructure. The alternative, in-place deploys, is cheaper but riskier.",
    "whenToUse": "Use it when you need near-instant rollback and a clean cutover, for example a customer-facing API with strict uptime, a major version upgrade, or an infrastructure change you want to rehearse on production-like hardware. It suits stateless services best.",
    "whenNotToUse": "It is a poor fit when doubling capacity is too costly, when the app holds heavy local state, or when schema changes are not backward compatible. A canary release gives gradual exposure with less spare capacity, and a rolling update is fine for low-risk internal services.",
    "commonMistakes": [
      "Running a destructive schema migration so blue cannot be a valid rollback target.",
      "Flipping to green on a shallow health check that does not touch the database or dependencies.",
      "Sending 100 percent of traffic to a cold green with empty caches and pools.",
      "Letting both colors run the same scheduled jobs or queue consumers.",
      "Relying on DNS changes for the flip and forgetting client and resolver caching.",
      "Tearing down blue immediately, leaving no fast rollback."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw blue-green with a shared database. Mark what is duplicated, what is shared, and which resource makes rollback hard."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the router example with a drain step: finish in-flight requests on the old pool before marking it idle, and a deploy function that targets whichever color is idle."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: with two copies of a small web app behind a local reverse proxy config, script the flip by rewriting one upstream line and reloading, plus a health check gate."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: add a migration that drops a column, flip, then roll back. Then redo it as expand, switch, contract and show rollback works. Also test a green with a failing dependency check."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a decision record comparing blue-green, rolling and canary for one real service: capacity cost, rollback time, state handling, and your recommendation with the conditions that would change it."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How does blue-green differ from a rolling update?",
        "answer": "A rolling update replaces instances gradually, so old and new serve together and rollback means rolling again. Blue-green prepares a full second environment and cuts over at once, giving fast rollback but needing extra capacity."
      },
      {
        "question": "How do you handle the database in blue-green?",
        "answer": "Assume both versions share it, so migrations must be backward compatible: add first, switch traffic, remove later in a separate release. Destructive changes wait until the old color is retired, otherwise rollback is not real."
      },
      {
        "question": "Green passed health checks but errors spike after the flip. What now?",
        "answer": "Flip back to blue immediately, since it is still running, then investigate with captured logs and a replay against green. Afterwards improve the check to cover what it missed, such as warm-up, dependency calls or real request shapes."
      },
      {
        "question": "Why might DNS be a poor switch mechanism?",
        "answer": "Resolvers and clients cache records beyond the TTL, so some users keep hitting the old color for minutes or longer, and rollback has the same delay. A load balancer or service selector switches centrally and reliably."
      },
      {
        "question": "What state besides the database can break a cutover?",
        "answer": "Sessions stored in memory, caches, uploaded files on local disk, scheduled jobs and queue consumers. Move session and files to shared stores, and make sure jobs run on one color only."
      },
      {
        "question": "A customer cannot afford double infrastructure. What do you suggest?",
        "answer": "A canary or a rolling update with a readiness gate and a fast flag or redeploy rollback, accepting a longer mixed-version period. You trade some rollback speed for cost, so compensate with good metrics and small batches."
      }
    ],
    "relatedTopics": [
      "canary-releases",
      "zero-downtime-deployments",
      "database-migration-safety",
      "production-release-management",
      "backward-compatibility"
    ],
    "keywords": [
      "blue-green",
      "cutover",
      "rollback",
      "load balancer",
      "expand and contract",
      "zero downtime",
      "environment"
    ]
  },
  {
    "id": "canary-releases",
    "title": "Canary releases",
    "level": "beginner",
    "description": "Phase 17 (Production operations): sending a new version to a small share of traffic first to catch problems early.",
    "explanation": "A **canary release** sends a small slice of real traffic, say 1 to 5 percent, to the new version while everyone else stays on the old one. You compare the two groups on error rate, latency and business metrics. If the canary looks as good as the baseline you widen the slice in steps; if not, you send it all back. The name comes from the miners' canary: a small group meets the danger first.\n\nIt limits the **blast radius** (how many users a bad release can hurt) and it tests with real traffic, which staging cannot imitate. The price is that mixed versions run together, you need strong monitoring, and the decision needs enough data to be meaningful.\n\nMechanics: the router decides who is in the canary. For **sticky** behavior, hash a stable id (user or account) into a bucket from 0 to 99 and send buckets below the percentage to the canary, so the same user keeps the same experience and growing the percentage only adds users. Choose the unit carefully: per-request splitting can show one user two versions, per-customer suits B2B work.\n\nThe decision rule matters as much as the split. Define **before** release which signals count (error rate, p95 latency, saturation, a key business metric), the comparison (canary versus concurrent baseline, not versus last week), a **minimum sample size**, a soak time per step, and an automatic abort. Tools such as Argo Rollouts and Flagger automate this on Kubernetes, but the logic is the same.\n\n**What actually goes wrong in production:**\n- **Too little traffic to see the failure.** 1 percent of a quiet service gives a handful of requests, so zero errors means nothing. Fix: minimum request count, or canary by customer for longer.\n- **Bad cohort.** Canary users differ from baseline, such as one region. Fix: random hash buckets and compare against a concurrent control.\n- **Damage not visible in metrics.** Wrong data written but HTTP 200. Fix: business-level checks, and keep canary for writes that are reversible.",
    "analogy": "It is like canaries in a coal mine: a small group meets the danger first, so everyone else is warned.",
    "examples": [
      {
        "title": "Deterministic percentage rollout",
        "code": "const crypto = require(\"node:crypto\");\n\nfunction bucket(userId, salt) {\n  const digest = crypto.createHash(\"sha256\").update(salt + \":\" + userId).digest();\n  return digest.readUInt32BE(0) % 100;\n}\n\nfunction useCanary(userId, percent) {\n  return bucket(userId, \"release-42\") < percent;\n}\n\nconst users = Array.from({ length: 1000 }, (_, i) => \"user\" + i);\nfor (const percent of [1, 5, 25]) {\n  const inCanary = users.filter((u) => useCanary(u, percent));\n  console.log(percent + \"% ->\", inCanary.length, \"users\");\n}\nconst at5 = new Set(users.filter((u) => useCanary(u, 5)));\nconst at25 = users.filter((u) => useCanary(u, 25));\nconsole.log(\"5% users stay in 25%:\", [...at5].every((u) => at25.includes(u)));",
        "explanation": "Runs as is. A hash of the user id gives a stable bucket, so counts land near the target percentage and everyone in the 5 percent canary is still in the canary at 25 percent. Adding a salt per release reshuffles who is in the group next time.",
        "walkthrough": [
          {
            "code": "crypto.createHash(\"sha256\").update(salt + \":\" + userId).digest();",
            "explanation": "Hash the salt plus the user id. Hashing spreads similar ids evenly instead of clustering them."
          },
          {
            "code": "return digest.readUInt32BE(0) % 100;",
            "explanation": "Reduce the hash to a bucket from 0 to 99. The same user and salt always produce the same bucket."
          },
          {
            "code": "return bucket(userId, \"release-42\") < percent;",
            "explanation": "A user is in the canary when their bucket is below the current percentage. The salt names this release."
          },
          {
            "code": "for (const percent of [1, 5, 25]) {",
            "explanation": "Ramping up is just raising the number. Counts printed are close to 10, 50 and 250 out of 1000."
          },
          {
            "code": "[...at5].every((u) => at25.includes(u))",
            "explanation": "Proves the ramp is monotonic: nobody drops out of the canary when it grows, so users do not flip between versions."
          }
        ]
      },
      {
        "title": "Failure case: promote, hold or roll back (Python)",
        "code": "def decide(canary, baseline, min_requests=500, max_ratio=1.5, floor=0.005):\n    if canary[\"requests\"] < min_requests:\n        return \"hold: only %d requests, not enough data\" % canary[\"requests\"]\n    canary_rate = canary[\"errors\"] / canary[\"requests\"]\n    baseline_rate = baseline[\"errors\"] / baseline[\"requests\"]\n    if canary_rate > max(baseline_rate * max_ratio, floor):\n        return \"rollback: %.2f%% vs %.2f%%\" % (canary_rate * 100, baseline_rate * 100)\n    return \"promote: %.2f%% vs %.2f%%\" % (canary_rate * 100, baseline_rate * 100)\n\nbaseline = {\"requests\": 20000, \"errors\": 40}\nprint(decide({\"requests\": 120, \"errors\": 0}, baseline))\nprint(decide({\"requests\": 1000, \"errors\": 3}, baseline))\nprint(decide({\"requests\": 1000, \"errors\": 30}, baseline))",
        "language": "python",
        "explanation": "Runs as is. With only 120 requests the decision is hold, because zero errors proves little. A small difference passes, and a tenfold error rate triggers rollback. The floor stops tiny absolute noise from causing rollbacks when the baseline is nearly perfect."
      }
    ],
    "howItWorks": "You deploy the new version beside the old, route a small bucket-based share to it, and compare metrics against the concurrent baseline over a soak period. If checks pass and enough data exists, increase the share; otherwise abort by routing to zero.",
    "diagram": "           +--------+  95%  +------------+\nusers ---> | router |------>| stable v1  |\n           |        |   5%  +------------+\n           +---+----+------>| canary v2  |\n               |           +------------+\n         compare errors, latency\n         step: 1% -> 5% -> 25% -> 100%\n         bad signal: back to 0%",
    "whyItExists": "Staging never matches production traffic, so some bugs only appear for real users. A canary turns a full outage into a small incident that you can cancel. The alternative, an all-at-once release, is simpler but exposes everyone.",
    "whenToUse": "Use it for high-traffic or high-stakes services, changes with performance risk, and risky logic you cannot fully test beforehand. It fits especially well when you can measure health automatically and rollback is cheap.",
    "whenNotToUse": "It is weak for low-traffic services where metrics are too sparse, for changes that write irreversible data, and for incompatible schema or protocol changes because two versions must coexist. Blue-green or a flag with a scheduled cutover may be better there.",
    "commonMistakes": [
      "Judging the canary on a few requests and promoting because zero errors were seen.",
      "Comparing the canary to last week instead of to the concurrent baseline.",
      "Splitting per request so one user sees both versions in one session.",
      "Choosing success metrics after seeing the results.",
      "Letting canary and stable versions write incompatible data to a shared store.",
      "Ramping so fast that each step has no meaningful soak time."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain why hashing a user id gives a better canary than random per-request routing, and what could go wrong with each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the decision function to include p95 latency (abort if canary is more than 20 percent slower) and return a reason string for each outcome."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a tiny proxy in Node that sends a configurable percentage of requests, chosen by a cookie-hashed bucket, to two local servers and counts the status codes per version."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: run a canary at 1 percent of a low-traffic service, inject a rare failure, and show when the decision rule misses it. Then add a minimum sample size and a customer-level canary that catches it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a canary runbook: metrics and thresholds, ramp steps and soak times, owner, abort command, how to handle incompatible writes, and the report you send the customer after a rollback."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a canary release and what does it protect against?",
        "answer": "It exposes a small share of real traffic to a new version and compares it with the stable version before widening. It protects against bugs that testing missed by limiting how many users are affected and giving a clear abort path."
      },
      {
        "question": "How do you split traffic fairly and consistently?",
        "answer": "Hash a stable identifier with a per-release salt into a bucket from 0 to 99 and route buckets below the percentage to the canary. The same user stays on the same version, and raising the percentage only adds users."
      },
      {
        "question": "The canary shows no errors after ten minutes at 1 percent. Do you promote?",
        "answer": "Not on that alone. Check the request count is above the minimum sample size, the metrics cover the risky path, and enough soak time has passed. With sparse traffic, extend the window or canary by customer. Absence of evidence is weak at small samples."
      },
      {
        "question": "What metrics do you watch during a canary?",
        "answer": "Error rate, latency percentiles, saturation such as CPU and memory, and at least one business metric like checkout success. Compare to the concurrent baseline, since the system's normal level drifts through the day."
      },
      {
        "question": "How does canary differ from blue-green?",
        "answer": "Canary shifts traffic gradually and tests with real users, needing less spare capacity but tolerating mixed versions. Blue-green cuts over all at once with instant rollback and double capacity. Canary reduces blast radius; blue-green reduces rollback time."
      },
      {
        "question": "How would you canary a change that writes data?",
        "answer": "Make sure new and old versions write compatible data, limit the canary to reversible or low-risk writes, and add a data-level check, not only HTTP status. If writes are irreversible, use a shadow run or a flag with a tight audience first."
      }
    ],
    "relatedTopics": [
      "blue-green-deployments",
      "production-release-management",
      "zero-downtime-deployments",
      "slos-and-slis",
      "incident-response"
    ],
    "keywords": [
      "canary",
      "progressive delivery",
      "blast radius",
      "rollout",
      "bucket",
      "error rate",
      "soak time"
    ]
  },
  {
    "id": "incident-response",
    "title": "Incident response",
    "level": "beginner",
    "description": "Phase 17 (Production operations): a calm, structured way to detect, declare, mitigate, communicate and learn from production outages.",
    "explanation": "An **incident** is an unplanned event that is harming users or will soon do so: checkout failing, an integration silently dropping data, a customer's dashboard showing yesterday's numbers. **Incident response** is the practiced routine for handling it. For a forward deployed engineer it matters twice: you often operate systems inside a customer's environment, and the customer judges you less by whether things break than by how you behave when they do.\n\nThe single most important idea: **mitigate first, understand later**. *Mitigation* means stopping the harm by any safe, fast means: roll back a release, turn off a feature flag, fail over, add capacity, block a bad client. *Resolution* means the system is healthy again. *Root cause* is the deeper why, and it can wait until people have slept. Debugging elegantly while users are still failing is the classic mistake.\n\nThe lifecycle, with the senior details at each step:\n- **Detect**: an alert, a customer message, or a teammate noticing. Detection time is the clock that starts the pain; good monitoring shortens it.\n- **Triage and declare**: decide quickly that this is an incident and set a **severity**. Declaring costs little; failing to declare costs a lot. If unsure, declare and downgrade later.\n- **Assign roles**: an **incident commander (IC)** who coordinates and decides but does not debug; a **ops/fixer** who investigates and changes things; a **communications lead** who writes updates. In a small team one person may hold two roles, but never the IC and fixer roles together on a serious incident.\n- **Mitigate**: pick the cheapest reversible action. Rollback beats forward-fix when the change is recent and suspected, because it is known-good and fast.\n- **Communicate** on a fixed cadence (for example every 30 minutes for a high-severity incident) even when the update is 'still investigating'. Silence is read as chaos.\n- **Recover and verify**: confirm in metrics and with a real user flow, not just 'the deploy finished'. Watch for a while before closing.\n- **Review**: a blameless postmortem within days (see root-cause-analysis).\n\n**Severity** is a shared vocabulary that decides who is woken and how often you update. A common scheme: SEV1 is full outage or data loss for many users, all hands, updates every 15-30 minutes; SEV2 is a major feature broken or a large subset affected; SEV3 is degraded with a workaround, handled in business hours. Exact levels vary by company; what matters is that they are written down before the incident, and tied to user impact rather than to how stressed the engineers feel.\n\nTwo timing measurements are worth tracking: **time to detect (TTD)** and **time to mitigate (TTM)**, often reported as MTTD and MTTR (the R is ambiguous: restore, repair, resolve; say which you mean). Treat averages with suspicion, because a few long incidents dominate them. Use them to find which step is slow, not to rank people.\n\n**Working in a customer's environment** changes some details. You may not have production access, so your first job may be to get the customer's on-call person on a call with a screen share, and to agree who is allowed to change what. Know their escalation path and their change-freeze rules before the incident, and keep a contact list that works at 3 a.m. Agree up front that you will send them factual, timestamped updates, and that you will not speculate on cause in writing until you are sure.\n\n**What actually goes wrong in production**\n- **Too many cooks**: five people change things at once, the graphs become uninterpretable, and nobody knows which change helped. Fix: the IC owns a single change log and approves each production change out loud ('Ben is restarting workers now').\n- **Debugging instead of mitigating**: the team chases the cause for 90 minutes while a rollback would have taken 5. Fix: the IC asks every 10-15 minutes 'what is the fastest safe way to stop the bleeding, and why aren't we doing it?'.\n- **The alert nobody saw**: the page goes to one engineer who is asleep or whose phone is on silent. Fix: an escalation policy that pages a secondary, then a manager, after a few unacknowledged minutes, and a regular test page.\n- **Fix makes it worse**: a hasty forward-fix or a database change under load deepens the outage. Fix: prefer reversible changes, have a second person read any command that touches production data, and rehearse rollbacks before you need them.\n- **Silence and mixed messages**: the customer hears three different stories from three of your people. Fix: one communications owner, one status channel, updates on a schedule with facts (impact, what we know, what we are doing, next update time).\n- **Declared fixed too early**: the error rate dipped, the team stood down, and it returned at the next traffic peak. Fix: define recovery criteria in advance (for example error rate under a threshold for 15 minutes) and keep the incident open until they hold.",
    "analogy": "It is like a kitchen fire: one person runs the response, someone puts it out the quickest safe way, someone calls the fire brigade and tells the guests, and only when the flames are gone do you work out why the pan caught fire.",
    "examples": [
      {
        "title": "An incident timeline with roles, and time to mitigate",
        "code": "const incident = { severity: \"SEV2\", roles: {}, events: [] };\n\nfunction assign(role, person, at) {\n  incident.roles[role] = person;\n  record(\"role\", role + \" is \" + person, at);\n}\n\nfunction record(kind, text, at) {\n  incident.events.push({ kind, text, at });\n}\n\nconst start = Date.parse(\"2026-03-02T10:00:00Z\");\nrecord(\"detected\", \"Alert: checkout error rate 12 percent\", start);\nassign(\"lead\", \"Asha\", start + 60000);\nassign(\"fixer\", \"Ben\", start + 60000);\nassign(\"comms\", \"Chen\", start + 120000);\nrecord(\"hypothesis\", \"Release 2026.3 changed payment client timeout\", start + 6 * 60000);\nrecord(\"mitigated\", \"Rolled back release 2026.3\", start + 14 * 60000);\nrecord(\"resolved\", \"Error rate back under 0.5 percent for 15 min\", start + 31 * 60000);\n\nfunction minutesBetween(fromKind, toKind) {\n  const from = incident.events.find((e) => e.kind === fromKind);\n  const to = incident.events.find((e) => e.kind === toKind);\n  if (!from || !to) throw new Error(\"missing event: \" + fromKind + \" or \" + toKind);\n  return (to.at - from.at) / 60000;\n}\n\nconsole.log(\"time to mitigate:\", minutesBetween(\"detected\", \"mitigated\"), \"min\");\nconsole.log(\"time to resolve:\", minutesBetween(\"detected\", \"resolved\"), \"min\");\nfor (const e of incident.events) console.log(new Date(e.at).toISOString(), e.kind.padEnd(10), e.text);",
        "language": "javascript",
        "explanation": "Timestamped events written while the incident runs make the postmortem accurate and give you real TTD/TTM numbers. Running it prints 14 minutes to mitigate and 31 to resolve, and a readable timeline. The thrown error is the point of the helper: a missing event means the record is incomplete, which you want to know rather than silently report as zero.",
        "walkthrough": [
          {
            "code": "const incident = { severity: \"SEV2\", roles: {}, events: [] };",
            "explanation": "One object holds everything about the incident: its severity, who holds which role and an append-only list of events."
          },
          {
            "code": "function record(kind, text, at) {\n  incident.events.push({ kind, text, at });\n}",
            "explanation": "Every notable thing (detection, hypothesis, mitigation, recovery) becomes an event with a kind and a time. Real tooling timestamps automatically; here time is passed in so the demo is deterministic."
          },
          {
            "code": "assign(\"lead\", \"Asha\", start + 60000);",
            "explanation": "Assigning roles is itself recorded, so the review can see how long it took before someone was clearly in charge."
          },
          {
            "code": "record(\"mitigated\", \"Rolled back release 2026.3\", start + 14 * 60000);",
            "explanation": "Mitigation is logged separately from resolution. Here users were relieved at minute 14, long before the incident was closed at minute 31."
          },
          {
            "code": "function minutesBetween(fromKind, toKind) { ... }",
            "explanation": "Durations are computed from the events. If an event is missing it throws instead of returning a misleading number."
          }
        ]
      },
      {
        "title": "Failure case: an escalation policy when nobody answers the page",
        "code": "POLICY = [(\"primary\", 5), (\"secondary\", 10), (\"manager\", 15)]\n\n\ndef page_chain(acked_by, ack_minute):\n    log = []\n    for person, deadline in POLICY:\n        log.append(f\"t+{deadline - POLICY[0][1]:>2}m paged {person}\")\n        if person == acked_by and ack_minute <= deadline:\n            log.append(f\"t+{ack_minute:>2}m acknowledged by {person}\")\n            return log\n    log.append(\"no acknowledgement: incident stays unowned\")\n    return log\n\n\nprint(\"--- primary answers in time\")\nprint(\"\\n\".join(page_chain(\"primary\", 4)))\nprint(\"--- primary asleep, secondary answers\")\nprint(\"\\n\".join(page_chain(\"secondary\", 9)))\nprint(\"--- nobody answers\")\nprint(\"\\n\".join(page_chain(None, 99)))",
        "language": "python",
        "explanation": "Simulated, no real paging. The policy pages the primary, then the secondary after 5 minutes of silence, then a manager after 10. The third scenario shows the dangerous end state, an incident that nobody owns, which is why the last tier is a human with authority and why you rehearse the chain with test pages."
      },
      {
        "title": "A severity policy as configuration (illustrative, not executed)",
        "code": "severities:\n  SEV1:\n    meaning: outage or data loss for many users\n    page: primary, secondary, manager immediately\n    update_every_minutes: 30\n    roles_required: [commander, fixer, comms]\n  SEV2:\n    meaning: major feature broken or large subset affected\n    page: primary immediately\n    update_every_minutes: 60\n    roles_required: [commander, fixer]\n  SEV3:\n    meaning: degraded, workaround exists\n    page: none (ticket, business hours)\n    update_every_minutes: 0\n    roles_required: [fixer]",
        "language": "yaml",
        "explanation": "Syntactically valid YAML you could feed to a paging tool or keep in the runbook. The numbers are examples to show the shape: a severity decides who is paged, how often you update and which roles are mandatory. Agree the real values with the customer's operations team in advance."
      }
    ],
    "howItWorks": "An incident flows through a small state machine: **detected -> declared -> mitigating -> mitigated -> resolved -> reviewed**. The commander moves it forward and can also move it back (a mitigation that did not work returns it to 'mitigating'). Each transition is written in a shared place, usually a chat channel or doc named for the incident, so a latecomer can read the timeline instead of interrupting the fixer.\n\nThe loop inside 'mitigating' is: form a hypothesis from signals (what changed recently? which graphs moved first? which customers are affected?), pick the cheapest reversible action that would test it and help, announce it, do it, then look at the metrics to see whether it worked. A recent deploy, config change, flag flip, certificate expiry or upstream dependency failure explains the majority of incidents, so 'what changed?' is the first question. Keep a change log of everything touched during the incident.\n\nHandoff matters: long incidents outlast people. The IC hands over explicitly ('I am handing command to Dana; current state is X, next step Y'), and the new IC confirms. Rotate the fixer too, because tired people make mistakes after a few hours.",
    "diagram": "   alert / report\n        |\n   [ detect ] --> [ declare + severity ]\n                        |\n              assign: IC | fixer | comms\n                        |\n        +--> hypothesis (what changed?)\n        |               |\n        |      cheapest reversible action\n        |               |\n        |        watch the metrics\n        |               |\n        +-- no -- did it help? -- yes --> mitigated\n                                            |\n                          recovery criteria hold? (e.g. 15 min)\n                                            |\n                         resolved --> blameless review --> actions",
    "whyItExists": "Under stress people skip steps, duplicate work, forget to tell stakeholders and make risky changes. A rehearsed process replaces improvisation with habit: everyone knows who decides, how fast to update and what 'done' means.\n\nIt also protects trust. Customers forgive outages that are handled openly and quickly far more readily than ones that are slow, confusing or hidden. For an FDE the way you run an incident is part of the product you hand over.",
    "whenToUse": "Use the full process whenever real users are, or are about to be, harmed: errors, data loss or corruption, security exposure, a missed contractual deadline, a customer-visible integration failure. Scale it to severity: a SEV1 gets all three roles and a fixed update cadence; a SEV3 may just be a ticket with a short note.\n\nAlso run it for near-misses that could have been bad, such as a failing backup that was caught in time. They are cheap lessons.",
    "whenNotToUse": "Do not spin up commanders and status pages for a minor bug with a workaround, or for a planned maintenance with a known impact. That is a normal ticket or a change record, and over-declaring trains people to ignore incident channels.\n\nDo not use the incident process as a substitute for fixing recurring problems. If the same alert fires weekly, the answer is engineering work on the cause (see root-cause-analysis), not a better ritual.",
    "commonMistakes": [
      "Chasing the root cause while users are still failing, when a rollback or flag flip would restore service in minutes.",
      "No single incident commander, so several people change production at once and nobody can tell which change mattered.",
      "Letting the commander also be the main debugger, so coordination and communication stop when the investigation gets absorbing.",
      "Updating stakeholders only when there is good news; silence for an hour is worse than 'still investigating, next update at 14:30'.",
      "Closing the incident when the graph first dips instead of when pre-agreed recovery criteria have held for a set period.",
      "Skipping the postmortem or never following up on action items, so the same incident returns in a few weeks.",
      "Making risky production changes (data fixes, manual restarts of stateful services) alone and unreviewed, in the middle of the night."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain in your own words the difference between mitigation, resolution and root cause. Then classify these actions as one of the three: rolling back release 41; confirming that errors stayed under 0.5 percent for 15 minutes; discovering that a connection pool was sized for one-tenth of today's traffic."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the timeline example: add a `summary(incident)` function that prints time to detect (given an `startedAt` field you add), time to mitigate and time to resolve, and the list of roles. Make it throw a clear error if no `mitigated` event exists."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: for a small service you run (or a demo API), write a one-page incident playbook. It must include a three-level severity table, who gets paged at each level, the first five checks ('what changed in the last hour?'), the rollback command for your last deploy, and a message template for customer updates."
      },
      {
        "difficulty": "Hard",
        "prompt": "Run a game-day. In a staging copy, break something on purpose (kill the database, exhaust connections, expire a credential, push a bad config) without telling the on-call person which one. Measure time to detect, time to mitigate, and note every point of confusion: missing dashboard, unclear owner, rollback that did not work, alert that fired late. Fix at least two of the gaps."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the incident-response runbook you would hand to a customer's operations team at project handover. It must cover: severity definitions tied to user impact, role descriptions, escalation tree with phone numbers or on-call aliases, the update cadence and template, the rollback and feature-flag procedures, evidence to preserve (logs, timelines), and when and how to contact your own team."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the first goal when production is down, and what is not?",
        "answer": "Restoring service for users by the fastest safe means, usually a rollback, flag flip or failover. Finding the root cause is explicitly not the first goal; it happens afterward from the saved logs and timeline, when the pressure is off and people can think."
      },
      {
        "question": "Why separate the incident commander from the person debugging?",
        "answer": "Debugging is absorbing and narrows attention, while coordination needs a wide view: who is doing what, what changed, who needs to be told. If one person does both, communication stops and conflicting changes pile up. A separate IC keeps a change log, asks 'why not roll back?', and handles escalation."
      },
      {
        "question": "A deploy 20 minutes ago correlates with an error spike. Roll back or forward-fix?",
        "answer": "Usually roll back: it is a known-good state, quick and reversible. Forward-fix only when rollback is unsafe, for example the release included an irreversible database migration or a data format change, or when the fix is a one-line change that is already tested. Either way, announce it, make it, and verify in metrics."
      },
      {
        "question": "How do you decide severity, and what if you are unsure?",
        "answer": "By user impact and scope: how many users, how badly, is data at risk, is there a workaround. If unsure, declare the higher severity and downgrade once you know more; the cost of an over-declared incident is a bit of lost time, while an under-declared one costs trust. Severity should be defined in advance so it is not argued under stress."
      },
      {
        "question": "Scenario: you are the FDE on a customer incident and you do not have production access. What do you do?",
        "answer": "Get the customer's on-call engineer on a call, agree on roles, and guide through read-only diagnostics first (recent changes, dashboards, logs). Ask them to perform changes while you review, keep a timeline, and send factual updates to their stakeholders. Afterwards, push for better access or a safer remote-diagnostics path as an action item."
      },
      {
        "question": "How often should you communicate during an incident and what goes in an update?",
        "answer": "On a fixed cadence agreed by severity, such as every 30 minutes for the worst incidents, even if nothing changed. Each update states current impact, what is known, what is being done, and when the next update is. Avoid guessing at cause in writing; say 'we are investigating a possible link to the 14:05 release'."
      },
      {
        "question": "The error rate fell after your fix. When do you declare it resolved?",
        "answer": "When the recovery criteria defined in advance have held, such as error rate and latency back inside the SLO for a fixed period (for example 15-30 minutes) and a real end-to-end check passes. Also consider traffic: if the fix held at low traffic, watch the next peak. Then record the resolved time and schedule the review."
      },
      {
        "question": "What makes an incident process fail even when everyone has read the document?",
        "answer": "Never practicing it. Under stress people revert to habit: unclear escalation, a rollback command nobody has run, a dashboard nobody can find. The cure is regular game-days and test pages, plus short, checklist-style runbooks stored where the on-call person can find them at 3 a.m."
      }
    ],
    "relatedTopics": [
      "root-cause-analysis",
      "customer-incident-communication",
      "on-call-fundamentals",
      "runbooks",
      "production-debugging"
    ],
    "keywords": [
      "incident",
      "severity",
      "mitigation",
      "incident commander",
      "MTTR",
      "escalation",
      "on-call"
    ]
  },
  {
    "id": "root-cause-analysis",
    "title": "Root cause analysis",
    "level": "beginner",
    "description": "Phase 17 (Production operations): finding why an incident really happened, blamelessly, so the fixes prevent a repeat.",
    "explanation": "**Root cause analysis (RCA)** asks why a failure happened, going past the first obvious answer to the conditions that let it reach users. A **postmortem** (also called an incident review) is the written, blameless record of that analysis: what happened, the impact, the timeline, why, and what will change. The output that matters is not the document but the **action items** that make the next failure less likely, less harmful or faster to detect.\n\nStart with vocabulary:\n- **Trigger**: the event that set it off (a deploy, a traffic spike, an expired certificate).\n- **Contributing factors**: the conditions that let the trigger become an outage (no alert, no timeout, no rollback plan, a missing index, a risky default).\n- **Root cause**: used loosely for 'the deepest factor we can and should fix'. Beware the singular: most real incidents have several causes that all had to line up, so 'the' root cause is usually a story about a few.\n- **Detection gap** and **mitigation gap**: how long it took to notice and to stop it. Often the cheapest fixes live here.\n\n**Blameless** does not mean nobody is accountable. It means you assume people acted sensibly with the information and tools they had, and you ask what in the system made the mistake easy and the consequences large. If the answer is 'an engineer ran the wrong command', the useful questions are: why was that command available in production without a confirmation, why did it have no dry-run, why did staging not catch it. Blame makes people hide facts, and hidden facts make the next incident longer.\n\n**Techniques** and their honest limits:\n1. **Timeline first.** Build it from logs, deploy history, chat and alerts before theorising. Most wrong analyses come from guessing before the facts are laid out. Note clock differences between systems.\n2. **The 5 Whys.** Ask 'why?' repeatedly until you reach something you can change. Cheap and effective, but it follows one chain and tends to stop at whatever the facilitator already believes. Run it on each branch, not once.\n3. **Contributing-factor lists or fishbone diagrams.** Group factors by people-process, tooling, code, infrastructure and dependencies, to avoid fixating on one category.\n4. **Change analysis.** Compare the failing state to the last known-good state: deploys, config, data volume, dependency versions, traffic mix. It answers 'what is different?' quickly.\n5. **Reproduce it.** A cause you can trigger on demand is confirmed; a cause that only fits the story is a hypothesis. Say which one you have.\n\n**Good action items** are specific, owned, dated and typed: *prevent* (the failure cannot recur, such as a constraint or a test), *detect* (we would notice within minutes, such as an alert on the right symptom), *mitigate* (the impact shrinks, such as a timeout, a circuit breaker or a faster rollback). 'Be more careful' and 'add more tests' are not action items. Limit the list to a handful you will actually do, track them in the same system as other work, and review completion. A postmortem whose actions are never done is theatre.\n\nIn customer work the postmortem is also a communication artefact: a shortened, factual version often goes to the customer. Keep a clear internal version (with the full timeline and frank factor analysis) and an external version (impact, cause in plain terms, what you changed, what you ask of them). Do not name individuals externally, and do not promise fixes you have not scheduled.\n\n**What actually goes wrong in production** (of the analysis itself)\n- **Stopping at human error**: 'engineer deployed the wrong build' ends the inquiry. Fix: treat human error as the start of the investigation and ask what made it easy, then change that (confirmation step, automation, guard).\n- **Hindsight bias**: with the outcome known, the warning signs look obvious. Fix: reconstruct what the responders could see at each moment, and judge decisions on that information.\n- **A single tidy cause**: the team picks one factor, fixes it, and the incident returns via another path. Fix: list all factors that had to be true and address the ones that are cheapest to break.\n- **Action items that evaporate**: ten tasks, no owners, no dates, quietly dropped. Fix: at most a few, each with an owner and due date, reviewed in a recurring meeting; close or explicitly reject each.\n- **A wrong cause that sounds right**: the team blames the most recent deploy because it is nearby in time, when the real cause was a gradual data-growth threshold. Fix: use change analysis plus a test of the hypothesis (replay, reproduce, or look at when the signal truly began), and say how confident you are.\n- **Analysis delayed for weeks**: memory fades and chat history is lost. Fix: hold the review within a few days and capture logs and graphs (or snapshots of them) before retention deletes them.",
    "analogy": "It is like a doctor treating the illness, not only the fever: lowering the temperature (mitigation) helps now, but until you find what caused it the fever will return, and a good doctor also asks what in your habits and surroundings made you vulnerable.",
    "examples": [
      {
        "title": "Change analysis: which changes landed just before the errors began?",
        "code": "const changes = [\n  { at: \"09:40\", what: \"deploy search-api v118\" },\n  { at: \"09:58\", what: \"config: raise cache TTL\" },\n  { at: \"10:05\", what: \"deploy billing-worker v52\" },\n];\nconst errorRatePerMinute = {\n  \"09:55\": 0.2, \"10:00\": 0.3, \"10:05\": 0.2, \"10:10\": 6.5, \"10:15\": 7.1,\n};\n\nfunction toMinutes(hhmm) {\n  const [h, m] = hhmm.split(\":\").map(Number);\n  return h * 60 + m;\n}\n\nfunction onset(series, threshold) {\n  const hit = Object.entries(series).find(([, rate]) => rate >= threshold);\n  return hit ? hit[0] : null;\n}\n\nfunction suspects(changeList, onsetTime, windowMinutes) {\n  if (onsetTime === null) throw new Error(\"no onset found: nothing crossed the threshold\");\n  const end = toMinutes(onsetTime);\n  return changeList.filter((c) => {\n    const gap = end - toMinutes(c.at);\n    return gap >= 0 && gap <= windowMinutes;\n  });\n}\n\nconst started = onset(errorRatePerMinute, 5);\nconsole.log(\"errors crossed threshold at\", started);\nconsole.log(\"changes within 30 min before:\", suspects(changes, started, 30));\nconsole.log(\"changes within 8 min before:\", suspects(changes, started, 8));\ntry {\n  suspects(changes, onset(errorRatePerMinute, 50), 30);\n} catch (err) {\n  console.log(\"handled:\", err.message);\n}",
        "language": "javascript",
        "explanation": "A simple version of 'what is different?': find when the error rate first crossed a threshold, then list the changes within a window before it. Notice that a wide window returns three suspects and a narrow one returns one: correlation narrows the list, it does not prove a cause, so you still test the hypothesis. The last call shows the failure case, an alert that never crossed the threshold, handled by an explicit error instead of a wrong empty answer.",
        "walkthrough": [
          {
            "code": "const changes = [ { at: \"09:40\", what: \"deploy search-api v118\" }, ... ];",
            "explanation": "Gather every change (deploys, config edits, flag flips, data loads) with times. A complete change list is the raw material of change analysis."
          },
          {
            "code": "function onset(series, threshold) { ... }",
            "explanation": "Find when the symptom really began, not when someone noticed it. The first crossing of the threshold is the best estimate in this data."
          },
          {
            "code": "const gap = end - toMinutes(c.at);\nreturn gap >= 0 && gap <= windowMinutes;",
            "explanation": "A change can only be a trigger if it happened before the onset and not too long before. The window is a judgement you state explicitly."
          },
          {
            "code": "if (onsetTime === null) throw new Error(...)",
            "explanation": "If nothing crossed the threshold you have no onset. Failing loudly beats returning an empty list that reads as 'no suspicious changes'."
          },
          {
            "code": "console.log(\"changes within 8 min before:\", suspects(changes, started, 8));",
            "explanation": "Narrowing the window gives one candidate, billing-worker v52. That is a hypothesis to confirm by reproducing or by checking that service's logs, not a verdict."
          }
        ]
      },
      {
        "title": "Failure case: a postmortem linter that rejects blame and vague actions",
        "code": "BLAME_WORDS = (\"human error\", \"typo\", \"careless\", \"forgot\", \"mistake by\", \"should have\")\n\n\ndef lint_postmortem(pm):\n    problems = []\n    if len(pm[\"contributing_factors\"]) < 2:\n        problems.append(\"only one contributing factor listed; real incidents rarely have one\")\n    for factor in pm[\"contributing_factors\"]:\n        if any(word in factor.lower() for word in BLAME_WORDS):\n            problems.append(\"stops at a person, not a system: \" + factor)\n    for item in pm[\"actions\"]:\n        if not item.get(\"owner\") or not item.get(\"due\"):\n            problems.append(\"action has no owner or due date: \" + item[\"text\"])\n        if item.get(\"type\") not in (\"prevent\", \"detect\", \"mitigate\"):\n            problems.append(\"action has no type: \" + item[\"text\"])\n    return problems\n\n\nweak = {\n    \"contributing_factors\": [\"Human error: engineer forgot the index\"],\n    \"actions\": [{\"text\": \"Be more careful\"}],\n}\nstrong = {\n    \"contributing_factors\": [\n        \"Migration added a query with no index\",\n        \"Staging data is 1000x smaller than production\",\n        \"No alert on p95 latency of the orders endpoint\",\n    ],\n    \"actions\": [\n        {\"text\": \"Run EXPLAIN in CI on new queries\", \"owner\": \"Ben\", \"due\": \"2026-04-01\", \"type\": \"prevent\"},\n        {\"text\": \"Alert on orders p95 over 800 ms\", \"owner\": \"Chen\", \"due\": \"2026-03-20\", \"type\": \"detect\"},\n    ],\n}\nfor name, pm in ((\"weak\", weak), (\"strong\", strong)):\n    found = lint_postmortem(pm)\n    print(name, \"->\", \"ok\" if not found else str(len(found)) + \" problems\")\n    for p in found:\n        print(\"  -\", p)",
        "language": "python",
        "explanation": "A small checker that teams can run in CI over postmortem files. The weak example stops at a person, lists one factor and has an unowned, untyped action; the strong one passes. It cannot judge quality, only catch the common structural failures, which is still worth automating. Run it with python3; no dependencies."
      },
      {
        "title": "Finding the onset in the data (SQL, illustrative against your own table)",
        "code": "SELECT date_trunc('minute', created_at) AS minute,\n       count(*) FILTER (WHERE status >= 500) AS errors,\n       count(*) AS requests,\n       round(100.0 * count(*) FILTER (WHERE status >= 500) / count(*), 2) AS error_pct\nFROM request_log\nWHERE created_at >= timestamp '2026-03-02 09:30'\n  AND created_at <  timestamp '2026-03-02 10:30'\nGROUP BY 1\nORDER BY 1;",
        "language": "sql",
        "explanation": "Not runnable here: it assumes a PostgreSQL table named request_log with created_at and status columns (adapt the names and function for your database). It gives the per-minute error percentage, which pins down the true start of the incident for the timeline, independent of when the alert fired or someone noticed."
      }
    ],
    "howItWorks": "A good RCA proceeds in layers. **Collect**: preserve logs, metrics screenshots, deploy and config history, chat transcripts and customer reports. **Reconstruct**: write the timeline from those sources, marking when each fact became known to responders. **Analyse**: for each step where the system diverged from expected behaviour, ask why it happened and why nothing stopped or detected it; keep a list of contributing factors. **Decide**: choose a few actions that break the most factors for the least effort, each typed as prevent, detect or mitigate. **Share and follow up**: publish, review the actions on a schedule, and record completion.\n\nThink of each incident as a hole passing through several layers of defence: design, review, tests, staging, rollout, alerting, rollback. Customers were hurt because the hole lined up through all of them. The review's job is to find which layers had holes and which of those are cheapest to plug. This is why 'add a test' is often weaker than 'add a canary plus an alert plus a rollback button': several cheap layers beat one perfect one.\n\nFor long-running or recurring problems, use the same structure but include a quantified impact (users, requests, money, minutes against the SLO) so that fixing it can be prioritised honestly against feature work.",
    "diagram": "  incident closed\n        |\n  [ collect evidence ]  logs, graphs, deploys, chat\n        |\n  [ build timeline ]    facts only, UTC, who knew what\n        |\n  [ analyse ] ----------------------------+\n     |  why did it happen?                |\n     |  why did nothing stop it?          | repeat per branch\n     |  why did we not notice sooner?     |\n     +------------------------------------+\n        |\n  [ contributing factors ]\n        |\n  [ actions: prevent | detect | mitigate ]\n        |        owner + due date\n  [ publish ] --> [ review actions ] --> done or rejected",
    "whyItExists": "Fixing only the symptom means the same failure returns, usually at a worse moment. Systems fail in patterns; the learning is in the pattern, and it is lost if nobody writes it down.\n\nDone blamelessly it also builds the culture that makes systems safer: people report near-misses and mistakes early because the result is a better system, not a punishment. Customers see that you learn rather than just apologise.",
    "whenToUse": "After any significant incident (customer impact above a severity you define), any near-miss that could have been serious, any data loss or security event, and any problem that recurs. Scale the depth to the impact: a short written review for a moderate incident, a full facilitated session for a major one.\n\nAlso use it prospectively: a pre-mortem ('imagine this launch failed, why?') is the same skill applied before the incident.",
    "whenNotToUse": "Do not hold a long review for every brief blip or a known, accepted limitation; the cost of the meeting can exceed the cost of the problem. A short note in the ticket is enough.\n\nDo not use a postmortem for performance reviews or to assign fault; it destroys candour. And do not stretch the 5 Whys to a fixed count: stop when you reach something actionable, which may be at three or at seven.",
    "commonMistakes": [
      "Stopping at 'human error' (a typo, a wrong click) instead of asking what made it easy and why nothing caught it.",
      "Naming one root cause when several factors all had to line up, then fixing only that one.",
      "Writing action items with no owner, no date, or no type, such as 'be more careful', which are never done.",
      "Treating a correlation (a deploy near the start of the spike) as proven cause without trying to reproduce or find the mechanism.",
      "Blaming individuals in the document, so people stop reporting problems and the next incident is discovered later.",
      "Waiting weeks to run the review, by which time log retention and memory have erased the evidence.",
      "Publishing the internal postmortem to the customer unedited, with internal names, speculation and unscheduled promises."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take a public postmortem from a well-known outage and list its trigger, at least three contributing factors, the detection gap and the mitigation gap. Then say which factor you would fix first and why."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the postmortem linter: reject documents that have no timeline, no impact number, or an action list with more than seven items. Add one passing and two failing sample documents and print the result of each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: invent a realistic incident for a small order-processing service (for example duplicate shipments after a queue retry change). Write the one-page postmortem: summary, user impact in numbers, timeline in UTC, contributing factors grouped by category, and three typed action items with owners and dates."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break your own explanation on purpose. In a test environment, trigger a failure whose obvious cause is wrong (for example latency caused by garbage-collection pauses that started after a data-size threshold, while a harmless deploy happened nearby). Give a teammate only the graphs and the change list, and see whether they blame the deploy. Record which evidence separated the true cause from the coincidence and what you would add to your process (reproduction, comparison with last known good, a second reviewer)."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the postmortem template and facilitation guide your team would adopt. It must cover required sections, the blameless ground rules, how to run the review meeting in 60 minutes, how to choose and track action items, how long to wait before holding it, and how to produce the shortened customer-facing version."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does blameless mean, and does it mean nobody is accountable?",
        "answer": "It means the review assumes people acted reasonably with what they knew and asks how the system made the failure possible. Accountability still exists: owners are named for actions, and repeated negligence is a management matter, but it is handled outside the postmortem so people stay honest inside it."
      },
      {
        "question": "Explain the 5 Whys and where it falls short.",
        "answer": "You ask why repeatedly, each answer becoming the next question, until you reach a cause you can fix. It is quick and forces depth, but it follows one chain, depends on the facilitator's assumptions and can stop at a person. Use it per branch alongside a timeline and a list of contributing factors."
      },
      {
        "question": "An incident has ten possible fixes. How do you choose which action items to commit to?",
        "answer": "Prioritise by how many contributing factors a fix breaks, how cheap it is, and how likely the failure is to recur. Prefer cheap layered fixes in detection and mitigation (an alert, a timeout, a rollback) over a single large rewrite. Commit to a few with owners and dates, and explicitly reject or defer the rest in writing."
      },
      {
        "question": "Scenario: the postmortem concludes 'engineer ran the wrong migration'. What do you do?",
        "answer": "Treat it as the start, not the end. Ask why the migration could run against production without review or a dry-run, why staging did not show the problem, why there was no quick rollback, and why alerts did not fire sooner. The action items should change the system, such as an approval step, a migration linter or a restore drill."
      },
      {
        "question": "How can you tell a confirmed root cause from a plausible story?",
        "answer": "Confirmed causes have evidence beyond timing: you can reproduce the failure, the mechanism is visible in logs or traces, and removing the cause removes the symptom. If you only have correlation, label it as a hypothesis with a confidence level and add monitoring that would confirm it next time."
      },
      {
        "question": "How is a customer-facing postmortem different from the internal one?",
        "answer": "It is shorter and factual: impact and duration, cause in plain language, what was done and what will change with dates. It leaves out individual names, speculation and internal debate, and it does not promise anything not already scheduled. The internal one keeps the full timeline and frank analysis."
      },
      {
        "question": "The same incident has happened three times with postmortems each time. What is going wrong?",
        "answer": "Probably the actions were not completed, were too vague, or addressed symptoms only. Review the previous action items: which were done, which did not work, which were dropped. Then escalate the work as reliability priority with an owner and show the cost in SLO or customer impact terms."
      },
      {
        "question": "How soon should you hold the review, and what should you preserve first?",
        "answer": "Within a few days, while memory is fresh and before log retention deletes evidence. Preserve logs and metrics for the window, deploy and config history, chat transcripts, customer reports and any heap or thread dumps. Do it during the incident if possible, as part of closing it."
      }
    ],
    "relatedTopics": [
      "incident-response",
      "production-debugging",
      "runbooks",
      "slos-and-slis",
      "customer-incident-communication"
    ],
    "keywords": [
      "RCA",
      "postmortem",
      "5 Whys",
      "blameless",
      "contributing factors",
      "change analysis",
      "action items"
    ]
  },
  {
    "id": "slos-and-slis",
    "title": "SLOs and SLIs",
    "level": "beginner",
    "description": "Phase 17 (Production operations): defining service quality as measurable indicators, targets and error budgets that guide engineering decisions.",
    "explanation": "Reliability is easy to argue about and hard to measure unless you define it. Three terms give you a shared language:\n- **SLI (service level indicator)**: a measurement of something users feel, expressed as a ratio of good events to valid events. Example: 'requests that returned a non-error response in under 400 ms, divided by all valid requests'.\n- **SLO (service level objective)**: the target for an SLI over a time window. Example: 99.9 percent of requests good, over a rolling 30 days.\n- **SLA (service level agreement)**: a contract with the customer that states what happens (credits, penalties) if you miss a level. It is normally looser than the internal SLO so you have room to act before you owe money.\n\nThe **error budget** is 100 percent minus the SLO: the unreliability you are allowed. A 99.9 percent monthly SLO allows 0.1 percent bad events; in a 30-day window that is about 43 minutes of full outage, or 1,000 failed requests per million. The budget turns a vague argument ('is it reliable enough to ship?') into a decision rule: with budget left, ship features and take reasonable risks; when it is spent, slow down and invest in reliability. Both sides agree to the rule before the argument starts.\n\n**Choosing good SLIs.** Measure what a user would complain about, as close to the user as practical (at the load balancer, a synthetic probe or the client) rather than server internals. Common categories: **availability** (did it work?), **latency** (was it fast enough? use a percentile or a threshold, never the average, because the average hides the slow tail), **correctness or freshness** (was the answer right, was the data recent enough?), and for pipelines **throughput or completeness**. CPU, memory and queue depth are useful for diagnosis but they are not SLIs: a server can sit at 90 percent CPU with happy users, and at 5 percent CPU while returning errors.\n\n**Choosing targets.** Start from what users and the business need, not from the number of nines. Each extra nine costs far more: 99.99 percent leaves about 4 minutes of full outage per 30 days, which usually requires redundancy across zones, automated failover and a deployment process that does not fail. Your SLO also cannot exceed the reliability of the dependencies you rely on. Begin with a measured current baseline, set a target slightly above what customers actually need, and revisit it quarterly. 100 percent is never the right target: it is infinitely expensive and leaves no room to change anything.\n\n**Alerting on the budget.** Alerting on every error is noisy and alerting on the monthly total is too late. The usual approach is **burn rate**: how fast you are consuming the budget relative to an even spend. A burn rate of 1 uses exactly the whole budget over the window; a burn rate of 14.4 sustained for an hour would burn about 2 percent of a 30-day budget (this figure is commonly used in public SRE guidance). Practitioners page on a high burn rate over both a long and a short window (the short window confirms it is still happening and lets the alert clear quickly) and file tickets for slow burns.\n\n**For forward deployed engineers.** You often define and report SLOs together with the customer. Agree the SLI definition in writing: what counts as a valid event, where it is measured, what is excluded (planned maintenance, the customer's own bad requests). Expose a dashboard they can read, and review it in a regular service review. For AI solutions, add quality SLIs such as the share of answers passing an automated check, but be honest that these are harder to define and noisier than availability.\n\n**What actually goes wrong in production**\n- **Measuring the wrong thing**: availability computed from server health checks stays 100 percent while the login page returns 500 to everyone behind a broken proxy. Fix: measure from the edge or with synthetic end-to-end probes of real user journeys.\n- **Averages hiding pain**: average latency looks fine while 5 percent of users wait 12 seconds. Fix: use percentiles or a threshold ratio, and look at the tail.\n- **Low traffic noise**: at night 3 requests fail out of 20 and the SLI reads 85 percent, paging someone for nothing. Fix: require a minimum event count, use longer windows, or add synthetic traffic.\n- **Unreachable or ignored targets**: a 99.99 percent SLO is missed every month and everyone shrugs; or a comfortable SLO is never reviewed. Fix: set an achievable target, and attach a real policy for what happens when the budget is spent.\n- **Dependencies and the customer's own errors**: bad client requests (4xx) are counted as your failures, or an upstream provider's outage burns your budget. Fix: define valid events explicitly, exclude client errors, and track dependency failures separately so you can ask the vendor for their SLO.\n- **Gaming the number**: retries hide failures, or health endpoints are excluded until the SLI looks green. Fix: measure the first attempt as the user experiences it, and review the definition whenever it changes.",
    "analogy": "The SLI is your speedometer, the SLO is the speed limit you promise yourself, the error budget is how much you can exceed it before it really costs you, and the SLA is the ticket you get from the police: external and with a penalty.",
    "examples": [
      {
        "title": "Compute an SLI, the error budget spent and the downtime allowed",
        "code": "function budgetReport({ slo, windowDays, total, failed }) {\n  if (total === 0) throw new Error(\"no traffic in window: SLI is undefined\");\n  const sli = (total - failed) / total;\n  const allowedFailures = (1 - slo) * total;\n  const spent = failed / allowedFailures;\n  const allowedMinutes = (1 - slo) * windowDays * 24 * 60;\n  return {\n    sli: (sli * 100).toFixed(3) + \"%\",\n    allowedFailures: Math.floor(allowedFailures),\n    budgetSpent: (spent * 100).toFixed(0) + \"%\",\n    meetsSlo: sli >= slo,\n    fullOutageMinutesAllowed: allowedMinutes.toFixed(1),\n  };\n}\n\nconsole.log(budgetReport({ slo: 0.999, windowDays: 30, total: 1000000, failed: 800 }));\nconsole.log(budgetReport({ slo: 0.999, windowDays: 30, total: 1000000, failed: 1400 }));\nconsole.log(budgetReport({ slo: 0.9999, windowDays: 30, total: 1000000, failed: 80 }));\ntry {\n  budgetReport({ slo: 0.999, windowDays: 30, total: 0, failed: 0 });\n} catch (err) {\n  console.log(\"handled:\", err.message);\n}",
        "language": "javascript",
        "explanation": "Run with node. The first call is healthy (80 percent of the budget spent). The second overspent it, so by the policy you would pause risky releases. The third shows a stricter 99.99 percent target allows only about 4.3 minutes of full outage per 30 days. The zero-traffic call is the failure case: the SLI is undefined, not 100 percent, and the function says so.",
        "walkthrough": [
          {
            "code": "if (total === 0) throw new Error(\"no traffic in window: SLI is undefined\");",
            "explanation": "Guard first: dividing by zero would give NaN, and reporting 100 percent for no traffic would be a lie. Decide explicitly what 'no data' means."
          },
          {
            "code": "const sli = (total - failed) / total;",
            "explanation": "The SLI is the fraction of good events out of valid events, here requests that did not fail."
          },
          {
            "code": "const allowedFailures = (1 - slo) * total;",
            "explanation": "The error budget in events: 0.1 percent of one million requests is 1,000 allowed failures for a 99.9 percent SLO."
          },
          {
            "code": "const spent = failed / allowedFailures;",
            "explanation": "Budget spent as a fraction. Under 1 means you are inside the SLO; over 1 means you broke it and the release policy kicks in."
          },
          {
            "code": "const allowedMinutes = (1 - slo) * windowDays * 24 * 60;",
            "explanation": "The same budget as time, for conversations with non-engineers: 43.2 minutes of total outage per 30 days at 99.9 percent."
          }
        ]
      },
      {
        "title": "Failure case: multi-window burn-rate paging that survives low traffic",
        "code": "SLO = 0.999\nBUDGET_RATE = 1 - SLO\n\n\ndef burn_rate(total, failed):\n    if total < 100:\n        return None\n    return (failed / total) / BUDGET_RATE\n\n\ndef should_page(long_window, short_window, threshold=14.4):\n    long_rate = burn_rate(*long_window)\n    short_rate = burn_rate(*short_window)\n    if long_rate is None or short_rate is None:\n        return \"no decision: too little traffic\"\n    if long_rate >= threshold and short_rate >= threshold:\n        return \"PAGE: burning budget at %.1fx\" % short_rate\n    if long_rate >= threshold:\n        return \"no page: already recovering (short window %.1fx)\" % short_rate\n    return \"ok: %.1fx\" % long_rate\n\n\nprint(should_page((100000, 1800), (8000, 150)))\nprint(should_page((100000, 1800), (8000, 4)))\nprint(should_page((100000, 120), (8000, 9)))\nprint(should_page((40, 40), (3, 3)))",
        "language": "python",
        "explanation": "Run with python3. A burn rate is the observed error ratio divided by the budget ratio. The decision pages only when both a long and a short window burn fast, so the second case does not page because the problem has already ended. The last case has too little traffic to judge, so it declines to decide rather than page on three failures. The 14.4 threshold is the commonly cited value for a 1-hour window against a 30-day budget; tune it to your own SLO and window."
      },
      {
        "title": "Defining the SLI as a query (PromQL style, illustrative, not executed)",
        "code": "sum(rate(http_requests_total{job=\"api\", code!~\"4..\"}[5m]))\n  -\nsum(rate(http_requests_total{job=\"api\", code=~\"5..\"}[5m]))\n\n/\n\nsum(rate(http_requests_total{job=\"api\", code!~\"4..\"}[5m]))",
        "language": "text",
        "explanation": "A sketch of an availability SLI from a Prometheus-style counter: valid requests are everything except client errors (4xx), bad requests are 5xx, and the ratio is good over valid. Operator precedence is shown loosely; in a real recording rule wrap each side in parentheses and match the metric and label names your system exposes. The point is the definition: what is valid, what is bad, and where it is measured."
      }
    ],
    "howItWorks": "The pipeline has four parts. **Instrument**: emit counters or logs for good and total events at the point closest to users. **Aggregate**: compute the SLI as a ratio over a window, typically a rolling 28 or 30 days for the SLO and shorter windows (5 minutes to a few hours) for alerting. **Compare**: subtract from the SLO to get budget remaining, and divide recent error rate by the budget rate to get burn rate. **Act**: alert on fast burn, ticket on slow burn, and apply the agreed policy when the budget is exhausted (freeze risky releases, prioritise reliability work).\n\nWindows matter. A **rolling window** forgets old failures gradually and is the most common for dashboards; a **calendar window** (per month, per quarter) matches contracts and resets cleanly but can encourage risky changes right after the reset. Percentile latency SLIs are best expressed as a threshold ratio ('share of requests under 400 ms'), because ratios of good events can be summed across instances and windows, whereas percentiles cannot.\n\nThe policy is the part people skip. Write down, with product and customer, what happens at 50 percent spent, at 100 percent, and for a one-off catastrophic incident that consumed the budget in an hour. Without a policy an SLO is a dashboard, not a decision tool.",
    "diagram": "  users --> [ edge / probe ] --> good + total counters\n                                      |\n                       SLI = good / valid  (per window)\n                                      |\n          +---------------------------+------------------+\n          |                                              |\n   30-day rolling SLO  (e.g. 99.9%)            short windows (5m, 1h)\n          |                                              |\n   budget remaining                              burn rate = error% / budget%\n          |                                              |\n   policy: ship or fix                    fast burn -> page\n                                          slow burn -> ticket",
    "whyItExists": "Without numbers reliability is opinion. Product wants features, operations wants stability, and each side argues from anecdotes. An SLO gives both a shared yardstick and the error budget a way to trade reliability against velocity without a fight.\n\nIt also focuses alerting on user pain instead of machine symptoms, which cuts noise, and gives customers an honest, measurable promise instead of the vague 'highly available'.",
    "whenToUse": "Use SLIs and SLOs for every user-facing service and every integration where the customer depends on timeliness or correctness, and share the dashboard with them. They are most valuable once you have real users and enough traffic to measure, and when you must justify spending on reliability or slowing down releases.\n\nFor handover to a customer's team, ship SLO definitions, dashboards and burn-rate alerts as part of the deliverable so they can operate what you built.",
    "whenNotToUse": "Do not set SLOs for a prototype or an internal tool with a handful of users, where traffic is too small for a ratio to mean anything; use a simple uptime check and talk to the users.\n\nDo not target 100 percent, adopt an SLA before you know what you can sustain, or measure signals users do not feel (CPU, queue depth) as if they were SLIs. Use those for diagnosis and capacity planning instead.",
    "commonMistakes": [
      "Measuring server internals (CPU, memory, health-check status) instead of what a user experiences at the edge.",
      "Reporting average latency, which hides the slow tail, instead of a percentile or a share-under-threshold ratio.",
      "Choosing 99.99 percent because it sounds professional, when neither the users nor the dependencies justify the cost.",
      "Counting client errors (4xx) as your failures, or excluding failures from the SLI so it always looks green.",
      "Paging on every error or on the monthly total, instead of alerting on burn rate over two windows.",
      "Setting an SLO with no policy for what happens when the budget is spent, so it never changes a decision.",
      "Treating no-traffic periods as 100 percent or 0 percent without deciding explicitly what an empty window means."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For a file-upload API, write one availability SLI and one latency SLI in the form 'good events divided by valid events', stating what counts as valid. Then write an SLO for each and explain, in two sentences, how an SLA with the customer should differ."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the burn-rate script: given a list of per-5-minute (total, failed) samples, compute the SLI over the last hour and the last 5 minutes, and print which of three states applies (page, ticket for slow burn, ok). Include a case with zero requests."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: choose a small HTTP service you control. Add counters for total and failed requests (4xx excluded), expose them, compute the 30-day style SLI from a log or a CSV of samples, and produce a one-line status ('99.94 percent, 58 percent of budget spent, burn 0.8x')."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose. Simulate three failure modes against your SLI: health checks stay green while a real endpoint returns 500, a 3 a.m. low-traffic window with 3 failed requests out of 20, and a retry storm that hides failures behind retries. Show how each distorts the SLI and change the definition or alerting until each is handled correctly."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page SLO document for a service you would hand to a customer. Include: user journeys covered, SLI definitions with the measurement point and exclusions, targets and windows, the error-budget policy (what changes at 50 and 100 percent spent), alert thresholds with burn rates, review cadence, and who owns changes to the document."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between an SLI, an SLO and an SLA?",
        "answer": "The SLI is the measurement (good events over valid events), the SLO is the internal target for it over a window, and the SLA is the external contract that defines consequences such as credits if a level is missed. The SLA is normally looser than the SLO so you can react before you owe the customer anything."
      },
      {
        "question": "What is an error budget and how do you use it?",
        "answer": "It is 100 percent minus the SLO: the amount of unreliability allowed in the window. If budget remains you can ship and take risks; if it is exhausted you slow releases and invest in reliability. Its value is that product and engineering agreed the rule in advance, so the decision is not an argument."
      },
      {
        "question": "Why not use average latency as an SLI?",
        "answer": "Averages hide the tail: a small share of very slow requests barely moves the mean but ruins those users' experience. Use a percentile or, better for aggregation, the fraction of requests below a latency threshold, and consider looking at several percentiles."
      },
      {
        "question": "How would you pick an SLO target for a new service?",
        "answer": "Start from user needs and the measured baseline, not the number of nines. Check what the dependencies can support, since you cannot be more reliable than them without redundancy. Set a target slightly above what users need, run it for a quarter, then adjust, and attach a budget policy."
      },
      {
        "question": "What is burn rate and why alert on it?",
        "answer": "Burn rate is the observed error rate divided by the budget rate; 1 means you will spend exactly the budget over the window. Alerting on it pages for fast, serious burns and ticketing for slow ones. Using both a long and a short window avoids paging on blips and clears the alert soon after recovery."
      },
      {
        "question": "Scenario: your dashboard shows 100 percent availability but customers say the app is broken. What do you check?",
        "answer": "Where the SLI is measured and what it counts. Likely the check hits a health endpoint or the server, not the full user journey, or failures upstream at a proxy or CDN are not in the data. Add edge-level or synthetic end-to-end measurement, and compare against the customer's own timestamps."
      },
      {
        "question": "How do you set up an SLO with a customer who has never used one?",
        "answer": "Pick two or three user journeys they care about, agree in writing what counts as a good and a valid event, where it is measured, and what is excluded (maintenance, their own bad requests). Start with a modest target based on a measured baseline, show them the dashboard, and review it monthly. Keep the SLA separate and looser."
      },
      {
        "question": "What can go wrong with a 99.99 percent SLO?",
        "answer": "It allows about four minutes of full outage per 30 days, so a single bad deploy or dependency blip can consume it, forcing multi-zone redundancy, automated failover and very safe releases. If the business does not need it, you pay a lot for little value and teams ignore a target they constantly miss. Choose the lowest target users will not notice."
      }
    ],
    "relatedTopics": [
      "availability-and-reliability",
      "incident-response",
      "canary-releases",
      "disaster-recovery",
      "root-cause-analysis"
    ],
    "keywords": [
      "SLO",
      "SLI",
      "SLA",
      "error budget",
      "burn rate",
      "availability",
      "latency percentile"
    ]
  },
  {
    "id": "availability-and-reliability",
    "title": "Availability and reliability",
    "level": "beginner",
    "description": "Phase 17 (Production operations): keeping a system up and behaving correctly, even when parts fail.",
    "explanation": "**Availability** is the share of time the system can serve requests, usually written as a percentage ('three nines' is 99.9%). **Reliability** is how consistently it does the *right* thing: a system that answers every request with wrong data is available but not reliable. Parts always fail (disks, networks, deploys, third-party APIs), so the goal is not 'never fail' but 'keep working anyway and recover fast'.\n\n**The math you must know.** Dependencies called in series multiply: if your app, database and payment provider are each 99.9%, 99.9% and 99.5%, the whole chain is about 99.3%, roughly 5 hours of downtime a month. Redundancy in parallel helps: two independent copies at 99.9% give about 99.9999% for that layer. The catch is 'independent': two copies on one host, one zone or one shared config are not independent.\n\n**The toolbox:**\n- **Redundancy** across instances and zones, behind a load balancer with **health checks**, so a dead node is removed automatically.\n- **Timeouts** on every outbound call.\n- **Retries with exponential backoff and jitter**, only for errors worth retrying and only on **idempotent** operations (safe to repeat).\n- **Circuit breakers**: after N failures, fail fast for a cooldown.\n- **Graceful degradation**: serve cached results instead of an error page.\n\n**What actually goes wrong in production:**\n1. **Retry storm.** A dependency slows down, every client retries three times, load triples and it never recovers. Fix: backoff with jitter, a retry budget and a circuit breaker.\n2. **Missing timeout.** A third-party API hangs instead of failing; your worker pool fills and your whole app looks down. Fix: explicit connect and read timeouts, plus a fallback path.\n3. **Hidden single point of failure.** Two app servers, but one database, one DNS provider or one expired certificate. Fix: list every dependency, ask 'what if this vanishes?', and test by turning it off.",
    "analogy": "It is like a hospital with a backup generator and a rule that nobody waits forever at a locked door: one failure should not shut everything off, and a stuck request gets a clear answer instead of a silent hang.",
    "examples": [
      {
        "title": "Availability math: chains multiply, replicas help",
        "language": "javascript",
        "code": "const serial = (...parts) => parts.reduce((total, part) => total * part, 1);\nconst parallel = (...replicas) => 1 - replicas.reduce((down, r) => down * (1 - r), 1);\n\nconst monthMinutes = 30 * 24 * 60;\nconst downtime = (availability) => ((1 - availability) * monthMinutes).toFixed(1);\n\nconst app = 0.999;\nconst database = 0.999;\nconst payments = 0.995;\n\nconst chain = serial(app, database, payments);\nconsole.log(\"chain\", (chain * 100).toFixed(3) + \"%\", downtime(chain), \"min/month\");\n\nconst twoApps = parallel(app, app);\nconst redundant = serial(twoApps, database, payments);\nconsole.log(\"2 app copies\", (redundant * 100).toFixed(3) + \"%\", downtime(redundant), \"min/month\");",
        "explanation": "9%. 5% payment provider is the ceiling, so fix the weakest hard dependency first.",
        "walkthrough": [
          {
            "code": "const serial = (...parts) => parts.reduce((total, part) => total * part, 1);",
            "explanation": "Components that must all work multiply their availabilities, so the result is always worse than the weakest part."
          },
          {
            "code": "const parallel = (...replicas) => 1 - replicas.reduce((down, r) => down * (1 - r), 1);",
            "explanation": "Redundant copies fail together only if every copy is down: multiply the failure probabilities, then subtract from 1."
          },
          {
            "code": "const downtime = (availability) => ((1 - availability) * monthMinutes).toFixed(1);",
            "explanation": "Convert a percentage into minutes per 30-day month, which is what customers actually feel."
          },
          {
            "code": "const redundant = serial(twoApps, database, payments);",
            "explanation": "Replicating only the app layer gains about 40 minutes a month; the database and payments are now the bottleneck."
          }
        ]
      },
      {
        "title": "Circuit breaker: fail fast, then probe again (failure handling)",
        "language": "javascript",
        "code": "class CircuitBreaker {\n  constructor(call, { threshold = 3, cooldownMs = 1000, now = Date.now } = {}) {\n    Object.assign(this, { call, threshold, cooldownMs, now, failures: 0, openedAt: null });\n  }\n  async run() {\n    if (this.openedAt !== null) {\n      if (this.now() - this.openedAt < this.cooldownMs) throw new Error(\"circuit open: failing fast\");\n      this.openedAt = null;\n    }\n    try {\n      const result = await this.call();\n      this.failures = 0;\n      return result;\n    } catch (error) {\n      this.failures += 1;\n      if (this.failures >= this.threshold) this.openedAt = this.now();\n      throw error;\n    }\n  }\n}\n(async () => {\n  let clock = 0, healthy = false, realCalls = 0;\n  const api = async () => { realCalls += 1; if (!healthy) throw new Error(\"upstream 503\"); return \"ok\"; };\n  const breaker = new CircuitBreaker(api, { now: () => clock });\n  for (let i = 0; i < 6; i++) await breaker.run().catch((e) => console.log(i, e.message));\n  console.log(\"real calls while down:\", realCalls);\n  clock = 1500;\n  healthy = true;\n  console.log(\"after cooldown:\", await breaker.run());\n})();",
        "explanation": "While the upstream is down, only 3 real calls are made; the rest fail instantly without loading the struggling service. After the cooldown the next call is let through, succeeds and closes the circuit."
      }
    ],
    "howItWorks": "A breaker is a small state machine with three states: **closed** (calls flow, failures are counted), **open** (calls fail immediately until a cooldown ends) and **half-open** (one trial call decides whether to close or reopen). It sits next to a timeout and a bounded retry policy: the timeout limits how long one call can hurt, retries cover brief blips, the breaker covers sustained outages, and a fallback (cache, default, queue for later) decides what the user sees.",
    "whyItExists": "Distributed systems have many parts, and the odds that at least one is broken at any moment approach 100%. Without deliberate design, a small failure cascades into a full outage.",
    "whenToUse": "Apply timeouts, bounded retries and health checks to every production integration by default. Add circuit breakers and fallbacks for dependencies you do not control, such as customer ERPs and third-party APIs, and invest in multi-zone redundancy where an outage costs more than the extra infrastructure.",
    "whenNotToUse": "Do not build multi-region active-active for an internal tool that can tolerate an hour of downtime; a backup and a runbook is cheaper and simpler. Do not retry non-idempotent writes blindly (double charges), and do not add a breaker where a clear error and a manual retry are fine.",
    "commonMistakes": [
      "Retrying immediately and without limit, which turns a brief slowdown into a retry storm; use exponential backoff, jitter and a cap.",
      "Having no timeout on outbound calls, so one hung dependency exhausts all workers.",
      "Counting redundancy that is not independent: two instances in one zone, or two services sharing one database.",
      "Retrying non-idempotent operations such as 'create payment' without an idempotency key.",
      "Health checks that only test 'process is running' instead of 'can reach the database', or that are so deep one flaky dependency takes every instance out of rotation."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain in your own words the difference between availability and reliability."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the availability math example into a function that takes a list of layers, each with a replica count and per-replica availability, and prints the end-to-end number and monthly downtime. Show how much each layer's improvement moves the total."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: wrap a fake customer-ERP client with a timeout, retry with jittered backoff and the circuit breaker, plus a fallback that returns the last cached value."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: build a local service that fails 100% of the time, then 50%, then responds in 10 seconds. Compare the load it receives with naive retries versus backoff plus breaker."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page reliability note for a system you built: dependency graph, each dependency's timeout and fallback, the target availability and what staff do when each is down."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between availability and reliability?",
        "answer": "Availability is whether the system responds; reliability is whether it responds correctly and consistently over time. A service returning stale or wrong data is available but unreliable."
      },
      {
        "question": "Why do retries sometimes make an outage worse?",
        "answer": "When a dependency is overloaded, each client retrying multiplies the load and prevents recovery. Mitigate with exponential backoff and jitter so retries spread out, a retry budget, a circuit breaker to stop calling, and by retrying only transient errors on idempotent operations."
      },
      {
        "question": "Your app depends on three services at 99.9% each. What availability can you promise?",
        "answer": "If all three are hard dependencies, the product of their availabilities is worse than any one of them, roughly 2 hours of downtime a month before counting your own code."
      },
      {
        "question": "How does a circuit breaker work and when is it a bad idea?",
        "answer": "It counts failures, opens after a threshold so calls fail fast, then lets a trial call through after a cooldown. It is a bad idea when thresholds are tuned badly (flapping on a few errors), when there is no fallback so failing fast just means errors anyway, or around calls that are rare enough that the state never carries meaning."
      },
      {
        "question": "A customer wants 'five nines'. What do you do?",
        "answer": "Ask what an hour of downtime costs them and which hours matter; five nines is about 5 minutes a year and usually needs multi-region, automated failover and mature operations. Propose a target that matches the business impact, show the cost of each tier, and agree an error budget and an incident process in writing."
      },
      {
        "question": "How would you find single points of failure in a system you just inherited?",
        "answer": "Draw the request path and list every dependency including DNS, certificates, secrets, the database, queues and third-party APIs. For each, ask what happens if it is slow or gone, then verify with a controlled test in staging, such as stopping the database or blocking the API."
      }
    ],
    "relatedTopics": [
      "slos-and-slis",
      "incident-response",
      "disaster-recovery",
      "zero-downtime-deployments",
      "production-debugging"
    ],
    "keywords": [
      "availability",
      "reliability",
      "nines",
      "circuit breaker",
      "retry backoff",
      "timeout",
      "redundancy",
      "graceful degradation"
    ]
  },
  {
    "id": "disaster-recovery",
    "title": "Disaster recovery",
    "level": "beginner",
    "description": "Phase 17 (Production operations): the plan and practice for bringing a system back after a major failure.",
    "explanation": "**Disaster recovery (DR)** is how you get a system and its data back after a large failure: a lost region, a deleted database, ransomware, a bad migration, or an operator mistake. Unlike high availability, which rides through small failures automatically, DR assumes the primary is gone.\n\nTwo numbers drive every DR plan, chosen by the business:\n- **RPO** (recovery point objective): how much data you can lose, measured as time. RPO of 15 minutes means the newest data you can recover is at most 15 minutes old.\n- **RTO** (recovery time objective): how long you can be down before the damage becomes unacceptable.\nShorter RPO and RTO cost sharply more. Your real numbers are what the last drill measured.\n\n**Strategies, from cheap to expensive** (names are common, details vary by cloud):\n- **Backup and restore**: copies stored elsewhere; recovery takes hours; RPO equals backup interval.\n- **Pilot light**: data replicated continuously, minimal infrastructure kept off or tiny, scaled up on disaster.\n- **Warm standby**: a scaled-down running copy elsewhere.\n- **Active-active**: several regions serve traffic; near-zero RTO but the hardest to build (data conflicts, cost, testing).\n\n**What actually goes wrong in production:**\n1. **Replication lag loses acknowledged writes.** With asynchronous replication the replica is behind; promoting it silently drops the last seconds of data that clients were told succeeded. Fix: know the lag, and use synchronous replication where loss is unacceptable.\n2. **Backups die with the primary.** Backups live in the same account or region, or an attacker with admin access deletes them too. Fix: copies in another account and region, versioned, with separate credentials.\n3. **The plan only exists in one person's head.** The runbook needs access the on-call person lacks, or the restore takes three times the RTO. Fix: a written runbook and a game day that actually fails over and times it.",
    "analogy": "It is like a fire drill for a building: the exit map is useless unless everyone has actually walked the route and timed how long it takes.",
    "examples": [
      {
        "title": "Check a recovery against RPO and RTO",
        "language": "javascript",
        "code": "const minutes = (iso) => new Date(iso).getTime() / 60000;\n\nfunction assessDisaster({ backups, disasterAt, restoreMinutes, rpoMinutes, rtoMinutes }) {\n  const usable = backups.filter((b) => minutes(b) <= minutes(disasterAt));\n  if (usable.length === 0) return { verdict: \"no backup before the disaster\" };\n  const latest = Math.max(...usable.map(minutes));\n  const dataLossMinutes = minutes(disasterAt) - latest;\n  return {\n    dataLossMinutes,\n    restoreMinutes,\n    meetsRpo: dataLossMinutes <= rpoMinutes,\n    meetsRto: restoreMinutes <= rtoMinutes,\n  };\n}\n\nconsole.log(assessDisaster({\n  backups: [\"2026-03-01T00:00Z\", \"2026-03-01T01:00Z\", \"2026-03-01T02:00Z\"],\n  disasterAt: \"2026-03-01T02:50Z\",\n  restoreMinutes: 95,\n  rpoMinutes: 15,\n  rtoMinutes: 60,\n}));",
        "explanation": "The newest backup before the disaster was 50 minutes old, so with a 15-minute RPO you would lose too much data, and a 95-minute restore misses a 60-minute RTO. Running this against real backup timestamps and measured restore times turns the objectives into pass or fail.",
        "walkthrough": [
          {
            "code": "const minutes = (iso) => new Date(iso).getTime() / 60000;",
            "explanation": "Convert ISO timestamps to minutes so they can be subtracted."
          },
          {
            "code": "const usable = backups.filter((b) => minutes(b) <= minutes(disasterAt));",
            "explanation": "Only backups taken before the disaster count; one taken after could already contain the damage or not exist."
          },
          {
            "code": "const latest = Math.max(...usable.map(minutes));",
            "explanation": "The newest usable backup defines the recovery point."
          },
          {
            "code": "meetsRpo: dataLossMinutes <= rpoMinutes,\n    meetsRto: restoreMinutes <= rtoMinutes,",
            "explanation": "Compare both numbers to the promise."
          }
        ]
      },
      {
        "title": "Failover drill: asynchronous replication loses acknowledged writes (failure case)",
        "language": "javascript",
        "code": "function promote(primaryLog, replicaApplied) {\n  const lost = primaryLog.slice(replicaApplied.length);\n  return { newPrimary: [...replicaApplied], lost };\n}\n\nfunction failover({ primaryLog, replicaApplied, acknowledgedToClients }) {\n  const { newPrimary, lost } = promote(primaryLog, replicaApplied);\n  const acknowledgedButLost = lost.filter((id) => acknowledgedToClients.has(id));\n  if (acknowledgedButLost.length) {\n    console.log(\"DATA LOSS, clients were told these succeeded:\", acknowledgedButLost);\n  }\n  return newPrimary;\n}\n\nconst primaryLog = [\"order-1\", \"order-2\", \"order-3\", \"order-4\", \"order-5\"];\nconst replicaApplied = [\"order-1\", \"order-2\", \"order-3\"];\nconst acknowledged = new Set(primaryLog);\n\nconst after = failover({ primaryLog, replicaApplied, acknowledgedToClients: acknowledged });\nconsole.log(\"new primary has:\", after.length, \"of\", primaryLog.length, \"orders\");\nconsole.log(\"fix: reconcile with upstream sources, or use synchronous replication for this data\");",
        "explanation": "The replica had applied only 3 of 5 orders when it was promoted. Orders 4 and 5 were acknowledged to customers and are now gone, which is a worse failure than downtime because nobody is alerted."
      }
    ],
    "howItWorks": "A DR program runs on a loop: classify systems by business impact, set RPO and RTO per tier, choose a strategy that meets them, implement replication and backups across a failure boundary (another zone, region or account), write the runbook, then **rehearse**. During a real event the flow is: detect and declare, freeze writes if needed, restore or promote, verify with smoke tests and data checks, switch traffic (DNS, load balancer), communicate, then plan fail-back.",
    "whyItExists": "Some failures wipe out the primary and its in-place redundancy at once, and for many businesses that means lost orders, legal exposure or a closed shop. DR exists to turn an unbounded disaster into a known cost in lost data and downtime.",
    "whenToUse": "Every production system with data the customer cares about needs at least a tested backup-and-restore plan with stated RPO and RTO. Move to warm standby or multi-region only where the cost of downtime exceeds the cost of the standby, for example customer-facing transactions or regulated workloads.",
    "whenNotToUse": "Do not pay for active-active across regions for batch reports or internal tools that can be rebuilt from source data overnight; a documented restore is enough. Do not write a plan nobody will rehearse.",
    "commonMistakes": [
      "Setting RPO and RTO in engineering without asking the business what downtime and data loss actually cost.",
      "Keeping backups in the same account and region as production, so one incident or one compromised admin destroys both.",
      "Never testing the restore or the failover, then discovering missing permissions, expired keys or a 12-hour restore during the real event.",
      "Forgetting the non-data pieces: DNS, certificates, secrets, identity provider, and infrastructure definitions needed to rebuild.",
      "Treating replication as backup: a replica faithfully copies a dropped table or ransomware encryption within seconds."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Define RPO and RTO and give the values you would pick for three systems: a payments database, an internal wiki and an analytics dashboard."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the RPO/RTO checker to read a list of drills (backup times, measured restore minutes) and report the worst case over the last quarter instead of a single event."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: for a small app with a Postgres database, set up a nightly dump copied to a second storage location with a different credential, and script a restore into a fresh database that records the time taken."
      },
      {
        "difficulty": "Hard",
        "prompt": "Run a game day: delete the staging database, restore from backup with only the runbook, and have someone who did not write it perform the steps. Record every gap and the measured RTO."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a DR runbook of about one page: scope and tiers, RPO/RTO per tier, who declares a disaster, numbered recovery steps, verification checks, fail-back steps, customer communication and the date of the last drill."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between RPO and RTO?",
        "answer": "RPO is the maximum acceptable data loss expressed in time, which depends on how often data is copied. RTO is the maximum acceptable downtime, which depends on how fast you can restore and switch over."
      },
      {
        "question": "How is disaster recovery different from high availability?",
        "answer": "HA uses redundancy to ride through common failures such as a node or a zone with no human action. DR covers rare, large failures such as a region loss, data corruption or deletion, usually involving a deliberate recovery process."
      },
      {
        "question": "Your replica is promoted after the primary dies. What can go wrong with the data?",
        "answer": "With asynchronous replication the replica may be missing the last acknowledged writes, so promotion silently loses them, and the old primary may later come back with writes that conflict. I would measure replication lag, decide acceptable loss per dataset, use synchronous replication where loss is unacceptable, fence the old primary, and reconcile from upstream systems."
      },
      {
        "question": "A customer says 'we back up every night, we are covered'. What questions do you ask?",
        "answer": "Where are the backups stored and who can delete them? Has a restore ever been done, how long did it take and was the data verified? What is the real RPO of nightly backups (up to 24 hours) versus what the business needs? Do we also have infrastructure definitions, secrets and DNS access to rebuild the environment?"
      },
      {
        "question": "How would you choose between backup-and-restore and a warm standby?",
        "answer": "Compare the cost of the standby against the cost of downtime at the required RTO. If the business tolerates hours of recovery, backup and restore is far cheaper and simpler."
      },
      {
        "question": "How do you make sure a DR plan still works six months later?",
        "answer": "Rehearse on a schedule, with a person who did not write the runbook, and treat the measured RTO and data gap as the real numbers. Keep infrastructure as code so the environment can be rebuilt, alert on stale or failing backups, and update the runbook after every drill and after significant architecture changes."
      }
    ],
    "relatedTopics": [
      "backup-verification",
      "availability-and-reliability",
      "runbooks",
      "incident-response",
      "slos-and-slis"
    ],
    "keywords": [
      "disaster recovery",
      "RPO",
      "RTO",
      "failover",
      "replication lag",
      "pilot light",
      "warm standby",
      "game day"
    ]
  },
  {
    "id": "backup-verification",
    "title": "Backup verification",
    "level": "beginner",
    "description": "Phase 17 (Production operations): proving that backups can really be restored before you need them.",
    "explanation": "A backup you have never restored is a hope, not a backup. **Backup verification** is the routine that proves a backup is present, recent, intact and *usable*, by restoring it somewhere safe and checking the result.\n\n**Verify in layers**, from cheap to thorough:\n1. **Presence and freshness**: the file or snapshot exists and is newer than the RPO allows.\n2. **Size and checksum**: not suspiciously small, and the stored checksum still matches (detects truncation and bit rot).\n3. **Restore test**: restore into a separate, disposable environment on a schedule.\n4. **Content checks**: engine integrity check, row counts within an expected range, newest record present, a few known business queries returning plausible results.\n5. **Application smoke test**: point a copy of the app at the restored data and exercise a login and a key workflow.\n\n**Protecting the backups themselves.** Follow the common 3-2-1 idea: at least three copies, on two kinds of storage, one off-site. Store them in a separate account or region with separate credentials, use versioning or write-once (immutable) retention so ransomware or a mistaken delete cannot erase history, and encrypt them while keeping the keys recoverable independently of the thing being backed up.\n\n**What actually goes wrong in production:**\n1. **Silent failure.** The job started failing months ago (full disk, expired credential) and nobody noticed. Fix: alert on 'no successful backup in X hours', not only on errors, since a job that never runs raises no error.\n2. **Backup is complete but unusable.** The dump omits a schema, was taken without a consistent snapshot (a database copied file by file while running), or needs an encryption key that lived on the lost server. Fix: restore tests with content checks.\n3. **Restore is too slow.** It works but takes 14 hours against a 4-hour RTO because the data grew. Fix: time every restore test and compare it to the RTO.",
    "analogy": "It is like testing a spare tire before the road trip: finding out it is flat on the side of the highway is much too late.",
    "examples": [
      {
        "title": "Restore a backup and compare it with the source",
        "language": "python",
        "code": "import hashlib\nimport sqlite3\n\nsource = sqlite3.connect(\":memory:\")\nsource.execute(\"CREATE TABLE orders (id INTEGER PRIMARY KEY, total REAL)\")\nsource.executemany(\"INSERT INTO orders (total) VALUES (?)\", [(10.0,), (25.5,), (99.9,)])\nsource.commit()\n\nbackup = sqlite3.connect(\"backup.db\")\nsource.backup(backup)\nbackup.close()\n\nrestored = sqlite3.connect(\"backup.db\")\n\n\ndef fingerprint(conn):\n    rows = conn.execute(\"SELECT id, total FROM orders ORDER BY id\").fetchall()\n    return len(rows), rows[-1][0], hashlib.sha256(repr(rows).encode()).hexdigest()[:12]\n\n\nprint(\"integrity:\", restored.execute(\"PRAGMA integrity_check\").fetchone()[0])\nprint(\"source  :\", fingerprint(source))\nprint(\"restored:\", fingerprint(restored))\nprint(\"verified:\", fingerprint(source) == fingerprint(restored))",
        "explanation": "Uses only the Python standard library: SQLite's backup API takes a consistent copy, then the restored file is opened as a new database and compared by integrity check, row count, latest id and a content hash. With a real database the same shape applies: restore to a scratch instance, then run the same checks against it.",
        "walkthrough": [
          {
            "code": "source.backup(backup)",
            "explanation": "SQLite's online backup API copies a consistent snapshot even if writers are active, unlike copying the file by hand."
          },
          {
            "code": "restored = sqlite3.connect(\"backup.db\")",
            "explanation": "Open the backup as a fresh database."
          },
          {
            "code": "restored.execute(\"PRAGMA integrity_check\")",
            "explanation": "The engine's own structural check catches corruption inside the file."
          },
          {
            "code": "print(\"verified:\", fingerprint(source) == fingerprint(restored))",
            "explanation": "One boolean for a scheduler to turn into a pass or a page."
          }
        ]
      },
      {
        "title": "Detect stale, truncated and missing backups (failure case)",
        "language": "python",
        "code": "import hashlib\nimport os\nimport time\nMAX_AGE_SECONDS = 24 * 3600\ndef sha256_of(path):\n    digest = hashlib.sha256()\n    with open(path, \"rb\") as handle:\n        for chunk in iter(lambda: handle.read(8192), b\"\"):\n            digest.update(chunk)\n    return digest.hexdigest()\ndef check_backup(path, expected_sha256, min_bytes):\n    problems = []\n    if not os.path.exists(path):\n        return [\"backup file missing\"]\n    if time.time() - os.path.getmtime(path) > MAX_AGE_SECONDS:\n        problems.append(\"backup is stale\")\n    if os.path.getsize(path) < min_bytes:\n        problems.append(\"backup is suspiciously small\")\n    if sha256_of(path) != expected_sha256:\n        problems.append(\"checksum mismatch: corrupt or truncated\")\n    return problems or [\"ok\"]\nwith open(\"nightly.dump\", \"wb\") as handle:\n    handle.write(b\"x\" * 5000)\ngood = sha256_of(\"nightly.dump\")\nprint(\"healthy  :\", check_backup(\"nightly.dump\", good, 1000))\nwith open(\"nightly.dump\", \"wb\") as handle:\n    handle.write(b\"x\" * 40)\nos.utime(\"nightly.dump\", (time.time() - 3 * 86400,) * 2)\nprint(\"truncated:\", check_backup(\"nightly.dump\", good, 1000))\nprint(\"missing  :\", check_backup(\"gone.dump\", good, 1000))",
        "explanation": "A healthy file passes. The truncated, three-day-old file trips three checks at once, and a missing file is reported rather than crashing the job."
      }
    ],
    "howItWorks": "A verification pipeline runs after each backup or on a schedule: (1) the backup job writes the artifact and records metadata (time, size, checksum) in a separate place; (2) a verifier checks freshness, size and checksum; (3) a restore job spins up a disposable environment from the artifact, runs integrity and business checks, records restore duration and tears the environment down; (4) results go to monitoring with an alert on any failure *or on absence of a result*. The restore duration trend feeds back into the RTO conversation.",
    "whyItExists": "Backups fail quietly, and the only moment their quality matters is the worst moment of the year. Verification moves the discovery of a broken backup from the disaster to a quiet Tuesday.",
    "whenToUse": "Any system with data you cannot recreate needs automated freshness and checksum checks plus a periodic real restore test, and a manual restore before any handover or major migration. Test frequency should follow how much the data changes and how bad losing it would be.",
    "whenNotToUse": "Do not run full production-size restore tests every hour for a small, easily rebuilt cache; a daily freshness check is enough. Do not verify by restoring over production, and do not treat verification as a substitute for a DR plan, since it only proves the data, not the whole recovery.",
    "commonMistakes": [
      "Alerting only on job errors, so a job that silently stops running never pages anyone.",
      "Checking that the backup file exists and is non-empty, but never opening or restoring it.",
      "Keeping backups, and the credentials that delete them, in the same account as production.",
      "Restoring the test copy into production or sharing production secrets with the test environment.",
      "Losing the encryption key together with the server, which makes every backup unreadable."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List the five verification layers in order from cheapest to most thorough, and say which kinds of failure each one catches that the previous layers miss."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the SQLite example to back up a database with two tables, restore it, and compare a per-table row count and hash."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: for a Postgres or MySQL database in Docker, write a script that dumps it, restores the dump into a second throwaway container, runs three business queries on both and prints pass or fail with the restore duration."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: truncate a backup, flip a byte, delete the newest one, expire the credential and stop the cron job. For each, show which check alerts and how long until a human knows."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page backup and restore README: what is backed up, where copies live, retention, who owns verification, the restore commands, expected restore time, the checks that define success and how to read the alert."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why is 'the backup job succeeded' not enough?",
        "answer": "It only shows that a process ran, not that the data is complete, consistent or restorable. Backups can be empty, truncated, taken inconsistently, encrypted with a lost key or missing a schema."
      },
      {
        "question": "What would you check after restoring a database backup?",
        "answer": "The engine integrity check, row counts against an expected range, presence of the newest records, a hash or aggregate on key tables, a few real business queries, and an application smoke test against the restored copy. I would also record how long the restore took."
      },
      {
        "question": "How do you alert on a backup that never runs?",
        "answer": "Alert on the absence of success: monitor 'time since last verified-good backup' against the RPO and page when it exceeds it. Error-based alerts cannot fire if the scheduler itself is dead, so a dead-man's-switch style heartbeat is the safer pattern."
      },
      {
        "question": "How would you protect backups from ransomware or an admin mistake?",
        "answer": "Store copies in a separate account or region with separate credentials, enable versioning or immutable retention, restrict delete permissions, and keep at least one copy offline or write-once. Then test a restore from that protected copy, because protection you never exercised may block your own recovery."
      },
      {
        "question": "A nightly restore test now takes 9 hours and your RTO is 4. What do you do?",
        "answer": "Treat it as a finding, not a surprise: the system can no longer meet its promise. Options are faster storage, snapshot-based or incremental restore, a warm replica, reducing data size by archiving, or renegotiating the RTO with the business."
      },
      {
        "question": "You are handing a system to a customer. What do you leave about backups?",
        "answer": "A documented, scheduled verification job with its alert routed to a named owner, the restore runbook, a recorded restore test performed with the customer team, retention and where copies and keys live. The handover is incomplete if the customer cannot restore without me."
      }
    ],
    "relatedTopics": [
      "disaster-recovery",
      "runbooks",
      "production-handover",
      "availability-and-reliability",
      "long-term-maintenance"
    ],
    "keywords": [
      "backup verification",
      "restore test",
      "checksum",
      "3-2-1 rule",
      "immutable backups",
      "integrity check",
      "RPO",
      "dead-man's switch"
    ]
  },
  {
    "id": "performance-optimization",
    "title": "Performance optimization",
    "level": "beginner",
    "description": "Phase 17 (Production operations): finding and fixing the real bottleneck in a slow production system.",
    "explanation": "Performance work is a loop: **measure, find the bottleneck, change one thing, measure again**. Guessing is the main failure mode, because the slow part is rarely where intuition says. Two ideas to keep straight: **latency** is how long one request takes, and **throughput** is how many requests per second the system handles. Fixes for one can hurt the other.\n\n**Use percentiles, not averages.** p50 is the median, p95 and p99 are the latency that 5% and 1% of requests exceed. The average hides the slow tail: in the first example one slow request in a hundred leaves p50 near 22 ms while the mean is more than double and p99 is 900 ms. Real users hit the tail, and a page that makes ten backend calls feels the slowest of ten.\n\n**Find the bottleneck systematically.** Break a slow request into stages (network, app, database, external calls) with traces or timers. Then look at the usual suspects:\n- **Database**: missing index, full table scan, **N+1 queries** (one query for a list plus one per item), huge result sets, lock contention.\n- **Too many network calls** or chatty APIs; serial calls that could be parallel or batched.\n- **Heavy work inside the request**: image processing, report generation, big JSON serialization. Move it to a background job.\n- **No caching**, or a cache with bad hit rates.\n- **Resource limits**: connection pool exhausted, CPU saturated, memory pressure causing garbage-collection pauses or swapping.\n\n**Fixes and their costs.** Add an index (faster reads, slower writes, more storage). Batch or join to kill N+1. Cache (fast, but now you own invalidation and stale data). Paginate and limit. Do work asynchronously (faster response, but results arrive later and failure handling gets harder). Scale out (works only if the bottleneck is scalable; adding app servers will not fix a saturated database). Always prefer the change that removes work over the change that spreads it.\n\n**What actually goes wrong in production:**\n1. **Works in dev, melts with real data.** A query fast on 1,000 rows scans millions in production, or an N+1 loop that cost 3 queries now costs 3,000. Fix: test on realistic volumes and check query plans (`EXPLAIN`).\n2. **Cache stampede.** A hot cache entry expires and hundreds of requests recompute it at once, knocking over the database. Fix: staggered expiry, request coalescing so one caller recomputes, and serving slightly stale data while refreshing.\n3. **Optimizing the wrong thing.** A week spent shaving a function that is 2% of request time. Fix: profile first and agree a target such as 'p95 under 500 ms' so you know when to stop.",
    "analogy": "It is like fixing a slow commute: time each leg of the trip, find the one bad intersection, and fix that instead of buying a faster car.",
    "examples": [
      {
        "title": "Why averages lie: percentiles of a latency sample",
        "language": "javascript",
        "code": "function percentile(values, p) {\n  const sorted = [...values].sort((a, b) => a - b);\n  const rank = Math.ceil((p / 100) * sorted.length);\n  return sorted[Math.max(0, rank - 1)];\n}\n\nconst latenciesMs = Array.from({ length: 100 }, (_, i) => (i < 97 ? 20 + (i % 5) : 900));\nconst mean = latenciesMs.reduce((a, b) => a + b, 0) / latenciesMs.length;\n\nconsole.log(\"mean\", mean.toFixed(1));\nconsole.log(\"p50\", percentile(latenciesMs, 50));\nconsole.log(\"p95\", percentile(latenciesMs, 95));\nconsole.log(\"p99\", percentile(latenciesMs, 99));",
        "explanation": "97 requests take 20 to 24 ms and 3 take 900 ms. The mean (48 ms) describes nobody, p50 and p95 look healthy, and only p99 exposes the slow tail.",
        "walkthrough": [
          {
            "code": "const sorted = [...values].sort((a, b) => a - b);",
            "explanation": "Copy before sorting so the caller's array is not changed, and sort numerically; the default sort is alphabetical."
          },
          {
            "code": "const rank = Math.ceil((p / 100) * sorted.length);",
            "explanation": "Nearest-rank method: the p-th percentile is the value at that position in the sorted list."
          },
          {
            "code": "return sorted[Math.max(0, rank - 1)];",
            "explanation": "Convert the 1-based rank to an array index, guarding against p of 0."
          },
          {
            "code": "console.log(\"p95\", percentile(latenciesMs, 95));",
            "explanation": "p95 still looks fine here, which is why you also look at p99 and at the maximum before declaring victory."
          }
        ]
      },
      {
        "title": "N+1 queries: count the round trips (failure case)",
        "language": "javascript",
        "code": "function makeDb() {\n  const users = new Map([[1, \"Asha\"], [2, \"Ben\"], [3, \"Chen\"]]);\n  const orders = [{ id: 10, userId: 1 }, { id: 11, userId: 2 }, { id: 12, userId: 1 }, { id: 13, userId: 3 }];\n  const db = {\n    queries: 0,\n    getUser(id) { db.queries += 1; return users.get(id); },\n    getUsers(ids) { db.queries += 1; return new Map(ids.map((id) => [id, users.get(id)])); },\n    listOrders() { db.queries += 1; return orders; },\n  };\n  return db;\n}\n\nfunction slow(db) {\n  return db.listOrders().map((order) => ({ id: order.id, user: db.getUser(order.userId) }));\n}\n\nfunction fast(db) {\n  const orders = db.listOrders();\n  const byId = db.getUsers([...new Set(orders.map((o) => o.userId))]);\n  return orders.map((order) => ({ id: order.id, user: byId.get(order.userId) }));\n}\n\nfor (const [name, fn] of [[\"N+1\", slow], [\"batched\", fast]]) {\n  const db = makeDb();\n  const result = fn(db);\n  console.log(name, \"queries:\", db.queries, \"rows:\", result.length, JSON.stringify(result[2]));\n}",
        "explanation": "A fake database counts queries. The slow version asks for each order's user separately (1 + 4 queries for 4 orders, growing with data); the batched version fetches the distinct users once (2 queries total)."
      }
    ],
    "howItWorks": "Start with a user-visible goal (for example p95 under 500 ms for the search page). Instrument the path with timers, logs or distributed traces to see where time goes per stage.",
    "whyItExists": "Slow systems lose users and breach the agreements customers care about, and they get expensive when the fix is 'more servers'. Disciplined measurement exists because intuition about bottlenecks is often wrong, and blind optimization adds complexity without gain.",
    "whenToUse": "Optimize when measurements show a user-visible target is missed, when load tests or growth projections show you will miss it soon, or when cost per request is driven by one hot path. Work on the biggest measured slice first.",
    "whenNotToUse": "Do not tune code that is not on the critical path or already meets its target; the added caching and complexity cost more than they save. Do not scale out to hide a bad query, and do not optimize before correctness and observability exist, since you could not tell whether you helped.",
    "commonMistakes": [
      "Optimizing from intuition instead of profiling or tracing the actual request.",
      "Judging by averages and missing the p95 and p99 latency that real users experience.",
      "Testing with tiny datasets or a single repeated request, so indexes, N+1 loops and cache misses never show up.",
      "Changing several things at once, so nobody knows which change helped or hurt.",
      "Adding a cache without an invalidation plan, producing stale data and stampedes."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain why p99 matters more than the mean for a page that makes ten backend calls,."
      },
      {
        "difficulty": "Medium",
        "prompt": "Change the percentile example to read latencies from a log file of one number per line and print p50, p95, p99 and max; add a check that fails when p95 exceeds a target you pass in."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a small API with a list endpoint that has an N+1 problem against SQLite. Time it with 10, 1,000 and 10,000 rows, fix it with a join, and report the before and after numbers."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: add a cache with a short TTL in front of a slow query, hit it with concurrent requests when the entry expires, and observe the stampede. Then add request coalescing or stale-while-revalidate and compare database load."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page performance investigation record: the target, how you measured, the breakdown by stage, the chosen change and why, before and after percentiles, and the alert or test that now guards it."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why look at p95 and p99 instead of the average?",
        "answer": "The average blends fast and slow requests into a number that describes none of them and hides the tail users actually complain about. Percentiles show how bad the slow requests are, and with many calls per page the chance of hitting a slow one is high."
      },
      {
        "question": "What is an N+1 query and how do you fix it?",
        "answer": "It is fetching a list with one query and then running one extra query per item, so query count grows with data. Fix it by fetching related data in bulk: a join, an IN query or batching, or eager loading in an ORM."
      },
      {
        "question": "An endpoint is slow in production but fast locally. How do you investigate?",
        "answer": "First get data: traces or timers by stage and the slowest query plans from production. Then compare data volume, indexes, network distance and concurrency with local."
      },
      {
        "question": "When is caching the wrong fix?",
        "answer": "When the data must be fresh or personalized, when the hit rate would be low, or when the underlying query or N+1 is simply bad and should be fixed instead. A cache also adds invalidation bugs and stampede risk."
      },
      {
        "question": "The customer says 'the system is slow'. What do you ask and do?",
        "answer": "Ask which screen or API, since when, for whom, how slow (seconds), and what changed recently. Then check dashboards for latency percentiles, error rate and saturation to see whether it is real and where."
      },
      {
        "question": "Would you just add more servers to fix a latency problem?",
        "answer": "Only if measurement shows the app tier is saturated and scales horizontally. If the database, a lock or a third-party call is the bottleneck, more servers add load without helping and cost more."
      }
    ],
    "relatedTopics": [
      "resource-utilization",
      "production-debugging",
      "slos-and-slis",
      "non-functional-requirements",
      "cloud-cost-management"
    ],
    "keywords": [
      "latency percentiles",
      "p99",
      "N+1 queries",
      "profiling",
      "caching",
      "bottleneck",
      "throughput",
      "cache stampede"
    ]
  },
  {
    "id": "resource-utilization",
    "title": "Resource utilization",
    "level": "beginner",
    "description": "Phase 17 (Production operations): read CPU, memory, disk and network signals to size systems, find leaks and act before users notice.",
    "explanation": "**Resource utilization** is how much of a finite resource (CPU time, memory, disk space, network bandwidth, connections, file handles) your system is consuming. **Saturation** is the work that is waiting because the resource is full, such as a run queue or a connection-pool wait list. Check both, plus errors, for every resource (the USE method).\n\nWhy averages mislead: a service at 50% average CPU can sit at 100% for seconds at a time, and those seconds are when requests time out. Look at **percentiles (p95/p99) and peaks**, not means, and check container limits as well as host numbers: a container can hit its own cap while the host looks idle.\n\nEach resource fails differently:\n- **CPU**: high usage slows everything gradually; a container CPU limit causes throttling, seen as latency with no obvious cause.\n- **Memory**: near the limit is fine if it is cache; a floor that keeps rising is a **leak**, and the process is eventually killed (out-of-memory, OOM).\n- **Disk**: running out is a cliff, not a slope. Also watch **inodes** (file count limits) and IOPS.\n- **Network and connections**: exhausted pools, ports and file descriptors look like random timeouts.\n\nTwo jobs: **capacity planning** (measure at peak, keep headroom so a spike or failover fits, extrapolate the trend) and **early warning** (alert on trend or time-to-full, such as \"disk fills in 6 hours\", not only a fixed threshold).\n\n**What actually goes wrong in production**\n- **Slow memory leak**: memory looks fine for days, then the process is OOM-killed at 3am. Fix: track the floor (minimum per window after garbage collection), alert on its slope, and schedule restarts as a stopgap.\n- **Disk full from logs**: a debug flag or retry storm writes gigabytes. Fix: log rotation and size caps, alert on time-to-full, and keep the data volume separate from the log volume.\n- **Autoscaling hides the problem**: CPU is high, autoscaling adds nodes, the bill grows, and the real cause (an N+1 query or a hot loop) stays. Fix: profile before adding capacity.",
    "analogy": "Like the gauges on a car dashboard: fuel and temperature tell you about trouble well before the engine stops, but only if you read the trend and not one glance.",
    "examples": [
      {
        "title": "Summarize samples: average hides the spike, p95 shows it",
        "language": "javascript",
        "code": "const samples = [\n  { cpu: 35, mem: 52, disk: 61 },\n  { cpu: 48, mem: 55, disk: 61 },\n  { cpu: 92, mem: 58, disk: 62 },\n  { cpu: 41, mem: 60, disk: 62 },\n  { cpu: 97, mem: 63, disk: 63 },\n  { cpu: 44, mem: 66, disk: 63 },\n];\nconst limits = { cpu: 80, mem: 85, disk: 90 };\n\nfunction p95(values) {\n  const sorted = [...values].sort((a, b) => a - b);\n  return sorted[Math.ceil(sorted.length * 0.95) - 1];\n}\n\nfor (const name of Object.keys(limits)) {\n  const values = samples.map((s) => s[name]);\n  const avg = values.reduce((a, b) => a + b, 0) / values.length;\n  const peak = p95(values);\n  const verdict = peak >= limits[name] ? \"ALERT\" : \"ok\";\n  console.log(name, \"avg\", avg.toFixed(1), \"p95\", peak, \"limit\", limits[name], verdict);\n}",
        "explanation": "Runs with Node. CPU averages 59.5 percent but p95 is 97, so it saturates in bursts. Limits are examples.",
        "walkthrough": [
          {
            "code": "const limits = { cpu: 80, mem: 85, disk: 90 };",
            "explanation": "Decide the alert thresholds up front per resource. Many teams also alert on time-to-full."
          },
          {
            "code": "const sorted = [...values].sort((a, b) => a - b);",
            "explanation": "Copy before sorting so the samples are not reordered."
          },
          {
            "code": "return sorted[Math.ceil(sorted.length * 0.95) - 1];",
            "explanation": "Nearest-rank p95: the value 95 percent of samples are at or below. With few samples it is close to the max, which is the point."
          },
          {
            "code": "const avg = values.reduce((a, b) => a + b, 0) / values.length;",
            "explanation": "The mean is printed next to p95 so you can see the gap between them."
          }
        ]
      },
      {
        "title": "Failure case: detect a memory leak from the floor, not the peak",
        "language": "javascript",
        "code": "function slope(points) {\n  const n = points.length;\n  const meanX = (n - 1) / 2;\n  const meanY = points.reduce((a, b) => a + b, 0) / n;\n  let num = 0;\n  let den = 0;\n  points.forEach((y, x) => {\n    num += (x - meanX) * (y - meanY);\n    den += (x - meanX) ** 2;\n  });\n  return num / den;\n}\n\nfunction windowMinimums(points, size) {\n  const mins = [];\n  for (let i = 0; i + size <= points.length; i += size) {\n    mins.push(Math.min(...points.slice(i, i + size)));\n  }\n  return mins;\n}\n\nfunction checkLeak(name, memoryMb, limitMb) {\n  const mins = windowMinimums(memoryMb, 4);\n  if (mins.length < 3) throw new Error(\"need at least 12 samples\");\n  const perWindow = slope(mins);\n  const windowsLeft = perWindow > 0 ? (limitMb - mins[mins.length - 1]) / perWindow : Infinity;\n  console.log(name, \"floor\", mins.join(\",\"), \"growth/window\", perWindow.toFixed(1), \"windows to limit\", Math.floor(windowsLeft));\n}\n\nconst healthy = [300, 420, 510, 310, 305, 430, 520, 300, 310, 415, 505, 305];\nconst leaking = [300, 420, 510, 310, 340, 470, 560, 360, 390, 520, 610, 410];\ncheckLeak(\"healthy\", healthy, 1024);\ncheckLeak(\"leaking\", leaking, 1024);\ntry {\n  checkLeak(\"short\", [300, 310], 1024);\n} catch (error) {\n  console.log(\"rejected:\", error.message);\n}",
        "explanation": "Runs as-is. Garbage collection makes memory saw up and down, so take the minimum of each window (the floor). The healthy floor is flat (about 2.5 MB per window of noise); the leaking one climbs 45 MB per window and hits 1024 MB in about 14 windows. Too little data is rejected, not guessed."
      }
    ],
    "howItWorks": "1. **Collect**: an agent samples CPU, resident memory, disk, network and connection counters every 10-60 seconds.\n2. **Store** as time series with labels (host, service, environment), so you can slice by who owns what.\n3. **Summarize** with percentiles and windowed minimums, not only means; compare to the limit that actually applies (container limit, not host size).\n4. **Alert** on sustained saturation and trends (time-to-full, floor slope); page only on what threatens users soon.\n5. **Act**: tune, fix the code, or add capacity, then re-measure. A change is only done when the graph confirms it.",
    "whyItExists": "Every system has a finite resource that will run out before anything else, and you want to know which one and when. Utilization data turns \"it got slow\" into a specific, fixable cause and turns capacity from a guess into a number. The alternative, reacting to outages, costs far more in lost trust than the monitoring does.",
    "whenToUse": "Always for production: set up basic host and container metrics before launch, and review them at peak load tests and after each significant release. Use trend-based alerts for slow-moving resources like disk and memory.",
    "whenNotToUse": "Do not chase low utilization as a goal; headroom is intended. Do not judge health by averages alone, and do not alert on every brief spike, which trains people to ignore pages.",
    "commonMistakes": [
      "Looking at average CPU and missing the p99 bursts that cause timeouts.",
      "Watching host metrics while the container limit is what is hit.",
      "Alerting at a fixed 90% disk threshold on a disk that fills in an hour; use time-to-full.",
      "Treating memory growth as a leak without checking whether it is a cache that is meant to fill up; check the floor after garbage collection.",
      "Scaling out instead of profiling, hiding a code defect behind a larger bill."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For CPU, memory, disk and network, write one line each on what \"utilization\" and \"saturation\" mean and how each typically fails. Then explain why a 50% average CPU can still cause timeouts."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the p95 script to read a CSV of samples, add network, and print the time-to-full for disk given two readings an hour apart. Handle empty input with a clear error."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: for a small service you run (even a local one), expose CPU, resident memory and open connections, graph them under a simple load test, and write down the headroom you would keep and why."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: leak an array, fill a temp directory, and open sockets without closing. For each, record whether and when your alerts caught it and what the user saw first."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page capacity runbook: signals, thresholds and why, who is paged for what, first three diagnostic commands, and the stopgap per resource."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between utilization and saturation?",
        "answer": "Utilization is how busy a resource is; saturation is how much work is queued because it is full. A resource at 100% with no queue is just efficient; one at 70% with a growing queue may already be hurting latency. The USE method checks both, plus errors, for each resource."
      },
      {
        "question": "CPU averages 40% but users report timeouts. What do you check?",
        "answer": "Look at p95/p99 and short-window peaks, not the mean. Then check container CPU throttling, a single hot thread, run-queue length, and lock or pool waits. "
      },
      {
        "question": "How do you tell a memory leak from normal cache growth?",
        "answer": "Look at the floor of memory after garbage collection or cache eviction. A cache fills and then plateaus at its configured size; a leak's floor keeps rising with no plateau, and often correlates with traffic or a specific code path. Confirm with a heap profile or snapshot diff."
      },
      {
        "question": "How much headroom should you keep?",
        "answer": "It depends on how fast load can spike, how quickly you can add capacity, and what happens on a node failure. Commonly teams size so a spike or the loss of one node still fits, then validate with load tests and revisit with real traffic data."
      },
      {
        "question": "Costs jumped after autoscaling kicked in. What do you do?",
        "answer": "First find why demand rose: real traffic, a retry storm, or a code regression. Profile the hot path before adding more nodes. Autoscaling is a safety net, not a fix for an inefficient query. Set a maximum so a bug cannot scale the bill without bound."
      },
      {
        "question": "A customer's disk filled and their service crashed overnight. What changes do you make so it cannot repeat?",
        "answer": "Fix the immediate cause (rotate or cap logs), then add a time-to-full alert, separate log and data volumes, set size limits on temp and log paths, and document the cleanup steps in a runbook."
      }
    ],
    "relatedTopics": [
      "performance-optimization",
      "cloud-cost-management",
      "slos-and-slis",
      "production-debugging"
    ],
    "keywords": [
      "utilization",
      "saturation",
      "USE method",
      "p95",
      "memory leak",
      "capacity planning",
      "headroom",
      "OOM"
    ]
  },
  {
    "id": "cloud-cost-management",
    "title": "Cloud cost management",
    "level": "beginner",
    "description": "Phase 17 (Production operations): trace the cloud bill to owners, remove waste, and stop surprise spikes without hurting reliability.",
    "explanation": "**Cloud cost management** (often called FinOps) is making spend visible, owned and proportional to value. Cloud billing is pay-as-you-go: anyone can create a resource, and it keeps costing money until someone deletes it. The goal is not the lowest bill; it is that every dollar is traceable to a team and a purpose, and waste is removed.\n\nKnow what a bill is made of. Typical cost drivers are **compute** (instances, containers, functions), **storage** (disks, object storage, snapshots), **data transfer** (traffic out of a region or the cloud, between zones, and through NAT gateways, commonly a surprise), **managed services** (databases, queues, load balancers, often billed by the hour even when idle), and **observability** (log and metric volume). Pricing varies by provider and region.\n\nFour habits do most of the work:\n- **Tag** every resource with owner, project and environment (and enforce it, because untagged spend cannot be assigned).\n- **Right-size**: match instance size to measured utilization, not to a guess made at launch.\n- **Remove idle things**: stopped-but-billed volumes, old snapshots, unattached IPs, forgotten dev and test environments (schedule them off at night).\n- **Commit where it is stable**: providers commonly discount steady baseline usage in return for a commitment (reserved capacity or savings plans), and spot or preemptible capacity is cheaper but can be taken away, so it suits interruptible work only.\n\nAdd guardrails: per-team **budgets and alerts**, daily **anomaly detection**, and retention rules. Track a unit cost (per customer or request): a bill rising with growth is fine, one rising with flat usage is not.\n\n**What actually goes wrong in production**\n- **Cost spike from a loop**: a bug retries a failing call and generates huge request, log or data-transfer charges. Fix: daily anomaly alerts, backoff, and budget alerts.\n- **Orphaned resources**: a customer pilot ends, the environment keeps running for months. Fix: expiry tags and a recurring cleanup report.\n- **Over-optimizing reliability away**: cutting redundancy or backups to save money, then paying in an outage. Fix: never cut below the availability target.",
    "analogy": "Like a household electricity bill: switching off lights nobody uses saves far more than haggling over the unit price, and you only find the culprit if each room has its own meter.",
    "examples": [
      {
        "title": "Allocate the bill by tag and surface untagged spend",
        "language": "python",
        "code": "from collections import defaultdict\n\nline_items = [\n    {\"resource\": \"vm-1\", \"cost\": 410.0, \"tags\": {\"team\": \"data\", \"env\": \"prod\"}},\n    {\"resource\": \"vm-2\", \"cost\": 395.0, \"tags\": {\"team\": \"data\", \"env\": \"dev\"}},\n    {\"resource\": \"db-1\", \"cost\": 820.0, \"tags\": {\"team\": \"api\", \"env\": \"prod\"}},\n    {\"resource\": \"disk-9\", \"cost\": 60.0, \"tags\": {}},\n    {\"resource\": \"vm-7\", \"cost\": 280.0, \"tags\": {\"env\": \"dev\"}},\n]\n\nby_team = defaultdict(float)\nfor item in line_items:\n    by_team[item[\"tags\"].get(\"team\", \"UNTAGGED\")] += item[\"cost\"]\n\ntotal = sum(by_team.values())\nfor team, cost in sorted(by_team.items(), key=lambda pair: -pair[1]):\n    print(f\"{team:10} {cost:8.2f} {cost / total:6.1%}\")\n\nuntagged = by_team[\"UNTAGGED\"] / total\nprint(\"untagged share:\", f\"{untagged:.1%}\", \"FIX TAGGING\" if untagged > 0.05 else \"ok\")",
        "explanation": "Runs with the Python standard library. 17.3 percent of spend has no team tag; drive that down first, because untagged spend has no owner to ask. The 5 percent threshold is an example policy.",
        "walkthrough": [
          {
            "code": "by_team = defaultdict(float)",
            "explanation": "A dictionary that starts every team at 0.0, so we can add costs without checking for the key first."
          },
          {
            "code": "item[\"tags\"].get(\"team\", \"UNTAGGED\")",
            "explanation": "Missing tags are grouped under UNTAGGED instead of crashing or being dropped silently."
          },
          {
            "code": "total = sum(by_team.values())",
            "explanation": "The grand total is needed to compute each share."
          },
          {
            "code": "sorted(by_team.items(), key=lambda pair: -pair[1])",
            "explanation": "Largest spend first; start the cost conversation at the top."
          }
        ]
      },
      {
        "title": "Failure case: detect a daily cost spike against a rolling median",
        "language": "python",
        "code": "from statistics import median\n\ndaily_cost = [102, 99, 105, 101, 98, 103, 100, 104, 231, 240, 236]\n\n\ndef find_spikes(costs, window=7, factor=1.5):\n    if len(costs) <= window:\n        raise ValueError(\"need more than one window of history\")\n    spikes = []\n    for day in range(window, len(costs)):\n        baseline = median(costs[day - window:day])\n        if costs[day] > baseline * factor:\n            spikes.append((day, costs[day], baseline))\n    return spikes\n\n\nfor day, cost, baseline in find_spikes(daily_cost):\n    print(f\"day {day}: {cost} vs median {baseline} (+{cost - baseline:.0f}/day)\")\n\ntry:\n    find_spikes([100, 101])\nexcept ValueError as error:\n    print(\"rejected:\", error)",
        "explanation": "Runs as-is. Daily cost sits near 100, then jumps past 230 from day 8. The rolling median of the last 7 days resists outliers better than the mean. It keeps flagging while the spike lasts and rejects history too short for a baseline."
      }
    ],
    "howItWorks": "1. **Collect** tagged billing exports daily.\n2. **Allocate**: group by team, project and environment; track the untagged share as a metric.\n3. **Analyze**: compare cost with utilization (low use plus high cost equals right-size), find idle resources, and compute unit costs.\n4. **Act**: delete, schedule off, resize, add lifecycle rules, buy commitments for the stable baseline.\n5. **Guard**: budgets, anomaly alerts and a monthly review with owners so savings stick.",
    "whyItExists": "Cloud makes spending effortless and invisible, so cost grows with every experiment unless someone owns it. In a customer engagement, a surprise bill damages trust as much as an outage. Cost management makes spend predictable and keeps the solution affordable after you leave.",
    "whenToUse": "From day one: tagging and budgets are cheap early and painful to retrofit. Do a deeper review after launch, after each large feature, and before handover so the customer inherits a system they can afford to run.",
    "whenNotToUse": "Do not spend engineer-weeks saving a few dollars on a small bill; the effort costs more than the saving. Do not trade away backups, redundancy or security to cut cost, and do not put customer-facing latency-sensitive workloads on interruptible spot capacity.",
    "commonMistakes": [
      "Optimizing prices (commitments, spot) before removing waste, so you commit to capacity you did not need.",
      "Not enforcing tags, so a third of spend is unassigned and no one acts on it.",
      "Ignoring data transfer and NAT or cross-zone traffic until it appears as a large line item.",
      "Leaving dev and test environments running 24/7 or forgetting them after a pilot.",
      "Setting log and metric retention to forever; observability can become a top cost."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List the five main categories of cloud cost and, for each, name one common source of waste. Mark which ones tend to surprise people."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the tag script to read a CSV of line items, report the top 3 resources by cost, and exit with a non-zero status when untagged spend is over 5 percent."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take a small customer-style environment (or a free-tier account), tag everything with owner, project and env, set a budget alert, and produce a one-page cost breakdown with three proposed savings."
      },
      {
        "difficulty": "Hard",
        "prompt": "Simulate a runaway retry loop, then confirm your anomaly alert fires within a day and backoff caps the damage. Estimate the uncapped cost."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page cost runbook for handover: tagging rules, budgets and alert owners, monthly review checklist, savings taken or rejected (and why), account owner."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Where do you look first when the cloud bill jumps?",
        "answer": "Break the bill down by service, then by tag or account, and compare day by day to find when it changed. Then correlate with deployments and traffic. Common culprits are data transfer, a runaway job or retry loop, new always-on resources and log volume."
      },
      {
        "question": "What are reserved capacity and spot instances, and when would you use each?",
        "answer": "Reserved or committed-use options trade a commitment for a discount, which suits steady baseline load. Spot or preemptible capacity is cheaper but can be reclaimed, so use it for interruptible, retry-safe work such as batch jobs. Details and discount levels vary by provider."
      },
      {
        "question": "How do you right-size an instance safely?",
        "answer": "Measure CPU, memory and I/O over a representative period including peaks, pick a smaller size that keeps your headroom target, change one thing at a time, and watch latency and saturation after. Keep a quick way to roll back. Do not size from average usage alone."
      },
      {
        "question": "A manager asks you to cut the bill by 30 percent. What do you do?",
        "answer": "Ask what the target protects, then get data: allocate cost by owner, remove clear waste first, then right-size and commit. Present options with the reliability and effort trade-off of each, and be explicit about what I will not cut (backups, redundancy). A blanket cut without analysis tends to cause an incident."
      },
      {
        "question": "Why does tagging matter more than most optimizations?",
        "answer": "Without ownership data, nobody can be asked to act and savings cannot be verified. Tags also enable unit-cost and per-team reporting. Enforce them in infrastructure-as-code or policy so new resources cannot skip them."
      },
      {
        "question": "How do you stop a customer's cost from growing after handover?",
        "answer": "Set budgets and anomaly alerts routed to their owners, document the cost drivers and the monthly review, add lifecycle and retention rules, and make sure expiry tags exist for temporary resources. Hand over billing access and a short list of the five things most likely to inflate the bill."
      }
    ],
    "relatedTopics": [
      "resource-utilization",
      "performance-optimization",
      "availability-and-reliability",
      "long-term-maintenance"
    ],
    "keywords": [
      "FinOps",
      "tagging",
      "right-sizing",
      "data transfer",
      "reserved capacity",
      "spot instances",
      "budget alerts",
      "anomaly detection"
    ]
  },
  {
    "id": "production-debugging",
    "title": "Production debugging",
    "level": "beginner",
    "description": "Phase 17 (Production operations): find the cause of a live problem from logs, metrics and traces, without making the incident worse.",
    "explanation": "**Production debugging** is finding why a live system misbehaves when you cannot freely stop it, attach a debugger or reproduce the problem on demand. The tools are **observability** signals: **metrics** (numbers over time, good for \"is something wrong, and since when\"), **logs** (events, good for \"what happened\") and **traces** (one request's path across services, good for \"where did the time go\"). A **correlation id** or trace id carried through every service lets you stitch one request's logs together.\n\nThe method: 1) **State the symptom precisely**: who, what they see, since when. 2) **Mitigate first if users are hurting** (roll back, flag off, shed load). 3) **Ask what changed**: deploy, config, flag, traffic, dependency, certificate expiry, date boundary. 4) **Form one hypothesis** and run the cheapest check that could disprove it. 5) **Narrow by splitting**: version, region, customer, endpoint, host.\n\nSafe habits: prefer **read-only** actions; change one thing at a time and note each step with its time; capture evidence (heap dump, thread dump, logs) before restarting unless damage is growing; never run unreviewed commands on a customer database. Logs often hold personal data and secrets, so access and redaction matter.\n\nPatterns: errors starting at a deploy point to the release; errors on one version point to the code; gradual slowdown points to resource growth; errors across all versions point to a dependency or data change.\n\n**What actually goes wrong in production**\n- **Log gaps**: the one log line you need was never written or is sampled out. Fix: structured logs with ids at boundaries before launch, plus a debug flag scoped to one tenant.\n- **Confirmation bias**: you decide it is the database and ignore evidence against it. Fix: write the check that would disprove your hypothesis; ask a second person to challenge it.\n- **Fixing in place**: someone edits a live server, the problem disappears and nobody knows why or whether it returns. Fix: ship changes through the pipeline and log every manual action.",
    "analogy": "Like a detective working from security footage and receipts: you cannot ask the crime to happen again, so you rely on the records you had the foresight to keep.",
    "examples": [
      {
        "title": "Compare error rate and latency by version from structured logs",
        "language": "javascript",
        "code": "const logs = [\n  '{\"t\":\"10:00:01\",\"version\":\"v41\",\"path\":\"/pay\",\"status\":200,\"ms\":120}',\n  '{\"t\":\"10:00:02\",\"version\":\"v41\",\"path\":\"/pay\",\"status\":200,\"ms\":130}',\n  '{\"t\":\"10:05:01\",\"version\":\"v42\",\"path\":\"/pay\",\"status\":500,\"ms\":2100}',\n  '{\"t\":\"10:05:02\",\"version\":\"v42\",\"path\":\"/pay\",\"status\":200,\"ms\":1900}',\n  '{\"t\":\"10:05:03\",\"version\":\"v42\",\"path\":\"/pay\",\"status\":500,\"ms\":2300}',\n  '{\"t\":\"10:05:04\",\"version\":\"v41\",\"path\":\"/pay\",\"status\":200,\"ms\":125}',\n];\n\nconst stats = {};\nfor (const line of logs) {\n  const entry = JSON.parse(line);\n  const s = (stats[entry.version] ??= { count: 0, errors: 0, totalMs: 0 });\n  s.count += 1;\n  s.totalMs += entry.ms;\n  if (entry.status >= 500) s.errors += 1;\n}\n\nfor (const [version, s] of Object.entries(stats)) {\n  console.log(version, \"requests\", s.count, \"error rate\", (s.errors / s.count * 100).toFixed(0) + \"%\", \"avg ms\", Math.round(s.totalMs / s.count));\n}",
        "explanation": "Runs with Node on JSON-line logs. v42 shows a 67 percent error rate and about 2100 ms average latency while v41 is clean, so roll back v42 (mitigate), then diff the release. Three requests per version is a toy sample; check counts before trusting a percentage.",
        "walkthrough": [
          {
            "code": "const entry = JSON.parse(line);",
            "explanation": "Structured (JSON) logs can be parsed directly; free-text logs force fragile regexes."
          },
          {
            "code": "const s = (stats[entry.version] ??= { count: 0, errors: 0, totalMs: 0 });",
            "explanation": "Create the bucket for a version the first time we see it; this is the split-by-dimension step."
          },
          {
            "code": "s.count += 1; s.totalMs += entry.ms;",
            "explanation": "Accumulate request count and total latency per version."
          },
          {
            "code": "if (entry.status >= 500) s.errors += 1;",
            "explanation": "Count server errors only; 4xx is usually the caller's problem, not an outage signal."
          }
        ]
      },
      {
        "title": "Failure case: stitch a trace across services despite junk log lines",
        "language": "javascript",
        "code": "const raw = [\n  '{\"trace\":\"a1\",\"svc\":\"gateway\",\"t\":0,\"ms\":5}',\n  '{\"trace\":\"a1\",\"svc\":\"orders\",\"t\":5,\"ms\":40}',\n  'java.lang.NullPointerException at Foo.bar',\n  '{\"trace\":\"a1\",\"svc\":\"payments\",\"t\":45,\"ms\":1900}',\n  '{\"trace\":\"b2\",\"svc\":\"gateway\",\"t\":0,\"ms\":4}',\n  '{\"svc\":\"orders\",\"t\":9,\"ms\":3}',\n];\n\nfunction stitch(lines) {\n  const traces = new Map();\n  let skipped = 0;\n  for (const line of lines) {\n    let entry;\n    try {\n      entry = JSON.parse(line);\n    } catch (error) {\n      skipped += 1;\n      continue;\n    }\n    if (!entry.trace) {\n      skipped += 1;\n      continue;\n    }\n    if (!traces.has(entry.trace)) traces.set(entry.trace, []);\n    traces.get(entry.trace).push(entry);\n  }\n  return { traces, skipped };\n}\n\nconst { traces, skipped } = stitch(raw);\nconsole.log(\"skipped lines:\", skipped);\nfor (const [id, spans] of traces) {\n  const slowest = spans.reduce((a, b) => (b.ms > a.ms ? b : a));\n  console.log(id, spans.map((s) => s.svc).join(\" -> \"), \"slowest:\", slowest.svc, slowest.ms + \"ms\");\n}",
        "explanation": "Runs as-is. Real logs include non-JSON stack-trace lines and lines missing a trace id. The script counts and skips them, never silently, then groups spans by trace id. Trace a1 shows payments is slowest at 1900 ms."
      }
    ],
    "howItWorks": "1. **Detect**: an alert or a customer report gives the symptom; write down the time it started.\n2. **Scope**: use metrics to find who and what is affected (which endpoint, region, version, customer).\n3. **Mitigate**: roll back, flag off, scale up or fail over if users are hurt; this buys time.\n4. **Locate**: follow a failing request by trace id to the slow or failing component.\n5. **Explain and confirm**: reproduce in a safe environment if you can, fix through the normal pipeline, verify the metric recovers, and write up the cause.",
    "whyItExists": "Production has real traffic, data and dependencies that no test environment fully copies, so some bugs appear only there. A disciplined method stops an incident turning into guesswork and keeps your investigation from causing damage.",
    "whenToUse": "When live behavior differs from expected and tests cannot show why: error spikes, slow requests, one customer's wrong data. Invest in observability before you need it; you cannot add logs to a past incident.",
    "whenNotToUse": "Do not investigate live when you can reproduce the issue locally or in staging; that is safer and faster. Do not keep digging while users are down and a rollback is available: mitigate first and analyze after.",
    "commonMistakes": [
      "Investigating before mitigating, leaving users broken while you read logs.",
      "Changing several things at once, so you cannot tell what helped.",
      "Restarting a process first and losing the heap dump, thread dump and logs that held the answer.",
      "Trusting a total instead of splitting by version, region, customer and endpoint.",
      "Pasting customer data or secrets from logs into chat, tickets or screenshots."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain metrics, logs and traces in one sentence each, and say which you reach for first for: a sudden error spike, one customer's wrong data, and a slow checkout."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the version comparison script to also group by region and print the worst group. Make it tolerate lines with missing fields by counting them separately."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: add a request id to a small two-service app, log it as JSON at both ends, and write a script that prints the full path and timings of any request id you give it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: inject a slow dependency, a bad deploy and a config typo into a test setup. Time how long each takes to diagnose from logs and metrics alone, and name the missing log line that would have helped most."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page debugging guide for a customer team: first five questions, allowed read-only commands, evidence capture before restarts, redaction rules, note template."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What are the first things you do when a customer reports that production is broken?",
        "answer": "Confirm the symptom and scope: who, what, since when. If users are impacted, mitigate (rollback, flag off) before deep investigation. Then check what changed recently, and keep notes with timestamps of everything I do."
      },
      {
        "question": "Why do you ask what changed?",
        "answer": "Most incidents follow a change: a deploy, config, flag, dependency, data or traffic shift. Aligning the start of the symptom with a change is the fastest way to a hypothesis. A time boundary such as a certificate expiry or month end counts as a change too."
      },
      {
        "question": "How would you debug a problem that only affects one customer?",
        "answer": "Split by tenant: compare their config, data size and feature flags with unaffected customers, and follow one of their requests by trace id. Enable extra logging for that tenant only, with read-only, audited access."
      },
      {
        "question": "A process is leaking memory in production and will crash soon. What do you do?",
        "answer": "Capture evidence first, such as a heap snapshot or profile if it is safe and cheap, then restart or shift traffic to protect users. Schedule restarts as a stopgap and keep investigating offline. Restarting without a capture usually loses the answer."
      },
      {
        "question": "What would you add to a new service so it is debuggable later?",
        "answer": "Structured logs with a correlation id at every boundary, request-rate, error and latency metrics per endpoint, traces across service calls, the version in every log line, and a way to raise log level for one tenant temporarily. Redaction rules for personal data are part of the design."
      },
      {
        "question": "How do you avoid confirmation bias during an incident?",
        "answer": "State the hypothesis and the observation that would disprove it before checking. Look for evidence against it, not for it. Share the theory so someone can challenge it."
      }
    ],
    "relatedTopics": [
      "incident-response",
      "root-cause-analysis",
      "runbooks",
      "resource-utilization"
    ],
    "keywords": [
      "observability",
      "structured logging",
      "trace id",
      "correlation id",
      "mitigation",
      "rollback",
      "hypothesis",
      "heap dump"
    ]
  },
  {
    "id": "runbooks",
    "title": "Runbooks",
    "level": "beginner",
    "description": "Phase 17 (Production operations): written, step-by-step guides for handling known alerts and operational tasks, and how to keep them trustworthy.",
    "explanation": "A **runbook** is a short, specific document that tells a person exactly what to do about one alert or one operational task: restart a worker, fail over a database, rotate a key, handle a customer data request. Its purpose is to move knowledge out of one person's head and into a place anyone on call can use, under stress, at 3 a.m., without having built the system. For a forward deployed engineer it also has a second life as a handover artifact: the customer's team will operate what you built long after you leave, and the runbook is how they do it.\n\nTerms: an **alert** is an automated signal that something needs attention; **on-call** is the rotation of people responsible for responding; **mitigation** means reducing user impact (often temporary, like a rollback or a traffic shift), while **remediation** or the **root-cause fix** removes the underlying problem. A **playbook** is often used for a wider scenario (a major outage and its coordination), while a runbook is narrower and procedural, though teams use the words loosely.\n\nWhat a good runbook contains, in order of how a stressed reader uses it:\n1. **Meaning**: what this alert fires on, in one or two sentences, and what it does not tell you.\n2. **Impact and severity**: who is affected and how badly, so the reader can decide how urgent it is.\n3. **Quick checks**: the dashboard link and 2-5 commands that confirm the diagnosis, each with what 'good' and 'bad' output looks like.\n4. **Mitigation steps**: numbered, copy-pasteable, ordered from safest to most disruptive, with the expected effect of each.\n5. **Escalation**: when to stop and whom to page, with a time limit ('if not improving after 15 minutes').\n6. **Verification**: how to confirm recovery (a metric returning below a threshold, a synthetic check passing).\n7. **Follow-up**: what to record, and the link to the incident template.\nAdd an owner and a last-reviewed date at the top.\n\nPrinciples that separate a useful runbook from a decorative one. Write for the reader at their worst: short sentences, no assumed context, no 'as discussed'. Make commands copy-pasteable with placeholders clearly marked, and prefer **read-only checks before any change**. State the **blast radius** of risky steps ('this drops all queued jobs'). Put decision points in the text ('if X then step 5, else step 7'). Link, do not duplicate: reference the architecture doc rather than re-explaining it. And keep it close to the alert: the alert message should link straight to its runbook.\n\nRunbooks versus automation: a runbook is the **first step** toward automation, not the opposite of it. Write the manual steps, run them a few times, and the steps that are always identical and safe become a script (**runbook as code**) or a self-healing action. The steps that need judgment stay as human steps in the document. Automating before you understand the procedure just makes a mistake faster.\n\n**What actually goes wrong in production**\n- **The runbook is stale.** A rename or migration changed the commands and the document still says the old ones. The responder wastes ten minutes or runs a wrong command. Fix: an owner, a last-reviewed date, a review after every incident that used it, and a periodic lint or drill that exercises the commands.\n- **Nobody can find it.** The doc exists in a wiki no one remembers during a page. Fix: link it from the alert itself and from the on-call dashboard; one canonical location.\n- **Too long to use.** A 40-page document means the reader skims and misses the one critical step. Fix: put the first five minutes at the top, and push background into a linked page.\n- **The steps are unsafe or ambiguous.** 'Restart the service' without saying which one, or a destructive command with no warning, causes a second incident. Fix: exact commands, environment named explicitly, blast-radius notes, and an explicit 'stop and escalate' condition.\n- **It needs access the responder does not have.** The runbook says to run a command in production but the on-call engineer lacks credentials or the customer's VPN. Fix: test the runbook as a new on-call person would, and list required access at the top.\n- **It only works for one person.** It encodes tribal knowledge, like 'you can ignore this alert on Mondays'. Fix: write the real reason down, and fix the alert if it is noisy.\n\nHow you build and test one: pick a real alert, write the runbook while resolving it (or from the last incident), then have someone who did not write it perform it in a staging environment, narrating where they get stuck. Every stumble is a bug in the document. Track simple signals: time to acknowledge, time to mitigate, and how often the runbook was opened versus how often it actually helped.",
    "analogy": "It is like the checklist a pilot uses for an engine fire: it does not teach flying, it makes sure the right steps happen in the right order when adrenaline is high and memory is unreliable. A checklist that is out of date or buried in a drawer is worse than none.",
    "examples": [
      {
        "title": "A complete runbook for a high error rate alert (Markdown text)",
        "language": "text",
        "code": "ALERT: orders-api 5xx rate above 2% for 5 min\nOwner: platform team | Last reviewed: 2026-11-20\nNeeds: kubectl access to prod cluster, read access to dashboards\n\n== Meaning ==\nMore than 2% of requests to orders-api return 5xx.\nDoes not say which endpoint or why.\n\n== Impact ==\nCustomers cannot place or view orders. Severity 2 if over 10%.\n\n== Check (read-only) ==\n1. Dashboard: https://grafana.example.com/d/orders\n2. kubectl get pods -n prod -l app=orders-api\n   Bad: CrashLoopBackOff or fewer than 4 Ready.\n3. kubectl logs -n prod -l app=orders-api --tail=50\n\n== Mitigate (safest first) ==\n1. Deploy in the last hour? Roll back:\n   kubectl rollout undo deployment/orders-api -n prod\n2. Database errors? Page the data owner, do not restart.\n3. Pods unhealthy? kubectl rollout restart deployment/orders-api -n prod\n\n== Escalate ==\nNo improvement after 15 min: page the secondary on-call.\n\n== Verify recovery ==\n5xx rate below 0.5% for 10 min.",
        "explanation": "A real runbook is plain text like this, so it is shown as text, not run. Notice the order: meaning, impact, read-only checks before any change, mitigation from safest to most disruptive, a time-boxed escalation, and a measurable recovery condition.",
        "walkthrough": [
          {
            "code": "Owner: platform team | Last reviewed: 2026-11-20",
            "explanation": "An owner and a review date make staleness visible and give the reader someone to ask."
          },
          {
            "code": "Needs: kubectl access to prod cluster",
            "explanation": "Listing required access up front catches the 'I cannot run this' problem before the incident."
          },
          {
            "code": "== Check (read-only) ==",
            "explanation": "Diagnosis comes before action. Each check says what bad output looks like."
          },
          {
            "code": "1. Deploy in the last hour? Roll back:",
            "explanation": "The first mitigation is the most common cause and the safest fix, phrased as a question that leads to one exact command."
          },
          {
            "code": "2. Database errors? Page the data owner, do not restart.",
            "explanation": "A negative instruction prevents the classic second incident of restarting something that makes things worse."
          },
          {
            "code": "No improvement after 15 min: page the secondary on-call.",
            "explanation": "A time-boxed escalation removes the pressure of deciding when to ask for help."
          }
        ]
      },
      {
        "title": "Runbook as code: run the checks, record evidence, handle a hung check (runnable)",
        "language": "python",
        "code": "import subprocess\nimport sys\n\nSTEPS = [\n    (\"service process is running\", [sys.executable, \"-c\", \"print('pid 4121 alive')\"], 2),\n    (\"queue depth under 1000\", [sys.executable, \"-c\", \"print('depth=4200'); raise SystemExit(1)\"], 2),\n    (\"database answers\", [sys.executable, \"-c\", \"import time; time.sleep(5)\"], 1),\n]\n\ndef run_step(name, command, timeout):\n    try:\n        done = subprocess.run(command, capture_output=True, text=True, timeout=timeout)\n    except subprocess.TimeoutExpired:\n        return \"UNKNOWN\", \"no answer within %ds\" % timeout\n    status = \"OK\" if done.returncode == 0 else \"FAIL\"\n    return status, done.stdout.strip() or done.stderr.strip()\n\nresults = []\nfor name, command, timeout in STEPS:\n    status, evidence = run_step(name, command, timeout)\n    results.append(status)\n    print(\"[%s] %s: %s\" % (status, name, evidence))\n\nif \"FAIL\" in results:\n    print(\"next: follow section 'Queue backlog' and page the data owner if depth keeps rising\")\nelif \"UNKNOWN\" in results:\n    print(\"next: a check could not run; treat the dependency as down and escalate\")\nelse:\n    print(\"all checks passed; look at recent deploys\")",
        "explanation": "Each diagnostic step is a command with a timeout. The run reports OK, FAIL, or UNKNOWN when a check cannot answer in time, which matters because a hung dependency is itself a finding. The script then prints the next human step. In real use the commands would be real checks and the output would be pasted into the incident channel. Here small Python one-liners simulate the checks so the example runs anywhere."
      },
      {
        "title": "Failure case: a runbook linter that catches stale or incomplete docs (runnable)",
        "code": "const REQUIRED = [\"Meaning\", \"Impact\", \"Check\", \"Mitigate\", \"Escalate\", \"Verify recovery\"];\n\nfunction lintRunbook(markdown, today = new Date(\"2026-12-07\")) {\n  const problems = [];\n  const headings = [...markdown.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());\n  for (const name of REQUIRED) {\n    if (!headings.includes(name)) problems.push(\"missing section: \" + name);\n  }\n  const reviewed = markdown.match(/^Last reviewed: (\\d{4}-\\d{2}-\\d{2})$/m);\n  if (!reviewed) {\n    problems.push(\"no 'Last reviewed' date\");\n  } else {\n    const ageDays = (today - new Date(reviewed[1])) / 86400000;\n    if (ageDays > 180) problems.push(\"stale: reviewed \" + Math.floor(ageDays) + \" days ago\");\n  }\n  if (!/^\\s*(\\$|curl|kubectl|psql)\\s/m.test(markdown)) problems.push(\"no copy-pasteable command found\");\n  return problems;\n}\n\nconst good = \"# High 5xx\\nLast reviewed: 2026-11-20\\n\" +\n  REQUIRED.map((h) => \"## \" + h + \"\\n  kubectl get pods\\n\").join(\"\");\nconst bad = \"# Old alert\\nLast reviewed: 2025-01-10\\n## Meaning\\nSomething is wrong.\\n\";\n\nconsole.log(\"good:\", lintRunbook(good));\nconsole.log(\"bad:\", lintRunbook(bad));",
        "explanation": "Runs a check on runbook text stored as Markdown: required sections, a last-reviewed date no older than 180 days, and at least one copy-pasteable command. The good runbook passes; the bad one lists every problem. Wiring this into CI or a weekly job turns 'the runbook is stale' from a surprise during an incident into a failing check."
      }
    ],
    "howItWorks": "Runbooks sit at the end of the alerting chain: a metric crosses a threshold, a rule fires, a notification reaches the on-call person with a **link to the runbook** in the alert body, the person follows the checks, mitigates, verifies, and records what happened. The loop closes afterward: if the runbook was wrong or missing a step, it is fixed as part of the incident follow-up.\n\nThey live in version control or a wiki with an owner and review dates. Version control gives history and review through pull requests, and lets you test links and run a linter. Wikis are easier for non-engineers to edit but drift faster. Whichever you use, the alert links to exactly one canonical page per alert.\n\nOver time the runbook library is the map of your operational debt. An alert whose runbook says 'restart it' every time is a candidate for automation or a bug fix. An alert nobody could write a runbook for is probably a bad alert and should be deleted or redesigned.",
    "diagram": "   metric crosses threshold\n              |\n        alert fires  ----link---->  RUNBOOK\n              |                       |\n        on-call paged                 v\n              |                1. understand (meaning, impact)\n              +--------------> 2. check (read-only)\n                               3. mitigate (safe to risky)\n                               4. escalate (time-boxed)\n                               5. verify recovery\n                                      |\n                                      v\n                        incident notes + fix the runbook\n                                      |\n                        repeated manual steps -> automate",
    "whyItExists": "People under stress make worse decisions, and knowledge held by one person disappears on holiday, on a day off, or when they leave. A runbook makes the response repeatable, reduces time to mitigate, and lets a less experienced engineer handle a first-line page safely.\n\nIt also forces the author to think through failure ahead of time. Writing 'if X, do Y' reveals missing dashboards, missing access, and alerts that cannot be acted on, which are cheaper to fix on a calm Tuesday than during an outage.",
    "whenToUse": "Write one for every alert that pages a human, every recurring operational task (deploys, rotations, restores, customer onboarding steps), and every piece of a system you hand to someone else. Prioritize by frequency and by risk: a task done monthly that can lose data deserves a runbook before a harmless one done daily.\n\nAlways write one after an incident that took longer than it should have, while the details are fresh.",
    "whenNotToUse": "Do not write a runbook for something that should simply be automated or fixed: if the steps are identical, safe and frequent, build the automation and document the automation instead. Do not write runbooks for alerts nobody should be paged for; delete or tune the alert.\n\nA runbook is also not a substitute for understanding or for design docs. Novel failures, the ones nobody predicted, need engineering judgment and incident process rather than a script, so keep a generic 'unknown problem' escalation path next to your specific runbooks.",
    "commonMistakes": [
      "Writing the runbook once and never reviewing it, so commands, URLs and service names drift out of date.",
      "Describing what the system is instead of what to do; background belongs in a linked doc, steps belong in the runbook.",
      "Burying the first useful action under paragraphs of context, so a stressed reader misses it.",
      "Omitting blast radius and abort conditions on risky steps like restarts, failovers and data deletion.",
      "Not linking the runbook from the alert itself, so the responder has to search for it while the clock is running.",
      "Assuming access: the document needs credentials or tooling the on-call person does not have.",
      "Never having someone other than the author try the runbook before the real incident."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take the example runbook and label each section by purpose (understand, diagnose, mitigate, escalate, verify). Explain in a few sentences the difference between mitigation and root-cause fix, and between a runbook and a playbook."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a runbook for 'disk is 90% full on the application server' for a small service you know. Include a read-only check, three mitigation steps ordered safest to riskiest with blast radius notes, an escalation condition, and a recovery check. Then run your linter or a checklist against it."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take a small web service with a health endpoint and a queue (or a cron job). Define three alerts, write a runbook for each, and implement the diagnostic steps of one as a script with timeouts that prints OK, FAIL or UNKNOWN. Link the runbook URL in the alert text."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose. Run a game day: inject a failure in a staging copy (kill the database, fill the disk, break a config), and have a teammate who has never seen the system follow only your runbook. Time them, note every point of confusion, missing access or wrong command, and fix the document. Repeat until a new person can mitigate within your target time."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page runbook standard for a customer handover. It must define the required sections, the owner and review-date rule, how alerts link to runbooks, the access checklist, the drill schedule, and how a runbook is promoted to automation. Attach three real runbooks written to that standard."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What makes a runbook good rather than just existing?",
        "answer": "It is written for the stressed reader: short, specific, ordered, with copy-pasteable commands and clear good and bad outputs. It says what the alert means, how bad it is, how to check safely, how to mitigate from safest to riskiest, when to escalate, and how to verify recovery. It also has an owner and a review date so it stays true."
      },
      {
        "question": "How do you keep runbooks from going stale?",
        "answer": "Assign an owner, show a last-reviewed date, review the runbook after every incident that used it, and add automated checks like a linter for dates and required sections. Best of all, run drills where someone follows the document in staging. Keeping the document in version control with the code makes changes reviewable alongside the system changes that make them wrong."
      },
      {
        "question": "When should a runbook step be automated?",
        "answer": "When it is identical every time, safe to repeat, and frequent enough to be worth the effort. Start by documenting it, run it manually a few times, then script it, and keep a human approval step if the blast radius is high. Steps requiring judgment stay in the document."
      },
      {
        "question": "You are paged for an alert with no runbook. What do you do?",
        "answer": "Stay calm, check the impact and dashboards, mitigate the most likely recent cause such as a rollback, and escalate early since I have no documented safe path. During the incident I note every command I run, and afterward I turn those notes into the runbook and review whether the alert is actually actionable."
      },
      {
        "question": "How would you hand a system to a customer's operations team?",
        "answer": "Give them runbooks for every alert and recurring task, a list of required access, dashboards linked from alerts, and a walkthrough where they perform the runbooks themselves while I observe. I would run at least one game day, fix every gap it finds, and set a review owner on their side so the documents stay maintained after I leave."
      },
      {
        "question": "How do runbooks relate to blameless post-incident reviews?",
        "answer": "The review asks whether the runbook helped, was missing, or misled the responder, and the action items usually include updating it. Because the process is blameless, a wrong or missing step is treated as a defect in the document and system rather than a failure of the person following it."
      },
      {
        "question": "What is the danger of a runbook that says 'restart the service'?",
        "answer": "It hides blast radius and ordering. Which service, in which environment, what happens to in-flight work, and what if it makes things worse? A safe version names the exact command, states the impact, lists what to check first, and says when not to restart (for example, database errors where a restart adds load)."
      },
      {
        "question": "An engineer says runbooks are a waste because we will automate everything. How do you respond?",
        "answer": "Automation is built from a well-understood procedure, and a runbook is how you capture and refine that procedure first. Even fully automated actions need documentation of what they do, how to disable them and what to do when they fail. Automating an unclear process just makes mistakes faster."
      }
    ],
    "relatedTopics": [
      "on-call-fundamentals",
      "incident-response",
      "customer-incident-communication",
      "production-debugging",
      "long-term-maintenance"
    ],
    "keywords": [
      "runbook",
      "on-call",
      "alert",
      "mitigation",
      "escalation",
      "playbook",
      "runbook as code",
      "game day"
    ]
  },
  {
    "id": "on-call-fundamentals",
    "title": "On-call fundamentals",
    "level": "beginner",
    "description": "Phase 17 (Production operations): carry the pager sustainably with clear alerts, escalation paths and a calm routine for when it rings.",
    "explanation": "**On-call** means one named person is reachable and ready to respond when an alert signals a production problem outside normal hours. It exists because systems fail at night and someone must own the first response. A good on-call setup is **sustainable**: people rotate, are paid or compensated fairly, and are not woken for things that can wait.\n\nThe building blocks: a **rotation** (who is primary and secondary this week, with a handoff), an **escalation policy** (if the primary does not acknowledge in a set time, page the secondary, then a manager or incident commander), **alerts** worth waking someone for, **runbooks** (step-by-step response guides), and a **severity scale** that says how urgent each level is and who must be told. The **acknowledge** step tells the system a human has the page, which stops it escalating.\n\nThe most important rule is the alert quality rule: **page only for what is urgent, actionable and affecting users (or about to)**. If a human cannot do anything useful, delete the alert. If it can wait until morning, make it a ticket. Alerts based on symptoms users feel (high error rate, slow checkout) are generally better than alerts on causes (one CPU spike), because causes do not always hurt anyone. Link each page to a runbook.\n\nWhen the page comes: acknowledge quickly, assess impact, **mitigate before diagnosing** (rollback, flag off), communicate status to stakeholders on a regular cadence, escalate early when unsure (asking for help is expected, not a failure), and write notes as you go. Afterwards, hand over unresolved items and run a blameless review focused on how the system and process failed, not on who.\n\nFor an FDE, on-call often straddles two organizations: agree before launch **who is on call for what**, response times, contacts and 3am access. Unclear ownership is a common reason a page goes unanswered.\n\n**What actually goes wrong in production**\n- **Alert fatigue**: dozens of noisy pages teach people to ignore them and the real one is missed. Fix: review every page weekly; delete, tune or downgrade anything that was not actionable.\n- **Single point of human failure**: the primary's phone is off and there is no escalation. Fix: automatic escalation, and test the pager on day one of each rotation.\n- **Hero burnout**: one expert takes every hard page. Fix: runbooks, shadowing and fair rotation.",
    "analogy": "Like being the duty doctor: ready to respond, with colleagues to call, clear rules on what counts as an emergency, and a handover when the shift ends.",
    "examples": [
      {
        "title": "Route alerts: page, ticket or delete",
        "language": "python",
        "code": "alerts = [\n    {\"name\": \"disk 92% full\", \"customer_impact\": False, \"actionable\": True},\n    {\"name\": \"checkout 5xx > 5%\", \"customer_impact\": True, \"actionable\": True},\n    {\"name\": \"cpu spike 30s\", \"customer_impact\": False, \"actionable\": False},\n    {\"name\": \"api p95 > 2s for 10m\", \"customer_impact\": True, \"actionable\": True},\n    {\"name\": \"nightly job slow\", \"customer_impact\": False, \"actionable\": True},\n]\n\n\ndef route(alert):\n    if alert[\"customer_impact\"] and alert[\"actionable\"]:\n        return \"PAGE\"\n    if alert[\"actionable\"]:\n        return \"TICKET\"\n    return \"DELETE\"\n\n\ncounts = {}\nfor alert in alerts:\n    decision = route(alert)\n    counts[decision] = counts.get(decision, 0) + 1\n    print(f\"{decision:6} {alert['name']}\")\nprint(counts)",
        "explanation": "Runs with the Python standard library. It applies the quality rule: page only with customer impact and a possible action; actionable but non-urgent becomes a ticket; non-actionable is deleted. Two of five page, the shape you want.",
        "walkthrough": [
          {
            "code": "alerts = [{ \"name\": ..., \"customer_impact\": ..., \"actionable\": ... }, ...]",
            "explanation": "Each alert is judged on two questions: does it hurt users, and can a person do something about it now."
          },
          {
            "code": "if alert[\"customer_impact\"] and alert[\"actionable\"]:",
            "explanation": "Both must be true to wake someone up."
          },
          {
            "code": "return \"PAGE\"",
            "explanation": "Urgent, real and fixable: this is the only case that should interrupt sleep."
          },
          {
            "code": "if alert[\"actionable\"]: return \"TICKET\"",
            "explanation": "Real work, but it can wait for working hours."
          }
        ]
      },
      {
        "title": "Failure case: escalation when the primary does not answer",
        "language": "python",
        "code": "chain = [(\"primary\", 5), (\"secondary\", 5), (\"manager\", 10)]\n\n\ndef page(acks_after):\n    elapsed = 0\n    for role, wait in chain:\n        reply = acks_after.get(role)\n        if reply is not None and reply <= wait:\n            return f\"{role} acknowledged at minute {elapsed + reply}\"\n        elapsed += wait\n    return f\"NOBODY acknowledged by minute {elapsed}: incident commander paged\"\n\n\nprint(page({\"primary\": 2}))\nprint(page({\"primary\": 9, \"secondary\": 3}))\nprint(page({}))",
        "explanation": "Runs as-is. Each role gets some minutes to acknowledge; a late primary hands the page to the secondary, and if nobody answers an incident commander is paged instead of failing silently. The 5, 5 and 10 minute waits are examples; set yours from severity and the customer agreement."
      }
    ],
    "howItWorks": "1. **Alert fires** from monitoring and goes to the paging tool, which looks up the current primary from the rotation.\n2. **Page and acknowledge**: the primary gets a push, SMS or call. If there is no acknowledgement within the timeout, the policy escalates to the next level.\n3. **Respond**: open the runbook, assess impact, mitigate, post a status update, and escalate for help early if needed.\n4. **Resolve and hand over**: record what happened, what was changed and what is left; pass open items to the next shift.\n5. **Review**: weekly alert review and a blameless post-incident review feed improvements into alerts, runbooks and the system.",
    "whyItExists": "Incidents do not wait for office hours, and customers expect a defined response. On-call turns \"someone should look at that\" into a clear owner and a clear time to respond. Done badly it burns people out, so the process and the alert quality matter as much as the schedule.",
    "whenToUse": "For any production system where downtime or data issues have real cost, with a response time agreed in the customer contract or SLA. Use follow-the-sun or business-hours-only coverage to match the actual need.",
    "whenNotToUse": "Do not put a human on 24/7 call for systems where an outage can wait until morning, or where automation (self-healing, auto-restart) is enough. Do not run a one-person rotation without a backup; that is a single point of failure and a burnout risk.",
    "commonMistakes": [
      "Paging on causes (CPU 80 percent) instead of user-facing symptoms, creating noise.",
      "No escalation path, or one that was never tested, so a missed page becomes a silent outage.",
      "Alerts without a runbook link, forcing the person on call to rediscover the response each time.",
      "Skipping the weekly alert review, so noisy alerts accumulate until the pager is ignored.",
      "Letting one expert absorb all hard incidents instead of sharing knowledge and shadowing."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify ten example alerts (disk 85 percent, checkout errors, a single slow query, certificate expires in 3 days, etc.) as page, ticket or delete, and justify each in one line."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the escalation script to take a 4-person weekly rotation and a start date, print who is primary and secondary on a given day, and reject an empty rotation with a clear error."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: set up a free alert-to-phone flow (for example a script that posts to a chat webhook or email) for a small service, with an acknowledge step and an escalation after a timeout, and test it by failing your own health check."
      },
      {
        "difficulty": "Hard",
        "prompt": "Run a game-day with three fake pages (noisy, real, primary silent). Record time to acknowledge and mitigate, what the runbook lacked, and which alerts to delete."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page on-call guide: severity levels and response times, who covers what, escalation contacts, night access, handover template, weekly alert-review checklist."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What makes an alert worth paging someone for?",
        "answer": "It is urgent, it needs a human, and it affects users or is about to. If it is not actionable, it should be deleted; if it can wait, it should be a ticket. Symptom-based alerts such as error rate and latency usually beat cause-based ones."
      },
      {
        "question": "What is an escalation policy and why test it?",
        "answer": "It defines who gets paged next, and after how long, if the first person does not acknowledge. A policy that has never been tested may hide a wrong phone number or a misconfigured schedule. Test at the start of each rotation so a real page is not the first trial."
      },
      {
        "question": "You are paged at 3am and do not know the system. What do you do?",
        "answer": "Acknowledge, open the runbook, check impact and the latest change, and mitigate if the runbook or a rollback offers a safe step. If I cannot make progress within a short time, escalate to the secondary or a subject expert; early escalation is expected. I keep notes for the review."
      },
      {
        "question": "How do you reduce alert fatigue?",
        "answer": "Review every page weekly and sort them into useful, tune, downgrade to ticket, or delete. Group duplicates, add short delays for flapping alerts, and base alerts on user impact such as SLO burn rate. Track pages per shift and treat a rising number as a defect to fix."
      },
      {
        "question": "How would you structure on-call between your team and a customer's team?",
        "answer": "Agree in writing, before launch, who covers what, with response times by severity, named contacts, and shared access. Run a joint test page. Define handoffs, such as who communicates with end users. Review the arrangement after the first real incident."
      },
      {
        "question": "What do you do after the incident ends?",
        "answer": "Hand over open items, write a timeline, and hold a blameless review: what failed in detection, response and system design, and which concrete actions will prevent or shorten a repeat. Update the runbook and alerts, assign owners and dates, and share a summary with the customer."
      }
    ],
    "relatedTopics": [
      "incident-response",
      "runbooks",
      "slos-and-slis",
      "customer-incident-communication",
      "production-debugging"
    ],
    "keywords": [
      "on-call",
      "pager",
      "escalation policy",
      "alert fatigue",
      "runbook",
      "severity",
      "blameless review",
      "handover"
    ]
  },
  {
    "id": "customer-incident-communication",
    "title": "Customer incident communication",
    "level": "beginner",
    "description": "Phase 17 (Production operations): telling customers what is happening during and after an outage, with a fixed update shape, a cadence you keep, and no guessing.",
    "explanation": "**Incident communication** is everything you tell customers while something is broken and after it is fixed. The fix is engineering; the communication decides whether the customer keeps trusting you. Customers usually forgive an outage they were told about early, plainly and on schedule; they do not forgive guessing or wrong claims.\n\nA good update answers four questions, always in the same order:\n1. **Status**: what stage are we in (Investigating, Identified, Monitoring, Resolved).\n2. **Impact**: who is affected and what they cannot do, in their words, not yours.\n3. **Action**: what we are doing now, at the level a customer can follow.\n4. **Next update**: a clock time, not 'soon'.\nThe fixed shape matters.\n\nThree rules do most of the work:\n- **Acknowledge fast, even with no cause.** 'We see it and are investigating' is a complete first message.\n- **Promise a cadence and keep it.** Only commit to times you control: the next *update*, not the next *fix*. If nothing changed, post 'no change' on time.\n- **State what you know, label what you do not.** Never publish a guessed cause or a firm fix time. A wrong guess costs more than a vague update.\n\n**Who says what.** One communications lead, separate from the engineers fixing it, owns the customer channel. As an FDE you often also write the short note the customer forwards to their own boss.\n\nAfter resolution, send a **post-incident summary** within a promised window (commonly a few working days): what happened, who was affected and for how long, the confirmed cause, what you are changing, and by when. Keep it blameless and concrete: 'we added a canary stage to the upload deploy, done by the 15th', not 'we will be more careful'.\n\n**What actually goes wrong in production:**\n- **Silence while debugging.** The first message goes out after 90 minutes and the customer escalates. Fix: a timer; acknowledge within minutes.\n- **A wrong early cause.** 'Caused by the database' goes out; it was a bad config. Fix: describe symptoms until the cause is confirmed.\n- **Missed ETA.** 'Fixed in 30 minutes' passes silently. Fix: promise update times, not fix times.\n- **Jargon and blame.** 'A pod hit OOM; the vendor's bug' tells the customer nothing. Fix: describe impact and keep blame for the internal review.",
    "analogy": "It is a pilot's announcement during a delay: say you know, say what is happening, say when you will speak again, and keep that promise even if the news is 'still waiting'.",
    "examples": [
      {
        "title": "A status update builder that refuses incomplete updates (runnable)",
        "code": "const REQUIRED = [\"status\", \"impact\", \"actions\", \"nextUpdateMinutes\"];\n\nfunction formatUpdate(update, now) {\n  const missing = REQUIRED.filter((key) => update[key] === undefined || update[key] === \"\");\n  if (missing.length) throw new Error(\"Update not ready, missing: \" + missing.join(\", \"));\n  const next = new Date(now.getTime() + update.nextUpdateMinutes * 60000);\n  return [\n    \"[\" + update.status + \"] \" + now.toISOString().slice(11, 16) + \" UTC\",\n    \"Impact: \" + update.impact,\n    \"What we are doing: \" + update.actions,\n    \"Next update by: \" + next.toISOString().slice(11, 16) + \" UTC\",\n  ].join(\"\\n\");\n}\n\nconst now = new Date(\"2030-01-01T14:05:00Z\");\nconsole.log(formatUpdate({\n  status: \"Investigating\",\n  impact: \"Some customers cannot upload files. Downloads work.\",\n  actions: \"We rolled back a recent change and are watching error rates.\",\n  nextUpdateMinutes: 30,\n}, now));\n\ntry {\n  formatUpdate({ status: \"Investigating\", impact: \"Uploads fail\" }, now);\n} catch (error) {\n  console.log(error.message);\n}",
        "explanation": "Runnable with node. The builder throws if an answer is missing; the second call shows that failure.",
        "walkthrough": [
          {
            "code": "const REQUIRED = [\"status\", \"impact\", \"actions\", \"nextUpdateMinutes\"];",
            "explanation": "The four questions every update must answer, written down once."
          },
          {
            "code": "const missing = REQUIRED.filter((key) => update[key] === undefined || update[key] === \"\");",
            "explanation": "Finds which answers are absent or empty, before anything is formatted."
          },
          {
            "code": "if (missing.length) throw new Error(\"Update not ready, missing: \" + missing.join(\", \"));",
            "explanation": "Fail fast, naming what to fix."
          },
          {
            "code": "const next = new Date(now.getTime() + update.nextUpdateMinutes * 60000);",
            "explanation": "Turns 'in 30 minutes' into a clock time customers can plan around."
          },
          {
            "code": "formatUpdate({ status: \"Investigating\", impact: \"Uploads fail\" }, now);",
            "explanation": "Failing call: no actions or cadence, so it is rejected."
          }
        ]
      },
      {
        "title": "Lint a draft update for guesses, firm ETAs, jargon and blame (runnable)",
        "code": "const RULES = [\n  { name: \"guessed cause\", pattern: /\\b(probably|i think|might be caused|likely caused)\\b/i },\n  { name: \"firm ETA\", pattern: /\\b(fixed (in|within|by)|resolved (in|within|by)|will be (fixed|back) (in|within|by))\\b/i },\n  { name: \"internal jargon\", pattern: /\\b(pod|shard|kube|oom|node pool|sev[0-9])\\b/i },\n  { name: \"blame\", pattern: /\\b(vendor's fault|their bug|someone pushed)\\b/i },\n];\n\nfunction lintUpdate(text) {\n  return RULES.filter((rule) => rule.pattern.test(text)).map((rule) => rule.name);\n}\n\nconst drafts = [\n  \"Uploads are failing because a pod hit OOM. Probably fixed within 10 minutes.\",\n  \"Some customers cannot upload files. We are investigating and will update you by 14:35 UTC.\",\n];\n\nfor (const draft of drafts) {\n  const problems = lintUpdate(draft);\n  console.log(problems.length ? \"BLOCKED: \" + problems.join(\", \") : \"OK to send\", \"|\", draft);\n}",
        "explanation": "Runnable with node. Failure case: the first draft has a guessed cause, a firm fix time and jargon, so it is blocked. Patterns are a starting list; a human still reads every update."
      }
    ],
    "howItWorks": "A communications track runs in parallel with the engineering track. A lead is named, posts the first acknowledgement, then runs a timer: at each promised time they ask the incident commander for confirmed facts and publish them in the four-part shape.\n\nStatus moves through stages: **Investigating** (we know there is a problem), **Identified** (we know the cause and are fixing), **Monitoring** (a fix is in, we are watching), **Resolved**. Each stage change is an update. Severity sets the cadence, commonly tighter for a full outage. Review drafts for guessing, promising and jargon before posting.",
    "whyItExists": "During an outage your words are the customer's only window into your system. Without discipline, engineers say nothing or say things that turn out wrong, and the damage outlasts the outage. A fixed shape and cadence also stop customers pinging support for status.",
    "whenToUse": "Every customer-visible incident, including degraded performance and partial failures, and for planned maintenance with downtime. Scale the effort: a minor issue gets one post and a resolution note; a major outage gets a named lead, tight cadence, direct messages and a written summary.",
    "whenNotToUse": "Do not broadcast failures caught before customer impact; an internal note is enough. Do not post speculation to look responsive; 'investigating' beats a confident wrong cause. Send sensitive details directly to named contacts, not the public page.",
    "commonMistakes": [
      "Waiting for the cause before saying anything; acknowledge impact first, cause later.",
      "Promising a fix time instead of an update time, then missing it and losing credibility.",
      "Posting a guessed root cause that proves wrong.",
      "Writing in internal terms (pod, shard, queue depth) instead of what the customer cannot do.",
      "Letting the engineer who is debugging also write the updates, so both suffer.",
      "Skipping the post-incident summary, or writing vague actions with no owner or date."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take a public outage post-mortem. Mark which of the four answers (status, impact, action, next update) each customer message contained."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the builder with a severity that caps the next-update time (for example 15 minutes for a full outage, 60 for degraded) and rejects anything later."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: write the comms plan for an invoice-export feature you delivered: channels, communications lead, first-message and 'resolved' templates."
      },
      {
        "difficulty": "Hard",
        "prompt": "Run a 30-minute tabletop drill: a teammate plays an angry customer and feeds changing facts (wrong cause, then the real one, a missed ETA). Post updates on time, then review which broke the rules."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page incident-communication runbook: roles, timers per severity, the four-part template, the banned-phrases list, who approves a post-incident summary, and its deadline."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What must every customer update during an incident contain?",
        "answer": "Status, customer impact, what you are doing, and when the next update will come. Meet the clock time even if the update is 'no change'."
      },
      {
        "question": "A customer demands to know the root cause and a fix time 10 minutes into an incident. What do you say?",
        "answer": "Give confirmed facts: impact, what is being done, and the next update time. Say the cause is under investigation and you will share it once confirmed. A wrong cause or missed ETA hurts more than an honest 'not yet'."
      },
      {
        "question": "Why separate the communications lead from the engineers fixing the incident?",
        "answer": "Debugging needs focus and good updates need time; if one person does both, updates slip. A separate lead also keeps one voice."
      },
      {
        "question": "Your early update named the database as the cause, and it was wrong. What now?",
        "answer": "Correct it plainly in the next update: say the earlier statement was wrong and give what is now confirmed. Quietly editing it would cost more trust than the mistake."
      },
      {
        "question": "What makes a post-incident summary good?",
        "answer": "Impact timeline, who was affected, confirmed cause, why detection or recovery took as long as it did, and actions with owners and dates. Blameless, no vague promises."
      },
      {
        "question": "As an FDE, how does your role differ from a vendor status page?",
        "answer": "A status page informs everyone at once; you hold the direct relationship: targeted messages to named contacts, impact translated for their stakeholders, follow-up on their questions."
      }
    ],
    "relatedTopics": [
      "incident-response",
      "root-cause-analysis",
      "runbooks",
      "on-call-fundamentals",
      "slos-and-slis"
    ],
    "keywords": [
      "incident communication",
      "status page",
      "post-incident summary",
      "update cadence",
      "communications lead",
      "customer trust",
      "blameless"
    ]
  },
  {
    "id": "long-term-maintenance",
    "title": "Long-term maintenance",
    "level": "beginner",
    "description": "Phase 17 (Production operations): keeping a delivered system healthy, secure and understandable for years, with clear owners, expiry tracking and a scheduled upkeep rhythm.",
    "explanation": "**Maintenance** is the work that keeps a delivered system working as the world around it changes: libraries get security fixes, certificates expire, cloud APIs are retired, traffic grows, people leave. Software does not wear out, but its environment moves, so an untouched system becomes unsafe, then broken. As an FDE you hand systems to a team that did not build them.\n\nThink of maintenance as five recurring jobs:\n- **Dependencies**: update in small steps, security fixes first. Small steps are easier to test and roll back.\n- **Expiring things**: TLS certificates, API keys and tokens, licenses, and runtime or library **end-of-life (EOL)** dates, after which no security fixes are published.\n- **Safety net**: tests and CI on every change.\n- **Knowledge**: current README, architecture notes, runbooks, and the *reasons* for decisions.\n- **Ownership**: a named team (not a person who may leave) that owns each system, with a contact route.\n\nThe key idea: **unowned and unscheduled work does not happen.** Everyone agrees dependencies should be updated, and nobody does it because no one is responsible and no date exists. So make maintenance concrete: put it in a list with an owner and a due date, run automated checks that fail loudly, and reserve capacity for it.\n\nTrack **technical debt** deliberately. Debt is a shortcut you chose and will pay for later (a hard-coded value, a skipped test, a pinned old library). Record it with its cost and a trigger ('revisit when volume doubles'). Plan early how the system is eventually retired.\n\n**What actually goes wrong in production:**\n- **The expired certificate.** Renewal was manual and nobody owns it. Fix: automated renewal plus an expiry alert weeks ahead that names an owner.\n- **The big-bang upgrade.** A runtime went EOL and years of dependencies must change at once. Fix: small regular updates and CI that proves each safe.\n- **The knowledge gap.** The one engineer who knew the integration left. Fix: docs updated in the same change as code, and a second person who has run the runbook.\n- **The silent decay.** A nightly job fails quietly for weeks. Fix: alert on missing success, not only on errors.",
    "analogy": "It is like owning a house: small, regular repairs and a list of what expires (the boiler service, the roof) cost far less than one emergency when the roof leaks.",
    "examples": [
      {
        "title": "Report everything expiring soon, with its owner (runnable)",
        "code": "const DAY = 86400000;\n\nfunction expiryReport(items, today, warnDays) {\n  return items\n    .map((item) => ({ ...item, days: Math.round((new Date(item.expires) - today) / DAY) }))\n    .filter((item) => item.days <= warnDays)\n    .sort((a, b) => a.days - b.days)\n    .map((item) => (item.days < 0 ? \"EXPIRED \" : \"\") + item.name + \" (\" + item.kind + \"): \" + item.days + \" days, owner \" + item.owner);\n}\n\nconst today = new Date(\"2030-01-01\");\nconst items = [\n  { name: \"api.example.com\", kind: \"tls cert\", expires: \"2030-01-10\", owner: \"platform\" },\n  { name: \"billing-api-key\", kind: \"api key\", expires: \"2029-12-28\", owner: \"payments\" },\n  { name: \"node 18 runtime\", kind: \"runtime eol\", expires: \"2030-03-30\", owner: \"platform\" },\n  { name: \"admin.example.com\", kind: \"tls cert\", expires: \"2031-01-01\", owner: \"platform\" },\n];\n\nfor (const line of expiryReport(items, today, 90)) console.log(line);",
        "explanation": "Runnable with node. 'Today' is passed in so the result is testable. One list of expired and near-expiry items with owners, most urgent first; run it on a schedule from CI.",
        "walkthrough": [
          {
            "code": "const DAY = 86400000;",
            "explanation": "Milliseconds in a day, used to turn a date difference into days."
          },
          {
            "code": ".map((item) => ({ ...item, days: Math.round((new Date(item.expires) - today) / DAY) }))",
            "explanation": "Adds days remaining; a negative number means it has already expired."
          },
          {
            "code": ".filter((item) => item.days <= warnDays)",
            "explanation": "Keeps items inside the 90-day warning window."
          },
          {
            "code": ".sort((a, b) => a.days - b.days)",
            "explanation": "Most urgent first, so the expired key is at the top."
          },
          {
            "code": "(item.days < 0 ? \"EXPIRED \" : \"\") + item.name + ... + item.owner",
            "explanation": "Every line names an owner; an alert with no owner is nobody's problem."
          }
        ]
      },
      {
        "title": "Audit for unowned, unreviewed or undocumented systems (runnable)",
        "code": "const DAY = 86400000;\n\nfunction audit(assets, today) {\n  const findings = [];\n  for (const asset of assets) {\n    if (!asset.owner) findings.push(asset.name + \": no owner\");\n    const sinceReview = Math.round((today - new Date(asset.lastReviewed)) / DAY);\n    if (sinceReview > 90) findings.push(asset.name + \": not reviewed for \" + sinceReview + \" days\");\n    if (asset.runbook === false) findings.push(asset.name + \": no runbook\");\n  }\n  return findings;\n}\n\nconst today = new Date(\"2030-06-01\");\nconst assets = [\n  { name: \"invoice-sync\", owner: \"payments\", lastReviewed: \"2030-05-10\", runbook: true },\n  { name: \"report-export\", owner: \"\", lastReviewed: \"2029-11-02\", runbook: false },\n];\n\nconst findings = audit(assets, today);\nconsole.log(findings.join(\"\\n\") || \"clean\");\nif (findings.length) console.log(\"exit code would be 1: fail the scheduled check\");",
        "explanation": "Runnable with node. Failure case: report-export has no owner, no review for about seven months and no runbook. In CI you would exit non-zero so the gap gets a ticket before an outage finds it."
      }
    ],
    "howItWorks": "A maintenance program is a loop. **Inventory** what exists (services, jobs, certificates, keys, dependencies, runtimes) with an owner for each. **Check automatically** on a schedule: dependency vulnerability scans, expiry reports, failing-job alerts, last-reviewed dates. **Triage** the findings into a backlog with due dates by risk: a known exploited vulnerability or an expiring certificate beats a cosmetic upgrade.\n\nThen **do the work in small, tested steps** through the normal pipeline (branch, CI, staged rollout, rollback ready), and **record** what changed and why. At handover, pass over the inventory, the schedule, the runbooks, the debt list and the contact route, and have the receiving team perform a real upkeep task (renew a certificate, bump a dependency) with you watching, not just read about it.",
    "whyItExists": "Many outages and breaches trace to neglected basics: expired certificates, unpatched known vulnerabilities, an unwatched job. These are predictable, so routine and ownership prevent them. In FDE work you leave, and the system must stay alive without you.",
    "whenToUse": "From the first release: set up automated checks and an owner list before handover, not after the first incident. Scale depth with risk: a payment path gets frequent reviews, an internal tool a lighter cadence.",
    "whenNotToUse": "Do not maintain what should be retired: if a system is unused, plan decommissioning rather than patching forever. Do not chase every major release; update for security, EOL or a needed feature. Do not let update bots merge untested changes into critical paths.",
    "commonMistakes": [
      "Treating handover as the end of the work and leaving no owner, schedule or contact route.",
      "Postponing dependency updates until a forced, risky multi-year jump.",
      "Relying on a person's memory for certificate and key renewals instead of automated checks.",
      "Documenting once and never reviewing, so docs describe a system that no longer exists.",
      "Alerting only on errors, so a job that stops running raises no alarm.",
      "Keeping technical debt in heads with no recorded cost or trigger."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List ten things in a web service that can expire or reach end-of-life. For each, say what breaks and who should own it."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the expiry report to read a JSON file and exit non-zero if anything is expired or due within 14 days; take 'today' as an argument."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: write the maintenance sheet for a small service you built: inventory with owners, monthly checklist, update routine, top three expiry dates."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it in a sandbox: let a test certificate expire, silently stop a scheduled job, make a big version jump. Note whether your checks caught each, and add the missing alert."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page maintenance handover note: inventory, schedule, owners, how to renew each expiring item, debt list, your support window, and what you will not support."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does long-term maintenance include after a system is delivered?",
        "answer": "Security and dependency updates, tracking expiring items such as certificates, keys and runtime end-of-life dates, keeping tests, CI and documentation current, managing technical debt, and a named owner with a contact route. "
      },
      {
        "question": "Why prefer small frequent dependency updates over occasional large ones?",
        "answer": "A small update has few changes, so a failure is easy to find and roll back. A large jump bundles many breaking changes and gets postponed until a vulnerability or end-of-life date forces it."
      },
      {
        "question": "How would you prevent an expired-certificate outage?",
        "answer": "Automate renewal where possible, and separately monitor expiry with an alert weeks ahead naming an owner, since automation also fails silently. Keep a full inventory so forgotten certificates are included."
      },
      {
        "question": "You inherit a system with no owner, no docs and old dependencies. Where do you start?",
        "answer": "First find or assign an owner, because nothing else happens without one. Then inventory what exists, check for known vulnerabilities and expiring items, and fix the highest risks. Add tests and a runbook, then plan upgrades in small steps."
      },
      {
        "question": "How do you decide between upgrading, patching and retiring a system?",
        "answer": "Weigh risk, cost and use. Unused or replaceable: retire it. Critical and supported: upgrade regularly. Stuck on an unsupported runtime: patching only buys time, so plan a migration with a date. Record the decision."
      },
      {
        "question": "How do you hand over a system so maintenance really continues?",
        "answer": "Give an inventory with owners, a task schedule, runbooks, a debt list and a support window. Then make them perform a real upkeep task while you observe."
      }
    ],
    "relatedTopics": [
      "runbooks",
      "on-call-fundamentals",
      "incident-response",
      "customer-incident-communication"
    ],
    "keywords": [
      "maintenance",
      "technical debt",
      "dependency updates",
      "certificate expiry",
      "end-of-life",
      "handover",
      "ownership",
      "runbook"
    ]
  }
];
