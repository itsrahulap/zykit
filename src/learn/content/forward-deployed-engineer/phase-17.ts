import type { Topic } from "../../types/content";

export const phase17Topics: Topic[] = [
  {
    "id": "production-release-management",
    "title": "Production release management",
    "level": "beginner",
    "description": "Phase 17 (Production operations): shipping changes to customers in a controlled, repeatable and reversible way.",
    "explanation": "Release management is the process of getting code from a developer's machine into production safely. A good release is small, tested, announced and easy to undo.\n\n- Ship small changes often. Small releases are easier to understand and roll back.\n- Use a pipeline that builds, tests and deploys the same way every time.\n- Separate **deploy** (code is live) from **release** (users see it) with **feature flags**.\n- Have a rollback plan before you start.\n- Write release notes and tell the customer about risky changes.",
    "analogy": "It is like a flight checklist: the same steps every time, and a plan for turning back.",
    "examples": [
      {
        "title": "A feature flag check",
        "code": "const flags = { newReportPage: false };\n\nfunction renderReport(user) {\n  return flags.newReportPage ? \"new page for \" + user : \"old page for \" + user;\n}\n\nconsole.log(renderReport(\"ana\"));",
        "language": "javascript",
        "explanation": "The new code can be deployed turned off, then switched on later without another deploy."
      }
    ],
    "howItWorks": "A change is merged, the pipeline builds and tests it, it is deployed to staging and then production, and the team watches key metrics. If they worsen, you roll back or turn the flag off.",
    "whyItExists": "Most outages follow a change, so controlling change controls risk.",
    "whenToUse": "Use it for every production change, with more ceremony for riskier ones.",
    "whenNotToUse": "Do not add heavy approval steps to tiny low-risk changes. That slows the team without adding safety.",
    "commonMistakes": [
      "Big releases that bundle many changes and are hard to debug.",
      "No tested rollback path.",
      "Releasing on Friday evening with nobody watching."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Write a release checklist for a service: tests, migration check, rollback step, who to notify, what to watch afterward."
      },
      {
        "difficulty": "Medium",
        "prompt": "Add a feature flag to a small app read from an environment variable, and show the behavior flip without a code change."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between deploy and release?",
        "answer": "Deploy puts the code on production servers. Release makes the feature visible to users. Feature flags let you separate the two."
      },
      {
        "question": "How do you make releases safer?",
        "answer": "Keep them small, automate tests and deployment, use flags or gradual rollouts, monitor after release, and keep a quick rollback."
      }
    ],
    "relatedTopics": [
      "canary-releases",
      "zero-downtime-deployments"
    ],
    "keywords": [
      "release",
      "feature flags",
      "rollback",
      "pipeline"
    ]
  },
  {
    "id": "backward-compatibility",
    "title": "Backward compatibility",
    "level": "beginner",
    "description": "Phase 17 (Production operations): changing a system without breaking the clients that already depend on it.",
    "explanation": "A change is **backward compatible** if existing clients keep working without any update. This matters because you cannot upgrade every customer system at the same time.\n\n- Adding an optional field or a new endpoint is usually safe.\n- Removing or renaming a field, changing a type, or making an optional field required is breaking.\n- Clients should ignore fields they do not know.\n- When you must break something, **version** the API and give a deprecation period.",
    "analogy": "It is like a phone charger port: new phones can add features, but the old cables should still fit.",
    "examples": [
      {
        "title": "Tolerant reader",
        "code": "function readUser(payload) {\n  return {\n    id: payload.id,\n    name: payload.name ?? payload.full_name ?? \"unknown\",\n  };\n}\n\nconsole.log(readUser({ id: 1, full_name: \"Ana Silva\", extra: true }));",
        "language": "javascript",
        "explanation": "It accepts the old and new field name and ignores unknown fields, so either server version works."
      }
    ],
    "howItWorks": "Make additive changes first, keep old behavior while both versions run, move clients over, then remove the old behavior later. This is often called expand, then contract.",
    "whyItExists": "Customers run many versions of clients and integrations, and a breaking change can stop their business.",
    "whenToUse": "Use it for any API, event format, file format or database column that others rely on.",
    "whenNotToUse": "A private, single-owner interface that you can update everywhere in one release does not need long compatibility windows.",
    "commonMistakes": [
      "Renaming a field because the old name looks ugly.",
      "Changing the meaning of a value while keeping its name.",
      "Removing something without checking who still uses it."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Given a JSON API response, list three changes that are safe and three that break clients."
      },
      {
        "difficulty": "Medium",
        "prompt": "Rename a field from `name` to `fullName` in a small API by returning both for a while, update a client, then remove the old one."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Is adding a field to an API response breaking?",
        "answer": "Usually not, if clients ignore unknown fields. Removing, renaming or changing the type of a field is breaking."
      },
      {
        "question": "How do you retire an old API version?",
        "answer": "Announce deprecation with a date, monitor who still calls it, help them migrate, and only then remove it."
      }
    ],
    "relatedTopics": [
      "database-migration-safety",
      "zero-downtime-deployments"
    ],
    "keywords": [
      "compatibility",
      "versioning",
      "deprecation",
      "API"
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
    "explanation": "In a **blue-green deployment** you keep two identical production environments. Blue serves users now. You deploy the new version to green, test it, then switch traffic from blue to green all at once.\n\nIf green has problems, you switch back to blue immediately, which makes rollback very fast. The cost is running double the infrastructure during the switch, and shared things like the database must work with both versions.",
    "analogy": "It is like having a spare stage ready: set up the next act behind the curtain, then swap stages in one move.",
    "examples": [
      {
        "title": "Switching a pointer",
        "code": "const environments = { blue: \"v1\", green: \"v2\" };\nlet live = \"blue\";\n\nfunction switchTo(name) {\n  live = name;\n  return \"serving \" + environments[live];\n}\n\nconsole.log(switchTo(\"green\"));\nconsole.log(switchTo(\"blue\"));",
        "language": "javascript",
        "explanation": "The switch is just changing which environment the router points to, and switching back is the same step."
      }
    ],
    "howItWorks": "Deploy to the idle environment, run smoke tests, change the load balancer or DNS to point at it, watch metrics, and keep the old one for a while as the fallback.",
    "whyItExists": "It gives a fast, low-risk rollback and lets you test the new version in a production-like setting before users hit it.",
    "whenToUse": "Use it when you want an instant switch and instant rollback, and can afford the extra capacity.",
    "whenNotToUse": "Do not use it when a database change is not compatible with both versions, or when the cost of doubling is too high.",
    "commonMistakes": [
      "Shared database changes that break the old environment, so rollback fails.",
      "Environments that drift apart so green is not really identical.",
      "Shutting down blue immediately."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the steps of a blue-green release, marking where traffic switches and where rollback happens."
      },
      {
        "difficulty": "Medium",
        "prompt": "Run two versions of a small server on different ports and a tiny proxy whose target you can flip between them with a command."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the main benefit of blue-green?",
        "answer": "Rollback is just switching traffic back to the old environment, so it is fast and low risk."
      },
      {
        "question": "What is the hardest part?",
        "answer": "Data. Both versions share the database, so schema changes must be compatible with both, and in-flight sessions need care."
      }
    ],
    "relatedTopics": [
      "canary-releases",
      "zero-downtime-deployments"
    ],
    "keywords": [
      "blue-green",
      "rollback",
      "traffic switch"
    ]
  },
  {
    "id": "canary-releases",
    "title": "Canary releases",
    "level": "beginner",
    "description": "Phase 17 (Production operations): sending a new version to a small share of traffic first to catch problems early.",
    "explanation": "A **canary release** sends a small percentage of users (say 5 percent) to the new version while everyone else stays on the old one. You compare errors and latency between them. If it looks healthy, increase the share step by step. If not, send everyone back.\n\nIt limits how many people a bad release can hurt. It needs good monitoring, because you must be able to see the difference.",
    "analogy": "It is like canaries in a coal mine: a small group meets the danger first, so everyone else is warned.",
    "examples": [
      {
        "title": "Deterministic percentage rollout",
        "code": "function inCanary(userId, percent) {\n  let hash = 0;\n  for (const char of String(userId)) {\n    hash = (hash * 31 + char.charCodeAt(0)) % 100;\n  }\n  return hash < percent;\n}\n\nconsole.log(inCanary(\"user-42\", 10), inCanary(\"user-42\", 100));",
        "language": "javascript",
        "explanation": "Hashing the user id means each user consistently gets the same version as the percentage grows."
      }
    ],
    "howItWorks": "A router or flag system picks users for the new version. Dashboards compare error rate and latency of the two groups. Automation or a person increases the share or rolls back.",
    "whyItExists": "Tests cannot find every problem. Real traffic can, and canaries limit the damage while you learn.",
    "whenToUse": "Use it for risky changes to busy services where you have clear health metrics.",
    "whenNotToUse": "Do not use it when you cannot measure health, or traffic is too low for the comparison to mean anything.",
    "commonMistakes": [
      "No agreed success metrics, so nobody knows if the canary is good.",
      "Random assignment per request, so one user flips between versions.",
      "Ramping up faster than metrics can show a problem."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Define three metrics and thresholds that would make you abort a canary for an API."
      },
      {
        "difficulty": "Medium",
        "prompt": "Use the hash function to route 10 percent of 1000 fake users to v2, and check the actual share is close to 10 percent."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How does a canary differ from blue-green?",
        "answer": "A canary shifts traffic gradually to learn from a small group, while blue-green switches all traffic at once and relies on fast rollback."
      },
      {
        "question": "What makes a canary decision good?",
        "answer": "Pre-agreed health metrics, enough traffic to compare, and a quick automatic or manual rollback."
      }
    ],
    "relatedTopics": [
      "blue-green-deployments",
      "production-release-management"
    ],
    "keywords": [
      "canary",
      "gradual rollout",
      "monitoring"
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
    "explanation": "**Availability** is the share of time the system can serve requests. **Reliability** is how consistently it does the right thing. Parts will always fail, so the aim is to keep working anyway.\n\n- Remove **single points of failure** with redundancy (multiple instances, zones).\n- Use **timeouts, retries with backoff and circuit breakers** so one failing dependency does not drag everything down.\n- **Degrade gracefully**: show cached or partial data instead of an error.\n- Make retried requests safe with **idempotency**.",
    "analogy": "It is like a hospital with a backup generator: one failure should not shut anything off.",
    "examples": [
      {
        "title": "Retry with backoff",
        "code": "async function retry(fn, attempts = 3) {\n  for (let i = 0; i < attempts; i++) {\n    try {\n      return await fn();\n    } catch (error) {\n      if (i === attempts - 1) throw error;\n      await new Promise((resolve) => setTimeout(resolve, 200 * 2 ** i));\n    }\n  }\n}",
        "language": "javascript",
        "explanation": "It waits longer after each failure and gives up after the last attempt by rethrowing the error."
      }
    ],
    "howItWorks": "Replicate components, detect failures with health checks, route around bad parts, and limit how far a failure can spread.",
    "whyItExists": "Customers depend on the system for their work, and every outage costs trust and money.",
    "whenToUse": "Apply it in proportion to your SLOs. Critical paths get the most redundancy.",
    "whenNotToUse": "Do not pay for multi-region redundancy for an internal tool that can be down for an hour.",
    "commonMistakes": [
      "Retrying instantly and making an overload worse.",
      "Retrying non-idempotent actions and creating duplicates.",
      "Assuming a redundant setup works without ever testing a failure."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw your service's dependencies and mark every single point of failure."
      },
      {
        "difficulty": "Medium",
        "prompt": "Wrap a flaky function with retry and a timeout, and test it against a stub that fails twice then succeeds."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a circuit breaker?",
        "answer": "It stops calls to a failing dependency for a while so the system fails fast and the dependency can recover, then tries again carefully."
      },
      {
        "question": "Why must retried operations be idempotent?",
        "answer": "A retry may repeat a request that actually succeeded. Idempotency ensures doing it twice has the same effect as once."
      }
    ],
    "relatedTopics": [
      "slos-and-slis",
      "disaster-recovery"
    ],
    "keywords": [
      "availability",
      "redundancy",
      "circuit breaker",
      "graceful degradation"
    ]
  },
  {
    "id": "disaster-recovery",
    "title": "Disaster recovery",
    "level": "beginner",
    "description": "Phase 17 (Production operations): the plan and practice for bringing a system back after a major failure.",
    "explanation": "Disaster recovery (DR) covers large failures such as losing a data center, a region, or data to corruption or ransomware.\n\nTwo numbers drive the plan:\n- **RPO** (recovery point objective): how much data you can afford to lose, measured in time.\n- **RTO** (recovery time objective): how long you can be down.\n\nShorter RPO and RTO cost more. Common options go from cheap backup and restore, to a warm standby, to running active copies in two regions. A plan only counts if you have practiced it.",
    "analogy": "It is like a fire drill: the plan exists, and everyone has actually walked the route.",
    "examples": [
      {
        "title": "Check RPO from the latest backup",
        "code": "const rpoMinutes = 15;\nconst lastBackup = new Date(Date.now() - 22 * 60 * 1000);\nconst ageMinutes = (Date.now() - lastBackup) / 60000;\n\nconsole.log(ageMinutes <= rpoMinutes ? \"within RPO\" : \"RPO violated: \" + Math.round(ageMinutes) + \" min\");",
        "language": "javascript",
        "explanation": "Comparing the age of the last backup with the RPO tells you whether you could meet your promise now."
      }
    ],
    "howItWorks": "Data is copied to another location on a schedule or continuously. When disaster hits, you start the recovery environment, restore data, switch traffic and verify.",
    "whyItExists": "Some failures take down everything in one place, and redundancy inside that place does not help.",
    "whenToUse": "Use it for any system whose loss would hurt the customer badly. Set RPO and RTO with the business first.",
    "whenNotToUse": "Do not build expensive hot standbys when the business is fine with a few hours of downtime.",
    "commonMistakes": [
      "Having a plan that was never rehearsed.",
      "Keeping backups only in the same region or account as production.",
      "Setting RPO and RTO without asking the business."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For an order system, propose an RPO and RTO and pick a DR option with a one-line reason."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a step-by-step recovery runbook for restoring a database from backup in a new environment and time a practice run."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What are RPO and RTO?",
        "answer": "RPO is the maximum acceptable data loss in time. RTO is the maximum acceptable downtime."
      },
      {
        "question": "How do you know your DR plan works?",
        "answer": "You test it regularly with real drills, measure the actual recovery time, and fix the gaps you find."
      }
    ],
    "relatedTopics": [
      "backup-verification",
      "availability-and-reliability"
    ],
    "keywords": [
      "disaster recovery",
      "RPO",
      "RTO",
      "failover"
    ]
  },
  {
    "id": "backup-verification",
    "title": "Backup verification",
    "level": "beginner",
    "description": "Phase 17 (Production operations): proving that backups can really be restored before you need them.",
    "explanation": "A backup you have never restored is only a hope. Verification means regularly restoring it and checking the result.\n\n- Automate backups and alert if one fails or is late.\n- Restore into a separate environment on a schedule.\n- Run checks: row counts, recent records present, app smoke test.\n- Keep copies in a different account or region and protect them from deletion.\n- Time the restore so you know your real recovery time.",
    "analogy": "It is like testing a spare tire before the road trip, not on the side of the highway.",
    "examples": [
      {
        "title": "Compare restored data to the source",
        "code": "function verifyRestore(source, restored) {\n  const problems = [];\n  if (restored.rowCount !== source.rowCount) problems.push(\"row count differs\");\n  if (restored.latestId !== source.latestId) problems.push(\"latest record missing\");\n  return problems.length ? problems : [\"restore verified\"];\n}\n\nconsole.log(verifyRestore({ rowCount: 100, latestId: 9 }, { rowCount: 100, latestId: 9 }));",
        "language": "javascript",
        "explanation": "Simple sanity checks catch empty, partial or stale restores."
      }
    ],
    "howItWorks": "A scheduled job restores the latest backup to a scratch environment, runs checks, records the result and restore time, and alerts on failure.",
    "whyItExists": "Backups fail silently: wrong paths, expired credentials, corrupt files. You find out only when you restore.",
    "whenToUse": "Use it for every backup that protects important data.",
    "whenNotToUse": "Not needed for data you can regenerate cheaply, like caches.",
    "commonMistakes": [
      "Checking that the backup job ran, but never that it restores.",
      "Storing backups next to the data they protect.",
      "Not tracking how long a restore takes."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Back up a small SQLite or Postgres database and restore it into a new database."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a script that restores the latest dump, runs three count checks and prints pass or fail with the restore duration."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why test restores and not just backups?",
        "answer": "A backup can complete but be unusable. Only a restore proves the data is complete and the process works."
      },
      {
        "question": "Where should backups be stored?",
        "answer": "In a separate location or account from production, with access limits and retention, so one incident cannot destroy both."
      }
    ],
    "relatedTopics": [
      "disaster-recovery",
      "database-migration-safety"
    ],
    "keywords": [
      "backup",
      "restore",
      "verification",
      "retention"
    ]
  },
  {
    "id": "performance-optimization",
    "title": "Performance optimization",
    "level": "beginner",
    "description": "Phase 17 (Production operations): finding and fixing the real bottleneck in a slow production system.",
    "explanation": "Performance work follows a loop: **measure, find the bottleneck, change one thing, measure again**.\n\n- Look at **latency percentiles** (p50, p95, p99), not just the average. Slow tail requests hurt real users.\n- Typical causes: slow database queries (missing index, N+1 queries), too many network calls, heavy work in a request, no caching.\n- Fixes: add indexes, batch calls, cache results, move heavy work to background jobs.",
    "analogy": "It is like fixing a slow commute: find the one bad intersection instead of buying a faster car.",
    "examples": [
      {
        "title": "Time an operation and report percentiles",
        "code": "function percentile(values, p) {\n  const sorted = [...values].sort((a, b) => a - b);\n  return sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))];\n}\n\nconst timesMs = [20, 22, 25, 21, 24, 23, 400, 22, 26, 21];\nconsole.log(\"p50\", percentile(timesMs, 50), \"p95\", percentile(timesMs, 95));",
        "language": "javascript",
        "explanation": "The average hides the one 400 ms request, but p95 shows it."
      }
    ],
    "howItWorks": "Use monitoring, traces and profilers to see where time goes. Fix the largest piece first, confirm the improvement, and stop when you meet the target.",
    "whyItExists": "Slow systems frustrate users and cost more to run. The slowest parts are usually few.",
    "whenToUse": "Use it when metrics miss the SLO, users complain, or costs rise with load.",
    "whenNotToUse": "Do not optimize code that is not on the slow path, or trade clarity for tiny gains.",
    "commonMistakes": [
      "Optimizing without measuring.",
      "Watching the average instead of p95 or p99.",
      "Changing many things at once, so you cannot tell what helped."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take a query that is slow on a 100k row table, run EXPLAIN, and add an index to make it fast."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write an endpoint with an N+1 query pattern, measure it, then rewrite it with one joined query and compare the timings."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why look at p99 latency?",
        "answer": "Averages hide slow outliers. The p99 shows what the unluckiest 1 percent of users experience, which often reveals real problems."
      },
      {
        "question": "What is an N+1 query problem?",
        "answer": "Running one query for a list and then one more per item. It is fixed by loading the data in a single joined or batched query."
      }
    ],
    "relatedTopics": [
      "resource-utilization",
      "production-debugging"
    ],
    "keywords": [
      "latency",
      "percentiles",
      "profiling",
      "N+1"
    ]
  },
  {
    "id": "resource-utilization",
    "title": "Resource utilization",
    "level": "beginner",
    "description": "Phase 17 (Production operations): watching CPU, memory, disk and network to size systems and spot trouble early.",
    "explanation": "Resource utilization is how much of the CPU, memory, disk and network the system is using. It tells you when to scale and when something is wrong.\n\n- A steady climb in memory suggests a **leak**.\n- Constantly high CPU means you need more capacity or better code.\n- A full disk or exhausted connection pool can cause outages.\n- Very low usage means you may be paying for too much.\n\nTrack the trend, set alerts before limits are reached, and plan **headroom** for spikes.",
    "analogy": "It is like a car dashboard: fuel and temperature gauges warn you before the engine stops.",
    "examples": [
      {
        "title": "Read memory use in Node",
        "code": "const used = process.memoryUsage();\nconst heapMb = Math.round(used.heapUsed / 1024 / 1024);\nconsole.log(\"heap used MB:\", heapMb);\n\nif (heapMb > 500) {\n  console.log(\"warning: heap above threshold\");\n}",
        "language": "javascript",
        "explanation": "Sampling these numbers over time reveals whether memory grows without bound."
      }
    ],
    "howItWorks": "Agents or the platform collect metrics every few seconds into a monitoring system. Dashboards show trends, and alerts fire when values cross thresholds or grow abnormally.",
    "whyItExists": "Capacity problems build up slowly and then cause sudden outages. Metrics give early warning.",
    "whenToUse": "Use it on every production service, and review it when load changes.",
    "whenNotToUse": "Do not alert on every small spike. Alert on sustained levels or trends that matter.",
    "commonMistakes": [
      "Alerting at 100 percent, when it is already too late.",
      "Watching CPU but ignoring memory, disk and connection pools.",
      "Sizing for average load rather than peak."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Log process memory every second for a minute while a loop appends to an array, and observe the growth."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a script that samples CPU and memory and prints a warning when a value is above 80 percent for three samples in a row."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How can you tell a memory leak from normal use?",
        "answer": "Normal use rises and falls with load. A leak keeps rising over time and never drops back, even when load is low."
      },
      {
        "question": "What is headroom?",
        "answer": "Spare capacity above normal load, so the system can absorb spikes without failing."
      }
    ],
    "relatedTopics": [
      "performance-optimization",
      "cloud-cost-management"
    ],
    "keywords": [
      "CPU",
      "memory",
      "capacity",
      "headroom"
    ]
  },
  {
    "id": "cloud-cost-management",
    "title": "Cloud cost management",
    "level": "beginner",
    "description": "Phase 17 (Production operations): understanding what the cloud bill is made of and removing waste.",
    "explanation": "Cloud bills grow quietly. Cost management means knowing who spends what and why.\n\n- **Tag** resources by team, project and environment so costs can be traced.\n- Find waste: idle servers, oversized instances, unattached disks, old snapshots, forgotten test environments.\n- Right-size instances to match real utilization.\n- Use schedules to turn off non-production resources at night.\n- Set **budgets and alerts** so surprises are caught early.\n- Watch data transfer, which is often an unexpected cost.",
    "analogy": "It is like a household electricity bill: turning off unused lights saves more than haggling over the rate.",
    "examples": [
      {
        "title": "Find untagged resources",
        "code": "const resources = [\n  { id: \"vm-1\", tags: { team: \"data\" } },\n  { id: \"vm-2\", tags: {} },\n  { id: \"disk-9\", tags: { team: \"web\" } },\n];\n\nconst untagged = resources.filter((r) => !r.tags.team).map((r) => r.id);\nconsole.log(\"untagged:\", untagged);",
        "language": "javascript",
        "explanation": "Untagged resources cannot be assigned to an owner, so they are the first to review."
      }
    ],
    "howItWorks": "Billing reports are broken down by tag. You review top spenders, compare cost with utilization, remove or shrink waste, and track the result.",
    "whyItExists": "It is easy to create resources and forget them, and customers care about the running cost of what you build.",
    "whenToUse": "Use it regularly, and design for cost from the start of a project.",
    "whenNotToUse": "Do not cut costs in ways that break reliability or your SLOs.",
    "commonMistakes": [
      "Leaving test environments running all weekend.",
      "No tags, so nobody knows who owns a cost.",
      "Ignoring data transfer and logging costs."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List five common sources of cloud waste and how to detect each one."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a script over a list of fake resources that flags those with no owner tag or under 5 percent average CPU."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is right-sizing?",
        "answer": "Matching instance size to actual usage, so you are not paying for capacity you do not use."
      },
      {
        "question": "Why tag cloud resources?",
        "answer": "Tags attribute cost to teams or projects and make it possible to find owners and clean up unused resources."
      }
    ],
    "relatedTopics": [
      "resource-utilization"
    ],
    "keywords": [
      "cloud cost",
      "tagging",
      "right-sizing",
      "budgets"
    ]
  },
  {
    "id": "production-debugging",
    "title": "Production debugging",
    "level": "beginner",
    "description": "Phase 17 (Production operations): investigating live problems using logs, metrics and traces without making things worse.",
    "explanation": "Debugging in production is different: you usually cannot attach a debugger or change the system freely. You rely on **observability**: logs, metrics and traces.\n\n- Start from the symptom and a time window. What changed? Check recent deployments first.\n- **Logs** show events, **metrics** show trends, and **traces** show the path of one request across services.\n- Use a **correlation id** on each request so you can follow it through logs.\n- Form a hypothesis, test it with data, and change one thing at a time.\n- Protect user data: never log secrets or personal information.",
    "analogy": "It is like a detective working from security footage and receipts, since you cannot ask the crime to happen again.",
    "examples": [
      {
        "title": "Structured log with correlation id",
        "code": "function log(level, message, fields) {\n  console.log(JSON.stringify({ time: new Date().toISOString(), level, message, ...fields }));\n}\n\nconst requestId = \"req-123\";\nlog(\"info\", \"payment started\", { requestId, orderId: 42 });\nlog(\"error\", \"payment failed\", { requestId, reason: \"card_declined\" });",
        "language": "javascript",
        "explanation": "JSON logs with a shared request id can be searched and followed across a whole request."
      }
    ],
    "howItWorks": "Narrow down where the problem is with metrics, find example requests through logs by id, follow the trace to the slow or failing step, then reproduce it in a safe environment.",
    "whyItExists": "Some bugs only appear with real data and real load, and you must find them without breaking live users.",
    "whenToUse": "Use it when a live issue cannot be reproduced locally.",
    "whenNotToUse": "Do not experiment directly on production when you can reproduce the problem in staging.",
    "commonMistakes": [
      "Changing several things at once while guessing.",
      "Logging secrets or personal data.",
      "No correlation ids, so requests cannot be tied together."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Add a request id to every log line in a small server and return it in a response header."
      },
      {
        "difficulty": "Medium",
        "prompt": "Given a log file in JSON lines, write a script that finds all lines for one request id and prints the time between the first and last."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between logs, metrics and traces?",
        "answer": "Logs are individual events, metrics are numeric measurements over time, and traces follow one request through many services."
      },
      {
        "question": "What do you check first when something suddenly breaks?",
        "answer": "What changed recently, such as a deployment, config change or traffic spike, then use metrics and logs to confirm."
      }
    ],
    "relatedTopics": [
      "root-cause-analysis",
      "runbooks"
    ],
    "keywords": [
      "observability",
      "logs",
      "traces",
      "correlation id"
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
    "description": "Phase 17 (Production operations): being reachable to respond to production problems, sustainably and calmly.",
    "explanation": "On-call means being the person who responds when an alert fires outside normal work. Done well, it is calm and fair.\n\n- Page only for things that need a human **now**. Everything else becomes a ticket for working hours.\n- Rotate the duty so no one carries it all, with a backup person.\n- Know the escalation path and ask for help early.\n- Use runbooks and keep a log of what you did.\n- Hand over clearly at the end of a shift and reduce noisy alerts afterward.",
    "analogy": "It is like being the duty doctor: ready to respond, with colleagues to call and clear rules on what counts as an emergency.",
    "examples": [
      {
        "title": "Decide whether an alert should page",
        "code": "function route(alert) {\n  if (alert.userImpact && alert.severity <= 2) return \"page now\";\n  if (alert.userImpact) return \"notify channel\";\n  return \"create ticket\";\n}\n\nconsole.log(route({ userImpact: true, severity: 1 }));\nconsole.log(route({ userImpact: false, severity: 3 }));",
        "language": "javascript",
        "explanation": "Paging only on user impact keeps alerts meaningful and protects people's sleep."
      }
    ],
    "howItWorks": "A paging tool alerts the person on the schedule. If they do not acknowledge, it escalates to the backup. After the shift, noisy or unclear alerts are fixed.",
    "whyItExists": "Production runs around the clock, and someone must be able to respond quickly.",
    "whenToUse": "Use it for any service customers rely on outside business hours.",
    "whenNotToUse": "Do not make a single person permanently on call, or page for issues that can wait until morning.",
    "commonMistakes": [
      "Alerts that fire often and mean nothing, causing alert fatigue.",
      "Struggling alone instead of escalating.",
      "No handover notes, so the next person starts blind."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List five alerts for a service and mark each as page now, notify, or ticket."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a handover note template and fill it in for a pretend shift with one incident and one open issue."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is alert fatigue?",
        "answer": "When too many unimportant alerts make people ignore or mute them, so real problems get missed. Fix it by removing or tuning noisy alerts."
      },
      {
        "question": "What should you do if you do not know how to fix an issue?",
        "answer": "Escalate early to a teammate or the owner, share what you have checked so far, and keep communicating."
      }
    ],
    "relatedTopics": [
      "runbooks",
      "incident-response"
    ],
    "keywords": [
      "on-call",
      "paging",
      "escalation",
      "alert fatigue"
    ]
  },
  {
    "id": "customer-incident-communication",
    "title": "Customer incident communication",
    "level": "beginner",
    "description": "Phase 17 (Production operations): telling customers what is happening during and after an outage, clearly and honestly.",
    "explanation": "During an incident, customers mostly want to know: is it broken, does it affect me, what are you doing, and when will you update me again?\n\n- Acknowledge quickly, even before you know the cause.\n- Use plain language about customer impact, not internal jargon.\n- Give regular updates on a promised schedule, even if the update is 'no change'.\n- Do not guess at the cause or give a firm time to fix unless you are confident.\n- After resolution, send a summary with what happened and what you are changing.",
    "analogy": "It is like a pilot announcement during a delay: short, honest, and regular, so passengers stay calm.",
    "examples": [
      {
        "title": "Status update template",
        "code": "const update = {\n  status: \"Investigating\",\n  impact: \"Some users cannot upload files.\",\n  actions: \"We rolled back a recent change and are watching results.\",\n  nextUpdate: \"In 30 minutes, or sooner if things change.\",\n};\n\nconsole.log(Object.values(update).join(\"\\n\"));",
        "language": "javascript",
        "explanation": "Every update answers the same four questions: status, impact, action and when the next update comes."
      }
    ],
    "howItWorks": "A named communicator posts to a status page and contacts affected customers, taking facts from the incident lead. Updates follow a fixed rhythm until resolved, then a follow-up report is shared.",
    "whyItExists": "Silence makes outages feel worse. Honest, steady communication keeps customer trust even when things break.",
    "whenToUse": "Use it for any incident that customers can notice.",
    "whenNotToUse": "Do not announce internal issues that have no customer impact, or share unconfirmed technical theories.",
    "commonMistakes": [
      "Going silent while engineers work.",
      "Blaming a vendor or a person in public.",
      "Promising a fix time and missing it."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Rewrite this update in plain language: 'The Kafka consumer lag caused a partition rebalance storm.'"
      },
      {
        "difficulty": "Medium",
        "prompt": "Write the full set of messages for a 2-hour outage: first notice, one progress update, resolution and a short follow-up report."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What should an incident update contain?",
        "answer": "Current status, customer impact, what you are doing, and when the next update will arrive."
      },
      {
        "question": "Should you share the cause before you are sure?",
        "answer": "No. Say you are investigating. A wrong explanation that you later retract damages trust more than waiting."
      }
    ],
    "relatedTopics": [
      "incident-response",
      "root-cause-analysis"
    ],
    "keywords": [
      "status page",
      "customer updates",
      "transparency"
    ]
  },
  {
    "id": "long-term-maintenance",
    "title": "Long-term maintenance",
    "level": "beginner",
    "description": "Phase 17 (Production operations): keeping a delivered system healthy, secure and understandable for years.",
    "explanation": "Shipping is the start. Systems must be kept healthy after handover, often by a team that did not build them.\n\n- **Update dependencies** regularly, especially security fixes, in small steps.\n- Keep **docs and runbooks** current, with architecture notes and the reasons behind decisions.\n- Keep tests and a CI pipeline so changes stay safe.\n- Track **technical debt** and pay it down on a schedule.\n- Plan for expiring things: certificates, API keys, runtime and library end-of-life dates.\n- Define clear ownership: who maintains it and how to contact them.",
    "analogy": "It is like owning a house: regular small repairs are cheaper than letting the roof fail.",
    "examples": [
      {
        "title": "Flag certificates that expire soon",
        "code": "const certs = [\n  { name: \"api.example.com\", expires: \"2030-01-10\" },\n  { name: \"admin.example.com\", expires: \"2030-01-30\" },\n];\n\nconst today = new Date(\"2030-01-01\");\nfor (const cert of certs) {\n  const days = Math.round((new Date(cert.expires) - today) / 86400000);\n  if (days < 30) console.log(cert.name, \"expires in\", days, \"days\");\n}",
        "language": "javascript",
        "explanation": "Checking expiry dates on a schedule avoids the classic outage caused by an expired certificate."
      }
    ],
    "howItWorks": "Schedule recurring work: dependency updates, security patches, expiry checks, backup restores and doc reviews. Keep an owner list and a backlog for debt.",
    "whyItExists": "Unmaintained systems rot: dependencies become vulnerable, knowledge disappears and small fixes become big rewrites.",
    "whenToUse": "Plan for it from the first delivery, and agree on it explicitly in the handover.",
    "whenNotToUse": "Do not rewrite a working system just because it is old. Fix what is risky or costly first.",
    "commonMistakes": [
      "Ignoring updates until a security issue forces a huge upgrade.",
      "Leaving no documentation or owner after handover.",
      "Letting certificates, keys or licenses expire unnoticed."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Run npm outdated (or your language's equivalent) on a project and sort the results by risk."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a handover document for a small service with architecture, how to run and deploy, key dates to watch, owners and known debt."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How do you keep a system maintainable after handover?",
        "answer": "Document it, automate tests and deployment, name owners, schedule dependency and security updates, and track known debt."
      },
      {
        "question": "Why update dependencies often?",
        "answer": "Small frequent updates are easier and safer than a big jump later, and they bring in security fixes early."
      }
    ],
    "relatedTopics": [
      "runbooks",
      "production-release-management"
    ],
    "keywords": [
      "maintenance",
      "technical debt",
      "dependencies",
      "handover"
    ]
  }
];
