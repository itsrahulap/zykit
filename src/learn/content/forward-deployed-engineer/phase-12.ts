import type { Topic } from "../../types/content";

export const phase12Topics: Topic[] = [
  {
    "id": "synchronous-vs-asynchronous-execution",
    "title": "Synchronous vs asynchronous execution",
    "level": "advanced",
    "description": "Phase 12 (Distributed AI workflows): the caller waits on the same connection, or gets a receipt and the work finishes later - and how to design the async path safely.",
    "explanation": "**Synchronous** (sync) execution means the caller sends a request and **waits on the same connection** for the answer. **Asynchronous** (async) execution means the caller gets an immediate **receipt** (a job id and an HTTP 202 Accepted) and the real work finishes later in the background; the caller learns the result by asking again or being told. The question is not which is better but *how long the work takes, who is waiting and what must happen if something fails halfway.*\n\nWhy AI work pushes you toward async: an LLM call can take seconds, a multi-step agent minutes, and parsing a 300-page PDF longer still. Between the user and your code sit browsers, proxies and load balancers with **timeouts** (commonly in the tens of seconds to a few minutes, varying by product and configuration). Hold a request open past the shortest one and the client sees an error even though your server keeps working, wasting the compute and often triggering a retry that starts the work again.\n\n**Sync strengths**: simple to build, test and reason about; errors come back directly; no state to store. **Sync weaknesses**: ties up a connection and a worker for the whole duration, fails when any hop times out, scales badly under bursts, and cannot survive a server restart.\n\n**Async strengths**: the caller is freed immediately; work can be retried, rate-limited, scheduled and spread over workers; a restart does not lose it if the job is persisted. **Async costs**: you now own a **job store** (state: queued, running, done, failed), a **queue** and **workers**, a way to deliver the result, retries, and monitoring. Debugging also becomes harder because cause and effect are separated in time.\n\n**Ways to deliver the result**\n- **Polling**: the client calls `GET /jobs/{id}` until the status is done. Simple and robust; use a sensible interval and back off, and return a hint such as a retry-after value.\n- **Webhook**: you call a URL the customer registered when the job finishes. Efficient, but the receiver can be down, so you need retries, signatures and idempotent handling.\n- **Streaming or push** (server-sent events, WebSockets): good for showing partial output, such as LLM tokens, while the work runs. Not a replacement for a durable job if the connection can drop.\n\nA middle path is common: **sync with a short deadline, async beyond it.** Try to answer within, say, two seconds; if the work is not done, return 202 with a job id. Many AI products also stream tokens over a sync-looking connection for chat while using async jobs for document processing.\n\n**Rules for a safe async design:**\n1. **Persist before you acknowledge.** Write the job to durable storage before returning 202, otherwise a crash between the two silently loses work.\n2. **Make submissions idempotent.** Clients retry. Accept an **idempotency key** and return the existing job for a repeated key.\n3. **Make workers idempotent too.** Queues usually deliver at least once, so the same job may run twice; side effects such as emails or charges must tolerate that.\n4. **Bound everything.** Cap queue length (reject with 429 Too Many Requests and a retry hint, called **backpressure**), cap job duration and cap retries, moving poison jobs to a **dead-letter queue** (a holding queue for jobs that keep failing).\n5. **Expose truthful status** including failure reasons that are safe to show.\n\n**What actually goes wrong in production**\n1. **The request that times out but keeps running.** A sync endpoint takes 90 seconds behind a 60-second proxy; the user retries and now two copies run. Fix: move long work to async, and give every submission an idempotency key.\n2. **Lost jobs.** The server returns 202, then crashes before the job is stored or the in-memory queue is wiped. Fix: durable storage or a durable queue, and write before acknowledging.\n3. **Duplicate side effects.** A worker finishes, crashes before acknowledging, and the job runs again, sending the customer two emails. Fix: idempotent steps, a de-duplication key in the database and recording completion atomically with the effect.\n4. **Queue pile-up.** A burst or a slow downstream makes the queue grow without bound and results arrive hours late. Fix: backpressure with 429, autoscale workers on queue age, set per-tenant limits and alert on the age of the oldest job.\n5. **Polling stampede.** Thousands of clients poll every 100 ms and overload the status endpoint. Fix: longer intervals with jitter, exponential backoff, caching status and offering webhooks.\n6. **Stuck jobs.** A worker dies mid-job and the job stays running forever. Fix: heartbeats or a visibility timeout so another worker reclaims it, plus a maximum run time.",
    "analogy": "Ordering at a counter and waiting for your coffee is synchronous: you stand there until it is ready. Getting a buzzer and sitting down is asynchronous: you are free, but the shop must keep your order safe, not make it twice and have a way to call you.",
    "examples": [
      {
        "title": "Sync with a client timeout versus async with a receipt (runnable)",
        "language": "javascript",
        "code": "const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));\n\nasync function slowModelCall(text) {\n  await sleep(300);\n  return text.toUpperCase();\n}\n\nasync function syncHandler(text, clientTimeoutMs) {\n  const timeout = sleep(clientTimeoutMs).then(() => { throw new Error(\"client gave up after \" + clientTimeoutMs + \"ms\"); });\n  return Promise.race([slowModelCall(text), timeout]);\n}\n\nconst jobs = new Map();\nlet counter = 0;\n\nfunction asyncSubmit(text) {\n  const id = \"job-\" + ++counter;\n  jobs.set(id, { status: \"running\" });\n  slowModelCall(text).then((result) => jobs.set(id, { status: \"done\", result }));\n  return { status: 202, id };\n}\n\nasync function main() {\n  console.log(\"sync, patient client:\", await syncHandler(\"hello\", 1000));\n  try {\n    await syncHandler(\"hello\", 100);\n  } catch (error) {\n    console.log(\"sync, impatient client:\", error.message);\n  }\n  const receipt = asyncSubmit(\"hello\");\n  console.log(\"async receipt:\", receipt, jobs.get(receipt.id));\n  await sleep(400);\n  console.log(\"async later:\", jobs.get(receipt.id));\n}\nmain();",
        "explanation": "A fake 300 ms model call is handled both ways. The sync handler works for a patient client but fails for one that gives up after 100 ms, even though the work itself was fine, which is the timeout failure in miniature. The async path returns a 202 receipt immediately with the job still running, and a later check finds it done. The in-memory Map stands in for a database, so this simulation would lose jobs on restart; a real design stores them durably.",
        "walkthrough": [
          {
            "code": "async function slowModelCall(text) {\n  await sleep(300);\n  return text.toUpperCase();\n}",
            "explanation": "A stand-in for a slow LLM call: it takes 300 ms and returns a result."
          },
          {
            "code": "return Promise.race([slowModelCall(text), timeout]);",
            "explanation": "The sync handler races the work against the client's patience. Whichever finishes first wins, so a slow call becomes a client-side error."
          },
          {
            "code": "jobs.set(id, { status: \"running\" });",
            "explanation": "The async path records the job before doing the work, so a status check always has something to answer."
          },
          {
            "code": "slowModelCall(text).then((result) => jobs.set(id, { status: \"done\", result }));",
            "explanation": "The work runs in the background and writes its result into the job record when it finishes."
          },
          {
            "code": "return { status: 202, id };",
            "explanation": "The caller gets the receipt at once, with HTTP 202 Accepted meaning received but not finished, and uses the id later to fetch the result."
          }
        ]
      },
      {
        "title": "Idempotent submission: a retried request must not run the work twice (failure case)",
        "language": "javascript",
        "code": "const jobsByKey = new Map();\nconst queue = [];\nlet executions = 0;\n\nfunction submit(idempotencyKey, payload) {\n  if (jobsByKey.has(idempotencyKey)) {\n    return { id: idempotencyKey, duplicate: true };\n  }\n  jobsByKey.set(idempotencyKey, { status: \"queued\", payload });\n  queue.push(idempotencyKey);\n  return { id: idempotencyKey, duplicate: false };\n}\n\nfunction workerTick() {\n  const key = queue.shift();\n  if (!key) return;\n  const job = jobsByKey.get(key);\n  if (job.status !== \"queued\") return;\n  executions++;\n  jobsByKey.set(key, { status: \"done\", result: \"summary of \" + job.payload });\n}\n\nconsole.log(submit(\"order-42\", \"contract.pdf\"));\nconsole.log(submit(\"order-42\", \"contract.pdf\"));\nconsole.log(submit(\"order-43\", \"invoice.pdf\"));\nworkerTick();\nworkerTick();\nworkerTick();\nconsole.log(\"executions:\", executions);\nconsole.log(jobsByKey.get(\"order-42\"));",
        "explanation": "The client submits order-42 twice, as a retry after a timeout would. The second call is recognised by its idempotency key and returns the existing job instead of queueing a second copy, so the worker executes only twice for three submissions (two distinct jobs). The worker also checks the job is still queued before running it, a second line of defence against duplicate delivery from the queue. In production the key lookup and insert must be one atomic database operation, for example a unique constraint, or two simultaneous requests can both pass the check."
      },
      {
        "title": "Backpressure and bounded polling (failure handling)",
        "language": "javascript",
        "code": "const MAX_QUEUE = 3;\nconst queue = [];\n\nfunction accept(job) {\n  if (queue.length >= MAX_QUEUE) {\n    return { status: 429, retryAfterSeconds: 5 };\n  }\n  queue.push(job);\n  return { status: 202, position: queue.length };\n}\n\nconst sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));\n\nasync function pollUntilDone(getStatus, intervalMs, deadlineMs) {\n  const start = Date.now();\n  while (Date.now() - start < deadlineMs) {\n    const state = getStatus();\n    if (state.status === \"done\") return state.result;\n    if (state.status === \"failed\") throw new Error(\"job failed: \" + state.reason);\n    await sleep(intervalMs);\n  }\n  throw new Error(\"still running after \" + deadlineMs + \"ms; keep the job id and check again later\");\n}\n\nfor (let i = 1; i <= 5; i++) console.log(\"request\", i, accept(\"job\" + i));\n\nconst startedAt = Date.now();\npollUntilDone(() => (Date.now() - startedAt > 250 ? { status: \"done\", result: \"ok\" } : { status: \"running\" }), 50, 1000)\n  .then((value) => console.log(\"poll 1:\", value))\n  .then(() => pollUntilDone(() => ({ status: \"running\" }), 50, 200))\n  .catch((error) => console.log(\"poll 2:\", error.message));",
        "explanation": "The queue holds three jobs, and the fourth and fifth requests are rejected with 429 and a retry hint instead of growing the queue without limit. The polling helper checks a status function at an interval and has two exits: a deadline that ends with a clear error telling the caller the job id is still valid, and a failed status that surfaces the reason. The first poll succeeds after about 250 ms and the second hits its 200 ms deadline."
      }
    ],
    "howItWorks": "The async flow has five parts. **Accept**: validate the request, check the idempotency key, write the job as queued in the store, put its id on a queue and return 202 with the id. **Queue**: a durable buffer (a database table, SQS, RabbitMQ or Kafka, or a workflow engine such as Temporal) that decouples the rate of arrival from the rate of processing. **Work**: workers pull jobs, mark them running, do the work with timeouts and heartbeats, and write the result or the failure. **Retry**: transient failures are retried with exponential backoff and jitter up to a limit, then moved to a dead-letter queue. **Report**: the client polls, receives a webhook or watches a stream.\n\nJob states form a small state machine: queued, running, then done, failed or cancelled. Only valid transitions are allowed, and the transition into done is written together with the result, so you never have a result without the state or the reverse. Add a visibility timeout or lease so a job claimed by a dead worker returns to the queue.\n\nChoosing sync or async: estimate the **p99 duration** of the work and compare it with the **shortest timeout** on the path (browser, proxy, load balancer, gateway). If p99 is near or above that limit, or the work can fail and needs retries, or it must survive restarts, make it async. If it takes milliseconds and the user needs the answer to continue, keep it sync.",
    "diagram": "SYNC\n client --request------------------> server --> model\n client <--------response (waits)------- server <-- model\n   (any timeout on the path = error)\n\nASYNC\n client --1 submit (+idempotency key)--> API\n client <-2 202 + job id ---------------- API --3 save + enqueue\n                                           |\n                                           v\n                                [queue] --> [workers] --> model\n                                              |\n                                 4 write result/status to store\n                                              |\n client --5 GET /jobs/{id} (poll) ------------+\n client <-  or webhook POST on completion -----+",
    "whyItExists": "Request-response is the simplest model and fits fast work, but networks have timeouts, servers restart and work takes variable time. Asynchronous execution exists so that the speed of the user's request is separate from the duration of the work, and so that work can be retried, throttled and recovered. AI workloads make it urgent because model calls are slow, expensive and variable, so holding a connection open for each is both fragile and wasteful.",
    "whenToUse": "Use async when the work can exceed a few seconds or a proxy timeout, needs retries, must survive restarts or deploys, arrives in bursts you want to smooth, or involves several steps such as parse, embed and summarise. Typical AI cases are document ingestion, batch classification, long agent runs and report generation. Use a short-deadline hybrid when most requests are fast but some are slow, and use streaming when users benefit from seeing partial output.",
    "whenNotToUse": "Keep it synchronous when the answer takes milliseconds to a couple of seconds and the user needs it to continue, such as an autocomplete or a validation check, because async adds a job store, a queue, workers and status handling for no benefit. Do not introduce a message broker when a simple in-process background task or a database-backed job table is enough for your scale. Avoid async if you cannot afford the operational cost of monitoring queues and dead-letter handling.",
    "commonMistakes": [
      "Holding an HTTP request open for a two-minute LLM job and then wondering why users see gateway timeouts.",
      "Returning 202 with a job id but giving the client no endpoint, webhook or documented way to get the result.",
      "Keeping job state in process memory, so a deploy or crash loses every in-flight job.",
      "Acknowledging the request before persisting the job, which opens a window where work is lost silently.",
      "Skipping idempotency keys, so a client retry creates duplicate jobs and duplicate charges or emails.",
      "Letting the queue grow without a cap or an alert on oldest job age, so users wait hours without any signal.",
      "Polling every few milliseconds with no backoff, which turns many waiting clients into a self-inflicted denial of service."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For each case choose sync, async or hybrid and justify it using duration and timeout: username availability check, 200-page PDF summary, chat answer with streaming, nightly re-embedding of 50,000 documents, a payment authorisation."
      },
      {
        "difficulty": "Medium",
        "prompt": "Build a tiny job API with node:http: POST /jobs returns 202 and an id, GET /jobs/:id returns the status, and a background loop processes jobs from an array with a simulated 2 second task. Add an Idempotency-Key header that returns the existing job for a repeat."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a document summariser where uploads become jobs stored in a SQLite or JSON file, processed by a separate worker script, with a polling client that backs off with jitter and a webhook option that retries three times. Restart the worker mid-job and show the job is picked up again."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: crash the worker after the side effect but before marking the job done, submit the same request twice at the same moment, fill the queue past its cap, and make a webhook receiver fail. For each, show what happens, then fix it with idempotent effects, a unique key, 429 backpressure and webhook retries into a dead-letter list."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the design record for choosing sync, async or hybrid for a customer's AI feature: measured p50 and p99 durations, the shortest timeout on the path, chosen delivery mechanism, job states, retry and dead-letter policy, queue limits and alerts, and what the customer's team does when jobs are stuck."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between synchronous and asynchronous execution in an API?",
        "answer": "In sync the client waits on the same connection for the result; in async the server accepts the work, returns a receipt such as 202 with a job id, and the work completes later, with the client polling or receiving a webhook. The choice depends on how long the work takes relative to timeouts, whether it needs retries and whether it must survive restarts."
      },
      {
        "question": "Why is a long LLM call a problem for a synchronous endpoint?",
        "answer": "Duration is long and variable, and every hop such as browser, proxy and gateway has its own timeout. When one fires, the client sees an error while the server keeps working and often a retry starts the work again. A connection and worker are also held for the whole time, so bursts exhaust capacity."
      },
      {
        "question": "How do you stop a client retry from creating duplicate jobs?",
        "answer": "Require an idempotency key on submission and enforce uniqueness in the store, for example a unique constraint, returning the existing job for a repeated key. Make the insert atomic so two concurrent requests cannot both succeed, and make workers idempotent as well because the queue may deliver a job twice."
      },
      {
        "question": "What should happen when the queue is full?",
        "answer": "Apply backpressure: reject new work with 429 and a retry-after hint instead of accepting it and growing without bound. Combine with per-tenant limits, autoscaling workers on queue age and an alert on the oldest job, so overload is visible and controlled rather than a silent delay."
      },
      {
        "question": "Polling or webhooks for result delivery?",
        "answer": "Polling is simple and robust for the client but costs requests and adds latency; webhooks are efficient but need the receiver to be up, so you need signatures, retries and idempotent handling on their side. I often offer both and keep status endpoint as the source of truth, since a webhook can always be missed."
      },
      {
        "question": "A job stays in running for hours. What happened and how do you prevent it?",
        "answer": "Probably the worker died or hung without updating the state. I prevent it with a lease or visibility timeout and heartbeats so another worker reclaims the job, a maximum run time, retries with limits and a dead-letter queue, and an alert on jobs running longer than expected."
      },
      {
        "question": "How would you design a document-processing API for a customer whose files take up to ten minutes?",
        "answer": "Upload then POST a job, persist it before returning 202 with an id, process in workers with timeouts, retries and a dead-letter queue, expose status with progress and safe failure reasons, and offer webhook plus polling. I would set per-tenant limits and monitor queue age and failure rate, and agree on expected completion times and retention with the customer."
      },
      {
        "question": "When would you choose a workflow engine over a plain queue?",
        "answer": "When the process has several steps, long waits, retries per step, compensation or human approval, and you need its state to survive failures without writing that logic yourself. A plain queue is enough for independent, short, idempotent tasks. The engine adds operational weight, so I use it when the orchestration logic is the hard part."
      }
    ],
    "keywords": [
      "synchronous",
      "asynchronous",
      "202 Accepted",
      "job queue",
      "idempotency key",
      "backpressure",
      "polling",
      "webhook"
    ],
    "relatedTopics": [
      "job-queues",
      "worker-architecture",
      "idempotent-workers",
      "timeouts",
      "dead-letter-queues"
    ]
  },
  {
    "id": "job-queues",
    "title": "Job queues",
    "level": "advanced",
    "description": "Phase 12 (Distributed AI workflows): a queue holds pending work, hands each job to a worker with a lease, and redelivers it if the worker never confirms.",
    "explanation": "A **job queue** is a durable list of work waiting to be done. A **producer** (your API, a webhook handler) adds a job. A **consumer** or **worker** (a separate process) takes it, runs it and confirms it finished. The queue sits between the two so that a burst of requests does not need a burst of capacity, and so a slow or failing task never blocks the request that created it.\n\nWhy this matters for an FDE: almost everything you integrate for a customer is slow, flaky, or both. Parsing a 300-page PDF, calling an LLM, pushing rows into the customer's ERP, sending a webhook to a system that is down for maintenance. If you do that inside the HTTP request, one slow dependency ties up your server and the user sees a timeout. If you put it on a queue, you answer in milliseconds (`202 Accepted` plus a job id) and let workers grind through it at a pace the downstream system can take.\n\nThe mental model has four verbs:\n\n- **Enqueue**: store the job (a small payload, usually ids, not whole documents) with its state.\n- **Claim** (also called receive, reserve, lease): a worker takes the job. The job is not deleted; it becomes *invisible* to other workers for a **visibility timeout** (a lease).\n- **Ack** (acknowledge): the worker says it finished. Only now is the job removed.\n- **Nack or timeout**: the worker reports failure, or the lease simply expires because the worker crashed. The job becomes visible again and is **redelivered**.\n\nThat lease is the central idea. The queue cannot know whether a silent worker is slow or dead, so it waits for the visibility timeout and then hands the job to someone else. This gives **at-least-once delivery**: a job is never silently lost, but it can run more than once (the first worker might have been merely slow, or crashed after doing the work but before the ack). Real systems almost never offer true exactly-once delivery; they offer at-least-once plus tools to make duplicates harmless. So **every handler must be idempotent**: running it twice has the same effect as running it once (see the idempotent-workers topic).\n\nDetails a senior must know:\n\n- **Ordering**: most queues are *roughly* FIFO. Retries, multiple workers and priorities reorder jobs. If you need strict order per customer or per document, use a partitioned or FIFO queue with a group key, and accept lower throughput. Do not assume global order.\n- **Retries**: a failed job is retried with **exponential backoff** (wait 1s, 2s, 4s, ... plus random **jitter** so a thousand failed jobs do not retry at the same instant) up to a maximum attempt count. Separate **transient** errors (timeout, 429, 503: retry) from **permanent** ones (400, validation error: retrying will never help).\n- **Poison jobs**: a job that always fails. After the maximum attempts it moves to a **dead-letter queue** (DLQ) where a human or a repair script looks at it, instead of looping forever.\n- **Backpressure**: if producers outrun workers, the queue grows. Watch **queue depth** and **age of the oldest job**; age is the metric users feel.\n- **Payload size**: put an id in the job and keep the data in a database or object store. Queues have size limits and big messages are slow and expensive.\n- **Choices**: Redis-based (BullMQ, Sidekiq, Celery with Redis) is fast and simple but you own its durability settings; a managed broker (SQS, Cloud Tasks, Pub/Sub, RabbitMQ) offers stronger durability and ops; a plain Postgres table with `FOR UPDATE SKIP LOCKED` is often enough for modest volume and gives you transactions with your data. Exact limits and semantics vary by provider, so read the docs for the one you pick.\n\nWhat actually goes wrong in production:\n\n1. **Duplicate delivery**: a worker is slow (an LLM call takes 90s) but the visibility timeout is 60s, so a second worker takes the same job and the customer is charged or emailed twice. Fix: set the timeout above your real p99 runtime, extend the lease with a heartbeat for long jobs, and make the handler idempotent with a stable idempotency key per job.\n2. **Poison job loop**: one malformed document crashes the worker every time, is retried forever and eats a worker slot (or crashes the process, so the whole fleet restarts in a loop). Fix: cap attempts, classify permanent errors as non-retryable, route to a DLQ, and alert when the DLQ is not empty.\n3. **Retry storm**: the customer's API goes down, every job fails and retries immediately, and when the API recovers it is flattened by the backlog. Fix: exponential backoff with jitter, a concurrency cap per downstream, and a circuit breaker that pauses consumption.\n4. **Silent backlog**: workers are healthy but one slow job type starves the rest, so the oldest job is 3 hours old and nobody noticed because the error rate is zero. Fix: alert on queue age, use separate queues per job type or priority, and size workers per queue.\n5. **Lost jobs on restart**: using an in-memory array or a Redis instance without persistence, then deploying. Fix: use a durable store and test by killing the broker and the workers on purpose.",
    "analogy": "A ticket rail in a restaurant kitchen. Orders pile up, a cook grabs a ticket and puts a clip on it ('mine, for 10 minutes'). If the cook finishes, the ticket is thrown away. If the cook vanishes, the clip expires and another cook picks the ticket up, which is why the dish might be made twice.",
    "examples": [
      {
        "title": "A queue with claim, ack and a visibility timeout (runnable, fake clock)",
        "code": "class Queue {\n  constructor(visibilityMs) {\n    this.jobs = [];\n    this.visibilityMs = visibilityMs;\n    this.nextId = 1;\n  }\n  enqueue(payload) {\n    this.jobs.push({ id: this.nextId++, payload, attempts: 0, hiddenUntil: 0 });\n  }\n  claim(now) {\n    const job = this.jobs.find((j) => j.hiddenUntil <= now);\n    if (!job) return null;\n    job.attempts += 1;\n    job.hiddenUntil = now + this.visibilityMs;\n    return job;\n  }\n  ack(id) {\n    this.jobs = this.jobs.filter((j) => j.id !== id);\n  }\n}\nconst q = new Queue(30);\nq.enqueue({ doc: \"a.pdf\" });\nq.enqueue({ doc: \"b.pdf\" });\nconst a = q.claim(0);\nconsole.log(\"t=0  worker1 claims\", a.payload.doc, \"attempt\", a.attempts);\nconst b = q.claim(5);\nconsole.log(\"t=5  worker2 claims\", b.payload.doc);\nconsole.log(\"t=6  nothing visible:\", q.claim(6));\nq.ack(b.id);\nconst again = q.claim(31);\nconsole.log(\"t=31 worker1 died, redelivered\", again.payload.doc, \"attempt\", again.attempts);\nq.ack(again.id);\nconsole.log(\"jobs left:\", q.jobs.length);",
        "explanation": "The clock is passed in so the demo is deterministic. Worker 1 never acks job a, so after 30 time units the lease expires and the job is handed out again with attempts = 2. That redelivery is exactly why handlers must be idempotent.",
        "walkthrough": [
          {
            "code": "enqueue(payload) { this.jobs.push({ id, payload, attempts: 0, hiddenUntil: 0 }); }",
            "explanation": "A job is a payload plus bookkeeping: how many times it was handed out and until when it is invisible. hiddenUntil = 0 means visible right now."
          },
          {
            "code": "const job = this.jobs.find((j) => j.hiddenUntil <= now);",
            "explanation": "Claiming picks the first job whose lease has expired or never started. Nothing is removed, so a crash cannot lose the job."
          },
          {
            "code": "job.hiddenUntil = now + this.visibilityMs;",
            "explanation": "This is the lease. For 30 time units no other worker can see this job. After that it is fair game again."
          },
          {
            "code": "ack(id) { this.jobs = this.jobs.filter((j) => j.id !== id); }",
            "explanation": "Only an explicit ack deletes the job. Ack after the work is done, never before, or a crash loses the job."
          },
          {
            "code": "const again = q.claim(31);",
            "explanation": "Worker 1 never acked, so at t=31 the lease has expired and job a comes back with attempts = 2. This is at-least-once delivery in action."
          }
        ]
      },
      {
        "title": "Retries with backoff, a dead-letter list and duplicate protection (runnable)",
        "code": "const processed = new Set();\nconst dead = [];\nconst MAX_ATTEMPTS = 3;\nconst backoffMs = (attempts) => Math.min(1000 * 2 ** attempts, 8000);\n\nfunction handle(job) {\n  if (processed.has(job.key)) return \"skipped duplicate\";\n  if (job.id === \"j2\") throw new Error(\"provider timeout\");\n  processed.add(job.key);\n  return \"done\";\n}\n\nconst pending = [\n  { id: \"j1\", key: \"order-1\", attempts: 0, runAt: 0 },\n  { id: \"j2\", key: \"order-2\", attempts: 0, runAt: 0 },\n  { id: \"j3\", key: \"order-1\", attempts: 0, runAt: 0 },\n];\nlet clock = 0;\nwhile (pending.length) {\n  pending.sort((a, b) => a.runAt - b.runAt);\n  const job = pending.shift();\n  clock = Math.max(clock, job.runAt);\n  try {\n    console.log(\"t=\" + clock, job.id, handle(job));\n  } catch (err) {\n    job.attempts += 1;\n    if (job.attempts >= MAX_ATTEMPTS) {\n      dead.push({ id: job.id, error: err.message });\n      console.log(\"t=\" + clock, job.id, \"moved to dead letters\");\n    } else {\n      job.runAt = clock + backoffMs(job.attempts);\n      pending.push(job);\n      console.log(\"t=\" + clock, job.id, \"failed, retry at\", job.runAt);\n    }\n  }\n}\nconsole.log(\"dead letters:\", dead);",
        "explanation": "j3 carries the same business key as j1 (a duplicate delivery or a double-click) and is skipped. j2 fails every time, waits 2000 then 4000 ms, and on the third failure goes to the dead-letter list instead of looping forever. Real systems add jitter and persist all of this state."
      },
      {
        "title": "Claiming jobs safely in Postgres (SQL, needs a database, not run here)",
        "language": "sql",
        "code": "CREATE TABLE jobs (\n  id          bigserial PRIMARY KEY,\n  payload     jsonb NOT NULL,\n  status      text NOT NULL DEFAULT 'queued',\n  attempts    int  NOT NULL DEFAULT 0,\n  run_at      timestamptz NOT NULL DEFAULT now(),\n  locked_until timestamptz\n);\n\nWITH next_job AS (\n  SELECT id FROM jobs\n  WHERE status = 'queued'\n    AND run_at <= now()\n    AND (locked_until IS NULL OR locked_until < now())\n  ORDER BY run_at\n  FOR UPDATE SKIP LOCKED\n  LIMIT 1\n)\nUPDATE jobs\nSET attempts = attempts + 1,\n    locked_until = now() + interval '60 seconds'\nFROM next_job\nWHERE jobs.id = next_job.id\nRETURNING jobs.id, jobs.payload, jobs.attempts;\n\nUPDATE jobs SET status = 'done' WHERE id = $1;",
        "explanation": "Shown for illustration; it needs a real Postgres. FOR UPDATE SKIP LOCKED lets many workers run the claim query at once without blocking each other or taking the same row. locked_until is the visibility timeout, and the final UPDATE is the ack. For modest volume this gives you a queue that commits in the same transaction as your business data."
      }
    ],
    "howItWorks": "A producer writes the job to the broker and gets a confirmation. A worker polls (or holds a long-lived connection) and receives a job together with a lease. While the lease is active the job is hidden. The worker runs the handler; on success it acks and the broker deletes the job, on a handled failure it nacks (often with a delay) and the broker schedules a retry, and on a crash nothing is sent and the lease expires.\n\nDelayed and scheduled jobs are stored with a run-at time and only become visible when it arrives, which is also how backoff is implemented. Priority is usually either separate queues (workers drain `critical` first) or a priority field. After the attempt limit, the broker or your wrapper moves the job to the DLQ with the last error attached.\n\nBecause acking and doing the work are two separate steps, there is always a window where the effect happened but the ack did not. That window is why you get duplicates, and why idempotency keys and unique constraints in the destination matter more than any queue setting.",
    "diagram": "  API / webhook            QUEUE                 WORKERS\n  -------------        -------------          ----------\n  enqueue(job) ------> [ j4 j3 j2 j1 ] -claim-> worker A\n                            |   ^   ^           | ok -> ack (delete)\n                            |   |   |           | err -> nack + delay\n                            |   |   +-----------+\n                            |   +-- lease expires (crash/slow)\n                            |       job visible again, attempts+1\n                            v\n                  attempts > max ?\n                            |\n                            v\n                  [ dead-letter queue ] --> alert, inspect, replay\n\n  Guarantee: at-least-once.  Duplicates are possible, losses are not.",
    "whyItExists": "Request handlers must answer fast, but real work (AI calls, document parsing, third-party APIs) is slow and unreliable. A queue decouples the two: producers and workers scale independently, traffic spikes turn into a short delay rather than an outage, and failures become retries instead of error pages.\n\nThe alternative to a queue is doing the work inline and hoping nothing times out, or a cron job scanning a table, which is a crude queue with worse latency and no lease.",
    "whenToUse": "Use a queue for work that is slow (seconds to minutes), likely to fail and need retries, bursty, or rate-limited by someone else, such as embedding documents, calling an LLM, sending webhooks or syncing to a customer's system. Also use one when the work must survive a deploy or crash. If you already run Postgres and volume is modest, a table with SKIP LOCKED is a fine first queue; move to a broker when throughput, fan-out or operational limits demand it.",
    "whenNotToUse": "Skip the queue when the work takes milliseconds and the caller needs the result now: a queue only adds latency and a new thing to operate. Do not use it as a database (jobs are not meant to be queried or kept for months) or when you need a multi-step process with branching, waiting and compensation; that is a workflow engine's job (see durable execution). For plain recurring jobs with no fan-out, a scheduler alone may be enough.",
    "commonMistakes": [
      "Using an in-memory array or an unpersisted Redis as the queue in production, then losing every pending job on the next restart.",
      "Acking the job before the work is finished, so a crash after the ack silently drops it; ack last.",
      "Setting the visibility timeout shorter than the real job duration, so healthy jobs are redelivered and run in parallel with themselves.",
      "Retrying everything the same way: a 400 validation error will never succeed, but is retried five times and then clogs the DLQ.",
      "Immediate retries with no backoff or jitter, which turn one downstream outage into a self-inflicted denial of service.",
      "Putting whole documents in the message instead of an id, hitting size limits and making retries expensive.",
      "Having a DLQ that nobody watches, which is just a slower way to lose jobs."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the lifecycle of one job (queued, claimed, acked, expired, dead-lettered) as a state diagram. Mark which transitions are caused by the worker, by the clock and by the queue, and explain in two sentences why the job can run twice."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the runnable Queue class with `nack(id, delayMs)` and a `maxAttempts` that moves a job to a `dead` array. Write five console assertions: normal ack, nack with delay, lease expiry, dead-lettering, and acking an unknown id (it must not throw)."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a document-ingest pipeline for a customer. An endpoint accepts a file, stores it, enqueues `{documentId}` and returns 202 with a job id; a worker parses and embeds it; a status endpoint reports queued, running, done or failed. Build it with a Postgres jobs table or a simple local queue, and decide your visibility timeout from measured parse times."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: kill the worker mid-job, make a handler sleep longer than the lease, enqueue a malformed file, and stop the downstream API for 10 minutes. For each, record what the queue did, whether any effect happened twice, and what alert would have caught it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page runbook for this queue: how to read depth and oldest-job age, how to inspect and replay the DLQ, how to pause consumption, what the retry and timeout settings are and why, and the three alerts with thresholds. A teammate on call at 3am must be able to follow it without asking you."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What delivery guarantee does a typical job queue give, and what does it mean for your code?",
        "answer": "At-least-once: a job is not lost, but it may be delivered more than once (slow worker, crash after the effect but before the ack, lease expiry). So handlers must be idempotent, usually with a stable idempotency key or a unique constraint in the destination. True exactly-once is rarely offered end to end; you build the effect of it."
      },
      {
        "question": "What is a visibility timeout and how do you choose it?",
        "answer": "It is the lease during which a claimed job is hidden from other workers. If the worker does not ack in time, the job reappears. Choose it above the real p99 runtime of the job (measure it), and for long or variable jobs use heartbeats that extend the lease, rather than a huge fixed timeout that delays recovery from crashes."
      },
      {
        "question": "A job keeps failing and is retried forever. What do you do?",
        "answer": "Add a maximum attempt count with exponential backoff and jitter, classify errors as transient or permanent so permanent ones skip retries, and move exhausted jobs to a dead-letter queue with the error attached. Then alert on a non-empty DLQ and write a safe replay path once the cause is fixed."
      },
      {
        "question": "The customer's API was down for an hour. How do you avoid hammering it when it comes back?",
        "answer": "Backoff with jitter spreads retries out, a per-downstream concurrency or rate limit caps the load, and a circuit breaker pauses consumption while the dependency is unhealthy. Also make sure the queue can hold the backlog and drain it at a rate the customer agreed to."
      },
      {
        "question": "How would you guarantee ordering of jobs for one customer?",
        "answer": "Use a FIFO or partitioned queue with a group or partition key so only one job per key is in flight, and accept lower parallelism. Alternatively make jobs order-independent by including a version or sequence number and ignoring stale ones. I would first ask whether ordering is really required, since it costs throughput and makes a stuck job block its group."
      },
      {
        "question": "Redis list, SQS or a Postgres table: how do you pick?",
        "answer": "Postgres with SKIP LOCKED when volume is modest and I want transactional consistency with my data and no new infrastructure. A managed broker like SQS when I need durability, scale and low operations without owning it. Redis-based libraries when I need low latency and rich features and can accept managing persistence. The deciding factors are volume, durability needs, the team's operational skill and what the customer already runs."
      },
      {
        "question": "Production shows zero errors but customers say documents take hours. What is wrong?",
        "answer": "Probably a backlog: workers are alive but throughput is below arrival rate, or one slow job type starves others. Error rate does not show it; queue depth and age of the oldest job do. I would check those, split queues by job type or priority, add workers within downstream limits, and add an alert on oldest-job age."
      },
      {
        "question": "Why put an id in the job instead of the full payload?",
        "answer": "Queues have size limits, large messages are slow and costly, and a payload frozen at enqueue time can go stale, so a retry could act on old data. With an id the worker loads current data and can notice that the record was deleted or already processed. The trade-off is one extra read per job and a dependency on the store being available."
      }
    ],
    "relatedTopics": [
      "worker-architecture",
      "dead-letter-queues",
      "idempotent-workers",
      "workflow-retries",
      "synchronous-vs-asynchronous-execution"
    ],
    "keywords": [
      "job queue",
      "visibility timeout",
      "at-least-once",
      "backoff",
      "dead-letter queue",
      "SKIP LOCKED",
      "backpressure"
    ]
  },
  {
    "id": "worker-architecture",
    "title": "Worker architecture",
    "level": "advanced",
    "description": "Phase 12 (Distributed AI workflows): how the processes that run background jobs are structured, limited, scaled, observed and shut down without losing work.",
    "explanation": "A **worker** is a long-running process whose only job is to take work from a queue and run it. It is separate from your web server so that slow, memory-hungry or crash-prone work cannot take down request handling, and so you can scale each side on its own. A **worker pool** is several of these, either many processes or one process running several jobs at once.\n\nThe design questions are always the same:\n\n- **Concurrency**: how many jobs does one worker run at the same time? Too low wastes money, too high overloads the CPU, memory, database or the LLM provider's rate limit. Start from the scarcest resource, not from the number of cores.\n- **Isolation**: should one bad job be able to crash the others? A thread or async task shares memory with its neighbours; a separate process does not.\n- **Scaling**: add workers when work waits too long, remove them when idle.\n- **Lifecycle**: how does a worker start, report that it is healthy, and stop without dropping a job?\n\n**Concurrency model** depends on the workload. I/O-bound work (waiting on an LLM or an HTTP API) is cheap to run concurrently: a Node process or a Python asyncio loop can hold dozens of in-flight calls on one core. CPU-bound work (parsing PDFs, resizing images, local models) needs one job per core, usually separate processes or worker threads, otherwise the event loop stalls and heartbeats and health checks miss their deadlines. Memory-heavy work needs a limit based on RAM per job, not on cores.\n\n**Respect the downstream**. The effective concurrency of your whole fleet is `workers x per-worker concurrency`. If the provider allows 50 concurrent requests and you run 10 workers at 10 each, you will be throttled (HTTP 429) and your retries make it worse. Put the limit where the shared resource is: a per-downstream semaphore or rate limiter, ideally shared across workers (or sized so the sum fits).\n\n**Graceful shutdown** is the part most people skip. Every deploy, autoscale-down and node drain sends the worker `SIGTERM`, and after a grace period `SIGKILL`, which cannot be caught. A graceful worker, on SIGTERM, does four things in order: stop claiming new jobs, let in-flight jobs finish, give up after a deadline (shorter than the platform's grace period), and exit. Anything unfinished is simply not acked, so the lease expires and another worker retries it; that is the safety net, not the plan. On Kubernetes, `terminationGracePeriodSeconds` must be longer than your drain deadline, and long jobs may need a longer value or checkpointing.\n\n**Health and observability**. Distinguish *liveness* (the process is not stuck: restart it if it fails) from *readiness* (it should receive work). A worker that hangs on one job should be detected by a per-job timeout and a heartbeat, not only by the process still existing. Export the basics: jobs started, succeeded, failed, retried, duration per job type, in-flight count, queue depth and oldest-job age. Log a job id and attempt number on every line so one job can be traced across retries and workers.\n\n**Autoscaling** commonly keys on queue depth or oldest-job age rather than CPU, because an I/O-bound worker waiting on an LLM looks idle on CPU while the queue grows. Cap the maximum so scale-out cannot exceed downstream limits or your budget, and keep scale-down gentle so you do not kill many half-finished long jobs at once.\n\nWhat actually goes wrong in production:\n\n1. **Killed mid-job on every deploy**: rolling deploys send SIGTERM and the worker exits immediately, so each release produces a wave of redeliveries and duplicate side effects. Fix: handle SIGTERM, drain with a deadline, set the grace period above it, and keep handlers idempotent anyway.\n2. **Fleet-wide rate limiting**: a scale-out from 3 to 20 workers triples the 429s and the queue gets slower, not faster. Fix: cap total concurrency per downstream and scale on lag within that cap.\n3. **One hung job pins a slot forever**: an HTTP call without a timeout never returns, the slot is gone, and after enough of them the worker looks healthy but processes nothing. Fix: a timeout and an AbortSignal on every external call, plus a per-job deadline that fails the job.\n4. **Memory creep and OOM kills**: a worker leaks a little per job, then the OS kills it mid-job. Fix: set memory limits, recycle workers after N jobs or a time limit, and watch RSS per worker.\n5. **Event loop starvation**: a CPU-heavy job in a Node worker blocks heartbeats, the lease expires and the job is redelivered while still running. Fix: move CPU work to worker threads or a process pool and keep the main loop free.",
    "analogy": "A team of cooks sharing one pass. You add cooks when tickets pile up, but not more than the stove can heat. When closing time comes, each cook finishes the dish in their hands and takes no new tickets, instead of dropping the pan.",
    "examples": [
      {
        "title": "A worker pool with a concurrency cap and graceful shutdown (runnable)",
        "code": "const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));\nfunction createPool(queue, concurrency, handler) {\n  let active = 0, stopping = false, onIdle = null;\n  async function runOne(job) {\n    active += 1;\n    try {\n      await handler(job);\n      console.log(\"finished\", job);\n    } catch (err) {\n      console.log(\"failed\", job, err.message);\n    } finally {\n      active -= 1;\n      pump();\n      if (active === 0 && onIdle) onIdle();\n    }\n  }\n  function pump() {\n    while (!stopping && active < concurrency && queue.length) runOne(queue.shift());\n  }\n  async function stop(deadlineMs) {\n    stopping = true;\n    if (active === 0) return \"drained\";\n    const drained = new Promise((resolve) => { onIdle = () => resolve(\"drained\"); });\n    const timer = sleep(deadlineMs).then(() => \"deadline hit, \" + active + \" still running\");\n    return Promise.race([drained, timer]);\n  }\n  return { start: pump, stop };\n}\n\nconst queue = [\"a\", \"b\", \"c\", \"d\", \"e\"];\nconst pool = createPool(queue, 2, () => sleep(50));\npool.start();\nprocess.on(\"SIGTERM\", async () => {\n  console.log(\"SIGTERM received, still queued:\", queue);\n  console.log(\"shutdown result:\", await pool.stop(500));\n  process.exit(0);\n});\nsetTimeout(() => process.kill(process.pid, \"SIGTERM\"), 70);",
        "explanation": "At most 2 jobs run at once. At t=70ms the process sends itself SIGTERM: jobs c and d are already running and are allowed to finish, while e stays in the queue untouched (a real broker would give it to another worker). Only the work in flight is drained, within a deadline.",
        "walkthrough": [
          {
            "code": "while (!stopping && active < concurrency && queue.length) runOne(queue.shift());",
            "explanation": "The pump starts jobs only while below the concurrency cap and not shutting down. This one line is both the limit and the stop switch."
          },
          {
            "code": "finally { active -= 1; pump(); ... }",
            "explanation": "When a job ends, success or failure, its slot is freed and the pump immediately starts the next job, so the pool stays full."
          },
          {
            "code": "stopping = true;",
            "explanation": "Shutdown step 1: stop claiming new work. In-flight jobs are not touched."
          },
          {
            "code": "Promise.race([drained, timer])",
            "explanation": "Shutdown step 2 and 3: wait for in-flight jobs to finish, but never longer than the deadline, so we exit before the platform sends SIGKILL."
          },
          {
            "code": "process.on(\"SIGTERM\", async () => { ... })",
            "explanation": "SIGTERM is how deploys and autoscalers ask a process to stop. Without this handler Node exits at once and in-flight work is cut off."
          }
        ]
      },
      {
        "title": "Failure case: a hung job must not pin a worker (runnable)",
        "code": "function withTimeout(run, ms) {\n  const controller = new AbortController();\n  let timer;\n  const deadline = new Promise((_, reject) => {\n    timer = setTimeout(() => {\n      reject(new Error(\"job timed out after \" + ms + \"ms\"));\n      controller.abort();\n    }, ms);\n  });\n  return Promise.race([run(controller.signal), deadline]).finally(() => clearTimeout(timer));\n}\n\nfunction fakeApiCall(signal, ms) {\n  return new Promise((resolve, reject) => {\n    const timer = setTimeout(() => resolve(\"ok\"), ms);\n    signal.addEventListener(\"abort\", () => {\n      clearTimeout(timer);\n      reject(new Error(\"aborted\"));\n    });\n  });\n}\n\nasync function workerLoop(jobs) {\n  for (const job of jobs) {\n    try {\n      const result = await withTimeout((signal) => fakeApiCall(signal, job.ms), 100);\n      console.log(job.name, \"->\", result);\n    } catch (err) {\n      console.log(job.name, \"-> FAILED:\", err.message, \"(job returns to queue)\");\n    }\n  }\n  console.log(\"worker still alive, loop finished\");\n}\n\nworkerLoop([\n  { name: \"fast\", ms: 10 },\n  { name: \"hung\", ms: 5000 },\n  { name: \"after-hung\", ms: 10 },\n]);",
        "explanation": "The hung call would block this worker for 5 seconds (in real life, forever). The deadline fails the job after 100 ms and aborts the underlying request via the AbortSignal, so the next job still runs. The failed job is not acked and goes back to the queue for a retry. Pass the signal to real fetch calls the same way."
      },
      {
        "title": "Kubernetes worker deployment with a drain-friendly grace period (YAML, not run here)",
        "language": "yaml",
        "code": "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: ingest-worker\nspec:\n  replicas: 3\n  selector:\n    matchLabels:\n      app: ingest-worker\n  template:\n    metadata:\n      labels:\n        app: ingest-worker\n    spec:\n      terminationGracePeriodSeconds: 120\n      containers:\n        - name: worker\n          image: registry.example.com/ingest-worker:1.4.2\n          env:\n            - name: WORKER_CONCURRENCY\n              value: \"4\"\n            - name: DRAIN_DEADLINE_SECONDS\n              value: \"90\"\n          resources:\n            requests:\n              cpu: \"500m\"\n              memory: \"512Mi\"\n            limits:\n              memory: \"1Gi\"\n          livenessProbe:\n            httpGet:\n              path: /healthz\n              port: 8080\n            periodSeconds: 15\n            failureThreshold: 3",
        "explanation": "A configuration sketch, not run here; the image and endpoints are placeholders. The point is the relationship between numbers: the worker drains for at most 90 s, the platform waits 120 s before SIGKILL, concurrency is explicit and memory has a hard limit so a leak ends in a restart rather than a node-wide problem."
      }
    ],
    "howItWorks": "The main loop of a worker is: claim a job (respecting the concurrency cap), run the handler with a deadline and a cancellation signal, then ack on success or nack on failure, and repeat. Slots, not threads, are the unit: the worker has N slots and refills each one as soon as it frees up.\n\nStartup validates configuration, connects to the queue and database, and only then reports ready. Shutdown reverses it: mark not-ready, stop claiming, wait for slots to empty up to the drain deadline, close connections, exit. If the deadline passes, the worker exits anyway and relies on lease expiry to redeliver whatever was in flight.\n\nScaling is a control loop outside the workers. It watches queue depth or oldest-job age, compares it with the target latency, and changes the replica count within configured minimum and maximum. The worker itself stays stateless: anything it needs to survive a restart lives in the queue or a database, never in its memory.",
    "diagram": "   Platform (k8s, ECS)            Worker process\n   -------------------          -------------------------------\n   scale on queue age  ----->   [ claim loop ]---> slot 1 [job]\n                                      |      \\--> slot 2 [job]\n   SIGTERM (deploy)    ----->   stopping=true   \\-> slot N [job]\n                                      |               |\n                                drain slots <---------+\n                                (deadline D)    ack / nack\n                                      |\n                                exit before SIGKILL (grace G > D)\n\n   Limits: per-worker concurrency x replicas <= downstream capacity\n   Signals: liveness /healthz, readiness, job timeout, heartbeat",
    "whyItExists": "Background work has different resource, failure and scaling needs from request handling. Running it in the web process lets a heavy job starve users, makes deploys drop jobs, and ties scaling together. A dedicated worker tier lets you size, limit, restart and scale the work independently, and gives one place to enforce timeouts, concurrency and shutdown behaviour.",
    "whenToUse": "Use separate worker processes for anything slow or heavy: AI calls, document parsing, media processing, third-party syncs and any job longer than a request timeout. Split worker pools by workload (a CPU pool for parsing, an I/O pool for LLM calls) when their resource profiles differ, so one cannot starve the other.",
    "whenNotToUse": "Do not build a worker fleet for a few quick tasks a day; an in-process background task, or a scheduled function, is simpler and cheaper to run. Do not autoscale blindly when the real limit is a downstream rate limit, since more workers will only produce more 429s. And if each job is really a long multi-step process with waiting, durable execution fits better than a bigger pool.",
    "commonMistakes": [
      "Choosing concurrency from the CPU count for an I/O-bound worker (or the reverse for CPU-bound), instead of from the scarcest resource.",
      "Ignoring SIGTERM, so every deploy kills in-flight jobs and causes a wave of duplicates.",
      "Setting the platform grace period shorter than the drain deadline, so SIGKILL arrives mid-drain.",
      "Scaling workers on CPU when the worker is I/O-bound; CPU stays low while the queue grows.",
      "No timeout on external calls, so one stuck connection permanently removes a slot.",
      "Multiplying replicas by per-worker concurrency without checking the provider's rate limit.",
      "Keeping state in worker memory (caches of progress, partial results) that is lost on every restart."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify these jobs as I/O-bound, CPU-bound or memory-bound and propose a concurrency model for each: calling an LLM, extracting text from a 200-page PDF, resizing images, running a local embedding model, pushing rows to a customer API."
      },
      {
        "difficulty": "Medium",
        "prompt": "Take the runnable pool and add a per-job timeout (reuse the withTimeout idea) and a `inFlight()` accessor. Then run it with a handler that randomly takes 10 to 300 ms and a 100 ms timeout, and print how many jobs succeeded, timed out and remained queued at shutdown."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: an LLM-summary worker that processes documents from a local queue file or Postgres table, with a concurrency of 4, a shared rate limiter of N requests per second, a /healthz endpoint, and structured logs containing job id and attempt. Deploy it as two replicas locally and show both share the limit."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: send SIGTERM mid-job, send SIGKILL mid-job, hang a downstream call, leak memory in a handler, and block the event loop with a CPU loop. For each, say what the queue and the worker did, what the user saw, and which metric or log line exposed it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page operations doc for the worker tier: what each setting means (concurrency, timeout, drain deadline, grace period, replicas min and max), how they relate, how to roll out a deploy safely, what the dashboards and alerts are, and how to tell a slow downstream from a broken worker."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is graceful shutdown for a worker and how do you implement it?",
        "answer": "On SIGTERM the worker stops claiming new jobs, lets in-flight jobs finish within a drain deadline, then exits. The platform's grace period must be longer than that deadline, because SIGKILL cannot be handled. Anything unfinished is not acked, so the queue redelivers it, which is why handlers still need to be idempotent."
      },
      {
        "question": "How do you pick worker concurrency?",
        "answer": "From the bottleneck. For I/O-bound work (LLM or API calls) one process can handle many concurrent jobs, limited by the downstream's rate limit and memory. For CPU-bound work it is about one job per core using processes or threads. I start with a conservative number, measure latency and error rates under load, and remember that fleet concurrency is replicas times per-worker concurrency."
      },
      {
        "question": "You scale workers from 5 to 30 and the queue gets slower. Why?",
        "answer": "Almost certainly a shared limit: the provider's rate limit, a database connection pool or a lock. More workers cause more 429s and retries, which add load. I would cap total concurrency to the downstream capacity, add a shared rate limiter or per-downstream semaphore, and scale only up to the point where throughput stops improving."
      },
      {
        "question": "What metrics would you put on a worker dashboard?",
        "answer": "Queue depth and age of the oldest job, jobs started, succeeded, failed and retried per type, job duration percentiles, in-flight slots against capacity, DLQ size, and process memory. Oldest-job age is the one tied to user experience, so it gets the alert."
      },
      {
        "question": "A worker process is running but nothing is processed. What are the likely causes?",
        "answer": "Slots pinned by hung calls with no timeout, a blocked event loop, a lost broker connection that does not reconnect, or paused consumption by a circuit breaker. Liveness checks that only test the process will not catch these, so I would add a heartbeat that reflects actual progress and a per-job deadline."
      },
      {
        "question": "Why separate workers from the web server?",
        "answer": "Different failure modes and scaling: heavy jobs should not steal CPU or memory from requests, deploys should not interrupt long jobs, and you can scale each tier on its own signal (request rate versus queue lag). The cost is another deployable and the need for a queue between them."
      },
      {
        "question": "How do you deploy a new worker version without losing or duplicating jobs?",
        "answer": "Use rolling deploys with graceful shutdown so old workers drain, keep job payloads backward compatible (old and new versions run side by side, and old jobs may be retried by new code), and rely on idempotent handlers for the leftovers. For breaking payload changes, version the job type or drain the queue first."
      },
      {
        "question": "When would you recycle workers after N jobs?",
        "answer": "When there is a slow leak you cannot fix quickly, a native library that fragments memory, or a runtime that degrades over time. Recycling through graceful shutdown caps the damage and is cheap insurance, but it is a workaround, so I would still track memory per worker and find the leak."
      }
    ],
    "relatedTopics": [
      "job-queues",
      "task-scheduling",
      "idempotent-workers",
      "timeouts",
      "dead-letter-queues"
    ],
    "keywords": [
      "worker pool",
      "concurrency",
      "graceful shutdown",
      "SIGTERM",
      "autoscaling",
      "health checks",
      "rate limiting"
    ]
  },
  {
    "id": "task-scheduling",
    "title": "Task scheduling",
    "level": "advanced",
    "description": "Phase 12 (Distributed AI workflows): running jobs at set times or intervals, and what happens with missed runs, overlaps, time zones and several scheduler instances.",
    "explanation": "**Task scheduling** means starting work because of the *clock* rather than because a user or event asked for it: re-index documents nightly, expire old data hourly, send a Monday report, retry a failed sync in 10 minutes. There are two shapes: **one-off delayed** jobs (run once at a given time) and **recurring** jobs (run on a schedule).\n\nRecurring schedules are usually written as a **cron expression**: five fields, `minute hour day-of-month month day-of-week`. `0 2 * * *` is 02:00 every day, `*/15 * * * *` is every 15 minutes, `0 9 * * 1` is 09:00 on Mondays. `*` means every value, `*/n` means every n, `a,b` is a list and `a-b` a range. A subtle rule: in classic cron, when both day-of-month and day-of-week are restricted, a time matches if *either* matches. Some libraries add a seconds field or aliases like `@daily`, so check which dialect yours uses.\n\nThe key design idea: **a scheduler should only decide that work is due; the work itself should run through your normal queue and workers.** The scheduler wakes up, computes which schedule *slots* are due, and enqueues one job per slot. That keeps timing logic small and puts retries, concurrency limits and observability where they already live.\n\nFour problems make 'just use cron' harder than it looks in a distributed system:\n\n- **Duplicate runs**: with three app replicas each running a scheduler, a nightly job fires three times. Fix: run a single scheduler instance, take a distributed lock or lease, or (most robust) make the enqueue idempotent with a unique key per job and slot, such as `report:2026-03-01T02:00Z`, enforced by a database unique constraint or the queue's de-duplication.\n- **Missed runs**: the scheduler or the whole system was down at 02:00. When it comes back, should it run the missed slot, run only the latest one, or skip? This is the **misfire policy** and it is a business decision: a daily invoice run must catch up; a 'refresh the cache every minute' job should skip.\n- **Overlap**: the 02:00 run is still going at 03:00. Starting a second copy may double-process data. Choose per job: skip the new run, queue it behind the old, or cancel the old one.\n- **Time**: cron without a time zone is usually server-local time or UTC depending on the platform. Daylight saving time makes some local times occur twice (autumn) or never (spring): a 02:30 job may run twice or be skipped. Store and schedule in UTC unless the business rule is truly local ('9am in the customer's city'), and then use a library that knows time zones.\n\n**Where schedules live** matters. In-process timers (`setInterval`, a library inside your app) are simplest but die with the process and duplicate across replicas. OS or platform cron (a Kubernetes CronJob, a cloud scheduler) is external and survives app restarts, with its own concurrency policy and missed-run behaviour that you should read in the docs. A database-backed scheduler stores the next run time per job in a table, and a loop claims due rows, which gives you persistence, visibility and easy manual triggering. A workflow engine's schedules (for example Temporal's) add durability and catch-up policies as built-in features.\n\n**Prefer events to polling**. If the real trigger is 'a file arrived' or 'the customer updated a record', handle that event. A job that runs every minute to check for new files is a crude, slow, expensive version of a webhook. Use the clock for things that are genuinely time-based or as a safety net that reconciles what events missed.\n\nWhat actually goes wrong in production:\n\n1. **Every replica fires the job**: you scale the API to 4 pods and the nightly email goes out 4 times. Fix: single scheduler with leader election, or idempotent enqueue keyed on job and slot, and test with two instances.\n2. **Downtime swallows a run**: a deploy overlaps 02:00 and the nightly import never happens; nobody notices for days. Fix: persist the last successful slot, define a misfire policy, and alert when a job has not succeeded within its expected interval (a 'dead man's switch').\n3. **Overlapping long runs**: a job that normally takes 20 minutes starts taking 70 on bigger data, so runs pile up, contend for the database and each makes the others slower. Fix: an overlap guard (skip or queue), a timeout, and a duration metric.\n4. **Daylight saving surprises**: a report scheduled at 02:30 local time runs twice in autumn and not at all in spring. Fix: schedule in UTC or use a time-zone-aware library and test the two DST dates explicitly.\n5. **Thundering herd at the top of the hour**: every job is set to `0 * * * *`, so at :00 the queue, database and LLM quota are slammed. Fix: spread schedules (offset minutes), add random jitter, and stagger per customer.",
    "analogy": "An alarm clock plus a to-do list. The alarm only tells you it is time; you still hand the task to the people who do it. If you were asleep when it rang, you decide whether to do yesterday's chore, only today's, or neither.",
    "examples": [
      {
        "title": "A tiny cron matcher that lists the next runs (runnable, UTC)",
        "code": "function fieldMatches(field, value) {\n  return field.split(\",\").some((part) => {\n    if (part === \"*\") return true;\n    if (part.startsWith(\"*/\")) return value % Number(part.slice(2)) === 0;\n    return Number(part) === value;\n  });\n}\n\nfunction matches(expr, date) {\n  const fields = expr.trim().split(/\\s+/);\n  if (fields.length !== 5) throw new Error(\"expected 5 fields, got \" + fields.length);\n  const [min, hour, dom, mon, dow] = fields;\n  return fieldMatches(min, date.getUTCMinutes()) && fieldMatches(hour, date.getUTCHours())\n    && fieldMatches(dom, date.getUTCDate()) && fieldMatches(mon, date.getUTCMonth() + 1)\n    && fieldMatches(dow, date.getUTCDay());\n}\n\nfunction nextRuns(expr, fromIso, count) {\n  const out = [];\n  const t = new Date(fromIso);\n  t.setUTCSeconds(0, 0);\n  for (let i = 0; out.length < count; i++) {\n    if (i > 366 * 24 * 60) throw new Error(\"no run within a year for: \" + expr);\n    t.setUTCMinutes(t.getUTCMinutes() + 1);\n    if (matches(expr, t)) out.push(t.toISOString());\n  }\n  return out;\n}\n\nconst from = \"2026-03-01T10:07:00Z\";\nconsole.log(\"*/15 * * * *\", nextRuns(\"*/15 * * * *\", from, 3));\nconsole.log(\"0 2 * * *   \", nextRuns(\"0 2 * * *\", from, 2));\nconsole.log(\"0 9 * * 1   \", nextRuns(\"0 9 * * 1\", from, 2));\ntry { nextRuns(\"0 0 31 2 *\", from, 1); } catch (err) { console.log(\"rejected:\", err.message); }\ntry { nextRuns(\"* * * *\", from, 1); } catch (err) { console.log(\"rejected:\", err.message); }",
        "explanation": "The matcher supports *, */n, numbers and comma lists only (no ranges, names or classic cron's day-of-month OR day-of-week rule), so use a real library in production. It does show the idea: step minute by minute and test each field. Impossible schedules (31 February) are caught by the one-year cap and malformed ones by the field-count check instead of looping forever.",
        "walkthrough": [
          {
            "code": "if (part.startsWith(\"*/\")) return value % Number(part.slice(2)) === 0;",
            "explanation": "A step like */15 means every value divisible by 15: minutes 0, 15, 30 and 45."
          },
          {
            "code": "const [min, hour, dom, mon, dow] = fields;",
            "explanation": "The five fields are minute, hour, day of month, month and day of week. A time matches only if all five fields match it."
          },
          {
            "code": "t.setUTCMinutes(t.getUTCMinutes() + 1);",
            "explanation": "The simplest next-run algorithm walks forward one minute at a time and tests each. It is slow for rare schedules but obviously correct."
          },
          {
            "code": "if (i > 366 * 24 * 60) throw new Error(...)",
            "explanation": "A schedule that can never match, like 31 February, would loop forever. A hard cap turns that bug into a clear error."
          },
          {
            "code": "getUTC*",
            "explanation": "All time math is in UTC so the output does not depend on the machine's time zone or daylight saving."
          }
        ]
      },
      {
        "title": "Failure case: missed runs, misfire policies and duplicate scheduler instances (runnable)",
        "code": "const MIN = 60000;\nconst claimed = new Set();\n\nfunction dueSlots(job, now) {\n  const slots = [];\n  for (let s = job.lastSlot + job.every; s <= now; s += job.every) slots.push(s);\n  return slots;\n}\n\nfunction tick(job, now) {\n  const due = dueSlots(job, now);\n  if (!due.length) return [];\n  job.lastSlot = due[due.length - 1];\n  const chosen = job.policy === \"skip\" ? [] : job.policy === \"latest\" ? due.slice(-1) : due;\n  return chosen\n    .filter((slot) => {\n      const key = job.name + \"@\" + slot / MIN;\n      if (claimed.has(key)) return false;\n      claimed.add(key);\n      return true;\n    })\n    .map((slot) => slot / MIN);\n}\n\nfor (const policy of [\"skip\", \"latest\", \"all\"]) {\n  const job = { name: policy, policy, every: 15 * MIN, lastSlot: 0 };\n  console.log(policy.padEnd(6), \"after a 70-minute outage runs minutes:\", tick(job, 70 * MIN));\n}\n\nconst secondInstance = { name: \"all\", policy: \"all\", every: 15 * MIN, lastSlot: 0 };\nconsole.log(\"second scheduler instance, same slots:\", tick(secondInstance, 70 * MIN));",
        "explanation": "The scheduler was down for 70 minutes, so four 15-minute slots (15, 30, 45, 60) were missed. skip runs none, latest runs only minute 60, all catches up on every slot. The claimed set stands in for a unique constraint in a database: a second scheduler instance computes the same slots but cannot claim them, so nothing runs twice. Overlap protection (do not start a slot while the previous run is active) would be one more check before enqueueing."
      },
      {
        "title": "Idempotent enqueue per slot in Postgres (SQL, needs a database, not run here)",
        "language": "sql",
        "code": "CREATE TABLE schedule_runs (\n  job_name   text        NOT NULL,\n  slot       timestamptz NOT NULL,\n  claimed_at timestamptz NOT NULL DEFAULT now(),\n  PRIMARY KEY (job_name, slot)\n);\n\nINSERT INTO schedule_runs (job_name, slot)\nVALUES ('nightly-reindex', '2026-03-01T02:00:00Z')\nON CONFLICT (job_name, slot) DO NOTHING\nRETURNING job_name, slot;",
        "explanation": "Illustrative; it needs a real Postgres. Every scheduler instance tries this insert for the slot it considers due. Exactly one gets a row back and enqueues the job; the others get nothing and do nothing. The primary key is the lock, which survives crashes and needs no leader election."
      }
    ],
    "howItWorks": "A scheduler is a loop with a notion of a **slot**: the exact time a run was supposed to happen (02:00), distinct from when it actually started (02:00:07). Each tick it reads the last slot it handled for a job, computes the slots between that and now, applies the misfire policy to decide which of them to run, claims each chosen slot (unique key) and enqueues a job carrying the slot time.\n\nPassing the slot into the job is important: the job processes 'the data for 02:00' rather than 'whatever is there when I happen to start', so a late or repeated run is still correct and repeatable. Persisting the last handled slot (or the claim rows) is what makes restarts safe.\n\nDelayed one-off jobs use the same mechanism: store a run-at time, and a loop claims rows whose run-at has passed. Scheduler tick granularity (every few seconds or every minute) sets how late a job can start; if exact timing matters, say so in the design, because most schedulers promise 'at or shortly after', not 'at'.",
    "diagram": "   schedule: every 15 min            time ---------------------->\n   slots:    |15   |30   |45   |60   |75\n   scheduler: up --------X down X--------- up (t=70)\n                                             |\n        lastSlot=0, now=70  -> due = 15,30,45,60\n                                             |\n              misfire policy:  skip   -> []\n                               latest -> [60]\n                               all    -> [15,30,45,60]\n                                             |\n        claim(job, slot)  INSERT ... ON CONFLICT DO NOTHING\n           won  -> enqueue job {slot}     lost -> ignore (another instance)\n                                             |\n                                       QUEUE -> WORKERS",
    "whyItExists": "Plenty of work is driven by time, not events: maintenance, reconciliation, reports, data expiry, polling systems that cannot call you. Doing it by hand or with a forgotten crontab on one server leads to missed runs and no visibility. A proper scheduler makes time-based work reliable, observable and safe to run in a cluster.",
    "whenToUse": "Use scheduling for genuinely time-based work (nightly re-indexing, hourly sync with a system that has no webhooks, weekly reports, expiring trials) and for delayed retries or reminders. Use it as a reconciliation safety net behind an event-driven design, to catch what events missed.",
    "whenNotToUse": "Do not poll on a timer when an event, webhook or queue message can trigger the work directly: polling adds latency, wasted load and a gap between runs. Do not run a scheduler in every app replica without de-duplication. Avoid cron for long multi-step processes that must survive crashes and wait on humans; a durable workflow with a timer is the better tool.",
    "commonMistakes": [
      "Running an in-process scheduler in every replica, so each run fires N times.",
      "Having no misfire policy: after downtime the job either silently never ran or floods the system with every missed run.",
      "Letting runs overlap, so a slow run is joined by the next one and both slow down further.",
      "Scheduling in server-local time and being surprised by daylight saving changes, or by moving the service to another region.",
      "Setting everything to the top of the hour, creating a thundering herd; offset and add jitter.",
      "Processing 'everything new now' instead of 'the data for this slot', which makes late or duplicate runs produce different results.",
      "Never alerting on 'this job has not succeeded in X time', so a dead scheduler is discovered by a customer."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Write cron expressions for: every 10 minutes, weekdays at 08:30, the first of the month at midnight, and 02:00 every Sunday. Then say what `*/90 * * * *` really does (hint: the minute field only goes to 59)."
      },
      {
        "difficulty": "Medium",
        "prompt": "Add support for ranges like `1-5` and a seconds-free `@hourly` alias to the runnable matcher, and write three console checks. Then add an overlap guard to the misfire demo: a `running` flag that makes `tick` skip a slot while the previous run is active, with a test that proves it."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a nightly 'refresh customer knowledge base' job. A scheduler loop enqueues `{customerId, slot}` for each customer at 02:00 UTC with jitter up to 30 minutes, using a unique (customer, slot) key, and a worker rebuilds the index. Show that starting two scheduler processes still produces one job per customer per night."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: stop the scheduler across two slots, start two instances at once, make a run last longer than the interval, and simulate the autumn DST change for a local-time schedule (use an IANA zone like Europe/Paris in a library or in Postgres). For each, record what ran, what should have run, and which alert would fire."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the decision record for scheduling in your project: which mechanism (in-process, platform cron, DB-backed, workflow schedules) and why, the misfire and overlap policy per job, UTC versus local rules, how a job is triggered manually, and the dead-man's-switch alert per job."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What do the five fields of a cron expression mean, and what does `*/15 * * * *` do?",
        "answer": "Minute, hour, day of month, month, day of week. `*/15 * * * *` runs every 15 minutes, at minutes 0, 15, 30 and 45 of every hour. Dialects differ (some add seconds, names or aliases), so I check the library's documentation, and I remember that classic cron treats restricted day-of-month and day-of-week as OR."
      },
      {
        "question": "How do you stop a scheduled job from running several times in a cluster?",
        "answer": "Run a single scheduler (leader election or one dedicated process), or make claiming idempotent: each instance tries to insert a row keyed by (job, slot) and only the one that inserts enqueues the job. The unique-key approach is the most robust because it needs no coordination beyond the database and survives crashes. A distributed lock works too but needs lease and expiry handling."
      },
      {
        "question": "What is a misfire policy and how do you choose one?",
        "answer": "It defines what happens to runs missed during downtime: run all missed slots, run only the latest, or skip. It depends on the job: invoicing or billing must catch up, a cache refresh should run once or skip, and a reminder may be pointless late. I make the choice per job, document it and alert on missed runs so it is never silent."
      },
      {
        "question": "A nightly job did not run last night and nobody noticed. How do you prevent that?",
        "answer": "Alert on absence: record the last successful run per job and fire when it is older than the expected interval plus a margin, a dead-man's switch. Also persist the last handled slot so a restarted scheduler catches up according to policy, and expose run history so people can see what happened."
      },
      {
        "question": "How do you handle daylight saving time in schedules?",
        "answer": "Schedule in UTC wherever the business allows, because UTC has no gaps or repeats. When the rule is truly local (9:00 in a customer's city), use a time-zone-aware library with an IANA zone and decide explicitly what to do with the skipped and repeated hours. I would test both transition dates."
      },
      {
        "question": "A job that took 5 minutes now takes 40 and runs every 10. What happens and what do you do?",
        "answer": "Runs overlap, compete for the same resources and make each other slower, possibly double-processing data. I would add an overlap policy (skip or queue the next run), a timeout and a duration metric with alerting, then fix the root cause, for instance by processing incrementally using a watermark rather than rescanning everything."
      },
      {
        "question": "Why should the scheduler enqueue jobs instead of doing the work itself?",
        "answer": "It keeps the scheduler tiny and reliable: it only decides what is due. The queue and workers already provide retries, concurrency limits, timeouts and monitoring, and a heavy or crashing job cannot stop the scheduler from ticking. The cost is one more hop and the need for idempotent jobs."
      },
      {
        "question": "When would you choose a Kubernetes CronJob over an in-app scheduler?",
        "answer": "When the task is independent of the app's lifecycle, needs its own resources, and the platform's concurrency policy and history are enough. An in-app or database-backed scheduler is better when schedules are created by users or per customer at runtime, need custom misfire logic, or must be visible and triggerable from your own UI."
      }
    ],
    "relatedTopics": [
      "job-queues",
      "worker-architecture",
      "distributed-locking",
      "duplicate-task-prevention",
      "durable-execution"
    ],
    "keywords": [
      "cron",
      "scheduler",
      "misfire policy",
      "overlap",
      "time zones",
      "daylight saving",
      "slot"
    ]
  },
  {
    "id": "durable-execution",
    "title": "Durable execution",
    "level": "advanced",
    "description": "Phase 12 (Distributed AI workflows): long-running code that survives crashes by recording each step's result and replaying to resume exactly where it stopped.",
    "explanation": "**Durable execution** is a way of running multi-step code so that a crash, a deploy or a machine loss does not lose progress. The system records the outcome of every meaningful step (an API call, an LLM call, a timer) in persistent storage. If the process dies, another process re-runs the same code from the top, but each already-completed step returns its *recorded* result instead of running again, so the code quickly reaches the point where it stopped and continues from there.\n\nWhy this matters: AI and integration pipelines are long and expensive. 'Download the file, extract text, chunk, embed 400 chunks, write to the index, notify the customer' might take ten minutes and cost real money in tokens. With a plain script or a single queue job, a crash at chunk 399 means starting over, paying again, and possibly repeating side effects such as the notification email. With durable execution you resume at chunk 399.\n\nThe key terms:\n\n- **Workflow** (orchestration code): the program that decides what happens and in what order. It must be **deterministic** so that replaying it makes the same decisions.\n- **Step** or **activity**: a unit that does the real, possibly flaky work (call an API, write to a database). Its result is recorded.\n- **Event history** (or journal): the ordered log of what has happened: step started, step completed with result X, timer fired, signal received.\n- **Replay**: re-running the workflow code against the history, feeding recorded results back instead of redoing steps.\n- **Checkpoint**: the saved state after a step. Some systems checkpoint explicit state; replay-based ones derive state from the history.\n\nThere are two broad styles. **Replay-based** engines (Temporal, Azure Durable Functions, and similar) store the history and re-execute your code. They let you write normal-looking code but impose the determinism rule. **Explicit checkpoint** systems (a state machine in a database, AWS Step Functions style, or hand-rolled 'status' columns) store state you define and move between states. Checkpointing by hand is more transparent and fine for 3 or 4 stages; replay-based engines shine as the logic gets branches, loops, waiting and retries.\n\n**Determinism** is the rule that surprises people. Workflow code must make the same decisions on every replay, so it must not read the current time, generate random numbers, read environment state, or call the network directly. Those go inside a step (so the result is recorded) or through the engine's own APIs (a durable timer, a recorded 'now' or random value). If code changes in a way that alters the order of steps for runs already in flight, replay no longer matches the history and the engine reports a **non-determinism error**; that is why long-lived workflows need explicit **versioning** when you change them.\n\n**Exactly-once is a promise about the history, not the world.** A step can complete its side effect (the card is charged) and the process can die *before* the result is recorded. On replay the engine has no record, so it runs the step again. Therefore steps have **at-least-once** semantics, and anything with an external effect needs an **idempotency key** or a check-before-act, exactly as with queues. Durable execution removes repeated *orchestration*, not the need for idempotent *effects*.\n\n**Cost and limits**: every step is a write to storage, so very fine-grained steps are slow and expensive, and histories have size limits in practice. Keep steps coarse enough to matter (an API call, a batch of 50 chunks), pass references instead of megabytes of data through the history, and for huge loops split the work into child workflows or continue with a fresh history, as the engine recommends.\n\nWhat actually goes wrong in production:\n\n1. **Side effect repeated after a crash**: the step charged the card, the worker died before recording, and replay charges again. Fix: pass an idempotency key derived from the workflow and step identity to the payment API; test by killing the process between effect and checkpoint.\n2. **Non-deterministic code**: someone adds `Date.now()` or `Math.random()` to the workflow body and replay diverges, or deploys a code change that reorders steps for in-flight runs. Fix: keep workflow code pure, put impure work in steps, version changes, and run replay tests against saved histories before deploying.\n3. **Giant history**: a loop with 50,000 steps or large payloads stored in the history slows replay and hits limits. Fix: store big data elsewhere and pass ids, batch work, and split into child workflows.\n4. **Stuck forever**: a step retries a permanent error endlessly, or waits for a signal that never comes. Fix: retry policies with caps, timeouts on every step and wait, and a way to cancel or fix and resume manually.\n5. **State kept in memory**: someone caches progress in a variable outside the step, which is gone after a restart and not part of the history. Fix: all durable state flows through step results; treat the process as disposable.",
    "analogy": "A video game with autosave after every level. If the console dies, you do not replay the whole game: you reload and the earlier levels are fast-forwarded through, but a boss fight that was mid-hit may restart, so the fight itself must be safe to repeat.",
    "examples": [
      {
        "title": "Checkpoint and replay: resume after a crash (runnable)",
        "code": "function createRun(history) {\n  let cursor = 0;\n  return async function step(name, fn) {\n    const index = cursor++;\n    if (index < history.length) {\n      console.log(\"  replay\", name, \"->\", JSON.stringify(history[index].result));\n      return history[index].result;\n    }\n    const result = await fn();\n    history.push({ name, result });\n    console.log(\"  ran   \", name, \"->\", JSON.stringify(result));\n    return result;\n  };\n}\n\nasync function pipeline(step, doc, crashBeforeEmbed) {\n  const text = await step(\"extract\", async () => doc.toUpperCase());\n  const chunks = await step(\"chunk\", async () => text.split(\" \"));\n  if (crashBeforeEmbed) throw new Error(\"worker killed\");\n  return step(\"embed\", async () => chunks.map((chunk) => chunk.length));\n}\n\nasync function runUntilDone(doc) {\n  const history = [];\n  for (let attempt = 1; ; attempt++) {\n    console.log(\"attempt\", attempt);\n    try {\n      return await pipeline(createRun(history), doc, attempt === 1);\n    } catch (err) {\n      console.log(\"  crashed:\", err.message);\n    }\n  }\n}\n\nrunUntilDone(\"hello durable world\").then((result) => console.log(\"result\", result));",
        "explanation": "Attempt 1 runs extract and chunk, records both, then the simulated crash happens. Attempt 2 starts from the top, but extract and chunk are replayed from the history without running again, and only embed actually executes. In a real engine the history lives in a database so a different machine can continue.",
        "walkthrough": [
          {
            "code": "const index = cursor++;",
            "explanation": "Each call to step() takes the next position in the history. The workflow code is run in the same order every time, so position N always means the same step."
          },
          {
            "code": "if (index < history.length) { return history[index].result; }",
            "explanation": "If the history already has this position, return the recorded result and skip the work. That is replay."
          },
          {
            "code": "history.push({ name, result });",
            "explanation": "A new result is appended after the step finishes. This write is the checkpoint; in production it must be persisted before moving on."
          },
          {
            "code": "if (crashBeforeEmbed) throw new Error(\"worker killed\");",
            "explanation": "Simulates the process dying after two steps. Nothing after this line has run, and the history holds exactly the finished work."
          },
          {
            "code": "pipeline(createRun(history), doc, attempt === 1)",
            "explanation": "A fresh run object with the same history re-executes the code from the top. It fast-forwards through recorded steps and resumes live at embed."
          }
        ]
      },
      {
        "title": "Failure case: crash between the side effect and the checkpoint (runnable)",
        "code": "async function step(state, name, fn) {\n  const index = state.cursor++;\n  if (index < state.history.length) return state.history[index];\n  const result = await fn();\n  if (name === \"charge\" && state.crashOnce) {\n    state.crashOnce = false;\n    throw new Error(\"crash after charging, before saving\");\n  }\n  state.history.push(result);\n  return result;\n}\n\nasync function workflow(state, charge) {\n  const order = await step(state, \"load\", async () => ({ id: \"ord-9\", amount: 40 }));\n  return step(state, \"charge\", async () => charge(order.id, order.amount));\n}\n\nasync function runToCompletion(charge) {\n  const state = { history: [], cursor: 0, crashOnce: true };\n  for (;;) {\n    state.cursor = 0;\n    try {\n      return await workflow(state, charge);\n    } catch (err) {\n      console.log(\"  retrying after:\", err.message);\n    }\n  }\n}\n\nasync function main() {\n  const naiveLedger = [];\n  await runToCompletion(async (id, amount) => naiveLedger.push(amount));\n  console.log(\"naive charges:\", naiveLedger.length);\n\n  const bank = new Map();\n  await runToCompletion(async (id, amount) => bank.set(\"charge:\" + id, amount));\n  console.log(\"idempotent charges:\", bank.size);\n}\nmain();",
        "explanation": "The first run charges the card, then dies before recording the result, so replay has no record and charges again: 2 charges. The second run uses the order id as an idempotency key, so the repeated call overwrites rather than duplicates: 1 charge. Real payment APIs accept an idempotency key header for exactly this. Durable execution cannot fix this gap for you."
      },
      {
        "title": "Detecting non-deterministic changes during replay (Python, runnable)",
        "language": "python",
        "code": "class NonDeterminismError(Exception):\n    pass\nclass Run:\n    def __init__(self, history):\n        self.history = history\n        self.cursor = 0\n\n    def step(self, name, fn):\n        if self.cursor < len(self.history):\n            recorded_name, result = self.history[self.cursor]\n            if recorded_name != name:\n                raise NonDeterminismError(\n                    \"history step %d is %r but code now asks for %r\"\n                    % (self.cursor, recorded_name, name)\n                )\n            self.cursor += 1\n            return result\n        result = fn()\n        self.history.append((name, result))\n        self.cursor += 1\n        return result\ndef workflow_v1(run):\n    fetched = run.step(\"fetch\", lambda: 10)\n    return run.step(\"score\", lambda: fetched * 2)\ndef workflow_v2(run):\n    run.step(\"validate\", lambda: True)\n    fetched = run.step(\"fetch\", lambda: 10)\n    return run.step(\"score\", lambda: fetched * 2)\n\n\nhistory = []\nprint(\"first run:\", workflow_v1(Run(history)), history)\nprint(\"replay v1:\", workflow_v1(Run(history)))\ntry:\n    workflow_v2(Run(history))\nexcept NonDeterminismError as err:\n    print(\"refused:\", err)",
        "explanation": "The history was written by version 1 of the workflow. Replaying it with the same code works. Version 2 inserts a new first step, so replaying an in-flight run would hand the recorded result of 'fetch' to 'validate'. The engine detects the name mismatch and stops instead of continuing with wrong data. This is why changing live workflows needs versioning or a patch mechanism."
      }
    ],
    "howItWorks": "The engine stores an **append-only history** per workflow run. When your code reaches a step, the engine checks the history at that position. If a result is recorded, it returns it immediately. If not, it schedules the step (on a worker, with a retry policy and timeouts), waits, appends the result, and continues. Timers and incoming signals (an approval, a webhook) are recorded the same way, which is how a workflow can 'sleep for 3 days' without holding any process.\n\nRecovery after a crash is just the same loop starting again: a new worker picks up the workflow, replays the history to rebuild local variables, and runs forward from the first step with no recorded result. Because workflow code only decides and steps do the work, replay is fast and has no side effects.\n\nThe guarantees to hold in your head: the *workflow logic* progresses as if it ran once; each *step* runs at least once (and usually once); so *external effects* need idempotency. Replay-based engines add determinism checks and versioning to keep long-lived histories valid across code deploys.",
    "diagram": "   run 1                 HISTORY (durable store)        run 2 (after crash)\n   -----                 ------------------------        -------------------\n   extract  ---record--> 1. extract -> TEXT   <--replay-- extract (skipped)\n   chunk    ---record--> 2. chunk   -> [..]   <--replay-- chunk   (skipped)\n   embed    ...X crash   (nothing recorded)                embed   (runs now)\n                                                           notify  (runs)\n                                              --record-->\n   Rules\n   - workflow code: deterministic (no time, random, network)\n   - steps: do the real work, results recorded, at-least-once\n   - effects inside steps: idempotency key or check-before-act",
    "whyItExists": "Distributed work fails halfway. Plain scripts lose all progress, and hand-built retry logic with status columns turns into a fragile pile of special cases (what if we crash between these two writes?). Durable execution makes 'resume where you left off' a property of the platform, so engineers write the happy path as ordinary code and the system handles crashes, retries, timers and long waits.",
    "whenToUse": "Use it for multi-step, long-running or expensive processes: document ingestion with many LLM calls, onboarding flows, approvals that wait for a human for days, order or payment flows with compensation, and anything with timers, retries and branching. The more steps cost money or have side effects, and the longer the process lives, the stronger the case.",
    "whenNotToUse": "Skip it for a single quick call or a short job that is safe to rerun from scratch: a queue with retries is simpler and has less to learn and operate. Also be cautious when your team cannot run or buy the platform (it is real infrastructure), when steps are so fine-grained that recording each one dominates the cost, or when a three-state status column and a queue would do. Prove the need before adopting an engine.",
    "commonMistakes": [
      "Putting `Date.now()`, `Math.random()`, environment reads or network calls directly in workflow code, so replay diverges.",
      "Assuming a step runs exactly once and performing a non-idempotent effect (charge, email) without an idempotency key.",
      "Changing the order of steps in a deployed workflow while runs are in flight, causing non-determinism errors; version the change.",
      "Storing large payloads in the history instead of references, which slows replay and hits size limits.",
      "Keeping progress in process memory or local files, which are not part of the history and vanish on restart.",
      "Retrying a permanent failure forever, with no maximum attempts, timeout or manual way to cancel or fix and resume.",
      "Recording every tiny operation as its own step, paying a storage write for each and making histories huge."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take a 5-step AI pipeline (download, extract, chunk, embed, notify). Mark which steps have external side effects, which are pure, and where you would place checkpoints. Explain in your own words what a replay would do after a crash during step 4."
      },
      {
        "difficulty": "Medium",
        "prompt": "Persist the history to a JSON file in the first runnable example so the process can be killed and started again. Add `fs` reads and writes around each step, run it, kill it with Ctrl-C mid-way, and show that the second run skips the finished steps."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: an invoice-processing workflow with steps fetch PDF, extract fields with a (fake) LLM, validate, post to a (fake) ERP with an idempotency key, and email a summary. Make each step able to fail randomly, add retries with a cap, and show a run that finishes correctly after three induced crashes with exactly one ERP post."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: crash between an effect and its checkpoint, add Math.random() to the workflow body, reorder two steps after a run has started, grow the history to 10,000 entries, and wait on a signal that never arrives. For each, record the symptom, detect it and write the fix (key, versioning, batching, timeout)."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the decision record 'queue with retries versus durable workflow' for one real process you know: steps, duration, cost per step, side effects, human waits, team skills. State your choice, the failure scenarios it must survive, how you will version workflow changes, and how you will test replay."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What problem does durable execution solve?",
        "answer": "It lets a long, multi-step process survive crashes and deploys without losing progress or repeating finished work. The engine records each step's result and, after a failure, replays the code so completed steps return recorded results and execution resumes at the first unfinished step. It replaces fragile hand-written status columns and retry logic."
      },
      {
        "question": "Why must workflow code be deterministic?",
        "answer": "Because recovery works by re-running the code against the recorded history. If the code reads the clock, uses randomness or makes network calls directly, the second run can take a different path than the first and no longer line up with the history. Nondeterministic work belongs in steps, or in the engine's own APIs for time and randomness."
      },
      {
        "question": "Is a step in a durable workflow exactly-once?",
        "answer": "No. The history records each result once, but a step may execute more than once if the process dies after the effect and before the result is saved. So steps are at-least-once, and effects need idempotency keys or check-before-act logic. Saying 'exactly-once' without that qualification is a red flag."
      },
      {
        "question": "How do you change a workflow that has runs in flight?",
        "answer": "Carefully: any change that alters the sequence of steps for existing histories causes a non-determinism error on replay. Use the engine's versioning or patching feature so old runs follow the old path and new runs the new one, or let old runs finish first. I also replay saved production histories in tests before deploying."
      },
      {
        "question": "When would you pick a queue with retries over a durable workflow engine?",
        "answer": "When the job is short, idempotent and safe to rerun entirely, such as sending one webhook or embedding one chunk. A queue is simpler to operate and understand. I would move to durable execution once I see multi-step logic with partial failures, long waits, compensation or expensive steps I do not want to repeat."
      },
      {
        "question": "A workflow has been 'running' for three days and nobody knows why. What do you check?",
        "answer": "The event history to see the last completed step and what it is waiting on: a step retrying a permanent error without a cap, a signal or approval that never arrived, or a timer. Then I fix the root cause, add timeouts and maximum attempts so it cannot hang silently, and decide whether to resume, cancel or compensate this run."
      },
      {
        "question": "How would you build 'checkpointing' without a workflow engine?",
        "answer": "Model the process as a small state machine in a database: a row per run with the current stage and stage outputs, updated in the same transaction as each stage's result. A worker loads the row, performs the next stage with an idempotency key, saves the outcome and enqueues the next. It is transparent and cheap for a few stages, but becomes painful with branching, timers and versioning, which is when an engine pays off."
      },
      {
        "question": "Why avoid putting large documents in a workflow's history?",
        "answer": "Every recorded result is stored and replayed, so big payloads slow recovery, hit size limits and cost money. Store the document in object storage or a database and pass its id or URL between steps. The history then stays small and replay stays fast, at the cost of one extra fetch inside the step that needs the data."
      }
    ],
    "relatedTopics": [
      "temporal-fundamentals",
      "workflow-state-persistence",
      "idempotent-workers",
      "workflow-retries",
      "job-queues"
    ],
    "keywords": [
      "durable execution",
      "replay",
      "checkpoint",
      "event history",
      "determinism",
      "idempotency key",
      "workflow versioning"
    ]
  },
  {
    "id": "temporal-fundamentals",
    "title": "Temporal fundamentals",
    "level": "advanced",
    "description": "Phase 12 (Distributed AI workflows): how Temporal runs workflows as deterministic code replayed from an event history, with activities, workers and task queues.",
    "explanation": "**Temporal** is an open source platform for **durable execution**: you write a long-running process as ordinary code, and the platform makes it survive crashes, deploys and outages. A process that waits three days for an approval, calls a flaky LLM API four times and then charges a card can be a single function, and a worker restart in the middle does not lose its place.\n\nThe trick is that Temporal does not snapshot your variables. It records an **event history**, an append-only log of what happened ('activity scheduled', 'activity completed with this result', 'timer fired', 'signal received'). When a process dies, another one **replays** your code from the top. Every time the code asks for something that is already in the log, it gets the recorded answer instantly instead of doing the work again. Once it passes the end of the log, it is back where it was, and carries on with new work.\n\nThe pieces, and who owns what:\n- **Workflow**: your orchestration function. It decides what happens and in what order. It must be **deterministic** (same history in, same decisions out) because it is replayed. It does no I/O itself.\n- **Activity**: a normal function that does the side effects: call an API, query a database, run an LLM, send an email. It can fail, time out and be retried.\n- **Worker**: a process you run and host. It long-polls the Temporal Service for tasks and runs your workflow code and your activity code. Temporal Service never executes your code.\n- **Task queue**: a named queue that workers poll. Workflow tasks and activity tasks are dispatched through it. Scaling means starting more workers on the same task queue; routing (for example a GPU pool) means a separate task queue.\n- **Temporal Service**: the server (self-hosted or Temporal Cloud) that stores histories in a database, keeps durable timers, and hands tasks to workers.\n- **Namespace**: an isolation unit for workflows, usually one per environment or team.\n\nTwo identifiers matter in practice. The **Workflow ID** is a business key you choose ('order-7314'); by default only one open execution can use it at a time, which gives you free de-duplication of 'start this job' requests. The **Run ID** is generated per execution. A client talks to a workflow by ID: it starts it, sends **signals** (messages that change its state), runs **queries** (read-only inspection) and can ask it to cancel.\n\nA step is a ping-pong between the service and a worker. The service gives a worker a **workflow task**; the worker runs (or replays) your code until it blocks, and answers with **commands** ('schedule activity X', 'start timer'). The service writes them to history and queues an **activity task**. A worker runs it and reports the result, which becomes a new event and triggers the next workflow task. Workers normally keep recently used workflows cached in memory ('sticky' execution), so full replay happens mainly after a restart, cache eviction or crash.\n\n**Why the split matters for AI work.** Calling an LLM, an OCR service or a vector database is slow, flaky and sometimes expensive. Each belongs in an activity with a timeout and a retry policy. The workflow stays a small, readable description of the business process ('extract, then classify, then wait for human review if confidence is low, then write to the CRM'). A customer's 40-minute pipeline then recovers from a rate limit or a deploy without a human re-running anything.\n\n**What actually goes wrong in production:**\n1. **Non-determinism after a code change.** You deploy new workflow code while old executions are mid-flight; replay issues different commands than the history holds and the workflow task fails repeatedly. The execution is not lost, it is stuck until you fix the code or version it. Prevention: replay recorded histories in CI and use the SDK's patching or versioning feature for changes.\n2. **No worker is polling.** The task queue name is misspelled or the worker is down. Workflows start fine but nothing happens; schedule-to-start latency climbs. Monitor task queue backlog and worker count, and alert on both.\n3. **Doing real work inside the workflow.** A direct HTTP call or a random number in workflow code works on the first run and breaks on replay. Everything with side effects belongs in an activity.\n4. **Unbounded history.** A workflow that loops forever or fans out thousands of activities grows its history until it is slow or hits server limits. Use child workflows or continue-as-new.\n5. **Activities run more than once.** Retries and lost acknowledgements mean at-least-once execution. Make side effects idempotent or you double-charge customers.\n\n**Honest trade-offs.** Temporal gives strong guarantees and removes a pile of glue code (retry tables, cron jobs, state machines in a database, polling loops), but it is real infrastructure with a learning curve: determinism rules, versioning of in-flight work, and operating (or paying for) the service. For a three-step job that can be restarted from scratch, a plain queue is simpler. Reach for Temporal when a process is long, multi-step, has side effects that must not repeat, and needs to be visible and recoverable.",
    "analogy": "A project manager keeps a logbook of every outcome ('ordered parts, parts arrived, invoice paid') and hands tasks to staff. If the manager is replaced mid-project, the new one reads the logbook, skips everything already done and continues from the last entry.",
    "examples": [
      {
        "title": "Event-history replay in miniature (runnable, models the concept, not the real SDK)",
        "code": "function runWorkflow(workflow, input, history, activities, stats) {\n  const generator = workflow(input);\n  let cursor = 0, step = generator.next();\n  while (!step.done) {\n    const { activity, args } = step.value;\n    if (cursor >= history.length) {\n      stats.executed.push(activity);\n      history.push({ activity, result: activities[activity](...args) });\n    }\n    step = generator.next(history[cursor++].result);\n  }\n  return step.value;\n}\nfunction* orderWorkflow(orderId) {\n  const reserved = yield { activity: \"reserveStock\", args: [orderId] };\n  const charged = yield { activity: \"chargeCard\", args: [orderId] };\n  const label = yield { activity: \"createLabel\", args: [orderId] };\n  return reserved + \"|\" + charged + \"|\" + label;\n}\nlet labelServiceUp = false;\nconst activities = {\n  reserveStock: (id) => \"stock-\" + id,\n  chargeCard: (id) => \"charge-\" + id,\n  createLabel: (id) => {\n    if (!labelServiceUp) throw new Error(\"label service down\");\n    return \"label-\" + id;\n  },\n};\nconst history = [];\nconst first = { executed: [] };\ntry { runWorkflow(orderWorkflow, 7, history, activities, first); } catch (error) { console.log(\"run 1 crashed:\", error.message); }\nconsole.log(\"run 1 executed:\", first.executed.join(\", \"), \"| history size:\", history.length);\nlabelServiceUp = true;\nconst second = { executed: [] };\nconsole.log(\"run 2 result:\", runWorkflow(orderWorkflow, 7, history, activities, second));\nconsole.log(\"run 2 executed:\", second.executed.join(\", \"));",
        "explanation": "This is a toy model of replay, not the Temporal SDK. The workflow is a generator that yields 'please run this activity'. The engine answers from the history when it has an entry, and really runs the activity (and records it) only past the end of the history. Run 1 dies at the third step; run 2 replays the code, gets the first two answers from the log without calling the stock or payment systems again, and executes only createLabel. In real Temporal a failing activity is retried by the service and the workflow just waits; here the crash stands in for the whole worker dying.",
        "walkthrough": [
          {
            "code": "function* orderWorkflow(orderId) { const reserved = yield {...}; ... }",
            "explanation": "The workflow is plain sequential code. Each yield is a request to do something outside the workflow; the engine decides how to answer it."
          },
          {
            "code": "step = generator.next(history[cursor++].result);",
            "explanation": "During replay the answer comes from the recorded history. No side effect happens, which is why replay is safe and fast."
          },
          {
            "code": "if (cursor >= history.length) { ...run and push to history... }",
            "explanation": "Past the end of the history this is new work: run the activity, then record the result so any later replay can reuse it."
          },
          {
            "code": "createLabel: ... if (!labelServiceUp) throw new Error(\"label service down\");",
            "explanation": "The first run crashes here, after two steps were recorded. Money was already charged, and the history proves it."
          },
          {
            "code": "runWorkflow(orderWorkflow, 7, history, activities, second)",
            "explanation": "Same code, same history. The output shows only createLabel executed in run 2: the workflow resumed exactly where it stopped without repeating the charge."
          }
        ]
      },
      {
        "title": "A workflow and an activity with the Python SDK (illustrative sketch, not run)",
        "language": "python",
        "code": "from datetime import timedelta\nfrom temporalio import activity, workflow\nfrom temporalio.client import Client\nfrom temporalio.worker import Worker\n\n\n@activity.defn\nasync def extract_text(url: str) -> str:\n    ...\n\n\n@activity.defn\nasync def classify(text: str) -> str:\n    ...\n\n\n@workflow.defn\nclass ClassifyDocument:\n    @workflow.run\n    async def run(self, url: str) -> str:\n        text = await workflow.execute_activity(\n            extract_text, url, start_to_close_timeout=timedelta(minutes=2)\n        )\n        return await workflow.execute_activity(\n            classify, text, start_to_close_timeout=timedelta(minutes=1)\n        )\n\n\nasync def run_worker() -> None:\n    client = await Client.connect(\"localhost:7233\")\n    worker = Worker(\n        client,\n        task_queue=\"doc-pipeline\",\n        workflows=[ClassifyDocument],\n        activities=[extract_text, classify],\n    )\n    await worker.run()",
        "explanation": "A sketch of the usual SDK shape, not executed here because it needs the temporalio package and a running Temporal Service (the local dev server from the Temporal CLI is the usual choice for development). The pieces map to the lesson: a workflow class with one run method that orchestrates, activities that hold the real work, and a worker that registers both and polls the 'doc-pipeline' task queue. Starting it from a client uses the same task queue name and a Workflow ID you choose. Check the current SDK docs for exact signatures before copying."
      },
      {
        "title": "Task queues and a dying worker (runnable, models the concept)",
        "code": "const queue = [];\nconst workers = { alpha: { alive: true }, beta: { alive: true } };\nconst log = [];\nfunction schedule(task) {\n  queue.push({ ...task, attempt: 1 });\n}\nfunction poll(name) {\n  if (!workers[name].alive) return;\n  const task = queue.shift();\n  if (!task) return;\n  if (task.crashOn === name && task.attempt === 1) {\n    workers[name].alive = false;\n    log.push(name + \" took \" + task.id + \" and died\");\n    queue.push({ ...task, attempt: task.attempt + 1 });\n    return;\n  }\n  log.push(name + \" completed \" + task.id + \" (attempt \" + task.attempt + \")\");\n}\nschedule({ id: \"embed-doc-1\", crashOn: \"alpha\" });\nschedule({ id: \"embed-doc-2\" });\nschedule({ id: \"embed-doc-3\" });\nfor (let round = 0; round < 4; round++) {\n  poll(\"alpha\");\n  poll(\"beta\");\n}\nconsole.log(log.join(\"\\n\"));\nconsole.log(\"tasks left in queue:\", queue.length);",
        "explanation": "Workers pull from a shared queue, so adding workers adds capacity and losing one only delays work. Here alpha dies holding a task. The push back onto the queue stands in for the real mechanism: the service notices the activity's timeout (start-to-close or heartbeat) expired and schedules another attempt for any worker polling that task queue. The failure case to remember: if no worker listens on a queue name, tasks sit there forever and nothing errors until a timeout you configured fires."
      }
    ],
    "howItWorks": "**Starting a workflow.** A client calls the service with a workflow type, a Workflow ID, a task queue and input. The service writes a 'workflow started' event and puts a workflow task on that task queue.\n\n**Running it.** A worker polling the queue receives the task plus the history so far. It executes your workflow function in a sandbox. When the code awaits an activity, the SDK turns that into a command and the worker returns the commands to the service. The service appends events (activity scheduled) and creates an activity task. Another poll, possibly from a different worker, runs the activity function and reports the result, and the service appends 'activity completed' plus a new workflow task.\n\n**Resuming.** Whenever a worker has no cached copy of the workflow, it replays: it runs your code from the start against the full history. Each await that matches a recorded event returns the recorded value immediately; the SDK also checks that the commands your code issues match the recorded ones, and raises a non-determinism error if they do not. Durable timers, signals and child workflows work the same way, as events in the same log.\n\n**Failure handling.** Activities have timeouts and retry policies enforced by the service, so a dead worker is detected by a timeout rather than by it saying goodbye. Workflows themselves are not retried by default: a bug in workflow code fails the workflow task and it is retried until you deploy a fix.",
    "diagram": "Client            Temporal Service              Worker (your code)\n  |  start(wfId,q)       |                              |\n  |--------------------->| append WorkflowStarted       |\n  |                      | enqueue workflow task        |\n  |                      |<---- long-poll task queue ---|\n  |                      |----- workflow task + history>|\n  |                      |                      run/replay workflow\n  |                      |<--- command: run activity ---|\n  |                      | append ActivityScheduled     |\n  |                      |----- activity task --------->|\n  |                      |                      run activity code\n  |                      |<--- result ------------------|\n  |                      | append ActivityCompleted     |\n  |                      |----- workflow task --------->|\n  |                      |<--- command: complete -------|\n  |<---- result ---------| append WorkflowCompleted     |\n History DB: the only durable state. Workers are disposable.",
    "whyItExists": "Every team that runs multi-step processes ends up writing the same plumbing: a table of job states, a cron job that finds stuck rows, retry counters, timeouts, 'resume from step 3' logic and dashboards to see where things are. It is hard to get right and every bug is a stuck customer.\n\nDurable execution moves that plumbing into a platform and lets you express the process as straight-line code. The price is one rule (workflow code must be deterministic) in exchange for crash-proof progress, built-in timers and retries, and a searchable record of exactly what happened to each execution.",
    "whenToUse": "Use Temporal for processes that are long-running or multi-step, involve side effects that must not silently repeat or vanish, wait on humans or external events (signals, timers measured in hours or days), and where you need to explain afterwards what happened. Typical forward-deployed cases are document pipelines, onboarding and provisioning flows, agent runs that must resume after a deploy, and sagas that coordinate several systems of record.\n\nIt is also a good fit when the customer already feels pain from glue code: hand-rolled state machines, cron-driven retries, or 'which step did it die at' investigations.",
    "whenNotToUse": "Skip it for a single short call, a fire-and-forget job that is safe to rerun from scratch (a plain queue like SQS or a Redis-based job library is lighter), or a purely event-driven pipeline with no per-instance state. For simple chains inside one cloud, a managed state machine such as AWS Step Functions can be less to operate, at the cost of a JSON-style definition and vendor lock-in.\n\nAlso hesitate when the customer cannot host workers or pay for Temporal Cloud, or the team will not learn the determinism rules; a half-understood Temporal deployment produces confusing stuck workflows. Very high-throughput, tiny tasks (millions per second, no durability needs) are better served by a streaming system.",
    "commonMistakes": [
      "Treating the workflow like a normal service: calling HTTP APIs, reading the clock, generating random IDs or reading environment variables directly in workflow code, then wondering why replay fails.",
      "Forgetting that activities are at-least-once. A retried 'charge card' activity without an idempotency key charges twice.",
      "Passing huge payloads (whole documents, base64 images) as workflow inputs and activity results. Everything passes through history and has size limits; pass references such as object-store keys instead.",
      "Starting workers on one task queue name and clients on another, so workflows start and nothing ever runs.",
      "Deploying a changed workflow without checking in-flight executions, which leaves running workflows stuck on non-determinism errors.",
      "Using a random Workflow ID and losing the free de-duplication and the easy lookup that a business key (order ID, document ID) gives.",
      "Putting everything in one giant workflow for a million items instead of batching with child workflows or continue-as-new."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the four-box picture (client, Temporal Service, worker, history database) for an order workflow with two activities. Mark which box runs your workflow code, which runs activity code, and which holds the only durable state. Then classify each as workflow or activity work: 'call the OpenAI API', 'pick today's date for the invoice', 'wait 24 hours', 'generate a UUID for a new record'."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the replay-in-miniature example so the history also records a 'timer' event kind and the workflow can yield { timer: 1000 } that is answered from history during replay. Show a second run that does not wait again for a timer that already fired."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: design (on paper, plus a skeleton in the language of your choice) a 'customer document intake' process: upload, OCR, classify with an LLM, human review if confidence is below a threshold, write to the CRM. Split it into one workflow and the activities, choose Workflow IDs, task queues (should the OCR step have its own?), and list which steps need idempotency keys."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose with the simulation: (a) change the workflow's step order and replay an old history, (b) use Math.random in the workflow, (c) start a 'worker' on a queue nobody enqueues to. For each, write what a real deployment would show (error, stuck task, rising schedule-to-start latency) and the alert or test that would catch it before the customer does."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page 'Temporal at this customer' handoff runbook: the components and who operates them, namespace and task queue naming, how to find a stuck workflow, how to deploy a workflow change safely, how to scale workers, and the three alerts to set up. A new on-call engineer should be able to act on it without you."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is Temporal and what problem does it solve?",
        "answer": "It is a durable execution platform. You write long-running, multi-step processes as ordinary code, and Temporal records an event history so the process survives crashes, deploys and outages by replaying that history on another worker. It removes hand-built state machines, retry tables and cron-based recovery."
      },
      {
        "question": "What is the difference between a workflow and an activity, and why does Temporal separate them?",
        "answer": "A workflow is deterministic orchestration code that is replayed from history; an activity is arbitrary code that performs side effects and may be retried. The separation lets the platform replay the decision logic safely (no side effects happen in replay) while giving each side effect its own timeout and retry policy."
      },
      {
        "question": "Does the Temporal Service run my code?",
        "answer": "No. The service stores history, timers and queues. Workers that you host poll task queues and execute workflow and activity code. That is why scaling and deploying are worker concerns, and why a task queue with no workers just accumulates tasks."
      },
      {
        "question": "A workflow works in dev but after a deploy, running executions are failing their workflow tasks. What happened and what do you do?",
        "answer": "Most likely a non-determinism error: the new code issues different commands than the recorded history, such as a reordered or inserted activity. Executions are stuck, not lost. Roll back or use the SDK's patching/versioning to branch on the old history, then let the tasks retry. To prevent it, replay saved production histories against new code in CI before deploying."
      },
      {
        "question": "How does Temporal rebuild a workflow's state after a worker crash?",
        "answer": "It does not restore variables. A worker fetches the history and re-executes the workflow function; every operation that is already recorded returns its recorded result immediately, and the SDK validates that the code's commands match. When the code reaches the end of the history, it is in the same state as before and continues with new work."
      },
      {
        "question": "Your team proposes a queue plus a database state table instead of Temporal. How do you decide?",
        "answer": "I ask about lifespan, step count, waiting on humans or timers, repeat-safety and visibility needs. For a short, idempotent, single-step job a queue is simpler and cheaper. As soon as the process has several side-effecting steps, long waits, compensation or an audit need, the hand-built state machine usually costs more than adopting Temporal, provided the team will operate it or use Temporal Cloud."
      },
      {
        "question": "Workflows start but never progress. How do you debug?",
        "answer": "Check whether any worker is polling that task queue and namespace (name typos are common), then the workflow's pending tasks and schedule-to-start latency in the UI or CLI. Next check the worker logs for workflow task failures such as non-determinism or missing workflow/activity registration. Finally look at timeouts and retry policy on the pending activity."
      },
      {
        "question": "How would you make Temporal workflows safe to hand over to a customer's team?",
        "answer": "I would document naming conventions, deployment and versioning steps, and a stuck-workflow runbook; add replay tests to their CI; set up alerts on task queue backlog, schedule-to-start latency and failed workflow tasks; keep payloads small; and run a short session where they diagnose a deliberately broken workflow themselves."
      }
    ],
    "relatedTopics": [
      "workflow-definitions",
      "activity-execution",
      "durable-execution",
      "workflow-state-persistence"
    ],
    "keywords": [
      "Temporal",
      "durable execution",
      "workflow",
      "activity",
      "worker",
      "task queue",
      "event history",
      "replay"
    ]
  },
  {
    "id": "workflow-definitions",
    "title": "Workflow definitions",
    "level": "advanced",
    "description": "Phase 12 (Distributed AI workflows): writing deterministic workflow code, the rules that keep replay safe, signals and timers, and changing code without breaking running executions.",
    "explanation": "A **workflow definition** is the function (or class method) that describes a business process: which activities run, in what order, what to do on failure, when to wait. It looks like normal code, with loops, branches and try/catch, but it is not normal code, because the platform will **replay** it from the start many times over its life (after crashes, cache evictions, deploys). A replay must make exactly the same decisions the first run made. That property is called **determinism**.\n\nWhat replay needs, precisely: given the same recorded history, the function must issue the same sequence of **commands** (start activity, start timer, start child workflow, complete, and so on). Temporal compares the commands your code emits with the history. If they differ, the workflow task fails with a non-determinism error.\n\n**What breaks determinism** (and the fix for each):\n- **Wall-clock time** (`Date.now()`, `datetime.now()`): differs per replay. Use the SDK's workflow time, which returns the time recorded in history, or a durable timer for waiting.\n- **Randomness and UUIDs**: use the SDK's deterministic versions, or generate the value in an activity so it is recorded.\n- **I/O**: HTTP, database, file and environment reads can change between runs. Put them in activities.\n- **Mutable global state and threads/unordered concurrency**: iteration order of unordered structures, shared module variables, and your own threads or raw promises racing each other. Use the SDK's concurrency primitives.\n- **Sleeping with the language's own timer**: it is not durable. Use the SDK's sleep, which is a timer event in history.\n\nSDKs help but differ. The TypeScript SDK runs workflow code in an isolated sandbox with deterministic replacements for things like the clock and random, and blocks most imports of Node modules. The Python SDK runs workflows in a restricted sandbox and provides deterministic time, random and UUID helpers on its workflow module. Treat the sandbox as a safety net, not a guarantee: logic errors such as branching on a value that changes between runs are still yours to avoid.\n\n**Ways a workflow talks to the world.** It does not call outward; it waits for things to happen to it:\n- **Activities** for side effects.\n- **Timers** (durable sleep) for delays that survive restarts, from seconds to months.\n- **Signals**: asynchronous messages from outside that change workflow state ('approved', 'cancel requested'). They are recorded in history.\n- **Queries**: read-only inspection of workflow state. They must not change state and are not recorded as history events.\n- **Updates**: a newer mechanism for a validated, tracked request that changes state and returns a result. Check your server and SDK version for availability.\n- **Child workflows** to split big processes and keep history small.\n\n**Design habits of senior authors.** Keep the workflow thin: orchestration and decisions only. Keep inputs and results small and serializable. Prefer a handful of coarse activities over dozens of micro ones. Model waiting as signal plus timer (an approval that expires), not as a polling loop. Decide up front what compensation looks like when step three fails after steps one and two succeeded (see the saga pattern).\n\n**Changing a running workflow.** Executions can live for days. If you insert, remove or reorder commands, old histories no longer match the new code. The SDKs offer a **patching** facility: code asks whether a named change applies, which returns true for new executions and false when replaying histories that predate the change. Once no old executions remain, you remove the old branch. A newer alternative is pinning executions to the worker build that started them (worker versioning); availability varies by version. The oldest trick still works: for big changes, start a new workflow type and let old executions finish.\n\n**What actually goes wrong in production:**\n1. **Hidden non-determinism.** A helper library reads the clock or an env flag; it passes tests and fails during a failover replay at 3 a.m. Defence: keep workflow code free of third-party calls, run replay tests on recorded histories, and use the SDK sandbox.\n2. **Inserted activity breaks in-flight work.** A harmless-looking 'add a fraud check' change sticks every running order. Defence: patching, or a new workflow type, plus a replay test against saved histories.\n3. **Workflow task never finishes.** Heavy CPU, a blocking call or an infinite loop in workflow code exceeds the workflow task timeout; the SDK may report a deadlock. Defence: no heavy work in workflows; move it to an activity.\n4. **Signal races.** A signal arrives before the workflow registers a handler, or a duplicate signal is delivered twice by a client retry. Defence: register handlers at the start, make handlers idempotent and carry a request ID.\n5. **Unbounded loops.** 'while True' with an activity per iteration grows history forever. Defence: continue-as-new after a bounded number of iterations.",
    "analogy": "A recipe card lists steps and decisions ('if the sauce is thin, reduce it'). It never says 'toss a coin' or 'check today's weather', because two cooks following it must produce the same dish. The cooks (activities) do the unpredictable parts.",
    "examples": [
      {
        "title": "Catching non-determinism (runnable, models the concept)",
        "code": "function replay(workflow, history, ctx) {\n  const generator = workflow(ctx);\n  let step = generator.next();\n  let cursor = 0;\n  while (!step.done) {\n    const recorded = history[cursor];\n    if (!recorded) return { status: \"needs new work\", next: step.value };\n    if (recorded.activity !== step.value) {\n      throw new Error(\"non-determinism at event \" + cursor + \": history has \" + recorded.activity + \", code issued \" + step.value);\n    }\n    step = generator.next(recorded.result);\n    cursor++;\n  }\n  return { status: \"complete\", value: step.value };\n}\nfunction* badWorkflow(ctx) {\n  const tier = ctx.random() < 0.5 ? \"sendGold\" : \"sendStandard\";\n  const receipt = yield tier;\n  return receipt;\n}\nfunction* goodWorkflow() {\n  const roll = yield \"rollDice\";\n  const receipt = yield roll < 0.5 ? \"sendGold\" : \"sendStandard\";\n  return receipt;\n}\nconst badHistory = [{ activity: \"sendGold\", result: \"r1\" }];\nconsole.log(\"bad, same random :\", replay(badWorkflow, badHistory, { random: () => 0.1 }));\ntry {\n  replay(badWorkflow, badHistory, { random: () => 0.9 });\n} catch (error) {\n  console.log(\"bad, new random  :\", error.message);\n}\nconst goodHistory = [{ activity: \"rollDice\", result: 0.1 }, { activity: \"sendGold\", result: \"r1\" }];\nconsole.log(\"good, replay 1   :\", replay(goodWorkflow, goodHistory, {}));\nconsole.log(\"good, replay 2   :\", replay(goodWorkflow, goodHistory, {}));",
        "explanation": "A toy replay checker, not the real SDK. badWorkflow decides its branch from a random number inside workflow code. It happened to pick sendGold the first time, and that went into history. On replay a different random value picks sendStandard, the command no longer matches the recorded one, and replay throws. goodWorkflow moves the randomness into an activity (rollDice): the roll is recorded once and every replay reads the same value, so it is stable forever.",
        "walkthrough": [
          {
            "code": "const recorded = history[cursor];",
            "explanation": "Replay walks the code and the history in lockstep. Event number N in the log must correspond to command number N in the code."
          },
          {
            "code": "if (!recorded) return { status: \"needs new work\", next: step.value };",
            "explanation": "Running off the end of the history means the code has caught up and the next command is genuinely new, so real work would be scheduled."
          },
          {
            "code": "if (recorded.activity !== step.value) { throw ... }",
            "explanation": "The determinism check. A mismatch means the code made a different decision than it made originally."
          },
          {
            "code": "const tier = ctx.random() < 0.5 ? ... ",
            "explanation": "The bug: a decision based on a value that is different every run. Same code, same history, different command."
          },
          {
            "code": "const roll = yield \"rollDice\";",
            "explanation": "The fix: ask an activity for the random value. Its result is saved in history, so replay always sees the same number."
          }
        ]
      },
      {
        "title": "Signals, timers and an approval with the TypeScript SDK (illustrative sketch, not run)",
        "language": "typescript",
        "code": "import { condition, defineSignal, proxyActivities, setHandler } from \"@temporalio/workflow\";\nimport type * as activities from \"./activities\";\n\nconst { publishReport, escalateToManager } = proxyActivities<typeof activities>({\n  startToCloseTimeout: \"1 minute\",\n});\n\nexport const approveSignal = defineSignal<[string]>(\"approve\");\n\nexport async function reportApproval(reportId: string): Promise<string> {\n  let approvedBy: string | undefined;\n  setHandler(approveSignal, (name: string) => {\n    approvedBy = name;\n  });\n\n  const approved = await condition(() => approvedBy !== undefined, \"24 hours\");\n  if (!approved) {\n    await escalateToManager(reportId);\n    await condition(() => approvedBy !== undefined);\n  }\n  await publishReport(reportId, approvedBy as string);\n  return \"published by \" + approvedBy;\n}",
        "explanation": "A sketch of the usual TypeScript SDK shape; it is not executed here and needs @temporalio packages plus a running service. The workflow registers a signal handler first, then waits for the signal or for a 24-hour durable timeout, whichever comes first. If the day passes it escalates and waits without a limit. Nothing here polls, and a worker restart during the wait changes nothing, because the wait is recorded history. Verify exact API names against the SDK version you use."
      },
      {
        "title": "Changing workflow code safely with a patch marker (runnable, models the concept)",
        "code": "function replay(workflow, history) {\n  let cursor = 0;\n  const ctx = {\n    patched(id) {\n      const event = history[cursor];\n      if (event && event.marker === id) { cursor++; return true; }\n      if (event) return false;\n      history.push({ marker: id });\n      cursor++;\n      return true;\n    },\n  };\n  const generator = workflow(ctx);\n  let step = generator.next();\n  while (!step.done) {\n    let event = history[cursor];\n    if (!event) {\n      event = { activity: step.value, result: \"ok\" };\n      history.push(event);\n    }\n    if (event.activity !== step.value) throw new Error(\"non-determinism: history \" + event.activity + \", code \" + step.value);\n    cursor++;\n    step = generator.next(event.result);\n  }\n  return history.map((e) => e.marker || e.activity).join(\" > \");\n}\nfunction* v1() { yield \"charge\"; yield \"ship\"; }\nfunction* v2Unsafe() { yield \"charge\"; yield \"fraudCheck\"; yield \"ship\"; }\nfunction* v2Patched(ctx) {\n  yield \"charge\";\n  if (ctx.patched(\"fraud-check\")) yield \"fraudCheck\";\n  yield \"ship\";\n}\nconst inFlight = [];\nreplay(v1, inFlight);\nconsole.log(\"old run history  :\", inFlight.map((e) => e.activity).join(\" > \"));\ntry { replay(v2Unsafe, [...inFlight]); } catch (error) { console.log(\"unsafe change    :\", error.message); }\nconsole.log(\"patched, old run :\", replay(v2Patched, [...inFlight]));\nconsole.log(\"patched, new run :\", replay(v2Patched, []));",
        "explanation": "A toy version of what the SDK patching feature achieves, not its real API or storage format. An execution that started on v1 is mid-flight. Inserting fraudCheck without protection breaks its replay. With a patch marker, a new execution records the marker and runs the new step, while an old execution, whose history has no marker at that point, takes the old path. This is why code changes to long-lived workflows are branches, not edits, until old executions drain."
      }
    ],
    "howItWorks": "**The sandbox and the event loop.** The SDK executes your workflow function inside a sandbox on the worker. Calls such as execute-activity, sleep, start-child and wait-for-condition do not do anything directly. They record a command and suspend your code. When the worker has run everything it can until all code is blocked, it returns the collected commands to the service in one batch.\n\n**Replay against the log.** On a workflow task the worker supplies history events. As your code re-issues each command, the SDK matches it against the next recorded event and resolves the awaited value from the log (for example the recorded activity result). The first command with no matching recorded event is new work. A mismatch is reported as a non-determinism error, and the workflow task fails and is retried.\n\n**Signals and timers.** A signal is an event appended by the service; during replay the SDK delivers it to your handler at the same point in the sequence as originally, which is what keeps handlers deterministic. A timer is a start-timer command plus a 'timer fired' event created by the service when time passes, so a ten-day sleep costs nothing while it waits.\n\n**Completion.** Returning from the function (or throwing) issues a complete or fail command; the history closes and the result is stored for clients to fetch.",
    "diagram": "workflow code            SDK on worker             Temporal Service\n  await act(A)  ----->  command: ScheduleA  ---->  history += A scheduled\n  (suspended)                                       ... A runs elsewhere ...\n                    <--- A completed(result) ----  history += A completed\n  result = ...  <-----  resolved from event\n  await sleep(1d) ---->  command: StartTimer ---->  history += timer started\n  (suspended, worker may be gone for a day)         ... time passes ...\n                    <--- timer fired -----------  history += timer fired\n  await signal  <-----  delivered in same order as originally\n  return x       ---->  command: Complete    ---->  history closed\n\n Replay: the SAME code, fed the SAME events -> the SAME commands.\n If a command differs from the log: non-determinism error.",
    "whyItExists": "If the platform could not re-run your code, it would have to snapshot every variable in every running process, and that is fragile across code versions and language runtimes. Re-running deterministic code against a log is simpler: the log is small, append-only and independent of how the process was built.\n\nThe determinism contract is the price. It is also what lets one function express days of waiting, retries and branching while staying crash-proof, with no separate state store for you to design.",
    "whenToUse": "Write business logic as a workflow when it is a sequence or graph of side-effecting steps with decisions between them, long waits, human approvals, or compensation on failure. The orchestration is the part worth making durable; keep decisions that depend only on activity results and signals in the workflow.\n\nUse signals and timers for waiting, child workflows for large fan-out or for isolating a unit with its own history, and continue-as-new for loops that run indefinitely.",
    "whenNotToUse": "Do not put computation, data processing, parsing, model inference or any I/O in the workflow function; that belongs in activities. Do not use a workflow where a single idempotent function call would do, and do not model high-frequency tiny events (thousands per second into one execution) as signals to one workflow, since each is a history event.\n\nIf you need to change behaviour every few minutes (feature flags read from a config service), read the flag in an activity and record it, rather than reading it inside the workflow.",
    "commonMistakes": [
      "Reading the system clock, generating UUIDs or calling Math.random in workflow code instead of using the SDK's workflow time/random helpers or an activity.",
      "Calling an HTTP API or reading a file in the workflow 'because it is quick'. It is not recorded, so replay may behave differently.",
      "Editing a deployed workflow in place (reorder, insert, remove an activity) with executions still running, without patching or a new workflow type.",
      "Importing a helper library that touches the clock, network or global state, so workflow code is non-deterministic through a dependency.",
      "Registering signal handlers late or making handlers non-idempotent, so a duplicate or early signal changes outcomes unpredictably.",
      "Doing CPU-heavy work (large JSON transforms, parsing) in the workflow and blowing the workflow task timeout.",
      "Passing large objects between activities through workflow variables instead of passing references like storage keys."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For each line, say deterministic or not and why, and what you would use instead: (1) const id = crypto.randomUUID(); (2) await sleep('2 days'); (3) if (new Date().getHours() > 17) {...}; (4) const user = await fetchUser(id) in the workflow body; (5) for (const key of Object.keys(map)) over a map built from activity results."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the non-determinism checker to also detect 'extra command after completion' (history ended but code still issues a command) and 'fewer commands than history' (code finished while history has more events). Write a test table with one case per failure."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: model an employee-onboarding workflow (create accounts, order laptop, wait for manager signal 'start-date-confirmed' with a 7-day timeout, then send welcome email). Write it in the simulation or, if you have the SDK locally, in it. List every signal, timer and activity, and decide what the compensation is if the laptop order fails."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: take the patch-marker example and (a) remove the marker after a new execution has already recorded it, (b) add a second inserted step without a new patch id, (c) put patched() inside a loop. Predict, then observe, which replays fail and write the rule of thumb each one teaches."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a decision record 'How we change workflows with running executions at this customer'. It must cover: when to patch versus start a new workflow type, how to know when old executions have drained, the replay-test step in CI with where histories come from, who approves, and the rollback plan."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why must workflow code be deterministic?",
        "answer": "Because the platform recovers a workflow by re-running the code against its recorded history. The commands the code issues on replay have to match the recorded ones, so any value that can differ between runs (time, randomness, I/O results, race outcomes) can produce a different sequence and break the replay."
      },
      {
        "question": "A teammate uses Date.now() inside a workflow to compute a deadline. What is wrong and how do you fix it?",
        "answer": "The wall-clock value differs on every replay, so the deadline and any decision based on it can change. Use the SDK's workflow time, which returns the recorded time, or a durable timer or condition with a timeout. If you need an external timestamp, get it from an activity so it is recorded."
      },
      {
        "question": "What is the difference between a signal and a query?",
        "answer": "A signal is an asynchronous message that is recorded in history and may change workflow state. A query is a read-only request for current state, runs against the workflow's in-memory state and must not change anything or be recorded as an event. Updates are a newer, validated, state-changing request that returns a result."
      },
      {
        "question": "You must add a step to a workflow that has executions running for weeks. How?",
        "answer": "Use the SDK's patching (or version-pinning) facility so new executions take the new branch and replays of old histories keep the old path. Test by replaying saved histories from the old version against the new code, and remove the old branch only after those executions finish. For large redesigns, introduce a new workflow type."
      },
      {
        "question": "How would you implement 'wait for approval, but escalate after 24 hours'?",
        "answer": "Register a signal handler to set an approved flag, then wait on a condition with a 24-hour timeout. If it times out, call an escalation activity and wait again. Both the wait and the timeout are durable, so a worker restart does not reset the clock, and nothing is polled."
      },
      {
        "question": "Why shouldn't you do heavy processing in workflow code?",
        "answer": "The workflow task has a short timeout, replay re-executes the code, and the work is not retried or recorded. Heavy work in an activity gets its own timeout, retry policy and recorded result, and does not tie up the workflow event loop. The workflow should only orchestrate."
      },
      {
        "question": "How do you test workflow definitions?",
        "answer": "Unit-test with the SDK's test environment, which can skip time for timers and use mocked activities, and add replay tests that feed recorded production histories into the new code to catch non-determinism before deployment. Add an integration test against the local dev server for the wiring between task queue, worker and client."
      },
      {
        "question": "A workflow has been 'running' for months and its history keeps growing. What is the senior fix?",
        "answer": "Bound the history: do a chunk of work, then continue-as-new carrying only the state needed, or push repeated work into child workflows. Also check for signals or activities that are far too fine-grained. Monitor history length so you are alerted well before server limits."
      }
    ],
    "relatedTopics": [
      "temporal-fundamentals",
      "activity-execution",
      "workflow-state-persistence",
      "workflow-retries",
      "saga-pattern"
    ],
    "keywords": [
      "workflow definition",
      "determinism",
      "signal",
      "timer",
      "non-determinism",
      "patching",
      "replay"
    ]
  },
  {
    "id": "activity-execution",
    "title": "Activity execution",
    "level": "advanced",
    "description": "Phase 12 (Distributed AI workflows): how activities run side effects with timeouts, retries and heartbeats, and why they must be idempotent.",
    "explanation": "An **activity** is the part of a Temporal process that touches the outside world: an HTTP call, a database write, an LLM request, an email, a file transform. It is an ordinary function that may be slow, may fail and may be run **more than once**. The workflow asks for it; a worker runs it; the result is recorded in history.\n\nThe central fact: activities are **at-least-once**. A worker can finish the work and die before it reports the result; the service then sees a timeout and runs another attempt. You cannot make the platform deliver exactly-once side effects. You make the activity **idempotent** (safe to repeat) so that at-least-once looks like exactly-once.\n\n**Four timeouts**, which are the most commonly misconfigured thing in Temporal:\n- **Start-to-close**: the maximum time for one attempt, from a worker starting it to returning. Set it for every activity; it is what detects a worker that died mid-run.\n- **Schedule-to-close**: the maximum total time including all retries. Use it as an overall deadline.\n- **Schedule-to-start**: the maximum time in the queue before any worker picks it up. It detects 'no workers' or an overloaded queue.\n- **Heartbeat**: for long activities, the maximum gap between heartbeats. A heartbeat is a small call the activity makes saying 'still alive', optionally with progress details.\nAt least one of start-to-close or schedule-to-close must be set; they are not optional.\n\n**Retry policy.** Unlike workflows, activities are retried by default with exponential backoff. Common settings are the initial interval, a backoff coefficient, a maximum interval, a maximum number of attempts and a list of **non-retryable error types**. Defaults are generous (commonly unlimited attempts with capped backoff), which is good for outages and bad for bugs: a permanent error such as invalid input will retry forever unless you mark it non-retryable or cap attempts. Retries happen inside the service, so the workflow code just awaits and sees either a result or, after exhaustion, a failure it can catch.\n\n**Heartbeats and resumability.** For an activity that takes minutes (embedding 5,000 chunks, transcoding audio), set a heartbeat timeout of tens of seconds and call heartbeat as you make progress, passing a cursor such as the last index done. If the worker dies, the service detects the missed heartbeats within seconds rather than waiting out a 30-minute start-to-close, and the next attempt can read the last heartbeat details and resume instead of starting over. Heartbeating is also how an activity learns it was cancelled.\n\n**Idempotency in practice.** Derive a stable key from things that do not change across attempts (the workflow ID plus a business key, or the workflow ID plus the activity ID) and pass it to the downstream system, which many payment, email and ticketing APIs support as an idempotency key. For databases use upserts or a unique constraint on that key. For 'send email', record a sent marker keyed the same way. The attempt number is not a valid key; it changes.\n\n**Choosing what goes in an activity.** One activity per meaningful side effect. Too coarse ('process the whole order') loses retry granularity; too fine (one activity per row) bloats history. Keep inputs and outputs small. For slow LLM calls, remember provider rate limits: a high retry rate under a 429 can make the outage worse, so use backoff and respect Retry-After where the SDK lets you set a next-retry delay. **Local activities** run in the workflow worker process with lighter overhead and are for short, quick calls only.\n\n**What actually goes wrong in production:**\n1. **Double side effect.** The activity succeeded, the worker was killed before reporting, the retry did it again (second charge, second email). Fix: idempotency keys, upserts, a 'did I already do this' check.\n2. **Retrying a permanent failure forever.** A 400 validation error or a deleted resource keeps retrying with backoff for days. Fix: classify errors; mark business and validation errors non-retryable, cap attempts, and set schedule-to-close.\n3. **Silent hang.** An activity blocks on a socket with no client timeout; with only a long start-to-close, you wait 30 minutes before retry. Fix: client-side timeouts shorter than start-to-close, and heartbeats with a heartbeat timeout for long work.\n4. **Retry storm against a struggling dependency.** Hundreds of concurrent workflows all retry the LLM provider at once. Fix: backoff with a maximum, worker concurrency limits and rate limiting; do not set the initial interval to a very small number.\n5. **Lost progress on long jobs.** A four-minute activity dies at 95 percent and restarts from zero each attempt. Fix: heartbeat a cursor and resume from it, or split into smaller activities.",
    "analogy": "A contractor hired for one job with a deadline. If they vanish, you hire another to retry, so the job must be written so that a second contractor will not tile the bathroom twice.",
    "examples": [
      {
        "title": "Retry policy with backoff and a non-retryable error (runnable, models the concept)",
        "code": "const fail = (name, message) => {\n  const error = new Error(message);\n  error.name = name;\n  return error;\n};\nfunction runActivity(attemptFn, policy) {\n  let delay = policy.initialInterval;\n  let waitedMs = 0;\n  for (let attempt = 1; attempt <= policy.maximumAttempts; attempt++) {\n    try {\n      return { ok: true, value: attemptFn(attempt), attempt, waitedMs };\n    } catch (error) {\n      if (policy.nonRetryable.includes(error.name)) {\n        return { ok: false, attempt, waitedMs, reason: \"non-retryable \" + error.name };\n      }\n      if (attempt === policy.maximumAttempts) {\n        return { ok: false, attempt, waitedMs, reason: \"attempts exhausted: \" + error.message };\n      }\n      waitedMs += delay;\n      delay = Math.min(delay * policy.backoff, policy.maximumInterval);\n    }\n  }\n}\nconst policy = { initialInterval: 1000, backoff: 2, maximumInterval: 5000, maximumAttempts: 5, nonRetryable: [\"ValidationError\"] };\nconst flaky = (attempt) => {\n  if (attempt < 3) throw fail(\"TimeoutError\", \"provider timed out\");\n  return \"summary text\";\n};\nconst badInput = () => { throw fail(\"ValidationError\", \"document is empty\"); };\nconst alwaysDown = () => { throw fail(\"TimeoutError\", \"provider down\"); };\nconsole.log(\"flaky     :\", runActivity(flaky, policy));\nconsole.log(\"bad input :\", runActivity(badInput, policy));\nconsole.log(\"always down:\", runActivity(alwaysDown, policy));",
        "explanation": "A toy retry loop with a simulated clock (no real waiting), not the Temporal service. The flaky call succeeds on attempt 3 after 1s plus 2s of backoff. The validation error is classified as non-retryable and stops at attempt 1: retrying invalid input can never succeed. The always-down case exhausts five attempts after waiting 1s, 2s, 4s and 5s (the cap), showing why a maximum interval and an attempt cap or schedule-to-close deadline matter. In real Temporal the service does this and the workflow awaits.",
        "walkthrough": [
          {
            "code": "const policy = { initialInterval: 1000, backoff: 2, maximumInterval: 5000, maximumAttempts: 5, nonRetryable: [...] };",
            "explanation": "The same knobs a real retry policy exposes: first delay, growth factor, ceiling, attempt cap and error types that should never be retried."
          },
          {
            "code": "if (policy.nonRetryable.includes(error.name)) { return {...} }",
            "explanation": "Permanent errors (bad input, not found, not authorized) fail fast. Retrying them only burns time and money."
          },
          {
            "code": "waitedMs += delay; delay = Math.min(delay * policy.backoff, policy.maximumInterval);",
            "explanation": "Exponential backoff: each wait is longer, up to a ceiling, so a struggling dependency gets breathing room."
          },
          {
            "code": "if (attempt === policy.maximumAttempts) { return {...exhausted} }",
            "explanation": "A cap turns an endless retry into a failure the workflow can handle, for example by compensating or alerting a human."
          },
          {
            "code": "console.log(\"flaky     :\", runActivity(flaky, policy));",
            "explanation": "The output shows attempt 3 and 3000 ms waited. Compare it to the other two lines to see all three outcomes."
          }
        ]
      },
      {
        "title": "Lost acknowledgement and idempotency keys (runnable, models the concept)",
        "code": "const charges = [];\nconst seenKeys = new Map();\nfunction paymentApi(cents, idempotencyKey) {\n  if (idempotencyKey && seenKeys.has(idempotencyKey)) return seenKeys.get(idempotencyKey);\n  const charge = { id: \"ch_\" + (charges.length + 1), cents };\n  charges.push(charge);\n  if (idempotencyKey) seenKeys.set(idempotencyKey, charge);\n  return charge;\n}\nfunction runWithLostAck(activity) {\n  let calls = 0;\n  const attempt = () => {\n    calls++;\n    const result = activity();\n    if (calls === 1) throw new Error(\"worker died before reporting the result\");\n    return result;\n  };\n  try {\n    attempt();\n  } catch (error) {\n    console.log(\"  retrying because:\", error.message);\n  }\n  return attempt();\n}\nconst naive = runWithLostAck(() => paymentApi(5000));\nconsole.log(\"naive : result\", naive.id, \"| charges recorded:\", charges.length);\ncharges.length = 0;\nconst keyed = runWithLostAck(() => paymentApi(5000, \"workflow-order-7/charge-card\"));\nconsole.log(\"keyed : result\", keyed.id, \"| charges recorded:\", charges.length);",
        "explanation": "This models the failure that defines activity design, not the real service. In both runs the first attempt does its work and then the worker 'dies' before telling anyone, so the retry runs the activity again. Without a key the customer is charged twice. With a key that is stable across attempts, the payment provider returns the original charge and only one is recorded. The key must come from stable identifiers (workflow ID plus business key), never from the attempt number or a fresh UUID."
      },
      {
        "title": "A long activity with heartbeats and a retry policy in the Python SDK (illustrative sketch, not run)",
        "language": "python",
        "code": "from datetime import timedelta\nfrom temporalio import activity, workflow\nfrom temporalio.common import RetryPolicy\n\n\nasync def embed_one(text: str) -> None:\n    ...\n\n\n@activity.defn\nasync def embed_chunks(chunk_ids: list[str]) -> int:\n    start = 0\n    details = activity.info().heartbeat_details\n    if details:\n        start = details[0]\n    for index in range(start, len(chunk_ids)):\n        await embed_one(chunk_ids[index])\n        activity.heartbeat(index + 1)\n    return len(chunk_ids)\n\n\n@workflow.defn\nclass IndexDocument:\n    @workflow.run\n    async def run(self, chunk_ids: list[str]) -> int:\n        return await workflow.execute_activity(\n            embed_chunks,\n            chunk_ids,\n            start_to_close_timeout=timedelta(minutes=10),\n            heartbeat_timeout=timedelta(seconds=30),\n            retry_policy=RetryPolicy(\n                maximum_attempts=5,\n                non_retryable_error_types=[\"ValueError\"],\n            ),\n        )",
        "explanation": "A sketch of the usual SDK shape, not executed here (it needs the temporalio package and a running service; check current docs for exact names). The activity reads the last heartbeat details to resume at the index it had reached, and heartbeats after each chunk. A 30-second heartbeat timeout means a dead worker is noticed in about half a minute rather than ten, and the retry continues from the saved index. It receives chunk IDs, not the text itself, to keep payloads small. The embedding call must itself be safe to repeat for the one chunk that may be redone."
      }
    ],
    "howItWorks": "**Scheduling.** When workflow code awaits an activity, the SDK emits a schedule-activity command carrying the activity type, arguments, task queue, timeouts and retry policy. The service records it and puts an activity task on the task queue.\n\n**Execution.** A worker polling that queue receives the task and runs your function in its activity thread or event loop. While running, the activity may heartbeat (the worker batches these to the service). On return or error, the worker reports the outcome; the service records completed or failed and wakes the workflow.\n\n**Failure and retry.** If the activity throws a retryable error, or a timeout fires (start-to-close, or missed heartbeat), the service waits for the backoff interval and schedules a new attempt, possibly on another worker. The workflow does not see intermediate failures; it sees one final result or an activity failure after the policy is exhausted. The attempt number is available to the activity for logging, not for keys.\n\n**Cancellation.** When a workflow is cancelled, a running activity learns about it through heartbeats (a cancellation error is raised). An activity that never heartbeats cannot be cancelled mid-run, which is another reason to heartbeat anything long.",
    "diagram": "Workflow            Service                    Worker (activity)\n await act() --->  schedule, attempt 1 ----->  run function\n                        |                          |  heartbeat(k)\n                        |<-------------------------|  heartbeat(k+1)\n                        |        worker dies  X    |\n                        | heartbeat timeout fires  |\n                        | wait backoff (1s,2s,4s..)|\n                        | schedule, attempt 2 ---> another worker\n                        |                          |  reads details k+1\n                        |<-- completed(result) ----|  resumes, finishes\n result <-----------  history += ActivityCompleted\n                        |\n non-retryable error  -> no more attempts -> ActivityFailure to workflow\n retries exhausted    -> ActivityFailure to workflow (catch, compensate)",
    "whyItExists": "Real systems fail partially and unpredictably: networks drop, providers rate-limit, processes get killed during deploys. Pushing every side effect through an activity gives you one consistent place to define how long to wait, how often to retry, and when to give up, instead of ad hoc try/except loops scattered through the code.\n\nSeparating activities from workflows is also what makes replay possible: the workflow can be re-run freely because the only things that touch the world are activities whose results are recorded.",
    "whenToUse": "Put any call that can fail or has side effects into an activity: external APIs, LLM and embedding calls, database writes, file and object-store operations, sending messages, and non-trivial computation. Use heartbeats for anything that can run longer than a few seconds, and set per-activity timeouts from the real behaviour of the dependency (measure p99 latency rather than guessing).\n\nUse idempotency keys for every operation that creates or changes something outside your control, and a distinct task queue with its own worker pool for activities with special resource needs (GPU, rate-limited vendor).",
    "whenNotToUse": "Do not make an activity out of a trivial, pure, deterministic calculation; that can run in the workflow. Do not make tiny activities per element when a loop of ten thousand would bloat history; batch them or use a child workflow. Avoid local activities for anything that may take more than a few seconds, because they do not get the same heartbeat and retry behaviour as normal activities.\n\nIf the downstream system cannot be made idempotent and duplicates are unacceptable (it sends physical goods, for example), either add a deduplication layer in front of it, record intent first and confirm after, or set maximum attempts to 1 and handle ambiguous outcomes through a human or reconciliation step.",
    "commonMistakes": [
      "Leaving the retry policy at its default for a call that can fail permanently, so validation errors retry for days.",
      "Making activities non-idempotent and trusting that 'it only runs once'. Retries and lost acknowledgements make duplicates normal.",
      "Using the attempt number or a random UUID as the idempotency key, which changes between attempts and defeats the purpose.",
      "Setting only a huge start-to-close timeout for a long job and no heartbeat, so a dead worker is noticed only after the whole timeout.",
      "Having no client-side timeout inside the activity (HTTP, database), so one stuck socket holds a worker slot until the activity timeout.",
      "Returning large blobs as activity results, which bloats history and hits payload limits; return a storage reference.",
      "Catching all exceptions inside the activity and returning 'ok', which hides failures from the retry mechanism and the workflow."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Name the four activity timeouts and for each give one failure it detects: a worker killed mid-run, no worker listening on the queue, a call that retries for a day, a 40-minute job that goes silent. Then classify these as retryable or not: HTTP 503, HTTP 400, connection reset, 'insufficient funds', 'user not found'."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the retry-policy simulation with a per-attempt start-to-close timeout (an attempt that 'takes' longer than the timeout counts as a TimeoutError) and a schedule-to-close deadline across all attempts. Show a run that is stopped by the deadline before running out of attempts."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: design the activities for an 'invoice extraction' pipeline (fetch PDF, OCR, LLM field extraction, write to the ERP). For each activity give the timeout values with a reason, the retry policy, non-retryable errors, the idempotency key, and which ones heartbeat."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: add a crash-after-success to the paymentApi simulation at random attempts, run 1,000 simulated orders with and without idempotency keys, and report the duplicate charge count. Then break the key itself (use the attempt number) and show the duplicates return. Write what your monitoring would look like in production for duplicate side effects."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page 'Activity design checklist' you would give the customer's team: idempotency, timeouts (with how to pick numbers), retry policy and error classification, heartbeats, payload size, queue choice, and the test cases each needs (crash after success, timeout, permanent error, rate limit)."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why must activities be idempotent?",
        "answer": "Because delivery is at-least-once: a worker can complete the work and die before reporting, or a timeout can fire on a slow-but-successful attempt, and the service will retry. The retry repeats the side effect unless the operation is safe to repeat, so you use idempotency keys, upserts or existence checks."
      },
      {
        "question": "What is the difference between start-to-close and schedule-to-close timeouts?",
        "answer": "Start-to-close bounds one attempt from when a worker starts it. Schedule-to-close bounds the whole activity including all retries and queue wait. Use the first to detect a dead or hung attempt and the second as an overall deadline. Schedule-to-start separately bounds time waiting for a worker."
      },
      {
        "question": "What are heartbeats for, and when do you use them?",
        "answer": "A heartbeat tells the service a long activity is still alive and can carry progress details. With a heartbeat timeout, a dead worker is detected in seconds instead of waiting out start-to-close, the next attempt can resume from the last details, and the activity can learn about cancellation. Use them for anything that runs longer than a few seconds."
      },
      {
        "question": "An activity calling an LLM keeps failing with 429s and the queue is backing up. What do you do?",
        "answer": "Look at retry behaviour first: make sure backoff has a sensible initial interval, growth and maximum, and honour any retry-after hint. Then limit worker concurrency or add a rate limiter for that dependency, possibly on a dedicated task queue, and consider a lower attempt cap with a fallback model or a human review path. Do not just add workers, which increases the storm."
      },
      {
        "question": "How do you choose an idempotency key for a 'create ticket' activity?",
        "answer": "Use values that are identical across attempts: the workflow ID plus the business entity and step name. Pass it to the ticket API if it supports idempotency keys; otherwise search for an existing ticket carrying that key first, or store the mapping in your own table with a unique constraint. Never use the attempt number or a new UUID per attempt."
      },
      {
        "question": "Should the activity catch exceptions and return an error object?",
        "answer": "Generally no: let retryable failures raise so the retry policy applies, and raise a typed non-retryable error for permanent failures such as validation problems. Returning an error value is fine for expected business outcomes the workflow should branch on, such as 'card declined', but then it is a deliberate result, not a swallowed failure."
      },
      {
        "question": "A job is 'stuck' on an activity for 40 minutes. How do you investigate?",
        "answer": "Open the workflow's pending activity: check its attempt count, last failure and which timeouts are set. If there is no heartbeat timeout and start-to-close is long, the worker may be dead or hung; look at worker logs and the dependency it calls. Then add a client-side timeout, a heartbeat and a tighter start-to-close so it recovers automatically next time."
      },
      {
        "question": "When would you set maximum attempts to 1?",
        "answer": "When a repeat is dangerous and cannot be made idempotent, such as an irreversible external action with no deduplication. Then the workflow handles the ambiguous failure explicitly: query the target system to learn whether it happened, compensate, or hand the case to a human, instead of blindly retrying."
      }
    ],
    "relatedTopics": [
      "idempotent-workers",
      "workflow-retries",
      "timeouts",
      "temporal-fundamentals"
    ],
    "keywords": [
      "activity",
      "retry policy",
      "heartbeat",
      "idempotency",
      "start-to-close",
      "at-least-once",
      "non-retryable"
    ]
  },
  {
    "id": "workflow-state-persistence",
    "title": "Workflow state persistence",
    "level": "advanced",
    "description": "Phase 12 (Distributed AI workflows): how a workflow's progress lives in an event history, how replay rebuilds state, history limits and continue-as-new.",
    "explanation": "A normal program keeps state in memory and loses it when it dies. A database-backed job keeps state in a row that you update step by step. A Temporal workflow does neither: its state is **derived**. The only thing stored is the **event history**, an ordered, append-only log of everything that happened to that execution. Your variables (loop counters, lists, the current step) are rebuilt by running the workflow code against that log.\n\nThis is **event sourcing** applied to a program counter. A bank statement is the analogy: the balance is not stored, it is the sum of entries. Here the 'balance' is the full in-memory state of your function.\n\n**What goes into history.** Events such as workflow started (with its input), workflow task scheduled/started/completed, activity scheduled/started/completed/failed/timed out, timer started/fired, signal received, child workflow started/completed, markers (used for patching and side-effect records) and finally workflow completed/failed/continued-as-new. Inputs and results are stored as encoded **payloads**. By default they are readable by the service; if the data is sensitive, a **payload codec or data converter** can encrypt payloads on the worker side so the service only stores ciphertext.\n\n**How recovery works.** A worker that picks up a workflow task has the history (or has the workflow cached and receives only the new events). On a cache miss it replays from the first event. The workflow code runs, each awaited operation is resolved from its recorded event, and the variables end up exactly as before. Replay executes only your workflow code; it does not rerun activities. This is why determinism is required, and why replays are fast: it is in-memory computation, not I/O.\n\n**History has limits.** Every event costs storage and replay time. There are server-enforced limits: commonly about 51,200 events or 50 MB per execution as the hard limit, with warnings well before it (around 10,000 events or 10 MB), and a per-payload size limit of about 2 MB. Exact numbers depend on version and Temporal Cloud configuration, so check yours. A workflow that hits the hard limit is terminated, and one that merely gets large replays slowly after every restart.\n\n**Continue-as-new.** The standard fix for long or looping workflows is to finish the current run and start a new run of the same workflow ID, passing in just the state needed (a cursor, counters, a small summary). The new run has an empty history, so replay stays cheap. Choose a trigger such as 'every 1,000 iterations', or ask the SDK whether the server suggests it. Pitfalls: carry only essentials, drain pending signals (they would otherwise be lost or arrive in the new run unexpectedly), and remember that the run ID changes while the workflow ID stays the same, so clients should address the workflow by ID.\n\n**Other ways to keep history small.** Use **child workflows** to give each unit of a big fan-out its own history. Batch items into one activity instead of one per row. Keep payloads small and store big blobs (documents, model outputs) in object storage, passing keys. Do not signal one workflow at high frequency.\n\n**Visibility and retention.** Closed workflows' histories are kept for a configurable **retention period** per namespace, then deleted, so export what compliance needs. Searchable fields (search attributes) such as customer ID or status let you find executions; they are a separate indexed store, not the source of truth. Queries run against the workflow's rebuilt in-memory state, which is how you ask 'what step are you on?' without a database column.\n\n**What actually goes wrong in production:**\n1. **History explosion.** A polling loop or per-item activity in one workflow reaches tens of thousands of events; replays get slow, then the server terminates it. Fix: continue-as-new on a counter, child workflows, batching.\n2. **Non-determinism after deploy.** The new code does not match recorded histories. Fix: replay recorded histories in CI; patch or version changes; keep old workers until old runs drain.\n3. **Large or sensitive payloads.** A 5 MB document in a result trips limits; customer PII sits readable in history. Fix: references to object storage; an encrypting data converter; redact before recording.\n4. **Data retention surprise.** A customer asks about an execution from last quarter and the history was deleted by the retention policy. Fix: set retention to match audit needs and archive or export key outcomes to your own store.\n5. **Lost signals around continue-as-new.** Signals sent during the handoff vanish or hit the old run. Fix: process all buffered signals before continuing, make senders retry by workflow ID, and make handlers idempotent.",
    "analogy": "A bank statement: nobody stores the balance, you rebuild it by adding up every deposit and withdrawal. When the statement gets too long, the bank starts a new one that begins with the carried-forward balance.",
    "examples": [
      {
        "title": "State is rebuilt from the log (runnable, models the concept)",
        "code": "function* cartWorkflow() {\n  let total = 0;\n  const items = [];\n  while (true) {\n    const event = yield \"waitForSignal\";\n    if (event.name === \"checkout\") return { items, total };\n    items.push(event.sku);\n    total += event.cents;\n  }\n}\nfunction rebuild(history) {\n  const generator = cartWorkflow();\n  let step = generator.next();\n  for (const event of history) {\n    if (step.done) break;\n    step = generator.next(event);\n  }\n  return step;\n}\nconst history = [\n  { name: \"addItem\", sku: \"A1\", cents: 1200 },\n  { name: \"addItem\", sku: \"B2\", cents: 800 },\n  { name: \"addItem\", sku: \"C3\", cents: 500 },\n  { name: \"checkout\" },\n];\nfor (let count = 0; count <= history.length; count++) {\n  const step = rebuild(history.slice(0, count));\n  console.log(\"replay first\", count, \"events -> done:\", step.done);\n}\nconst final = rebuild(history);\nconsole.log(\"final state:\", JSON.stringify(final.value));\nconsole.log(\"events stored:\", history.length, \"| snapshots of items/total stored: 0\");",
        "explanation": "A toy model of event-sourced workflow state, not Temporal's storage format. The shopping-cart workflow keeps total and items in ordinary local variables. Nothing but the list of events is stored; to know where the workflow is (or what it computed), run the code against the events. Replaying zero to three events leaves it waiting for more signals, and the fourth, checkout, completes it with the totals. In real Temporal, the same idea covers activity results, timers and child workflows, not just signals.",
        "walkthrough": [
          {
            "code": "let total = 0; const items = [];",
            "explanation": "These are the workflow's 'state'. They exist only in memory, as local variables."
          },
          {
            "code": "const event = yield \"waitForSignal\";",
            "explanation": "Each time the workflow waits, replay supplies the next recorded event instead of a live one."
          },
          {
            "code": "for (const event of history) { step = generator.next(event); }",
            "explanation": "Recovery is a fold over the log: feed events in order and the variables land in the same state as before."
          },
          {
            "code": "rebuild(history.slice(0, count))",
            "explanation": "Replaying a prefix shows the workflow's state at any past moment, which is how history makes debugging and auditing possible."
          },
          {
            "code": "console.log(\"events stored:\", ..., \"snapshots ...: 0\");",
            "explanation": "The durable data is just the log. Total and items are never saved anywhere, so they cannot drift out of sync with it."
          }
        ]
      },
      {
        "title": "Continue-as-new keeps history bounded (runnable, models the concept)",
        "code": "function runUntilLimit(input, limit) {\n  const history = [{ type: \"WorkflowStarted\", input }];\n  let { next, processed } = input;\n  while (next < input.total) {\n    history.push({ type: \"ActivityCompleted\", item: next });\n    next++;\n    processed++;\n    if (history.length >= limit) {\n      return { history, continueAsNew: { total: input.total, next, processed } };\n    }\n  }\n  history.push({ type: \"WorkflowCompleted\" });\n  return { history, result: processed };\n}\nlet input = { total: 25, next: 0, processed: 0 };\nlet runNumber = 1;\nlet longestHistory = 0;\nwhile (true) {\n  const outcome = runUntilLimit(input, 10);\n  longestHistory = Math.max(longestHistory, outcome.history.length);\n  const summary = outcome.continueAsNew\n    ? \"continue-as-new at item \" + outcome.continueAsNew.next\n    : \"completed, processed \" + outcome.result;\n  console.log(\"run\", runNumber, \"| events:\", outcome.history.length, \"|\", summary);\n  if (!outcome.continueAsNew) break;\n  input = outcome.continueAsNew;\n  runNumber++;\n}\nconsole.log(\"longest single history:\", longestHistory, \"events for 25 items\");",
        "explanation": "A simulation of the idea, with an artificially tiny limit of 10 events (real limits are in the tens of thousands; check your server). Instead of one history that grows with every item, the workflow finishes a run, hands a small state object (the cursor and counter) to a fresh run of the same workflow, and carries on. No run exceeds ten events, and replay cost stays flat regardless of how many items are processed. The state you pass must be small and serializable; anything you forget to pass is gone."
      },
      {
        "title": "Replay-testing recorded histories against new code (runnable, models the concept)",
        "code": "function replayCheck(workflow, history) {\n  const generator = workflow();\n  let step = generator.next();\n  for (let index = 0; index < history.length; index++) {\n    const issued = step.done ? \"done\" : step.value;\n    if (history[index].activity !== issued) {\n      return \"FAIL at event \" + index + \": history \" + history[index].activity + \", code \" + issued;\n    }\n    if (!step.done) step = generator.next(history[index].result);\n  }\n  return \"ok\";\n}\nfunction* checkoutV1() { yield \"reserve\"; yield \"charge\"; yield \"ship\"; }\nfunction* checkoutV2() { yield \"charge\"; yield \"reserve\"; yield \"ship\"; }\nfunction* checkoutV3() { yield \"reserve\"; yield \"charge\"; yield \"ship\"; yield \"notify\"; }\nconst recorded = {\n  \"order-1 finished\": [{ activity: \"reserve\" }, { activity: \"charge\" }, { activity: \"ship\" }, { activity: \"done\" }],\n  \"order-2 mid-flight\": [{ activity: \"reserve\" }],\n};\nconst candidates = { v1: checkoutV1, v2: checkoutV2, v3: checkoutV3 };\nfor (const [name, workflow] of Object.entries(candidates)) {\n  for (const [label, history] of Object.entries(recorded)) {\n    console.log(name, \"vs\", label.padEnd(20), replayCheck(workflow, history));\n  }\n}",
        "explanation": "This is a simulation of what the SDK replayers do (the TypeScript and Python SDKs ship a replayer you feed saved histories to), not their API. Candidate v1 is the deployed code and passes. v2 reorders two steps and fails on both histories. v3 only appends a step at the end: it is fine for the mid-flight order but fails for the finished one, whose history already says the workflow completed. Running this over a sample of real histories in CI turns a 3 a.m. production incident into a failed build."
      }
    ],
    "howItWorks": "**Writing.** Every workflow task and activity result the worker reports leads the service to append events to that execution's history in its persistence store (commonly Cassandra, MySQL or PostgreSQL for self-hosted, managed for Temporal Cloud). Appends are transactional, so history is the single source of truth and is consistent even if a worker dies mid-task.\n\n**Reading and caching.** When a workflow task is dispatched, the worker either has the workflow cached (sticky execution, receives only new events) or fetches the history and replays it. Replay re-runs workflow code; matching commands are validated and recorded values are returned immediately. Only the final, new commands go back to the service.\n\n**Bounding growth.** The SDK exposes how long the history has become and whether the server suggests continue-as-new. On continue-as-new the current run closes with a continued-as-new event pointing to a new run that starts with fresh history and the input you passed. Closed histories remain readable until the namespace retention period expires.\n\n**What is not in history.** Anything your workflow code did that is not a recorded command or event cannot be reconstructed, which is why side effects must go through activities, and why local mutable state (a cache, a global counter) is not durable.",
    "diagram": "   Temporal Service                         Worker\n +---------------------------+        +------------------------+\n | History (per execution)   |  fetch | workflow code          |\n |  1 WorkflowStarted(input) |------->|  replay: event 1..N    |\n |  2 ActivityScheduled A    |        |  vars rebuilt in RAM   |\n |  3 ActivityCompleted A    |        |  (activities NOT rerun)|\n |  4 TimerStarted           |        +-----------+------------+\n |  5 TimerFired             |<------ new commands only --+\n |  6 SignalReceived         |\n |  ...                      |   too long?\n |  N continued-as-new  -----+--> new run, empty history,\n +---------------------------+    small carried state\n Retention: closed histories deleted after namespace retention period.",
    "whyItExists": "Storing derived state as a log means recovery does not depend on remembering what each variable held, and no migration is needed when you add a local variable to your function: replay recomputes it. The log is also a complete audit trail: you can see every decision, input and result of an execution, and replay it to debug.\n\nThe cost is that the log grows and replay is linear in its length. Limits, continue-as-new and small payloads are the engineering response to that cost.",
    "whenToUse": "Rely on history-as-state whenever a process must survive restarts without bespoke persistence. Lean on it for debugging and audit as well: use the history view to see exactly what an execution did, and replay histories in tests to validate code changes.\n\nUse continue-as-new for loops, long-lived entity workflows (a per-customer subscription) and any workflow expected to exceed a few thousand events. Use an encrypting data converter whenever payloads may contain personal or sensitive data.",
    "whenNotToUse": "Do not use history as a data store or analytics source: it is per-execution, retention-limited and not designed to be queried across executions. Keep business records in your own database and write to it from activities. Search attributes help you list executions, but they are for operations, not for application data.\n\nDo not store big blobs or secrets in payloads. Avoid designs that need millions of events in one execution; split the work into child workflows or separate entities instead.",
    "commonMistakes": [
      "Treating workflow variables as durable in themselves and keeping important state in module-level or external mutable state that replay cannot rebuild.",
      "Building a polling loop with an activity per iteration in one workflow, growing history without bound and never using continue-as-new.",
      "Passing large documents or model outputs through payloads instead of storing them externally and passing a key.",
      "Leaving payloads unencrypted when they hold personal data, then discovering it is readable in the service and UI.",
      "Forgetting that continue-as-new changes the run ID, so clients or dashboards pinned to a run ID lose track of the workflow.",
      "Dropping unprocessed signals or in-flight work at the continue-as-new boundary because the carried state omitted them.",
      "Assuming histories are kept forever. Retention deletes closed histories, so audit needs must be met by exporting what you need."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain in your own words why Temporal stores an event history instead of a snapshot of variables. Then list what you would see in the history for a workflow that ran one activity, slept an hour, and received one signal, in order. Mark which events are created by your code and which by the service."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the cart simulation so the workflow also completes after a 'timeout' event, and add a function that returns the state (items and total) after any given prefix of history, like a Temporal query would. Print the cart contents after each event."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: design a long-lived 'customer subscription' workflow that handles a monthly billing activity, plan-change signals and cancellation for years. Define its carried state for continue-as-new, the trigger for rolling over (events or time), and how a client finds the workflow after rollovers (workflow ID)."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: (a) in the continue-as-new simulation, forget to carry one field and show the wrong final count, (b) feed replayCheck a history recorded by an old version with a reordered step, (c) add a large payload to every event and estimate when a limit would be hit. For each, write the detection signal you would put on a dashboard."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page 'History hygiene' standard for a customer team: payload size limits and where large data goes, encryption of payloads, retention period and export policy, when to continue-as-new, which metrics to alert on (history length, schedule-to-start, failed workflow tasks), and the replay-test step in CI."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Where is a workflow's state stored in Temporal?",
        "answer": "In its event history, an append-only log in the service's database. There is no snapshot of variables; state is rebuilt by replaying workflow code against the history, with recorded results returned for each already-completed operation."
      },
      {
        "question": "Does replay rerun activities?",
        "answer": "No. During replay each activity call is resolved from its recorded result event, so no side effect happens. Only workflow code reruns, in memory. Activities run only when the code reaches a point past the end of the history."
      },
      {
        "question": "What is continue-as-new and when do you use it?",
        "answer": "It closes the current run and starts a new run of the same workflow ID with fresh history and a small carried-over state. Use it for loops, long-lived entity workflows and anything approaching thousands of events, to keep replay cheap and stay under server limits."
      },
      {
        "question": "A workflow that has run for months is slow to resume after a worker restart. Why, and what do you change?",
        "answer": "Its history is long, so a cache miss forces a replay of every event. Add continue-as-new at a bounded size, move per-item work to child workflows or batched activities, shrink payloads, and watch history length as a metric. Sticky caching hides the issue until restarts happen."
      },
      {
        "question": "How do you protect sensitive data stored in workflow payloads?",
        "answer": "Use a data converter with a payload codec that encrypts on the worker so the service stores only ciphertext, keep keys in your own KMS, and avoid putting secrets in workflow IDs, search attributes or memo fields, which are not covered the same way. Also minimise what flows through payloads in the first place."
      },
      {
        "question": "What happens to in-flight workflows if you deploy incompatible workflow code?",
        "answer": "Their replays hit non-determinism errors, so the workflow tasks fail and are retried until the code is fixed. The executions are stuck rather than lost. Recover by redeploying compatible code or adding a patch, and prevent it with CI replay tests against recorded histories."
      },
      {
        "question": "How is a Temporal query different from reading a database row?",
        "answer": "A query runs read-only code against the workflow's rebuilt in-memory state and returns a value; it is not recorded in history and needs a worker. A database row is separately stored data that you must keep in sync. For cross-execution listings, use search attributes, not queries."
      },
      {
        "question": "What would you put in the handover documentation about persistence?",
        "answer": "Retention period and how to export audit data, payload size and encryption rules, the continue-as-new policy for each long-lived workflow, how to read and replay a history, how to handle a stuck non-deterministic workflow, and the metrics and thresholds that alert before history limits are reached."
      }
    ],
    "relatedTopics": [
      "temporal-fundamentals",
      "workflow-definitions",
      "durable-execution"
    ],
    "keywords": [
      "event history",
      "replay",
      "continue-as-new",
      "event sourcing",
      "payload",
      "retention",
      "history limit"
    ]
  },
  {
    "id": "workflow-retries",
    "title": "Workflow retries",
    "level": "advanced",
    "description": "Phase 12 (Distributed AI workflows): automatic retry with backoff when a step fails, and how to keep retries safe, bounded and honest.",
    "explanation": "A **retry** runs a failed step again. A **retry policy** is the rulebook: how long to wait before the first retry (**initial interval**), how fast waits grow (**backoff coefficient**: 2 means each wait doubles), the longest single wait (**maximum interval**), how many tries in total (**maximum attempts**), and which errors must never be retried (**non-retryable errors**). In a durable workflow engine such as Temporal the policy lives in the engine, not in your code, so a retry survives a worker crash and a deploy.\n\nWhy this matters for AI work: LLM calls, embeddings, OCR and customer APIs fail in short bursts all the time (HTTP 429 rate limits, 503, dropped connections, a model provider having a bad minute). Most of these pass if you simply wait. A policy turns 'page a human at 3am' into 'it fixed itself at attempt 3'.\n\nThe key judgement is **which failures are retryable**:\n- **Transient** (retry): timeouts, connection resets, 429, 502/503/504, a lock held by someone else.\n- **Permanent** (do not retry): 400-style validation errors, 401/403 with a bad credential, 'card declined', a schema the model can never satisfy. Retrying these burns money and delays the real error reaching a human.\n- **Ambiguous** (retry only if safe): a timeout where the server may have done the work anyway. This is where idempotency decides everything.\n\nThree details a senior knows. First, **backoff** exists because retrying instantly hammers a service that is already struggling. Second, **jitter** (adding randomness to each wait) stops a thousand failed workflows from all retrying in the same second and knocking the service over again (a **thundering herd**). Third, honour server hints: a 429 often carries a Retry-After header, and a good policy lets that value override the computed wait. How an activity passes such a hint varies by SDK, so check yours.\n\nDefaults differ per layer, and engineers get bitten by them. In Temporal, activities commonly retry by default with an unlimited number of attempts and exponential backoff, while workflows themselves do not retry unless you ask. So 'it never gives up' is the default behaviour for activities, and your timeouts are what bound it. Check the defaults for the engine and version you actually use.\n\n**Retries are only safe when the step is idempotent**: running it twice has the same effect as once. A retry after a timeout can repeat a charge, resend an email or create a second ticket. The fix is an **idempotency key** (a stable id for the logical operation, such as the order id, passed to the downstream API so it can deduplicate) or a check-then-act step. See the idempotent-workers topic.\n\nRetry at one layer only. If the HTTP client retries 3 times, the activity retries 5 times and the workflow retries the activity 3 times, one bad call becomes 45 calls. Pick the layer that has the information (usually the engine, because it can persist the attempt count) and turn the others off or keep them to a tiny count.\n\n**What actually goes wrong in production**\n1. **Retry storm.** A provider has an outage; every workflow retries with the same schedule and the recovering service is flattened again. Fix: exponential backoff plus jitter, a maximum interval, and a circuit breaker or concurrency limit on the worker for that dependency.\n2. **Duplicate side effects.** The payment succeeded but the response was lost, so the retry charged again. Fix: idempotency key per logical operation, never per attempt (the second example shows the difference).\n3. **Retrying the unfixable.** A malformed request is retried 10 times over 20 minutes before anyone sees it. Fix: classify errors, mark validation and auth failures non-retryable, and fail fast with a clear message.\n4. **Silent infinite retry.** An unlimited policy plus no overall deadline means a workflow spins for days against a dead dependency, consuming quota. Fix: a maximum attempts or a schedule-to-close timeout, an alert on attempt count, and a path to a dead-letter queue or human review.\n5. **Retry multiplication and cost.** Nested retry layers, or a retried LLM call that costs money each time. Fix: one retry layer, a budget on attempts for paid calls, and logging of attempt numbers so cost is visible.",
    "analogy": "If a shop is closed, you come back a bit later, then later again, not every second. And if the sign says 'permanently closed', you stop coming back at all.",
    "examples": [
      {
        "title": "A retry policy engine with a virtual clock (runnable simulation)",
        "code": "function runWithRetry(policy, attempt) {\n  let wait = policy.initialMs;\n  let elapsedMs = 0;\n  for (let n = 1; n <= policy.maxAttempts; n++) {\n    try {\n      return { ok: true, value: attempt(n), attempts: n, elapsedMs };\n    } catch (error) {\n      if (policy.nonRetryable.includes(error.type)) {\n        return { ok: false, error: error.type, attempts: n, reason: \"non-retryable\" };\n      }\n      if (n === policy.maxAttempts) {\n        return { ok: false, error: error.type, attempts: n, reason: \"attempts exhausted\" };\n      }\n      console.log(\"attempt \" + n + \" failed (\" + error.type + \"), waiting \" + wait + \"ms\");\n      elapsedMs += wait;\n      wait = Math.min(wait * policy.backoff, policy.maxIntervalMs);\n    }\n  }\n}\n\nconst fail = (type) => Object.assign(new Error(type), { type });\nconst policy = { initialMs: 1000, backoff: 2, maxIntervalMs: 5000, maxAttempts: 5, nonRetryable: [\"InvalidInput\"] };\n\nconsole.log(runWithRetry(policy, (n) => { if (n < 4) throw fail(\"RateLimited\"); return \"done\"; }));\nconsole.log(runWithRetry(policy, () => { throw fail(\"InvalidInput\"); }));\nconsole.log(runWithRetry(policy, () => { throw fail(\"Unavailable\"); }));",
        "explanation": "This is a dependency-free simulation that models the retry-policy concept; it is not Temporal. It never really sleeps, it just adds up the waits so you can see the schedule. Run it with node: the first call succeeds on attempt 4 after waiting 1s, 2s and 4s; the second stops at once because InvalidInput is non-retryable; the third hits the 5s ceiling and then gives up after 5 attempts.",
        "walkthrough": [
          {
            "code": "let wait = policy.initialMs;\nlet elapsedMs = 0;",
            "explanation": "wait is the delay before the next retry; elapsedMs is the total virtual time spent waiting."
          },
          {
            "code": "return { ok: true, value: attempt(n), attempts: n, elapsedMs };",
            "explanation": "Run the step. If it does not throw, we are done and report how many tries it took."
          },
          {
            "code": "if (policy.nonRetryable.includes(error.type)) {\n  return { ok: false, ... reason: \"non-retryable\" };\n}",
            "explanation": "Permanent errors stop immediately. No more attempts, no waiting."
          },
          {
            "code": "if (n === policy.maxAttempts) {\n  return { ok: false, ... reason: \"attempts exhausted\" };\n}",
            "explanation": "Retries are bounded. After the last attempt the error is handed back to the caller instead of looping forever."
          },
          {
            "code": "wait = Math.min(wait * policy.backoff, policy.maxIntervalMs);",
            "explanation": "Exponential backoff with a ceiling: 1s, 2s, 4s, then capped at 5s."
          }
        ]
      },
      {
        "title": "Failure case: a retry that charges twice, and the idempotency fix (runnable simulation)",
        "code": "const charges = new Map();\n\nfunction paymentApi(key, amount, dropResponse) {\n  if (!charges.has(key)) charges.set(key, amount);\n  if (dropResponse) throw new Error(\"connection reset before response\");\n  return { chargeId: key, amount: charges.get(key) };\n}\n\nfunction chargeWithRetry(orderId, amount, useStableKey) {\n  let lastError;\n  for (let n = 1; n <= 3; n++) {\n    const key = useStableKey ? \"order-\" + orderId : \"order-\" + orderId + \"-try-\" + n;\n    try {\n      return paymentApi(key, amount, n === 1);\n    } catch (error) {\n      lastError = error;\n    }\n  }\n  throw lastError;\n}\n\nchargeWithRetry(1, 50, false);\nconsole.log(\"fresh key per attempt:\", charges.size, \"charges for one order\");\ncharges.clear();\nchargeWithRetry(2, 50, true);\nconsole.log(\"stable key per order:\", charges.size, \"charge for one order\");",
        "explanation": "A fake payment API records the charge and then drops the response on the first call, which is exactly what a timeout looks like to the caller. With a fresh key per attempt the retry creates a second charge. With one stable key per order the API recognises the repeat and returns the original charge. Real payment providers offer idempotency keys for this reason; the fake here models the concept only."
      },
      {
        "title": "Retry policy in a Temporal TypeScript workflow (sketch, not run)",
        "language": "typescript",
        "code": "const { chargeCard } = proxyActivities<typeof activities>({\n  startToCloseTimeout: \"30 seconds\",\n  retry: {\n    initialInterval: \"1 second\",\n    backoffCoefficient: 2,\n    maximumInterval: \"1 minute\",\n    maximumAttempts: 6,\n    nonRetryableErrorTypes: [\"CardDeclinedError\"],\n  },\n});\n\nexport async function checkout(orderId: string): Promise<void> {\n  await chargeCard(orderId);\n}\n\nexport async function chargeCardActivity(orderId: string): Promise<void> {\n  const response = await callPaymentApi(orderId);\n  if (response.declined) {\n    throw ApplicationFailure.nonRetryable(\"Card declined\", \"CardDeclinedError\");\n  }\n}",
        "explanation": "A sketch of the commonly documented SDK shape; it was not executed here because no Temporal server or SDK is available, and imports are omitted. The policy lives in the activity options, so the engine persists attempt counts. Throwing a non-retryable ApplicationFailure from the activity stops retries for errors you can classify only at runtime. Verify option names against the SDK version you install."
      }
    ],
    "howItWorks": "1. The workflow asks the engine to run an activity (a step that does real work, such as an API call). The engine records the request and hands it to a worker.\n2. The worker runs the code. If it throws, the worker reports the failure to the engine.\n3. The engine checks the error against the policy: is its type in the non-retryable list? Is there an attempt left? Has the overall timeout elapsed?\n4. If a retry is allowed, the engine computes the next delay (initial interval times coefficient to the power of attempts so far, capped at the maximum interval), stores a durable timer and sleeps. No worker is held while it waits.\n5. When the timer fires the activity is dispatched again, possibly to a different worker. If attempts or time run out, the final error is delivered to the workflow, which can catch it, compensate (see the saga pattern) or fail.\n\nBecause the retry state is stored by the engine, a worker restart in the middle of a backoff does not reset the count. This is the main advantage over a retry loop inside your own function, which forgets everything when the process dies.",
    "diagram": "workflow ---> activity attempt 1 ---> FAIL (503)\n                   |\n        engine: retryable? attempts left?\n                   | yes\n              durable timer 1s\n                   v\n             activity attempt 2 ---> FAIL (503)\n                   |\n              durable timer 2s (+ jitter)\n                   v\n             activity attempt 3 ---> OK\n                   |\n workflow continues with the result\n\n at any point:\n  non-retryable error  --> error goes to workflow now\n  attempts / time out  --> error goes to workflow",
    "whyItExists": "Distributed systems fail partially and briefly all the time, and most failures pass if you wait. Without a policy, every team writes its own loop, forgets the cap, forgets the jitter and loses the attempt count on restart. Putting the policy in the engine makes recovery uniform, bounded and visible. The alternative, failing on first error and paging a human, does not scale past a handful of workflows.",
    "whenToUse": "Use retries for calls over a network to something that can recover: LLM and embedding APIs, third-party REST APIs, database connections, object storage. Use them on idempotent steps, or on steps you have made idempotent with a key. Use a generous policy for slow background work and a tight one for work a user is waiting on. Pair every policy with a timeout so 'retry' never means 'forever'.",
    "whenNotToUse": "Do not retry validation errors, authorization failures or business rejections: they will fail identically and hide the real problem. Do not retry non-idempotent side effects (charges, emails, irreversible deletes) unless you have a deduplication mechanism. Do not stack retries in the client, the activity and the workflow. When a user needs an answer in two seconds, retrying for a minute is the wrong tool: fail fast, show a message and let them retry or switch to a fallback.",
    "commonMistakes": [
      "Retrying every error the same way. A 400 or a 'card declined' is retried several times and the user waits for a failure that was certain.",
      "Using a fresh idempotency key per attempt (for example a random uuid generated inside the retried function) so the key never deduplicates anything.",
      "Backoff without jitter, so a fleet of failed workflows retries in lockstep and re-crashes the dependency.",
      "Unlimited attempts with no overall timeout, so a permanently broken dependency keeps a workflow alive and spending for days.",
      "Retries at three layers (HTTP client, activity, workflow) multiplying one failure into dozens of calls and a surprise bill.",
      "Ignoring Retry-After and rate-limit headers, so the policy retries again before the provider said it would accept traffic.",
      "Not logging or exposing the attempt number, so an on-call engineer cannot tell a healthy 'attempt 2' from a stuck 'attempt 40'."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Understand it: for each error, say retry or not, and why: HTTP 429, HTTP 400 with a JSON schema complaint, connection reset, 401 expired API key, 'card declined', a timeout on a payment call. Then draw the wait schedule for initial 1s, coefficient 2, maximum 30s, 6 attempts."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement it: extend the runnable retry engine with jitter (a random fraction of each wait, injectable so tests are deterministic), a Retry-After override carried on the error, and a total-time budget that stops retries early. Write assertions for the schedule."
      },
      {
        "difficulty": "Medium",
        "prompt": "Apply it in a project: build a mini document-processing pipeline (extract text, call a fake LLM, save result) where the fake LLM fails 40 percent of the time with 429 and 5 percent with a permanent error. Wrap each step with your policy, use a stable idempotency key for the save step, and report attempts per document."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: make the downstream succeed-then-drop-the-response, run 1,000 workflows with no jitter against a service that can handle 50 requests a second, and add a nested retry layer. Measure duplicate side effects, peak request rate and total calls, then fix each with a key, jitter and a single retry layer."
      },
      {
        "difficulty": "Hard",
        "prompt": "Document it: write a one-page retry runbook for a customer. It must list each dependency with its retryable and non-retryable errors, the policy values and why, the idempotency key for each side effect, the alert thresholds (attempt count, retry rate), and what an on-call engineer does when attempts are exhausted."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is exponential backoff and why add jitter?",
        "answer": "Backoff makes each wait longer than the last so a struggling service gets room to recover. Jitter randomises the wait so many clients do not retry at the same instant and cause a synchronized wave of traffic. Together they spread load; backoff alone still lets clients that failed together retry together."
      },
      {
        "question": "Which errors would you mark non-retryable, and how do you decide?",
        "answer": "Errors that will fail the same way next time: validation failures, auth failures, business rejections such as a declined card, unsupported input. I decide by asking whether waiting could change the outcome. If the answer is no, retrying only delays the real error and costs money, so I fail fast and surface a clear message."
      },
      {
        "question": "A payment call timed out. Is it safe to retry?",
        "answer": "Only if the operation is idempotent. A timeout does not tell you whether the server did the work. I send a stable idempotency key tied to the order, so a repeat returns the original result, or I query the payment state before retrying. Without one of those, retrying risks a double charge."
      },
      {
        "question": "Your workflow engine retries activities forever by default. What do you do?",
        "answer": "I add bounds deliberately: a maximum attempts or a schedule-to-close timeout, plus an alert on high attempt counts. The right bound depends on the business: a nightly batch can retry for hours, a checkout cannot. Then I make sure exhaustion leads somewhere, such as compensation, a dead-letter queue or a human task."
      },
      {
        "question": "An LLM provider is down for 20 minutes and your workers hammer it after it comes back. What happened and what would you change?",
        "answer": "Likely a retry storm: many workflows share the same backoff schedule and retry together. I would add jitter, a maximum interval, and a concurrency or rate limit per provider on the workers, and consider a circuit breaker that pauses calls after repeated failures. I would also check for retries stacked across layers."
      },
      {
        "question": "Where should retries live: HTTP client, activity code or workflow engine?",
        "answer": "Usually the engine, because it persists attempt state across crashes and gives visibility in one place. Client-level retries are fine for one or two quick tries on connection blips, but then keep the engine count small or you multiply attempts. The rule is one authoritative layer and the others minimal or off."
      },
      {
        "question": "How do you decide the number of attempts and the maximum interval for an LLM call?",
        "answer": "From the failure pattern and the cost of waiting. Rate limits clear in seconds to a minute, so a handful of attempts with a cap around a minute covers most blips. Beyond that it is likely an outage, so I stop, alert and move to a fallback or queue. I also account for per-attempt cost, since each retry of a paid call is a charge."
      },
      {
        "question": "What does it mean for a step to be idempotent, and how do you test it?",
        "answer": "Running it any number of times has the same effect as running it once. I test by invoking the step twice, and by simulating a success with a lost response, then asserting there is one charge, one email, one row. The test should fail if the idempotency key is generated per attempt instead of per operation."
      }
    ],
    "relatedTopics": [
      "durable-execution",
      "temporal-fundamentals",
      "idempotent-workers",
      "dead-letter-queues",
      "timeouts"
    ],
    "keywords": [
      "retry policy",
      "exponential backoff",
      "jitter",
      "non-retryable errors",
      "idempotency key",
      "thundering herd",
      "maximum attempts"
    ]
  },
  {
    "id": "timeouts",
    "title": "Timeouts",
    "level": "advanced",
    "description": "Phase 12 (Distributed AI workflows): the different time limits on a step and a workflow, and how they combine with retries and deadlines.",
    "explanation": "A **timeout** is a limit on how long you will wait for something. Without one, a hung connection, a model that never answers or a worker that died holds your workflow forever, and nothing looks broken because nothing failed: it is just silent. A timeout converts 'hang' into 'error', and an error is something a retry policy or a human can act on.\n\nOne number is not enough, because 'too long' means different things. A workflow engine such as Temporal commonly separates these for an activity (a step that does real work):\n- **Start-to-close**: the longest one attempt may run once a worker has picked it up. This is the one you almost always set.\n- **Schedule-to-start**: the longest the task may sit in the queue before a worker starts it. It catches 'no workers are running' or 'workers are overloaded'.\n- **Schedule-to-close**: the longest the whole activity may take from first scheduling to final completion, including every retry and every backoff wait.\n- **Heartbeat**: the longest gap allowed between 'I am still alive' signals from a running attempt. It detects a dead worker long before start-to-close would.\n\nWorkflows have their own limits (commonly workflow execution timeout across retries and continue-as-new, workflow run timeout for one run, and a workflow task timeout for the short decision step). In practice you rarely set the last one, and you set an execution timeout only when the business has a hard deadline. Names and defaults vary by engine, so check yours.\n\nHow timeouts interact with retries is the most important part. A start-to-close timeout makes one attempt fail; the retry policy then decides whether to try again; schedule-to-close caps the total. Set start-to-close to the longest a healthy attempt could plausibly take, not the average. Set schedule-to-close to the longest the business can wait. If you set only start-to-close with unlimited retries, the activity can run for days.\n\nThe same idea applies outside an engine as a **deadline**: an absolute point in time by which the whole request must finish. Pass the deadline down every call (gRPC does this natively; HTTP stacks usually need you to pass it) and give each downstream call only the **remaining** budget. Otherwise a 10-second user request can trigger a 30-second inner call that nobody is waiting for any more, wasting money on LLM tokens for an answer that will be discarded.\n\nChoosing values: measure the real latency distribution (p50, p95, p99) of the dependency, set the attempt timeout a little above p99 for fast calls, and be much more generous for genuinely long tasks while adding heartbeats so a hang is still detected quickly. LLM calls are a special case: time to first token is short but a long generation can legitimately take a minute or more, and streaming calls often need an idle timeout (no tokens for N seconds) rather than a total-time timeout.\n\nA timeout does **not** stop the work on the other side. The attempt is declared failed, but a request that was already sent may still complete. This is why timeouts and idempotency go together: after a timeout, the outcome is unknown.\n\n**What actually goes wrong in production**\n1. **Timeout shorter than real work.** Start-to-close is 30s, a big document takes 45s, every attempt times out, the retries multiply the load and nothing ever completes. Fix: base values on measured p99, make the work resumable via heartbeat details, or split the document into chunks.\n2. **No heartbeat on long tasks.** A worker is killed mid-task and the engine only notices at start-to-close, 30 minutes later. Fix: heartbeat regularly and set a heartbeat timeout of a few multiples of the interval.\n3. **Unbounded total time.** Retries plus backoff silently run for hours past the point where the user gave up. Fix: set schedule-to-close or an absolute deadline tied to the business need.\n4. **Queue starvation looks like slowness.** Workers are down, tasks wait in the queue, and users see 'processing' forever. Fix: a schedule-to-start timeout and an alert on queue age, not just execution time.\n5. **Orphan work after the caller gave up.** The timeout fired but the downstream call still ran and charged you, or created a record. Fix: idempotency keys, cancellation propagation, and passing the remaining deadline downstream.",
    "analogy": "A kitchen timer: if the pasta is not done when it rings, you check what went wrong. A separate timer for 'nobody has started cooking yet' and another for 'the whole dinner must be on the table by 7' keep different problems from hiding behind each other.",
    "examples": [
      {
        "title": "Deadline propagation across retries (runnable simulation)",
        "code": "let clock = 0;\n\nfunction attemptWithDeadline(deadlineAt, attemptTimeoutMs, durationMs) {\n  const budget = Math.min(attemptTimeoutMs, deadlineAt - clock);\n  if (budget <= 0) return \"deadline-exceeded\";\n  if (durationMs > budget) {\n    clock += budget;\n    return \"timeout\";\n  }\n  clock += durationMs;\n  return \"ok\";\n}\n\nfunction runStep(name, totalMs, attemptMs, durations) {\n  clock = 0;\n  for (let i = 0; i < durations.length; i++) {\n    const status = attemptWithDeadline(totalMs, attemptMs, durations[i]);\n    console.log(name, \"attempt \" + (i + 1), status, \"clock=\" + clock + \"ms\");\n    if (status === \"ok\" || status === \"deadline-exceeded\") return;\n  }\n}\n\nrunStep(\"slow-then-fast\", 10000, 3000, [5000, 2000]);\nrunStep(\"always-slow\", 10000, 4000, [9000, 9000, 9000, 9000]);",
        "explanation": "A dependency-free simulation with a virtual clock; it models the idea of a per-attempt timeout bounded by a total deadline, not any real engine. Each attempt gets min(attempt timeout, remaining budget). The first run recovers on the second attempt. The second run times out three times, the third attempt is squeezed to the 2s that remain, and the fourth never starts because the budget is gone.",
        "walkthrough": [
          {
            "code": "const budget = Math.min(attemptTimeoutMs, deadlineAt - clock);",
            "explanation": "The attempt may use its own limit, but never more than the time left in the overall budget."
          },
          {
            "code": "if (budget <= 0) return \"deadline-exceeded\";",
            "explanation": "If nothing is left, do not even start. This is what saves money on work nobody is waiting for."
          },
          {
            "code": "if (durationMs > budget) {\n  clock += budget;\n  return \"timeout\";\n}",
            "explanation": "A slow attempt is cut off at the budget. We pay the budget in time, not the full duration."
          },
          {
            "code": "clock += durationMs;\nreturn \"ok\";",
            "explanation": "A fast enough attempt finishes and advances the clock by its real duration."
          },
          {
            "code": "if (status === \"ok\" || status === \"deadline-exceeded\") return;",
            "explanation": "Stop on success or when the deadline is gone; otherwise the loop retries after a timeout."
          }
        ]
      },
      {
        "title": "Failure case: heartbeat timeout finds a dead worker early (runnable simulation)",
        "code": "function monitor(heartbeatTimeoutMs, beatTimes, endAt) {\n  let lastBeat = 0;\n  for (let t = 0; t <= endAt; t += 1000) {\n    if (beatTimes.includes(t)) lastBeat = t;\n    if (t - lastBeat > heartbeatTimeoutMs) {\n      return \"heartbeat timeout detected at \" + t + \"ms (last beat \" + lastBeat + \"ms)\";\n    }\n  }\n  return \"finished normally\";\n}\n\nconst everySecond = (untilMs) => Array.from({ length: untilMs / 1000 }, (_, i) => (i + 1) * 1000);\n\nconsole.log(\"healthy 50s task:\", monitor(3000, everySecond(50000), 50000));\nconsole.log(\"worker dies at 3s:\", monitor(3000, everySecond(3000), 60000));\nconsole.log(\"same death, only a 60s start-to-close: detected at 60000ms\");",
        "explanation": "A virtual-time model of heartbeats, not a real engine. A healthy 50-second task that beats every second never trips the 3-second heartbeat timeout. A worker that dies at 3 seconds is detected at 7 seconds in this loop (the check runs on whole seconds, so it flags the first second where the gap exceeds 3000ms). Relying only on a 60-second start-to-close would have meant waiting a full minute."
      },
      {
        "title": "Activity timeouts and heartbeating in Temporal TypeScript (sketch, not run)",
        "language": "typescript",
        "code": "const { summariseDocument } = proxyActivities<typeof activities>({\n  scheduleToStartTimeout: \"2 minutes\",\n  startToCloseTimeout: \"90 seconds\",\n  scheduleToCloseTimeout: \"10 minutes\",\n  heartbeatTimeout: \"20 seconds\",\n  retry: { maximumAttempts: 4 },\n});\n\nexport async function summariseActivity(chunks: string[]): Promise<string[]> {\n  const out: string[] = [];\n  for (let i = 0; i < chunks.length; i++) {\n    out.push(await callModel(chunks[i]));\n    Context.current().heartbeat(i);\n  }\n  return out;\n}",
        "explanation": "A sketch using commonly documented option names; it was not executed because no Temporal server is available here, and imports are omitted. It shows all four activity timeouts and a heartbeat after each chunk of work, with the chunk index as progress. Verify names and units against your SDK version before relying on it."
      }
    ],
    "howItWorks": "The engine starts a timer for each limit at a defined moment. Schedule-to-start begins when the task is queued and stops when a worker accepts it. Start-to-close begins at that acceptance and applies per attempt, restarting on every retry. Schedule-to-close begins at first scheduling and keeps running across retries and waits. The heartbeat timer resets each time the worker reports in.\n\nWhen any timer expires the engine records a timeout failure for that attempt (or for the whole activity, for schedule-to-close and schedule-to-start) and hands it to the retry policy. Schedule-to-close and schedule-to-start expiry end the activity; start-to-close and heartbeat expiry can be retried if attempts and time remain. Heartbeats can also carry progress details so a retried attempt can resume where the last one stopped.",
    "diagram": "time ------------------------------------------------------>\n\n|-- schedule-to-start --|\n queued...               picked up by worker\n                        |--- start-to-close (attempt 1) ---|X timeout\n                                     backoff wait\n                                       |--- start-to-close (attempt 2) ---| OK\n|------------------- schedule-to-close ---------------------------|\n\n heartbeat:  .  .  .  .  .  x (gap too long -> attempt failed early)",
    "whyItExists": "Failures in distributed systems are often not errors but silence: a packet lost, a process frozen, a queue nobody is reading. A timeout is the only way to tell silence from slowness. Different timeout kinds exist because the cause matters: nobody picked it up, it is running too long, or it stopped reporting. The alternative, waiting indefinitely, makes outages invisible and resources leak.",
    "whenToUse": "Set a timeout on every call that crosses a process or network boundary, and on every workflow step. Use start-to-close always, schedule-to-close when the business has a total time limit, schedule-to-start when queue health matters, and heartbeats for anything that runs longer than a few tens of seconds. Use deadline propagation for user-facing request chains that fan out to several services or LLM calls.",
    "whenNotToUse": "Do not use a short fixed total timeout for work that legitimately varies a lot, such as large-file processing or long model generations: use heartbeats and progress-based or idle timeouts instead. Do not use timeouts as a substitute for cancellation or for idempotency: a timeout does not stop the remote work. And do not copy one value to every step; an LLM call, a database query and a human approval need very different limits (human waits are usually modelled with a signal and a timer, not an activity timeout).",
    "commonMistakes": [
      "Leaving the timeout at the library default, or unset, so a stuck call waits for the OS-level TCP timeout, which can be minutes or longer.",
      "Setting start-to-close from the average latency instead of p99, so normal slow requests time out and are retried into overload.",
      "Skipping heartbeats on long activities, so a crashed worker is only noticed at the end of a very long start-to-close.",
      "Forgetting schedule-to-close with a generous retry policy, so the total elapsed time is unbounded.",
      "Giving a downstream call a fixed 30s timeout inside a request that has only 3s left, wasting work and money on abandoned requests.",
      "Assuming a timed-out request did nothing. It may have succeeded, so the retry duplicates the effect unless the step is idempotent.",
      "Using one total timeout on a streaming LLM response and cutting off healthy long generations, instead of an idle (no-token) timeout."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Understand it: draw a timeline for one activity with 3 attempts and mark where schedule-to-start, start-to-close, schedule-to-close and a heartbeat timeout apply. For each of these situations say which timeout fires: no workers running, a hung HTTP call, a worker killed at minute 2 of a 20-minute job, retries that keep failing for hours."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement it: write a small deadline helper (create from a total budget, remaining(), child(maxMs) that returns min of the two) and use it in a function that calls three fake services in sequence, each with its own cap. Assert that the third call never receives more than the time left."
      },
      {
        "difficulty": "Medium",
        "prompt": "Apply it in a project: build a mini report generator that makes an LLM call per section with a total deadline of 20 seconds. Log the remaining budget per call, skip optional sections when the budget is short, and return a partial result with a clear note rather than failing outright."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: inject a fake dependency whose latency is occasionally 10x normal, one that hangs forever, and one that succeeds after the caller timed out. Measure total time, wasted work and duplicate effects with and without a deadline and an idempotency key, then tune values from the measured p99."
      },
      {
        "difficulty": "Hard",
        "prompt": "Document it: write a one-page timeout decision record for a customer integration. It must list each dependency with measured p50/p95/p99, the chosen start-to-close, schedule-to-close and heartbeat values with reasoning, who owns changing them, which alerts watch queue age and timeout rate, and what happens to user-visible state when a deadline is hit."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Explain the difference between schedule-to-start, start-to-close and schedule-to-close.",
        "answer": "Schedule-to-start is time spent waiting in the queue for a worker. Start-to-close limits one running attempt. Schedule-to-close limits the whole activity from first scheduling to final result, including retries and backoff. They answer three different questions: is anyone picking it up, is this attempt too slow, and has the business waited long enough."
      },
      {
        "question": "Why do long-running activities need heartbeats?",
        "answer": "Without them the only signal of a dead worker is the start-to-close timeout, which for long work may be many minutes. A heartbeat with a short timeout detects the death in seconds and lets the retry start sooner. Heartbeats can also carry progress so the retry resumes instead of restarting."
      },
      {
        "question": "A request timed out. What do you know about whether the work happened?",
        "answer": "Nothing for certain. The request may never have arrived, may still be running, or may have completed with the response lost. So I design the step to be idempotent, use a key or a status lookup before retrying, and propagate cancellation where I can."
      },
      {
        "question": "How would you choose a timeout for an LLM call?",
        "answer": "Measure latency by prompt size and model, look at p95 and p99, and set the attempt limit above p99 with room for the longest legitimate generation. For streaming I prefer an idle timeout between tokens plus a generous total cap. I also bound the total with a deadline so retries cannot run past what the user will wait."
      },
      {
        "question": "What is deadline propagation and why does it matter?",
        "answer": "It means passing one absolute deadline down the call chain and giving each downstream call only the remaining time. It prevents inner calls from working after the caller has given up and keeps the sum of nested timeouts from exceeding the outer one. It saves cost on abandoned work and gives predictable tail latency."
      },
      {
        "question": "Your activity keeps timing out at 30 seconds and retrying. What do you check?",
        "answer": "First the real duration distribution, to see if 30s is below normal p99. Then whether retries are increasing load and making it worse. Options are raising the limit with a heartbeat, chunking the work into smaller activities, or fixing the slow dependency. I would also cap total time so it does not retry for hours."
      },
      {
        "question": "Users see 'processing' forever but no activity is failing. What could it be?",
        "answer": "Likely queue starvation: no worker is polling, or workers are overloaded, so the task never starts and no execution timeout fires. A schedule-to-start timeout and an alert on task queue age expose it. I would also check worker deployment, task queue names and concurrency limits."
      },
      {
        "question": "How are human approvals different from activity timeouts?",
        "answer": "A human step can legitimately take hours or days, so you do not model it as an activity with a start-to-close. You wait on a signal with a timer, for example wait up to 48 hours, and then escalate or expire. That keeps the wait durable and cheap, and the timeout becomes a business rule, not a failure."
      }
    ],
    "relatedTopics": [
      "workflow-retries",
      "durable-execution",
      "temporal-fundamentals",
      "signals-and-queries",
      "workflow-monitoring"
    ],
    "keywords": [
      "start-to-close",
      "schedule-to-close",
      "schedule-to-start",
      "heartbeat timeout",
      "deadline propagation",
      "idle timeout",
      "p99 latency"
    ]
  },
  {
    "id": "signals-and-queries",
    "title": "Signals and queries",
    "level": "advanced",
    "description": "Phase 12 (Distributed AI workflows): talk to a running workflow: send it data with signals, read its state with queries, and when to use updates.",
    "explanation": "A long-running workflow (an AI review pipeline, an onboarding flow, an agent waiting on a person) is a program that may run for hours or weeks. Outside code needs to talk to it while it runs. Durable-workflow engines such as Temporal give you three ways in, and choosing the right one is the skill.\n\n- **Signal**: an asynchronous, fire-and-forget message **into** a running workflow. The sender gets an acknowledgement that the engine recorded it, not a result. The workflow reacts in a handler, typically by setting a variable that a waiting line of code is watching. Use it for 'the reviewer approved', 'the customer uploaded the missing file', 'new instructions'.\n- **Query**: a synchronous, **read-only** request for the workflow's current state: 'which step are you on?', 'what is the draft so far?'. It returns a value and must not change anything, start activities or wait.\n- **Update**: a synchronous request that **changes** state and returns a result, with optional validation before it is accepted. Commonly the right tool when the caller needs to know the outcome ('add this line item and tell me the new total'). Availability and exact API vary by engine and version.\n\nWhy signals are durable: the engine appends each signal to the workflow's event history. If the worker crashes, the workflow is rebuilt by replaying that history, and the signal is delivered at the same point again. So a signal is not lost, but it also means **handlers must be deterministic**: no random numbers, no wall-clock reads, no network calls inside a handler. Do real work in activities.\n\nThe standard pattern for human-in-the-loop AI is: the workflow runs the model step, stores the draft, then **waits on a condition** such as 'approved or rejected is set', optionally with a timeout. An external service (a Slack bot, a review web page) sends the signal. There is no polling loop and no worker is held while waiting. Pair it with a query so the UI can show the draft and current status.\n\nDelivery semantics a senior must keep in mind:\n- A signal can arrive **before** the workflow reaches the line that waits for it; the handler must record it in state so it is not missed.\n- The same signal can be sent twice (client retries). Handlers should be idempotent or deduplicate with an id.\n- Signals are ordered per workflow, but two senders racing have no agreed order. If order matters, include a version or a sequence number.\n- A signal to a workflow that has already completed fails, because there is nothing to deliver to. Callers must handle that.\n- Sending a signal to a workflow that may not exist yet is commonly solved with a 'signal with start' operation that starts the workflow if needed.\n\nQueries run against the in-memory state rebuilt by replay, so they work even for a workflow that is waiting. They should be fast and must be pure reads: a query that mutates state, or one that depends on something non-deterministic, produces confusing behaviour. Do not use queries as a firehose: each one costs the worker some compute, and a dashboard polling thousands of workflows every second adds up. For fleet-wide views, publish status to a database or use the engine's visibility search attributes.\n\n**What actually goes wrong in production**\n1. **Signal lost to a race.** The approval arrives before the workflow starts waiting, and the handler discards it. Fix: handlers write to state; the wait reads state, never an event.\n2. **Duplicate signals.** A client retries after a timeout and the approval is applied twice (two refunds). Fix: carry an id, remember seen ids, make the action idempotent.\n3. **Signal to a finished workflow.** A reviewer clicks approve after the 24-hour timeout already expired the task. Fix: handle the not-running error, show a clear message, and design a late-arrival path.\n4. **Mutating query or non-deterministic handler.** Someone updates state or reads the clock in a handler, and replay diverges after a deploy. Fix: keep handlers tiny and deterministic, test with the engine's replay tooling, and use updates when you need a changing, returning call.\n5. **Unbounded history from chatty signals.** Every sensor reading is a signal and the history grows until the workflow is slow. Fix: batch signals, or restart the workflow with fresh history (continue-as-new) after N events, carrying state forward.",
    "analogy": "A signal is a note slid under the door of a worker who is busy: they read it when they get to it. A query is peeking through the window to see how far along they are, without disturbing them. An update is knocking and waiting for them to answer.",
    "examples": [
      {
        "title": "A signal inbox with duplicate and late handling (runnable simulation)",
        "code": "class ApprovalWorkflow {\n  constructor() {\n    this.state = \"waiting\";\n    this.seen = new Set();\n    this.inbox = [];\n  }\n  signal(id, name) {\n    if (this.state === \"done\") throw new Error(\"workflow already completed\");\n    if (this.seen.has(id)) return \"duplicate \" + id + \" ignored\";\n    this.seen.add(id);\n    this.inbox.push(name);\n    return \"queued \" + name;\n  }\n  query() {\n    return { state: this.state, pending: this.inbox.length };\n  }\n  step() {\n    const name = this.inbox.shift();\n    if (name === \"approve\" && this.state === \"waiting\") this.state = \"approved\";\n    else if (name === \"reject\" && this.state === \"waiting\") this.state = \"rejected\";\n    else if (name === \"finish\" && this.state !== \"waiting\") this.state = \"done\";\n  }\n}\n\nconst wf = new ApprovalWorkflow();\nconsole.log(wf.signal(\"s1\", \"approve\"));\nconsole.log(wf.signal(\"s1\", \"approve\"));\nconsole.log(wf.signal(\"s2\", \"reject\"));\nconsole.log(wf.query());\nwf.step();\nwf.step();\nconsole.log(wf.query());\nwf.signal(\"s3\", \"finish\");\nwf.step();\nconsole.log(wf.query());\ntry {\n  wf.signal(\"s4\", \"approve\");\n} catch (error) {\n  console.log(\"late signal rejected:\", error.message);\n}",
        "explanation": "A dependency-free simulation that models the signal and query concept; it is not Temporal. The workflow keeps an inbox so nothing is lost if a signal arrives before it is ready, ignores a repeated signal id, answers queries without changing state, and rejects a signal after completion. Run it with node: you will see the duplicate ignored, the state move to approved (the later reject is ignored because the decision was already made), and the late signal refused.",
        "walkthrough": [
          {
            "code": "if (this.state === \"done\") throw new Error(\"workflow already completed\");",
            "explanation": "Signals to a finished workflow cannot be delivered. The sender must handle this error."
          },
          {
            "code": "if (this.seen.has(id)) return \"duplicate \" + id + \" ignored\";",
            "explanation": "A repeated id is dropped so a client retry cannot apply the same approval twice."
          },
          {
            "code": "this.seen.add(id);\nthis.inbox.push(name);",
            "explanation": "Accept the signal by recording it in state. Nothing is lost even if the workflow is busy."
          },
          {
            "code": "query() {\n  return { state: this.state, pending: this.inbox.length };\n}",
            "explanation": "A query only reads. It returns a snapshot and changes nothing."
          },
          {
            "code": "if (name === \"approve\" && this.state === \"waiting\") this.state = \"approved\";",
            "explanation": "The workflow processes the inbox in order and only moves state when the transition is valid, so the later reject does nothing."
          }
        ]
      },
      {
        "title": "Failure case: a query that tries to change state (runnable simulation)",
        "code": "\"use strict\";\n\nfunction deepFreeze(value) {\n  Object.values(value).forEach((child) => {\n    if (typeof child === \"object\" && child !== null) deepFreeze(child);\n  });\n  return Object.freeze(value);\n}\n\nfunction runQuery(state, handler) {\n  try {\n    return { ok: true, value: handler(deepFreeze(JSON.parse(JSON.stringify(state)))) };\n  } catch (error) {\n    return { ok: false, error: error.constructor.name + \": query tried to change state\" };\n  }\n}\n\nconst state = { step: \"embedding\", done: [\"fetch\"], retries: { embed: 2 } };\n\nconsole.log(runQuery(state, (s) => s.step + \" after \" + s.done.join(\",\")));\nconsole.log(runQuery(state, (s) => { s.retries.embed += 1; return s.retries.embed; }));\nconsole.log(runQuery(state, (s) => s.done.push(\"embed\")));\nconsole.log(\"real state untouched:\", JSON.stringify(state));",
        "explanation": "This models the rule that queries are read-only by running each handler on a deep-frozen copy of the state; it is a teaching device, not how an engine enforces it (engines commonly rely on convention and replay checks). The pure read succeeds. The two mutating handlers fail with a TypeError because the copy is frozen, and the real state is unchanged. The file starts with use strict so writes to frozen objects throw instead of being ignored."
      },
      {
        "title": "Approval signal, status query and timeout in Temporal TypeScript (sketch, not run)",
        "language": "typescript",
        "code": "const approve = defineSignal<[string]>(\"approve\");\nconst getStatus = defineQuery<string>(\"status\");\n\nexport async function reviewFlow(): Promise<string> {\n  let status = \"waiting\";\n  let reviewer: string | undefined;\n  setHandler(approve, (name) => { reviewer = name; });\n  setHandler(getStatus, () => status);\n  const decided = await condition(() => reviewer !== undefined, \"24 hours\");\n  status = decided ? \"approved by \" + reviewer : \"timed out\";\n  return status;\n}\n\nconst handle = client.workflow.getHandle(\"review-42\");\nawait handle.signal(approve, \"dana\");\nconsole.log(await handle.query(getStatus));",
        "explanation": "A sketch using commonly documented names; it was not executed because no Temporal server is available here, and imports are omitted. The workflow waits for the signal for up to 24 hours using a condition with a timeout, and the second half shows a client signalling and querying by workflow id. Updates exist alongside these in newer SDK versions; use prose docs for your version rather than copying this blindly."
      }
    ],
    "howItWorks": "1. A client calls the engine's API with the workflow id and the signal name plus payload. The engine appends a signal event to that workflow's history and acknowledges.\n2. The engine schedules a workflow task. A worker loads the workflow, replays the history to rebuild its state, and delivers the signal to the registered handler, which updates variables.\n3. Any code waiting on a condition re-checks it; if now true, the workflow proceeds (for example to run the next activity).\n4. For a query, the engine asks a worker to load the workflow (from cache or by replay), run the query handler against current state and return the value. Nothing is appended to history.\n5. An update is like a signal that is validated, recorded, handled and answered with a result to the caller.\n\nBecause replay reruns your handler code, anything non-deterministic in a handler can make the replayed run differ from the original and fail the workflow. That is the root of the 'keep handlers tiny' advice.",
    "diagram": "  Reviewer UI              Engine                 Workflow (worker)\n      |  signal(approve)      |                          |\n      |---------------------->| append to history        |\n      |  ack                  |------------------------->|\n      |<----------------------|  handler sets approved   |\n      |                       |                          | condition true\n      |  query(status)        |                          | -> run next step\n      |---------------------->|  run query handler       |\n      |  \"waiting\" | \"done\"   |<-------------------------|\n      |<----------------------|  (history unchanged)     |",
    "whyItExists": "Real processes need outside input after they start: a human decision, a webhook, a cancel request. Without signals you poll a database in a loop, which wastes resources and races, or you split the process into many separate jobs and lose its single story. Queries exist because you also need visibility into a process that is deliberately asleep. Together they make a long process behave like an addressable object.",
    "whenToUse": "Use signals for external events that influence a running workflow: human approvals, document uploads, cancellation requests, payment webhooks. Use queries for UI status, debugging and showing partial results of a single workflow. Use updates when the caller needs a validated change and its result, such as 'apply this edit and return the new draft'. Always pair a wait with a timeout and a plan for what happens when none arrives.",
    "whenNotToUse": "Do not use signals as a general message bus or for high-rate streams: each one is a history event and a replay cost, so use a queue or database and let the workflow pull batches. Do not use queries for fleet-wide dashboards or for anything that must change state. Do not put business logic that calls external systems inside a handler: set a flag and do the work in the workflow body or an activity. If the interaction is a simple request-response with an already-running service, a plain API call is simpler.",
    "commonMistakes": [
      "Doing the real work (an API call, a database write) inside a signal handler instead of setting state and acting in the workflow body or an activity.",
      "Waiting for a signal with an event-style 'next signal' pattern, so a signal that arrives early is missed. Store it in state and wait on state.",
      "Not deduplicating signals, so a client retry applies an approval or refund twice.",
      "Writing a query handler that mutates state or reads the clock or random numbers, which breaks the read-only and determinism rules.",
      "Having no timeout on the wait, so a missing human response leaves the workflow open forever.",
      "Ignoring the error from signalling a completed or non-existent workflow, so the user clicks approve and nothing visible happens.",
      "Sending thousands of small signals per workflow until the history becomes huge, instead of batching or using continue-as-new."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Understand it: classify each as signal, query or update: 'reviewer approves', 'show current draft', 'add a coupon and tell me the new total', 'customer uploads a file', 'is the job still running', 'cancel this order'. Justify each in one line, then draw the sequence of messages for an approval flow."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement it: extend the runnable signal inbox so signals carry a sequence number, out-of-order signals are held until the earlier ones arrive, and a wait-with-timeout method returns approved, rejected or timed-out using a virtual clock. Add assertions."
      },
      {
        "difficulty": "Medium",
        "prompt": "Apply it in a project: build a mini contract-review flow where a fake LLM drafts a summary, the workflow waits for approve or edit signals from a reviewer, exposes a status query for a simple UI, escalates after a timeout and records who decided. Include a test where the approval arrives before the wait begins."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: send duplicate signals, a signal before the wait starts, a signal after completion, two racing signals (approve and reject) and a mutating query. For each, state the expected behaviour first, then make the simulation prove it and fix whatever does not behave."
      },
      {
        "difficulty": "Hard",
        "prompt": "Document it: write a one-page runbook for an approval workflow integration. It must list each signal and query with its payload and idempotency rule, the timeout and escalation policy, what the caller sees when the workflow has already finished, how to find stuck workflows, and the deploy rules for changing handlers safely."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between a signal and a query?",
        "answer": "A signal is an asynchronous message into a running workflow that can change its behaviour and is recorded in history. A query is a synchronous read of current state that must not change anything and is not recorded. Use a signal to push in an event, a query to look at where the workflow is."
      },
      {
        "question": "When would you use an update instead of a signal?",
        "answer": "When the caller needs to know the outcome or needs the change validated before it is accepted, for example adding an item and getting the new total, or rejecting a malformed request synchronously. A signal only acknowledges receipt. Update support and syntax vary by engine version, so I would confirm it exists before designing around it."
      },
      {
        "question": "A reviewer's approval arrived but the workflow ignored it. What are likely causes?",
        "answer": "A race where the signal came before the workflow reached the waiting code and the handler did not store it in state, or the workflow had already timed out and finished, or a state guard rejected the transition because another decision was recorded first. I would check the history for the signal event and the state at that moment."
      },
      {
        "question": "Why must signal handlers be deterministic?",
        "answer": "The engine rebuilds workflow state by replaying history, which reruns handler code. If a handler reads the clock, uses randomness or calls a network, the replay can differ from the original run and the workflow fails with a non-determinism error. So handlers set state and real work happens in activities."
      },
      {
        "question": "How do you make a signal safe against client retries?",
        "answer": "Include a unique request id, store the ids seen in workflow state, and ignore repeats. Also make the resulting action idempotent, so that even if a duplicate slips through, a refund or email is not repeated. Design the id around the logical action, not the transport attempt."
      },
      {
        "question": "Design a human approval step for an AI-generated email before it is sent.",
        "answer": "The workflow generates the draft in an activity, stores it in state, exposes it via a query, then waits on a condition with a timeout. A reviewer UI reads the query and sends approve, edit or reject signals with an id. On approval the send activity runs with an idempotency key; on timeout it escalates or expires. I would log the decision and the reviewer for audit."
      },
      {
        "question": "A dashboard queries 5,000 workflows every few seconds and workers are overloaded. What would you do?",
        "answer": "Stop treating queries as a bulk read path. Publish status into a database or search attributes the engine indexes, and have the dashboard read there. Keep queries for single-workflow drill-down, and add caching or rate limits for those."
      },
      {
        "question": "A workflow's history keeps growing from frequent signals. What are your options?",
        "answer": "Batch the inputs into fewer signals, move high-volume data to a queue or database and have the workflow fetch it in chunks, or use continue-as-new to start a fresh run carrying the state forward after a number of events. The choice depends on whether the data must be in the workflow's durable record."
      }
    ],
    "relatedTopics": [
      "durable-execution",
      "temporal-fundamentals",
      "workflow-state-persistence",
      "timeouts",
      "cancellation"
    ],
    "keywords": [
      "signal",
      "query",
      "update",
      "human-in-the-loop",
      "determinism",
      "replay",
      "idempotent signal",
      "condition wait"
    ]
  },
  {
    "id": "cancellation",
    "title": "Cancellation",
    "level": "advanced",
    "description": "Phase 12 (Distributed AI workflows): stopping work cleanly when it is no longer needed, and how cancellation differs from termination.",
    "explanation": "**Cancellation** is a polite request to stop work that is no longer wanted: the user closed the tab, the order was withdrawn, a newer request superseded this one. The key word is request. The code that is running has to notice the request, stop doing new work and clean up after itself. That cooperative design is what lets you release locks, undo partial changes and report a truthful final status.\n\nCancellation is different from **termination**, which is a forceful stop. A terminated workflow is ended immediately by the engine, with no chance to run cleanup code and no cancellation handler. Think of cancel as 'please wrap up' and terminate as 'pull the plug'. Use cancellation first; keep termination as an operator tool for a workflow that is stuck or ignoring cancellation, and accept that you may need manual clean-up afterwards.\n\nWhy it matters for AI workloads: an LLM call, a long OCR job or an agent loop can burn real money for minutes. If a user abandons the request, continuing is pure waste. A pipeline that has already reserved inventory, created a draft record or taken a lock also leaves state behind if it is just stopped. Cancellation is how you stop the spend and tidy the state.\n\nThe mental model has three parts:\n- **A signal to stop**: a flag the running code can check (in a plain program an AbortSignal; in a workflow engine a cancellation delivered into the workflow).\n- **Cooperation points**: places where code looks at the flag or is interrupted, such as between loop iterations, before each outbound call and while sleeping or awaiting. Long blocking calls with no check point cannot be cancelled promptly.\n- **Cleanup that still runs**: code in finally blocks or compensation steps that runs even though the main work was cancelled. In engines this cleanup commonly needs to be shielded from the cancellation itself (Temporal has a non-cancellable scope for exactly this), otherwise the cleanup activity is cancelled too.\n\nIn a workflow engine there are two levels. The workflow receives the cancel request and its pending awaits fail with a cancellation error that you can catch to run cleanup. For a running activity, the engine can only tell the worker through the next heartbeat (or a similar channel), which is why **activities must heartbeat and check for cancellation** to be cancellable. Engines commonly let you choose what the workflow does about a running activity: send the cancel and not wait, wait for the activity to acknowledge, or abandon it. Check the behaviour your engine offers.\n\nCancellation also propagates down: cancelling a parent should cancel the child workflows and activities it started, unless you chose to detach them. Decide this deliberately, because an orphaned child that keeps spending after its parent is cancelled is a classic leak. And remember cancellation does not roll back what already happened: steps that completed stay completed. If they need undoing, run compensation (see the saga pattern) in the cleanup path.\n\nTreat the outcome as one of three states a user can understand: **completed**, **cancelled** (stopped cleanly, cleanup done), or **failed/terminated** (needs attention). Reporting a cancelled job as failed pages people for nothing, and reporting a force-terminated job as cancelled hides leaked resources.\n\n**What actually goes wrong in production**\n1. **Task that never notices.** A long synchronous call, or a loop with no checks, ignores the cancel for minutes and keeps spending. Fix: break work into chunks, check the flag between them, heartbeat in activities, pass the abort signal to HTTP calls so the request itself is cancelled.\n2. **Cleanup is cancelled too.** The release-lock step is awaited inside the cancelled scope and is cancelled before it runs, leaving a stuck reservation. Fix: run cleanup in a non-cancellable scope or a finally block that the engine shields, with its own short timeout.\n3. **Cancel races with completion.** The cancel arrives just as the payment goes through, so the order is both cancelled and charged. Fix: make the final step the commit point, treat cancel after that point as a refund request, and make both paths idempotent.\n4. **Orphaned children.** The parent is cancelled but a child workflow or a queued job keeps running. Fix: explicit parent-close policy for children, propagate the abort signal, and check ownership before doing work.\n5. **Terminate used as the default.** An operator terminates stuck jobs routinely and locks and half-written records accumulate. Fix: cancel first with a grace period, then terminate only after it expires, and log a reconciliation task for terminated runs.",
    "analogy": "Telling a chef to stop an order: they turn off the stove, put things away and tell you what is already done. Terminating is cutting the power to the kitchen: instant, but the food stays on the stove.",
    "examples": [
      {
        "title": "Cooperative cancellation with AbortController (runnable)",
        "code": "const sleep = (ms, signal) => new Promise((resolve, reject) => {\n  const timer = setTimeout(resolve, ms);\n  signal.addEventListener(\"abort\", () => {\n    clearTimeout(timer);\n    reject(signal.reason);\n  }, { once: true });\n});\n\nasync function pipeline(signal) {\n  const done = [];\n  try {\n    for (const step of [\"fetch\", \"embed\", \"summarise\", \"publish\"]) {\n      signal.throwIfAborted();\n      await sleep(60, signal);\n      done.push(step);\n      console.log(\"finished\", step);\n    }\n    return \"completed\";\n  } catch (error) {\n    if (!signal.aborted) throw error;\n    console.log(\"cancelled (\" + error.message + \") after\", done.join(\", \") || \"nothing\");\n    return \"cancelled\";\n  } finally {\n    console.log(\"cleanup: release lock, undo\", done.length, \"step(s)\");\n  }\n}\n\nconst controller = new AbortController();\nsetTimeout(() => controller.abort(new Error(\"user closed the task\")), 150);\npipeline(controller.signal).then((result) => console.log(\"result:\", result));",
        "explanation": "This runs on plain Node (a version with AbortSignal.throwIfAborted, roughly 17.3 or newer, or 16.17 and later) and models the concept of cooperative cancellation; it is not a workflow engine. The pipeline checks the signal before each step, makes its sleep abortable, treats only an abort as a cancellation (other errors are rethrown), and always runs the finally cleanup. The abort fires at 150ms, so the first two steps complete and the third is interrupted.",
        "walkthrough": [
          {
            "code": "signal.addEventListener(\"abort\", () => {\n  clearTimeout(timer);\n  reject(signal.reason);\n}, { once: true });",
            "explanation": "Make waiting interruptible. When the signal aborts, stop the timer and reject the promise instead of waiting out the full delay."
          },
          {
            "code": "signal.throwIfAborted();",
            "explanation": "A cooperation point before each step: if cancellation was requested, stop here and do not start new work."
          },
          {
            "code": "await sleep(60, signal);\ndone.push(step);",
            "explanation": "Do the work and record what finished. Real code would pass the signal to fetch or an SDK call as well."
          },
          {
            "code": "if (!signal.aborted) throw error;",
            "explanation": "Only a cancellation is handled as such. A genuine failure must not be hidden as 'cancelled'."
          },
          {
            "code": "} finally {\n  console.log(\"cleanup: release lock, undo\", done.length, \"step(s)\");\n}",
            "explanation": "Cleanup runs on success, failure and cancellation alike, and uses the record of what actually completed."
          }
        ]
      },
      {
        "title": "Failure case: a task that never checks, and the grace period (runnable simulation)",
        "code": "function cancel(name, chunkMs, cancelAtMs, graceMs) {\n  const nextCheckMs = Math.ceil(cancelAtMs / chunkMs) * chunkMs;\n  const waitedMs = nextCheckMs - cancelAtMs;\n  if (waitedMs <= graceMs) {\n    return name + \": noticed cancel after \" + waitedMs + \"ms, cleanup ran, status=cancelled\";\n  }\n  return name + \": no check within \" + graceMs + \"ms, force-stopped, cleanup skipped, locks may leak\";\n}\n\nconsole.log(cancel(\"task that checks every 500ms\", 500, 1200, 2000));\nconsole.log(cancel(\"task in one 30s blocking call\", 30000, 1200, 2000));",
        "explanation": "A dependency-free simulation using arithmetic, not real timers; it models why heartbeats and check points decide whether cancellation works. A task that checks at least every 500ms notices a cancel at 1200ms within 300ms and cleans up. A task stuck in one 30-second blocking call would take 28.8 seconds to notice, which is longer than the 2-second grace period, so the engine would have to force-stop it and skip cleanup. The lesson is to chunk work and heartbeat."
      },
      {
        "title": "Cancel vs terminate with a protected cleanup in Temporal TypeScript (sketch, not run)",
        "language": "typescript",
        "code": "export async function exportFlow(): Promise<string> {\n  await reserveWarehouseSlot();\n  try {\n    await generateReport();\n    return \"done\";\n  } catch (error) {\n    if (isCancellation(error)) {\n      await CancellationScope.nonCancellable(() => releaseWarehouseSlot());\n    }\n    throw error;\n  }\n}\n\nawait client.workflow.getHandle(\"export-7\").cancel();\nawait client.workflow.getHandle(\"export-8\").terminate(\"stuck, operator decision\");",
        "explanation": "A sketch using commonly documented names; it was not executed because no Temporal server is available here, and imports are omitted. The workflow catches the cancellation, runs the release step in a non-cancellable scope so it is not itself cancelled, then rethrows so the run ends as cancelled. The last two lines show a client requesting cancellation versus forcing termination. Confirm names and options, including how running activities are told to stop, in your SDK version."
      }
    ],
    "howItWorks": "1. A client sends a cancel request for a workflow id. The engine records it in history and schedules a workflow task.\n2. The worker delivers it to the workflow: the cancellation scope is marked cancelled and whatever the workflow is awaiting (a timer, an activity, a child workflow) fails with a cancellation error.\n3. For a running activity the engine cannot interrupt your process. It sets a flag that the worker sees at the next heartbeat, and the activity is expected to stop and report cancelled. Whether the workflow waits for that acknowledgement or moves on is a per-activity setting in engines that support it.\n4. Your catch or finally block runs cleanup. If cleanup needs to call activities, it runs in a shielded scope so the cancellation does not reach it.\n5. The workflow rethrows the cancellation (or returns) and the engine marks the run cancelled. Termination skips steps 2 to 4: the engine just ends the run.\n\nOutside engines the same shape applies. In JavaScript you create an AbortController, hand its signal to every cancellable operation, call abort() to cancel, and rely on finally for cleanup. In other stacks the equivalents are context cancellation in Go and cancellation tokens in .NET.",
    "diagram": "client                 engine               workflow / activity\n  |  cancel(wf)          |                         |\n  |--------------------->| record + notify         |\n  |                      |------------------------>| await fails with\n  |                      |                         | CancelledError\n  |                      |  heartbeat reply:       |\n  |                      |  \"cancel requested\" --->| activity stops\n  |                      |                         | cleanup (shielded)\n  |                      |<------------------------| status: cancelled\n\n terminate(wf): engine ends the run now, no cleanup runs.",
    "whyItExists": "Work outlives the reason for doing it: users leave, requests are superseded, deadlines pass. If the only way to stop was to kill things, you would leak locks, reservations and money, and if you could not stop at all you would pay for results nobody wants. Cooperative cancellation gives a middle path where stopping is prompt, cleanup is guaranteed to run and the final state is honest.",
    "whenToUse": "Use cancellation when the user or a parent process withdraws the request, when a newer job replaces an older one (cancel the stale one), when a deadline passes and the result is no longer useful, and when an agent loop hits a budget. Use it before termination in every operational procedure. Wire the cancel signal through every outbound call so the work really stops, not just your await.",
    "whenNotToUse": "Do not rely on cancellation to undo work that already committed: use compensating actions for that. Do not cancel a step that must run to completion once started, such as the final commit of a payment: protect it with a non-cancellable scope or design it as the point of no return. Do not use terminate as routine cleanup or to hide a bug; it skips your cleanup. For fire-and-forget background work nobody can observe, a simple expiry or a time-to-live may be easier than cancellation plumbing.",
    "commonMistakes": [
      "Treating cancel as a kill switch and writing no cleanup, so cancelled runs leave locks, reservations or draft records behind.",
      "Running cleanup inside the cancelled scope so the cleanup itself is cancelled before it finishes.",
      "Long activities with no heartbeat or check points, so a cancel request is only seen when the activity ends on its own.",
      "Not passing the abort signal to HTTP or LLM calls, so the in-flight request keeps running and billing after the workflow stopped.",
      "Catching every error as 'cancelled', hiding real failures. Check that the error is actually a cancellation before treating it as one.",
      "Forgetting child workflows and queued jobs, which keep running after the parent is cancelled.",
      "Reaching for terminate first and then never reconciling what it left half-done."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Understand it: write two sentences each on cancel versus terminate, then for a five-step order workflow (reserve stock, charge card, generate invoice, send email, ship) say what cleanup each step needs if cancel arrives after step 2. Draw the message flow for a cancel request reaching a running activity."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement it: build a cancellable worker loop with AbortController that processes a list of items, checks the signal between items, passes it to a fake slow call, and reports how many items finished and how many were cleaned up. Add a grace-period wrapper that gives up waiting after a timeout and reports it as force-stopped."
      },
      {
        "difficulty": "Medium",
        "prompt": "Apply it in a project: build a mini AI report generator (several slow fake LLM calls) with a cancel endpoint simulation. On cancel it must stop spending, release a fake lock, delete the partial report and record the status as cancelled. Add a test where cancel arrives mid-call."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: add a step that never checks the signal, a cleanup step that is itself cancelled, a cancel that races with the final commit, and a child task that outlives its parent. State the expected outcome of each first, then show your design handles them or document the residual risk."
      },
      {
        "difficulty": "Hard",
        "prompt": "Document it: write a one-page cancellation runbook. It must define the cancel versus terminate policy and grace period, list each side effect with its compensation, describe how activities heartbeat and propagate cancellation, how operators confirm nothing leaked, and what customers see for cancelled versus failed runs."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between cancelling and terminating a workflow?",
        "answer": "Cancellation is a cooperative request: the workflow is told to stop, can catch the cancellation, run cleanup and end as cancelled. Termination is forced: the engine ends the run immediately and no workflow code or cleanup runs. I cancel first and terminate only for stuck runs, then reconcile whatever was left behind."
      },
      {
        "question": "Why must long activities heartbeat for cancellation to work?",
        "answer": "The engine cannot interrupt your process. It learns that a cancel was requested and tells the activity through the heartbeat channel. An activity that never heartbeats never hears about it and runs to completion. Heartbeating at a sensible interval and checking for cancellation is what makes it stoppable."
      },
      {
        "question": "A cancelled workflow left a stock reservation in place. What probably happened?",
        "answer": "Cleanup was likely skipped or was itself cancelled: the release step ran inside the cancelled scope, or the run was terminated rather than cancelled. I would run the release in a non-cancellable scope with its own timeout, make it idempotent, and add a periodic reconciliation for reservations with no live owner."
      },
      {
        "question": "How do you stop an in-flight LLM request when the user cancels?",
        "answer": "Pass an abort signal to the HTTP client or SDK so the connection is closed and, with most providers, generation stops and billing for further tokens stops. Also stop launching new calls in the loop. How quickly billing stops varies by provider, so I do not promise zero cost."
      },
      {
        "question": "Cancel arrives at the exact moment the payment succeeded. What do you do?",
        "answer": "Define the commit point. Before it, cancel stops the order; after it, cancel is treated as a refund or return request handled by compensation. Both paths are idempotent and the final status reflects what really happened, so we never report 'cancelled' for a charged order without a refund in flight."
      },
      {
        "question": "What should happen to child workflows when the parent is cancelled?",
        "answer": "It depends on ownership. If the child exists only to serve the parent, cancel it along with the parent; engines usually have a parent-close policy for this. If it is independent work such as an audit record, let it continue. I make the choice explicit so nothing is orphaned by accident."
      },
      {
        "question": "How would you test cancellation?",
        "answer": "Inject a cancel at each step boundary and mid-call, and assert on side effects: no lock left, no partial record, spend stopped, status is cancelled. Add cases for cancel during cleanup, cancel after commit, and a task that ignores cancel to exercise the grace period and the termination path."
      },
      {
        "question": "A job is cancelled hundreds of times a day and ops team hits terminate. Is that fine?",
        "answer": "No. Frequent forced termination means cleanup is being skipped, so state leaks. I would find why jobs ignore cancel (missing heartbeats, long blocking calls), fix those, set a grace period before any termination, and add reconciliation for runs that were terminated."
      }
    ],
    "relatedTopics": [
      "durable-execution",
      "temporal-fundamentals",
      "timeouts",
      "signals-and-queries",
      "saga-pattern"
    ],
    "keywords": [
      "cancellation",
      "termination",
      "AbortController",
      "cooperative cancellation",
      "heartbeat",
      "cleanup",
      "grace period",
      "compensation"
    ]
  },
  {
    "id": "compensation",
    "title": "Compensation",
    "level": "advanced",
    "description": "Phase 12 (Distributed AI workflows): undoing earlier steps when a later step fails, in reverse order, with undos that are retried and idempotent.",
    "explanation": "A **compensation** is a business-level undo for a step that already succeeded. A multi-step process that touches several systems (reserve stock, charge a card, create a shipment, send an email) cannot be wrapped in one database transaction, because each system owns its own data and commits on its own. When step 3 fails, steps 1 and 2 are already real. You cannot roll them back; you can only perform new actions that cancel their effect: release the stock, refund the card.\n\nThe structure that organises this is the **saga**: a sequence of local transactions, each paired with a compensating action. If every step succeeds the saga is done. If step N fails, you run the compensations for steps N-1 down to 1, in **reverse order**. The failed step itself usually needs no undo, because it did not complete (but see the partial-failure note below).\n\nWhy reverse order? Later steps often depend on earlier ones. A shipment refers to a reservation; if you released the stock first, the cancel-shipment call could fail because the reservation is gone. Undoing in reverse peels the dependencies off the way they were stacked.\n\nTwo ways to run a saga:\n- **Orchestration**: one coordinator (your workflow engine, or a function like the example below) calls each step and, on failure, calls the undos. The flow is readable in one place. This is the default choice, and what durable-execution tools like Temporal are built for.\n- **Choreography**: each service emits an event when its step finishes and listens for events from the others, including failure events that trigger its own undo. No central coordinator, but the overall flow is spread across services and is hard to follow and debug.\n\nCompensation is **not** rollback. A database rollback makes the intermediate state invisible to everyone. A saga's intermediate states are visible: for a few seconds the customer really was charged and the stock really was held. Other readers can see this, so design for it. Sagas give you eventual consistency, not isolation. Techniques to soften this are semantic locks (mark an order as 'pending') and showing 'processing' states instead of final ones.\n\nNot everything can be undone. A sent email, an SMS, a published webhook, a shipped parcel and a tweet are **non-compensatable**. For those the compensation is a new forward action (send a correction, issue a recall), or you avoid the problem by ordering: put the irreversible step **last**, after everything that can fail. Ordering steps from most-reversible to least-reversible is the cheapest saga design tool you have.\n\n**What actually goes wrong in production**\n1. **The compensation fails.** The refund call times out while you are cleaning up. If you just log and move on, the customer is charged for an order that never ships. Fix: retry each undo with backoff, make every undo idempotent, and when retries are exhausted put the saga into an explicit 'needs manual compensation' state with an alert and a dead-letter record. Never swallow the error.\n2. **The process crashes mid-saga.** The in-memory `done` list is gone, so nobody knows which steps ran. Fix: persist saga state (which step completed, which undos are pending) after every step. Durable-execution engines do this for you; hand-rolled sagas need a table.\n3. **The failed step actually succeeded.** The charge call timed out, but the card was charged. If you skip its undo because 'it failed', you leak money. Fix: treat a timeout as unknown; compensate the step too, using an idempotency key so the undo is safe if the step never happened.\n4. **Undo is not an exact inverse.** Refunding a card may take days, return a fee, or leave a visible line on the customer's statement. Fix: define compensations with the business, document what 'undone' means, and test the real calls in a sandbox.\n5. **Concurrent changes between do and undo.** Another order consumed the stock you want to restore, or the customer edited the order. Fix: compensations should be written as 'cancel reservation R', keyed to the specific thing you created, not 'add 1 to stock'.",
    "analogy": "Cancelling a holiday: you cancel the flight, the hotel and the car hire, each with its own cancellation call, and some of them cost a fee or can't be cancelled at all. You do it in the reverse order you booked, and you keep ringing until each one confirms.",
    "examples": [
      {
        "title": "Saga with a failing step, undone in reverse order (runnable)",
        "language": "javascript",
        "code": "const log = [];\nconst step = (name, fails = false) => ({\n  name,\n  run: async () => {\n    if (fails) throw new Error(name + \" failed\");\n    log.push(\"do \" + name);\n  },\n  undo: async () => {\n    log.push(\"undo \" + name);\n  },\n});\n\nasync function runSaga(steps) {\n  const done = [];\n  try {\n    for (const s of steps) {\n      await s.run();\n      done.push(s);\n    }\n    return \"committed\";\n  } catch (error) {\n    for (const s of done.reverse()) await s.undo();\n    return \"rolled back: \" + error.message;\n  }\n}\n\n(async () => {\n  const result = await runSaga([step(\"reserve-stock\"), step(\"charge-card\"), step(\"ship\", true)]);\n  console.log(result);\n  console.log(log.join(\"\\n\"));\n})();",
        "explanation": "Three steps; the last one fails. The saga undoes charge-card first, then reserve-stock. The failed step is not in the done list, so it is not undone. Run with node.",
        "walkthrough": [
          {
            "code": "const step = (name, fails = false) => ({ name, run, undo })",
            "explanation": "Each step bundles its action with its compensation. Here the actions just append to a log, and the third step can be told to fail."
          },
          {
            "code": "const done = [];",
            "explanation": "The list of steps that completed. This is the only thing that tells the saga what needs undoing."
          },
          {
            "code": "await s.run();\n done.push(s);",
            "explanation": "A step is added to done only after it succeeds, so a step that throws is never compensated by this code."
          },
          {
            "code": "catch (error) { for (const s of done.reverse()) await s.undo(); ... }",
            "explanation": "On failure, undo the completed steps newest first. reverse() mutates done, which is fine because the saga is finished."
          },
          {
            "code": "step('ship', true)",
            "explanation": "The failing step. The log shows do reserve-stock, do charge-card, then undo charge-card, undo reserve-stock."
          }
        ]
      },
      {
        "title": "Compensations that are retried, and the ones that cannot be undone (runnable)",
        "language": "javascript",
        "code": "async function retry(fn, attempts) {\n  for (let i = 1; ; i++) {\n    try {\n      return await fn();\n    } catch (error) {\n      if (i >= attempts) throw error;\n    }\n  }\n}\nconst refunds = new Set();\nlet gatewayCalls = 0;\nasync function refund(orderId) {\n  gatewayCalls++;\n  if (gatewayCalls === 1) throw new Error(\"gateway timeout\");\n  refunds.add(orderId);\n}\nasync function compensate(done) {\n  const stuck = [];\n  for (const s of [...done].reverse()) {\n    try {\n      await retry(s.undo, 3);\n    } catch (error) {\n      stuck.push({ step: s.name, error: error.message });\n    }\n  }\n  return stuck;\n}\n(async () => {\n  const done = [\n    { name: \"reserve-stock\", undo: async () => {} },\n    { name: \"charge-card\", undo: () => refund(\"order-42\") },\n  ];\n  console.log(\"stuck:\", await compensate(done));\n  console.log(\"refunded:\", [...refunds], \"gateway calls:\", gatewayCalls);\n  const broken = [{ name: \"send-email\", undo: async () => { throw new Error(\"cannot unsend\"); } }];\n  console.log(\"stuck:\", await compensate(broken));\n})();",
        "explanation": "The first refund call fails once, then succeeds on retry, so nothing is stuck. The second case has an undo that always fails: it is collected into a stuck list that a real system would send to an alert and a dead-letter store, instead of being silently dropped."
      }
    ],
    "howItWorks": "1. Define each step as a pair: a forward action and a compensation that targets the exact thing the action created (an id returned by the step).\n2. Run steps in order. After each success, **persist** that fact before moving on (in a workflow engine this is automatic; otherwise a saga table with saga_id, step, status).\n3. On a failure, mark the saga 'compensating' and run the undos of completed steps in reverse. Retry each with backoff. Each undo carries an idempotency key such as `saga_id:step`, so a retry after an unknown outcome is safe.\n4. When all undos succeed, mark the saga 'compensated'. If an undo exhausts its retries, mark 'compensation_failed', alert a human and keep the record.\n\nTwo state machines matter: the forward path (pending, running, completed) and the backward path (compensating, compensated, compensation_failed). A crashed worker resumes from the persisted state, in either direction. That is why compensations must be idempotent: after a crash you cannot know whether the last undo finished.",
    "diagram": "  forward      reserve-stock --> charge-card --> ship (FAILS)\n                    |                |             |\n                    |                |             x  error\n  backward          |                |             |\n      undo          v                v             |\n  (reverse)   release-stock <-- refund-card <------+\n\n  persisted saga state, one row per step:\n    step            status       undo_status\n    reserve-stock   done         done\n    charge-card     done         done\n    ship            failed       n/a\n  saga: compensated   (or compensation_failed + alert)",
    "whyItExists": "Business actions routinely span services that each commit independently, and distributed two-phase commit is slow, fragile and unavailable across third-party APIs like payment gateways. Sagas accept that intermediate states are visible and replace atomic rollback with explicit, retried undo actions. The alternative, leaving half-finished processes for humans to clean up, does not scale.",
    "whenToUse": "Use compensation when one logical business action calls several independent systems (your DB, a payment provider, a CRM, an AI service that has side effects) and a failure partway should leave the world consistent. It fits long-running workflows where holding a lock or transaction open for minutes is not an option. It is especially common in order, booking, onboarding and provisioning flows.",
    "whenNotToUse": "Do not use a saga when one database transaction can cover all the writes: a transaction is simpler and gives real isolation. Skip it when the steps are naturally forward-only, such as a pipeline where a failure just means 'retry later', and when a step is read-only. If most of your steps cannot be undone, redesign the order or accept manual correction rather than inventing fake compensations.",
    "commonMistakes": [
      "Writing the compensation as a rough inverse ('add stock back') instead of cancelling the specific object created; concurrent changes then corrupt counts.",
      "Running undos in forward order, so a dependency (a reservation) is removed before the thing that uses it is cancelled.",
      "Never retrying a failed compensation, or catching its error and logging only, which leaves money or inventory silently inconsistent.",
      "Keeping the done list in memory only, so a crash mid-saga loses track of what needs undoing.",
      "Treating a timed-out step as failed and skipping its undo, when it may have succeeded on the provider's side.",
      "Putting an irreversible step (sending the email) early in the saga instead of last.",
      "Assuming compensation gives isolation; other users can see the intermediate state, so show 'pending' states and use semantic locks."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For the flow 'create account, charge card, send welcome email, provision workspace', write down each step's compensation and mark which steps are non-compensatable. Reorder the steps so the irreversible one is as late as possible and explain why."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the first example so each undo is retried three times with a short delay, and the saga returns a list of undos that never succeeded. Add an idempotency key per step and show the fake refund API ignores a repeated key."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build an 'AI document onboarding' saga for a customer: upload file, create vector index, register webhook, notify Slack. Persist saga state to a JSON file or SQLite after each step and make the process resumable after a kill -9."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: make the charge step time out after actually succeeding, crash the process between two undos, and make the refund fail twice. Prove that no money is left charged and no step is undone twice with visible effects."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page runbook for 'saga stuck in compensation_failed': how to find it, how to read the persisted step states, how to run the remaining undos by hand, who to notify, and what to record afterwards. Include the exact query you would run."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is compensation and why is it needed?",
        "answer": "It is a business action that cancels the effect of an earlier completed step, such as refunding a charge. It is needed because steps across independent services cannot be rolled back atomically; each one has already committed, so the only way back is a new action."
      },
      {
        "question": "Why run compensations in reverse order?",
        "answer": "Later steps often depend on earlier ones, so undoing the newest first removes dependents before their dependencies. It also mirrors how state was built, which makes partial-failure reasoning easier."
      },
      {
        "question": "How is a saga different from a database transaction?",
        "answer": "A transaction hides intermediate state and rolls back invisibly, giving isolation. A saga's intermediate states are visible and its undo is a real forward action that can itself fail. You get eventual consistency, so the UI and downstream readers must tolerate 'pending' states."
      },
      {
        "question": "A compensation call fails. What do you do?",
        "answer": "Retry with backoff, relying on an idempotency key so repeats are safe. If retries are exhausted, move the saga into an explicit compensation_failed state, alert a human, and keep enough data to finish the undo by hand. Never swallow the error."
      },
      {
        "question": "The payment call timed out. Do you compensate it?",
        "answer": "Yes, treat the outcome as unknown. Issue the refund or void with the same idempotency key, designed so that if the charge never happened it is a harmless no-op. Skipping it risks charging a customer for an order that was cancelled."
      },
      {
        "question": "Orchestration or choreography?",
        "answer": "I default to orchestration: one coordinator makes the flow readable, testable and easy to monitor, and fits workflow engines. Choreography removes the central point but spreads the logic across services and makes failures hard to trace, so I use it only for loosely coupled, simple flows."
      },
      {
        "question": "What do you do about steps that cannot be undone?",
        "answer": "Order them last so nothing that can fail comes after them, and define a forward corrective action (a correction email, a recall) for the rare case. I also tell the customer up front which actions are final, rather than inventing a fake undo."
      },
      {
        "question": "The worker crashes halfway through compensating. How do you recover?",
        "answer": "Saga state is persisted after each step, so a restarted worker reads which undos are done and continues. Because it cannot know if the last undo finished, every undo must be idempotent. Durable-execution engines give this behavior by replaying the workflow."
      }
    ],
    "relatedTopics": [
      "idempotent-workers",
      "workflow-retries",
      "durable-execution",
      "dead-letter-queues"
    ],
    "keywords": [
      "saga",
      "compensation",
      "rollback",
      "undo",
      "orchestration",
      "eventual consistency"
    ]
  },
  {
    "id": "idempotent-workers",
    "title": "Idempotent workers",
    "level": "advanced",
    "description": "Phase 12 (Distributed AI workflows): workers that produce the same outcome whether a job is delivered once or five times.",
    "explanation": "An operation is **idempotent** if doing it several times has the same effect as doing it once. Setting a status to 'paid' is idempotent; adding 10 to a balance is not. A **worker** is the process that pulls jobs from a queue and does the work. An **idempotent worker** is one where a repeated delivery of the same job never causes a repeated side effect.\n\nWhy duplicates are normal: nearly every queue and webhook system offers **at-least-once delivery**. The broker hands your worker a job and waits for an acknowledgement (ack). If the worker crashes, is slow, or the ack is lost, the broker delivers the job again. The alternative, at-most-once, loses jobs. **Exactly-once delivery** across a network is not something you can get from the transport; what you can build is **effectively-once processing**: at-least-once delivery plus an idempotent consumer.\n\nThe standard tool is the **idempotency key**: a stable id that identifies one logical job (an order id, a webhook event id, a client-supplied request id). It must come from the job's meaning or from the producer, never be generated per attempt. The worker keeps a **dedupe store** of keys it has handled, ideally with the saved result, and a repeat returns the stored result without redoing the work.\n\nThe hard part is the gap between 'did the side effect' and 'recorded the key'. Two orders are both wrong:\n- **Record first, then act**: a crash after recording but before acting means the job is marked done and never runs. You lose work.\n- **Act first, then record**: a crash after acting but before recording means the retry does it again. You duplicate work.\nThe fix is to make the effect and the record **atomic**: write both in one database transaction (see the third example). When the effect lives in another system, pass the idempotency key to that system (many payment APIs accept one), so *they* dedupe, or design the effect itself as an idempotent upsert ('set row X to this value') rather than an increment.\n\nRelated ideas to keep apart: **deduplication** removes repeated messages; **idempotency** makes repeats harmless; **natural idempotency** is when the operation is safe by design (PUT, upsert, 'set to'). Prefer natural idempotency when you can, and keys when you cannot. Queue-side dedupe features (a window of a few minutes, varies by provider) help but do not replace worker-side idempotency, because the window ends and retries can come from elsewhere.\n\n**What actually goes wrong in production**\n1. **Crash between effect and record.** The job runs twice: two emails, two invoices. Fix: one transaction for effect and dedupe record, or pass the key downstream.\n2. **Concurrent duplicates.** The broker redelivers while the first attempt is still running (visibility timeout expired), so two workers process the same key at once. A simple 'has key?' check races. Fix: claim the key with an atomic insert on a unique constraint, with an 'in progress' state and a lease; a second worker either waits or defers.\n3. **Key too coarse or too fine.** A key of `user_id` blocks every legitimate second job; a fresh random key per retry defeats dedupe entirely. Fix: derive the key from the business operation, such as `order:123:send-confirmation`.\n4. **Dedupe store in memory, or expiring too soon.** A restart forgets everything; a 1-hour TTL is shorter than a 24-hour retry schedule. Fix: durable store, retention longer than the longest redelivery or retry horizon.\n5. **Different payload, same key.** A client reuses a key for a changed request and silently gets the old result. Fix: store a hash of the payload with the key and return a conflict error if it differs.\n\nTesting idempotency is simple and worth automating: **deliver every job twice** (and once concurrently) in your tests and assert the observable side effects (rows, emails sent, API calls) are identical to one delivery. Kill the worker at each step of the handler and assert the retry converges to the same end state.",
    "analogy": "Pressing an elevator call button five times still brings one elevator. The button remembers that someone already asked, and the result is the same however many times you press.",
    "examples": [
      {
        "title": "Idempotent consumer with a dedupe store (runnable)",
        "language": "javascript",
        "code": "const processed = new Map();\n\nfunction sendEmail(job, outbox) {\n  outbox.push(job.to);\n  return \"sent to \" + job.to;\n}\n\nfunction handle(job, outbox) {\n  if (processed.has(job.id)) return processed.get(job.id) + \" (replayed)\";\n  const result = sendEmail(job, outbox);\n  processed.set(job.id, result);\n  return result;\n}\n\nconst outbox = [];\nconst deliveries = [\n  { id: \"job-1\", to: \"a@example.com\" },\n  { id: \"job-2\", to: \"b@example.com\" },\n  { id: \"job-1\", to: \"a@example.com\" },\n];\nfor (const job of deliveries) console.log(job.id, \"->\", handle(job, outbox));\nconsole.log(\"emails actually sent:\", outbox.length);",
        "explanation": "The same job id is delivered twice. The second delivery returns the saved result and does not send another email. The Map stands in for a durable store. Run with node.",
        "walkthrough": [
          {
            "code": "const processed = new Map();",
            "explanation": "The dedupe store: job id to the result of handling it. In production this is a database table, not process memory."
          },
          {
            "code": "if (processed.has(job.id)) return processed.get(job.id) + \" (replayed)\";",
            "explanation": "A repeat delivery short-circuits and returns the stored result, so callers see the same answer."
          },
          {
            "code": "const result = sendEmail(job, outbox);",
            "explanation": "The side effect happens only when the key is new."
          },
          {
            "code": "processed.set(job.id, result);",
            "explanation": "The key and result are recorded after the effect. Here that order is a gap, which the next examples examine."
          },
          {
            "code": "emails actually sent: 2",
            "explanation": "Three deliveries, two unique ids, two emails: effectively-once processing."
          }
        ]
      },
      {
        "title": "Failure case: crash between the effect and the record (runnable)",
        "language": "javascript",
        "code": "const store = new Map();\nconst outbox = [];\n\nfunction handle(job, { crashAfterEffect = false } = {}) {\n  const entry = store.get(job.id);\n  if (entry && entry.state === \"done\") return \"skip \" + job.id;\n  store.set(job.id, { state: \"claimed\" });\n  outbox.push(job.id);\n  if (crashAfterEffect) throw new Error(\"worker crashed before commit\");\n  store.set(job.id, { state: \"done\" });\n  return \"done \" + job.id;\n}\n\nconst job = { id: \"inv-7\" };\ntry {\n  handle(job, { crashAfterEffect: true });\n} catch (error) {\n  console.log(error.message);\n}\nconsole.log(handle(job));\nconsole.log(handle(job));\nconsole.log(\"side effects:\", outbox.length, \"(duplicate because effect and record are not atomic)\");",
        "explanation": "The worker performs the effect, then crashes before marking the job done. The retry sees no done record and repeats the effect, so there are two side effects for one job. This is the bug that atomic recording fixes."
      },
      {
        "title": "The fix: effect and dedupe record in one transaction (runnable)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE processed (job_id TEXT PRIMARY KEY)\")\ndb.execute(\"CREATE TABLE emails (job_id TEXT, recipient TEXT)\")\n\n\ndef handle(job, crash=False):\n    try:\n        with db:\n            db.execute(\"INSERT INTO processed VALUES (?)\", (job[\"id\"],))\n            db.execute(\"INSERT INTO emails VALUES (?, ?)\", (job[\"id\"], job[\"to\"]))\n            if crash:\n                raise RuntimeError(\"worker crashed before commit\")\n    except sqlite3.IntegrityError:\n        return \"skip \" + job[\"id\"]\n    return \"done \" + job[\"id\"]\n\n\njob = {\"id\": \"inv-7\", \"to\": \"a@example.com\"}\ntry:\n    handle(job, crash=True)\nexcept RuntimeError as error:\n    print(error)\nprint(handle(job))\nprint(handle(job))\nprint(\"emails rows:\", db.execute(\"SELECT COUNT(*) FROM emails\").fetchone()[0])",
        "explanation": "With sqlite3 from the standard library, the dedupe insert and the email row are one transaction. The crash rolls both back, the retry succeeds, and the next duplicate hits the primary key and is skipped. This only works when the effect is a write to the same database, which is the idea behind the transactional outbox pattern."
      }
    ],
    "howItWorks": "1. Receive the job and extract its idempotency key (from the producer, or derived from the business meaning).\n2. Try to **claim** the key with an atomic operation: insert into a table with a unique constraint, or SET NX in a store. If the key already exists in state 'done', return the saved result and ack the message. If it is 'in progress' and its lease is fresh, defer. If the lease is stale, take over.\n3. Do the work. Where possible, perform the effect and the 'done' update in one transaction, or pass the key to the downstream API.\n4. Ack the message **after** the done record is committed. If the worker dies before the ack, the redelivery lands on step 2 and short-circuits.\n\nDelivery is at-least-once; idempotency in step 2 and 3 turns that into effectively-once. Retention of the keys is a trade: long enough to outlast every retry and redelivery path, short enough that the table stays small (commonly days, varies by system).",
    "diagram": "  broker --job(key=K)--> worker\n                           |\n              claim K (unique insert)\n              /            |            \\\n        K is done     K in progress     K is new\n           |           (lease fresh)       |\n     return saved           |          do effect +\n        result           defer/wait    record done (1 txn)\n           |                              |\n           +-----------> ack <-----------+\n\n  crash anywhere before ack  =>  broker redelivers  =>  same path\n  dedupe store: key | state | payload_hash | result | updated_at",
    "whyItExists": "Reliable queues choose at-least-once delivery because losing a job is worse than repeating it, and networks make exactly-once delivery impossible to guarantee. The cost of that choice is duplicates, so the consumer must absorb them. Without idempotent workers every timeout, deploy and broker failover can double-charge or double-notify customers.",
    "whenToUse": "Use it for every job with an external or lasting side effect: payments, emails, tickets, record creation, calls to non-idempotent third-party APIs, AI tool calls that write data. It is also the first thing to add before turning on automatic retries. For webhooks, key on the provider's event id.",
    "whenNotToUse": "Pure reads, calculations and operations that are naturally idempotent (upsert a row to a value, delete by id) do not need a dedupe store; the extra table and claim logic is overhead. Do not add keys when the sender cannot supply a stable identity and any duplicate is harmless. If you need strict ordering rather than duplicate safety, you want a queue with partitioning, not just keys.",
    "commonMistakes": [
      "Recording the key before doing the work, so a crash in between loses the job permanently.",
      "Doing the effect and then recording separately, so a crash causes a repeat; wrap both in one transaction or forward the key.",
      "Generating a new random key on every retry, which makes deduplication impossible.",
      "A check-then-insert for the key, which races between two concurrent workers; use a unique constraint or an atomic SET NX.",
      "Keeping the dedupe store in memory, or expiring keys sooner than the longest retry or redelivery window.",
      "Acking the message before the work is committed, turning at-least-once into at-most-once.",
      "Ignoring that the same key may arrive with a different payload, and silently returning the old result."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify each as naturally idempotent or not: set order status to shipped, increment a counter, delete user 7, append a row to an audit table, upsert a profile by id, send an SMS. For each non-idempotent one, name the key you would use."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a job handler in Python with sqlite3 that claims a key with INSERT, runs a function, and stores the result. Add a test that delivers 100 jobs with 30 duplicate ids using a thread pool and asserts exactly 70 effects."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a webhook receiver for a payments provider that records each event id, processes events once, and returns 200 for repeats. Include a payload-hash check that returns 409 if an event id is reused with different content."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: inject a crash at each of the five points in your handler (before claim, after claim, after effect, after record, before ack) and assert the end state is identical to one clean run. Add a concurrent duplicate while the first attempt is paused."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page design note 'How this worker handles duplicates': delivery guarantee of the queue, the key for each job type, where the dedupe store lives and its retention, what happens for in-progress keys, and how a reviewer can replay a job safely."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does idempotent mean for a worker?",
        "answer": "Processing the same job any number of times leaves the system in the same state as processing it once. It matters because queues deliver at least once, so a job can arrive twice after a crash, timeout or lost ack."
      },
      {
        "question": "Can you get exactly-once delivery?",
        "answer": "Not from the network or broker alone. In practice you combine at-least-once delivery with an idempotent consumer, which gives effectively-once processing. Claims of exactly-once from a vendor usually depend on a specific transaction scope, so I read the fine print."
      },
      {
        "question": "Where should the dedupe record be written relative to the side effect?",
        "answer": "Atomically with it if possible: one transaction for both. If they are in different systems, pass the idempotency key to the downstream API so it dedupes, or make the effect an idempotent upsert. Record-first loses work on a crash, effect-first repeats it."
      },
      {
        "question": "Two workers get the same job at the same time. What happens?",
        "answer": "A check-then-act design lets both through. I claim the key with an atomic insert on a unique constraint; the loser sees a conflict and either waits, defers or exits. An in-progress state with a lease handles the case where the winner then crashes."
      },
      {
        "question": "How do you choose an idempotency key?",
        "answer": "From the business operation, not the attempt: for example order id plus action name, or the provider's event id. Too broad blocks legitimate jobs, too narrow or random lets duplicates through. I also store a payload hash to catch key reuse with different data."
      },
      {
        "question": "How long do you keep keys?",
        "answer": "Longer than the longest retry or redelivery horizon, including dead-letter replays. Commonly days, sometimes weeks for payments. A TTL shorter than the retry schedule creates a quiet duplicate bug, so I tie the retention to the retry policy and document it."
      },
      {
        "question": "How would you test that a worker is idempotent?",
        "answer": "Deliver every job twice and concurrently in tests and assert on side effects, not on return values. Add crash injection at each step of the handler and confirm the retry converges. These tests catch the ordering bugs that code review misses."
      },
      {
        "question": "A third-party API has no idempotency support. What now?",
        "answer": "I keep my own record of the call before and after, use a lookup call to check whether the effect already happened (search by a reference I put in the request), and accept a small window of uncertainty. If duplicates are costly, I add a reconciliation job and an alert for suspected duplicates."
      }
    ],
    "relatedTopics": [
      "duplicate-task-prevention",
      "workflow-retries",
      "compensation",
      "job-queues",
      "idempotency"
    ],
    "keywords": [
      "idempotency key",
      "at-least-once",
      "exactly-once",
      "deduplication",
      "dedupe store",
      "effectively-once"
    ]
  },
  {
    "id": "duplicate-task-prevention",
    "title": "Duplicate task prevention",
    "level": "advanced",
    "description": "Phase 12 (Distributed AI workflows): stopping the same job from being created in the first place, using stable keys and a unique constraint.",
    "explanation": "**Duplicate task prevention** means refusing to create a second job for the same logical request. The duplicates come from places you do not control: a user double-clicks Submit, a mobile client retries after a timeout, a webhook provider re-sends an event, a scheduler fires on two nodes, an upstream system replays a batch. If each of those creates a job and each job costs money (an LLM call, an email, a report) you pay for all of them.\n\nThis is the **producer-side** twin of idempotent workers. Prevention stops duplicates at the door; idempotent workers survive the ones that get through. You want both, because prevention can have gaps (expired keys, different entry points) and workers can be retried for reasons unrelated to creation.\n\nThe mechanism is a **dedupe key** plus an **atomic claim**. The key is derived from what makes the request the same: `summary:doc-9:user-42`, `report:user-42:2026-01`, or the provider's event id. The claim is an insert into a table with a **unique constraint** on the key (or an atomic SET NX in a cache). The database decides which concurrent insert wins; only the winner enqueues the job.\n\nWhy not 'SELECT, and if absent INSERT'? Because two requests can both run the SELECT before either inserts, both see nothing, and both insert. That check-then-act gap is a **race condition**. Making the check and the write a single atomic statement (INSERT ... ON CONFLICT DO NOTHING, or INSERT OR IGNORE, and then reading whether a row was affected) closes it. It is the same idea as compare-and-swap.\n\nChoosing the key is the real design work:\n- Too broad (just `user_id`) blocks legitimate new jobs.\n- Too narrow (including a timestamp or request uuid) never matches, so nothing is prevented.\n- Include the **time bucket** for recurring work (`report:42:2026-01`) so next month's job is a new key.\n- Include a **content or version hash** when a changed input should create a new job (a re-uploaded file).\nDecide also what a duplicate request should return: a 200 with the existing job id is friendlier than an error, because it makes client retries safe.\n\nKeys need a lifecycle. Keeping them forever grows the table and blocks legitimate reruns; expiring too early lets a late retry through. Common designs: a TTL column with a cleanup job, a key tied to a job row's state (allow a new job only if the previous one failed or is finished), or a partial unique index over active jobs only.\n\n**What actually goes wrong in production**\n1. **Check-then-insert race.** Two API replicas both create the job under load, which you only see in production. Fix: unique constraint and a single atomic insert; test with concurrent requests.\n2. **Key blocks a legitimate rerun.** A job failed, the user retries, and the request is rejected as a duplicate of a dead job. Fix: allow re-enqueue when the existing job is failed, or key only active jobs, and make 'retry' an explicit operation.\n3. **Insert succeeded, enqueue failed.** The row exists but the job never reached the queue, so the work is silently lost. Fix: write the job row and the outbox entry in the same transaction and have a relay publish it, or have a sweeper requeue 'pending' rows older than a threshold.\n4. **Keys never expire.** The table grows without bound and a yearly job collides with last year's key. Fix: time bucket in the key, a TTL, and a cleanup job.\n5. **Different entry points, different keys.** The API and the webhook compute keys differently, so the same logical task is created twice. Fix: one shared function that derives the key.",
    "analogy": "A bouncer with a guest list who ticks each name as it comes in. The second person claiming to be 'Alex' is turned away, and because the list is a single sheet, two bouncers cannot both tick Alex at the same moment.",
    "examples": [
      {
        "title": "Unique-key enqueue with sqlite3 (runnable)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE jobs (dedupe_key TEXT PRIMARY KEY, status TEXT NOT NULL DEFAULT 'pending')\")\n\n\ndef enqueue(key):\n    cur = db.execute(\"INSERT INTO jobs (dedupe_key) VALUES (?) ON CONFLICT (dedupe_key) DO NOTHING\", (key,))\n    db.commit()\n    return cur.rowcount == 1\n\n\nkey = \"report:user-42:2026-01\"\nprint([enqueue(key) for _ in range(3)])\nprint(enqueue(\"report:user-42:2026-02\"))\nprint(db.execute(\"SELECT dedupe_key, status FROM jobs ORDER BY dedupe_key\").fetchall())",
        "explanation": "The first enqueue for a key inserts a row and reports True; repeats do nothing and report False because rowcount is 0. A different month is a different key. Run with python3.",
        "walkthrough": [
          {
            "code": "dedupe_key TEXT PRIMARY KEY",
            "explanation": "The primary key is the uniqueness guarantee. The database enforces it, so it holds under concurrency."
          },
          {
            "code": "INSERT ... ON CONFLICT (dedupe_key) DO NOTHING",
            "explanation": "One atomic statement: insert the row if the key is free, otherwise do nothing and raise no error."
          },
          {
            "code": "return cur.rowcount == 1",
            "explanation": "rowcount tells you whether this call created the row. Only a True caller should enqueue the real job."
          },
          {
            "code": "[enqueue(key) for _ in range(3)]",
            "explanation": "Three identical requests produce [True, False, False]: one job."
          },
          {
            "code": "enqueue(\"report:user-42:2026-02\")",
            "explanation": "A new month changes the key, so this legitimate job is accepted."
          }
        ]
      },
      {
        "title": "Failure cases: the check-then-insert race and key expiry (runnable)",
        "language": "python",
        "code": "import sqlite3\nimport time\n\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE jobs (dedupe_key TEXT PRIMARY KEY, expires_at REAL NOT NULL)\")\n\n\ndef enqueue(key, ttl, now):\n    db.execute(\"DELETE FROM jobs WHERE dedupe_key = ? AND expires_at <= ?\", (key, now))\n    cur = db.execute(\"INSERT OR IGNORE INTO jobs VALUES (?, ?)\", (key, now + ttl))\n    db.commit()\n    return cur.rowcount == 1\n\n\ndef racy_enqueue(key, now):\n    exists = db.execute(\"SELECT 1 FROM jobs WHERE dedupe_key = ?\", (key,)).fetchone()\n    return exists, key, now\n\n\nt = 1000.0\nprint(\"first:\", enqueue(\"doc:9:summary\", 60, t))\nprint(\"repeat inside window:\", enqueue(\"doc:9:summary\", 60, t + 30))\nprint(\"repeat after expiry:\", enqueue(\"doc:9:summary\", 60, t + 61))\n\na = racy_enqueue(\"doc:10:summary\", t)\nb = racy_enqueue(\"doc:10:summary\", t)\nprint(\"both check-then-insert see no row:\", a[0] is None and b[0] is None)\nfor _ in (a, b):\n    try:\n        db.execute(\"INSERT INTO jobs VALUES (?, ?)\", (\"doc:10:summary\", t + 60))\n        print(\"inserted\")\n    except sqlite3.IntegrityError as error:\n        print(\"rejected by constraint:\", error)",
        "explanation": "Simulates two requests that both check before either inserts. Both see no row, so a check-then-insert design would let both through; the unique constraint rejects the second insert. The first half shows an expiry window: a repeat inside 60 seconds is rejected, one after expiry is accepted. The expiry delete-then-insert here is fine for a single sqlite writer; on a shared database wrap it in one transaction."
      }
    ],
    "howItWorks": "1. Compute the dedupe key with one shared function used by every entry point (API, webhook, scheduler).\n2. Run one atomic statement that inserts the key (and the job row) and reports whether a row was created. If not created, look up the existing job and return its id and status to the caller.\n3. If created, enqueue the job. To avoid losing it between insert and enqueue, write an outbox record in the same transaction, or run a sweeper that requeues rows stuck in 'pending'.\n4. When the job finishes or fails, update the row. Decide the rule for reuse: allow a new job only if the previous one is failed, cancelled, or older than the TTL.\n5. A periodic cleanup deletes expired keys.\n\nRedis can do step 2 with SET key value NX EX seconds, which atomically sets only if absent and expires. That is fast and fine for short windows, but a database row survives restarts and can hold job status, so use it when the record matters.",
    "diagram": "  client / webhook / scheduler\n        |\n  key = f(business meaning)      <- one shared function\n        |\n  INSERT key ... ON CONFLICT DO NOTHING      (atomic, one statement)\n        |\n   +----+-------------------+\n   | rows=1 (new)           | rows=0 (duplicate)\n   v                        v\n  enqueue job            return existing job id + status\n  (via outbox)           (client retry is safe)\n        |\n  worker runs, updates status\n        |\n  cleanup deletes keys past TTL",
    "whyItExists": "Requests are retried by design: users, networks, load balancers and webhook senders all repeat themselves, and each repeat can trigger expensive or visible work. Catching the duplicate at creation is cheaper than running it and cleaning up, and it makes API retries safe for clients. The unique constraint exists because application-level checks cannot be made race-free across several servers.",
    "whenToUse": "Use it when a repeated request costs money, sends duplicate messages, or creates conflicting records: report generation, LLM summarisation of the same document, invoice creation, user-triggered exports, and webhook handlers. It is also right for scheduled jobs that might fire on two nodes. Use a stable business key and a unique constraint.",
    "whenNotToUse": "Skip it when each repeat is cheap and harmless, or when doing the same thing twice is actually wanted (a user legitimately generating two exports). If duplicates can still reach the worker through redelivery, prevention alone is not enough, so add idempotent workers. For jobs that must be exclusive while running (not just at creation) you need a lock or a lease instead.",
    "commonMistakes": [
      "Doing a SELECT and then an INSERT as two steps, which races under concurrency; use a unique constraint and one atomic insert.",
      "Using a key that includes a timestamp or request uuid, so no two requests ever collide and nothing is prevented.",
      "Using a key so broad it blocks legitimate jobs, such as only the user id.",
      "Inserting the key and then enqueuing in a separate step with no outbox or sweeper, so a crash leaves a key with no job.",
      "Never expiring keys, or never allowing a re-run of a job that failed.",
      "Computing the key differently in each entry point, so API and webhook duplicates slip past each other.",
      "Returning an error for a duplicate instead of the existing job, which makes client retries harder."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Choose a dedupe key for each: 'summarize document X for user Y', 'monthly invoice for customer C', 'process webhook event E', 'regenerate thumbnails for image I after it changed'. State what makes each key too broad or too narrow."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a Python function using sqlite3 that enqueues by key and returns (created, job_id). Then add a rule that a new job is allowed if the existing one has status 'failed'. Test both paths."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: an API endpoint 'POST /reports' that accepts an optional client request id, derives the key, returns 202 with the job id for new and repeated requests, and runs a background worker. Hammer it with 50 parallel curl calls and count jobs."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: crash the process after the key insert but before the enqueue, send 20 concurrent identical requests, and let the key outlive a failed job. Show how the outbox or sweeper recovers the lost job and how failed jobs can be retried."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page design record for dedupe on your queue: the key format per job type, where keys are stored, TTL and cleanup policy, behavior for duplicates (status codes), and the recovery path for insert-without-enqueue."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How do you stop duplicate jobs being created under concurrency?",
        "answer": "A unique constraint on a dedupe key, with a single atomic insert such as INSERT ... ON CONFLICT DO NOTHING. The database picks one winner, and only the winner enqueues. A SELECT followed by INSERT races, because two requests can both see no row."
      },
      {
        "question": "Prevention versus idempotent workers: which do I need?",
        "answer": "Both. Prevention stops duplicate creation from clients and webhooks, saving cost. Idempotent workers handle redelivery and retries that happen after creation. Each covers gaps the other leaves."
      },
      {
        "question": "How do you design the dedupe key?",
        "answer": "From the business meaning of the request: the operation, the target and any scope such as a time bucket or content version. Not a timestamp or random id. I test it by listing requests that must collapse and requests that must not."
      },
      {
        "question": "The row was inserted but the enqueue failed. What happens?",
        "answer": "The job is silently lost unless I planned for it. I write the job row and an outbox entry in one transaction and publish from the outbox, or run a sweeper that requeues rows stuck in pending beyond a threshold. Both make the gap recoverable."
      },
      {
        "question": "What should a duplicate request return?",
        "answer": "Usually the existing job's id and status with a 200 or 202, so the client can poll the same job and retries stay safe. A 409 is reasonable when the same key arrives with a different payload, which signals a client bug."
      },
      {
        "question": "How long do dedupe keys live?",
        "answer": "Long enough to cover realistic client and provider retries, short enough not to block legitimate reruns and to bound the table. I use a time bucket in the key or a TTL column with a cleanup job, and I let failed jobs be re-enqueued."
      },
      {
        "question": "Two scheduler nodes both fire a nightly job. How do you stop a double run?",
        "answer": "Use a deterministic key such as job name plus the date and insert it atomically; the node that fails the insert skips the run. That prevents double creation. If the run itself must be exclusive for its duration, I add a lease or lock as well."
      },
      {
        "question": "When is SET NX in Redis enough versus a database row?",
        "answer": "Redis SET NX with expiry is quick and fine for short windows where losing the key on a restart is acceptable. A database row is better when I need durability, a queryable status, a transactional outbox, or an audit trail of what was requested."
      }
    ],
    "relatedTopics": [
      "idempotent-workers",
      "distributed-locking",
      "job-queues",
      "task-scheduling",
      "idempotency"
    ],
    "keywords": [
      "deduplication",
      "unique constraint",
      "dedupe key",
      "race condition",
      "outbox",
      "webhook retries"
    ]
  },
  {
    "id": "distributed-locking",
    "title": "Distributed locking",
    "level": "advanced",
    "description": "Phase 12 (Distributed AI workflows): letting only one machine do a task at a time, using leases with expiry and fencing tokens.",
    "explanation": "A **lock** gives one party exclusive access to something while others wait or skip. In a single process a mutex does this. A **distributed lock** does it across many machines, using a shared store (Redis, a SQL database, etcd, ZooKeeper, DynamoDB) as the referee. Typical uses: only one worker rebuilds a search index, only one node runs the nightly billing job, only one process migrates a tenant at a time.\n\nA lock that never expires is dangerous: if the holder crashes, everyone waits forever. So distributed locks are **leases**: the lock is granted for a **TTL** (time to live, say 30 seconds), and the store releases it automatically when the time runs out. A holder that needs longer must **renew** the lease before it expires. A lease turns 'the holder died' into a bounded wait.\n\nThe basic acquire is one atomic command: set the key only if it does not exist, with an expiry and a unique **owner value** (a random token identifying this holder). In Redis that is `SET lock:reindex <owner> NX PX 30000`. Release must be **conditional**: delete the key only if its value is still your owner value, done atomically (a small Lua script in Redis, or `DELETE ... WHERE owner = ?` in SQL). An unconditional delete can remove someone else's lock.\n\nHere is the part that surprises people: **an expiring lock cannot guarantee mutual exclusion on its own**. Suppose worker A takes a 30-second lease, then pauses for 60 seconds (a long garbage-collection pause, a VM freeze, a network stall, slow I/O). The lease expires, worker B acquires it and starts working. A wakes up, still believes it holds the lock, and writes. Now two workers are in the critical section. A's own clock cannot tell it the lease has lapsed, because the pause happened *between* its check and its write.\n\nThe robust fix is a **fencing token**: every successful acquire returns a number that increases each time (1, 2, 3...). The holder sends the token with every write to the protected resource, and the **resource** remembers the highest token it has seen and rejects anything lower. A's stale token 1 is rejected after B has written with token 2. The check lives in the resource, not in the client, which is why it works despite pauses. The second example shows both the stale-holder problem and the fix. It needs a resource that can check tokens (a database with a version column, a storage API with conditional writes); if the resource cannot, the lock is only a best-effort optimisation.\n\nDecide what the lock is for. Martin Kleppmann's distinction is useful: use a lock **for efficiency** (avoid doing the same work twice; an occasional double run is just wasteful) or **for correctness** (a double run corrupts data). For efficiency, a simple single-Redis lease is fine. For correctness, you need fencing tokens or a consensus-backed system (etcd, ZooKeeper), and often the better answer is to avoid the lock entirely: use a unique constraint, a compare-and-set update, or an idempotent operation. Redlock, the multi-Redis algorithm, is debated for this reason; know that experts disagree and that it does not provide fencing tokens by itself.\n\n**What actually goes wrong in production**\n1. **Stale holder after a pause.** A GC pause or slow call outlives the lease and two workers run at once. Fix: fencing tokens checked by the resource; keep critical sections short; renew leases from a separate thread with a deadline; abort the work if a renewal fails.\n2. **Releasing someone else's lock.** A finishes late and deletes the key B now holds. Fix: owner value plus atomic conditional delete.\n3. **Crash with a long TTL.** The holder dies and the job is blocked for the whole TTL. Fix: a TTL just long enough for the work plus a margin, with renewal for long jobs, not a one-hour TTL 'to be safe'.\n4. **The lock store fails.** Redis fails over and the new primary has not replicated the key, so a second worker acquires. Fix: choose the store to match the guarantee you need, handle 'cannot reach lock store' as 'do not proceed', and add fencing or idempotency as a second line.\n5. **Clock and thundering herd issues.** Leases that rely on synchronized clocks break when they drift; many waiters polling the same key hammer the store. Fix: use the store's TTL (one clock), add jittered backoff, or let waiters skip rather than wait.",
    "analogy": "A single bathroom key on a hook with a timer. Whoever holds the key goes in, and if they vanish the timer eventually puts it back. But a person who dozes off inside might wake up after someone else got the key, so the door itself needs a check, which is what the fencing token is.",
    "examples": [
      {
        "title": "A lock with TTL, and the stale holder problem (runnable simulation)",
        "language": "javascript",
        "code": "class LockServer {\n  constructor() {\n    this.owner = null;\n    this.expiresAt = 0;\n    this.token = 0;\n  }\n  acquire(who, ttl, now) {\n    if (this.owner && now < this.expiresAt) return null;\n    this.owner = who;\n    this.expiresAt = now + ttl;\n    return ++this.token;\n  }\n  release(who, token) {\n    if (this.owner === who && this.token === token) this.owner = null;\n  }\n}\n\nconst lock = new LockServer();\nconst a = lock.acquire(\"worker-A\", 30, 0);\nconsole.log(\"A acquires, token\", a);\nconsole.log(\"B at t=10:\", lock.acquire(\"worker-B\", 30, 10));\nconst b = lock.acquire(\"worker-B\", 30, 31);\nconsole.log(\"B at t=31 (A's lease expired), token\", b);\nconsole.log(\"A wakes at t=60 believing it still holds the lock; B holds it too\");\nlock.release(\"worker-A\", a);\nconsole.log(\"A's release ignored, owner is still\", lock.owner);",
        "explanation": "An in-memory lock server with a lease and a token counter, driven with explicit time values so the run is deterministic. A holds the lock, its lease expires, B takes over, and A (after a long pause) still believes it holds the lock. Its release is correctly ignored, but nothing stops it from writing. Run with node.",
        "walkthrough": [
          {
            "code": "acquire(who, ttl, now)",
            "explanation": "Grants the lock only if it is free or the lease has expired, and returns a new token number. Time is passed in so the simulation is deterministic."
          },
          {
            "code": "if (this.owner && now < this.expiresAt) return null;",
            "explanation": "While the lease is valid, other callers get null. After expiry the lock is up for grabs, even if the owner never released."
          },
          {
            "code": "return ++this.token;",
            "explanation": "Each grant increments a counter. This is the fencing token: A gets 1, B gets 2."
          },
          {
            "code": "lock.acquire(\"worker-B\", 30, 31)",
            "explanation": "At t=31 A's 30-second lease has lapsed, so B acquires it."
          },
          {
            "code": "lock.release(\"worker-A\", a);",
            "explanation": "The conditional release compares owner and token, so A cannot free B's lock. But A can still act on the resource, which is the real danger."
          }
        ]
      },
      {
        "title": "Fencing tokens: the resource rejects the stale holder (runnable simulation)",
        "language": "javascript",
        "code": "class LockServer {\n  constructor() {\n    this.owner = null;\n    this.expiresAt = 0;\n    this.token = 0;\n  }\n  acquire(who, ttl, now) {\n    if (this.owner && now < this.expiresAt) return null;\n    this.owner = who;\n    this.expiresAt = now + ttl;\n    return ++this.token;\n  }\n}\n\nclass Storage {\n  constructor() {\n    this.highest = 0;\n    this.value = \"initial\";\n  }\n  write(token, value) {\n    if (token < this.highest) return \"REJECTED stale token \" + token + \" (highest \" + this.highest + \")\";\n    this.highest = token;\n    this.value = value;\n    return \"accepted token \" + token;\n  }\n}\n\nconst lock = new LockServer();\nconst storage = new Storage();\nconst tokenA = lock.acquire(\"A\", 30, 0);\nconst tokenB = lock.acquire(\"B\", 30, 31);\nconsole.log(\"B writes:\", storage.write(tokenB, \"from B\"));\nconsole.log(\"A writes after a long pause:\", storage.write(tokenA, \"from A\"));\nconsole.log(\"final value:\", storage.value);",
        "explanation": "The storage keeps the highest token seen. B writes with token 2, then A wakes up and writes with its old token 1, which is rejected. The final value is B's. This is the failure case and its handling: the resource, not the lock, enforces exclusion."
      },
      {
        "title": "Redis acquire and safe release (shell; needs a running Redis, not run here)",
        "language": "bash",
        "code": "redis-cli SET lock:reindex worker-1 NX PX 30000\n\nredis-cli EVAL \"if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end\" 1 lock:reindex worker-1",
        "explanation": "Syntax checked only, because it needs a live Redis. The first command sets the key only if absent (NX) with a 30-second expiry (PX 30000) and the owner value worker-1. The EVAL deletes the key only if the stored value still equals the caller's owner value, in one atomic step. In real code the owner value is a random id per acquire."
      }
    ],
    "howItWorks": "1. **Acquire**: atomically write a key with an owner id and an expiry, only if absent (Redis SET NX PX, a SQL INSERT or UPDATE guarded by expires_at, an etcd or ZooKeeper lease). On success the store also returns a monotonically increasing token (a Redis INCR counter, a SQL sequence, an etcd revision).\n2. **Work**: do the protected task. For anything longer than a fraction of the TTL, renew the lease periodically, and stop immediately if a renewal fails.\n3. **Write with the token**: every write to the protected resource includes the token; the resource rejects tokens lower than the highest it has seen.\n4. **Release**: conditional delete, only if the owner value still matches. If the lock already expired, the release is a no-op.\n5. **Losers**: wait with jittered backoff, skip this run, or fail fast. Skipping is usually right for periodic jobs.\n\nDatabase variant: a row per lock with owner, token and expires_at. Acquire with an UPDATE ... WHERE expires_at < now() that increments the token and checks the affected row count; this needs no extra infrastructure and shares the transaction with your data. Postgres advisory locks are a related option that release when the session ends.",
    "diagram": "  worker A          lock store            storage (checks tokens)\n     |  acquire         |                          |\n     |----------------->| token=1, TTL 30s         |\n     |                  |                          |\n     |  (pause 60s)     |  lease expires           |\n  worker B              |                          |\n     |  acquire         |                          |\n     |----------------->| token=2                  |\n     |  write(token=2)  |                          |\n     |-------------------------------------------->| accept (max=2)\n     |                                             |\n     |  A wakes up                                 |\n     |  write(token=1)                             |\n     |-------------------------------------------->| REJECT (1 < 2)",
    "whyItExists": "Some work is unsafe or wasteful to run in parallel: schedulers that may fire on several nodes, index rebuilds, migrations, per-tenant jobs. With many machines there is no shared memory to hold a mutex, so a shared store acts as the referee. Leases exist because machines crash, and a lock that waits forever for a dead holder is an outage.",
    "whenToUse": "Use a lock for coarse, infrequent jobs where a duplicate hurts or wastes real money: nightly batch runs, leader-like tasks, one-at-a-time tenant migrations, scheduled syncs on a multi-node scheduler. A simple lease is enough when a rare double run is merely wasteful. Add fencing tokens, or move to a consensus-based store, when a double run could corrupt data.",
    "whenNotToUse": "Avoid locks when a unique constraint, a compare-and-set update, an idempotent operation or a single-consumer queue partition gives the same safety; those have no lease to expire and are easier to reason about. Do not lock on a hot path that runs many times per second, since the lock store becomes a bottleneck and a failure point. Do not use a lease-based lock as the only protection for correctness-critical writes.",
    "commonMistakes": [
      "Acquiring a lock without an expiry, so a crashed holder blocks everyone indefinitely.",
      "Releasing with an unconditional DEL, which can delete a lock that now belongs to another worker; use an owner value and an atomic compare-and-delete.",
      "Assuming the lock is held for the whole critical section, ignoring pauses that outlive the lease; use fencing tokens checked by the resource.",
      "Picking a TTL of an hour 'to be safe', so one crash stalls the job for an hour; use a short TTL with renewal.",
      "Treating a failure to reach the lock store as 'no one holds it' and proceeding anyway.",
      "Using the same lock for correctness and for efficiency without deciding which, and then trusting a single Redis for correctness.",
      "Waiters polling in a tight loop with no jitter, creating load spikes on the lock store."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the timeline of worker A pausing 60 seconds while holding a 30-second lease and worker B acquiring after expiry. Mark the moment both are in the critical section, and where a fencing token would stop A."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the first example with renew(who, token, now) that extends the lease only if the caller is still the owner and the lease has not expired. Show a renewal that succeeds, and one that fails after expiry and makes the worker stop."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a scheduled 'nightly digest' job run by three worker processes. Implement the lock as a SQLite or Postgres row with owner, token and expires_at, so only one process runs per night and a killed holder is replaced after the TTL."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: pause the holder past its TTL, release with the wrong owner, crash it mid-job, and make the lock store unreachable. For each, show what the system does, and prove with a token-checking resource that a stale write is rejected."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page decision record 'Do we need a distributed lock here?': the protected resource, whether the lock is for efficiency or correctness, alternatives considered (constraint, idempotency, single consumer), the chosen store, TTL and renewal policy, fencing plan, and what happens when the lock store is down."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why must a distributed lock expire?",
        "answer": "A crashed or partitioned holder cannot release it, so without expiry everyone would wait forever. A lease bounds that wait. The price is that a holder can lose the lock while still running, which is why expiry alone is not safe for correctness."
      },
      {
        "question": "What happens if a worker pauses longer than its lease?",
        "answer": "The lease expires and another worker acquires the lock; when the first wakes up it may still write, so two workers run the critical section. I prevent the damage with a fencing token that the resource checks, and I keep critical sections short and abort if a renewal fails."
      },
      {
        "question": "What is a fencing token?",
        "answer": "A number that increases with every successful lock grant. The holder sends it with each write, and the protected resource rejects any token lower than the highest it has seen. That moves enforcement from the unreliable client to the resource."
      },
      {
        "question": "How do you release a lock safely?",
        "answer": "Store a unique owner value when acquiring and delete only if the value still matches, atomically (a Lua script in Redis, a conditional DELETE in SQL). This prevents deleting a lock that has since been granted to someone else."
      },
      {
        "question": "Is a single-Redis lock good enough?",
        "answer": "For efficiency locks, where a rare double run is only wasteful, yes. For correctness, no: failover can lose the key and pauses can outlive the lease. There I use fencing tokens or a consensus store like etcd or ZooKeeper, or I remove the need for a lock."
      },
      {
        "question": "What would you use instead of a lock?",
        "answer": "A unique constraint or compare-and-set update so the database decides, an idempotent operation so a double run is harmless, or a queue with one consumer per partition. These avoid leases, expiry and the stale-holder problem."
      },
      {
        "question": "How do you pick a TTL?",
        "answer": "A bit longer than the normal duration of the work, plus a margin for slowness, with periodic renewal for long jobs. Too short causes spurious loss of the lock; too long makes crash recovery slow. I also measure the real duration distribution rather than guessing."
      },
      {
        "question": "The lock service is down. What should workers do?",
        "answer": "Fail closed for correctness-critical work: do not proceed, back off with jitter, and alert. For efficiency-only locks you may choose to proceed and rely on idempotency, but that must be a deliberate, documented decision."
      }
    ],
    "relatedTopics": [
      "duplicate-task-prevention",
      "task-scheduling",
      "idempotent-workers",
      "worker-architecture"
    ],
    "keywords": [
      "lock",
      "lease",
      "fencing token",
      "Redis",
      "mutual exclusion",
      "TTL",
      "Redlock"
    ]
  },
  {
    "id": "dead-letter-queues",
    "title": "Dead-letter queues",
    "level": "advanced",
    "description": "Phase 12 (Distributed AI workflows): a holding area for messages and jobs that keep failing, so one bad item cannot block everything and nothing is silently lost.",
    "explanation": "A **queue** hands work (messages, jobs) from producers to workers. A **dead-letter queue (DLQ)** is a second queue that receives messages the main queue gave up on. The rule is simple: if a message has been tried N times and still fails, stop retrying and park it somewhere durable where a human or a tool can inspect it. Nothing is dropped, and nothing blocks the line.\n\nWhy this matters: queues are built to redeliver. If a worker crashes or a call times out, the message comes back. That is good for transient problems (a 503, a network blip). It is catastrophic for **permanent** ones. A **poison message** is a message that can never succeed, such as malformed JSON, a missing required field, or a record that triggers a bug. Without a limit, it is retried forever, burns capacity, floods logs, and, on queues that preserve order, blocks every message behind it (**head-of-line blocking**).\n\nThe mental model has three parts:\n- **Retry policy**: how many attempts (commonly 3 to 10), with exponential backoff and jitter between them, so transient faults heal on their own.\n- **Dead-lettering rule**: after the attempt limit, or immediately for errors you classify as permanent, move the message to the DLQ together with metadata: the original payload, the error, the attempt count, the timestamp, and the source queue.\n- **Redrive**: after the cause is fixed (a code bug, a bad upstream record corrected, a provider outage over), push DLQ messages back to the source queue. Redrive is the half that people forget to build.\n\nClassify errors before you count them. Transient (timeouts, 429, 503, lock contention) deserve retries. Permanent (validation failure, 400/404 from the API, unparseable body, business-rule rejection) should go to the DLQ on the first attempt: retrying cannot help and only delays the alert. Unknown errors default to transient with a cap. For AI workflows add one more class: a model returning invalid structured output or tripping a content filter is usually permanent for that input, but a rate limit is transient.\n\nVendors differ in the details. Amazon SQS has a configurable `maxReceiveCount` and a redrive policy pointing at a DLQ (a DLQ for a standard queue must itself be a standard queue); the DLQ retention period should be longer than the source queue's, because the message keeps its original enqueue timestamp. RabbitMQ uses dead-letter exchanges triggered by rejection, TTL expiry or queue length limits. Kafka has no built-in DLQ: you publish failed records to a separate topic yourself. Temporal and similar workflow engines model it differently, as a failed activity or workflow that stays visible for inspection and reset. Check your broker's semantics before designing around them.\n\nA DLQ is a **monitored inbox, not a graveyard**. Alert on depth greater than zero (or on age of the oldest message), have an owner, and set a policy: who triages, how fast, and when messages are discarded. A DLQ nobody reads is just data loss with extra storage cost. Also treat DLQ contents as sensitive: they hold real customer payloads, so apply the same access control, encryption and retention rules as the main queue.\n\n**What actually goes wrong in production**\n\n1. **The DLQ fills silently.** A schema change upstream makes 100% of messages fail for two days, and nobody looked. Fix: alert on DLQ depth and oldest-message age, page when the rate of arrival spikes, and include the DLQ in the on-call dashboard.\n2. **A transient outage dead-letters healthy messages.** The provider is down for 20 minutes, three retries burn in 30 seconds, and thousands of good messages land in the DLQ. Fix: exponential backoff with a long enough total window, a circuit breaker so workers stop consuming during an outage, and a bulk redrive tool for after the incident.\n3. **Redrive creates a duplicate storm or re-poisons the queue.** You blindly redrive a thousand messages, the bug is not actually fixed, and they bounce right back; or half had already been processed before the failure. Fix: workers must be idempotent, redrive in small batches with a rate limit, and test with a single message first.\n4. **The poison message is retried forever** because the attempt counter is lost (an in-memory counter resets on restart) or the visibility timeout is shorter than the processing time, so the message reappears mid-processing. Fix: use the broker's receive count, not your own, and set the visibility timeout above the worst-case processing time.\n5. **DLQ messages expire before anyone triages them.** Retention on the DLQ is the same as the source queue, so a weekend incident erases the evidence. Fix: longer retention on the DLQ, and an archive step (for example to object storage) for anything you must keep.\n\nRule of thumb for a forward deployed engineer: when you hand a system to a customer, the DLQ, its alarm and its redrive command are part of the deliverable. The runbook should say what each DLQ is for, who owns it, and the exact command to inspect and redrive.",
    "analogy": "A mail sorting office has a 'return to sender / undeliverable' bin. Letters with unreadable addresses go there instead of circling the building forever, and a clerk checks the bin daily, fixes what can be fixed, and re-sends it.",
    "examples": [
      {
        "title": "Poison message, DLQ, then redrive (runnable, offline)",
        "code": "const MAX_ATTEMPTS = 3;\nconst queue = [\n  { id: \"m1\", body: { orderId: 1 }, attempts: 0 },\n  { id: \"m2\", body: { orderId: null }, attempts: 0 },\n  { id: \"m3\", body: { orderId: 3 }, attempts: 0 },\n];\nconst deadLetters = [];\n\nfunction handle(message) {\n  if (message.body.orderId === null) throw new Error(\"orderId is required\");\n  return \"processed order \" + message.body.orderId;\n}\n\nfunction drain() {\n  while (queue.length > 0) {\n    const message = queue.shift();\n    message.attempts += 1;\n    try {\n      console.log(message.id, handle(message));\n    } catch (error) {\n      message.lastError = error.message;\n      if (message.attempts >= MAX_ATTEMPTS) {\n        deadLetters.push(message);\n        console.log(message.id, \"-> DLQ after\", message.attempts, \"attempts:\", error.message);\n      } else {\n        queue.push(message);\n      }\n    }\n  }\n}\n\ndrain();\nconsole.log(\"DLQ depth:\", deadLetters.length);\n\ndeadLetters[0].body.orderId = 2;\nconst redriven = deadLetters.splice(0).map((m) => ({ ...m, attempts: 0 }));\nqueue.push(...redriven);\ndrain();\nconsole.log(\"DLQ depth after redrive:\", deadLetters.length);",
        "explanation": "Message m2 has no orderId, so it fails every time. It is retried up to 3 times and then parked in the DLQ instead of blocking m3 or looping forever. After the data is fixed, redrive moves it back with a fresh attempt count and it succeeds. This is a simulation with in-memory arrays; a real broker tracks the attempt count and storage for you.",
        "walkthrough": [
          {
            "code": "const MAX_ATTEMPTS = 3;",
            "explanation": "The retry budget. After this many failures a message is considered dead, not just unlucky."
          },
          {
            "code": "message.attempts += 1;",
            "explanation": "Every delivery counts. In production use the broker's receive count so the number survives worker restarts."
          },
          {
            "code": "if (message.attempts >= MAX_ATTEMPTS) { deadLetters.push(message); }",
            "explanation": "At the limit the message leaves the main queue and is stored with its last error. Healthy messages keep flowing."
          },
          {
            "code": "else { queue.push(message); }",
            "explanation": "Below the limit the message goes back for another try. Real systems add a backoff delay here."
          },
          {
            "code": "const redriven = deadLetters.splice(0).map((m) => ({ ...m, attempts: 0 }));",
            "explanation": "Redrive: empty the DLQ and reset the attempt counter. Only do this after fixing the cause, otherwise the messages come straight back."
          }
        ]
      },
      {
        "title": "Classify transient vs permanent errors before dead-lettering (Python)",
        "language": "python",
        "code": "import time\n\nclass Transient(Exception):\n    pass\n\nclass Permanent(Exception):\n    pass\n\ndef process(msg, calls):\n    calls[msg[\"id\"]] = calls.get(msg[\"id\"], 0) + 1\n    if msg[\"kind\"] == \"flaky\" and calls[msg[\"id\"]] < 3:\n        raise Transient(\"503 from upstream\")\n    if msg[\"kind\"] == \"poison\":\n        raise Permanent(\"schema violation: amount is not a number\")\n    return \"ok\"\n\ndef run(messages, max_receives=5):\n    calls, dlq = {}, []\n    for msg in messages:\n        for attempt in range(1, max_receives + 1):\n            try:\n                print(msg[\"id\"], process(msg, calls), \"on attempt\", attempt)\n                break\n            except Permanent as err:\n                dlq.append({\"message\": msg, \"reason\": str(err), \"attempts\": attempt, \"at\": time.time()})\n                break\n            except Transient as err:\n                if attempt == max_receives:\n                    dlq.append({\"message\": msg, \"reason\": str(err), \"attempts\": attempt, \"at\": time.time()})\n    return dlq\n\ndlq = run([{\"id\": \"a\", \"kind\": \"good\"}, {\"id\": \"b\", \"kind\": \"flaky\"}, {\"id\": \"c\", \"kind\": \"poison\"}])\nfor item in dlq:\n    print(\"DLQ:\", item[\"message\"][\"id\"], \"|\", item[\"reason\"], \"| attempts:\", item[\"attempts\"])\nassert len(dlq) == 1 and dlq[0][\"attempts\"] == 1",
        "explanation": "A flaky message succeeds on its third attempt and never touches the DLQ. A poison message raises a permanent error, so it is dead-lettered on attempt 1 with a reason, instead of wasting four more retries. The DLQ record keeps the original message, the reason, the attempt count and a timestamp, which is what a human needs to triage. The final assert checks that only the poison message was parked."
      },
      {
        "title": "SQS queue with a DLQ and redrive (config, not runnable here)",
        "language": "yaml",
        "code": "Resources:\n  OrdersDLQ:\n    Type: AWS::SQS::Queue\n    Properties:\n      QueueName: orders-dlq\n      MessageRetentionPeriod: 1209600\n  OrdersQueue:\n    Type: AWS::SQS::Queue\n    Properties:\n      QueueName: orders\n      VisibilityTimeout: 120\n      RedrivePolicy:\n        deadLetterTargetArn: !GetAtt OrdersDLQ.Arn\n        maxReceiveCount: 5\n  OrdersDLQAlarm:\n    Type: AWS::CloudWatch::Alarm\n    Properties:\n      AlarmName: orders-dlq-not-empty\n      Namespace: AWS/SQS\n      MetricName: ApproximateNumberOfMessagesVisible\n      Dimensions:\n        - Name: QueueName\n          Value: orders-dlq\n      Statistic: Maximum\n      Period: 60\n      EvaluationPeriods: 1\n      Threshold: 0\n      ComparisonOperator: GreaterThanThreshold",
        "explanation": "A CloudFormation-style sketch of the well-known SQS pattern: the source queue's redrive policy sends a message to the DLQ after 5 receives, the DLQ keeps messages for 14 days, and an alarm fires as soon as anything is visible in it. It is configuration only and was not deployed; property names follow AWS CloudFormation but check current docs before use."
      }
    ],
    "howItWorks": "The flow, step by step:\n1. A worker receives a message. The broker hides it for a **visibility timeout** (SQS) or waits for an ack (RabbitMQ), and increments the delivery count.\n2. On success the worker acknowledges or deletes the message.\n3. On failure (exception, nack, or timeout with no ack) the message becomes visible again, often after a backoff delay.\n4. When the delivery count exceeds the limit, the broker, or your worker for brokers without native support, moves the message to the DLQ with context.\n5. An alarm on DLQ depth notifies a human. They inspect, fix the cause, then redrive.\n\nTwo details decide whether it works. First, **idempotency**: redelivery means a message can be processed twice (the worker finished the work but crashed before acking), so handlers must tolerate repeats. Second, **ordering**: FIFO queues with message groups block the whole group behind a failing message, so a tight retry limit and a DLQ matter even more there.\n\nFor AI pipelines, enrich the DLQ record: the prompt or input id, model and version, the validation error from the output parser, and any request id from the provider. That turns a vague 'job failed' into something you can reproduce.",
    "diagram": "  producer\n     |\n     v\n+-----------+  receive  +---------+  ok   +------+\n| main queue| --------> | worker  | ----> | ack  |\n+-----------+           +---------+       +------+\n   ^     |                   | fail\n   |     | count > max       v\n   |     |             retry w/ backoff\n   |     v                   |\n   |  +-------+<------------+ (permanent error:\n   |  |  DLQ  |               go straight here)\n   |  +-------+\n   |      | alarm: depth > 0, oldest age\n   |      v\n   |  human inspects, fixes cause\n   +------ redrive (small batch, idempotent)",
    "whyItExists": "Distributed systems redeliver by design, which means a message that can never succeed would otherwise loop forever, waste capacity and hide healthy work behind it. A DLQ separates the 'keep trying' path from the 'needs a human' path, so throughput stays healthy while failures are preserved with evidence. The alternative of dropping failed messages loses data; the alternative of retrying forever causes outages. The DLQ is the controlled middle.",
    "whenToUse": "Use one on every queue or event stream where messages represent real work or data you cannot afford to lose: orders, payments, webhook events, document-processing jobs, LLM batch jobs. Add one whenever a consumer calls an external system that can fail in ways retries will not fix. Set it up on day one, because retrofitting it after the first incident means the first incident has no evidence.",
    "whenNotToUse": "Do not use a DLQ as a substitute for fixing bugs or for flow control. If most messages go there, your consumer is broken and the alarm should be the signal, not the storage. For purely synchronous request/response calls there is no queue, so use an error response and a retry policy instead. For fire-and-forget telemetry where loss is acceptable, dropping after retries is cheaper than owning a triage process. And if messages are safe to discard after a time limit (a stale price tick), use a TTL, not a DLQ.",
    "commonMistakes": [
      "Creating a DLQ with no alarm and no owner, so failures pile up for weeks unnoticed.",
      "Retrying permanent errors (a 400 or a validation failure) the full retry count instead of dead-lettering immediately.",
      "Keeping the attempt counter in worker memory, so a restart resets it and a poison message loops forever.",
      "Setting the visibility timeout shorter than the real processing time, which makes healthy messages reappear and look like failures or duplicates.",
      "Giving the DLQ the same short retention as the source queue, so messages expire before anyone triages them.",
      "Redriving the whole DLQ at once without idempotent handlers or a rate limit, causing duplicate side effects or a second outage.",
      "Dropping the context: dead-lettering the bare payload without the error, attempt count and source, which makes triage guesswork."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Understand it: draw the lifecycle of one message through a main queue, three failed attempts and a DLQ. Label where the attempt count lives, where backoff happens, and which of these errors would dead-letter on the first attempt: a 503, a 400 with a validation message, a timeout, an unparseable JSON body."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a small version: extend the in-memory queue from the first example with exponential backoff (store a notBefore time on each message), a reason field on dead-lettered messages, and a redrive(limit) function that moves at most N messages back. Write assertions that a redriven message that fails again returns to the DLQ."
      },
      {
        "difficulty": "Medium",
        "prompt": "Apply in a project: build a document-ingestion pipeline for a customer, where each uploaded PDF becomes a job, a worker extracts text and calls a model, and bad files must not block the batch. Run it against a local SQLite table or a file-based queue, produce a DLQ with reasons, and write a script that prints a triage summary grouped by reason."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: simulate (a) a provider outage lasting longer than your total retry window, (b) a worker that crashes after doing the work but before acking, and (c) a redrive of messages that were already processed. Record what each does to your DLQ and to downstream data, then fix the design so none of them causes data loss or duplicate side effects."
      },
      {
        "difficulty": "Hard",
        "prompt": "Document it: write the one-page DLQ runbook for a customer handover. It must cover what each DLQ is for, who owns it, the alarm thresholds and who gets paged, the exact commands to inspect a message and to redrive a batch, how to tell transient from permanent failures, the retention period, and when it is acceptable to discard messages."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a dead-letter queue and why use one?",
        "answer": "A DLQ holds messages that exceeded their retry limit or failed with a permanent error. It prevents poison messages from looping forever or blocking healthy ones, while keeping the failed data for inspection and replay instead of dropping it."
      },
      {
        "question": "What is a poison message?",
        "answer": "A message that can never be processed successfully, for example malformed data or one that triggers a deterministic bug. Retrying does not help, so it should be dead-lettered quickly and not retried until the limit if you can classify it as permanent."
      },
      {
        "question": "How do you choose the max receive count?",
        "answer": "Base it on the transient failures you expect to heal: enough attempts with backoff to cover a normal blip (often 3 to 10), but not so many that a poison message wastes capacity. The total retry window should exceed typical outage length for your dependencies, and a circuit breaker can handle longer ones."
      },
      {
        "question": "A DLQ suddenly has 5,000 messages. What do you do?",
        "answer": "First stop the bleeding: check whether new failures are still arriving and whether it is an outage or a bug. Sample messages to find the common reason, fix or wait out the cause, test a redrive with one message, then redrive in rate-limited batches. Afterwards add an alarm or fix so it is caught sooner."
      },
      {
        "question": "Why must consumers be idempotent when you use DLQs and redrive?",
        "answer": "Delivery is at-least-once, so a message may be processed twice if a worker dies before acking, and a redrive can replay messages that partly succeeded. Idempotency, for example a dedupe key or an upsert, makes the repeat harmless."
      },
      {
        "question": "What should a DLQ record contain beyond the payload?",
        "answer": "The error or reason, attempt count, timestamps, source queue, a correlation or request id, and the code or model version. With these, triage is a lookup instead of a reproduction exercise."
      },
      {
        "question": "Kafka has no built-in DLQ. How would you do it?",
        "answer": "Catch the failure in the consumer, publish the record plus error metadata to a separate dead-letter topic, and commit the offset so the partition keeps moving. Add a consumer or tool to inspect and replay that topic, and monitor its lag and growth."
      },
      {
        "question": "Would you ever auto-redrive a DLQ?",
        "answer": "Rarely. Automatic redrive after a delay can help with a known transient class, but it risks loops and duplicate effects if the cause is not fixed. I prefer a deliberate, rate-limited, human-triggered redrive after confirming the fix, with an automatic path only for explicitly classified transient failures."
      }
    ],
    "relatedTopics": [
      "job-queues",
      "idempotent-workers",
      "workflow-retries",
      "message-queues",
      "recovery-from-system-failures"
    ],
    "keywords": [
      "DLQ",
      "poison message",
      "redrive",
      "max receive count",
      "visibility timeout",
      "at-least-once delivery",
      "head-of-line blocking"
    ]
  },
  {
    "id": "workflow-monitoring",
    "title": "Workflow monitoring",
    "level": "advanced",
    "description": "Phase 12 (Distributed AI workflows): watching long-running workflows so you notice stuck, slow or failing ones before the customer does.",
    "explanation": "A **workflow** is a multi-step process that may run for seconds or days: ingest a document, call a model, wait for approval, write results. **Workflow monitoring** is how you see, at any moment, what is running, what is stuck and what is failing. It is different from monitoring a web server, where a request is either quick or an error. A workflow can be perfectly 'healthy' by every server metric while one customer's run has been silently waiting for six hours.\n\nThree kinds of signal, often called the pillars of observability:\n- **Metrics**: numbers over time (counts by status, durations, queue depth). Cheap, good for dashboards and alerts.\n- **Logs**: timestamped event records per step. Good for 'what happened to run 8431'.\n- **Traces**: a request or run followed across services with one **correlation id**. Good for 'where did the time go'.\nFor workflows you need all three, tied together by a workflow or run id that appears in every log line and span.\n\nThe metrics that matter for workflows:\n- **Counts by status** (running, completed, failed, waiting, cancelled) at this moment.\n- **Age of the oldest running workflow** and **time since last progress** per workflow. This is the stuck detector.\n- **Queue backlog** and **age of the oldest queued task**: tells you whether workers are keeping up.\n- **Failure rate per activity (step)**, not just overall, so you know which dependency is hurting.\n- **Duration percentiles** (p50, p95, p99): averages hide the slow tail that customers actually notice.\n- **Retry counts** and **DLQ depth**: rising retries are an early warning before failures.\n- **Cost and token usage** for AI steps, because a loop can burn money while looking healthy.\n\n**Stuck versus slow versus failed.** A failed workflow is loud: it has an error. A **stuck** workflow is silent: it is marked running, but nothing has happened for longer than it should, for example a worker died holding a task, a signal never arrived, or a timer was lost. You detect stuck by comparing the current time with a **last-progress timestamp**, using a threshold per workflow type (a 30-second job silent for 10 minutes is stuck; an approval workflow silent for 2 days may be normal). Each workflow type needs its own expected-duration budget, ideally from observed p99 times plus margin.\n\n**Alert on symptoms, not causes.** Good alerts describe what a user or the business feels: 'workflows silent for over 30 minutes: 12', 'p95 end-to-end time above 5 minutes for 15 minutes', 'failure rate above 20% on call_llm for 10 minutes', 'DLQ not empty'. Bad alerts fire on every single failure or every CPU spike, so people learn to ignore them (**alert fatigue**). Pair each alert with a runbook link and a clear severity: page for customer impact now, ticket for slow-burn problems.\n\nTools vary, but the pattern is stable. Workflow engines such as Temporal and Airflow expose their own UIs and metrics for status and history. Prometheus-style metrics with Grafana dashboards, or a hosted equivalent, cover counts and percentiles; OpenTelemetry is a common vendor-neutral way to emit traces and metrics. Whatever the stack, emit structured logs (JSON with run id, step, attempt, duration, outcome) so you can query them.\n\n**What actually goes wrong in production**\n\n1. **Silent stuck workflows.** A worker crashes mid-task and the task lease is never released. Dashboards show 'running: 40' forever. Fix: track last-progress time, alert on silence beyond a per-type threshold, and add heartbeats from long steps so the engine can reclaim them.\n2. **Averages hide the pain.** Mean duration looks fine at 2 seconds while p99 is 90 seconds because one provider is slow for 3% of calls. Fix: dashboard and alert on percentiles, and break latency down per activity.\n3. **Alert storms.** A provider outage triggers 500 alerts, one per failed workflow, and the on-call engineer mutes the channel. Fix: alert on aggregate rates with a duration, group by cause, and add inhibition so a downstream alert is suppressed when the root-cause alert is firing.\n4. **No correlation id.** A customer says 'my report never arrived' and logs from five services cannot be tied together. Fix: generate the workflow id at the start, propagate it through every call, queue message and log line, and expose a lookup by customer reference.\n5. **High-cardinality metrics blow up cost.** Someone tags a metric with workflow id or user id and the metrics store falls over. Fix: keep ids in logs and traces, keep metric labels to small sets (workflow type, activity, status), and sample traces if volume is high.\n\nFor a customer handover, deliver a dashboard with the handful of charts above, a short list of alerts each with an owner and a runbook, and a documented way to find one run by its business reference. People inheriting your system should be able to answer 'is it healthy' in under a minute.",
    "analogy": "A factory control room shows each machine as running, idle or jammed, with a light that turns red if a conveyor has not moved in five minutes. You do not need an alarm for every dropped bolt, only for the line that has stopped.",
    "examples": [
      {
        "title": "Detect stuck workflows from metrics (runnable, offline)",
        "code": "const now = 10_000;\nconst metrics = [\n  { id: \"wf-1\", status: \"running\", startedAt: 9_900, lastProgressAt: 9_990 },\n  { id: \"wf-2\", status: \"running\", startedAt: 5_000, lastProgressAt: 5_200 },\n  { id: \"wf-3\", status: \"running\", startedAt: 9_000, lastProgressAt: 9_100 },\n  { id: \"wf-4\", status: \"failed\", startedAt: 8_000, lastProgressAt: 8_050 },\n  { id: \"wf-5\", status: \"completed\", startedAt: 7_000, lastProgressAt: 7_300 },\n];\n\nfunction findStuck(workflows, nowSeconds, maxSilenceSeconds) {\n  return workflows\n    .filter((w) => w.status === \"running\" && nowSeconds - w.lastProgressAt > maxSilenceSeconds)\n    .map((w) => ({ id: w.id, silentFor: nowSeconds - w.lastProgressAt }));\n}\n\nfunction summarize(workflows, nowSeconds) {\n  const counts = {};\n  for (const w of workflows) counts[w.status] = (counts[w.status] ?? 0) + 1;\n  const running = workflows.filter((w) => w.status === \"running\");\n  const oldestAge = running.length ? Math.max(...running.map((w) => nowSeconds - w.startedAt)) : 0;\n  return { counts, oldestRunningAgeSeconds: oldestAge };\n}\n\nconsole.log(summarize(metrics, now));\nconst stuck = findStuck(metrics, now, 600);\nconsole.log(\"stuck:\", stuck);\nif (stuck.length > 0) console.log(\"ALERT: \" + stuck.length + \" workflow(s) silent for over 600s\");",
        "explanation": "A snapshot of five workflows stands in for what a metrics query or engine API would return. summarize() builds the status counts and oldest running age for a dashboard; findStuck() flags running workflows with no progress for over 600 seconds. wf-2 and wf-3 are stuck even though their status says running, while wf-1 is fine. Time is passed in as a parameter so the logic is deterministic and testable.",
        "walkthrough": [
          {
            "code": "{ id: \"wf-2\", status: \"running\", startedAt: 5_000, lastProgressAt: 5_200 }",
            "explanation": "Each workflow records when it started and when it last made progress. Status alone cannot reveal a stuck run."
          },
          {
            "code": "w.status === \"running\" && nowSeconds - w.lastProgressAt > maxSilenceSeconds",
            "explanation": "Stuck means running and silent for longer than the threshold. Failed or completed workflows are excluded on purpose."
          },
          {
            "code": "counts[w.status] = (counts[w.status] ?? 0) + 1;",
            "explanation": "A count by status gives the dashboard its first chart. Sudden growth in running or failed is the first visible symptom."
          },
          {
            "code": "Math.max(...running.map((w) => nowSeconds - w.startedAt))",
            "explanation": "Age of the oldest running workflow is a classic health number: it only grows when something is wedged."
          },
          {
            "code": "if (stuck.length > 0) console.log(\"ALERT: ...\")",
            "explanation": "One aggregate alert about the symptom, not one alert per workflow. Pass the list in the alert body for triage."
          }
        ]
      },
      {
        "title": "Failure rate and p95 per activity, with a guarded alert (Python)",
        "language": "python",
        "code": "import math\n\ndef percentile(values, p):\n    ordered = sorted(values)\n    rank = math.ceil(p / 100 * len(ordered))\n    return ordered[max(rank - 1, 0)]\n\ndef evaluate(events, window_start, min_samples=5, max_failure_rate=0.3):\n    recent = [e for e in events if e[\"t\"] >= window_start]\n    alerts = []\n    for activity in sorted({e[\"activity\"] for e in recent}):\n        rows = [e for e in recent if e[\"activity\"] == activity]\n        failures = sum(1 for e in rows if not e[\"ok\"])\n        rate = failures / len(rows)\n        p95 = percentile([e[\"ms\"] for e in rows], 95)\n        print(f\"{activity}: n={len(rows)} failure_rate={rate:.0%} p95={p95}ms\")\n        if len(rows) >= min_samples and rate > max_failure_rate:\n            alerts.append(f\"{activity} failing {rate:.0%} over {len(rows)} runs\")\n    return alerts\n\nevents = [{\"t\": 100 + i, \"activity\": \"call_llm\", \"ok\": i % 2 == 0, \"ms\": 800 + i * 50} for i in range(10)]\nevents += [{\"t\": 100 + i, \"activity\": \"save_result\", \"ok\": True, \"ms\": 20 + i} for i in range(10)]\nevents += [{\"t\": 1, \"activity\": \"save_result\", \"ok\": False, \"ms\": 9000}]\nalerts = evaluate(events, window_start=50)\nprint(\"alerts:\", alerts)\nassert alerts == [\"call_llm failing 50% over 10 runs\"]",
        "explanation": "Events are grouped per activity inside a time window. The alert fires only when there are enough samples (min_samples) and the failure rate exceeds 30%, which avoids paging on 1 failure out of 2 runs. The old failed save_result event is outside the window and ignored, so stale history does not trigger alerts. Percentile uses the nearest-rank method."
      },
      {
        "title": "Prometheus-style alert rules for a workflow engine (config, not runnable here)",
        "language": "yaml",
        "code": "groups:\n  - name: workflow-health\n    rules:\n      - alert: WorkflowsStuck\n        expr: count(workflow_running == 1 and (time() - workflow_last_progress_timestamp_seconds) > 1800) > 0\n        for: 5m\n        labels:\n          severity: page\n        annotations:\n          summary: \"Workflows running with no progress for over 30 minutes\"\n          runbook: \"https://example.com/runbooks/stuck-workflows\"\n      - alert: ActivityFailureRateHigh\n        expr: sum(rate(workflow_activity_total{outcome=\"failed\"}[10m])) by (activity) / sum(rate(workflow_activity_total[10m])) by (activity) > 0.2\n        for: 10m\n        labels:\n          severity: page\n        annotations:\n          summary: \"Activity {{ $labels.activity }} failing over 20%\"\n          runbook: \"https://example.com/runbooks/activity-failures\"\n      - alert: DeadLetterQueueNotEmpty\n        expr: dlq_messages_visible > 0\n        for: 5m\n        labels:\n          severity: ticket\n        annotations:\n          summary: \"Dead-letter queue has messages\"\n          runbook: \"https://example.com/runbooks/dlq\"",
        "explanation": "Example alerting rules in Prometheus format. The metric names (workflow_running, workflow_last_progress_timestamp_seconds, workflow_activity_total, dlq_messages_visible) are hypothetical; your engine or exporter will name them differently. Each rule uses a for: duration so a brief spike does not page, and a runbook annotation so the responder knows what to do. Syntax was not validated against a live Prometheus."
      }
    ],
    "howItWorks": "Instrumentation happens in three places. The **workflow engine or orchestrator** emits status transitions and durations. **Workers and activities** emit per-step counters (started, succeeded, failed, retried), latency histograms and heartbeats. **Queues and dependencies** expose depth, oldest-message age and error rates.\n\nA collector scrapes or receives these, stores them as time series, and a rule engine evaluates alert conditions on a schedule. A condition combines a query, a threshold and a duration: 'this must hold for 10 minutes before firing'. When it fires, an alert manager deduplicates, groups, routes to the right channel, and attaches the runbook.\n\nStuck detection needs a **progress signal**. For short steps, the step completion event updates last-progress. For long steps (an hour-long model batch), the worker sends a periodic **heartbeat**; no heartbeat within the timeout means the engine treats the task as lost and reschedules it. This is why timeouts and heartbeats are part of monitoring, not only of retry logic.",
    "diagram": " workflow engine        workers / activities     queues / APIs\n  status changes         step ok/fail/retry       depth, oldest age\n  durations              latency, heartbeats      error rates\n        |                       |                       |\n        +-----------+-----------+-----------+-----------+\n                    v\n          +-------------------+   structured logs (run id)\n          | metrics + traces  |<--------------------------\n          +-------------------+\n                    |\n         +----------+-----------+\n         v                      v\n   dashboard            alert rules (query + threshold + for)\n   counts, p95,                 |\n   oldest age                   v\n                         alert manager -> page / ticket\n                                |\n                                v\n                           runbook link",
    "whyItExists": "Long-running distributed work fails in ways a single request does not: it stalls without an error, partly completes, or degrades slowly. Without monitoring the customer is the alarm system, and you learn about problems from an angry email days later. Monitoring turns unknown unknowns into numbers you can alert on, and gives you the evidence to run incident response and root-cause analysis instead of guessing.",
    "whenToUse": "Set up workflow monitoring before go-live for any process that runs unattended, crosses services, calls paid or rate-limited APIs, or has a customer-facing deadline. It is especially valuable for AI workflows, where cost, latency and quality drift without any crash. In a handover, it is what allows the customer's team to operate what you built without you.",
    "whenNotToUse": "Do not build a heavy custom monitoring platform for a one-off script or a prototype with one user; logs and a simple query may be enough. Do not alert on every error or every metric you can collect, because noisy alerts are worse than none. And do not use monitoring as a substitute for correctness: it detects problems, it does not make steps idempotent or retries safe. If the engine already provides a good UI and metrics (Temporal, Airflow, cloud workflow services), start with those before writing your own.",
    "commonMistakes": [
      "Monitoring only server health (CPU, memory) and not workflow state, so stuck runs are invisible.",
      "Using one global timeout for all workflow types instead of a threshold per type based on observed durations.",
      "Alerting on averages instead of percentiles, which hides the slow tail customers feel.",
      "Paging on every failed workflow instead of an aggregate failure rate over a window with a minimum sample size.",
      "Not propagating a correlation id, so a single customer's run cannot be traced across services and logs.",
      "Putting workflow ids or user ids into metric labels, causing cardinality explosions and cost.",
      "Shipping alerts with no runbook or owner, so the responder has to rediscover what the alert means at 3am."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Understand it: classify each as stuck, slow or failed and say which signal would show it: (a) a step threw an exception 3 times, (b) status is running but the last log line is 5 hours old, (c) p99 doubled but nothing errored, (d) the approval email never sent but the workflow waits for a reply."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a small version: write a function that takes a list of workflow records with status, type and lastProgressAt, and a map of per-type silence thresholds, and returns the stuck ones. Add tests for a workflow exactly at the threshold, one with a missing lastProgressAt, and one whose type has no configured threshold."
      },
      {
        "difficulty": "Medium",
        "prompt": "Apply in a project: instrument a small multi-step pipeline (fetch, extract, call model, store) by emitting structured JSON logs and appending metrics to a file, then write a script that prints status counts, oldest running age, per-step failure rate and p95. Include a run id in every log line and a lookup command that prints one run's timeline."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: kill a worker mid-step, drop a signal a workflow is waiting for, make one dependency slow for 5% of calls, and fail one activity at 40%. For each, state which of your alerts fired, how long it took, and what was missed. Tune thresholds and add the missing signal (such as heartbeats) until every scenario is detected without alerting on healthy runs."
      },
      {
        "difficulty": "Hard",
        "prompt": "Document it: write the monitoring one-pager and alert catalogue for a customer handover. Include the dashboard panels and what each means, every alert with severity, threshold, duration, owner and runbook link, how to find a run by business reference, expected duration per workflow type, and the escalation path."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What should you monitor for a long-running workflow system?",
        "answer": "Counts by status, age of the oldest running workflow and time since last progress, queue depth and oldest-message age, failure rate per activity, duration percentiles, retry counts and DLQ depth. For AI steps add token usage and cost."
      },
      {
        "question": "How do you detect a stuck workflow?",
        "answer": "Compare the current time with a last-progress timestamp or heartbeat and alert if the silence exceeds a threshold for that workflow type. Status alone is not enough because a stuck workflow still says running."
      },
      {
        "question": "Why use percentiles rather than averages?",
        "answer": "Averages hide the tail. If 3% of runs take 90 seconds, the mean barely moves but those customers have a bad experience. p95 and p99 expose the slow tail and are what service level objectives are usually written on."
      },
      {
        "question": "What makes a good alert?",
        "answer": "It describes a user-visible symptom, has a threshold and a duration to filter blips, a minimum sample size, a clear owner and severity, and links to a runbook. It should be actionable: if no one needs to do anything, it should be a dashboard, not an alert."
      },
      {
        "question": "Your on-call is getting 200 alerts during a provider outage. What do you change?",
        "answer": "Alert on aggregate rates grouped by dependency rather than per workflow, add a root-cause alert for the provider, and use inhibition so dependent alerts are suppressed while it fires. Also add a circuit breaker so workflows stop hammering the provider, which reduces the failure count itself."
      },
      {
        "question": "How do you trace one customer's run across services?",
        "answer": "Generate a workflow or run id at the start, propagate it in message headers and request headers, include it in every structured log line and trace span, and index a business reference such as order number to it for lookup. OpenTelemetry context propagation does this in a standard way."
      },
      {
        "question": "Why avoid user ids as metric labels?",
        "answer": "Each distinct label value creates a new time series, so high-cardinality labels inflate storage and query cost and can overload the metrics system. Keep ids in logs and traces, and keep metric labels to low-cardinality dimensions like workflow type, activity and status."
      },
      {
        "question": "A customer says workflows 'feel slow' but all dashboards are green. What now?",
        "answer": "Check whether the dashboards measure what the customer feels: end-to-end time from request to result, per workflow type, at p95 and p99, including queue wait. Compare against the expected duration budget, look at traces for a slow run to find which step or wait dominates, and add the missing metric so the feeling becomes a number."
      }
    ],
    "relatedTopics": [
      "durable-execution",
      "workflow-retries",
      "dead-letter-queues",
      "distributed-tracing",
      "error-monitoring"
    ],
    "keywords": [
      "stuck workflow",
      "heartbeat",
      "last progress",
      "p95 latency",
      "alert fatigue",
      "correlation id",
      "symptom-based alerting",
      "observability"
    ]
  },
  {
    "id": "recovery-from-system-failures",
    "title": "Recovery from system failures",
    "level": "advanced",
    "description": "Phase 12 (Distributed AI workflows): what happens, and what you do, when workers, databases, networks or AI providers go down mid-workflow.",
    "explanation": "Things fail: a worker is killed during a deploy, a database fails over, a network link drops, an AI provider returns errors for an hour. **Recovery** is the set of design choices and procedures that bring a workflow back to a correct state afterwards, ideally without a human. The goal is not to prevent failure, which is impossible, but to make failure boring.\n\nCore vocabulary:\n- **Checkpoint**: a durable record of progress (which step finished, with what output). After a crash you resume from it instead of starting over.\n- **Idempotent**: safe to run more than once with the same effect as running once (charging with an idempotency key, upserting by id).\n- **At-least-once delivery**: the system guarantees a task is delivered one or more times, so duplicates are possible. True exactly-once is not generally achievable across systems; you get *effectively once* by combining at-least-once with idempotency.\n- **RTO / RPO**: recovery time objective (how long you can be down) and recovery point objective (how much data you can lose). They set how much to invest.\n\nThe key mental model: a crash can happen **between any two instructions**. For each step ask: if the process dies right here, what state is left, and what happens when it restarts? The dangerous window is between doing a side effect (send the email, charge the card) and recording that you did. If you checkpoint after the effect, a crash in the gap repeats the effect on resume. If you checkpoint before, a crash in the gap loses it. You cannot close the gap with ordering alone; you close it with idempotency keys, or by recording an intent first and reconciling.\n\nRecovery strategies, from cheapest to most involved:\n- **Retry with backoff and jitter** for transient faults, with a timeout on every external call so a hung call does not hold a worker forever.\n- **Requeue on worker death**: the broker returns unacked tasks after a visibility timeout or lease expiry, so another worker picks them up.\n- **Resume from checkpoint or history**: durable execution engines persist an event history and replay the workflow code to rebuild state, re-running only unfinished steps. A hand-rolled version stores a checkpoint row per step.\n- **Circuit breaker**: after repeated failures to a dependency, stop calling it for a cooldown, fail fast, and park work instead of burning retries.\n- **Fallbacks and degradation**: switch to a secondary provider or model, serve cached or partial results, or queue the work for later.\n- **Compensation**: if a later step fails permanently, undo earlier ones (the saga pattern).\n\n**Recovering from a bigger outage** needs more than automation. State lives in a database, so backups and replicas matter: know your RPO, take backups, and **test restores**, since an untested backup is a hope, not a plan. Prefer designs where the database is the source of truth and workers are stateless and replaceable. After an outage, **reconcile**: compare your records with the provider's (did every charge that the provider shows exist in your DB?), because crashes and timeouts leave ambiguous states where you do not know whether a call succeeded.\n\nFor AI providers specifically: expect rate limits, overloaded errors and occasional long outages. Practical measures include timeouts shorter than your own request deadline, retries with backoff that respect the provider's retry hints, a bounded queue so you do not overwhelm the provider when it returns, optional failover to another model or provider (with a check that output quality and structured formats still hold), and storing the exact prompt and inputs so a parked job can be replayed deterministically later. Behavior and error codes vary by provider, so verify against current docs.\n\n**What actually goes wrong in production**\n\n1. **Retry storms.** The provider recovers and 10,000 parked jobs all retry at once, knocking it over again. Fix: jittered backoff, a concurrency cap, a token-bucket limiter, and a slow ramp-up on recovery.\n2. **Duplicate side effects after resume.** A worker sent the email, crashed before checkpointing, and the resumed run sends it again. Fix: idempotency key on every side effect (derived from run id and step), or check-then-act against the destination, and accept that effects are at-least-once.\n3. **Resumed workflow uses stale or changed code.** A deploy changes step order while old runs are mid-flight, so replay diverges. Fix: version workflows, keep old code paths until old runs drain, and test replay of recorded histories against new code.\n4. **Poison step that crashes the worker every time.** The run is requeued, kills the next worker, and repeats until the fleet is down. Fix: attempt cap with dead-lettering, isolate risky work, and alert on repeated crashes of the same run.\n5. **Backups exist but restores fail.** After a database loss the dump is incomplete or the restore takes 9 hours against a 1 hour RTO. Fix: scheduled restore drills with timing, and a documented, rehearsed procedure.\n6. **Ambiguous timeouts.** A payment call times out; you retry and double charge, or give up and lose the order. Fix: idempotency keys, then a reconciliation job that resolves unknown outcomes against the provider.\n\nAlways write the human part down: a **runbook** with detection, triage, the recovery commands, who to call, and how to verify that recovery worked. Automation covers the common cases; the runbook covers the day automation is not enough.",
    "analogy": "A video game with autosave: if the console crashes you reload from the last save, not from the start. But if you spent your gold right before the crash and the save came later, you must check you did not get charged twice.",
    "examples": [
      {
        "title": "Crash mid-workflow and resume from checkpoints (runnable, offline)",
        "code": "const store = new Map();\n\nfunction runWorkflow(runId, steps, crashAfter) {\n  const checkpoint = store.get(runId) ?? { next: 0, results: [] };\n  console.log(runId, \"starting at step\", checkpoint.next);\n  for (let i = checkpoint.next; i < steps.length; i++) {\n    if (i === crashAfter) throw new Error(\"worker killed before step \" + i);\n    checkpoint.results.push(steps[i].run(checkpoint.results));\n    checkpoint.next = i + 1;\n    store.set(runId, JSON.parse(JSON.stringify(checkpoint)));\n  }\n  return checkpoint.results;\n}\n\nconst sideEffects = [];\nconst steps = [\n  { name: \"fetch\", run: () => \"doc\" },\n  { name: \"charge\", run: () => { sideEffects.push(\"charged\"); return \"paid\"; } },\n  { name: \"summarize\", run: (done) => \"summary of \" + done[0] },\n];\n\ntry {\n  runWorkflow(\"run-1\", steps, 2);\n} catch (error) {\n  console.log(\"crash:\", error.message);\n}\nconsole.log(\"saved checkpoint:\", store.get(\"run-1\"));\nconsole.log(\"resumed result:\", runWorkflow(\"run-1\", steps, -1));\nconsole.log(\"charge executed\", sideEffects.length, \"time(s)\");",
        "explanation": "The workflow saves a checkpoint after every step. The worker is killed before step 2, so a new call to runWorkflow with the same run id starts at step 2 and reuses the stored results; the 'charge' side effect ran once, not twice. The checkpoint store is a Map standing in for a database row. Note the limitation: if the crash had happened after charge ran but before store.set, resume would charge again, which is why real side effects also need idempotency keys.",
        "walkthrough": [
          {
            "code": "const checkpoint = store.get(runId) ?? { next: 0, results: [] };",
            "explanation": "On start, load saved progress for this run id, or begin at step 0. This one line is the whole idea of resuming."
          },
          {
            "code": "if (i === crashAfter) throw new Error(\"worker killed before step \" + i);",
            "explanation": "Simulates the process dying. Nothing after this line runs, and nothing is cleaned up, just like a real kill."
          },
          {
            "code": "checkpoint.results.push(steps[i].run(checkpoint.results));",
            "explanation": "Run the step with earlier results available. This is where the side effect happens."
          },
          {
            "code": "checkpoint.next = i + 1; store.set(runId, JSON.parse(JSON.stringify(checkpoint)));",
            "explanation": "Persist progress after each step. The copy matters: storing the live object would let later mutation corrupt the saved state."
          },
          {
            "code": "console.log(\"resumed result:\", runWorkflow(\"run-1\", steps, -1));",
            "explanation": "A fresh call with the same id resumes at step 2, skipping fetch and charge."
          }
        ]
      },
      {
        "title": "Circuit breaker parks work during an outage, then drains it (Python)",
        "language": "python",
        "code": "class CircuitBreaker:\n    def __init__(self, threshold, cooldown):\n        self.threshold, self.cooldown = threshold, cooldown\n        self.failures, self.opened_at = 0, None\n\n    def call(self, fn, now):\n        if self.opened_at is not None:\n            if now - self.opened_at < self.cooldown:\n                raise RuntimeError(\"circuit open\")\n            self.opened_at = None\n        try:\n            result = fn()\n            self.failures = 0\n            return result\n        except ConnectionError:\n            self.failures += 1\n            if self.failures >= self.threshold:\n                self.opened_at = now\n            raise\n\nprovider_up = False\ndef primary():\n    if not provider_up:\n        raise ConnectionError(\"provider down\")\n    return \"answer from primary\"\n\nbreaker = CircuitBreaker(threshold=2, cooldown=30)\nparked = []\nfor t, job in enumerate([\"j1\", \"j2\", \"j3\", \"j4\"]):\n    try:\n        print(job, breaker.call(primary, now=t))\n    except (ConnectionError, RuntimeError) as err:\n        parked.append(job)\n        print(job, \"parked:\", err)\n\nprovider_up = True\nfor job in list(parked):\n    print(job, breaker.call(primary, now=100))\n    parked.remove(job)\nassert parked == []",
        "explanation": "The provider is down. After 2 consecutive connection errors the breaker opens, so jobs j3 and j4 fail fast with 'circuit open' instead of hitting the dead provider. Every failed job is parked, not lost. When the provider returns and the cooldown has passed, the parked jobs are replayed and succeed. The final assert confirms nothing is left parked. A production version would also add jitter, a concurrency cap on the drain, and half-open probing with a single trial call."
      },
      {
        "title": "Restore drill for a Postgres backup (shell, not runnable here)",
        "language": "bash",
        "code": "set -euo pipefail\nDUMP=\"${1:?path to dump file}\"\nSCRATCH_DB=\"restore_drill_$(date +%Y%m%d)\"\nstart=$(date +%s)\ncreatedb \"$SCRATCH_DB\"\npg_restore --no-owner --dbname \"$SCRATCH_DB\" \"$DUMP\"\npsql -d \"$SCRATCH_DB\" -tAc \"select count(*), max(updated_at) from workflow_runs;\"\necho \"restore took $(( $(date +%s) - start )) seconds\"\ndropdb \"$SCRATCH_DB\"",
        "explanation": "A sketch of a restore drill: restore the latest dump into a scratch database, time it, and run a sanity query. It assumes a Postgres client, a dump file and a scratch server; names and paths are placeholders and it was not run against a real system. The point is the habit: measure the restore time against your RTO and check the data, on a schedule."
      }
    ],
    "howItWorks": "Recovery works in layers. At the **task layer**, the queue redelivers anything unacknowledged: a worker dies, its lease or visibility timeout expires, another worker receives the task. At the **workflow layer**, progress is persisted (a checkpoint row, or an append-only event history in a durable execution engine) so the new worker resumes at the first unfinished step. At the **dependency layer**, timeouts, backoff and circuit breakers keep one failing service from taking everything down.\n\nIn event-history engines such as Temporal, the workflow code is deterministic and is **replayed** against the recorded history after a crash. Completed activities return their recorded results instead of running again, and execution continues from the first activity with no result. The consequence is a discipline: workflow code must not read the clock, random numbers or the network directly, and changing it needs versioning so old histories still replay.\n\nAt the **data layer**, you rely on backups, replicas and point-in-time recovery sized to your RPO and RTO. After any restore or ambiguous failure, a **reconciliation** pass compares your records with external systems and repairs differences, because the system could not know whether the last call landed.",
    "diagram": "  worker A running step 2 ----X crash\n                                |\n   +----------------------------+\n   v\n  queue: lease expires -> task visible again\n   |\n   v\n  worker B picks up task\n   |\n   v\n  load checkpoint (steps 0,1 done) -- from durable store\n   |\n   v\n  run step 2 with idempotency key (run-id + step)\n   |\n   +-- dependency down? -> circuit breaker -> park, alert\n   v\n  save checkpoint (step 2 done) -> continue\n   |\n  nightly: reconcile with provider, restore drill",
    "whyItExists": "In a distributed system partial failure is normal: some parts die while others keep running, and you often cannot tell whether a remote call succeeded. If every failure needs a human, you cannot scale, and customers lose work and trust. Recovery design makes the common failures self-healing and makes the rare big ones survivable and rehearsed, in exchange for extra complexity such as checkpoints, idempotency and monitoring.",
    "whenToUse": "Design recovery in from the start for any workflow that costs money, touches customer data, takes more than a few seconds, or calls unreliable external services such as LLM providers. Use checkpoints and a durable engine when steps are expensive or have side effects, circuit breakers when a dependency can fail for minutes or hours, and restore drills for any data you cannot recreate. Match the investment to the RTO and RPO the customer actually needs.",
    "whenNotToUse": "Do not build checkpointing and failover machinery for a cheap, idempotent job that can simply be rerun from scratch; a plain retry is enough. Do not pursue multi-region active-active when the customer's stated RTO is a day and a restore from backup meets it. Avoid inventing your own durable execution engine if a proven one (Temporal, a cloud workflow service, a job queue with retries) fits, because recovery bugs are subtle. And do not automate recovery for decisions that need judgment, such as which of two conflicting records is right; escalate those to a human.",
    "commonMistakes": [
      "Retrying without timeouts, so a hung call holds a worker forever and recovery never starts.",
      "Retrying immediately and in lockstep without jitter or a concurrency cap, causing retry storms that re-break a recovering dependency.",
      "Checkpointing in memory or on local disk of a worker that can disappear, so the progress is lost with the crash.",
      "Assuming exactly-once: running side effects without idempotency keys, so crash-and-resume duplicates emails, charges or records.",
      "Deploying changed workflow logic over in-flight runs without versioning, so resumed runs diverge or fail.",
      "Taking backups but never testing a restore, or never measuring how long it takes against the RTO.",
      "Skipping reconciliation, so ambiguous timeouts leave records that disagree with the provider indefinitely."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Understand it: for a three-step workflow (reserve stock, charge card, send confirmation), draw where a crash could happen between each pair of instructions, and write what state is left and what a resumed run would do. Mark which steps need an idempotency key."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a small version: extend the checkpoint example so the store is a JSON file on disk, add a per-step idempotency key passed to the side-effect function, and make the destination record keys it has seen so a repeated call is ignored. Test by crashing between the effect and the checkpoint write."
      },
      {
        "difficulty": "Medium",
        "prompt": "Apply in a project: build a batch summarizer that processes 200 documents through a model API stub, with checkpointing per document, a circuit breaker around the stub, and a parked-jobs file for work skipped during outages. Run it with the stub failing for a stretch and show that the final output has every document exactly once."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: kill the process at random points (including inside the checkpoint write), make the provider time out ambiguously (call succeeds but the response is lost), return 429s for ten minutes, and change step order between crash and resume. Record what breaks for each, then fix with atomic writes, idempotency keys, jittered backoff and workflow versioning until the end state is correct every time."
      },
      {
        "difficulty": "Hard",
        "prompt": "Document it: write the recovery runbook and decision record for a customer handover. It must state the RTO and RPO, which failures self-heal and how, the manual procedures for worker loss, database restore and provider outage, the exact commands and verification queries, the reconciliation job and its schedule, the last restore-drill result, and who is on call."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does it mean for a step to be idempotent, and why does recovery depend on it?",
        "answer": "Running it multiple times has the same effect as running it once, for example a charge with an idempotency key or an upsert by id. Recovery relies on retries, redelivery and resume, all of which can repeat a step, so without idempotency each recovery path risks duplicate side effects."
      },
      {
        "question": "Is exactly-once processing possible?",
        "answer": "Not in general across independent systems, because you cannot atomically coordinate a remote effect and your own bookkeeping. The practical goal is effectively-once: at-least-once delivery plus idempotent handlers or deduplication, so duplicates are harmless."
      },
      {
        "question": "A worker crashes mid-workflow. Walk me through recovery.",
        "answer": "The queue's lease or visibility timeout expires and the task is redelivered to another worker. That worker loads the last checkpoint or replays the event history, skips completed steps, and re-runs the interrupted one, using an idempotency key for any side effect. Monitoring should show the retry, and repeated crashes of the same run should dead-letter it."
      },
      {
        "question": "How do circuit breakers help during a provider outage?",
        "answer": "After a threshold of failures the breaker opens and calls fail fast for a cooldown instead of piling up timeouts and retries on a dead dependency. That protects your workers and the provider, lets you park work cleanly, and a half-open trial call tests recovery before resuming full traffic."
      },
      {
        "question": "What is the difference between RTO and RPO, and how do they shape design?",
        "answer": "RTO is how long you can be down; RPO is how much recent data you can lose. A tight RPO needs frequent backups or synchronous replication and point-in-time recovery; a tight RTO needs warm standbys and rehearsed procedures. Looser targets let you choose cheaper approaches like nightly backups and manual restore."
      },
      {
        "question": "The AI provider has been down for two hours. What do you do?",
        "answer": "Confirm via status and error rates, let the circuit breaker stop retries, and keep accepting work into a bounded queue or parked store. Optionally fail over to a secondary model if quality is validated, inform the customer, and when the provider returns, drain the backlog with a concurrency cap and jittered ramp so you do not trigger another overload."
      },
      {
        "question": "How do you deploy new workflow code while runs are in flight?",
        "answer": "Version the workflow so old runs continue on old logic until they finish, avoid changing step order or inputs in place, and in replay-based engines use the engine's versioning or patching facility. Test by replaying recorded histories against the new code before rollout."
      },
      {
        "question": "How would you prove to a customer that your recovery works?",
        "answer": "Run game days: kill workers, cut the database or block the provider in a staging environment, and show the workflow completing correctly with no duplicates, with timings recorded against the RTO. Pair that with a recent restore drill result and reconcile output, and keep the evidence in the handover docs."
      }
    ],
    "relatedTopics": [
      "durable-execution",
      "workflow-state-persistence",
      "idempotent-workers",
      "dead-letter-queues",
      "disaster-recovery"
    ],
    "keywords": [
      "checkpoint",
      "circuit breaker",
      "idempotency key",
      "RTO",
      "RPO",
      "reconciliation",
      "retry storm",
      "failover"
    ]
  }
];
