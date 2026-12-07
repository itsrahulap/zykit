import type { Topic } from "../../types/content";
import { md } from "../ai-engineering/md";

export const phase5Topics: Topic[] = [
  {
    id: "solid-principles",
    title: "SOLID principles",
    level: "beginner",
    description: "Phase 5 (Software architecture): five guidelines for writing classes and modules that are easy to change.",
    explanation: md(
      "**SOLID** is five habits that keep code easy to change. Each letter is one habit:",
      "- **S, Single responsibility**: a module has one reason to change.\n- **O, Open/closed**: add behavior by adding code, not by editing working code.\n- **L, Liskov substitution**: a subtype must work anywhere its parent type is used.\n- **I, Interface segregation**: small, focused interfaces, not one giant one.\n- **D, Dependency inversion**: depend on abstractions, not concrete details.",
      "They are guidelines, not laws. Use them when code starts to hurt, not before.",
    ),
    analogy: "A kitchen where each cook has one job, and you can add a new dish without rebuilding the stove.",
    examples: [
      {
        title: "Open/closed: add a new rule without editing old code",
        code: `const discounts = {
  none: (price) => price,
  student: (price) => price * 0.9,
  member: (price) => price * 0.8,
};

function finalPrice(price, kind) {
  return discounts[kind](price);
}

discounts.employee = (price) => price * 0.5;
console.log(finalPrice(100, "employee"));`,
        language: "javascript",
        explanation: "A new discount is a new entry in the table. finalPrice never changes.",
      },
    ],
    howItWorks: md(
      "Each principle pushes you to split code along lines of change. If two things change for different reasons (pricing rules and email sending), keep them apart. Then a change in one place does not break the other."
    ),
    whyItExists: "Software changes constantly. These habits limit how much code one change can break.",
    whenToUse: "When a class keeps growing, when every new feature means editing the same big function, or when tests are hard to write.",
    whenNotToUse: "Not for a small script or a throwaway prototype. Splitting everything into tiny interfaces too early just adds files.",
    commonMistakes: [
      "Treating SOLID as strict rules and creating an interface for every class.",
      "Reading single responsibility as 'one method per class' instead of 'one reason to change'.",
      "Applying it before there is any pain, which adds complexity with no benefit.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Take a function with a long if/else chain on a type string and replace it with a lookup table of functions." },
      { difficulty: "Medium", prompt: "Find a class in your code that does validation, saving and emailing. Split it into three parts and write down what each one's single reason to change is." },
    ],
    interviewQuestions: [
      { question: "What does the single responsibility principle really mean?", answer: "A module should have one reason to change. It is about who or what drives change, not about size." },
      { question: "Give an example of breaking Liskov substitution.", answer: "A Square subclass of Rectangle that changes width when you set height. Code that expects a Rectangle gets surprised." },
    ],
    relatedTopics: ["dependency-inversion", "clean-code-and-refactoring"],
    keywords: ["SOLID", "single responsibility", "open closed", "design principles"],
  },
  {
    id: "clean-code-and-refactoring",
    title: "Clean code and refactoring",
    level: "beginner",
    description: "Phase 5 (Software architecture): write code others can read, and improve it safely without changing what it does.",
    explanation: md(
      "**Clean code** is code a teammate can read and change without asking you. It uses clear names, short functions, and no surprises.",
      "**Refactoring** means changing the structure of code without changing its behavior. You do it in small steps, with tests passing after every step.",
      "- Name things for what they mean, not how they work.\n- Keep functions short and focused on one job.\n- Remove duplication, but only after you see the same thing three times.\n- Delete dead code instead of commenting it out.",
    ),
    analogy: "Tidying a workshop while still using it: put each tool back in the same place so the next person finds it fast.",
    examples: [
      {
        title: "Before and after a small refactor",
        code: `function calc(o) {
  let t = 0;
  for (const i of o.items) t += i.p * i.q;
  return o.vip ? t * 0.9 : t;
}

function orderTotal(order) {
  const subtotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return order.isVip ? subtotal * 0.9 : subtotal;
}

console.log(orderTotal({ isVip: true, items: [{ price: 10, quantity: 2 }] }));`,
        language: "javascript",
        explanation: "Same result, but the second version explains itself through names.",
      },
    ],
    howItWorks: md(
      "Refactor in a loop: make sure tests pass, make one small change (rename, extract a function, move code), run the tests again. If they fail, undo. Never mix a refactor with a new feature in the same step."
    ),
    whyItExists: "Code is read far more often than it is written. Readable code is cheaper to fix and extend.",
    whenToUse: "When you touch code you can barely understand, or before adding a feature to messy code.",
    whenNotToUse: "Not when there are no tests and the code is about to be deleted, or when you are close to a deadline on stable code that no one is changing.",
    commonMistakes: [
      "Refactoring without tests, so you cannot tell if behavior changed.",
      "Rewriting everything at once instead of making small steps.",
      "Chasing perfection and rewriting code that works and never changes.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Find a function with single-letter variables in your code and rename them so a stranger could follow it." },
      { difficulty: "Medium", prompt: "Write three tests around a 30-line function, then extract two helper functions from it. Run the tests after each extraction." },
    ],
    interviewQuestions: [
      { question: "What is refactoring?", answer: "Changing the internal structure of code without changing its external behavior, in small steps backed by tests." },
      { question: "When should you not refactor?", answer: "When there are no tests to protect you, or when the code is stable and nobody needs to change it." },
    ],
    relatedTopics: ["solid-principles", "design-patterns"],
    keywords: ["clean code", "refactoring", "naming", "readability"],
  },
  {
    id: "design-patterns",
    title: "Design patterns",
    level: "beginner",
    description: "Phase 5 (Software architecture): named, reusable solutions to problems that show up again and again in code.",
    explanation: md(
      "A **design pattern** is a named solution to a common problem. The name lets teams talk quickly: 'use a strategy here' replaces a long explanation.",
      "A few you will meet often:",
      "- **Strategy**: swap an algorithm at runtime (different payment providers).\n- **Adapter**: wrap one interface so it looks like another (a customer's odd API behind your clean one).\n- **Factory**: one place that decides which object to create.\n- **Observer**: objects subscribe and get told when something happens.\n- **Facade**: one simple front for a messy set of calls.",
    ),
    analogy: "Cooking techniques like braising or sauteing: not recipes, but proven methods you reuse with different ingredients.",
    examples: [
      {
        title: "Adapter: hide a customer's odd API",
        code: `const customerApi = { fetchUsr: () => ({ fn: "Ada", ln: "Lovelace" }) };

const userGateway = {
  getUser() {
    const raw = customerApi.fetchUsr();
    return { name: raw.fn + " " + raw.ln };
  },
};

console.log(userGateway.getUser());`,
        language: "javascript",
        explanation: "Your code uses getUser and never sees the customer's field names.",
      },
    ],
    howItWorks: md(
      "A pattern is a shape, not a library. You recognize the problem, pick the matching shape, and write a small amount of code in your own style. Adapter and Strategy are often just a function or an object."
    ),
    whyItExists: "Developers kept solving the same problems. Naming the solutions made them easy to share and discuss.",
    whenToUse: "When the problem clearly matches the pattern's shape, such as wrapping a third-party API (Adapter) or swapping behavior (Strategy).",
    whenNotToUse: "Not as a goal in itself. If a plain function solves it, use the plain function.",
    commonMistakes: [
      "Forcing a pattern onto a simple problem.",
      "Memorizing pattern names without understanding the problem each one solves.",
      "Building a heavy class hierarchy where a function would do.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write an Adapter that turns a fake API returning snake_case fields into your own camelCase objects." },
      { difficulty: "Medium", prompt: "Build a Strategy for notifications (email, SMS, log) chosen by a config value, and add a new channel without editing the existing ones." },
    ],
    interviewQuestions: [
      { question: "When would you use the Adapter pattern?", answer: "When you must use a component whose interface does not match what your code expects, such as a customer's API. The adapter translates between the two." },
      { question: "Strategy versus Factory?", answer: "Strategy picks which behavior to run. Factory picks which object to create. They are often used together." },
    ],
    relatedTopics: ["solid-principles", "hexagonal-architecture"],
    keywords: ["design patterns", "adapter", "strategy", "factory"],
  },
  {
    id: "dependency-inversion",
    title: "Dependency inversion",
    level: "intermediate",
    description: "Phase 5 (Software architecture): business logic depends on an abstraction, and details like databases plug in from outside.",
    explanation: md(
      "**Dependency inversion** says high-level code (your business rules) should not depend on low-level details (a specific database or email service). Both should depend on an **abstraction**, a simple contract such as 'something with a save method'.",
      "In practice you pass the dependency in from outside. This is often called **dependency injection**. The business code never creates its own database client.",
    ),
    analogy: "A lamp depends on the wall socket shape, not on which power plant makes the electricity.",
    examples: [
      {
        title: "Inject a store so tests can use a fake",
        code: `function createSignup(store) {
  return function signup(email) {
    if (!email.includes("@")) throw new Error("Invalid email");
    store.save({ email });
    return "ok";
  };
}

const saved = [];
const signup = createSignup({ save: (user) => saved.push(user) });
console.log(signup("a@b.com"), saved);`,
        language: "javascript",
        explanation: "signup only knows that store has a save method. In production pass a database store, in tests pass an array.",
      },
    ],
    howItWorks: md(
      "Define the contract in the business layer (for example a UserStore interface). Write the real implementation (Postgres) elsewhere. At startup, one place wires the real implementation into the business code."
    ),
    whyItExists: "Without it, business rules are tied to one database or vendor, so they are hard to test and hard to replace.",
    whenToUse: "For anything slow or external: databases, HTTP calls, email, clocks. It makes tests fast and swapping vendors easy.",
    whenNotToUse: "Not for stable helpers like a string formatter. Wrapping everything in interfaces is noise.",
    commonMistakes: [
      "Creating the dependency inside the function (new Database()) so it cannot be replaced.",
      "Making an interface that copies the vendor's API instead of what your code needs.",
      "Adding a dependency injection framework when passing arguments is enough.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Change a function that calls fetch directly so it receives an httpGet function as an argument." },
      { difficulty: "Medium", prompt: "Write a service that depends on a clock object with now(). Test it with a fake clock that returns a fixed time." },
    ],
    interviewQuestions: [
      { question: "What is the difference between dependency inversion and dependency injection?", answer: "Inversion is the principle: depend on abstractions. Injection is a technique for it: pass the dependencies in from outside." },
      { question: "Why does it help testing?", answer: "You can pass in a fast fake instead of a real database or API, so tests are quick and predictable." },
    ],
    relatedTopics: ["solid-principles", "hexagonal-architecture"],
    keywords: ["dependency inversion", "dependency injection", "abstraction", "testability"],
  },
  {
    id: "clean-architecture",
    title: "Clean architecture",
    level: "intermediate",
    description: "Phase 5 (Software architecture): arrange code in layers so business rules sit in the middle and never depend on frameworks.",
    explanation: md(
      "**Clean architecture** arranges code in rings. The core holds business rules. Around it are use cases (the app's actions), then outer details such as web frameworks, databases and APIs.",
      "The one rule: **dependencies point inward**. Outer code can know about inner code, never the other way around. The core does not import Express or Postgres.",
    ),
    analogy: "A castle: the treasure (business rules) sits in the center, and the outer walls can be rebuilt without moving it.",
    examples: [
      {
        title: "A use case that knows nothing about web or database",
        code: `function placeOrder(order, { orders, payments }) {
  if (order.total <= 0) throw new Error("Empty order");
  const receipt = payments.charge(order.total);
  orders.save({ ...order, receipt });
  return receipt;
}

const orders = [];
const receipt = placeOrder(
  { total: 25 },
  { orders: { save: (o) => orders.push(o) }, payments: { charge: () => "r-1" } }
);
console.log(receipt, orders.length);`,
        language: "javascript",
        explanation: "The use case only sees small contracts. An HTTP handler or a queue worker can call it the same way.",
      },
    ],
    howItWorks: md(
      "A request enters through an outer layer (HTTP controller), which calls a use case. The use case runs business rules and talks to outside systems only through contracts it defines. Adapters on the outside implement those contracts."
    ),
    whyItExists: "It keeps business logic testable and lets you change a database or framework without rewriting the rules.",
    whenToUse: "For long-lived systems with real business rules, or when the same logic is reached from several entry points (API, jobs, CLI).",
    whenNotToUse: "Not for small CRUD apps or prototypes. The extra layers cost more than they save.",
    commonMistakes: [
      "Creating four layers for a simple CRUD app.",
      "Letting framework types such as request objects leak into the core.",
      "Copying folder structures without keeping the inward dependency rule.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Draw the rings for an app you know and label which of its files belong in each one." },
      { difficulty: "Medium", prompt: "Pull the business logic out of an HTTP handler into a plain function that takes its dependencies as arguments, then test it without a server." },
    ],
    interviewQuestions: [
      { question: "What is the dependency rule?", answer: "Source code dependencies point only inward, toward business rules. Inner layers know nothing about outer ones." },
      { question: "When is clean architecture overkill?", answer: "For small, short-lived or simple CRUD apps, where the extra layers add work without protecting anything." },
    ],
    relatedTopics: ["hexagonal-architecture", "dependency-inversion"],
    keywords: ["clean architecture", "layers", "use cases", "dependency rule"],
  },
  {
    id: "hexagonal-architecture",
    title: "Hexagonal architecture",
    level: "intermediate",
    description: "Phase 5 (Software architecture): the app core talks to the world only through ports, with adapters plugged in for each system.",
    explanation: md(
      "**Hexagonal architecture** (also called ports and adapters) puts your application core in the middle. The core defines **ports**, which are contracts for what it needs or offers. **Adapters** are the plugs that connect real systems to those ports.",
      "- **Driving (inbound) adapters** call the core: an HTTP route, a CLI, a queue consumer.\n- **Driven (outbound) adapters** are called by the core: a database, an email service, a customer's API.",
      "For a forward deployed engineer this is very useful. Each customer system gets its own adapter, and the core stays the same.",
    ),
    analogy: "A travel power adapter: the laptop stays the same, and you swap the plug for each country.",
    examples: [
      {
        title: "One port, two adapters",
        code: `const crmPortAdapters = {
  salesforce: { findContact: (id) => ({ id, source: "salesforce" }) },
  hubspot: { findContact: (id) => ({ id, source: "hubspot" }) },
};

function greetContact(crm, id) {
  const contact = crm.findContact(id);
  return "Hello contact " + contact.id + " from " + contact.source;
}

console.log(greetContact(crmPortAdapters.salesforce, 7));
console.log(greetContact(crmPortAdapters.hubspot, 7));`,
        language: "javascript",
        explanation: "greetContact depends on the findContact port. Switching customer CRM means picking another adapter.",
      },
    ],
    howItWorks: md(
      "The core never imports vendor SDKs. It defines ports in its own words. Each adapter translates between the port and one outside system. A start-up file chooses which adapters to plug in."
    ),
    whyItExists: "It isolates business logic from the messy outside world, so systems can be swapped and the core tested alone.",
    whenToUse: "When you integrate many external systems, or the same core must work with different customers' tools.",
    whenNotToUse: "When there is one fixed integration and little logic. A direct call is simpler.",
    commonMistakes: [
      "Designing ports around the vendor's API instead of what the core needs.",
      "Putting business logic inside adapters.",
      "Creating a port for every tiny function.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List the inbound and outbound adapters of a project you have worked on." },
      { difficulty: "Medium", prompt: "Write a core function that needs a notifier port, then build one adapter that logs to the console and one that pushes to an array. Switch between them in a test." },
    ],
    interviewQuestions: [
      { question: "What is a port and what is an adapter?", answer: "A port is a contract defined by the core. An adapter implements it for a specific technology or system." },
      { question: "How is hexagonal different from clean architecture?", answer: "They share the idea of isolating the core. Hexagonal focuses on ports and adapters at the boundary, clean architecture adds named inner layers." },
    ],
    relatedTopics: ["clean-architecture", "dependency-inversion"],
    keywords: ["hexagonal", "ports and adapters", "adapter", "integration"],
  },
  {
    id: "domain-driven-design",
    title: "Domain-driven design",
    level: "intermediate",
    description: "Phase 5 (Software architecture): shape the code around the customer's business language and rules.",
    explanation: md(
      "**Domain-driven design (DDD)** means building software around the business problem (the **domain**), using the words the business uses.",
      "- **Ubiquitous language**: developers and business people use the same terms, in meetings and in code.\n- **Entities**: things with an identity that lasts (an Order).\n- **Value objects**: things defined by their values (a Money amount).\n- **Aggregates**: a group of objects changed together through one root.\n- **Bounded contexts**: areas where a word has one clear meaning.",
      "DDD has two sides: strategic (how to split the business) and tactical (how to model inside one area).",
    ),
    analogy: "Learning the customer's own jargon, so a 'claim' in your code means exactly what a claim means to their adjusters.",
    examples: [],
    howItWorks: md(
      "You talk to domain experts, write down their terms, and name classes and functions with those terms. You group rules that must stay consistent into aggregates and split the system where meanings change."
    ),
    whyItExists: "Many projects fail because developers and the business understand the problem differently. A shared language reduces that gap.",
    whenToUse: "For complex business rules, such as insurance, banking or logistics, where getting the language right matters.",
    whenNotToUse: "For simple CRUD or data-pipe apps where there are few real rules.",
    commonMistakes: [
      "Using DDD vocabulary but never talking to domain experts.",
      "Applying the tactical patterns (aggregates, repositories) to a simple app.",
      "Using technical names like 'DataManager' instead of business terms.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a glossary of ten terms from a customer's business, with one sentence each, and compare it to names in their code or database." },
      { difficulty: "Medium", prompt: "Model an Order with line items so that the total cannot be changed without going through the Order. Write two tests for the rules." },
    ],
    interviewQuestions: [
      { question: "What is ubiquitous language?", answer: "A shared vocabulary used by developers and domain experts everywhere, including in code, so everyone means the same thing." },
      { question: "What is an aggregate?", answer: "A cluster of objects treated as one unit for changes, with one root that enforces the rules." },
    ],
    relatedTopics: ["bounded-contexts", "domain-models"],
    keywords: ["DDD", "ubiquitous language", "aggregate", "domain"],
  },
  {
    id: "bounded-contexts",
    title: "Bounded contexts",
    level: "intermediate",
    description: "Phase 5 (Software architecture): split a large system into areas where each term has exactly one meaning.",
    explanation: md(
      "A **bounded context** is a boundary inside which a model and its words have one clear meaning. Outside it, the same word may mean something else.",
      "Example: 'Customer' in Sales means a lead with a contact person. In Billing it means an account with a payment method. They are different models, so keep them in different contexts and translate at the border.",
    ),
    analogy: "The word 'bank' means something different to a fisherman and a cashier, so each gets their own conversation.",
    examples: [
      {
        title: "Same word, two models, one translation",
        code: `const salesCustomer = { id: 1, name: "Acme", contact: "ada@acme.com", stage: "lead" };

function toBillingAccount(customer) {
  return { accountId: "acc-" + customer.id, legalName: customer.name, paymentMethod: null };
}

console.log(toBillingAccount(salesCustomer));`,
        language: "javascript",
        explanation: "Each context keeps its own shape. A small translation function sits at the border.",
      },
    ],
    howItWorks: md(
      "Find where the language changes, draw a line there, and give each side its own model and often its own data. Contexts talk through APIs or events, and a translation layer (anti-corruption layer) protects each side from the other's model."
    ),
    whyItExists: "One shared model for everyone grows huge and fragile. Smaller models with clear borders stay understandable.",
    whenToUse: "When a system is big, several teams work on it, or you integrate a customer system whose model differs from yours.",
    whenNotToUse: "In a small app with one team and one model, extra borders are overhead.",
    commonMistakes: [
      "Sharing one database table across contexts, which ties them together again.",
      "Drawing boundaries around technical layers instead of business meaning.",
      "Skipping the translation step and leaking another context's model.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Pick a word such as 'order' or 'user' and write what it means in two different departments of a company." },
      { difficulty: "Medium", prompt: "Write two small modules that each define their own Customer, plus a function that translates one into the other." },
    ],
    interviewQuestions: [
      { question: "What is a bounded context?", answer: "A boundary where a domain model and its terms have one consistent meaning." },
      { question: "What is an anti-corruption layer?", answer: "A translation layer that stops another system's model from leaking into yours." },
    ],
    relatedTopics: ["domain-driven-design", "domain-models"],
    keywords: ["bounded context", "anti-corruption layer", "DDD", "boundaries"],
  },
  {
    id: "domain-models",
    title: "Domain models",
    level: "intermediate",
    description: "Phase 5 (Software architecture): objects that hold business data and the rules that keep it valid.",
    explanation: md(
      "A **domain model** represents the business concepts in code, along with their rules. A rich model protects itself: you cannot create or change it into an invalid state.",
      "An **anemic model** is the opposite: plain data bags with all the rules scattered in services. Prefer putting a rule next to the data it protects.",
    ),
    analogy: "A bank account that refuses to go below its limit, instead of trusting every caller to check first.",
    examples: [
      {
        title: "A model that enforces its own rules",
        code: `class Account {
  #balance = 0;

  deposit(amount) {
    if (amount <= 0) throw new Error("Deposit must be positive");
    this.#balance += amount;
  }

  withdraw(amount) {
    if (amount > this.#balance) throw new Error("Insufficient funds");
    this.#balance -= amount;
  }

  get balance() {
    return this.#balance;
  }
}

const account = new Account();
account.deposit(50);
account.withdraw(20);
console.log(account.balance);`,
        language: "javascript",
        explanation: "The only way to change the balance is through methods that check the rules.",
      },
    ],
    howItWorks: md(
      "Create objects through a constructor or factory that validates input. Change them through methods named with business verbs (withdraw, approve) rather than setters. The model has no knowledge of databases or HTTP."
    ),
    whyItExists: "When rules live in one place, they cannot be forgotten by a new endpoint or script.",
    whenToUse: "When the business has real rules, such as limits, state changes and approvals.",
    whenNotToUse: "For pure data transfer, such as an API response shape, a simple type is enough.",
    commonMistakes: [
      "Public setters that let any code put the object in an invalid state.",
      "Mixing database code into the model.",
      "Building a huge model that tries to represent everything.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Add a rule to the Account example that rejects withdrawals over a daily limit of 100." },
      { difficulty: "Medium", prompt: "Model an Order with the states draft, paid and shipped. Make invalid moves, such as shipping a draft, throw an error, and test them." },
    ],
    interviewQuestions: [
      { question: "What is an anemic domain model?", answer: "A model that holds only data, with the rules in separate services. It makes it easy to break rules by accident." },
      { question: "What is a value object?", answer: "An immutable object defined by its values, such as Money. Two with the same values are equal." },
    ],
    relatedTopics: ["domain-driven-design", "bounded-contexts"],
    keywords: ["domain model", "entity", "value object", "invariants"],
  },
  {
    id: "event-driven-architecture",
    title: "Event-driven architecture",
    level: "intermediate",
    description: "Phase 5 (Software architecture): parts of a system react to events instead of calling each other directly.",
    explanation: md(
      "In **event-driven architecture**, a service announces that something happened (an **event**, such as OrderPlaced) and other services react. The sender does not know who is listening.",
      "- An event is a fact about the past, named in past tense.\n- **Producers** publish events. **Consumers** react to them.\n- Services stay loosely connected, but you lose a simple call-and-response flow.",
    ),
    analogy: "A school bell: it rings once, and every class decides what to do on its own.",
    examples: [
      {
        title: "A tiny event bus",
        code: `const handlers = {};
const on = (name, fn) => (handlers[name] ||= []).push(fn);
const emit = (name, data) => (handlers[name] || []).forEach((fn) => fn(data));

on("OrderPlaced", (order) => console.log("email receipt for", order.id));
on("OrderPlaced", (order) => console.log("reserve stock for", order.id));

emit("OrderPlaced", { id: 101 });`,
        language: "javascript",
        explanation: "The order code emits one event. Adding a new reaction means adding a handler, not editing the order code.",
      },
    ],
    howItWorks: md(
      "A producer sends an event to a broker (a queue or a log). The broker stores it and delivers it to every interested consumer. Consumers work on their own, in their own time."
    ),
    whyItExists: "It lets services change and scale independently, and makes it easy to add new reactions to existing facts.",
    whenToUse: "When many parts need to react to one fact, when work can happen later, or when systems must be decoupled.",
    whenNotToUse: "When you need an immediate answer or a simple flow. A direct call is easier to follow and debug.",
    commonMistakes: [
      "Using events where a simple function call would do, which makes flow hard to trace.",
      "Forgetting that consumers may get the same event twice.",
      "Putting too little data in events, so every consumer has to call back for details.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run the event bus example and add a third handler for OrderPlaced that logs an analytics entry." },
      { difficulty: "Medium", prompt: "Make the handlers asynchronous and ensure one failing handler does not stop the others from running." },
    ],
    interviewQuestions: [
      { question: "What are the trade-offs of event-driven design?", answer: "You get loose coupling and independent scaling. You pay with harder debugging, eventual consistency and the need to handle duplicates." },
      { question: "Event versus command?", answer: "An event says something happened and has no expected response. A command asks a specific receiver to do something." },
    ],
    relatedTopics: ["message-queues", "pub-sub-architecture", "eventual-consistency"],
    keywords: ["events", "producer", "consumer", "decoupling"],
  },
  {
    id: "message-queues",
    title: "Message queues",
    level: "intermediate",
    description: "Phase 5 (Software architecture): a buffer that holds work until a worker is ready to process it.",
    explanation: md(
      "A **message queue** holds messages between a sender and a receiver. The sender drops a message and moves on. A worker takes it later and does the job.",
      "- **Producer** adds messages. **Consumer** processes them.\n- A consumer **acknowledges** (acks) a message when done. If it fails, the message goes back or to a **dead-letter queue**.\n- Most queues deliver **at least once**, so your consumer must handle duplicates.",
    ),
    analogy: "A queue at a bakery counter: customers put in orders, and bakers take them one at a time.",
    examples: [
      {
        title: "A queue with a worker",
        code: `const queue = [];
const send = (job) => queue.push(job);

send({ id: 1, to: "a@x.com" });
send({ id: 2, to: "b@x.com" });

while (queue.length > 0) {
  const job = queue.shift();
  console.log("sending email", job.id, "to", job.to);
}`,
        language: "javascript",
        explanation: "The senders finish instantly. The worker handles jobs one by one at its own pace.",
      },
    ],
    howItWorks: md(
      "The broker stores messages durably. A consumer receives one, processes it, and acks. If no ack arrives before a timeout, the broker gives the message to another consumer. That is why processing should be safe to repeat."
    ),
    whyItExists: "It smooths traffic spikes, keeps slow work off the request path, and lets a failing receiver recover without losing work.",
    whenToUse: "For slow tasks (emails, reports, AI calls), for absorbing bursts, and for decoupling services.",
    whenNotToUse: "When the caller needs the result right now, or the volume is tiny and a direct call is fine.",
    commonMistakes: [
      "Assuming a message is processed exactly once.",
      "Having no dead-letter queue, so bad messages block or vanish.",
      "Putting huge payloads in messages instead of a reference to the data.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Extend the example so that a job that throws is retried up to 3 times, then logged as failed." },
      { difficulty: "Medium", prompt: "Make the worker idempotent by remembering processed job ids, then send the same job twice and show it runs once." },
    ],
    interviewQuestions: [
      { question: "Why must consumers be idempotent?", answer: "Because queues usually deliver at least once, so the same message can arrive twice. Repeating it must not cause a second effect." },
      { question: "What is a dead-letter queue?", answer: "A place for messages that keep failing, so they can be inspected without blocking the main queue." },
    ],
    relatedTopics: ["rabbitmq-and-kafka-fundamentals", "pub-sub-architecture"],
    keywords: ["queue", "producer", "consumer", "dead-letter queue"],
  },
  {
    id: "rabbitmq-and-kafka-fundamentals",
    title: "RabbitMQ and Kafka fundamentals",
    level: "intermediate",
    description: "Phase 5 (Software architecture): two popular brokers, one routes messages to queues and the other stores an ordered log.",
    explanation: md(
      "**RabbitMQ** is a message broker. Producers publish to an **exchange**, which routes messages into **queues** by rules. Consumers take messages from a queue, and a message is removed once acknowledged.",
      "**Kafka** is a distributed log. Producers append events to a **topic**, which is split into **partitions**. Events stay for a set time, and each consumer group tracks its own **offset** (read position), so many groups can read the same events, even again.",
      "- RabbitMQ fits task queues and flexible routing.\n- Kafka fits high-volume event streams, replay and many independent readers.\n- Kafka guarantees order only within one partition.",
    ),
    analogy: "RabbitMQ is a post office that sorts letters into mailboxes. Kafka is a newspaper archive that anyone can read from any issue.",
    examples: [
      {
        title: "Kafka-style log with offsets, in plain JavaScript",
        code: `const log = [];
const offsets = { billing: 0, analytics: 0 };

const append = (event) => log.push(event);
const poll = (group) => {
  const events = log.slice(offsets[group]);
  offsets[group] = log.length;
  return events;
};

append("order-1");
append("order-2");
console.log(poll("billing"));
console.log(poll("analytics"));
append("order-3");
console.log(poll("billing"));`,
        language: "javascript",
        explanation: "Events are kept in the log, and each group has its own position, so both groups see everything.",
      },
    ],
    howItWorks: md(
      "RabbitMQ pushes messages to consumers and deletes them after the ack. Kafka keeps events on disk, and consumers pull from their offset. To scale Kafka, add partitions and consumers in a group: each partition is read by one consumer in the group."
    ),
    whyItExists: "Different problems need different tools: reliable task delivery versus a replayable history of events.",
    whenToUse: "RabbitMQ for background jobs and routing. Kafka for event streams, audit trails and feeding many systems from one source.",
    whenNotToUse: "Not for a small app with a few jobs. A database table or a managed queue like SQS is often enough.",
    commonMistakes: [
      "Choosing Kafka for simple background jobs because it is popular.",
      "Expecting global ordering in Kafka rather than ordering per partition.",
      "Ignoring consumer lag, the gap between the latest event and what consumers have read.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run the offset example and add a third group that starts reading after three events were appended. What does it see?" },
      { difficulty: "Medium", prompt: "Add partitions to the example: route events by key so the same key always lands in the same partition, and show order is kept per key." },
    ],
    interviewQuestions: [
      { question: "How does Kafka differ from RabbitMQ?", answer: "Kafka is a retained, replayable log read by offset. RabbitMQ routes messages to queues and removes them after acknowledgment." },
      { question: "How do you keep related events in order in Kafka?", answer: "Give them the same key so they go to the same partition. Order holds within a partition." },
    ],
    relatedTopics: ["message-queues", "pub-sub-architecture"],
    keywords: ["RabbitMQ", "Kafka", "partition", "offset"],
  },
  {
    id: "pub-sub-architecture",
    title: "Pub/sub architecture",
    level: "intermediate",
    description: "Phase 5 (Software architecture): publishers send messages to a topic and every subscriber gets a copy.",
    explanation: md(
      "In **publish/subscribe (pub/sub)**, publishers send messages to a **topic** without knowing who receives them. Each **subscriber** to the topic gets its own copy.",
      "A queue gives each message to one worker. Pub/sub gives each message to every subscriber. Many systems combine them: a topic fans out into one queue per subscriber.",
    ),
    analogy: "A radio station: it broadcasts once, and everyone tuned in hears it.",
    examples: [
      {
        title: "Topics with several subscribers",
        code: `const topics = {};
const subscribe = (topic, fn) => (topics[topic] ||= []).push(fn);
const publish = (topic, msg) => (topics[topic] || []).forEach((fn) => fn(msg));

subscribe("invoice.paid", (m) => console.log("accounting got", m));
subscribe("invoice.paid", (m) => console.log("crm got", m));
subscribe("user.created", (m) => console.log("welcome email for", m));

publish("invoice.paid", "INV-9");`,
        language: "javascript",
        explanation: "Only subscribers of invoice.paid receive INV-9. The publisher knows none of them.",
      },
    ],
    howItWorks: md(
      "The broker keeps a list of subscriptions per topic. On publish, it copies the message to each subscriber's delivery channel. A subscriber that is down may miss messages unless the broker stores them for it."
    ),
    whyItExists: "It lets you add new consumers of a fact without touching the producer.",
    whenToUse: "When several independent systems need the same news, such as billing, search and email all reacting to a new order.",
    whenNotToUse: "When exactly one worker should handle each job. Use a plain queue.",
    commonMistakes: [
      "Using pub/sub where each job should run once.",
      "Assuming a subscriber that was offline will still get old messages.",
      "Giving topics vague names that grow into a mess.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Add an unsubscribe function to the example and show that an unsubscribed handler stops receiving messages." },
      { difficulty: "Medium", prompt: "Support wildcard topics, so a subscriber to invoice.* receives invoice.paid and invoice.failed." },
    ],
    interviewQuestions: [
      { question: "Queue versus pub/sub?", answer: "A queue delivers each message to one consumer. Pub/sub delivers each message to every subscriber." },
      { question: "What happens if a subscriber is offline?", answer: "Depends on the broker. Without durable subscriptions it misses the message. With them, the broker holds messages until it returns." },
    ],
    relatedTopics: ["message-queues", "event-driven-architecture"],
    keywords: ["pub/sub", "topic", "subscriber", "fan-out"],
  },
  {
    id: "outbox-pattern",
    title: "Outbox pattern",
    level: "advanced",
    description: "Phase 5 (Software architecture): save the event in the same database transaction as the data, then publish it afterwards.",
    explanation: md(
      "Problem: you save an order in the database and then publish an OrderPlaced event. If the app crashes between the two, the order exists but the event is lost. Reversing the order has the opposite problem.",
      "**Outbox pattern**: in one database transaction, write the order and also a row in an **outbox** table. A separate process reads the outbox and publishes the events, marking them sent. Either both writes happen or neither does.",
    ),
    analogy: "Writing a letter and putting it in the outbox tray on your desk in one motion. The mail person collects from the tray later.",
    examples: [
      {
        title: "Order and outbox written together",
        code: `BEGIN;

INSERT INTO orders (id, total) VALUES (101, 25.00);

INSERT INTO outbox (event_type, payload, published)
VALUES ('OrderPlaced', '{"orderId": 101}', false);

COMMIT;

SELECT id, event_type, payload FROM outbox WHERE published = false ORDER BY id;`,
        language: "sql",
        explanation: "A relay runs the final SELECT, publishes each row, then sets published to true.",
      },
    ],
    howItWorks: md(
      "The relay polls the outbox (or reads the database change log) and publishes to the broker. If it crashes after publishing but before marking the row, the event is sent again. So consumers must handle duplicates."
    ),
    whyItExists: "A database and a message broker cannot share one transaction, so this pattern avoids losing events without a distributed transaction.",
    whenToUse: "When a state change must reliably produce an event, such as order placed or payment received.",
    whenNotToUse: "When losing an occasional event does not matter, or you have no database transaction to tie it to.",
    commonMistakes: [
      "Publishing to the broker inside the database transaction and hoping it works.",
      "Forgetting that the relay can publish twice, so consumers need idempotency.",
      "Never cleaning up old outbox rows.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Create the orders and outbox tables locally and run the transaction above. Confirm that a failed insert into outbox leaves no order behind." },
      { difficulty: "Medium", prompt: "Write a relay loop that reads unpublished rows, 'publishes' by logging them, and marks them published. Simulate a crash before marking and show the duplicate." },
    ],
    interviewQuestions: [
      { question: "What problem does the outbox pattern solve?", answer: "The dual write problem: updating the database and publishing an event can't be atomic, so one may succeed while the other fails." },
      { question: "Does it give exactly-once delivery?", answer: "No, it gives at-least-once. Consumers must deduplicate." },
    ],
    relatedTopics: ["saga-pattern", "message-queues", "eventual-consistency"],
    keywords: ["outbox", "dual write", "transaction", "reliable events"],
  },
  {
    id: "saga-pattern",
    title: "Saga pattern",
    level: "advanced",
    description: "Phase 5 (Software architecture): a long business process split into local steps, each with an undo step if something fails later.",
    explanation: md(
      "A **saga** runs a business process across several services without one big transaction. Each step is a local transaction. If a later step fails, the saga runs **compensating actions** that undo the earlier steps.",
      "- **Orchestration**: one coordinator tells each service what to do next.\n- **Choreography**: services react to each other's events with no central controller.",
      "A compensation is a business undo, not a database rollback. A sent email cannot be unsent, but you can send a correction.",
    ),
    analogy: "Booking a trip: flight, hotel, car. If the car fails, you cancel the hotel and the flight.",
    examples: [
      {
        title: "A small orchestrated saga",
        code: `const steps = [
  { name: "reserve stock", run: () => "ok", undo: () => console.log("release stock") },
  { name: "charge card", run: () => "ok", undo: () => console.log("refund card") },
  { name: "book shipping", run: () => { throw new Error("no courier"); }, undo: () => {} },
];

const done = [];
try {
  for (const step of steps) {
    step.run();
    done.push(step);
  }
} catch (error) {
  console.log("failed:", error.message);
  done.reverse().forEach((step) => step.undo());
}`,
        language: "javascript",
        explanation: "When shipping fails, the completed steps are undone in reverse order.",
      },
    ],
    howItWorks: md(
      "The saga records its progress. After each step it moves to the next. On failure it walks back through finished steps and runs their compensations. Steps and compensations should be idempotent, since they may be retried."
    ),
    whyItExists: "Services with their own databases cannot share an ACID transaction, but they still need a business process that ends in a consistent state.",
    whenToUse: "For multi-service processes like checkout, onboarding or provisioning where partial success must be cleaned up.",
    whenNotToUse: "When everything is in one database. A normal transaction is simpler and safer.",
    commonMistakes: [
      "Writing no compensation for a step that has side effects.",
      "Making steps or compensations non-idempotent.",
      "Not saving saga progress, so a crash loses track of where it was.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run the example, then make the last step succeed and confirm no undo runs." },
      { difficulty: "Medium", prompt: "Persist the saga state after each step to a JSON file, so after a simulated crash the saga resumes or compensates correctly." },
    ],
    interviewQuestions: [
      { question: "Orchestration versus choreography?", answer: "Orchestration uses a central coordinator that directs the steps. Choreography has services react to events with no central owner. Orchestration is easier to follow, choreography is more decoupled." },
      { question: "Is a compensating action the same as a rollback?", answer: "No. A rollback undoes uncommitted work. A compensation is a new action that business-wise reverses a step already committed." },
    ],
    relatedTopics: ["distributed-transactions", "outbox-pattern"],
    keywords: ["saga", "compensation", "orchestration", "choreography"],
  },
  {
    id: "eventual-consistency",
    title: "Eventual consistency",
    level: "intermediate",
    description: "Phase 5 (Software architecture): copies of data may disagree for a short time, but they converge if updates stop.",
    explanation: md(
      "With **eventual consistency**, after a write not every reader sees it right away. If no new writes arrive, all copies end up the same after a while.",
      "You see it in read replicas, caches, search indexes and event-driven systems. The gap is usually milliseconds to seconds, but it can be longer during failures.",
      "It is a trade-off: you get speed and availability, and you give up an instant, single view of the data.",
    ),
    analogy: "News spreading through a town: everyone hears eventually, but not at the same moment.",
    examples: [
      {
        title: "A replica that lags behind",
        code: `const primary = { value: 1 };
const replica = { value: 1 };

primary.value = 2;
console.log("read from replica:", replica.value);

setTimeout(() => {
  replica.value = primary.value;
  console.log("read after sync:", replica.value);
}, 100);`,
        language: "javascript",
        explanation: "The first read is stale. After replication it matches.",
      },
    ],
    howItWorks: md(
      "A write goes to one place and is copied to others in the background. Readers of copies may see old data. Techniques such as read-your-writes (send a user's reads to the primary right after they write) hide the gap where it matters."
    ),
    whyItExists: "Waiting for every copy to confirm each write is slow and fails if any copy is down. Eventual consistency keeps systems fast and available.",
    whenToUse: "For data where a short delay is fine: feeds, counters, search results, analytics.",
    whenNotToUse: "For things that must be exact immediately, such as account balances or stock that must not oversell.",
    commonMistakes: [
      "Showing a user stale data right after they changed it, with no explanation.",
      "Assuming the delay is always tiny.",
      "Using it for data that needs strict correctness.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Explain in two sentences where your favorite app might show stale data and why that is acceptable." },
      { difficulty: "Medium", prompt: "Extend the example with read-your-writes: reads by the user who just wrote go to the primary, other reads go to the replica." },
    ],
    interviewQuestions: [
      { question: "What is eventual consistency?", answer: "If no new updates happen, all replicas eventually return the same value. Until then, reads may be stale." },
      { question: "How do you cope with it in a UI?", answer: "Show the user's own change right away, use read-your-writes, and design flows that tolerate short delays." },
    ],
    relatedTopics: ["data-consistency", "event-driven-architecture"],
    keywords: ["eventual consistency", "replication", "stale reads", "CAP"],
  },
  {
    id: "distributed-transactions",
    title: "Distributed transactions",
    level: "advanced",
    description: "Phase 5 (Software architecture): making one change across several databases or services succeed or fail together.",
    explanation: md(
      "A **distributed transaction** spans several systems. The classic approach is **two-phase commit (2PC)**: first a coordinator asks everyone 'can you commit?' (prepare), then, if all say yes, tells everyone to commit.",
      "It gives strong guarantees, but it is slow and can block: if the coordinator dies after prepare, participants may hold locks until it returns. It is also unsupported by many APIs and SaaS tools.",
      "That is why modern systems often avoid it and use sagas, the outbox pattern and idempotent steps instead.",
    ),
    analogy: "A group wedding rehearsal: everyone confirms they are ready, then the officiant says 'I do' for all at once.",
    examples: [
      {
        title: "Two-phase commit in miniature",
        code: `const makeParticipant = (name, canCommit) => ({
  name,
  prepare: () => canCommit,
  commit: () => console.log(name, "committed"),
  rollback: () => console.log(name, "rolled back"),
});

function twoPhaseCommit(participants) {
  const allReady = participants.every((p) => p.prepare());
  participants.forEach((p) => (allReady ? p.commit() : p.rollback()));
  return allReady;
}

console.log(twoPhaseCommit([makeParticipant("db-a", true), makeParticipant("db-b", false)]));`,
        language: "javascript",
        explanation: "One participant cannot commit, so everyone rolls back.",
      },
    ],
    howItWorks: md(
      "Phase one: each participant does the work, locks resources and votes. Phase two: the coordinator decides and tells all. The weak spot is the window between the votes and the decision, where locks stay held."
    ),
    whyItExists: "Some updates must not be half done across systems, such as moving money between two databases.",
    whenToUse: "Between databases you control that support it (like XA), when strict atomicity is truly required and traffic is moderate.",
    whenNotToUse: "Across third-party APIs or high-throughput services. Use a saga with compensation instead.",
    commonMistakes: [
      "Assuming an external API can take part in a transaction.",
      "Ignoring the blocking risk when the coordinator fails.",
      "Using 2PC when a saga and idempotent steps would be simpler.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run the example and change both participants to return true. Confirm both commit." },
      { difficulty: "Medium", prompt: "Add a coordinator crash between prepare and commit and describe what state each participant is left in and what it should do." },
    ],
    interviewQuestions: [
      { question: "What is two-phase commit?", answer: "A protocol where a coordinator asks all participants to prepare, then commits only if all agree, otherwise rolls back." },
      { question: "Why do many systems avoid it?", answer: "It is slow, can block on coordinator failure, and many services do not support it. Sagas trade strict atomicity for resilience." },
    ],
    relatedTopics: ["saga-pattern", "data-consistency"],
    keywords: ["two-phase commit", "2PC", "atomicity", "XA"],
  },
  {
    id: "horizontal-and-vertical-scaling",
    title: "Horizontal and vertical scaling",
    level: "beginner",
    description: "Phase 5 (Software architecture): handle more load by making one machine bigger or by adding more machines.",
    explanation: md(
      "- **Vertical scaling (scale up)**: give one machine more CPU, memory or disk. Simple, but there is a ceiling and a single point of failure.\n- **Horizontal scaling (scale out)**: add more machines and share the work. No hard ceiling and better resilience, but the app must cope with many copies.",
      "To scale out, servers should be **stateless**: no user data kept in one server's memory. Put sessions and files in shared storage.",
    ),
    analogy: "A restaurant can hire a faster chef (vertical) or open more kitchens (horizontal).",
    examples: [
      {
        title: "Stateful vs stateless handler",
        code: `let visitsInMemory = 0;
function statefulHandler() {
  visitsInMemory += 1;
  return visitsInMemory;
}

const sharedStore = new Map();
function statelessHandler(store) {
  store.set("visits", (store.get("visits") || 0) + 1);
  return store.get("visits");
}

console.log(statefulHandler(), statelessHandler(sharedStore), statelessHandler(sharedStore));`,
        language: "javascript",
        explanation: "The first counter lives in one process, so two servers would each count separately. The second keeps state outside, so any server can handle the request.",
      },
    ],
    howItWorks: md(
      "Vertical: resize the machine, which usually means a restart. Horizontal: run several identical copies behind a load balancer. Databases are harder to scale out, and usually need replicas or sharding."
    ),
    whyItExists: "Traffic grows, and a single machine eventually cannot keep up or stay up.",
    whenToUse: "Scale up first when the app is small, since it is the cheapest change. Scale out when you need resilience or more than one machine can give.",
    whenNotToUse: "Do not scale out early with stateful apps. Fix the state first.",
    commonMistakes: [
      "Storing sessions in server memory and then adding more servers.",
      "Scaling the app but not the database, which then becomes the bottleneck.",
      "Scaling before measuring where the real bottleneck is.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List three things in an app you know that would break if you ran two copies of the server." },
      { difficulty: "Medium", prompt: "Run two copies of a small server on different ports with an in-memory counter, show the counters differ, then move the counter to a shared store." },
    ],
    interviewQuestions: [
      { question: "Horizontal versus vertical scaling?", answer: "Vertical makes one machine bigger. Horizontal adds more machines. Horizontal scales further and survives failures, but needs stateless design." },
      { question: "What makes an app easy to scale horizontally?", answer: "Stateless servers with state in shared stores, so any instance can serve any request." },
    ],
    relatedTopics: ["load-balancing", "capacity-estimation"],
    keywords: ["scale up", "scale out", "stateless", "scalability"],
  },
  {
    id: "load-balancing",
    title: "Load balancing",
    level: "beginner",
    description: "Phase 5 (Software architecture): spread incoming requests across several servers and avoid sending traffic to broken ones.",
    explanation: md(
      "A **load balancer** sits in front of several servers and decides which one gets each request. It also runs **health checks** and stops sending traffic to servers that fail.",
      "- **Round robin**: take turns.\n- **Least connections**: pick the server with the fewest active requests.\n- **Hash-based**: the same key (like user id) goes to the same server.\n- **Layer 4** balances by IP and port. **Layer 7** can look at HTTP details such as the path.",
    ),
    analogy: "A host at a restaurant sending each party to a free table instead of letting everyone crowd one.",
    examples: [
      {
        title: "Round robin that skips unhealthy servers",
        code: `const servers = [
  { name: "a", healthy: true },
  { name: "b", healthy: false },
  { name: "c", healthy: true },
];
let next = 0;

function pick() {
  for (let tries = 0; tries < servers.length; tries++) {
    const server = servers[next++ % servers.length];
    if (server.healthy) return server.name;
  }
  throw new Error("No healthy servers");
}

console.log([pick(), pick(), pick(), pick()]);`,
        language: "javascript",
        explanation: "Server b is skipped, so traffic alternates between a and c.",
      },
    ],
    howItWorks: md(
      "The balancer receives each request, chooses a backend with its algorithm, forwards the request and returns the response. Health checks ping a path such as /health every few seconds. Failed servers are removed until they pass again."
    ),
    whyItExists: "One server has limits and can fail. A balancer shares the load and hides failures from users.",
    whenToUse: "As soon as you run more than one instance of a service.",
    whenNotToUse: "A single small server with no availability needs does not need one.",
    commonMistakes: [
      "Using sticky sessions to hide server-side state instead of fixing it.",
      "A health check that only checks the process is up, not that it can reach the database.",
      "Making the load balancer itself a single point of failure.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run the example and mark server c unhealthy too. What error do you get and how should a real balancer respond to users?" },
      { difficulty: "Medium", prompt: "Implement least-connections selection with a connection counter per server." },
    ],
    interviewQuestions: [
      { question: "What is a health check and why does it matter?", answer: "A periodic probe that tells the balancer whether a server can serve traffic. Without it, users would hit dead servers." },
      { question: "Layer 4 versus layer 7 balancing?", answer: "Layer 4 routes on network details like IP and port and is fast. Layer 7 understands HTTP and can route by path, header or cookie." },
    ],
    relatedTopics: ["horizontal-and-vertical-scaling", "service-discovery"],
    keywords: ["load balancer", "round robin", "health check", "layer 7"],
  },
  {
    id: "capacity-estimation",
    title: "Capacity estimation",
    level: "intermediate",
    description: "Phase 5 (Software architecture): do rough math on traffic, storage and bandwidth before choosing a design.",
    explanation: md(
      "**Capacity estimation** is back-of-the-envelope math that tells you the scale you are designing for. You do not need exact numbers, only the right order of magnitude.",
      "- Requests per second = daily requests / 86,400 (seconds in a day).\n- Peak traffic is often a few times the average. Ask the customer or measure.\n- Storage = records per day x size per record x days kept.\n- Bandwidth = requests per second x response size.",
      "A forward deployed engineer uses this to say 'one database is fine' or 'we need a queue' with evidence.",
    ),
    analogy: "Before a party, you estimate guests times plates times snacks, so you buy the right amount of food.",
    examples: [
      {
        title: "Estimate load and storage",
        code: `const dailyRequests = 5_000_000;
const peakFactor = 3;
const recordBytes = 2_000;
const retentionDays = 365;

const avgRps = dailyRequests / 86_400;
const peakRps = avgRps * peakFactor;
const storageGb = (dailyRequests * recordBytes * retentionDays) / 1e9;

console.log({ avgRps: Math.round(avgRps), peakRps: Math.round(peakRps), storageGb: Math.round(storageGb) });`,
        language: "javascript",
        explanation: "About 58 average and 174 peak requests per second, and a few terabytes per year, which one well-tuned database can handle.",
      },
    ],
    howItWorks: md(
      "Start from a business number such as users or documents per day. Convert it to a rate and a size. Add a safety margin. Compare to what one machine or service can do, then decide where one machine is not enough."
    ),
    whyItExists: "Designs built without numbers are either too weak and fail or too big and waste money.",
    whenToUse: "At the start of a design, when choosing between simple and distributed options, and when a customer asks 'will it handle our volume?'",
    whenNotToUse: "Do not over-polish the numbers. Real load tests and measurements replace estimates once you have a system.",
    commonMistakes: [
      "Using average traffic and ignoring peaks.",
      "Forgetting growth over the next year or two.",
      "Mixing up bits and bytes, or units like KB and MB.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "A customer sends 2 million webhooks a day. Compute average and peak requests per second with a 4x peak factor." },
      { difficulty: "Medium", prompt: "Estimate storage and monthly bandwidth for an AI app that stores 10,000 uploaded 500 KB documents a day for one year, and state your assumptions." },
    ],
    interviewQuestions: [
      { question: "How do you turn daily requests into requests per second?", answer: "Divide by 86,400 for the average, then multiply by a peak factor, often 2 to 5, based on how bursty the traffic is." },
      { question: "Why estimate at all?", answer: "It shows whether a simple design is enough and where the first bottleneck will be, before you build anything." },
    ],
    relatedTopics: ["horizontal-and-vertical-scaling", "load-balancing"],
    keywords: ["capacity", "back-of-envelope", "requests per second", "storage"],
  },
  {
    id: "multi-tenant-architecture",
    title: "Multi-tenant architecture",
    level: "intermediate",
    description: "Phase 5 (Software architecture): one system that serves many customers while keeping each customer's data separate.",
    explanation: md(
      "A **tenant** is one customer (an organization). In a **multi-tenant** system, many tenants share the same application. Their data must stay private from each other.",
      "- **Shared table with a tenant_id column**: cheapest, easiest to run, riskiest if a query forgets the filter.\n- **Schema per tenant**: stronger separation, more to manage.\n- **Database per tenant**: strongest isolation and easy per-customer backup, highest cost.",
      "Enterprise customers often ask which model you use, so know the trade-offs.",
    ),
    analogy: "An apartment building: shared walls and plumbing, but each family has its own locked door.",
    examples: [
      {
        title: "Always scope queries by tenant",
        code: `CREATE TABLE documents (
  id BIGSERIAL PRIMARY KEY,
  tenant_id UUID NOT NULL,
  title TEXT NOT NULL
);

CREATE INDEX documents_tenant_idx ON documents (tenant_id);

SELECT id, title FROM documents WHERE tenant_id = '11111111-1111-1111-1111-111111111111';`,
        language: "sql",
        explanation: "Every table has tenant_id, indexed, and every query filters on it. PostgreSQL row-level security can enforce this in the database.",
      },
    ],
    howItWorks: md(
      "Identify the tenant on each request, usually from the login token, and pass it through the code. Apply it to every query, cache key and file path. Also guard against one noisy tenant using all resources with per-tenant limits."
    ),
    whyItExists: "Running a separate copy of the system per customer is expensive. Sharing lowers cost while isolation keeps data safe.",
    whenToUse: "For SaaS products or any platform serving several customers.",
    whenNotToUse: "When a customer demands full physical isolation for compliance, then use a dedicated deployment for them.",
    commonMistakes: [
      "Forgetting the tenant filter in one query, which leaks data between customers.",
      "Sharing cache keys across tenants.",
      "Ignoring noisy neighbors, where one tenant slows everyone else.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Create the documents table in a local database, insert rows for two tenants, and confirm the filtered query returns only one tenant's rows." },
      { difficulty: "Medium", prompt: "Write a small data-access function that requires a tenantId argument and always adds it to the query, so callers cannot forget it." },
    ],
    interviewQuestions: [
      { question: "What are the main multi-tenant data models?", answer: "Shared tables with a tenant id, a schema per tenant, or a database per tenant. Isolation and cost rise in that order." },
      { question: "How do you prevent cross-tenant data leaks?", answer: "Derive the tenant from the authenticated session, enforce the filter in one data layer or with row-level security, and test with two tenants." },
    ],
    relatedTopics: ["data-consistency", "horizontal-and-vertical-scaling"],
    keywords: ["multi-tenant", "tenant isolation", "SaaS", "row-level security"],
  },
  {
    id: "service-discovery",
    title: "Service discovery",
    level: "intermediate",
    description: "Phase 5 (Software architecture): how services find the current address of other services when instances come and go.",
    explanation: md(
      "In a dynamic system, instances start, stop and move, so their addresses change. **Service discovery** lets a service find where another one is running right now.",
      "- **Registry**: instances register themselves (name, address) and send regular heartbeats. Examples are Consul and etcd.\n- **Client-side discovery**: the caller asks the registry and picks an instance.\n- **Server-side discovery**: the caller uses a stable name, and a load balancer or platform finds the instance.\n- **DNS-based**: platforms such as Kubernetes give each service a stable DNS name.",
    ),
    analogy: "A phone book that updates itself whenever someone moves.",
    examples: [
      {
        title: "A registry with heartbeats",
        code: `const registry = new Map();
const TTL_MS = 3000;

function register(name, address) {
  registry.set(address, { name, seenAt: Date.now() });
}

function lookup(name) {
  const now = Date.now();
  return [...registry.entries()]
    .filter(([, info]) => info.name === name && now - info.seenAt < TTL_MS)
    .map(([address]) => address);
}

register("billing", "10.0.0.5:8080");
register("billing", "10.0.0.6:8080");
console.log(lookup("billing"));`,
        language: "javascript",
        explanation: "Instances that stop sending heartbeats age out of the results after the TTL.",
      },
    ],
    howItWorks: md(
      "An instance registers on startup and renews its entry regularly. If it stops, the entry expires. Callers look up the name, get the healthy addresses and call one, often caching the list briefly."
    ),
    whyItExists: "Hard-coded addresses break whenever servers scale, restart or move.",
    whenToUse: "With many services or autoscaling instances. Usually you get it from your platform, such as Kubernetes services or a cloud load balancer.",
    whenNotToUse: "With a handful of fixed servers, a config value or one stable DNS name is enough.",
    commonMistakes: [
      "Caching addresses for too long, so calls go to dead instances.",
      "Building a custom registry when the platform already provides one.",
      "Having no health checks, so the registry lists broken instances.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run the example, wait past the TTL, and confirm lookup returns an empty list. Then re-register one address." },
      { difficulty: "Medium", prompt: "Add a pickRandom helper that retries another address if the first call fails." },
    ],
    interviewQuestions: [
      { question: "Client-side versus server-side discovery?", answer: "Client-side: the caller queries the registry and picks an instance. Server-side: the caller hits one stable address and a router picks the instance." },
      { question: "Why are heartbeats needed?", answer: "They let the registry detect instances that died without unregistering and remove them." },
    ],
    relatedTopics: ["load-balancing", "horizontal-and-vertical-scaling"],
    keywords: ["service discovery", "registry", "heartbeat", "DNS"],
  },
  {
    id: "distributed-caching",
    title: "Distributed caching",
    level: "intermediate",
    description: "Phase 5 (Software architecture): a shared cache such as Redis that many app servers use to avoid repeated slow work.",
    explanation: md(
      "A **distributed cache** is a fast in-memory store shared by all your servers, for example Redis. A local in-process cache is per server, so each copy can hold different data.",
      "- **Cache-aside**: the app checks the cache, on a miss loads from the database and stores it.\n- **TTL** (time to live): entries expire after a set time, which limits staleness.\n- **Invalidation**: delete or update entries when the source data changes. This is the hard part.\n- **Cache stampede**: many requests miss at once and all hit the database.",
    ),
    analogy: "A shared whiteboard in an office with answers to common questions, so people stop walking to the archive.",
    examples: [
      {
        title: "Cache-aside with a TTL",
        code: `const cache = new Map();
const TTL_MS = 5000;
let dbCalls = 0;

const loadFromDb = (id) => {
  dbCalls += 1;
  return { id, name: "User " + id };
};

function getUser(id) {
  const hit = cache.get(id);
  if (hit && Date.now() < hit.expiresAt) return hit.value;
  const value = loadFromDb(id);
  cache.set(id, { value, expiresAt: Date.now() + TTL_MS });
  return value;
}

getUser(1);
getUser(1);
console.log("db calls:", dbCalls);`,
        language: "javascript",
        explanation: "The second call is served from the cache, so the database is hit once. With Redis, the Map becomes GET and SET with an expiry.",
      },
    ],
    howItWorks: md(
      "Keys are spread across cache nodes, often with consistent hashing, so adding a node moves only part of the data. Reads go to the cache first. Writes update the database and then delete or refresh the cache key."
    ),
    whyItExists: "Databases and remote APIs are slow and limited. Caching repeated reads cuts latency and load.",
    whenToUse: "For read-heavy data that changes rarely, expensive computations, and calls to rate-limited external APIs.",
    whenNotToUse: "For data that must always be exact, or when the database is not actually slow. A cache adds a second source of truth.",
    commonMistakes: [
      "Caching without a TTL, so stale data lives forever.",
      "Not planning for stampedes when a popular key expires.",
      "Caching per-user data under a shared key.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run the example and add a delete function that removes a cached user, then call getUser again to see the database hit." },
      { difficulty: "Medium", prompt: "Prevent stampedes: when many callers ask for the same missing key at once, make only one load from the database and share its promise." },
    ],
    interviewQuestions: [
      { question: "What is cache-aside?", answer: "The app reads the cache first. On a miss it loads from the database and fills the cache." },
      { question: "Why is cache invalidation hard?", answer: "Data may change in many places, and you must clear or update every cached copy at the right time, or readers see stale data." },
    ],
    relatedTopics: ["data-consistency", "eventual-consistency"],
    keywords: ["Redis", "cache-aside", "TTL", "invalidation"],
  },
  {
    id: "data-consistency",
    title: "Data consistency",
    level: "intermediate",
    description: "Phase 5 (Software architecture): how up to date and in agreement your data is across copies, and the trade-offs of each level.",
    explanation: md(
      "**Data consistency** is about whether everyone sees the same, correct data. There is a range of guarantees:",
      "- **Strong consistency**: after a write, every read sees it. Simple to reason about, slower and less available.\n- **Eventual consistency**: copies catch up over time. Fast and available, but reads can be stale.\n- **Read-your-writes**: you always see your own changes, even if others lag.",
      "The **CAP theorem** says that during a network partition (when parts of the system cannot talk), you must choose between consistency and availability. In real designs you pick per feature: strong for payments, relaxed for feeds.",
    ),
    analogy: "A bank balance must be exact right now. A like counter can be a few seconds behind.",
    examples: [],
    howItWorks: md(
      "Strong consistency usually means a write waits until enough copies confirm it (a quorum). Relaxed models acknowledge sooner and sync later. Constraints, transactions and idempotent updates protect correctness in the cases that matter."
    ),
    whyItExists: "Once data is copied or split across machines, you must decide how much agreement to pay for.",
    whenToUse: "Choose strong consistency for money, inventory and permissions. Choose relaxed consistency for feeds, analytics and counters.",
    whenNotToUse: "Do not demand strong consistency everywhere, or you pay in speed and availability for data that does not need it.",
    commonMistakes: [
      "Treating the whole system as needing one consistency level.",
      "Reading from a replica right after a write and being surprised by old data.",
      "Ignoring how failures change behavior.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "For a shopping app, label five pieces of data (price, cart, stock, reviews, order status) as needing strong or eventual consistency, with one reason each." },
      { difficulty: "Medium", prompt: "Write a short note for a customer explaining why their dashboard may lag by a few seconds, and what you did to make their own edits appear immediately." },
    ],
    interviewQuestions: [
      { question: "Strong versus eventual consistency?", answer: "Strong: every read sees the latest write. Eventual: reads may be stale for a while but all copies converge." },
      { question: "What does CAP say?", answer: "When a network partition happens, a distributed system must choose between staying consistent and staying available." },
    ],
    relatedTopics: ["eventual-consistency", "distributed-transactions", "distributed-caching"],
    keywords: ["consistency", "CAP theorem", "quorum", "replication"],
  },
  {
    id: "architecture-decision-records",
    title: "Architecture decision records",
    level: "beginner",
    description: "Phase 5 (Software architecture): short documents that record why an important technical choice was made.",
    explanation: md(
      "An **architecture decision record (ADR)** is a short note about one important decision: what you chose, why, and what you gave up. Keep ADRs in the repository next to the code.",
      "A common outline is:",
      "- **Title** and **status** (proposed, accepted, superseded)\n- **Context**: the problem and constraints\n- **Decision**: what you chose\n- **Consequences**: good and bad results, and alternatives you rejected",
      "Keep each one to a page. Never edit an old decision; write a new ADR that supersedes it.",
    ),
    analogy: "A ship's log: when someone asks later why you changed course, the reason is written down.",
    examples: [
      {
        title: "A small ADR",
        code: `# ADR 007: Use a queue for customer webhook processing

Status: accepted

Context: The customer's system sends bursts of up to 500 webhooks per second. Our handler takes 200 ms per event.

Decision: Accept the webhook, store it, return 200, and process it from a queue.

Consequences: Handles bursts and retries safely. Adds a queue to operate and makes processing asynchronous.

Rejected: Processing inside the request (times out under bursts).`,
        language: "markdown",
        explanation: "Short, specific, and it names the alternative that was rejected.",
      },
    ],
    howItWorks: md(
      "When a decision is significant and hard to reverse, write the ADR before or just as you implement it. Review it in a pull request. Number them in order and keep the folder easy to find, for example docs/adr."
    ),
    whyItExists: "People forget why choices were made, and new team members or the customer's team would otherwise reverse them without knowing the reasons.",
    whenToUse: "For choices such as the database, the integration style, the auth method or a major library, especially when handing a project to a customer.",
    whenNotToUse: "For small, easy-to-reverse choices such as a variable name or a minor library version.",
    commonMistakes: [
      "Writing long essays that nobody reads.",
      "Recording only the decision and not the alternatives and reasons.",
      "Editing old ADRs instead of superseding them.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write an ADR of at most 10 lines for a decision you made recently, such as the choice of a database." },
      { difficulty: "Medium", prompt: "Set up a docs/adr folder with a template file and two example ADRs, one of which supersedes the other." },
    ],
    interviewQuestions: [
      { question: "What goes into an ADR?", answer: "The context, the decision, the consequences, and the alternatives you rejected, plus a status." },
      { question: "Why not just edit an old ADR?", answer: "The history is the point. A new ADR that supersedes the old one shows how and why thinking changed." },
    ],
    relatedTopics: ["clean-architecture", "domain-driven-design"],
    keywords: ["ADR", "decision record", "documentation", "trade-offs"],
  },
];
