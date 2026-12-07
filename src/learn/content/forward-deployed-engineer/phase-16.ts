import type { Topic } from "../../types/content";
import { md } from "../ai-engineering/md";

export const phase16Topics: Topic[] = [
  {
    id: "browser-rendering-lifecycle",
    title: "Browser rendering lifecycle",
    level: "beginner",
    description: "Phase 16 (Frontend): the steps a browser takes to turn HTML, CSS and JavaScript into pixels, and why some changes are slow.",
    explanation: md(
      "When a page loads, the browser turns HTML into the **DOM** (a tree of page elements) and CSS into a style tree. It combines them, works out where each box goes (**layout**), draws the pixels (**paint**) and stacks the layers (**composite**).",
      "Changing the page later can redo some of these steps. Changing a width forces layout again. Changing a color only needs paint. Changing `transform` or `opacity` often only needs composite, which is the cheapest.",
    ),
    analogy: "It is like printing a poster: first plan where things go, then paint, and moving a finished sticker is cheaper than redoing the plan.",
    examples: [
      {
        title: "Batch DOM reads and writes",
        code: "const boxes = document.querySelectorAll(\".box\");\nconst widths = [];\nboxes.forEach((box) => widths.push(box.offsetWidth));\nboxes.forEach((box, i) => {\n  box.style.width = widths[i] + 10 + \"px\";\n});",
        language: "javascript",
        explanation: "Reading all sizes first and writing after avoids forcing the browser to recalculate layout on every loop turn.",
      },
    ],
    howItWorks: md(
      "- Parse HTML and CSS, build the DOM and style tree.\n- Layout: compute size and position.\n- Paint: fill in pixels. Composite: combine layers on the GPU.\n- Reading a size (like `offsetWidth`) right after a write forces layout early. This is called a forced reflow."),
    whyItExists: "The browser has to turn text files into a picture, and knowing the steps tells you which changes are expensive.",
    whenToUse: "Use this when a page feels janky, animations stutter, or a customer's dashboard is slow to update.",
    whenNotToUse: "Do not tune rendering before you have measured a real slowdown in the browser performance panel.",
    commonMistakes: [
      "Alternating DOM reads and writes in a loop, which forces repeated layout.",
      "Animating `width` or `top` instead of `transform`.",
      "Guessing at the slow part instead of recording a profile.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Open any site, record a performance profile in your browser's dev tools, and find the Layout and Paint entries." },
      { difficulty: "Medium", prompt: "Animate a box moving 300px two ways, with `left` and with `transform: translateX`. Compare the profiles and note which does less work." },
    ],
    interviewQuestions: [
      { question: "What is the difference between reflow and repaint?", answer: "Reflow recomputes sizes and positions of elements. Repaint only redraws pixels, for example after a color change. Reflow is more expensive and often triggers a repaint." },
      { question: "Why prefer transform over left for animation?", answer: "Transform usually runs on the compositor without layout or paint, so it stays smooth even when the main thread is busy." },
    ],
    relatedTopics: ["dom-and-event-loop", "frontend-performance"],
    keywords: ["reflow", "repaint", "layout", "composite"],
  },
  {
    id: "dom-and-event-loop",
    title: "DOM and event loop",
    level: "beginner",
    description: "Phase 16 (Frontend): how the page tree and JavaScript's single-threaded event loop decide when your code and the UI run.",
    explanation: md(
      "The **DOM** is the live tree of elements that JavaScript can read and change. JavaScript in the browser runs on one thread, so one long task blocks clicks, typing and drawing.",
      "The **event loop** picks the next job. It runs the current code to the end, then runs queued **microtasks** (like promise callbacks), then may draw the page, then takes the next **task** (like a click or timer).",
    ),
    analogy: "It is like one cashier serving a queue: a long order at the front makes everyone wait.",
    examples: [
      {
        title: "Order of execution",
        code: "console.log(\"1 sync\");\nsetTimeout(() => console.log(\"4 timer\"), 0);\nPromise.resolve().then(() => console.log(\"3 microtask\"));\nconsole.log(\"2 sync\");",
        language: "javascript",
        explanation: "Prints 1, 2, 3, 4: synchronous code first, then microtasks, then timers.",
      },
    ],
    howItWorks: md(
      "- Run the current script until the call stack is empty.\n- Run all microtasks.\n- The browser may render.\n- Take the next task from the queue and repeat."),
    whyItExists: "A single thread keeps DOM updates simple and safe, and the event loop lets async work like network calls happen without freezing the page.",
    whenToUse: "Use this to explain freezing UIs, unexpected log order, and to choose between a timer, a promise or a Web Worker.",
    whenNotToUse: "Do not move simple code into workers or chunk it up unless it measurably blocks the UI.",
    commonMistakes: [
      "Running a big loop on the main thread and freezing the page.",
      "Assuming `setTimeout(fn, 0)` runs immediately.",
      "Querying the DOM repeatedly instead of caching the element.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Predict the output of the example, then run it in the browser console to check." },
      { difficulty: "Medium", prompt: "Write a loop over 50 million numbers behind a button. Watch the page freeze, then split the work with setTimeout chunks so the page stays responsive." },
    ],
    interviewQuestions: [
      { question: "What is the difference between a microtask and a task?", answer: "Microtasks (promise callbacks) run right after the current code, before the browser renders or takes the next task. Tasks (timers, clicks) run one per loop turn." },
      { question: "Why does a long loop freeze the page?", answer: "JavaScript and rendering share one thread, so the browser cannot paint or handle input until the loop ends." },
    ],
    relatedTopics: ["browser-rendering-lifecycle", "real-time-ui-updates"],
    keywords: ["event loop", "microtask", "DOM", "main thread"],
  },
  {
    id: "react-advanced-concepts",
    title: "React advanced concepts",
    level: "beginner",
    description: "Phase 16 (Frontend): the React ideas behind most real bugs: effects, memoization, keys, and avoiding extra renders.",
    explanation: md(
      "React re-renders a component when its state or props change. Most advanced React is about controlling that.",
      "- **Effects** (`useEffect`) sync a component with the outside world, such as a fetch or a subscription. They need a cleanup function.\n- **Memoization** (`useMemo`, `useCallback`, `React.memo`) skips work when inputs are unchanged.\n- **Keys** tell React which list item is which, so state stays with the right item.\n- **Context** shares a value without passing props, but every consumer re-renders when it changes.",
    ),
    analogy: "It is like a whiteboard that gets redrawn whenever a note changes, and memoization is saying 'skip redrawing parts that did not change'.",
    examples: [
      {
        title: "Effect with cleanup",
        code: "import { useEffect, useState } from \"react\";\n\nexport function Clock() {\n  const [now, setNow] = useState(Date.now());\n  useEffect(() => {\n    const id = setInterval(() => setNow(Date.now()), 1000);\n    return () => clearInterval(id);\n  }, []);\n  return <p>{new Date(now).toLocaleTimeString()}</p>;\n}",
        language: "typescript",
        explanation: "The cleanup stops the timer when the component unmounts, so it does not leak.",
      },
    ],
    howItWorks: md(
      "React calls your component, compares the new output with the old, and updates only the changed DOM parts. An effect runs after render and re-runs when its dependency list changes."),
    whyItExists: "UIs change constantly, and React lets you describe what the screen should look like for a given state instead of editing the DOM by hand.",
    whenToUse: "Use these tools when you see stale data, endless re-renders, lost input state in lists, or a slow screen.",
    whenNotToUse: "Do not wrap everything in memo. It adds complexity and only helps where renders are actually expensive.",
    commonMistakes: [
      "Missing or wrong dependencies in `useEffect`, causing stale values or loops.",
      "Using array index as a key in lists that can reorder.",
      "Copying props into state, so the copy goes out of date.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Build a component that fetches a user on mount and aborts the request in the effect cleanup." },
      { difficulty: "Medium", prompt: "Make a list of 500 items with a search box. Use the React profiler to find slow renders and fix them with `React.memo` or better state placement." },
    ],
    interviewQuestions: [
      { question: "Why do keys matter in lists?", answer: "Keys let React match old and new items. Stable unique keys keep component state with the right item when the list reorders or changes." },
      { question: "When does useEffect run?", answer: "After the component renders and the screen updates, then again whenever a value in its dependency array changes." },
    ],
    relatedTopics: ["state-management", "error-boundaries"],
    keywords: ["React", "useEffect", "memoization", "keys"],
  },
  {
    id: "angular-advanced-concepts",
    title: "Angular advanced concepts",
    level: "beginner",
    description: "Phase 16 (Frontend): dependency injection, change detection, RxJS and signals in Angular apps.",
    explanation: md(
      "Angular is a full framework with batteries included. The ideas to know:",
      "- **Dependency injection**: components ask for services and Angular provides them, so code is easy to share and test.\n- **Change detection**: Angular checks which bindings changed. `OnPush` limits checks to when inputs change or events fire.\n- **RxJS observables**: streams of values over time, used for HTTP and events. You must unsubscribe, or use the `async` pipe.\n- **Signals**: a simpler way to hold state that updates the template automatically.",
    ),
    analogy: "It is like a company with departments: each component asks the front desk (injector) for the service it needs instead of building it.",
    examples: [
      {
        title: "Signal and computed value",
        code: "import { signal, computed } from \"@angular/core\";\n\nconst price = signal(10);\nconst quantity = signal(2);\nconst total = computed(() => price() * quantity());\n\nquantity.set(3);\nconsole.log(total());",
        language: "typescript",
        explanation: "The computed value recalculates only when a signal it reads changes, and prints 30.",
      },
    ],
    howItWorks: md(
      "Angular compiles templates, then re-checks bindings when something may have changed. With `OnPush` or signals it skips components whose inputs did not change."),
    whyItExists: "Large teams want one standard way to structure big apps, and many enterprise customers already run Angular.",
    whenToUse: "Use it when the customer's front end is already Angular or needs strong structure across many developers.",
    whenNotToUse: "Do not choose Angular for a tiny widget or prototype where a lightweight library is enough.",
    commonMistakes: [
      "Forgetting to unsubscribe from observables and leaking memory.",
      "Putting business logic in components instead of services.",
      "Mutating objects with `OnPush`, so the view does not update.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Create a service that holds a counter and inject it into two components that both show it." },
      { difficulty: "Medium", prompt: "Fetch a list with HttpClient and show it with the async pipe in an OnPush component. Confirm there is no manual subscribe." },
    ],
    interviewQuestions: [
      { question: "What does OnPush change detection do?", answer: "The component is checked only when an input reference changes, an event fires in it, or an observable bound with async emits. This reduces needless checks." },
      { question: "Why use the async pipe?", answer: "It subscribes and unsubscribes automatically, so you avoid memory leaks and extra code." },
    ],
    relatedTopics: ["state-management", "frontend-testing"],
    keywords: ["Angular", "RxJS", "signals", "dependency injection"],
  },
  {
    id: "state-management",
    title: "State management",
    level: "beginner",
    description: "Phase 16 (Frontend): deciding where each piece of data lives: local, shared, server or URL.",
    explanation: md(
      "State is data that changes over time and affects what the user sees. The skill is putting each piece in the right place.",
      "- **Local state**: one component owns it (a toggle).\n- **Shared state**: lifted to a common parent or a store (the signed-in user).\n- **Server state**: data fetched from an API. Use a tool that caches and refetches it, not hand-written code.\n- **URL state**: filters and page numbers, so links can be shared.",
    ),
    analogy: "It is like deciding which things go in your pocket, your desk or the office archive: the closer to use, the simpler.",
    examples: [
      {
        title: "A tiny store with subscribe",
        code: "function createStore(initial) {\n  let state = initial;\n  const listeners = new Set();\n  return {\n    get: () => state,\n    set: (next) => {\n      state = next;\n      listeners.forEach((fn) => fn(state));\n    },\n    subscribe: (fn) => {\n      listeners.add(fn);\n      return () => listeners.delete(fn);\n    },\n  };\n}",
        language: "javascript",
        explanation: "Any part of the UI can subscribe and is told when the state changes.",
      },
    ],
    howItWorks: md(
      "A change to state notifies the parts of the UI that use it, and they re-render. Stores keep one source of truth so two screens never disagree."),
    whyItExists: "As apps grow, passing data through many layers and keeping copies in sync becomes error-prone.",
    whenToUse: "Use a shared store when many distant components need the same data, or when you need to track changes.",
    whenNotToUse: "Do not put everything in a global store. Keep form fields and toggles local.",
    commonMistakes: [
      "Storing fetched server data in a global store and managing refetching by hand.",
      "Keeping the same value in two places so they drift apart.",
      "Using global state for things that belong in the URL.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Use the tiny store above to power a counter shown in two different DOM elements." },
      { difficulty: "Medium", prompt: "Build a product list whose search text and page number live in the URL query string, and restore them on reload." },
    ],
    interviewQuestions: [
      { question: "How do you decide between local and global state?", answer: "Keep state as close as possible to where it is used. Move it up only when several distant parts need it." },
      { question: "Why treat server state differently?", answer: "It is a cached copy of remote data that can go stale, so it needs loading, error and refetch handling that a plain store does not give you." },
    ],
    relatedTopics: ["react-advanced-concepts", "api-integration-patterns"],
    keywords: ["state", "store", "server state", "URL state"],
  },
  {
    id: "api-integration-patterns",
    title: "API integration patterns",
    level: "beginner",
    description: "Phase 16 (Frontend): calling backend APIs from the browser safely, with loading, errors, retries and cancellation.",
    explanation: md(
      "Every API call from a UI has four outcomes: loading, success, failure and cancelled. Good UIs handle all four.",
      "- Wrap `fetch` in one client that adds the base URL, auth header and error handling.\n- Check `response.ok`. `fetch` does not throw on 404 or 500.\n- Cancel stale requests with `AbortController`.\n- Retry only safe requests (GET), with a delay.\n- Do not trust the shape of the response: validate it.",
    ),
    analogy: "It is like ordering by phone: you check the order was accepted, hang up if you changed your mind, and do not re-order something you already paid for.",
    examples: [
      {
        title: "A small fetch wrapper",
        code: "async function apiGet(path, signal) {\n  const response = await fetch(\"/api\" + path, { signal });\n  if (!response.ok) {\n    throw new Error(\"Request failed with status \" + response.status);\n  }\n  return response.json();\n}",
        language: "javascript",
        explanation: "Turns HTTP errors into real exceptions and accepts a signal so callers can cancel.",
      },
    ],
    howItWorks: md(
      "The UI shows a loading state, sends the request, then renders data or an error. If the user navigates away or types again, the old request is aborted so a slow old response cannot overwrite a newer one."),
    whyItExists: "Networks are slow and unreliable, and customer back ends often return odd shapes or errors that the UI must handle.",
    whenToUse: "Use a shared client and a clear request lifecycle in every screen that talks to a back end.",
    whenNotToUse: "Do not add retries to non-idempotent calls like payments unless the server supports idempotency keys.",
    commonMistakes: [
      "Assuming `fetch` rejects on HTTP errors.",
      "Letting an old slow response overwrite a newer one.",
      "Showing raw server error text to users.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write apiGet and call a public JSON endpoint, showing loading, data and error states in plain HTML." },
      { difficulty: "Medium", prompt: "Build a search box that aborts the previous request on each keystroke (with a debounce) and ignores stale responses." },
    ],
    interviewQuestions: [
      { question: "Does fetch reject on a 500 response?", answer: "No. It only rejects on network failure. You must check `response.ok` or the status yourself." },
      { question: "How do you avoid race conditions in search-as-you-type?", answer: "Abort the previous request with AbortController, or track a request id and ignore responses that are not the latest." },
    ],
    relatedTopics: ["authentication-flows", "state-management"],
    keywords: ["fetch", "AbortController", "retry", "error handling"],
  },
  {
    id: "authentication-flows",
    title: "Authentication flows",
    level: "beginner",
    description: "Phase 16 (Frontend): how a browser app signs users in, keeps the session and handles expiry safely.",
    explanation: md(
      "Authentication proves who the user is. Browser apps usually use one of two approaches:",
      "- **Cookie session**: the server sets an `HttpOnly` cookie (JavaScript cannot read it) and the browser sends it automatically.\n- **OAuth 2.0 / OpenID Connect**: the user signs in at an identity provider and your app receives tokens. Browser apps should use the **authorization code flow with PKCE**.",
      "Short-lived access tokens expire, so the app refreshes them or sends the user back to sign in. Never store long-lived secrets in `localStorage`, where any script injected into the page can read them.",
    ),
    analogy: "It is like a wristband at a festival: you show ID once at the gate, then the wristband gets you in until it expires.",
    examples: [
      {
        title: "Retry once after a refresh",
        code: "async function authedFetch(url, refresh) {\n  let response = await fetch(url, { credentials: \"include\" });\n  if (response.status === 401) {\n    await refresh();\n    response = await fetch(url, { credentials: \"include\" });\n  }\n  return response;\n}",
        language: "javascript",
        explanation: "On a 401 the app refreshes the session once and retries the request.",
      },
    ],
    howItWorks: md(
      "With the code flow: redirect to the provider, user signs in, provider redirects back with a one-time code, and the code is exchanged for tokens. PKCE ties the exchange to the browser that started it."),
    whyItExists: "Apps must not handle user passwords themselves, and users want single sign-on with their company account.",
    whenToUse: "Use the customer's existing identity provider (like Entra ID or Okta) through OIDC instead of building your own login.",
    whenNotToUse: "Do not invent your own token format or password storage.",
    commonMistakes: [
      "Storing tokens in `localStorage`.",
      "Using the old implicit flow instead of code with PKCE.",
      "Hiding a button in the UI and calling that authorization. The server must check permissions too.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Draw the redirect steps of the authorization code flow with PKCE on paper, labeling who sends what." },
      { difficulty: "Medium", prompt: "Add a route guard to a small app that redirects unauthenticated users to a login page and returns them to the original URL after sign-in." },
    ],
    interviewQuestions: [
      { question: "What is PKCE and why use it?", answer: "PKCE adds a one-time secret to the authorization code flow so a stolen code cannot be exchanged by someone else. It is needed for browser and mobile apps that cannot keep a client secret." },
      { question: "Authentication vs authorization?", answer: "Authentication is proving who you are. Authorization is deciding what you are allowed to do." },
    ],
    relatedTopics: ["api-integration-patterns"],
    keywords: ["OAuth", "OIDC", "PKCE", "session"],
  },
  {
    id: "real-time-ui-updates",
    title: "Real-time UI updates",
    level: "beginner",
    description: "Phase 16 (Frontend): choosing between polling, server-sent events and WebSockets to keep a screen fresh.",
    explanation: md(
      "Sometimes a screen must update without the user refreshing: job status, alerts, chat. There are three common ways:",
      "- **Polling**: ask the server every few seconds. Simple, works everywhere, wasteful.\n- **Server-Sent Events (SSE)**: the server pushes text events over one HTTP connection. One direction, auto-reconnect.\n- **WebSockets**: two-way connection for chat or collaboration.",
      "Start with the simplest one that meets the need.",
    ),
    analogy: "Polling is checking your mailbox every hour, SSE is a newspaper delivered to your door, and WebSockets are a phone call.",
    examples: [
      {
        title: "Listen to server-sent events",
        code: "const source = new EventSource(\"/api/jobs/42/events\");\nsource.onmessage = (event) => {\n  const job = JSON.parse(event.data);\n  document.querySelector(\"#status\").textContent = job.status;\n};\nsource.onerror = () => console.log(\"reconnecting\");",
        language: "javascript",
        explanation: "The browser reconnects automatically and calls onmessage for each pushed update.",
      },
    ],
    howItWorks: md(
      "With polling, the client repeats a request on a timer. With SSE and WebSockets, the connection stays open and the server sends data when something changes. The UI updates its state on each message."),
    whyItExists: "Users expect live status, and constant manual refreshing is a poor experience for long jobs and alerts.",
    whenToUse: "Use polling for slow-changing data, SSE for one-way progress feeds, WebSockets for two-way interaction.",
    whenNotToUse: "Do not open a live connection for data that changes once a day.",
    commonMistakes: [
      "Polling too fast and overloading the back end.",
      "Not handling reconnects, so the screen silently goes stale.",
      "Never closing the connection when leaving the page.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Poll an endpoint every 5 seconds to show a job status, and stop polling when the status is done." },
      { difficulty: "Medium", prompt: "Write a tiny Node server that streams a counter with SSE and display it in a page with EventSource." },
    ],
    interviewQuestions: [
      { question: "When would you pick SSE over WebSockets?", answer: "When data only flows from server to client, like progress or notifications. SSE is simpler and reconnects automatically." },
      { question: "What are the costs of polling?", answer: "Many requests return nothing new, and updates arrive late by up to the interval. It is still fine for slow-changing data." },
    ],
    relatedTopics: ["websocket-clients", "dom-and-event-loop"],
    keywords: ["polling", "SSE", "EventSource", "live updates"],
  },
  {
    id: "websocket-clients",
    title: "WebSocket clients",
    level: "beginner",
    description: "Phase 16 (Frontend): writing a WebSocket client that reconnects, handles bad messages and cleans up.",
    explanation: md(
      "A **WebSocket** is a long-lived two-way connection between browser and server. After a handshake, either side can send messages any time.",
      "Connections drop: Wi-Fi changes, servers restart, proxies time out. A real client must:",
      "- Reconnect with **exponential backoff** (wait longer after each failure, with some randomness).\n- Parse messages safely, since they are untrusted input.\n- Re-subscribe and fetch missed data after reconnecting.\n- Close the socket when the component unmounts.",
    ),
    analogy: "It is like a phone call that can drop: you redial after a pause and catch up on what you missed.",
    examples: [
      {
        title: "Reconnecting client",
        code: "function connect(url, onMessage, attempt = 0) {\n  const socket = new WebSocket(url);\n  socket.onmessage = (event) => onMessage(JSON.parse(event.data));\n  socket.onopen = () => { attempt = 0; };\n  socket.onclose = () => {\n    const delay = Math.min(30000, 1000 * 2 ** attempt) + Math.random() * 500;\n    setTimeout(() => connect(url, onMessage, attempt + 1), delay);\n  };\n  return socket;\n}",
        language: "javascript",
        explanation: "On close it waits 1s, 2s, 4s and so on (max 30s) plus a little jitter before retrying.",
      },
    ],
    howItWorks: md(
      "The browser sends an HTTP upgrade request, the server agrees, and the connection switches to the WebSocket protocol. Messages are then sent as frames until either side closes."),
    whyItExists: "HTTP is request and response only. Chat, collaboration and live dashboards need the server to push data at any time.",
    whenToUse: "Use it when both sides send frequent messages with low delay.",
    whenNotToUse: "Do not use it when SSE or polling is enough, since sockets need more care for scaling and proxies.",
    commonMistakes: [
      "Reconnecting instantly in a loop and hammering the server.",
      "Calling `JSON.parse` without handling bad data.",
      "Leaving sockets open after the user leaves the page.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Connect to a public echo WebSocket server and show each message you send and receive." },
      { difficulty: "Medium", prompt: "Add a heartbeat: send a ping every 20 seconds and treat the connection as dead if no reply arrives within 5 seconds, then reconnect." },
    ],
    interviewQuestions: [
      { question: "Why use exponential backoff with jitter?", answer: "Backoff reduces load on a struggling server. Jitter stops thousands of clients from reconnecting at the same moment." },
      { question: "What do you do after a reconnect?", answer: "Re-authenticate and re-subscribe, then fetch anything missed during the gap, because the socket does not replay messages." },
    ],
    relatedTopics: ["real-time-ui-updates"],
    keywords: ["WebSocket", "reconnect", "backoff", "heartbeat"],
  },
  {
    id: "frontend-performance",
    title: "Frontend performance",
    level: "beginner",
    description: "Phase 16 (Frontend): making pages load fast and feel responsive by measuring first, then fixing the biggest cost.",
    explanation: md(
      "Users judge speed by how soon they see content and how quickly the page reacts. Google's **Core Web Vitals** capture this: loading (LCP), responsiveness (INP) and layout stability (CLS).",
      "Common fixes, in order of usual payoff:\n- Send less JavaScript: split code by route and load it lazily.\n- Optimize images: right size, modern formats, lazy-load below the fold.\n- Cache static files with long lifetimes.\n- Avoid long tasks on the main thread.\n- Reserve space for images so the layout does not jump.",
    ),
    analogy: "It is like packing for a trip: carry only what you need now and fetch the rest when you arrive.",
    examples: [
      {
        title: "Lazy-load a heavy component",
        code: "import { lazy, Suspense } from \"react\";\n\nconst Chart = lazy(() => import(\"./Chart\"));\n\nexport function Report() {\n  return (\n    <Suspense fallback={<p>Loading chart...</p>}>\n      <Chart />\n    </Suspense>\n  );\n}",
        language: "typescript",
        explanation: "The chart code downloads only when this screen is shown.",
      },
    ],
    howItWorks: md(
      "Measure with Lighthouse or the browser performance panel, find the largest cost (big bundle, slow image, long task), fix it, and measure again."),
    whyItExists: "Slow pages lose users, and customers on slow networks or old devices suffer most.",
    whenToUse: "Use it when metrics or users show slowness, and before launching to a large audience.",
    whenNotToUse: "Do not micro-optimize code that is not on the slow path.",
    commonMistakes: [
      "Optimizing without measuring first.",
      "Shipping huge libraries for one small feature.",
      "Testing only on a fast laptop and fast network.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run Lighthouse on a site you know and write down its three biggest suggestions." },
      { difficulty: "Medium", prompt: "Take a small app, check bundle size, lazy-load one heavy route or library, and compare the before and after bundle size." },
    ],
    interviewQuestions: [
      { question: "What would you do first if a page is slow?", answer: "Measure with a profiler or Lighthouse to find the real bottleneck, such as a large bundle, slow server response or long task, then fix the biggest one." },
      { question: "What is code splitting?", answer: "Breaking the JavaScript bundle into pieces that load on demand, so the first page downloads less code." },
    ],
    relatedTopics: ["browser-rendering-lifecycle", "responsive-design"],
    keywords: ["Core Web Vitals", "code splitting", "lazy loading", "Lighthouse"],
  },
  {
    id: "accessibility",
    title: "Accessibility",
    level: "beginner",
    description: "Phase 16 (Frontend): building UIs that work with keyboards, screen readers and low vision.",
    explanation: md(
      "Accessibility (a11y) means people with disabilities can use your UI. It also helps keyboard users, people on small screens and bright sunlight. Many enterprise customers require it by contract.",
      "- Use real HTML elements: `button`, `a`, `label`, headings, lists. They come with keyboard and screen reader support.\n- Every input needs a visible label.\n- Everything must work with the keyboard, with a visible focus outline.\n- Keep enough color contrast and do not use color alone to show meaning.\n- Use ARIA only when HTML cannot express the thing.",
    ),
    analogy: "It is like building a ramp next to the stairs: it helps wheelchair users and also people with strollers.",
    examples: [
      {
        title: "Labelled input and real button",
        code: "<label for=\"email\">Email address</label>\n<input id=\"email\" type=\"email\" autocomplete=\"email\" required />\n<button type=\"submit\">Save</button>\n<p role=\"alert\" id=\"email-error\"></p>",
        language: "html",
        explanation: "The label is linked to the input, the button is keyboard-focusable, and role=alert announces errors.",
      },
    ],
    howItWorks: md(
      "The browser builds an accessibility tree from your HTML. Screen readers read that tree, so correct elements, names and states are what they announce."),
    whyItExists: "Many users rely on assistive technology, and laws and customer contracts often require compliance.",
    whenToUse: "Use it on every UI from the start, since fixing it late costs far more.",
    whenNotToUse: "Never skip it. Avoid ARIA when a native element does the job.",
    commonMistakes: [
      "Using a clickable `div` instead of a `button`.",
      "Removing the focus outline without a replacement.",
      "Placeholders used instead of labels.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Unplug your mouse and try to complete a form on a site using only Tab, Shift+Tab, Enter and Space. List what breaks." },
      { difficulty: "Medium", prompt: "Build an accessible modal: focus moves in on open, Escape closes it, focus returns to the trigger. Test with a screen reader." },
    ],
    interviewQuestions: [
      { question: "Why prefer native elements over ARIA?", answer: "Native elements already provide keyboard behavior, roles and states. ARIA only adds labels and does not add behavior, so it is easy to get wrong." },
      { question: "How do you test accessibility?", answer: "Combine automated checks such as axe, keyboard-only testing and a screen reader pass. Automated tools catch only part of the issues." },
    ],
    relatedTopics: ["form-architecture", "design-systems"],
    keywords: ["a11y", "ARIA", "WCAG", "screen reader"],
  },
  {
    id: "error-boundaries",
    title: "Error boundaries",
    level: "beginner",
    description: "Phase 16 (Frontend): stopping one broken component from blanking the whole screen.",
    explanation: md(
      "If a component throws while rendering, React unmounts the whole tree and users see a blank page. An **error boundary** is a component that catches errors from its children and shows a fallback instead.",
      "React boundaries catch render and lifecycle errors. They do not catch errors in event handlers, async code or the boundary itself, so handle those with `try/catch`. Also log the error to your monitoring tool so you hear about it.",
    ),
    analogy: "It is like a fuse box: one failed circuit trips its own fuse instead of cutting power to the whole house.",
    examples: [
      {
        title: "A basic error boundary",
        code: "import { Component } from \"react\";\n\nexport class ErrorBoundary extends Component {\n  state = { failed: false };\n  static getDerivedStateFromError() {\n    return { failed: true };\n  }\n  componentDidCatch(error) {\n    console.error(\"UI error\", error);\n  }\n  render() {\n    return this.state.failed ? <p>Something went wrong.</p> : this.props.children;\n  }\n}",
        language: "typescript",
        explanation: "Wrap risky widgets in it so only they show the fallback.",
      },
    ],
    howItWorks: md(
      "When a child throws during render, React looks up for the nearest boundary, renders its fallback and keeps the rest of the app alive."),
    whyItExists: "Bad data from customer systems often triggers unexpected crashes, and a blank page is a poor experience.",
    whenToUse: "Wrap each major section (a widget, a route) so failures stay local.",
    whenNotToUse: "Do not use boundaries to hide errors you should fix, or as a substitute for validating data.",
    commonMistakes: [
      "One boundary at the top only, so any error blanks everything.",
      "Showing a fallback but never logging the error.",
      "Expecting boundaries to catch errors in event handlers or promises.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Make a component that throws on a button click state change and wrap it in the boundary to see the fallback." },
      { difficulty: "Medium", prompt: "Add a Try again button to the fallback that resets the boundary, and send the error to a logging function." },
    ],
    interviewQuestions: [
      { question: "What errors do React error boundaries not catch?", answer: "Errors in event handlers, asynchronous code like timers and promises, server-side rendering, and errors thrown in the boundary itself." },
      { question: "Where should boundaries be placed?", answer: "Around independent sections such as routes and widgets, so a failure stays contained and the rest of the page works." },
    ],
    relatedTopics: ["react-advanced-concepts"],
    keywords: ["error boundary", "fallback", "resilience"],
  },
  {
    id: "form-architecture",
    title: "Form architecture",
    level: "beginner",
    description: "Phase 16 (Frontend): structuring forms with validation, error messages, and safe submission.",
    explanation: md(
      "Forms are where users give data to the system, so they must be clear and hard to break.",
      "- Validate in the UI for quick feedback, and **again on the server**, because the browser cannot be trusted.\n- Show errors next to the field, in plain words, after the user has had a chance to type.\n- Disable the submit button while sending to prevent double submits.\n- Keep draft input if the request fails.\n- Use a form library for large forms and a schema (like Zod) to share validation rules.",
    ),
    analogy: "It is like a paper form at a clinic: a clerk checks it at the desk (UI), and the doctor checks it again later (server).",
    examples: [
      {
        title: "Schema validation",
        code: "import { z } from \"zod\";\n\nconst signup = z.object({\n  email: z.string().email(),\n  age: z.number().int().min(18),\n});\n\nconst result = signup.safeParse({ email: \"a@b.com\", age: 16 });\nconsole.log(result.success ? \"ok\" : result.error.issues[0].message);",
        language: "typescript",
        explanation: "The schema returns field-level issues you can show next to the input.",
      },
    ],
    howItWorks: md(
      "Form state holds values, errors and touched fields. On change or submit it runs validation, shows messages, and sends the data only when valid."),
    whyItExists: "Bad input causes bad data and support tickets, and long forms frustrate users.",
    whenToUse: "Use a structured approach for any form with more than a couple of fields or with business rules.",
    whenNotToUse: "Do not bring in a heavy form library for a single search box.",
    commonMistakes: [
      "Relying only on client-side validation.",
      "Showing errors before the user has typed anything.",
      "Clearing the form when submission fails.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Build a signup form with HTML validation attributes and a labelled error message for each field." },
      { difficulty: "Medium", prompt: "Add the Zod schema to the form, show errors on blur, disable submit while sending, and keep the input when a fake server call fails." },
    ],
    interviewQuestions: [
      { question: "Why validate on both client and server?", answer: "The client gives fast feedback, but anyone can bypass it. The server is the real gate that protects the data." },
      { question: "How do you prevent double submissions?", answer: "Disable the button while the request runs, and for sensitive actions also use an idempotency key on the server." },
    ],
    relatedTopics: ["accessibility", "api-integration-patterns"],
    keywords: ["forms", "validation", "schema", "submit"],
  },
  {
    id: "data-visualization",
    title: "Data visualization",
    level: "beginner",
    description: "Phase 16 (Frontend): choosing the right chart and building readable, accessible charts for customers.",
    explanation: md(
      "A chart should answer one question quickly. Choosing the right type matters more than making it fancy.",
      "- **Line**: change over time.\n- **Bar**: compare categories.\n- **Table**: when people need exact numbers.\n- **Pie**: only for a few parts of a whole. Bars are usually clearer.",
      "Label axes and units, start bar charts at zero, limit colors, and do not rely on color alone. Provide a text or table alternative for screen readers. For large datasets, aggregate on the server rather than sending every row.",
    ),
    analogy: "It is like a road sign: it must be understood at a glance, not studied.",
    examples: [
      {
        title: "A bar chart in plain SVG",
        code: "const data = [30, 80, 45];\nconst bars = data\n  .map((value, i) => '<rect x=\"' + i * 30 + '\" y=\"' + (100 - value) + '\" width=\"20\" height=\"' + value + '\" />')\n  .join(\"\");\ndocument.body.insertAdjacentHTML(\"beforeend\", '<svg width=\"100\" height=\"100\">' + bars + \"</svg>\");",
        language: "javascript",
        explanation: "Each value becomes a rectangle whose height is the value, which shows the idea behind chart libraries.",
      },
    ],
    howItWorks: md(
      "Data is mapped to visual properties: position, length, color. Libraries such as D3 or Chart.js do the scaling and drawing so you focus on the data."),
    whyItExists: "People understand trends and outliers far faster from a picture than from a table of numbers.",
    whenToUse: "Use charts for dashboards and reports where customers need to spot trends or compare values.",
    whenNotToUse: "Do not chart a handful of values that read better as a sentence or a small table.",
    commonMistakes: [
      "Truncating the axis of a bar chart so small differences look huge.",
      "Using too many colors or a rainbow palette.",
      "Sending a million rows to the browser to draw.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Pick a small dataset and choose the right chart type. Write one sentence on why." },
      { difficulty: "Medium", prompt: "Render a line chart with a chart library from a JSON array, add axis labels, and add a data table below for accessibility." },
    ],
    interviewQuestions: [
      { question: "How do you choose a chart type?", answer: "Start from the question: trends over time use lines, comparisons use bars, exact values use tables. Avoid types that make comparison hard." },
      { question: "How do you chart very large data?", answer: "Aggregate or sample on the server and send only what the chart can show, such as one point per pixel column." },
    ],
    relatedTopics: ["admin-and-configuration-dashboards", "accessibility"],
    keywords: ["charts", "SVG", "D3", "dashboards"],
  },
  {
    id: "responsive-design",
    title: "Responsive design",
    level: "beginner",
    description: "Phase 16 (Frontend): making layouts that work from a phone to a wide monitor.",
    explanation: md(
      "Responsive design means one page adapts to any screen size.",
      "- Add `<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">`.\n- Design **mobile first**: start with the small layout and add rules for larger screens.\n- Use flexible layout tools: **Flexbox** and **Grid**, relative units, and `max-width` instead of fixed pixel widths.\n- Use **media queries** to change the layout at breakpoints.\n- Make touch targets large enough to tap.",
    ),
    analogy: "It is like water taking the shape of whatever glass you pour it into.",
    examples: [
      {
        title: "Auto-fitting card grid",
        code: ".cards {\n  display: grid;\n  gap: 1rem;\n  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));\n}\n\n@media (min-width: 900px) {\n  .page { padding: 2rem; }\n}",
        language: "css",
        explanation: "The grid makes as many 240px-or-wider columns as fit, with no breakpoints needed.",
      },
    ],
    howItWorks: md(
      "The browser knows the viewport width. CSS layout and media queries react to it, so the same HTML is arranged differently on each device."),
    whyItExists: "Customers use phones, tablets and many monitor sizes, and separate sites for each are costly.",
    whenToUse: "Use it for every customer-facing UI, even internal tools since people check them on phones.",
    whenNotToUse: "A fixed-size layout only makes sense for things like kiosks with known hardware.",
    commonMistakes: [
      "Forgetting the viewport meta tag.",
      "Hiding important features on small screens.",
      "Testing only in a resized desktop window and not on real devices.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Make a three-column layout that stacks into one column below 600px." },
      { difficulty: "Medium", prompt: "Build a data table that becomes a stacked list of cards on narrow screens without losing any column." },
    ],
    interviewQuestions: [
      { question: "What does mobile first mean?", answer: "You write base styles for small screens and add media queries with min-width to enhance for larger ones. It keeps small layouts simple and fast." },
      { question: "When do you use Grid vs Flexbox?", answer: "Flexbox for one-dimensional rows or columns, Grid when you control rows and columns together." },
    ],
    relatedTopics: ["frontend-performance", "design-systems"],
    keywords: ["media queries", "flexbox", "grid", "mobile first"],
  },
  {
    id: "frontend-testing",
    title: "Frontend testing",
    level: "beginner",
    description: "Phase 16 (Frontend): testing UI behavior at the right level: unit, component and end-to-end.",
    explanation: md(
      "Frontend tests come in three layers:",
      "- **Unit tests**: pure functions such as formatters and validators. Fast and cheap.\n- **Component tests**: render a component and act like a user (click, type) with a tool such as Testing Library.\n- **End-to-end (E2E) tests**: drive a real browser through a full flow with Playwright or Cypress. Slow but realistic.",
      "Test what the user sees and does, not the internal state or class names. Write mostly unit and component tests, plus a few E2E tests for critical flows like login and checkout.",
    ),
    analogy: "It is like checking a car: test the parts on the bench, then the engine, then take one drive.",
    examples: [
      {
        title: "Component test with Testing Library",
        code: "import { render, screen } from \"@testing-library/react\";\nimport userEvent from \"@testing-library/user-event\";\nimport { Counter } from \"./Counter\";\n\ntest(\"increments when clicked\", async () => {\n  render(<Counter />);\n  await userEvent.click(screen.getByRole(\"button\", { name: \"Add\" }));\n  expect(screen.getByText(\"Count: 1\")).toBeTruthy();\n});",
        language: "typescript",
        explanation: "It finds the button by its accessible role and name, just as a user would.",
      },
    ],
    howItWorks: md(
      "A test runner renders code in a simulated or real browser, performs actions, and asserts on the visible result. Mocked network responses keep tests fast and repeatable."),
    whyItExists: "UIs change often, and tests let you change them without fear of breaking customer-critical flows.",
    whenToUse: "Use tests for business logic, tricky components, and the few flows that must never break.",
    whenNotToUse: "Do not chase 100 percent coverage or test framework internals and styling details.",
    commonMistakes: [
      "Testing implementation details like internal state.",
      "Writing many slow E2E tests instead of a few focused ones.",
      "Flaky tests that rely on fixed sleeps instead of waiting for elements.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a unit test for a function that formats currency, including a zero and a negative case." },
      { difficulty: "Medium", prompt: "Write a component test for a login form: empty submit shows an error, valid submit calls the handler once." },
    ],
    interviewQuestions: [
      { question: "What should you test in a UI component?", answer: "Behavior a user can see: what renders for given inputs and what happens after clicks and typing, not internal state." },
      { question: "How do you reduce flaky E2E tests?", answer: "Wait on visible conditions instead of timeouts, use stable selectors such as roles, control test data, and keep the number of E2E tests small." },
    ],
    relatedTopics: ["accessibility", "developer-experience"],
    keywords: ["Testing Library", "Playwright", "E2E", "component tests"],
  },
  {
    id: "design-systems",
    title: "Design systems",
    level: "beginner",
    description: "Phase 16 (Frontend): a shared kit of components, tokens and rules so products look and work consistently.",
    explanation: md(
      "A **design system** is a shared library of reusable parts plus the rules for using them.",
      "- **Design tokens**: named values for color, spacing, font size, so a change happens in one place.\n- **Components**: buttons, inputs, modals, built once with accessibility included.\n- **Guidelines**: when and how to use each part.",
      "For a forward deployed engineer, this is useful when customer apps must match a brand or when you ship many similar screens quickly.",
    ),
    analogy: "It is like LEGO: standard bricks that always fit, so you build faster and everything looks like one set.",
    examples: [
      {
        title: "Tokens as CSS variables",
        code: ":root {\n  --color-primary: #1d4ed8;\n  --space-2: 0.5rem;\n}\n\n.button {\n  background: var(--color-primary);\n  padding: var(--space-2) calc(var(--space-2) * 2);\n}",
        language: "css",
        explanation: "Changing the token updates every button, which makes theming a one-line change.",
      },
    ],
    howItWorks: md(
      "Tokens feed components, components are published as a package, and apps import them. Updates are versioned so teams can upgrade on their own schedule."),
    whyItExists: "Without shared parts, every team rebuilds buttons differently, wasting time and confusing users.",
    whenToUse: "Use one when several screens or teams share UI, or the customer needs theming.",
    whenNotToUse: "Do not build a full design system for a single small app. Start with a few shared components.",
    commonMistakes: [
      "Building the whole system up front before any app needs it.",
      "Hardcoding colors in components instead of tokens.",
      "Skipping accessibility in the base components.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List ten CSS values repeated in a project and turn them into tokens." },
      { difficulty: "Medium", prompt: "Build a Button component with primary and secondary variants, driven by tokens, with visible focus and a disabled state." },
    ],
    interviewQuestions: [
      { question: "What are design tokens?", answer: "Named design values such as colors and spacing stored in one place, so styles stay consistent and can be changed or themed globally." },
      { question: "How do you roll out design system changes safely?", answer: "Version the package, avoid breaking changes in minor releases, document migrations, and let apps upgrade gradually." },
    ],
    relatedTopics: ["accessibility", "responsive-design"],
    keywords: ["design tokens", "components", "theming"],
  },
  {
    id: "admin-and-configuration-dashboards",
    title: "Admin and configuration dashboards",
    level: "beginner",
    description: "Phase 16 (Frontend): building safe internal screens where operators change settings and manage customer data.",
    explanation: md(
      "Admin dashboards let people configure a system without touching code: feature flags, user roles, connectors, thresholds. Because they change live behavior, safety matters more than looks.",
      "- Enforce roles on the **server**, not just by hiding buttons.\n- Validate settings before saving and show what will change.\n- Confirm destructive actions, and make changes reversible where possible.\n- Keep an **audit log**: who changed what and when.\n- Use tables with search, sort and paging for large lists.",
    ),
    analogy: "It is like a control panel in a power plant: clear labels, guards on the dangerous switches and a log of who pressed what.",
    examples: [
      {
        title: "Audit entry for a settings change",
        code: "function auditEntry(user, setting, before, after) {\n  return {\n    at: new Date().toISOString(),\n    user,\n    setting,\n    before,\n    after,\n  };\n}\n\nconsole.log(auditEntry(\"ana\", \"retryLimit\", 3, 5));",
        language: "javascript",
        explanation: "Recording before and after values makes it easy to review and roll back changes.",
      },
    ],
    howItWorks: md(
      "The UI reads current settings from an API, lets an authorized user edit, validates, sends the change and records it in an audit log. The system then picks up the new config."),
    whyItExists: "Customers and support teams need to adjust behavior quickly without a code release.",
    whenToUse: "Use one when non-developers need to manage settings, data or integrations.",
    whenNotToUse: "Do not build an admin screen for a setting that changes once a year. A config file or script is enough.",
    commonMistakes: [
      "Hiding buttons but not checking permissions on the API.",
      "No audit trail when a setting breaks production.",
      "No confirmation or undo for destructive actions.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Sketch an admin screen for managing feature flags, listing the fields, roles and the confirmation steps." },
      { difficulty: "Medium", prompt: "Build a small settings form that validates values, sends a change, and appends an audit entry shown in a history table." },
    ],
    interviewQuestions: [
      { question: "Why must permissions be enforced on the server?", answer: "Anyone can call the API directly or edit the page in dev tools, so hiding UI is only cosmetic. The server must check every request." },
      { question: "What goes in an audit log?", answer: "Who did it, what changed (before and after), when, and ideally from where. It supports debugging and compliance." },
    ],
    relatedTopics: ["authentication-flows", "form-architecture"],
    keywords: ["admin", "audit log", "roles", "configuration"],
  },
  {
    id: "developer-experience",
    title: "Developer experience",
    level: "beginner",
    description: "Phase 16 (Frontend): making a codebase quick and pleasant to set up, run, test and change.",
    explanation: md(
      "Developer experience (DX) is how easy it is for engineers to work in a codebase. Good DX means fewer mistakes and faster handover, which matters because the customer's team will inherit your work.",
      "- One command to install and run the project, with a clear README.\n- Fast feedback: hot reload, quick tests, and a type checker.\n- Automated formatting and linting so reviews focus on logic.\n- A CI pipeline that runs the same checks.\n- Clear error messages and sample data.",
    ),
    analogy: "It is like a well-organized kitchen: everything has a place, so anyone can cook without asking where things are.",
    examples: [
      {
        title: "Standard scripts in package.json",
        code: "{\n  \"scripts\": {\n    \"dev\": \"vite\",\n    \"build\": \"tsc -b && vite build\",\n    \"lint\": \"eslint .\",\n    \"test\": \"vitest run\"\n  }\n}",
        language: "json",
        explanation: "Same four commands in every project means newcomers never need to ask how to run things.",
      },
    ],
    howItWorks: md(
      "You remove friction at each step: setup, run, test, review, deploy. Each automated check replaces a manual step someone might forget."),
    whyItExists: "Time lost to confusing setups and slow feedback adds up, and hard-to-use code gets abandoned or broken.",
    whenToUse: "Invest in it early on any project that others will maintain, especially customer handovers.",
    whenNotToUse: "Do not over-engineer tooling for a one-day throwaway script.",
    commonMistakes: [
      "A README that is out of date and missing setup steps.",
      "Manual steps that only one person knows.",
      "Slow tests that people stop running.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a README with prerequisites, install, run and test commands, then follow it on a clean checkout." },
      { difficulty: "Medium", prompt: "Add lint, format and test scripts plus a CI workflow file that runs them on each pull request." },
    ],
    interviewQuestions: [
      { question: "What does good developer experience look like?", answer: "A new engineer can clone, run and test the project in minutes, get fast feedback, and find clear docs and consistent tooling." },
      { question: "Why does DX matter for a forward deployed engineer?", answer: "You hand the code to the customer's team, so easy setup and clear conventions decide whether they can maintain it." },
    ],
    relatedTopics: ["frontend-testing"],
    keywords: ["DX", "tooling", "CI", "README"],
  },
  {
    id: "user-experience-for-ai-applications",
    title: "User experience for AI applications",
    level: "beginner",
    description: "Phase 16 (Frontend): designing screens for AI features that can be slow, uncertain and wrong.",
    explanation: md(
      "AI features behave differently from normal software: answers take seconds, vary, and can be wrong. Good UX handles that.",
      "- **Stream** the response token by token so the user sees progress.\n- Let users **stop** and **retry** a generation.\n- Show **sources** or citations so answers can be checked.\n- Make uncertainty visible and give an easy path to a human.\n- Ask for confirmation before the AI takes actions with side effects.\n- Collect thumbs up or down feedback.",
    ),
    analogy: "It is like working with a new intern: you watch the work as it happens, check the sources, and review before anything is sent out.",
    examples: [
      {
        title: "Read a streamed response",
        code: "const response = await fetch(\"/api/chat\", { method: \"POST\", body: JSON.stringify({ q: \"Hi\" }) });\nconst reader = response.body.getReader();\nconst decoder = new TextDecoder();\nwhile (true) {\n  const { done, value } = await reader.read();\n  if (done) break;\n  document.querySelector(\"#answer\").textContent += decoder.decode(value, { stream: true });\n}",
        language: "javascript",
        explanation: "Appends chunks to the page as they arrive instead of waiting for the full answer.",
      },
    ],
    howItWorks: md(
      "The server streams partial output. The UI appends it, shows a stop button, then displays sources and feedback controls once done. Errors and timeouts get a clear retry message."),
    whyItExists: "Without good UX, slow or wrong AI output makes users lose trust, or worse, act on bad answers.",
    whenToUse: "Use these patterns in any chat, summary or assistant feature you ship to customers.",
    whenNotToUse: "Do not wrap simple deterministic features in a chat UI when a form or button is clearer.",
    commonMistakes: [
      "Showing a spinner for 20 seconds with no streaming.",
      "Presenting AI output as certain fact with no sources.",
      "Letting the AI take irreversible actions with no confirmation.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Mock a streaming answer with setInterval adding words, and add a Stop button that cancels it." },
      { difficulty: "Medium", prompt: "Extend it with a list of source links under the answer and a thumbs up or down button that posts feedback to a stub endpoint." },
    ],
    interviewQuestions: [
      { question: "Why stream AI responses?", answer: "Models take seconds to finish. Streaming shows progress right away, which feels faster and lets users stop early." },
      { question: "How do you build user trust in AI answers?", answer: "Show sources, be honest about limits, let users correct or retry, and keep a human review path for high-stakes actions." },
    ],
    relatedTopics: ["real-time-ui-updates", "error-boundaries"],
    keywords: ["streaming", "AI UX", "citations", "human in the loop"],
  },
];
