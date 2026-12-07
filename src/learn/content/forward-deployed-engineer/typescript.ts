import type { Topic } from "../../types/content";

export const typescriptTopics: Topic[] = [
  {
    "id": "javascript-execution-model",
    "title": "JavaScript execution model",
    "level": "beginner",
    "description": "Programming depth: how JavaScript runs your code on one thread with a call stack, so you can predict what runs when and why servers stall.",
    "explanation": "**JavaScript runs your code on one thread**: it does one thing at a time. The **call stack** records which function is running right now. Calling a function pushes a frame (its arguments and local variables) on top; returning pops it. Only the top frame ever runs.\n\nSlow work (network, timers, files) is not done on that thread. The host (the browser, or Node.js with its libuv library) does it and, when finished, puts a **callback** in a **queue**. The **event loop** is the loop that checks: is the stack empty? If so, take the next queued callback and run it to completion. This is **run-to-completion**: nothing interrupts a running function, so two pieces of your code never change the same variable at the same instant.\n\nThe price is that **one slow function blocks everything**. While a 2 second loop runs, no timer fires, no request is answered, no click is handled. A timer's delay is a minimum: `setTimeout(fn, 10)` means 'not before 10 ms', and it actually runs when the stack is free. This is why one heavy JSON parse or regex in a Node server can make every user's request wait.\n\nMental model for a senior: **stack = what is running now; queues = what is waiting; the loop moves one item from the queues to the stack when it is empty.** Real parallelism exists only outside this thread: Web Workers, Node `worker_threads` or child processes.\n\n**What actually goes wrong in production**\n\n- **Blocked event loop**: a handler parses a 50 MB upload or runs a catastrophic regex and p99 latency of unrelated endpoints spikes. Detect with an event-loop lag metric (Node: `perf_hooks.monitorEventLoopDelay`), then move the work to a worker, or split it into chunks.\n- **Timer drift and 'lost' work**: a scheduled job runs seconds late because the loop was busy. Do not rely on exact timing; compare timestamps instead of counting ticks.\n- **Stack overflow**: deep recursion (for example walking a very deep customer tree) throws `RangeError: Maximum call stack size exceeded`. Use a loop with an explicit stack, or iterate in batches.",
    "analogy": "It is a single cashier who serves one customer at a time and never leaves the till mid-order; everyone else waits in line, however urgent.",
    "examples": [
      {
        "title": "A busy stack delays a 10 ms timer",
        "code": "const start = Date.now();\nsetTimeout(() => {\n  console.log(\"timer fired after\", Date.now() - start, \"ms (asked for 10)\");\n}, 10);\nconsole.log(\"A: sync\");\nconst blockUntil = Date.now() + 200;\nwhile (Date.now() < blockUntil) {}\nconsole.log(\"B: sync done after\", Date.now() - start, \"ms\");",
        "language": "javascript",
        "explanation": "Prints A, B (after about 200 ms), then the timer firing after about 200 ms although it asked for 10. The timer was due, but the callback could only run once the loop finished. Run it with node.",
        "walkthrough": [
          {
            "code": "setTimeout(() => {...}, 10);",
            "explanation": "Hands the timer to the host and returns immediately. The callback is queued once 10 ms pass, not run."
          },
          {
            "code": "console.log(\"A: sync\");",
            "explanation": "Synchronous code runs now, on the stack, in order."
          },
          {
            "code": "while (Date.now() < blockUntil) {}",
            "explanation": "A busy loop holds the stack for 200 ms. The timer is due after 10 ms but cannot interrupt this."
          },
          {
            "code": "console.log(\"B: sync done...\");",
            "explanation": "The script's own code ends, so the stack empties."
          },
          {
            "code": "timer fired after ~200 ms",
            "explanation": "Only now does the event loop take the timer callback from the queue. The delay is a minimum, not a promise."
          }
        ]
      },
      {
        "title": "Failure case: measure loop lag, fix it by chunking",
        "code": "let worstGap = 0;\nlet last = Date.now();\nconst probe = setInterval(() => {\n  const now = Date.now();\n  worstGap = Math.max(worstGap, now - last - 10);\n  last = now;\n}, 10);\n\nconst tick = () => new Promise((resolve) => setImmediate(resolve));\n\nfunction blockingSum(n) {\n  let total = 0;\n  for (let i = 0; i < n; i++) total += i % 7;\n  return total;\n}\n\nasync function chunkedSum(n, size) {\n  let total = 0;\n  for (let from = 0; from < n; from += size) {\n    const to = Math.min(from + size, n);\n    for (let i = from; i < to; i++) total += i % 7;\n    await tick();\n  }\n  return total;\n}\n\nasync function main() {\n  const n = 300_000_000;\n  await tick();\n  blockingSum(n);\n  await tick();\n  console.log(\"blocking : worst timer delay\", worstGap, \"ms\");\n  worstGap = 0;\n  last = Date.now();\n  await chunkedSum(n, 1_000_000);\n  console.log(\"chunked  : worst timer delay\", worstGap, \"ms\");\n  clearInterval(probe);\n}\nmain();",
        "language": "javascript",
        "explanation": "A 10 ms interval acts as a probe: the worst gap between ticks is the lag. The single blocking loop shows lag of roughly 100+ ms (varies by machine), while the chunked version, which yields with setImmediate between slices, stays near 0-2 ms. Node only; setImmediate is not in browsers (use a MessageChannel or a Worker there). Chunking keeps the server responsive but is slower overall; a worker thread is better for truly heavy CPU work."
      }
    ],
    "howItWorks": "1. The script runs top to bottom as one task; function calls push and pop frames.\n2. Calls to async APIs (timers, `fetch`, file reads) are started in the host; their callbacks are queued when ready.\n3. When the stack is empty the loop runs **all microtasks** (promise callbacks) first, then takes **one macrotask** (timer, I/O, UI event), runs it to completion, and repeats. In browsers it may also render between tasks.\n\nMemory has two parts: the small **stack** of call frames and the **heap** of objects (garbage collected).",
    "whyItExists": "A single thread with run-to-completion removes locks, races on shared memory and most deadlocks, which suits UI and I/O-heavy servers that mostly wait. The trade-off is that CPU-heavy work must be moved off the thread (workers, other services); languages with threads give parallel CPU but make you manage shared-state bugs.",
    "whenToUse": "Use this model whenever you debug ordering bugs, flaky timers, a frozen page, or a Node API whose latency spikes under load. It is also the basis for deciding what belongs in a request handler and what belongs in a queue or worker.",
    "whenNotToUse": "It does not describe Web Workers, `worker_threads` or child processes, which each have their own stack and loop. For CPU-bound jobs (image resize, big parsing, crypto) do not try to tune the loop; run them in a worker or separate service.",
    "commonMistakes": [
      "Running a long synchronous loop, `JSON.parse` of a huge payload or `readFileSync` in a request handler, then wondering why every request stalls.",
      "Assuming `setTimeout(fn, 0)` runs immediately, or that a 1000 ms timer fires at exactly 1000 ms.",
      "Believing JavaScript is multi-threaded because async code exists: callbacks still run one at a time on one thread.",
      "Deep recursion on user-controlled data, which crashes with a stack overflow instead of degrading gracefully.",
      "Using sync APIs (`fs.readFileSync`, `execSync`) outside of startup scripts."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the call stack and the callback queue for the first example at four moments: start, after the timer is registered, during the busy loop, and when the timer callback runs. Label what is in each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a function that blocks for N ms and a 50 ms interval that records timestamps. Print the largest gap for N = 0, 100 and 500 and explain the numbers."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a tiny Node HTTP server with /fast (returns at once) and /slow (sums numbers up to 1e9). Hit /slow, then /fast, and measure /fast latency. Then move /slow into a worker_threads Worker and measure again."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: add a regex with nested quantifiers on a crafted input, a deep recursion that overflows the stack, and a sync read of a large file. For each, show the symptom, expose it with an event-loop-delay metric, and apply a fix."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook, 'API is slow but other services are idle'. It must contain: how to confirm event-loop blocking (lag metric, CPU profile), the usual culprits, safe mitigations (worker, chunking, queue) and who to tell."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why is JavaScript called single-threaded?",
        "answer": "Your code runs on one call stack, so only one function executes at a time and each runs to completion. Async I/O is done by the host, and its callbacks come back through queues when the stack is empty."
      },
      {
        "question": "Does setTimeout(fn, 0) run immediately?",
        "answer": "No. It queues the callback as a macrotask after the current code and all microtasks finish. Browsers and Node also clamp or delay timers, so the delay is a minimum."
      },
      {
        "question": "What blocks the event loop and what does it cost?",
        "answer": "Any long synchronous work: big loops, huge JSON.parse, heavy regex, sync file or crypto calls. Every request, timer and event waits, so latency of unrelated endpoints spikes."
      },
      {
        "question": "Scenario: a Node service has fine CPU overall but p99 latency spikes every few minutes. How do you investigate?",
        "answer": "Add an event-loop delay histogram and correlate spikes with a CPU profile to find the synchronous hot spot. Typical culprits are a cron-like job, a large payload parse or a regex. Fix by moving it to a worker or queue, or chunking it, then watch the lag metric to confirm."
      },
      {
        "question": "How do you do CPU-heavy work without freezing a server?",
        "answer": "Offload it: worker_threads or a worker pool, a separate service or job queue. Chunking with yields keeps the loop alive but slows the job and is only a stopgap. Choose based on how heavy and how frequent the work is."
      },
      {
        "question": "If it is single-threaded, why can Node handle many connections?",
        "answer": "Connections mostly wait on I/O, which the OS and libuv handle without holding the JavaScript thread. The thread only runs short callbacks, so it multiplexes thousands of connections as long as each callback stays short."
      }
    ],
    "relatedTopics": [
      "promises-and-event-loop",
      "closures-and-scope",
      "async-await"
    ],
    "keywords": [
      "call stack",
      "single thread",
      "event loop",
      "blocking",
      "run to completion",
      "event loop lag"
    ]
  },
  {
    "id": "closures-and-scope",
    "title": "Closures and scope",
    "level": "beginner",
    "description": "Programming depth: how a function remembers variables from where it was created, and how scope decides what code can see.",
    "explanation": "**Scope** is the region where a name is visible. JavaScript uses **lexical scope**: what a function can see is decided by where it is written, not where it is called. `let` and `const` are **block-scoped** (visible in the nearest `{ }`); `var` is function-scoped; names not found anywhere fall through to the global scope. Lookup walks outward: own scope, then the enclosing one, and so on.\n\nA **closure** is a function plus a live reference to the scope it was created in. When `makeCounter()` returns, its local `count` would normally vanish, but the returned function still uses it, so the engine keeps that scope alive. Two calls create two independent scopes, so two independent counters.\n\nThe word that matters is **live reference**: a closure captures the *variable*, not a copy of its value at that moment. If something changes the variable, the closure sees the change; if you want a snapshot, copy the value into a new variable (or a parameter) when you create the function.\n\nClosures are everywhere: callbacks, event handlers, `useState` hooks, memoization, function factories (`makeClient(baseUrl)`), private state (module pattern) and partial application. A closure keeps its **whole scope** reachable by the garbage collector in practice, so anything in it can stay in memory as long as the function does.\n\n**What actually goes wrong in production**\n\n- **Memory leak via closures and listeners**: a handler registered on a long-lived emitter or `window` captures a big array, and is never removed. Memory climbs per request. Extract only the small values you need, and always return or call an unsubscribe.\n- **Stale values**: config is destructured once when a client is built, so a later config reload is ignored. Decide on purpose: snapshot or live reference, and name it so.\n- **Shared loop variable**: `var` in a loop with timers or async callbacks makes every callback see the final index. Use `let`, `forEach` or `map`.",
    "analogy": "A closure is a backpack: when a function leaves the place it was made, it carries the variables it needs, and those variables stay alive as long as someone carries the backpack.",
    "examples": [
      {
        "title": "Private state and the var versus let loop",
        "code": "function makeCounter(start) {\n  let count = start;\n  return {\n    next: () => ++count,\n    peek: () => count,\n  };\n}\nconst a = makeCounter(0);\nconst b = makeCounter(100);\na.next();\na.next();\nb.next();\nconsole.log(\"a:\", a.peek(), \"b:\", b.peek());\n\nconst withVar = [];\nfor (var i = 0; i < 3; i++) withVar.push(() => i);\nconst withLet = [];\nfor (let j = 0; j < 3; j++) withLet.push(() => j);\nconsole.log(\"var:\", withVar.map((f) => f()));\nconsole.log(\"let:\", withLet.map((f) => f()));",
        "language": "javascript",
        "explanation": "Prints a: 2 b: 101, then var: [ 3, 3, 3 ] and let: [ 0, 1, 2 ]. Each makeCounter call gets its own count. With var all three arrow functions share one i, which is 3 when they finally run; let creates a fresh j per iteration.",
        "walkthrough": [
          {
            "code": "let count = start;",
            "explanation": "A local variable that would normally disappear when makeCounter returns."
          },
          {
            "code": "return { next: () => ++count, peek: () => count };",
            "explanation": "Both functions close over the same count. Nothing else can reach it, so it is private state."
          },
          {
            "code": "const a = makeCounter(0); const b = makeCounter(100);",
            "explanation": "Each call creates a new scope with its own count, so a and b never interfere."
          },
          {
            "code": "for (var i = 0; i < 3; i++) withVar.push(() => i);",
            "explanation": "var is function-scoped: all three closures share one i, which ends at 3."
          },
          {
            "code": "for (let j = 0; j < 3; j++) withLet.push(() => j);",
            "explanation": "let makes a new j per iteration, so each closure keeps its own value: 0, 1, 2."
          }
        ]
      },
      {
        "title": "Failure case: snapshot versus live config, and a listener leak",
        "code": "const { EventEmitter } = require(\"node:events\");\n\nconst settings = { retries: 3 };\n\nfunction makeSnapshotClient() {\n  const { retries } = settings;\n  return () => retries;\n}\nfunction makeLiveClient() {\n  return () => settings.retries;\n}\nconst snapshot = makeSnapshotClient();\nconst live = makeLiveClient();\nsettings.retries = 0;\nconsole.log(\"snapshot sees\", snapshot(), \"| live sees\", live());\n\nconst bus = new EventEmitter();\nfunction leakyWatch(rows) {\n  bus.on(\"tick\", () => rows.length);\n}\nfunction safeWatch(rows) {\n  const size = rows.length;\n  const handler = () => size;\n  bus.on(\"tick\", handler);\n  return () => bus.off(\"tick\", handler);\n}\nfor (let n = 0; n < 3; n++) leakyWatch(new Array(1000).fill(n));\nconsole.log(\"listeners after leaky use:\", bus.listenerCount(\"tick\"));\nbus.removeAllListeners(\"tick\");\nconst stops = [1, 2, 3].map((n) => safeWatch(new Array(1000).fill(n)));\nstops.forEach((stop) => stop());\nconsole.log(\"listeners after safe use :\", bus.listenerCount(\"tick\"));",
        "language": "javascript",
        "explanation": "Prints snapshot sees 3 | live sees 0, then 3 listeners remain after leaky use and 0 after safe use. The snapshot client never sees the config reload; the leaky watchers each keep a 1000-element array alive through the emitter, while the safe version keeps only a number and returns an unsubscribe function. Runs in Node (uses node:events)."
      }
    ],
    "howItWorks": "Each function call creates an **environment**: a table of its variables plus a link to the **outer environment** where the function was defined. A function value stores that link when it is created. A variable lookup follows the chain outward until it finds the name (or throws a ReferenceError).\n\nWhen a function returns, its environment is freed only if nothing still points to it. A returned inner function does, so the environment lives on. Engines may keep only the variables a closure uses, but assume the whole scope can stay alive.",
    "whyItExists": "Functions are values you pass around, so they need to take their context with them: callbacks must remember which request or element they belong to. Closures give private state and configuration without classes or globals. The alternative, classes with fields, is clearer for many methods sharing state but heavier for one small function.",
    "whenToUse": "Use closures for callbacks, event handlers, factories with preset settings (an API client with a base URL), memoization caches, and small private state.",
    "whenNotToUse": "Avoid them when a handler would capture large data and outlive its owner (long-lived listeners, caches, timers): pass an id and look the data up instead. When many functions share and mutate complex state, a class or plain module is easier to debug and test.",
    "commonMistakes": [
      "Using `var` in loops with callbacks, so every callback sees the final value; use `let` or a helper function.",
      "Expecting a closure to copy a value: it keeps a live reference to the variable, so later changes show up.",
      "Registering listeners or timers that capture big objects and never removing them (`removeEventListener`, `off`, `clearInterval`).",
      "Destructuring config once at setup, then being surprised that updates are ignored.",
      "Confusing scope with `this`: an arrow function inherits `this`, but a regular callback does not."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Without running it, predict the output of: for (var i=0;i<3;i++) setTimeout(()=>console.log(i),0); and the same with let. Explain using the words scope and closure."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write makeLimiter(max) that returns a function allowing only max calls and then returning false. Show two limiters with separate counts."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a memoize(fn) helper with a Map cache and a maxEntries limit that evicts the oldest entry. Test it on a slow function and show the cache cannot grow forever."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: add 10,000 listeners, each capturing a 1 MB array, to an EventEmitter, then watch process.memoryUsage().heapUsed. Fix it by capturing a small value and unsubscribing, and show memory dropping after global.gc() (run node with --expose-gc)."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a short decision record, 'snapshot or live config?' for an API client. It must contain: the two options, a bug each can cause, which one you chose for your service, and how a test proves the behaviour."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a closure?",
        "answer": "A function together with a live reference to the scope where it was created, so it can use those variables after that scope has returned. It is how callbacks and factories remember context."
      },
      {
        "question": "Why do var loops with async callbacks print the same value, and how do you fix it?",
        "answer": "var is function-scoped, so all callbacks share one variable that holds its final value when they run. Use let (new binding per iteration), or pass the value into a function so each call has its own."
      },
      {
        "question": "Does a closure copy the variable?",
        "answer": "No, it references the variable itself, so changes are visible both ways. If you need a point-in-time value, copy it into a new const when creating the function."
      },
      {
        "question": "Scenario: a Node service's memory grows slowly and heap snapshots show many retained arrays. What closure-related causes do you check?",
        "answer": "Listeners, timers and caches whose callbacks capture large objects and are never removed. In a heap snapshot, follow the retainer path from the array to the closure and the emitter holding it. Fix by capturing only needed values, unsubscribing on cleanup, and bounding caches."
      },
      {
        "question": "How would you implement private state without a class?",
        "answer": "Declare the variable in a factory function and return only functions that use it, so nothing outside can touch it. The trade-off versus classes or #private fields is that each instance creates its own function objects, which costs memory when you have many instances."
      },
      {
        "question": "What is the difference between lexical scope and dynamic scope?",
        "answer": "Lexical scope resolves names by where the code is written; dynamic scope by who called whom at runtime. JavaScript is lexical for variables, which makes code predictable, but `this` behaves dynamically for regular functions, a frequent source of bugs."
      }
    ],
    "relatedTopics": [
      "javascript-execution-model",
      "async-await",
      "promises-and-event-loop"
    ],
    "keywords": [
      "closure",
      "scope",
      "lexical scope",
      "let const var",
      "memory leak",
      "listener cleanup"
    ]
  },
  {
    "id": "promises-and-event-loop",
    "title": "Promises and event loop",
    "level": "beginner",
    "description": "Programming depth: how promises represent future results and in what order the event loop runs callbacks.",
    "explanation": "A **promise** is an object standing for a result that is not ready yet. It starts **pending** and **settles** exactly once: **fulfilled** with a value or **rejected** with a reason (usually an `Error`). Once settled it never changes. You subscribe with `.then(onFulfilled)`, `.catch(onRejected)` and `.finally(onDone)`. Each of these returns a *new* promise, which is what makes chaining work: returning a value or a promise from a handler resolves the next link; throwing rejects it.\n\nThe event loop has two kinds of queue. **Microtasks** hold promise reactions (and `queueMicrotask`). **Macrotasks** hold timers, I/O and UI events. After the current task ends the engine drains the **entire microtask queue**, including microtasks added while draining, and only then takes one macrotask. In Node, `process.nextTick` callbacks run even before promise microtasks.\n\nThree consequences matter in practice. First, a `.then` callback is **always async**, even on an already-resolved promise, so ordering is consistent. Second, an endless chain of microtasks starves timers and I/O, because the loop never reaches the next macrotask. Third, errors flow down the chain until a `.catch` handles them; a rejection nobody handles becomes an **unhandled rejection**, which crashes modern Node by default (since v15) and is only a console warning in browsers.\n\nCombinators: `Promise.all` (all values, **rejects at the first rejection**, others keep running), `Promise.allSettled` (waits for all, reports each outcome), `Promise.race` (first to settle) and `Promise.any` (first to fulfil). Promises are **not cancellable**: `race` stops *waiting*, not the work. For real cancellation use `AbortController`.\n\n**What actually goes wrong in production**\n\n- **Unhandled rejection**: a fire-and-forget call fails, nobody catches it, and the process exits or the error vanishes. Always `.catch` or await it; add a global `unhandledRejection` handler that logs and alerts.\n- **Fail-fast hides partial results**: `Promise.all` over 3 downstream calls throws on the first failure, while the other two still run and their results are lost. Use `allSettled` when partial data is acceptable.\n- **No timeout**: a promise on a hung network call stays pending forever and requests pile up. Wrap with a timeout (and clear the timer) and abort the underlying call.",
    "analogy": "A promise is a restaurant buzzer: you get it immediately, and it goes off once, either because the food is ready or because the kitchen has a problem. It never goes off twice.",
    "examples": [
      {
        "title": "Order: sync, nextTick, microtasks, then timers",
        "code": "setTimeout(() => console.log(\"5 timer\"), 0);\nPromise.resolve().then(() => {\n  console.log(\"3 promise 1\");\n  Promise.resolve().then(() => console.log(\"4 promise nested\"));\n});\nqueueMicrotask(() => console.log(\"3b queueMicrotask\"));\nprocess.nextTick(() => console.log(\"2 nextTick\"));\nconsole.log(\"1 sync\");",
        "language": "javascript",
        "explanation": "Runs in Node and prints 1 sync, 2 nextTick, 3 promise 1, 3b queueMicrotask, 4 promise nested, 5 timer. The nested promise runs before the timer because the whole microtask queue is drained first.",
        "walkthrough": [
          {
            "code": "setTimeout(() => console.log(\"5 timer\"), 0);",
            "explanation": "Queues a macrotask. It cannot run until the current task and all microtasks are done."
          },
          {
            "code": "Promise.resolve().then(() => {...});",
            "explanation": "The .then callback is queued as a microtask, never run synchronously, even though the promise is already resolved."
          },
          {
            "code": "Promise.resolve().then(() => console.log(\"4 promise nested\"));",
            "explanation": "Queued while draining microtasks, so it still runs before any timer."
          },
          {
            "code": "process.nextTick(() => console.log(\"2 nextTick\"));",
            "explanation": "Node-specific: runs after the current operation and before promise microtasks."
          },
          {
            "code": "console.log(\"1 sync\");",
            "explanation": "Synchronous code always finishes first. Output order: 1, 2, 3, 3b, 4, 5."
          }
        ]
      },
      {
        "title": "Failure case: fail-fast, partial results and timeouts",
        "code": "const sleep = (ms, value, fail) =>\n  new Promise((resolve, reject) =>\n    setTimeout(() => (fail ? reject(new Error(value)) : resolve(value)), ms)\n  );\n\nfunction withTimeout(promise, ms) {\n  let timer;\n  const timeout = new Promise((_, reject) => {\n    timer = setTimeout(() => reject(new Error(\"timed out after \" + ms + \"ms\")), ms);\n  });\n  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));\n}\n\nasync function main() {\n  const calls = () => [sleep(20, \"users\"), sleep(30, \"orders\", true), sleep(10, \"prices\")];\n  try {\n    await Promise.all(calls());\n  } catch (error) {\n    console.log(\"all     : rejected with\", error.message);\n  }\n  const results = await Promise.allSettled(calls());\n  console.log(\"settled :\", results.map((r) => r.status + \":\" + (r.value ?? r.reason.message)));\n  try {\n    await withTimeout(sleep(500, \"slow\"), 50);\n  } catch (error) {\n    console.log(\"timeout :\", error.message);\n  }\n  console.log(\"fast    :\", await withTimeout(sleep(10, \"ok\"), 50));\n}\nmain();",
        "language": "javascript",
        "explanation": "Prints all: rejected with orders, then the allSettled statuses (users and prices fulfilled, orders rejected), then timeout: timed out after 50ms, then fast: ok. Note withTimeout clears its timer in finally so it does not keep the process alive, but the slow work itself is not cancelled: real code should also pass an AbortSignal to the underlying call."
      }
    ],
    "howItWorks": "Creating `new Promise(executor)` runs the executor synchronously with `resolve` and `reject` functions. Settling the promise schedules each registered reaction as a microtask. `.then` creates a new promise whose fate is decided by the callback: a returned value fulfils it, a thrown error rejects it, a returned promise makes it follow that promise. If a promise rejects with no handler attached by the end of the current microtask drain, the runtime reports an unhandled rejection.\n\nOne loop turn, simplified: run one macrotask, drain nextTick and microtasks, (browser: maybe render), take the next macrotask.",
    "whyItExists": "Callbacks nested inside callbacks made error handling and sequencing painful ('callback hell', and errors that were easy to drop). Promises give one value you can pass, chain, combine and handle errors for in one place. The cost is that they are eager (work starts at creation), single-shot and not cancellable.",
    "whenToUse": "Use promises for any single future result: HTTP calls, file reads, database queries, a timer wrapped as `sleep(ms)`. Use combinators to run independent work together and to decide how failure is handled.",
    "whenNotToUse": "Do not use promises for things that happen many times (clicks, streams, websockets): use event listeners, streams or async iterators. When you need cancellation or lazy start, pair them with `AbortController` or use an observable-style library.",
    "commonMistakes": [
      "Forgetting to `return` a promise inside `.then`, so the next step runs too early with `undefined`.",
      "Leaving a promise with no `.catch` or `await`, causing unhandled rejections.",
      "Running independent calls one after another instead of together with `Promise.all`.",
      "Assuming `Promise.race` or a timeout cancels the work; it only stops waiting.",
      "Starting promises eagerly in a loop with no concurrency limit, which can overwhelm a database or a rate-limited API."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify each as microtask or macrotask: setTimeout callback, .then callback, queueMicrotask, setInterval tick, a fetch response handler's .then, a click handler. Then predict the output order of a script mixing them."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement your own sleep(ms) and a promiseAllSettled(promises) function from scratch using only .then and new Promise, and check it against the built-in."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a fetchWithRetry(url, { retries, timeoutMs }) using a fake flaky function. It must time out, retry with a growing delay, and surface the last error."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: create a promise that rejects with no handler, a Promise.all with one failing call, and a promise that never settles. For each show the symptom, add a process unhandledRejection logger, and add a timeout and AbortController so nothing hangs."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a short README, 'Async error handling rules for our service'. It must contain: when to use all vs allSettled vs any, the timeout policy, the unhandled-rejection policy, and a table of examples."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between microtasks and macrotasks?",
        "answer": "Microtasks (promise reactions, queueMicrotask) run right after the current code and are drained completely. Macrotasks (timers, I/O, UI events) run one per loop turn after the microtasks are empty. So a resolved promise's callback runs before a 0 ms timer."
      },
      {
        "question": "Promise.all vs allSettled vs race vs any?",
        "answer": "all gives all values but rejects on the first failure; allSettled waits and reports every outcome; race settles with the first to settle (success or failure); any fulfils with the first success and rejects only if all fail. Choose by whether partial results are acceptable."
      },
      {
        "question": "Can you cancel a promise?",
        "answer": "No. A promise is just a result holder; the work continues. Use AbortController and pass its signal to the API (fetch accepts one), and treat the rejection as the cancellation signal."
      },
      {
        "question": "Scenario: your Node 18 service suddenly exits with an unhandledRejection after a library upgrade. What do you do?",
        "answer": "Read the stack to find the un-awaited call, then await it or add .catch. In the short term a global handler can log and alert, but do not use it to hide errors. Also check for fire-and-forget code paths in tests so the problem is caught earlier."
      },
      {
        "question": "How would you limit concurrency when processing 10,000 items?",
        "answer": "Use a worker-pool pattern: N loops each pulling the next item from a shared index until empty, awaited together with Promise.all. Starting 10,000 promises at once would exhaust connections or hit rate limits."
      },
      {
        "question": "Why does a .then callback on an already-resolved promise still run later?",
        "answer": "The spec forces handlers to run asynchronously as microtasks so that code behaves the same whether the promise was already settled or not."
      }
    ],
    "relatedTopics": [
      "javascript-execution-model",
      "async-await",
      "error-handling-patterns",
      "closures-and-scope"
    ],
    "keywords": [
      "promise",
      "microtask",
      "event loop",
      "Promise.all",
      "unhandled rejection",
      "AbortController",
      "timeout"
    ]
  },
  {
    "id": "async-await",
    "title": "Async/await",
    "level": "beginner",
    "description": "Programming depth: writing promise-based code that reads top to bottom, with try/catch for errors, and avoiding the sequential and fire-and-forget traps.",
    "explanation": "`async/await` is syntax over promises. An **`async` function always returns a promise**: a returned value fulfils it, a thrown error rejects it. Inside, `await somePromise` **pauses only that function** until the promise settles, then gives you the value (or throws the rejection). The rest of the program keeps running: `await` does not block the thread.\n\nBecause rejections become exceptions, you use ordinary `try/catch/finally`, `if` and loops. That is the main win: dependent steps read like synchronous code. The main trap is the same convenience: `await` in a row makes steps **sequential**, even when they are independent and could run together.\n\nThe rule: **start work first, await later.** `const a = fetchA(); const b = fetchB(); await Promise.all([a, b]);` runs both at once. Awaiting inside a loop runs one iteration at a time, which is right when order or rate limits matter and wrong when it is not. `array.forEach(async ...)` is a bug: `forEach` ignores the returned promises, so nothing waits for them and errors escape. Use `for...of` (sequential) or `Promise.all(array.map(...))` (parallel) instead.\n\nAlso: `return await` inside `try` is needed for the `catch` to see a rejection, and cancellation or timeouts still need `AbortController` and `Promise.race`; `await` adds none.\n\n**What actually goes wrong in production**\n\n- **Accidental serial awaits**: 20 independent lookups awaited one by one turn a 200 ms request into 4 seconds. Find them in traces, start the calls first, then `Promise.all` with a concurrency limit.\n- **Fire-and-forget failures**: `forEach(async ...)` or an un-awaited `save()` fails after the response was sent. The caller sees success; data is lost. Await everything, or hand it to a queue with retries.\n- **Partial failure in a batch**: one of 50 writes throws, `Promise.all` rejects, and you do not know which succeeded. Use `allSettled`, record each result, and make the operation idempotent so retries are safe.",
    "analogy": "It is like waiting at a counter for your order: you pause your own task, but the shop keeps serving others. Awaiting each order one after another when you could place all of them together is just a long queue.",
    "examples": [
      {
        "title": "Sequential versus parallel awaits",
        "code": "const sleep = (ms, value) => new Promise((resolve) => setTimeout(() => resolve(value), ms));\n\nasync function timed(label, work) {\n  const start = Date.now();\n  const result = await work();\n  console.log(label, result, \"in about\", Math.round((Date.now() - start) / 100) * 100, \"ms\");\n}\n\ntimed(\"sequential:\", async () => {\n  const a = await sleep(200, \"a\");\n  const b = await sleep(200, \"b\");\n  return a + b;\n}).then(() =>\n  timed(\"parallel  :\", async () => {\n    const pendingA = sleep(200, \"a\");\n    const pendingB = sleep(200, \"b\");\n    return (await pendingA) + (await pendingB);\n  })\n);",
        "language": "javascript",
        "explanation": "Prints sequential: ab in about 400 ms and parallel : ab in about 200 ms. Both versions await two 200 ms sleeps; the only difference is whether the second sleep starts before the first is awaited.",
        "walkthrough": [
          {
            "code": "const a = await sleep(200, \"a\");",
            "explanation": "The function pauses here for 200 ms. Nothing else in this function runs."
          },
          {
            "code": "const b = await sleep(200, \"b\");",
            "explanation": "Only now does the second timer start, so the total is about 400 ms."
          },
          {
            "code": "const pendingA = sleep(200, \"a\");",
            "explanation": "Calling without await starts the work and gives you the pending promise."
          },
          {
            "code": "const pendingB = sleep(200, \"b\");",
            "explanation": "The second timer starts straight away, so both run during the same 200 ms."
          },
          {
            "code": "return (await pendingA) + (await pendingB);",
            "explanation": "Awaiting afterwards collects both results. Total is about 200 ms."
          }
        ]
      },
      {
        "title": "Failure case: forEach does not wait, map plus allSettled does",
        "code": "const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));\nconst ids = [1, 2, 3];\nconst save = async (id) => {\n  await sleep(20);\n  if (id === 2) throw new Error(\"save \" + id + \" failed\");\n  console.log(\"saved\", id);\n};\n\nasync function withForEach() {\n  ids.forEach(async (id) => {\n    await save(id).catch(() => {});\n  });\n  console.log(\"forEach: returned before any save finished\");\n}\n\nasync function withMap() {\n  const results = await Promise.allSettled(ids.map(save));\n  const failed = results.filter((r) => r.status === \"rejected\");\n  console.log(\"map    :\", failed.length, \"failed:\", failed.map((r) => r.reason.message));\n}\n\nasync function inOrder() {\n  for (const id of ids) {\n    try {\n      await save(id);\n    } catch (error) {\n      console.log(\"loop   : stopped at\", id, \"-\", error.message);\n      return;\n    }\n  }\n}\n\n(async () => {\n  await withForEach();\n  await sleep(100);\n  await withMap();\n  await inOrder();\n})();",
        "language": "javascript",
        "explanation": "Output order is slightly timing-dependent but shows: forEach returns before any save finished (the saves complete later, unseen by the caller); the allSettled version waits and reports 1 failed with its message; the for...of version stops at the first failure. The empty catch in the forEach version only avoids a crash; the caller still never learns of the error, so do not copy it."
      }
    ],
    "howItWorks": "The engine turns an `async` function into a state machine. It runs synchronously until the first `await`, then returns a pending promise to the caller. When the awaited promise settles, the rest of the function is scheduled as a **microtask**; it resumes with the value, or throws the rejection at that line. The next `await` pauses it again. When the function finishes, the returned promise settles.\n\nSo `await` cannot run in parallel with its own function, but every other task can run in the gap. Errors inside an async function never throw to the caller synchronously: they come back as a rejected promise, so the caller must `await` or `.catch` it.",
    "whyItExists": "Chained `.then` calls become hard to read once you add branches, loops, early returns and error handling, and stack traces were poor. `await` keeps one linear flow and normal `try/catch`. The trade-off is that it hides concurrency: the code looks synchronous, so you must think consciously about what runs together.",
    "whenToUse": "Use it for nearly all promise code, especially several dependent steps, loops with early exit, and error handling that differs per step. Combine with `Promise.all`, `allSettled` and `AbortController` for concurrency, partial failure and cancellation.",
    "whenNotToUse": "Do not `await` in a loop over independent items when speed matters; start them together, with a limit. For repeated events or streams use event listeners or `for await...of`. For CPU-bound work, `async` does not help: it does not create threads.",
    "commonMistakes": [
      "Awaiting independent calls one by one, which multiplies latency; start them first and use `Promise.all`.",
      "Using `await` inside `forEach` or `map` without collecting the promises, so nothing waits and errors vanish.",
      "Forgetting `await`, so you work with a pending promise (`[object Promise]`, or a truthy check that always passes).",
      "Writing `return promise` inside `try` instead of `return await promise`, so the `catch` never runs for its rejection.",
      "Awaiting hundreds of calls with `Promise.all` and no concurrency limit, exhausting connections or rate limits."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For three snippets (two sequential awaits, Promise.all of two calls, forEach with async callback) say how long each takes if every call takes 300 ms and what happens on an error. Explain in words what await pauses."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement retry(fn, times, delayMs) with async/await that retries on failure with a growing delay and throws the last error. Test it with a function that fails twice then succeeds."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a script that reads 20 fake user ids and fetches each (simulated with sleep) with at most 5 in flight, collecting successes and failures separately and printing a summary."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: use forEach(async), forget one await, and return a promise from try without await. For each, show the wrong behaviour in a test, then fix it and keep the test as a regression test."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page 'Async rules' README for your team. It must contain: when to await in sequence vs parallel, concurrency limits, timeout and cancellation policy, error-handling policy for batches, and 3 before/after code examples."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does an async function return?",
        "answer": "Always a promise. A returned value becomes its fulfilled value and a thrown error becomes a rejection, so callers must await it or attach .catch."
      },
      {
        "question": "Does await block the thread?",
        "answer": "No. It pauses only the current async function; the event loop keeps running other tasks. The function resumes as a microtask once the promise settles."
      },
      {
        "question": "How do you run async calls in parallel and handle errors?",
        "answer": "Start them without awaiting and then await Promise.all on the array, or allSettled when partial results are fine. Wrap in try/catch and decide whether one failure should fail the whole batch."
      },
      {
        "question": "Why is array.forEach(async ...) a bug?",
        "answer": "forEach ignores the callbacks' return values, so it neither waits for the promises nor propagates their errors. Use for...of for sequential work or await Promise.all(array.map(...)) for parallel work."
      },
      {
        "question": "Scenario: an endpoint calls 30 downstream services and is slow. What do you check?",
        "answer": "Look in a trace for serial awaits of independent calls and for loops that await per item. Run them together with a concurrency limit, add timeouts, and use allSettled if some results are optional. Measure again, since parallelism can overload the downstream or hit rate limits."
      },
      {
        "question": "When does try/catch around return promise not catch the error?",
        "answer": "If you return the promise without await, the function exits the try block before it settles, and the rejection reaches the caller instead. Use return await inside try if you want to handle it locally."
      }
    ],
    "relatedTopics": [
      "promises-and-event-loop",
      "error-handling-patterns",
      "javascript-execution-model",
      "closures-and-scope"
    ],
    "keywords": [
      "async",
      "await",
      "Promise.all",
      "try catch",
      "concurrency",
      "forEach async",
      "for await"
    ]
  },
  {
    "id": "prototype-and-inheritance",
    "title": "Prototype and inheritance",
    "level": "beginner",
    "description": "Programming depth: how JavaScript objects share behaviour through the prototype chain and what class really does.",
    "explanation": "Every JavaScript object has a hidden link, `[[Prototype]]`, to another object (or `null`). When you read `obj.x` and `obj` has no own property `x`, the engine follows the link and tries the prototype, then that object's prototype, and so on until it finds `x` or reaches `null` (then you get `undefined`). That lookup path is the **prototype chain**. Reads walk the chain; **writes almost always create an own property** on the object itself.\n\nMethods are shared this way. A method defined once on a prototype is reused by every object that links to it, instead of being copied per object. `Object.getPrototypeOf(obj)` reads the link, `Object.create(proto)` makes an object with a chosen link, and `Object.hasOwn(obj, key)` tells own properties apart from inherited ones.\n\n**`class` is syntax over this mechanism, not a different system.** `class Circle extends Shape` makes `Circle.prototype` link to `Shape.prototype`. Methods go on the prototype; `constructor` sets per-instance data; `super.method()` looks the method up on the parent prototype. `typeof Circle` is still `\"function\"`. Class fields (`count = 0;`) are own, per-instance properties.\n\n**`this` is decided at call time, not definition time.** `obj.method()` sets `this` to `obj`; copying the method to a variable and calling it loses that, so `this` becomes `undefined` in strict code and class bodies. Fix it with `.bind(obj)`, an arrow function, or by passing a wrapper. Arrow functions have no `this` of their own; they use the surrounding one.\n\n**What actually goes wrong in production**\n\n- **Detached methods in callbacks**: `button.onclick = counter.increment` or `items.map(service.parse)` throws `TypeError` or silently reads the wrong `this`. Bind once in the constructor, use an arrow-function field, or wrap the call.\n- **Shared mutable state on a prototype**: `Team.prototype.members = []` means every instance pushes into the same array, so one customer's data shows up in another's. Put mutable state in the constructor or in a class field.\n- **Prototype pollution**: merging untrusted JSON into objects with a naive deep-merge can write to `__proto__` and add properties to *every* object. Reject `__proto__`, `constructor` and `prototype` keys, use `Object.create(null)` or `Map` for dictionaries, and validate input shape at the edge.",
    "analogy": "If you do not know an answer you ask your teacher, who asks theirs, until someone knows or the chain ends. Writing is different: you write the answer in your own notebook, not the teacher's.",
    "examples": [
      {
        "title": "Prototype chain and class, side by side (runnable)",
        "code": "const animal = { eats: true, describe() { return this.name + \" eats: \" + this.eats; } };\nconst dog = Object.create(animal);\ndog.name = \"Rex\";\n\nconsole.log(dog.describe());\nconsole.log(Object.hasOwn(dog, \"eats\"), \"eats\" in dog);\n\nclass Shape {\n  constructor(name) { this.name = name; }\n  label() { return \"shape \" + this.name; }\n}\nclass Circle extends Shape {\n  label() { return super.label() + \" (circle)\"; }\n}\nconst c = new Circle(\"c1\");\nconsole.log(c.label());\nconsole.log(Object.getPrototypeOf(c) === Circle.prototype);\nconsole.log(Object.getPrototypeOf(Circle.prototype) === Shape.prototype);\nconsole.log(Object.hasOwn(c, \"label\"), Object.hasOwn(Circle.prototype, \"label\"));",
        "explanation": "Run with node. Shows that `class` produces the same chain you can build by hand, and that methods live on the prototype while data lives on the instance.",
        "walkthrough": [
          {
            "code": "const dog = Object.create(animal);",
            "explanation": "Creates an empty object whose prototype is `animal`. Nothing is copied."
          },
          {
            "code": "dog.describe();",
            "explanation": "`describe` is not on `dog`, so lookup moves to `animal`. `this` is still `dog`, so `this.name` is \"Rex\"."
          },
          {
            "code": "Object.hasOwn(dog, \"eats\");\n\"eats\" in dog;",
            "explanation": "`hasOwn` checks only the object itself (false here); `in` walks the whole chain (true)."
          },
          {
            "code": "class Circle extends Shape {}",
            "explanation": "Links `Circle.prototype` to `Shape.prototype`, the same chain as `Object.create`."
          }
        ]
      },
      {
        "title": "Failure cases: lost this and shared prototype state (runnable)",
        "code": "class Counter {\n  count = 0;\n  increment() { this.count += 1; return this.count; }\n}\nconst counter = new Counter();\nconst detached = counter.increment;\ntry {\n  detached();\n} catch (error) {\n  console.log(\"detached call failed:\", error.constructor.name);\n}\n\nconst bound = counter.increment.bind(counter);\nconsole.log(\"bound call:\", bound());\n\nfunction Team() {}\nTeam.prototype.members = [];\nconst a = new Team();\nconst b = new Team();\na.members.push(\"ann\");\nconsole.log(\"shared array leaks:\", b.members);\n\nclass SafeTeam {\n  members = [];\n}\nconst x = new SafeTeam();\nconst y = new SafeTeam();\nx.members.push(\"ann\");\nconsole.log(\"per-instance array:\", y.members);",
        "explanation": "Run with node. First a method detached from its object throws; `bind` fixes it. Then an array on a prototype leaks between instances while a class field gives each instance its own."
      }
    ],
    "howItWorks": "**Property read** `obj.key`: 1. check own properties; 2. if missing, check `Object.getPrototypeOf(obj)`; 3. repeat up the chain; 4. return `undefined` at `null`. **Property write** `obj.key = v`: normally creates or updates an own property (unless a setter or read-only property exists up the chain).\n\n**`new F(args)`**: creates an empty object, links it to `F.prototype`, runs `F` with `this` set to it, and returns it unless `F` returns another object. In a derived class the parent constructor must run first via `super(...)` before `this` can be used.",
    "whyItExists": "JavaScript needed objects to share behaviour without a class system, and a delegation link is simple and memory-cheap: one copy of each method. `class` syntax was added later because the manual constructor-plus-prototype pattern was error-prone and unfamiliar to developers from other languages.",
    "whenToUse": "Use classes when you have many instances sharing methods and some state (an API client, a parser, an error type). Use `Object.create(null)` for hash-map style dictionaries. Extend built-ins such as `Error` for typed errors.",
    "whenNotToUse": "Do not model every thing as a class: plain objects plus functions are simpler and easier to test and serialise. Avoid deep inheritance hierarchies; use composition or small functions. For key-value data with arbitrary keys, a `Map` beats an object.",
    "commonMistakes": [
      "Passing `obj.method` as a callback and getting the wrong `this`; bind it or wrap it in an arrow function.",
      "Putting arrays or objects on `Class.prototype` so all instances share and mutate them.",
      "Using `for...in` and picking up inherited properties; use `Object.keys`, `Object.entries` or check `Object.hasOwn`.",
      "Using an arrow function as an object or prototype method and expecting `this` to be the object.",
      "Deep-merging untrusted input into objects without blocking `__proto__`, `constructor` and `prototype` keys."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the prototype chain for `const c = new Circle()` when `Circle extends Shape`. Mark where `label`, `name` and `toString` live, and say which of them `Object.hasOwn(c, ...)` reports."
      },
      {
        "difficulty": "Medium",
        "prompt": "Rewrite a small class (`Stack` with `push`, `pop`, `peek`) using only a constructor function and `Stack.prototype`. Confirm both versions behave the same with a few asserts."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build an `ApiClient` class with a base URL and an `ErrorWithStatus extends Error`. Pass `client.get` to `Promise.all([...].map(...))` and fix the `this` bug three ways (bind, arrow field, wrapper). Note which you prefer."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: write a naive `deepMerge(target, source)` and feed it `JSON.parse('{\"__proto__\":{\"admin\":true}}')`. Show that `({}).admin` becomes `true`, then fix it three ways and test each."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page guideline for your team: when to use class, plain object or `Map`; how to pass methods as callbacks; the rules for merging untrusted JSON. Include the failure scenarios above with a code snippet each."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the prototype chain?",
        "answer": "Each object links to a prototype. A missing property is looked up along that chain until found or `null` is reached. It is how methods are shared and how inheritance works in JavaScript."
      },
      {
        "question": "Is a JavaScript class the same as a Java class?",
        "answer": "No. `class` is syntax over constructor functions and prototypes. There is no separate class object model, `typeof` a class is `function`, and instances delegate to a prototype at runtime rather than being stamped from a blueprint. Only `#private` fields give real privacy."
      },
      {
        "question": "Why does `const f = obj.method; f()` fail, and how do you fix it?",
        "answer": "`this` is set by how a function is called. Called bare, there is no receiver, so `this` is `undefined` in strict mode. Bind it (`obj.method.bind(obj)`), use an arrow function field, or call it through a wrapper like `() => obj.method()`."
      },
      {
        "question": "What is prototype pollution and how do you prevent it?",
        "answer": "An attacker-controlled key such as `__proto__` gets written during a merge or path-set, adding properties to `Object.prototype` so every object sees them. Block those keys, build dictionaries with `Object.create(null)` or `Map`, freeze prototypes if needed, and validate input shape with a schema."
      },
      {
        "question": "A customer's data appears in another customer's session. The class has `members = []` on the prototype. Diagnose it.",
        "answer": "The array is a single object reached through the chain by every instance, so `push` mutates the shared one. Move the array into the constructor or a class field so each instance owns one, and add a test that creates two instances and mutates only one."
      },
      {
        "question": "Inheritance or composition for a new integration with several similar vendor clients?",
        "answer": "I would default to composition: a small interface plus a shared helper object for retries and auth, with each vendor client holding it. A base class is acceptable for one shallow level of truly shared behaviour, but it couples every vendor to the parent's internals and makes changes risky."
      }
    ],
    "relatedTopics": [
      "closures-and-scope",
      "typescript-generics",
      "error-handling-patterns"
    ],
    "keywords": [
      "prototype",
      "class",
      "extends",
      "this",
      "bind",
      "Object.create",
      "prototype pollution"
    ]
  },
  {
    "id": "typescript-generics",
    "title": "TypeScript generics",
    "level": "beginner",
    "description": "Programming depth: writing one function or type that works with many types while staying type safe.",
    "explanation": "A **generic** is a type parameter: a placeholder, written `<T>`, that is filled in per use. `function first<T>(items: T[]): T | undefined` says \"whatever element type goes in comes out\". Call it with `number[]` and the result is `number | undefined`; TypeScript usually **infers** `T` from the arguments, so you rarely write it by hand. Without generics you pick between `any` (no checking) and copy-pasting a function per type.\n\nGenerics work on functions, interfaces, type aliases and classes: `interface Box<T> { value: T }`, `Promise<T>`, `Array<T>`, `Map<K, V>`. Think of them as functions from types to types.\n\n**Constraints** limit what `T` may be: `<T extends { id: number }>` guarantees `item.id` exists. `K extends keyof T` ties one parameter to another's keys, which is how `pluck(users, \"name\")` knows the result is `string[]`. **Defaults** (`<T = string>`) fill in `T` when it is not given.\n\n**Generics are erased at runtime.** The compiled JavaScript contains no `T`. So a generic can never check data, only describe it. `parseJson<User>(text)` does not validate anything; it asserts a type the compiler cannot verify. For data crossing a trust boundary (HTTP, files, queues) parse into `unknown` and validate with a type guard or a schema library, then let the result be `T`.\n\n**What actually goes wrong in production**\n\n- **Lying generic**: `fetchJson<Customer>(url)` compiles, the vendor renames a field, and you get `undefined` deep in business code. Validate at the edge (a guard or schema) and keep the cast out of shared helpers.\n- **Unneeded generics and `any` leaks**: `<T>(x: T) => x as any` or a type parameter used only once adds noise and removes safety. If `T` appears once in the signature, you probably want a concrete type or `unknown`.\n- **Unreadable types**: stacking conditional and mapped generics creates errors nobody can read and slow compiles. Prefer a simple overload or two concrete functions, and name intermediate types.\n\nRule of thumb: a type parameter earns its place when it **relates** two or more positions (input to output, key to value). If it relates nothing, drop it.",
    "analogy": "A generic is a labelled box: the box design is the same, and the label says what is inside. The label exists only while you pack; the box itself carries no label at runtime.",
    "examples": [
      {
        "title": "Generic functions, constraints and inference (runnable with tsx)",
        "code": "function first<T>(items: T[]): T | undefined {\n  return items[0];\n}\nconst n = first([10, 20]);\nconst s = first([\"a\", \"b\"]);\nconsole.log(n, s);\n\nfunction pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {\n  return items.map((item) => item[key]);\n}\nconst users = [\n  { id: 1, name: \"Ann\" },\n  { id: 2, name: \"Bo\" },\n];\nconst names: string[] = pluck(users, \"name\");\nconst ids: number[] = pluck(users, \"id\");\nconsole.log(names, ids);\n\ninterface Box<T> {\n  value: T;\n}\nfunction wrap<T>(value: T): Box<T> {\n  return { value };\n}\nconst boxed = wrap({ ok: true });\nconsole.log(boxed.value.ok);",
        "language": "typescript",
        "explanation": "Run with `npx tsx`; type-checked with `tsc --strict`. `first` and `wrap` infer `T` from arguments. `pluck` constrains `K` to the keys of `T`, so a wrong key such as `\"nmae\"` is a compile error.",
        "walkthrough": [
          {
            "code": "function first<T>(items: T[]): T | undefined",
            "explanation": "`T` is a placeholder that links the input array to the return type."
          },
          {
            "code": "first([10, 20])",
            "explanation": "TypeScript infers `T = number`, so the result is `number | undefined`. No annotation is needed."
          },
          {
            "code": "function pluck<T, K extends keyof T>(items: T[], key: K): T[K][]",
            "explanation": "`K` may only be a key of `T`. `T[K]` is the type of that property."
          },
          {
            "code": "pluck(users, \"name\")",
            "explanation": "Infers `K = \"name\"`, so the result is `string[]`; `\"id\"` gives `number[]`."
          },
          {
            "code": "interface Box<T> { value: T }",
            "explanation": "Generic types work like generic functions; `wrap({ ok: true })` returns `Box<{ ok: boolean }>`."
          }
        ]
      },
      {
        "title": "Failure case: a generic cast that lies, then a guard (runnable with tsx)",
        "code": "function parseJson<T>(text: string): T {\n  return JSON.parse(text) as T;\n}\nconst user = parseJson<{ name: string }>('{\"name\": 42}');\nconsole.log(typeof user.name);\n\ntype Guard<T> = (value: unknown) => value is T;\nconst isUser: Guard<{ name: string }> = (value): value is { name: string } =>\n  typeof value === \"object\" && value !== null && typeof (value as { name?: unknown }).name === \"string\";\n\nfunction parseChecked<T>(text: string, guard: Guard<T>): T {\n  const data: unknown = JSON.parse(text);\n  if (!guard(data)) throw new Error(\"payload does not match the expected shape\");\n  return data;\n}\ntry {\n  parseChecked('{\"name\": 42}', isUser);\n} catch (error) {\n  console.log((error as Error).message);\n}\nconsole.log(parseChecked('{\"name\": \"Ann\"}', isUser).name);",
        "language": "typescript",
        "explanation": "`parseJson<{ name: string }>` compiles but the payload has a number, and the program prints `number`: the generic was erased and nothing was checked. `parseChecked` takes a type guard, throws a clear error on a bad shape, and only then returns `T`."
      }
    ],
    "howItWorks": "The compiler **infers** type arguments by matching the call's argument types against the signature, picks the best candidate for each `T`, then checks constraints. If inference fails or is too wide, give the argument explicitly (`first<string>([])`) or annotate the value. A generic function body can only use what the constraint guarantees: with plain `T` you can pass the value around but not read members.\n\nAfter checking, the compiler **erases** every type parameter and emits plain JavaScript. That is why `typeof T` or `x instanceof T` is impossible. If you need runtime knowledge of the type, pass a value (a constructor, a guard function or a schema) alongside the type parameter.",
    "whyItExists": "Reusable code (collections, promises, API wrappers) must work for many types without losing information. Generics give a single implementation with per-use precision, where `any` gives none and duplication gives maintenance cost.",
    "whenToUse": "Use generics for containers, helpers like `pluck`, `groupBy`, `retry<T>`, typed API clients and anything where an output type depends on an input type. Use `extends` constraints to state exactly what you need from `T`.",
    "whenNotToUse": "Skip them when the type parameter appears only once or the function is used for one type; a concrete type or `unknown` is clearer. Do not use generics to pretend to validate external data; use runtime validation. Avoid clever nested conditional types when two plain overloads read better.",
    "commonMistakes": [
      "Writing `<T>` and then casting inside (`as T`) so the signature promises more than the code proves.",
      "Using `JSON.parse(x) as T` or `response.json<T>()` and treating it as validated data.",
      "Adding a type parameter that appears only once in the signature.",
      "Forgetting the constraint and then being unable to read `.id` or `.length` on `T`.",
      "Reaching for `any` when `unknown` plus narrowing is the safe option.",
      "Piling up nested conditional types until errors and compile times become unmanageable."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For `function pair<A, B>(a: A, b: B): [A, B]`, write down what TypeScript infers for `pair(1, \"x\")` and for `pair<string, string>(\"a\", \"b\")`. Explain what happens to `A` and `B` after compilation."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement `groupBy<T, K extends PropertyKey>(items: T[], key: (item: T) => K): Record<K, T[]>`. Group a list of orders by status and check the result type by hovering or with `tsc`."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a typed `retry<T>(fn: () => Promise<T>, attempts: number): Promise<T>` for flaky vendor calls, with a delay between tries, and use it on a fake API that fails twice. Make sure the resolved type is preserved."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: write `fetchJson<T>(url)` using `as T`, point it at a payload with a renamed field, and show the failure surfacing late. Then change it to accept a guard `(v: unknown) => v is T` and show the error now happens at the boundary with a useful message."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a short team note: when to use generics, when to prefer `unknown` plus guards, how to read generic compile errors, and a rule that external data is never typed with a bare cast. Include the `fetchJson` before and after as the example."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What problem do generics solve?",
        "answer": "They let one function or type work across many types while preserving the relationship between input and output types. The alternatives are `any`, which loses checking, or duplicating code per type."
      },
      {
        "question": "Do generics exist at runtime?",
        "answer": "No. They are erased during compilation, so you cannot inspect `T` or branch on it at runtime. If you need runtime behaviour, pass a value such as a schema, constructor or type guard alongside the type parameter."
      },
      {
        "question": "What does `K extends keyof T` give you?",
        "answer": "It restricts `K` to the property names of `T`, so `T[K]` is a precise type and wrong keys are compile errors. It is the basis of typed `pluck`, `get` and `pick` helpers."
      },
      {
        "question": "Is `JSON.parse(text) as User` safe?",
        "answer": "No. The cast silences the compiler without checking anything, so a bad payload fails later and far from the cause. Parse into `unknown`, validate with a guard or schema at the boundary, and only then treat it as `User`."
      },
      {
        "question": "A teammate wrote a generic with four type parameters and nested conditionals; the errors are unreadable. What would you do?",
        "answer": "I would ask what it must guarantee at call sites, then simplify: split into smaller named types, use overloads for the two or three real cases, or accept a looser type with a test. Readability and compile speed matter more than type-level cleverness for a codebase others maintain."
      },
      {
        "question": "How would you type a shared API client used by several integrations?",
        "answer": "A generic method such as `request<T>(path, parse: (data: unknown) => T): Promise<T>`, where `parse` is a guard or schema per endpoint. The type parameter then reflects validated data instead of a hopeful cast, and bad vendor responses fail at the edge with a clear error."
      }
    ],
    "relatedTopics": [
      "utility-types",
      "union-and-intersection-types",
      "advanced-type-narrowing",
      "prototype-and-inheritance"
    ],
    "keywords": [
      "generics",
      "type parameter",
      "constraint",
      "inference",
      "keyof",
      "type erasure",
      "unknown"
    ]
  },
  {
    "id": "union-and-intersection-types",
    "title": "Union and intersection types",
    "level": "beginner",
    "description": "Programming depth: combining types with | (one of) and & (all of) to model real data accurately.",
    "explanation": "A **union** `A | B` means a value is **either** A or B. An **intersection** `A & B` means it is **both**: it has every property of A and of B. Literal types make unions precise: `\"admin\" | \"member\"` allows exactly those two strings, which is far better than `string`.\n\nWith a union you can only use what all members share until you **narrow** it. Narrowing uses `typeof`, `instanceof`, `in`, equality checks and truthiness; inside the matching branch TypeScript knows the more specific type.\n\nA **discriminated union** gives every member a shared literal field (the **discriminant**), such as `status`. Checking it narrows to exactly one member. This lets you model state so impossible combinations cannot exist: a `paid` payment has a `receiptId`, a `failed` one has a `reason`, and no payment has both a receipt and a failure. Compare with one object holding optional fields, where nothing stops `{ status: \"paid\" }` without a receipt.\n\n**Exhaustiveness checking**: in the final `default` branch assign the value to `never`. If a new variant is added and some `switch` forgets it, the compiler errors at that line. Intersections are mostly for composing object types (`Named & Timestamps`); intersecting incompatible primitives (`string & number`) gives `never`, and conflicting property types in objects can silently collapse to `never` too. Prefer `interface extends` or a combined type when you want clear errors.\n\n**What actually goes wrong in production**\n\n- **Unions are compile-time only**: data from a vendor API can carry a status your type never listed. The cast `as Payment` hides it, and the `never` branch becomes a runtime crash. Validate or default unknown variants at the boundary, and make the `default` branch log and fail safe.\n- **Optional-field soup**: a type with ten optional fields instead of a union lets invalid states compile and spreads `if (x.receiptId)` checks everywhere. Split into variants.\n- **Adding a variant breaks consumers silently** without exhaustiveness checks: new `refunded` status, old `switch` returns `undefined`. Use the `never` assertion and a lint rule so the build fails instead.",
    "analogy": "A union is a menu where you pick one dish; an intersection is a combo where you get both items on the tray.",
    "examples": [
      {
        "title": "Discriminated union with an exhaustive switch (runnable with tsx)",
        "code": "type Payment =\n  | { status: \"pending\" }\n  | { status: \"paid\"; receiptId: string }\n  | { status: \"failed\"; reason: string };\n\nfunction assertNever(value: never): never {\n  throw new Error(\"unhandled variant: \" + JSON.stringify(value));\n}\n\nfunction describe(payment: Payment): string {\n  switch (payment.status) {\n    case \"pending\":\n      return \"waiting\";\n    case \"paid\":\n      return \"receipt \" + payment.receiptId;\n    case \"failed\":\n      return \"failed: \" + payment.reason;\n    default:\n      return assertNever(payment);\n  }\n}\n\nconsole.log(describe({ status: \"pending\" }));\nconsole.log(describe({ status: \"paid\", receiptId: \"r-1\" }));\nconsole.log(describe({ status: \"failed\", reason: \"card declined\" }));\n\ntype Timestamps = { createdAt: Date };\ntype Named = { name: string };\nconst record: Named & Timestamps = { name: \"order\", createdAt: new Date(0) };\nconsole.log(record.name, record.createdAt.toISOString());",
        "language": "typescript",
        "explanation": "Run with `npx tsx`. `payment.status` is the discriminant; each `case` narrows to one member, so `receiptId` and `reason` are only reachable where they exist. `Named & Timestamps` shows an intersection combining two object types.",
        "walkthrough": [
          {
            "code": "type Payment = | { status: \"pending\" } | ...",
            "explanation": "Three shapes, each tagged with a literal `status`."
          },
          {
            "code": "switch (payment.status)",
            "explanation": "Checking the tag narrows `payment` inside each case."
          },
          {
            "code": "return \"receipt \" + payment.receiptId;",
            "explanation": "Allowed only in the `paid` case; in other cases the property does not exist on the type."
          },
          {
            "code": "default: return assertNever(payment);",
            "explanation": "If every case is handled, `payment` is `never` here and the call compiles. Add a variant and it stops compiling."
          }
        ]
      },
      {
        "title": "Failure case: a new variant and bad data (runnable with tsx)",
        "code": "type Payment =\n  | { status: \"pending\" }\n  | { status: \"paid\"; receiptId: string }\n  | { status: \"refunded\"; refundId: string };\n\nfunction describe(payment: Payment): string {\n  switch (payment.status) {\n    case \"pending\":\n      return \"waiting\";\n    case \"paid\":\n      return \"receipt \" + payment.receiptId;\n    default: {\n      const unreachable: never = payment;\n      throw new Error(\"unhandled variant: \" + JSON.stringify(unreachable));\n    }\n  }\n}\n\nconst fromApi = JSON.parse('{\"status\":\"refunded\",\"refundId\":\"x9\"}') as Payment;\ntry {\n  console.log(describe(fromApi));\n} catch (error) {\n  console.log((error as Error).message);\n}\n\ntype Impossible = string & number;\nconst never: Impossible[] = [];\nconsole.log(never.length);",
        "language": "typescript",
        "explanation": "The `Payment` type gained `refunded` but `describe` was not updated. `tsc --strict` reports an error on the `never` line (this error is the point: the compiler caught the missed case; tsx just strips types and still runs it). At runtime the `as Payment` cast let an unhandled variant through, so the guard throws a readable message. The last lines show `string & number` collapsing to `never`."
      }
    ],
    "howItWorks": "Type checking treats `A | B` as the set of values in either A or B, so only operations valid for both are allowed. Narrowing is **control-flow analysis**: after `if (x.status === \"paid\")`, the compiler removes members that cannot match from the type of `x` inside that branch, and recombines them after.\n\nFor `A & B` the compiler merges members; a property in both gets the intersection of the two property types. Unions and intersections distribute: `(A | B) & C` equals `(A & C) | (B & C)`. All of this disappears on compile; at runtime a discriminant is just an ordinary string field you must actually send and check.",
    "whyItExists": "Real data has alternatives: results that succeed or fail, events of different kinds, inputs that are a string or a list. Unions describe those alternatives exactly, and intersections let you build types by composition instead of repetition.",
    "whenToUse": "Use discriminated unions for states, results (`{ ok: true; value } | { ok: false; error }`), events, and API variants. Use literal unions instead of enums for small fixed sets of strings. Use intersections to add shared fields such as ids or timestamps.",
    "whenNotToUse": "Do not use unions of many unrelated shapes without a discriminant; narrowing becomes fragile. Avoid intersections of types with overlapping property names; use `extends` or `Omit` plus a new type. For data you cannot trust, validate first; a union type is not a runtime check.",
    "commonMistakes": [
      "Modelling states as one type with many optional fields instead of a discriminated union.",
      "Forgetting the `never` check, so a new variant silently falls through a `switch`.",
      "Assuming a union annotation validates JSON from an API; it does not.",
      "Using `string` where a literal union (`\"asc\" | \"desc\"`) would block typos.",
      "Intersecting types with conflicting property types and getting `never` properties."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify each as union or intersection and name what values are allowed: `\"a\" | \"b\"`, `{ id: number } & { name: string }`, `string | null`, `string & number`."
      },
      {
        "difficulty": "Medium",
        "prompt": "Model `Result<T, E>` as a discriminated union and write `map` and `unwrapOr` for it. Use an exhaustive `switch` with a `never` check."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: model an order lifecycle (`created`, `paid`, `shipped`, `cancelled`) with fields that only exist in the right state, and write a `nextActions(order)` function that returns the allowed actions for each state."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: add a new `refunded` variant, confirm the compiler flags every non-exhaustive `switch`, then feed `JSON.parse` data with an unknown `status` through a cast and show the runtime crash. Fix it with a guard that rejects or maps unknown values."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a short decision record: when your team models data as discriminated unions versus optional fields, the exhaustiveness rule, and how external payloads are validated. Include the before and after code of the order model."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between `A | B` and `A & B`?",
        "answer": "`A | B` is a value of either type, so you can only use shared members until narrowing. `A & B` is a value that satisfies both, so it has the members of both. Union widens the set of allowed values; intersection narrows it."
      },
      {
        "question": "What is a discriminated union and why is it useful?",
        "answer": "A union whose members share a literal-typed field such as `status` or `type`. Checking that field narrows to one member, so state-specific properties are type safe and impossible combinations cannot be written."
      },
      {
        "question": "How do you make a `switch` over a union exhaustive?",
        "answer": "In `default`, assign the value to a variable of type `never` or pass it to an `assertNever` function. If a variant is unhandled, the value is not `never` there and compilation fails."
      },
      {
        "question": "Why can a correctly typed union still crash in production?",
        "answer": "Types are erased, so a vendor or old client can send a value outside the union, especially after a cast. Validate at the boundary and have the default branch fail safe with a clear error and logging."
      },
      {
        "question": "Optional fields or a discriminated union for an API response with success and error shapes?",
        "answer": "A discriminated union. It makes invalid combinations unrepresentable and removes defensive checks. Optional fields are only better when the fields are genuinely independent and any combination is valid."
      },
      {
        "question": "A vendor adds a new event type. How do you roll that out safely?",
        "answer": "Add the variant to the union so the compiler lists every consumer to update, handle it in each `switch`, and keep the runtime parser tolerant: unknown types are logged and skipped or dead-lettered rather than crashing the pipeline. Ship with a test that feeds an unknown event."
      }
    ],
    "relatedTopics": [
      "advanced-type-narrowing",
      "typescript-generics",
      "utility-types",
      "error-handling-patterns"
    ],
    "keywords": [
      "union",
      "intersection",
      "discriminated union",
      "literal types",
      "never",
      "exhaustiveness",
      "narrowing"
    ]
  },
  {
    "id": "utility-types",
    "title": "Utility types",
    "level": "beginner",
    "description": "Programming depth: built-in TypeScript helpers like Partial, Pick, Omit and Record that reshape existing types.",
    "explanation": "**Utility types** are generics built into TypeScript that derive a new type from an existing one, so there is a single source of truth. Change `User` and every derived type follows. They are compile-time only and produce no JavaScript.\n\nThe core set:\n- `Partial<T>`: every property optional (patches, updates).\n- `Required<T>`: every property required.\n- `Readonly<T>`: properties cannot be reassigned (shallow only).\n- `Pick<T, K>` / `Omit<T, K>`: keep or drop named properties (public views, create payloads).\n- `Record<K, V>`: object with keys `K` and values `V` (lookup tables; with a literal union as `K`, every key is required).\n- `ReturnType<F>`, `Parameters<F>`, `Awaited<T>`: pull types out of functions and promises.\n- `Exclude<U, X>`, `Extract<U, X>`, `NonNullable<T>`: filter members of a union.\n\nThey are built from **mapped types** (`{ [P in keyof T]?: T[P] }` is `Partial`) and **conditional types** (`ReturnType` uses `infer`). Knowing this helps you write your own small helper, such as `type WithId<T> = T & { id: string }`, when none fits.\n\nTypical use in integration work: `type CreateUser = Omit<User, \"id\" | \"createdAt\">` for input, `Partial<CreateUser>` for PATCH, `Pick<User, \"id\" | \"name\">` for a public response, `Record<Status, string>` for labels so that adding a status forces you to add a label, and `Awaited<ReturnType<typeof fn>>` to type the result of an async function without repeating it.\n\n**What actually goes wrong in production**\n\n- **`Partial` plus spread overwrites with `undefined`**: `{ ...settings, ...patch }` where the form sent `pageSize: undefined` wipes a valid default, since an explicitly present `undefined` still overwrites. Drop undefined keys before merging.\n- **Shallow guarantees believed to be deep**: `Readonly` and `Partial` only apply to the first level, so `frozen.tags.push(...)` still compiles and runs. Use `readonly string[]` or a `DeepReadonly` helper, and `Object.freeze` only if you need runtime protection.\n- **Derived types hide drift**: `Omit<User, \"passwrd\">` with a typo compiles because `Omit` accepts any string key, so a secret field leaks into a public type. Prefer `Pick` with an allow-list for public views, or use a stricter `StrictOmit<T, K extends keyof T>`.",
    "analogy": "They are photocopier settings: take the original page and make a version with some parts removed, marked optional, or locked.",
    "examples": [
      {
        "title": "Deriving patch, public and lookup types from one interface (runnable with tsx)",
        "code": "interface User {\n  id: number;\n  name: string;\n  email: string;\n  role: \"admin\" | \"member\";\n}\n\ntype UserPatch = Partial<Omit<User, \"id\">>;\ntype PublicUser = Pick<User, \"id\" | \"name\">;\ntype RoleLabels = Record<User[\"role\"], string>;\n\nfunction applyPatch(user: User, patch: UserPatch): User {\n  return { ...user, ...patch };\n}\n\nconst ann: User = { id: 1, name: \"Ann\", email: \"a@x.io\", role: \"member\" };\nconsole.log(applyPatch(ann, { name: \"Anna\" }));\n\nconst pub: PublicUser = { id: ann.id, name: ann.name };\nconst labels: RoleLabels = { admin: \"Administrator\", member: \"Member\" };\nconsole.log(pub, labels[ann.role]);\n\nfunction makeUser(id: number): User {\n  return { id, name: \"New\", email: \"\", role: \"member\" };\n}\ntype Made = ReturnType<typeof makeUser>;\nconst made: Made = makeUser(2);\nconsole.log(made.id);",
        "language": "typescript",
        "explanation": "Run with `npx tsx`; type-checked with `tsc --strict`. One `User` interface drives all derived types.",
        "walkthrough": [
          {
            "code": "type UserPatch = Partial<Omit<User, \"id\">>;",
            "explanation": "Remove `id` (never patched), then make everything else optional."
          },
          {
            "code": "type PublicUser = Pick<User, \"id\" | \"name\">;",
            "explanation": "An allow-list: only these fields can ever reach the response type."
          },
          {
            "code": "type RoleLabels = Record<User[\"role\"], string>;",
            "explanation": "Requires a label for every role. Add a role and this object stops compiling until you add it."
          },
          {
            "code": "return { ...user, ...patch };",
            "explanation": "Merge the patch over the original; the return type is checked as a full `User`."
          }
        ]
      },
      {
        "title": "Failure cases: undefined overwrites and shallow Readonly (runnable with tsx)",
        "code": "interface Settings {\n  theme: string;\n  pageSize: number;\n}\nconst defaults: Settings = { theme: \"light\", pageSize: 20 };\n\nfunction merge(base: Settings, patch: Partial<Settings>): Settings {\n  return { ...base, ...patch };\n}\nconst fromForm: Partial<Settings> = { theme: \"dark\", pageSize: undefined };\nconsole.log(merge(defaults, fromForm));\n\nfunction mergeSafe(base: Settings, patch: Partial<Settings>): Settings {\n  const defined = Object.fromEntries(\n    Object.entries(patch).filter(([, value]) => value !== undefined),\n  );\n  return { ...base, ...defined };\n}\nconsole.log(mergeSafe(defaults, fromForm));\n\nconst frozen: Readonly<{ tags: string[] }> = { tags: [\"a\"] };\nfrozen.tags.push(\"b\");\nconsole.log(frozen.tags);",
        "language": "typescript",
        "explanation": "A form sends `pageSize: undefined`. The naive spread merge prints `pageSize: undefined`, losing the default 20; `mergeSafe` filters undefined keys first and keeps it. The last lines show `Readonly` blocking only reassignment of the property, not changes inside the array."
      }
    ],
    "howItWorks": "A mapped type iterates the keys of a type and builds a new object type, optionally changing modifiers: `Partial` adds `?`, `Required` removes it, `Readonly` adds `readonly`. `Pick` maps over only chosen keys; `Record<K, V>` maps over `K`. Conditional types with `infer` extract pieces, as in `ReturnType<F>`.\n\nEverything is evaluated by the compiler and erased. There is no runtime effect, so utility types never validate or strip fields: an `Omit<User, \"password\">` value can still carry `password` at runtime if you pass the full object through. To actually remove fields, build a new object (or parse with a schema that strips unknown keys).",
    "whyItExists": "Without them, derived types are hand-copied and drift from the original. Utility types encode common transformations once, keep types consistent, and make a change to the base type flow everywhere.",
    "whenToUse": "Use them for request/response variants of an entity, patch types, public views, exhaustive lookup tables with `Record`, and typing from existing functions with `ReturnType` and `Awaited`. Combine them (`Partial<Pick<...>>`) for small variants.",
    "whenNotToUse": "When the variant is really a different concept with different rules, write a separate named interface. Avoid long chains of nested utility types that nobody can read. Do not rely on them for runtime safety such as removing secrets from responses.",
    "commonMistakes": [
      "Expecting `Omit` or `Pick` to remove data at runtime; they only change the type.",
      "Using `Omit` with a misspelled key; it does not error, so the property stays.",
      "Assuming `Readonly` and `Partial` are deep.",
      "Spreading a `Partial` over defaults and overwriting values with explicit `undefined`.",
      "Using `Record<string, T>` and forgetting lookups can return `undefined` (enable `noUncheckedIndexedAccess`).",
      "Duplicating a type by hand instead of deriving it with `Pick`, `ReturnType` or `Awaited`."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Given `interface Product { id: number; name: string; price: number; tags: string[] }`, write down the resulting properties of `Partial<Product>`, `Pick<Product, \"id\" | \"name\">`, `Omit<Product, \"tags\">` and `Record<\"a\" | \"b\", number>`."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement `StrictOmit<T, K extends keyof T>` and `DeepReadonly<T>` from scratch with mapped types. Show that `Omit<User, \"typo\">` compiles while `StrictOmit<User, \"typo\">` does not."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: define a `Customer` entity and derive `CreateCustomerInput`, `UpdateCustomerPatch`, `CustomerSummary` and a `Record<CustomerStatus, string>` label table. Write the PATCH handler as a pure function and test it with a few cases."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: send a patch containing `undefined` values and extra fields through your handler. Show defaults being overwritten and an unexpected field surviving at runtime. Fix with an allow-list copy and a test for each case."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page note for your team: which utility type to use for create, update and public responses, the rule that types do not strip data at runtime, and the checklist for patch endpoints. Include the before and after code of the PATCH handler."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What do `Partial`, `Pick`, `Omit` and `Record` do?",
        "answer": "`Partial` makes all properties optional, `Pick` keeps chosen keys, `Omit` drops chosen keys, and `Record<K, V>` builds an object type with keys `K` and values `V`. They derive new types from existing ones so there is one source of truth."
      },
      {
        "question": "Does `Omit<User, \"password\">` remove the password from the object?",
        "answer": "No. It is purely a type change and is erased at compile time. If the full object is passed through, the password is still there at runtime. Build a new object with only allowed fields, or use a schema that strips unknown keys."
      },
      {
        "question": "How are `Partial` and `ReturnType` implemented?",
        "answer": "`Partial<T>` is a mapped type, `{ [P in keyof T]?: T[P] }`. `ReturnType<F>` is a conditional type using `infer` to capture the return type of a function type. Knowing this lets you write custom helpers."
      },
      {
        "question": "Why might `{ ...defaults, ...patch }` be a bug with a `Partial` patch?",
        "answer": "A key present with value `undefined` still overwrites the default, so the merged value becomes `undefined` even though the type says it should be fine. Filter undefined entries first or build the merge field by field."
      },
      {
        "question": "When would you choose `Record<Status, string>` over `Record<string, string>`?",
        "answer": "When keys are a known set. With a literal union the compiler requires every key, so adding a new status forces you to update the table. With `string` keys you lose that check and lookups may be undefined."
      },
      {
        "question": "How would you design the types for a create/update/read API on one entity?",
        "answer": "Keep one base entity, derive `Create` with `Omit` of server-generated fields, `Update` as `Partial<Create>`, and public reads with `Pick` as an allow-list. Validate inputs at runtime with a schema as well, since the derived types do not check actual payloads."
      }
    ],
    "relatedTopics": [
      "typescript-generics",
      "union-and-intersection-types",
      "advanced-type-narrowing"
    ],
    "keywords": [
      "Partial",
      "Pick",
      "Omit",
      "Record",
      "ReturnType",
      "Readonly",
      "mapped types",
      "Awaited"
    ]
  },
  {
    "id": "advanced-type-narrowing",
    "title": "Advanced type narrowing",
    "level": "beginner",
    "description": "Programming depth: using checks, type guards, discriminated unions and exhaustive switches so TypeScript knows exactly what a value is.",
    "explanation": "**Narrowing** is TypeScript refining a broad type (`string | number`, `unknown`) to a specific one inside a branch, using the control flow of your code. The data you integrate (customer APIs, webhooks, LLM output) arrives untyped. Types are erased at runtime, so a type annotation on `JSON.parse` output proves nothing.\n\nBuilt-in narrowing checks: `typeof x === \"string\"`, `instanceof`, `\"field\" in obj`, equality (`x === null`), truthiness, `Array.isArray`.\n\n**Type guards** are your own checks. A function returning `value is Order` tells the compiler: if I return true, treat the argument as `Order`. An **assertion function** (`asserts value is Order`) does the same by throwing. Type `unknown` (not `any`) at every boundary so the compiler forces you to check before use.\n\n**Discriminated unions** model \"one of several shapes\" with a shared literal field (`kind`, `type`, `status`). Switching on that field narrows to the exact variant. Add a `default` branch that passes the value to a function taking `never`: if you later add a variant and forget a case, it stops compiling. That is an **exhaustiveness check**, and it turns \"someone forgot a case\" from a production bug into a compile error.\n\n**What actually goes wrong in production**\n\n- **A guard that lies.** A guard checking `typeof id === \"string\"` but not `total` compiles fine and passes bad data downstream. Fix: check every field you read and test with malformed inputs.\n- **Casting instead of narrowing.** `data as Order` silences the compiler and checks nothing. Fix: ban `as` on external data; parse at the edge.\n- **A new variant ships unhandled.** The customer's API adds `status: \"on_hold\"`; the old switch falls through and returns `undefined`. Fix: exhaustiveness check at compile time, plus a throwing default at runtime for data the compiler never saw.",
    "analogy": "Narrowing is a security guard checking a badge before letting someone into a room: once checked, everyone inside can trust who they are. A cast is a sticker that says \"trust me\" without anyone looking at the badge.",
    "examples": [
      {
        "title": "Discriminated union with an exhaustive switch",
        "language": "typescript",
        "code": "type Shape =\n  | { kind: \"circle\"; radius: number }\n  | { kind: \"rect\"; width: number; height: number };\n\nfunction assertNever(value: never): never {\n  throw new Error(\"Unhandled variant: \" + JSON.stringify(value));\n}\n\nfunction area(shape: Shape): number {\n  switch (shape.kind) {\n    case \"circle\":\n      return Math.PI * shape.radius ** 2;\n    case \"rect\":\n      return shape.width * shape.height;\n    default:\n      return assertNever(shape);\n  }\n}\n\nconsole.log(area({ kind: \"circle\", radius: 2 }).toFixed(2));\nconsole.log(area({ kind: \"rect\", width: 3, height: 4 }));\ntry {\n  area({ kind: \"hexagon\" } as unknown as Shape);\n} catch (error) {\n  console.log((error as Error).message);\n}",
        "explanation": "Runs as-is after compiling with esbuild or tsx. Inside each case the compiler knows exactly which fields exist. The unknown `hexagon` simulates data the compiler never saw: the runtime `assertNever` throws a clear message instead of returning `undefined`.",
        "walkthrough": [
          {
            "code": "type Shape = | { kind: \"circle\"; ... } | { kind: \"rect\"; ... };",
            "explanation": "Each variant has a literal `kind`. That shared field is the discriminant the compiler narrows on."
          },
          {
            "code": "case \"circle\": return Math.PI * shape.radius ** 2;",
            "explanation": "Inside this case `shape` is the circle variant, so `radius` is allowed and `width` would be a compile error."
          },
          {
            "code": "default: return assertNever(shape);",
            "explanation": "If every variant is handled, `shape` is `never` here and this compiles. Add a third variant without a case and this line fails to compile."
          },
          {
            "code": "function assertNever(value: never): never { throw ... }",
            "explanation": "At runtime this catches values that violate the types, such as a new status from a partner API."
          }
        ]
      },
      {
        "title": "Validating untrusted JSON with a type guard (failure handling)",
        "language": "typescript",
        "code": "interface Order {\n  id: string;\n  total: number;\n  items: string[];\n}\nfunction isOrder(value: unknown): value is Order {\n  if (typeof value !== \"object\" || value === null) return false;\n  const record = value as Record<string, unknown>;\n  return (\n    typeof record.id === \"string\" &&\n    typeof record.total === \"number\" &&\n    Number.isFinite(record.total) &&\n    Array.isArray(record.items) &&\n    record.items.every((item) => typeof item === \"string\")\n  );\n}\nfunction parseOrder(text: string): Order {\n  const data: unknown = JSON.parse(text);\n  if (!isOrder(data)) throw new Error(\"Response is not a valid order\");\n  return data;\n}\nconst bodies = ['{\"id\":\"a1\",\"total\":30,\"items\":[\"x\"]}', '{\"id\":\"a1\",\"total\":\"30\",\"items\":[]}', \"null\", \"{oops\"];\nfor (const body of bodies) {\n  try {\n    console.log(\"ok\", parseOrder(body).id);\n  } catch (error) {\n    console.log(\"rejected:\", error instanceof Error ? error.message : error);\n  }\n}",
        "explanation": "`JSON.parse` returns `any`, so we immediately type it `unknown` and force a check. Wrong types, `null` and malformed JSON are all rejected with an actionable error instead of flowing into your logic."
      }
    ],
    "howItWorks": "The compiler tracks the type of each variable along every path through your code (control flow analysis). After `if (typeof x === \"string\") {...}` the type is `string` inside and the complement outside. Early returns and `throw` narrow the code after them too.\n\nA guard function is trusted, not verified: TypeScript believes `value is Order` if you return true. So the guard body is where correctness lives. For unions, switching on the literal discriminant removes handled variants one at a time; what remains after all cases is `never`.",
    "whyItExists": "JavaScript values are dynamic, but you want editor help and compile-time safety. Narrowing lets one dynamic language support precise types without forcing runtime type tags.",
    "whenToUse": "At every trust boundary: HTTP responses, webhook bodies, message queues, config files, `catch` variables, LLM output. Use discriminated unions for states and events (`loading | ready | failed`) so each state carries only its own fields.",
    "whenNotToUse": "Do not hand-write a guard for large or evolving schemas where a schema library (zod, valibot, JSON Schema) is already approved: hand-rolled guards drift from the real contract.",
    "commonMistakes": [
      "Using `as Type` on parsed JSON. It checks nothing; narrow or validate instead.",
      "Writing a guard that checks only some fields, so a malformed object still passes and fails later.",
      "Typing a boundary value as `any`, which disables narrowing entirely; use `unknown`.",
      "Forgetting that `typeof null === \"object\"`, so `typeof v === \"object\"` alone lets `null` through.",
      "Omitting the exhaustiveness `never` check, so a new union member silently falls through the switch."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain in your own words why `JSON.parse(text) as Order` is not validation. Then list the four built-in checks that narrow (typeof, instanceof, in, equality) and give one value each is good for."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a `type Event = { type: \"login\"; user: string } | { type: \"logout\"; user: string } | { type: \"error\"; message: string }` and a `describe(event)` function with an exhaustive switch. Add a fourth variant and confirm the compiler flags the switch."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a webhook receiver for a customer's order system. Parse the body as `unknown`, validate it with a guard, and return a typed `Order` or a 400-style error message. Test at least six bad payloads."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: write a guard that forgets to check one field, feed it a payload missing that field, and trace where the failure finally surfaces."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page team note, \"Parsing untrusted data in TypeScript\": the rule (unknown at the edge, no `as` on external data), when to use a guard vs a schema library, the exhaustive-switch pattern, and two examples of bad payloads that bit you."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is type narrowing in TypeScript?",
        "answer": "It is the compiler refining a broad type to a more specific one based on checks in your code: `typeof`, `instanceof`, `in`, equality, truthiness and user-defined guards. The narrowed type applies in the branch where the check holds."
      },
      {
        "question": "Why use `unknown` instead of `any` for external data?",
        "answer": "`any` turns off type checking, so you can use the value unchecked. `unknown` forces you to narrow before using it, which is exactly the validation you want at a boundary. You get safety without needing to know the shape up front."
      },
      {
        "question": "What is a discriminated union and why add an exhaustive `never` check?",
        "answer": "A union where each member has a shared literal field, so a switch on it narrows to one member. The `never` check makes the compiler fail when a variant is added but not handled, turning a silent runtime gap into a compile error."
      },
      {
        "question": "A type guard compiles, but bad data still reaches production. What do you check?",
        "answer": "The guard body, because TypeScript trusts it blindly. Look for fields it does not verify, `typeof null`, NaN or empty strings passing, and arrays not checked element by element. Add table-driven tests with malformed inputs and fix the guard, not the callers."
      },
      {
        "question": "When would you choose a schema library over hand-written guards?",
        "answer": "When the shape is large, nested, shared with other services or changes often. A library gives one source of truth for the runtime check and the inferred type, plus consistent error messages."
      },
      {
        "question": "A partner adds a new enum value to their API. How do you make that safe in your integration?",
        "answer": "Model the field as a discriminated union or string-literal union with an exhaustive switch so the compiler lists every place to update. At runtime keep a throwing or logging default, so unknown values alert you instead of being silently dropped."
      }
    ],
    "relatedTopics": [
      "union-and-intersection-types",
      "error-handling-patterns",
      "typescript-generics"
    ],
    "keywords": [
      "narrowing",
      "type guard",
      "unknown",
      "never",
      "discriminated union",
      "exhaustiveness",
      "assertion function"
    ]
  },
  {
    "id": "modules-and-package-management",
    "title": "Modules and package management",
    "level": "beginner",
    "description": "Programming depth: splitting code into ES modules and managing dependencies with npm, semver ranges and a lockfile.",
    "explanation": "A **module** is a file with its own scope that shares names through `export` and consumes others through `import`. JavaScript has two systems. **ES modules (ESM)** use `import`/`export`, are the language standard, load asynchronously and support top-level `await`. **CommonJS (CJS)** uses `require()` and `module.exports`, loads synchronously, and is what older Node code and many tools still use. Node picks one per file: `.mjs` is ESM, `.cjs` is CJS, and `.js` follows the nearest `package.json` `\"type\"` field (`\"module\"` or `\"commonjs\"`).\n\n**npm** installs packages named in `package.json`. Ranges use **semver** (major.minor.patch): `^1.4.2` accepts any 1.x.y at or above 1.4.2, `~1.4.2` accepts 1.4.x only, `1.4.2` is exact. The **lockfile** (`package-lock.json`) records the exact resolved version and integrity hash of every package, including transitive ones. `npm install` may update it; `npm ci` installs exactly what it says and fails if it disagrees with `package.json`. CI and deployments should use `npm ci`.\n\nEach dependency is code that runs with your customer's data and credentials. Vet before adding: is it maintained, how big is its tree, does it run install scripts (`postinstall` runs arbitrary code), and can the platform replace it? `npm audit` reports known vulnerabilities; it is a floor, not a guarantee.\n\n**What actually goes wrong in production**\n\n- **\"Works on my machine.\"** No lockfile or `npm install` in CI picks a newer minor release with a bug. Fix: commit the lockfile, use `npm ci`, pin the Node version (`engines`, `.nvmrc`).\n- **ESM/CJS mismatch.** `require()` of an ESM-only package throws, or `__dirname is not defined` appears after switching to ESM. Fix: use `import.meta.url` and dynamic `import()`, or migrate fully.\n- **Supply-chain surprise.** A transitive dependency changes or is compromised, and a `postinstall` script runs. Fix: lockfile, audit in CI, `--ignore-scripts` where you can, and fewer dependencies.",
    "analogy": "A lockfile is a grocery receipt for your dependencies: it lists the exact item and batch you bought, so anyone can rebuy the same thing. A version range on its own is \"get me some milk\", which gives a different carton every time.",
    "examples": [
      {
        "title": "ESM in practice: __dirname is gone, createRequire and dynamic import fill the gap",
        "language": "javascript",
        "code": "import { readFileSync } from \"node:fs\";\nimport path from \"node:path\";\nimport { createRequire } from \"node:module\";\nimport { fileURLToPath } from \"node:url\";\n\nconst here = path.dirname(fileURLToPath(import.meta.url));\nconsole.log(\"__dirname in ESM:\", typeof __dirname);\nconsole.log(\"this file:\", path.basename(import.meta.url));\nconsole.log(\"same folder:\", here === path.dirname(fileURLToPath(import.meta.url)));\n\nconst require = createRequire(import.meta.url);\nconst { EOL } = require(\"node:os\");\nconsole.log(\"require works via createRequire:\", JSON.stringify(EOL));\n\nconst { randomUUID } = await import(\"node:crypto\");\nconsole.log(\"dynamic import:\", randomUUID().length);\nconsole.log(\"bytes read:\", readFileSync(fileURLToPath(import.meta.url)).length > 0);",
        "explanation": "Save as a `.mjs` file and run with `node`. In ESM `__dirname` is `undefined`, so you derive the folder from `import.meta.url`. `createRequire` lets ESM code load a CJS-only module, and `await import()` loads a module lazily (and works from CJS too).",
        "walkthrough": [
          {
            "code": "typeof __dirname",
            "explanation": "In ESM this prints `undefined`. CommonJS-only globals (`__dirname`, `__filename`, `require`, `module`) do not exist."
          },
          {
            "code": "path.dirname(fileURLToPath(import.meta.url))",
            "explanation": "`import.meta.url` is a `file://` URL of the current module; convert it to a path to rebuild `__dirname`."
          },
          {
            "code": "const require = createRequire(import.meta.url);",
            "explanation": "Creates a `require` for this file so you can load a CommonJS-only dependency from ESM."
          }
        ]
      },
      {
        "title": "Auditing a package.json for unreproducible installs (failure case)",
        "language": "javascript",
        "code": "import { mkdtempSync, writeFileSync, readFileSync, existsSync } from \"node:fs\";\nimport { tmpdir } from \"node:os\";\nimport path from \"node:path\";\n\nconst dir = mkdtempSync(path.join(tmpdir(), \"pkg-\"));\nconst manifest = { dependencies: { zod: \"^3.22.0\", left: \"latest\", odd: \"*\", tool: \"1.2.3\" } };\nwriteFileSync(path.join(dir, \"package.json\"), JSON.stringify(manifest));\n\nfunction audit(projectDir) {\n  const pkg = JSON.parse(readFileSync(path.join(projectDir, \"package.json\"), \"utf8\"));\n  const problems = [];\n  if (!existsSync(path.join(projectDir, \"package-lock.json\"))) {\n    problems.push(\"no lockfile: installs are not reproducible\");\n  }\n  const all = { ...pkg.dependencies, ...pkg.devDependencies };\n  for (const [name, range] of Object.entries(all)) {\n    if (range === \"latest\" || range === \"*\") problems.push(name + ': \"' + range + '\" accepts any version');\n  }\n  return problems;\n}\n\nconst problems = audit(dir);\nconsole.log(problems.join(\"\\n\"));\nprocess.exitCode = problems.length ? 1 : 0;",
        "explanation": "Save as `.mjs` and run with `node`. It builds a throwaway project in a temp folder and reports the problems that cause \"it worked yesterday\" outages: no lockfile and ranges that accept any version. The non-zero exit code could gate CI."
      }
    ],
    "howItWorks": "On `npm install`, npm reads `package.json`, resolves each range to a concrete version from the registry (or the lockfile if it satisfies), downloads tarballs, verifies integrity hashes, and places them in `node_modules`, building a tree that may nest duplicates when versions conflict. It then writes the lockfile.\n\nAt runtime, `import \"foo\"` (a bare specifier) makes Node walk up `node_modules` folders from the importing file, read the package's `exports`, and load the matching file. Relative imports (`./util.js`) are resolved from the importing file; ESM requires the extension.",
    "diagram": "package.json (ranges)\n        |\n        v   npm install\n   registry --> resolve --> package-lock.json (exact)\n                              |\n   CI / deploy: npm ci -------+--> node_modules (identical)",
    "whyItExists": "Modules give files private scope and explicit dependencies, replacing global script tags and name collisions. Package managers and lockfiles exist because shared code evolves; you want reuse without every build silently changing.",
    "whenToUse": "Use ESM for new code. Add a dependency when it saves meaningful, well-tested work (parsing, crypto, protocol clients).",
    "whenNotToUse": "Do not add a package for a one-liner or something the platform provides (`fetch`, `crypto.randomUUID`, `URL`). Avoid unmaintained packages and huge trees for small gains; consider vendoring or a small helper instead.",
    "commonMistakes": [
      "Not committing `package-lock.json`, or running `npm install` instead of `npm ci` in CI.",
      "Using `latest` or `*` as a version range, which accepts any future release including breaking ones.",
      "Mixing ESM and CJS carelessly: calling `require` in an ESM file, or forgetting the `.js` extension in Node ESM relative imports.",
      "Putting build tools in `dependencies` and runtime libraries in `devDependencies` (or the reverse), so production installs miss something or ship too much.",
      "Adding a dependency without checking maintenance, size, install scripts or license."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain the difference between `^1.4.2`, `~1.4.2` and `1.4.2`, and between `npm install` and `npm ci`. Then state which file extension and `package.json` field decide whether a file is ESM."
      },
      {
        "difficulty": "Medium",
        "prompt": "Create a two-file ESM project with a named export, a default export and a dynamic `import()`. Then load a CommonJS file from it with `createRequire`, and print the module's own folder without `__dirname`."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: set up a small TypeScript CLI for a customer data export with scripts for build, test and lint, an `engines` field, a committed lockfile, and a CI step that runs `npm ci` and `npm audit`."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: delete the lockfile, change a dependency range so the lockfile is out of sync, and observe how `npm ci` fails. Add an ESM-only package to a CJS project and reproduce the `require` error, then fix it two ways."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a dependency policy for your team in one page: how you evaluate a package, when to vendor or pin, how upgrades are tested, how `postinstall` scripts and audit findings are handled."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between ESM and CommonJS?",
        "answer": "ESM uses `import`/`export`, is statically analyzable, loads asynchronously and supports top-level `await`. CJS uses `require`/`module.exports` and loads synchronously. In Node the file extension or `package.json` `type` decides which one a file is."
      },
      {
        "question": "Why commit the lockfile and use `npm ci` in CI?",
        "answer": "The lockfile pins every transitive version with integrity hashes, so every build installs the same tree. `npm ci` installs exactly that and fails on mismatch, so you catch drift early instead of shipping an untested dependency."
      },
      {
        "question": "What does the caret in `^2.3.1` mean, and what is the risk?",
        "answer": "It accepts any 2.x.y at or above 2.3.1 (for versions at or above 1.0.0), trusting semver not to break within a major. The risk is that maintainers do not always follow semver, so a minor release can still break you; the lockfile and tests are the safety net."
      },
      {
        "question": "How would you decide whether to add a dependency?",
        "answer": "Check whether the platform or a few lines can do it, then maintenance activity, size of its dependency tree, install scripts, license and known vulnerabilities. For anything touching customer data or credentials I would be stricter, and prefer well-known libraries with small trees."
      },
      {
        "question": "A customer's build fails with `ERR_REQUIRE_ESM` after a minor upgrade. What do you do?",
        "answer": "A dependency became ESM-only and is being loaded with `require`. Short-term, pin the previous version; proper fix is `await import()` in the CJS code or migrating the project to ESM."
      },
      {
        "question": "How do you keep installs safe on a locked-down customer network?",
        "answer": "Use a lockfile and a private registry mirror or vendored tarballs, so builds do not reach the public internet. Disable install scripts where possible and document exact Node and npm versions."
      }
    ],
    "relatedTopics": [
      "testing-with-jest-or-vitest",
      "error-handling-patterns",
      "javascript-execution-model"
    ],
    "keywords": [
      "ESM",
      "CommonJS",
      "npm",
      "lockfile",
      "semver",
      "npm ci",
      "package.json exports"
    ]
  },
  {
    "id": "error-handling-patterns",
    "title": "Error handling patterns",
    "level": "beginner",
    "description": "Programming depth: throwing and catching typed errors in TypeScript, wrapping with cause, and when to return a result instead of throwing.",
    "explanation": "An **error** is a failure your code cannot continue past. In JavaScript you `throw` a value and a surrounding `try/catch` (or a rejected promise) handles it. Handle an error where you can retry, fall back or give a clear message; otherwise let it travel up with enough context to diagnose it.\n\nThrow `Error` objects (or subclasses), never strings: only `Error` carries a **stack trace** and works with tooling. Custom subclasses (`HttpError`) with fields like `status` let callers branch with `instanceof`. In TypeScript the caught value is `unknown` (with strict settings), because anything can be thrown, so narrow it before reading `.message`. `new Error(msg, { cause })` (ES2022) chains the original error when you wrap.\n\nTwo families of failure need different handling. **Expected failures** (bad user input, not found, rate limit) are part of normal operation: model them in the return type with a **result type** (`{ ok: true, value } | { ok: false, error }`) or a typed `ValidationError`. **Unexpected failures** (bugs, network down, out of memory) should throw and be logged once at a boundary (HTTP handler, job runner) with a safe message to users.\n\nAsync is where errors get lost. A rejected promise that nobody awaits becomes an **unhandled rejection**, which on modern Node terminates the process by default. `await` inside `try/catch`, return or await promises you create, and use `Promise.allSettled` when failures must not hide other results. Add a **timeout** to network calls, and retry only idempotent operations.\n\n**What actually goes wrong in production**\n\n- **Swallowed error.** A `catch` logs nothing and returns a default, so orders silently fail to sync. Fix: catch only what you can handle and rethrow the rest.\n- **Lost context.** Wrapping with `throw new Error(\"failed\")` drops the original stack. Fix: pass `{ cause: error }` and include IDs, never secrets.\n- **Retry storm.** Retrying a non-idempotent POST creates duplicate charges, or retrying instantly hammers a struggling service. Fix: retry only safe operations, with backoff, a cap and idempotency keys.",
    "analogy": "Error handling is a hospital triage desk. Minor, expected problems get treated on the spot (a result you can handle), and serious unexpected ones are escalated to the right specialist with the full patient chart, not quietly sent home.",
    "examples": [
      {
        "title": "Custom error class, narrowing an unknown catch, wrapping with cause",
        "language": "typescript",
        "code": "class HttpError extends Error {\n  constructor(readonly status: number, message: string, options?: ErrorOptions) {\n    super(message, options);\n    this.name = \"HttpError\";\n  }\n}\n\nfunction fetchUser(id: string): Promise<string> {\n  if (id === \"1\") return Promise.resolve(\"Ada\");\n  if (id === \"2\") return Promise.reject(new HttpError(404, \"User 2 not found\"));\n  return Promise.reject(new HttpError(500, \"Upstream failed\"));\n}\n\nasync function loadUser(id: string): Promise<string> {\n  try {\n    return await fetchUser(id);\n  } catch (error: unknown) {\n    if (error instanceof HttpError && error.status === 404) return \"guest\";\n    throw new Error(\"Could not load user \" + id, { cause: error });\n  }\n}\n\nfor (const id of [\"1\", \"2\", \"3\"]) {\n  loadUser(id).then(\n    (name) => console.log(id, \"->\", name),\n    (error: Error) => console.log(id, \"failed:\", error.message, \"| cause:\", String(error.cause)),\n  );\n}",
        "explanation": "Compile with esbuild or tsx (needs a target of ES2022 for `cause`). A 404 is an expected case handled with a fallback; anything else is wrapped with its cause preserved and rethrown. Output shows user 3 failing with the original `HttpError` still attached.",
        "walkthrough": [
          {
            "code": "class HttpError extends Error { constructor(readonly status: number, ...) }",
            "explanation": "A subclass adds structured data (`status`), so callers branch on it instead of parsing message text."
          },
          {
            "code": "catch (error: unknown)",
            "explanation": "Anything can be thrown, so the variable is `unknown` and must be narrowed before use."
          },
          {
            "code": "if (error instanceof HttpError && error.status === 404) return \"guest\";",
            "explanation": "Handle only the failure you have a real answer for; the narrowing also gives access to `status`."
          },
          {
            "code": "throw new Error(\"Could not load user \" + id, { cause: error });",
            "explanation": "Everything else is rethrown with context and the original error chained, so nothing is lost."
          }
        ]
      },
      {
        "title": "Result type for expected failures, and normalizing thrown values",
        "language": "typescript",
        "code": "type Result<T> = { ok: true; value: T } | { ok: false; error: string };\n\nfunction parseAge(input: string): Result<number> {\n  const age = Number(input);\n  const valid = input.trim() !== \"\" && Number.isInteger(age) && age >= 0 && age <= 150;\n  return valid ? { ok: true, value: age } : { ok: false, error: '\"' + input + '\" is not a valid age' };\n}\n\nfunction toError(thrown: unknown): Error {\n  return thrown instanceof Error ? thrown : new Error(String(thrown));\n}\n\nfor (const input of [\"42\", \"-1\", \"abc\", \"\"]) {\n  const result = parseAge(input);\n  console.log(result.ok ? \"age \" + result.value : result.error);\n}\n\ntry {\n  throw \"boom\";\n} catch (thrown) {\n  console.log(toError(thrown).message, toError(thrown) instanceof Error);\n}",
        "explanation": "Invalid age input is normal, so `parseAge` returns a result instead of throwing, and the caller must check `ok` before reading `value` (a discriminated union). `toError` handles the legacy case where something throws a string, so downstream code can always rely on an `Error`."
      }
    ],
    "howItWorks": "`throw` unwinds the call stack until a `catch` is found; frames in between are skipped and `finally` blocks always run. In async functions, a `throw` becomes a rejected promise, and `await` re-throws it at the await point, so `try/catch` around `await` works like synchronous code.\n\nLow-level code throws specific errors; a boundary (request handler, queue consumer, CLI main) catches, logs once with context and maps to a safe response. Logging at every layer produces duplicate noise.",
    "whyItExists": "Exceptions separate the happy path from failure handling, so no function has to check every return value. Result types exist because exceptions are invisible in signatures; a return type makes handling mandatory.",
    "whenToUse": "Throw for unexpected or unrecoverable conditions and programmer errors. Return a result (or typed error) for expected outcomes like validation. Use custom error classes when callers need to branch on the kind of failure.",
    "whenNotToUse": "Do not use exceptions for ordinary control flow such as \"user not found\" in a hot path, and do not return result objects for truly exceptional conditions that every caller would just rethrow.",
    "commonMistakes": [
      "Writing an empty `catch` or `catch (e) { console.log(e) }` and continuing as if nothing happened.",
      "Throwing strings or plain objects, losing the stack trace and breaking `instanceof Error`.",
      "Wrapping an error with a new message but without `cause`, so the original stack and details are lost.",
      "Forgetting to `await` (or return) a promise inside `try`, so the rejection escapes the `catch`.",
      "Retrying non-idempotent requests, or retrying without backoff, a cap or a timeout."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify these as expected or unexpected, and say whether to throw or return a result: invalid email in a form, database connection refused, customer ID not found, null pointer from a bug, third-party rate limit (429)."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write `ValidationError` and `NotFoundError` classes, a function that throws one, and a caller that handles each differently and rethrows anything else."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a CSV import that processes 1,000 rows. Collect row errors in a result list instead of aborting, report a summary of valid and invalid rows, and fail the whole job only for unexpected errors such as unreadable files."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: build a client that calls a flaky function with retries. Test a timeout, a 429, a non-idempotent call and a thrown string, and an unawaited promise that rejects."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page error-handling guide for a customer integration: the error classes you define, what is retried, what is shown to users, what is logged (and what must never be), who gets alerted, and how an on-call person finds the cause from a log line."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why is the `catch` variable `unknown` in TypeScript?",
        "answer": "Because JavaScript allows throwing any value, so the compiler cannot promise it is an `Error`. You narrow with `instanceof Error` (or a custom class) before reading properties, which also handles the rare thrown string."
      },
      {
        "question": "When do you return a result type instead of throwing?",
        "answer": "For expected, recoverable outcomes such as validation, where the caller must decide what to do. A result in the return type makes handling visible and mandatory, while exceptions are invisible in signatures. I throw for unexpected failures and bugs."
      },
      {
        "question": "What does `cause` give you when wrapping errors?",
        "answer": "It chains the original error to the new one, so logs and debuggers show both your contextual message and the root-cause stack."
      },
      {
        "question": "How do errors get lost in async code?",
        "answer": "A promise that is not awaited or returned rejects outside any `try/catch`, becoming an unhandled rejection that can crash the process. Always await inside `try`, return promises, and use `Promise.allSettled` for independent tasks."
      },
      {
        "question": "An integration silently stopped syncing for two days. How do you investigate and prevent it?",
        "answer": "Check for swallowed errors in `catch` blocks and unawaited promises first, then logs and metrics on sync counts. To prevent it: alert on zero successful syncs per interval, log unexpected errors once with IDs, and remove any catch that cannot name the failure it handles."
      },
      {
        "question": "How do you design retries for a call to a customer's API?",
        "answer": "Retry only idempotent operations, or use idempotency keys, with a timeout per attempt, exponential backoff with jitter, a max attempt cap and respect for `Retry-After`. Give up with a clear error rather than retrying forever."
      }
    ],
    "relatedTopics": [
      "advanced-type-narrowing",
      "async-await",
      "testing-with-jest-or-vitest",
      "promises-and-event-loop"
    ],
    "keywords": [
      "try catch",
      "Error cause",
      "custom error",
      "result type",
      "unhandled rejection",
      "retry",
      "idempotency"
    ]
  },
  {
    "id": "testing-with-jest-or-vitest",
    "title": "Testing with Jest or Vitest",
    "level": "beginner",
    "description": "Programming depth: writing fast, deterministic unit tests with describe, it and expect, and mocking outside dependencies.",
    "explanation": "A **test runner** finds test files, runs them, and reports failures. **Jest** and **Vitest** share almost the same API: `describe` groups tests, `it` (or `test`) defines one, and `expect(actual).toBe(expected)` asserts. Vitest is built around Vite and runs TypeScript and ESM with little setup; Jest has a long history and a huge ecosystem, but needs more configuration for ESM and TypeScript. Vitest is commonly easier for a new TypeScript project; switching an existing Jest codebase is rarely worth it.\n\nA good unit test follows **arrange, act, assert**: set up inputs, call the code, check one behavior. It tests through the public interface (what the function returns or what effect it has), not private details. Use `toBe` for primitives, `toEqual` for deep equality, `toThrow` for errors, and `await` any `resolves`/`rejects`.\n\nA **mock** replaces a dependency with a fake you control (`vi.fn()` in Vitest, `jest.fn()` in Jest). You can set return values, simulate failures, and assert it was called with the right arguments. **Fake timers** control the clock so you can test timeouts and retries without waiting. Mock at a boundary you own; over-mocking makes tests pass while the real system is broken.\n\nAim for tests that are fast, deterministic and independent. Fast: no real network or sleeping. Deterministic: no dependence on the current time, random numbers or test order. Independent: reset mocks between tests. For handover, tests document intended behavior and are the first thing a customer team runs.\n\n**What actually goes wrong in production**\n\n- **Green tests, broken system.** Everything is mocked, so the real API's response shape changed and nothing noticed. Fix: unit tests for logic plus a few contract tests against a sandbox.\n- **Flaky tests.** Tests depend on the real clock, network or shared state, and fail randomly, so the team starts ignoring failures. Fix: fake timers, inject the clock, isolate state, delete or quarantine flaky tests quickly.\n- **Tests that assert nothing.** A promise is not awaited, so the test ends before the assertion runs and always passes. Fix: `await expect(...).resolves`, and verify a test can fail by breaking the code once.",
    "analogy": "Tests are a smoke detector for your code. A good one goes off for real fires and stays quiet otherwise; a flaky one that beeps constantly trains everyone to ignore it, and a dead battery looks exactly like safety.",
    "examples": [
      {
        "title": "A table-driven test with describe, it.each and expect",
        "language": "typescript",
        "code": "import { describe, it, expect } from \"vitest\";\n\nexport function applyDiscount(price: number, percent: number): number {\n  if (percent < 0 || percent > 100) throw new RangeError(\"percent must be 0-100\");\n  return Math.round(price * (100 - percent)) / 100;\n}\n\ndescribe(\"applyDiscount\", () => {\n  it.each([\n    [100, 0, 100],\n    [100, 25, 75],\n    [19.99, 10, 17.99],\n  ])(\"price %d with %d%% off is %d\", (price, percent, expected) => {\n    expect(applyDiscount(price, percent)).toBe(expected);\n  });\n\n  it(\"rejects a percent outside 0-100\", () => {\n    expect(() => applyDiscount(50, 120)).toThrow(RangeError);\n  });\n});",
        "explanation": "Run with `npx vitest` (Jest is the same apart from the import). One function, several input rows and an error case; adding a case is one line.",
        "walkthrough": [
          {
            "code": "import { describe, it, expect } from \"vitest\";",
            "explanation": "Vitest imports these explicitly (Jest provides them as globals by default)."
          },
          {
            "code": "it.each([[100, 0, 100], ...])(\"price %d ...\", (price, percent, expected) => {",
            "explanation": "Runs the same test once per row; `%d` placeholders appear in each test name, so a failure tells you which case broke."
          },
          {
            "code": "expect(applyDiscount(price, percent)).toBe(expected);",
            "explanation": "The assertion: compare the actual return value with the expected one."
          },
          {
            "code": "expect(() => applyDiscount(50, 120)).toThrow(RangeError);",
            "explanation": "To assert a throw, pass a function to `expect`; calling it directly would fail the test before `expect` runs."
          }
        ]
      },
      {
        "title": "Mocking a flaky dependency to test retry and give-up behavior",
        "language": "typescript",
        "code": "import { describe, it, expect, vi } from \"vitest\";\n\nasync function withRetry<T>(task: () => Promise<T>, attempts: number): Promise<T> {\n  let lastError: unknown;\n  for (let attempt = 0; attempt < attempts; attempt++) {\n    try {\n      return await task();\n    } catch (error) {\n      lastError = error;\n    }\n  }\n  throw lastError;\n}\n\ndescribe(\"withRetry\", () => {\n  it(\"retries a transient failure then succeeds\", async () => {\n    const task = vi.fn().mockRejectedValueOnce(new Error(\"503\")).mockResolvedValue(\"ok\");\n    await expect(withRetry(task, 3)).resolves.toBe(\"ok\");\n    expect(task).toHaveBeenCalledTimes(2);\n  });\n\n  it(\"gives up after the last attempt\", async () => {\n    const task = vi.fn().mockRejectedValue(new Error(\"down\"));\n    await expect(withRetry(task, 3)).rejects.toThrow(\"down\");\n    expect(task).toHaveBeenCalledTimes(3);\n  });\n});",
        "explanation": "Run with `npx vitest`. `vi.fn()` simulates a service that fails once then recovers, and one that stays down. Tests assert both the outcome and the number of calls, with no network or waiting."
      }
    ],
    "howItWorks": "The runner discovers files (commonly `*.test.ts` or `*.spec.ts`), collects `describe`/`it` blocks, runs each test (often in parallel across files, in isolated workers), and records pass, fail or error. A test fails when it throws; `expect` throws a descriptive error on mismatch. Async tests fail if the returned promise rejects or times out.\n\nMocks record every call and can return canned values or throw. Fake timers replace `setTimeout` and `Date` so you advance time manually.",
    "whyItExists": "Manual checking does not scale and misses regressions when code or dependencies change. Automated tests give fast feedback and let you refactor safely. Mocks exist so you can test your logic without slow, unreliable or costly external systems.",
    "whenToUse": "Write unit tests for pure logic, parsing, validation and error handling; mocked tests for code that calls external services; a few integration tests on real or sandbox systems for contracts. Add a failing test first for every bug you fix.",
    "whenNotToUse": "Do not unit test trivial glue code or framework behavior, and do not chase 100% coverage as a goal. Avoid mocking everything: for database-heavy logic prefer a real test database or container, and use end-to-end tests sparingly for critical flows because they are slow and flaky.",
    "commonMistakes": [
      "Not awaiting async assertions, so the test passes before the check runs.",
      "Asserting on implementation details (private calls, internal call order) so refactors break tests that should still pass.",
      "Sharing state between tests or relying on test order, causing intermittent failures.",
      "Using the real clock, randomness or network instead of fake timers and injected dependencies.",
      "Mocking so much that the test only verifies the mocks, then missing a real contract change."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain arrange-act-assert using a function that formats a phone number. List two things you would mock and two you would not, and say what makes a test flaky."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a `slugify(title)` function and a Vitest file with at least six cases using `it.each`: empty string, symbols, repeated spaces, unicode and very long input. Run it and read the failure output after breaking one case."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a `syncOrders(client)` function that fetches orders and saves them. Inject the client, mock it to test success, an empty page, a 500 error and a malformed response; use fake timers to test a 5-second timeout."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: write a test that passes for the wrong reason (unawaited promise), a flaky test using `Math.random`, and an over-mocked test. Find each with deliberate mutation (change the code and see whether any test fails), then fix them."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page testing README for a customer handover: how to run tests, what is unit versus integration, which environments or credentials are needed, how failures are triaged, the coverage target and why, and how to add a test for a new bug."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between Jest and Vitest?",
        "answer": "They share nearly the same API. Vitest is built on Vite, so TypeScript and ESM work with minimal config and it is typically faster; Jest is older with a larger plugin ecosystem. Migration is mostly changing imports and mock helper names."
      },
      {
        "question": "What makes a good unit test?",
        "answer": "It is fast, deterministic and independent, tests one behavior through the public interface, and has a clear failure message. It follows arrange-act-assert and does not depend on the network, the clock or other tests."
      },
      {
        "question": "When should you mock and when not?",
        "answer": "Mock slow, unreliable or costly boundaries you do not own, such as HTTP APIs and email. Do not mock your own pure logic or things easy to run for real, such as a local test database, because heavy mocking can pass while real behavior is broken."
      },
      {
        "question": "A test suite is green but a production bug slipped through. What do you do?",
        "answer": "First reproduce it with a failing test, then fix the code until the test passes. Ask why tests missed it: usually an over-mocked boundary or missing edge case, so add a contract or integration test for that seam if warranted."
      },
      {
        "question": "How do you handle flaky tests?",
        "answer": "Treat them as bugs. Find the source: real time, network, shared state, ordering or race conditions. Use fake timers and injected dependencies, isolate state, and quarantine or delete the test while fixing so the team keeps trusting the suite."
      },
      {
        "question": "How do you test code that depends on time or retries?",
        "answer": "Inject the clock or use fake timers (`vi.useFakeTimers`) and advance time explicitly instead of sleeping. For retries, mock the dependency to fail a set number of times and assert both the final result and the number of calls."
      }
    ],
    "relatedTopics": [
      "error-handling-patterns",
      "async-await",
      "modules-and-package-management",
      "advanced-type-narrowing"
    ],
    "keywords": [
      "Vitest",
      "Jest",
      "mock",
      "unit test",
      "fake timers",
      "it.each",
      "arrange act assert"
    ]
  }
];
