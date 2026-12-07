import type { Topic } from "../../types/content";

export const phase16Topics: Topic[] = [
  {
    "id": "browser-rendering-lifecycle",
    "title": "Browser rendering lifecycle",
    "level": "beginner",
    "description": "Phase 16 (Frontend): the pipeline that turns HTML, CSS and JavaScript into pixels, which changes are cheap or expensive, and how to find jank.",
    "explanation": "The browser turns your files into pixels in stages. It parses HTML into the **DOM** (the element tree) and CSS into the **CSSOM** (style rules). **Style calculation** matches rules to elements. **Layout** computes each box's size and position. **Paint** records what each box looks like (text, colors, shadows). **Composite** stacks painted layers, commonly on the GPU, into the final frame.\n\nThe key idea: a change re-runs its stage and **every stage after it**. Changing `width` or `top` triggers layout, paint and composite. Changing `color` or `box-shadow` skips layout. Changing `transform` or `opacity` on its own layer can often skip both and only composite, which is why animations use them.\n\nThe page has a budget of roughly 16 ms per frame at 60 Hz. JavaScript, style, layout and paint all share the **main thread**, so a slow script or a big layout makes frames drop (**jank**).\n\n**Layout thrashing** is the classic self-inflicted wound: reading a layout value (`offsetWidth`, `getBoundingClientRect()`) right after writing a style forces the browser to run layout synchronously to answer you. Do that in a loop and layout runs once per iteration. Batch reads first, then writes, or let `requestAnimationFrame` schedule writes.\n\n**What actually goes wrong in production**\n- A customer's 5,000-row table janks on scroll. Cause: every row is a DOM node and each hover changes layout. Fix: virtualize (render only visible rows), use `content-visibility: auto`, avoid layout-affecting hover styles.\n- A banner injected after load shoves the page down (layout shift, hurts CLS) and the user clicks the wrong button. Fix: reserve space with fixed dimensions or `aspect-ratio`.\n- A blocking third-party script in `<head>` delays first paint on slow networks. Fix: `defer`/`async`, load after interaction, and measure with a Performance trace on a throttled CPU, since your laptop hides it.",
    "analogy": "It is like printing a poster: plan where things go, paint them, then lay the sheets on top of each other. Sliding a finished sheet is cheap; changing the plan means redoing everything after it.",
    "examples": [
      {
        "title": "Which stages does a change re-run? (Node simulation of the idea)",
        "code": "const stageByProperty = {\n  width: \"layout\", height: \"layout\", margin: \"layout\", top: \"layout\",\n  color: \"paint\", background: \"paint\", \"box-shadow\": \"paint\",\n  transform: \"composite\", opacity: \"composite\",\n};\nconst order = [\"layout\", \"paint\", \"composite\"];\n\nfunction stagesToRun(changedProperties) {\n  const earliest = Math.min(\n    ...changedProperties.map((name) => order.indexOf(stageByProperty[name] ?? \"layout\"))\n  );\n  return order.slice(earliest);\n}\n\nconsole.log(\"width     ->\", stagesToRun([\"width\"]).join(\" > \"));\nconsole.log(\"color     ->\", stagesToRun([\"color\"]).join(\" > \"));\nconsole.log(\"transform ->\", stagesToRun([\"transform\"]).join(\" > \"));\nconsole.log(\"mixed     ->\", stagesToRun([\"transform\", \"color\"]).join(\" > \"));",
        "language": "javascript",
        "explanation": "A model, not the real engine: it maps a property to the earliest stage it touches and returns that stage plus everything after it. Output: width runs layout > paint > composite, color runs paint > composite, transform only composite, and a mixed change takes the earliest affected stage.",
        "walkthrough": [
          {
            "code": "const stageByProperty = { width: \"layout\", color: \"paint\", transform: \"composite\", ... };",
            "explanation": "Each property is tied to the earliest stage it can invalidate. Real browsers vary, so treat this as a mental model."
          },
          {
            "code": "const order = [\"layout\", \"paint\", \"composite\"];",
            "explanation": "Stages run in this fixed order, so an earlier change cascades into later stages."
          },
          {
            "code": "stageByProperty[name] ?? \"layout\"",
            "explanation": "Unknown properties are treated as the worst case, layout. Pessimistic defaults are safer than optimistic ones."
          },
          {
            "code": "Math.min(...indexes)",
            "explanation": "With several changes, the earliest stage wins because it forces everything after it."
          }
        ]
      },
      {
        "title": "Layout thrashing vs batching (failure case)",
        "code": "class FakeDocument {\n  constructor() { this.dirty = false; this.layoutRuns = 0; }\n  write() { this.dirty = true; }\n  read() {\n    if (this.dirty) { this.layoutRuns++; this.dirty = false; }\n    return 100;\n  }\n}\n\nfunction interleaved(doc, count) {\n  for (let i = 0; i < count; i++) { doc.write(doc.read()); }\n}\n\nfunction batched(doc, count) {\n  const sizes = Array.from({ length: count }, () => doc.read());\n  sizes.forEach(() => doc.write());\n}\n\nfor (const run of [interleaved, batched]) {\n  const doc = new FakeDocument();\n  run(doc, 200);\n  doc.read();\n  console.log(run.name, \"layout runs:\", doc.layoutRuns);\n}",
        "language": "javascript",
        "explanation": "A fake document counts forced layouts: a read after a write must recompute layout. Interleaving read and write for 200 elements forces 200 layouts; reading all first then writing forces 1. In a real page, confirm with a Performance trace, where forced layouts show as purple Layout blocks inside your script."
      }
    ],
    "howItWorks": "A frame runs roughly: input events, JavaScript and `requestAnimationFrame` callbacks, style, layout, paint, composite.",
    "diagram": "HTML --> DOM ----\\\n                   +--> Style --> Layout --> Paint --> Composite\nCSS  --> CSSOM --/      (calc)    (boxes)   (draw)    (layers)\n\nwidth change:     Layout -> Paint -> Composite\ncolor change:               Paint -> Composite\ntransform change:                    Composite",
    "whyItExists": "Pages are described declaratively, but screens need exact pixels, so the browser has to compute geometry and draw. Splitting this into stages lets it redo only what changed, instead of the whole page on every tweak. The cost is that performance depends on which stage you invalidate, which is invisible in the code.",
    "whenToUse": "Reach for this model when a page janks, animations stutter, INP or CLS numbers are poor, or a customer's data grid is slow with real data volumes.",
    "whenNotToUse": "Do not micro-optimize rendering before measuring; most pages are slow from network, bundle size or a few heavy scripts, not from paint. If a trace shows time in scripting or network, use code splitting, caching or backend fixes instead of CSS tricks.",
    "commonMistakes": [
      "Animating `top`, `left` or `width` instead of `transform`, which forces layout every frame.",
      "Reading `offsetHeight` or `getBoundingClientRect()` inside a loop that also writes styles, causing layout thrashing.",
      "Putting a synchronous `<script>` in `<head>` without `defer`, which blocks parsing and first paint.",
      "Adding `will-change: transform` to many elements, which wastes memory on layers that never animate.",
      "Testing only on a fast laptop on Wi-Fi; customers use low-end devices, so profile with CPU and network throttling."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the pipeline from HTML/CSS to composite and label which stage each change re-runs: changing `margin`, `background-color`, `opacity`, and adding a DOM node. Explain why the order of stages matters."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement the thrashing example in a real page: 300 boxes resized from their own measured width, once interleaved and once batched. Time both with `performance.now()` and record the difference."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a 10,000-row customer table in plain JS with a simple windowing scheme (render only visible rows plus a buffer). Compare scroll smoothness against the naive version in a DevTools Performance recording."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: add a late-loading banner, a blocking script and a layout-shifting image to a page. Throttle CPU 4x and the network, capture a trace, and identify each problem by name (CLS, long task, delayed LCP). Fix each and show the before and after numbers."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page 'Why is this page janky' runbook for your team: how to record a trace, the 4 things to look for (long tasks, forced layouts, large DOM, layout shifts), a fix per finding, and the target numbers you agree on."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What happens between the browser receiving HTML and pixels appearing?",
        "answer": "It parses HTML to the DOM and CSS to the CSSOM, computes styles, runs layout to get box geometry, paints each box into display lists, and composites layers into a frame. Scripts and stylesheets can block this: CSS blocks rendering, and synchronous scripts block parsing. Knowing the stages tells you why some changes cost more than others."
      },
      {
        "question": "Why are `transform` and `opacity` preferred for animation?",
        "answer": "They commonly only need the composite stage, which can run on the compositor thread, so they skip layout and paint and stay smooth even if the main thread is busy. Animating `width` or `top` forces layout each frame. The caveat is that an element must be promoted to its own layer, and too many layers cost memory."
      },
      {
        "question": "What is layout thrashing and how do you fix it?",
        "answer": "It is alternating DOM writes and layout reads, which forces the browser to recompute layout synchronously each time. Fix by batching: read everything first, then write, or schedule writes in `requestAnimationFrame`. You confirm it by seeing repeated forced layouts in a performance trace."
      },
      {
        "question": "A customer says the dashboard freezes when they open a big report. How do you investigate?",
        "answer": "Reproduce with their data size, record a Performance trace with CPU throttling, and look for a long task. Then decide whether it is scripting (heavy computation, move to a worker or chunk it), layout (huge DOM, virtualize), or network. I would fix the biggest block first and verify with the same trace."
      },
      {
        "question": "How do you reduce layout shift (CLS)?",
        "answer": "Reserve space for anything that loads late: set width and height or `aspect-ratio` on images and embeds, give ad and banner slots fixed dimensions, and avoid inserting content above what the user is reading. Font swaps can also shift text, so use matching fallback metrics. Verify with a trace that highlights shifts."
      },
      {
        "question": "When is `will-change` the wrong answer?",
        "answer": "When used broadly or permanently. Each promoted layer takes GPU memory and can make things slower, especially on mobile. Apply it just before an animation starts on specific elements and remove it afterwards, and prefer fixing the underlying layout cost."
      }
    ],
    "relatedTopics": [
      "dom-and-event-loop",
      "frontend-performance",
      "accessibility",
      "responsive-design"
    ],
    "keywords": [
      "rendering",
      "layout",
      "paint",
      "composite",
      "reflow",
      "jank",
      "INP",
      "CLS"
    ]
  },
  {
    "id": "dom-and-event-loop",
    "title": "DOM and event loop",
    "level": "beginner",
    "description": "Phase 16 (Frontend): how the live page tree and JavaScript's single-threaded event loop decide when your code and the UI run.",
    "explanation": "The **DOM** (Document Object Model) is the live tree of elements that JavaScript reads and changes. It is a browser API, not part of the JavaScript language. Changing it does not draw immediately; it marks work for the next frame.\n\nBrowser JavaScript on a page runs on one **main thread**, with one **call stack**. The **event loop** is the rule for what runs next: finish the current task, drain the **microtask queue** completely (promise callbacks, `queueMicrotask`, MutationObserver), optionally render a frame, then take the next **task** (a click, a timer, a message, network completion) from the **task queue**. Microtasks always run before the next task or render.\n\nConsequences you must know: `setTimeout(fn, 0)` runs after all microtasks and is clamped (timers nested deeply or in background tabs are delayed, commonly to at least a few ms and up to 1 s in background tabs). A long task blocks input, rendering and timers, since nothing else can run. A chain of microtasks that keeps scheduling more microtasks can **starve** rendering forever.\n\n**Events** travel in three phases: capture down from the window to the target, the target itself, then bubble back up. **Event delegation** puts one listener on a parent and checks `event.target`, which suits long, dynamic lists. `preventDefault()` cancels the browser's default action; `stopPropagation()` stops the travel. Listeners marked `{ passive: true }` promise not to call `preventDefault`, so scrolling need not wait for them.\n\n**What actually goes wrong in production**\n- A 400 ms JSON parse or sort on click freezes the UI and delays INP. Fix: split work into chunks that yield (`setTimeout`, `scheduler.yield()` where supported), or move it to a **Web Worker**.\n- Listeners added on every render and never removed leak memory and fire duplicates. Fix: remove them in cleanup, use `AbortController` with `{ signal }`, or delegate.\n- Code assumes timers fire on time or in order (a debounce of 0 ms, polling every 100 ms). Background tabs throttle them. Fix: use timestamps, not tick counts, and `visibilitychange`.",
    "analogy": "It is like one cashier serving a queue: each customer is served to the end, and a very long order at the front makes everyone behind wait, including the person who only wants to pay.",
    "examples": [
      {
        "title": "Order of execution: sync, microtasks, timers",
        "code": "console.log(\"1 sync start\");\nsetTimeout(() => console.log(\"8 timer\"), 0);\nPromise.resolve().then(() => {\n  console.log(\"4 microtask A\");\n  queueMicrotask(() => console.log(\"7 microtask C\"));\n});\nqueueMicrotask(() => console.log(\"5 microtask B\"));\n(async () => {\n  console.log(\"2 sync in async\");\n  await null;\n  console.log(\"6 after await\");\n})();\nconsole.log(\"3 sync end\");",
        "language": "javascript",
        "explanation": "Run in Node or a browser console. The order shown by the numbers is the real output: all synchronous code first (including the part of an async function before its first `await`), then microtasks in the order queued (a microtask queued by a microtask joins the same drain), then the timer.",
        "walkthrough": [
          {
            "code": "console.log(\"1 sync start\");",
            "explanation": "The script itself is one task. Its synchronous lines run to completion first."
          },
          {
            "code": "setTimeout(() => console.log(\"8 timer\"), 0);",
            "explanation": "Schedules a new task. Even with 0 ms, it waits until the current task and every microtask are done."
          },
          {
            "code": "Promise.resolve().then(...)  /  queueMicrotask(...)",
            "explanation": "Both go to the microtask queue, in the order written: A, then B."
          },
          {
            "code": "await null;",
            "explanation": "Everything after `await` is a microtask continuation, so it runs after B but before C, which A queued later."
          }
        ]
      },
      {
        "title": "One long task vs yielding in chunks (failure case)",
        "code": "const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));\nconst busy = (ms) => { const end = performance.now() + ms; while (performance.now() < end); };\n\nasync function measure(label, work) {\n  let last = performance.now();\n  let worstGap = 0;\n  const ticker = setInterval(() => {\n    const now = performance.now();\n    worstGap = Math.max(worstGap, now - last);\n    last = now;\n  }, 10);\n  await work();\n  await sleep(30);\n  clearInterval(ticker);\n  console.log(label, \"worst UI gap ms:\", Math.round(worstGap));\n}\n\nconst blocking = async () => { busy(300); };\nconst chunked = async () => {\n  for (let i = 0; i < 30; i++) { busy(10); await sleep(0); }\n};\n\n(async () => {\n  await measure(\"one long task:\", blocking);\n  await measure(\"30 small chunks:\", chunked);\n})();",
        "language": "javascript",
        "explanation": "A 10 ms interval stands in for the UI. With one 300 ms busy task, the worst gap between ticks is about 300 ms (the page would be frozen). Split into 30 chunks of 10 ms that yield with `setTimeout`, and the worst gap stays near 10-15 ms. Exact numbers vary per machine. In a browser, prefer a Worker for real CPU work."
      }
    ],
    "howItWorks": "One loop iteration: pick the oldest runnable task, run it to completion, drain all microtasks, then if a frame is due run `requestAnimationFrame` callbacks, style, layout and paint. Browsers can run several task queues (input is commonly prioritized over timers), so exact ordering across task types varies.",
    "whyItExists": "A single thread touching one shared DOM avoids locks and race conditions on the page tree, which keeps UI programming simple. The event loop lets that one thread stay responsive by never waiting on I/O: it registers a callback and moves on. The price is that any slow synchronous code freezes everything.",
    "whenToUse": "Use this mental model to predict ordering bugs, explain why a handler 'runs late', design debounce and throttle logic, and decide when work must be chunked or moved to a Worker. Event delegation is the default for big or dynamic lists.",
    "whenNotToUse": "Do not reach for tricks like `setTimeout(fn, 0)` to 'fix' ordering you do not understand; it hides a real dependency. For CPU-heavy work, yielding is a stopgap and a Web Worker is the proper answer. For server-side Node, the same loop idea applies but with different phases.",
    "commonMistakes": [
      "Assuming `setTimeout(fn, 0)` runs immediately; it runs after the current task and all microtasks, and can be delayed further.",
      "Running a large loop, sort or JSON parse on the main thread inside a click handler.",
      "Adding listeners in a render path without removing them, leaking memory and firing duplicates.",
      "Using `stopPropagation()` to solve a bug, which breaks delegated listeners and analytics elsewhere.",
      "Looping with promises that schedule more promises, which can starve rendering, since microtasks drain before any paint."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Without running it, predict the output order of a snippet mixing sync logs, `setTimeout`, `Promise.then`, `await` and `queueMicrotask`. Then run it and explain every difference from your prediction."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a `debounce(fn, ms)` and a `throttle(fn, ms)` from scratch with timers, and write Node assertions with fake timestamps showing how many calls each lets through for a burst of 20 events."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a search-as-you-type box over 50,000 in-memory records. First do the filter synchronously, measure INP-like delay, then chunk it with yielding and cancellation of stale searches."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: starve rendering with a self-rescheduling microtask, then with a 1 s synchronous loop, and leak 1,000 listeners. Observe each in a Performance trace and Memory snapshot, then fix with chunking, a Worker and `AbortController`."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook 'The UI froze': how to confirm a long task, the decision tree (compute, DOM size, listeners, third-party script), the fix options with trade-offs, and the threshold at which you go to a Worker."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Explain the event loop in a way a new teammate would understand.",
        "answer": "One thread runs one task at a time to completion. After each task it drains the microtask queue, may render, then takes the next task. Async work is delegated to the browser, which queues callbacks when done. So code never interrupts other code, but long code blocks everything."
      },
      {
        "question": "Why does a promise callback run before a `setTimeout(0)` callback?",
        "answer": "Promise reactions are microtasks, drained right after the current task. A timer callback is a separate task, so it waits for the next loop turn. This is why microtasks run before rendering and before any other task."
      },
      {
        "question": "How would you keep the UI responsive while processing a large file in the browser?",
        "answer": "Move the work to a Web Worker and send back results or progress through `postMessage`, so the main thread is never blocked. If a Worker is not possible, process in small chunks and yield between them."
      },
      {
        "question": "What is event delegation and when does it matter?",
        "answer": "Attach one listener to a stable ancestor and inspect `event.target` (often with `closest`). It matters for long or dynamic lists because it avoids thousands of listeners and needs no re-binding when rows are added. It does not work for events that do not bubble, such as `focus` (use `focusin`)."
      },
      {
        "question": "A click handler occasionally fires twice in a customer's app. How do you debug it?",
        "answer": "Check whether the listener is registered more than once, commonly in a render or mount path without cleanup, or whether the event bubbles to two handlers. I would log registrations, inspect listeners in DevTools, and fix with proper cleanup or `AbortController`. A single delegated listener usually removes the class of bug."
      },
      {
        "question": "What can starve the render step and how do you spot it?",
        "answer": "A long synchronous task or an endless chain of microtasks, since both run before the browser can paint. In a trace you see one long task and no frames. Fix by yielding to a task boundary, chunking, or moving work off the main thread."
      }
    ],
    "relatedTopics": [
      "browser-rendering-lifecycle",
      "frontend-performance",
      "real-time-ui-updates",
      "websocket-clients"
    ],
    "keywords": [
      "event loop",
      "microtask",
      "task queue",
      "DOM",
      "event delegation",
      "long task",
      "web worker"
    ]
  },
  {
    "id": "react-advanced-concepts",
    "title": "React advanced concepts",
    "level": "beginner",
    "description": "Phase 16 (Frontend): the React ideas behind most real bugs: rendering, effects, stale closures, keys, memoization and avoiding extra renders.",
    "explanation": "React describes UI as a function of state: `UI = f(state, props)`. A **render** is React calling your component function to get a description of the UI; React then compares it to the previous one (**reconciliation**) and updates only the changed DOM. Rendering must be **pure**: same inputs give the same output, with no side effects.\n\nA component re-renders when its state changes, its parent re-renders (even with identical props, unless memoized), or a context it reads changes. State updates are **batched** and applied on the next render, so `setCount(count + 1)` three times adds one, while `setCount(c => c + 1)` three times adds three. Each render is a **snapshot**: handlers and effects capture that render's values, which causes **stale closures** when an old function sees old state.\n\n**Effects** (`useEffect`) synchronize a component with something outside React: a subscription, a timer, a fetch. The dependency array lists every reactive value the effect reads; React compares them with `Object.is` and re-runs the effect when one changed, running the previous cleanup first. If you do not need to synchronize with an outside system, you probably do not need an effect: derive values during render, and handle user actions in event handlers.\n\n**Keys** identify list items across renders: a stable id preserves item state; an array index breaks state when the list reorders; a changed key resets the component. **Memoization** (`React.memo`, `useMemo`, `useCallback`) skips work only when inputs keep the same identity, and a fresh object or function each render defeats it. Memoize after measuring, since the comparison itself costs something.\n\n**What actually goes wrong in production**\n- A search box shows results for an older query: responses arrive out of order and the last to finish wins. Fix: effect cleanup that ignores stale results, or `AbortController`.\n- A dashboard re-renders everything on every keystroke because state lives too high or a context value is a new object each time. Fix: colocate state, split contexts, memoize the value, then confirm in React DevTools Profiler.\n- A timer shows frozen state: an effect with `[]` deps closes over the first render. Fix: functional updates or correct deps.",
    "analogy": "It is like a whiteboard that gets redrawn from a fresh sketch whenever a note changes; React diffs the sketches and only erases what differs, and every sketch remembers the numbers as they were when it was drawn.",
    "examples": [
      {
        "title": "How dependency arrays and cleanup behave (Node simulation, no React)",
        "code": "function createRuntime() {\n  let previousDeps;\n  let cleanup;\n  return function runEffect(effect, deps) {\n    const unchanged = previousDeps && deps.every((dep, i) => Object.is(dep, previousDeps[i]));\n    if (unchanged) return console.log(\"skip effect\");\n    if (cleanup) cleanup();\n    previousDeps = deps;\n    cleanup = effect();\n  };\n}\n\nconst runEffect = createRuntime();\nconst subscribe = (room) => {\n  console.log(\"subscribe\", room);\n  return () => console.log(\"unsubscribe\", room);\n};\n\nrunEffect(() => subscribe(\"a\"), [\"a\"]);\nrunEffect(() => subscribe(\"a\"), [\"a\"]);\nrunEffect(() => subscribe(\"b\"), [\"b\"]);\nrunEffect(() => subscribe({ id: 1 }), [{ id: 1 }]);\nrunEffect(() => subscribe({ id: 1 }), [{ id: 1 }]);",
        "language": "javascript",
        "explanation": "A tiny model of what React does between renders: compare deps with `Object.is`, run the previous cleanup, then run the effect. Output: same deps skip; a changed string unsubscribes and resubscribes; two separate `{ id: 1 }` objects are never equal, so the effect re-runs every time, which is why unstable object or array deps cause loops and resubscribes.",
        "walkthrough": [
          {
            "code": "deps.every((dep, i) => Object.is(dep, previousDeps[i]))",
            "explanation": "React compares each dependency by identity, not by content."
          },
          {
            "code": "if (unchanged) return console.log(\"skip effect\");",
            "explanation": "Equal deps mean the effect and its cleanup are left alone."
          },
          {
            "code": "if (cleanup) cleanup();",
            "explanation": "Before re-running, the previous effect is torn down, so you never hold two subscriptions."
          },
          {
            "code": "cleanup = effect();",
            "explanation": "The function the effect returns becomes the next cleanup. This is the `return () => ...` you write in `useEffect`."
          }
        ]
      },
      {
        "title": "Stale response race and the ignore flag (failure case)",
        "code": "const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));\nconst fakeSearch = async (query) => {\n  await sleep(query === \"re\" ? 50 : 10);\n  return \"results for \" + query;\n};\n\nfunction createSearchBox(useGuard) {\n  let shown = \"\";\n  return {\n    search(query) {\n      let ignore = false;\n      fakeSearch(query).then((result) => { if (!ignore || !useGuard) shown = result; });\n      return () => { ignore = true; };\n    },\n    get shown() { return shown; },\n  };\n}\n\n(async () => {\n  for (const useGuard of [false, true]) {\n    const box = createSearchBox(useGuard);\n    const cancelFirst = box.search(\"re\");\n    cancelFirst();\n    box.search(\"react\");\n    await sleep(100);\n    console.log(\"guard:\", useGuard, \"->\", box.shown);\n  }\n})();",
        "language": "javascript",
        "explanation": "Simulates typing 're' then 'react' where the first request is slower. Without the guard the slow, outdated 're' response overwrites the newer one. In React the same fix lives in `useEffect`: set `let ignore = false`, check it in the `.then`, and set `ignore = true` in the cleanup (or abort the fetch). Output: guard false shows 're' results, guard true shows 'react'."
      }
    ],
    "howItWorks": "Render phase: React calls components, builds a tree of elements and diffs it against the last one (pure, may be paused or repeated in concurrent rendering). Commit phase: React applies DOM changes, then runs layout effects, then passive effects (`useEffect`) after paint. Cleanups of the previous effect run before the next effect.",
    "whyItExists": "Updating the DOM by hand from many events leads to inconsistent UI. React lets you declare what the UI should look like for a state and handles the transitions. The rules of rendering and effects exist so React can optimize, batch and interrupt work safely, at the cost of a mental model you must learn.",
    "whenToUse": "These concepts matter on any non-trivial React app: data fetching, subscriptions, large lists, forms and dashboards you are handing over to a customer. Use effects for outside synchronization, keys for lists, and memoization where a Profiler shows a real cost.",
    "whenNotToUse": "Do not wrap everything in `useMemo`/`useCallback` by habit, and do not use effects to copy props into state or to fetch data when your framework or a library like TanStack Query already handles caching, cancellation and retries. For simple static content, plain HTML or server rendering is cheaper.",
    "commonMistakes": [
      "Using the array index as a key for a list that can reorder or filter, so input state jumps between rows.",
      "Missing or wrong dependencies, silencing the lint rule instead of fixing the stale closure.",
      "Fetching in an effect without cleanup or abort, causing race conditions and updates after unmount.",
      "Storing derived data in state (for example `filteredItems`) and syncing it in an effect, instead of computing it during render.",
      "Creating objects, arrays or inline functions as props to a memoized child, so the memo never hits."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List three things that cause a component to re-render and explain why a parent's re-render re-renders a child even with unchanged props. Say what `React.memo` changes."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a `useFetch(url)` hook with loading, error and data states, an `ignore` flag or `AbortController` for stale responses, and a unit test using a fake fetch with out-of-order delays."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a customer order table with filter, sort and 2,000 rows. Use the Profiler to find wasted renders, fix them by moving state, correct keys and selective memoization, and record the before and after commit times."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: reproduce a stale closure in an interval, an index-key bug, an unstable-dependency effect loop and a missing cleanup. Show each symptom, then fix it and write a test or Profiler screenshot proving it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page 'React review checklist' for handover code: effect rules, key rules, when memoization is allowed (needs a measurement), state placement, error boundaries, and how to run the Profiler."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What triggers a React re-render, and is a re-render the same as a DOM update?",
        "answer": "State changes, parent renders and context changes trigger renders. A render only calls your function and diffs the result; the DOM is touched only for differences. So renders are usually cheap, and you optimize only when a Profiler shows a real cost."
      },
      {
        "question": "What is a stale closure and how does it show up?",
        "answer": "Each render captures its own state values, so a callback created in an earlier render can read old data, for example an interval with `[]` deps always seeing the first count. Fix with functional updates (`setCount(c => c + 1)`), correct dependencies, or a ref for the latest value."
      },
      {
        "question": "When should you use `useEffect` and when not?",
        "answer": "Use it to synchronize with external systems: subscriptions, timers, imperative widgets, and (without a data library) fetching. Do not use it to compute values from props or state, or to respond to a click; do that in render or in the handler."
      },
      {
        "question": "How do you decide whether to memoize?",
        "answer": "Measure first with the Profiler. Memoize when a component renders often, is expensive, and its props can keep stable identity. Try structural fixes first, such as moving state down or lifting content up as children."
      },
      {
        "question": "A list's inputs swap values when the user sorts it. What is wrong?",
        "answer": "Almost certainly index keys. State is attached to the position, so when items move, the state stays at the old position. Use a stable unique id as the key."
      },
      {
        "question": "How would you prevent out-of-order fetch results in a search box?",
        "answer": "Cancel or ignore the previous request when the query changes: abort with `AbortController` or set an ignore flag in the effect cleanup, and debounce input."
      }
    ],
    "relatedTopics": [
      "state-management",
      "error-boundaries",
      "frontend-performance",
      "frontend-testing",
      "form-architecture"
    ],
    "keywords": [
      "react",
      "useEffect",
      "stale closure",
      "keys",
      "memoization",
      "reconciliation",
      "strict mode"
    ]
  },
  {
    "id": "angular-advanced-concepts",
    "title": "Angular advanced concepts",
    "level": "beginner",
    "description": "Phase 16 (Frontend): dependency injection, change detection, signals and RxJS in Angular apps, and the leaks and perf traps around them.",
    "explanation": "Angular is an opinionated framework: TypeScript, templates, routing, forms, an HTTP client and **dependency injection (DI)** are built in. This helps when you hand a codebase to a customer team, because structure is predictable. The advanced topics are DI, change detection, reactivity (RxJS and signals) and cleanup.\n\n**Dependency injection**: a class declares what it needs (`inject(UserService)` or constructor parameters) and Angular's **injector** supplies an instance. Where a service is provided decides its lifetime: `providedIn: \"root\"` gives one app-wide instance, a component's `providers` gives one per component instance, and route-level providers scope it to a feature.\n\n**Change detection** decides when templates re-check their bindings. The default strategy checks the component tree whenever anything might have changed (after events, timers and HTTP), commonly triggered through Zone.js, which patches async APIs. `OnPush` checks a component only when an input reference changes, an event fires in it, an `async` pipe emits or a signal it reads changes.\n\n**Signals** (`signal`, `computed`, `effect`) are synchronous reactive values: read by calling, update with `set`/`update`, and a `computed` is lazy and memoized, recomputing only when a signal it read changed. **RxJS Observables** model asynchronous streams over time (HTTP, events, websockets): use `switchMap` to cancel a stale request when a new one starts, `debounceTime` for typing, and `async` pipe in templates because it subscribes and unsubscribes for you. Rule of thumb: signals for state, RxJS for events and async flows, with interop helpers between them.\n\n**What actually goes wrong in production**\n- Memory grows and handlers fire for destroyed screens: manual `subscribe()` never unsubscribed. Fix: `async` pipe, `takeUntilDestroyed()`, or `toSignal`.\n- A big table is sluggish: default change detection plus functions called in the template run on every cycle. Fix: `OnPush`, signals, `trackBy`/`track`, pure pipes instead of template methods.\n- `ExpressionChangedAfterItHasBeenCheckedError` or mutated inputs not updating an `OnPush` child: state was mutated in place. Fix: immutable updates or signals.",
    "analogy": "It is like a company with departments: components ask the front desk (the injector) for the service they need instead of building it, and OnPush is telling the mail room to only deliver when something addressed to you arrived.",
    "examples": [
      {
        "title": "How a computed signal stays lazy and memoized (Node simulation)",
        "code": "let activeNode = null;\n\nfunction signal(value) {\n  const subscribers = new Set();\n  const read = () => {\n    if (activeNode) subscribers.add(activeNode);\n    return value;\n  };\n  read.set = (next) => { value = next; subscribers.forEach((node) => node.invalidate()); };\n  return read;\n}\n\nfunction computed(compute) {\n  let dirty = true;\n  let cached;\n  const node = { invalidate: () => { dirty = true; } };\n  return () => {\n    if (dirty) {\n      const previous = activeNode;\n      activeNode = node;\n      cached = compute();\n      activeNode = previous;\n      dirty = false;\n    }\n    return cached;\n  };\n}\n\nlet runs = 0;\nconst price = signal(10);\nconst quantity = signal(2);\nconst total = computed(() => { runs++; return price() * quantity(); });\n\nconsole.log(total(), total(), \"runs:\", runs);\nquantity.set(3);\nconsole.log(total(), total(), \"runs:\", runs);",
        "language": "javascript",
        "explanation": "A minimal model of signals, not Angular's implementation (it handles nesting, effects and cleanup properly). Reads inside `compute` register the computed as a dependent. Output: two reads cost one computation (20 20 runs: 1); after `quantity.set(3)` the next read recomputes once (30 30 runs: 2).",
        "walkthrough": [
          {
            "code": "const read = () => { if (activeNode) subscribers.add(activeNode); return value; };",
            "explanation": "Reading a signal while a computed is running records the dependency automatically, with no dependency array to maintain."
          },
          {
            "code": "read.set = (next) => { value = next; subscribers.forEach(...invalidate) };",
            "explanation": "Writing marks dependents dirty; it does not recompute anything yet."
          },
          {
            "code": "let dirty = true; let cached;",
            "explanation": "A computed starts dirty and keeps its last result, which is the memoization."
          },
          {
            "code": "activeNode = node; cached = compute(); activeNode = previous;",
            "explanation": "While computing, the node is the active observer so the signals it reads subscribe it."
          }
        ]
      },
      {
        "title": "Subscription leak vs cleanup on destroy (failure case)",
        "code": "function createSubject() {\n  const handlers = new Set();\n  return {\n    subscribe(handler) { handlers.add(handler); return () => handlers.delete(handler); },\n    next(value) { handlers.forEach((handler) => handler(value)); },\n    get size() { return handlers.size; },\n  };\n}\n\nconst prices = createSubject();\n\nfunction createComponent(name, cleanUpOnDestroy) {\n  const unsubscribe = prices.subscribe((value) => console.log(name, \"got\", value));\n  return { destroy() { if (cleanUpOnDestroy) unsubscribe(); } };\n}\n\nconst leaky = [createComponent(\"leaky-1\", false), createComponent(\"leaky-2\", false)];\nconst tidy = createComponent(\"tidy\", true);\n[...leaky, tidy].forEach((component) => component.destroy());\n\nconsole.log(\"subscribers after destroy:\", prices.size);\nprices.next(42);",
        "language": "javascript",
        "explanation": "A tiny Subject stands in for an RxJS stream. Components that do not unsubscribe on destroy keep receiving values and keep their closures alive. Output: 2 subscribers remain after all three components are destroyed, and both leaky ones log when 42 is emitted. In Angular, use `async` pipe or `takeUntilDestroyed()` so teardown is automatic. Not run in Angular; this is a plain-JS model."
      }
    ],
    "howItWorks": "At bootstrap Angular creates the root injector, then child injectors per route and component. A request for a token walks up the injector tree until a provider is found; none found throws `NullInjectorError`. Templates compile ahead of time to functions that update only changed bindings during change detection.",
    "whyItExists": "Its reactivity model evolved from RxJS and Zone.js toward signals to make updates cheaper and more explicit.",
    "whenToUse": "Choose Angular for large enterprise apps with many developers, strict structure and long maintenance, and when the customer already uses it. Use `OnPush` and signals by default in new code, and RxJS where streams and cancellation are the point.",
    "whenNotToUse": "For a small page or a quick prototype Angular's setup and concepts are heavy; a lighter framework or plain JS may fit better.",
    "commonMistakes": [
      "Calling `subscribe()` in components and never unsubscribing, leaking memory and duplicate handlers.",
      "Calling methods in templates (`{{ compute() }}`) that run on every change detection cycle; use computed signals or pure pipes.",
      "Mutating objects passed to `OnPush` children, so the input reference never changes and the view does not update.",
      "Using `mergeMap` where `switchMap` is needed, so stale HTTP responses still apply.",
      "Providing a service in a component by accident, creating a separate instance per component instead of a shared one."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the injector hierarchy for a root service, a lazy-loaded route service and a component-level provider. State which instance each class gets and when each is destroyed."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a typeahead using RxJS: `debounceTime`, `distinctUntilChanged` and `switchMap` against a fake service, with a unit test providing a stub through DI and reversed response delays."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: an orders dashboard with a 1,000-row table. Start with default change detection, profile it with Angular DevTools, then convert to `OnPush` with signals and `track`, and record the change detection time before and after."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: leak a subscription, call a heavy function in a template, mutate an `OnPush` input, and use `mergeMap` instead of `switchMap`. Show each symptom, fix it, and add a test or measurement proving the fix."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page Angular handover guide: where services are provided and why, the subscription rules, OnPush policy, signals versus RxJS guidance, and a code review checklist for the customer's team."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How does Angular dependency injection work and why does it help?",
        "answer": "A class asks for a token and the injector tree, searching from the nearest injector upward, returns an instance. Provider placement sets lifetime and sharing. It decouples classes from construction and makes tests easy by swapping fakes, at the cost of indirection when tracing where something came from."
      },
      {
        "question": "What is the difference between Default and OnPush change detection?",
        "answer": "Default re-checks a component's bindings on every pass. OnPush only when an input reference changes, an event fires in it, an `async` pipe emits, a signal it reads changes, or it is explicitly marked. OnPush is faster but requires immutable data; mutating inputs leaves views stale."
      },
      {
        "question": "Signals or RxJS: how do you choose?",
        "answer": "Signals fit synchronous state that templates read, with simple derived values via `computed`. RxJS fits asynchronous streams, cancellation, debouncing and combining sources. Commonly you hold state in signals and convert streams with `toSignal` at the edge."
      },
      {
        "question": "Why does `switchMap` matter for HTTP in a search box?",
        "answer": "It unsubscribes from the previous inner observable when a new value arrives, which cancels the stale request and prevents out-of-order results from overwriting newer ones. `mergeMap` would keep all requests alive, and `concatMap` would queue them. Pick by whether older results are still wanted."
      },
      {
        "question": "A page gets slower the longer the user stays in the app. What do you check?",
        "answer": "First, leaked subscriptions and listeners: heap snapshots show retained component instances. Then timers and websocket handlers not torn down on destroy."
      },
      {
        "question": "How do you make a large list performant in Angular?",
        "answer": "Use `OnPush` or signals, a stable `track` expression so DOM nodes are reused, pure pipes or computed values instead of template methods, and virtual scrolling (CDK) for thousands of rows."
      }
    ],
    "relatedTopics": [
      "state-management",
      "frontend-performance",
      "frontend-testing",
      "real-time-ui-updates",
      "react-advanced-concepts"
    ],
    "keywords": [
      "angular",
      "dependency injection",
      "OnPush",
      "signals",
      "RxJS",
      "change detection",
      "zone.js"
    ]
  },
  {
    "id": "state-management",
    "title": "State management",
    "level": "beginner",
    "description": "Phase 16 (Frontend): deciding where each piece of data lives (local, shared, server or URL) and keeping one source of truth.",
    "explanation": "**State** is any data that changes over time and affects what the user sees. Most front-end bugs are state bugs: two places hold the same fact and disagree, a screen shows data that is no longer true, or an update lands in the wrong order. **State management** is the discipline of deciding where each piece of data lives and who is allowed to change it.\n\nSort every piece of state into one of four homes:\n- **Local UI state**: owned by one component (is this dropdown open, what is typed in this box). Keep it there.\n- **Shared client state**: needed by distant components (the signed-in user, a shopping cart, a theme). Lift it to a common parent, a context or a store.\n- **Server state**: a cached copy of data that lives on a backend. It can go stale, be loading, fail, or be fetched twice. It deserves a cache with refetching (React Query, SWR, Apollo, RxJS-based services) rather than being copied into a global store.\n- **URL state**: filters, sort order, page number, selected tab. Putting it in the query string makes links shareable and the back button work.\n\nTwo rules keep the model honest. First, **single source of truth**: every fact is stored once. Anything you can compute from stored state (a total, a filtered list, \"is the form valid\") is **derived state**: compute it with a selector instead of storing a second copy. Second, **unidirectional flow**: state changes through explicit updates (an action or a setter), the view is a function of state, and the view never edits state behind your back. This is what makes bugs reproducible: same state in, same screen out.\n\n**What actually goes wrong in production**\n- **Stale or racing server state.** The user types in a search box, request 1 is slow, request 2 is fast, and response 1 arrives last and overwrites the right answer. Fix: keep only the latest request's result (request id or AbortController), and let a query library handle cancellation and dedupe.\n- **Drifting copies.** The list screen shows a name from its cached copy while the detail screen saved a new one. Fix: one cache keyed by entity id, and invalidate or update it after a mutation.",
    "analogy": "Like deciding what goes in your pocket, on your desk or in the office archive: the closer to where you use it, the simpler, and you never keep two diaries that must always match.",
    "examples": [
      {
        "title": "A tiny store with subscribe and a derived value",
        "code": "function createStore(initial) {\n  let state = initial;\n  const listeners = new Set();\n  return {\n    get: () => state,\n    set(update) {\n      const next = { ...state, ...update };\n      if (Object.keys(next).every((key) => next[key] === state[key])) return;\n      state = next;\n      listeners.forEach((listener) => listener(state));\n    },\n    subscribe(listener) {\n      listeners.add(listener);\n      return () => listeners.delete(listener);\n    },\n  };\n}\n\nconst cart = createStore({ items: [], coupon: null });\nconst totalItems = (s) => s.items.reduce((sum, item) => sum + item.qty, 0);\nconst unsubscribe = cart.subscribe((s) => console.log(\"render, items:\", totalItems(s)));\n\ncart.set({ items: [{ sku: \"A1\", qty: 2 }] });\ncart.set({ coupon: null });\ncart.set({ items: [...cart.get().items, { sku: \"B2\", qty: 1 }] });\nunsubscribe();\ncart.set({ coupon: \"SPRING\" });\nconsole.log(\"final coupon:\", cart.get().coupon);",
        "language": "javascript",
        "explanation": "Runs in Node. The store merges updates into a new object, skips notifying when nothing changed, and the item count is derived by a selector instead of being stored.",
        "walkthrough": [
          {
            "code": "const next = { ...state, ...update };",
            "explanation": "Never mutate: build a new state object so reference comparison works."
          },
          {
            "code": "if (Object.keys(next).every((key) => next[key] === state[key])) return;",
            "explanation": "If nothing really changed, do not notify. This avoids pointless re-renders."
          },
          {
            "code": "listeners.forEach((listener) => listener(state));",
            "explanation": "Every subscribed view is told about the new state."
          },
          {
            "code": "const totalItems = (s) => s.items.reduce((sum, item) => sum + item.qty, 0);",
            "explanation": "A selector derives the count from the items, so there is no second number to keep in sync."
          }
        ]
      },
      {
        "title": "Failure case: out-of-order responses and stale cache",
        "code": "function createQuery(fetcher, staleMs, now = () => Date.now()) {\n  const cache = new Map();\n  let latestRequest = 0;\n  return async function read(key) {\n    const hit = cache.get(key);\n    if (hit && now() - hit.at < staleMs) return hit.value;\n    const requestId = ++latestRequest;\n    const value = await fetcher(key);\n    if (requestId !== latestRequest) return cache.get(key)?.value ?? value;\n    cache.set(key, { value, at: now() });\n    return value;\n  };\n}\nconst delays = [50, 5];\nlet call = 0;\nconst fetcher = async (key) => {\n  const attempt = call++;\n  const delay = delays[attempt];\n  await new Promise((resolve) => setTimeout(resolve, delay));\n  return key + \" response #\" + (attempt + 1) + \" (delay \" + delay + \"ms)\";\n};\nlet clock = 0;\nconst read = createQuery(fetcher, 1000, () => clock);\n(async () => {\n  const slow = read(\"user:7\");\n  clock = 10;\n  const fast = read(\"user:7\");\n  console.log(\"slow call returned:\", await slow);\n  console.log(\"fast call returned:\", await fast);\n})();",
        "language": "javascript",
        "explanation": "Runs in Node. Two reads of the same key overlap: the first fetch is slow (50 ms), the second fast (5 ms)."
      }
    ],
    "howItWorks": "A state container holds a value, exposes a way to read it, a way to update it and a way to subscribe. When an update happens, the container produces the next value and notifies subscribers. In React a re-render is then scheduled, in Angular signals or RxJS streams push the new value to templates.",
    "whyItExists": "As an app grows, passing data through many layers and keeping copies in sync becomes error-prone. Explicit ownership and one source of truth make behaviour predictable and bugs reproducible, at the cost of some structure.",
    "whenToUse": "Introduce a shared store or context when several distant components read or write the same data, or when you need to log, undo or replay changes. Use a server-state library as soon as screens fetch data that must stay fresh, be cached or be shared across screens.",
    "whenNotToUse": "Do not push form fields, hover and open/closed flags into a global store; local state is simpler and cheaper. Do not add a state library to a small app where props and one context are enough, and do not copy server data into client state when a query cache already holds it.",
    "commonMistakes": [
      "Copying fetched data into a global store and refetching by hand, which recreates a worse query cache with no dedupe, staleness or cancellation.",
      "Storing derived values (totals, filtered lists, isValid) next to their inputs so the two drift apart; compute them in a selector.",
      "Mutating state in place (push, direct property assignment), so reference checks see no change and the UI does not update.",
      "Putting filters, pages and tabs in component state so refresh loses them and links cannot be shared; they belong in the URL.",
      "Ignoring response ordering: the last response to arrive wins, not the last one requested."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For a customer order screen, list ten pieces of data (selected tab, order list, current user, search text, modal open, form draft, total price, page number, theme, error banner). Classify each as local, shared, server, URL or derived, and justify each in one sentence."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the tiny store with a selector-based subscribe(selector, listener) that only notifies when the selected value changes by reference. Show with logs that changing the coupon does not notify an items subscriber."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a product catalog page where search text, category and page number live in the URL query string, results come from a mock API through a small cached query helper, and reload or the back button restores the same view."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: make the mock API return slow-then-fast responses for two searches, and show the wrong data landing without protection. Then add request ids or AbortController, and add a test for a failed request leaving the previous good data on screen with an error banner."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page state ownership guide for a customer's team: the four homes with an example each, the rule for derived state, how server data is cached and invalidated after mutations, and a decision flow for \"where does this new piece of data go?\"."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How do you decide between local and global state?",
        "answer": "Start local and lift only when a second, distant consumer appears. Global state has a cost: more re-renders, less obvious ownership, harder tests."
      },
      {
        "question": "Why treat server state differently from client state?",
        "answer": "It is a cache of data you do not own: it can be stale, loading, failed, duplicated across screens, or changed by someone else. It needs fetching, dedupe, invalidation and retry, which a plain store does not give you."
      },
      {
        "question": "A search box sometimes shows results for an older query. What is happening and how do you fix it?",
        "answer": "Responses arrive out of order, so a slow older request overwrites the newer one. Cancel the previous request with AbortController, or tag requests with an id and ignore any response that is not the latest."
      },
      {
        "question": "What is derived state and why avoid storing it?",
        "answer": "Derived state is anything computable from other state, like a cart total. Storing it creates two sources of truth that drift apart when one update forgets the other."
      },
      {
        "question": "What are the trade-offs of optimistic updates?",
        "answer": "They make the UI feel instant, but you must handle rejection by rolling back and telling the user, and handle concurrent edits. Use them for low-risk, usually-successful actions like toggling a like."
      },
      {
        "question": "A customer's app re-renders slowly and nobody knows why. How do you investigate state?",
        "answer": "Profile first (framework devtools) to see which components re-render and what changed. Common causes are a giant global store with broad subscriptions, new object identities created every render, and derived data recomputed on each update."
      }
    ],
    "relatedTopics": [
      "react-advanced-concepts",
      "angular-advanced-concepts",
      "api-integration-patterns",
      "form-architecture",
      "frontend-testing"
    ],
    "keywords": [
      "state",
      "store",
      "server state",
      "URL state",
      "derived state",
      "selector",
      "optimistic update"
    ]
  },
  {
    "id": "api-integration-patterns",
    "title": "API integration patterns",
    "level": "beginner",
    "description": "Phase 16 (Frontend): calling backend APIs from the browser safely, with loading, errors, timeouts, retries and cancellation.",
    "explanation": "Calling an API from the browser looks like one line (`fetch`), but the network is unreliable: requests are slow, fail halfway, return errors, arrive out of order or get sent twice. **API integration patterns** are the habits that make a screen behave sensibly anyway.\n\nEvery call has at least four states, and the UI must show each: **loading**, **success**, **empty** (success with no data) and **error**. Note that `fetch` only rejects on network failure; a 404 or 500 still resolves, so you must check `response.ok` yourself. Separate error kinds, because they need different handling: **network or timeout** (maybe retry), **4xx client errors** (do not retry; show the message or fix the input), **401** (refresh the session), **429** (back off, honour `Retry-After`) and **5xx** (retry with care).\n\nThree tools carry most of the weight:\n- **Timeouts and cancellation**: `fetch` has no default timeout. Use `AbortController` so a slow call fails predictably and an obsolete call (the user navigated away) can be cancelled.\n- **Retries with exponential backoff and jitter**: wait 1x, 2x, 4x the base delay with randomness so thousands of clients do not retry in lockstep. Cap attempts.\n- **Idempotency**: a retry is safe only if repeating the request has no extra effect. GET, PUT and DELETE are idempotent by definition; POST is not. For POST, send an **idempotency key** (a unique id per user action) and let the server return the first result on repeats.\n\n**What actually goes wrong in production**\n- **Double submit.** A user on a flaky connection taps Pay, sees a spinner, taps again, or the client retries after a lost response. Without an idempotency key the customer is charged twice. Fix: key per action, disable the button while pending, and make the server dedupe.\n- **Retry storm.** A backend blip makes every client retry immediately, turning a small outage into a large one. Fix: backoff with jitter, capped attempts, and do not retry 4xx.",
    "analogy": "Like posting a letter: you may need to resend, and a reference number lets the shop spot that two identical letters are one order.",
    "examples": [
      {
        "title": "A fetch wrapper with timeout, retry and backoff",
        "code": "async function fetchJson(url, { fetchImpl, timeoutMs = 100, retries = 2, baseDelayMs = 10 }) {\n  for (let attempt = 0; ; attempt++) {\n    const controller = new AbortController();\n    const timer = setTimeout(() => controller.abort(), timeoutMs);\n    try {\n      const response = await fetchImpl(url, { signal: controller.signal });\n      if (response.status >= 500 && attempt < retries) throw new Error(\"retry \" + response.status);\n      if (!response.ok) throw Object.assign(new Error(\"HTTP \" + response.status), { fatal: true });\n      return await response.json();\n    } catch (error) {\n      if (error.fatal || attempt >= retries) throw error;\n      const wait = baseDelayMs * 2 ** attempt * (0.5 + Math.random());\n      console.log(\"attempt\", attempt + 1, \"failed:\", error.message, \"waiting\", Math.round(wait), \"ms\");\n      await new Promise((resolve) => setTimeout(resolve, wait));\n    } finally {\n      clearTimeout(timer);\n    }\n  }\n}\n\nlet calls = 0;\nconst flaky = async (url, { signal }) => {\n  calls++;\n  if (calls === 1) return { ok: false, status: 503 };\n  if (calls === 2) return new Promise((_, reject) => signal.addEventListener(\"abort\", () => reject(new Error(\"timed out\"))));\n  return { ok: true, status: 200, json: async () => ({ id: 7, name: \"Ada\" }) };\n};\n\nfetchJson(\"/api/users/7\", { fetchImpl: flaky }).then((user) => console.log(\"got\", user, \"after\", calls, \"calls\"));",
        "language": "javascript",
        "explanation": "Runs in Node with a fake fetch that returns 503 first, hangs the second time (so the timeout aborts it), then succeeds. 4xx responses are marked fatal and never retried.",
        "walkthrough": [
          {
            "code": "const controller = new AbortController();\n    const timer = setTimeout(() => controller.abort(), timeoutMs);",
            "explanation": "Each attempt gets its own timer; aborting the controller cancels the request."
          },
          {
            "code": "if (response.status >= 500 && attempt < retries) throw new Error(\"retry \" + response.status);",
            "explanation": "Server errors are treated as retryable, up to the attempt limit."
          },
          {
            "code": "if (!response.ok) throw Object.assign(new Error(\"HTTP \" + response.status), { fatal: true });",
            "explanation": "fetch resolves on 404 or 400, so check ok yourself. Client errors will not improve on retry, so mark them fatal."
          },
          {
            "code": "const wait = baseDelayMs * 2 ** attempt * (0.5 + Math.random());",
            "explanation": "Exponential backoff doubles the wait each time; random jitter spreads clients apart."
          }
        ]
      },
      {
        "title": "Failure case: lost response and an idempotency key",
        "code": "function createOrderServer() {\n  const seen = new Map();\n  const orders = [];\n  return async function post(idempotencyKey, body) {\n    if (seen.has(idempotencyKey)) return { ...seen.get(idempotencyKey), replayed: true };\n    orders.push(body);\n    const result = { orderId: \"ord_\" + orders.length, count: orders.length };\n    seen.set(idempotencyKey, result);\n    return result;\n  };\n}\nasync function submitOrder(post, body, attempts = 3) {\n  const key = \"order-\" + Math.random().toString(36).slice(2);\n  for (let attempt = 1; attempt <= attempts; attempt++) {\n    try {\n      return await post(key, body);\n    } catch (error) {\n      console.log(\"attempt\", attempt, \"lost the response:\", error.message);\n    }\n  }\n  throw new Error(\"giving up after \" + attempts + \" attempts\");\n}\nconst server = createOrderServer();\nlet dropNext = 2;\nconst unreliablePost = async (key, body) => {\n  const result = await server(key, body);\n  if (dropNext-- > 0) throw new Error(\"connection reset after server processed it\");\n  return result;\n};\nsubmitOrder(unreliablePost, { sku: \"A1\", qty: 1 }).then((result) => console.log(\"final:\", result));",
        "language": "javascript",
        "explanation": "Runs in Node. The server processes the order but the connection resets before the client sees the answer, twice."
      }
    ],
    "howItWorks": "A request passes through layers: a component asks a data hook or service, which calls the API layer, which adds auth, applies a timeout, sends the request, maps the status code to a typed result or error, and hands it back. The caller renders loading, data or error from that result.",
    "whyItExists": "Networks fail in ways local function calls never do. Without deliberate handling, users see frozen spinners, duplicate charges and cryptic crashes, and customers blame your product, not their network.",
    "whenToUse": "Use a shared API layer with timeouts, typed errors and conditional retries for every browser-to-backend call. Add idempotency keys on any create or payment action that could be retried, and cancellation wherever inputs change quickly (search, filters, navigation).",
    "whenNotToUse": "Never retry 4xx, or non-idempotent calls without an idempotency key. Do not build your own retry, cache and dedupe code if a mature client or query library already does it; hand-rolled versions are the usual source of subtle bugs.",
    "commonMistakes": [
      "Assuming fetch rejects on HTTP errors; a 500 resolves, and then response.json() throws a confusing error on an HTML error page.",
      "Retrying POST requests without an idempotency key, which duplicates orders, emails or charges.",
      "Retrying immediately and forever, which hammers a struggling backend; use backoff, jitter and a cap.",
      "No timeout, so a stalled connection leaves the spinner on forever.",
      "Trusting the response shape and crashing deep in a component when a field is missing; validate at the boundary."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For each status (200, 204, 400, 401, 404, 409, 429, 500, 503) and for a network timeout, say whether the front end should retry, and what the user should see. Explain which are safe to retry for POST."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a fetchJson helper that adds a timeout with AbortController, throws a typed error carrying status and body on non-2xx, and parses JSON only when the content type says JSON. Test it against a local node:http server."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a customer search page calling a mock API with debounced input, cancelling the previous request on each keystroke, and showing loading, empty and error states with a retry button."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: build a mock server that randomly returns 503, hangs or drops the response after processing. Run the checkout flow with and without idempotency keys and count duplicate orders."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page API client standard for the customer's team: required timeout values, which errors retry, how idempotency keys are generated and sent, how errors map to user messages."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why does fetch not throw on a 404 or 500, and what do you do about it?",
        "answer": "fetch rejects only when the request cannot complete (network failure, abort). Any HTTP response, including errors, resolves."
      },
      {
        "question": "How do you make a retried POST safe?",
        "answer": "Generate a unique idempotency key per user action and send it in a header. The server stores the result under that key and returns it for repeats instead of acting again."
      },
      {
        "question": "What are exponential backoff and jitter, and why both?",
        "answer": "Backoff increases the wait between retries (for example 1s, 2s, 4s) so a struggling server gets room to recover. Jitter adds randomness so many clients that failed together do not retry together."
      },
      {
        "question": "The customer reports that a button sometimes charges cards twice. How do you debug it?",
        "answer": "Check server logs for two requests with close timestamps and compare their keys and headers. Likely causes are double clicks, client retry after a timeout, or a proxy retry."
      },
      {
        "question": "When would you cancel a request, and how?",
        "answer": "When the result is no longer wanted: the user typed again, changed filters, or left the page. Use AbortController and pass its signal to fetch; the promise rejects with an AbortError, which you ignore rather than show as an error."
      },
      {
        "question": "How would you handle a 429 Too Many Requests from a customer's API?",
        "answer": "Respect the Retry-After header if present, otherwise back off exponentially with jitter. Reduce client concurrency, batch or cache requests, and tell the customer if their rate limit is too low for the use case."
      }
    ],
    "relatedTopics": [
      "state-management",
      "authentication-flows",
      "real-time-ui-updates",
      "error-boundaries",
      "frontend-testing"
    ],
    "keywords": [
      "fetch",
      "AbortController",
      "retry",
      "backoff",
      "idempotency key",
      "timeout",
      "CORS",
      "pagination"
    ]
  },
  {
    "id": "authentication-flows",
    "title": "Authentication flows",
    "level": "beginner",
    "description": "Phase 16 (Frontend): how a browser app signs users in, keeps the session safe and handles expiry and refresh.",
    "explanation": "**Authentication** (authn) proves who the user is; **authorization** (authz) decides what they may do. The browser never decides either: it only carries proof to the server, and the server checks on every request. Anything checked only in front-end code (hiding a button, a client-side route guard) is user experience, not security.\n\nTwo common ways to keep a session:\n- **Server session cookie**: after login the server stores the session and sends a random id in a cookie. Set it `HttpOnly` (JavaScript cannot read it), `Secure` (HTTPS only) and `SameSite=Lax` or `Strict` (limits cross-site sending, which blocks most CSRF). Simple and hard to steal via XSS (cross-site scripting).\n- **Tokens**: the client sends `Authorization: Bearer <access token>`, often a JWT (JSON Web Token: signed claims the server can verify without a lookup). Access tokens are short-lived (minutes) and paired with a longer-lived **refresh token**. Storing tokens in `localStorage` exposes them to any injected script; keeping them in memory, or in an HttpOnly cookie via a backend-for-frontend (BFF), is commonly safer.\n\nFor \"Sign in with Google/Okta/Entra\" you use **OAuth 2.0 / OpenID Connect (OIDC)**. For browser and mobile apps the recommended flow is the **authorization code flow with PKCE** (Proof Key for Code Exchange): the app creates a random **code verifier**, sends its hash (the **challenge**) when redirecting to the identity provider, gets back a short-lived **code**, and exchanges code plus verifier for tokens. An attacker who steals the code cannot use it without the verifier. A random **state** value, checked on return, stops forged callbacks.\n\n**What actually goes wrong in production**\n- **Refresh stampede.** Ten parallel calls get 401 and each refreshes; with rotation the second refresh fails and the user is logged out at random. Fix: single-flight refresh.\n- **Infinite redirect loop.** Callback fails, the app redirects to login, login redirects back. Fix: show an error page on callback failure, never auto-redirect from the error state, and verify cookie domain, SameSite and redirect URIs.",
    "analogy": "Like a wristband at a festival: you prove who you are once at the gate, then show the wristband everywhere; it expires, and the staff, not you, decide which areas it opens.",
    "examples": [
      {
        "title": "Single-flight token refresh on 401",
        "code": "function createAuthClient(refreshToken, request) {\n  let token = \"t0\";\n  let refreshing = null;\n  function refresh() {\n    refreshing ??= refreshToken()\n      .then((fresh) => (token = fresh))\n      .finally(() => (refreshing = null));\n    return refreshing;\n  }\n  return async function authedRequest(path) {\n    let response = await request(path, token);\n    if (response.status === 401) {\n      await refresh();\n      response = await request(path, token);\n    }\n    return response;\n  };\n}\nlet refreshCalls = 0;\nconst refreshToken = async () => {\n  refreshCalls++;\n  await new Promise((resolve) => setTimeout(resolve, 20));\n  return \"t1\";\n};\nconst request = async (path, token) => ({ status: token === \"t1\" ? 200 : 401, path, token });\nconst authed = createAuthClient(refreshToken, request);\nPromise.all([authed(\"/a\"), authed(\"/b\"), authed(\"/c\")]).then((results) => {\n  console.log(results.map((r) => r.path + \":\" + r.status + \":\" + r.token).join(\" \"));\n  console.log(\"refresh calls:\", refreshCalls);\n});",
        "language": "javascript",
        "explanation": "Runs in Node with fake request and refresh functions. Three requests fail with 401 at the same moment; only one refresh call is made and all three retry with the new token.",
        "walkthrough": [
          {
            "code": "let refreshing = null;",
            "explanation": "Holds the refresh in progress, or null if none."
          },
          {
            "code": "refreshing ??= refreshToken()",
            "explanation": "If a refresh is already running, reuse its promise; otherwise start one. This is the single-flight guard."
          },
          {
            "code": ".finally(() => (refreshing = null));",
            "explanation": "Clear the guard when done (success or failure) so a later expiry can refresh again."
          },
          {
            "code": "if (response.status === 401) {\n      await refresh();",
            "explanation": "On 401, wait for a fresh token (shared with any other waiting request)."
          }
        ]
      },
      {
        "title": "Failure case: PKCE start and callback validation",
        "code": "const { createHash, randomBytes } = require(\"node:crypto\");\n\nconst base64Url = (buffer) => buffer.toString(\"base64url\");\n\nfunction startLogin() {\n  const verifier = base64Url(randomBytes(32));\n  const state = base64Url(randomBytes(16));\n  const challenge = base64Url(createHash(\"sha256\").update(verifier).digest());\n  return { verifier, state, url: \"https://idp.example/authorize?code_challenge=\" + challenge + \"&code_challenge_method=S256&state=\" + state };\n}\n\nfunction handleCallback(saved, callbackUrl) {\n  const params = new URL(callbackUrl).searchParams;\n  if (params.get(\"state\") !== saved.state) throw new Error(\"state mismatch: possible forged callback\");\n  const code = params.get(\"code\");\n  if (!code) throw new Error(\"missing code: \" + (params.get(\"error\") ?? \"unknown error\"));\n  return { code, codeVerifier: saved.verifier };\n}\n\nconst saved = startLogin();\nconsole.log(\"challenge length:\", new URL(saved.url).searchParams.get(\"code_challenge\").length);\nconsole.log(\"ok:\", handleCallback(saved, \"https://app.example/cb?code=abc&state=\" + saved.state).code);\nfor (const bad of [\"https://app.example/cb?code=abc&state=evil\", \"https://app.example/cb?error=access_denied&state=\" + saved.state]) {\n  try {\n    handleCallback(saved, bad);\n  } catch (error) {\n    console.log(\"rejected:\", error.message);\n  }\n}",
        "language": "javascript",
        "explanation": "Runs in Node (built-in crypto). It creates a verifier, an S256 challenge and a state, accepts a correct callback and rejects a forged state and a provider error (user denied access)."
      }
    ],
    "howItWorks": "Authorization code with PKCE: the app generates verifier, challenge and state and stores verifier and state for the round trip. It redirects to the provider, where the user signs in (and perhaps consents). The provider redirects back with `code` and `state`.",
    "whyItExists": "Users need to sign in once and stay signed in without the app ever handling their password, and companies want one central login (SSO) with central revocation. These flows give that, with the trade-off of redirects, expiry and more moving parts to get right.",
    "whenToUse": "Use authorization code with PKCE and an established identity provider (Okta, Entra ID, Auth0, Cognito, Google) when customers expect SSO. Use a server session cookie for a classic same-site web app, and consider a BFF so tokens never reach browser JavaScript.",
    "whenNotToUse": "Do not build your own password storage or token issuing unless there is no alternative; use a provider or a vetted library. Do not use the implicit flow, put long-lived tokens in localStorage, or rely on front-end route guards as protection.",
    "commonMistakes": [
      "Treating a hidden button or client route guard as access control; the API must check permission on every request.",
      "Storing long-lived tokens in localStorage, where any XSS can read them.",
      "Skipping the state check or PKCE, which leaves the callback open to forgery and code interception.",
      "Letting parallel 401s each trigger a refresh, which breaks refresh-token rotation and logs users out.",
      "Putting tokens in URLs or logs, where they leak through history, referrers and monitoring tools."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the authorization code with PKCE flow with three actors (browser app, identity provider, API). Mark where the verifier, challenge, state, code and tokens appear, and which of them an attacker who sees the redirect URL could use."
      },
      {
        "difficulty": "Medium",
        "prompt": "Using node:http, build a tiny server that issues a session cookie with HttpOnly, Secure and SameSite flags on login, and a /me endpoint that returns 401 without it. Verify the flags with curl -i."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a small app with a login page, a protected page and a logout button against a mock identity provider, with the access token held in memory and a single-flight refresh on 401."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: expire the token mid-session, fire ten parallel requests, rotate refresh tokens on the mock server, and observe the failure without single-flight. Also test a forged state and a denied consent screen."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook for sign-in problems at a customer: checklist for redirect URI mismatch, clock skew on token expiry, cookie domain and SameSite issues, and CORS credentials, plus what to collect without capturing tokens."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between authentication and authorization?",
        "answer": "Authentication establishes who the user is; authorization decides what that user may do. The API enforces both on every request."
      },
      {
        "question": "Where should a browser app store its tokens?",
        "answer": "There is no perfect answer. localStorage is exposed to any XSS."
      },
      {
        "question": "Why PKCE, and what does the state parameter do?",
        "answer": "PKCE binds the authorization code to a secret only the original app knows, so a stolen code is useless; it is the recommended flow for public clients like SPAs. State is an unguessable value saved before the redirect and compared on return, which stops forged callbacks (login CSRF)."
      },
      {
        "question": "Users are randomly logged out when the dashboard loads. What is your hypothesis?",
        "answer": "A refresh stampede: parallel requests get 401 together, each refreshes, and rotated refresh tokens invalidate each other. Confirm in server logs for duplicate refresh calls with one token."
      },
      {
        "question": "How does a cookie session differ from a JWT for a customer deployment?",
        "answer": "A cookie session stores state server-side, so revocation is instant but each request needs a lookup and sticky or shared storage. A JWT is verified without a lookup, which scales and works across services, but revocation is hard until expiry, so you keep lifetimes short."
      },
      {
        "question": "A customer wants SSO with their identity provider. What do you ask and do?",
        "answer": "Ask which protocol (OIDC or SAML), which flows and claims they provide, redirect URIs per environment, how users and roles map, how logout and deprovisioning work, and who owns client secrets. Use a vetted library, test with a sandbox tenant first, and document certificate or secret rotation dates."
      }
    ],
    "relatedTopics": [
      "api-integration-patterns",
      "state-management",
      "real-time-ui-updates",
      "websocket-clients",
      "error-boundaries"
    ],
    "keywords": [
      "OAuth",
      "OIDC",
      "PKCE",
      "JWT",
      "session cookie",
      "refresh token",
      "SSO",
      "CSRF"
    ]
  },
  {
    "id": "real-time-ui-updates",
    "title": "Real-time UI updates",
    "level": "beginner",
    "description": "Phase 16 (Frontend): choosing between polling, server-sent events and WebSockets to keep a screen fresh, and recovering when the connection drops.",
    "explanation": "A page loaded over HTTP is a snapshot. **Real-time updates** keep that snapshot fresh without the user refreshing: a job finishing, a new chat message, a price change. The first question is not how, but how fresh it must be, because stricter freshness costs more connections, servers and complexity.\n\nThree common mechanisms:\n- **Polling**: the client asks every N seconds. Simple, works through every proxy, easy to cache, but wasteful and delayed up to N seconds. **Long polling** holds a request open until there is news.\n- **Server-Sent Events (SSE)**: one long-lived HTTP response where the server pushes text events one way (`EventSource` in the browser). Built-in automatic reconnect, event ids and `Last-Event-ID` resume. Server to client only.\n- **WebSockets**: one persistent, two-way connection after an HTTP upgrade. Best for chat, collaboration and games where the client also sends often. You build reconnect, heartbeats and message framing yourself (or use a library).\n\nThe hard part is not receiving events, it is staying **correct** while the connection misbehaves. Connections drop silently (laptop sleeps, Wi-Fi changes), events arrive twice or out of order after reconnect, and events missed while offline are gone. The robust pattern: give every event a **sequence number or id**, ignore duplicates, and when you see a gap or after reconnect, **refetch a snapshot** (a normal API call) and continue from its sequence. Events are hints that something changed; the snapshot is the truth.\n\n**What actually goes wrong in production**\n- **Reconnect storm.** A deploy drops 10,000 connections and they all reconnect at once. Fix: exponential backoff with jitter on the client, and connection limits on the server.\n- **Silent dead connection.** The socket looks open but nothing arrives because a proxy or NAT dropped it. Fix: heartbeats or periodic server pings, and a client timeout that forces reconnect.",
    "analogy": "Polling is checking the mailbox every few minutes, SSE is a radio broadcast you can only listen to, and a WebSocket is a phone call where both sides can talk.",
    "examples": [
      {
        "title": "Parsing a Server-Sent Events stream",
        "code": "function createSseParser(onEvent) {\n  let buffer = \"\";\n  return function feed(chunk) {\n    buffer += chunk;\n    const frames = buffer.split(\"\\n\\n\");\n    buffer = frames.pop();\n    for (const frame of frames) {\n      const event = { type: \"message\", data: [], id: undefined };\n      for (const line of frame.split(\"\\n\")) {\n        if (line.startsWith(\":\") || line === \"\") continue;\n        const colon = line.indexOf(\":\");\n        const field = colon === -1 ? line : line.slice(0, colon);\n        const value = colon === -1 ? \"\" : line.slice(colon + 1).replace(/^ /, \"\");\n        if (field === \"data\") event.data.push(value);\n        else if (field === \"event\") event.type = value;\n        else if (field === \"id\") event.id = value;\n      }\n      if (event.data.length) onEvent({ ...event, data: event.data.join(\"\\n\") });\n    }\n  };\n}\n\nconst feed = createSseParser((event) => console.log(JSON.stringify(event)));\nfeed(\"id: 1\\nevent: order\\ndata: {\\\"status\\\":\");\nfeed(\"\\\"paid\\\"}\\n\\n: keep-alive\\n\\nid: 2\\ndata: line one\\n\");\nfeed(\"data: line two\\n\\n\");",
        "language": "javascript",
        "explanation": "Runs in Node. SSE is plain text: fields like id, event and data, with events separated by a blank line.",
        "walkthrough": [
          {
            "code": "buffer += chunk;\n    const frames = buffer.split(\"\\n\\n\");",
            "explanation": "Append the new chunk, then split on blank lines, which end each event."
          },
          {
            "code": "buffer = frames.pop();",
            "explanation": "The last piece may be an unfinished event, so keep it in the buffer for the next chunk."
          },
          {
            "code": "if (line.startsWith(\":\") || line === \"\") continue;",
            "explanation": "Lines starting with a colon are comments (keep-alive pings); skip them."
          },
          {
            "code": "if (field === \"data\") event.data.push(value);",
            "explanation": "Several data lines in one event are joined later with newlines."
          }
        ]
      },
      {
        "title": "Failure case: duplicates and gaps after reconnect",
        "code": "function createLiveList(fetchSnapshot) {\n  let lastSeq = 0, items = new Map(), resyncing = false;\n  async function resync() {\n    resyncing = true;\n    const snapshot = await fetchSnapshot();\n    items = new Map(snapshot.items.map((item) => [item.id, item]));\n    lastSeq = snapshot.seq;\n    resyncing = false;\n  }\n  return {\n    async onEvent(event) {\n      if (resyncing || event.seq <= lastSeq) return;\n      if (event.seq !== lastSeq + 1) return resync();\n      items.set(event.item.id, event.item);\n      lastSeq = event.seq;\n    },\n    resync,\n    view: () => [...items.values()].map((i) => i.id + \"=\" + i.status).join(\", \"),\n  };\n}\nconst a = (status) => ({ id: \"a\", status }), b = (status) => ({ id: \"b\", status });\nconst snapshots = [{ seq: 4, items: [a(\"done\"), b(\"paid\")] }, { seq: 8, items: [a(\"refunded\"), b(\"shipped\")] }];\nconst list = createLiveList(async () => snapshots.shift());\n(async () => {\n  await list.resync();\n  for (const seq of [5, 5]) await list.onEvent({ seq, item: b(\"shipped\") });\n  console.log(\"after duplicate:\", list.view());\n  await list.onEvent({ seq: 8, item: a(\"refunded\") });\n  console.log(\"after gap:\", list.view());\n})();",
        "language": "javascript",
        "explanation": "Runs in Node. Events carry a sequence number."
      }
    ],
    "howItWorks": "}`. If the connection drops, `EventSource` reconnects and sends `Last-Event-ID`, so the server can replay what was missed (if it keeps a short buffer). With WebSockets, an HTTP request upgrades to a persistent two-way connection, and your code defines message formats, ping/pong and reconnect.",
    "whyItExists": "Users expect screens to reflect reality, and refreshing by hand is a poor experience for job status, alerts and collaboration. Push mechanisms avoid the cost and delay of constant polling, in exchange for connection management and recovery logic.",
    "whenToUse": "Poll for slowly changing data where a few seconds of delay is fine, use SSE for one-way pushes such as notifications, progress and streamed AI responses, and use WebSockets when the client also sends frequent messages. Pick the simplest one that meets the freshness requirement.",
    "whenNotToUse": "Do not use WebSockets for something a 10-second poll solves; you inherit reconnect, scaling and proxy problems. Do not rely on push alone for correctness: always have a snapshot endpoint, and avoid long-lived connections where the customer's proxy or load balancer cannot support them.",
    "commonMistakes": [
      "Trusting the stream to be complete and ordered, instead of using ids or sequence numbers with a snapshot fallback.",
      "Reconnecting immediately in a tight loop with no backoff or jitter, which makes outages worse.",
      "No heartbeat or timeout, so a silently dead connection leaves a frozen screen that looks live.",
      "Polling in background tabs or without a stop condition, wasting battery and server capacity.",
      "Applying every event straight to the DOM at high rates and freezing the page; batch or throttle updates."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For five features (order status page, chat, stock ticker, upload progress, admin audit log), choose polling, SSE or WebSocket, and state in one sentence the freshness requirement and failure behaviour that drove the choice."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a node:http server with a /events SSE endpoint that sends an id and a counter every second, and use the parser from the example against its response stream. Stop and restart it and resume from Last-Event-ID."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a job progress page that polls a mock endpoint with exponential backoff on errors, pauses when the tab is hidden, stops when the job finishes, and shows a clear stale or offline indicator."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: drop the connection mid-stream, send duplicate and out-of-order events, and restart the server so all clients reconnect together. Measure how the UI recovers with and without sequence numbers, snapshot resync and jittered backoff."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record for the customer: the freshness requirement, the mechanism chosen and rejected alternatives, expected connection counts, proxy and timeout constraints, and the monitoring you would watch."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Compare polling, SSE and WebSockets.",
        "answer": "Polling is the simplest and most compatible but delayed and wasteful. SSE is a one-way server push over plain HTTP with automatic reconnect and resume."
      },
      {
        "question": "How do you make a real-time UI correct after a reconnect?",
        "answer": "Assume you missed events. Use sequence numbers or ids, drop duplicates, and on any gap or reconnect refetch a snapshot and resume from its position."
      },
      {
        "question": "What is a reconnect storm and how do you prevent it?",
        "answer": "After a server restart or network blip, all clients reconnect at the same moment and overload the service. Use exponential backoff with random jitter on the client, cap attempts, and add server-side rate limits and gradual draining on deploy."
      },
      {
        "question": "Why might SSE or WebSockets fail only at a customer's site?",
        "answer": "Corporate proxies may buffer responses, strip upgrade headers, or close idle connections after a fixed time, and load balancers have idle timeouts. Verify with a heartbeat shorter than the timeout, test through their proxy, and have a polling fallback if streaming is blocked."
      },
      {
        "question": "How would you scale to 50,000 concurrent live connections?",
        "answer": "Connections are cheap per client but add up in memory and file descriptors, so use an event-driven server, raise limits, and put a pub/sub layer (such as Redis or a message broker) behind it so any node can deliver any event. Shed load with backoff and keep per-connection work small."
      },
      {
        "question": "A dashboard looks live but is hours out of date. How do you diagnose it?",
        "answer": "Check whether the connection is actually open and receiving (network tab, server connection count), whether heartbeats arrive, and whether events carry timestamps the UI can compare to the clock. Likely causes are a silently dropped connection with no timeout, or a stuck reconnect loop."
      }
    ],
    "relatedTopics": [
      "websocket-clients",
      "api-integration-patterns",
      "state-management",
      "authentication-flows",
      "frontend-performance"
    ],
    "keywords": [
      "polling",
      "SSE",
      "WebSocket",
      "EventSource",
      "Last-Event-ID",
      "reconnect",
      "heartbeat",
      "backoff"
    ]
  },
  {
    "id": "websocket-clients",
    "title": "WebSocket clients",
    "level": "beginner",
    "description": "Phase 16 (Frontend): writing a WebSocket client that reconnects with backoff, survives bad, duplicate and missed messages, and cleans up.",
    "explanation": "A **WebSocket** is one long-lived, two-way connection between browser and server. It starts as an HTTP request that is upgraded (the handshake); afterwards either side can send **messages** at any time. It suits chat, live dashboards and streamed AI output.\n\nThe key mental model: a WebSocket is **not reliable delivery, just a pipe that can break without telling you**. The browser API gives `open`, `message`, `error` and `close` events but does **not** reconnect, acknowledge anything or tell you what you missed. All of that is your client's job.\n\nA production client therefore has five parts:\n- **Reconnect with exponential backoff and jitter**: wait roughly `base * 2^attempt` up to a cap, then pick a random time below that ceiling. Jitter stops thousands of clients retrying in lockstep after a restart (a thundering herd).\n- **Treat every message as untrusted input**.\n- **Resume, do not restart**: number messages, remember the last one applied, and on reconnect ask for everything after it (or refetch a snapshot).\n- **Detect dead connections**: a silent network drop may never fire `close`, so use application heartbeats (ping, expect a pong within a deadline) and close the socket yourself if none arrives.\n- **Own the lifecycle**: close the socket and cancel timers when the component unmounts or the user logs out.\n\nThe browser cannot set custom headers on the handshake, so auth is commonly a short-lived token in the URL or first message, or cookies; a rejected token should stop retries.\n\n**What actually goes wrong in production**\n\n- **Reconnect storm**: a deploy restarts the server and every client retries every second, so the fresh server is knocked over again. Fix: backoff with full jitter and a cap; reset the counter only after a stable connection.\n- **Silent half-open connection**: the laptop switches Wi-Fi, the socket never closes, the UI shows stale data as if live. Fix: heartbeat deadline and a visible \"reconnecting\" state.\n- **Gaps and duplicates after reconnect**: messages sent during the outage are lost, or replayed ones are applied twice (a balance counted double). Fix: sequence numbers, dedupe, and resync from `lastSeq` or a snapshot on a gap.",
    "analogy": "It is like a phone call that can drop without either side noticing: you redial after a growing pause, and tell the other person the last thing you heard so they repeat only what you missed.",
    "examples": [
      {
        "title": "Backoff with jitter and safe parsing",
        "code": "function backoffDelay(attempt, random = Math.random, baseMs = 500, capMs = 30000) {\n  const ceiling = Math.min(capMs, baseMs * 2 ** attempt);\n  return Math.floor(random() * ceiling);\n}\n\nfunction parseMessage(raw) {\n  try {\n    const message = JSON.parse(raw);\n    return message && typeof message.type === \"string\" ? message : null;\n  } catch {\n    return null;\n  }\n}\n\nlet seed = 7;\nconst seededRandom = () => (seed = (seed * 16807) % 2147483647) / 2147483647;\n\nfor (let attempt = 0; attempt < 8; attempt++) {\n  console.log(`attempt ${attempt}: wait ${backoffDelay(attempt, seededRandom)} ms`);\n}\nconsole.log(parseMessage('{\"type\":\"tick\",\"n\":1}'));\nconsole.log(parseMessage(\"not json\"));\nconsole.log(parseMessage('{\"n\":1}'));",
        "explanation": "Runs as is under Node (uses a seeded random so output is repeatable). Bad input returns null instead of throwing.",
        "walkthrough": [
          {
            "code": "const ceiling = Math.min(capMs, baseMs * 2 ** attempt);",
            "explanation": "The maximum wait doubles every failure (500, 1000, 2000 ms...) but never exceeds the cap, so a long outage does not mean hour-long waits."
          },
          {
            "code": "return Math.floor(random() * ceiling);",
            "explanation": "Full jitter: pick anywhere between 0 and the ceiling so many clients spread out instead of retrying together. The random source is injectable so tests are deterministic."
          },
          {
            "code": "const message = JSON.parse(raw);",
            "explanation": "Network data is untrusted. JSON.parse throws on malformed text, so it sits inside try."
          },
          {
            "code": "return message && typeof message.type === \"string\" ? message : null;",
            "explanation": "Valid JSON is not enough; check the minimal shape you rely on. null means \"drop it\"."
          }
        ]
      },
      {
        "title": "Failure case: duplicates, bad frames and gaps",
        "code": "function createFeed() {\n  let lastSeq = 0;\n  const seen = new Set();\n  const applied = [];\n\n  function onMessage(raw) {\n    let message;\n    try { message = JSON.parse(raw); } catch { return \"dropped: bad json\"; }\n    if (!Number.isInteger(message.seq)) return \"dropped: no seq\";\n    if (seen.has(message.seq)) return `ignored: duplicate ${message.seq}`;\n    if (message.seq > lastSeq + 1) return `gap: have ${lastSeq}, got ${message.seq}, resync from ${lastSeq}`;\n    seen.add(message.seq);\n    lastSeq = message.seq;\n    applied.push(message.body);\n    return `applied ${message.seq}`;\n  }\n  return { onMessage, resumeFrom: () => lastSeq, applied };\n}\n\nconst feed = createFeed();\nconst incoming = [\n  '{\"seq\":1,\"body\":\"a\"}',\n  '{\"seq\":2,\"body\":\"b\"}',\n  \"{oops\",\n  '{\"seq\":2,\"body\":\"b\"}',\n  '{\"seq\":5,\"body\":\"e\"}',\n  '{\"seq\":3,\"body\":\"c\"}',\n];\nfor (const raw of incoming) console.log(feed.onMessage(raw));\nconsole.log(\"reconnect with ?since=\" + feed.resumeFrom(), feed.applied);",
        "explanation": "Runs as is. A bad frame is dropped, a replayed seq 2 is ignored, seq 5 arriving before 3 and 4 is detected as a gap, and 3 is then applied. The reconnect URL carries resumeFrom()."
      }
    ],
    "howItWorks": "1. Open: `new WebSocket(url)`; the HTTP upgrade handshake completes and `open` fires. Send auth and a `since=lastSeq` subscription.\n2. Receive: each `message` event is parsed, validated, deduplicated by seq or id, and applied in order.\n3. Heartbeat: send a ping on an interval; if no pong or message arrives within the deadline, call `socket.close()` yourself.\n4. Close or error: `close` fires with a code. Normal or auth-failure codes stop retrying; others schedule a reconnect after a jittered backoff.\n5. Resume from the last applied seq, or fetch a snapshot first.\n6. Teardown: on unmount set a `stopped` flag, clear timers and close the socket.",
    "whyItExists": "Plain HTTP is request-response: the server cannot push data, so apps used polling, which wastes requests and adds delay. WebSockets give low-latency push over one connection. The price is that you now own connection state, which HTTP quietly handled for you.",
    "whenToUse": "Use WebSockets for frequent server-to-client or two-way traffic: chat, collaborative editing, live metrics, streamed AI output. Keep the logic in one tested client module.",
    "whenNotToUse": "If updates are rare, polling every 30 seconds is simpler and works through every proxy. If data only flows server to client, SSE gives automatic reconnect and `Last-Event-ID` resume for free. Where long connections are not possible (some serverless setups), use a managed realtime service or polling.",
    "commonMistakes": [
      "Reconnecting immediately in a loop with no backoff or jitter, which turns an outage into a self-inflicted denial of service.",
      "Calling JSON.parse on incoming data without try/catch, so one malformed frame breaks the handler.",
      "Assuming the `close` event always fires; silent drops need a heartbeat deadline.",
      "Reconnecting without resuming, so the UI silently misses events, or replaying without dedupe so events apply twice.",
      "Opening a socket in a React effect without cleanup, leaking one connection per render or navigation."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the client lifecycle as a state diagram (connecting, open, reconnecting, stopped). Mark which closes must never retry."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a small reconnecting client class with injectable socket factory and timer functions. Unit test that delays grow, are capped and reset after a stable connection."
      },
      {
        "difficulty": "Medium",
        "prompt": "Build a live order-status panel against a tiny local WebSocket server (the ws package or Node http upgrade). Add sequence numbers and a connection badge."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: kill the server, block the network in dev tools, send duplicate, out-of-order and malformed frames, and restart 200 simulated clients at once. Show data stays correct."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook for your realtime client: protocol (message shapes, seq rules), auth, backoff constants and why, heartbeat deadline, metrics, and the first checks for stale data."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why does a WebSocket client need its own reconnect logic?",
        "answer": "The browser API reports `close` but never reconnects, queues or resumes. Servers restart, networks change and proxies drop idle connections, so a client without reconnect goes stale after the first blip."
      },
      {
        "question": "Explain exponential backoff with jitter and why jitter matters.",
        "answer": "Wait time ceiling grows geometrically per failed attempt up to a cap, and the actual wait is random below the ceiling. Without jitter, every client that lost connection at the same moment retries at the same moments and hammers the recovering server."
      },
      {
        "question": "A user says the dashboard looks live but the numbers are 10 minutes old. What do you check?",
        "answer": "Suspect a half-open connection with no heartbeat deadline, so `close` never fired. Check whether the client sends pings and acts on missing pongs, whether a proxy idle timeout is shorter than the ping interval, and whether the UI shows a last-updated or connection state."
      },
      {
        "question": "How do you avoid losing or double-applying messages across a reconnect?",
        "answer": "Give messages monotonically increasing ids per stream, store the last applied one, and subscribe with `since`. Dedupe by id and apply in order; on a gap, refetch a snapshot over HTTP."
      },
      {
        "question": "WebSocket or SSE for streaming LLM output to a browser?",
        "answer": "If it is one-way server to client, SSE is often simpler: plain HTTP, automatic reconnect and works with standard proxies. WebSockets fit when the client also sends frequent messages (typing, cancel, audio)."
      },
      {
        "question": "How would you authenticate a WebSocket given browsers cannot set headers on the handshake?",
        "answer": "Commonly with cookies for same-site apps, or a short-lived single-use token obtained over HTTPS and passed in the URL or first message. Validate it on the server before subscribing anything, expire it quickly, and avoid logging URLs that contain it."
      }
    ],
    "relatedTopics": [
      "real-time-ui-updates",
      "api-integration-patterns",
      "browser-rendering-lifecycle",
      "error-boundaries"
    ],
    "keywords": [
      "websocket",
      "reconnect",
      "exponential backoff",
      "jitter",
      "heartbeat",
      "sequence number",
      "SSE",
      "realtime"
    ]
  },
  {
    "id": "frontend-performance",
    "title": "Frontend performance",
    "level": "beginner",
    "description": "Phase 16 (Frontend): making pages load fast and feel responsive by measuring first, then fixing the biggest cost.",
    "explanation": "Users judge speed in two ways: how soon they see useful content, and how quickly the page reacts when they touch it. Google's **Core Web Vitals** measure this: **LCP** (Largest Contentful Paint, when the biggest visible element appears), **INP** (Interaction to Next Paint, how long the page takes to respond to clicks and keys) and **CLS** (Cumulative Layout Shift, how much content jumps around). Commonly cited \"good\" thresholds are LCP under 2.5 s, INP under 200 ms and CLS under 0.1, measured at the 75th percentile of real users.\n\nThe mental model: the browser has one **main thread** that runs your JavaScript, style and layout, and painting. Anything that holds the thread for more than about 50 ms is a **long task** and makes the page feel frozen. So performance work has two halves: **send and parse less** (network, bytes, JavaScript execution) and **keep the main thread free** (split work, move it to a Web Worker, avoid layout thrashing).\n\n**Measure first.** Lab tools (Lighthouse, the browser performance panel) give repeatable traces on your machine. **Field data** (real-user monitoring, the `PerformanceObserver` API, the CrUX dataset) shows what customers on slow phones and bad networks actually get. Test with CPU and network throttling; customers often run old laptops and proxies. Fix the largest cost the trace shows, not what you guess.\n\nFixes, usually in order of payoff: ship less JavaScript (route-level code splitting, remove unused libraries, check the bundle with an analyzer); compress (gzip or brotli) and cache static files with content-hashed names and long lifetimes; size and lazy-load images, and set `width` and `height` so space is reserved; break up long tasks; virtualize long lists; debounce expensive handlers.\n\n**What actually goes wrong in production**\n\n- **Bundle creep**: each sprint adds a library and nobody notices the app is now 2 MB. Fix: a size budget enforced in CI that fails the build, plus bundle diffs in PRs.\n- **Fast on the dev machine, slow for the customer**: a 5,000-row table renders instantly locally and freezes a low-end device. Fix: test with CPU throttling and production-sized data, paginate or virtualize.\n- **Caching mistakes**: a long cache lifetime on an unhashed `app.js` means customers keep running old code after a deploy, while `no-store` on everything makes every visit slow. Fix: hashed filenames cached for a year, and a short or revalidated lifetime for the HTML entry file.",
    "analogy": "It is like packing for a trip: carry only what you need right now and fetch the rest when you arrive, and never make everyone wait while you pack one huge suitcase.",
    "examples": [
      {
        "title": "Long task versus chunked work",
        "code": "const busy = (ms) => { for (const end = performance.now() + ms; performance.now() < end;); };\nconst pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));\n\nasync function blocking(items) {\n  for (let i = 0; i < items; i++) busy(2);\n}\nasync function chunked(items, chunkSize = 5) {\n  for (let i = 0; i < items; i += chunkSize) {\n    for (let j = i; j < Math.min(items, i + chunkSize); j++) busy(2);\n    await pause(0);\n  }\n}\nasync function measure(label, work) {\n  let last = performance.now();\n  let worst = 0;\n  const timer = setInterval(() => {\n    const now = performance.now();\n    worst = Math.max(worst, now - last);\n    last = now;\n  }, 10);\n  await work(100);\n  await pause(15);\n  clearInterval(timer);\n  console.log(`${label}: worst gap between ticks ${Math.round(worst)} ms`);\n}\n\n(async () => {\n  await measure(\"one long task\", blocking);\n  await measure(\"chunked tasks\", chunked);\n})();",
        "explanation": "Runs as is under Node. A timer that should tick every 10 ms measures how long the thread was unavailable. 100 items of 2 ms each as one task block the event loop for about 200 ms; processing 5 at a time and yielding keeps the worst gap near the timer interval. Exact numbers vary by machine.",
        "walkthrough": [
          {
            "code": "const busy = (ms) => { ... performance.now() ... };",
            "explanation": "Simulates CPU-bound work (parsing, rendering a row) by spinning for ms milliseconds."
          },
          {
            "code": "for (let i = 0; i < items; i++) busy(2);",
            "explanation": "The blocking version does all the work in one go, so nothing else (input, paint, timers) can run until it finishes."
          },
          {
            "code": "await pause(0);",
            "explanation": "After each chunk, yield to the event loop. In a browser the same idea uses setTimeout, requestIdleCallback or scheduler.yield where available."
          },
          {
            "code": "setInterval(() => { worst = Math.max(worst, now - last); ... }, 10);",
            "explanation": "A heartbeat timer stands in for \"the page staying responsive\". A big gap between ticks means the thread was blocked."
          }
        ]
      },
      {
        "title": "Failure case: a bundle budget that fails the build",
        "code": "const { gzipSync } = require(\"node:zlib\");\n\nconst budgets = { \"app.js\": 60000, \"vendor.js\": 30000 };\n\nconst bundles = {\n  \"app.js\": \"const route = \" + JSON.stringify(Array.from({ length: 400 }, (_, i) => \"page\" + i)),\n  \"vendor.js\": Array.from({ length: 6000 }, (_, i) => `function f${i}(a){return a*${i}+${(i * 7919) % 1013};}`).join(\"\\n\"),\n};\n\nlet failed = false;\nfor (const [name, source] of Object.entries(bundles)) {\n  const gzipped = gzipSync(source).length;\n  const limit = budgets[name];\n  const ok = gzipped <= limit;\n  failed ||= !ok;\n  console.log(`${ok ? \"ok  \" : \"FAIL\"} ${name}: ${gzipped} B gzip (budget ${limit})`);\n}\nprocess.exitCode = failed ? 1 : 0;",
        "explanation": "Runs as is; the synthetic vendor bundle exceeds its budget so the script prints FAIL and exits with code 1. In a real project, read built files from dist/ instead of strings and run it in CI. Budgets are a team decision; the numbers here are only illustrative."
      }
    ],
    "howItWorks": "1. Network: the browser fetches HTML, discovers CSS, JS, fonts and images, and may block rendering on CSS and synchronous scripts.\n2. Parse and execute: JavaScript is downloaded, parsed, compiled and run on the main thread. Cost grows with bytes **and** with the work done at startup.\n3. Render: style, layout and paint turn the DOM into pixels; changing layout properties in a loop forces repeated layout (thrashing).\n4. Interaction: input events queue behind any running task; INP is the delay until the next frame after the event.",
    "whyItExists": "Slow pages lose users and, for customer-facing products, trust: a dashboard that stalls on a manager's laptop becomes the story about your project. Network and device quality vary enormously, so performance has to be engineered and monitored, not assumed.",
    "whenToUse": "Work on performance when real-user data or a throttled trace shows a problem, before a launch to a customer with slow devices, and as a standing budget in CI. Start with the largest bottleneck the profile shows.",
    "whenNotToUse": "Do not micro-optimize code that is not on the measured critical path, and do not add memoization everywhere; it adds complexity and memory use. Prefer fixing the data (smaller payloads, pagination) or the architecture (server-side filtering) over clever client tricks.",
    "commonMistakes": [
      "Optimizing from intuition instead of a trace, and spending days on something that was 2% of load time.",
      "Testing only on a fast development machine with tiny data and no throttling.",
      "Shipping a full charting or date library for one function, and importing the whole package rather than the part needed.",
      "Lazy-loading everything, including the hero image or main route, which delays LCP instead of improving it.",
      "Omitting image width and height, so late-loading images push content down (layout shift)."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain LCP, INP and CLS in your own words and name one cause and one fix for each. Say which part of page load each metric watches."
      },
      {
        "difficulty": "Medium",
        "prompt": "Take a page with a 2,000-row list. Implement chunked rendering or virtualization, and compare the longest task in the performance panel before and after."
      },
      {
        "difficulty": "Medium",
        "prompt": "Add a bundle-size budget check to a small Vite or webpack project's CI step, using the script idea above against dist/. Include a failing run in your PR notes."
      },
      {
        "difficulty": "Hard",
        "prompt": "Throttle CPU 6x and the network to a slow connection, then deliberately regress the app (add a big library, remove image dimensions, cache index.html for a year). Record each symptom and the metric that exposes it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page performance plan for a customer rollout: target metrics and devices, how you measure in the field, the budget values, caching rules per file type, and who is alerted when a metric regresses."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What are the Core Web Vitals and what does each tell you?",
        "answer": "LCP is how fast the main content appears, INP is how quickly the page responds to interaction, and CLS is visual stability. Together they cover loading, responsiveness and layout jumps."
      },
      {
        "question": "A page feels sluggish when typing in a search box. How do you investigate?",
        "answer": "Record a performance trace while typing and look for long tasks after each keystroke. Common causes are re-rendering a huge list per key and expensive filtering on the main thread."
      },
      {
        "question": "Lab score is 95 but customers complain it is slow. Why?",
        "answer": "Lab runs use one machine and network and often an empty cache. Customers have slower CPUs, VPNs, proxies, extensions and large real data."
      },
      {
        "question": "How should static assets and the HTML file be cached?",
        "answer": "Static files with content hashes in their names can be cached for a long time as immutable, since a new build produces a new URL. The HTML entry should be revalidated or short-lived because it points at the current hashed files."
      },
      {
        "question": "When is code splitting not worth it?",
        "answer": "For small apps where an extra round trip costs more than the saved bytes, and for code needed on first paint. Splitting helps for routes, heavy widgets and rarely used features."
      },
      {
        "question": "How would you stop performance regressions on a long customer engagement?",
        "answer": "Set explicit budgets (bundle size, LCP and INP targets), enforce the bundle one in CI, collect field metrics in monitoring and alert on regressions. Review bundle diffs in PRs and keep a short list of agreed trade-offs, so speed is a tracked requirement rather than a one-time cleanup."
      }
    ],
    "relatedTopics": [
      "browser-rendering-lifecycle",
      "dom-and-event-loop",
      "react-advanced-concepts",
      "responsive-design"
    ],
    "keywords": [
      "core web vitals",
      "LCP",
      "INP",
      "CLS",
      "code splitting",
      "long task",
      "bundle budget",
      "caching"
    ]
  },
  {
    "id": "accessibility",
    "title": "Accessibility",
    "level": "beginner",
    "description": "Phase 16 (Frontend): building UIs that work with keyboards, screen readers and low vision, and checking it automatically.",
    "explanation": "**Accessibility** (shortened to a11y) means people with disabilities can perceive, operate and understand your UI. That covers screen reader, zoom, keyboard-only and caption users. It also helps anyone on a small screen or in bright sunlight. Enterprise and government customers often require it by contract, citing **WCAG** (Web Content Accessibility Guidelines), commonly level AA.\n\nThe mental model: the browser builds an **accessibility tree** from your DOM. Each node has a **role** (button, link, heading), a **name** (the label read aloud) and a **state** (expanded, checked, disabled). Assistive technology reads that tree, not your pixels. A `<button>` gets role, name, Enter and Space activation and focus for free; a `<div onclick>` gets none. So rule one: **use native HTML elements**.\n\nPractical rules, in order of payoff:\n- Use semantic elements: `button`, `a`, `label`, `nav`, `main`, headings in order, lists and tables for tabular data.\n- Every form control has a programmatic label (`<label for>` or `aria-label`), and error text is linked with `aria-describedby`.\n- Everything works with the keyboard alone, in a logical order, with a **visible focus indicator**.\n- Text contrast is at least 4.5:1 (3:1 for large text), and meaning never relies on color alone.\n- Images carry `alt` text that conveys purpose; decorative ones use `alt=\"\"`.\n- Dynamic changes (toasts, validation, route changes) are announced with live regions or by moving focus.\n- **ARIA** attributes fill gaps only when HTML cannot express the widget (tabs, comboboxes). Wrong ARIA is worse than none.\n\nTesting has layers. Automated checks (linting, axe-style engines) catch only a minority of issues, commonly cited as roughly a third, mostly missing labels, contrast and bad attributes. They cannot judge alt text or focus order, so also tab through every flow, zoom to 200% and try a screen reader.\n\n**What actually goes wrong in production**\n\n- **Custom components that look right but are unusable**: a styled `div` dropdown cannot be reached by keyboard, so a customer's compliance review fails the launch. Fix: build on native elements or a tested component library, and add keyboard tests.\n- **Focus lost on dynamic UI**: a modal opens but focus stays behind it, or closes and focus returns to the page top. Fix: move focus into the dialog, trap it while open, restore it to the trigger on close.\n- **Brand colors fail contrast**: the customer's light-grey-on-white palette is unreadable for many users. Fix: compute contrast during design review and agree adjusted tokens, rather than discovering it in an audit.",
    "analogy": "It is like building a ramp next to the stairs: it is essential for wheelchair users, and parents with strollers and people carrying boxes use it every day too.",
    "examples": [
      {
        "title": "A tiny HTML accessibility audit",
        "code": "function audit(html) {\n  const problems = [];\n  const labelledIds = new Set([...html.matchAll(/<label[^>]*\\bfor=\"([^\"]+)\"/g)].map((m) => m[1]));\n  for (const [tag] of html.matchAll(/<input\\b[^>]*>/g)) {\n    const id = /\\bid=\"([^\"]+)\"/.exec(tag)?.[1];\n    const hasName = /\\baria-label(ledby)?=\"/.test(tag);\n    if (!hasName && !(id && labelledIds.has(id))) problems.push(`input without label: ${tag}`);\n  }\n  for (const [tag] of html.matchAll(/<img\\b[^>]*>/g)) {\n    if (!/\\balt=\"/.test(tag)) problems.push(`img without alt: ${tag}`);\n  }\n  for (const [tag] of html.matchAll(/<(div|span)\\b[^>]*\\bonclick=[^>]*>/g)) {\n    problems.push(`click handler on non-interactive element: ${tag}`);\n  }\n  return problems;\n}\n\nconst page = `\n<label for=\"email\">Email</label><input id=\"email\" type=\"email\">\n<input id=\"phone\" type=\"tel\" placeholder=\"Phone\">\n<img src=\"logo.png\">\n<div onclick=\"save()\">Save</div>\n<button type=\"submit\">Send</button>`;\n\nconst problems = audit(page);\nproblems.forEach((p) => console.log(\"-\", p));\nconsole.log(`${problems.length} problems`);",
        "explanation": "Runs as is under Node. The regex checks are deliberately simple and only suit this demo; real projects use an engine like axe-core or a lint rule that parses the DOM. It finds three classic problems: a placeholder used as a label, a missing alt, and a clickable div.",
        "walkthrough": [
          {
            "code": "const labelledIds = new Set([...html.matchAll(/<label[^>]*\\bfor=\"([^\"]+)\"/g)]...",
            "explanation": "Collect every id that some label points at with for=."
          },
          {
            "code": "const hasName = /\\baria-label(ledby)?=\"/.test(tag);",
            "explanation": "An input can also get its name from aria-label or aria-labelledby."
          },
          {
            "code": "if (!hasName && !(id && labelledIds.has(id))) problems.push(...)",
            "explanation": "No label and no ARIA name means a screen reader announces just \"edit text\". A placeholder does not count; it disappears while typing."
          },
          {
            "code": "if (!/\\balt=\"/.test(tag)) problems.push(...)",
            "explanation": "A missing alt makes some screen readers read the filename. Decorative images should have alt=\"\"."
          }
        ]
      },
      {
        "title": "Failure case: colors that fail contrast",
        "code": "function channel(value) {\n  const c = value / 255;\n  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;\n}\n\nfunction luminance(hex) {\n  const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16)));\n  return 0.2126 * r + 0.7152 * g + 0.0722 * b;\n}\n\nfunction contrastRatio(foreground, background) {\n  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);\n  return (light + 0.05) / (dark + 0.05);\n}\n\nconst pairs = [\n  [\"#000000\", \"#ffffff\", \"body text\"],\n  [\"#767676\", \"#ffffff\", \"grey hint text\"],\n  [\"#999999\", \"#ffffff\", \"lighter grey text\"],\n  [\"#ffffff\", \"#f5a623\", \"white on orange button\"],\n];\nfor (const [fg, bg, label] of pairs) {\n  const ratio = contrastRatio(fg, bg);\n  console.log(`${ratio >= 4.5 ? \"pass\" : \"FAIL\"} ${ratio.toFixed(2)}:1  ${label}`);\n}",
        "explanation": "Runs as is. This implements the WCAG relative-luminance formula. Black on white is 21:1, #767676 on white just passes 4.5:1, and a lighter grey and white on orange fail."
      }
    ],
    "howItWorks": "1. The browser parses HTML into the DOM and derives an accessibility tree with role, name and state per element.\n2. Assistive technology (screen readers, switch devices, voice control) queries that tree through platform accessibility APIs.\n3. Keyboard users move through focusable elements in DOM order using Tab; native controls respond to Enter, Space and arrow keys as users expect.",
    "whyItExists": "A large share of people live with a disability, and a UI built only for mouse and vision excludes them. It is also a legal and contractual requirement in many markets. Accessible markup also tends to be more robust, testable and SEO-friendly.",
    "whenToUse": "Apply it to every UI from the start, since retrofitting costs far more. In customer-facing work, confirm the required WCAG level in the contract, add automated checks to CI and run a manual keyboard pass before each handover.",
    "whenNotToUse": "There is no case for skipping it, but do not reach for ARIA to compensate for bad markup, and do not treat an automated score of 100 as proof the product is accessible.",
    "commonMistakes": [
      "Using a div or span with a click handler instead of a button or link, losing keyboard and screen reader support.",
      "Relying on placeholder text as the only label for an input.",
      "Removing the focus outline with `outline: none` and giving nothing in its place.",
      "Adding ARIA roles on top of native elements, or wrong roles, which override correct built-in behavior.",
      "Conveying errors or status by color alone (red border) without text or an icon with a name."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For a login form, a modal and a data table, list the roles, names and states a screen reader should announce. Classify each issue in a sample page as perceivable, operable or understandable."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a keyboard-accessible disclosure (show/hide) widget with a native button and aria-expanded. Verify Tab, Enter and Space work without a mouse."
      },
      {
        "difficulty": "Medium",
        "prompt": "Make an existing signup form fully accessible: labels, error messages linked with aria-describedby, announced validation summary and logical focus order. Add axe or lint checks to its tests."
      },
      {
        "difficulty": "Hard",
        "prompt": "Take a page with custom dropdowns and a modal and break it on purpose: unlabeled inputs, removed focus outline, a trapped or lost focus, failing contrast. Find each with an automated tool, then keyboard-only and screen reader passes, and note which tool caught what."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page accessibility checklist and handover note for a customer: target WCAG level, what was tested and how, known gaps with owners, and the steps for QA to re-check before each release."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does semantic HTML give you that a styled div does not?",
        "answer": "Native elements ship with a role, an accessible name, keyboard behavior and focus handling. A button works with Enter and Space and is announced as a button."
      },
      {
        "question": "What is the accessibility tree and why does it matter?",
        "answer": "It is the browser's parallel representation of the DOM with role, name and state for each node, exposed to assistive technology. Screen readers read it rather than visuals."
      },
      {
        "question": "A customer's audit says your modal is inaccessible. What do you check?",
        "answer": "Focus moves into the dialog on open, stays trapped while open and returns to the trigger on close; Escape closes it; the dialog has a role and an accessible name; background content is inert to keyboard and screen reader. Tab through it, then test with a screen reader."
      },
      {
        "question": "Can automated tools certify accessibility?",
        "answer": "No. They reliably find missing labels, some contrast failures and invalid ARIA, but only a fraction of real problems."
      },
      {
        "question": "When is ARIA appropriate?",
        "answer": "When no native element expresses the widget, such as tabs, comboboxes or live regions, or to add state like aria-expanded to a native control. ARIA changes only what is announced, not behavior, so you must also implement keyboard handling."
      },
      {
        "question": "The brand color palette fails contrast. How do you handle it with the customer?",
        "answer": "Show the measured ratios and the affected screens, and propose the nearest compliant shade for text and controls while keeping brand colors for decoration. Record the decision as design tokens so it stays consistent."
      }
    ],
    "relatedTopics": [
      "form-architecture",
      "design-systems",
      "frontend-testing",
      "responsive-design"
    ],
    "keywords": [
      "a11y",
      "WCAG",
      "ARIA",
      "screen reader",
      "keyboard navigation",
      "focus",
      "color contrast",
      "semantic HTML"
    ]
  },
  {
    "id": "error-boundaries",
    "title": "Error boundaries",
    "level": "beginner",
    "description": "Phase 16 (Frontend): stopping one broken component from blanking the whole screen, and reporting what broke.",
    "explanation": "In React, if a component throws an error **while rendering**, React unmounts the whole component tree and the user sees a blank page. An **error boundary** is a class component that defines `static getDerivedStateFromError` (to switch to a fallback UI) and/or `componentDidCatch` (to log the error). It catches errors thrown by its descendants and renders a fallback instead, so one broken widget does not take down the page. There is no hook equivalent; `react-error-boundary` wraps the class.\n\nThe mental model is a **blast radius**. Without boundaries the blast radius of any rendering bug is the entire app. With boundaries placed around independent regions (a route, a sidebar, a chart, a third-party widget), a failure stays inside its region and the rest keeps working.\n\nWhat boundaries do **not** catch is the part many people miss: errors in **event handlers**, **asynchronous code** (promises, `setTimeout`, `fetch` callbacks), **server-side rendering**, and errors thrown by the boundary itself. Those need ordinary `try/catch` or `.catch`, plus global listeners (`window.onerror` and `unhandledrejection`) as a last-resort safety net.\n\nA good boundary design covers four things: **placement** (a top-level one as a last resort, plus granular ones around risky parts); a **fallback** that is useful (what happened in plain words, a retry button, a way to continue elsewhere); **reporting** (send error, component stack and release version to monitoring, redacting personal data); and **recovery** (reset the boundary when the cause changes, for example when route or data key changes, or when the user presses retry). A retry on the same bad data just fails again.\n\n**What actually goes wrong in production**\n\n- **One null field blanks the app**: an API returns a customer record without `address` and a deep component reads `address.city`. Fix: boundaries per region and defensive parsing at the API edge.\n- **Error floods**: a render bug fires on every re-render and sends thousands of identical reports, hiding other issues and costing money. Fix: dedupe and rate limit reports.\n- **Silent async failures**: a failed `fetch` inside `useEffect` throws in a promise and no boundary sees it, so the screen shows a spinner forever. Fix: catch the rejection and show an inline error, or store it in state and throw it during render.",
    "analogy": "It is like a fuse box: one overloaded circuit trips its own fuse and that room goes dark, instead of cutting power to the whole house.",
    "examples": [
      {
        "title": "Boundary behavior, simulated",
        "code": "function Profile() {\n  throw new Error(\"profile.address is undefined\");\n}\nfunction Chart() {\n  return \"chart\";\n}\n\nfunction renderBoundary(child, fallback, report) {\n  try {\n    return child();\n  } catch (error) {\n    report(error);\n    return fallback;\n  }\n}\n\nconst reports = [];\nconst screen = [\n  renderBoundary(Profile, \"Profile unavailable\", (e) => reports.push(e.message)),\n  renderBoundary(Chart, \"Chart unavailable\", (e) => reports.push(e.message)),\n];\nconsole.log(screen.join(\" | \"));\nconsole.log(\"reported:\", reports);\n\nconst safeClick = (handler) => { try { handler(); } catch (e) { console.log(\"handler error:\", e.message); } };\nsafeClick(() => { throw new Error(\"save failed\"); });",
        "explanation": "Runs as is under Node. It models the idea without React: each region is rendered inside try/catch, the failing one shows a fallback and is reported, and the healthy one still renders. The last lines show handlers need their own try/catch.",
        "walkthrough": [
          {
            "code": "function Profile() { throw new Error(\"profile.address is undefined\"); }",
            "explanation": "A component with a bug: reading a missing field throws during render."
          },
          {
            "code": "return child();",
            "explanation": "The boundary renders its child inside a try block, like React rendering descendants."
          },
          {
            "code": "} catch (error) { report(error); return fallback; }",
            "explanation": "On failure it reports the error and returns a fallback instead of letting it propagate up and blank everything."
          },
          {
            "code": "screen.join(\" | \")",
            "explanation": "Profile shows its fallback while Chart renders normally: the failure is contained."
          }
        ]
      },
      {
        "title": "Failure case: deduplicated, redacted error reports",
        "code": "function createReporter(send, { windowMs = 60000, maxPerWindow = 3 } = {}) {\n  const counts = new Map();\n  return function report(error, now = Date.now()) {\n    const key = `${error.name}:${error.message}`.replace(/\\d{6,}/g, \"#\");\n    const entry = counts.get(key);\n    if (!entry || now - entry.start > windowMs) {\n      counts.set(key, { start: now, count: 1 });\n    } else if (++entry.count > maxPerWindow) {\n      return false;\n    }\n    send({ key, message: error.message.replace(/[\\w.+-]+@[\\w.-]+/g, \"[email]\"), at: now });\n    return true;\n  };\n}\n\nconst sent = [];\nconst report = createReporter((payload) => sent.push(payload));\nlet t = 1000;\nfor (let i = 0; i < 6; i++) report(new Error(\"Cannot read x for jo@acme.com\"), t++);\nreport(new TypeError(\"Order 12345678 failed\"), t++);\nreport(new TypeError(\"Order 98765432 failed\"), t++);\nreport(new Error(\"Cannot read x for jo@acme.com\"), t + 61000);\nconsole.log(sent.length, \"sent\");\nconsole.log(sent.map((s) => s.message));",
        "explanation": "Runs as is. The same error repeated six times sends only three reports within the window, emails are redacted, long numeric ids are normalized so similar messages group together, and the same error after the window expires is sent again."
      }
    ],
    "howItWorks": "1. React renders components; a thrown error during render or in a lifecycle method bubbles up the tree.\n2. React looks for the nearest ancestor error boundary. `getDerivedStateFromError` runs during render and sets state that switches to the fallback.\n3. `componentDidCatch(error, info)` runs afterwards; this is where you report `error` and `info.componentStack` to monitoring.\n4. If no boundary exists, React unmounts the entire root.\n5. Recovery: clear the boundary's state (retry button, or a `key` or reset prop that changes) so children render again.",
    "whyItExists": "Before boundaries, one rendering error could leave React in a corrupted state and break the UI unpredictably. React chose to unmount the tree on an uncaught error rather than show wrong UI, and gave boundaries as the opt-in way to contain failures.",
    "whenToUse": "Wrap independent regions: routes, panels, charts, rich-text editors, third-party widgets and anything rendering data you do not control. Always add a top-level boundary, and always connect the boundary to error reporting.",
    "whenNotToUse": "Do not use boundaries to handle expected failures like validation errors or a failed API call; handle those with explicit UI states. Do not wrap every tiny component, which creates dozens of inconsistent fallbacks, and do not use them to hide bugs without reporting them.",
    "commonMistakes": [
      "Having no boundary, or only one at the root so every error still replaces the whole screen with the same message.",
      "Expecting a boundary to catch errors in onClick handlers, `setTimeout` or `fetch` promises.",
      "Showing \"Something went wrong\" with no way to retry or navigate, trapping the user.",
      "Catching the error but never reporting it, so the team learns about it from the customer.",
      "A retry button that re-renders with the same bad props, so it fails again immediately; reset on a changed key or refetch the data."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Given a component tree diagram, mark which errors an error boundary would catch (render, lifecycle, event handler, promise, boundary's own code) and which need try/catch or a global listener."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a boundary component with fallback render prop, a reset button and an onError callback. Write a test that a throwing child shows the fallback while its sibling stays mounted."
      },
      {
        "difficulty": "Medium",
        "prompt": "Add granular boundaries and a top-level one to a dashboard with four widgets. Wire reports to a stub monitoring function with the release version and component stack."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: throw in render, in an effect, in an event handler and in a rejected promise; then return malformed API data. Record which ones the boundary catches and fix the gaps."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page error-handling decision record for your app: where boundaries go, what fallbacks say, what gets reported and redacted, dedupe rules, retry behavior and alert owners."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is an error boundary and what does it catch?",
        "answer": "It is a class component with getDerivedStateFromError or componentDidCatch that catches errors thrown in its children during rendering, lifecycle methods and constructors, and shows a fallback. It does not catch event-handler errors, async code, server rendering or its own errors."
      },
      {
        "question": "Why does React unmount everything on an uncaught render error?",
        "answer": "Continuing to show a UI that may be inconsistent with state could mislead users or cause wrong actions, so React removes it. Boundaries let you opt into a controlled fallback for specific regions instead of the all-or-nothing default."
      },
      {
        "question": "How do you handle errors in event handlers and async code?",
        "answer": "Use try/catch in handlers and .catch or try/catch around awaited calls, then set error state to render an inline message. If you want a boundary to handle it, store the error in state and throw it during render."
      },
      {
        "question": "Where would you place boundaries in a dashboard app?",
        "answer": "One around the app root as a last resort, one per route, and one around each independent widget or third-party component, so a broken chart leaves the rest usable. I avoid per-small-component boundaries, which add noise and inconsistent fallbacks."
      },
      {
        "question": "A user hits the fallback screen. What should happen next?",
        "answer": "They see a clear message and an action: retry (which resets the boundary after refetching or on changed input) or navigate elsewhere. The error with component stack, release and route is reported with personal data redacted, and duplicates are grouped so the team sees one issue with a count."
      },
      {
        "question": "How do you stop error reporting from becoming noise?",
        "answer": "Group by a normalized message and stack, dedupe and rate-limit per window, sample high-volume errors, tag with release and environment. Then alert on new issue types and spikes rather than on every event."
      }
    ],
    "relatedTopics": [
      "react-advanced-concepts",
      "frontend-testing",
      "state-management",
      "websocket-clients"
    ],
    "keywords": [
      "error boundary",
      "getDerivedStateFromError",
      "componentDidCatch",
      "fallback UI",
      "error reporting",
      "unhandledrejection",
      "blast radius"
    ]
  },
  {
    "id": "form-architecture",
    "title": "Form architecture",
    "level": "beginner",
    "description": "Phase 16 (Frontend): structuring forms with validation, error messages, state and safe, retry-friendly submission.",
    "explanation": "A **form** is the main way a customer sends data into your system, so it has to be clear, forgiving and hard to break. Treat a form as a small state machine, not a pile of inputs: each field has a **value**, a **touched** flag (the user has visited it) and an **error**; the form has a **submit status** (idle, submitting, saved, failed).\n\n**Validation** is checking input against rules. Do it in two places for two reasons. Client-side validation gives fast feedback. Server-side validation is the only one you can trust, because anyone can bypass the browser. Share rules from one **schema** (for example Zod) so the two cannot drift apart.\n\n**When to show errors** matters more than it looks. Common practice: show a field's error after blur or a submit attempt, and clear it once the value is valid. Put the message next to the field, say how to fix it, link it with `aria-describedby`, and use real `<label>` elements.\n\n**Submission** is where forms really break. Disable or guard the submit action while a request is in flight, send an **idempotency key** so a retry cannot create a second order, map server field errors (such as 422) onto fields, and keep the input on failure. Libraries such as React Hook Form or Angular reactive forms manage this for long forms; **controlled** inputs (state drives the value) are easy to validate, **uncontrolled** ones (the DOM holds it) re-render less.\n\n**What actually goes wrong in production**\n\n- **Double submit**: a user double-clicks on a slow network and two orders are created. Fix: guard in the UI, but also make the endpoint idempotent with a key, since the UI guard alone fails across tabs and retries.\n- **Lost input**: a failed request or expired session clears the form. Fix: keep state on failure and persist drafts for long forms.\n- **Client and server disagree**: the client accepts a phone format the server rejects, and the user sees a generic error. Fix: share the schema, return structured per-field errors, and test the server error path in the UI.",
    "analogy": "A form is like a paper order slip at a counter: the clerk points to the exact box you filled in wrong, keeps your slip if the till jams, and makes sure pressing the bell twice does not order two lunches.",
    "examples": [
      {
        "title": "Validate fields and show errors only when appropriate",
        "code": "const rules = {\n  email: (v) => (/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(v) ? null : \"Enter an email like name@example.com\"),\n  quantity: (v) => (Number.isInteger(Number(v)) && Number(v) >= 1 ? null : \"Quantity must be a whole number, 1 or more\"),\n};\n\nfunction validate(values) {\n  const errors = {};\n  for (const [field, rule] of Object.entries(rules)) {\n    const message = rule(String(values[field] ?? \"\").trim());\n    if (message) errors[field] = message;\n  }\n  return errors;\n}\n\nfunction visibleErrors(errors, touched, submitted) {\n  return Object.fromEntries(\n    Object.entries(errors).filter(([field]) => submitted || touched.has(field))\n  );\n}\n\nconst values = { email: \"ana@\", quantity: \"0\" };\nconst errors = validate(values);\nconsole.log(visibleErrors(errors, new Set(), false));\nconsole.log(visibleErrors(errors, new Set([\"email\"]), false));\nconsole.log(visibleErrors(errors, new Set(), true));\nconsole.log(validate({ email: \"ana@example.com\", quantity: \"3\" }));",
        "walkthrough": [
          {
            "code": "const rules = { email: ..., quantity: ... };",
            "explanation": "One function per field returns an actionable message or null. Messages say how to fix the problem."
          },
          {
            "code": "const message = rule(String(values[field] ?? \"\").trim());",
            "explanation": "Normalize before checking: missing values become an empty string and whitespace is trimmed."
          },
          {
            "code": "if (message) errors[field] = message;",
            "explanation": "Collect all errors so the user can fix them in one pass instead of one at a time."
          },
          {
            "code": "submitted || touched.has(field)",
            "explanation": "Display policy is separate from validity: an error exists from the start, but is shown only after blur or submit."
          },
          {
            "code": "console.log(validate({ email: \"ana@example.com\", quantity: \"3\" }));",
            "explanation": "A valid form yields an empty object, which is the signal that submit is allowed."
          }
        ],
        "explanation": "Runs with node. Rules live in one object and return a message or null. `visibleErrors` decides what to show: nothing before interaction, the touched field after blur, everything after a submit attempt."
      },
      {
        "title": "Failure case: double click and a failed request",
        "code": "function createSubmitter(send) {\n  let inFlight = false;\n  return async function submit(draft) {\n    if (inFlight) return { status: \"ignored\" };\n    inFlight = true;\n    try {\n      const idempotencyKey = draft.key;\n      const response = await send({ ...draft.values, idempotencyKey });\n      return { status: \"saved\", id: response.id };\n    } catch (error) {\n      return { status: \"failed\", message: \"Could not save. Your input is kept; try again.\", draft };\n    } finally {\n      inFlight = false;\n    }\n  };\n}\n\nlet calls = 0;\nconst flakyServer = async (payload) => {\n  calls += 1;\n  await new Promise((resolve) => setTimeout(resolve, 20));\n  if (calls === 1) throw new Error(\"network down\");\n  return { id: \"order-\" + payload.idempotencyKey };\n};\n\nconst submit = createSubmitter(flakyServer);\nconst draft = { key: \"k1\", values: { email: \"ana@example.com\", quantity: 2 } };\n\n(async () => {\n  const [first, doubleClick] = await Promise.all([submit(draft), submit(draft)]);\n  console.log(first.status, doubleClick.status, first.draft.values);\n  console.log(await submit(draft));\n  console.log(\"server calls:\", calls);\n})();",
        "explanation": "Runs with node. Two clicks fire at once: the second is ignored while the first is in flight. The server fails the first call, the draft comes back intact, and the retry reuses the same idempotency key so the server can deduplicate. The server must honor the key."
      }
    ],
    "howItWorks": "1. Initialize state per field (value, touched, error) and a submit status.\n2. On change, update the value; on blur, mark touched and validate that field.\n3. On submit, validate everything; if errors exist, show them all and focus the first invalid field.\n4. If valid, set status to submitting, send the request with an idempotency key, and block repeat submits.\n5. On success, reset or navigate. On a validation error from the server, map it to fields. On a network error, keep the draft and offer retry.",
    "whyItExists": "Users make typos and networks fail, and customers judge a product by how forms treat them. A deliberate form architecture turns bad input into a quick, understandable fix and protects your backend from garbage and duplicates.",
    "whenToUse": "Use a structured approach with a shared schema for any form with more than a couple of fields, multi-step wizards, or anything that writes money, orders or customer records.",
    "whenNotToUse": "A single search box or a two-field login does not need a library; plain state and a native `<form>` are enough. Do not rely on client-side validation for security, and do not use heavy per-keystroke validation when blur validation is enough.",
    "commonMistakes": [
      "Validating only in the browser, so a script or an old client posts invalid data straight to the API.",
      "Showing all errors while the user types the first character, which feels like an accusation.",
      "Clearing the form after a failed submit, so the user must retype everything.",
      "Using placeholder text instead of a `<label>`, which disappears when typing and is poorly announced by screen readers.",
      "Returning one generic server error string instead of per-field errors."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the state of a three-field signup form over time: pristine, one field touched, submit clicked with errors, submitting, failed, saved. For each state list what the user sees and whether submit is allowed."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement `validate`, `touched` handling and a submit guard for a form in plain JavaScript (no library). Unit test that errors are hidden before blur and shown after submit."
      },
      {
        "difficulty": "Medium",
        "prompt": "Build a customer-support ticket form (name, email, category, description, attachment) with a shared schema used by both the client and a small mock API. Map the mock API's field errors back to the inputs."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: add 3 seconds of latency and double click, make the server return 422 for one field, drop the network mid-request, and expire the session. Record what happens to input and server state in each case, then fix each."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page form checklist for your team: validation placement, error timing, accessibility wiring, idempotency, draft handling and the server error contract, with one test per rule."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why validate on both client and server?",
        "answer": "The client gives fast feedback and a better experience, but it can be bypassed, so it cannot protect the system. The server must enforce every rule that matters for correctness and security. Sharing one schema keeps both consistent."
      },
      {
        "question": "When should field errors appear?",
        "answer": "Commonly after the field is touched (blur) or after a submit attempt, and they should clear as soon as the value becomes valid. Showing them on the first keystroke is noisy, and showing them only on submit delays feedback."
      },
      {
        "question": "Controlled versus uncontrolled inputs: how do you choose?",
        "answer": "Controlled inputs keep value in component state, which makes validation and conditional UI easy but re-renders on every keystroke. Uncontrolled inputs let the DOM own the value, which is cheaper for big forms, and libraries like React Hook Form use that."
      },
      {
        "question": "A customer reports duplicate orders. How do you investigate?",
        "answer": "Look for two near-simultaneous requests with the same payload, then reproduce with a throttled network and a double click. Fix both layers: guard the button, and add an idempotency key so a repeated key returns the original result."
      },
      {
        "question": "The server rejects a value the client accepted. What do you do?",
        "answer": "It is a contract bug: return errors keyed by field, show them next to the inputs and keep the draft. Then move the rules into a shared schema."
      },
      {
        "question": "How would you make a long multi-step form safe against lost work?",
        "answer": "Persist the draft after each step (server-side if sensitive), validate per step, and restore on return."
      }
    ],
    "relatedTopics": [
      "accessibility",
      "api-integration-patterns",
      "error-boundaries",
      "frontend-testing"
    ],
    "keywords": [
      "forms",
      "validation",
      "schema",
      "idempotency key",
      "controlled inputs",
      "touched state",
      "aria-describedby"
    ]
  },
  {
    "id": "data-visualization",
    "title": "Data visualization",
    "level": "beginner",
    "description": "Phase 16 (Frontend): choosing the right chart and building readable, honest, accessible charts for customers.",
    "explanation": "A chart is an argument made with shapes: it should answer one question quickly. Start from the question, not the chart type. **Comparison** across categories: bars. **Change over time**: lines. **Distribution**: histogram or box plot. **Relationship** between two numbers: scatter. **Exact lookup**: a table. Pie charts work only for a few parts of a whole; sorted bars are usually easier to read.\n\nCharts encode data with **marks** (bars, points, lines) and **channels** (position, length, color, size). People judge position and length along a common baseline far more accurately than area, angle or color intensity, which is why bars beat pies and bubbles for precise comparison. Use color to carry meaning (highlight, category), not decoration, and never rely on color alone: add labels, patterns or direct annotation.\n\nUnder the hood, a chart is mostly **scales**: functions that map a data value (a domain) to a pixel position (a range). Libraries such as D3 or Chart.js build scales, axes and marks for you; rendering is commonly SVG for a few thousand elements and Canvas for many more. Aggregate or downsample before drawing, because plotting a million raw points makes the page slow and unreadable.\n\n**Honesty and accessibility** are the senior part. Bar charts should start at zero because bar length encodes value; a truncated axis makes a 2% gap look like a 3x gap. Label axes with units, handle empty, loading and error states explicitly, and give assistive technology something: an `aria-label` or title summarizing the takeaway and a data table alternative. Format numbers and dates for the viewer's locale and time zone.\n\n**What actually goes wrong in production**\n\n- **Misleading chart**: a dashboard with a truncated axis triggers a customer panic about a trivial change. Fix: zero baseline for bars, annotate when a different baseline is justified (lines can use one), review charts with a non-author.\n- **Slow or unreadable at scale**: 200,000 points freeze the browser. Fix: aggregate on the server, downsample (for example by time bucket), or switch to Canvas, and test with production-sized data.\n- **Dirty data breaks rendering**: a NaN, a null or an empty series produces a blank chart or `NaN` attributes. Fix: validate and drop or flag bad points, show an empty state, and test with empty, single-point and huge datasets.",
    "analogy": "A chart is like a road sign: it must be readable at a glance, say one thing, and never exaggerate the distance to the next town.",
    "examples": [
      {
        "title": "A scale function and an accessible bar chart as SVG",
        "code": "function scaleLinear(domainMin, domainMax, rangeMin, rangeMax) {\n  return (value) =>\n    rangeMin + ((value - domainMin) / (domainMax - domainMin)) * (rangeMax - rangeMin);\n}\n\nfunction barChartSvg(data, width = 300, height = 120) {\n  const max = Math.max(...data.map((d) => d.value));\n  const y = scaleLinear(0, max, height, 0);\n  const barWidth = width / data.length;\n  const bars = data\n    .map((d, i) => {\n      const top = y(d.value);\n      return '<rect x=\"' + (i * barWidth + 4) + '\" y=\"' + top + '\" width=\"' + (barWidth - 8) +\n        '\" height=\"' + (height - top) + '\"><title>' + d.label + \": \" + d.value + \"</title></rect>\";\n    })\n    .join(\"\");\n  return '<svg role=\"img\" aria-label=\"Tickets by team\" viewBox=\"0 0 ' + width + \" \" + height + '\">' + bars + \"</svg>\";\n}\n\nconst data = [\n  { label: \"Support\", value: 40 },\n  { label: \"Sales\", value: 25 },\n  { label: \"Ops\", value: 10 },\n];\nconsole.log(barChartSvg(data));\nconsole.log(scaleLinear(0, 40, 120, 0)(10));",
        "walkthrough": [
          {
            "code": "function scaleLinear(domainMin, domainMax, rangeMin, rangeMax)",
            "explanation": "A scale maps data values (the domain) to pixels (the range). Every chart library is built on this idea."
          },
          {
            "code": "const y = scaleLinear(0, max, height, 0);",
            "explanation": "The domain starts at 0 so bar length is honest. Pixel y grows downward in SVG, so the range runs from height to 0."
          },
          {
            "code": "const top = y(d.value);",
            "explanation": "The tall value gets a small y (near the top); the bar height is height minus top."
          },
          {
            "code": "<title>' + d.label + \": \" + d.value + \"</title>",
            "explanation": "Each mark has a text alternative with the exact number."
          },
          {
            "code": "role=\"img\" aria-label=\"Tickets by team\"",
            "explanation": "The whole chart gets a short description of what it shows; pair it with a data table for full access."
          }
        ],
        "explanation": "Runs with node and prints an SVG string. The scale turns values into pixel positions with a zero baseline; each bar carries a title so hovering and assistive tools can read the exact value."
      },
      {
        "title": "Failure case: truncated axis and dirty data",
        "code": "function checkBarChart(values, axisMin) {\n  const problems = [];\n  const clean = values.filter((v) => Number.isFinite(v));\n  if (clean.length === 0) return [\"No data to chart: show an empty state, not a blank chart\"];\n  if (clean.length < values.length) problems.push(\"Dropped \" + (values.length - clean.length) + \" non-numeric values\");\n  if (axisMin > 0) {\n    const shown = (Math.min(...clean) - axisMin) / (Math.max(...clean) - axisMin);\n    const real = Math.min(...clean) / Math.max(...clean);\n    problems.push(\"Axis starts at \" + axisMin + \": smallest bar looks \" + shown.toFixed(2) + \" of the largest, real ratio is \" + real.toFixed(2));\n  }\n  return problems;\n}\n\nconsole.log(checkBarChart([98, 100], 0));\nconsole.log(checkBarChart([98, 100], 97));\nconsole.log(checkBarChart([5, NaN, 7], 0));\nconsole.log(checkBarChart([], 0));",
        "explanation": "Runs with node. A small checker flags a non-zero bar baseline, quantifies the visual distortion (0.33 shown versus 0.98 real), drops non-numeric values and reports an empty dataset instead of drawing nothing."
      }
    ],
    "howItWorks": "1. Fetch or receive data and validate it (types, nulls, empty).\n2. Aggregate or downsample to a size the screen can show.\n3. Build scales from data ranges to pixel ranges, then axes and ticks.\n4. Draw marks (SVG or Canvas), with labels, legend and a tooltip.\n5. Add accessibility: text summary, keyboard-reachable details, data table alternative; re-render on resize.",
    "whyItExists": "People cannot read thousands of rows, but they can see a trend or an outlier in a second. Customers use charts to make decisions, so a clear and correct chart is part of the product. The alternative of a raw table is right for lookups but poor for patterns.",
    "whenToUse": "Use a chart when the user needs a pattern, comparison or trend: usage over time, cost by team, error rate by region. Use a library for axes, tooltips and resizing instead of writing them yourself.",
    "whenNotToUse": "Use a table when users need exact values or to sort and filter, and a single big number for one KPI. Avoid 3D, dual axes and many-slice pies, which hide the comparison. Do not draw huge raw datasets directly.",
    "commonMistakes": [
      "Starting a bar chart axis above zero, which exaggerates differences.",
      "Using a pie chart with many slices or similar values that cannot be compared by angle.",
      "Conveying meaning by color only, which fails for color-blind users and in grayscale prints.",
      "Plotting every raw point instead of aggregating, causing slow rendering and visual noise.",
      "Ignoring empty, loading and error states, so a failed request looks like \"no activity\".",
      "Showing timestamps in the server's time zone without saying so, so customers misread when events happened."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For six questions (monthly revenue trend, share of tickets by type, top 10 customers, latency distribution, price versus usage, exact invoice lookup) pick the best chart or table and justify it in one sentence each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a `scaleLinear` and a function that generates an SVG line chart from an array of numbers. Include axis tick labels and a title for each point."
      },
      {
        "difficulty": "Medium",
        "prompt": "Build a small usage dashboard for a customer (API calls per day, error rate, top endpoints) from a mock JSON file, with a table view toggle for accessibility."
      },
      {
        "difficulty": "Hard",
        "prompt": "Test failure scenarios: feed empty data, one point, NaN values, negative numbers, 200,000 points and very long labels. Measure render time, then add aggregation and verify the page stays responsive."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page chart style guide for your team: chart type per question, axis rules, color palette with contrast checks, empty and error states, and an accessibility checklist."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why should bar charts start at zero?",
        "answer": "Bar length encodes the value, so cutting the baseline makes ratios look larger than they are. A 98 versus 100 comparison can look like a 3x difference. Lines and dots encode position, so a non-zero baseline can be acceptable there if labeled."
      },
      {
        "question": "When would you choose a table over a chart?",
        "answer": "When users need exact values, lookup, sorting or filtering, or when there are only a few numbers. Charts show patterns, tables show precision. Often the best UI offers both, which also helps accessibility."
      },
      {
        "question": "A dashboard becomes slow with a large customer. What do you do?",
        "answer": "Profile first, then reduce the data: aggregate on the server by time bucket, downsample, or paginate. If marks still number in the tens of thousands, move rendering from SVG to Canvas. Re-test with production-sized data."
      },
      {
        "question": "How do you make a chart accessible?",
        "answer": "Give it a text summary of the takeaway, expose exact values through a data table or keyboard-reachable tooltips, do not rely on color alone, and keep sufficient contrast. Screen readers cannot interpret a bare canvas or a set of unlabeled SVG shapes."
      },
      {
        "question": "Customers complain a chart is wrong, but the data is right. What could be happening?",
        "answer": "Likely presentation: time zone conversion, aggregation boundaries (daily buckets cut at UTC), a truncated axis, rounding, or a stale cache. I would compare the underlying rows with the plotted points and state the aggregation and time zone on the chart."
      },
      {
        "question": "Would you build charts yourself or use a library?",
        "answer": "Use a library for production work: axes, scales, resizing and tooltips are tedious and easy to get wrong. Choose based on data size, customization needs and bundle size. Build custom only when the visualization is unusual, and still reuse proven scale code."
      }
    ],
    "relatedTopics": [
      "accessibility",
      "frontend-performance",
      "responsive-design",
      "admin-and-configuration-dashboards"
    ],
    "keywords": [
      "charts",
      "scales",
      "SVG",
      "Canvas",
      "axis baseline",
      "downsampling",
      "chart accessibility"
    ]
  },
  {
    "id": "responsive-design",
    "title": "Responsive design",
    "level": "beginner",
    "description": "Phase 16 (Frontend): making layouts that work from a phone to a wide monitor, including touch, zoom and long content.",
    "explanation": "**Responsive design** means one codebase whose layout adapts to the viewport instead of separate mobile and desktop sites. It rests on three ingredients: a viewport declaration, flexible layouts, and conditional rules. Without `<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">`, phones pretend to be about 980px wide and shrink your page.\n\n**Mobile first** means writing the small-screen layout as the default CSS and adding rules with `min-width` media queries for larger screens. Rules then stack in the cascade: each larger breakpoint only overrides what changes. Pick breakpoints where your content breaks, not at specific device widths, because devices keep changing.\n\nPrefer layouts that adapt without queries: **Flexbox** (one dimension) and **Grid** (two dimensions) with `auto-fit`/`minmax`, `max-width` instead of fixed `width`, `rem` and `%` units, and `clamp()` for fluid type. Use **container queries** when a component should respond to its container rather than the whole viewport (browser support is now broad, but check your customers' browsers). Images need `max-width: 100%`, `srcset` and explicit dimensions to avoid layout shift.\n\nResponsive is not only width. Touch targets should be comfortably tappable (commonly 44 by 44 CSS pixels or at least 24 by 24 under WCAG 2.2 minimums), hover-only features need a touch equivalent, and users zoom text up to 200%, so never disable pinch zoom. Tables, long words, translated text and big numbers are the usual overflow culprits. Customers also use older tablets, embedded webviews and kiosk screens, so ask what devices they really have.\n\n**What actually goes wrong in production**\n\n- **Horizontal scroll on phones**: one fixed-width table or long unbroken string pushes the page wider than the screen. Fix: `max-width: 100%`, `overflow-wrap: anywhere`, wrap tables in a scroll container, and test at 320-360px.\n- **Works on the dev's laptop only**: the layout was checked in a resized desktop browser and breaks on iOS Safari (for example `100vh` and the address bar). Fix: test on real devices or device emulation, and use dynamic viewport units such as `dvh` where supported.\n- **Hover and tiny targets**: a customer's warehouse staff use gloves on tablets and cannot hit 24px icons. Fix: larger targets, spacing, and no hover-only actions.",
    "analogy": "Responsive design is like water taking the shape of its glass: the content stays the same, but its arrangement flows to fit whatever container it is poured into.",
    "examples": [
      {
        "title": "Mobile-first rules resolved by width",
        "code": "const rules = [\n  { minWidth: 0, columns: 1, nav: \"hamburger\" },\n  { minWidth: 640, columns: 2 },\n  { minWidth: 1024, columns: 4, nav: \"bar\" },\n];\n\nfunction layoutFor(width) {\n  return rules\n    .filter((rule) => width >= rule.minWidth)\n    .reduce((layout, { minWidth, ...props }) => ({ ...layout, ...props }), {});\n}\n\nfor (const width of [360, 640, 800, 1280]) {\n  console.log(width, layoutFor(width));\n}",
        "walkthrough": [
          {
            "code": "{ minWidth: 0, columns: 1, nav: \"hamburger\" }",
            "explanation": "The base rule has no condition: this is the small-screen default."
          },
          {
            "code": "{ minWidth: 640, columns: 2 }",
            "explanation": "Larger rules only list what changes, so nav is inherited."
          },
          {
            "code": "rules.filter((rule) => width >= rule.minWidth)",
            "explanation": "Like min-width queries, every matching rule applies, not just the closest one."
          },
          {
            "code": ".reduce((layout, { minWidth, ...props }) => ({ ...layout, ...props }), {})",
            "explanation": "Later rules override earlier ones, exactly as the CSS cascade does by source order."
          },
          {
            "code": "for (const width of [360, 640, 800, 1280])",
            "explanation": "Check boundaries and in-between widths, not only the common device sizes."
          }
        ],
        "explanation": "Runs with node. It mimics how min-width media queries cascade: every rule whose minimum width is met applies, in order, and later rules override earlier ones. At 800px the layout is 2 columns but still has the hamburger navigation."
      },
      {
        "title": "Failure case: audit HTML for the usual phone bugs",
        "code": "function auditHtml(html) {\n  const problems = [];\n  const viewport = html.match(/<meta[^>]+name=\"viewport\"[^>]*>/i);\n  if (!viewport) problems.push(\"Missing viewport meta: phones render a zoomed-out desktop page\");\n  else if (/user-scalable\\s*=\\s*no|maximum-scale\\s*=\\s*1(\\.0)?\\b/i.test(viewport[0])) problems.push(\"Viewport blocks pinch zoom\");\n  for (const match of html.matchAll(/style=\"[^\"]*\\bwidth:\\s*(\\d+)px/gi)) {\n    if (Number(match[1]) > 360) problems.push(\"Fixed width \" + match[1] + \"px overflows a 360px phone\");\n  }\n  for (const match of html.matchAll(/<button[^>]*style=\"[^\"]*\\bheight:\\s*(\\d+)px/gi)) {\n    if (Number(match[1]) < 44) problems.push(\"Button height \" + match[1] + \"px is below a comfortable tap size\");\n  }\n  return problems;\n}\n\nconst bad = '<html><body><table style=\"width: 900px\"></table><button style=\"height: 24px\">Go</button></body></html>';\nconst good = '<html><head><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"></head><body><table style=\"max-width: 100%\"></table></body></html>';\nconsole.log(auditHtml(bad));\nconsole.log(auditHtml(good));\nconsole.log(auditHtml('<meta name=\"viewport\" content=\"width=device-width, user-scalable=no\">'));",
        "explanation": "Runs with node on HTML strings. It flags a missing viewport meta, a viewport that blocks pinch zoom, fixed widths over 360px and small button heights. A regex audit is a rough smoke check, not a replacement for testing on devices."
      }
    ],
    "howItWorks": "1. The browser reads the viewport meta tag to set the layout width.\n2. Base (mobile) styles apply to everything.\n3. Media or container queries whose conditions match add overrides.\n4. Flexbox and Grid reflow items automatically within their container.\n5. Fluid units (`%`, `rem`, `clamp()`) scale sizes, and the browser re-lays out on resize or rotation.",
    "whyItExists": "Customers open the same product on phones, tablets, laptops and wall displays, and maintaining separate sites for each is costly and drifts. Responsive layouts keep a single source of truth. The alternative of a fixed desktop layout fails on touch devices.",
    "whenToUse": "Use it for any customer-facing page, especially portals, dashboards and forms used in the field. Start mobile first, and confirm real device usage from analytics or the customer.",
    "whenNotToUse": "An internal tool for a known single screen may not need full responsiveness, though basic fluid width is cheap. Highly specialized interfaces (complex editors, dense trading screens) may deserve a dedicated mobile experience or an explicit \"best on desktop\" decision instead of a squeezed layout.",
    "commonMistakes": [
      "Forgetting the viewport meta tag, so phones render a tiny desktop page.",
      "Disabling zoom with `user-scalable=no`, which blocks users who need larger text.",
      "Using fixed pixel widths and heights for containers, which overflow on small screens.",
      "Choosing breakpoints by device names instead of where the content actually breaks.",
      "Testing only by resizing a desktop window, never on a touch device or with long translated text.",
      "Hiding important content on mobile instead of reorganizing it."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take a page you know and list what should change at phone, tablet and desktop widths. Classify each change as layout, content priority, or interaction (touch versus hover)."
      },
      {
        "difficulty": "Medium",
        "prompt": "Build a card grid with CSS Grid `repeat(auto-fit, minmax(16rem, 1fr))` and no media queries. Then add one media query only for the navigation."
      },
      {
        "difficulty": "Medium",
        "prompt": "Make a customer order-history page responsive: the table becomes stacked cards on phones, with 44px touch targets and no horizontal scroll at 320px."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: 360px width, 200% text zoom, a 60-character unbroken ID, German-length labels, landscape rotation and a slow image. Record every overflow and fix each."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page responsive checklist and the supported device matrix for a customer project: breakpoints, minimum width, touch target size, browsers, and how each is tested."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does mobile first mean and why use it?",
        "answer": "You write the small-screen layout as the default and add larger-screen rules with min-width queries. It forces content prioritization, keeps CSS simpler because desktop rules only override differences, and usually loads less on phones."
      },
      {
        "question": "Flexbox versus Grid?",
        "answer": "Flexbox lays out items along one axis and suits toolbars, navs and rows that wrap. Grid handles rows and columns together and suits page and card layouts. They combine well: Grid for the page frame, Flexbox inside components."
      },
      {
        "question": "A customer says the page scrolls sideways on their phone. How do you debug?",
        "answer": "Reproduce at 360px in device emulation, then find the element wider than the viewport by inspecting overflow, commonly a fixed-width table, an image without max-width or a long unbroken string. Fix at the cause with fluid sizing or a scroll wrapper rather than hiding overflow on the body."
      },
      {
        "question": "Why not disable pinch zoom to keep the layout stable?",
        "answer": "Users with low vision rely on zoom, and blocking it fails accessibility guidelines. A layout that breaks when zoomed should be fixed instead."
      },
      {
        "question": "When do container queries beat media queries?",
        "answer": "When a component appears in different-width places, like a card in a sidebar and in a main column. Media queries look at the viewport, so they cannot tell the difference. Container queries let the component adapt to the space it actually has."
      },
      {
        "question": "How would you decide supported devices for a customer deployment?",
        "answer": "Ask who uses it and where: field staff on tablets, call center on large monitors, executives on phones. Check their managed browsers and OS versions, write the matrix down, and test those first. It avoids over-investing in devices nobody uses."
      }
    ],
    "relatedTopics": [
      "browser-rendering-lifecycle",
      "accessibility",
      "frontend-performance",
      "design-systems"
    ],
    "keywords": [
      "viewport",
      "media queries",
      "mobile first",
      "flexbox",
      "grid",
      "container queries",
      "touch targets"
    ]
  },
  {
    "id": "frontend-testing",
    "title": "Frontend testing",
    "level": "beginner",
    "description": "Phase 16 (Frontend): testing UI behavior at the right level (unit, component, end-to-end) and keeping tests from flaking.",
    "explanation": "Frontend tests answer \"will users still be able to do the thing after this change?\" at three levels. **Unit tests** check pure functions (formatters, validators, reducers): milliseconds, no browser. **Component tests** render one component and interact like a user, with tools such as Testing Library on Vitest or Jest. **End-to-end (E2E) tests** drive a real browser through a whole flow with Playwright or Cypress: slow, but they catch wiring, routing and real-browser problems.\n\nThe **test pyramid** (many unit tests, fewer component tests, a few E2E tests) is a guide to cost: lower layers are faster and pinpoint failures, higher layers are more realistic. Choose the lowest level that can fail for the reason you care about.\n\nTest **behavior, not implementation**. Query by what the user perceives (role, label, text) instead of CSS classes or component internals, so refactors do not break tests. Assert outcomes (an error message appears, a request is sent with the right body) rather than state variables. **Mock at the network boundary** (for example with a fake fetch or a tool like MSW) so the real component code runs and only the server is replaced.\n\nRun an automated accessibility check (such as axe) in component or E2E tests and check a phone-width viewport. Keep tests independent and deterministic.\n\n**What actually goes wrong in production**\n\n- **Flaky tests**: an assertion runs before an async update, passes on a fast laptop and fails in CI. Fix: wait for the condition (`waitFor`, `findBy`, Playwright auto-waiting) instead of fixed sleeps, and fake timers when time itself matters.\n- **Green tests, broken product**: everything is mocked, so a renamed API field passes tests but breaks the page. Fix: keep a few E2E or contract tests against a real or realistic backend and generate types from the API schema.\n- **Brittle suite nobody trusts**: tests select by class names and snapshots; every refactor turns them red and people start ignoring them. Fix: query by role and text, shrink snapshots to small meaningful outputs, and delete tests that fail for non-behavioral reasons.",
    "analogy": "Frontend tests are like a pre-flight checklist: quick checks on each part, a few rehearsed flights of the whole plane, and no one checking the paint color.",
    "examples": [
      {
        "title": "Unit tests with the built-in node:test runner",
        "code": "const test = require(\"node:test\");\nconst assert = require(\"node:assert/strict\");\n\nfunction formatPrice(cents, currency = \"USD\") {\n  if (!Number.isInteger(cents)) throw new TypeError(\"cents must be an integer\");\n  return new Intl.NumberFormat(\"en-US\", { style: \"currency\", currency }).format(cents / 100);\n}\n\nfunction renderCartBadge(count) {\n  return count > 0 ? '<span aria-label=\"' + count + ' items in cart\">' + count + \"</span>\" : \"\";\n}\n\ntest(\"formats cents as currency\", () => {\n  assert.equal(formatPrice(123456), \"$1,234.56\");\n  assert.equal(formatPrice(5), \"$0.05\");\n});\n\ntest(\"rejects fractional cents instead of showing a wrong price\", () => {\n  assert.throws(() => formatPrice(10.5), TypeError);\n});\n\ntest(\"badge is hidden when the cart is empty and labelled otherwise\", () => {\n  assert.equal(renderCartBadge(0), \"\");\n  assert.match(renderCartBadge(3), /aria-label=\"3 items in cart\"/);\n});",
        "walkthrough": [
          {
            "code": "const test = require(\"node:test\");",
            "explanation": "Node ships a test runner, so this needs no dependency. Vitest and Jest follow the same shape."
          },
          {
            "code": "assert.equal(formatPrice(123456), \"$1,234.56\");",
            "explanation": "Assert the visible result for typical input. Thousands separators and decimals are the classic bugs."
          },
          {
            "code": "assert.throws(() => formatPrice(10.5), TypeError);",
            "explanation": "Test the bad input path: the function fails loudly instead of showing a wrong price."
          },
          {
            "code": "assert.equal(renderCartBadge(0), \"\");",
            "explanation": "Test edge values like zero, which commonly render a stray \"0\" badge."
          },
          {
            "code": "assert.match(renderCartBadge(3), /aria-label=\"3 items in cart\"/);",
            "explanation": "Assert what the user (and screen reader) perceives, not the internal structure."
          }
        ],
        "explanation": "Runs with `node --test test1.js` (or `node test1.js`). It tests a pure formatter, an invalid-input case, and the markup of a tiny render function through its output, including its accessible label."
      },
      {
        "title": "Failure case: a flaky assertion versus waiting for the condition",
        "code": "const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));\n\nasync function waitFor(assertion, timeout = 500, interval = 10) {\n  const deadline = Date.now() + timeout;\n  for (;;) {\n    try {\n      return assertion();\n    } catch (error) {\n      if (Date.now() >= deadline) throw error;\n      await sleep(interval);\n    }\n  }\n}\n\nfunction loadList() {\n  const view = { text: \"Loading...\" };\n  sleep(50 + Math.random() * 100).then(() => {\n    view.text = \"3 results\";\n  });\n  return view;\n}\n\n(async () => {\n  const brittle = loadList();\n  try {\n    if (brittle.text !== \"3 results\") throw new Error(\"expected 3 results, got \" + brittle.text);\n  } catch (error) {\n    console.log(\"brittle:\", error.message);\n  }\n  const robust = loadList();\n  await waitFor(() => {\n    if (robust.text !== \"3 results\") throw new Error(\"not yet\");\n  });\n  console.log(\"robust:\", robust.text);\n  const never = { text: \"Loading...\" };\n  await waitFor(() => { if (never.text !== \"done\") throw new Error(\"still \" + never.text); }, 60).catch((e) => console.log(\"timeout:\", e.message));\n})();",
        "explanation": "Runs with node. The brittle check asserts immediately and sees \"Loading...\". The robust check retries until the condition holds or times out, like `waitFor` in Testing Library. The last line shows the timeout surfacing the real reason instead of hanging."
      }
    ],
    "howItWorks": "1. Arrange: render the component or open the page with controlled data (mock the network).\n2. Act: click, type or navigate the way a user would.\n3. Assert: wait for the visible outcome (text, role, request sent, URL).\n4. Clean up: unmount, reset mocks and storage so tests stay independent.\n5. CI runs unit and component tests on every commit, and E2E on key flows, with traces or screenshots saved for failures.",
    "whyItExists": "UI code changes constantly and breaks in ways that only show in the browser. Automated tests let teams refactor and ship without manually clicking every flow. For a forward deployed engineer, they also protect the customer from regressions after you leave.",
    "whenToUse": "Write unit tests for logic, component tests for interactive behavior (forms, tables, states), and E2E tests for the few critical paths: sign in, create the main object, pay. Add a regression test for every production bug.",
    "whenNotToUse": "Do not test framework behavior or pure styling, and do not duplicate the same check at all three levels. Avoid snapshot tests of big markup trees and E2E tests for edge cases that a unit test covers faster.",
    "commonMistakes": [
      "Selecting elements by CSS class or test ids everywhere instead of by role, label and text, which misses accessibility problems.",
      "Using fixed sleeps like `setTimeout(500)` instead of waiting for a condition.",
      "Mocking so much that the test only checks the mocks.",
      "Approving huge snapshots without reading them.",
      "Sharing state between tests, so they pass in one order and fail in another.",
      "Running E2E tests against a shared environment with changing data, making failures hard to reproduce."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For a login page, list which behaviors you would test at unit, component and E2E level, and why each belongs at that level."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write unit tests with `node:test` or Vitest for a `validateEmail` and `formatDate` function, including empty, invalid and edge inputs."
      },
      {
        "difficulty": "Medium",
        "prompt": "For a small todo or order form, write a component test that types input, submits, mocks the API, and asserts the success message and the request body. Add one E2E test for the same flow at phone width."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: add random latency, make the API return 500, a slow response, and a changed field name. Find which tests flake or miss each failure, and fix the tests or add contract checks."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page testing strategy for a customer project: what is tested at each level, mocking rules, test data policy, CI gates, how flakes are handled, and who owns the suite after handover."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between unit, component and E2E tests?",
        "answer": "Unit tests check pure logic quickly, component tests render a piece of UI and simulate user actions, and E2E tests drive a real browser through a full flow. Cost and realism both rise from unit to E2E, so I use the cheapest level that can catch the bug."
      },
      {
        "question": "Why query by role and text instead of CSS selectors?",
        "answer": "Users find elements by what they see and what assistive tech announces, so role and text queries test the real experience and survive refactors. They also reveal missing labels. Class names are implementation details that change without any behavior change."
      },
      {
        "question": "A test passes locally but fails sometimes in CI. How do you handle it?",
        "answer": "Treat it as a bug in the test or the app, not noise. Reproduce with retries and traces, look for assertions racing async updates, shared state, time dependence or ordering, and replace sleeps with condition waits."
      },
      {
        "question": "What should you mock?",
        "answer": "Mock the boundary you do not control or that is slow or nondeterministic: network, time, randomness. Avoid mocking your own components, since then you are testing the mock. Keep a few tests against a realistic backend to catch contract drift."
      },
      {
        "question": "How many E2E tests should a project have?",
        "answer": "Few, covering the critical user journeys and integration points. They are slow and more flaky, so extra coverage is better in component and unit tests. A small, reliable E2E suite that runs on every merge beats a large one nobody trusts."
      },
      {
        "question": "What would you hand over to a customer team so tests survive after you leave?",
        "answer": "Document how to run each layer, the test data policy and the CI setup, keep tests readable, and ensure a green main branch on handover. Include a short guide for adding a test per bug fix."
      }
    ],
    "relatedTopics": [
      "form-architecture",
      "accessibility",
      "api-integration-patterns",
      "responsive-design"
    ],
    "keywords": [
      "unit tests",
      "component tests",
      "E2E",
      "Testing Library",
      "Playwright",
      "flaky tests",
      "mocking"
    ]
  },
  {
    "id": "design-systems",
    "title": "Design systems",
    "level": "beginner",
    "description": "Phase 16 (Frontend): a shared kit of tokens, components and rules so products look and work consistently, and can be re-themed per customer.",
    "explanation": "A **design system** is a shared set of reusable parts plus the rules for using them. It has three layers: **design tokens** (named values such as `color.brand` or `space.md`), **components** (button, input, modal, built once with accessibility included) and **guidelines** (when to use which, and when not to). The point is that a decision is made once and every screen inherits it.\n\nThe key mental model is **layering with one-way dependency**. Primitive tokens (`blue-600`) feed semantic tokens (`color.action`), semantic tokens feed components (`Button` reads `color.action`), and screens compose components. Re-theming for a customer means overriding semantic tokens, never editing components. Tokens are usually exported as CSS custom properties so they work in any framework and can change at runtime.\n\nDetails a senior must know:\n- **Components own behavior, not just looks**: keyboard handling, focus management and ARIA live in the component, so a fix lands everywhere.\n- **Composition beats configuration**: a Button with 30 props becomes unmaintainable; prefer small parts (`Card`, `Card.Header`) and slots.\n- **Version it** like a library (semver, changelog, deprecations) so consumers can upgrade on their own schedule.\n- Adopt an existing system (Material, Radix, Shadcn-style kits) before building your own; building one is a long-term product with maintainers.\n\n**What actually goes wrong in production:**\n- **A customer theme breaks contrast.** Their brand yellow on white fails WCAG (4.5:1 for normal text). Fix: validate every theme in CI or at upload time with a contrast check, and let semantic tokens such as `brandText` fall back to an accessible default.\n- **Forked components.** A deadline hits, someone copies the Button and tweaks it; six months later there are four buttons. Fix: make the escape hatch cheap (a variant or slot) and review forks as a signal the system is missing something.\n- **Token sprawl.** Hundreds of near-duplicate values (`gray-1`...`gray-37`) nobody dares remove. Fix: a small scale, semantic names, and a lint rule against raw hex values in app code.",
    "analogy": "It is like a set of LEGO bricks with an instruction booklet: every builder snaps together the same pieces, so the models match, and swapping the brick color changes every model at once.",
    "examples": [
      {
        "title": "Tokens with a per-customer override",
        "code": "const base = { color: { brand: \"#0b5fff\", text: \"#1a1a1a\" }, space: { sm: 8, md: 16 } };\nconst customerTheme = { color: { brand: \"#c2185b\" } };\n\nfunction mergeTokens(defaults, overrides) {\n  const result = {};\n  for (const key of Object.keys(defaults)) {\n    const value = defaults[key];\n    const override = overrides[key];\n    result[key] =\n      typeof value === \"object\" ? mergeTokens(value, override ?? {}) : override ?? value;\n  }\n  return result;\n}\n\nfunction toCssVariables(tokens, prefix = \"-\") {\n  return Object.entries(tokens).flatMap(([key, value]) =>\n    typeof value === \"object\"\n      ? toCssVariables(value, `${prefix}-${key}`)\n      : `${prefix}-${key}: ${typeof value === \"number\" ? value + \"px\" : value};`\n  );\n}\n\nconsole.log(toCssVariables(mergeTokens(base, customerTheme)).join(\"\\n\"));",
        "explanation": "Runs in Node and prints CSS custom properties. Only the semantic token the customer cares about is overridden; everything else inherits the defaults.",
        "walkthrough": [
          {
            "code": "const base = { color: { brand: \"#0b5fff\", ... }, space: { ... } };",
            "explanation": "Default tokens are plain nested data: easy to review, diff and export."
          },
          {
            "code": "const customerTheme = { color: { brand: \"#c2185b\" } };",
            "explanation": "A customer theme is a sparse override, not a full copy, so new default tokens still reach them."
          },
          {
            "code": "typeof value === \"object\" ? mergeTokens(value, override ?? {}) : override ?? value",
            "explanation": "Recursively walk the defaults and take the override only where one exists."
          },
          {
            "code": "toCssVariables(tokens, prefix)",
            "explanation": "Flatten to names like `--color-brand`; numbers get a `px` unit."
          },
          {
            "code": "console.log(toCssVariables(...).join(\"\\n\"))",
            "explanation": "Paste this output into a `:root` or a scoped selector and every component restyles with no code change."
          }
        ]
      },
      {
        "title": "Failure case: a customer theme fails contrast",
        "code": "function channel(hex) {\n  const value = parseInt(hex, 16) / 255;\n  return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;\n}\n\nfunction luminance(color) {\n  const [r, g, b] = [1, 3, 5].map((i) => channel(color.slice(i, i + 2)));\n  return 0.2126 * r + 0.7152 * g + 0.0722 * b;\n}\n\nfunction contrastRatio(foreground, background) {\n  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);\n  return (light + 0.05) / (dark + 0.05);\n}\n\nfunction checkTheme(theme, pairs) {\n  return pairs\n    .map(([fg, bg]) => ({ fg, bg, ratio: contrastRatio(theme[fg], theme[bg]) }))\n    .filter((pair) => pair.ratio < 4.5)\n    .map((pair) => `${pair.fg} on ${pair.bg} is ${pair.ratio.toFixed(2)}:1, needs 4.5:1`);\n}\n\nconst customerTheme = { surface: \"#ffffff\", text: \"#1a1a1a\", brandText: \"#ffd54f\" };\nconst failures = checkTheme(customerTheme, [[\"text\", \"surface\"], [\"brandText\", \"surface\"]]);\nconsole.log(failures.length ? failures.join(\"\\n\") : \"theme ok\");\nif (failures.length) process.exitCode = 1;",
        "explanation": "Computes the WCAG contrast ratio from hex colors. The brand yellow on white scores about 1.4:1, so the check fails with an actionable message and a non-zero exit code a CI job can act on."
      }
    ],
    "howItWorks": "1. Designers and engineers agree on primitive tokens, then semantic tokens that name intent.\n2. A build step exports tokens (JSON to CSS variables, and platform formats if needed).\n3. Components read only semantic tokens and carry their accessibility behavior.\n4. A catalog documents each component with live examples and states (hover, focus, disabled, error).\n5. Apps import the versioned package; a theme is a token override applied at the root.\n6. CI runs visual diffs, accessibility checks and a theme contrast check before release.",
    "diagram": "primitives --> semantic tokens --> components --> screens\n(blue-600)     (color.action)      (Button)      (Checkout)\n                    ^\n                    |\n          customer theme override",
    "whyItExists": "Without shared parts every team re-solves buttons and focus handling, and the product drifts. A system trades up-front investment for speed and consistency later; the alternative is copy-paste UI, which is faster for week one and slower from month three.",
    "whenToUse": "Use one when several screens or apps share a look, when customers need branding, or when more than two engineers build UI. For a forward deployed engineer, adopting the customer's existing system (or a mature open-source one) usually beats inventing a new one.",
    "whenNotToUse": "Do not build a custom system for a single small internal tool or a throwaway prototype; a component library off the shelf is enough. Integrate with a customer system that already works.",
    "commonMistakes": [
      "Building a custom system before adopting a proven one, then spending a year maintaining buttons.",
      "Using raw hex values and pixel numbers in app code, which bypasses the tokens and defeats re-theming.",
      "Letting components expose a prop for every variation until nobody knows which combinations are valid.",
      "Treating accessibility as a later pass instead of building it into each component and testing it.",
      "Shipping breaking component changes without a version, changelog or deprecation period."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take any app screen and mark each element as token, component or guideline. Draw the primitive -> semantic -> component layering for its colors."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the token example to emit a dark theme as a second override and write the CSS under `[data-theme=dark]`. Check that a missing token falls back to the default."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a three-component kit (Button, TextField, Alert) driven by tokens, and re-theme it for two fictional customers with only token overrides."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: give a theme a low-contrast brand color, an invalid hex string and a missing token. Make your pipeline reject or repair each with a clear message, and test them."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page README for the kit: how to install, the token naming rules, how to add a component, the versioning policy, and how a customer submits a theme."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a design token and why use semantic names?",
        "answer": "A token is a named design value, like `color.action`. Semantic names describe intent rather than appearance, so you can change what 'action' looks like per theme or customer without touching components. A raw name like `blue-600` is fine as a primitive underneath."
      },
      {
        "question": "How would you theme one product for many customers?",
        "answer": "Keep components reading only semantic tokens and apply each customer's sparse override at the root, usually via CSS custom properties. Validate each theme (contrast, valid values) before accepting it, and fall back to defaults for anything missing."
      },
      {
        "question": "A customer's brand color fails contrast. What do you do?",
        "answer": "Show them the measured ratio and propose the closest accessible shade, since the failure is about their users' legibility, not taste."
      },
      {
        "question": "Build a design system or adopt one?",
        "answer": "Adopt by default: mature systems come with accessibility work, docs and maintainers. Build only when the brand or product constraints genuinely cannot be met, and then wrap or extend an unstyled primitive library rather than starting from raw DOM."
      },
      {
        "question": "How do you stop teams forking components?",
        "answer": "Make the sanctioned path easier than copying: variants, slots, and fast response to requests. Track forks as backlog signals, and add lint rules and review for raw values and duplicated components."
      },
      {
        "question": "How do you roll out a breaking component change safely?",
        "answer": "Use semver, publish a changelog and codemod if possible, keep the old API deprecated for a window, and run visual regression across consuming apps. Never change behavior silently under a patch version."
      }
    ],
    "relatedTopics": [
      "accessibility",
      "responsive-design",
      "frontend-testing",
      "developer-experience"
    ],
    "keywords": [
      "design tokens",
      "component library",
      "theming",
      "css variables",
      "contrast",
      "storybook",
      "semver"
    ]
  },
  {
    "id": "admin-and-configuration-dashboards",
    "title": "Admin and configuration dashboards",
    "level": "beginner",
    "description": "Phase 16 (Frontend): safe internal screens where operators change settings and manage customer data, with roles, validation, audit logs and conflict handling.",
    "explanation": "An **admin or configuration dashboard** lets non-engineers change live behavior: feature flags, thresholds, connectors, user roles, customer data. In forward deployed work these screens are often how the customer runs your solution after you leave, so they replace tickets to engineers. Because one click can change production behavior, safety matters more than polish.\n\nThe mental model: the UI is only a convenience; the **server is the authority**. Hiding a button is not security. Every write goes through an API that checks **authorization** (is this user allowed this action on this record), **validates** input against a schema, and records an **audit log** entry (who, when, what changed, old and new value). Roles are usually checked as permissions (`settings:write`) rather than hardcoded role names.\n\nDetails a senior must know:\n- **Show the diff before saving** and ask for confirmation on risky or destructive changes; type-the-name confirmation for deletes.\n- **Prefer reversible actions**: soft delete, versioned config, a 'revert to previous' button.\n- **Optimistic concurrency**: send the version you loaded; the server rejects the write if it changed (HTTP 409 or 412 are common choices), so two admins do not silently overwrite each other.\n- **Secrets** (API keys) are write-only in the UI: show the last four characters, never the value.\n\n**What actually goes wrong in production:**\n- **Silent overwrite.** Two admins edit the same page; the last save wins and wipes the other change. Fix: a version field and a conflict response that shows the current values.\n- **Role bypass.** A viewer calls the save endpoint directly because only the button was hidden. Fix: authorize on the server and add a test per role per endpoint.\n- **Bad setting takes the system down.** A retry limit of 0 or a webhook set to `http://` breaks integrations. Fix: schema validation with sane bounds, a preview of impact, and a fast revert via the audit history.",
    "analogy": "It is like a control panel in a power plant: clear labels, guards over the dangerous switches, a log of who pressed what, and an interlock that stops two operators giving opposite orders.",
    "examples": [
      {
        "title": "Server-side save: role check, validation, diff and audit entry",
        "code": "const roles = { viewer: 0, editor: 1, admin: 2 };\nconst rules = {\n  retryLimit: (v) => Number.isInteger(v) && v >= 0 && v <= 10,\n  webhookUrl: (v) => typeof v === \"string\" && v.startsWith(\"https://\"),\n};\nconst store = { config: { retryLimit: 3, webhookUrl: \"https://a.example/hook\" }, audit: [] };\n\nfunction saveSettings(user, changes) {\n  if (roles[user.role] < roles.editor) throw new Error(\"forbidden: editor role required\");\n  const errors = Object.entries(changes)\n    .filter(([key, value]) => !rules[key] || !rules[key](value))\n    .map(([key]) => `invalid value for ${key}`);\n  if (errors.length) throw new Error(errors.join(\"; \"));\n  const diff = Object.entries(changes)\n    .filter(([key, value]) => store.config[key] !== value)\n    .map(([key, value]) => ({ key, from: store.config[key], to: value }));\n  Object.assign(store.config, changes);\n  store.audit.push({ who: user.name, at: new Date().toISOString(), diff });\n  return diff;\n}\n\nconsole.log(saveSettings({ name: \"ana\", role: \"editor\" }, { retryLimit: 5 }));\nfor (const attempt of [\n  [{ name: \"bob\", role: \"viewer\" }, { retryLimit: 1 }],\n  [{ name: \"ana\", role: \"editor\" }, { retryLimit: 99, webhookUrl: \"http://x\" }],\n]) {\n  try { saveSettings(...attempt); } catch (error) { console.log(error.message); }\n}\nconsole.log(store.audit.length, \"audit entry\");",
        "explanation": "Runs in Node as a stand-in for the API. A viewer is refused, bad values are rejected with field-level messages, and the successful save records exactly what changed.",
        "walkthrough": [
          {
            "code": "const roles = { viewer: 0, editor: 1, admin: 2 };",
            "explanation": "Roles are ordered so one comparison checks a minimum privilege."
          },
          {
            "code": "const rules = { retryLimit: ..., webhookUrl: ... };",
            "explanation": "Each setting has a validator; unknown keys are rejected too, so clients cannot invent settings."
          },
          {
            "code": "if (roles[user.role] < roles.editor) throw ...",
            "explanation": "Authorization happens before any work, on the server."
          },
          {
            "code": "const diff = Object.entries(changes).filter(...)",
            "explanation": "Only real changes are recorded, with old and new values."
          },
          {
            "code": "store.audit.push({ who, at, diff })",
            "explanation": "The audit entry is what lets you answer 'who changed this and when' and revert."
          }
        ]
      },
      {
        "title": "Failure case: two admins save at once",
        "code": "const store = { version: 1, config: { retryLimit: 3 } };\n\nfunction save(expectedVersion, changes) {\n  if (expectedVersion !== store.version) {\n    const error = new Error(\"conflict\");\n    error.current = { version: store.version, config: { ...store.config } };\n    throw error;\n  }\n  Object.assign(store.config, changes);\n  store.version += 1;\n  return store.version;\n}\n\nconst adminA = { version: store.version };\nconst adminB = { version: store.version };\nconsole.log(\"A saved, now v\" + save(adminA.version, { retryLimit: 5 }));\ntry {\n  save(adminB.version, { retryLimit: 1 });\n} catch (error) {\n  console.log(error.message, \"- reload shows\", JSON.stringify(error.current));\n  adminB.version = error.current.version;\n  console.log(\"B retried after review, now v\" + save(adminB.version, { retryLimit: 1 }));\n}",
        "explanation": "Both admins load version 1. A saves first; B's save is rejected with the current state, so B can review before retrying instead of overwriting A's change. In a real API this is a 409 or 412 response with the current record."
      }
    ],
    "howItWorks": "1. The page loads the record and its `version`.\n2. The admin edits; the client validates for fast feedback and shows a diff.\n3. The client sends changes plus the loaded version.\n4. The server authenticates, authorizes, validates against the schema, and checks the version.\n5. On success it applies the change, increments the version and writes an audit entry; on conflict it returns the current record.\n6. Sensitive changes may need a second approver or take effect on a schedule.",
    "diagram": "Browser            API                    Store\n  | load  ------->  |  read + version ---->|\n  | edit + diff     |                      |\n  | save(v=3) --->  | authz, validate      |\n  |                 | v == current? ------>| write v=4\n  | <--- 409 + current if stale            | audit log\n  | <--- 200 + new version                 |",
    "whyItExists": "Operators need to change behavior faster than a release cycle allows, and handing the customer a safe screen is cheaper than being their change desk. The alternative, editing config files or database rows by hand, is faster to build and far more dangerous.",
    "whenToUse": "Build one when settings change often, when non-engineers own the change, or when the customer needs self-service after handover. Start with the three or four settings that actually change.",
    "whenNotToUse": "Skip a custom dashboard for settings that change rarely: a reviewed config file in version control gives history and review for free. For generic data browsing, an off-the-shelf admin tool or read-only BI view may beat custom code.",
    "commonMistakes": [
      "Hiding controls in the UI but not checking permissions on the server endpoint.",
      "Saving whole objects with no version, so concurrent edits silently overwrite each other.",
      "No audit log, so when something breaks nobody can tell what changed or revert it.",
      "Displaying secrets back to the user instead of making them write-only.",
      "Loading entire tables into the browser instead of paging, searching and sorting on the server."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List ten things an admin could change in a customer's AI assistant. Classify each as safe, risky or destructive, and say what protection each class needs."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the save example with a `revert(auditId)` function that restores the old values and writes its own audit entry."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a feature-flag admin page with a table (search, sort, paging), an edit form with diff preview, and an audit view, backed by an in-memory API."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: call the save endpoint as a viewer, send stale versions, send oversized and invalid values, and replay one request twice. Write a test for each and confirm the audit log stays correct."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook for the customer's operators: each setting and safe range, who may change it, how to revert, and who to call when a change causes an incident."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why must authorization be on the server?",
        "answer": "The client is under the user's control, so hidden buttons are cosmetic. Anyone can call the API directly, so every endpoint must verify identity and permission and validate input regardless of what the UI shows."
      },
      {
        "question": "How do you prevent two admins overwriting each other?",
        "answer": "Optimistic concurrency: the client sends the version it loaded and the server rejects the write if the record has changed, returning the current state."
      },
      {
        "question": "What belongs in an audit log?",
        "answer": "Actor, timestamp, action, target and the before and after values, plus request or correlation id. It should be append-only, queryable and never contain secret values. It enables investigation and one-click revert."
      },
      {
        "question": "An admin's change caused an outage. What do you do?",
        "answer": "Revert first using the audit history, then investigate. Afterwards add validation or bounds so that value cannot be set again, a preview of impact, and perhaps a staged rollout or approval for that setting."
      },
      {
        "question": "Dashboard or config file in git?",
        "answer": "If changes are rare, technical and need review, use a config file in git. If non-engineers change values frequently and need immediate effect, build a dashboard, but keep validation, history and revert so it is not less safe than the file."
      },
      {
        "question": "How do you handle secrets in a configuration UI?",
        "answer": "Make them write-only: store encrypted, show only a masked suffix, and allow rotate or replace but never reveal. Log that a secret changed without logging its value."
      }
    ],
    "relatedTopics": [
      "authentication-flows",
      "form-architecture",
      "data-visualization",
      "design-systems"
    ],
    "keywords": [
      "admin panel",
      "rbac",
      "audit log",
      "optimistic concurrency",
      "feature flags",
      "validation",
      "409 conflict"
    ]
  },
  {
    "id": "developer-experience",
    "title": "Developer experience",
    "level": "beginner",
    "description": "Phase 16 (Frontend): making a codebase quick to set up, run, test and change, so the customer's team can inherit it.",
    "explanation": "**Developer experience (DX)** is how easy and safe it is for engineers to work in a codebase: clone it, run it, change it, test it, ship it. For a forward deployed engineer it is a handover issue: the customer's team will own your code, and a project nobody can start in an hour effectively does not get handed over.\n\nThe mental model is **time to first success and length of the feedback loop**. Measure two things: how long from `git clone` to a running app with working tests (aim for under an hour, ideally minutes), and how long from saving a file to learning whether it works (seconds for types and unit tests). Everything in DX is shrinking those two numbers and removing ways to get stuck.\n\nPractices that move them:\n- **One command** to set up and one to run (`npm run setup`, `npm start`), pinned runtime versions (`.nvmrc`, lockfile) and a `.env.example` with every variable.\n- **Fail fast with fixes**: validate config at startup and print what is wrong and how to fix it, not a stack trace.\n- **Same checks locally and in CI**: lint, type-check, test, so 'works on my machine' disappears.\n- **Seed data and fixtures** so the app is usable without production access.\n- **A short README** with prerequisites, commands, architecture map and how to debug, plus a CONTRIBUTING and an ADR trail for decisions.\n- **Automate style** with a formatter and linter in a pre-commit hook so reviews discuss logic.\n\n**What actually goes wrong in production:**\n- **Works on my machine.** Different Node versions or missing env vars cause confusing failures at handover. Fix: pin versions, run a `doctor` check, and test setup on a clean machine or container.\n- **Flaky or slow tests** get ignored, then disabled, then bugs ship. Fix: quarantine flaky tests, keep the fast suite under a couple of minutes, and run slow ones separately.\n- **Tribal knowledge.** Only you know the deploy steps. Fix: write the runbook while you still own the project and have a customer engineer follow it unaided as the acceptance test.",
    "analogy": "It is like a well-organized kitchen: ingredients labeled, tools where you expect them, a recipe card on the wall. A new cook can make dinner on day one without asking where anything is.",
    "examples": [
      {
        "title": "A tiny doctor script that checks the environment",
        "code": "import { existsSync } from \"node:fs\";\n\nconst checks = [\n  { name: \"Node 20 or newer\", ok: () => Number(process.versions.node.split(\".\")[0]) >= 20, fix: \"install Node 20+ (see .nvmrc)\" },\n  { name: \"package.json present\", ok: () => existsSync(\"package.json\"), fix: \"run from the repository root\" },\n  { name: \".env present\", ok: () => existsSync(\".env\"), fix: \"cp .env.example .env\" },\n];\n\nconst failed = checks.filter((check) => !check.ok());\nfor (const check of checks) {\n  console.log(`${failed.includes(check) ? \"FAIL\" : \"ok  \"} ${check.name}`);\n}\nfor (const check of failed) console.log(`  fix: ${check.fix}`);\nprocess.exitCode = failed.length ? 1 : 0;",
        "explanation": "Save as `doctor.mjs` and run with `node doctor.mjs`. It prints a status line per check and a concrete fix for each failure, and exits non-zero so CI and setup scripts can stop. The result depends on your machine: it reports FAIL for Node below 20 or files missing in the current directory.",
        "walkthrough": [
          {
            "code": "import { existsSync } from \"node:fs\";",
            "explanation": "Built-ins only, so the script runs before `npm install`."
          },
          {
            "code": "const checks = [{ name, ok, fix }, ...]",
            "explanation": "Each check pairs a test with the advice a stuck newcomer needs."
          },
          {
            "code": "checks.filter((check) => !check.ok())",
            "explanation": "Run all checks and collect every failure, not just the first."
          },
          {
            "code": "console.log(`${... ? \"FAIL\" : \"ok  \"} ${check.name}`)",
            "explanation": "One readable line per check."
          },
          {
            "code": "process.exitCode = failed.length ? 1 : 0;",
            "explanation": "A real exit code lets setup scripts and CI stop on problems."
          }
        ]
      },
      {
        "title": "Failure case: validate configuration at startup",
        "code": "const schema = {\n  API_URL: (v) => /^https?:\\/\\//.test(v) || \"must start with http:// or https://\",\n  PORT: (v) => (Number.isInteger(+v) && +v > 0 && +v < 65536) || \"must be a port between 1 and 65535\",\n  API_KEY: (v) => v.length >= 8 || \"must be at least 8 characters\",\n};\n\nfunction loadConfig(env) {\n  const problems = Object.entries(schema).flatMap(([name, check]) => {\n    if (env[name] === undefined) return [`${name}: missing, copy it from .env.example`];\n    const result = check(env[name]);\n    return result === true ? [] : [`${name}: ${result}`];\n  });\n  if (problems.length) throw new Error(\"Invalid configuration\\n- \" + problems.join(\"\\n- \"));\n  return { apiUrl: env.API_URL, port: Number(env.PORT), apiKey: env.API_KEY };\n}\n\nconsole.log(loadConfig({ API_URL: \"https://api.test\", PORT: \"8080\", API_KEY: \"abcdefgh\" }).port);\ntry {\n  loadConfig({ API_URL: \"api.test\", PORT: \"99999\" });\n} catch (error) {\n  console.log(error.message);\n}",
        "explanation": "Runs in Node. Instead of crashing later with `undefined` somewhere deep in the app, the loader reports every missing or invalid variable at once, with what to do about each."
      }
    ],
    "howItWorks": "1. A newcomer clones the repo and reads the README.\n2. A setup command installs pinned dependencies and copies `.env.example`.\n3. A doctor or startup check validates tools and configuration, reporting fixes.\n4. A dev server with hot reload and a watch-mode test runner give seconds-long feedback.\n5. A pre-commit hook formats and lints; CI runs the identical lint, type-check and test commands.\n6. Handover is accepted when a customer engineer follows the README alone and ships a small change.",
    "diagram": "clone -> setup -> doctor -> run -> edit -> test -> commit\n  |        |        |        |      ^________|\n  |        |        |        +- hot reload (seconds)\n  +--------+--------+-- each step prints a fix on failure\n                CI repeats: lint, types, tests",
    "whyItExists": "Engineer time is the most expensive input, and friction compounds: slow setup, flaky tests and unclear errors cost every person on every day. The alternative of relying on whoever wrote it works only until that person leaves, which in handover work is by design.",
    "whenToUse": "Invest as soon as a second person touches the repo, and always before handover. Even a one-week integration benefits from a README, a `.env.example` and one run command.",
    "whenNotToUse": "Do not build elaborate internal tooling, custom CLIs or platform layers for a short-lived script or single-developer prototype. Keep it to a README and a lockfile; extra machinery becomes the thing the customer must maintain.",
    "commonMistakes": [
      "A README that was accurate once; commands rot, so test the setup steps regularly or in CI.",
      "Missing or unpinned versions of Node, Python or dependencies, producing different behavior per machine.",
      "Configuration errors that surface as a crash far from the cause instead of a startup message naming the variable.",
      "Letting flaky or slow tests linger until the team stops trusting or running them.",
      "Requiring production credentials or data to run locally instead of providing fixtures and seed data.",
      "Different checks in CI and locally, so a green local run still fails in the pipeline."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Define 'time to first success' and 'feedback loop length' in your own words, and list three things in a project you know that lengthen each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the doctor script to check that the installed Node major version matches `.nvmrc` and that each variable in `.env.example` exists in `.env`."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take a small repo and make setup one command, add a `.env.example`, a startup config validator, a formatter and linter, and a CI workflow running the same scripts."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: set up on a clean container with a wrong Node version, a missing env var and no network after install. Record where a newcomer would get stuck and fix each with a clear message."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the handover README: prerequisites, setup and run commands, architecture map, how to run tests, how to deploy, common errors and who owns what. Have someone else follow it cold and fix what they trip on."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does good DX mean in practice?",
        "answer": "A newcomer can set up and run the project quickly, get fast feedback from types and tests, understand errors, and make a safe change without asking. It is measurable through time to first success and feedback loop length."
      },
      {
        "question": "How do you make a project easy to hand over?",
        "answer": "Pin versions, give one setup and one run command, document env vars and architecture, keep CI identical to local checks, and write a runbook. Then test the handover by having the customer's engineer follow it alone."
      },
      {
        "question": "How should a service report bad configuration?",
        "answer": "Validate everything at startup, collect all problems, name each variable with the expected format and a fix, and exit non-zero. Crashing late with an obscure error costs far more debugging time."
      },
      {
        "question": "Tests are flaky and the team ignores failures. What now?",
        "answer": "Quarantine flaky tests so the main suite is trustworthy, then fix root causes such as shared state, timing and network use. Track the flake rate; an ignored red build is worse than no build."
      },
      {
        "question": "How much tooling is too much?",
        "answer": "Add tooling when it removes repeated friction for several people. Custom scripts, wrappers and frameworks have a maintenance cost the customer inherits, so prefer standard tools they already know."
      },
      {
        "question": "How do you keep local and CI environments consistent?",
        "answer": "Run the same npm scripts or make targets in both, pin runtime versions, use lockfiles, and optionally a dev container. Differences should be explicit and documented, such as secrets only in CI."
      }
    ],
    "relatedTopics": [
      "frontend-testing",
      "design-systems",
      "frontend-performance",
      "api-integration-patterns"
    ],
    "keywords": [
      "dx",
      "onboarding",
      "readme",
      "ci",
      "linting",
      "env example",
      "handover"
    ]
  },
  {
    "id": "user-experience-for-ai-applications",
    "title": "User experience for AI applications",
    "level": "beginner",
    "description": "Phase 16 (Frontend): designing screens for AI features that are slow, variable and sometimes wrong: streaming, stop and retry, sources and safe actions.",
    "explanation": "AI features break three assumptions of ordinary UI: responses are **slow** (seconds, not milliseconds), **non-deterministic** (the same input can give different output) and **sometimes wrong while sounding confident**. Good AI UX is mostly about managing those three facts honestly so users stay in control.\n\nThe mental model is a **small state machine** (idle, streaming, done, stopped, error) fed by events from the model stream. **Streaming** means the server sends the answer in small chunks (commonly Server-Sent Events or a fetch stream) so the user sees progress right away; the UI appends chunks to the current message. Each generation gets a **run id** so chunks from a stopped or older run are ignored instead of corrupting the new one.\n\nPatterns a senior applies:\n- **Control**: a Stop button that actually aborts the request (`AbortController`), Retry and Regenerate, and Edit-and-resend.\n- **Verifiability**: show sources or citations next to claims and make them open the original; say when no source was found.\n- **Calibrated honesty**: signal limits (low confidence, 'based on documents up to...') and provide an easy handoff to a human.\n- **Safe actions**: for side effects (send email, issue refund) show a preview and require confirmation.\n\n**What actually goes wrong in production:**\n- **Stream dies mid-answer.** The user sees half a sentence and a spinner forever. Fix: handle errors explicitly, keep the partial text, show a clear message and a Retry, and set a timeout.\n- **Stale chunks.** The user hits Stop then Retry and old chunks interleave with the new answer. Fix: run ids (or aborting the old request) so late events are dropped.\n- **Confident wrong answer causes an action.** The assistant states a refund policy incorrectly and the agent issues it. Fix: citations, confirmation for side effects, and server-side guardrails and logging.",
    "analogy": "It is like working with a fast but new intern: you watch the work as it appears, ask where they got it, can tell them to stop, and you review before anything goes out under your name.",
    "examples": [
      {
        "title": "A reducer for a streaming answer",
        "code": "function reducer(state, action) {\n  switch (action.type) {\n    case \"start\":\n      return { status: \"streaming\", runId: action.runId, text: \"\", error: null };\n    case \"chunk\":\n      return action.runId === state.runId && state.status === \"streaming\"\n        ? { ...state, text: state.text + action.text }\n        : state;\n    case \"done\":\n      return action.runId === state.runId ? { ...state, status: \"done\" } : state;\n    case \"stop\":\n      return { ...state, status: \"stopped\", runId: null };\n    default:\n      return state;\n  }\n}\n\nlet state = { status: \"idle\", runId: null, text: \"\", error: null };\nconst events = [\n  { type: \"start\", runId: 1 },\n  { type: \"chunk\", runId: 1, text: \"Refunds take \" },\n  { type: \"chunk\", runId: 1, text: \"5 days.\" },\n  { type: \"done\", runId: 1 },\n];\nfor (const event of events) {\n  state = reducer(state, event);\n  console.log(state.status, JSON.stringify(state.text));\n}",
        "explanation": "Runs in Node; the same reducer shape works with React's `useReducer` (the React wiring is not shown or run here). The output shows text growing and ending in `done`.",
        "walkthrough": [
          {
            "code": "case \"start\": return { status: \"streaming\", runId, text: \"\", error: null };",
            "explanation": "A new generation resets text and records which run owns the screen."
          },
          {
            "code": "case \"chunk\": return action.runId === state.runId && state.status === \"streaming\" ? ...",
            "explanation": "Append only when the chunk belongs to the current run and we are still streaming."
          },
          {
            "code": "case \"done\": ... status: \"done\"",
            "explanation": "Marks completion; the UI can now enable Retry and feedback buttons."
          },
          {
            "code": "let state = { status: \"idle\", ... }",
            "explanation": "The initial state is explicit, so the UI never guesses."
          },
          {
            "code": "for (const event of events) state = reducer(state, event)",
            "explanation": "Replaying events like a real stream shows each intermediate state a user would see."
          }
        ]
      },
      {
        "title": "Failure case: stop, retry, stale chunks and a dropped connection",
        "code": "function reducer(state, action) {\n  switch (action.type) {\n    case \"start\":\n      return { status: \"streaming\", runId: action.runId, text: \"\", error: null };\n    case \"chunk\":\n      return action.runId === state.runId && state.status === \"streaming\"\n        ? { ...state, text: state.text + action.text }\n        : state;\n    case \"fail\":\n      return action.runId === state.runId\n        ? { ...state, status: \"error\", error: \"Connection lost. Partial answer kept.\" }\n        : state;\n    case \"stop\":\n      return { ...state, status: \"stopped\", runId: null };\n    default:\n      return state;\n  }\n}\n\nlet state = { status: \"idle\", runId: null, text: \"\", error: null };\nconst log = (label) => console.log(label.padEnd(22), state.status, JSON.stringify(state.text), state.error ?? \"\");\nfor (const [label, event] of [\n  [\"start run 1\", { type: \"start\", runId: 1 }],\n  [\"chunk\", { type: \"chunk\", runId: 1, text: \"Your order \" }],\n  [\"user presses Stop\", { type: \"stop\" }],\n  [\"late chunk (ignored)\", { type: \"chunk\", runId: 1, text: \"shipped\" }],\n  [\"retry as run 2\", { type: \"start\", runId: 2 }],\n  [\"stale chunk run 1\", { type: \"chunk\", runId: 1, text: \"OLD\" }],\n  [\"chunk run 2\", { type: \"chunk\", runId: 2, text: \"Order 42 \" }],\n  [\"network drops\", { type: \"fail\", runId: 2 }],\n]) {\n  state = reducer(state, event);\n  log(label);\n}",
        "explanation": "Run in Node. After Stop, a late chunk for run 1 is ignored; after Retry (run 2) a stale run-1 chunk is also ignored; when the network drops, the partial answer is kept and an error is set so the UI can offer Retry."
      }
    ],
    "howItWorks": "1. The user submits; the UI dispatches `start` with a new run id and creates an `AbortController`.\n2. The client reads the response stream and dispatches a `chunk` event per piece.\n3. The reducer appends text for the active run only; the view renders markdown safely (never raw HTML from the model).\n4. On completion, citations and feedback controls appear; on Stop, the request is aborted and the partial text is kept.\n5. On error or timeout, the partial text stays and a Retry is offered.\n6. Model-proposed actions render as a preview with Confirm and Cancel; the server enforces permissions.",
    "diagram": "idle --start--> streaming --done--> done\n                  |   |                  |\n               stop   fail             retry\n                  v     v                 |\n              stopped  error --retry------+\n   (chunks with an old run id are dropped)",
    "whyItExists": "A ten-second blank screen feels broken, and unverifiable answers lose trust the first time they are wrong. Hiding uncertainty to look smart is the alternative, and it produces memorable confident failures.",
    "whenToUse": "Apply these patterns to any user-facing generative feature. The more consequential the output, the more weight goes on sources, review and confirmation.",
    "whenNotToUse": "Do not stream or show chat chrome for tasks that are better as a plain form or button, such as classifying a ticket in the background. Skip streaming for outputs that return in about a second.",
    "commonMistakes": [
      "Showing a spinner until the full answer is ready instead of streaming or at least showing progress.",
      "A Stop button that only hides the stream but leaves the request running and billing.",
      "Rendering model output as HTML, which opens an injection hole; render markdown through a sanitizer.",
      "Letting the AI take side-effect actions with no preview, confirmation or server-side permission check.",
      "Discarding partial output on error, forcing the user to start over."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the state machine for an AI chat message (idle, streaming, done, stopped, error) and label each transition with the user or system event that causes it."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the reducer with a `regenerate` action and a feedback field (`up`, `down`, reason) that can only be set once the run is `done`."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a support-assistant UI against a fake streaming server with a Stop button, citations list, thumbs feedback and an 'ask a human' handoff."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: drop the connection mid-stream, delay chunks after Stop, send malformed events and an answer containing HTML. Confirm the UI stays consistent and nothing unsafe renders."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page UX decision record for the customer: when answers stream, which actions need confirmation, how uncertainty and sources are shown, what feedback is collected and who reviews it."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why stream AI responses?",
        "answer": "Total generation time is long, but time to first visible token is short, so streaming makes the feature feel responsive and lets users stop early."
      },
      {
        "question": "How do you handle Stop and Retry correctly?",
        "answer": "Abort the in-flight request with an AbortController so the server stops work, keep the partial text, and tag each run with an id so late events from an old run are ignored. Retry starts a fresh run."
      },
      {
        "question": "How do you collect useful feedback?",
        "answer": "A thumbs control plus an optional reason, stored with the prompt, response, sources and model version. Review negative feedback regularly, since ratings alone do not say why an answer failed."
      },
      {
        "question": "What accessibility issue is specific to streaming UIs?",
        "answer": "Per-token updates flood screen readers, so announce via a polite live region at completion. Keep Stop keyboard-reachable and do not move focus on every chunk."
      },
      {
        "question": "How do you show that an answer might be wrong?",
        "answer": "Show sources the user can open, say when none were found, avoid fake precision in confidence numbers, and make verification and human escalation one click away. For high-stakes domains, require review before action."
      },
      {
        "question": "The assistant can issue refunds. How do you design that?",
        "answer": "Present the proposed action with its parameters as a preview, require explicit confirmation, enforce permissions and limits on the server, and log it. The model proposing an action must never be the same as executing it."
      }
    ],
    "relatedTopics": [
      "real-time-ui-updates",
      "websocket-clients",
      "error-boundaries",
      "accessibility"
    ],
    "keywords": [
      "streaming",
      "sse",
      "abortcontroller",
      "citations",
      "human in the loop",
      "ai ux",
      "feedback"
    ]
  }
];
