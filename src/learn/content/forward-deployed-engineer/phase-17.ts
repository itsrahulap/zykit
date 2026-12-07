import type { Topic } from "../../types/content";
import { md } from "../ai-engineering/md";

export const phase17Topics: Topic[] = [
  {
    id: "production-release-management",
    title: "Production release management",
    level: "beginner",
    description: "Phase 17 (Production operations): shipping changes to customers in a controlled, repeatable and reversible way.",
    explanation: md(
      "Release management is the process of getting code from a developer's machine into production safely. A good release is small, tested, announced and easy to undo.",
      "- Ship small changes often. Small releases are easier to understand and roll back.\n- Use a pipeline that builds, tests and deploys the same way every time.\n- Separate **deploy** (code is live) from **release** (users see it) with **feature flags**.\n- Have a rollback plan before you start.\n- Write release notes and tell the customer about risky changes.",
    ),
    analogy: "It is like a flight checklist: the same steps every time, and a plan for turning back.",
    examples: [
      {
        title: "A feature flag check",
        code: "const flags = { newReportPage: false };\n\nfunction renderReport(user) {\n  return flags.newReportPage ? \"new page for \" + user : \"old page for \" + user;\n}\n\nconsole.log(renderReport(\"ana\"));",
        language: "javascript",
        explanation: "The new code can be deployed turned off, then switched on later without another deploy.",
      },
    ],
    howItWorks: md(
      "A change is merged, the pipeline builds and tests it, it is deployed to staging and then production, and the team watches key metrics. If they worsen, you roll back or turn the flag off."),
    whyItExists: "Most outages follow a change, so controlling change controls risk.",
    whenToUse: "Use it for every production change, with more ceremony for riskier ones.",
    whenNotToUse: "Do not add heavy approval steps to tiny low-risk changes. That slows the team without adding safety.",
    commonMistakes: [
      "Big releases that bundle many changes and are hard to debug.",
      "No tested rollback path.",
      "Releasing on Friday evening with nobody watching.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a release checklist for a service: tests, migration check, rollback step, who to notify, what to watch afterward." },
      { difficulty: "Medium", prompt: "Add a feature flag to a small app read from an environment variable, and show the behavior flip without a code change." },
    ],
    interviewQuestions: [
      { question: "What is the difference between deploy and release?", answer: "Deploy puts the code on production servers. Release makes the feature visible to users. Feature flags let you separate the two." },
      { question: "How do you make releases safer?", answer: "Keep them small, automate tests and deployment, use flags or gradual rollouts, monitor after release, and keep a quick rollback." },
    ],
    relatedTopics: ["canary-releases", "zero-downtime-deployments"],
    keywords: ["release", "feature flags", "rollback", "pipeline"],
  },
  {
    id: "backward-compatibility",
    title: "Backward compatibility",
    level: "beginner",
    description: "Phase 17 (Production operations): changing a system without breaking the clients that already depend on it.",
    explanation: md(
      "A change is **backward compatible** if existing clients keep working without any update. This matters because you cannot upgrade every customer system at the same time.",
      "- Adding an optional field or a new endpoint is usually safe.\n- Removing or renaming a field, changing a type, or making an optional field required is breaking.\n- Clients should ignore fields they do not know.\n- When you must break something, **version** the API and give a deprecation period.",
    ),
    analogy: "It is like a phone charger port: new phones can add features, but the old cables should still fit.",
    examples: [
      {
        title: "Tolerant reader",
        code: "function readUser(payload) {\n  return {\n    id: payload.id,\n    name: payload.name ?? payload.full_name ?? \"unknown\",\n  };\n}\n\nconsole.log(readUser({ id: 1, full_name: \"Ana Silva\", extra: true }));",
        language: "javascript",
        explanation: "It accepts the old and new field name and ignores unknown fields, so either server version works.",
      },
    ],
    howItWorks: md(
      "Make additive changes first, keep old behavior while both versions run, move clients over, then remove the old behavior later. This is often called expand, then contract."),
    whyItExists: "Customers run many versions of clients and integrations, and a breaking change can stop their business.",
    whenToUse: "Use it for any API, event format, file format or database column that others rely on.",
    whenNotToUse: "A private, single-owner interface that you can update everywhere in one release does not need long compatibility windows.",
    commonMistakes: [
      "Renaming a field because the old name looks ugly.",
      "Changing the meaning of a value while keeping its name.",
      "Removing something without checking who still uses it.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Given a JSON API response, list three changes that are safe and three that break clients." },
      { difficulty: "Medium", prompt: "Rename a field from `name` to `fullName` in a small API by returning both for a while, update a client, then remove the old one." },
    ],
    interviewQuestions: [
      { question: "Is adding a field to an API response breaking?", answer: "Usually not, if clients ignore unknown fields. Removing, renaming or changing the type of a field is breaking." },
      { question: "How do you retire an old API version?", answer: "Announce deprecation with a date, monitor who still calls it, help them migrate, and only then remove it." },
    ],
    relatedTopics: ["database-migration-safety", "zero-downtime-deployments"],
    keywords: ["compatibility", "versioning", "deprecation", "API"],
  },
  {
    id: "zero-downtime-deployments",
    title: "Zero-downtime deployments",
    level: "beginner",
    description: "Phase 17 (Production operations): updating a running service without users noticing an outage.",
    explanation: md(
      "Zero-downtime deployment means users keep getting served while you ship a new version.",
      "- Run more than one instance behind a **load balancer**.\n- **Rolling update**: replace instances a few at a time.\n- Use **health checks** so the load balancer sends traffic only to ready instances.\n- **Drain** connections: let in-flight requests finish before stopping an old instance.\n- Old and new versions run side by side for a while, so changes must be backward compatible.",
    ),
    analogy: "It is like changing the tires on a car one at a time while the pit crew keeps the race going, instead of stopping the whole race.",
    examples: [
      {
        title: "Graceful shutdown in Node",
        code: "const http = require(\"http\");\nconst server = http.createServer((req, res) => res.end(\"ok\"));\nserver.listen(3000);\n\nprocess.on(\"SIGTERM\", () => {\n  server.close(() => process.exit(0));\n});",
        language: "javascript",
        explanation: "On SIGTERM the server stops taking new connections and exits after current requests finish.",
      },
    ],
    howItWorks: md(
      "The platform starts a new instance, waits for its health check to pass, adds it to the load balancer, then tells an old instance to stop. It drains, exits, and the process repeats."),
    whyItExists: "Customers expect services to be available all day, and maintenance windows are no longer acceptable for many of them.",
    whenToUse: "Use it for any service with live users or integrations.",
    whenNotToUse: "A throwaway internal tool with a handful of users can accept a short restart.",
    commonMistakes: [
      "A health check that returns OK before the app is actually ready.",
      "Killing instances without draining requests.",
      "Deploying a database change that the old version cannot handle.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Add a /health endpoint to a small server and a /ready endpoint that returns 503 until startup work is done." },
      { difficulty: "Medium", prompt: "Run two copies of a server behind a simple proxy, restart them one at a time while a script sends requests, and confirm no request fails." },
    ],
    interviewQuestions: [
      { question: "What is a rolling deployment?", answer: "Instances are replaced gradually, so some old and some new versions serve traffic at once until all are updated." },
      { question: "Why do readiness checks matter?", answer: "They stop traffic from reaching an instance that has started but is not ready, which would cause errors for users." },
    ],
    relatedTopics: ["blue-green-deployments", "backward-compatibility"],
    keywords: ["rolling update", "health check", "graceful shutdown", "load balancer"],
  },
  {
    id: "database-migration-safety",
    title: "Database migration safety",
    level: "beginner",
    description: "Phase 17 (Production operations): changing database schemas without losing data or blocking the app.",
    explanation: md(
      "A migration changes the shape of a database. Mistakes can lose data or lock tables and stop the app, and they are hard to undo.",
      "Use the **expand and contract** pattern:\n- **Expand**: add the new column or table. Old code still works.\n- **Migrate**: deploy code that writes both, then copy old data across in small batches.\n- **Contract**: after everything uses the new shape, remove the old one in a later release.",
      "Always back up first, test the migration on a copy of production-sized data, and watch for operations that lock a big table.",
    ),
    analogy: "It is like building a new bridge next to the old one, moving traffic over, then closing the old one.",
    examples: [
      {
        title: "Safe column rename in steps",
        code: "ALTER TABLE users ADD COLUMN full_name text;\n\nUPDATE users SET full_name = name\nWHERE id BETWEEN 1 AND 10000 AND full_name IS NULL;\n\nALTER TABLE users DROP COLUMN name;",
        language: "sql",
        explanation: "Run the three statements in separate releases: add, backfill in batches while code writes both, and drop only once nothing reads the old column.",
      },
    ],
    howItWorks: md(
      "Each step is its own release that the previous app version can survive. Migrations are scripts kept in version control and run by a tool in order."),
    whyItExists: "Data is the one thing you cannot redeploy, so schema changes need extra care.",
    whenToUse: "Use these steps for any change on a table that live traffic touches.",
    whenNotToUse: "For an empty dev database, just run the simple migration.",
    commonMistakes: [
      "Dropping or renaming a column in the same release as the code change.",
      "Updating millions of rows in one transaction.",
      "No backup or no rollback plan.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write the three expand and contract steps for splitting a `name` column into `first_name` and `last_name`." },
      { difficulty: "Medium", prompt: "Create a table with 100k rows, run a batched backfill script of 5000 rows at a time, and verify the counts match." },
    ],
    interviewQuestions: [
      { question: "What is expand and contract?", answer: "Add the new schema alongside the old, migrate code and data, then remove the old schema later. Each step is compatible with the running app version." },
      { question: "Why avoid one huge UPDATE on a big table?", answer: "It can lock rows or the table for a long time and bloat the log, hurting live traffic. Batches keep each step short." },
    ],
    relatedTopics: ["backward-compatibility", "backup-verification"],
    keywords: ["migration", "schema", "expand and contract", "backfill"],
  },
  {
    id: "blue-green-deployments",
    title: "Blue-green deployments",
    level: "beginner",
    description: "Phase 17 (Production operations): running two identical environments and switching traffic between them.",
    explanation: md(
      "In a **blue-green deployment** you keep two identical production environments. Blue serves users now. You deploy the new version to green, test it, then switch traffic from blue to green all at once.",
      "If green has problems, you switch back to blue immediately, which makes rollback very fast. The cost is running double the infrastructure during the switch, and shared things like the database must work with both versions.",
    ),
    analogy: "It is like having a spare stage ready: set up the next act behind the curtain, then swap stages in one move.",
    examples: [
      {
        title: "Switching a pointer",
        code: "const environments = { blue: \"v1\", green: \"v2\" };\nlet live = \"blue\";\n\nfunction switchTo(name) {\n  live = name;\n  return \"serving \" + environments[live];\n}\n\nconsole.log(switchTo(\"green\"));\nconsole.log(switchTo(\"blue\"));",
        language: "javascript",
        explanation: "The switch is just changing which environment the router points to, and switching back is the same step.",
      },
    ],
    howItWorks: md(
      "Deploy to the idle environment, run smoke tests, change the load balancer or DNS to point at it, watch metrics, and keep the old one for a while as the fallback."),
    whyItExists: "It gives a fast, low-risk rollback and lets you test the new version in a production-like setting before users hit it.",
    whenToUse: "Use it when you want an instant switch and instant rollback, and can afford the extra capacity.",
    whenNotToUse: "Do not use it when a database change is not compatible with both versions, or when the cost of doubling is too high.",
    commonMistakes: [
      "Shared database changes that break the old environment, so rollback fails.",
      "Environments that drift apart so green is not really identical.",
      "Shutting down blue immediately.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Draw the steps of a blue-green release, marking where traffic switches and where rollback happens." },
      { difficulty: "Medium", prompt: "Run two versions of a small server on different ports and a tiny proxy whose target you can flip between them with a command." },
    ],
    interviewQuestions: [
      { question: "What is the main benefit of blue-green?", answer: "Rollback is just switching traffic back to the old environment, so it is fast and low risk." },
      { question: "What is the hardest part?", answer: "Data. Both versions share the database, so schema changes must be compatible with both, and in-flight sessions need care." },
    ],
    relatedTopics: ["canary-releases", "zero-downtime-deployments"],
    keywords: ["blue-green", "rollback", "traffic switch"],
  },
  {
    id: "canary-releases",
    title: "Canary releases",
    level: "beginner",
    description: "Phase 17 (Production operations): sending a new version to a small share of traffic first to catch problems early.",
    explanation: md(
      "A **canary release** sends a small percentage of users (say 5 percent) to the new version while everyone else stays on the old one. You compare errors and latency between them. If it looks healthy, increase the share step by step. If not, send everyone back.",
      "It limits how many people a bad release can hurt. It needs good monitoring, because you must be able to see the difference.",
    ),
    analogy: "It is like canaries in a coal mine: a small group meets the danger first, so everyone else is warned.",
    examples: [
      {
        title: "Deterministic percentage rollout",
        code: "function inCanary(userId, percent) {\n  let hash = 0;\n  for (const char of String(userId)) {\n    hash = (hash * 31 + char.charCodeAt(0)) % 100;\n  }\n  return hash < percent;\n}\n\nconsole.log(inCanary(\"user-42\", 10), inCanary(\"user-42\", 100));",
        language: "javascript",
        explanation: "Hashing the user id means each user consistently gets the same version as the percentage grows.",
      },
    ],
    howItWorks: md(
      "A router or flag system picks users for the new version. Dashboards compare error rate and latency of the two groups. Automation or a person increases the share or rolls back."),
    whyItExists: "Tests cannot find every problem. Real traffic can, and canaries limit the damage while you learn.",
    whenToUse: "Use it for risky changes to busy services where you have clear health metrics.",
    whenNotToUse: "Do not use it when you cannot measure health, or traffic is too low for the comparison to mean anything.",
    commonMistakes: [
      "No agreed success metrics, so nobody knows if the canary is good.",
      "Random assignment per request, so one user flips between versions.",
      "Ramping up faster than metrics can show a problem.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Define three metrics and thresholds that would make you abort a canary for an API." },
      { difficulty: "Medium", prompt: "Use the hash function to route 10 percent of 1000 fake users to v2, and check the actual share is close to 10 percent." },
    ],
    interviewQuestions: [
      { question: "How does a canary differ from blue-green?", answer: "A canary shifts traffic gradually to learn from a small group, while blue-green switches all traffic at once and relies on fast rollback." },
      { question: "What makes a canary decision good?", answer: "Pre-agreed health metrics, enough traffic to compare, and a quick automatic or manual rollback." },
    ],
    relatedTopics: ["blue-green-deployments", "production-release-management"],
    keywords: ["canary", "gradual rollout", "monitoring"],
  },
  {
    id: "incident-response",
    title: "Incident response",
    level: "beginner",
    description: "Phase 17 (Production operations): a calm, structured way to detect, handle and learn from production outages.",
    explanation: md(
      "An **incident** is an unplanned problem that harms users. The goal during an incident is to **restore service first**, and find the full cause afterward.",
      "- **Detect and declare**: an alert or report, then say clearly that it is an incident and set a severity.\n- **Assign roles**: one incident lead, one person doing the fix, one person communicating.\n- **Mitigate**: roll back, turn off a flag or add capacity. Do not hunt for perfection.\n- **Communicate** regularly.\n- **Review** afterward without blaming people.",
    ),
    analogy: "It is like a kitchen fire: put it out first, then investigate why it started.",
    examples: [
      {
        title: "An incident timeline entry",
        code: "const timeline = [];\n\nfunction note(text) {\n  timeline.push(new Date().toISOString() + \" \" + text);\n}\n\nnote(\"Alert: error rate 12 percent\");\nnote(\"Rolled back release 2024.3\");\nconsole.log(timeline.join(\"\\n\"));",
        language: "javascript",
        explanation: "Writing timestamped notes as you go makes the later review accurate.",
      },
    ],
    howItWorks: md(
      "Alert fires, the on-call engineer acknowledges and declares severity, gathers help, applies the quickest safe mitigation, confirms recovery in metrics, then schedules a review."),
    whyItExists: "Under stress people skip steps and duplicate work. A shared process keeps the response fast and clear.",
    whenToUse: "Use it for any issue affecting real users, scaled to its severity.",
    whenNotToUse: "Do not run a full incident process for a minor bug with a workaround. Treat it as a normal ticket.",
    commonMistakes: [
      "Debugging the root cause while users are still down, when a rollback would help.",
      "No clear lead, so many people change things at once.",
      "Skipping the review, so the same incident returns.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a one-page severity guide with three levels, who is paged and how fast for each." },
      { difficulty: "Medium", prompt: "Run a tabletop drill with a teammate: pretend the API is returning errors, and practice declaring, assigning roles, mitigating and writing the timeline." },
    ],
    interviewQuestions: [
      { question: "What is the first goal in an incident?", answer: "Restore service for users, usually through a quick mitigation such as a rollback. Root cause analysis comes after." },
      { question: "Why have an incident commander?", answer: "One person coordinates and decides, which avoids confusion and conflicting changes while others focus on the fix." },
    ],
    relatedTopics: ["root-cause-analysis", "customer-incident-communication", "on-call-fundamentals"],
    keywords: ["incident", "severity", "mitigation", "incident commander"],
  },
  {
    id: "root-cause-analysis",
    title: "Root cause analysis",
    level: "beginner",
    description: "Phase 17 (Production operations): finding why an incident really happened so that it does not happen again.",
    explanation: md(
      "Root cause analysis (RCA) asks why a failure happened, past the first obvious answer. A blameless **postmortem** writes it down.",
      "- Ask **why** repeatedly (the 5 Whys) until you reach a cause you can fix in the system or process.\n- Real incidents usually have several contributing causes, not one.\n- Focus on systems, not on blaming a person. People make mistakes, and the system should catch them.\n- End with **action items** that have owners and dates.",
    ),
    analogy: "It is like a doctor treating the illness, not only the fever.",
    examples: [
      {
        title: "5 Whys sketch",
        code: "const whys = [\n  \"Checkout failed: the payment service timed out\",\n  \"It timed out: the database was overloaded\",\n  \"It was overloaded: a new query did a full table scan\",\n  \"The query shipped: no index and no load test\",\n  \"No check existed: the review checklist lacks a query-plan step\",\n];\nwhys.forEach((line, i) => console.log(i + 1 + \". \" + line));",
        language: "javascript",
        explanation: "The final answer is something the team can fix, such as adding a checklist step.",
      },
    ],
    howItWorks: md(
      "Collect the timeline and data, list contributing factors, dig into each with why questions, then agree on fixes that prevent, detect or reduce the impact of the problem."),
    whyItExists: "Fixing only the symptom means the same failure comes back, usually at a worse time.",
    whenToUse: "Use it after any significant incident or repeated problem.",
    whenNotToUse: "Do not hold a long review for every tiny blip. Keep the effort proportional to the impact.",
    commonMistakes: [
      "Stopping at human error, such as 'engineer made a typo'.",
      "Writing action items with no owner or deadline.",
      "Blaming people, so they hide problems next time.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Pick a past outage (public postmortems work) and write its 5 Whys." },
      { difficulty: "Medium", prompt: "Write a one-page postmortem with summary, impact, timeline, contributing factors and three action items with owners." },
    ],
    interviewQuestions: [
      { question: "What does blameless mean in a postmortem?", answer: "You examine how the system allowed the failure rather than who made the mistake, so people share facts openly and the fixes target the system." },
      { question: "Is there always a single root cause?", answer: "No. Incidents usually come from several contributing factors, so find and address each one." },
    ],
    relatedTopics: ["incident-response", "production-debugging"],
    keywords: ["RCA", "postmortem", "5 Whys", "blameless"],
  },
  {
    id: "slos-and-slis",
    title: "SLOs and SLIs",
    level: "beginner",
    description: "Phase 17 (Production operations): measuring service quality with clear indicators and targets.",
    explanation: md(
      "An **SLI** (service level indicator) is a measurement of user experience, like the percentage of requests that succeed or finish under 300 ms. An **SLO** (service level objective) is the target for it, like 99.9 percent over 30 days.",
      "The gap between the target and 100 percent is the **error budget**. If you have budget left you can ship faster. If it is used up, focus on reliability. An **SLA** is the contract with the customer, often with penalties, and is usually looser than the SLO.",
    ),
    analogy: "The SLI is your speedometer, the SLO is the speed limit you set for yourself, and the error budget is how much you can go over before it matters.",
    examples: [
      {
        title: "Compute an availability SLI and error budget",
        code: "const total = 1000000;\nconst failed = 800;\nconst sli = (total - failed) / total;\nconst slo = 0.999;\nconst budget = (1 - slo) * total;\n\nconsole.log(\"SLI\", (sli * 100).toFixed(3) + \"%\");\nconsole.log(\"budget left\", budget - failed, \"requests\");",
        language: "javascript",
        explanation: "With a 99.9 percent target there are 1000 allowed failures, and 800 are used so 200 remain.",
      },
    ],
    howItWorks: md(
      "Pick a few indicators users care about, set realistic targets, measure continuously, and alert when you burn the error budget too fast."),
    whyItExists: "Without numbers, reliability becomes opinion, and teams argue about whether to ship or to fix.",
    whenToUse: "Use them for every user-facing service, and share them with the customer.",
    whenNotToUse: "Do not set targets of 100 percent or measure things users do not feel.",
    commonMistakes: [
      "Measuring server CPU instead of user-visible success and latency.",
      "Choosing a 99.99 percent target that nobody needs or can afford.",
      "Setting an SLO and never looking at it.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "For a login API, name two SLIs and write an SLO for each." },
      { difficulty: "Medium", prompt: "Calculate how many minutes of downtime per 30 days a 99.9 percent and a 99.99 percent target allow, and discuss which one fits." },
    ],
    interviewQuestions: [
      { question: "What is the difference between SLI, SLO and SLA?", answer: "The SLI is the measurement, the SLO is the internal target for it, and the SLA is the external contract that may have penalties." },
      { question: "What is an error budget?", answer: "The amount of unreliability allowed by the SLO. It balances feature speed against stability." },
    ],
    relatedTopics: ["availability-and-reliability"],
    keywords: ["SLO", "SLI", "SLA", "error budget"],
  },
  {
    id: "availability-and-reliability",
    title: "Availability and reliability",
    level: "beginner",
    description: "Phase 17 (Production operations): keeping a system up and behaving correctly, even when parts fail.",
    explanation: md(
      "**Availability** is the share of time the system can serve requests. **Reliability** is how consistently it does the right thing. Parts will always fail, so the aim is to keep working anyway.",
      "- Remove **single points of failure** with redundancy (multiple instances, zones).\n- Use **timeouts, retries with backoff and circuit breakers** so one failing dependency does not drag everything down.\n- **Degrade gracefully**: show cached or partial data instead of an error.\n- Make retried requests safe with **idempotency**.",
    ),
    analogy: "It is like a hospital with a backup generator: one failure should not shut anything off.",
    examples: [
      {
        title: "Retry with backoff",
        code: "async function retry(fn, attempts = 3) {\n  for (let i = 0; i < attempts; i++) {\n    try {\n      return await fn();\n    } catch (error) {\n      if (i === attempts - 1) throw error;\n      await new Promise((resolve) => setTimeout(resolve, 200 * 2 ** i));\n    }\n  }\n}",
        language: "javascript",
        explanation: "It waits longer after each failure and gives up after the last attempt by rethrowing the error.",
      },
    ],
    howItWorks: md(
      "Replicate components, detect failures with health checks, route around bad parts, and limit how far a failure can spread."),
    whyItExists: "Customers depend on the system for their work, and every outage costs trust and money.",
    whenToUse: "Apply it in proportion to your SLOs. Critical paths get the most redundancy.",
    whenNotToUse: "Do not pay for multi-region redundancy for an internal tool that can be down for an hour.",
    commonMistakes: [
      "Retrying instantly and making an overload worse.",
      "Retrying non-idempotent actions and creating duplicates.",
      "Assuming a redundant setup works without ever testing a failure.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Draw your service's dependencies and mark every single point of failure." },
      { difficulty: "Medium", prompt: "Wrap a flaky function with retry and a timeout, and test it against a stub that fails twice then succeeds." },
    ],
    interviewQuestions: [
      { question: "What is a circuit breaker?", answer: "It stops calls to a failing dependency for a while so the system fails fast and the dependency can recover, then tries again carefully." },
      { question: "Why must retried operations be idempotent?", answer: "A retry may repeat a request that actually succeeded. Idempotency ensures doing it twice has the same effect as once." },
    ],
    relatedTopics: ["slos-and-slis", "disaster-recovery"],
    keywords: ["availability", "redundancy", "circuit breaker", "graceful degradation"],
  },
  {
    id: "disaster-recovery",
    title: "Disaster recovery",
    level: "beginner",
    description: "Phase 17 (Production operations): the plan and practice for bringing a system back after a major failure.",
    explanation: md(
      "Disaster recovery (DR) covers large failures such as losing a data center, a region, or data to corruption or ransomware.",
      "Two numbers drive the plan:\n- **RPO** (recovery point objective): how much data you can afford to lose, measured in time.\n- **RTO** (recovery time objective): how long you can be down.",
      "Shorter RPO and RTO cost more. Common options go from cheap backup and restore, to a warm standby, to running active copies in two regions. A plan only counts if you have practiced it.",
    ),
    analogy: "It is like a fire drill: the plan exists, and everyone has actually walked the route.",
    examples: [
      {
        title: "Check RPO from the latest backup",
        code: "const rpoMinutes = 15;\nconst lastBackup = new Date(Date.now() - 22 * 60 * 1000);\nconst ageMinutes = (Date.now() - lastBackup) / 60000;\n\nconsole.log(ageMinutes <= rpoMinutes ? \"within RPO\" : \"RPO violated: \" + Math.round(ageMinutes) + \" min\");",
        language: "javascript",
        explanation: "Comparing the age of the last backup with the RPO tells you whether you could meet your promise now.",
      },
    ],
    howItWorks: md(
      "Data is copied to another location on a schedule or continuously. When disaster hits, you start the recovery environment, restore data, switch traffic and verify."),
    whyItExists: "Some failures take down everything in one place, and redundancy inside that place does not help.",
    whenToUse: "Use it for any system whose loss would hurt the customer badly. Set RPO and RTO with the business first.",
    whenNotToUse: "Do not build expensive hot standbys when the business is fine with a few hours of downtime.",
    commonMistakes: [
      "Having a plan that was never rehearsed.",
      "Keeping backups only in the same region or account as production.",
      "Setting RPO and RTO without asking the business.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "For an order system, propose an RPO and RTO and pick a DR option with a one-line reason." },
      { difficulty: "Medium", prompt: "Write a step-by-step recovery runbook for restoring a database from backup in a new environment and time a practice run." },
    ],
    interviewQuestions: [
      { question: "What are RPO and RTO?", answer: "RPO is the maximum acceptable data loss in time. RTO is the maximum acceptable downtime." },
      { question: "How do you know your DR plan works?", answer: "You test it regularly with real drills, measure the actual recovery time, and fix the gaps you find." },
    ],
    relatedTopics: ["backup-verification", "availability-and-reliability"],
    keywords: ["disaster recovery", "RPO", "RTO", "failover"],
  },
  {
    id: "backup-verification",
    title: "Backup verification",
    level: "beginner",
    description: "Phase 17 (Production operations): proving that backups can really be restored before you need them.",
    explanation: md(
      "A backup you have never restored is only a hope. Verification means regularly restoring it and checking the result.",
      "- Automate backups and alert if one fails or is late.\n- Restore into a separate environment on a schedule.\n- Run checks: row counts, recent records present, app smoke test.\n- Keep copies in a different account or region and protect them from deletion.\n- Time the restore so you know your real recovery time.",
    ),
    analogy: "It is like testing a spare tire before the road trip, not on the side of the highway.",
    examples: [
      {
        title: "Compare restored data to the source",
        code: "function verifyRestore(source, restored) {\n  const problems = [];\n  if (restored.rowCount !== source.rowCount) problems.push(\"row count differs\");\n  if (restored.latestId !== source.latestId) problems.push(\"latest record missing\");\n  return problems.length ? problems : [\"restore verified\"];\n}\n\nconsole.log(verifyRestore({ rowCount: 100, latestId: 9 }, { rowCount: 100, latestId: 9 }));",
        language: "javascript",
        explanation: "Simple sanity checks catch empty, partial or stale restores.",
      },
    ],
    howItWorks: md(
      "A scheduled job restores the latest backup to a scratch environment, runs checks, records the result and restore time, and alerts on failure."),
    whyItExists: "Backups fail silently: wrong paths, expired credentials, corrupt files. You find out only when you restore.",
    whenToUse: "Use it for every backup that protects important data.",
    whenNotToUse: "Not needed for data you can regenerate cheaply, like caches.",
    commonMistakes: [
      "Checking that the backup job ran, but never that it restores.",
      "Storing backups next to the data they protect.",
      "Not tracking how long a restore takes.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Back up a small SQLite or Postgres database and restore it into a new database." },
      { difficulty: "Medium", prompt: "Write a script that restores the latest dump, runs three count checks and prints pass or fail with the restore duration." },
    ],
    interviewQuestions: [
      { question: "Why test restores and not just backups?", answer: "A backup can complete but be unusable. Only a restore proves the data is complete and the process works." },
      { question: "Where should backups be stored?", answer: "In a separate location or account from production, with access limits and retention, so one incident cannot destroy both." },
    ],
    relatedTopics: ["disaster-recovery", "database-migration-safety"],
    keywords: ["backup", "restore", "verification", "retention"],
  },
  {
    id: "performance-optimization",
    title: "Performance optimization",
    level: "beginner",
    description: "Phase 17 (Production operations): finding and fixing the real bottleneck in a slow production system.",
    explanation: md(
      "Performance work follows a loop: **measure, find the bottleneck, change one thing, measure again**.",
      "- Look at **latency percentiles** (p50, p95, p99), not just the average. Slow tail requests hurt real users.\n- Typical causes: slow database queries (missing index, N+1 queries), too many network calls, heavy work in a request, no caching.\n- Fixes: add indexes, batch calls, cache results, move heavy work to background jobs.",
    ),
    analogy: "It is like fixing a slow commute: find the one bad intersection instead of buying a faster car.",
    examples: [
      {
        title: "Time an operation and report percentiles",
        code: "function percentile(values, p) {\n  const sorted = [...values].sort((a, b) => a - b);\n  return sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))];\n}\n\nconst timesMs = [20, 22, 25, 21, 24, 23, 400, 22, 26, 21];\nconsole.log(\"p50\", percentile(timesMs, 50), \"p95\", percentile(timesMs, 95));",
        language: "javascript",
        explanation: "The average hides the one 400 ms request, but p95 shows it.",
      },
    ],
    howItWorks: md(
      "Use monitoring, traces and profilers to see where time goes. Fix the largest piece first, confirm the improvement, and stop when you meet the target."),
    whyItExists: "Slow systems frustrate users and cost more to run. The slowest parts are usually few.",
    whenToUse: "Use it when metrics miss the SLO, users complain, or costs rise with load.",
    whenNotToUse: "Do not optimize code that is not on the slow path, or trade clarity for tiny gains.",
    commonMistakes: [
      "Optimizing without measuring.",
      "Watching the average instead of p95 or p99.",
      "Changing many things at once, so you cannot tell what helped.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Take a query that is slow on a 100k row table, run EXPLAIN, and add an index to make it fast." },
      { difficulty: "Medium", prompt: "Write an endpoint with an N+1 query pattern, measure it, then rewrite it with one joined query and compare the timings." },
    ],
    interviewQuestions: [
      { question: "Why look at p99 latency?", answer: "Averages hide slow outliers. The p99 shows what the unluckiest 1 percent of users experience, which often reveals real problems." },
      { question: "What is an N+1 query problem?", answer: "Running one query for a list and then one more per item. It is fixed by loading the data in a single joined or batched query." },
    ],
    relatedTopics: ["resource-utilization", "production-debugging"],
    keywords: ["latency", "percentiles", "profiling", "N+1"],
  },
  {
    id: "resource-utilization",
    title: "Resource utilization",
    level: "beginner",
    description: "Phase 17 (Production operations): watching CPU, memory, disk and network to size systems and spot trouble early.",
    explanation: md(
      "Resource utilization is how much of the CPU, memory, disk and network the system is using. It tells you when to scale and when something is wrong.",
      "- A steady climb in memory suggests a **leak**.\n- Constantly high CPU means you need more capacity or better code.\n- A full disk or exhausted connection pool can cause outages.\n- Very low usage means you may be paying for too much.",
      "Track the trend, set alerts before limits are reached, and plan **headroom** for spikes.",
    ),
    analogy: "It is like a car dashboard: fuel and temperature gauges warn you before the engine stops.",
    examples: [
      {
        title: "Read memory use in Node",
        code: "const used = process.memoryUsage();\nconst heapMb = Math.round(used.heapUsed / 1024 / 1024);\nconsole.log(\"heap used MB:\", heapMb);\n\nif (heapMb > 500) {\n  console.log(\"warning: heap above threshold\");\n}",
        language: "javascript",
        explanation: "Sampling these numbers over time reveals whether memory grows without bound.",
      },
    ],
    howItWorks: md(
      "Agents or the platform collect metrics every few seconds into a monitoring system. Dashboards show trends, and alerts fire when values cross thresholds or grow abnormally."),
    whyItExists: "Capacity problems build up slowly and then cause sudden outages. Metrics give early warning.",
    whenToUse: "Use it on every production service, and review it when load changes.",
    whenNotToUse: "Do not alert on every small spike. Alert on sustained levels or trends that matter.",
    commonMistakes: [
      "Alerting at 100 percent, when it is already too late.",
      "Watching CPU but ignoring memory, disk and connection pools.",
      "Sizing for average load rather than peak.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Log process memory every second for a minute while a loop appends to an array, and observe the growth." },
      { difficulty: "Medium", prompt: "Write a script that samples CPU and memory and prints a warning when a value is above 80 percent for three samples in a row." },
    ],
    interviewQuestions: [
      { question: "How can you tell a memory leak from normal use?", answer: "Normal use rises and falls with load. A leak keeps rising over time and never drops back, even when load is low." },
      { question: "What is headroom?", answer: "Spare capacity above normal load, so the system can absorb spikes without failing." },
    ],
    relatedTopics: ["performance-optimization", "cloud-cost-management"],
    keywords: ["CPU", "memory", "capacity", "headroom"],
  },
  {
    id: "cloud-cost-management",
    title: "Cloud cost management",
    level: "beginner",
    description: "Phase 17 (Production operations): understanding what the cloud bill is made of and removing waste.",
    explanation: md(
      "Cloud bills grow quietly. Cost management means knowing who spends what and why.",
      "- **Tag** resources by team, project and environment so costs can be traced.\n- Find waste: idle servers, oversized instances, unattached disks, old snapshots, forgotten test environments.\n- Right-size instances to match real utilization.\n- Use schedules to turn off non-production resources at night.\n- Set **budgets and alerts** so surprises are caught early.\n- Watch data transfer, which is often an unexpected cost.",
    ),
    analogy: "It is like a household electricity bill: turning off unused lights saves more than haggling over the rate.",
    examples: [
      {
        title: "Find untagged resources",
        code: "const resources = [\n  { id: \"vm-1\", tags: { team: \"data\" } },\n  { id: \"vm-2\", tags: {} },\n  { id: \"disk-9\", tags: { team: \"web\" } },\n];\n\nconst untagged = resources.filter((r) => !r.tags.team).map((r) => r.id);\nconsole.log(\"untagged:\", untagged);",
        language: "javascript",
        explanation: "Untagged resources cannot be assigned to an owner, so they are the first to review.",
      },
    ],
    howItWorks: md(
      "Billing reports are broken down by tag. You review top spenders, compare cost with utilization, remove or shrink waste, and track the result."),
    whyItExists: "It is easy to create resources and forget them, and customers care about the running cost of what you build.",
    whenToUse: "Use it regularly, and design for cost from the start of a project.",
    whenNotToUse: "Do not cut costs in ways that break reliability or your SLOs.",
    commonMistakes: [
      "Leaving test environments running all weekend.",
      "No tags, so nobody knows who owns a cost.",
      "Ignoring data transfer and logging costs.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List five common sources of cloud waste and how to detect each one." },
      { difficulty: "Medium", prompt: "Write a script over a list of fake resources that flags those with no owner tag or under 5 percent average CPU." },
    ],
    interviewQuestions: [
      { question: "What is right-sizing?", answer: "Matching instance size to actual usage, so you are not paying for capacity you do not use." },
      { question: "Why tag cloud resources?", answer: "Tags attribute cost to teams or projects and make it possible to find owners and clean up unused resources." },
    ],
    relatedTopics: ["resource-utilization"],
    keywords: ["cloud cost", "tagging", "right-sizing", "budgets"],
  },
  {
    id: "production-debugging",
    title: "Production debugging",
    level: "beginner",
    description: "Phase 17 (Production operations): investigating live problems using logs, metrics and traces without making things worse.",
    explanation: md(
      "Debugging in production is different: you usually cannot attach a debugger or change the system freely. You rely on **observability**: logs, metrics and traces.",
      "- Start from the symptom and a time window. What changed? Check recent deployments first.\n- **Logs** show events, **metrics** show trends, and **traces** show the path of one request across services.\n- Use a **correlation id** on each request so you can follow it through logs.\n- Form a hypothesis, test it with data, and change one thing at a time.\n- Protect user data: never log secrets or personal information.",
    ),
    analogy: "It is like a detective working from security footage and receipts, since you cannot ask the crime to happen again.",
    examples: [
      {
        title: "Structured log with correlation id",
        code: "function log(level, message, fields) {\n  console.log(JSON.stringify({ time: new Date().toISOString(), level, message, ...fields }));\n}\n\nconst requestId = \"req-123\";\nlog(\"info\", \"payment started\", { requestId, orderId: 42 });\nlog(\"error\", \"payment failed\", { requestId, reason: \"card_declined\" });",
        language: "javascript",
        explanation: "JSON logs with a shared request id can be searched and followed across a whole request.",
      },
    ],
    howItWorks: md(
      "Narrow down where the problem is with metrics, find example requests through logs by id, follow the trace to the slow or failing step, then reproduce it in a safe environment."),
    whyItExists: "Some bugs only appear with real data and real load, and you must find them without breaking live users.",
    whenToUse: "Use it when a live issue cannot be reproduced locally.",
    whenNotToUse: "Do not experiment directly on production when you can reproduce the problem in staging.",
    commonMistakes: [
      "Changing several things at once while guessing.",
      "Logging secrets or personal data.",
      "No correlation ids, so requests cannot be tied together.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Add a request id to every log line in a small server and return it in a response header." },
      { difficulty: "Medium", prompt: "Given a log file in JSON lines, write a script that finds all lines for one request id and prints the time between the first and last." },
    ],
    interviewQuestions: [
      { question: "What is the difference between logs, metrics and traces?", answer: "Logs are individual events, metrics are numeric measurements over time, and traces follow one request through many services." },
      { question: "What do you check first when something suddenly breaks?", answer: "What changed recently, such as a deployment, config change or traffic spike, then use metrics and logs to confirm." },
    ],
    relatedTopics: ["root-cause-analysis", "runbooks"],
    keywords: ["observability", "logs", "traces", "correlation id"],
  },
  {
    id: "runbooks",
    title: "Runbooks",
    level: "beginner",
    description: "Phase 17 (Production operations): written, step-by-step guides for handling known operational tasks and alerts.",
    explanation: md(
      "A **runbook** is a short document that tells someone exactly what to do for a given alert or task, so they do not have to figure it out at 3 a.m.",
      "A good runbook has:\n- What the alert means and how serious it is.\n- How to check quickly (commands, dashboards).\n- Steps to fix or reduce the impact.\n- When and whom to escalate to.\n- How to confirm recovery.",
      "Keep it short, copy-pasteable and up to date. Review it after every incident that used it.",
    ),
    analogy: "It is like the emergency card in an airplane seat: clear steps anyone can follow under stress.",
    examples: [
      {
        title: "Runbook outline",
        code: "# Alert: HighErrorRate\n\nImpact: users see failed requests.\n\nCheck:\n1. Open dashboard Errors by Service.\n2. kubectl logs deploy/api --since=15m | grep ERROR\n\nFix:\n1. If a deploy happened in the last hour, roll it back.\n2. Otherwise scale: kubectl scale deploy/api --replicas=6\n\nEscalate: page the backend lead if not resolved in 30 min.",
        language: "markdown",
        explanation: "Concrete commands and a clear escalation rule make the runbook usable by anyone on call.",
      },
    ],
    howItWorks: md(
      "Each alert links to its runbook. During an incident the on-call person follows the steps, then updates the document with anything they learned."),
    whyItExists: "Knowledge stuck in one person's head is lost when they are away, and tired people make mistakes without a guide.",
    whenToUse: "Write one for every alert that pages a person and every risky routine task.",
    whenNotToUse: "Do not write long runbooks for things that should be automated. Automate the fix instead.",
    commonMistakes: [
      "Writing vague advice like 'investigate the logs'.",
      "Letting runbooks go stale after systems change.",
      "Keeping them where on-call people cannot find them.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a runbook for a 'disk almost full' alert with checks, a fix and an escalation rule." },
      { difficulty: "Medium", prompt: "Hand your runbook to a teammate who has never seen the system and watch whether they can follow it. Fix every place they get stuck." },
    ],
    interviewQuestions: [
      { question: "What makes a runbook good?", answer: "It is specific, short, tested, and includes commands, expected results, escalation and how to verify recovery." },
      { question: "When should a runbook become automation?", answer: "When the same steps are repeated often and are safe to script. Automate the fix and keep the runbook for the exceptions." },
    ],
    relatedTopics: ["on-call-fundamentals", "incident-response"],
    keywords: ["runbook", "playbook", "operations", "escalation"],
  },
  {
    id: "on-call-fundamentals",
    title: "On-call fundamentals",
    level: "beginner",
    description: "Phase 17 (Production operations): being reachable to respond to production problems, sustainably and calmly.",
    explanation: md(
      "On-call means being the person who responds when an alert fires outside normal work. Done well, it is calm and fair.",
      "- Page only for things that need a human **now**. Everything else becomes a ticket for working hours.\n- Rotate the duty so no one carries it all, with a backup person.\n- Know the escalation path and ask for help early.\n- Use runbooks and keep a log of what you did.\n- Hand over clearly at the end of a shift and reduce noisy alerts afterward.",
    ),
    analogy: "It is like being the duty doctor: ready to respond, with colleagues to call and clear rules on what counts as an emergency.",
    examples: [
      {
        title: "Decide whether an alert should page",
        code: "function route(alert) {\n  if (alert.userImpact && alert.severity <= 2) return \"page now\";\n  if (alert.userImpact) return \"notify channel\";\n  return \"create ticket\";\n}\n\nconsole.log(route({ userImpact: true, severity: 1 }));\nconsole.log(route({ userImpact: false, severity: 3 }));",
        language: "javascript",
        explanation: "Paging only on user impact keeps alerts meaningful and protects people's sleep.",
      },
    ],
    howItWorks: md(
      "A paging tool alerts the person on the schedule. If they do not acknowledge, it escalates to the backup. After the shift, noisy or unclear alerts are fixed."),
    whyItExists: "Production runs around the clock, and someone must be able to respond quickly.",
    whenToUse: "Use it for any service customers rely on outside business hours.",
    whenNotToUse: "Do not make a single person permanently on call, or page for issues that can wait until morning.",
    commonMistakes: [
      "Alerts that fire often and mean nothing, causing alert fatigue.",
      "Struggling alone instead of escalating.",
      "No handover notes, so the next person starts blind.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List five alerts for a service and mark each as page now, notify, or ticket." },
      { difficulty: "Medium", prompt: "Write a handover note template and fill it in for a pretend shift with one incident and one open issue." },
    ],
    interviewQuestions: [
      { question: "What is alert fatigue?", answer: "When too many unimportant alerts make people ignore or mute them, so real problems get missed. Fix it by removing or tuning noisy alerts." },
      { question: "What should you do if you do not know how to fix an issue?", answer: "Escalate early to a teammate or the owner, share what you have checked so far, and keep communicating." },
    ],
    relatedTopics: ["runbooks", "incident-response"],
    keywords: ["on-call", "paging", "escalation", "alert fatigue"],
  },
  {
    id: "customer-incident-communication",
    title: "Customer incident communication",
    level: "beginner",
    description: "Phase 17 (Production operations): telling customers what is happening during and after an outage, clearly and honestly.",
    explanation: md(
      "During an incident, customers mostly want to know: is it broken, does it affect me, what are you doing, and when will you update me again?",
      "- Acknowledge quickly, even before you know the cause.\n- Use plain language about customer impact, not internal jargon.\n- Give regular updates on a promised schedule, even if the update is 'no change'.\n- Do not guess at the cause or give a firm time to fix unless you are confident.\n- After resolution, send a summary with what happened and what you are changing.",
    ),
    analogy: "It is like a pilot announcement during a delay: short, honest, and regular, so passengers stay calm.",
    examples: [
      {
        title: "Status update template",
        code: "const update = {\n  status: \"Investigating\",\n  impact: \"Some users cannot upload files.\",\n  actions: \"We rolled back a recent change and are watching results.\",\n  nextUpdate: \"In 30 minutes, or sooner if things change.\",\n};\n\nconsole.log(Object.values(update).join(\"\\n\"));",
        language: "javascript",
        explanation: "Every update answers the same four questions: status, impact, action and when the next update comes.",
      },
    ],
    howItWorks: md(
      "A named communicator posts to a status page and contacts affected customers, taking facts from the incident lead. Updates follow a fixed rhythm until resolved, then a follow-up report is shared."),
    whyItExists: "Silence makes outages feel worse. Honest, steady communication keeps customer trust even when things break.",
    whenToUse: "Use it for any incident that customers can notice.",
    whenNotToUse: "Do not announce internal issues that have no customer impact, or share unconfirmed technical theories.",
    commonMistakes: [
      "Going silent while engineers work.",
      "Blaming a vendor or a person in public.",
      "Promising a fix time and missing it.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Rewrite this update in plain language: 'The Kafka consumer lag caused a partition rebalance storm.'" },
      { difficulty: "Medium", prompt: "Write the full set of messages for a 2-hour outage: first notice, one progress update, resolution and a short follow-up report." },
    ],
    interviewQuestions: [
      { question: "What should an incident update contain?", answer: "Current status, customer impact, what you are doing, and when the next update will arrive." },
      { question: "Should you share the cause before you are sure?", answer: "No. Say you are investigating. A wrong explanation that you later retract damages trust more than waiting." },
    ],
    relatedTopics: ["incident-response", "root-cause-analysis"],
    keywords: ["status page", "customer updates", "transparency"],
  },
  {
    id: "long-term-maintenance",
    title: "Long-term maintenance",
    level: "beginner",
    description: "Phase 17 (Production operations): keeping a delivered system healthy, secure and understandable for years.",
    explanation: md(
      "Shipping is the start. Systems must be kept healthy after handover, often by a team that did not build them.",
      "- **Update dependencies** regularly, especially security fixes, in small steps.\n- Keep **docs and runbooks** current, with architecture notes and the reasons behind decisions.\n- Keep tests and a CI pipeline so changes stay safe.\n- Track **technical debt** and pay it down on a schedule.\n- Plan for expiring things: certificates, API keys, runtime and library end-of-life dates.\n- Define clear ownership: who maintains it and how to contact them.",
    ),
    analogy: "It is like owning a house: regular small repairs are cheaper than letting the roof fail.",
    examples: [
      {
        title: "Flag certificates that expire soon",
        code: "const certs = [\n  { name: \"api.example.com\", expires: \"2030-01-10\" },\n  { name: \"admin.example.com\", expires: \"2030-01-30\" },\n];\n\nconst today = new Date(\"2030-01-01\");\nfor (const cert of certs) {\n  const days = Math.round((new Date(cert.expires) - today) / 86400000);\n  if (days < 30) console.log(cert.name, \"expires in\", days, \"days\");\n}",
        language: "javascript",
        explanation: "Checking expiry dates on a schedule avoids the classic outage caused by an expired certificate.",
      },
    ],
    howItWorks: md(
      "Schedule recurring work: dependency updates, security patches, expiry checks, backup restores and doc reviews. Keep an owner list and a backlog for debt."),
    whyItExists: "Unmaintained systems rot: dependencies become vulnerable, knowledge disappears and small fixes become big rewrites.",
    whenToUse: "Plan for it from the first delivery, and agree on it explicitly in the handover.",
    whenNotToUse: "Do not rewrite a working system just because it is old. Fix what is risky or costly first.",
    commonMistakes: [
      "Ignoring updates until a security issue forces a huge upgrade.",
      "Leaving no documentation or owner after handover.",
      "Letting certificates, keys or licenses expire unnoticed.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run npm outdated (or your language's equivalent) on a project and sort the results by risk." },
      { difficulty: "Medium", prompt: "Write a handover document for a small service with architecture, how to run and deploy, key dates to watch, owners and known debt." },
    ],
    interviewQuestions: [
      { question: "How do you keep a system maintainable after handover?", answer: "Document it, automate tests and deployment, name owners, schedule dependency and security updates, and track known debt." },
      { question: "Why update dependencies often?", answer: "Small frequent updates are easier and safer than a big jump later, and they bring in security fixes early." },
    ],
    relatedTopics: ["runbooks", "production-release-management"],
    keywords: ["maintenance", "technical debt", "dependencies", "handover"],
  },
];
