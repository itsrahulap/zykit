import type { Topic } from "../../types/content";

export const javascriptBeginnerTopics: Topic[] = [
  {
    id: "what-is-javascript",
    title: "What is JavaScript?",
    level: "beginner",
    description:
      "The programming language that makes websites interactive.",
    explanation: `
HTML and CSS give you a page of text and images, but nothing on it
*reacts* when you click, type or scroll.

JavaScript adds that behavior. It's a programming language that runs in
your browser and lets a page respond: show a menu, check a form, update a
price, load new content without reloading.

It also runs outside the browser: on servers (Node.js), in mobile apps,
even on some hardware. But it's still best known as "the language of the
web."
    `.trim(),
    analogy:
      "If HTML is the skeleton of a page and CSS is its clothing, JavaScript is the muscles — it's what makes things actually move.",
    examples: [
      {
        title: "A tiny piece of JavaScript",
        code: `alert("Hello! This popped up because of JavaScript.");`,
        explanation:
          "Put this one line in a webpage and it shows a popup box. It's an instruction the browser understands and runs.",
        walkthrough: [
          { code: "alert(...)", explanation: "Calls a built-in browser function that shows a small popup box." },
          { code: '"Hello! This popped up..."', explanation: "The text in quotes is what appears in the popup." },
          { code: ";", explanation: "The semicolon ends the instruction, like a period ends a sentence." },
        ],
      },
      {
        title: "Reacting to a click",
        code: `const button = document.querySelector("button");

button.addEventListener("click", () => {
  alert("You clicked the button!");
});`,
        explanation:
          "Closer to everyday JavaScript: find a piece of the page, then tell it what to do when the user interacts with it.",
      },
    ],
    howItWorks: `
Every browser (Chrome, Firefox, Safari, Edge) has a built-in JavaScript
engine. When a page loads, the browser hands the page's JavaScript to this
engine, which runs it line by line.
    `.trim(),
    diagram: `
Browser loads page
       ↓
Finds JavaScript code
       ↓
Hands it to the JS engine
       ↓
Engine runs the instructions
       ↓
Page updates / responds
    `.trim(),
    whyItExists: `
Early websites were static: readable, not interactive. JavaScript lets
pages respond to the user in the browser, without a server round trip and
full reload for every small change.
    `.trim(),
    whenToUse: `
Use it for anything in a browser that reacts to the user right away:
checking a form as someone types, updating a page without reloading,
building a single-page app. It also fits the server (via Node.js) if you
want one language for client and server.
    `.trim(),
    whenNotToUse: `
For CPU-heavy work (video processing, machine learning, low-level system
code), languages built for raw speed like C++, Rust or Go usually fit
better. A purely informational page with no interactivity may need little
or no JavaScript.
    `.trim(),
    commonMistakes: [
      "Thinking JavaScript and Java are related — they only share part of a name.",
      "Assuming JavaScript can only run in a browser. It can also run on servers, in tools, and in scripts.",
      "Expecting code changes to show up without saving the file or refreshing the page.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Open your browser's developer console and run: console.log(\"Hello, JavaScript\")." },
      { difficulty: "Medium", prompt: "Use alert() to show a popup, and console.log() to print a message, and explain the difference you notice." },
      { difficulty: "Hard", prompt: "Find one real website feature (autocomplete, a dropdown, a live counter) and describe, in your own words, why it needs JavaScript to work." },
    ],
    interviewQuestions: [
      {
        question: "What is JavaScript used for?",
        answer:
          "Making web pages interactive (checking forms, updating content, responding to clicks). Via Node.js, it also builds servers, command-line tools and scripts outside the browser.",
      },
      {
        question: "Is JavaScript the same as Java?",
        answer:
          "No. They're unrelated languages with different creators, syntax and uses. Netscape picked the similar name in the 90s as marketing, to ride Java's popularity.",
      },
      {
        question: "Where does JavaScript code run?",
        answer:
          "Mostly in a browser's JavaScript engine, but also on servers and in tools via Node.js, and in other runtimes (Deno, Bun, some IoT devices). The language is the same everywhere; only the extra APIs (DOM, file system, etc.) differ.",
      },
      {
        question: "Is JavaScript compiled or interpreted?",
        answer:
          "Neither, strictly. Modern engines like V8 use just-in-time (JIT) compilation: code first runs through an interpreter, and \"hot\" code that runs often is compiled to optimized machine code on the fly. Not ahead-of-time compiled like C++, not purely interpreted line by line.",
      },
      {
        question: "What is the relationship between JavaScript and ECMAScript?",
        answer:
          "ECMAScript is the standard (maintained by the TC39 committee) defining the language's syntax and behavior. JavaScript is its most common implementation; the names are used almost interchangeably. ES6/ES2015 and similar names are yearly releases of the spec.",
      },
      {
        question: "What is a JavaScript engine? Can you name one?",
        answer:
          "A program in a browser or runtime that parses and runs JavaScript according to the ECMAScript spec, with its own performance optimizations. The major ones are V8 (Chrome, Node.js), SpiderMonkey (Firefox) and JavaScriptCore (Safari).",
      },
      {
        question: "Is JavaScript single-threaded?",
        answer:
          "Yes. The language runs one operation at a time on a single call stack. Apparent concurrency (timers, network requests, clicks) comes from the runtime (the browser's Web APIs, or Node's libuv), which hands finished work back to that one thread through the event loop.",
      },
      {
        question: "What does it mean that JavaScript is dynamically typed?",
        answer:
          "A variable's type isn't declared ahead of time and can change while the program runs: `let x = 5; x = \"now text\";` is legal. The type belongs to the value, not the variable.",
      },
      {
        question: "What does it mean that JavaScript is weakly typed?",
        answer:
          "Many operations convert between types automatically instead of raising an error: `\"5\" - 1` becomes `4` because `-` turns the string into a number first. Handy at times, but a common source of subtle bugs, and part of why TypeScript exists.",
      },
      {
        question: "What is Node.js, and how does it differ from JavaScript in a browser?",
        answer:
          "Node.js runs JavaScript outside the browser. It's built on the V8 engine and adds its own APIs (file system, networking, process control) instead of browser APIs like the DOM. The core language is identical; only the built-in objects around it differ.",
      },
      {
        question: "What is `\"use strict\"`, and why would you use it?",
        answer:
          "A directive that switches a script or function into strict mode. Common mistakes, like assigning to an undeclared variable, then throw errors instead of silently doing the wrong thing. Modules and class bodies are always strict, even without it.",
      },
      {
        question: "Why is JavaScript described as a multi-paradigm language?",
        answer:
          "It supports procedural, object-oriented (prototypes and classes) and functional styles (first-class and higher-order functions) without forcing one. A single program can mix all three.",
      },
      {
        question: "What's the difference between client-side and server-side JavaScript?",
        answer:
          "Client-side JavaScript runs in the user's browser, changing the page and reacting to user events. Server-side JavaScript (via Node.js) runs on a server and handles databases, files and APIs. Same language; different jobs and available APIs.",
      },
      {
        question: "Why do teams use tools like Babel or TypeScript alongside plain JavaScript?",
        answer:
          "Babel converts newer syntax into older JavaScript so it runs in browsers that lack the newest features. TypeScript adds static types checked before the code runs, then compiles to plain JavaScript. Neither replaces JavaScript; both build on it.",
      },
      {
        question:
          "Output-prediction: what does `console.log(typeof undeclaredVar)` print if `undeclaredVar` was never declared anywhere?",
        answer:
          "It logs `\"undefined\"` instead of throwing a `ReferenceError`. `typeof` is safe on names that don't exist, one of the few operations that doesn't throw on a missing variable.",
      },
      {
        question: "Is JavaScript case-sensitive?",
        answer:
          "Yes. `myVariable` and `myvariable` are different names, and keywords must use their exact casing.",
      },
      {
        question: "Why do some JavaScript files use semicolons and others don't?",
        answer:
          "Automatic Semicolon Insertion (ASI) adds missing semicolons at line breaks under certain rules, so code without them usually works. But a line starting with `(` or `[` can merge with the previous line and silently change meaning, which is why many style guides still write semicolons.",
      },
      {
        question: "Who created JavaScript, and why does that history come up in interviews?",
        answer:
          "Brendan Eich created it at Netscape in 1995, reportedly in about ten days. That rush explains several odd design choices (like `typeof null` being `\"object\"`) that remain today only for backward compatibility.",
      },
      {
        question: "What's the difference between \"JavaScript\" and \"ES6\"/\"ES2015+\"?",
        answer:
          "ES6 (ES2015) is one yearly release of the ECMAScript spec. It added major features like `let`/`const`, arrow functions, classes and promises. \"JavaScript\" means the language as a whole, across all yearly releases.",
      },
      {
        question: "Can JavaScript run without a browser?",
        answer:
          "Yes. Node.js, Deno, Bun and various embedded engines all run JavaScript outside a browser.",
      },
      {
        question: "What's the difference between the DOM and JavaScript itself?",
        answer:
          "The DOM is the browser's object version of a page's HTML; JavaScript is the language you use to read and change it. The language itself knows nothing about webpages. The browser adds the DOM API on top.",
      },
      {
        question:
          "Scenario: a team is choosing between vanilla JavaScript and a framework like React. What does JavaScript itself provide, and what does the framework add?",
        answer:
          "JavaScript gives you the core language (variables, functions, control flow) and, in the browser, DOM APIs for finding and changing elements by hand. A framework adds a structured way to build UI from reusable components and an efficient way to update the DOM as data changes. Underneath, it's still plain JavaScript.",
      },
      {
        question: "Why can the same JavaScript code sometimes behave slightly differently across browsers?",
        answer:
          "Each browser ships its own engine and its own Web APIs (DOM, `fetch`, storage). The shared ECMAScript spec keeps core behavior nearly identical, but performance quirks, timing details or missing newer syntax can still cause visible differences.",
      },
      {
        question: "What is JSON's relationship to JavaScript, given the name?",
        answer:
          "JSON's syntax comes from JavaScript's object and array literals, but JSON is a language-independent text data format used by nearly every language. It isn't JavaScript code, and parsing it never runs anything.",
      },
      {
        question: "How does JavaScript's execution model compare to a language like Python's?",
        answer:
          "Both usually run through an interpreter/JIT rather than ahead-of-time compilation. But JavaScript was designed to be embedded in a host (a browser or Node.js) and relies entirely on it for I/O: the spec has no built-in way to read a file or make a network request.",
      },
    ],
    relatedTopics: ["variables", "functions"],
    keywords: ["javascript", "intro", "browser", "engine", "history"],
  },
  {
    id: "variables",
    title: "Variables",
    level: "beginner",
    description: "A named container for storing a value your program can reuse.",
    explanation: `
Programs need to remember things: a username, a score, a price. A
variable names a piece of information so you can reuse it without
retyping the value.

You create one with \`let\` or \`const\`:

- **let** when the value might change later.
- **const** when it should stay the same after it's set.

There's also an older keyword, \`var\`. Modern code mostly avoids it;
\`let\` and \`const\` behave more predictably.
    `.trim(),
    analogy:
      "A variable is a labeled jar: the label is the name, what's inside is the value. Later, you read the label to find what's inside.",
    examples: [
      {
        title: "Declaring variables",
        code: `let score = 0;
score = score + 10; // score is now 10

const username = "amara";
// username = "someone-else"; // ❌ this would cause an error`,
        explanation:
          "`score` can change because it's declared with `let`. `username` cannot be reassigned because it's declared with `const`.",
        walkthrough: [
          { code: "let score = 0;", explanation: "Creates score, starting at 0. It can change later." },
          { code: "score = score + 10;", explanation: "Reads score, adds 10, and stores the result back in score." },
          { code: 'const username = "amara";', explanation: "Creates a variable that can't be reassigned after this line." },
          { code: "// username = ...", explanation: "Commented out. Uncommenting it would throw an error, since const variables can't be reassigned." },
        ],
      },
      {
        title: "Using a variable to avoid repeating a value",
        code: `const taxRate = 0.08;

const price1 = 20;
const total1 = price1 + price1 * taxRate;

const price2 = 45;
const total2 = price2 + price2 * taxRate;`,
        explanation:
          "`taxRate` is defined once and used in both calculations. If the rate changes, you update it in one place.",
      },
    ],
    howItWorks: `
On \`let score = 0\`, JavaScript sets aside a space in memory, labels it
"score" and stores 0 there. Whenever code later uses \`score\`, it looks
up that space and uses its current value.
    `.trim(),
    whyItExists: `
Without variables, you'd repeat the same values everywhere, and you couldn't
store anything that changes while the program runs, like a running total or
the current user's name.
    `.trim(),
    whenToUse: `
Store a value you'll use again: a running total, user input, a flag that
tracks whether something happened. Default to \`const\`; switch to \`let\`
only when the value really needs to change.
    `.trim(),
    whenNotToUse: `
A value you use exactly once may be clearer written directly where it's
needed. And avoid \`var\` in new code: it's never better than
\`let\`/\`const\` in modern JavaScript.
    `.trim(),
    commonMistakes: [
      "Trying to reassign a `const` variable — it will throw an error.",
      "Using a variable before declaring it.",
      "Picking unclear names like `x` or `data1` instead of descriptive ones like `cartTotal`.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Declare a `const` variable called `age` and log it to the console." },
      { difficulty: "Medium", prompt: "Declare a `let` variable called `count`, then write code that increases it by 1 three times." },
      { difficulty: "Hard", prompt: "Write a small script that stores a product's `price` and `quantity` in variables and logs the total cost." },
    ],
    interviewQuestions: [
      { question: "What's the difference between `var`, `let`, and `const`?", answer: "`var` is function-scoped (or global) and can be redeclared and reassigned. `let` is block-scoped and can be reassigned but not redeclared in the same scope. `const` is block-scoped and can't be reassigned after it's set. They differ in scope and reassignment rules, not in what values they can hold." },
      { question: "What is variable scope, in plain terms?", answer: "Scope is the region of code where a variable name is visible. Code outside it either can't see the variable, or sees a different variable with the same name." },
      { question: "What is the Temporal Dead Zone (TDZ)?", answer: "The stretch between the start of a scope and the line that declares a `let`/`const`. The variable exists (it's hoisted) but can't be read or written there; any access throws a `ReferenceError`." },
      { question: "What's the difference between reassignment and mutation?", answer: "Reassignment points the variable at a new value (`x = newValue`). Mutation changes the contents of the value it already points to (`arr.push(1)`, `obj.key = 2`). `const` blocks reassignment but not mutation." },
      { question: "What is variable shadowing?", answer: "When an inner-scope variable has the same name as an outer one, the inner one hides (shadows) the outer one inside that scope. The outer variable is unaffected and is visible again once the inner scope ends." },
      { question: "What happens if you assign to a name with no `let`, `const`, or `var` at all, like `total = 5;`?", answer: "In non-strict mode, JavaScript silently creates a global variable. No error, but it pollutes the global scope. In strict mode (`\"use strict\"`, or inside any ES module or class), the same line throws a `ReferenceError`." },
      { question: "Why does using `let` instead of `var` fix the classic loop-and-`setTimeout` bug?", answer: "With `var`, the whole loop shares one binding, so when the callbacks run they all see its final value. With `let`, each iteration gets a new binding, so each callback closes over its own copy with that iteration's value." },
      { question: "Output-prediction: what does `console.log(x); var x = 5;` print, and why not a `ReferenceError`?", answer: "It logs `undefined`. `var x` is hoisted and set to `undefined` right away, and the assignment `x = 5` hasn't run yet when `console.log` reads it." },
    ],
    prerequisites: ["what-is-javascript"],
    relatedTopics: ["data-types", "scope"],
    keywords: ["let", "const", "var", "declaration"],
  },
  {
    id: "data-types",
    title: "Data Types",
    level: "beginner",
    description: "The different kinds of values JavaScript can store and work with.",
    explanation: `
The number 5, the word "hello" and a true/false answer all behave
differently. JavaScript groups values into a small set of **data types** so
it knows how to handle each one.

The ones you'll use most:

- **String** — text, written in quotes: \`"hello"\`
- **Number** — any number: \`42\`, \`3.14\`
- **Boolean** — true or false: \`true\`, \`false\`
- **Undefined** — a variable that has been declared but has no value yet
- **Null** — a value that's intentionally empty
- **Object** — a collection of related data (including arrays and functions)
    `.trim(),
    analogy:
      "A toolbox has compartments for screws, nails and tape. Data types are those compartments: they tell you what you're holding, so you know what you can do with it.",
    examples: [
      {
        title: "Checking a value's type",
        code: `console.log(typeof "hello");   // "string"
console.log(typeof 42);        // "number"
console.log(typeof true);      // "boolean"
console.log(typeof undefined); // "undefined"`,
        explanation: "`typeof` is a built-in operator that tells you the data type of any value.",
        walkthrough: [
          { code: 'typeof "hello"', explanation: '"hello" is text, so typeof reports "string".' },
          { code: "typeof 42", explanation: '42 is a number, so typeof reports "number".' },
          { code: "typeof true", explanation: 'true/false values report "boolean".' },
          { code: "typeof undefined", explanation: 'A variable with no value yet reports "undefined".' },
        ],
      },
      {
        title: "The same operator, different types, different behavior",
        code: `console.log(2 + 3);       // 5   — both numbers, so + adds them
console.log("2" + "3");   // "23" — both strings, so + joins them
console.log("2" + 3);     // "23" — mixed, so the number becomes a string first`,
        explanation:
          "`+` behaves differently depending on the types of its two values. That's why knowing a value's type matters.",
      },
    ],
    howItWorks: `
JavaScript tags every value with a type. The type decides what operations
do: you can do math on numbers, but adding two strings joins them ("2" + "3"
becomes "23", not 5). Know the type, and you know how a value behaves.
    `.trim(),
    whyItExists: `
Different data needs different rules. Text is joined and searched; numbers
are added and compared; true/false values drive decisions. Types let the
language apply the right rules automatically.
    `.trim(),
    whenToUse: `
Think about types when you're unsure what kind of value you have: checking
user input, debugging an odd result, or deciding whether two values can be
safely compared or combined. \`typeof\` is the quick way to check.
    `.trim(),
    whenNotToUse: `
Don't check the type of values you created and already know; \`typeof\`
everywhere is noise. Save it for boundaries: user input, API responses
and arguments from code you don't control.
    `.trim(),
    commonMistakes: [
      "Mixing up a number and a string that looks like a number, e.g. `\"5\" + 1` gives `\"51\"`, not `6`.",
      "Confusing `undefined` (nothing assigned yet) with `null` (intentionally empty).",
      "Forgetting that arrays and functions are technically objects too.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Use `typeof` to check the type of a string, a number, and a boolean." },
      { difficulty: "Medium", prompt: "Predict the output of `\"3\" + 3` and `3 + 3`, then check by running it." },
      { difficulty: "Hard", prompt: "Write a function `describeType(value)` that returns a friendly sentence describing the value's type." },
    ],
    interviewQuestions: [
      { question: "What are the basic data types built into JavaScript?", answer: "Seven primitive types (String, Number, Boolean, Undefined, Null, Symbol and BigInt) plus Object, which covers everything else: plain objects, arrays, functions, dates and more." },
      { question: "What's the difference between a primitive and an object?", answer: "A primitive holds its value directly and is compared and copied by value: two strings with the same characters are equal. An object is held by reference, so it's compared and copied by reference: two separately created objects with identical contents are not `===` equal." },
      { question: "What's the difference between `null` and `undefined`?", answer: "JavaScript gives you `undefined` automatically for a declared-but-unassigned variable, a missing argument or a missing property: nothing has been set yet. A developer assigns `null` deliberately to mean \"intentionally empty\"." },
      { question: "What does `typeof null` return, and why is that surprising?", answer: "It returns `\"object\"`, though `null` is a primitive. It's a bug from the original 1995 implementation (`null` shared the internal type tag used for objects), kept only for backward compatibility." },
      { question: "What is type coercion?", answer: "JavaScript automatically converting a value to another type when an operation expects a different type. For example, turning a number into a string so `+` can join it to a string." },
      { question: "Why does `\"2\" + 3` produce `\"23\"` while `\"2\" - 1` produces `1`?", answer: "`+` has a special rule: if either operand is a string, it turns the other into a string and joins them. Other arithmetic operators, including `-`, can't join strings, so they convert both operands to numbers: `\"2\"` becomes `2`, and `2 - 1` is `1`." },
      { question: "Why is `NaN === NaN` false?", answer: "The IEEE 754 floating-point spec (which JavaScript numbers follow) defines `NaN` as never equal to anything, including itself. It means \"not a valid numeric result\", not a specific value." },
      { question: "Why are primitives compared by value while objects are compared by reference?", answer: "Primitives are stored directly, so comparing them compares contents: `\"cat\" === \"cat\"` is `true`. Objects are stored as references, so `===` checks whether both variables point to the same object. Two separate objects with identical properties are still `!==`." },
    ],
    prerequisites: ["variables"],
    relatedTopics: ["variables", "operators", "js-gotchas"],
    keywords: ["types", "string", "number", "boolean", "typeof"],
  },
  {
    id: "operators",
    title: "Operators",
    level: "beginner",
    description: "Symbols that perform actions on values, like math or comparisons.",
    explanation: `
You often need to add two numbers, check which is bigger, or combine two
conditions into one decision. **Operators** are the symbols that do this.
Each takes one or more values and produces a result.

The groups you'll use daily:

- **Arithmetic**: \`+ - * / %\` for math
- **Comparison**: \`=== !== > < >= <=\` for comparing two values
- **Logical**: \`&& || !\` for combining true/false conditions
- **Assignment**: \`= += -=\` for storing or updating a value
    `.trim(),
    analogy:
      "Operators are calculator buttons: each does a specific, predictable action with the numbers you've entered.",
    examples: [
      {
        title: "Arithmetic and comparison",
        code: `const total = 10 + 5;      // 15
const isEqual = 10 === 10; // true
const isBigger = 10 > 20;  // false`,
        walkthrough: [
          { code: "const total = 10 + 5;", explanation: "Adds 10 and 5, storing 15 in total." },
          { code: "const isEqual = 10 === 10;", explanation: "Compares 10 to 10 with strict equality, storing true." },
          { code: "const isBigger = 10 > 20;", explanation: "Checks whether 10 is greater than 20, storing false." },
        ],
      },
      {
        title: "Logical operators combining conditions",
        code: `const age = 20;
const hasTicket = true;

const canEnter = age >= 18 && hasTicket;
console.log(canEnter); // true

const skipLine = age < 12 || age > 65;
console.log(skipLine); // false`,
        explanation:
          "`&&` needs both sides to be true; `||` needs only one. Both combine several conditions into one decision.",
      },
    ],
    howItWorks: `
Each operator takes one or two values (operands) and produces a result. \`+\`
turns two numbers into their sum. \`===\` turns two values into a boolean:
true if they match exactly, false otherwise.
    `.trim(),
    whyItExists: `
Programs constantly calculate, compare and combine values to make decisions.
Operators are the building blocks for that logic.
    `.trim(),
    whenToUse: `
Use arithmetic operators to calculate and comparison operators to decide.
Use logical operators (\`&&\`, \`||\`) when a decision depends on more than one
condition.
    `.trim(),
    whenNotToUse: `
Avoid \`==\` in new code: its type conversions cause more bugs than they
prevent, so make \`===\` your default. And if a condition chains too many
logical operators to read at a glance, move it into a well-named variable.
    `.trim(),
    commonMistakes: [
      "Using `=` (assignment) when you meant `===` (comparison).",
      "Using `==` instead of `===` — `==` converts types before comparing, which can cause surprising results like `\"5\" == 5` being `true`.",
      "Forgetting operator precedence, e.g. assuming `2 + 3 * 4` equals `20` instead of `14`.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write an expression that adds two numbers and multiplies the result by 2." },
      { difficulty: "Medium", prompt: "Use `===` to compare two values of different types and explain the result." },
      { difficulty: "Hard", prompt: "Write a one-line expression using `&&` and `||` that checks if a user is either an admin or (a member and over 18)." },
    ],
    interviewQuestions: [
      { question: "What's the difference between `==` and `===`?", answer: "`==` (loose equality) converts differing types to a common type before comparing, which gives surprises like `\"5\" == 5`. `===` (strict equality) compares value and type with no conversion, so different types are never equal. It's almost always the safer default." },
      { question: "What is short-circuit evaluation?", answer: "JavaScript stops evaluating a logical expression once the result is decided. In `a || b`, if `a` is truthy the result is already truthy, so `b` is never evaluated." },
      { question: "What is operator precedence, and how does it explain the result of `2 + 3 * 4`?", answer: "Precedence is the fixed order JavaScript evaluates mixed operators in, regardless of left-to-right position. Multiplication binds tighter than addition, so `3 * 4` (`12`) comes first, then `2 + 12` gives `14`, not `20`." },
      { question: "What is the nullish coalescing operator (`??`), and how does it differ from `||`?", answer: "`a ?? b` gives `b` only when `a` is `null` or `undefined`. Other falsy values like `0`, `\"\"` or `false` are returned as-is. `||` falls back for any falsy `a`, which wrongly overrides valid values like `0` or an empty string." },
      { question: "What is optional chaining (`?.`), and what problem does it solve?", answer: "It returns `undefined` instead of throwing when a value partway down a chain is `null` or `undefined`. `user?.address?.city` safely gives `undefined` if `user` or `address` is missing, instead of throwing `TypeError: Cannot read properties of undefined`." },
      { question: "What's the difference between `++x` (prefix) and `x++` (postfix)?", answer: "Both add 1 to `x`, but the expression's value differs: `++x` increments first and gives the new value; `x++` gives the old value, then increments. This only matters inside a larger expression: `arr[i++]` indexes with the current `i`, then increments it." },
      { question: "Why do `&&` and `||` return one of their actual operand values instead of a plain boolean?", answer: "It's deliberate, and it enables useful patterns: default values (`input || \"default\"`), guarded property access (`user && user.name`) and conditional calls (`isReady && doThing()`). All rely on getting a real value back, not just `true`/`false`." },
      { question: "Why does `0.1 + 0.2 === 0.3` evaluate to `false`?", answer: "JavaScript numbers are IEEE 754 double-precision floats, which can't store most decimal fractions exactly in binary. `0.1 + 0.2` is about `0.30000000000000004`, not `0.3`. Exact float equality is unreliable in every language using this format, not just JavaScript." },
    ],
    prerequisites: ["data-types"],
    relatedTopics: ["data-types", "conditions"],
    keywords: ["arithmetic", "comparison", "logical", "equality"],
  },
  {
    id: "conditions",
    title: "Conditions",
    level: "beginner",
    description: "Making your code choose between different paths based on a test.",
    explanation: `
Programs make decisions: "if the user is logged in, show their name;
otherwise, show a login button." Conditions are how you write that in code.

The main tool is the \`if\` statement. It runs a block only when a test is
true, and offers alternatives with \`else if\` and \`else\`.
    `.trim(),
    analogy:
      "A fork in the road with a sign: 'If it's raining, take the covered path. Otherwise, take the shortcut.' Your code reads the sign and picks a path.",
    examples: [
      {
        title: "if / else if / else",
        code: `const hour = 14;

if (hour < 12) {
  console.log("Good morning");
} else if (hour < 18) {
  console.log("Good afternoon");
} else {
  console.log("Good evening");
}
// logs: "Good afternoon"`,
        walkthrough: [
          { code: "const hour = 14;", explanation: "Stores the current hour." },
          { code: "if (hour < 12)", explanation: "Is it before noon? No, so this block is skipped." },
          { code: "} else if (hour < 18) {", explanation: "Checked only because the first test failed. Is it before 6pm? Yes, so this block runs." },
          { code: "} else {", explanation: "Runs only if neither test above matched." },
        ],
      },
      {
        title: "A ternary expression for a simple either/or",
        code: `const age = 20;

const message = age >= 18 ? "You can vote" : "You can't vote yet";
console.log(message); // "You can vote"`,
        explanation:
          "For a simple choice between two values, a ternary (`condition ? ifTrue : ifFalse`) is a one-line if/else.",
      },
    ],
    howItWorks: `
JavaScript checks the condition in the parentheses. If it's **truthy**
(anything except the "falsy" values \`false\`, \`0\`, \`""\`, \`null\`,
\`undefined\` and \`NaN\`), it runs that block and skips the rest.

Otherwise it moves to the next \`else if\` and checks again, finally falling
into \`else\` if nothing matched.
    `.trim(),
    diagram: `
Check condition
       ↓
 true?  ──yes──▶ run this block ──▶ done
   │
   no
   ↓
check next condition (repeat)
    `.trim(),
    whyItExists: `
A program that always does the same thing, whatever the input, isn't
useful. Conditions let code adapt to the current data or situation.
    `.trim(),
    whenToUse: `
Use conditions when the next step depends on data you don't know in
advance: user input, an API value, the current time. If you can describe
your logic with "if," it's a condition.
    `.trim(),
    whenNotToUse: `
If every branch does almost the same thing, a lookup object or a default
value may avoid the repetition. A \`switch\` (or a lookup) also reads
better than five or more \`else if\` blocks checking the same variable.
    `.trim(),
    commonMistakes: [
      "Forgetting the `else` and assuming a variable is always set inside the `if` block.",
      "Using `=` instead of `===` inside a condition by accident.",
      "Writing deeply nested if/else chains instead of simplifying the logic.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write an `if/else` that logs \"even\" or \"odd\" for a given number." },
      { difficulty: "Medium", prompt: "Write a grading function that returns a letter grade (A/B/C/D/F) from a numeric score using `if/else if`." },
      { difficulty: "Hard", prompt: "Rewrite a chain of 4 `else if` checks using a `switch` statement instead." },
    ],
    interviewQuestions: [
      { question: "What counts as a 'falsy' value in JavaScript, and how does that affect an `if` condition?", answer: "`false`, `0`, `-0`, `0n`, `\"\"` (empty string), `null`, `undefined` and `NaN` are the only falsy values. Everything else, including `\"0\"`, `[]` and `{}`, is truthy. An `if` doesn't need a real boolean; it converts its condition to `true`/`false` with these rules." },
      { question: "What is a ternary operator?", answer: "A one-expression conditional: `condition ? valueIfTrue : valueIfFalse`. Unlike `if/else`, it produces a value, so you can use it directly in an assignment, a function argument or a template string." },
      { question: "When would you reach for `switch` instead of `if/else`?", answer: "When you compare one value against several known possibilities: a status code, a day of the week, a menu option. It often reads better than a long `else if` chain repeating the same variable. For a few branches, either is fine." },
      { question: "What's the difference between chaining `else if` and writing separate standalone `if` statements?", answer: "In an `else if` chain, only one branch runs; once a condition matches, the rest are skipped. Separate `if`s are each checked and can all run, even if an earlier one matched, which is usually not what you want when conditions overlap." },
      { question: "Does `switch` compare its cases with `==` or `===`?", answer: "Strict equality (`===`). `switch` never converts types, so `switch (1) { case \"1\": ... }` won't match, even though `1 == \"1\"` is `true`." },
      { question: "What is 'fallthrough' in a `switch` statement, and why does `break` matter?", answer: "Without a `break`, execution doesn't stop after a matching case: it falls into the next case's code and runs it too, until a `break` or the end of the `switch`. `break` makes each case an isolated branch." },
      { question: "Why might a lookup object be a better choice than a long `else if` chain?", answer: "When each branch maps one input to one output (e.g. a status code to a message), a lookup object (`messages[code]`) replaces the chain with one property access. It's shorter, doesn't repeat the variable, and extends by adding a key." },
      { question: "Output-prediction: does `if ([]) console.log(\"truthy\"); else console.log(\"falsy\");` log \"truthy\" or \"falsy\", and why does that surprise people?", answer: "It logs `\"truthy\"`. An empty array is an object, and every object (including `[]` and `{}`) is truthy, even when empty. Only the fixed falsy values (`false`, `0`, `\"\"`, `null`, `undefined`, `NaN`) are falsy." },
    ],
    prerequisites: ["operators"],
    relatedTopics: ["operators", "loops"],
    keywords: ["if", "else", "switch", "ternary", "truthy", "falsy"],
  },
  {
    id: "loops",
    title: "Loops",
    level: "beginner",
    description: "Repeating an action multiple times without copy-pasting code.",
    explanation: `
Often you need to do the same thing many times: print every item in a list,
check every user, count from 1 to 100. Writing that out by hand is tedious
and error-prone. A **loop** repeats a block of code, either a fixed number
of times or until a condition stops being true.

The two you'll use most:

- **for** — when you know how many times to repeat (or you're going through a list)
- **while** — when you want to repeat until some condition becomes false
    `.trim(),
    analogy:
      "A loop is telling someone 'Keep folding laundry until the basket is empty.' One instruction, repeated, instead of a new one per item.",
    examples: [
      {
        title: "A basic for loop",
        code: `for (let i = 1; i <= 5; i++) {
  console.log(i);
}
// logs 1, 2, 3, 4, 5`,
        explanation:
          "`i = 1` sets the start, `i <= 5` is the condition checked before each run, and `i++` increases `i` after each run.",
        walkthrough: [
          { code: "let i = 1", explanation: "Runs once, before the loop starts: creates a counter at 1." },
          { code: "i <= 5", explanation: "Checked before every pass. The loop continues while this is true." },
          { code: "console.log(i);", explanation: "The part that repeats: prints the current i." },
          { code: "i++", explanation: "Runs after every pass, adding 1 to i before the next check." },
        ],
      },
      {
        title: "A while loop",
        code: `let count = 3;
while (count > 0) {
  console.log(count);
  count = count - 1;
}
// logs 3, 2, 1`,
      },
      {
        title: "A for...of loop — looping over an array directly",
        code: `const fruits = ["apple", "banana", "cherry"];

for (const fruit of fruits) {
  console.log(fruit);
}
// logs apple, banana, cherry`,
        explanation:
          "`for...of` loops over the values in an array (or any iterable), so there's no counter to manage and no off-by-one risk.",
      },
    ],
    howItWorks: `
Before each pass, JavaScript checks the condition. If it's true, it runs the
loop body and checks again. When the condition becomes false, the loop stops
and the program continues after it.
    `.trim(),
    diagram: `
Check condition
       ↓
  true? ──yes──▶ run loop body ──▶ back to check condition
    │
    no
    ↓
 exit loop
    `.trim(),
    whyItExists: `
Loops apply one block of logic to many items or repetitions, instead of
duplicated code that's tedious to write and hard to change.
    `.trim(),
    whenToUse: `
Use a loop to repeat an action for every item in a collection, or to repeat
something until a condition is met: processing a list, retrying a request,
counting down a timer.
    `.trim(),
    whenNotToUse: `
For a small, fixed number of repeats, a couple of plain statements can be
clearer than a loop. And to transform or filter every item in an array,
\`.map()\` and \`.filter()\` usually read better than a manual loop.
    `.trim(),
    commonMistakes: [
      "Forgetting to update the loop variable, causing an infinite loop (e.g. forgetting `i++`).",
      "Using `<=` vs `<` incorrectly and running one extra or one fewer time than intended (an 'off-by-one' error).",
      "Modifying an array while looping over it, which can skip or repeat items.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Use a `for` loop to print the numbers 1 through 10." },
      { difficulty: "Medium", prompt: "Use a `while` loop to add up all numbers from 1 to 100." },
      { difficulty: "Hard", prompt: "Use a nested loop to print a 5x5 grid of `*` characters." },
    ],
    interviewQuestions: [
      { question: "What's the difference between `for` and `while`?", answer: "A `for` loop puts the counter's setup, condition and update on one line, so it fits when you know how many times (or over what range) to repeat. A `while` loop has only a condition, checked before each pass, so it fits when repetition depends on more than a simple counter." },
      { question: "What causes an infinite loop?", answer: "A condition that never becomes false. Usually the code that should change the tested value (`i++`, or updating a flag in a `while`) is missing, runs on the wrong branch, or moves the value the wrong way." },
      { question: "What do `break` and `continue` do?", answer: "`break` exits the loop immediately; no more iterations run. `continue` skips the rest of the current iteration and jumps to the next condition check, without leaving the loop." },
      { question: "What's the difference between `for...of` and `for...in`?", answer: "`for...of` loops over an iterable's values (an array's elements, a string's characters). `for...in` loops over an object's enumerable property keys, as strings. On an array it gives indices as strings (`\"0\"`, `\"1\"`, ...), not values, so it's generally kept for plain objects." },
      { question: "What is an 'off-by-one' error, and how does it typically happen in a loop?", answer: "Running a loop one time too many or too few, usually by using `<=` instead of `<` (or the reverse). For example, looping `i <= array.length` reads one index past the end of the array." },
      { question: "Why does modifying an array's length while looping over it with a classic indexed `for` loop cause bugs?", answer: "Adding or removing elements shifts the indexes of everything after them, while the loop index keeps advancing. So the loop can skip an element or process one twice, with no error to warn you." },
      { question: "Can `break` be used inside `.forEach()`? Why or why not?", answer: "No. `break` only works inside real loops (`for`, `while`, `do...while`). `.forEach()` is a function called repeatedly, not loop syntax, so `break` in its callback is a `SyntaxError`. To stop early, use `for...of` with `break`, or a method like `.some()`/`.find()` that stops once satisfied." },
      { question: "Why does a `let` counter in a `for` loop create a new binding on every iteration, and why does that matter for closures?", answer: "The spec defines `for (let i ...)` to create a fresh `i` per iteration (carrying over the previous value), not one shared binding. So a closure in the loop body, like a `setTimeout` callback, captures that iteration's own `i`, instead of all callbacks sharing one final value as with `var`." },
    ],
    prerequisites: ["conditions"],
    relatedTopics: ["conditions", "functions", "arrays"],
    keywords: ["for", "while", "iteration", "break", "continue"],
  },
  {
    id: "functions",
    title: "Functions",
    level: "beginner",
    description: "A reusable, named block of code that performs a specific task.",
    explanation: `
As programs grow, you need the same task in several places: calculate a
total, check an email, format a date. Instead of repeating the logic, wrap
it in a **function**: a named block of code you can "call" whenever you
need it.

A function can take inputs (**parameters**) and send back a result (with
\`return\`).
    `.trim(),
    analogy:
      "A function is a recipe: give it ingredients (parameters), it follows the steps and hands back a finished dish (the return value). Reuse it as often as you like.",
    examples: [
      {
        title: "Declaring and calling a function",
        code: `function add(a, b) {
  return a + b;
}

const result = add(2, 3);
console.log(result); // 5`,
        explanation:
          "`add` takes two parameters, `a` and `b`, and returns their sum. Calling `add(2, 3)` runs that code with `a = 2` and `b = 3`.",
        walkthrough: [
          { code: "function add(a, b) {", explanation: "Defines a function named add that takes two inputs, a and b." },
          { code: "return a + b;", explanation: "Sends the sum back to wherever add was called." },
          { code: "}", explanation: "Ends the function's code." },
          { code: "const result = add(2, 3);", explanation: "Calls add with 2 and 3 and stores the returned 5 in result." },
        ],
      },
      {
        title: "Arrow function shorthand",
        code: `const add = (a, b) => a + b;`,
        explanation: "Arrow functions are a shorter way to write simple functions, common in modern JavaScript.",
      },
    ],
    howItWorks: `
A call pauses the current line, runs the function's code with the
arguments you passed, and, if there's a \`return\`, sends a value back to
the call site. Execution then continues from there.
    `.trim(),
    whyItExists: `
Functions let you name a piece of logic once and reuse it anywhere. Code
stays shorter, easier to test and easier to change: you fix a bug in one
place instead of every copy.
    `.trim(),
    whenToUse: `
Write a function when you're about to repeat the same few lines, or when a
chunk of code does one clear, nameable thing: checking an email,
calculating a total, formatting a date.
    `.trim(),
    whenNotToUse: `
Don't wrap a one-off line in a function just because you can; it adds
indirection with no benefit. And a function doing five unrelated things
should be split into focused ones.
    `.trim(),
    commonMistakes: [
      "Forgetting to `return` a value and expecting the function to give one back automatically.",
      "Confusing a function's parameters (the placeholders) with arguments (the actual values passed in).",
      "Writing functions that try to do too many unrelated things at once.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a function `square(n)` that returns `n * n`." },
      { difficulty: "Medium", prompt: "Write a function `isEven(n)` that returns `true` or `false`." },
      { difficulty: "Hard", prompt: "Write a function `average(numbers)` that takes an array and returns the average value." },
    ],
    interviewQuestions: [
      { question: "What's the difference between a parameter and an argument?", answer: "A parameter is the placeholder name in the function's definition (`function add(a, b)`: `a` and `b`). An argument is the actual value passed at the call (`add(2, 3)`: `2` and `3`)." },
      { question: "What happens if a function has no `return` statement?", answer: "It returns `undefined` when it reaches the end. Calling it doesn't throw, but any code using its \"result\" gets `undefined`." },
      { question: "What is a default parameter, and when does its default value actually kick in?", answer: "A value set in the signature (`function greet(name = \"Guest\")`), used only when the argument is `undefined`, whether omitted or passed as `undefined`. Other falsy values like `null` or `0` don't trigger it." },
      { question: "Are function declarations hoisted? What about function expressions?", answer: "Declarations are hoisted fully, body included, so they work before their line. Function expressions (and arrow functions) aren't: only their variable is hoisted, by its own rules (`undefined` for `var`, TDZ for `let`/`const`). Calling one early gives `undefined is not a function` or a TDZ `ReferenceError`." },
      { question: "What is a higher-order function?", answer: "A function that takes a function as an argument, returns one, or both. `.map()`, `.filter()` and `.reduce()` are higher-order because each takes a callback." },
      { question: "What is a closure, in plain terms?", answer: "A function that remembers the variables of the scope it was defined in, even after that scope has finished. A function returned from another function can keep reading and updating variables from a call that already ended." },
      { question: "Why don't arrow functions have their own `this`? Where do they get it from instead?", answer: "They were designed without their own `this`. Instead they look `this` up like any variable: from the nearest enclosing non-arrow function (or the module/global scope) where the arrow was defined, not where it's called." },
      { question: "What is a pure function? Why are pure functions easier to test and reason about?", answer: "A function that always returns the same output for the same inputs and has no side effects: no mutating arguments, no global state, no I/O. You can test it in isolation (call it, check the output, no setup) and reason about it from its inputs alone." },
    ],
    prerequisites: ["loops"],
    relatedTopics: ["arrays", "scope", "callbacks", "higher-order-functions"],
    keywords: ["parameters", "arguments", "return", "arrow function"],
  },
];
