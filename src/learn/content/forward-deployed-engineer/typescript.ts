import type { Topic } from "../../types/content";
import { md } from "../ai-engineering/md";

export const typescriptTopics: Topic[] = [
  {
    id: "javascript-execution-model",
    title: "JavaScript execution model",
    level: "beginner",
    description: "Programming depth: how JavaScript runs your code on one thread with a call stack, so you can predict what runs when.",
    explanation: md(
      "JavaScript runs your code on **one thread**: it does one thing at a time. A **call stack** tracks which function is running. When you call a function it goes on top of the stack, and when it returns it comes off.",
      "Slow work (network, timers, files) is handed to the environment (the browser or Node.js). When it finishes, its callback waits in a queue until the stack is empty.",
    ),
    analogy: "It is a single cashier who serves one customer at a time and never leaves the till while someone is being served.",
    examples: [
      {
        title: "Order of execution",
        code: `console.log("A");
setTimeout(() => console.log("B"), 0);
console.log("C");`,
        language: "javascript",
        explanation: "This prints A, C, B: the timer callback waits until the stack is empty, even with a 0 ms delay.",
      },
    ],
    howItWorks: md(
      "- Synchronous code runs top to bottom on the call stack.\n- Async work is started and handed off.\n- When the stack is empty, the event loop moves the next waiting callback onto it.",
    ),
    whyItExists: "One thread keeps the language simple: no two pieces of your code change the same data at the same moment.",
    whenToUse: "Reach for this model whenever you debug ordering bugs or a frozen page or server.",
    whenNotToUse: "It does not describe CPU work in Worker Threads or Web Workers, which run on their own threads.",
    commonMistakes: [
      "Running a long loop and wondering why timers and requests stall: nothing else runs until it ends.",
      "Assuming setTimeout(fn, 0) runs immediately.",
      "Thinking JavaScript is multi-threaded because async code exists.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Predict the output of the example, then add a fourth console.log inside a setTimeout of 10 ms and predict again. Run it to check." },
      { difficulty: "Medium", prompt: "Write a loop that blocks for 3 seconds, schedule a 100 ms timer before it, and measure when the timer actually fires." },
    ],
    interviewQuestions: [
      { question: "Why is JavaScript called single-threaded?", answer: "It has one call stack, so it runs one piece of code at a time. Async work is done by the environment and its callbacks run later, when the stack is empty." },
      { question: "What blocks the event loop?", answer: "Any long synchronous work, such as a huge loop or heavy JSON parsing. Nothing else runs until it finishes." },
    ],
    relatedTopics: ["promises-and-event-loop", "closures-and-scope"],
    keywords: ["call stack", "single thread", "event loop", "blocking"],
  },
  {
    id: "closures-and-scope",
    title: "Closures and scope",
    level: "beginner",
    description: "Programming depth: how a function remembers variables from where it was created, and how scope decides what code can see.",
    explanation: md(
      "**Scope** decides which variables your code can see. A variable declared with `let` or `const` is visible inside its block and the blocks within it.",
      "A **closure** is a function that keeps access to the variables around it, even after the outer function has finished. Callbacks, event handlers and factory functions all rely on closures.",
    ),
    analogy: "A closure is a backpack: the function carries the variables it needs wherever it goes.",
    examples: [
      {
        title: "A counter that remembers",
        code: `function makeCounter() {
  let count = 0;
  return () => ++count;
}
const next = makeCounter();
console.log(next(), next(), next());`,
        language: "javascript",
        explanation: "Each call to makeCounter creates its own private count, which only the returned function can reach.",
      },
    ],
    howItWorks: "When a function is created it keeps a reference to the scope it was defined in. Looking up a variable checks the function's own scope first, then each outer scope in turn.",
    whyItExists: "Closures let you keep private state and configure functions without global variables.",
    whenToUse: "Use them for callbacks, private state, and functions that need preset settings (like an API client with a base URL).",
    whenNotToUse: "Avoid closures that hold large objects for a long time, because the memory cannot be freed while the function is alive.",
    commonMistakes: [
      "Using var in loops, so every callback shares the same variable.",
      "Expecting a closure to copy a value: it keeps a live reference.",
      "Leaving closures that capture big data attached to long-lived listeners.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write makeGreeter(greeting) that returns a function taking a name and returning greeting plus name." },
      { difficulty: "Medium", prompt: "Write a loop that creates 3 timers each printing its index. Make it print 0, 1, 2 with let, then see what var prints." },
    ],
    interviewQuestions: [
      { question: "What is a closure?", answer: "A function bundled with references to the variables from the scope where it was created. It can still use them after that scope has finished." },
      { question: "Why do var loops with callbacks print the same number?", answer: "var is function-scoped, so all callbacks share one variable that holds its final value. let creates a new variable per iteration." },
    ],
    relatedTopics: ["javascript-execution-model", "async-await"],
    keywords: ["closure", "scope", "let const var", "lexical scope"],
  },
  {
    id: "promises-and-event-loop",
    title: "Promises and event loop",
    level: "beginner",
    description: "Programming depth: how promises represent future results and in what order the event loop runs callbacks.",
    explanation: md(
      "A **promise** is an object for a result that is not ready yet. It is **pending**, then either **fulfilled** with a value or **rejected** with an error. You attach handlers with `.then`, `.catch` and `.finally`.",
      "The **event loop** decides what runs next. After each piece of code finishes, it first runs all **microtasks** (promise callbacks), and only then the next **macrotask** (a timer or I/O callback).",
    ),
    analogy: "A promise is a restaurant buzzer: you get it now, and it goes off when your food is ready or the kitchen has a problem.",
    examples: [
      {
        title: "Microtasks beat timers",
        code: `setTimeout(() => console.log("timer"), 0);
Promise.resolve().then(() => console.log("promise"));
console.log("sync");`,
        language: "javascript",
        explanation: "This prints sync, promise, timer: promise callbacks run before the next timer.",
      },
    ],
    howItWorks: md(
      "- Run the current code to the end.\n- Run every queued microtask, including ones added meanwhile.\n- Take one macrotask, run it, and repeat.",
    ),
    whyItExists: "Promises replaced deeply nested callbacks with values you can chain, combine and handle errors for in one place.",
    whenToUse: "Use promises for anything that finishes later: HTTP calls, file reads, timers wrapped in a promise.",
    whenNotToUse: "Do not use them for events that fire many times (clicks, streams). Use event listeners or async iterators instead.",
    commonMistakes: [
      "Forgetting to return a promise inside .then, which breaks the chain.",
      "Leaving a rejection without a .catch.",
      "Running independent calls one after another instead of with Promise.all.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Wrap setTimeout in a function sleep(ms) that returns a promise, then log a message after sleep(500)." },
      { difficulty: "Medium", prompt: "Fetch three fake delays with Promise.all and with Promise.allSettled when one rejects. Compare the results." },
    ],
    interviewQuestions: [
      { question: "What is the difference between microtasks and macrotasks?", answer: "Microtasks (promise callbacks) run right after the current code, before anything else. Macrotasks (timers, I/O) run one per loop turn, after the microtasks are empty." },
      { question: "Promise.all versus Promise.allSettled?", answer: "Promise.all rejects as soon as one promise rejects. Promise.allSettled waits for all and reports each outcome." },
    ],
    relatedTopics: ["async-await", "javascript-execution-model"],
    keywords: ["promise", "microtask", "event loop", "Promise.all"],
  },
  {
    id: "async-await",
    title: "Async/await",
    level: "beginner",
    description: "Programming depth: writing promise-based code that reads top to bottom, with try/catch for errors.",
    explanation: md(
      "`async/await` is a nicer way to write promises. An `async` function always returns a promise. Inside it, `await` pauses that function until a promise settles, then gives you its value. Other code keeps running while it waits.",
      "Errors work like normal code: a rejected promise throws at the `await`, so you handle it with `try/catch`.",
    ),
    analogy: "It is like waiting at a counter for your order: you pause your own task, but the whole shop keeps working.",
    examples: [
      {
        title: "Sequential versus parallel",
        code: `const sleep = (ms, value) => new Promise((resolve) => setTimeout(() => resolve(value), ms));

async function main() {
  try {
    const [a, b] = await Promise.all([sleep(200, "a"), sleep(200, "b")]);
    console.log(a, b);
  } catch (error) {
    console.error("failed", error);
  }
}
main();`,
        language: "javascript",
        explanation: "Both waits run together, so this takes about 200 ms instead of 400 ms.",
      },
    ],
    howItWorks: "The function runs until the first await, then returns a pending promise to its caller. When the awaited promise settles, the function resumes as a microtask.",
    whyItExists: "Chained .then calls get hard to read with branches and loops. await lets async code look like synchronous code.",
    whenToUse: "Use it for almost all promise code, especially with several dependent steps.",
    whenNotToUse: "Do not await in a loop when the calls are independent; start them together and use Promise.all.",
    commonMistakes: [
      "Awaiting independent calls one by one, which makes them slow.",
      "Forgetting await, so you get a pending promise instead of the value.",
      "Using await inside forEach, which does not wait for the callbacks.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write an async function that awaits sleep(300) twice and logs the elapsed time. Then make the waits run in parallel." },
      { difficulty: "Medium", prompt: "Write retry(fn, times) that awaits fn and retries on failure up to the given number of times, then throws the last error." },
    ],
    interviewQuestions: [
      { question: "What does an async function return?", answer: "Always a promise. A returned value becomes its fulfilled value, and a thrown error becomes a rejection." },
      { question: "How do you run async calls in parallel?", answer: "Start them without awaiting, then await Promise.all on the array of promises." },
    ],
    relatedTopics: ["promises-and-event-loop", "error-handling-patterns"],
    keywords: ["async", "await", "Promise.all", "try catch"],
  },
  {
    id: "prototype-and-inheritance",
    title: "Prototype and inheritance",
    level: "beginner",
    description: "Programming depth: how JavaScript objects share behaviour through the prototype chain and what class really does.",
    explanation: md(
      "Every JavaScript object has a hidden link to another object called its **prototype**. When you read a property that the object does not have, JavaScript looks at its prototype, then that object's prototype, and so on. This is the **prototype chain**.",
      "The `class` syntax is a cleaner way to set up the same thing. `extends` links one prototype to another, and `super` calls the parent.",
    ),
    analogy: "If you do not know an answer, you ask your teacher, who asks theirs, until someone knows or the chain ends.",
    examples: [
      {
        title: "A class and its prototype",
        code: `class Animal {
  speak() { return "..."; }
}
class Dog extends Animal {
  speak() { return "woof"; }
}
const d = new Dog();
console.log(d.speak(), d instanceof Animal);
console.log(Object.getPrototypeOf(Dog.prototype) === Animal.prototype);`,
        language: "javascript",
        explanation: "The Dog prototype links to the Animal prototype, so instanceof finds Animal in the chain.",
      },
    ],
    howItWorks: "Methods live once on the prototype, not on each instance. A lookup walks up the chain until the property is found or it reaches null.",
    whyItExists: "Sharing methods through a prototype saves memory and lets objects reuse behaviour.",
    whenToUse: "Use classes when you need many objects with shared methods and state, such as an API client or a parser.",
    whenNotToUse: "Prefer plain functions and objects for simple data. Deep inheritance trees are hard to change; prefer composition.",
    commonMistakes: [
      "Using a regular function as a method and losing this when it is passed as a callback.",
      "Building deep inheritance chains instead of combining small pieces.",
      "Changing built-in prototypes such as Array.prototype.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Make a Shape class with an area() method that returns 0, and a Square subclass that overrides it." },
      { difficulty: "Medium", prompt: "Write a function that prints every prototype in an object's chain, using Object.getPrototypeOf until it returns null." },
    ],
    interviewQuestions: [
      { question: "What is the prototype chain?", answer: "A chain of objects linked by hidden prototype links. Property lookups walk up it until the property is found or it ends at null." },
      { question: "Is a JavaScript class like a Java class?", answer: "Not quite. It is syntax over prototypes, so objects are linked to other objects rather than copied from a blueprint." },
    ],
    relatedTopics: ["closures-and-scope", "typescript-generics"],
    keywords: ["prototype", "class", "extends", "this"],
  },
  {
    id: "typescript-generics",
    title: "TypeScript generics",
    level: "beginner",
    description: "Programming depth: writing one function or type that works with many types while staying type safe.",
    explanation: md(
      "A **generic** is a type placeholder, like a parameter for types. You write `<T>` and TypeScript fills in the real type from how you use it.",
      "It lets you write one function that keeps type information. Without generics you would use `any` and lose all checking, or write the same function many times.",
    ),
    analogy: "A generic is a labelled box: the box design is the same, and the label says what is inside.",
    examples: [
      {
        title: "A typed API result",
        code: `type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

function firstItem<T>(items: T[]): T | undefined {
  return items[0];
}

const name = firstItem(["a", "b"]);
const result: ApiResult<number> = { ok: true, data: 42 };`,
        language: "typescript",
        explanation: "name is inferred as string | undefined, and ApiResult<number> makes data a number.",
      },
    ],
    howItWorks: "TypeScript infers T from the arguments, or you set it yourself with firstItem<string>(...). You can limit T with extends, such as <T extends { id: string }>.",
    whyItExists: "Reusable code like wrappers, list helpers and API clients needs to work with any type without giving up safety.",
    whenToUse: "Use generics for helpers and types where the output type depends on the input type.",
    whenNotToUse: "Skip them when only one type is ever used. A generic that is used once adds noise.",
    commonMistakes: [
      "Using any instead of a generic, which turns off type checking.",
      "Writing very complicated generics that nobody can read.",
      "Forgetting a constraint, then getting errors when accessing properties of T.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a generic function last<T>(items: T[]) that returns the last item or undefined." },
      { difficulty: "Medium", prompt: "Write groupBy<T, K extends string>(items: T[], key: (item: T) => K) returning Record<K, T[]>." },
    ],
    interviewQuestions: [
      { question: "Why use generics instead of any?", answer: "Generics keep the relation between input and output types, so the compiler still checks your code. any removes all checks." },
      { question: "What does T extends X mean?", answer: "It limits T to types that match X, so you can safely use X's properties inside the function." },
    ],
    relatedTopics: ["utility-types", "union-and-intersection-types"],
    keywords: ["generics", "type parameter", "constraint", "inference"],
  },
  {
    id: "union-and-intersection-types",
    title: "Union and intersection types",
    level: "beginner",
    description: "Programming depth: combining types with | (one of) and & (all of) to model real data accurately.",
    explanation: md(
      "A **union** `A | B` means a value is either A or B. An **intersection** `A & B` means it has everything from both A and B.",
      "Unions shine with a **discriminated union**: each member has a shared field (like `status`) with a different literal value, so TypeScript can tell them apart.",
    ),
    analogy: "A union is a menu where you pick one dish; an intersection is a combo where you get both items.",
    examples: [
      {
        title: "A discriminated union",
        code: `type Loading = { status: "loading" };
type Success = { status: "success"; data: string[] };
type Failure = { status: "error"; message: string };
type State = Loading | Success | Failure;

function describe(state: State): string {
  if (state.status === "success") return String(state.data.length);
  if (state.status === "error") return state.message;
  return "loading";
}`,
        language: "typescript",
        explanation: "Checking status tells TypeScript which fields exist in each branch.",
      },
    ],
    howItWorks: "With a union you can only use what all members share, until you narrow it with a check. With an intersection the type has all properties of every member.",
    whyItExists: "Real data has several shapes, such as success or error responses. Unions make those shapes explicit and stop impossible states.",
    whenToUse: "Use unions for results, states and events. Use intersections to add fields to an existing type.",
    whenNotToUse: "Do not use one object with many optional fields when the shapes are really distinct. A union is clearer.",
    commonMistakes: [
      "Using optional fields instead of a union, which allows invalid combinations.",
      "Intersecting types with clashing property types, which gives never.",
      "Not using a shared literal field, so narrowing is awkward.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Define type Id = string | number and write a function that returns its length for a string and its value for a number." },
      { difficulty: "Medium", prompt: "Model a payment event as a union of 'paid' and 'failed' shapes, and write a function handling both." },
    ],
    interviewQuestions: [
      { question: "What is a discriminated union?", answer: "A union whose members share a literal field, such as status, so checking that field narrows the type safely." },
      { question: "Union versus intersection?", answer: "A union is one of several types. An intersection is a single type that combines the properties of all of them." },
    ],
    relatedTopics: ["advanced-type-narrowing", "typescript-generics"],
    keywords: ["union", "intersection", "discriminated union", "literal types"],
  },
  {
    id: "utility-types",
    title: "Utility types",
    level: "beginner",
    description: "Programming depth: built-in TypeScript helpers like Partial, Pick, Omit and Record that reshape existing types.",
    explanation: md(
      "**Utility types** are built-in tools that make a new type from an existing one, so you do not copy and edit types by hand. The common ones:",
      "- `Partial<T>`: all properties optional.\n- `Required<T>`: all properties required.\n- `Pick<T, K>` and `Omit<T, K>`: keep or drop some properties.\n- `Record<K, V>`: an object with keys K and values V.\n- `ReturnType<F>`: the type a function returns.",
    ),
    analogy: "They are photocopier settings: take the original page and make a version with some parts removed or marked optional.",
    examples: [
      {
        title: "Reshaping a type",
        code: `interface User {
  id: string;
  name: string;
  email: string;
}

type UserUpdate = Partial<Omit<User, "id">>;
type UserById = Record<string, User>;

const patch: UserUpdate = { email: "a@example.com" };`,
        language: "typescript",
        explanation: "UserUpdate allows any subset of name and email, but never id.",
      },
    ],
    howItWorks: "Utility types are ordinary generic types built from mapped types. They are removed at compile time and add no code to the output.",
    whyItExists: "Related types (a create form, an update patch, a database row) usually differ slightly. Utility types keep them in sync with one source.",
    whenToUse: "Use them to derive update payloads, API response subsets and lookup tables from one main type.",
    whenNotToUse: "If a derived type needs many tweaks and becomes hard to read, write it out as its own interface.",
    commonMistakes: [
      "Copying a type by hand, so the copies drift apart.",
      "Using Partial for a function argument that actually needs some required fields.",
      "Forgetting that Omit does not check that the key exists.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Given a Product interface, create a type with only name and price using Pick." },
      { difficulty: "Medium", prompt: "Write a function update(user: User, patch: Partial<Omit<User, 'id'>>): User that returns a new object. Confirm the compiler rejects an id in the patch." },
    ],
    interviewQuestions: [
      { question: "Pick versus Omit?", answer: "Pick keeps only the listed keys; Omit keeps everything except the listed keys. Choose whichever list is shorter." },
      { question: "When would you use Record?", answer: "For an object used as a lookup table with a known key type and value type, like Record<string, User>." },
    ],
    relatedTopics: ["typescript-generics", "union-and-intersection-types"],
    keywords: ["Partial", "Pick", "Omit", "Record"],
  },
  {
    id: "advanced-type-narrowing",
    title: "Advanced type narrowing",
    level: "beginner",
    description: "Programming depth: using checks, type guards and exhaustive switches so TypeScript knows exactly what a value is.",
    explanation: md(
      "**Narrowing** means TypeScript works out a more specific type inside a branch. Built-in checks that narrow: `typeof`, `instanceof`, `in`, equality and truthiness.",
      "For your own checks, write a **type guard**: a function returning `value is Type`. Narrowing is also how you validate untrusted data, such as an API response typed as `unknown`.",
    ),
    analogy: "It is like a bouncer checking IDs: once you pass the check, everyone knows what you are.",
    examples: [
      {
        title: "Type guard and exhaustive check",
        code: `type Shape = { kind: "circle"; r: number } | { kind: "square"; side: number };

function isShape(value: unknown): value is Shape {
  return typeof value === "object" && value !== null && "kind" in value;
}

function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle": return Math.PI * shape.r ** 2;
    case "square": return shape.side ** 2;
    default: { const unreachable: never = shape; return unreachable; }
  }
}`,
        language: "typescript",
        explanation: "If someone adds a new kind, the never assignment fails to compile, so you cannot forget a case.",
      },
    ],
    howItWorks: "The compiler follows control flow. After a check it removes the types that cannot match from the branch. A type guard tells it what a true result means.",
    whyItExists: "Data from outside your code (API, JSON, user input) is not trustworthy. Narrowing turns unknown data into safe types.",
    whenToUse: "Use it whenever you handle unions, unknown values, or external responses.",
    whenNotToUse: "Do not use as casts to silence errors. A cast is not a check; it can be wrong at runtime.",
    commonMistakes: [
      "Using as Type instead of checking, so wrong data slips through.",
      "Writing a type guard that checks too little and lies about the type.",
      "Skipping the exhaustive never check in switches.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a function taking string | number[] that returns the length for both, narrowing with typeof." },
      { difficulty: "Medium", prompt: "Write isUser(value: unknown): value is User that checks id and name types, then use it on a parsed JSON string." },
    ],
    interviewQuestions: [
      { question: "What is a type guard?", answer: "A function with a return type like value is T. When it returns true, TypeScript treats the value as T in that branch." },
      { question: "Why prefer unknown over any?", answer: "unknown forces you to narrow before use, so mistakes are caught. any lets everything through unchecked." },
    ],
    relatedTopics: ["union-and-intersection-types", "error-handling-patterns"],
    keywords: ["narrowing", "type guard", "unknown", "never"],
  },
  {
    id: "modules-and-package-management",
    title: "Modules and package management",
    level: "beginner",
    description: "Programming depth: splitting code into ES modules and managing dependencies with npm and a lockfile.",
    explanation: md(
      "A **module** is a file with its own scope. It shares things with `export` and uses others with `import`. This is the **ES module** (ESM) standard. Older Node.js code uses **CommonJS** (`require` and `module.exports`).",
      "**npm** installs packages listed in `package.json`. The **lockfile** (`package-lock.json`) pins exact versions so everyone gets the same install.",
    ),
    analogy: "Modules are labelled toolboxes: each holds related tools, and a lockfile is the exact shopping list so everyone buys the same ones.",
    examples: [
      {
        title: "Export and import",
        code: `export function add(a: number, b: number): number {
  return a + b;
}

export default function greet(name: string): string {
  return "Hello " + name;
}`,
        language: "typescript",
        explanation: "A file can have many named exports and one default export. Another file loads them with import greet, { add } from \"./math\".",
      },
    ],
    howItWorks: md(
      "- The bundler or Node resolves each import path to a file or package.\n- In package.json, a range like ^1.2.0 allows compatible updates; the lockfile records the exact version used.\n- devDependencies are only for building and testing, not for production.",
    ),
    whyItExists: "Modules keep large codebases organized. Package managers let you reuse other people's code reliably.",
    whenToUse: "Use ESM for new code and commit the lockfile. Run npm ci in CI for exact installs.",
    whenNotToUse: "Do not add a package for a few lines of code. Every dependency is a maintenance and security cost.",
    commonMistakes: [
      "Not committing the lockfile, so installs differ between machines.",
      "Mixing require and import in one project without knowing the rules.",
      "Adding dependencies without checking if they are maintained.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Create two files where a.ts exports a function and b.ts imports and calls it. Run them with a TypeScript runner you have." },
      { difficulty: "Medium", prompt: "Make a small project with npm init, install one package and one devDependency, and read how each appears in package.json and the lockfile." },
    ],
    interviewQuestions: [
      { question: "What is the difference between ESM and CommonJS?", answer: "ESM uses import/export and is loaded statically. CommonJS uses require/module.exports and loads at runtime. New code should use ESM." },
      { question: "Why commit the lockfile?", answer: "It pins exact versions, so builds are repeatable and a surprise upgrade cannot break one machine." },
    ],
    relatedTopics: ["testing-with-jest-or-vitest", "error-handling-patterns"],
    keywords: ["ESM", "CommonJS", "npm", "lockfile"],
  },
  {
    id: "error-handling-patterns",
    title: "Error handling patterns",
    level: "beginner",
    description: "Programming depth: throwing and catching typed errors in TypeScript, and when to return a result instead of throwing.",
    explanation: md(
      "Use `try/catch` to handle errors that you can do something about. Throw `Error` objects (or your own subclasses) so you keep a message and a stack trace.",
      "In TypeScript the caught value has type `unknown`, so check it with `instanceof` before using it. For failures that are expected, such as validation, you can return a result object instead of throwing.",
    ),
    analogy: "A custom error is a labelled alarm: a smoke alarm and a burglar alarm both ring, but you know which one to respond to.",
    examples: [
      {
        title: "A custom error",
        code: `class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "HttpError";
  }
}

try {
  throw new HttpError(404, "Not found");
} catch (error) {
  if (error instanceof HttpError) console.log(error.status, error.message);
  else throw error;
}`,
        language: "typescript",
        explanation: "The catch handles the error it knows about and rethrows anything else.",
      },
    ],
    howItWorks: "A thrown error unwinds the call stack until a catch block takes it. In async code, a rejected promise throws at the await, so a try/catch around it works.",
    whyItExists: "Failures are normal in integrations: timeouts, bad input, missing records. Clear handling stops one failure from becoming silent data loss.",
    whenToUse: "Throw for unexpected failures. Return a result for expected outcomes like invalid input.",
    whenNotToUse: "Never use an empty catch. Do not throw strings or use errors for ordinary control flow.",
    commonMistakes: [
      "Swallowing errors with an empty catch block.",
      "Catching everything and hiding the real cause; rethrow what you cannot handle.",
      "Leaking internal details or stack traces to users.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a function that parses JSON and returns null on failure, catching only SyntaxError and rethrowing others." },
      { difficulty: "Medium", prompt: "Create a ValidationError class with a field name, and a function that throws it. Handle it separately from a generic Error." },
    ],
    interviewQuestions: [
      { question: "Why is the catch variable unknown?", answer: "Anything can be thrown in JavaScript, not only Error objects. unknown makes you check the type before using it." },
      { question: "When return a result instead of throwing?", answer: "For expected failures such as validation, where the caller should handle each case explicitly rather than rely on a catch." },
    ],
    relatedTopics: ["async-await", "advanced-type-narrowing"],
    keywords: ["try catch", "Error", "custom error", "result type"],
  },
  {
    id: "testing-with-jest-or-vitest",
    title: "Testing with Jest or Vitest",
    level: "beginner",
    description: "Programming depth: writing fast unit tests with describe, it and expect, and mocking outside dependencies.",
    explanation: md(
      "**Jest** and **Vitest** are test runners with almost the same API. You group tests with `describe`, write each with `it` (or `test`), and check results with `expect(...)`. Vitest is built for Vite projects and runs TypeScript with little setup.",
      "A **mock** replaces a real dependency (an API call, the clock) with a fake you control, so tests stay fast and repeatable.",
    ),
    analogy: "A test is a smoke test for a recipe: you follow it the same way each time and check that the result is what you expect.",
    examples: [
      {
        title: "A small test with a mock",
        code: `import { describe, it, expect, vi } from "vitest";

async function getName(fetchUser: (id: string) => Promise<{ name: string }>) {
  return (await fetchUser("1")).name.toUpperCase();
}

describe("getName", () => {
  it("uppercases the name", async () => {
    const fetchUser = vi.fn().mockResolvedValue({ name: "ada" });
    expect(await getName(fetchUser)).toBe("ADA");
    expect(fetchUser).toHaveBeenCalledWith("1");
  });
});`,
        language: "typescript",
        explanation: "The fake fetchUser means the test needs no network. In Jest, use jest.fn instead of vi.fn.",
      },
    ],
    howItWorks: "The runner finds test files, runs each test in isolation, and reports failures. A failing expect throws, which fails that test.",
    whyItExists: "Tests catch regressions when you change code, which matters when you hand a solution over to a customer team.",
    whenToUse: "Test business logic, data mapping and error paths, especially code that talks to external APIs.",
    whenNotToUse: "Do not test the framework or tiny getters. Do not mock so much that the test checks only the mocks.",
    commonMistakes: [
      "Tests that depend on each other or on real network calls.",
      "Asserting too little, such as only checking that no error was thrown.",
      "Forgetting to await async code in a test, so it passes without running the checks.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a pure function slugify(text) and three tests for it: normal text, extra spaces and an empty string." },
      { difficulty: "Medium", prompt: "Write a function that calls a passed-in fetch function with retries. Test that it retries on failure and succeeds, using a mock that fails once." },
    ],
    interviewQuestions: [
      { question: "What is a mock and why use it?", answer: "A fake stand-in for a dependency like an API. It makes tests fast, repeatable and lets you simulate failures." },
      { question: "How do you test async code?", answer: "Make the test async and await the call, or return the promise. Otherwise the test can finish before the assertions run." },
    ],
    relatedTopics: ["error-handling-patterns", "async-await"],
    keywords: ["Vitest", "Jest", "mock", "unit test"],
  },
];
