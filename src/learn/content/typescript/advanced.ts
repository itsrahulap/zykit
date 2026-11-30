import type { Topic } from "../../types/content";

export const typescriptAdvancedTopics: Topic[] = [
  {
    id: "mapped-types",
    title: "Mapped Types",
    level: "advanced",
    description:
      "Build a new type by looping over every property of an existing type and transforming each one the same way.",
    explanation: `
Utility types like \`Partial<T>\` and \`Record<K, V>\` aren't compiler
special cases. They're built with a feature you can use yourself: the
**mapped type**.

A mapped type looks like an object type, but instead of listing properties
it loops over another type's keys, a bit like \`for...in\`:
\`{ [K in keyof T]: ... }\`. \`keyof T\` is a union of \`T\`'s property
names, and the mapped type creates one property for *each* name.

That lets you transform every property the same way: add \`?\` to make it
optional, wrap it, change its type, or change whether it's \`readonly\`.
    `.trim(),
    analogy:
      "A mapped type is like running every item on a checklist through the same rubber stamp. The stamp visits each property in turn and applies the same change (\"make it optional,\" \"make it read-only,\" \"wrap it in a box\") without you naming the properties by hand.",
    examples: [
      {
        title: "Reimplementing Partial and Readonly by hand",
        code: `interface Task {
  title: string;
  done: boolean;
}

// This is essentially how the built-in Partial<T> works internally
type MyPartial<T> = {
  [K in keyof T]?: T[K];
};

// And how Readonly<T> works
type MyReadonly<T> = {
  readonly [K in keyof T]: T[K];
};

type PartialTask = MyPartial<Task>;   // { title?: string; done?: boolean }
type ReadonlyTask = MyReadonly<Task>; // { readonly title: string; readonly done: boolean }`,
        explanation:
          "`[K in keyof T]` loops over every key of `Task` (`\"title\"` and `\"done\"`), and `T[K]` looks up that property's original type. A `?` or `readonly` applies that modifier to every generated property at once.",
        walkthrough: [
          { code: "type MyPartial<T> = {", explanation: "A generic mapped type that transforms any type T." },
          { code: "  [K in keyof T]?: T[K];", explanation: "For each key K of T, make an optional property with the same name and T's original type for it." },
          { code: "type PartialTask = MyPartial<Task>;", explanation: "With Task as T, this expands to { title?: string; done?: boolean }." },
        ],
      },
      {
        title: "Transforming property types, not just modifiers",
        code: `interface Config {
  host: string;
  port: number;
  debug: boolean;
}

// Turn every property into a function that returns its original type
type Getters<T> = {
  [K in keyof T as \`get\${Capitalize<string & K>}\`]: () => T[K];
};

type ConfigGetters = Getters<Config>;
// {
//   getHost: () => string;
//   getPort: () => number;
//   getDebug: () => boolean;
// }`,
        explanation:
          "Mapped types can also rename keys (with an `as` clause) and change each property's type entirely. Here every property becomes a zero-argument function returning its original type, under a renamed \"getX\" key.",
      },
    ],
    howItWorks: `
For \`{ [K in keyof T]: ... }\`, the compiler first resolves \`keyof T\` to
the union of \`T\`'s property names (for \`Task\`, \`"title" | "done"\`).

It then goes through that union, binding \`K\` to each key in turn, and
creates one property per key from the expression after the colon. That's
often \`T[K]\`, an **indexed access type** that looks up that property's
type on \`T\`. The optional \`as\` clause renames each key.

It all happens at compile time. The result is a fully expanded object type
with no loop and no runtime cost.
    `.trim(),
    whyItExists: `
Without mapped types, applying the same change to every property (all
optional, all readonly, all wrapped in a function) would mean rewriting the
type by hand whenever the original changed, or building a few fixed
transformations into the compiler.

Mapped types let anyone write "apply this to every property" once, for any
type. That's exactly how \`Partial\`, \`Readonly\` and \`Record\` are built.
    `.trim(),
    whenToUse: `
Use a mapped type when no built-in utility type fits: turning every
property into a getter, renaming properties in a predictable pattern, or a
reusable domain-specific transformation (like a "validators" object that
mirrors a form's fields).
    `.trim(),
    whenNotToUse: `
If a built-in utility type (\`Partial\`, \`Pick\`, \`Omit\`, \`Record\`,
\`Readonly\`) already does the job, use it. Readers already know it. Save
custom mapped types for what the built-ins don't cover.
    `.trim(),
    commonMistakes: [
      "Treating `keyof T` as an array. It's a union of key names, so only union-style operations work on it.",
      "Writing `[K in keyof T]: T` instead of `[K in keyof T]: T[K]`, which gives every property the whole type instead of its own type.",
      "Forgetting that renaming keys needs the `as` clause. Without it, `[K in keyof T]: ...` can change values but never key names.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a mapped type `Nullable<T>` that turns every property of T into `T[K] | null`, keeping it required." },
      { difficulty: "Medium", prompt: "Write a mapped type `Stringify<T>` that turns every property of T into a `string`, whatever its original type." },
      { difficulty: "Hard", prompt: "Write a mapped type `EventHandlers<T>`. T maps event names to payload types. Rename each key to `on\\${Capitalize<key>}` and make each value a function that takes that payload and returns void." },
    ],
    interviewQuestions: [
      { question: "What is a mapped type?", answer: "A type that builds a new object type by looping over an existing type's keys (with `[K in keyof T]`) and applying the same transformation to each property." },
      { question: "What does `keyof T` produce?", answer: "A union of the literal names of every property on T." },
      { question: "How are built-in utility types like `Partial<T>` implemented?", answer: "As ordinary mapped types in TypeScript's standard type definitions. For example, Partial<T> is `{ [K in keyof T]?: T[K] }`." },
      { question: "What does the `as` clause inside a mapped type let you do that you can't do without it?", answer: "Rename each key with a computed expression, for example turning `title` into `getTitle` with `Capitalize` and a template literal type. Without `as`, a mapped type can only change each property's *value*; the key is copied straight from the union." },
      { question: "What do the `+` and `-` modifier prefixes mean in a mapped type, and what does no prefix default to?", answer: "`-readonly` and `-?` *remove* that modifier from every property; `+readonly` and `+?` *add* it. No sign (`readonly` or `?`) means `+`. You can only remove modifiers with an explicit `-`." },
      { question: "What makes a mapped type \"homomorphic,\" and why does it matter?", answer: "It maps directly over `[K in keyof T]` for a generic `T`. The compiler treats it as mirroring `T`: it copies `T`'s existing `readonly`/`?` modifiers (unless overridden with `+`/`-`) and keeps array/tuple shapes instead of turning them into plain objects. A mapped type over some other key union gets none of that." },
      { question: "How does a mapped type differ from `Record<K, V>`?", answer: "`Record<K, V>` is itself a mapped type, `{ [P in K]: V }`, giving every key the same value type `V`. A custom mapped type over `keyof T` can use each property's own type via `T[K]`, so properties can end up with different types." },
      { question: "How is a mapped type different from an index signature like `{ [key: string]: number }`?", answer: "An index signature is *open-ended*: any string key maps to `number`, and names aren't known ahead of time. A mapped type goes through a *specific, known* set of keys (usually `keyof T`) and creates exactly one property per key, with fixed, visible names." },
    ],
    prerequisites: ["generics", "utility-types"],
    relatedTopics: ["utility-types", "conditional-types", "generics"],
    keywords: ["mapped types", "keyof", "indexed access type", "Partial implementation", "as clause"],
  },
  {
    id: "conditional-types",
    title: "Conditional Types",
    level: "advanced",
    description:
      "A type that resolves to one of two types, chosen by a check done at compile time.",
    explanation: `
An \`if\` statement branches on a value while the program runs. Types can
branch too, but while the compiler checks your code, before anything runs.

A **conditional type** looks like a ternary, written with types:
\`T extends U ? X : Y\`. It reads: "if \`T\` is assignable to \`U\`, the
result is \`X\`; otherwise it's \`Y\`." So a type alias can give different
results for different inputs, like \`true\` or \`false\` depending on
whether the input is a string.

Combined with \`infer\`, conditional types get much more powerful. \`infer\`
lets you *extract* and name part of a type inside the \`extends\` check,
not just test it. That's how TypeScript expresses "the return type of this
function" or "the type inside this array" as a type-level computation.
    `.trim(),
    analogy:
      "A conditional type is like a sorting machine on an assembly line. Each item (a type) is tested against a gauge and sent to one of two output belts depending on whether it fits, all decided by its shape before it reaches the end of the line.",
    examples: [
      {
        title: "A basic conditional type",
        code: `type IsString<T> = T extends string ? true : false;

type A = IsString<"hello">; // true
type B = IsString<42>;      // false

// Conditional types are often used to build safer utility types:
type NonNullableCustom<T> = T extends null | undefined ? never : T;

type C = NonNullableCustom<string | null>; // string`,
        explanation:
          "`IsString<T>` checks at the type level whether `T` is assignable to `string` and resolves to the literal type `true` or `false`. `NonNullableCustom` uses the same idea to remove `null`/`undefined` from a type.",
        walkthrough: [
          { code: "type IsString<T> = T extends string ? true : false;", explanation: "If T extends (is assignable to) string, the result is true, otherwise false." },
          { code: 'type A = IsString<"hello">;', explanation: "\"hello\" is assignable to string, so A is true." },
          { code: "type B = IsString<42>;", explanation: "42 isn't assignable to string, so B is false." },
        ],
      },
      {
        title: "Extracting a type with infer",
        code: `type UnwrapPromise<T> = T extends Promise<infer U> ? U : T;

type A = UnwrapPromise<Promise<string>>; // string
type B = UnwrapPromise<number>;          // number (unchanged — not a Promise)

// TypeScript's own built-in ReturnType<T> works the same way:
type MyReturnType<T> = T extends (...args: any[]) => infer R ? R : never;

function getUser() {
  return { id: 1, name: "Ana" };
}

type User = MyReturnType<typeof getUser>; // { id: number; name: string }`,
        explanation:
          "`infer U` adds a new type variable, U, which TypeScript fills in by matching `Promise<infer U>` against the actual type. That pulls out whatever is inside the Promise. Applied to a function's return position, the same trick is how the built-in `ReturnType<T>` works.",
      },
    ],
    howItWorks: `
For \`T extends U ? X : Y\`, the compiler checks structurally, at compile
time, whether every value of \`T\` is also a valid \`U\`. If so, the result
is \`X\`; if not, \`Y\`.

With \`infer\` inside the \`extends\` clause, the compiler matches the whole
shape (like \`Promise<...>\` or a function signature) against \`T\`.
Whatever lines up with the \`infer\` placeholder is bound to the new type
variable, which you can use in the \`X\` branch.

If \`T\` is a union, the check runs against *each member separately* and
the results are combined into a union. This is a **distributive
conditional type**.
    `.trim(),
    whyItExists: `
Some type logic must branch on what kind of type it sees: getting the value
out of a Promise type, pulling a function's return type from its
signature, or filtering a union to members that match a pattern.
Conditional types (with **infer**) express that branching and extraction
directly. Without them, these transformations couldn't be written
generically.
    `.trim(),
    whenToUse: `
Use a conditional type for a reusable, generic transformation whose result
depends on the input's shape: extracting part of a wrapped type, building
utilities beyond the built-ins, or filtering a union with a structural
test.
    `.trim(),
    whenNotToUse: `
Everyday application code rarely needs them; they mostly live in library
and utility-type code. If a union, mapped type or built-in utility type
does the job, use that. Conditional types (especially with **infer**) are
much harder to read at a glance.
    `.trim(),
    commonMistakes: [
      "Expecting a conditional type to run once. When T is a union, it's checked against each member separately (distributive conditional types), which can produce a broader union than expected.",
      "Using `infer` outside an `extends` clause. It's only valid inside a conditional type's check.",
      "Using conditional types for logic that would read more clearly as a plain union or a simpler mapped type.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a conditional type `IsArray<T>` that resolves to `true` if T is an array type, and `false` otherwise." },
      { difficulty: "Medium", prompt: "Write a conditional type `ElementType<T>` that uses `infer` to extract an array type's element type (e.g. `ElementType<string[]>` is `string`)." },
      { difficulty: "Hard", prompt: "Write a conditional type `Flatten<T>` that, given `T` or `T[]`, always resolves to `T`: it removes one level of array wrapping if present and leaves non-array types unchanged." },
    ],
    interviewQuestions: [
      { question: "What is a conditional type?", answer: "A type expression `T extends U ? X : Y` that resolves to X if T is assignable to U, and to Y otherwise, evaluated at compile time." },
      { question: "What does the `infer` keyword do inside a conditional type?", answer: "It adds a new type variable that the compiler fills in by matching the pattern (like `Promise<infer U>`) against the actual type, so you can extract part of it for the result." },
      { question: "What is a distributive conditional type?", answer: "When the checked type is a union, the condition is applied to each member separately and the results are combined into a union, instead of checking the whole union once." },
      { question: "How do you deliberately prevent a conditional type from distributing over a union?", answer: "Wrap both sides of `extends` in a one-element tuple: `[T] extends [U] ? X : Y`. `[T]` is no longer a naked type parameter, so the whole union is checked against U at once." },
      { question: "How does inference differ when `infer` appears in a contravariant position (a function parameter) versus a covariant position (a return type)?", answer: "In a covariant position, candidates combine into a **union**. In a contravariant position, they combine into an **intersection**, because a parameter type that still accepts everything the wider type did must satisfy every candidate at once." },
      { question: "Why can't a simple, non-recursive conditional type like `T extends Promise<infer U> ? U : T` fully unwrap `Promise<Promise<Promise<string>>>` down to `string`?", answer: "It unwraps one layer per evaluation and returns `U` as matched, without checking it again. Full unwrapping needs recursion: `type Await<T> = T extends Promise<infer U> ? Await<U> : T;` reapplies itself until T is no longer a Promise." },
      { question: "What limit does TypeScript impose on recursive conditional types, and what happens if you exceed it?", answer: "There's a cap on recursion depth. Exceeding it gives a compile error (\"Type instantiation is excessively deep and possibly infinite\") instead of looping forever, since the compiler can't always tell deep-but-finite recursion from infinite recursion." },
      { question: "Why does `type IsNever<T> = [T] extends [never] ? true : false;` need the tuple-wrapping trick instead of `T extends never ? true : false`?", answer: "`never` is the \"empty union.\" Distributing over a naked `never` runs no branches and resolves straight to `never`. Wrapping in `[T] extends [never]` stops distribution, so the check runs and returns `true` or `false`." },
    ],
    prerequisites: ["generics", "mapped-types"],
    relatedTopics: ["mapped-types", "utility-types", "type-narrowing"],
    keywords: ["conditional types", "extends", "infer", "distributive conditional types", "ReturnType"],
  },
  {
    id: "declaration-files",
    title: "Declaration Files (.d.ts)",
    level: "advanced",
    description:
      "A file that describes the shape of existing JavaScript code, with no implementation, so TypeScript can check code that uses it.",
    explanation: `
Much of the JavaScript ecosystem (older libraries, many npm packages, your
team's old code) is plain \`.js\` with no types. Import it into a
TypeScript project and the compiler can't know the shape of its functions,
objects and exports, so everything from it is effectively \`any\`.

A **declaration file**, ending in \`.d.ts\`, describes the *shape* of that
JavaScript (each exported function's signature, each exported object's
structure) with no logic at all. It's pure type information, so the
compiler can check code using the library as if it were a typed TypeScript
module.

You'll see them in two ways:

- Many popular libraries ship their own \`.d.ts\` files.
- For libraries that don't, the community-maintained \`DefinitelyTyped\` project publishes separate \`@types/<package-name>\` packages with hand-written declarations.
    `.trim(),
    analogy:
      "A declaration file is like an appliance's spec sheet, sold separately. It lists every button, what each accepts and what it outputs, but none of the wiring. TypeScript reads the spec sheet to check you're using the appliance correctly, even though someone else built it in a different factory.",
    examples: [
      {
        title: "Describing an existing JavaScript module",
        code: `// mathUtils.js — a plain JavaScript file, no types
function double(x) {
  return x * 2;
}

module.exports = { double };`,
        explanation:
          "Ordinary untyped JavaScript. Imported into TypeScript with no declaration file, `double` is `any`, so a mistaken call like `double(\"5\")` isn't caught.",
      },
      {
        title: "A matching declaration file",
        code: `// mathUtils.d.ts — describes mathUtils.js, contains no implementation
declare function double(x: number): number;

export { double };`,
        explanation:
          "With this file next to `mathUtils.js`, TypeScript can type-check every import of `mathUtils` as if it were written in TypeScript, while the logic stays in the `.js` file.",
        walkthrough: [
          { code: "// mathUtils.d.ts", explanation: "The .d.ts extension marks a declaration-only file. TypeScript expects no runtime code in it." },
          { code: "declare function double(x: number): number;", explanation: "declare means \"trust that this function exists at runtime with exactly this signature.\" No implementation is generated or needed here." },
          { code: "export { double };", explanation: "Exports the described function, so TypeScript files importing mathUtils get full type checking." },
        ],
      },
    ],
    howItWorks: `
A \`.d.ts\` file uses \`declare\` to describe things that exist elsewhere at
runtime (functions, variables, classes, whole modules) without
implementing them.

When you import a \`.js\` file with a matching \`.d.ts\` nearby (or an
installed \`@types/<package>\` package), the compiler reads the declaration
file and checks your usage against it. The \`.d.ts\` file produces no
JavaScript; the code that runs is still the real \`.js\` file.
    `.trim(),
    whyItExists: `
Without declarations, TypeScript's checking would stop at every untyped
JavaScript dependency, and every import from it would be **any**.
Declaration files attach types to existing JavaScript without rewriting
it, so checking reaches the whole dependency graph, not just your
TypeScript code.
    `.trim(),
    whenToUse: `
Write a declaration file for a JavaScript library that has no types and no
**@types/** package. Describe just enough of its shape for your code to be
checked.

You'll also see (and sometimes read or tweak) generated declaration files
when publishing your own TypeScript library, so users get type checking
without your original source.
    `.trim(),
    whenNotToUse: `
Don't hand-write one for a library that already ships types or has a
well-maintained **@types/** package. Check first: duplicate or conflicting
declarations cause confusing errors.

Also don't write one just to silence errors in code you plan to migrate to
TypeScript. Converting the source is usually better long-term than
describing it from the outside forever.
    `.trim(),
    commonMistakes: [
      "Putting implementation logic in a `.d.ts` file. Declaration files are type-only; any code in them is not what runs.",
      "Not checking whether a library already ships types (look for a `types` or `typings` field in its `package.json`) before writing or installing a redundant declaration.",
      "Letting a hand-written `.d.ts` drift from the real JavaScript, so TypeScript confidently checks against the wrong shape.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Given `function add(a, b) { return a + b; }` in plain JavaScript, write a `.d.ts` declaration that takes two numbers and returns a number." },
      { difficulty: "Medium", prompt: "Pick (or imagine) a small npm package with no built-in types. Write out how you'd install its `@types/` package with npm, and why that gives you full type checking on import." },
      { difficulty: "Hard", prompt: "Write a declaration file for a small JavaScript module that exports an object with nested methods (e.g. `logger.info(msg)` and `logger.error(msg)`), using `declare module` or `declare namespace`." },
    ],
    interviewQuestions: [
      { question: "What is a `.d.ts` file?", answer: "A declaration file describing the types of existing JavaScript (functions, variables, classes, modules) with no implementation, so TypeScript can check code that uses it." },
      { question: "What is DefinitelyTyped, and what are `@types/` packages?", answer: "DefinitelyTyped is a community-maintained repository of declaration files for JavaScript libraries without their own types. They're published as separate `@types/<package-name>` npm packages you install alongside the library." },
      { question: "Does a `.d.ts` file produce any JavaScript when compiled?", answer: "No. It's type information only, with no runtime logic and no JavaScript output." },
      { question: "What does `declare module \"some-module\"` do, and when would you reach for it?", answer: "It's an ambient module declaration: it describes a whole module by name. Use it for a library with no `.d.ts` and no file to attach declarations to. Whatever is declared inside becomes the type of imports using that exact specifier." },
      { question: "What makes a `.d.ts` file a global (ambient) script versus a module?", answer: "A top-level `import` or `export`. With one, the file is a module: its declarations are scoped to it and must be imported. With neither, it's a global script and everything it declares is available project-wide with no import." },
      { question: "How does TypeScript find the `.d.ts` files for a third-party package that doesn't ship its own types?", answer: "From a separately installed `@types/<package-name>` package under `node_modules/@types` (e.g. `npm install --save-dev @types/lodash`). By default TypeScript includes everything under `@types` automatically, with no import needed." },
      { question: "What does the `skipLibCheck` compiler option do, and why do many projects enable it?", answer: "It skips type-checking inside all `.d.ts` files (yours and dependencies'), only reading the shapes they describe. Projects enable it because they can't fix errors in third-party declarations, and checking them on every build is slow." },
      { question: "If a `.d.ts` file's `declare function double(x: number): number;` doesn't match what the real `mathUtils.js` actually does at runtime (say it really returns a string), what will TypeScript report?", answer: "Nothing. TypeScript never looks at what `mathUtils.js` really does; it trusts the declaration. Callers are checked against the promised `number`, so the problem is silent at compile time and only appears at runtime." },
    ],
    prerequisites: ["interfaces", "functions-with-types"],
    relatedTopics: ["interfaces", "tsconfig-strict-mode"],
    keywords: ["declaration files", "d.ts", "declare", "DefinitelyTyped", "@types", "ambient types"],
  },
  {
    id: "tsconfig-strict-mode",
    title: "tsconfig & Strict Mode",
    level: "advanced",
    description:
      "The file that configures the TypeScript compiler, and the one setting that turns on its strongest safety checks.",
    explanation: `
Which files to check, which JavaScript version to output, how strict to be:
all of this lives in \`tsconfig.json\` at the root of a TypeScript project.
It tells the compiler (and your editor) which files belong to the project,
where compiled output goes, and dozens of options for how picky the type
checker is.

One option stands out: \`strict\`. \`"strict": true\` isn't one check; it
turns on a bundle of stricter settings at once. For example, every
variable's type must be known instead of silently becoming \`any\`, and you
must handle values that might be \`null\` or \`undefined\`.

Most new projects enable it from day one, because adding strictness to a
large, loose codebase later is far more painful.
    `.trim(),
    analogy:
      "tsconfig.json is the referee's rulebook: which parts of the field are in play and how strictly fouls are called. `strict: true` tells the referee \"call every foul\" instead of only the obvious ones. It catches far more, but play stops more often until everyone follows the rules.",
    examples: [
      {
        title: "A minimal tsconfig.json",
        code: `{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "strict": true,
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src/**/*"]
}`,
        explanation:
          "`target` sets the JavaScript version of the output. `module` sets the output's module system. `outDir`/`rootDir` control where compiled files go. `include` lists the project's files. `strict` turns on the full bundle of stricter checks.",
        walkthrough: [
          { code: '"target": "ES2020",', explanation: "How modern the generated JavaScript can be. Older targets are more compatible but sometimes more verbose." },
          { code: '"strict": true,', explanation: "Turns on all the strict-mode checks at once instead of one by one." },
          { code: '"include": ["src/**/*"],', explanation: "Tells the compiler exactly which files belong to the project, instead of scanning the whole filesystem." },
        ],
      },
      {
        title: "What strict mode actually catches",
        code: `// with "strict": false (or strictNullChecks off)
function getLength(text: string) {
  return text.length;
}
let input: string = null; // allowed without strict — a silent trap
getLength(input);          // crashes at runtime: "Cannot read properties of null"

// with "strict": true
let strictInput: string = null;
// Error: Type 'null' is not assignable to type 'string'.
// You are now forced to handle it explicitly:
let safeInput: string | null = null;
if (safeInput !== null) {
  getLength(safeInput); // only reachable once null has been ruled out
}`,
        explanation:
          "Without `strictNullChecks` (part of strict mode), `null` can silently pass as a `string` and crash at runtime. With strict mode, TypeScript makes you handle `null` before using the value, at compile time instead of in production.",
      },
    ],
    howItWorks: `
When the compiler (or your editor's TypeScript integration) starts, it
finds the project's \`tsconfig.json\` and reads \`compilerOptions\`: which
files to include, which JavaScript features to allow or compile away, and
which kinds of type errors to report.

\`"strict": true\` is shorthand for a list of individual flags, including:

- \`noImplicitAny\`: errors when the compiler can't infer a type, instead of quietly using \`any\`.
- \`strictNullChecks\`: treats \`null\` and \`undefined\` as separate types, not assignable to everything.
- Several others (see the diagram).

You can still set each flag individually for strictness in some areas but
not others, but \`strict\` is the usual all-at-once starting point.
    `.trim(),
    diagram: `
tsconfig.json
     ↓
compilerOptions read by tsc / editor
     ↓
strict: true expands into:
  - noImplicitAny
  - strictNullChecks
  - strictFunctionTypes
  - strictBindCallApply
  - strictPropertyInitialization
  - noImplicitThis
  - alwaysStrict
  - useUnknownInCatchVariables
     ↓
every one of those checks applied while compiling
    `.trim(),
    whyItExists: `
Without a shared config, each developer and editor could apply different
rules about what counts as an error, so the project's guarantees would vary
by machine. **tsconfig.json** sets those rules once for the whole project.

**strict** exists because TypeScript's strictness flags were added
gradually, off by default for backward compatibility. Bundling them under
one flag gives new projects an easy, well-tested way to get the full
intended safety without finding and enabling each flag.
    `.trim(),
    whenToUse: `
Turn on **"strict": true** for almost every new project. It pays for
itself many times over by catching real bugs (like unhandled **null**
values) at compile time. Adjust individual **compilerOptions** (like
**target** for the environments you support, or **paths** for import
aliases) when a project needs it.
    `.trim(),
    whenNotToUse: `
Turning on **strict** all at once in a large, loosely typed codebase can
surface a flood of existing errors. There it's often more practical to
enable the individual strict flags one at a time, fixing each category of
error before the next.
    `.trim(),
    commonMistakes: [
      "Thinking `strict: true` is one check. It's a bundle of flags (`noImplicitAny`, `strictNullChecks` and others), each catching a different kind of mistake.",
      "Starting a new project with `strict` off \"for now.\" Adding strictness to loosely written code later is far more work than starting strict.",
      "Not realizing the editor's TypeScript server may need a restart after `tsconfig.json` changes, then wondering why new errors don't appear.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a minimal `tsconfig.json` for a new project targeting ES2020, with `strict` enabled and source files under `src/`." },
      { difficulty: "Medium", prompt: "Write a function that assigns `null` to a `string`-typed variable. Explain the error you get once `strictNullChecks` (part of `strict`) is on, and how to fix it properly." },
      { difficulty: "Hard", prompt: "List three flags that `strict: true` turns on. For each, write a short example of a mistake it catches that non-strict TypeScript allows." },
    ],
    interviewQuestions: [
      { question: "What is `tsconfig.json` for?", answer: "It's the config file at a project's root that controls the TypeScript compiler: which files to include, which JavaScript version to output, and which type-checking rules to enforce." },
      { question: "What does `\"strict\": true` actually do?", answer: "It's shorthand that turns on a bundle of stricter compiler flags at once, including noImplicitAny and strictNullChecks. It isn't a single check itself." },
      { question: "What does `strictNullChecks` specifically catch?", answer: "It stops `null` and `undefined` from being assignable to every other type, so you must handle a possibly missing value before using it." },
      { question: "What does `noImplicitAny` specifically do, separate from `strictNullChecks`?", answer: "It errors when the compiler can't infer a type (an untyped function parameter, for instance) and would otherwise fall back to `any`. It makes every value have a known type; how `null`/`undefined` are treated is `strictNullChecks`'s job." },
      { question: "A large, several-year-old codebase currently has `strict: false`. What's the recommended migration approach, rather than flipping `strict: true` directly?", answer: "Enable the flags one at a time, often `noImplicitAny` first, then `strictNullChecks`, fixing each flag's errors before the next. That avoids facing every category of error across the codebase at once." },
      { question: "What does `noUncheckedIndexedAccess` do, and why isn't it part of the default `strict` bundle?", answer: "It adds `| undefined` to the result of indexing through a string/number index signature, since the key might not exist at runtime. It's left out of `strict` mainly because it's very noisy on existing code that assumes every key is present." },
      { question: "What's the difference between `target` and `lib` in `compilerOptions`?", answer: "`target` sets the JavaScript syntax version the compiler emits. `lib` sets which built-in type declarations are available (whether `Promise`, newer `Array` methods or DOM types like `document` are known). They're often set together, but changing one doesn't change the other." },
      { question: "What does `esModuleInterop` do, and what problem does it fix?", answer: "It changes how default imports from CommonJS modules work, so `import foo from \"some-cjs-package\"` works even without a real ES-module default export. Without it, you often need the awkward `import * as foo from \"...\"` for a module using `module.exports = ...`." },
    ],
    prerequisites: ["declaration-files", "union-intersection-types"],
    relatedTopics: ["declaration-files", "type-narrowing"],
    keywords: ["tsconfig", "strict mode", "noImplicitAny", "strictNullChecks", "compiler options"],
  },
];
