import type { Topic } from "../../types/content";

export const typescriptBeginnerTopics: Topic[] = [
  {
    id: "what-is-typescript",
    title: "What is TypeScript?",
    level: "beginner",
    description:
      "JavaScript with an extra layer that checks the *shape* of your data before your code ever runs.",
    explanation: `
A plain JavaScript function that adds two numbers:

\`function add(a, b) { return a + b; }\`

Nothing stops you calling \`add("5", 10)\` by mistake. JavaScript quietly
turns \`"5" + 10\` into the string \`"510"\`. You find the bug later, maybe
in production.

Now imagine a tool that reads your code *before* it runs and says: "\`add\`
expects two numbers, but you're passing a string." You describe what
*kind* of value each variable, parameter and return value holds, and the
tool checks your code matches. That's **static typing**: "static" because
the check reads the code instead of running it.

That tool is **TypeScript**. Not a separate language: JavaScript plus
optional type annotations. Browsers and Node.js don't understand them, so
a **compiler** strips them out of your \`.ts\` file and produces plain
JavaScript (\`.js\`), the same code you'd write by hand, just checked
first.
    `.trim(),
    analogy:
      "A spell-checker for your code's data. It underlines what doesn't make sense, like a phone number where an email was expected, so you fix it before anyone sees it.",
    examples: [
      {
        title: "A mistake JavaScript won't catch",
        code: `// plain JavaScript
function add(a, b) {
  return a + b;
}

add("5", 10); // returns "510", no error, no warning`,
        explanation:
          "JavaScript runs this without complaint. The bug is silent: you get a weird result.",
      },
      {
        title: "The same mistake in TypeScript",
        code: `// TypeScript
function add(a: number, b: number): number {
  return a + b;
}

add("5", 10);
// Error: Argument of type 'string' is not assignable
// to parameter of type 'number'.`,
        explanation:
          "The `: number` after each parameter is a type annotation. TypeScript flags the call before anything runs, right in your editor, often as you type.",
        walkthrough: [
          { code: "function add(a: number, b: number): number {", explanation: "Both parameters must be numbers, and the function returns a number." },
          { code: "return a + b;", explanation: "Ordinary JavaScript. TypeScript changes checking, not running." },
          { code: 'add("5", 10);', explanation: "A string where a number is expected. Caught before the code runs." },
        ],
      },
    ],
    howItWorks: `
TypeScript code lives in \`.ts\` files. The compiler (\`tsc\`) checks every
type annotation against how values are used and reports mismatches.

Then it strips the annotations and writes plain \`.js\` files any browser
or Node.js can run. Types never exist at runtime. That's why TypeScript is
a "compile-time" layer: it works before the program runs, then gets out of
the way.
    `.trim(),
    diagram: `
you write:      app.ts (JavaScript + type annotations)
                     ↓
TypeScript compiler checks types, reports errors
                     ↓
                strips the types out
                     ↓
you get:        app.js (plain JavaScript)
                     ↓
              runs in browser / Node.js
    `.trim(),
    whyItExists: `
As JavaScript projects grow to hundreds of thousands of lines, small
mistakes get more common and harder to track down: the wrong kind of
value, a misspelled property, a value that might be missing. JavaScript
can't describe what a function expects, so these only show up when the
code runs, sometimes in front of users.

Microsoft created TypeScript (first released in 2012) so large codebases
could state those expectations and tools could catch violations right
away, instead of relying only on tests and code review.
    `.trim(),
    whenToUse: `
Any project that will grow, have more than one developer, or live long
enough that "what does this function expect?" gets hard to remember. It
pays off most in teams, in libraries other code depends on, and wherever
refactoring needs to feel safe.
    `.trim(),
    whenNotToUse: `
A throwaway script, a quick experiment or a tiny snippet: plain
JavaScript is often faster. TypeScript adds a build step; if that overhead
doesn't pay for itself, skip it.
    `.trim(),
    commonMistakes: [
      "Thinking TypeScript is a different language. It's JavaScript plus type annotations removed before the code runs.",
      "Believing TypeScript makes code faster. It has no effect on runtime performance; it catches mistakes earlier.",
      "Assuming type errors stop the program running. By default the compiler still outputs JavaScript unless configured not to.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a JavaScript function `multiply(a, b)` with no types. Then rewrite it in TypeScript with `: number` annotations on both parameters and the return value." },
      { difficulty: "Medium", prompt: "Call your TypeScript function with a string argument and read the error. Write down what it's telling you." },
      { difficulty: "Hard", prompt: "Without using the word \"TypeScript\", explain what problem static typing solves that plain JavaScript can't, as if to someone who has never programmed." },
    ],
    interviewQuestions: [
      { question: "What is TypeScript, in relation to JavaScript?", answer: "A superset of JavaScript that adds optional static type annotations. A compiler checks them before the code runs, then strips them and outputs plain JavaScript." },
      { question: "Does TypeScript code run directly in the browser?", answer: "No. It's compiled to plain JavaScript first. Browsers and Node.js only run the resulting JavaScript." },
      { question: "What is static typing, and what problem does it solve?", answer: "Checking that values match their expected types by reading the code, before it runs. Mistakes like passing the wrong kind of value are caught at compile time instead of runtime." },
      { question: "Why is TypeScript called a *superset* of JavaScript rather than a separate language?", answer: "Every valid JavaScript program is already valid TypeScript. It only adds optional type syntax; it removes or replaces no JavaScript feature." },
      { question: "Does using TypeScript make your code run faster at runtime?", answer: "No. By the time it runs, it's plain JavaScript with all types stripped out. TypeScript only catches mistakes earlier." },
      { question: "If your TypeScript file has type errors, does `tsc` still produce a `.js` file by default?", answer: "Yes. By default it reports the errors but still emits JavaScript. Opt in (`noEmitOnError`) to make errors block the build." },
      { question: "What is *type erasure*, in the context of TypeScript?", answer: "The compiler removing every type annotation, interface and type alias before producing JavaScript. That's why you can never inspect TypeScript types at runtime." },
      { question: "For a five-minute throwaway script, why might plain JavaScript be a better choice than TypeScript?", answer: "TypeScript adds a build step and needs type annotations. For code run once and thrown away, that overhead costs more than it saves: no future maintenance or team to protect." },
    ],
    relatedTopics: ["basic-types", "interfaces", "type-aliases"],
    keywords: ["typescript", "static typing", "compiler", "tsc", "superset of javascript"],
  },
  {
    id: "basic-types",
    title: "Basic Types",
    level: "beginner",
    description:
      "The built-in labels TypeScript uses for strings, numbers, booleans, arrays and fixed-shape lists.",
    explanation: `
TypeScript's basic type labels match the values JavaScript already has:

- \`string\` for text.
- \`number\` for any number. No separate "integer" or "float" type.
- \`boolean\` for \`true\`/\`false\`.
- An **array** (a list) is \`string[]\` or \`Array<string>\`. Both mean the same.

When you know exactly how many items a list has and the type at each
position, like a pair that's always "a name, then an age," that
fixed-length, fixed-order array is a **tuple**: \`[string, number]\`.

\`any\` tells TypeScript "stop checking this, it could be anything."
Tempting when you're unsure of a type, but it switches off the safety net
for that value. An escape hatch for rare cases, not a default.
    `.trim(),
    analogy:
      "Basic types are labels on storage bins: \"text only,\" \"numbers only,\" \"exactly one name and one age, in that order.\" The `any` bin has no label, so anything can go in. Convenient, but nothing stops something that doesn't belong.",
    examples: [
      {
        title: "The core primitive types",
        code: `let username: string = "amara";
let age: number = 29;
let isActive: boolean = true;

// TypeScript catches mismatches immediately:
age = "twenty-nine";
// Error: Type 'string' is not assignable to type 'number'.`,
        explanation:
          "Each variable is annotated with the type it may hold, enforced on every later assignment.",
        walkthrough: [
          { code: "let username: string = \"amara\";", explanation: "`: string` means this variable may only hold text." },
          { code: "let age: number = 29;", explanation: "`: number` covers whole numbers and decimals. TypeScript has one numeric type." },
          { code: "age = \"twenty-nine\";", explanation: "A string in a `number` variable breaks its annotation: an error." },
        ],
      },
      {
        title: "Arrays, tuples, and any",
        code: `let scores: number[] = [90, 85, 76];
let names: Array<string> = ["Sam", "Lee"];

// A tuple: always exactly [name, age], in that order
let profile: [string, number] = ["Priya", 34];

// any turns off checking for this value entirely — use sparingly
let response: any = fetchLegacyApi();
response.whatever.you.want(); // no error, even if this is wrong`,
        explanation:
          "Arrays hold any number of same-typed items. A tuple fixes the count and each item's type by position. `any` turns off checking for a value: powerful but risky.",
      },
    ],
    howItWorks: `
\`let age: number = 29\` records that \`age\` is a \`number\`. Every later use
is checked against that: reassignments, function calls, comparisons. All
by reading the code (hence "static"); it never runs \`age = "twenty-nine"\`
to find the mismatch.

\`any\` skips that record for a value, so no checks run and mismatches slip
through silently.
    `.trim(),
    whyItExists: `
JavaScript already has strings, numbers, booleans and arrays at runtime.
It just can't *declare in advance* which one a variable holds. Basic types
give the compiler something to check against.
    `.trim(),
    whenToUse: `
Explicit types where a value's type isn't obvious: function parameters,
empty arrays you'll fill later, tuples where position matters (an
\`[x, y]\` coordinate). For \`let count = 0\`, TypeScript infers the type,
so an annotation is noise.
    `.trim(),
    whenNotToUse: `
Don't default to \`any\` when unsure of a type. It silently turns off the
checking you wanted. Work out the real type, or use \`unknown\`, which is
safer because it forces you to check the value before using it.
    `.trim(),
    commonMistakes: [
      "Using `any` whenever a type is inconvenient. It turns off checking for that value and everything derived from it.",
      "Confusing a tuple with an array. `[string, number]` is exactly two items in that order; `(string | number)[]` allows any number of items in any order.",
      "Over-annotating obvious values, like `let count: number = 0`. TypeScript infers `number` from the `0`.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Declare three typed variables: a `string` for a city name, a `number` for its population and a `boolean` for whether it's a capital." },
      { difficulty: "Medium", prompt: "Create a tuple type for an RGB color, `[number, number, number]`, and a variable of that type. Then try adding a fourth number and read the error." },
      { difficulty: "Hard", prompt: "Write a function `describe(value: any)` that logs `value.length`. Call it with a number and notice TypeScript doesn't catch the runtime error. Change the parameter to `unknown` and see what TypeScript requires before you can access `.length`." },
    ],
    interviewQuestions: [
      { question: "What's the difference between `string[]` and `[string, number]`?", answer: "`string[]` is an array of any length where every element is a string. `[string, number]` is a tuple: exactly two elements, a string then a number, checked by position." },
      { question: "Why is overusing `any` considered bad practice?", answer: "It turns off type checking for that value, so mistakes pass silently, defeating the point of TypeScript for that code." },
      { question: "Does TypeScript have separate types for integers and floating-point numbers?", answer: "No. One `number` type covers all numeric values, matching how JavaScript represents numbers." },
      { question: "What's the key difference between `any` and `unknown`?", answer: "Both hold any value. `any` turns off checking completely. `unknown` makes you narrow first (a type guard, `typeof` check or assertion) before you can use it. The safe version of \"could be anything.\"" },
      { question: "What type does TypeScript infer for `const count = 0;`, and how is that different from the `let` case?", answer: "The literal type `0`, not `number`. A `const` can't be reassigned, so its value is always exactly `0` and TypeScript keeps the precise type." },
      { question: "Can you append a fourth item to a variable typed as `let profile: [string, number]` using `.push()`?", answer: "Often yes. `push` on a tuple is loosely checked and won't always error, even though reading a fourth element or assigning a longer tuple is rejected. A well-known sharp edge with tuples and mutating array methods." },
      { question: "What's the practical downside of writing `let scores = [];` instead of `let scores: number[] = [];`?", answer: "With nothing to infer from, TypeScript often infers `any[]`, so nothing pushed into `scores` is checked. Declaring the element type keeps contents checked from the start." },
      { question: "Can a `boolean`-typed variable hold values like `0`, `\"\"`, or `null` the way a JavaScript `if` condition treats them as falsy?", answer: "No. `boolean` accepts only `true` and `false`. Falsy values act like `false` in a runtime condition, but they aren't `boolean`." },
    ],
    prerequisites: ["what-is-typescript"],
    relatedTopics: ["what-is-typescript", "interfaces", "type-aliases"],
    keywords: ["types", "string", "number", "boolean", "array", "tuple", "any"],
  },
  {
    id: "interfaces",
    title: "Interfaces",
    level: "beginner",
    description:
      "A named description of the properties an object must have and the type of each.",
    explanation: `
Most real data is an object with several properties, like a user with a
name, email and age. Writing that shape inline everywhere is repetitive,
and nothing ties the copies together as "the same shape."

An **interface** names the shape once. List the properties and their
types, then reuse the name everywhere. An object missing a required
property, or with one of the wrong type, is flagged immediately.
    `.trim(),
    analogy:
      "An interface is a form with labeled blanks: \"Name: ___, Email: ___, Age: ___.\" Every required blank needs the right kind of answer. You can't skip the email, or write your age as \"twenty\" instead of a number.",
    examples: [
      {
        title: "Defining and using an interface",
        code: `interface User {
  name: string;
  email: string;
  age: number;
}

const user: User = {
  name: "Kai",
  email: "kai@example.com",
  age: 27,
};

function greet(user: User): string {
  return \`Hello, \${user.name}!\`;
}`,
        explanation:
          "`User` describes the shape once. The `user` variable and `greet` both reuse it, so every `User` is checked against the same definition.",
        walkthrough: [
          { code: "interface User {", explanation: "Declares a named shape called User." },
          { code: "  name: string;\n  email: string;\n  age: number;", explanation: "Each line is a required property and its type." },
          { code: "const user: User = {...}", explanation: "The object is checked against User. A missing property or wrong type is an error here." },
        ],
      },
      {
        title: "Optional properties and readonly",
        code: `interface Product {
  readonly id: string;
  name: string;
  discountCode?: string; // optional — may or may not be present
}

const item: Product = { id: "p-1", name: "Mug" }; // valid, discountCode omitted

item.id = "p-2";
// Error: Cannot assign to 'id' because it is a read-only property.`,
        explanation:
          "`?` after a property name makes it optional, so objects without it are still valid. `readonly` lets a property be set once but never reassigned.",
      },
    ],
    howItWorks: `
An interface produces no JavaScript. It exists only at compile time, as a
description the compiler checks objects, parameters and variables against.

Annotate a value with an interface and TypeScript compares its properties
to the required ones, flagging anything missing or mismatched. After
compiling, the interface is discarded and leaves no trace in the \`.js\`
output.
    `.trim(),
    whyItExists: `
Without a name, every function expecting "an object with a name, email and
age" spells the shape out inline, with no guarantee two copies mean the
same thing. One reusable, checkable name makes intent clearer and catches
mistakes consistently.
    `.trim(),
    whenToUse: `
Whenever you describe an object's shape: object parameters, API
responses, component props, any structure you reuse.
    `.trim(),
    whenNotToUse: `
For something that isn't an object shape (a union of strings, a function
type, a primitive alias), a type alias (covered next) fits better.
Interfaces are for "objects with named properties."
    `.trim(),
    commonMistakes: [
      "Forgetting the `?` on a property that's really optional, forcing every object to include it.",
      "Assuming `readonly` protects the object at runtime. It's compile-time only; plain JavaScript or an unsafe cast can still change the value.",
      "Repeating the same object shape inline in several places instead of naming it once.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write an interface `Book` with `title: string`, `author: string` and `pages: number`, then create an object that satisfies it." },
      { difficulty: "Medium", prompt: "Add an optional property `isbn?: string` to `Book`, then create two valid `Book` objects: one with an ISBN and one without." },
      { difficulty: "Hard", prompt: "Write a function `printSummary(book: Book): string` that returns a formatted string. Add a `readonly` property to `Book` that would cause a compiler error if the function tried to change it." },
    ],
    interviewQuestions: [
      { question: "What is an interface used for in TypeScript?", answer: "Naming and reusing an object's shape (required properties and their types) so the compiler checks objects against it consistently." },
      { question: "Does an optional property (`prop?: type`) allow the property to be `undefined`, or does it allow the property to be omitted entirely?", answer: "Both. It can be left out of the object, or included and set to `undefined`." },
      { question: "What is *structural typing*, and how does it relate to how interfaces are checked?", answer: "TypeScript compares types by shape (which properties exist and their types), not by name. Any object with the right properties satisfies an interface, whether or not it was ever annotated with its name." },
      { question: "Given `interface User { name: string } const obj = { name: \"Kai\", age: 5 }; const u: User = obj;`, does this compile, even though `obj` has an extra `age` property?", answer: "Yes. `obj` is an existing variable, not a fresh object literal, so TypeScript only checks it has at least the properties `User` requires. Extras are allowed." },
      { question: "Why does `const u: User = { name: \"Kai\", age: 5 };` fail to compile, when assigning the equivalent object through a variable (as in the previous question) does not?", answer: "The excess property check. Object literals written right at the assignment are checked more strictly, since an extra property there is usually a typo or a misunderstanding of the shape. It doesn't apply to an object already stored in a variable." },
      { question: "Does marking a property `readonly` on an interface prevent it from ever being changed, even by plain JavaScript or a type assertion?", answer: "No. `readonly` is compile-time only. Direct reassignment is rejected, but a type assertion or unchecked code can still change it at runtime; nothing of the restriction remains in the compiled JavaScript." },
      { question: "How would you make one interface build on another, like an `Admin` that has everything a `User` has plus a `permissions` field?", answer: "`interface Admin extends User { permissions: string[] }`. `extends` copies every property from `User`, so an `Admin` must satisfy all of `User` plus the new field." },
      { question: "Can an interface describe a property whose key names aren't known in advance, like an object being used as a dictionary?", answer: "Yes, with an index signature: `interface Scores { [username: string]: number }` means every key is a string and every value a number, however many keys." },
    ],
    prerequisites: ["basic-types"],
    relatedTopics: ["basic-types", "type-aliases", "functions-with-types"],
    keywords: ["interface", "object shape", "optional property", "readonly"],
  },
  {
    id: "type-aliases",
    title: "Type Aliases",
    level: "beginner",
    description:
      "Give any type, not just an object shape, a reusable name.",
    explanation: `
Not every type worth reusing is an object. It might be a set of allowed
strings like \`"pending" | "shipped" | "delivered"\`, a function signature,
or a long type you don't want to repeat.

A **type alias**, written with the \`type\` keyword, names *any* type: an
object shape, a union of values, a tuple, a function signature. Then you
use the name instead of the full definition.
    `.trim(),
    analogy:
      "A type alias is a nickname for a phrase you keep repeating. Instead of \"the delivery status, which is pending, shipped or delivered\" every time, you say \"OrderStatus\" and everyone knows what you mean.",
    examples: [
      {
        title: "Naming a union of specific values",
        code: `type OrderStatus = "pending" | "shipped" | "delivered";

let status: OrderStatus = "shipped";

status = "cancelled";
// Error: Type '"cancelled"' is not assignable to type 'OrderStatus'.`,
        explanation:
          "`OrderStatus` isn't an object shape; it's a fixed set of allowed strings. Type aliases can name this. Interfaces can't.",
        walkthrough: [
          { code: 'type OrderStatus = "pending" | "shipped" | "delivered";', explanation: "Names the union of these three strings OrderStatus." },
          { code: 'let status: OrderStatus = "shipped";', explanation: "status may only hold one of the three values." },
          { code: 'status = "cancelled";', explanation: "\"cancelled\" isn't allowed, so TypeScript rejects it." },
        ],
      },
      {
        title: "A type alias for an object shape (like an interface)",
        code: `type Point = {
  x: number;
  y: number;
};

function distanceFromOrigin(p: Point): number {
  return Math.sqrt(p.x ** 2 + p.y ** 2);
}

// interface vs type, for an object shape, are nearly interchangeable:
interface PointInterface {
  x: number;
  y: number;
}`,
        explanation:
          "For plain object shapes, `type` and `interface` do almost the same job. The differences are advanced: interfaces can be reopened to add properties (declaration merging); type aliases can describe unions, tuples and other non-object types.",
      },
    ],
    howItWorks: `
Like an interface, a type alias exists only at compile time. The compiler
substitutes it wherever it's used; no trace remains in the compiled
JavaScript.

The difference is what it can name. An interface only describes object
shapes. A type alias names any type: unions, tuples, function signatures,
primitives and object shapes.
    `.trim(),
    whyItExists: `
Sets of allowed strings, function signatures and combinations of types
all benefit from one readable name. Type aliases cover everything an
interface can't express.
    `.trim(),
    whenToUse: `
Naming a union (a fixed set of strings), a tuple, a function signature,
or anything that isn't strictly "an object with these properties." Also
fine for object shapes if your team prefers **type** over **interface**
for consistency.
    `.trim(),
    whenNotToUse: `
When an object shape may need properties merged in from elsewhere later
(common in libraries), use an interface: it supports declaration merging;
a type alias doesn't. For everyday object shapes, either works.
    `.trim(),
    commonMistakes: [
      "Thinking `type` and `interface` are fully interchangeable. Type aliases express unions and other non-object types that interfaces can't.",
      "Trying to \"reopen\" a type alias to add properties, as with an interface. Type aliases can't be merged.",
      "Giving a type alias the same name as an existing variable or type in the same scope.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Create a type alias `Direction` that can only be \"up\", \"down\", \"left\" or \"right\", and declare a variable of that type." },
      { difficulty: "Medium", prompt: "Create a type alias `Coordinate` for a `[number, number]` tuple. Write a function `move(point: Coordinate, direction: Direction): Coordinate` that returns a new coordinate." },
      { difficulty: "Hard", prompt: "Write a type alias `Comparator` for a function that takes two numbers and returns a number. Then write `sortNumbers(nums: number[], compare: Comparator): number[]` that uses it." },
    ],
    interviewQuestions: [
      { question: "What can a type alias describe that an interface cannot?", answer: "Unions, tuples, function signatures and primitives. A type alias names any type; an interface only describes object shapes." },
      { question: "What is declaration merging, and which of `type` or `interface` supports it?", answer: "Declaring the same named shape more than once and having TypeScript combine them. Only `interface` supports it; declaring a `type` alias twice is an error." },
      { question: "For a simple object shape, does it matter whether you use `type` or `interface`?", answer: "Usually not. Both check objects the same way. Team convention decides, unless you need a feature only one supports." },
      { question: "Does writing `type ID = string;` create a genuinely new type distinct from `string`?", answer: "No. Another name for the same type. An `ID` works anywhere a `string` does and vice versa, unlike \"branded\" or \"nominal\" types in some languages." },
      { question: "Can a type alias reference itself, like `type Tree = { value: number; children: Tree[] };`?", answer: "Yes, for object shapes: a recursive type alias. TypeScript resolves it lazily instead of expanding forever, so nested structures like trees or JSON get one named type." },
      { question: "Given `type Status = \"active\" | \"inactive\"; function setStatus(s: Status) {}`, why does `setStatus(\"Active\")` fail to compile?", answer: "`Status` allows only the exact strings `\"active\"` and `\"inactive\"`. Literal types are case-sensitive, so `\"Active\"` isn't allowed." },
      { question: "How would you express \"a `User` extended with an extra `permissions` field\" using type aliases instead of `interface extends`?", answer: "An intersection: `type Admin = User & { permissions: string[] };`. `&` combines both shapes, requiring everything from `User` plus the new field. The type-alias equivalent of `extends`." },
      { question: "What's the main practical trade-off a team gives up by adopting \"always use `type`, never `interface`\" as a blanket style rule?", answer: "Declaration merging: reopening a declared shape to add properties later, which some patterns (especially library type definitions) rely on. In most application code it rarely matters." },
    ],
    prerequisites: ["interfaces"],
    relatedTopics: ["interfaces", "union-intersection-types", "functions-with-types"],
    keywords: ["type alias", "type keyword", "union", "interface vs type"],
  },
  {
    id: "functions-with-types",
    title: "Functions with Types",
    level: "beginner",
    description:
      "Annotate a function's parameters and return value so TypeScript can check every call.",
    explanation: `
A function is a contract: "give me these inputs and I'll give you this
output." In plain JavaScript that contract lives in comments or your head.
Nothing stops a caller passing the wrong kind of argument, or too few.

TypeScript writes the contract into the signature. Each parameter and the
return value get a type, so inputs and output are both checked. Mark a
parameter **optional** with \`?\` and callers may leave it out; its value
inside the function is then \`undefined\`.
    `.trim(),
    analogy:
      "A typed function signature is a vending machine's coin slot: shaped for one coin size and labeled with what it dispenses. The wrong object won't go in, so you find out right away, not after the machine jams.",
    examples: [
      {
        title: "Typed parameters and return value",
        code: `function calculateTotal(price: number, taxRate: number): number {
  return price + price * taxRate;
}

calculateTotal(100, 0.07); // 107
calculateTotal("100", 0.07);
// Error: Argument of type 'string' is not assignable to parameter of type 'number'.`,
        explanation:
          "TypeScript checks the types passed in and the type returned. A body that tried to `return \"total\"` instead of a number would be an error too.",
        walkthrough: [
          { code: "function calculateTotal(price: number, taxRate: number): number {", explanation: "Both parameters must be numbers, and the function must return a number." },
          { code: "return price + price * taxRate;", explanation: "Ordinary arithmetic, unaffected by annotations." },
          { code: 'calculateTotal("100", 0.07);', explanation: "A string for price breaks the parameter type, so the call is flagged before it runs." },
        ],
      },
      {
        title: "Optional parameters and default values",
        code: `function greet(name: string, greeting?: string): string {
  return \`\${greeting ?? "Hello"}, \${name}!\`;
}

greet("Mina");              // "Hello, Mina!"
greet("Mina", "Welcome");   // "Welcome, Mina!"

// A default value makes a parameter optional automatically:
function greetWithDefault(name: string, greeting: string = "Hello"): string {
  return \`\${greeting}, \${name}!\`;
}`,
        explanation:
          "`?` after `greeting` lets callers omit it; it's then `undefined` inside the function. A default value also makes a parameter omittable, and supplies the fallback automatically.",
      },
    ],
    howItWorks: `
For each call, the compiler matches arguments to parameters in order and
flags any mismatch, including too many or too few arguments. It also
checks every \`return\` against the declared return type.

Optional parameters (\`?\`) must come after all required ones, because
arguments match parameters by position.
    `.trim(),
    whyItExists: `
Function calls are a common source of bugs: arguments in the wrong order,
a missing argument, assuming a function returns something it doesn't. An
explicit, checkable contract catches these at the call site instead of
when the function runs with bad data.
    `.trim(),
    whenToUse: `
Type the parameters of almost every function, especially ones used in
several places. Return types are optional (TypeScript usually infers
them), but writing them documents intent and catches a body that returns
the wrong type.
    `.trim(),
    whenNotToUse: `
A small inline callback like \`array.map(x => x * 2)\`: TypeScript infers
the parameter type from context, so an annotation is noise.
    `.trim(),
    commonMistakes: [
      "Putting an optional parameter before a required one. Not allowed; optional parameters come last.",
      "Confusing an optional parameter (`name?: string`) with a default value (`name: string = \"Guest\"`). The first can be `undefined` inside the function; the second never is.",
      "Thinking a return type annotation changes what the function returns at runtime. It's a compile-time check; the function's logic decides the value.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a function `square(n: number): number` that returns `n` squared. Call it correctly and incorrectly to see the error." },
      { difficulty: "Medium", prompt: "Write a function `formatName(first: string, last: string, middle?: string): string` that combines the names and handles a missing `middle`." },
      { difficulty: "Hard", prompt: "Write a function `createUser(name: string, role: string = \"member\")` that returns an object matching a `User` interface you define. Explain why `role` doesn't need a `?` even though callers can omit it." },
    ],
    interviewQuestions: [
      { question: "What happens if you call a TypeScript function with the wrong number of arguments?", answer: "A compile error at the call site. Too few required arguments and too many are both caught before the code runs." },
      { question: "What's the difference between an optional parameter and one with a default value?", answer: "An optional parameter (`x?: T`) can be omitted and is then `undefined` inside the function. A parameter with a default (`x: T = val`) can also be omitted, but then takes the default." },
      { question: "Why must optional parameters come after all required ones in a function signature?", answer: "Arguments match by position, not name. With an optional parameter first, a single argument could be meant for the optional slot or the required one after it." },
      { question: "Given `function greet(name: string, greeting?: string) { return greeting ?? \"Hi\"; }`, what is the declared type of `greeting` inside the function body?", answer: "`string | undefined`. Marking a parameter `?` adds `undefined` to its type inside the function, which is why `greeting ?? \"Hi\"` is needed." },
      { question: "Can a parameter have both a `?` and a default value, like `function f(x?: number = 5) {}`?", answer: "No, a compile error. A default already makes the parameter optional, so `?` can't be added as well." },
      { question: "How do you type a function that accepts any number of arguments, like `sum(1, 2, 3, 4)`?", answer: "A rest parameter: `function sum(...nums: number[]): number`. Arguments after any fixed parameters are collected into `nums`, each checked against the element type." },
      { question: "How would you type a variable meant to hold a function, rather than a function declaration itself — for example, a variable that should only ever be assigned an operation on two numbers?", answer: "A function type: `let op: (a: number, b: number) => number;`. Any function assigned to `op` is checked against those parameters and return type." },
      { question: "Why does TypeScript usually let you skip annotating the parameter type inside a callback like `array.map(x => x * 2)`?", answer: "*Contextual typing*: TypeScript knows the array's element type, so it infers `x`. An annotation would repeat what it already knows." },
    ],
    prerequisites: ["type-aliases"],
    relatedTopics: ["interfaces", "type-aliases", "generics"],
    keywords: ["function types", "parameters", "return type", "optional parameter", "default value"],
  },
];
