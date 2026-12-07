import type { Topic } from "../../types/content";

export const phase5Topics: Topic[] = [
  {
    "id": "solid-principles",
    "title": "SOLID principles",
    "level": "beginner",
    "description": "Phase 5 (Software architecture): five guidelines for writing classes and modules that are easy to change, and when to stop applying them.",
    "explanation": "**SOLID** is five design guidelines for code that has to survive change. They are not laws and not a checklist to maximise. They are heuristics, each one a way to spot code that will hurt when a requirement moves. The underlying goal is simple: **a small change in requirements should cause a small change in code**. A forward deployed engineer lives this daily, because every customer's system and wishes differ, and the code you leave behind is edited by people who were not in the room.\n\nEach letter, with the question it answers:\n\n- **S, Single responsibility**: a module should have **one reason to change**, meaning one actor or concern whose decisions drive edits. 'Calculates tax' and 'writes the PDF' change for different reasons (the tax office vs. the design team), so keep them apart. It does not mean 'does one tiny thing'.\n- **O, Open/closed**: you should be able to add a new behaviour by **adding code**, not by editing code that already works and is tested. Usually done by pushing the varying part behind a function or interface (a table of rules, a strategy).\n- **L, Liskov substitution**: anything that claims to be a subtype must be usable **wherever the parent is expected, without the caller noticing**. If a subclass throws on a method the parent supports, or weakens a guarantee, it breaks callers.\n- **I, Interface segregation**: clients should not depend on methods they do not use. Give each consumer a small, role-shaped interface (a reader, a writer) rather than one fat interface.\n- **D, Dependency inversion**: business rules depend on abstractions you own, and details (a database, an SMTP library) plug in from outside. See the dependency-inversion topic.\n\n**The mental model: find the axis of change.** Before applying any letter, ask 'what is likely to vary, and how often?'. Discount rules change monthly, so isolate them. The rounding rule for cents has not changed in a decade, so leave it inline. SOLID is a tool for cutting code along the lines where change actually arrives. Cutting along imagined lines gives you indirection with no payoff.\n\n**How the letters reinforce each other.** Single responsibility gives you small units. Open/closed says vary behaviour by plugging units in. Liskov guarantees the plugged-in unit really is substitutable. Interface segregation keeps the plug small so many things can fit it. Dependency inversion decides who owns the plug shape. Violate one and the others usually bend: a fat interface forces subclasses to stub methods with 'throw not supported', which is a Liskov violation.\n\n**Details a senior knows.** Liskov is about **behaviour**, not just method signatures: a subtype must accept at least what the parent accepts (no stricter preconditions) and promise at least what the parent promises (no weaker postconditions). The classic square-extends-rectangle bug exists because `setWidth` on a square silently changes height. In languages without classes, the same ideas apply to functions and modules: open/closed is a lookup table or a callback, interface segregation is a function that takes only the two fields it needs.\n\n**What actually goes wrong in production** (usually from over-applying SOLID, or ignoring it in the one place it mattered):\n1. **Premature abstraction.** A `PaymentStrategyFactoryProvider` with one implementation. Fix: wait for the second real case (the 'rule of three'), then extract; deleting a wrong abstraction costs more than duplicating twice.\n2. **The 'not supported' subclass.** A `ReadOnlyStore extends Store` throws on `save`, and a batch import crashes at row 40,000 in the customer's environment. Fix: model roles separately (reader vs writer) so the type system or the signature says what is possible.\n3. **A switch on type edited in five places.** A new customer tier needs changes in pricing, emails, reports; one place is missed and invoices are wrong. Fix: one table or strategy owns the variation, and a test iterates every entry.\n4. **God class by accident.** `OrderService` grows one method per request until every change risks every feature. Fix: split by reason to change when a second concern appears, not before.\n5. **Over-splitting.** Ten files to read one rule, and nobody can trace the flow. Fix: split only where a seam helps testing or change; keep related code close together.\n\n**Trade-offs to state out loud.** Every abstraction costs reading time and indirection. SOLID pays off in code that is changed often and by many people (rule engines, integrations, plugin points) and wastes effort in scripts, one-off migrations and stable utility code. Prefer the simplest design that passes the tests today and has an obvious seam where the next change will land.",
    "analogy": "SOLID is like designing a power strip. One socket shape (small interface), any appliance that fits works the same (Liskov), you add appliances without rewiring the wall (open/closed), and each cable does one job (single responsibility). Over-engineering is installing a hundred sockets in a room that only ever has a lamp.",
    "examples": [
      {
        "title": "Open/closed: from an edited switch to a rule table (runnable, Node)",
        "code": "const assert = require(\"node:assert\");\n\nfunction priceBefore(customerType, amount) {\n  switch (customerType) {\n    case \"regular\": return amount;\n    case \"member\": return amount * 0.9;\n    case \"staff\": return amount * 0.5;\n    default: throw new Error(\"unknown customer type: \" + customerType);\n  }\n}\n\nconst discountRules = {\n  regular: (amount) => amount,\n  member: (amount) => amount * 0.9,\n  staff: (amount) => amount * 0.5,\n};\n\nfunction priceAfter(customerType, amount) {\n  const rule = discountRules[customerType];\n  if (!rule) throw new Error(\"unknown customer type: \" + customerType);\n  return rule(amount);\n}\n\nfor (const type of Object.keys(discountRules)) {\n  assert.strictEqual(priceAfter(type, 200), priceBefore(type, 200));\n}\n\ndiscountRules.partner = (amount) => amount * 0.8;\nassert.strictEqual(priceAfter(\"partner\", 100), 80);\nassert.throws(() => priceAfter(\"alien\", 1), /unknown customer type/);\nconsole.log(\"same results as before; partner added without editing priceAfter\");",
        "explanation": "The first function must be edited for every new customer type. The second is closed for modification: a new type is one new table entry. The loop proves the refactor kept behaviour, and the last assert shows bad input still fails loudly instead of returning a wrong price.",
        "walkthrough": [
          {
            "code": "switch (customerType) { case \"member\": return amount * 0.9; ... }",
            "explanation": "Every new tier means editing this working, tested function. The risk of breaking 'regular' while adding 'partner' is real."
          },
          {
            "code": "const discountRules = { member: (amount) => amount * 0.9, ... };",
            "explanation": "The part that varies (the rule) is pulled into data. Each rule is a small function with one reason to change."
          },
          {
            "code": "const rule = discountRules[customerType];\nif (!rule) throw new Error(...);",
            "explanation": "The unknown-type case is still handled at the edge. Removing the switch must not remove this validation."
          },
          {
            "code": "assert.strictEqual(priceAfter(type, 200), priceBefore(type, 200));",
            "explanation": "Run old and new side by side on the same inputs. This is how you refactor safely."
          },
          {
            "code": "discountRules.partner = (amount) => amount * 0.8;",
            "explanation": "A new behaviour arrives by adding code. priceAfter is untouched, which is the whole point of open/closed."
          }
        ]
      },
      {
        "title": "Liskov and interface segregation: a subclass that breaks callers (runnable, Node)",
        "code": "const assert = require(\"node:assert\");\n\nclass Store {\n  constructor() { this.items = new Map(); }\n  get(id) { return this.items.get(id); }\n  save(id, value) { this.items.set(id, value); }\n}\nclass ReadOnlyStore extends Store {\n  save() { throw new Error(\"read-only\"); }\n}\nfunction loadAll(store, rows) {\n  for (const [id, value] of rows) store.save(id, value);\n}\nassert.throws(() => loadAll(new ReadOnlyStore(), [[\"a\", 1]]), /read-only/);\n\nconst makeReader = (items) => ({ get: (id) => items.get(id) });\nconst makeWriter = (items) => ({ ...makeReader(items), save: (id, value) => items.set(id, value) });\nfunction loadRows(writer, rows) {\n  for (const [id, value] of rows) writer.save(id, value);\n}\nfunction lookup(reader, ids) {\n  return ids.map((id) => reader.get(id));\n}\n\nconst data = new Map();\nloadRows(makeWriter(data), [[\"a\", 1], [\"b\", 2]]);\nassert.deepStrictEqual(lookup(makeReader(data), [\"a\", \"b\"]), [1, 2]);\nassert.strictEqual(typeof makeReader(data).save, \"undefined\");\nconsole.log(\"read-only consumers cannot even call save\");",
        "explanation": "The first half is a failure case: ReadOnlyStore looks like a Store but breaks loadAll at run time, the classic Liskov violation. The fix is to stop pretending: a reader and a writer are different roles, each function asks for exactly the role it needs, and a read-only consumer cannot call save at all. Misuse becomes a design-time problem, not a 3am one."
      },
      {
        "title": "Single responsibility: separate what changes for different reasons (runnable, Node)",
        "code": "const assert = require(\"node:assert\");\n\nfunction summarize(orders) {\n  const total = orders.reduce((sum, order) => sum + order.amount, 0);\n  return { count: orders.length, total };\n}\nfunction formatText(summary) {\n  return summary.count + \" orders, total \" + summary.total.toFixed(2);\n}\nfunction formatCsv(summary) {\n  return [\"count,total\", summary.count + \",\" + summary.total.toFixed(2)];\n}\n\nconst orders = [{ amount: 10.5 }, { amount: 4.5 }];\nconst summary = summarize(orders);\n\nassert.deepStrictEqual(summary, { count: 2, total: 15 });\nassert.strictEqual(formatText(summary), \"2 orders, total 15.00\");\nassert.deepStrictEqual(formatCsv(summary), [\"count,total\", \"2,15.00\"]);\nassert.deepStrictEqual(summarize([]), { count: 0, total: 0 });\nconsole.log(formatText(summary));",
        "explanation": "Computing numbers changes when business rules change; formatting changes when a customer wants CSV instead of text. Splitting them means a new report format never risks the arithmetic, and summarize can be tested with no output concerns. The empty-list assert covers the edge case that tends to be forgotten."
      }
    ],
    "howItWorks": "In practice you apply SOLID as a review loop, not a design phase:\n\n1. **Write the simplest thing that passes the tests.** Do not pre-abstract.\n2. **Notice friction.** A function edited for every new customer, a test that needs five mocks, a subclass with a 'not supported' method, a parameter that is only used by one caller.\n3. **Name the force.** Which of the five is it? Many edits in one place for different reasons is S. Editing to add a case is O. A subtype surprising callers is L. A caller importing a fat interface for one method is I. A rule that cannot run without a real database is D.\n4. **Apply the smallest fix**: extract a function, replace a switch with a table, split an interface, pass a dependency in.\n5. **Lock behaviour with a test before and after.**\n\nThe tools are ordinary: functions, tables of functions, small interfaces, parameters. Classes are optional. In TypeScript an interface that lists only the methods a consumer calls is interface segregation; passing a function argument is dependency inversion in its lightest form.",
    "diagram": "  smell                         principle         typical fix\n  -----                         ---------         -----------\n  one file, many reasons        Single resp.      split by actor\n  to edit it\n  switch edited per feature     Open/closed       table / strategy\n  subclass throws 'n/a'         Liskov            separate roles\n  fat interface, stubs          Interface segr.   small interfaces\n  logic builds its own DB       Dep. inversion    inject the port\n\n  Rule of thumb:\n    1st case  -> write it inline\n    2nd case  -> tolerate duplication\n    3rd case  -> extract the seam",
    "whyItExists": "Software spends most of its life being changed, not written. Code that mixes concerns, hard-codes variations and forces every consumer to know everything makes each change expensive and risky. SOLID emerged from decades of object-oriented projects as a vocabulary for the specific shapes of that pain, so a team can say 'this violates Liskov' instead of 'this feels wrong'.\n\nFor a forward deployed engineer the payoff is concrete: customer-specific behaviour (their tax rules, their ERP quirks) should plug into your code at defined seams, not fork the whole codebase.",
    "whenToUse": "Apply it where change is frequent or predictable: pricing and eligibility rules, per-customer integrations, report formats, notification channels, anything with a growing list of cases. Use it in code reviews as a shared vocabulary, and when a test is hard to write, which is often a symptom of a violated principle.\n\nThe alternative to anticipating change is refactoring when it arrives. Both work; SOLID is mostly about making the refactor small.",
    "whenNotToUse": "Do not apply it to throwaway scripts, one-off data migrations, prototypes you will delete, or stable code that has not changed in a year. Skip extra layers when there is exactly one implementation and no test that needs a second. The alternative is plain, direct code: a 30-line function you can read top to bottom beats five classes and two interfaces. Abstraction is a loan; only borrow when the change is likely to come due.",
    "commonMistakes": [
      "Treating the principles as rules to maximise, creating interfaces and factories with a single implementation and no seam that earns its keep.",
      "Reading 'single responsibility' as 'one method per class'; it means one reason to change (one actor), not one tiny function.",
      "Using inheritance for code reuse, then overriding methods to throw 'not supported', which breaks Liskov and callers at run time.",
      "Checking only method signatures for substitutability and ignoring behaviour: stricter inputs or weaker guarantees in a subtype still break callers.",
      "Adding an extension point for a change nobody has asked for, guessing the wrong axis of change, and paying for the indirection forever.",
      "Splitting a class and then having the pieces share hidden state through globals, so changes still ripple everywhere.",
      "Refactoring toward SOLID with no tests first, so behaviour changes unnoticed."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take the five letters and, for each, write one sentence of your own plus one smell in real code that tells you it is being violated. Then classify this snippet: a `Bird` class with `fly()`, and `Penguin extends Bird` where `fly()` throws. Which letter is broken and why?"
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a function `shippingCost(country, weight)` using a growing if/else chain, add tests, then refactor it to a rule table. Prove with a loop of inputs that old and new produce identical results, then add a new country by only adding data."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a notification module that sends order updates by email, SMS and webhook for different customers. Design it so a fourth channel is one new file plus one registration line. List which SOLID letters you used and where you deliberately did not abstract."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: write a `ReadOnlyStore` subclass of a writable store and run a batch import against it. Then add a unit test that fails for the Liskov violation, fix it with separate reader and writer roles, and show the test now passes. Add an 'abstraction too early' counterexample and explain why you would delete it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page design note for your team, titled 'Where we apply SOLID and where we do not'. It must contain: three places in your codebase where change is frequent (apply), three where it is not (do not), the rule of three you will follow, and a review checklist of five smells with the fix for each."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Explain the Single Responsibility Principle without saying 'one thing'.",
        "answer": "A module should have one reason to change, meaning one stakeholder or concern whose decisions drive its edits. A class that both calculates tax and writes the PDF changes when the tax office changes rules and when the designer changes layout, so those belong apart. It is about the cause of change, not method count."
      },
      {
        "question": "What does the Liskov Substitution Principle require beyond matching method signatures?",
        "answer": "Behavioural compatibility: a subtype must accept everything the parent accepts and keep every guarantee the parent made, with no stricter preconditions and no weaker postconditions. A subclass whose save throws 'not supported' type-checks but breaks any caller that relied on save working. The fix is usually to model roles separately or use composition instead of inheritance."
      },
      {
        "question": "How is the open/closed principle achieved in a language without classes, like plain JavaScript?",
        "answer": "By making the varying part data or a function argument: a table of rule functions, a callback, a registry of handlers. Adding behaviour is adding an entry, and the core function is not edited. The principle is about where change lands, not about inheritance."
      },
      {
        "question": "A teammate wants an interface, a factory and an abstract base class for the single payment provider we use. What do you say?",
        "answer": "I would ask what second case or test it serves today. With one provider and no seam that helps testing, the abstraction is speculative cost. I would suggest a plain function behind a small module boundary, and extract the interface when a second provider or a need for a fake actually shows up. Deleting a wrong abstraction is harder than adding the right one later."
      },
      {
        "question": "Which SOLID principle do you think is most often misapplied, and how?",
        "answer": "Single responsibility, because 'one thing' gets read as 'tiny', producing dozens of one-method classes and no cohesion. A responsibility is one reason to change. Over-splitting makes flows hard to trace and tests brittle; I split when a second reason to change appears."
      },
      {
        "question": "You inherit a 600-line service where every new feature edits the same switch statement. What is your plan?",
        "answer": "First write characterization tests that pin current behaviour across the existing cases. Then extract each branch into a small function in a table keyed by the case, run the old and new paths against the same inputs, and delete the switch once equal. Finally add a test that iterates the table so a new case without coverage is noticed. I would do it in small commits, not one rewrite."
      },
      {
        "question": "How do interface segregation and testing relate?",
        "answer": "If a function needs only a `get`, accepting a one-method reader means a test can pass a tiny fake instead of a full database stub. Fat interfaces force big mocks and make tests brittle. A hard-to-fake dependency is often a sign the interface is too wide."
      },
      {
        "question": "As a forward deployed engineer, how would SOLID shape the code you leave at a customer site?",
        "answer": "I would put customer-specific behaviour (mapping rules, tax logic, field names) behind clearly named seams like config tables or adapters, so their team changes data or one small module rather than core flow. I would keep the core simple and documented, and avoid clever abstractions the customer's engineers cannot follow. Handover quality matters more than purity."
      }
    ],
    "relatedTopics": [
      "dependency-inversion",
      "clean-code-and-refactoring",
      "design-patterns",
      "clean-architecture"
    ],
    "keywords": [
      "SOLID",
      "single responsibility",
      "open closed",
      "Liskov substitution",
      "interface segregation",
      "design principles"
    ]
  },
  {
    "id": "clean-code-and-refactoring",
    "title": "Clean code and refactoring",
    "level": "beginner",
    "description": "Phase 5 (Software architecture): write code others can read, and improve it safely, in small tested steps, without changing what it does.",
    "explanation": "**Clean code** is code a teammate can read, trust and change without calling you. It is judged by the next reader, not the author. **Refactoring** is changing the **internal structure** of code **without changing its observable behaviour**. The two meet in one habit: you improve code in small steps, and after every step the tests still pass. If behaviour changes, it is not a refactor; it is a feature or a bug fix and should be a separate commit.\n\nWhy it matters more for a forward deployed engineer: you ship fast into messy customer environments, then hand the system over. Your code will be read by people with no context, often under pressure, often months later. Readability is part of the deliverable.\n\n**What 'clean' means in practice:**\n- **Names say intent.** `daysUntilExpiry` beats `d`; `isEligibleForRefund(order)` beats `check(order)`. A good name removes the need for a comment. Avoid abbreviations and avoid names that lie (a `getUser` that also creates one).\n- **Small, focused functions** that work at one level of abstraction: a function either orchestrates steps or does detail, not both.\n- **Few parameters and no flag arguments.** `render(true)` is unreadable; two named functions are better. Group related values into an object.\n- **Guard clauses over nesting.** Return early on bad or special cases so the main path reads straight down.\n- **No magic numbers.** `0.9` becomes `PRIME_DISCOUNT_RATE`; the value is named once.\n- **No duplication of knowledge** (not just text). Two copies of a business rule will drift apart.\n- **Consistent error handling**: fail loudly at the edge, never swallow errors silently.\n- **Comments explain why**, not what: a constraint, a customer quirk, a trade-off. Code explains what.\n\n**The refactoring loop.** Refactoring is only safe with a safety net:\n1. **Pin behaviour with tests.** If none exist, write **characterization tests**: run the code on real or representative inputs and assert whatever it does today, even if the result looks odd. These are not claims that it is right; they detect change.\n2. **Make one small change** (rename, extract function, inline variable, replace conditional with guard clause, move code).\n3. **Run the tests.** Green: commit. Red: undo and try a smaller step.\n4. **Repeat.** Many tiny green steps beat one big rewrite, because a failure points at the last step only.\n\n**Common refactorings and when each helps.** Rename (the cheapest and most valuable). Extract function (a block needs a name or is reused). Inline (a helper adds indirection and no meaning). Replace nested conditionals with guard clauses. Introduce a parameter object (the same three arguments travel together). Replace magic numbers with named constants. Move function to where its data lives. For larger changes use **parallel change**: add the new path next to the old, switch callers one by one, delete the old.\n\n**What actually goes wrong in production:**\n1. **The refactor that changed behaviour.** Removing a defensive copy makes a function mutate its caller's array; a downstream report shows wrong order. Fix: characterization tests that assert inputs are not mutated, and review for aliasing, ordering, floating-point and null/NaN differences.\n2. **The giant 'cleanup' PR.** Two thousand lines of renames and moves mixed with a bug fix; reviewers skim, a regression ships, and `git blame` is destroyed. Fix: separate pure refactor commits from behaviour changes, keep each reviewable in minutes.\n3. **Refactoring untested code under a deadline.** A confident rewrite of a billing function silently changes rounding. Fix: write characterization tests first, or leave it alone and wrap it.\n4. **Clean-code dogma.** Functions split into three-line pieces with vague names such as `handleStuff2`, making flow harder to follow. Fix: optimise for the reader's understanding, not for a line count.\n5. **Wrong abstraction from premature dedup.** Two similar functions merged into one with five boolean flags, then every change breaks one caller. Fix: duplicate until the commonality is clear; undo a merge when flags pile up.\n\n**Trade-offs.** Refactoring has a cost now and a payoff later. Refactor code you are about to change (the 'boy scout' rule: leave it a little cleaner) instead of code that works and never moves. Do not refactor right before a release without tests, and do not mix refactoring into a customer hotfix. Agree on team style (a formatter and linter) so reviews discuss design, not spacing.",
    "analogy": "Refactoring is tidying a workshop while keeping every tool usable: you move one shelf, check you can still find the hammer, then move the next. Clean code is a workshop where a new colleague finds what they need on day one. A big rewrite is emptying the whole workshop on the floor and hoping it all fits back.",
    "examples": [
      {
        "title": "Refactor with a safety net: nested ifs to guard clauses and named constants (runnable, Node)",
        "code": "const assert = require(\"node:assert\");\n\nfunction calc(w, d, p) {\n  let r;\n  if (w > 0) {\n    if (d == \"intl\") { r = 20 + w * 4; }\n    else { if (w > 10) { r = 5 + w * 1.5; } else { r = 5 + w * 2; } }\n    if (p) r = r * 0.9;\n  } else { r = 0; }\n  return r;\n}\n\nconst INTL_FLAT_FEE = 20;\nconst INTL_RATE_PER_KG = 4;\nconst HEAVY_THRESHOLD_KG = 10;\nconst PRIME_MULTIPLIER = 0.9;\n\nfunction domesticCost(weightKg) {\n  const ratePerKg = weightKg > HEAVY_THRESHOLD_KG ? 1.5 : 2;\n  return 5 + weightKg * ratePerKg;\n}\n\nfunction shippingCost(weightKg, destination, isPrime) {\n  if (weightKg <= 0) return 0;\n  const cost = destination === \"intl\" ? INTL_FLAT_FEE + weightKg * INTL_RATE_PER_KG : domesticCost(weightKg);\n  return isPrime ? cost * PRIME_MULTIPLIER : cost;\n}\n\nfor (const w of [-1, 0, 0.5, 5, 10, 10.5, 40]) {\n  for (const d of [\"intl\", \"domestic\", \"other\"]) {\n    for (const p of [true, false]) {\n      assert.strictEqual(shippingCost(w, d, p), calc(w, d, p));\n    }\n  }\n}\nconsole.log(\"refactor kept behaviour on\", 7 * 3 * 2, \"inputs\");",
        "explanation": "The grid of inputs is a characterization test: it compares the old function (the oracle) with the new one on boundaries (zero, negative, exactly 10, just over 10). Note one hidden difference the grid does not cover: calc returns 0 for NaN weight (the comparison w > 0 is false) while shippingCost returns NaN. Whether that matters is a decision to make deliberately, which is exactly why you list edge cases before refactoring.",
        "walkthrough": [
          {
            "code": "function calc(w, d, p) { let r; if (w > 0) { ... } }",
            "explanation": "Single-letter names, three levels of nesting, magic numbers and a mutable result variable. It works, but nobody can change it with confidence."
          },
          {
            "code": "const HEAVY_THRESHOLD_KG = 10;",
            "explanation": "Name each magic number once. The unit in the name removes a whole class of mistakes."
          },
          {
            "code": "if (weightKg <= 0) return 0;",
            "explanation": "A guard clause handles the special case first, so the rest reads straight down with no else-nesting."
          },
          {
            "code": "function domesticCost(weightKg) { ... }",
            "explanation": "Extract the domestic branch into a named function so shippingCost orchestrates and domesticCost does detail."
          },
          {
            "code": "assert.strictEqual(shippingCost(w, d, p), calc(w, d, p));",
            "explanation": "Run old and new on boundary inputs after the change. Keep the old function until the grid passes, then delete it."
          }
        ]
      },
      {
        "title": "A harmless-looking cleanup that breaks callers, caught by a test (runnable, Node)",
        "code": "const assert = require(\"node:assert\");\n\nfunction latestFirstLegacy(events) {\n  return events.slice().sort((a, b) => b.at - a.at);\n}\n\nfunction latestFirstCleaned(events) {\n  return events.sort((a, b) => b.at - a.at);\n}\n\nfunction latestFirst(events) {\n  return [...events].sort((a, b) => b.at - a.at);\n}\n\nfunction mutatesInput(fn) {\n  const events = [{ at: 1 }, { at: 3 }, { at: 2 }];\n  const before = JSON.stringify(events);\n  const result = fn(events);\n  assert.deepStrictEqual(result.map((e) => e.at), [3, 2, 1]);\n  return JSON.stringify(events) !== before;\n}\n\nassert.strictEqual(mutatesInput(latestFirstLegacy), false);\nassert.strictEqual(mutatesInput(latestFirstCleaned), true);\nassert.strictEqual(mutatesInput(latestFirst), false);\nconsole.log(\"cleaned version mutates its input; the fixed version does not\");",
        "explanation": "Someone 'simplifies' by dropping the slice call. The output is identical, so a naive test passes, but the caller's own array is now reordered, which corrupts anything else reading it (a timeline, an audit log). The fix is a characterization test that also asserts what must NOT happen: input unchanged. Refactoring bugs are usually side effects, ordering, or edge values, not the main result."
      },
      {
        "title": "A reusable old-vs-new comparison harness (runnable, Node)",
        "code": "const assert = require(\"node:assert\");\n\nfunction compareImplementations(oldFn, newFn, inputs) {\n  const mismatches = [];\n  for (const input of inputs) {\n    let expected, actual;\n    try { expected = { value: oldFn(...input) }; } catch (err) { expected = { error: err.message }; }\n    try { actual = { value: newFn(...input) }; } catch (err) { actual = { error: err.message }; }\n    if (JSON.stringify(expected) !== JSON.stringify(actual)) {\n      mismatches.push({ input, expected, actual });\n    }\n  }\n  return mismatches;\n}\n\nconst parseOld = (text) => {\n  if (text === \"\") throw new Error(\"empty\");\n  return Number(text.trim());\n};\nconst parseNew = (text) => {\n  if (!text) throw new Error(\"empty\");\n  return Number(text.trim());\n};\n\nconst inputs = [[\"42\"], [\" 7 \"], [\"\"], [\"abc\"], [undefined]];\nconst mismatches = compareImplementations(parseOld, parseNew, inputs);\n\nassert.strictEqual(mismatches.length, 1);\nassert.deepStrictEqual(mismatches[0].input, [undefined]);\nconsole.log(\"found the difference:\", JSON.stringify(mismatches[0]));",
        "explanation": "This is the golden-master idea in a few lines: feed many inputs to the old and new code and report where they differ, including thrown errors. Here the 'simplification' of the empty check changed behaviour for undefined (old code crashed with a TypeError message, new code reports 'empty'). Decide per difference whether it is an improvement to ship separately or a regression to undo."
      }
    ],
    "howItWorks": "A safe refactor is a repeated cycle of **pin, change, verify, commit**. The pin is a test that fails if observable behaviour changes. For legacy code with no tests that means characterization tests built from real inputs (often production samples with sensitive data removed). The change is one mechanical move small enough to explain in a sentence. Verify means tests, type check and linter pass. Commit means a tiny, revertable unit with a message like 'refactor: extract domesticCost'.\n\nTooling helps: IDE rename and extract-function refactorings are behaviour-preserving by construction, the type checker catches signature mistakes, and a formatter removes style debate. Branch-by-abstraction and **parallel change** (expand, migrate callers, contract) let you replace a large piece while the system keeps shipping.\n\nKnow your smells: long function, long parameter list, duplicated knowledge, deep nesting, boolean flag arguments, comments that restate code, data clumps (three values always passed together), shotgun surgery (one change touches ten files). Each smell has a standard refactoring, so you are not improvising.",
    "diagram": "   legacy code, no tests\n          |\n          v\n   [1] write characterization tests  <-- pin today's behaviour\n          |\n          v\n   +-->[2] one small change (rename / extract / guard clause)\n   |      |\n   |      v\n   |   [3] run tests + types + lint\n   |      |\n   |   green? --no--> undo, take a smaller step\n   |      |yes\n   |      v\n   |   [4] commit (refactor only, no behaviour change)\n   |      |\n   +------+   repeat until the smell is gone\n\n   Features and bug fixes go in separate commits.",
    "whyItExists": "Code is read far more often than it is written, and requirements keep changing. Without continuous small cleanups, every change takes longer and breaks more, until teams are afraid to touch the code and start proposing rewrites. Refactoring is the discipline that keeps the cost of change flat.\n\nClean code conventions exist because the expensive part of software is human understanding. Readable code lowers onboarding time, review time and the odds of a misread requirement turning into a bug at a customer site.",
    "whenToUse": "Refactor when you are about to change an area (make the change easy, then make the easy change), when a code review finds a smell, when a test is hard to write, or when you keep re-learning how a function works. Keep it in the same working session as the feature, but in its own commit. Use clean-code habits (naming, guard clauses, small functions) always; they cost almost nothing when writing.",
    "whenNotToUse": "Do not refactor code that works, is stable, and no one needs to touch, because risk without payoff is waste. Avoid it right before a release, during a production incident, or with no tests and no time to write them. Do not start a rewrite instead: rewrites lose hidden behaviour that the old code learned the hard way. For truly disposable scripts, readable-enough is enough.",
    "commonMistakes": [
      "Refactoring without tests, then claiming 'it is the same' because the happy path still works.",
      "Mixing a refactor and a behaviour change in one commit or PR, so reviewers cannot tell which lines matter.",
      "Chasing tiny functions and getting a dozen vague helpers (`process2`, `handleData`) that make the flow harder to follow.",
      "Merging two similar functions into one with boolean flags, creating a wrong abstraction that is harder to change than the duplication was.",
      "Writing comments that restate the code (`// add one to i`) while the real constraint (why this customer's file uses a different date format) goes undocumented.",
      "Renaming across a public API or database field without a migration, breaking other teams or stored data.",
      "Treating clean code as personal taste and arguing about style instead of adopting a formatter and linter."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Without running code, list five smells in this signature and body: `function p(d, f, t, x) { if (f) { if (t) { return d * 0.07; } } return x; }`. For each, name the fix (rename, guard clause, named constant, remove flag, and so on)."
      },
      {
        "difficulty": "Medium",
        "prompt": "Take any 30-50 line function from your own code. Write a grid test that compares old and new on boundary inputs, then refactor in at least four small steps, running the grid after each. Report which refactorings you used."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: clean up a legacy CSV-to-JSON import script (pick one from a past job or write a messy 80-line one). Add characterization tests from three sample files, then refactor into parse, validate and transform steps. Keep a log of one-line commit messages."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: write a function that sorts or mutates its input, 'clean it up' so it still returns the same result but now mutates the caller's data, and show a test that catches it. Add three more subtle refactor bugs (floating point order, NaN or undefined handling, key ordering) and tests for each."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page refactoring policy for your team. It must contain: when to refactor and when to leave code alone, the pin-change-verify-commit loop, the rule that refactor and behaviour changes are separate commits, how to get characterization tests for legacy code, a PR checklist, and a rollback plan."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is refactoring, and how is it different from rewriting?",
        "answer": "Refactoring restructures code in small steps while keeping observable behaviour identical, verified by tests after each step. A rewrite throws code away and rebuilds it, which risks losing behaviour the old code handled. Refactoring is incremental, always shippable and easy to revert."
      },
      {
        "question": "How do you refactor code that has no tests?",
        "answer": "I first write characterization tests: run the code on representative or real inputs and assert its current output, including odd results and errors. They pin behaviour so any change is visible. If the code is too tangled to test, I make the minimal safe edits (such as extracting a seam) first and test through that."
      },
      {
        "question": "Give examples of behaviour that refactors accidentally change.",
        "answer": "Mutating the caller's input after removing a copy, changing evaluation or sort order, floating-point operation order, different handling of null, undefined or NaN, error types or messages, and timing or caching effects. I test those explicitly and compare old versus new on boundary inputs."
      },
      {
        "question": "A teammate submits a 3,000-line PR that renames, moves files and fixes a bug. What do you do?",
        "answer": "I ask to split it: pure mechanical refactors (renames, moves) in their own commits, the bug fix separately with a test. Reviewers can then approve mechanical changes quickly and focus on logic. A mixed PR hides regressions and ruins blame history."
      },
      {
        "question": "How do you decide whether a function is too long?",
        "answer": "By whether it mixes levels of abstraction or has several reasons to change, not by a line count. If I cannot name it precisely or I need comments to separate sections, I extract. I avoid splitting into pieces with vague names, since that makes the flow harder to read."
      },
      {
        "question": "What are your rules for code comments?",
        "answer": "Prefer expressing intent through names and structure. Comment the why: a business rule, a customer quirk, a workaround for a library bug, a performance trade-off. Delete comments that restate what the code does, and update or delete comments when code changes since stale comments mislead."
      },
      {
        "question": "You must change a risky payment function tomorrow. Do you refactor it first?",
        "answer": "Only to the extent that makes the change safe: add characterization tests, perhaps extract the piece I need to change, then make the change. I would not do a broad cleanup right before a risky release. Larger refactoring is scheduled separately with proper tests and its own review."
      },
      {
        "question": "How does clean code fit into a customer handover as a forward deployed engineer?",
        "answer": "The customer's engineers inherit the code, so I optimise for the reader: clear names, small modules, a README with setup and runbook, tests showing intended behaviour, and why-comments for customer-specific quirks. I automate formatting and linting so style does not drift after I leave."
      }
    ],
    "relatedTopics": [
      "solid-principles",
      "design-patterns",
      "dependency-inversion",
      "architecture-decision-records"
    ],
    "keywords": [
      "clean code",
      "refactoring",
      "characterization tests",
      "code smells",
      "guard clauses",
      "naming",
      "technical debt"
    ]
  },
  {
    "id": "design-patterns",
    "title": "Design patterns",
    "level": "beginner",
    "description": "Phase 5 (Software architecture): named, reusable solutions to problems that recur in code, and the judgement to know when a plain function is better.",
    "explanation": "A **design pattern** is a named, proven shape for solving a recurring design problem. It is not a library you import; it is a way of arranging functions, objects or modules. The value is mostly **shared vocabulary**: saying 'wrap it in an adapter' or 'make it a strategy' communicates a whole design in four words and lets a new teammate see the intent. The classic catalogue (the 'Gang of Four' book, 1994) groups patterns into **creational** (how objects get made), **structural** (how pieces are composed) and **behavioural** (how pieces communicate).\n\nPatterns are a means, not a goal. A pattern is a **trade-off**: it buys flexibility and costs indirection. Senior engineers reach for one only when the problem has that shape, and often a plain function or a lookup table is the right 'pattern'. In languages with first-class functions (JavaScript, Python), many classic patterns collapse: a strategy is just a function argument, an observer is a list of callbacks, a command is a closure.\n\n**The ones you will meet most, with the problem each solves:**\n- **Strategy**: swap an algorithm behind one interface (pricing rule, retry policy, sort order). Replaces a switch.\n- **Adapter**: convert one interface into the one you expect. The forward-deployed bread and butter: wrap a customer's legacy API so your code sees a clean model.\n- **Decorator**: wrap something to add behaviour (retry, logging, caching, timeouts) while keeping the same interface. Compose by stacking.\n- **Factory / registry**: create an object by name or config (`connector('sap')`) so callers do not know concrete classes.\n- **Observer / pub-sub**: let many parties react to an event without the source knowing them.\n- **Facade**: one simple entry point in front of a messy subsystem.\n- **Builder**: assemble a complex object step by step (a query, a request).\n- **Singleton**: one shared instance. Treat with suspicion: it is global state in disguise and makes tests hard.\n- **Repository**: a collection-like interface hiding how data is stored.\n- **Command**: represent an action as data you can queue, log, retry or undo.\n\n**How to choose.** Start from the force, not the pattern: 'I have several interchangeable algorithms' (strategy), 'I do not control this interface' (adapter), 'I want to add cross-cutting behaviour without editing the core' (decorator), 'many things need to hear about this' (observer), 'creation depends on config' (factory). If you cannot state the force in a sentence, you do not need the pattern yet.\n\n**Patterns and the language.** Object-oriented examples use classes and interfaces, but the idea is what matters. In TypeScript, a strategy is a `type Rule = (amount: number) => number`. In Python, a decorator is a function that returns a function, and decorators also appear as syntax (`@retry`). Learn the pattern as a relationship between roles, then express it in the lightest form your language allows.\n\n**What actually goes wrong in production:**\n1. **Pattern fever.** Factories of factories and a visitor for two node types. New hires cannot find the code that does work. Fix: apply the rule of three, and prefer the simplest thing that is testable.\n2. **Swallowed failures in observers.** One listener throws and the others never run, or the error vanishes; an order is saved but the invoice email never fires. Fix: isolate listeners, catch and log per listener, and decide explicitly whether failures are fatal.\n3. **Decorators that retry the wrong thing.** A retry decorator around a non-idempotent call charges the customer three times. Fix: retry only idempotent operations or send an idempotency key; cap attempts and use backoff.\n4. **Adapter that hides important differences.** The legacy API returns money in cents or a local timezone; the adapter passes it through and totals are off by 100x. Fix: validate and convert at the adapter boundary, with tests from real sample payloads, and fail loudly on unexpected shapes.\n5. **Singleton as hidden global.** Tests leak state between each other, and a config change in one module alters another's behaviour. Fix: create the instance at startup and pass it in (dependency injection).\n\n**Trade-offs.** More patterns means more indirection, more files and a steeper reading curve; fewer means duplication and edits spread across code. Document the chosen pattern in the module (a short note on 'why a strategy here'), and keep implementations small and testable. When a pattern name does not fit, do not force it; describe what the code does in plain words.",
    "analogy": "Design patterns are like standard moves in chess or standard joints in woodworking. They are known, named, proven ways to handle a recurring situation, and everyone at the table recognises them. But a master does not use a fancy joint where a nail will do.",
    "examples": [
      {
        "title": "Adapter: wrap a customer's legacy API behind your own model (runnable, Node)",
        "code": "const assert = require(\"node:assert\");\n\nconst legacyCrmClient = {\n  fetchCustomer: (id) => ({ CUST_NM: \"Ada Lovelace\", BAL_AMT_CENTS: \"12550\", ACTV_FLG: \"Y\", id }),\n};\n\nfunction toCustomer(raw) {\n  for (const field of [\"CUST_NM\", \"BAL_AMT_CENTS\", \"ACTV_FLG\"]) {\n    if (raw[field] === undefined) throw new Error(\"legacy record missing \" + field);\n  }\n  const cents = Number(raw.BAL_AMT_CENTS);\n  if (!Number.isInteger(cents)) throw new Error(\"bad balance: \" + raw.BAL_AMT_CENTS);\n  return { name: raw.CUST_NM, balance: cents / 100, active: raw.ACTV_FLG === \"Y\" };\n}\n\nconst crm = {\n  getCustomer: (id) => toCustomer(legacyCrmClient.fetchCustomer(id)),\n};\n\nassert.deepStrictEqual(crm.getCustomer(7), { name: \"Ada Lovelace\", balance: 125.5, active: true });\n\nconst brokenClient = { fetchCustomer: () => ({ CUST_NM: \"X\", BAL_AMT_CENTS: \"12.5\", ACTV_FLG: \"N\" }) };\nassert.throws(() => toCustomer(brokenClient.fetchCustomer()), /bad balance/);\nassert.throws(() => toCustomer({ CUST_NM: \"X\" }), /missing BAL_AMT_CENTS/);\nconsole.log(crm.getCustomer(7));",
        "explanation": "Everything that knows about the legacy field names, the cents-as-string quirk and the Y/N flag lives in one function. The rest of your code sees a clean Customer. The adapter also validates at the boundary, so a malformed record fails with a clear message instead of corrupting totals later.",
        "walkthrough": [
          {
            "code": "const legacyCrmClient = { fetchCustomer: ... CUST_NM, BAL_AMT_CENTS ... }",
            "explanation": "The interface you do not control: shouty field names, money as a string of cents, a Y/N flag."
          },
          {
            "code": "for (const field of [...]) { if (raw[field] === undefined) throw ... }",
            "explanation": "Check the shape first. Untrusted input never reaches business logic unvalidated."
          },
          {
            "code": "const cents = Number(raw.BAL_AMT_CENTS);\nif (!Number.isInteger(cents)) throw ...",
            "explanation": "Convert units explicitly and reject values like '12.5', which would otherwise silently turn into wrong money."
          },
          {
            "code": "return { name: ..., balance: cents / 100, active: raw.ACTV_FLG === \"Y\" };",
            "explanation": "Produce your own domain shape. Callers never see legacy names."
          },
          {
            "code": "const crm = { getCustomer: (id) => toCustomer(legacyCrmClient.fetchCustomer(id)) };",
            "explanation": "The adapter is the only module importing the legacy client. If the customer migrates systems, you replace this file."
          }
        ]
      },
      {
        "title": "Decorator: add retry around a flaky call, and know its limits (runnable, Node)",
        "code": "const assert = require(\"node:assert\");\n\nfunction withRetry(fn, { attempts, delayMs }) {\n  return async function retrying(...args) {\n    let lastError;\n    for (let attempt = 1; attempt <= attempts; attempt++) {\n      try {\n        return await fn(...args);\n      } catch (err) {\n        lastError = err;\n        if (attempt < attempts) await new Promise((resolve) => setTimeout(resolve, delayMs * attempt));\n      }\n    }\n    throw new Error(\"failed after \" + attempts + \" attempts: \" + lastError.message);\n  };\n}\n\nfunction makeFlaky(failuresBeforeSuccess) {\n  let calls = 0;\n  const fn = async (id) => {\n    calls++;\n    if (calls <= failuresBeforeSuccess) throw new Error(\"timeout\");\n    return \"record-\" + id;\n  };\n  fn.callCount = () => calls;\n  return fn;\n}\n\n(async () => {\n  const flaky = makeFlaky(2);\n  const fetchRecord = withRetry(flaky, { attempts: 3, delayMs: 1 });\n  assert.strictEqual(await fetchRecord(9), \"record-9\");\n  assert.strictEqual(flaky.callCount(), 3);\n\n  const alwaysDown = makeFlaky(99);\n  const doomed = withRetry(alwaysDown, { attempts: 3, delayMs: 1 });\n  await assert.rejects(() => doomed(1), /failed after 3 attempts: timeout/);\n  assert.strictEqual(alwaysDown.callCount(), 3);\n  console.log(\"recovered after 2 failures; gave up cleanly after 3\");\n})();",
        "explanation": "withRetry wraps any async function and keeps its signature, so the caller does not change. The test covers both the recovery path and the exhausted path, and counts calls to prove the attempt cap. Retrying is only safe for idempotent calls; wrapping a 'charge card' call this way without an idempotency key can charge repeatedly."
      },
      {
        "title": "Observer: one failing listener must not silence the others (runnable, Node)",
        "code": "const assert = require(\"node:assert\");\n\nfunction createEventBus() {\n  const listeners = new Map();\n  return {\n    on(eventName, listener) {\n      if (!listeners.has(eventName)) listeners.set(eventName, []);\n      listeners.get(eventName).push(listener);\n    },\n    emit(eventName, payload) {\n      const failures = [];\n      for (const listener of listeners.get(eventName) || []) {\n        try {\n          listener(payload);\n        } catch (err) {\n          failures.push(err.message);\n        }\n      }\n      return failures;\n    },\n  };\n}\n\nconst bus = createEventBus();\nconst log = [];\nbus.on(\"order.paid\", (order) => log.push(\"email:\" + order.id));\nbus.on(\"order.paid\", () => { throw new Error(\"warehouse API down\"); });\nbus.on(\"order.paid\", (order) => log.push(\"analytics:\" + order.id));\n\nconst failures = bus.emit(\"order.paid\", { id: 5 });\n\nassert.deepStrictEqual(log, [\"email:5\", \"analytics:5\"]);\nassert.deepStrictEqual(failures, [\"warehouse API down\"]);\nassert.deepStrictEqual(bus.emit(\"unknown.event\", {}), []);\nconsole.log(\"listeners ran:\", log, \"failures:\", failures);",
        "explanation": "A naive loop without try/catch would stop at the second listener and the analytics listener would never run. Here each listener is isolated and failures are returned so the caller can log or alert. The decision shown (continue, report failures) is a design choice; for critical side effects you would instead use a durable queue so failed work is retried, not lost."
      }
    ],
    "howItWorks": "Every pattern is a small set of **roles** and a rule for how they talk. Strategy: a context holds a reference to an interchangeable algorithm and calls it. Adapter: a thin object implements the interface you want and translates calls to the thing you have. Decorator: an object with the same interface as the wrapped one, delegating after adding behaviour. Observer: a subject keeps a list of subscribers and notifies them. Factory: a function maps a key to a constructor.\n\nIn code review you recognise a pattern by its shape and check three things: **is the force real** (a second implementation or a seam to test), **is the interface small**, and **are failure paths handled** (what happens when an adapter gets bad data, a decorator's inner call fails, a listener throws).\n\nCompose patterns carefully: a repository (hides storage) behind a facade (single entry point), wrapped by decorators (caching, logging), constructed by a factory from config. Each layer should be removable without rewriting the others. Keep stack depth low so a stack trace stays readable.",
    "diagram": "  ADAPTER                     DECORATOR\n  your code                   caller\n     |                           |\n  [Adapter] -- translates --> [Retry wrapper]\n     |                           |\n  legacy API                  [Logging wrapper]\n                                 |\n                              real function\n\n  STRATEGY                    OBSERVER\n  [Checkout]--uses-->[rule]   [Source] -- event --> [listener A]\n                      ^  ^                    \\---> [listener B]\n              member -+  +- staff                \\--> [listener C]\n\n  FACTORY\n  config \"sap\" --> registry[\"sap\"]() --> SapConnector",
    "whyItExists": "The same design problems recur across projects, and the same good solutions get reinvented, usually worse. Patterns capture those solutions with names, trade-offs and known pitfalls, so engineers can discuss designs quickly and avoid old mistakes. The 1994 catalogue grew from object-oriented software built with the limits of C++ and Smalltalk; many patterns still hold, and some are now built into languages.\n\nIn customer work, patterns like adapter and facade are how you keep a messy external system from leaking into your clean codebase.",
    "whenToUse": "Use a pattern when you can name the force it addresses: several interchangeable behaviours (strategy), an interface you do not control (adapter), cross-cutting behaviour such as retry or caching (decorator), creation driven by configuration (factory), or one event with many reactions (observer). Use the shared vocabulary in design discussions and PR descriptions even when the code is only a few lines.",
    "whenNotToUse": "Do not use a pattern because it looks professional or because the book has one. If there is a single implementation, no seam to test, and no likely second case, a direct function call is simpler. In dynamic languages, avoid class hierarchies where a function argument works. Avoid singletons for anything with state, and avoid observers for flows that must not lose events: use a durable queue instead.",
    "commonMistakes": [
      "Applying a pattern first and looking for a problem afterwards, so simple code ends up buried under factories and interfaces.",
      "Using singletons for state such as config or database clients, which makes tests share data and order-dependent.",
      "Wrapping a non-idempotent operation (charge, send email) in a retry decorator with no idempotency key or attempt cap.",
      "Writing an adapter that passes raw legacy values through (cents versus dollars, local time, Y/N flags) instead of validating and converting at the boundary.",
      "Letting one failing listener abort the others in an observer, or swallowing its error with no log.",
      "Building deep inheritance trees when composition (decorator, strategy) would let behaviours be combined.",
      "Naming a class 'XFactory' or 'XManager' for something that is just a function, which adds reading cost without a benefit."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For each, name the pattern that fits and the force: (a) wrap a partner's SOAP API in your own model; (b) add timing logs to every repository call without editing them; (c) pick a tax rule by country; (d) notify email, audit log and cache when an order changes."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a strategy registry for three shipping-cost rules in JavaScript or Python. Make adding a fourth rule one new entry. Write tests for each rule and for an unknown rule name."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a connector layer for a data-sync tool that reads from three imaginary customer systems (CSV, REST, legacy fixed-width file). Use adapters to produce one Customer shape and a factory to choose the adapter from config. Include a validation test per source with a malformed sample."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: build a retry decorator around a function that appends to a list (a stand-in for 'charge card'), make it fail after the side effect, and show duplicate effects. Then fix it with an idempotency key. Also show an observer where one listener throws and demonstrate both the bad and the isolated version."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page 'pattern guide' for your team. It must contain: the six patterns you actually use, one sentence on the force for each, a small code sample each, the rule of three, an anti-pattern list (singletons, pattern fever), and who to ask before introducing a new abstraction."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a design pattern, and what is the main benefit?",
        "answer": "A named, reusable solution to a recurring design problem, expressed as roles and relationships rather than code you import. The biggest benefit is shared vocabulary: 'use an adapter here' conveys a whole design instantly and brings known trade-offs with it."
      },
      {
        "question": "How do Strategy and Decorator differ?",
        "answer": "A strategy replaces the algorithm behind an interface (choose the discount rule). A decorator keeps the same interface and wraps the original to add behaviour around it (retry, logging, caching), and decorators can be stacked. Strategy selects behaviour, decorator layers behaviour."
      },
      {
        "question": "When would you use the Adapter pattern as a forward deployed engineer?",
        "answer": "Whenever I integrate with a customer system whose interface I do not control: legacy APIs, odd field names, units and date formats. The adapter maps it to my domain model, validates input at the boundary and isolates the customer-specific mess in one module, so swapping the integration later touches one file."
      },
      {
        "question": "Why is Singleton often considered an anti-pattern?",
        "answer": "It is global mutable state with a nicer name: it hides dependencies, makes tests share state, and makes initialisation order matter. Creating one instance at application startup and passing it to consumers gives the one-instance property without the hidden coupling."
      },
      {
        "question": "A retry decorator is causing duplicate charges in production. What happened and what do you do?",
        "answer": "The wrapped call is not idempotent: a first attempt succeeded server-side but timed out client-side, and the retry repeated it. I would add an idempotency key per logical operation so the server deduplicates, limit retries to safe operations, add exponential backoff with jitter, and reconcile the duplicates found. Monitoring for double-charge patterns is the follow-up."
      },
      {
        "question": "How do patterns look different in JavaScript or Python compared with Java?",
        "answer": "With first-class functions many collapse: strategy is a function argument, command is a closure, observer is an array of callbacks, decorator is a higher-order function. You keep the idea and drop the class ceremony. I would not recreate a class hierarchy when a function does the job."
      },
      {
        "question": "Your teammate has introduced an abstract factory, three interfaces and a visitor for a module with two cases. How do you respond in review?",
        "answer": "I would ask which forces justify each piece, and propose the simplest version that is still testable, probably a table of functions. I would offer to extract the abstraction when a third case arrives. I frame it as reducing reading cost for the next person rather than criticising the design."
      },
      {
        "question": "When should an observer-style event bus not be used?",
        "answer": "When missing an event is unacceptable or ordering and retries matter, such as payments or inventory. An in-process observer loses events if the process dies and gives no retry. A durable queue or the outbox pattern is a better fit; the in-process bus is fine for UI updates and best-effort side effects."
      }
    ],
    "relatedTopics": [
      "solid-principles",
      "clean-code-and-refactoring",
      "dependency-inversion",
      "hexagonal-architecture",
      "pub-sub-architecture"
    ],
    "keywords": [
      "design patterns",
      "strategy",
      "adapter",
      "decorator",
      "factory",
      "observer",
      "singleton",
      "facade"
    ]
  },
  {
    "id": "dependency-inversion",
    "title": "Dependency inversion",
    "level": "intermediate",
    "description": "Phase 5 (Software architecture): business logic depends on an abstraction it owns, and details like databases and mailers plug in from outside.",
    "explanation": "**Dependency inversion** is the 'D' in SOLID. It has two parts: (1) **high-level policy** (your business rules) should not depend on **low-level detail** (a specific database driver, an SMTP library, a cloud SDK); both should depend on an **abstraction**. (2) The abstraction is **owned by the high-level code**, shaped by what the business logic needs, not by what the detail happens to offer. 'Inverted' refers to the direction of the source-code dependency: instead of business code importing the database, the database adapter imports (implements) the interface the business code defined.\n\nRelated terms, defined: **Dependency injection (DI)** is the technique of **passing** a dependency into a function or object from outside (a parameter or constructor argument) instead of creating it inside. DI is how you usually achieve inversion, but they are different ideas: inversion is the design rule, injection is the mechanism. A **port** is the abstraction the business code owns ('something that can save an order'); an **adapter** is a concrete implementation (Postgres, in-memory, a fake). The **composition root** is the single place near program start where concrete things are chosen and wired together.\n\n**Why it matters, concretely.** Without it, `placeOrder` creates a `new SmtpMailer()` and a `new PostgresClient()` inside itself. To test it you need a real network and a database, tests are slow and flaky, and changing the email vendor means editing business rules. With it, `placeOrder(order, { repository, mailer })` runs against an in-memory repository and a fake mailer in microseconds, and the same code runs unchanged against production adapters.\n\n**The mental model: the plug and the socket.** Business code defines the shape of the socket (small interface, in its own vocabulary: `save(order)`, not `executeSql`). Anything with the right shape plugs in. The test plugs in a fake; production plugs in the real thing. The wiring lives in one file you can read.\n\n**Details a senior knows.**\n- **Keep ports small and in domain language.** `OrderRepository.save/find` is a port; `Database.query(sql)` is a leaky one that smuggles the technology into the business layer.\n- **Do not mock everything.** Inject at real boundaries (I/O, clock, randomness, network, ids), not between every two classes. Inject the clock (`now()`) and id generator to make time and randomness testable.\n- **Contract tests.** Run the same test suite against the in-memory fake and the real adapter so the fake cannot drift from reality. A fake that is more forgiving than the real database gives false confidence.\n- **No container required.** DI frameworks are optional. Manual wiring in a composition root is clear and enough for most services; reach for a container only when wiring becomes painful.\n- **Functions are dependencies too.** In JavaScript or Python, passing a function (`sendEmail`) is the lightest inversion.\n\n**What actually goes wrong in production:**\n1. **Fake that lies.** The in-memory repo silently overwrites on a duplicate id; Postgres raises a unique violation, and the first customer retry crashes in production. Fix: contract tests shared by fake and real adapter, including error cases.\n2. **Leaky abstraction.** The port exposes `query(sql)` or returns ORM entities, so business code is tied to the database anyway. Fix: shape the port around business operations and return plain domain data.\n3. **Missing failure handling at the port.** The mailer throws on timeout and the order flow crashes after the payment was taken. Fix: define in the port's contract what failures look like, and test the failure with a fake that throws; then decide queue, retry or report.\n4. **Over-abstraction.** An interface for every class, so a tiny feature touches seven files. Fix: invert only at boundaries that vary or hurt tests.\n5. **Wiring done everywhere.** `new RealMailer()` scattered in many modules, so swapping or configuring it requires hunting. Fix: one composition root; modules only receive dependencies.\n\n**Trade-offs.** You gain testability, replaceability (a new vendor, a customer's own system) and clearer boundaries. You pay with an extra layer, more files and a need for discipline about wiring. For small scripts, direct calls are fine. For a long-lived integration you will hand to a customer, where the database or mail provider may change, inversion is cheap insurance.",
    "analogy": "A lamp does not hard-wire itself into the wall; it has a standard plug, and the wall provides a standard socket. You can power it from the grid, a generator or a battery pack without touching the lamp. Business logic is the lamp, the interface is the plug, and the database or mailer is whatever sits behind the socket.",
    "examples": [
      {
        "title": "Before and after: inject the mailer so business logic is testable (runnable, Node)",
        "code": "const assert = require(\"node:assert\");\n\nclass SmtpMailer {\n  send() { throw new Error(\"ECONNREFUSED: cannot reach smtp.example.com\"); }\n}\n\nfunction confirmOrderBefore(order) {\n  const mailer = new SmtpMailer();\n  mailer.send(order.email, \"Order \" + order.id + \" confirmed\");\n  return \"sent\";\n}\n\nfunction confirmOrder(order, mailer) {\n  if (!order.email.includes(\"@\")) throw new Error(\"invalid email\");\n  mailer.send(order.email, \"Order \" + order.id + \" confirmed\");\n  return \"sent\";\n}\n\nassert.throws(() => confirmOrderBefore({ id: 1, email: \"a@b.com\" }), /ECONNREFUSED/);\n\nconst sent = [];\nconst fakeMailer = { send: (to, body) => sent.push({ to, body }) };\nassert.strictEqual(confirmOrder({ id: 2, email: \"a@b.com\" }, fakeMailer), \"sent\");\nassert.deepStrictEqual(sent, [{ to: \"a@b.com\", body: \"Order 2 confirmed\" }]);\n\nassert.throws(() => confirmOrder({ id: 3, email: \"nope\" }, fakeMailer), /invalid email/);\nassert.strictEqual(sent.length, 1);\nconsole.log(\"business rule tested with no network:\", sent[0]);",
        "explanation": "The first version builds its own SmtpMailer, so even testing the happy path needs a live SMTP server (here simulated by a thrown connection error). The second receives the mailer as a parameter, so a two-line fake lets the test check what was sent and that bad input sends nothing. The business rule did not change; only who creates the dependency did.",
        "walkthrough": [
          {
            "code": "const mailer = new SmtpMailer();",
            "explanation": "The high-level function creates its own low-level detail. It cannot run without the real network, and changing vendors means editing this function."
          },
          {
            "code": "function confirmOrder(order, mailer) { ... }",
            "explanation": "The dependency is passed in. The function only knows 'something with send(to, body)', its own small contract."
          },
          {
            "code": "const fakeMailer = { send: (to, body) => sent.push({ to, body }) };",
            "explanation": "In a test the fake records calls. No network, no flakiness, instant feedback."
          },
          {
            "code": "assert.deepStrictEqual(sent, [{ to: \"a@b.com\", body: \"Order 2 confirmed\" }]);",
            "explanation": "Assert on the observable effect: what would have been sent."
          },
          {
            "code": "assert.throws(() => confirmOrder({ id: 3, email: \"nope\" }, fakeMailer), /invalid email/);",
            "explanation": "Check the failure path too: invalid input must be rejected before any side effect, and the fake shows nothing was sent."
          }
        ]
      },
      {
        "title": "A port with two adapters and a shared contract test (runnable, Node)",
        "code": "const assert = require(\"node:assert\");\nconst fs = require(\"node:fs\");\nconst os = require(\"node:os\");\nconst path = require(\"node:path\");\n\nfunction createMemoryRepository() {\n  const rows = new Map();\n  return {\n    save(order) {\n      if (rows.has(order.id)) throw new Error(\"duplicate id \" + order.id);\n      rows.set(order.id, order);\n    },\n    find: (id) => rows.get(id) || null,\n  };\n}\n\nfunction createFileRepository(dir) {\n  const fileFor = (id) => path.join(dir, id + \".json\");\n  return {\n    save(order) {\n      if (fs.existsSync(fileFor(order.id))) throw new Error(\"duplicate id \" + order.id);\n      fs.writeFileSync(fileFor(order.id), JSON.stringify(order));\n    },\n    find: (id) => (fs.existsSync(fileFor(id)) ? JSON.parse(fs.readFileSync(fileFor(id), \"utf8\")) : null),\n  };\n}\n\nfunction repositoryContract(name, makeRepository) {\n  const repository = makeRepository();\n  repository.save({ id: \"a1\", total: 10 });\n  assert.deepStrictEqual(repository.find(\"a1\"), { id: \"a1\", total: 10 });\n  assert.strictEqual(repository.find(\"missing\"), null);\n  assert.throws(() => repository.save({ id: \"a1\", total: 99 }), /duplicate id/);\n  console.log(\"contract passed:\", name);\n}\n\nrepositoryContract(\"memory\", createMemoryRepository);\nrepositoryContract(\"file\", () => createFileRepository(fs.mkdtempSync(path.join(os.tmpdir(), \"repo-\"))));",
        "explanation": "Both adapters satisfy the same port (save, find) and the same contract, including the duplicate-id error that the in-memory fake must also raise. This is how you stop a fake from being more forgiving than the real thing. Swapping the file adapter for Postgres later means writing one more adapter and passing the same contract function."
      },
      {
        "title": "Test a failure through the port: the mailer goes down (runnable, Node)",
        "code": "const assert = require(\"node:assert\");\n\nfunction createCheckout({ repository, mailer, clock }) {\n  return function checkout(order) {\n    repository.save({ ...order, paidAt: clock() });\n    try {\n      mailer.send(order.email, \"Receipt for \" + order.id);\n      return { status: \"paid\", receipt: \"sent\" };\n    } catch (err) {\n      return { status: \"paid\", receipt: \"queued\", reason: err.message };\n    }\n  };\n}\n\nconst saved = [];\nconst repository = { save: (row) => saved.push(row) };\nconst clock = () => \"2025-01-01T00:00:00Z\";\n\nconst healthy = createCheckout({ repository, clock, mailer: { send() {} } });\nassert.deepStrictEqual(healthy({ id: 1, email: \"a@b.com\" }), { status: \"paid\", receipt: \"sent\" });\n\nconst outage = createCheckout({\n  repository,\n  clock,\n  mailer: { send() { throw new Error(\"smtp timeout\"); } },\n});\nconst result = outage({ id: 2, email: \"a@b.com\" });\n\nassert.deepStrictEqual(result, { status: \"paid\", receipt: \"queued\", reason: \"smtp timeout\" });\nassert.deepStrictEqual(saved.map((row) => row.id), [1, 2]);\nassert.strictEqual(saved[1].paidAt, \"2025-01-01T00:00:00Z\");\nconsole.log(\"payment kept, receipt queued:\", result);",
        "explanation": "Injecting the mailer and the clock lets you simulate an outage and a fixed time, which are impossible to trigger reliably against the real systems. The test pins a decision: a mail failure must not undo or hide a successful payment, and the result tells the caller the receipt is queued. In real code, 'queued' means writing to a durable outbox so a worker retries, not just returning a label."
      }
    ],
    "howItWorks": "1. **Business code defines a port**: the smallest interface it needs, in domain words (`save(order)`, `send(to, body)`, `now()`).\n2. **Business code receives implementations** as arguments (constructor or function parameters). It never calls `new` on a concrete infrastructure class.\n3. **Adapters implement the port**: `PostgresOrderRepository`, `SesMailer`, `InMemoryOrderRepository`. They live in an infrastructure layer and depend on the port, not the other way around.\n4. **The composition root chooses and wires**: at startup, read config, build the real adapters, pass them in. Tests build the same graph with fakes.\n5. **Contract tests keep adapters honest**: one shared suite runs against every adapter.\n\nThe compile-time dependency arrow points from adapter to business code (the adapter imports the interface), which is the inversion. At run time, calls still flow from business code to adapter, through the interface.\n\nThink in layers: domain (rules, no I/O) at the centre, application (use cases) around it, infrastructure (databases, queues, HTTP) at the edge. This is the idea behind clean and hexagonal architecture. Dependencies point inward only.",
    "diagram": "  WITHOUT inversion              WITH inversion\n  -----------------              --------------\n  [Business logic]               [Business logic]\n        |                              |  owns\n        v                              v\n  [Postgres client]              <<OrderRepository port>>\n  [SMTP library]                       ^        ^        ^\n                                       |        |        |\n  logic depends on details       [Postgres] [In-memory] [Fake]\n  (hard to test, hard to swap)   adapters depend on the port\n\n  composition root (main):\n     repository = new PostgresOrderRepository(config)\n     mailer     = new SesMailer(config)\n     app        = createCheckout({ repository, mailer, clock })",
    "whyItExists": "Business rules change slowly and for business reasons; infrastructure changes quickly and for technical ones (a new database, a vendor switch, a cloud migration). If rules import infrastructure, every technical change ripples into the rules and every test needs the real thing. Dependency inversion reverses that coupling so the valuable code is stable and testable and the replaceable code is replaceable.\n\nFor a forward deployed engineer it also allows reuse across customers: the same core logic runs against each customer's database, ERP or queue by writing a new adapter instead of a fork.",
    "whenToUse": "Invert dependencies at boundaries that are slow, nondeterministic or likely to change: databases, HTTP calls to third parties, email and SMS, message queues, file systems, the clock, random ids, feature flags. Use it for integrations you will hand over, where the customer's systems may differ or change. Use it whenever a unit test would otherwise need a network or database.",
    "whenNotToUse": "Skip it inside pure code (calculations, formatting, parsing): plain functions are already easy to test. Do not put an interface in front of every class, and do not invert a dependency that has one stable implementation and no testing pain, such as a standard-library helper. For a one-off script, direct calls are fine. The alternative is simple direct code until a second implementation or a hard-to-test boundary appears, then introduce the port.",
    "commonMistakes": [
      "Confusing dependency injection with dependency inversion: passing a concrete `PostgresClient` in as a parameter still ties the business code to Postgres details.",
      "Designing the port after the technology (`query(sql)`, ORM entities) instead of the business operation (`save(order)`), so the abstraction leaks.",
      "Letting the fake be more forgiving than the real adapter, so tests pass and production fails on duplicates, timeouts or constraints; no shared contract tests.",
      "Creating dependencies deep inside modules (`new RealMailer()` in five files) instead of wiring once in a composition root.",
      "Putting an interface in front of everything, producing many tiny files and mock-heavy tests that assert implementation details.",
      "Forgetting to inject the clock, random ids and environment, then having tests that fail at midnight or depend on the machine.",
      "Not defining how a port fails (timeouts, duplicates, not found), leaving each caller to guess and handle it differently."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the dependency arrows for a `checkout` function that builds its own database client and mailer, then redraw them after inversion. Label port, adapter and composition root. Explain in two sentences how injection differs from inversion."
      },
      {
        "difficulty": "Medium",
        "prompt": "Take a function that calls `fetch` or reads a file directly. Refactor it to receive that capability as a parameter, write a test with a fake, and add a test where the fake fails with a timeout. Show the function now returns a clear error instead of crashing."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a small 'invoice reminder' service with ports for `InvoiceRepository`, `Mailer`, and `Clock`. Provide in-memory adapters for tests and a JSON-file adapter for local use, wire them in one main file, and test the 'reminder already sent today' rule using a fake clock."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: write an in-memory repository that overwrites duplicates silently, and a real-like adapter that throws on them. Show a service test passing against the fake and failing against the real one. Fix it with a shared contract test and add cases for not-found, concurrent saves and a failing write."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page architecture decision record titled 'Where we invert dependencies'. It must contain: the list of ports in your service with one line each, which boundaries we deliberately do not abstract and why, the composition-root location, the contract-test policy, how fakes are kept honest, and what triggers adding a new port."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is dependency inversion and how does it differ from dependency injection?",
        "answer": "Inversion is a design rule: business logic depends on abstractions it owns, and details implement them, so source dependencies point toward the business code. Injection is a technique, passing dependencies in from outside rather than creating them inside. Injection is the usual way to achieve inversion, but injecting a concrete class that exposes its own technology does not invert anything."
      },
      {
        "question": "What is a composition root, and why have one?",
        "answer": "It is the single place, usually at application startup, where concrete implementations are created and wired into the objects that use them. Everything else just receives dependencies. This keeps configuration in one readable spot, avoids scattered `new` calls, and makes tests easy: build the same graph with fakes."
      },
      {
        "question": "How would you structure a service so tests never need a real database?",
        "answer": "Define a repository port in domain terms, implement it with Postgres for production and in memory for tests, and inject it into the use cases. I would also run a shared contract test against both so the fake behaves like the real thing on duplicates, missing rows and failures. A small set of integration tests still hits the real database to verify the adapter itself."
      },
      {
        "question": "What is a leaky abstraction in this context, and how do you avoid it?",
        "answer": "A port that exposes details of the technology behind it, such as `query(sql)`, ORM entities, or database-specific errors, so callers are still coupled to the vendor. I design the port from the business operations ('save order', 'find unpaid invoices'), return plain data, and translate adapter errors into a small set of domain errors."
      },
      {
        "question": "A teammate wants an interface for every class. How do you respond?",
        "answer": "I agree on inverting at real boundaries: I/O, third parties, time, randomness. Elsewhere an interface with one implementation adds files and mocks without value. I would suggest starting direct, and extracting a port when a second implementation or a testing problem appears."
      },
      {
        "question": "Your fake repository passes tests but production throws unique-constraint errors. What went wrong and how do you prevent it?",
        "answer": "The fake is more permissive than the real adapter, so tests never exercised the duplicate case. I would write a contract test suite covering duplicates, missing records and failures, run it against both implementations, and keep a few integration tests against the real database. Any bug found in production becomes a new contract case."
      },
      {
        "question": "How do you test code that depends on the current time or random ids?",
        "answer": "Inject them as dependencies: a `clock` function returning the time, and an id generator. Production wires `Date.now`-based and UUID implementations; tests pass fixed values. That makes time-based rules (expiry, 'already sent today') deterministic and avoids tests that fail at midnight."
      },
      {
        "question": "As a forward deployed engineer, where would dependency inversion pay off most at a customer site?",
        "answer": "At the integration boundaries: the customer's database, ERP, identity provider and message queue. I would define ports for what my logic needs and write one adapter per customer system, so the core stays identical across customers and tests run without their systems. It also makes handover easier, since their team can change an adapter without reading the business rules."
      }
    ],
    "relatedTopics": [
      "solid-principles",
      "clean-architecture",
      "hexagonal-architecture",
      "design-patterns",
      "domain-models"
    ],
    "keywords": [
      "dependency inversion",
      "dependency injection",
      "ports and adapters",
      "composition root",
      "fakes",
      "contract tests",
      "testability"
    ]
  },
  {
    "id": "clean-architecture",
    "title": "Clean architecture",
    "level": "intermediate",
    "description": "Phase 5 (Software architecture): arrange code in layers so business rules sit in the middle and never depend on frameworks, databases or vendors.",
    "explanation": "**Clean architecture** is a way to arrange code so the rules of the business sit in the middle and the tools around them (web framework, database, message broker, a customer's API) sit on the outside. The goal is simple: you should be able to change a tool without rewriting the rules, and test the rules without starting any tool.\n\nThe structure is usually drawn as concentric rings, from the inside out:\n- **Entities** (domain): the business objects and rules that would exist even without software. 'An account cannot go below zero.'\n- **Use cases** (application): one class or function per thing a user can do. 'Transfer money.' A use case coordinates entities and talks to the outside through interfaces it owns.\n- **Interface adapters**: translate between the inside and the outside. Controllers turn an HTTP request into a use case call; repositories turn a use case's data needs into SQL.\n- **Frameworks and drivers**: Express, Postgres, Kafka, the SDK of a vendor. Details you plug in last.\n\nThe one rule that makes it work is the **dependency rule**: source code dependencies point inward only. An outer ring may import an inner ring. An inner ring never imports, names or knows anything about an outer one. A use case does not import Express. An entity does not import the database driver.\n\nBut a use case needs to save data, and saving is an outer concern. The trick is **dependency inversion** (the D in SOLID): the use case declares the interface it needs ('give me an account by id, let me save it'), and the outer ring supplies a class that implements it. At runtime control flows outward (use case calls repository), but at compile time the dependency still points inward (the repository depends on the interface the use case owns). Something at the very edge, called the **composition root**, wires the real classes together at startup.\n\nData crosses boundaries as plain, simple structures (a DTO, a dictionary, a small record), not as framework objects. If a use case returns an ORM row or accepts an Express `req`, the outer ring has leaked inward and the rule is broken in spirit even if the imports look fine.\n\n**What it buys you:** fast tests (the business rules run in plain memory with fake repositories, in milliseconds), freedom to postpone decisions (start with in-memory storage, pick the database later), and a place for every piece of code, which matters when a new engineer joins a customer project mid-flight. **What it costs:** more files, more mapping between shapes, and indirection that a reader has to follow. For a small CRUD service that is mostly 'save this form to a table', the rings are ceremony with no rule to protect.\n\n**What actually goes wrong in production:**\n1. **Framework leakage.** A use case takes the HTTP request object or returns an ORM entity with lazy-loaded relations. Months later you cannot add a queue consumer entry point without faking HTTP. Fix: pass plain input structures in, return plain output structures out, and ban framework imports in the inner folders with a lint rule or an import-check test.\n2. **Anemic core.** All rules end up in use cases as `if` chains and the entities are bags of fields. The layers exist but nothing is protected. Fix: put invariants (balance never negative, state transitions) on the entity so every use case gets them for free.\n3. **Layer-per-table boilerplate.** Every table gets a controller, use case, repository, mapper and DTO even when the use case just forwards. Fix: use thin pass-through reads for simple queries and spend the ceremony only where business rules live.\n4. **Transactions and errors crossing rings badly.** The database throws a unique-constraint error and it bubbles to the user as a 500. Fix: the repository translates driver errors into errors the use case understands, and the edge maps those to status codes (see the second example).\n5. **Mocks everywhere, integration nowhere.** Fast unit tests pass while the real SQL mapping is broken. Fix: keep fast tests for rules and add a few real-database tests for each repository adapter.",
    "analogy": "A restaurant: the recipe book (business rules) does not care whether the kitchen runs on gas or induction, or whether orders arrive by waiter or app. You can swap the stove or the ordering screen and the recipes stay the same, as long as the recipes never mention a particular stove.",
    "examples": [
      {
        "title": "A use case with its own repository interface (runnable)",
        "code": "class InsufficientFunds extends Error {}\nclass Account {\n  constructor(id, balanceCents) {\n    this.id = id;\n    this.balanceCents = balanceCents;\n  }\n  withdraw(cents) {\n    if (cents <= 0) throw new RangeError(\"amount must be positive\");\n    if (cents > this.balanceCents) throw new InsufficientFunds(this.id);\n    this.balanceCents -= cents;\n  }\n  deposit(cents) {\n    this.balanceCents += cents;\n  }\n}\n\nfunction makeTransferMoney(accounts) {\n  return function transferMoney({ from, to, cents }) {\n    const source = accounts.get(from);\n    const target = accounts.get(to);\n    source.withdraw(cents);\n    target.deposit(cents);\n    accounts.save(source);\n    accounts.save(target);\n    return { from: source.balanceCents, to: target.balanceCents };\n  };\n}\n\nclass InMemoryAccounts {\n  rows = new Map([[\"A\", 10000], [\"B\", 500]]);\n  get(id) {\n    return new Account(id, this.rows.get(id));\n  }\n  save(account) {\n    this.rows.set(account.id, account.balanceCents);\n  }\n}\n\nconst transferMoney = makeTransferMoney(new InMemoryAccounts());\nconsole.log(transferMoney({ from: \"A\", to: \"B\", cents: 2500 }));",
        "explanation": "The entity (`Account`) enforces the rules. The use case coordinates two accounts and knows only that `accounts` has `get` and `save`. `InMemoryAccounts` is an outer-ring detail; swapping it for SQL changes nothing inside. Nothing in the first two layers imports a framework.",
        "walkthrough": [
          {
            "code": "class Account { withdraw(cents) { ... } }",
            "explanation": "The entity guards its own invariant: you cannot withdraw more than the balance, and the amount must be positive. Any use case that touches an account gets this rule for free."
          },
          {
            "code": "function makeTransferMoney(accounts) { return function transferMoney(...) }",
            "explanation": "The use case receives its repository as a parameter (dependency injection). It never builds one, so it cannot depend on a concrete database."
          },
          {
            "code": "source.withdraw(cents); target.deposit(cents);",
            "explanation": "Business logic lives on the entities. The use case only orders the steps."
          },
          {
            "code": "accounts.save(source); accounts.save(target);",
            "explanation": "Persistence goes through the interface. In production you would also wrap these two saves in one transaction, which the adapter would own."
          },
          {
            "code": "class InMemoryAccounts { get(id) {...} save(account) {...} }",
            "explanation": "An outer-ring adapter. It converts between stored rows and entities. A SQL version would implement the same two methods."
          },
          {
            "code": "const transferMoney = makeTransferMoney(accounts);",
            "explanation": "The composition root: the only place that knows which concrete class is used."
          }
        ]
      },
      {
        "title": "Errors cross the boundary as domain errors, then become HTTP statuses at the edge (runnable)",
        "code": "class InsufficientFunds extends Error {}\nclass UnknownAccount extends Error {}\n\nconst useCase = (balances) => ({ from, cents }) => {\n  if (!(from in balances)) throw new UnknownAccount(from);\n  if (!Number.isInteger(cents) || cents <= 0) throw new RangeError(\"cents must be a positive integer\");\n  if (cents > balances[from]) throw new InsufficientFunds(from);\n  balances[from] -= cents;\n  return balances[from];\n}\n\nfunction toHttp(handler) {\n  return (body) => {\n    try {\n      return { status: 200, body: { balance: handler(body) } };\n    } catch (error) {\n      if (error instanceof InsufficientFunds) return { status: 409, body: { error: \"insufficient funds\" } };\n      if (error instanceof UnknownAccount) return { status: 404, body: { error: \"unknown account\" } };\n      if (error instanceof RangeError) return { status: 422, body: { error: error.message } };\n      throw error;\n    }\n  }\n}\n\nconst route = toHttp(useCase({ A: 1000 }));\nconsole.log(route({ from: \"A\", cents: 400 }));\nconsole.log(route({ from: \"A\", cents: 9999 }));\nconsole.log(route({ from: \"Z\", cents: 1 }));\nconsole.log(route({ from: \"A\", cents: \"ten\" }));",
        "explanation": "This is the failure case. The use case throws typed domain errors and knows nothing about HTTP. `toHttp` is the outer adapter that maps each error to 404, 409 or 422 and rethrows anything unexpected so real bugs still surface as 500s. The same use case could be driven from a CLI by writing a different adapter."
      },
      {
        "title": "Enforce the dependency rule with a test (Python, runnable)",
        "language": "python",
        "code": "import re\n\nLAYERS = [\"domain\", \"usecases\", \"adapters\"]\n\nMODULES = {\n    \"domain.account\": \"from decimal import Decimal\",\n    \"usecases.transfer\": \"from domain.account import Account\",\n    \"adapters.sql_repo\": \"import sqlite3\\nfrom usecases.transfer import Transfer\",\n    \"domain.leaky\": \"from adapters.sql_repo import SqlRepo\",\n}\n\n\ndef violations(modules):\n    found = []\n    for name, source in modules.items():\n        layer = LAYERS.index(name.split(\".\")[0])\n        for target in re.findall(r\"^from (\\w+)\\.\", source, re.M):\n            if target in LAYERS and LAYERS.index(target) > layer:\n                found.append(f\"{name} imports outward layer '{target}'\")\n    return found\n\n\nproblems = violations(MODULES)\nfor line in problems:\n    print(\"VIOLATION:\", line)\nassert problems == [\"domain.leaky imports outward layer 'adapters'\"]\nprint(\"dependency rule check done\")",
        "explanation": "Rules that are not checked decay. This tiny check treats each module name's first segment as its layer and reports any import that points outward. The deliberately leaky `domain.leaky` module is caught. In a real project you would scan actual files, or use an import-linter style tool from your ecosystem, and run it in CI."
      }
    ],
    "howItWorks": "A request travels inward and a response travels outward, but the code dependencies stay pointed inward:\n1. A **controller** (outer ring) parses the HTTP body, validates its shape and builds a plain input structure.\n2. It calls the **use case** through the use case's own input boundary.\n3. The use case loads **entities** via a repository **interface** it owns, calls entity methods that enforce rules, and saves via the same interface.\n4. It returns a plain output structure. A **presenter** or the controller turns it into JSON, HTML or a CLI message.\n\nThe repository **implementation** (SQL, HTTP client, file) lives in the outer ring, imports the interface from the inner ring and implements it. That is the inversion: control flows from use case to database, but the import goes from database code to use case code.\n\nWiring happens in one place, the **composition root** (often `main`): create the adapters, pass them to the use cases, pass the use cases to the controllers. Tests build the same graph with fakes. Because of this, a framework's own dependency injection container is optional; plain constructor or function arguments are enough.",
    "diagram": "   frameworks & drivers (Express, Postgres, SDKs)\n  +-----------------------------------------------+\n  |  interface adapters (controllers, repos)      |\n  |  +-----------------------------------------+  |\n  |  |  use cases (application rules)          |  |\n  |  |  +-----------------------------------+  |  |\n  |  |  |  entities (business rules)        |  |  |\n  |  |  +-----------------------------------+  |  |\n  |  +-----------------------------------------+  |\n  +-----------------------------------------------+\n\n  source-code dependencies:   outer ----> inner   (only)\n\n  runtime call:   controller -> use case -> repository (interface)\n                                                ^\n                          SqlRepository implements it (outer)",
    "whyItExists": "Business logic that is tangled with a framework is expensive twice: it is slow to test (you need the server and database running) and it is hostage to the tool's lifecycle (a framework upgrade or database move becomes a rewrite). Clean architecture, and its close relatives hexagonal and onion architecture, came from the same observation: protect the part that changes for business reasons from the parts that change for technical reasons. For a forward deployed engineer it also helps in a practical way: customers change their ERP, identity provider or database mid-project, and the core you built survives.",
    "whenToUse": "Use it when the service has real rules that must stay correct (money, eligibility, workflows, compliance), when it will live for years or be handed over to the customer's team, or when the same logic must be reachable from several entry points (HTTP, queue, cron, CLI). It also fits when the infrastructure is uncertain or likely to change, for example when the customer has not yet picked a database or the integration target keeps changing. Start with the inner two rings and add outer rings as real needs appear.",
    "whenNotToUse": "Skip the full ring structure for a prototype, a thin CRUD API, a one-off migration script or an internal tool that will be thrown away: a single module with a few functions is clearer and faster to change. If there are no business rules to protect, the layers are pure overhead. A common middle path is a modular monolith or simple feature folders, adding the use case and repository split only inside the modules whose rules become complex.",
    "commonMistakes": [
      "Letting the use case import the ORM or framework 'just for the types'. One import breaks the rule, and the second and third follow quickly.",
      "Creating an interface for everything, including things that will never have a second implementation. Put an interface at a boundary you genuinely want to swap or fake, such as storage and external systems.",
      "Returning ORM entities or request objects across a boundary, so outer-ring details leak inward as shared types.",
      "Treating the rings as folders only. Folders without an enforced import rule (lint or test) turn into a naming scheme that everyone slowly violates.",
      "Putting all rules in the use case and leaving entities as data holders, then duplicating the same check in three use cases.",
      "Mapping every layer to a separate DTO by default. Map where shapes truly differ, otherwise you pay for copying with no benefit.",
      "Testing only with fakes. Fake repositories prove the rules but not the SQL, so keep a few real-database tests for each adapter."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the four rings for a small app you know (for example a ticket tracker). Label two classes in each ring and draw arrows for the imports. Mark any arrow that points outward and explain how to fix it."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a 'close ticket' use case with an Entity that rejects closing an already closed ticket, a repository interface, and an in-memory adapter. Write three unit tests that run without any framework."
      },
      {
        "difficulty": "Medium",
        "prompt": "Apply it in a mini-project: a 'customer onboarding' service for a fictional client with an HTTP entry point and a CLI entry point sharing the same use cases. Keep the use cases free of any HTTP or CLI types, and swap the in-memory repository for a file-backed one without touching them."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: import your web framework inside a use case and notice how hard it is to test. Then add the import-check test from the third example to CI and make the leak fail the build. Also simulate a unique-constraint error from the repository and verify the user sees a 409, not a 500."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page Architecture Decision Record for the project: why you chose clean architecture, what the dependency rule is, where the composition root lives, how errors map to statuses, what is deliberately not abstracted, and how a new engineer adds a use case in five steps."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the dependency rule in clean architecture?",
        "answer": "Source code dependencies point only inward, from frameworks and adapters toward use cases and entities. Inner rings never name anything from outer rings. It is what lets you replace the database or web framework without touching business rules."
      },
      {
        "question": "How can a use case save data if it cannot depend on the database?",
        "answer": "It declares an interface (a port) describing what it needs, such as `get` and `save`, and an outer-ring class implements it. Control flows outward at runtime, but the source dependency points inward because the implementation imports the interface. The composition root passes the concrete class in at startup."
      },
      {
        "question": "What is the difference between an entity and a use case?",
        "answer": "An entity holds rules that are true for the business regardless of the application, like 'a balance cannot go negative'. A use case holds rules specific to one application action, like 'transfer money', and coordinates entities and ports. Mixing them leads to duplicated rules or an anemic core."
      },
      {
        "question": "Your team says clean architecture is too much ceremony for a CRUD service. How do you respond?",
        "answer": "I would agree where there are no rules to protect: a thin handler over a table does not need rings. I would keep the split for areas with real logic (pricing, approvals, eligibility) and use a simpler structure elsewhere. The decision should follow where complexity and risk actually live, not a blanket rule."
      },
      {
        "question": "How do you test a use case, and what do fakes not cover?",
        "answer": "I inject in-memory fakes for the ports and assert on outputs and saved state, which runs in milliseconds and covers the rules. Fakes cannot cover SQL mapping, transactions or driver behavior, so each real adapter gets its own integration test against a real database, ideally in a container."
      },
      {
        "question": "A new requirement says a nightly job must run the same 'send reminders' logic currently triggered by an API call. What does your design make easy or hard?",
        "answer": "If the logic is in a use case with plain inputs, the job is just another thin outer-ring caller with its own wiring. If the logic is inside the HTTP controller or uses the request object, I would first extract it into a use case, which is a refactor I would do before adding the job."
      },
      {
        "question": "How do you stop the architecture from eroding over time?",
        "answer": "I automate the rule: an import-check test or lint rule in CI that fails on outward imports, plus code review focused on boundaries. I also keep the composition root small and obvious so engineers do not wire things ad hoc. Documentation alone does not hold up under deadlines."
      },
      {
        "question": "The customer's DBA wants to move from MySQL to Postgres mid-project. How does the architecture help, and where will it still hurt?",
        "answer": "Only the repository adapters and their migrations need to change, since the use cases and entities depend on the interface. It still hurts in SQL dialect differences, transaction and isolation behavior, performance characteristics and data migration, which is why adapter integration tests against both databases matter."
      }
    ],
    "relatedTopics": [
      "dependency-inversion",
      "hexagonal-architecture",
      "solid-principles",
      "domain-models",
      "dependency-injection"
    ],
    "keywords": [
      "clean architecture",
      "dependency rule",
      "use case",
      "entities",
      "composition root",
      "layers",
      "dependency inversion"
    ]
  },
  {
    "id": "hexagonal-architecture",
    "title": "Hexagonal architecture",
    "level": "intermediate",
    "description": "Phase 5 (Software architecture): the application core talks to the world only through ports, with adapters plugged in for each system, including legacy customer systems.",
    "explanation": "**Hexagonal architecture**, also called **ports and adapters** (Alistair Cockburn's original name), puts the application core in the middle and treats everything else as something plugged into it. The hexagon shape is only a drawing trick to show that there are many sides, not a top and a bottom.\n\nTwo vocabulary words carry the whole idea:\n- A **port** is an interface owned by the core that describes a conversation. It is written in the core's language, not the outside system's. 'Send an overdue notice to this person' is a port. 'POST /v3/mail/send with this JSON' is not.\n- An **adapter** is code that connects a port to a real technology. One port can have many adapters: an SMTP mailer, a vendor API mailer, a console mailer for development, a recording fake for tests.\n\nPorts come in two kinds, and getting this distinction right is the main skill:\n- **Driving (primary, inbound) ports** are how the world calls the core: 'place order', 'run the nightly job'. The adapters here are HTTP routes, CLI commands, queue consumers, scheduled triggers, test code. They are the callers.\n- **Driven (secondary, outbound) ports** are how the core calls the world: 'store this invoice', 'send mail', 'look up the customer in their ERP'. The adapters here are SQL repositories, SDK wrappers, HTTP clients. They are the callees.\n\nThe core never imports an adapter. The adapters import the core's port definitions. As with clean architecture, a **composition root** wires adapters to ports at startup. Hexagonal and clean architecture are close cousins: both protect the core by pointing dependencies inward. Hexagonal's emphasis is the symmetry (every external interaction is an adapter, whether it comes in or goes out) and the practical payoff that you can **run the entire application with all adapters faked**.\n\nThat payoff matters a great deal for a forward deployed engineer. Customer systems are the unreliable, undocumented, slowly changing part of the job: a legacy ERP with cryptic field names, a vendor API that rate-limits, a database you can only reach from their network. Put each one behind a port and an adapter, and you can develop and demo with fakes, test the core in memory, and replace or fix one integration without touching business logic. The adapter is also where you put the translation, retries, timeouts and error mapping, so the core only sees clean results and a small set of well-named failures. This protective translator has a name in domain-driven design: the **anti-corruption layer**.\n\nDesign ports around what the **core needs**, not what the **vendor offers**. If the port mirrors the vendor's API, you have only moved the dependency, and switching vendors still ripples through the core. A good test: could you describe the port to a business person without naming a product?\n\n**What actually goes wrong in production:**\n1. **Leaky ports.** The port returns the vendor's response object or error codes. Fix: return core types and throw or return core-named failures (`CustomerLookupUnavailable`), translated inside the adapter.\n2. **Adapter does business logic.** A price rule slips into the SQL repository or the controller and now exists in two places. Fix: adapters translate and transport only; rules live in the core.\n3. **Unreliable driven adapters with no policy.** The ERP times out and the whole request hangs. Fix: every adapter that crosses a network has an explicit timeout, a bounded retry for safe operations, and a clear failure the core can handle (second example).\n4. **Fake and real drift apart.** The in-memory fake accepts input the real adapter rejects, so tests pass and production fails. Fix: write one **contract test** and run it against every adapter, fake included (third example).\n5. **Port explosion.** A port per method, an adapter per class, nothing reads like a design. Fix: keep ports coarse, one per external collaborator or capability, and start with one adapter until a second is real.",
    "analogy": "A wall socket. Your lamp (the core) needs 'electricity' and defines the plug shape it expects. A power station, a generator or a battery pack can each provide an adapter for that socket, and the lamp never knows which one is behind the wall.",
    "examples": [
      {
        "title": "One port, two adapters, and a test double (runnable)",
        "code": "function makeNotifyOverdue({ invoices, mailer }) {\n  return async function notifyOverdue(today) {\n    const sent = [];\n    for (const invoice of invoices.findOverdue(today)) {\n      await mailer.send(invoice.email, \"Invoice \" + invoice.id + \" is overdue\");\n      sent.push(invoice.id);\n    }\n    return sent;\n  };\n}\n\nconst memoryInvoices = (rows) => ({\n  findOverdue: (today) => rows.filter((row) => row.due < today),\n});\n\nconst consoleMailer = {\n  send: async (to, text) => console.log(\"mail to \" + to + \": \" + text),\n};\n\nconst recordingMailer = () => {\n  const outbox = [];\n  return { outbox, send: async (to, text) => void outbox.push({ to, text }) };\n};\n\nconst rows = [\n  { id: \"I-1\", email: \"a@x.test\", due: \"2026-01-01\" },\n  { id: \"I-2\", email: \"b@x.test\", due: \"2026-12-01\" },\n];\n\n(async () => {\n  const fake = recordingMailer();\n  const testRun = makeNotifyOverdue({ invoices: memoryInvoices(rows), mailer: fake });\n  console.log(\"test:\", await testRun(\"2026-06-01\"), fake.outbox);\n\n  const realRun = makeNotifyOverdue({ invoices: memoryInvoices(rows), mailer: consoleMailer });\n  console.log(\"cli:\", await realRun(\"2026-12-31\"));\n})();",
        "explanation": "`notifyOverdue` is the core. It needs `invoices.findOverdue` and `mailer.send` and knows nothing else. The test run uses a recording fake to assert on what would be sent, and the CLI-style run uses a console adapter. The core is identical in both. In production you would add an SMTP or vendor adapter that implements the same `send`.",
        "walkthrough": [
          {
            "code": "function makeNotifyOverdue({ invoices, mailer }) { ... }",
            "explanation": "The core takes its two driven ports as arguments. It cannot reach for a global SMTP client because it was never given one."
          },
          {
            "code": "for (const invoice of invoices.findOverdue(today))",
            "explanation": "The core asks the storage port a question in business words: which invoices are overdue as of today?"
          },
          {
            "code": "await mailer.send(invoice.email, \"Invoice \" + invoice.id + \" is overdue\");",
            "explanation": "The core tells the mail port what to say. How it is delivered (SMTP, vendor API, console) is not its concern."
          },
          {
            "code": "const recordingMailer = () => { const outbox = []; ... }",
            "explanation": "A test adapter that records instead of sending. Tests assert on `outbox`."
          },
          {
            "code": "makeNotifyOverdue({ invoices: memoryInvoices(rows), mailer: fake })",
            "explanation": "The composition: choose adapters per environment. Same core, different wiring."
          }
        ]
      },
      {
        "title": "An adapter that wraps a flaky legacy system with retries and a clean failure (Python, runnable)",
        "language": "python",
        "code": "import time\n\nclass LegacyTimeout(Exception): pass\n\nclass CustomerLookupUnavailable(Exception): pass\n\nclass FlakyLegacyErp:\n    def __init__(self, failures):\n        self.failures = failures\n\n    def GET_CUST(self, code):\n        if self.failures > 0:\n            self.failures -= 1\n            raise LegacyTimeout(\"erp did not answer\")\n        return {\"CUST_NM\": \"ACME GMBH\", \"STAT\": \"A\"}\n\nclass ErpCustomerDirectory:\n    def __init__(self, erp, attempts=3, pause=0.0):\n        self.erp = erp\n        self.attempts = attempts\n        self.pause = pause\n\n    def find(self, code):\n        for attempt in range(1, self.attempts + 1):\n            try:\n                raw = self.erp.GET_CUST(code)\n                return {\"name\": raw[\"CUST_NM\"].title(), \"active\": raw[\"STAT\"] == \"A\"}\n            except LegacyTimeout:\n                time.sleep(self.pause * attempt)\n        raise CustomerLookupUnavailable(code)\n\ndef greeting(directory, code):\n    customer = directory.find(code)\n    return f\"Hello {customer['name']}\" if customer[\"active\"] else \"Account inactive\"\n\nprint(greeting(ErpCustomerDirectory(FlakyLegacyErp(failures=2)), \"C-9\"))\ntry:\n    greeting(ErpCustomerDirectory(FlakyLegacyErp(failures=5)), \"C-9\")\nexcept CustomerLookupUnavailable as error:\n    print(\"gave up after retries for\", error)",
        "explanation": "The core function `greeting` only asks a `directory` to `find` a customer. `ErpCustomerDirectory` hides the ERP's cryptic names (`CUST_NM`, `STAT`), converts them to the core's shape, retries timeouts a bounded number of times and finally raises one named failure. The fake ERP fails twice then succeeds in the first call and never succeeds in the second. Retrying is safe here because the lookup is a read; do not blindly retry writes without idempotency."
      },
      {
        "title": "A contract test that every adapter of a port must pass (runnable)",
        "code": "const assert = require(\"node:assert\");\n\nconst memoryStore = () => {\n  const data = new Map();\n  return { put: async (k, v) => void data.set(k, v), get: async (k) => data.get(k) ?? null };\n};\n\nconst jsonStringStore = () => {\n  let blob = \"{}\";\n  return {\n    put: async (k, v) => {\n      const all = JSON.parse(blob);\n      all[k] = v;\n      blob = JSON.stringify(all);\n    },\n    get: async (k) => JSON.parse(blob)[k] ?? null,\n  };\n};\n\nasync function storeContract(name, makeStore) {\n  const store = makeStore();\n  assert.strictEqual(await store.get(\"missing\"), null, name + \": missing key returns null\");\n  await store.put(\"k\", { n: 1 });\n  assert.deepStrictEqual(await store.get(\"k\"), { n: 1 }, name + \": round trip\");\n  await store.put(\"k\", { n: 2 });\n  assert.deepStrictEqual(await store.get(\"k\"), { n: 2 }, name + \": overwrite\");\n  console.log(name, \"satisfies the contract\");\n}\n\n(async () => {\n  await storeContract(\"memory\", memoryStore);\n  await storeContract(\"json\", jsonStringStore);\n})();",
        "explanation": "Both the in-memory store and the JSON-string store run through the same checks: missing keys return null, values round-trip, overwrite works. A SQL or Redis adapter would be added to the same list. This is how you stop a fake from drifting away from the real thing."
      }
    ],
    "howItWorks": "At startup the composition root builds the adapters and hands them to the core. At runtime:\n1. A **driving adapter** (an HTTP route, a queue consumer) receives something technical and translates it into a call on a driving port, in the core's language.\n2. The core applies business rules and, when it needs the outside world, calls a **driven port**.\n3. A **driven adapter** performs the real work (SQL, HTTP, SDK call) and translates results and errors back into core terms.\n4. The core returns a result and the driving adapter formats it for its audience.\n\nBecause both sides are adapters, tests can play the role of the driving adapter too: call the driving port directly with fake driven adapters and assert on results. Many teams keep a few thin end-to-end tests with real adapters on top of a large number of fast core tests.\n\nWhere to put policy: **timeouts, retries, circuit breakers, caching, rate limiting and mapping** belong in the driven adapter (or a decorator around it), because they are properties of talking to that particular system. **Business decisions** about what to do when the system is unavailable (queue it, show a message, use a default) belong in the core, expressed as a handled failure.",
    "diagram": "   driving adapters                         driven adapters\n   (they call the core)                     (the core calls them)\n\n   HTTP route  ---+                    +--> SQL repository\n   CLI command ---+    +----------+    +--> Vendor mail API\n   Queue worker --+--> |   PORT   |    |\n   Test code   ---+    |          |    +--> Legacy ERP (via ACL)\n                       |   CORE   | ---+\n                       | (rules)  |    +--> In-memory fake (tests)\n                       |   PORT   |\n                       +----------+\n\n   driving port: \"place order\"      (offered by the core)\n   driven port:  \"OrderStore\"       (needed by the core)\n   Dependencies point at the core; adapters import the ports.",
    "whyItExists": "Applications used to be built top-down from the user interface or bottom-up from the database, which made business logic hard to test and tied to whichever technology came first. Cockburn proposed treating every external interaction symmetrically so the application can be driven equally well by users, programs, automated tests and batch scripts, and developed before the final database or UI exists. For integration-heavy work, the same structure gives each unreliable external system a single home for its quirks, so a change on the customer's side stays a local fix.",
    "whenToUse": "Use it when the application talks to several external systems you do not control, when you need the same logic reachable from multiple triggers (API, queue, schedule), when you want fast reliable tests of the core, or when a vendor or database choice is still open. It is especially valuable for integrations with legacy customer systems, where the adapter doubles as an anti-corruption layer. It also pairs naturally with domain-driven design and with a modular monolith.",
    "whenNotToUse": "Do not wrap every library in a port. A date library, a logger or a JSON parser rarely needs swapping, and a port around it is noise. Skip the structure for tiny scripts, throwaway prototypes, or services that are purely a pass-through between one API and one table. Fewer, coarser ports beat many speculative ones; add a port the day a second implementation or a hard-to-test dependency appears.",
    "commonMistakes": [
      "Designing the port as a copy of the vendor SDK. Swapping vendors then still changes the core, because the core speaks the vendor's language.",
      "Letting adapter-specific types or exceptions cross the port, for example a driver error that the core must catch by name.",
      "Putting business rules in adapters (a discount in the SQL query, validation only in the controller) so the logic is duplicated and untested.",
      "Retrying non-idempotent writes inside an adapter without an idempotency key, which turns a timeout into a duplicate charge or a duplicate record.",
      "Having only a fake adapter and never running the real one in tests, so integration bugs appear in production. Use contract tests and a small set of real-adapter tests.",
      "Creating a port and adapter for every class, which makes the system harder to read without making it more flexible.",
      "Mixing up driving and driven: making the core call the HTTP framework (driving) like a service, which reverses the intended dependency."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For a 'send invoice reminders' feature, list its driving ports and its driven ports, and classify each adapter (HTTP route, cron trigger, SMTP, SQL, test fake) as driving or driven. Draw the hexagon."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a `PaymentGateway` port with a `charge(amount, reference)` method, a fake adapter and a second adapter that fails randomly. Write a core function that handles the failure by marking the order 'payment pending' instead of crashing."
      },
      {
        "difficulty": "Medium",
        "prompt": "Apply it in a mini-project: a nightly sync that reads customers from a fake legacy ERP adapter and writes to a database adapter. Build it so the same core runs from a CLI command and from a scheduled trigger, with the ERP wrapped in a timeout and bounded retries."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: make the fake ERP time out, return malformed records, return duplicates and respond slowly. Verify the core never sees raw ERP fields, that failures surface as named errors, that retries are bounded, and that a second run of the sync does not duplicate data."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page integration runbook for one adapter: what the port means, how the adapter maps fields and errors, its timeout and retry policy, the contract test and how to run it, how to run the app with all fakes, and what to check first when the customer's system is down."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between a port and an adapter?",
        "answer": "A port is an interface owned by the core that expresses a need or an offer in business terms. An adapter is concrete code that connects a port to a technology, such as SQL, an SDK or an HTTP route. One port can have many adapters, which is what makes swapping and faking easy."
      },
      {
        "question": "What are driving and driven adapters? Give examples.",
        "answer": "Driving (inbound) adapters call the core: an HTTP route, a CLI command, a queue consumer, a test. Driven (outbound) adapters are called by the core: a repository, a mail sender, an ERP client. Keeping the two kinds straight tells you which way objects are wired and who owns the interface."
      },
      {
        "question": "How is hexagonal architecture different from clean architecture?",
        "answer": "They share the core idea that dependencies point inward and the core is isolated. Clean architecture prescribes concentric layers (entities, use cases, adapters, frameworks), while hexagonal emphasizes symmetric ports and adapters on every side. In practice many teams combine them and the distinction is mostly vocabulary."
      },
      {
        "question": "A customer's legacy API returns cryptic field names and times out under load. Where do you handle that and how?",
        "answer": "In a driven adapter behind a port expressed in our own terms. The adapter maps fields into our model, sets an explicit timeout, retries safe reads a bounded number of times and raises one named failure. The core decides what to do on that failure, such as queueing the work or showing a message."
      },
      {
        "question": "How do you stop a fake adapter from drifting from the real one?",
        "answer": "I write a contract test suite for the port and run it against every adapter, including the fake and the real one (the real one against a test instance or container). If the fake accepts input the real one rejects, the contract test catches it. I also keep a few end-to-end checks with real adapters."
      },
      {
        "question": "When would you not introduce a port?",
        "answer": "When there is only one realistic implementation and no testing pain, such as a logger or a date library, or in a throwaway script. I add the port when a second implementation, a vendor risk or a hard-to-test dependency appears. Speculative ports add indirection with no payoff."
      },
      {
        "question": "Your adapter retries a 'create invoice' call after a timeout and customers get duplicate invoices. What went wrong and what do you do?",
        "answer": "A timeout does not mean the request failed; the first call may have succeeded, so a blind retry duplicated it. I would add an idempotency key sent with the request (or a lookup before retry), retry only operations that are safe or idempotent, and clean up the duplicates with a reconciliation script."
      },
      {
        "question": "How would you demo the whole application to a customer before their systems are reachable?",
        "answer": "Wire the composition root with fake adapters that return realistic canned data, including a few failures, and run the real core and UI against them. Because the core only sees ports, the demo exercises real business logic. When access arrives, I swap in the real adapters one at a time and run the contract tests."
      }
    ],
    "relatedTopics": [
      "clean-architecture",
      "dependency-inversion",
      "domain-driven-design",
      "dependency-injection",
      "design-patterns"
    ],
    "keywords": [
      "hexagonal architecture",
      "ports and adapters",
      "driving adapter",
      "driven adapter",
      "anti-corruption layer",
      "contract test",
      "composition root"
    ]
  },
  {
    "id": "domain-driven-design",
    "title": "Domain-driven design",
    "level": "intermediate",
    "description": "Phase 5 (Software architecture): shape the code around the customer's business language and rules, with aggregates that protect invariants.",
    "explanation": "**Domain-driven design (DDD)**, introduced by Eric Evans, is an approach for software where the hard part is the business itself: insurance rules, logistics, billing, clinical workflows. The **domain** is the area of business the software serves. DDD says: learn it deeply with the people who live it, put that knowledge in the code using their words, and keep the model honest as you learn more.\n\nDDD has two halves. **Strategic design** is about the big picture: how to split a large domain into parts (**bounded contexts**, next topic) and how those parts relate. **Tactical design** is about the building blocks inside one part. This topic focuses on the tactical blocks and the language that drives them.\n\n**Ubiquitous language** is the foundation: one shared vocabulary used by developers and domain experts in conversations, documents, tickets and code. If the warehouse calls it a 'pick wave' and your code says `BatchJob`, translation errors are guaranteed. A forward deployed engineer sits exactly at this seam, so listening for the customer's real words and refusing to invent synonyms is a core skill. When a word changes meaning between two teams, that is a signal for a boundary.\n\nThe tactical building blocks:\n- **Entity**: an object defined by a lasting **identity**, not its attributes. Order O-1 is the same order after its lines change.\n- **Value object**: defined entirely by its values, immutable, with no identity. `Money(500, EUR)` equals any other `Money(500, EUR)`. Use them to kill primitive obsession (a bare number for money invites currency bugs).\n- **Aggregate**: a cluster of entities and value objects treated as one unit for changes, with one **aggregate root** that is the only entry point. The root enforces **invariants**, rules that must always be true ('an order total equals the sum of its lines', 'a placed order cannot be edited').\n- **Repository**: loads and saves whole aggregates, so the core sees something like an in-memory collection.\n- **Domain service**: a business operation that does not naturally belong to one entity (for example, transferring between two accounts).\n- **Domain event**: a fact that happened, named in the past tense (`OrderPlaced`, `TicketResolved`), which other parts can react to.\n\n**Aggregate design rules of thumb** are where most real-world pain is decided:\n1. Keep aggregates **small**. Include only what must be consistent together within one transaction.\n2. Change **one aggregate per transaction**. Coordinate others with domain events and eventual consistency.\n3. Reference other aggregates **by id**, not by holding the object, so aggregates do not drag each other into every load and lock.\n4. Everything outside talks to the **root only**, never to its inner parts.\n5. Protect invariants **inside** the aggregate so no caller can forget a check.\n\n**Is it worth it?** DDD pays off when the domain is complex and the rules change often. It costs time: workshops with experts, careful modelling, and refactoring the model when you learn something new. For a simple data-entry app, tactical patterns are overhead. Also be honest about a common failure: teams adopt the vocabulary (aggregate, repository, factory) and skip the learning, ending up with the same anemic tables wearing new names. The point is the model and the language, not the class names.\n\n**What actually goes wrong in production:**\n1. **Anemic domain model.** Entities are getters and setters, and rules live in services and controllers, so each caller re-implements them differently. Fix: move invariants onto the aggregate so invalid states cannot be constructed (first example).\n2. **Giant aggregates.** An `Account` aggregate holding every transaction is loaded and locked on each change, and concurrent users collide constantly. Fix: shrink the aggregate; keep history as a separate aggregate or query model referenced by id.\n3. **Lost updates under concurrency.** Two operators resolve the same ticket at the same time and the last write wins silently. Fix: optimistic concurrency with a version number on the aggregate, and retry or report a conflict (third example).\n4. **Cross-aggregate transactions.** One request changes three aggregates in one database transaction and now deadlocks and scales poorly. Fix: change one, publish an event, and let the others react, accepting eventual consistency (see the outbox pattern for reliable publishing).\n5. **Language drift.** Code says `Client`, the customer says `Account holder`, support tickets say `User`. Fix: keep a living glossary agreed with the customer, rename code when the language is corrected, and treat a vocabulary dispute as a modelling discovery rather than a nuisance.",
    "analogy": "Think of a sports league handbook. Everyone, from referees to fans, uses the same words (offside, foul, extra time) and the same rules, and one referee (the aggregate root) is the only one who can rule on a play. Nobody gets to invent a private meaning of 'foul'.",
    "examples": [
      {
        "title": "A value object and an aggregate that guards its invariants (runnable)",
        "code": "class Money {\n  constructor(cents, currency) {\n    if (!Number.isInteger(cents)) throw new TypeError(\"cents must be an integer\");\n    this.cents = cents;\n    this.currency = currency;\n    Object.freeze(this);\n  }\n  add(other) {\n    if (other.currency !== this.currency) throw new Error(\"currency mismatch\");\n    return new Money(this.cents + other.cents, this.currency);\n  }\n  equals(other) {\n    return this.cents === other.cents && this.currency === other.currency;\n  }\n}\n\nclass Order {\n  #lines = [];\n  #status = \"open\";\n  addLine(sku, price, quantity) {\n    if (this.#status !== \"open\") throw new Error(\"cannot change a \" + this.#status + \" order\");\n    if (quantity < 1) throw new RangeError(\"quantity must be at least 1\");\n    this.#lines.push(new Money(price.cents * quantity, price.currency));\n  }\n  total() {\n    return this.#lines.reduce((sum, line) => sum.add(line), new Money(0, \"EUR\"));\n  }\n  place() {\n    if (this.#lines.length === 0) throw new Error(\"an order needs at least one line\");\n    this.#status = \"placed\";\n  }\n}\n\nconst order = new Order();\norder.addLine(\"pen\", new Money(150, \"EUR\"), 4);\norder.addLine(\"pad\", new Money(300, \"EUR\"), 1);\nconsole.log(order.total().cents);\norder.place();\ntry { order.addLine(\"ink\", new Money(900, \"EUR\"), 1); } catch (e) { console.log(\"rejected:\", e.message); }\nconsole.log(new Money(5, \"EUR\").equals(new Money(5, \"EUR\")));",
        "explanation": "`Money` is immutable and compares by value, and it refuses to add different currencies. `Order` is an aggregate root: lines can only be added through it, the status check blocks changes after placing, and an empty order cannot be placed. Private fields (`#lines`) stop outside code from bypassing the rules.",
        "walkthrough": [
          {
            "code": "class Money { constructor(cents, currency) { ... Object.freeze(this); } }",
            "explanation": "A value object is immutable. Using integer cents avoids floating-point rounding errors with money."
          },
          {
            "code": "add(other) { if (other.currency !== this.currency) throw new Error(\"currency mismatch\"); ... }",
            "explanation": "The rule 'you cannot add euros to dollars' lives with the type, so no caller can forget it."
          },
          {
            "code": "class Order { #lines = []; #status = \"open\"; }",
            "explanation": "The aggregate root hides its internal state. The only way to change it is through its methods."
          },
          {
            "code": "addLine(sku, price, quantity) { if (this.#status !== \"open\") throw ...; }",
            "explanation": "An invariant: a placed order cannot change. Every caller gets this check automatically."
          },
          {
            "code": "place() { if (this.#lines.length === 0) throw ...; this.#status = \"placed\"; }",
            "explanation": "A state transition guarded by a business rule, named in the business's words."
          }
        ]
      },
      {
        "title": "Optimistic concurrency and a domain event on an aggregate (Python, runnable)",
        "language": "python",
        "code": "class ConcurrentModification(Exception): pass\n\n\nclass Ticket:\n    def __init__(self, ticket_id, status, version):\n        self.id, self.status, self.version, self.events = ticket_id, status, version, []\n\n    def resolve(self, note):\n        if self.status != \"open\":\n            raise ValueError(f\"cannot resolve a {self.status} ticket\")\n        if not note.strip():\n            raise ValueError(\"a resolution note is required\")\n        self.status = \"resolved\"\n        self.events.append((\"TicketResolved\", self.id))\n\n\nclass TicketRepository:\n    def __init__(self):\n        self.rows = {\"T-1\": {\"status\": \"open\", \"version\": 0}}\n\n    def load(self, ticket_id):\n        row = self.rows[ticket_id]\n        return Ticket(ticket_id, row[\"status\"], row[\"version\"])\n\n    def save(self, ticket):\n        if self.rows[ticket.id][\"version\"] != ticket.version:\n            raise ConcurrentModification(ticket.id)\n        self.rows[ticket.id] = {\"status\": ticket.status, \"version\": ticket.version + 1}\n\n\nrepo = TicketRepository()\nfirst, second = repo.load(\"T-1\"), repo.load(\"T-1\")\nfirst.resolve(\"fixed config\")\nrepo.save(first)\nprint(\"first saved:\", repo.rows[\"T-1\"], first.events)\nsecond.resolve(\"restarted service\")\ntry:\n    repo.save(second)\nexcept ConcurrentModification as error:\n    print(\"lost the race on\", error, \"- reload and retry\")",
        "explanation": "The failure case: two people load the same ticket, both resolve it, and the repository refuses the second save because the stored version moved on. The aggregate also records a `TicketResolved` event for other parts of the system to react to. The loser reloads and sees the ticket is already resolved. Real repositories enforce the version check inside the database write (for example an UPDATE with a version condition)."
      }
    ],
    "howItWorks": "A typical DDD loop on a project:\n1. **Discover** the language through conversations and examples with domain experts (event storming workshops are a popular technique: put business events on sticky notes in time order).\n2. **Model** the concepts as entities, value objects and aggregates, deciding which rules are invariants of which aggregate.\n3. **Implement** the model in plain code with no framework types, behind repositories and ports.\n4. **Refine**: when the code and the experts disagree, change the model and the words, not just the code.\n\nA **use case** (application service) loads an aggregate through a repository, calls a method on the root, saves it, and publishes the domain events the aggregate collected. The aggregate itself does no I/O. This keeps it fast to test: construct, call, assert, with no database.\n\n**Consistency boundary:** inside one aggregate, rules are enforced immediately and atomically. Between aggregates, consistency is eventual: a domain event is published (reliably, often via the outbox pattern) and a handler updates the other aggregate in its own transaction. Choosing this boundary is the central design decision.",
    "diagram": "   Order (aggregate root)                 OrderRepository\n  +-----------------------------+         load(id)  -> Order\n  | id, status, version         |         save(order)\n  |  +-----------------------+  |\n  |  | OrderLine (entity)    |  |         other aggregates\n  |  |  sku, qty, Money      |  |         referenced by id only:\n  |  +-----------------------+  |           customerId, shipmentId\n  | place(), addLine(), ...     |\n  +--------------+--------------+\n                 | collects\n                 v\n        OrderPlaced (domain event) --> handlers (other aggregates,\n                                       emails, read models)\n\n  Rule: one aggregate per transaction; talk to the root only.",
    "whyItExists": "Many software failures are not coding failures but misunderstandings: developers built what they thought the business meant. DDD attacks that gap by making the shared language and the business rules the center of the code, so experts can read the model and spot mistakes. The tactical patterns exist to keep rules enforceable in one place under concurrency. For embedded engineers it is a method for learning a customer's domain quickly and recording that understanding in a form that survives handover.",
    "whenToUse": "Use DDD where the domain is genuinely complex and valuable: pricing and billing, claims, scheduling, compliance workflows, anything with many rules that experts argue about. It helps when requirements keep changing because the business is still figuring itself out, and when the system must be understood by non-developers. Apply the full tactical toolkit only to the core domain and keep supporting areas simple.",
    "whenNotToUse": "Do not use full DDD for CRUD, reporting dashboards, glue code or short-lived tools where the rules are trivial and data is the point; plain tables and a thin API are faster and clearer. Avoid it when you cannot get access to domain experts, since the modelling depends on conversation. A pragmatic alternative is to adopt only the cheap pieces, the ubiquitous language and value objects, and skip aggregates and events until the rules justify them.",
    "commonMistakes": [
      "Adopting the vocabulary (repositories, factories, aggregates) without talking to domain experts, so the model reflects developer assumptions.",
      "Building an anemic model: public setters and rules scattered across services, so invariants are enforced in some code paths and not others.",
      "Making aggregates too big by including everything related, which causes load cost, lock contention and merge conflicts.",
      "Holding direct object references between aggregates instead of ids, so loading one pulls in a graph and transactions silently span several.",
      "Using primitives for domain concepts (a string for an email, a float for money) instead of small value objects with validation.",
      "Skipping concurrency control, so concurrent edits overwrite each other with no error.",
      "Modelling the database tables instead of the behavior, then calling the result 'the domain model'."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take a domain you know (a library, a hotel booking). List five terms in the ubiquitous language. Classify each noun as entity, value object, or aggregate root and justify one classification where you hesitated."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a `Booking` aggregate with rules: dates must be valid, cannot be modified after check-in, and cancellation is allowed only before a deadline. Add a `DateRange` value object and unit tests that try to break each rule."
      },
      {
        "difficulty": "Medium",
        "prompt": "Apply it in a mini-project: a returns-and-refunds service for a fictional shop. Model `ReturnRequest` as an aggregate, have it emit `ReturnApproved`, and let a separate handler create a `Refund` aggregate referenced by id. Keep each use case to one aggregate per transaction."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: run two concurrent updates on the same aggregate, an approval that arrives twice, and a handler that fails halfway after the event is published. Verify version conflicts are detected, duplicates are harmless (idempotent handler) and nothing is silently lost."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page domain glossary and aggregate map for the project: each term with its meaning and who confirmed it, each aggregate with its invariants and what it references by id, each domain event with its trigger and consumers, and the open questions you still need an expert to answer."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between an entity and a value object?",
        "answer": "An entity has an identity that persists as its attributes change, like an order or a customer. A value object has no identity and is defined by its values, is immutable and is replaceable, like money or a date range. Preferring value objects makes code safer because they carry their own validation and cannot be mutated by accident."
      },
      {
        "question": "What is an aggregate and why does it matter?",
        "answer": "An aggregate is a cluster of objects with one root, treated as a single unit for consistency and persistence. The root enforces invariants so rules hold after every change, and each transaction should change one aggregate. It matters because it defines where strong consistency is guaranteed and where eventual consistency begins."
      },
      {
        "question": "What is ubiquitous language and how do you build it on a customer project?",
        "answer": "It is the shared vocabulary used by developers and domain experts in speech and in code. I build it by listening to how experts describe real scenarios, writing a glossary they confirm, using those exact terms in names, and renaming code when they correct me. Disagreements over a word often reveal separate contexts."
      },
      {
        "question": "Two users edit the same record and one change silently disappears. How do you fix that in a DDD model?",
        "answer": "I would add optimistic concurrency with a version on the aggregate, and have the repository's save fail if the stored version differs. The application layer then retries after reloading, or reports a conflict to the user. A pessimistic lock is an alternative but reduces throughput and risks deadlocks."
      },
      {
        "question": "Why reference other aggregates by id instead of object reference?",
        "answer": "It keeps aggregates small and independent: loading one does not pull in a graph, transactions do not silently span several, and boundaries stay clear. If you need data from another aggregate, you load it explicitly or use a read model. It also makes later extraction into a separate service possible."
      },
      {
        "question": "Someone wants to update three aggregates in a single database transaction. What do you say?",
        "answer": "I would ask which invariant truly requires atomicity across them. Usually it does not, and a domain event with an idempotent handler gives eventual consistency with better scalability and less lock contention. If the rule really needs atomicity, the three probably belong in one aggregate, or the model needs rethinking."
      },
      {
        "question": "When would you not use DDD?",
        "answer": "For simple CRUD, admin tools, dashboards and glue code where the value is in the data rather than in complex rules. There the modelling effort will not pay back. I would still use clear naming and value objects where cheap, and reserve the full toolkit for the core domain."
      },
      {
        "question": "How do you know if you have an anemic domain model, and does it always have to be fixed?",
        "answer": "Symptoms are entities with only getters and setters and all logic in services, with the same rule duplicated or missing across code paths. It should be fixed where the rules are important or changing, by moving invariants onto the aggregate. In simple areas an anemic model is acceptable and honest; forcing behavior into trivial data adds nothing."
      }
    ],
    "relatedTopics": [
      "bounded-contexts",
      "domain-models",
      "event-driven-architecture",
      "outbox-pattern",
      "clean-architecture"
    ],
    "keywords": [
      "domain-driven design",
      "ubiquitous language",
      "aggregate",
      "value object",
      "entity",
      "domain event",
      "invariant",
      "repository"
    ]
  },
  {
    "id": "bounded-contexts",
    "title": "Bounded contexts",
    "level": "intermediate",
    "description": "Phase 5 (Software architecture): split a large system into areas where each term has exactly one meaning, and define how the areas talk to each other.",
    "explanation": "A **bounded context** is an explicit boundary inside which one model, and the words used with it, have a single consistent meaning. Outside the boundary the same word may mean something else, and that is fine. It is the central idea of strategic domain-driven design.\n\nWhy not one model for the whole company? Because it does not work. In Sales, a 'Customer' is a lead with a contact person and a deal stage. In Billing, a 'Customer' is a paying account with a tax id and a payment method. In Support it is a person with open tickets and a plan. If you force one `Customer` class to serve all three, it grows hundreds of fields, every team fears changing it, and every field has a half-true meaning. Splitting into three smaller, honest models is cheaper than maintaining one confused one.\n\nA bounded context is **not** automatically a microservice, a repository, or a database. It is a **modelling and language boundary**. It is commonly implemented as a module in a modular monolith, or as a service, or as a separate schema. Often the best first step is the cheap one: separate modules with an enforced public interface. You can promote a context to its own service later if you have a real reason (independent scaling, team ownership, release cadence).\n\nContexts must still cooperate, and the **context map** documents how. Common relationship patterns (names from Evans' book):\n- **Customer/Supplier**: the upstream context supplies what the downstream needs, and they negotiate the contract.\n- **Conformist**: the downstream just accepts the upstream's model (common when the upstream is a big vendor).\n- **Anti-corruption layer (ACL)**: the downstream builds a translator so a foreign or legacy model cannot leak into its own.\n- **Shared kernel**: two contexts share a small, jointly owned piece of model. Use sparingly; it couples release cycles.\n- **Open host service / published language**: an upstream exposes a stable, documented protocol for many consumers.\n- **Separate ways**: contexts deliberately do not integrate.\n\n**How to find boundaries:** follow the language. When the same word means different things to two groups, when two teams cannot agree on a definition, when rules for one concept change for different reasons, or when parts of the business have different owners and rates of change, you likely have two contexts. Event storming and listening for 'well, it depends who you ask' are practical tools. Align boundaries with business capabilities and team ownership, not with technical layers (a 'database layer' is never a context).\n\n**How contexts communicate:** through explicit contracts, not shared tables. Options: synchronous API calls (simple, but the caller depends on the callee being up), or asynchronous domain events (looser coupling, but eventual consistency and more moving parts). Whatever you pick, **translate at the border**: each side keeps its own model, and a translator maps between them (first example). Identifiers are the usual bridge: Billing keeps `accountId` equal to Sales' customer id, and nothing more.\n\n**What actually goes wrong in production:**\n1. **The shared database.** Two contexts read and write the same tables 'for convenience', so a column change in one breaks the other and the boundary exists only on the diagram. Fix: each context owns its data; others get it through an API, events or a read replica of a published view.\n2. **The god model.** A single `Customer` or `Order` type is imported everywhere. Fix: define per-context models and translate, accepting some duplication of data.\n3. **Legacy leakage.** The customer's ERP uses status code `X` and your code starts branching on ERP codes everywhere. Fix: an anti-corruption layer that maps to your model and fails loudly on values it does not understand (second example).\n4. **Chatty synchronous coupling.** Context A calls B, which calls C, for every request, and a slow C takes everything down. Fix: cache or replicate the data you need through events, use timeouts and fallbacks, and ask whether the cut is in the wrong place.\n5. **Wrong boundaries.** Contexts split along technical lines force every feature to touch four of them. Fix: if changes constantly cross a boundary, merge or redraw it. Boundaries are hypotheses to revisit, and moving them early is cheap compared with moving them after years of data.",
    "analogy": "Think of the word 'bank'. In a conversation about rivers it means a slope of earth, in finance an institution. Each conversation is a bounded context. You do not need one global definition of 'bank'; you need to know which conversation you are in and translate when you walk from one to the other.",
    "examples": [
      {
        "title": "Two models of 'customer' with a translator at the border (runnable)",
        "code": "const salesCustomer = { id: \"c-7\", companyName: \"Acme\", contact: \"Lena\", stage: \"won\" };\n\nfunction toBillingAccount(customer) {\n  if (customer.stage !== \"won\") throw new Error(\"only won deals become billing accounts\");\n  return { accountId: customer.id, legalName: customer.companyName, paymentMethod: null, status: \"pending-setup\" };\n}\n\nfunction billingAddsPayment(account, method) {\n  return { ...account, paymentMethod: method, status: \"active\" };\n}\n\nconst account = billingAddsPayment(toBillingAccount(salesCustomer), \"sepa\");\nconsole.log(account);\n\ntry {\n  toBillingAccount({ ...salesCustomer, stage: \"lead\" });\n} catch (error) {\n  console.log(\"refused at the boundary:\", error.message);\n}",
        "explanation": "Sales and Billing each have their own idea of a customer. `toBillingAccount` is the translator: it takes a Sales record, refuses anything that is not a won deal, and creates a Billing account with only what Billing needs, reusing the id as the link. Billing never imports Sales' type and Sales never sees `paymentMethod`.",
        "walkthrough": [
          {
            "code": "const salesCustomer = { id: \"c-7\", companyName: \"Acme\", contact: \"Lena\", stage: \"won\" };",
            "explanation": "Sales' model: a company with a contact and a deal stage. Fields reflect what a sales team cares about."
          },
          {
            "code": "function toBillingAccount(customer) { ... }",
            "explanation": "The translator, living at the boundary. It maps names (`companyName` becomes `legalName`) and adds Billing-only state."
          },
          {
            "code": "if (customer.stage !== \"won\") throw new Error(...)",
            "explanation": "A business rule at the boundary: only won deals become billable. Leads never leak into Billing."
          },
          {
            "code": "return { accountId: customer.id, ..., paymentMethod: null, status: \"pending-setup\" };",
            "explanation": "The only shared thing is the identifier. Everything else is Billing's own model."
          },
          {
            "code": "billingAddsPayment(account, method)",
            "explanation": "Billing then evolves its model independently, for example adding a payment method, without any change in Sales."
          }
        ]
      },
      {
        "title": "An anti-corruption layer for a legacy record that fails loudly (Python, runnable)",
        "language": "python",
        "code": "KNOWN_STATUS = {\"A\": \"active\", \"S\": \"suspended\", \"C\": \"closed\"}\n\n\nclass UntranslatableRecord(Exception):\n    pass\n\n\ndef translate_customer(raw):\n    try:\n        status = KNOWN_STATUS[raw[\"STAT\"]]\n        return {\"id\": str(raw[\"CUST_ID\"]), \"name\": raw[\"CUST_NM\"].strip().title(), \"status\": status}\n    except KeyError as missing:\n        raise UntranslatableRecord(f\"unmapped or missing field {missing}\") from None\n\n\ngood = {\"CUST_ID\": 42, \"CUST_NM\": \" ACME GMBH \", \"STAT\": \"A\"}\nbad = {\"CUST_ID\": 43, \"CUST_NM\": \"BETA\", \"STAT\": \"X\"}\nprint(translate_customer(good))\ntry:\n    translate_customer(bad)\nexcept UntranslatableRecord as error:\n    print(\"quarantined record 43:\", error)",
        "explanation": "The legacy system uses cryptic keys and status letters. The translator maps known values and raises a named error for anything unmapped, so a record with status `X` is quarantined instead of silently becoming wrong data. In a real pipeline the failed records go to a review queue and the count is monitored."
      },
      {
        "title": "A context map sketch (diagram, not runnable)",
        "language": "text",
        "code": " +-------------------+  customer/supplier  +-------------------+\n |      Sales        | ------------------> |     Billing       |\n | Customer = lead   |  (Sales publishes   | Account = payer   |\n | + contact person  |   DealWon events)   | + payment method  |\n +-------------------+                     +---------+---------+\n          ^                                          |\n          | shared kernel (only the                  | published language\n          | CurrencyCode type)                       | (invoice events)\n          v                                          v\n +-------------------+                     +-------------------+\n |    Catalog        |                     |   Reporting       |\n | Product = SKU,    |                     | conformist: reads |\n | price list        |                     | Billing's shape   |\n +-------------------+                     +-------------------+\n                    +-------------------+\n   legacy ERP -->   |  ACL (translator) | --> Billing / Catalog\n   (CUST_NM, STAT)  +-------------------+",
        "explanation": "A text map of four contexts and a legacy ERP. Arrows show who depends on whom, with the relationship pattern named. Drawing this on a whiteboard with the customer's teams is often the most valuable single artifact of an engagement: it shows who owns what, where translation is needed, and where a change will ripple."
      }
    ],
    "howItWorks": "Practical steps to introduce bounded contexts:\n1. **List the language.** Collect the key nouns and note where meanings differ by team.\n2. **Draw candidate boundaries** around areas with their own vocabulary, rules, owners and rate of change.\n3. **Choose the physical form.** Start with modules in one deployable unit with a public interface per module; extract services only for concrete reasons.\n4. **Define each border contract**: API or events, the published language, who is upstream, and which relationship pattern applies.\n5. **Build translators** at the borders, keep data ownership per context, and test the contract.\n\n**Integration through events:** the upstream publishes facts (`DealWon`) in a documented schema. The downstream subscribes, translates into its own model, and acts in its own transaction. Consumers must tolerate duplicates and out-of-order delivery (idempotent handlers) and the schema needs versioning, because it is now a public contract.\n\n**Data duplication is expected.** Billing storing the company name copied from Sales is not a bug; it is the price of autonomy. Decide who is the source of truth for each fact and how copies are refreshed (event, periodic sync) and how stale they are allowed to be.",
    "diagram": "   Sales context          Billing context        Support context\n  +--------------+       +----------------+     +----------------+\n  | Customer     |       | Account        |     | Requester      |\n  |  lead,       | event | legalName,     |     |  tickets, plan |\n  |  contact     |------>| paymentMethod  |     +-------+--------+\n  +------+-------+       +--------+-------+             ^\n         |                        ^                     |\n         v                        |  translator (ACL)   |\n   public API / events            +------+--------------+\n         ^                               |\n         |                         +-----+------+\n   shared id only                  | legacy ERP |\n   (c-7 == accountId)              | CUST_NM... |\n                                   +------------+\n\n   Same real-world person, three models, one id as the bridge.",
    "whyItExists": "Large models fail under their own weight: one definition cannot satisfy every team, and every change becomes a negotiation with everyone. Explicit boundaries let each team model its part accurately and change it independently, while the context map keeps the integration points visible. They also give a rational basis for splitting a monolith, assigning team ownership and deciding which systems need a translator, instead of drawing service boundaries from technology habits.",
    "whenToUse": "Use bounded contexts when a system serves several business areas with different vocabularies, when multiple teams work on the same product, when you are integrating with legacy or vendor systems whose models should not infect yours, or before splitting a monolith. In a customer engagement, sketch the context map early to find who owns which data and where the awkward translations will be.",
    "whenNotToUse": "For a small system with one team and one vocabulary, a single context is correct and splitting it adds integration cost for nothing. Do not turn every context into a microservice by default: network calls, distributed transactions and operational load are real costs. If a boundary is drawn and every feature still touches both sides, the boundary is probably wrong; merge them or redraw it instead of adding more integration.",
    "commonMistakes": [
      "Equating a bounded context with a microservice, then paying distributed-systems costs for a distinction that was only about language.",
      "Sharing a database or tables across contexts, so the boundary exists on paper but every schema change is a cross-team incident.",
      "Using one canonical company-wide model for Customer or Order and importing it everywhere.",
      "Drawing boundaries by technical layer (API, services, database) instead of by business capability and language.",
      "Letting a legacy system's codes and field names leak into the core model instead of translating at the border.",
      "Integrating synchronously in long chains so one slow context takes down the rest, with no timeouts or fallbacks.",
      "Treating the first set of boundaries as permanent; never revisiting them when features keep crossing them."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Pick the word 'order' (or 'product', 'user') and write what it means to three different departments of a company. State whether you would use one model or several, and why."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement two small modules, Catalog and Cart, each with its own `Product` shape. Add a translator at the border and make sure Cart does not import anything from Catalog except through a public function."
      },
      {
        "difficulty": "Medium",
        "prompt": "Apply it in a mini-project: model an e-commerce back office with Sales, Billing and Shipping contexts. Connect them with `OrderPlaced` and `PaymentReceived` events and keep each context's data private. Draw the context map and name the relationship pattern on each arrow."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: deliver an event twice, out of order, and with an unknown field value; take one context down and keep sending requests. Check that handlers are idempotent, unknown values are quarantined rather than guessed at, and the caller degrades gracefully instead of hanging."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page context map document for a customer engagement: each context with its purpose, vocabulary and owner, each relationship with its pattern and contract, the source of truth for key data, the translators and their failure handling, and the boundaries you are least sure of."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a bounded context?",
        "answer": "A boundary inside which a particular model and its terms have one consistent meaning. The same word, like 'customer', can have different models in different contexts, and that is intended. It is a language and modelling boundary first, and only sometimes a deployment boundary."
      },
      {
        "question": "Is a bounded context the same as a microservice?",
        "answer": "No. A context is about models and language; a microservice is a deployment and runtime unit. A context may be a module in a monolith or a single service, and one service may host more than one small context. Starting as modules with clear interfaces is usually cheaper, and you extract a service when you have a concrete reason."
      },
      {
        "question": "How do you find the boundaries in an unfamiliar customer domain?",
        "answer": "I follow the language: where the same word means different things, where teams disagree on definitions, and where rules and ownership differ. I run workshops such as event storming and look at who changes what and why. Then I validate the candidates by checking that most features stay inside one boundary."
      },
      {
        "question": "What is an anti-corruption layer and when do you build one?",
        "answer": "It is a translator between your model and a foreign one, such as a legacy system or a large vendor, so the foreign concepts do not spread through your code. I build one when the other model is messy, unstable or semantically different from mine. It should fail loudly on values it cannot map instead of guessing."
      },
      {
        "question": "Two contexts share a database table 'for convenience'. What is the problem and what do you do?",
        "answer": "The contexts are now coupled through the schema, so a change by one breaks the other and neither team can evolve independently. I would assign ownership of the table to one context, expose the data to the other via an API, events or a published view, and migrate gradually while keeping the old path working."
      },
      {
        "question": "How should contexts communicate, synchronously or by events?",
        "answer": "It depends on the need. Synchronous calls are simple and give immediate answers, but couple availability and latency. Events decouple the contexts and scale better, but bring eventual consistency, duplicate and out-of-order delivery, and schema versioning. I often use events for notifications of facts and synchronous calls for queries that need an immediate answer."
      },
      {
        "question": "Your split produced contexts that must always change together. What does that tell you?",
        "answer": "That the boundary is likely in the wrong place, or that the two belong to a single context. High change coupling across a boundary means integration cost with none of the autonomy benefit. I would merge them or redraw the line along the real business capability."
      },
      {
        "question": "What does a good context map contain and how is it used during a customer engagement?",
        "answer": "Each context with its purpose, owner and vocabulary, relationships with their patterns (customer/supplier, conformist, ACL, shared kernel), the contract of each integration and the source of truth for key data. I use it to agree ownership early, plan which translators to build, spot risky dependencies and brief the customer's team at handover."
      }
    ],
    "relatedTopics": [
      "domain-driven-design",
      "modular-monolith-architecture",
      "microservices-fundamentals",
      "event-driven-architecture",
      "hexagonal-architecture"
    ],
    "keywords": [
      "bounded context",
      "context map",
      "anti-corruption layer",
      "ubiquitous language",
      "strategic design",
      "conformist",
      "shared kernel"
    ]
  },
  {
    "id": "domain-models",
    "title": "Domain models",
    "level": "intermediate",
    "description": "Phase 5 (Software architecture): objects that hold business data and the rules that keep it valid, so bad states cannot exist in your code.",
    "explanation": "A **domain model** is the part of your code that represents the customer's business in their own words: Order, Invoice, Shipment, Policy, Claim. It is not the database schema and not the JSON from an API. It is the set of objects and functions that know what the business allows. As a forward deployed engineer you meet this on day one: the customer says 'an order can't ship until it's paid', and that sentence must live in exactly one place in code, next to the data it protects.\n\nThree building blocks cover most of it:\n- **Entity**: something with an identity that persists while its data changes (Order #42 is still Order #42 after you add a line). Equality is by id.\n- **Value object**: something defined only by its values and immutable (Money of 500 cents USD, an email address, a date range). Two with the same values are interchangeable. Changing one means making a new one.\n- **Aggregate**: a cluster of entities and value objects treated as one unit for changes, with one entity as the **aggregate root** that outsiders talk to. An Order and its OrderLines are one aggregate; you never edit a line without going through the Order.\n\nThe key idea is **invariants**: statements that must always be true ('total equals the sum of lines', 'quantity is at least 1', 'a shipped order has a payment'). A **rich model** enforces its invariants itself: constructors reject bad input, methods refuse illegal transitions, and no code path can leave the object half-valid. An **anemic model** is the opposite: objects are bags of public fields and the rules are scattered across service functions, so every new caller can forget one. Anemic is fine for dumb CRUD; it hurts when rules multiply.\n\n**Keep the model separate from its edges.** Data arrives as messy external shapes (a legacy CSV, a vendor webhook, a database row). Translate it into the model at the boundary, and fail loudly there if it doesn't fit. The model should not import your web framework or ORM. This is the same idea as an **anti-corruption layer** in domain-driven design: the customer's weird system stays on its side of a translation function, and your core stays clean. It also makes the core testable with plain unit tests, no database.\n\n**Model behaviour, not just data.** Prefer `order.markPaid(payment)` over `order.status = 'paid'`. A method name is a business verb the customer recognizes, it is the single place to check preconditions, and it is where you later emit an event ('OrderPaid'). A useful test of the model: could a non-engineer on the customer side read your method names and agree with them?\n\n**Use the customer's words (ubiquitous language).** If their support team says 'case' and you call it 'ticket', every conversation and bug report costs translation. Write the glossary down early. If two teams use the same word for different things ('customer' means a billing account in finance and a person in support), that is a signal for two models in two **bounded contexts**, not one giant shared class.\n\n**What actually goes wrong in production:**\n1. **Invalid state sneaks in through a side door.** A bulk-import script writes rows directly and skips the rules, so the app later crashes on an order with zero lines. Fix: one construction/loading path that validates, and database constraints (NOT NULL, CHECK, foreign keys) as a second line of defence.\n2. **Floating-point money.** 0.1 + 0.2 style rounding errors appear in invoices. Fix: integer minor units (cents) or a decimal type, plus an explicit currency, and rounding rules chosen with the customer.\n3. **One model to rule them all.** The same Customer class serves billing, support and marketing, grows 60 fields and every change breaks three teams. Fix: split by bounded context and translate between them.\n4. **Rules drift between copies.** The 'max discount 20%' rule exists in the UI, the API and a report. Fix: put it in the model, expose it, and have other layers call it.\n5. **Leaking the model as the API.** You return domain objects directly as JSON and a refactor silently breaks a customer integration. Fix: map to explicit response shapes (DTOs) and version them.\n\n**Trade-offs.** A rich model costs more upfront (more classes, mapping code) and is overkill for a form that just stores data. It pays off when the rules are many, change often, or the cost of an invalid record is high (money, compliance, safety). In an FDE engagement, start with the few concepts and rules that matter, write them down with the customer, and grow the model as you learn, rather than modelling the whole business before shipping anything.",
    "analogy": "A domain model is a bank vault door with a rulebook welded on: you can't get money out except through the teller window that checks the rules. An anemic model is leaving the cash on a table with a sign saying please follow the rules.",
    "examples": [
      {
        "title": "Value object and entity that refuse invalid states (runnable)",
        "code": "class Money {\n  constructor(cents, currency) {\n    if (!Number.isInteger(cents) || cents < 0) throw new RangeError(\"cents must be a non-negative integer\");\n    if (!/^[A-Z]{3}$/.test(currency)) throw new RangeError(\"currency must be a 3-letter code\");\n    this.cents = cents;\n    this.currency = currency;\n    Object.freeze(this);\n  }\n  add(other) {\n    if (other.currency !== this.currency) throw new Error(\"cannot mix \" + other.currency + \" with \" + this.currency);\n    return new Money(this.cents + other.cents, this.currency);\n  }\n}\n\nclass Order {\n  #lines = [];\n  constructor(id, currency) { this.id = id; this.currency = currency; }\n  addLine(sku, quantity, unitPrice) {\n    if (!Number.isInteger(quantity) || quantity < 1) throw new RangeError(\"quantity must be at least 1\");\n    if (unitPrice.currency !== this.currency) throw new Error(\"line currency differs from order currency\");\n    this.#lines.push({ sku, quantity, unitPrice });\n  }\n  total() {\n    return this.#lines.reduce(\n      (sum, line) => sum.add(new Money(line.unitPrice.cents * line.quantity, this.currency)),\n      new Money(0, this.currency));\n  }\n}\n\nconst order = new Order(42, \"USD\");\norder.addLine(\"pen\", 3, new Money(150, \"USD\"));\nconsole.log(\"total cents:\", order.total().cents);\nfor (const attempt of [() => order.addLine(\"pen\", 0, new Money(150, \"USD\")), () => new Money(1.5, \"USD\"), () => order.addLine(\"cup\", 1, new Money(900, \"EUR\"))]) {\n  try { attempt(); } catch (error) { console.log(\"rejected:\", error.message); }\n}\nconsole.log(\"total cents after bad input:\", order.total().cents);",
        "explanation": "Money is immutable and always valid. Order keeps its lines private, so the only way in is addLine, which checks quantity and currency. After three bad attempts the total is unchanged: failed operations leave no partial state.",
        "walkthrough": [
          {
            "code": "constructor(cents, currency) { ... Object.freeze(this); }",
            "explanation": "The constructor is the only place a Money is made, so every Money in the system has passed the checks. Freezing makes it immutable (a value object)."
          },
          {
            "code": "add(other) { ... return new Money(...) }",
            "explanation": "Operations return a new value instead of editing the old one, and refuse to mix currencies instead of silently producing nonsense."
          },
          {
            "code": "#lines = [];",
            "explanation": "A private field means outside code cannot push a bad line directly. Everything goes through addLine, the aggregate root's gate."
          },
          {
            "code": "if (!Number.isInteger(quantity) || quantity < 1) throw ...",
            "explanation": "The invariant 'quantity is at least 1' lives next to the data it protects. A typed error says what was wrong."
          },
          {
            "code": "order.total().cents",
            "explanation": "The total is computed from the lines, never stored separately, so it cannot drift out of sync with them."
          }
        ]
      },
      {
        "title": "State machine: illegal transitions are rejected (runnable)",
        "code": "const allowed = {\n  draft: [\"placed\", \"cancelled\"],\n  placed: [\"paid\", \"cancelled\"],\n  paid: [\"shipped\"],\n  shipped: [],\n  cancelled: [],\n};\n\nclass InvalidTransition extends Error {}\n\nclass Order {\n  constructor(id) {\n    this.id = id;\n    this.status = \"draft\";\n    this.history = [\"draft\"];\n  }\n  moveTo(next) {\n    if (!allowed[this.status].includes(next)) {\n      throw new InvalidTransition(this.status + \" -> \" + next + \" is not allowed\");\n    }\n    this.status = next;\n    this.history.push(next);\n  }\n}\n\nconst order = new Order(7);\norder.moveTo(\"placed\");\ntry {\n  order.moveTo(\"shipped\");\n} catch (error) {\n  console.log(error instanceof InvalidTransition, error.message);\n}\norder.moveTo(\"paid\");\norder.moveTo(\"shipped\");\nconsole.log(order.history.join(\" > \"));\ntry {\n  order.moveTo(\"cancelled\");\n} catch (error) {\n  console.log(\"still\", order.status, \"-\", error.message);\n}",
        "explanation": "The business rule 'cannot ship before payment' is data (a transition table) checked in one method. Callers that try the wrong order get a typed error and the order is untouched. This is a failure case you should always test."
      },
      {
        "title": "Translate a messy legacy record at the boundary (Python)",
        "language": "python",
        "code": "from dataclasses import dataclass\nfrom datetime import date\nfrom decimal import Decimal, InvalidOperation\n\n\nclass BadRecord(ValueError):\n    pass\n\n\n@dataclass(frozen=True)\nclass Invoice:\n    amount_cents: int\n    currency: str\n    due: date\n\n    def __post_init__(self):\n        if self.amount_cents <= 0:\n            raise BadRecord(\"amount must be positive\")\n        if len(self.currency) != 3 or not self.currency.isupper():\n            raise BadRecord(\"currency must be 3 uppercase letters\")\n\n\ndef from_legacy(row):\n    try:\n        cents = int(Decimal(row[\"AMT\"]) * 100)\n        due = date.fromisoformat(row[\"DUE\"])\n        return Invoice(cents, row[\"CUR\"].strip().upper(), due)\n    except BadRecord:\n        raise\n    except (KeyError, InvalidOperation, ValueError) as error:\n        raise BadRecord(\"legacy row rejected: \" + type(error).__name__) from error\n\n\ngood = {\"AMT\": \"12.50\", \"CUR\": \" usd \", \"DUE\": \"2026-03-01\"}\nprint(from_legacy(good))\nfor bad in [{\"AMT\": \"abc\", \"CUR\": \"USD\", \"DUE\": \"2026-03-01\"}, {\"AMT\": \"5\", \"CUR\": \"US\", \"DUE\": \"2026-03-01\"}, {\"AMT\": \"5\"}]:\n    try:\n        from_legacy(bad)\n    except BadRecord as error:\n        print(\"skipped:\", error)",
        "explanation": "from_legacy is the anti-corruption layer: legacy field names, string amounts and sloppy casing stop here. Everything downstream only sees a valid Invoice. Bad rows are reported with a reason instead of being silently fixed or crashing later. Decimal avoids float rounding; note the import still needs a rounding rule agreed with the customer for amounts with more than two decimals."
      }
    ],
    "howItWorks": "Building a model usually follows this flow:\n1. **Listen and write the language down.** Interview the customer's domain experts, collect nouns (entities, values) and verbs (what can happen), and note the rules they state ('refunds only within 30 days').\n2. **Find the invariants.** For each concept, list what must always be true. Each one becomes a constructor check, a method precondition or a transition rule.\n3. **Draw aggregate boundaries.** Group things that must change together consistently. Keep aggregates small; reference other aggregates by id, not by holding the whole object. One transaction changes one aggregate.\n4. **Expose behaviour, hide fields.** Public methods are business verbs. State is private or read-only.\n5. **Map at the edges.** Repositories load and save aggregates (translating to rows or documents); adapters translate external payloads into the model and back out into response shapes.\n\nWhy small aggregates: if an Order holds every Customer, Product and Shipment object, every change locks and loads a huge graph, and two users editing different parts collide. Holding ids and letting separate aggregates reach consistency through events (see eventual consistency) scales better.\n\nTests are plain and fast: construct objects, call methods, assert on state or on the typed error. No database or network. That speed is a main reason to keep the model free of infrastructure.",
    "diagram": "  external world            boundary              domain core\n +---------------+      +-----------+      +------------------+\n | legacy CSV    | ---> | translate | ---> |  Order (root)    |\n | vendor JSON   |      | validate  |      |   - lines        |\n | DB rows       | <--- | map out   | <--- |   - invariants   |\n +---------------+      +-----------+      |   - markPaid()   |\n   messy, changes       fails loudly       +------------------+\n   on its own                                 knows no HTTP,\n                                              no ORM, no SQL",
    "whyItExists": "Business rules are the most valuable and most changed part of a system, and if they are scattered they get duplicated, forgotten and contradicted. A domain model gives each rule one home and makes invalid states unrepresentable. The alternative, plain data plus service functions, is simpler for small apps but degrades as callers multiply, because nothing stops a new caller from breaking a rule.",
    "whenToUse": "Use a rich model when the customer's domain has real rules (money, state workflows, eligibility, compliance), when the same rule is needed from several entry points (API, batch job, admin tool), or when an invalid record is expensive. It also pays off when you must hand the system over: the model doubles as readable documentation of what the business allows. Start with the two or three concepts that carry the most rules rather than modelling everything.",
    "whenNotToUse": "Skip it for simple CRUD, one-off migration scripts, reports and glue code that only moves data, where a validated schema and a thin layer are enough and the extra classes are noise. Don't build a grand model before you understand the domain; an early wrong abstraction is harder to undo than a few plain functions. If the real complexity is in integration (many external APIs), invest in connectors and translation first and let the model stay small.",
    "commonMistakes": [
      "Public mutable fields everywhere, so any caller can set status = 'shipped'. Make state private and expose verbs that check rules.",
      "Storing money as floats or without a currency. Use integer minor units or a decimal type and always carry the currency.",
      "Using the database table or the vendor JSON as the model, so every external change ripples through your core. Translate at the boundary.",
      "Giant aggregates that load half the database for one edit. Keep them small and reference others by id.",
      "Putting rules in controllers or UI code, then duplicating them in a batch job. One rule, one place, called from everywhere.",
      "Inventing your own vocabulary instead of the customer's. If they say 'case', the code says Case.",
      "Validating only in the UI. Anything that can reach the model (imports, webhooks, scripts) must pass the same checks."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Understand the concept: classify each of these as entity, value object or aggregate root and justify it: a postal address, a customer account, a shopping cart with items, a date range for a promotion, an invoice with line items. Then name one invariant for each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a small exercise: model a Booking for a meeting room with a TimeRange value object (start before end) and a Room aggregate that refuses overlapping bookings. Write 6 unit tests, including the rejected cases. No database, no framework."
      },
      {
        "difficulty": "Medium",
        "prompt": "Apply it in a project: build an expense-claim mini-app model (Claim, ExpenseLine, Money, statuses draft/submitted/approved/rejected/paid) with a CSV importer that translates a messy file at the boundary and reports each rejected row with a reason. Include a glossary of the customer's terms."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: try to reach an invalid Order through every side door (import script, JSON deserialization, mutating a returned array, concurrent edits, direct SQL). List which ones succeeded, then close each with a model change or a database constraint, and add a test per hole."
      },
      {
        "difficulty": "Hard",
        "prompt": "Document what you learned: write a one-page domain brief for a customer system containing the glossary, the entities/values/aggregates with their invariants, the state transitions table, the boundaries where external data is translated, and the rules you were unsure about with the person who must confirm each."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between an entity and a value object?",
        "answer": "An entity has an identity that survives changes to its data (Order 42 stays Order 42), so equality is by id. A value object has no identity and is defined by its values (Money 500 USD) and is immutable, so any two with equal values are interchangeable. Choosing correctly matters for storage, equality checks and safe sharing."
      },
      {
        "question": "What is an anemic domain model and when is it acceptable?",
        "answer": "It is objects that are just data holders with all behaviour and rules in separate service code. It is acceptable for simple CRUD where there are few rules. It becomes a problem as rules multiply, because nothing forces new callers to respect them and rules get duplicated or contradicted."
      },
      {
        "question": "What is an invariant and how do you enforce it?",
        "answer": "An invariant is a condition that must always hold for an object, like 'quantity is at least 1'. Enforce it in constructors and methods so invalid states cannot be created, and back the important ones with database constraints so scripts and other tools cannot bypass the application."
      },
      {
        "question": "Why model money as integer cents plus a currency instead of a float?",
        "answer": "Binary floats cannot represent most decimal fractions exactly, so sums drift and invoices fail to reconcile. Integer minor units or a decimal type are exact, and a currency stops you adding dollars to euros. The rounding rule for splits and taxes still has to be an explicit decision with the customer."
      },
      {
        "question": "A customer's legacy system sends inconsistent data. Where do you handle that?",
        "answer": "At the boundary, in a translation (anti-corruption) layer that validates and maps into the model and rejects what doesn't fit with a clear reason. The core then only sees valid objects. I would also log or quarantine rejected rows so the customer can fix the source, rather than silently guessing."
      },
      {
        "question": "How do you decide the size of an aggregate?",
        "answer": "Include only what must be consistent within a single transaction, and reference other aggregates by id. Smaller aggregates mean less locking and fewer conflicting edits. Where changes span aggregates, use events and accept eventual consistency."
      },
      {
        "question": "Your model's rules are duplicated in the UI, API and a nightly job and have diverged. What do you do?",
        "answer": "Find the canonical rule with the customer, move it into the domain model, and make the UI, API and job call it. Add tests that pin the agreed behaviour including edge cases, and remove the copies. The UI can still keep a fast client-side check, but the model remains the authority."
      },
      {
        "question": "As an FDE with two weeks on site, how much domain modelling do you do?",
        "answer": "Just enough: a glossary and a model of the two or three concepts with the most rules, validated with the domain expert, then ship and refine. Over-modelling delays value and bakes in guesses. I would document open questions so the customer team can maintain and extend the model after handover."
      }
    ],
    "relatedTopics": [
      "domain-driven-design",
      "bounded-contexts",
      "hexagonal-architecture",
      "clean-architecture"
    ],
    "keywords": [
      "domain model",
      "entity",
      "value object",
      "aggregate",
      "invariants",
      "anemic model",
      "anti-corruption layer"
    ]
  },
  {
    "id": "event-driven-architecture",
    "title": "Event-driven architecture",
    "level": "intermediate",
    "description": "Phase 5 (Software architecture): parts of a system react to published facts instead of calling each other directly, and what that costs you in debugging and consistency.",
    "explanation": "In **event-driven architecture** (EDA), a component announces that something happened, and other components react on their own. The announcement is an **event**: an immutable fact in the past tense with a payload, like `OrderPlaced { orderId: 42, total: 3000 }`. The component that announces is the **producer**; those that react are **consumers**. The producer does not know who is listening or what they will do. That one property, the missing direct call, is the source of every benefit and every difficulty.\n\nCompare with a direct call. In a **request/response** design, checkout calls inventory, then payments, then email, in order, and waits. If email is down, checkout fails or must handle it. In an event-driven design, checkout saves the order, publishes `OrderPlaced`, and returns. Inventory, email and analytics each subscribe. Adding a fifth consumer (a fraud check) needs no change to checkout. The price: there is no single place where the whole flow is visible, and there is no immediate answer to 'did everything finish?'\n\nThree kinds of event are worth telling apart, because teams mix them up:\n- **Event notification**: a thin signal ('order 42 changed'); consumers call back for details. Small messages, but chatty and creates hidden coupling to the producer's API.\n- **Event-carried state transfer**: the event contains the data consumers need, so they never call back. Fewer dependencies at runtime, but the schema becomes a public contract.\n- **Event sourcing**: the events are the system of record, and current state is rebuilt by replaying them. A powerful but separate, heavier pattern; EDA does not require it.\nAlso distinguish an **event** (a fact, 'PaymentCaptured') from a **command** (a request, 'CapturePayment'). A command has one intended handler and can be refused; an event is announced to whoever cares and cannot be un-happened.\n\nThe moving parts: a **broker** or event bus (RabbitMQ, Kafka, a cloud pub/sub service, or even a table in your database) carries events from producers to consumers. Delivery is almost always **at least once**: a consumer may see the same event twice. Ordering is usually guaranteed only within a partition or a single queue, not globally. Consumers run independently, so the system is **eventually consistent**: for a short time, inventory may not yet reflect an order. Design the user experience for that gap ('We're processing your order') instead of pretending it's instant.\n\n**Two reliability rules every senior follows.**\n1. **Make consumers idempotent.** Handling the same event twice must have the same effect as once (dedupe on event id, or write with a unique key / version check).\n2. **Don't dual-write.** If you save to the database and then publish to the broker as two steps, a crash between them loses the event or publishes something that never committed. Use the **outbox pattern**: write the event into an outbox table in the same transaction as the data, and have a separate relay publish it.\n\n**Design events carefully.** Name them in the past tense in business language (`InvoicePaid`, not `UpdateInvoice`). Include an id, a type, a timestamp, a schema version and the entity id. Keep payloads to what consumers need, and avoid putting secrets or whole personal records in them since many systems will store copies. Evolve schemas compatibly: add optional fields, never reuse a field with a new meaning, and keep old versions readable (upcasting) until all consumers have moved.\n\n**What actually goes wrong in production:**\n1. **Duplicate delivery** charges a card or sends two emails. Fix: idempotent consumers keyed by event id, tested by replaying the same event twice.\n2. **Out-of-order events** make an old 'status=placed' overwrite a newer 'status=shipped'. Fix: carry a per-entity version or sequence number, ignore stale ones, park gaps, and partition by entity key so one entity's events stay ordered.\n3. **Poison event** (one malformed event) blocks a consumer forever by failing and being retried endlessly. Fix: bounded retries with backoff, then a dead-letter queue and an alert; never retry forever.\n4. **Schema change breaks consumers** you didn't know existed. Fix: schema versioning, compatibility checks in CI, and a registry or list of consumers; deprecate with notice.\n5. **Debugging a flow nobody can see.** A failure shows up three services away. Fix: put a correlation id in every event and log line, and keep a lightweight trace or event log you can search.\n6. **Lag grows silently**: consumers fall behind and the business notices before you do. Fix: alert on consumer lag and age of oldest unprocessed event, not just on errors.\n\n**When it's worth it.** EDA shines when several independent things must react to one fact, when producers and consumers must scale or fail independently, or when integrating systems owned by different teams or vendors. It is a poor fit when you need an immediate, consistent answer from one transaction. Many good systems are hybrids: synchronous calls for queries and for steps that must succeed now, events for everything that can happen a moment later.",
    "analogy": "A synchronous call is phoning each person in turn to tell them the news and waiting on the line. Events are posting on a notice board: you pin the notice once and walk away, and anyone interested reads it when they can, maybe twice by accident.",
    "examples": [
      {
        "title": "A tiny in-memory event bus with isolated consumers (runnable)",
        "code": "class EventBus {\n  constructor() { this.handlers = new Map(); }\n  subscribe(type, name, handler) {\n    const list = this.handlers.get(type) ?? [];\n    list.push({ name, handler });\n    this.handlers.set(type, list);\n  }\n  publish(event) {\n    for (const { name, handler } of this.handlers.get(event.type) ?? []) {\n      try {\n        handler(event);\n      } catch (error) {\n        console.log(\"  [\" + name + \"] failed: \" + error.message + \" (others unaffected)\");\n      }\n    }\n  }\n}\n\nconst bus = new EventBus();\nconst stock = { pen: 10 };\nbus.subscribe(\"OrderPlaced\", \"inventory\", (event) => { stock[event.sku] -= event.qty; });\nbus.subscribe(\"OrderPlaced\", \"email\", () => { throw new Error(\"SMTP down\"); });\nbus.subscribe(\"OrderPlaced\", \"analytics\", (event) => console.log(\"  [analytics] order\", event.orderId));\n\nfunction placeOrder(orderId, sku, qty) {\n  console.log(\"order saved:\", orderId);\n  bus.publish({ id: \"evt-\" + orderId, type: \"OrderPlaced\", orderId, sku, qty });\n}\n\nplaceOrder(1, \"pen\", 3);\nconsole.log(\"stock:\", stock.pen);",
        "explanation": "placeOrder never mentions inventory, email or analytics. The email handler throws, yet the order, the stock update and analytics all succeed, because each consumer is isolated. A real broker also retries the failed one later. Note this bus is synchronous and in-process: it shows the shape, not the delivery guarantees of a real broker.",
        "walkthrough": [
          {
            "code": "subscribe(type, name, handler)",
            "explanation": "Consumers register interest in an event type by name. The producer is never given their list."
          },
          {
            "code": "publish(event) { for (const { name, handler } of ...) }",
            "explanation": "Publishing means fanning the event out to every subscriber of that type."
          },
          {
            "code": "try { handler(event); } catch (error) { ... }",
            "explanation": "Each consumer runs in its own try/catch so one failing consumer cannot break the producer or its siblings. This is the isolation you buy with events."
          },
          {
            "code": "bus.subscribe(\"OrderPlaced\", \"email\", () => { throw ... })",
            "explanation": "A deliberately broken consumer shows the failure case: it fails alone."
          },
          {
            "code": "bus.publish({ id: ..., type: \"OrderPlaced\", ... })",
            "explanation": "The event has an id and a type. The id is what makes idempotent handling possible in the next example."
          }
        ]
      },
      {
        "title": "Idempotent, ordered consumer: duplicates, stale and gaps (runnable)",
        "code": "const state = new Map();\nconst seenIds = new Set();\nconst parked = [];\n\nfunction apply(event) {\n  if (seenIds.has(event.id)) return \"duplicate\";\n  const current = state.get(event.orderId) ?? { version: 0, status: \"none\" };\n  if (event.version <= current.version) return \"stale\";\n  if (event.version > current.version + 1) {\n    parked.push(event);\n    return \"parked\";\n  }\n  state.set(event.orderId, { version: event.version, status: event.status });\n  seenIds.add(event.id);\n  const next = parked.findIndex((p) => p.orderId === event.orderId && p.version === event.version + 1);\n  if (next !== -1) apply(parked.splice(next, 1)[0]);\n  return \"applied\";\n}\n\nconst events = [\n  { id: \"a\", orderId: 1, version: 1, status: \"placed\" },\n  { id: \"a\", orderId: 1, version: 1, status: \"placed\" },\n  { id: \"c\", orderId: 1, version: 3, status: \"shipped\" },\n  { id: \"b\", orderId: 1, version: 2, status: \"paid\" },\n  { id: \"x\", orderId: 1, version: 1, status: \"placed\" },\n];\nfor (const event of events) console.log(event.id, \"v\" + event.version, \"->\", apply(event));\nconsole.log(\"final:\", state.get(1), \"parked left:\", parked.length);",
        "explanation": "The consumer ignores an exact duplicate, ignores an old version, parks version 3 until version 2 arrives, then applies both in order. Final state is 'shipped' even though delivery was duplicated and reordered. The seenIds set here is memory only; in production the dedupe record must be stored atomically with the state change, for example in the same database transaction."
      },
      {
        "title": "Versioned events: upcasting an old schema (Python)",
        "language": "python",
        "code": "import json\n\n\ndef upcast(event):\n    version = event.get(\"schema\", 1)\n    if version == 1:\n        event = {\n            \"schema\": 2,\n            \"id\": event[\"id\"],\n            \"type\": event[\"type\"],\n            \"customer\": {\"email\": event[\"email\"], \"name\": None},\n        }\n        version = 2\n    if version != 2:\n        raise ValueError(\"unsupported schema version \" + str(version))\n    return event\n\n\ndef handle(raw):\n    try:\n        event = upcast(json.loads(raw))\n        return \"ok \" + event[\"customer\"][\"email\"]\n    except (json.JSONDecodeError, KeyError, ValueError) as error:\n        return \"dead-letter: \" + str(error)\n\n\nold = json.dumps({\"id\": \"e1\", \"type\": \"CustomerCreated\", \"email\": \"a@example.com\"})\nnew = json.dumps({\"schema\": 2, \"id\": \"e2\", \"type\": \"CustomerCreated\", \"customer\": {\"email\": \"b@example.com\", \"name\": \"B\"}})\nfuture = json.dumps({\"schema\": 9, \"id\": \"e3\", \"type\": \"CustomerCreated\"})\nfor raw in [old, new, future, \"{not json\"]:\n    print(handle(raw))",
        "explanation": "Old v1 events and new v2 events both reach the handler in the same shape, because upcast converts v1 on read. Unknown future versions and malformed JSON are sent to a dead-letter path with a reason instead of crashing the consumer or being guessed at."
      }
    ],
    "howItWorks": "End to end, a typical flow is:\n1. A producer performs a business action and records it. With the **outbox pattern**, the state change and the event row are saved in one database transaction.\n2. A relay reads the outbox and publishes each event to the broker (at least once; it may re-publish after a crash).\n3. The broker stores the event and routes it to each interested consumer (via queues or topic partitions).\n4. Each consumer receives the event, checks whether it has already handled that id or version, performs its work, and then acknowledges (or commits its offset).\n5. On failure, the event is retried with backoff; after a limit it goes to a dead-letter queue for a human to inspect and replay.\n\nOrdering and scale come from **keys**: events with the same key (for example orderId) go to the same partition or queue and are processed in order, while different keys are processed in parallel. Global ordering is expensive and rarely needed; per-entity ordering usually is.\n\nObservability is part of the design: every event carries a correlation id from the original request, and you track consumer lag, retry counts, dead-letter depth and processing time. Without these, an event-driven system fails quietly.",
    "diagram": "  Producer             Broker                 Consumers\n +---------+        +-----------+        +--------------+\n | Checkout|        |           | -----> | Inventory    |\n |  saves  |  evt   |  events   |        +--------------+\n |  order  | -----> |  (topic   | -----> | Email        |\n | + outbox|        |  or queue)|        +--------------+\n +---------+        |           | -----> | Analytics    |\n   knows no         +-----------+        +--------------+\n   consumers          stores, routes       each acks on\n                      retries, DLQ         its own, may\n                                           see dupes",
    "whyItExists": "Direct calls tie systems together in time and in knowledge: the caller must know every dependent system and wait for all of them, and the slowest or flakiest one decides whether the whole action works. Events decouple them so that parts can be added, scaled, deployed and fail separately. The alternative, synchronous orchestration, is simpler to reason about and debug and is better when the steps must all succeed together and quickly.",
    "whenToUse": "Use events when one business fact triggers several independent reactions (notify, update search index, sync a CRM, audit), when you integrate systems from different teams or vendors, when workloads are bursty and consumers should catch up at their own pace, or when you need an audit trail of what happened. In customer engagements it is a common way to connect the customer's legacy systems to new AI or automation services without changing the legacy code much.",
    "whenNotToUse": "Avoid it when the caller needs an immediate, consistent result (check stock and reserve it in one step), when the system is small and a function call would do, or when the team has no way to monitor queues and handle dead letters. Events make flows harder to trace; if you only have two components and one flow, direct calls plus a retry are simpler. Do not use events as a hidden way to do request/response, where a producer waits for a reply event: use a normal API instead.",
    "commonMistakes": [
      "Assuming exactly-once delivery. Brokers give at-least-once in practice; consumers must be idempotent.",
      "Dual-writing to the database and the broker in two steps, which loses or invents events on a crash. Use an outbox.",
      "Naming events as commands (UpdateOrder) or in the present tense. Events are past-tense facts like OrderPlaced.",
      "Putting no id, version or correlation id in events, which makes dedupe, ordering and debugging impossible.",
      "Breaking a schema by renaming or repurposing a field without knowing who consumes it. Add fields compatibly and version events.",
      "Retrying a poison event forever. Limit retries, back off, dead-letter and alert.",
      "Building a distributed monolith: services that cannot work unless another service's events arrive in a precise sequence. Keep consumers able to cope with delay and reorder."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Understand the concept: take the flow 'user signs up, welcome email, create CRM record, start trial billing'. Draw it once as direct calls and once as events. Label the producer, consumers and events, and list two things that get easier and two that get harder."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a small exercise: extend the in-memory event bus with per-handler retry (3 attempts) and a dead-letter list, plus event ids. Write tests for a consumer that fails twice then succeeds, and one that always fails."
      },
      {
        "difficulty": "Medium",
        "prompt": "Apply it in a project: build a mini order system with three services as separate modules (orders, inventory, notifications) connected only by events through a file-backed or SQLite outbox. Include a correlation id that shows up in every module's log lines."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: replay each event twice, shuffle the order, drop one, crash a consumer between 'do the work' and 'record that it was done', and send a malformed and a future-version event. Record what each did to the final state and fix every inconsistency you find."
      },
      {
        "difficulty": "Hard",
        "prompt": "Document what you learned: write the event catalogue and runbook for your mini-system: each event's name, owner, schema and version, the consumers, ordering key, delivery guarantee, retry policy, dead-letter handling steps, and the alerts (lag, DLQ depth) with thresholds and who gets paged."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between an event and a command?",
        "answer": "A command is a request to do something, addressed to one handler, and it can be rejected (CapturePayment). An event is a fact that already happened, announced to any number of listeners, and cannot be refused (PaymentCaptured). Mixing them up produces confusing coupling, such as consumers that secretly must act."
      },
      {
        "question": "Why must consumers be idempotent?",
        "answer": "Brokers usually guarantee at-least-once delivery, so retries, consumer crashes before acking and relay restarts all cause duplicates. If handling twice has a different effect than once (double charge, double email), the system is wrong. Dedupe on event id or use versioned or unique-keyed writes, atomically with the effect."
      },
      {
        "question": "What is the dual-write problem and how do you solve it?",
        "answer": "Saving to the database and publishing to the broker are two separate operations, so a crash between them leaves them inconsistent. The outbox pattern writes the event to a table in the same transaction as the state change and a relay publishes it later. Duplicates are possible, which is why consumers are idempotent."
      },
      {
        "question": "How do you keep events for one order in order while scaling out?",
        "answer": "Partition or route by a key such as orderId so the same entity always lands on the same partition or queue and is processed sequentially, while different entities run in parallel. Add a per-entity version number so a consumer can detect stale or missing events anyway, since retries can still reorder."
      },
      {
        "question": "An event consumer is failing on one specific message and the queue is backing up. What do you do?",
        "answer": "First stop the bleeding: confirm it is a poison message, move it to a dead-letter queue so the rest flow, and let the backlog drain. Then inspect the message, fix the consumer or the data, and replay from the DLQ. Afterwards add bounded retries with backoff and a DLQ alert so it does not recur silently."
      },
      {
        "question": "How would you evolve an event schema without breaking consumers?",
        "answer": "Make additive, backward-compatible changes (new optional fields), never repurpose a field, and include a schema version. Use upcasters so consumers read old versions, and keep both versions supported until every consumer has migrated. A compatibility check in CI and a consumer list prevent surprises."
      },
      {
        "question": "When would you refuse to use events and use a synchronous call instead?",
        "answer": "When the caller needs the result now and the steps must succeed or fail together, such as reserving stock during checkout, or when there are only two components and the indirection adds cost without benefit. A hybrid is common: synchronous for the critical path, events for follow-up work."
      },
      {
        "question": "On a customer site, how do you make an event-driven flow supportable after you leave?",
        "answer": "Give every event a correlation id, document the event catalogue and owners, expose consumer lag and dead-letter depth on a dashboard with alerts, and write a runbook for replaying and for common failures. I would also leave a tool or script to inspect and replay events so their team doesn't need to understand broker internals."
      }
    ],
    "relatedTopics": [
      "message-queues",
      "outbox-pattern",
      "eventual-consistency",
      "pub-sub-architecture",
      "saga-pattern"
    ],
    "keywords": [
      "event-driven",
      "events",
      "producer",
      "consumer",
      "at-least-once",
      "idempotent consumer",
      "schema versioning",
      "correlation id"
    ]
  },
  {
    "id": "message-queues",
    "title": "Message queues",
    "level": "intermediate",
    "description": "Phase 5 (Software architecture): a buffer that holds work until a worker is ready, with acknowledgements, retries and dead-letter handling.",
    "explanation": "A **message queue** is a durable buffer between a **producer** (which adds messages) and a **consumer** (which takes them and does the work). The producer hands over a message and moves on; the consumer processes it later at its own pace. A **message** is a small piece of data describing work to do or something that happened. The queue absorbs bursts, hides slow or failing workers from callers, and lets you add workers to drain a backlog.\n\nThe core contract is the **acknowledgement** (ack). When a consumer receives a message the queue does not delete it; it hides it (called **in-flight**, or invisible for a **visibility timeout** in some systems). If the consumer finishes, it sends an ack and the message is deleted. If it crashes, times out or sends a negative ack (**nack**), the message becomes available again and is **redelivered**. This is what makes queues reliable, and it is also exactly why a message can be processed more than once.\n\n**Delivery guarantees**, in plain terms:\n- **At most once**: the message is removed on delivery; a crash loses it. Fast, rarely acceptable for important work.\n- **At least once**: removed only after ack; a crash causes redelivery, so duplicates happen. This is the common default.\n- **Exactly once**: usually means at-least-once delivery plus idempotent processing (or a system that deduplicates within limits). Be sceptical of any claim of end-to-end exactly-once across your database and a broker; design for duplicates.\nBecause of at-least-once, a consumer must be **idempotent**: handling the same message twice must leave the same result as once.\n\n**Retries and the dead-letter queue (DLQ).** Failures come in two kinds. **Transient** ones (a timeout, a rate limit) deserve a retry, ideally with **exponential backoff** (growing waits, plus random jitter so a fleet of consumers doesn't retry in lockstep). **Permanent** ones (a malformed message, a business rule violation) will never succeed. A message that keeps failing is a **poison message**; after a maximum number of attempts it moves to a DLQ, a separate queue where humans or tools can inspect and replay it. Without a DLQ, one poison message blocks the queue or burns retries forever.\n\n**Ordering and parallelism.** A single queue with one consumer is ordered. Multiple competing consumers (workers pulling from the same queue) give parallelism but no ordering guarantee, since one worker may be slower or a retried message goes to the back. If order matters per entity, route messages for the same key to the same consumer (message groups, partitions or sharded queues). Do not demand strict global ordering unless you must; it caps throughput at one consumer.\n\n**Backpressure** is how a system behaves when producers outrun consumers. An unbounded queue just hides the problem until memory or disk runs out and latency becomes hours. Choose a policy deliberately: bound the queue and make producers wait or fail, shed low-priority work, scale consumers out, or rate-limit at the edge. Always monitor **queue depth** and the **age of the oldest message**; depth alone can look fine while one message is stuck for a day.\n\n**What actually goes wrong in production:**\n1. **Duplicate processing** charges a customer twice after a worker crashed post-charge but pre-ack. Fix: idempotency keys, and recording 'done' in the same transaction as the effect.\n2. **Visibility timeout shorter than the job.** A 90-second job with a 30-second timeout is redelivered while still running, so two workers do it. Fix: set the timeout above worst-case processing time, or extend it (heartbeat) for long jobs.\n3. **Poison message loop** blocks or floods the queue. Fix: max attempts, backoff, DLQ with an alert, and a replay procedure.\n4. **Silent backlog.** The consumer deployment broke on Friday and nobody noticed until Monday. Fix: alert on oldest message age and on consumers count dropping to zero.\n5. **Lost work on shutdown.** A deploy kills workers mid-job; if you acked on receipt, the work is gone. Fix: ack only after success, handle SIGTERM by finishing or releasing the in-flight message.\n6. **Large payloads.** Putting a 50 MB file in a message hits size limits and slows everything. Fix: store the blob elsewhere and send a reference.\n\n**Queue versus related things.** A queue is for **work** handed to one consumer (each message processed by one worker in a group). Publish/subscribe delivers a copy of each message to every subscriber, and logs like Kafka keep messages for replay. A database table used as a queue works at small scale (with row locking such as SKIP LOCKED) and gives you transactional enqueue with your data, but you maintain polling and cleanup yourself. In customer engagements a managed queue (your cloud's) is usually the pragmatic choice: no servers to patch for people who will inherit the system.",
    "analogy": "A queue is the ticket spindle in a restaurant kitchen: waiters stick orders on and leave, cooks take the next ticket when free. A ticket only comes off the spindle when the dish is done. If a cook faints mid-order, the ticket goes back up, and sometimes two dishes get made.",
    "examples": [
      {
        "title": "A queue with ack, nack, visibility timeout, retries and DLQ (runnable)",
        "code": "class Queue {\n  constructor(maxAttempts) {\n    Object.assign(this, { ready: [], inflight: new Map(), dead: [], maxAttempts, nextId: 1, now: 0 });\n  }\n  send(body) { this.ready.push({ id: this.nextId++, body, attempts: 0 }); }\n  receive(visibleForMs) {\n    for (const [id, entry] of this.inflight) {\n      if (entry.deadline <= this.now) { this.inflight.delete(id); this.settle(entry.message); }\n    }\n    const message = this.ready.shift();\n    if (!message) return null;\n    message.attempts++;\n    this.inflight.set(message.id, { message, deadline: this.now + visibleForMs });\n    return message;\n  }\n  ack(id) { this.inflight.delete(id); }\n  nack(id) { const entry = this.inflight.get(id); this.inflight.delete(id); this.settle(entry.message); }\n  settle(message) { (message.attempts >= this.maxAttempts ? this.dead : this.ready).push(message); }\n}\n\nconst queue = new Queue(3);\n[\"ok\", \"poison\", \"slow\"].forEach((body) => queue.send(body));\nlet crashed = false;\nfor (let tick = 0; tick < 12; tick++) {\n  queue.now += 10;\n  const message = queue.receive(25);\n  if (!message) continue;\n  if (message.body === \"poison\") { queue.nack(message.id); console.log(\"nack  poison attempt\", message.attempts); }\n  else if (message.body === \"slow\" && !crashed) { crashed = true; console.log(\"crash slow (no ack)\"); }\n  else { queue.ack(message.id); console.log(\"ack  \", message.body, \"attempt\", message.attempts); }\n}\nconsole.log(\"dead-letter:\", queue.dead.map((m) => m.body), \"ready:\", queue.ready.length, \"inflight:\", queue.inflight.size);",
        "explanation": "The 'ok' message is acked. 'poison' is nacked until it hits 3 attempts and lands in the dead-letter list. 'slow' simulates a worker crash: it is never acked, becomes visible again after the 25 ms timeout (the clock is a counter, no real waiting), is redelivered with attempts=2 and then acked. Redelivery after a crash is exactly why handlers must tolerate duplicates.",
        "walkthrough": [
          {
            "code": "send(body) { this.ready.push({ id, body, attempts: 0 }); }",
            "explanation": "The producer only appends to the ready list and returns. It never waits for a consumer."
          },
          {
            "code": "this.inflight.set(message.id, { message, deadline: ... })",
            "explanation": "Receiving does not delete the message; it moves it to in-flight with a deadline (the visibility timeout)."
          },
          {
            "code": "ack(id) { this.inflight.delete(id); }",
            "explanation": "Only an ack removes the message for good. This is the at-least-once contract."
          },
          {
            "code": "if (entry.deadline <= this.now) { ... this.settle(...) }",
            "explanation": "A message whose consumer went silent is put back for redelivery, or dead-lettered if it has used all its attempts."
          },
          {
            "code": "settle(message) { (message.attempts >= this.maxAttempts ? this.dead : this.ready).push(message); }",
            "explanation": "A message past its attempt limit goes to the dead-letter list instead of looping forever."
          }
        ]
      },
      {
        "title": "Duplicate delivery: naive vs idempotent consumer (runnable)",
        "code": "const deliveries = [\n  { id: \"m1\", account: \"alice\", amount: 50 },\n  { id: \"m2\", account: \"bob\", amount: 20 },\n  { id: \"m1\", account: \"alice\", amount: 50 },\n];\n\nfunction naive() {\n  const balances = { alice: 100, bob: 100 };\n  for (const message of deliveries) balances[message.account] -= message.amount;\n  return balances;\n}\n\nfunction idempotent() {\n  const balances = { alice: 100, bob: 100 };\n  const processed = new Set();\n  for (const message of deliveries) {\n    if (processed.has(message.id)) {\n      console.log(\"skip duplicate\", message.id);\n      continue;\n    }\n    balances[message.account] -= message.amount;\n    processed.add(message.id);\n  }\n  return balances;\n}\n\nconsole.log(\"naive     :\", naive());\nconsole.log(\"idempotent:\", idempotent());",
        "explanation": "The same message m1 is delivered twice, as happens after a crash before the ack. The naive consumer charges Alice twice. The idempotent one remembers processed ids and skips the repeat. In production the processed-id record and the balance change must be committed in one database transaction (or use a unique constraint), otherwise a crash between them recreates the bug."
      },
      {
        "title": "Backpressure with a bounded queue (Python, threads)",
        "language": "python",
        "code": "import queue\nimport threading\nimport time\n\njobs = queue.Queue(maxsize=3)\ndone = []\nrejected = []\n\n\ndef worker():\n    while True:\n        item = jobs.get()\n        if item is None:\n            jobs.task_done()\n            return\n        time.sleep(0.03)\n        done.append(item)\n        jobs.task_done()\n\n\nthread = threading.Thread(target=worker)\nthread.start()\n\nfor item in range(12):\n    try:\n        jobs.put(item, timeout=0.01)\n    except queue.Full:\n        rejected.append(item)\n\njobs.put(None)\njobs.join()\nthread.join()\nprint(\"processed:\", len(done), \"shed:\", len(rejected))\nprint(\"accounted for all 12:\", len(done) + len(rejected) == 12)",
        "explanation": "The queue holds at most 3 items. The producer is faster than the worker, so when the queue is full it waits 10 ms and then sheds the item instead of growing without limit. Exact counts vary run to run because of timing, but processed plus shed is always 12. A real system would return a 429 or slow the producer rather than silently drop; the point is that the limit is a deliberate decision."
      }
    ],
    "howItWorks": "Inside a typical broker-backed queue:\n1. **Enqueue.** The producer sends a message; the broker persists it (to disk or replicated storage) and confirms. Until that confirmation, the producer should assume it may need to retry.\n2. **Dispatch.** A consumer asks for or is pushed the next message. The broker marks it in-flight with a deadline.\n3. **Process.** The consumer does the work. Long jobs should extend their lease or be split into smaller messages.\n4. **Settle.** The consumer acks (message deleted), nacks (message requeued or dead-lettered), or goes silent (timeout, then redelivery).\n5. **Retry and DLQ.** The broker or your code counts attempts. After the limit, the message moves to the DLQ with its failure reason.\n\nMessage size is limited by the system (often kilobytes to a few megabytes; check your provider), so send ids and references, not big payloads. Ordering, retention, maximum delivery attempts and DLQ behaviour vary by product, so read your queue's documentation instead of assuming.\n\nTo operate a queue you watch four numbers: depth (how many waiting), age of oldest message, consumer count and error/DLQ rate. A healthy queue has a stable age; a growing age means consumers are too slow, down or stuck.",
    "diagram": "  Producer                 Queue                    Consumer\n +--------+  send    +-------------+  receive   +---------+\n |  API   | -------> | ready  [3]  | ---------> | worker  |\n +--------+          |             |            +----+----+\n                     | in-flight[1]| <-- ack ------- | ok: delete\n                     |  (deadline) | <-- nack/timeout  fail: back\n                     +------+------+\n                            | attempts >= max\n                            v\n                     +-------------+\n                     | dead-letter | -> alert, inspect, replay\n                     +-------------+",
    "whyItExists": "Calling a slow or unreliable system directly makes your own request slow and unreliable, and traffic spikes overwhelm downstream systems. A queue decouples when work is requested from when it is done, smooths bursts, and gives you retries for free. The alternative, doing everything in the request, is simpler and gives an immediate result but couples your uptime and latency to every dependency.",
    "whenToUse": "Use a queue for work that can finish after the response (send email, generate a report, call a rate-limited vendor API, process an uploaded file, run an AI job), for smoothing spikes into a steady flow, and for retrying flaky downstream calls reliably. It suits integrations where the customer's system is slow or only available in windows. Pair it with idempotent workers and a DLQ from day one.",
    "whenNotToUse": "Do not use a queue when the user needs the result in the same request (a price lookup), when volume is tiny and a simple retry loop is enough, or when you need many independent readers and replay of history; that points to a log like Kafka or to pub/sub. Also avoid hiding a required step behind a queue without any way for the user to see status, because failures then become invisible. A database job table can replace a broker when you already have the database and low volume.",
    "commonMistakes": [
      "Acknowledging on receipt instead of after successful processing, so a crash loses the work.",
      "Non-idempotent consumers, which turn every redelivery into a double charge or double email.",
      "No DLQ and no max attempts, so a poison message loops forever or blocks the queue.",
      "A visibility timeout shorter than the real processing time, which causes parallel duplicate work.",
      "Retrying instantly in a tight loop with no backoff or jitter, hammering an already struggling dependency.",
      "Unbounded queues and no alert on message age, so the backlog grows for days unnoticed.",
      "Stuffing large payloads or secrets in messages instead of references to stored data."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Understand the concept: for each of at-most-once, at-least-once and exactly-once, describe what happens to a message when the consumer crashes after doing the work but before acking, and say which kind of business operation each is acceptable for."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a small exercise: write a worker loop over the in-memory queue with exponential backoff and jitter between retries, a max of 5 attempts and a DLQ. Unit test: succeeds on attempt 3, always fails, and a crash without ack."
      },
      {
        "difficulty": "Medium",
        "prompt": "Apply it in a project: build a 'document processing' mini-pipeline: an upload endpoint enqueues a job id, a worker (using a SQLite table with a status column and a lease timestamp as the queue) processes it, and a status endpoint reports queued/running/done/failed. Include idempotent processing."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: kill the worker mid-job, deliver each message twice, set the lease shorter than the job, enqueue a poison message, and flood the queue 100x faster than the worker. Record the symptoms, then add the fixes (idempotency, lease extension, DLQ, bounded queue) and show before/after output."
      },
      {
        "difficulty": "Hard",
        "prompt": "Document what you learned: write the runbook for your queue: message schema and version, ack and retry policy, visibility timeout and why, DLQ location, step-by-step replay procedure, the dashboards and alerts (depth, oldest age, consumer count, DLQ depth) with thresholds, and a decision record for why a queue (not direct calls or a log)."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does a message queue give you over a direct API call?",
        "answer": "Decoupling in time and failure: the producer returns immediately and the work happens when a consumer is ready, even if the downstream system was briefly down. It also absorbs traffic bursts and provides retries. The cost is eventual rather than immediate results and extra things to operate and monitor."
      },
      {
        "question": "Explain at-least-once delivery and its consequence.",
        "answer": "The broker only deletes a message after an ack, so if a consumer crashes or times out the message is redelivered. That guarantees no loss but allows duplicates. Therefore consumers must be idempotent, for example by deduplicating on a message id recorded in the same transaction as the effect."
      },
      {
        "question": "What is a dead-letter queue and how should it be used?",
        "answer": "It is where messages go after exceeding the maximum delivery attempts or being rejected as unprocessable. It stops poison messages from blocking healthy traffic. It needs an alert and a documented procedure: inspect the reason, fix the cause, and replay or discard deliberately."
      },
      {
        "question": "A job takes 2 minutes but is processed twice by two workers. Why, and what do you do?",
        "answer": "Most likely the visibility timeout is shorter than the job, so the message reappeared while the first worker was still busy. Raise the timeout above worst-case duration or extend the lease with heartbeats, and make the job idempotent anyway since duplicates can still occur. Consider splitting long jobs into smaller steps."
      },
      {
        "question": "How do you preserve ordering with multiple consumers?",
        "answer": "Competing consumers on one queue do not preserve order. Route messages with the same key (like account id) to the same consumer using message groups, partitions or sharded queues, and process each key sequentially. Add version numbers so consumers can detect out-of-order arrivals regardless."
      },
      {
        "question": "The queue depth is flat but customers say work is delayed. What do you check?",
        "answer": "Depth can hide a stuck message, so I look at the age of the oldest message, in-flight count, redelivery rate and the DLQ. A single long-running or repeatedly redelivered message, a consumer that is up but not progressing, or a message group that is blocked can all delay work with a normal depth."
      },
      {
        "question": "How do you handle backpressure?",
        "answer": "Decide the policy explicitly: bound the queue, scale consumers within limits of what the downstream system tolerates, rate-limit or reject at the edge with a clear error, and shed low-priority work. Unbounded queues just turn an overload into hours of latency and memory pressure later. Monitor age of oldest message to see it early."
      },
      {
        "question": "When would you use a database table as a queue instead of a broker?",
        "answer": "When volume is low, you already run the database and want to enqueue in the same transaction as your data change, which avoids dual writes. Workers claim rows with locking like SKIP LOCKED and a lease. I would move to a broker when throughput, fan-out or operational load outgrows it, because polling and cleanup are then yours to maintain."
      }
    ],
    "relatedTopics": [
      "job-queues",
      "dead-letter-queues",
      "idempotent-workers",
      "event-driven-architecture",
      "rabbitmq-and-kafka-fundamentals"
    ],
    "keywords": [
      "message queue",
      "ack",
      "nack",
      "visibility timeout",
      "dead-letter queue",
      "backpressure",
      "at-least-once",
      "poison message"
    ]
  },
  {
    "id": "rabbitmq-and-kafka-fundamentals",
    "title": "RabbitMQ and Kafka fundamentals",
    "level": "intermediate",
    "description": "Phase 5 (Software architecture): two popular brokers, one routes messages to queues and the other stores an ordered, replayable log.",
    "explanation": "**RabbitMQ** and **Kafka** are the two brokers you will most often meet at customer sites. They look similar (producers send, consumers receive) but are built on different models, and picking the wrong one is expensive. **RabbitMQ is a smart router with queues; Kafka is a durable log with dumb-but-fast readers.** Everything below follows from that.\n\n**RabbitMQ (queue model).** Producers do not write to queues directly. They publish to an **exchange**, which routes each message into zero or more **queues** according to **bindings** and a **routing key**. Exchange types commonly used: **direct** (exact key match), **fanout** (copy to all bound queues), **topic** (pattern match on dotted keys such as `orders.eu.*`) and headers. Consumers read from a queue; when they **ack**, the broker deletes the message. **Prefetch** (QoS) limits how many unacked messages a consumer may hold, which spreads work fairly and bounds memory. Unacked messages from a dead connection are requeued. Failed messages can be rejected to a **dead-letter exchange**. Strengths: flexible routing, per-message acks, priorities and TTLs, good for task distribution and request workflows. Messages are generally gone once consumed.\n\n**Kafka (log model).** A **topic** is split into **partitions**; each partition is an append-only, ordered log, and each record has an **offset** (its position). Producers append, usually choosing the partition by hashing a **key** (same key, same partition, so per-key order). Records are not deleted when read; they are kept for a configured **retention** (time or size), or compacted by key. A **consumer group** shares the work: each partition is assigned to at most one consumer in the group, so parallelism is capped by the partition count. Each group stores its own **committed offset** per partition, so many groups can read the same data independently, and a group can **rewind** to replay history. Strengths: high throughput, replay, many independent consumers, event streams and audit trails.\n\n**The key differences, side by side:**\n- **After reading**: RabbitMQ deletes on ack; Kafka keeps the record and only moves the group's offset.\n- **Who tracks position**: RabbitMQ tracks each message's state; Kafka tracks one offset per partition per group.\n- **Replay**: easy in Kafka (reset offset, within retention); not a normal operation in RabbitMQ.\n- **Ordering**: RabbitMQ per queue (weakened by requeues and multiple consumers); Kafka per partition.\n- **Failure of one message**: RabbitMQ can nack or dead-letter that message alone; in Kafka a consumer cannot skip around a bad record without committing past it, so you usually need your own retry topic or DLQ topic.\n- **Parallelism**: RabbitMQ adds consumers to a queue freely; Kafka scales to the number of partitions.\n\n**Delivery semantics depend on when you commit/ack.** If a consumer commits the offset (or acks) **before** processing, a crash loses the record (at most once). If it commits **after** processing, a crash between the two causes reprocessing (at least once). That second choice is the default sensible one, and it makes idempotent processing mandatory. Kafka offers idempotent producers and transactions that can give exactly-once within Kafka-to-Kafka pipelines, but side effects on external systems (a database, an API) still need idempotency. Producers have their own knob: how many replicas must confirm a write before it counts as acknowledged (commonly called acks), trading latency for durability.\n\n**What actually goes wrong in production:**\n1. **Consumer rebalances.** In Kafka, when consumers join, leave or are slow to poll, partitions are reassigned and processing pauses; work in progress may be redone. Fix: keep poll loops responsive, process in bounded batches, commit after work, and use idempotent handlers.\n2. **Hot partition.** One popular key sends most traffic to one partition, so one consumer is overloaded. Fix: better key choice or key salting where per-key order allows, and monitor per-partition lag.\n3. **Lag grows unnoticed.** The group falls behind and may even fall behind retention, so old data is deleted before it is read. Fix: alert on consumer lag and time lag, and size retention with margin.\n4. **Poison record blocks a partition** (Kafka), or poison message requeues in a hot loop (RabbitMQ requeue=true). Fix: bounded retries, then a dead-letter topic/queue; never requeue forever.\n5. **Unbounded RabbitMQ queue.** A slow consumer lets a queue grow until memory or disk alarms block publishers across the broker. Fix: queue length limits or TTLs, prefetch, alerts, and consumers that scale.\n6. **Wrong tool.** A team uses Kafka for simple background jobs and spends weeks on operations, or uses RabbitMQ as an event history and discovers there is nothing to replay. Fix: choose by the model (below), and for managed offerings prefer your cloud's service when the team will inherit it.\n\n**Choosing.** Need to distribute tasks to workers with flexible routing, per-message retry and low volume to moderate volume? RabbitMQ (or a managed queue like SQS) fits. Need an ordered event stream, several independent consumers, replay, or very high throughput? Kafka (or a managed equivalent) fits. In many customer engagements the honest answer is a managed queue or pub/sub from the cloud they already use, because neither Kafka nor RabbitMQ is free to operate. Product features and defaults vary by version and provider, so confirm against current documentation.\n\n**About the examples.** The code below is a pure in-memory **simulation of the models** (exchange, queue and acks; partitioned log, offsets and consumer groups). It runs without any broker and it is **not the client API**: real clients (for example amqplib for RabbitMQ or kafkajs for Kafka) add networking, persistence, replication, rebalancing and many settings. Use the simulation to build the mental model, then read the client docs for the real thing.",
    "analogy": "RabbitMQ is a post office sorting room: letters are routed into pigeonholes and removed when collected. Kafka is a library's newspaper archive: every edition stays on the shelf in order, and each reader keeps their own bookmark and can go back to re-read.",
    "examples": [
      {
        "title": "RabbitMQ model: exchange, bindings, queues, prefetch and acks (simulation)",
        "code": "class Broker {\n  constructor() { this.exchanges = new Map(); this.queues = new Map(); this.dropped = 0; }\n  declareQueue(name) { this.queues.set(name, { ready: [], unacked: new Map(), nextTag: 1 }); }\n  declareExchange(name, type) { this.exchanges.set(name, { type, bindings: [] }); }\n  bind(exchange, queue, key) { this.exchanges.get(exchange).bindings.push({ queue, key }); }\n  publish(exchange, key, body) {\n    const { type, bindings } = this.exchanges.get(exchange);\n    const targets = bindings.filter((b) => type === \"fanout\" || b.key === key);\n    if (targets.length === 0) this.dropped++;\n    for (const { queue } of targets) this.queues.get(queue).ready.push({ body, redelivered: false });\n  }\n  get(queueName, prefetch) {\n    const queue = this.queues.get(queueName);\n    if (queue.unacked.size >= prefetch || queue.ready.length === 0) return null;\n    const message = queue.ready.shift(), tag = queue.nextTag++;\n    queue.unacked.set(tag, message);\n    return { tag, ...message };\n  }\n  ack(queueName, tag) { this.queues.get(queueName).unacked.delete(tag); }\n  nack(queueName, tag, requeue) {\n    const queue = this.queues.get(queueName);\n    const { body } = queue.unacked.get(tag);\n    queue.unacked.delete(tag);\n    if (requeue) queue.ready.unshift({ body, redelivered: true });\n  }\n}\n\nconst broker = new Broker();\n[\"emails\", \"audit\", \"invoices\"].forEach((name) => broker.declareQueue(name));\nbroker.declareExchange(\"events\", \"fanout\"); broker.declareExchange(\"billing\", \"direct\");\nbroker.bind(\"events\", \"emails\"); broker.bind(\"events\", \"audit\"); broker.bind(\"billing\", \"invoices\", \"invoice.created\");\nbroker.publish(\"events\", \"\", \"user-signed-up\");\nbroker.publish(\"billing\", \"invoice.created\", \"inv-1\");\nbroker.publish(\"billing\", \"invoice.unknown\", \"inv-2\");\nconsole.log(\"emails:\", broker.queues.get(\"emails\").ready.length, \"audit:\", broker.queues.get(\"audit\").ready.length, \"dropped:\", broker.dropped);\nconst first = broker.get(\"invoices\", 1);\nconsole.log(\"got:\", first.body, \"| second get blocked by prefetch:\", broker.get(\"invoices\", 1));\nbroker.nack(\"invoices\", first.tag, true);\nconst again = broker.get(\"invoices\", 1);\nconsole.log(\"redelivered:\", again.body, again.redelivered);\nbroker.ack(\"invoices\", again.tag);",
        "explanation": "A fanout exchange copies one message to both bound queues. A direct exchange routes by exact key, and an unroutable message (key with no binding) is counted as dropped, which a real broker also does unless you configure otherwise. Prefetch of 1 blocks a second delivery until the first is settled. A nack with requeue puts the message back flagged as redelivered, then an ack removes it. This models the semantics only, not the amqplib API.",
        "walkthrough": [
          {
            "code": "bind(exchange, queue, key)",
            "explanation": "A binding links an exchange to a queue with a key. Producers only know exchanges; the bindings decide where messages go."
          },
          {
            "code": "type === \"fanout\" || b.key === key",
            "explanation": "Fanout ignores the key and copies to every bound queue. Direct requires an exact key match."
          },
          {
            "code": "if (queue.unacked.size >= prefetch ...) return null;",
            "explanation": "Prefetch caps unacked messages per consumer, so one slow consumer cannot hoard the queue."
          },
          {
            "code": "nack(queueName, tag, requeue)",
            "explanation": "A negative ack with requeue returns the message to the front, marked redelivered. Requeuing a poison message endlessly is a classic production bug."
          },
          {
            "code": "ack(queueName, tag) { ...unacked.delete(tag); }",
            "explanation": "Only the ack permanently removes the message, which is why RabbitMQ is at-least-once when you ack after processing."
          }
        ]
      },
      {
        "title": "Kafka model: partitioned log, keys, offsets and consumer groups (simulation)",
        "code": "class Topic {\n  constructor(partitionCount) {\n    this.partitions = Array.from({ length: partitionCount }, () => []);\n    this.committed = new Map();\n  }\n  partitionFor(key) {\n    let hash = 0;\n    for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;\n    return hash % this.partitions.length;\n  }\n  produce(key, value) {\n    const partition = this.partitionFor(key);\n    this.partitions[partition].push({ key, value });\n    return { partition, offset: this.partitions[partition].length - 1 };\n  }\n  poll(group, partition, max) {\n    const start = this.committed.get(group + \":\" + partition) ?? 0;\n    return this.partitions[partition].slice(start, start + max).map((record, i) => ({ ...record, offset: start + i }));\n  }\n  commit(group, partition, nextOffset) { this.committed.set(group + \":\" + partition, nextOffset); }\n}\nfunction assign(partitionCount, members) {\n  const owners = {};\n  for (let p = 0; p < partitionCount; p++) (owners[members[p % members.length]] ??= []).push(p);\n  return owners;\n}\nconst topic = new Topic(3);\nfor (const [key, value] of [[\"alice\", \"login\"], [\"bob\", \"login\"], [\"alice\", \"buy\"], [\"alice\", \"logout\"], [\"bob\", \"buy\"]]) topic.produce(key, value);\nconst aliceP = topic.partitionFor(\"alice\");\nconsole.log(\"alice events in order:\", topic.partitions[aliceP].map((r) => r.value).join(\",\"));\nconsole.log(\"assignment with 2 members:\", JSON.stringify(assign(3, [\"c1\", \"c2\"])));\nconsole.log(\"assignment with 4 members:\", JSON.stringify(assign(3, [\"c1\", \"c2\", \"c3\", \"c4\"])));\nconst batch = topic.poll(\"billing\", aliceP, 10);\ntopic.commit(\"billing\", aliceP, batch.at(-1).offset + 1);\nconsole.log(\"billing next poll:\", topic.poll(\"billing\", aliceP, 10).length, \"| analytics poll:\", topic.poll(\"analytics\", aliceP, 10).length);\ntopic.commit(\"billing\", aliceP, 0);\nconsole.log(\"billing after rewind:\", topic.poll(\"billing\", aliceP, 10).length);",
        "explanation": "All of alice's events hash to the same partition, so they stay in order. With 4 consumers and only 3 partitions, one consumer gets nothing: parallelism is capped by partition count. Two groups (billing, analytics) read the same data with independent offsets, and resetting an offset replays history. Real Kafka uses its own partitioner and a group coordinator for assignment and rebalancing; this only shows the model."
      },
      {
        "title": "Failure case: commit-before vs commit-after processing (simulation)",
        "code": "function run(mode) {\n  const log = [\"r0\", \"r1\", \"r2\", \"r3\", \"r4\"];\n  const effects = [];\n  let committed = 0;\n  let crashPending = true;\n\n  function consume() {\n    for (let offset = committed; offset < log.length; offset++) {\n      if (mode === \"commit-first\") committed = offset + 1;\n      if (offset === 3 && crashPending) {\n        crashPending = false;\n        if (mode === \"process-first\") effects.push(log[offset]);\n        throw new Error(\"consumer crashed\");\n      }\n      effects.push(log[offset]);\n      if (mode === \"process-first\") committed = offset + 1;\n    }\n  }\n\n  try {\n    consume();\n  } catch (error) {\n    console.log(mode + \": \" + error.message + \", restarting from offset \" + committed);\n    consume();\n  }\n  return effects;\n}\n\nfor (const mode of [\"commit-first\", \"process-first\"]) {\n  const effects = run(mode);\n  const lost = [\"r0\", \"r1\", \"r2\", \"r3\", \"r4\"].filter((r) => !effects.includes(r));\n  const duplicated = effects.filter((r, i) => effects.indexOf(r) !== i);\n  console.log(\"  effects:\", effects.join(\" \"), \"| lost:\", lost, \"| duplicated:\", duplicated);\n}",
        "explanation": "With commit-first (at most once) the crash at r3 happens after the offset moved past it, so r3 is lost. With process-first (at least once) the crash happens after the side effect but before the commit, so r3 is processed twice. Neither is exactly once. The usual choice is process-first plus an idempotent handler, so the duplicate is harmless."
      }
    ],
    "howItWorks": "**RabbitMQ flow:** producer publishes to an exchange with a routing key; the exchange matches bindings and copies the message into each matching queue; the broker pushes messages to consumers up to their prefetch limit; each consumer acks or nacks; unacked messages from a lost connection return to the queue. Queues and messages can be marked durable/persistent so they survive a broker restart (this costs throughput), and queues can be mirrored or replicated by a quorum mechanism depending on version and configuration.\n\n**Kafka flow:** a producer picks a partition (by key hash, or round-robin if no key) and appends to that partition's leader; followers replicate it; the write is acknowledged according to the producer's acks setting. Consumers in a group each own some partitions, **poll** batches from their current position, process them, and **commit** the next offset. If a consumer leaves or stops polling in time, the group **rebalances** and its partitions move to others, which resume from the last committed offset. Records older than retention are deleted regardless of whether they were read.\n\nThe practical operating differences: RabbitMQ is watched through queue length, unacked count, and memory/disk alarms; Kafka through consumer lag per partition, under-replicated partitions, disk and retention headroom. Both need capacity planning, upgrades and security configuration, which is why managed services are attractive for systems you hand over.",
    "diagram": "  RabbitMQ                               Kafka\n  producer                               producer (key=alice)\n     |                                      |  hash(key) % partitions\n     v                                      v\n  [exchange] --binding--> [queue A]      topic: orders\n     |        --binding--> [queue B]     p0: 0 1 2 3 4 ->\n     |                       |           p1: 0 1 2 ->\n     |                  consumer acks    p2: 0 1 2 3 ->\n     |                  msg deleted         ^        ^\n  routes by key/pattern                group A offset  group B offset\n  (copy per queue)                     (own bookmark each, replayable)",
    "whyItExists": "Teams needed to pass messages reliably between systems without tying them together. RabbitMQ grew from the traditional message-broker idea, route and deliver tasks with per-message guarantees. Kafka grew from the need to move huge streams of events and let many systems read the same history independently and replay it. If neither is needed, a managed cloud queue or simple database table avoids running a broker at all.",
    "whenToUse": "Use RabbitMQ for task distribution and routing between services: background jobs, request workflows, per-message retry and dead-lettering, moderate volume, priorities and TTLs. Use Kafka for event streams that several consumers read, replay or reprocess (audit trails, analytics feeds, change data capture, rebuilding a search index), and for high-throughput ingestion. When the customer already runs one, prefer extending it over introducing a second.",
    "whenNotToUse": "Do not run Kafka for a few background jobs, and do not run either broker yourself if a managed queue or pub/sub covers the need and the customer's team is small. Avoid RabbitMQ when you need long retention and replay of history as a feature. Neither replaces a database: they are transport, not a query store, and neither makes your side effects exactly-once. If a simple table with polling meets your throughput, it is the cheaper choice to hand over.",
    "commonMistakes": [
      "Choosing a broker by popularity. Decide from the model: routed tasks that are removed after processing, or a replayable ordered log.",
      "Committing the offset or acking before processing, which silently loses records on a crash.",
      "Assuming Kafka ordering is global. It is per partition, so choose keys that group what must stay ordered.",
      "More consumers than partitions in a Kafka group, which leaves the extra consumers idle.",
      "Requeueing failed RabbitMQ messages forever instead of limiting attempts and dead-lettering.",
      "Ignoring retention, so a lagging Kafka consumer loses data that was deleted before it was read.",
      "Treating the simulation or a tutorial's single-node setup as production: no replication, authentication, TLS, monitoring or capacity plan."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Understand the concept: draw RabbitMQ and Kafka side by side for the same use case (order events consumed by billing and analytics). Mark what is deleted and when, where position is tracked, and what happens if analytics is down for an hour in each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a small exercise: extend the Broker simulation with a topic exchange supporting patterns like orders.*.created, and a dead-letter queue after 3 requeues. Test routing for at least 5 keys."
      },
      {
        "difficulty": "Medium",
        "prompt": "Apply it in a project: build a mini 'activity feed' using the Kafka-model simulation: producers emit events keyed by user id, two consumer groups (feed builder and audit) keep separate offsets, and a rebuild command resets one group's offsets to regenerate the feed. Make the feed builder idempotent."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose in the simulations: crash between processing and commit, commit before processing, add consumers beyond the partition count, make one key dominate traffic, and inject a poison record. Tabulate the loss, duplication, idle consumers and lag for each, then add handling for each."
      },
      {
        "difficulty": "Hard",
        "prompt": "Document what you learned: write a decision record choosing between RabbitMQ, Kafka and a managed cloud queue for a named customer scenario. It must cover requirements (throughput, replay, ordering, team skills), options with costs, the choice, delivery semantics and idempotency plan, monitoring (lag/queue depth, DLQ), and what you would revisit if load grew 10x."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the fundamental difference between RabbitMQ and Kafka?",
        "answer": "RabbitMQ is a queue-based broker where an exchange routes messages to queues and a message is deleted after it is acked. Kafka is a partitioned, append-only log where records are retained and each consumer group keeps its own offset. So RabbitMQ suits routed task distribution, while Kafka suits ordered streams, many independent readers and replay."
      },
      {
        "question": "How does ordering work in Kafka?",
        "answer": "Order is guaranteed only within a partition. Producers choose the partition by key hash, so all events for one key stay in order. To preserve ordering for an entity, use its id as the key; for global order you would need a single partition, which limits throughput."
      },
      {
        "question": "What is a consumer group and how does it limit parallelism?",
        "answer": "A consumer group is a set of consumers sharing a topic's work, with each partition assigned to exactly one member at a time. Parallelism therefore cannot exceed the partition count, and extra consumers sit idle. Different groups read the same topic independently with their own offsets."
      },
      {
        "question": "When do you commit the offset and why does it matter?",
        "answer": "Commit after the processing succeeded. Committing before gives at-most-once and loses records on a crash; committing after gives at-least-once, so a crash causes reprocessing and your handler must be idempotent. Exactly-once effects on external systems come from idempotency, not from the commit timing."
      },
      {
        "question": "A Kafka consumer group's lag keeps growing. What do you investigate?",
        "answer": "Check whether lag is on all partitions or one (a hot key), whether consumers are running and rebalancing repeatedly, processing time per record and downstream dependencies such as a slow database, and whether there are fewer consumers than partitions. Then fix the cause: scale up to the partition count, optimise or batch the handler, fix the key, and watch that lag stays within retention."
      },
      {
        "question": "In RabbitMQ a bad message keeps being requeued and consumes CPU. What do you do?",
        "answer": "It is a poison message in a requeue loop. Stop requeueing on failure: nack without requeue to route it to a dead-letter exchange after a bounded number of attempts, ideally with a delay queue for backoff. Then inspect it in the DLQ, fix the consumer or data, and replay. Add an alert on DLQ depth."
      },
      {
        "question": "A customer asks whether to use Kafka for sending 5,000 emails a day. What do you say?",
        "answer": "Probably not. That is simple background work with low volume, so a managed queue or even a database job table is cheaper to run and hand over. I would pick Kafka only if they also need replayable event history, multiple independent consumers or much higher throughput. I'd explain the operating cost in their terms."
      },
      {
        "question": "Can you get exactly-once processing with these brokers?",
        "answer": "Not end to end by configuration alone. Kafka can provide exactly-once semantics within Kafka read-process-write pipelines using idempotent producers and transactions, but side effects on an external database or API still can repeat. The robust approach is at-least-once delivery with idempotent consumers, using unique keys or version checks in the target system."
      }
    ],
    "relatedTopics": [
      "message-queues",
      "event-driven-architecture",
      "pub-sub-architecture",
      "dead-letter-queues",
      "eventual-consistency"
    ],
    "keywords": [
      "RabbitMQ",
      "Kafka",
      "exchange",
      "partition",
      "offset",
      "consumer group",
      "prefetch",
      "retention"
    ]
  },
  {
    "id": "pub-sub-architecture",
    "title": "Pub/sub architecture",
    "level": "intermediate",
    "description": "Phase 5 (Software architecture): publishers send messages to a topic and every subscriber gets its own copy, so producers never need to know who is listening.",
    "explanation": "**Publish/subscribe (pub/sub)** is a messaging style where a **publisher** sends a message to a named **topic** (a channel) and the **broker** (the messaging system in the middle) delivers a copy to every **subscriber** of that topic. The publisher does not know who the subscribers are, how many there are, or whether any exist. That one-way ignorance is the whole point: you can add a new consumer next quarter without touching the producer.\n\nTwo ideas get mixed up, so separate them early:\n- **Queue (point-to-point)**: each message goes to exactly **one** worker among several competing ones. Use it to share work.\n- **Pub/sub (fan-out)**: each message goes to **every** interested subscriber. Use it to broadcast a fact.\nMost real brokers combine them with **consumer groups**: each group gets every message (pub/sub between groups), but inside a group only one member handles each message (queue behaviour). Billing and search-indexing are two groups; three billing workers share the billing group's load.\n\nWhat you publish matters. An **event** states a fact that already happened (`order.placed`); a **command** asks someone to do something (`send.email`). Pub/sub fits events. If you publish commands to a topic, you have quietly coupled the publisher to a specific subscriber again, just with extra steps.\n\nMental model for a senior: pub/sub trades **simplicity for decoupling**. A direct call is easy to follow and fails loudly. A published event is easy to extend and fails quietly: nobody is told that the stock subscriber threw an error three hours ago. Everything hard about pub/sub (ordering, duplicates, replay, observability) comes from that trade.\n\nDetails you must know:\n- **Delivery guarantees** (commonly): *at-most-once* (may lose, never duplicates), *at-least-once* (never loses, may duplicate; the usual default), *exactly-once* (only achievable end to end with idempotent consumers or a transactional pipeline; treat vendor claims carefully).\n- **Ordering**: usually guaranteed only within one partition or message key, not across a whole topic. Order the events for one order id, not all orders.\n- **Durability and replay**: log-based systems (Kafka-style) keep messages for a retention period so a new subscriber can replay history. Classic brokers (RabbitMQ-style) delete a message once acknowledged. Many cloud pub/sub services sit in between; behaviour varies by provider.\n- **Filtering and routing**: topic hierarchies, wildcards or message attributes let subscribers receive only what they need.\n- **Schema**: the event format is a public contract. Version it and only add optional fields (see schema evolution).\n\n**What actually goes wrong in production:**\n1. **Duplicate delivery.** A subscriber processes a message, crashes before acknowledging, and the broker redelivers. Fix: make handlers idempotent (store processed event ids, or make the write naturally repeatable) and never rely on exactly-once.\n2. **Poison message.** One malformed event throws on every attempt and blocks a partition or loops forever. Fix: bounded retries with backoff, then a **dead-letter queue (DLQ)** with an alert and a replay tool.\n3. **Slow subscriber.** A subscriber falls behind and the backlog grows (consumer lag). Fix: alert on lag, scale consumers within the group, and make sure one slow subscriber cannot slow the others (separate queues per subscriber).\n4. **Out-of-order events.** `order.cancelled` arrives before `order.placed` because they used different keys or partitions. Fix: key by entity id, carry a version or timestamp, and make handlers tolerate gaps.\n5. **Silent contract break.** The publisher renames a field and three unknown subscribers break. Fix: schema registry or contract tests, additive changes only, and a catalogue of who subscribes to what.\n\nAs a forward deployed engineer you will usually meet pub/sub as a customer's existing cloud service (SNS/SQS, Google Pub/Sub, Azure Service Bus, Kafka, RabbitMQ) rather than designing a broker. Your job is to learn its delivery semantics, retention and ordering rules from its documentation, then write consumers that survive duplicates, retries and gaps. Webhooks are pub/sub over HTTP: the same rules apply to the receiving endpoint.",
    "analogy": "A radio station broadcasts one show without knowing who tunes in. Anyone with a radio on that frequency hears it, a new listener can join without the station changing anything, and a listener who is out of the car simply misses it unless the station also keeps recordings.",
    "examples": [
      {
        "title": "A tiny in-memory broker with isolated subscribers (runnable)",
        "code": "class Broker {\n  constructor() {\n    this.topics = new Map();\n  }\n  subscribe(topic, name, handler) {\n    if (!this.topics.has(topic)) this.topics.set(topic, new Map());\n    this.topics.get(topic).set(name, handler);\n  }\n  publish(topic, message) {\n    const subscribers = this.topics.get(topic) ?? new Map();\n    for (const [name, handler] of subscribers) {\n      try {\n        handler(JSON.parse(JSON.stringify(message)));\n      } catch (error) {\n        console.log(\"  [\" + name + \"] failed:\", error.message);\n      }\n    }\n    return subscribers.size;\n  }\n}\n\nconst broker = new Broker();\nbroker.subscribe(\"order.placed\", \"email\", (m) => console.log(\"  [email] receipt for order\", m.orderId));\nbroker.subscribe(\"order.placed\", \"stock\", () => {\n  throw new Error(\"warehouse API down\");\n});\nbroker.subscribe(\"order.placed\", \"analytics\", (m) => console.log(\"  [analytics] revenue +\", m.total));\n\nconsole.log(\"delivered to\", broker.publish(\"order.placed\", { orderId: 7, total: 30 }), \"subscribers\");\nconsole.log(\"delivered to\", broker.publish(\"order.cancelled\", { orderId: 7 }), \"subscribers\");",
        "explanation": "One publish reaches three subscribers. The stock subscriber throws, yet email and analytics still run: the broker catches each handler's error so one bad subscriber cannot block the others. A topic with no subscribers is not an error; the publisher just gets 0. The JSON copy stops subscribers from mutating each other's message. A real broker would also queue, retry and persist; this shows only the fan-out contract.",
        "walkthrough": [
          {
            "code": "subscribe(topic, name, handler) { ... this.topics.get(topic).set(name, handler); }",
            "explanation": "The broker keeps a map of topic to named handlers. Subscribers register themselves; the publisher is never involved."
          },
          {
            "code": "const subscribers = this.topics.get(topic) ?? new Map();",
            "explanation": "Publishing to a topic nobody listens to is valid. The publisher cannot know and must not care."
          },
          {
            "code": "handler(JSON.parse(JSON.stringify(message)));",
            "explanation": "Every subscriber receives its own copy, so one cannot corrupt what the next sees."
          },
          {
            "code": "try { ... } catch (error) { console.log(\"  [\" + name + \"] failed:\", error.message); }",
            "explanation": "Failure isolation: a throwing subscriber is logged and skipped. In production this is where retry and dead-letter logic lives."
          },
          {
            "code": "broker.subscribe(\"order.placed\", \"stock\", () => { throw new Error(\"warehouse API down\"); });",
            "explanation": "Simulates a broken consumer. Notice the publisher still reports delivery to 3 subscribers: success on publish says nothing about success of processing."
          }
        ]
      },
      {
        "title": "Failure case: duplicates, retries and a dead-letter list (runnable)",
        "code": "const MAX_ATTEMPTS = 3;\nconst processed = new Set();\nconst deadLetters = [];\nconst balances = { alice: 100 };\n\nfunction handle(event, attempt) {\n  if (event.id === \"evt-3\" && attempt < 2) throw new Error(\"db timeout\");\n  if (event.id === \"evt-4\") throw new Error(\"malformed payload\");\n  if (processed.has(event.id)) {\n    console.log(\"skip duplicate\", event.id);\n    return;\n  }\n  balances.alice += event.amount;\n  processed.add(event.id);\n  console.log(\"applied\", event.id, \"balance\", balances.alice);\n}\n\nfunction deliver(event) {\n  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {\n    try {\n      handle(event, attempt);\n      return;\n    } catch (error) {\n      console.log(\"attempt\", attempt, \"for\", event.id, \"failed:\", error.message);\n    }\n  }\n  deadLetters.push(event);\n}\n\nconst stream = [\n  { id: \"evt-1\", amount: 10 },\n  { id: \"evt-1\", amount: 10 },\n  { id: \"evt-3\", amount: 5 },\n  { id: \"evt-4\", amount: 99 },\n];\nstream.forEach(deliver);\nconsole.log(\"final balance\", balances.alice, \"| dead letters:\", deadLetters.map((e) => e.id));",
        "explanation": "Models at-least-once delivery. evt-1 arrives twice and the processed-id set makes the second one a no-op, so the balance is credited once. evt-3 fails once and succeeds on retry. evt-4 is permanently malformed, so after 3 attempts it lands in the dead-letter list instead of looping forever. Final balance is 115, not 125."
      },
      {
        "title": "Fan-out between groups, load sharing inside a group (runnable Python)",
        "language": "python",
        "code": "from itertools import cycle\n\n\nclass Topic:\n    def __init__(self):\n        self.groups = {}\n\n    def subscribe(self, group, members):\n        self.groups[group] = {\"members\": cycle(members), \"log\": []}\n\n    def publish(self, message):\n        for group, state in self.groups.items():\n            consumer = next(state[\"members\"])\n            state[\"log\"].append((consumer, message))\n\n\ntopic = Topic()\ntopic.subscribe(\"billing\", [\"billing-1\", \"billing-2\"])\ntopic.subscribe(\"search-index\", [\"indexer-1\"])\n\nfor n in range(1, 5):\n    topic.publish(\"product-updated-\" + str(n))\n\nfor group, state in topic.groups.items():\n    print(group)\n    for consumer, message in state[\"log\"]:\n        print(\"  \", consumer, \"<-\", message)",
        "explanation": "Each consumer group receives every message (billing and search-index both see all four), while inside the billing group the messages alternate between two workers. This is the consumer-group model used by Kafka-style systems, simplified to round-robin. Real systems assign by partition so the same key always goes to the same worker."
      }
    ],
    "howItWorks": "Publisher, broker and subscribers are separate. The broker holds the topic, tracks each subscriber (or group) independently, and delivers copies.\n1. The publisher sends a message to a topic and waits for the broker to confirm it stored it (a publisher acknowledgement).\n2. The broker appends it to the topic's storage and fans out: each subscription gets its own cursor or queue.\n3. A subscriber receives the message, processes it, then **acknowledges** it. Only then does the broker move that subscription's position forward.\n4. No acknowledgement within a timeout means redelivery. After too many failed attempts the broker moves the message to a dead-letter queue (if configured).\nBecause every subscription has its own position, a slow subscriber only delays itself. That independence is what makes adding consumers safe.",
    "diagram": "Publisher\n   |  publish(\"order.placed\")\n   v\n+---------------- Broker ----------------+\n|  topic: order.placed                     |\n|  [m1][m2][m3][m4] ...                    |\n|     |            |             |         |\n|  sub:billing  sub:search   sub:email     |\n|  (group, 2 w) (group, 1 w) (group, 1 w)  |\n+-----|------------|-------------|---------+\n      v            v             v\n   worker-1/2   indexer-1     mailer-1\n   (share load) (all msgs)    (all msgs)\n      |ack          |ack         |ack\n      +-- no ack --> redelivery --> DLQ",
    "whyItExists": "Direct calls couple systems: the order service must know about billing, email, analytics and search, and a slow or dead one slows the order. Pub/sub inverts that so the producer states a fact once and consumers attach themselves. It also lets teams ship independently and absorbs traffic spikes. The alternatives are synchronous API calls (simpler, immediate errors, tight coupling) and a shared database (even tighter coupling).",
    "whenToUse": "Use pub/sub when one event interests several independent consumers, when consumers may be added later, or when the producer must not wait for the consumers. Typical cases are order events feeding billing, email and analytics; change feeds that keep a search index current; and notifications. It is also a good fit when consumers may be offline and should catch up later. Prefer a log-based broker if you need replay or a new consumer must see history.",
    "whenNotToUse": "Do not use it when the caller needs an immediate answer (a price lookup, a permission check): use a synchronous API. Avoid it when there is exactly one consumer and one step; a plain queue or function call is simpler to operate and debug. Be careful when strict global ordering or a transaction across steps is required; use a saga or a single database. Do not add a broker to a small system just to look scalable: you inherit duplicates, lag and monitoring.",
    "commonMistakes": [
      "Assuming exactly-once delivery and writing non-idempotent handlers, so a redelivery double-charges or double-emails.",
      "Publishing commands or whole database rows as 'events', which couples consumers to the publisher's internals.",
      "Having no dead-letter queue or retry cap, so one bad message loops forever or blocks the partition.",
      "Assuming global ordering, when ordering usually holds only per partition or key.",
      "Changing an event's shape without versioning or telling subscribers, breaking consumers you did not know existed.",
      "Treating a successful publish as a successful business outcome, with no monitoring of consumer lag or failures.",
      "Letting all subscribers share one queue, so a slow consumer delays every other one."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain in your own words the difference between a queue and pub/sub, and where consumer groups fit. Then classify these as event or command: `invoice.paid`, `send.reminder`, `user.deleted`, `resize.image`. Draw the topic, two groups and three workers on paper."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the in-memory broker so each subscriber has its own queue and a retry counter, drops to a dead-letter array after 3 failures, and supports a wildcard like `order.*`. Write three asserts: fan-out reaches all, a failing subscriber does not block others, a message lands in the DLQ after 3 attempts."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a customer's support tool must update a CRM, post to chat and write an audit log whenever a ticket closes. Design the topic, the event schema (id, type, version, occurredAt, payload), the three subscriptions and what each does when it receives the same event twice. Build it with an in-memory broker."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: inject duplicate delivery, out-of-order events (cancelled before placed), a slow subscriber and a poison message into your project. For each, write a test that shows what the system does and fix the ones that corrupt data. Record the lag metric you would alert on."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook for the topic: owner, event schema and versioning rules, list of subscribers, delivery guarantee used, retry and DLQ settings, how to replay a DLQ message safely, which dashboards and alerts exist (lag, DLQ depth, error rate), and who to page."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is pub/sub and how does it differ from a message queue?",
        "answer": "Pub/sub delivers every message to all subscribers of a topic; a queue delivers each message to one of several competing workers. Pub/sub broadcasts facts, queues share work. Many brokers combine them with consumer groups: fan-out between groups, load sharing within a group."
      },
      {
        "question": "What delivery guarantees do brokers offer and which should you design for?",
        "answer": "At-most-once (may lose), at-least-once (may duplicate) and, with caveats, exactly-once. Design for at-least-once with idempotent consumers, because duplicates are certain eventually and true end-to-end exactly-once needs cooperation from consumers and storage."
      },
      {
        "question": "A subscriber processed an event but crashed before acknowledging. What happens and how do you make it safe?",
        "answer": "The broker redelivers, so the handler runs twice. Make it idempotent: record the event id in the same transaction as the side effect and skip known ids, or use writes that are naturally repeatable such as upserts. Do not try to prevent redelivery."
      },
      {
        "question": "How do you handle a poison message?",
        "answer": "Cap retries with backoff, then move the message to a dead-letter queue and alert on its depth, so the stream keeps flowing. Keep the original payload and error for diagnosis, fix the bug or data, and replay from the DLQ. Never drop it silently."
      },
      {
        "question": "Your consumers receive order.cancelled before order.placed. Why, and what do you do?",
        "answer": "Events were routed through different partitions or keys, or retried independently, so ordering is not guaranteed across them. Key every event by entity id so one entity's events stay ordered, include a version or timestamp, and let handlers park or reconcile out-of-order events rather than assuming sequence."
      },
      {
        "question": "When would you choose Kafka-style logs over a classic queue broker?",
        "answer": "When you need replay, many independent consumers reading the same history, high throughput, or stream processing. A classic broker is simpler for task distribution with per-message routing and no need for history. The cost of logs is partition design and more operational knowledge."
      },
      {
        "question": "A team wants to rename a field in a widely used event. What is your approach?",
        "answer": "Treat the event as a public API. Add the new field alongside the old one, publish both for a deprecation window, find all subscribers through the catalogue or logs, migrate them, then remove the old field. Use contract tests or a schema registry to catch breaks early."
      },
      {
        "question": "Consumer lag on one subscription grows steadily. How do you investigate and respond?",
        "answer": "Check whether the handler got slower (a downstream dependency), the error rate and retry volume, and whether publish volume spiked. Short term, scale consumers up to the partition count or increase batch size; long term, fix the slow dependency or shed work. Confirm other subscribers are unaffected, which tells you the isolation is working."
      }
    ],
    "relatedTopics": [
      "event-driven-architecture",
      "message-queues",
      "rabbitmq-and-kafka-fundamentals",
      "idempotency",
      "webhook-architecture"
    ],
    "keywords": [
      "pub/sub",
      "topic",
      "subscriber",
      "consumer group",
      "fan-out",
      "dead-letter queue",
      "at-least-once"
    ]
  },
  {
    "id": "outbox-pattern",
    "title": "Outbox pattern",
    "level": "advanced",
    "description": "Phase 5 (Software architecture): write the event to an outbox table in the same database transaction as the business data, then a relay publishes it, so data and events never drift apart.",
    "explanation": "The **dual-write problem**: a service must change its database and tell the world about it by publishing an event. Those are two systems, and no transaction spans both. Do the database write first and the process can die before publishing: the order exists, nobody hears about it. Publish first and the database write can fail: an event announces something that never happened. Retrying does not fix this, because the crash can happen between the two calls.\n\nThe **transactional outbox** solves it by making the event just another row. Inside the **same local database transaction** that saves the order, you insert a row into an `outbox` table describing the event. The transaction is atomic, so either both the order and its event row exist, or neither does. A separate process, the **relay** (or message dispatcher), reads unpublished outbox rows and publishes them to the broker, then marks them published.\n\nWhat this guarantees, precisely: **the event will be published at least once if and only if the business change committed**. It does not guarantee exactly-once. The relay can publish a row and crash before marking it, so on restart it publishes again. Therefore consumers must be idempotent. A common companion is the **inbox** table on the consumer side: store the event id in the same transaction as the consumer's own change, and ignore ids already seen.\n\nTwo ways to build the relay:\n- **Polling publisher**: a loop queries `WHERE published_at IS NULL ORDER BY id`, publishes, marks. Simple, works on any database, adds some latency (the poll interval) and read load. With several relay instances use `FOR UPDATE SKIP LOCKED` (PostgreSQL, MySQL 8 and others) so they do not grab the same rows.\n- **Change data capture (CDC)**: a tool such as Debezium reads the database's write-ahead log and streams new outbox rows to the broker. Lower latency, no polling load, but extra infrastructure and operational skill. Often the outbox row is deleted soon after, since the log already captured the insert.\n\nDesign details a senior gets right:\n- **Ordering**: use an increasing id and publish in id order, keyed by aggregate id, so one entity's events stay ordered. Strict ordering with several relays needs partitioning by key.\n- **Event content**: store the full serialized event in the row so the relay is dumb and the event is exactly what was true at commit time.\n- **Cleanup**: published rows pile up. Delete or archive them on a schedule, or the table and its index bloat.\n- **Event id**: generate it when the row is written (a UUID or the row id), so retries carry the same id and consumers can deduplicate.\n- **Same database only**: the outbox must live in the database that holds the business data. An outbox in another store brings back the dual-write problem.\n\n**What actually goes wrong in production:**\n1. **Relay crashes after publishing, before marking.** The event goes out twice. Fix: at-least-once is the contract; consumers dedupe by event id (inbox table, idempotent writes).\n2. **Outbox table grows without bound or the relay falls behind.** Polling slows, delivery latency climbs. Fix: partial index on unpublished rows, delete published rows in batches, alert on the age of the oldest unpublished row.\n3. **Two relay instances publish the same rows concurrently.** Duplicates and reordering. Fix: row locking with SKIP LOCKED, or run a single leader relay per partition.\n4. **Poison row.** One row the broker rejects (too large, bad schema) blocks everything behind it. Fix: attempt counter, move after N failures to a dead-letter state, alert.\n5. **Long transactions or gaps in ids.** Ids are assigned at insert but become visible at commit, so a relay can read id 11 before id 10 commits and then skip 10. Fix: use a relay design that tolerates this (a small lag window, or CDC reading commit order), and never mark progress by a high-water id alone.\n\nCost and trade-offs: you pay an extra insert per business write, an extra component to run and monitor, and added latency. You gain reliable events without distributed transactions. The alternative, two-phase commit across database and broker, is rarely available and hurts availability. For a forward deployed engineer the outbox is the standard answer to 'our system of record updates but the downstream system sometimes never hears about it'.",
    "analogy": "You write a letter and put it in the out-tray on your desk in the same motion as filing the signed contract. A courier collects letters from the tray later. If the courier is late, the letter still waits; if the courier delivers twice by accident, the recipient notices the same reference number and ignores the copy.",
    "examples": [
      {
        "title": "Dual write loses the event; outbox does not (runnable Python, sqlite3)",
        "language": "python",
        "code": "import json\nimport sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.executescript(\"\"\"\nCREATE TABLE orders (id INTEGER PRIMARY KEY, total INTEGER);\nCREATE TABLE outbox (id INTEGER PRIMARY KEY AUTOINCREMENT, topic TEXT, payload TEXT, published INTEGER DEFAULT 0);\n\"\"\")\nbroker = []\n\ndef place_order_dual_write(order_id, total, broker_up):\n    db.execute(\"INSERT INTO orders VALUES (?, ?)\", (order_id, total)); db.commit()\n    if not broker_up:\n        raise ConnectionError(\"broker down\")\n    broker.append((\"order.placed\", order_id))\n\ndef place_order_outbox(order_id, total):\n    with db:\n        db.execute(\"INSERT INTO orders VALUES (?, ?)\", (order_id, total))\n        db.execute(\"INSERT INTO outbox (topic, payload) VALUES (?, ?)\",\n                   (\"order.placed\", json.dumps({\"order_id\": order_id})))\n\ndef relay(broker_up):\n    rows = db.execute(\"SELECT id, topic, payload FROM outbox WHERE published = 0 ORDER BY id\").fetchall()\n    for row_id, topic, payload in rows:\n        if not broker_up:\n            return\n        broker.append((topic, json.loads(payload)[\"order_id\"]))\n        db.execute(\"UPDATE outbox SET published = 1 WHERE id = ?\", (row_id,)); db.commit()\n\ntry:\n    place_order_dual_write(1, 30, False)\nexcept ConnectionError as error:\n    print(error)\nprint(\"dual write: order saved, events published:\", len(broker))\nplace_order_outbox(2, 50)\nrelay(broker_up=False)\nprint(\"outbox, broker down:\", len(broker), \"events\")\nrelay(broker_up=True)\nprint(\"outbox, broker back:\", broker)",
        "explanation": "Run as is: sqlite3 is in the standard library. The dual-write version commits the order, then the broker call fails, leaving an order with no event and no way to know. The outbox version writes the order and the event row in one transaction (`with db:` commits both or rolls back both). While the broker is down the row stays unpublished; when the relay runs again it is delivered.",
        "walkthrough": [
          {
            "code": "db.execute(\"INSERT INTO orders VALUES (?, ?)\", (order_id, total)); db.commit()",
            "explanation": "The dual-write path: the order is durable the moment this commits. Anything that fails afterwards cannot undo it."
          },
          {
            "code": "if not broker_up:\n        raise ConnectionError(\"broker down\")",
            "explanation": "The broker call is a separate system. When it fails here, the data changed but the event never exists anywhere. This is the bug."
          },
          {
            "code": "with db:\n        db.execute(\"INSERT INTO orders ...\")\n        db.execute(\"INSERT INTO outbox ...\")",
            "explanation": "The outbox write shares one transaction with the business write. Both rows commit together or neither does."
          },
          {
            "code": "WHERE published = 0 ORDER BY id",
            "explanation": "The relay only looks at rows not yet delivered, oldest first, so ordering is kept."
          },
          {
            "code": "UPDATE outbox SET published = 1 WHERE id = ?",
            "explanation": "Marked only after the broker accepted the message. A crash between publish and this line leads to a duplicate, never a loss."
          }
        ]
      },
      {
        "title": "Failure case: relay crash causes a duplicate, inbox dedupes it (runnable Python)",
        "language": "python",
        "code": "import json\nimport sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE outbox (id INTEGER PRIMARY KEY AUTOINCREMENT, payload TEXT, published INTEGER DEFAULT 0)\")\ndb.execute(\"CREATE TABLE inbox (event_id INTEGER PRIMARY KEY)\")\ndb.execute(\"CREATE TABLE ledger (event_id INTEGER, amount INTEGER)\")\nbroker = []\nwith db:\n    for amount in (10, 20):\n        db.execute(\"INSERT INTO outbox (payload) VALUES (?)\", (json.dumps({\"amount\": amount}),))\n\n\ndef relay(crash_after_publish=False):\n    for row_id, payload in db.execute(\"SELECT id, payload FROM outbox WHERE published = 0 ORDER BY id\").fetchall():\n        broker.append({\"event_id\": row_id, **json.loads(payload)})\n        if crash_after_publish:\n            raise RuntimeError(\"relay crashed before marking published\")\n        db.execute(\"UPDATE outbox SET published = 1 WHERE id = ?\", (row_id,))\n        db.commit()\n\n\ndef consume(event):\n    try:\n        with db:\n            db.execute(\"INSERT INTO inbox VALUES (?)\", (event[\"event_id\"],))\n            db.execute(\"INSERT INTO ledger VALUES (?, ?)\", (event[\"event_id\"], event[\"amount\"]))\n    except sqlite3.IntegrityError:\n        print(\"duplicate ignored:\", event[\"event_id\"])\n\n\ntry:\n    relay(True)\nexcept RuntimeError as error:\n    print(error)\nrelay()\nprint(\"broker saw\", len(broker), \"messages for 2 business events\")\nfor event in broker:\n    consume(event)\nprint(\"ledger total:\", db.execute(\"SELECT SUM(amount) FROM ledger\").fetchone()[0])",
        "explanation": "The relay publishes event 1, then crashes before marking it. On restart it publishes event 1 again and event 2, so the broker saw 3 messages for 2 business events. The consumer writes the event id to an inbox table and the ledger in one transaction; the second delivery violates the primary key, the whole transaction rolls back and the duplicate is ignored. Ledger total is 30, not 40."
      },
      {
        "title": "Outbox table and a safe polling query (PostgreSQL; illustrative, needs a live database)",
        "language": "sql",
        "code": "CREATE TABLE outbox (\n  id           BIGSERIAL PRIMARY KEY,\n  aggregate_id TEXT        NOT NULL,\n  topic        TEXT        NOT NULL,\n  payload      JSONB       NOT NULL,\n  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),\n  published_at TIMESTAMPTZ\n);\nCREATE INDEX outbox_unpublished ON outbox (id) WHERE published_at IS NULL;\n\nBEGIN;\nSELECT id, aggregate_id, topic, payload\nFROM outbox\nWHERE published_at IS NULL\nORDER BY id\nLIMIT 100\nFOR UPDATE SKIP LOCKED;\nUPDATE outbox SET published_at = now() WHERE id = ANY(:published_ids);\nCOMMIT;",
        "explanation": "Not runnable here: it targets PostgreSQL. The partial index keeps the relay's query fast as old rows accumulate. FOR UPDATE SKIP LOCKED lets several relay instances take different rows without waiting on each other. The publish step happens in application code between the SELECT and the UPDATE, inside the transaction; if the process dies, the lock releases and the rows are picked up again (at-least-once). `:published_ids` is a placeholder for your driver's parameter syntax."
      }
    ],
    "howItWorks": "The business transaction and the publishing are decoupled by a durable table.\n1. The request handler opens a transaction, updates business tables and inserts an outbox row with the full event payload and a unique event id, then commits.\n2. The relay (poller or CDC connector) finds committed outbox rows it has not yet delivered.\n3. It publishes each to the broker and waits for the broker's acknowledgement.\n4. It records success (sets `published_at`, or advances its log position).\n5. Consumers receive the event at least once, check an inbox table or use an idempotent write, and apply it.\nA failure at any point leaves the system recoverable: before step 1 commits nothing happened; after it, the row waits until the relay succeeds.",
    "diagram": "  Service (one DB transaction)\n  +---------------------------------+\n  | INSERT orders (id=7 ...)        |\n  | INSERT outbox (event id=e1 ...) |\n  +---------------+-----------------+\n                  | COMMIT (both or neither)\n                  v\n          [ database: orders | outbox ]\n                  |\n                  | poll  /  CDC (log reader)\n                  v\n          +---------------+   publish (at-least-once)\n          |     relay     |----------------+\n          +---------------+                v\n                                    +-------------+\n                                    |   broker    |\n                                    +------+------+\n                                           v\n                              consumer: inbox(e1)? skip : apply",
    "whyItExists": "Without it, any service that both stores data and emits events will eventually produce inconsistencies: events for data that rolled back, or data changes nobody heard about. Distributed transactions across a database and a broker (two-phase commit) are usually unavailable or too fragile. The outbox turns an impossible atomic operation into a local transaction plus reliable retry, at the price of at-least-once delivery.",
    "whenToUse": "Use it when a state change and its notification must not diverge: orders, payments, account changes, anything other systems act on. Use it when your broker cannot participate in your database transaction, which is nearly always. It is the standard building block under sagas and event-driven integrations, and a good fit when a customer says downstream systems sometimes miss updates. Choose polling for small volumes and simplicity, CDC when latency or load matters.",
    "whenNotToUse": "Skip it when losing an occasional event is acceptable (metrics, click tracking, logs): publish directly and accept the gap. Skip it when there is no local database transaction, for example a stateless function that only forwards messages. Avoid it when the broker itself is your system of record (a log-based design where the event is the data, i.e. event sourcing). Do not use it as a general job queue for slow work if a proper queue is available.",
    "commonMistakes": [
      "Publishing to the broker inside the database transaction, so a later rollback leaves an event for data that never committed.",
      "Putting the outbox in a different database or store than the business data, which recreates the dual write.",
      "Marking the row published before the broker acknowledged it, which turns a crash into a lost event.",
      "Not making consumers idempotent because 'the outbox guarantees delivery'; it guarantees at-least-once, not exactly-once.",
      "Never cleaning up published rows, until the table and relay queries get slow.",
      "Running several relays without row locking or key partitioning, causing duplicates and reordering.",
      "Tracking progress with a high-water id while ignoring that lower ids can commit later."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the dual-write problem as a timeline and mark the two crash points that cause a lost event and a phantom event. Then redraw it with an outbox and explain which crash points remain and what they cause (duplicate, not loss)."
      },
      {
        "difficulty": "Medium",
        "prompt": "With sqlite3, build `orders` and `outbox` tables, a function that writes both in one transaction, and a relay that publishes to a Python list. Assert that a forced exception inside the transaction leaves no order and no outbox row."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a customer's billing system must notify their CRM when an invoice is paid. Design the invoice and outbox schema, the event payload with a unique id, the relay loop, and the CRM-side inbox that dedupes. Run it end to end with in-memory stand-ins."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: crash the relay between publish and mark, run two relays at once, make the broker reject one row, and fill the table with 100000 published rows. Write a test for each, show the symptom (duplicate, reorder, stall, slow query) and implement the fix (inbox, locking, attempt counter, cleanup)."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a decision record and runbook: why outbox here, polling versus CDC choice, event schema and id rules, retention of outbox rows, alerts (oldest unpublished age, publish error rate, table size), how to republish a range safely, and what consumers must do about duplicates."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What problem does the transactional outbox solve?",
        "answer": "The dual-write problem: you cannot atomically update your database and publish to a broker. The outbox stores the event in the same local transaction as the data, and a relay publishes it afterwards, so the event exists if and only if the change committed."
      },
      {
        "question": "Does the outbox give you exactly-once delivery?",
        "answer": "No, at-least-once. The relay can publish and crash before marking the row, causing a duplicate. You pair it with idempotent consumers, typically an inbox table or a unique-key write, to get effectively-once processing."
      },
      {
        "question": "Polling publisher or change data capture: how do you choose?",
        "answer": "Polling is simple and database-agnostic, but adds latency and query load. CDC reads the transaction log, has lower latency and no polling, but needs extra infrastructure like Debezium and more operational skill. I start with polling for modest volumes and move to CDC when latency or load demands it."
      },
      {
        "question": "How do you run multiple relay instances safely?",
        "answer": "Use row locking such as FOR UPDATE SKIP LOCKED so instances take disjoint rows, or partition by aggregate key so each key has one relay. Accept that cross-key ordering is not guaranteed, and keep consumers idempotent because a lock timeout can still cause a rare duplicate."
      },
      {
        "question": "Why can a relay that reads by 'id greater than last seen' skip events?",
        "answer": "Ids are assigned at insert time but rows become visible at commit time. Transaction A gets id 10, B gets id 11 and commits first; the relay reads 11, advances, and later 10 commits and is never read. Mitigate with a lag window, publishing by commit order (CDC), or tracking unpublished rows with a flag rather than a high-water mark."
      },
      {
        "question": "An order exists but the warehouse never got the event. How do you investigate?",
        "answer": "Look for the order's outbox row. If missing, the code path did not write one (a bug or a different code path). If present and unpublished, check the relay health, errors and the age of the oldest unpublished row. If published, check the broker's delivery, the consumer's inbox and the DLQ."
      },
      {
        "question": "Compare outbox with two-phase commit.",
        "answer": "Two-phase commit coordinates a database and broker atomically but needs both to support it, blocks if the coordinator fails, and scales poorly. The outbox needs only a local transaction and gives eventual delivery with duplicates. Most brokers and managed databases do not support XA, so the outbox is the practical choice."
      },
      {
        "question": "What do you do with outbox rows after they are published?",
        "answer": "Delete or archive them in batches on a schedule, keeping only a short window for debugging and replay. Otherwise the table and its indexes grow, slowing the relay. Retention depends on audit needs: if you need a history, copy to an archive table or rely on the broker's retention."
      }
    ],
    "relatedTopics": [
      "saga-pattern",
      "message-queues",
      "eventual-consistency",
      "idempotency",
      "event-driven-architecture"
    ],
    "keywords": [
      "outbox",
      "dual write",
      "transaction",
      "relay",
      "CDC",
      "inbox",
      "at-least-once"
    ]
  },
  {
    "id": "saga-pattern",
    "title": "Saga pattern",
    "level": "advanced",
    "description": "Phase 5 (Software architecture): split a business process spanning services into local transactions, each with a compensating step that undoes it if a later step fails.",
    "explanation": "A **saga** is a way to run a business process that touches several services or databases without a distributed transaction. You break the process into a sequence of **local transactions**, each atomic inside one service. If every step succeeds, the process is done. If step N fails, you run **compensating actions** for the steps already completed, in reverse order, to semantically undo them. Example: reserve stock, charge card, book shipment; if shipping fails, refund the card and release the stock.\n\nWhy not just use a transaction? A classic ACID transaction (and two-phase commit across databases) needs every participant to hold locks until everyone agrees. Across separate services, with network calls and third-party APIs, that is slow, fragile and often impossible (you cannot roll back a card charge inside someone else's payment gateway). A saga gives up **isolation** (other requests can see the intermediate state) to gain availability and independence.\n\nA compensation is **not** a rollback. A rollback erases the change as if it never happened. A compensation is a new, forward action with its own side effects: a refund shows up on the customer's statement, a cancellation email may already have gone out. Some steps cannot be undone at all (an email, a physical shipment). Order the steps so the hard-to-undo ones come last, and make the last irreversible step the **pivot**: after it, you only retry forward, never compensate.\n\nTwo coordination styles:\n- **Orchestration**: a central coordinator (the orchestrator, often a persisted state machine or a workflow engine such as Temporal, AWS Step Functions or Camunda) tells each participant what to do and decides what happens on failure. Easy to read, test and monitor; the cost is a central component to run and a risk of it becoming a god service.\n- **Choreography**: there is no coordinator; each service reacts to events and emits its own (`PaymentFailed` makes the inventory service release stock). Loosely coupled and simple for 2-3 steps, but the overall flow is spread across services and hard to see, debug or change.\nA common rule: choreography for short flows, orchestration once there are more than about three steps or branching logic.\n\nRules for building one correctly:\n- **Every step and every compensation must be idempotent.** Steps are retried after timeouts and crashes, and compensation can be triggered twice. Use an idempotency key per saga and step.\n- **Persist saga state** (which steps are done, current status) before and after each step, so a crash resumes rather than restarts.\n- **Compensations must be retried until they succeed** (they should not fail for business reasons) and escalate to a human if they are stuck.\n- **Handle the dirty-read window.** Between steps, other users see partial state. Counter-measures: mark the order PENDING until the saga finishes, use semantic locks (a status flag), and commutative updates.\n- **Reliable messaging**: each step's state change and its outgoing message should be written together, usually via the outbox pattern.\n- **Timeouts**: a participant that never answers needs a deadline, then a decision to retry or compensate.\n\n**What actually goes wrong in production:**\n1. **Compensation fails.** The refund call times out, leaving the customer charged for an order that was cancelled. Fix: retry with backoff and idempotency keys, then alert a human with the saga id and a manual-resolution runbook.\n2. **Orchestrator crashes mid-saga.** Without persisted state you lose track of what has been done. Fix: save progress after every step and resume from it on restart (see the crash-recovery example).\n3. **Duplicate or late messages.** A 'payment succeeded' event arrives twice, or after the saga already timed out and compensated. Fix: idempotent steps, a saga status check before acting, and a rule for late arrivals (compensate again or reconcile).\n4. **Lost update from a dirty read.** Another request sees reserved-but-not-yet-paid stock or an order that is about to be cancelled. Fix: PENDING status, reservations with expiry, and do not show final-looking state early.\n5. **Stuck sagas.** A step never completes and nobody notices. Fix: a deadline per step, a dashboard of sagas by state and age, and an alert for sagas older than expected.\n\nAs a forward deployed engineer you meet sagas whenever a customer's workflow crosses systems: create the order in the ERP, charge in the payment provider, notify the warehouse. You rarely get a transaction across those, so you design the steps, the undo for each and the manual escape hatch. Always ask what the business wants when something fails halfway: compensate, retry forward or ask a person. That is a product decision, not just a technical one.",
    "analogy": "Booking a holiday: flights, hotel, car. If the car is unavailable you do not pretend the other bookings never happened; you cancel the hotel and flights, which may cost a fee and sends cancellation emails. Each step has its own cancel procedure, you cancel in reverse order, and sometimes you phone someone because a cancel failed.",
    "examples": [
      {
        "title": "Orchestrated saga with reverse-order compensation (runnable)",
        "code": "const stock = { widget: 5 };\nconst wallet = { alice: 100 };\nconst shipments = [];\nconst steps = [\n  { name: \"reserve stock\",\n    run: (o) => { stock[o.item] -= o.qty; },\n    undo: (o) => { stock[o.item] += o.qty; } },\n  { name: \"charge card\",\n    run: (o) => {\n      if (wallet[o.user] < o.price) throw new Error(\"insufficient funds\");\n      wallet[o.user] -= o.price;\n    },\n    undo: (o) => { wallet[o.user] += o.price; } },\n  { name: \"book shipment\",\n    run: (o) => { shipments.push(o.id); },\n    undo: (o) => { shipments.splice(shipments.indexOf(o.id), 1); } },\n];\n\nfunction runSaga(order) {\n  const done = [];\n  for (const step of steps) {\n    try {\n      step.run(order);\n      done.push(step);\n      console.log(\"ok   \", step.name);\n    } catch (error) {\n      console.log(\"FAIL \", step.name, \"-\", error.message);\n      for (const completed of done.reverse()) {\n        completed.undo(order);\n        console.log(\"undo \", completed.name);\n      }\n      return \"aborted\";\n    }\n  }\n  return \"completed\";\n}\n\nconsole.log(runSaga({ id: 1, user: \"alice\", item: \"widget\", qty: 2, price: 60 }));\nconsole.log(runSaga({ id: 2, user: \"alice\", item: \"widget\", qty: 2, price: 60 }));\nconsole.log({ stock, wallet, shipments });",
        "explanation": "Three steps, each with run and undo. The first order succeeds. In the second, stock is reserved, the charge fails for lack of funds, and the orchestrator undoes only the completed steps (reserve stock) in reverse order. Final state: stock is 3, wallet is 40, one shipment: only the first order took effect. Note the second order's failed step is not undone because it never completed; its own local transaction is responsible for leaving no partial change.",
        "walkthrough": [
          {
            "code": "const steps = [{ name, run, undo }, ...];",
            "explanation": "Each step pairs a forward action with its compensation. Writing both together makes missing undos obvious in review."
          },
          {
            "code": "step.run(order); done.push(step);",
            "explanation": "A step is recorded as done only after it succeeds. This list is exactly what must be compensated."
          },
          {
            "code": "if (wallet[o.user] < o.price) throw new Error(\"insufficient funds\");",
            "explanation": "A business failure. The charge step throws before changing anything, so it needs no undo."
          },
          {
            "code": "for (const completed of done.reverse()) { completed.undo(order); }",
            "explanation": "Compensation runs in reverse order, undoing the most recent step first, like unwinding a stack."
          },
          {
            "code": "return \"aborted\";",
            "explanation": "The saga ends in a clear terminal state, aborted or completed, never half-done and silent."
          }
        ]
      },
      {
        "title": "Failure case: a compensation that fails, with idempotent retry (runnable)",
        "code": "const refunded = new Set();\nlet refundAttempts = 0;\n\nasync function refund(paymentId) {\n  refundAttempts++;\n  if (refundAttempts < 3) throw new Error(\"payment gateway timeout\");\n  if (refunded.has(paymentId)) return \"already refunded\";\n  refunded.add(paymentId);\n  return \"refunded\";\n}\n\nasync function compensateWithRetry(action, maxAttempts, delayMs) {\n  for (let attempt = 1; attempt <= maxAttempts; attempt++) {\n    try {\n      return await action();\n    } catch (error) {\n      console.log(\"compensation attempt\", attempt, \"failed:\", error.message);\n      await new Promise((resolve) => setTimeout(resolve, delayMs * attempt));\n    }\n  }\n  throw new Error(\"compensation exhausted: page a human\");\n}\n\nasync function main() {\n  console.log(await compensateWithRetry(() => refund(\"pay-9\"), 5, 10));\n  console.log(await compensateWithRetry(() => refund(\"pay-9\"), 5, 10));\n  refundAttempts = -100;\n  await compensateWithRetry(() => refund(\"pay-10\"), 2, 5).catch((e) => console.log(e.message));\n}\nmain();",
        "explanation": "The refund compensation times out twice, then succeeds on attempt 3 after backoff. The second call returns 'already refunded' instead of refunding again, which is what idempotency means. In the last case the gateway never recovers, retries are exhausted and the code raises an error telling a human to step in. Never swallow a failed compensation. The `refundAttempts` assignment just forces a still-down gateway for the demonstration."
      },
      {
        "title": "Crash recovery: resume from persisted saga state (runnable Python, sqlite3)",
        "language": "python",
        "code": "import json\nimport sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE saga (id INTEGER PRIMARY KEY, state TEXT, completed TEXT)\")\ndb.execute(\"INSERT INTO saga VALUES (1, 'running', '[]')\")\nSTEPS = [\"reserve\", \"charge\", \"ship\"]\ncrash_at = {\"charge\"}\n\n\ndef save(state, completed):\n    db.execute(\"UPDATE saga SET state = ?, completed = ? WHERE id = 1\", (state, json.dumps(completed)))\n    db.commit()\n\n\ndef drive():\n    state, completed = db.execute(\"SELECT state, completed FROM saga WHERE id = 1\").fetchone()\n    completed = json.loads(completed)\n    for step in STEPS:\n        if step in completed:\n            continue\n        if step in crash_at:\n            crash_at.discard(step)\n            raise SystemError(\"process died before \" + step)\n        print(\"executing\", step)\n        completed.append(step)\n        save(\"running\", completed)\n    save(\"done\", completed)\n\n\ntry:\n    drive()\nexcept SystemError as error:\n    print(error)\nprint(\"persisted:\", db.execute(\"SELECT state, completed FROM saga\").fetchone())\ndrive()\nprint(\"persisted:\", db.execute(\"SELECT state, completed FROM saga\").fetchone())",
        "explanation": "Saga progress is stored in a table after each step. The process 'dies' before the charge step; the persisted state shows only reserve completed. Calling `drive()` again skips completed steps and continues with charge and ship. This is the core of any orchestrator or workflow engine: durable state plus idempotent steps makes a restart safe."
      }
    ],
    "howItWorks": "An orchestrated saga is a persisted state machine.\n1. A request creates a saga record (status RUNNING, no steps done) and an idempotency key.\n2. The orchestrator sends the command for step 1 to a participant, which performs a local transaction and replies (often via an outbox-published event).\n3. On success, the orchestrator records the step as done, then proceeds to step 2, and so on until the pivot and the remaining forward-only steps finish. Status becomes COMPLETED.\n4. On a failure that is a business failure (not a transient error), it switches to COMPENSATING and sends the undo command for each completed step in reverse order, recording each. Transient errors are retried with backoff first.\n5. When all compensations succeed the status becomes ABORTED; if one is stuck, the saga goes to a FAILED/NEEDS_ATTENTION state and raises an alert.\nA choreographed saga does the same through events, with each service holding its own piece of the state.",
    "diagram": "  Orchestrator (persists state: RUNNING / COMPENSATING / DONE)\n        |\n   1. reserve --> [Inventory]  ok\n        |\n   2. charge ---> [Payments]   ok\n        |\n   3. ship ----> [Shipping]    FAIL\n        |\n        v   compensate in reverse order\n   undo charge --> [Payments]   refund (retry until ok)\n        |\n   undo reserve -> [Inventory]  release\n        |\n        v\n   status = ABORTED\n\n   pivot: after the last step you cannot undo, only retry forward",
    "whyItExists": "Microservices and third-party APIs mean one business action spans systems that cannot share a transaction. Two-phase commit holds locks across the network, hurts availability and is unsupported by most SaaS APIs. Sagas let each service keep its own database and fail independently, accepting temporary inconsistency. The alternatives are a single database (simple, but couples teams and scaling) and two-phase commit (strong consistency, poor availability).",
    "whenToUse": "Use a saga when a business process spans several services or external systems, each with its own data, and every step can be undone or compensated in a way the business accepts. Examples are order placement with payment and fulfilment, travel booking, user onboarding across systems and provisioning. Use orchestration when there are many steps or branches, choreography for a short, stable flow of two or three services.",
    "whenNotToUse": "Do not use a saga when everything lives in one database: a normal transaction is simpler and stronger. Avoid it when a step has no acceptable compensation and cannot be moved to the end, or when the business needs strict isolation (no one may ever see intermediate state, such as some financial ledgers); reconsider the service boundaries. Do not build your own engine for complex flows if a mature workflow tool is available. Do not use it when a simple retry would do.",
    "commonMistakes": [
      "Treating compensation as a rollback and ignoring side effects such as emails sent, notifications, and fees.",
      "Writing steps and compensations that are not idempotent, so a retry double-charges or double-refunds.",
      "Keeping saga state only in memory, so a crash loses track of which steps ran.",
      "Ordering steps so an irreversible one (sending an email, shipping) runs early, leaving nothing to undo it with.",
      "Letting a failed compensation disappear instead of retrying and alerting a human with the saga id.",
      "Ignoring the dirty-read window, so users see an order as confirmed while it may still be cancelled.",
      "Choosing choreography for a long, branching flow, ending with logic scattered across many services."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List the steps of booking a flight, hotel and car as a saga. For each step write its compensation and say whether it is perfectly undoable, undoable with a cost, or not undoable. Mark which step should be the pivot and justify the ordering."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement the orchestrated saga from the example with a fourth step (send confirmation email) and decide where it belongs. Add asserts: a failure at each position leaves stock, wallet and shipments exactly as they started."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a customer onboarding flow that creates an account in their identity system, a record in the CRM and a billing customer. Build it as an orchestrator with persisted state in sqlite3 and stub participants, with idempotency keys for each call."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: make a compensation fail, kill the process after each step, deliver a step result twice and deliver a success reply after the saga timed out. Write a test per scenario, find which ones corrupt state and fix them with idempotency, persisted state and status checks."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a decision record and runbook for one saga: why saga instead of a transaction, orchestration versus choreography, the step and compensation table, the pivot, timeouts, the states and what each means, how to find stuck sagas, and the manual steps to finish or abort one safely."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a saga and why would you use one instead of a distributed transaction?",
        "answer": "A saga is a sequence of local transactions with a compensating action per step, run in reverse if a later step fails. You use it because two-phase commit across services needs locks and cooperation from every participant, hurting availability and often being impossible with external APIs. The price is losing isolation and writing compensations."
      },
      {
        "question": "How is a compensating transaction different from a rollback?",
        "answer": "A rollback removes the change as if it never happened. A compensation is a new action that semantically reverses the effect, so it is visible: a refund appears on a statement and an email may already be sent. Some actions cannot be compensated, so they should come last."
      },
      {
        "question": "Orchestration versus choreography: how do you choose?",
        "answer": "Orchestration puts the flow in one coordinator, which is easier to understand, test and monitor, but is a central component. Choreography uses events between services, is loosely coupled and fine for short flows, but the process becomes implicit and hard to debug. I use choreography for two or three steps and orchestration beyond that or when there is branching."
      },
      {
        "question": "What happens if a compensation fails?",
        "answer": "Retry with backoff using an idempotency key, since the compensation must eventually succeed. If retries are exhausted, move the saga to a needs-attention state and alert a human with the details and a runbook. Never silently drop it, because the system is then inconsistent with no one aware."
      },
      {
        "question": "Why must saga steps be idempotent?",
        "answer": "Messages are redelivered, timeouts make the orchestrator retry, and a crash causes re-execution of the in-flight step. If a step is not idempotent, a retry double-charges or double-reserves. Use an idempotency key derived from the saga id and step, and have participants return the previous result for a repeated key."
      },
      {
        "question": "Sagas lack isolation. What problems does that cause and how do you mitigate them?",
        "answer": "Other transactions see intermediate state: reserved stock that is later released, or an order that is later cancelled, causing dirty reads or lost updates. Mitigate with a PENDING status, semantic locks, reservations with expiry, ordering so risky steps come last, and commutative updates where possible."
      },
      {
        "question": "Where does the outbox pattern fit with a saga?",
        "answer": "Each participant must update its database and send its reply or event atomically, which is the dual-write problem. The outbox gives reliable at-least-once messaging for that, and the saga's idempotent steps absorb the duplicates. Without it, a crash between commit and publish stalls the saga."
      },
      {
        "question": "A customer says some orders are charged but never shipped. How do you approach this?",
        "answer": "Query saga state for orders in a charged-but-not-completed state and look at their age and last error. Check whether the shipping step failed and whether compensation (refund) ran or was stuck. Fix the systemic cause, add a stuck-saga alert and a reconciliation job, and resolve the existing ones through the runbook, deciding with the business whether to refund or retry shipping."
      }
    ],
    "relatedTopics": [
      "distributed-transactions",
      "outbox-pattern",
      "eventual-consistency",
      "idempotency",
      "event-driven-architecture"
    ],
    "keywords": [
      "saga",
      "compensation",
      "orchestration",
      "choreography",
      "pivot",
      "workflow",
      "idempotency"
    ]
  },
  {
    "id": "eventual-consistency",
    "title": "Eventual consistency",
    "level": "intermediate",
    "description": "Phase 5 (Software architecture): copies of data may disagree for a short time but converge once updates stop, and the design must make that gap safe for users.",
    "explanation": "**Consistency** asks: if I write a value, will everyone who reads it see that value? **Strong consistency** says yes, immediately: after a write returns, every read sees it. **Eventual consistency** says: if no new writes happen, all copies will **eventually** hold the same value, but right after a write some readers may still see the old one. The gap is the **inconsistency window** (replication lag), and it can be milliseconds or minutes.\n\nWhy accept it? Strong consistency across copies requires coordination: a write must reach several machines (possibly in several regions) before it is acknowledged, which costs latency and makes the system unavailable when machines cannot talk. The CAP theorem says that during a network **partition** (machines cannot reach each other) you must choose between **consistency** and **availability**. Many systems pick availability and repair later. Be precise: CAP is about behaviour during partitions; even without them there is a latency versus consistency trade-off.\n\nWhere you meet it every day:\n- **Read replicas**: reads go to a replica that trails the primary by some lag.\n- **Caches and CDNs**: a cached page can be stale until it expires or is invalidated.\n- **Search indexes and read models**: updated asynchronously from events, so a new record is not searchable for a moment.\n- **Event-driven integrations**: service B learns about a change in A through a message, later.\n- **Multi-region databases and DynamoDB-style stores**, where reads can be eventual or strongly consistent depending on a setting.\n\nIt is not 'anything goes'. Systems offer **session guarantees** that make the gap tolerable:\n- **Read-your-writes**: a user always sees their own updates (route their next reads to the primary, or to a replica that has caught up to their write's version).\n- **Monotonic reads**: a user never sees data go backwards in time (stick them to one replica).\n- **Consistent prefix**: if A happened before B, no one sees B without A.\nMost user complaints ('I saved it and it vanished') are a missing read-your-writes guarantee.\n\n**Conflicts and convergence.** If two replicas accept writes to the same item at the same time, they must reconcile. Strategies:\n- **Last-write-wins (LWW)**: keep the write with the latest timestamp. Simple, but silently loses the other write and is fooled by clock skew between machines.\n- **Version vectors / compare-and-set**: detect that two writes were concurrent and refuse, or ask the application or user to resolve it.\n- **Mergeable data types (CRDTs)**: structures designed so merging in any order gives the same result, such as grow-only sets and counters. Great for carts and counters, not for everything.\n- **Single writer**: route all writes for a key to one owner and avoid conflicts altogether.\nAlso use **anti-entropy** (background comparison and repair) so replicas that missed updates catch up.\n\n**What actually goes wrong in production:**\n1. **'I saved it but it is gone.'** The write went to the primary, the next read hit a lagging replica. Fix: read-your-writes by reading from the primary for a short time after a write, or pass a version token and wait for the replica.\n2. **Lost update from last-write-wins.** Two phones edit a cart; the one with the later clock wins and the other item vanishes. Fix: merge instead of overwrite, or use versions and conflict detection; never rely on wall clocks across machines.\n3. **Decisions based on stale data.** Two requests each read 'one seat left' from a replica and both sell it. Fix: do check-and-decide on the authoritative copy, with a conditional write or a unique constraint, and treat replica reads as hints.\n4. **Unbounded lag.** A stuck replication stream makes data hours old with no alarm. Fix: measure and alert on replication lag and event-consumer lag, and have a policy (stop serving from that replica) beyond a threshold.\n5. **Drift between systems.** A dropped event leaves the CRM and the database permanently different. Fix: reliable event delivery (outbox), idempotent consumers, and a periodic reconciliation job comparing both sides.\n\nDesign and communication: decide per feature how much staleness is acceptable. A like count can be minutes stale; a bank balance shown before a transfer, or an inventory check at purchase, cannot. Tell users what is happening in the UI ('processing', optimistic display with a pending badge) and tell customers honestly during a project: 'the dashboard updates within about N seconds, here is how we measure it'. Eventual consistency becomes a bug only when the business did not know it was there.",
    "analogy": "A rumour spreading in a school: tell one friend and for a few minutes only they know. Soon everyone has heard it, and if nobody invents new gossip, everyone ends up with the same story. But if two people hear different versions at once, someone must decide which version wins.",
    "examples": [
      {
        "title": "Replica lag and read-your-writes (runnable Python)",
        "language": "python",
        "code": "class Primary:\n    def __init__(self):\n        self.data = {}\n        self.log = []\n\n    def write(self, key, value, now):\n        self.data[key] = value\n        self.log.append((len(self.log) + 1, key, value, now))\n        return len(self.log)\n\n\nclass Replica:\n    def __init__(self, primary, lag_ticks):\n        self.primary, self.lag = primary, lag_ticks\n        self.data, self.applied = {}, 0\n\n    def tick(self, now):\n        for version, key, value, written_at in self.primary.log:\n            if version > self.applied and written_at + self.lag <= now:\n                self.data[key], self.applied = value, version\n\n\nprimary = Primary()\nreplica = Replica(primary, lag_ticks=2)\n\ndef read(key, min_version, clock):\n    replica.tick(clock)\n    if replica.applied >= min_version:\n        return \"replica\", replica.data.get(key)\n    return \"primary\", primary.data.get(key)\n\n\nclock = 0\ntoken = primary.write(\"name\", \"Ada\", clock)\nclock += 1\nreplica.tick(clock)\nprint(\"plain replica read  :\", replica.data.get(\"name\"))\nprint(\"read-your-writes    :\", read(\"name\", token, clock))\nclock += 2\nprint(\"after lag, replica  :\", read(\"name\", token, clock))",
        "explanation": "The primary accepts a write at tick 0. The replica applies it only after a lag of 2 ticks. At tick 1 a plain replica read returns None: the user would see their save vanish. The read-your-writes helper compares the replica's applied version with the version token returned by the write, and falls back to the primary while the replica is behind. After the lag has passed, reads are served from the replica again, so you keep the scaling benefit most of the time.",
        "walkthrough": [
          {
            "code": "token = primary.write(\"name\", \"Ada\", clock)",
            "explanation": "The write returns a version number. That token is what the client keeps to prove how fresh its next read must be."
          },
          {
            "code": "if version > self.applied and written_at + self.lag <= now:",
            "explanation": "The replica applies a change only after the simulated replication delay, so it trails the primary."
          },
          {
            "code": "print(\"plain replica read  :\", replica.data.get(\"name\"))",
            "explanation": "At tick 1 the replica has not caught up, so it returns nothing. This is the inconsistency window made visible."
          },
          {
            "code": "if replica.applied >= min_version:",
            "explanation": "The replica is used only if it has applied at least the user's own write."
          },
          {
            "code": "return \"primary\", primary.data.get(key)",
            "explanation": "Otherwise read from the primary. Correct for the user who wrote, and costs the primary a read only during the lag window."
          }
        ]
      },
      {
        "title": "Conflicts: last-write-wins loses data, mergeable types converge (runnable)",
        "code": "function lastWriteWins(a, b) {\n  return a.time >= b.time ? a : b;\n}\n\nconst phoneA = { cart: [\"book\"], time: 1005 };\nconst phoneB = { cart: [\"pen\"], time: 1003 };\nconsole.log(\"LWW keeps:\", lastWriteWins(phoneA, phoneB).cart, \"(the pen is silently lost)\");\n\nconst union = (a, b) => [...new Set([...a, ...b])].sort();\nconst serverX = new Set([\"book\"]);\nconst serverY = new Set([\"pen\"]);\nconst merged1 = union(serverX, serverY);\nconst merged2 = union(serverY, serverX);\nconsole.log(\"merge X,Y:\", merged1, \"merge Y,X:\", merged2);\nconsole.log(\"same result in any order:\", JSON.stringify(merged1) === JSON.stringify(merged2));\n\nconst counterX = { x: 3, y: 0 };\nconst counterY = { x: 0, y: 4 };\nconst mergeCounters = (a, b) => ({ x: Math.max(a.x, b.x), y: Math.max(a.y, b.y) });\nconst total = (c) => c.x + c.y;\nconst merged = mergeCounters(mergeCounters(counterX, counterY), counterX);\nconsole.log(\"counter total:\", total(merged));",
        "explanation": "Two devices add different items while offline. Last-write-wins keeps the cart with the later timestamp and silently drops the other item. A set merged by union gives the same result in any order, so both items survive and replicas converge. The counter shows a grow-only counter per replica: merging takes the maximum for each replica's slot, so merging repeatedly or in any order is safe, and the total is 7. This is the property (commutative, associative, idempotent merge) that makes eventual convergence automatic."
      }
    ],
    "howItWorks": "Replication is the usual mechanism.\n1. A write is accepted by one node (the primary, or any node in a leaderless system) and acknowledged to the client.\n2. The change is shipped asynchronously to other nodes, as a replication log, gossip or events.\n3. Each node applies changes when they arrive. Until it does, reads from that node return older data.\n4. If concurrent writes conflict, a policy resolves them: last-write-wins, version checks, or a merge function.\n5. Background anti-entropy compares nodes and repairs ones that missed updates, so everything converges once writes stop.\nThe staleness you can expect is the replication delay plus queueing; the guarantee is convergence, not a time bound, unless the product promises one.",
    "diagram": "  client --write--> [ Primary ] --ack--> client\n                        |\n        async replication (lag: ms ... minutes)\n              +---------+---------+\n              v                   v\n        [ Replica A ]       [ Replica B ]\n              ^                   ^\n  client --read--+     other client --read (may be stale)\n\n  time ->  t0 write   t1 read A: OLD   t2 read A: NEW\n  window of inconsistency = t0 .. t2\n\n  fix for the writer: read-your-writes\n    token = version of my write\n    read replica only if replica.applied >= token, else primary",
    "whyItExists": "Keeping every copy identical at every instant requires coordination that adds latency and fails when networks do. Systems that must be fast, global and always available (shopping carts, feeds, caches, search, integrations between independent services) relax the guarantee and converge later. The alternatives are strong consistency (a single primary, consensus protocols, or two-phase commit): simpler to reason about, slower and less available.",
    "whenToUse": "Use eventual consistency where brief staleness is harmless or can be hidden: read replicas for reporting and browsing, caches, search indexes, notification and analytics pipelines, cross-service data copies, and offline-first apps. It is the default reality of event-driven integration between separate systems. Combine it with session guarantees such as read-your-writes where users act on what they just did.",
    "whenNotToUse": "Do not rely on it for decisions that must be correct at the moment of the write: account balances during a transfer, inventory at the moment of purchase, unique usernames, authorisation after a permission is revoked. Use strongly consistent reads, a single authoritative node, conditional writes or unique constraints for those. Also avoid it when the business cannot explain or tolerate the gap, or when there is no reconciliation process to repair drift.",
    "commonMistakes": [
      "Reading from a replica right after a write and treating the stale result as truth, so users see their saves vanish.",
      "Using last-write-wins with wall-clock timestamps from different machines and losing concurrent updates silently.",
      "Checking a condition on a replica (stock, uniqueness, balance) and acting on it without a conditional write on the authoritative copy.",
      "Not measuring replication or consumer lag, so staleness grows unnoticed until a customer complains.",
      "Never reconciling integrated systems, assuming events can not be lost, so drift accumulates.",
      "Promising a customer 'real time' when the design only offers 'eventually', without agreeing on an acceptable delay.",
      "Saying 'eventual consistency' means 'never consistent' or, equally wrong, 'consistent within a second', instead of stating what is actually guaranteed and measured."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain eventual consistency and the inconsistency window in your own words. Then classify these as fine with stale data or not: a like counter, a bank balance before transfer, a product description, the last seat on a flight, a permission revocation. Give one sentence of justification for each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the replica simulation with two replicas of different lag, a monotonic-reads rule (a user is pinned to one replica) and a lag metric. Write asserts for read-your-writes, monotonic reads and that after enough ticks all replicas equal the primary."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a customer wants an admin dashboard fed from their order database through events. Design the pipeline, state the expected staleness, show a 'last updated' timestamp, and build a reconciliation script that compares row counts and checksums between source and dashboard and lists the differences."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: stop replication, run two concurrent writers with skewed clocks, sell the last item from two replicas, and drop an event. Write a test for each, show the wrong outcome, then fix with read-your-writes, merge or version checks, a conditional write, and reconciliation. Record which metric would have alerted you."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record and runbook: which data in the system is strongly consistent and which is eventual and why, the expected and maximum lag, user-facing behaviour while stale, how lag is measured and alerted, how drift is detected and repaired, and what support should tell a customer who reports stale data."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is eventual consistency?",
        "answer": "If no new writes occur, all replicas eventually hold the same value, but right after a write different readers may see different values. It trades immediate agreement for availability and low latency. The key practical question is how long the gap lasts and whether it is safe for the feature."
      },
      {
        "question": "Explain the CAP theorem in practical terms.",
        "answer": "During a network partition a distributed system must choose between consistency (refuse or delay some operations) and availability (keep answering, possibly with stale data). It is about the partition case only; outside partitions you still trade latency against consistency. Systems are better described by what they do under partition than by 'CP' or 'AP' labels."
      },
      {
        "question": "A user updates their profile and then sees the old data. What happened and how do you fix it?",
        "answer": "Likely the write hit the primary and the following read went to a lagging replica. Provide read-your-writes: for a short window after a write, read from the primary, or send a version token and read from a replica only once it has applied that version. Also measure replication lag to know how big the window is."
      },
      {
        "question": "Why is last-write-wins dangerous?",
        "answer": "It silently discards one of two concurrent writes, and relies on timestamps that differ between machines, so the 'last' write may not be the latest. It is acceptable for data where losing an update is harmless. Otherwise use versions to detect conflicts or mergeable structures."
      },
      {
        "question": "How do you sell the last item without overselling in an eventually consistent system?",
        "answer": "Do the check and the decrement on the authoritative copy using a conditional update (decrement if stock is above zero) or a unique reservation, not on a replica. Replica data can be used for display only. If you must allow stale reads, accept compensating actions such as cancelling an oversold order with an apology."
      },
      {
        "question": "What are CRDTs and where do they help?",
        "answer": "Conflict-free replicated data types are structures whose merge operation is commutative, associative and idempotent, so replicas converge regardless of order or duplication. Examples are grow-only counters and sets. They suit carts, counters, collaborative editing and offline-first apps; they are awkward for invariants like 'balance never below zero'."
      },
      {
        "question": "How do you monitor and bound staleness?",
        "answer": "Track replication lag (seconds behind the primary) and event-consumer lag, alert on thresholds, and expose a last-updated timestamp where users depend on freshness. Add a policy such as pulling a replica out of rotation past a threshold. Run a periodic reconciliation to catch drift that lag metrics miss, like lost events."
      },
      {
        "question": "A customer asks for 'real-time' sync between two of their systems. How do you respond?",
        "answer": "Ask what real-time means for the business: seconds, minutes, or never stale for certain actions. Explain that integration over events or polling is eventually consistent, give the measured typical and worst-case delay, and design stricter paths (a synchronous call or authoritative read) only for the few decisions that need them. Document the agreement and the reconciliation process."
      }
    ],
    "relatedTopics": [
      "data-consistency",
      "distributed-transactions",
      "saga-pattern",
      "outbox-pattern",
      "event-driven-architecture"
    ],
    "keywords": [
      "eventual consistency",
      "replication lag",
      "read-your-writes",
      "CAP theorem",
      "CRDT",
      "convergence",
      "last-write-wins"
    ]
  },
  {
    "id": "distributed-transactions",
    "title": "Distributed transactions",
    "level": "advanced",
    "description": "Phase 5 (Software architecture): making one change across several databases or services succeed or fail together, and what to do when you cannot.",
    "explanation": "A **transaction** inside one database is **ACID**: **A**tomic (all of it happens or none of it), **C**onsistent (rules hold), **I**solated (concurrent work does not interfere), **D**urable (committed means saved). The database enforces this for you with a log and locks. A **distributed transaction** wants the same all-or-nothing guarantee when the change touches **several systems**: an orders database, a payment provider, an inventory service. No single log or lock manager covers them all, so the guarantee has to be built.\n\n**Why it is hard.** The network can drop, delay or duplicate any message, and any machine can crash at any moment. If you tell the payment service 'charge' and the connection drops before the reply, you do not know whether the charge happened. That uncertainty is the whole problem. A distributed transaction protocol is a way to shrink it, and every protocol pays for that in latency, availability or complexity.\n\n**Two-phase commit (2PC)** is the classic protocol. A **coordinator** drives **participants** (each one a database or resource manager):\n1. **Prepare (vote)**: the coordinator asks every participant 'can you commit?'. A participant that says yes must write the pending change durably, keep its locks, and promise it can commit if told to. After voting yes it can no longer decide alone.\n2. **Commit or abort (decision)**: if every vote is yes, the coordinator logs 'commit' and tells everyone to commit. If any vote is no (or times out), it logs 'abort' and tells everyone to roll back.\n\n**The weakness is blocking.** A participant that voted yes is **in doubt**: it cannot commit, cannot abort, and holds locks until the coordinator tells it the outcome. If the coordinator crashes after collecting votes, those locks stay held and other work queues behind them until it recovers. 2PC also needs every participant to support the protocol (XA or similar). Most SaaS APIs, message brokers and many managed services do not. Payment providers certainly do not let you 'prepare' a charge and hold it open.\n\n**The practical alternatives** give up all-or-nothing atomicity and aim for **eventual consistency** (all systems agree after a short delay) plus a way to repair failures:\n- **Saga**: split the work into local transactions, each with a **compensating action** that semantically undoes it (refund, release stock). If step 3 fails, run the compensations for steps 2 and 1 in reverse.\n- **Outbox pattern**: write the business change and an 'event to publish' row in **one local transaction**, then a relay publishes the event. This removes the 'saved but never announced' gap.\n- **Idempotent steps with retries**: make every step safe to repeat, then retry until it works. Duplicates become harmless.\n- **Redesign**: put the data that must be atomic in one database (one service owns it) so no distributed transaction is needed. This is often the best answer.\n\n**Mental model.** Ask 'what is the cost of being briefly inconsistent?'. An order that shows 'pending' for two seconds while payment settles is fine. Money debited twice, or stock sold that does not exist, is not. Pick the weakest mechanism that makes the bad states impossible or repairable. Sagas are **not** isolated: other requests can see the half-finished state, so you need semantic locks (a 'pending' status), or you design so that intermediate states are safe to expose.\n\n**What actually goes wrong in production**\n- **Coordinator crashes after prepare**: participants hold locks and block. Fix: durable coordinator log, fast recovery, timeouts with presumed-abort rules, and keep transactions short. Better: avoid 2PC across systems you do not own.\n- **Timeout on a call with side effects**: you retried a charge and customers were billed twice. Fix: idempotency keys on every non-read call so a retry returns the first result.\n- **Compensation fails or is not a true undo**: you cannot un-send an email and a refund can fail. Fix: retry compensations until they succeed, alert when stuck, order steps so the hard-to-undo one runs last, and log every saga's state so a human can finish it.\n- **Duplicate or reordered messages**: the same 'ship order' event arrives twice. Fix: store processed message ids, make handlers idempotent, and check state before acting.\n- **Half-written state nobody notices**: the database commit worked, the event publish did not. Fix: the outbox pattern, plus a reconciliation job that compares systems and flags mismatches.\n\n**For a forward deployed engineer** this shows up daily: 'create the customer in the CRM, the billing system and our database'. Customers' systems rarely support 2PC. You will almost always build a saga or an idempotent sync with a reconciliation report, and explain to the customer which states are visible while it runs.",
    "analogy": "Booking a trip with flight, hotel and car from three companies. Two-phase commit is asking all three to hold the reservation silently, then confirming together, but if you vanish they all sit holding rooms. A saga is booking one at a time and cancelling the earlier ones if a later one fails.",
    "examples": [
      {
        "title": "Two-phase commit with a failing participant (runnable)",
        "code": "class Participant {\n  constructor(name, canCommit) {\n    this.name = name;\n    this.canCommit = canCommit;\n    this.state = \"idle\";\n  }\n  prepare() {\n    this.state = this.canCommit ? \"prepared\" : \"aborted\";\n    return this.canCommit;\n  }\n  commit() { this.state = \"committed\"; }\n  rollback() { this.state = \"aborted\"; }\n}\n\nfunction twoPhaseCommit(participants) {\n  const votes = participants.map((p) => p.prepare());\n  if (votes.every(Boolean)) {\n    participants.forEach((p) => p.commit());\n    return \"COMMITTED\";\n  }\n  participants.filter((p) => p.state === \"prepared\").forEach((p) => p.rollback());\n  return \"ABORTED\";\n}\n\nconst show = (ps) => ps.map((p) => p.name + \"=\" + p.state).join(\" \");\nlet group = [new Participant(\"orders\", true), new Participant(\"payments\", true), new Participant(\"stock\", true)];\nconsole.log(twoPhaseCommit(group), \"|\", show(group));\ngroup = [new Participant(\"orders\", true), new Participant(\"payments\", true), new Participant(\"stock\", false)];\nconsole.log(twoPhaseCommit(group), \"|\", show(group));",
        "explanation": "In the first run every participant votes yes, so all commit. In the second, 'stock' votes no, so the two that had prepared are rolled back and nobody commits: all-or-nothing. This version keeps everything in memory and never crashes, so it hides the hard part, which the next example shows.",
        "walkthrough": [
          {
            "code": "prepare() {\n    this.state = this.canCommit ? \"prepared\" : \"aborted\";\n    return this.canCommit;\n  }",
            "explanation": "Phase 1 for one participant. Voting yes moves it to 'prepared': in a real database this is when the change is written durably and locks are held. Voting no aborts it immediately."
          },
          {
            "code": "const votes = participants.map((p) => p.prepare());",
            "explanation": "The coordinator asks everyone before deciding anything. Nothing is committed yet, so every outcome is still reversible."
          },
          {
            "code": "if (votes.every(Boolean)) {\n    participants.forEach((p) => p.commit());\n    return \"COMMITTED\";\n  }",
            "explanation": "Phase 2, happy path. Only a unanimous yes leads to commit. One no, or a missing vote, means abort."
          },
          {
            "code": "participants.filter((p) => p.state === \"prepared\").forEach((p) => p.rollback());\n  return \"ABORTED\";",
            "explanation": "Phase 2, failure path. Participants that already voted yes are released with a rollback. The participant that voted no already aborted itself."
          },
          {
            "code": "group = [new Participant(\"orders\", true), new Participant(\"payments\", true), new Participant(\"stock\", false)];",
            "explanation": "Make 'stock' unable to commit and the output shows ABORTED with every state 'aborted'. Real systems add timeouts here: a participant that does not answer counts as a no vote."
          }
        ]
      },
      {
        "title": "Failure case: coordinator crashes after prepare (runnable)",
        "code": "function makeParticipant(name) {\n  return { name, state: \"idle\", prepare() { this.state = \"prepared\"; return true; } };\n}\n\nconst decisionLog = [];\n\nfunction coordinate(participants, crashBeforeDecision) {\n  const allYes = participants.map((p) => p.prepare()).every(Boolean);\n  if (crashBeforeDecision) throw new Error(\"coordinator crashed\");\n  decisionLog.push(allYes ? \"commit\" : \"abort\");\n  const outcome = decisionLog[decisionLog.length - 1];\n  participants.forEach((p) => (p.state = outcome === \"commit\" ? \"committed\" : \"aborted\"));\n}\n\nfunction recover(participants) {\n  const outcome = decisionLog[decisionLog.length - 1] || \"abort\";\n  participants.forEach((p) => (p.state = outcome === \"commit\" ? \"committed\" : \"aborted\"));\n  return outcome;\n}\n\nconst group = [makeParticipant(\"orders\"), makeParticipant(\"payments\")];\ntry {\n  coordinate(group, true);\n} catch (error) {\n  console.log(error.message);\n}\nconsole.log(\"while coordinator is down:\", group.map((p) => p.name + \"=\" + p.state).join(\" \"));\nconsole.log(\"recovery decided:\", recover(group));\nconsole.log(\"after recovery:\", group.map((p) => p.name + \"=\" + p.state).join(\" \"));",
        "explanation": "Between the votes and the logged decision the participants are stuck in 'prepared'. In a real database that means held row locks and a growing queue of blocked requests. Recovery works only because the decision log is durable: with no logged decision the coordinator applies 'presumed abort'. If it had logged 'commit' before crashing, recovery would have to commit. This is why the log write must happen before any participant is told the outcome."
      },
      {
        "title": "Saga with compensation and idempotent retry (runnable)",
        "code": "const done = new Set();\nconst ledger = [];\n\nfunction step(id, action) {\n  if (done.has(id)) return;\n  action();\n  done.add(id);\n}\n\nfunction runSaga(steps) {\n  const completed = [];\n  try {\n    for (const s of steps) {\n      step(s.id, s.run);\n      completed.push(s);\n    }\n    return \"saga completed\";\n  } catch (error) {\n    for (const s of completed.reverse()) step(\"undo-\" + s.id, s.undo);\n    return \"saga rolled back: \" + error.message;\n  }\n}\n\nconst steps = [\n  { id: \"reserve-stock\", run: () => ledger.push(\"stock reserved\"), undo: () => ledger.push(\"stock released\") },\n  { id: \"charge-card\", run: () => ledger.push(\"card charged\"), undo: () => ledger.push(\"card refunded\") },\n  { id: \"book-courier\", run: () => { throw new Error(\"courier API timeout\"); }, undo: () => {} },\n];\n\nconsole.log(runSaga(steps));\nconsole.log(ledger.join(\" -> \"));\nrunSaga(steps);\nconsole.log(ledger.join(\" -> \"));",
        "explanation": "The third step fails, so the saga runs the compensations for the completed steps in reverse order (refund, then release stock). The ids in the 'done' set make every step and every compensation idempotent: running the whole saga again does not charge or refund twice, which is what you need when a worker crashes mid-saga and a retry replays it. In production the 'done' set is a database table, written in the same transaction as the step's local change."
      }
    ],
    "howItWorks": "**2PC flow.** The coordinator sends PREPARE to all participants. Each participant writes its pending change and a 'prepared' record to its own durable log, then votes. The coordinator writes its **decision to its own durable log first**, then sends COMMIT or ABORT. Participants apply it, log it, release locks, and acknowledge. A restarted participant that finds a 'prepared' record but no outcome must ask the coordinator what happened.\n\n**Saga flow.** An **orchestrator** (a service or workflow engine that holds the saga's state) calls step 1, records success, calls step 2, and so on. On failure it calls compensations in reverse. The alternative is **choreography**: no central brain, each service reacts to events and emits the next event. Orchestration is easier to follow, test and debug; choreography has less coupling but the flow is scattered across services.\n\n**Making steps safe to retry.** Every request carries an **idempotency key** (a unique id for the logical operation). The receiver stores the key with the result and returns the stored result on a repeat. Pair this with the outbox pattern so 'update database' and 'announce it' cannot drift apart, and with a **reconciliation job** that periodically compares both sides and fixes or reports differences.",
    "diagram": "Two-phase commit                    Saga\n-----------------                   ----\nCoordinator                         Orchestrator\n  |-- PREPARE --> A, B, C           |-- step 1 --> Service A  ok\n  |<-- yes / no --                  |-- step 2 --> Service B  ok\n  | log decision (durable)          |-- step 3 --> Service C  FAIL\n  |-- COMMIT/ABORT --> all          |-- undo 2 --> Service B\n                                    |-- undo 1 --> Service A\nLocks held between the\nphases; blocks if the               No locks held; other users may\ncoordinator dies.                   see the half-done state.",
    "whyItExists": "Modern systems split data across services and vendors so teams can work independently and scale separately. But business actions ('place an order') still cross those boundaries and still must not leave money or stock in a broken state. Distributed transaction techniques exist to keep those actions correct when no single database can guarantee it.\n\n2PC came first and gives the strongest guarantee, but it couples the availability of every participant together and needs protocol support. Sagas, outbox and idempotency trade strict isolation for availability and independence, which is the right trade for most web-scale and integration work.",
    "whenToUse": "Use **2PC** when all participants are databases you control that support XA or a native equivalent, the transaction is short, latency is acceptable, and you truly need atomic visibility (for example moving money between two ledgers in one company). Use **sagas** for long-running business processes across services or SaaS tools where each step has a sensible undo. Use the **outbox pattern** whenever a database change must reliably trigger a message. Use **idempotent retry plus reconciliation** for simple syncs between two systems.",
    "whenNotToUse": "Do not reach for a distributed transaction at all if the data can live in one database owned by one service: a plain local transaction is faster and simpler. Avoid 2PC across third-party APIs, over the public internet, or for long-running work because blocking and lack of support make it brittle. Avoid sagas when the intermediate state is dangerous to expose and no semantic lock can hide it, and when a step has no meaningful compensation (you may need a manual approval step instead).",
    "commonMistakes": [
      "Retrying a non-idempotent call after a timeout, so the customer is charged twice. Every call with a side effect needs an idempotency key.",
      "Treating the compensation as a perfect undo. A refund is not the same as never charging: fees, emails sent and downstream events remain, so design compensations as business actions and expect them to fail too.",
      "Updating the database and publishing the event as two separate steps with no outbox, then losing events whenever the process dies between them.",
      "Writing the 2PC decision to the log after telling participants, so a crash leaves participants committed and a coordinator that cannot remember why.",
      "Forgetting that sagas are not isolated: another request reads 'stock reserved' mid-saga and acts on it. Add an explicit pending state and decide what readers should do with it.",
      "Having no saga state storage, so a crashed worker cannot resume or compensate, and nobody can see which sagas are stuck.",
      "Skipping reconciliation. Even a careful design drifts over months; a nightly comparison of both systems is cheap and catches it."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Concept: in your own words, explain why 'charge the card' followed by 'save the order' cannot be made atomic with a normal database transaction. Then classify these as 2PC, saga, outbox or idempotent retry: (a) refund the card if shipping fails, (b) insert order and 'order_created' event row in one local transaction, (c) two Postgres databases both vote before commit, (d) resend a webhook with the same event id."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement: extend the saga example so state lives in an array of records (saga id, step, status). Make runSaga resumable: if called again with the same saga id after a crash at step 2, it skips completed steps and continues. Print the state table after each run."
      },
      {
        "difficulty": "Medium",
        "prompt": "Project: build a small 'customer onboarding' integration in plain Node. Onboarding creates a record in three fake systems (CRM, billing, email list) that sometimes fail. Use idempotency keys, a saga with compensation, and a final reconciliation function that reports any customer missing from one system."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it: write a test harness that injects a crash at every possible point of the 2PC example (before prepare, after each vote, before and after the decision log, mid-commit) and checks the invariant 'no participant committed while another aborted'. Then do the same for the saga: fail each step and also fail the compensations, and show what state the system ends in."
      },
      {
        "difficulty": "Hard",
        "prompt": "Document: write a one-page decision record for a customer whose order flow touches their ERP, a payment provider and your service. It must state why 2PC is or is not possible, the chosen pattern, the idempotency key scheme, the compensation for each step, the states users can see mid-flow, how stuck sagas are detected and who is paged, and the reconciliation schedule."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What problem does two-phase commit solve and how does it work?",
        "answer": "It makes a change across several resource managers atomic: either all commit or all abort. In phase one the coordinator asks each participant to prepare, meaning durably stage the change and promise it can commit. If all vote yes, in phase two the coordinator logs the decision and tells everyone to commit; any no or timeout leads to abort for all."
      },
      {
        "question": "What is the main weakness of 2PC?",
        "answer": "Blocking. A participant that voted yes is in doubt and holds locks until it hears the decision, so a coordinator crash after the prepare phase can freeze part of the system. It also adds round trips, couples the availability of all participants, and requires every participant to support the protocol, which most third-party APIs do not."
      },
      {
        "question": "Explain the saga pattern and the difference between orchestration and choreography.",
        "answer": "A saga splits a business transaction into local transactions with compensating actions, running compensations in reverse when a later step fails. Orchestration uses a central coordinator that tells each service what to do, which makes the flow explicit and easier to debug. Choreography has services react to each other's events, which reduces coupling but scatters the logic and makes the end-to-end flow harder to see."
      },
      {
        "question": "A payment call times out. What do you do?",
        "answer": "You do not know whether it succeeded, so you must not blindly retry or give up. Retry with the same idempotency key so a duplicate returns the original result; if the provider has no idempotency support, query for the payment by your own reference before retrying. Record the uncertain state and let a reconciliation job resolve anything still unknown."
      },
      {
        "question": "What does idempotent mean and how do you implement it for a message handler?",
        "answer": "An operation is idempotent if doing it twice has the same effect as once. For a handler, store the message id (or a business key) in the same database transaction as the change and skip messages whose id is already stored. A unique constraint on that id is the simplest guard against races between two workers."
      },
      {
        "question": "Why is the outbox pattern needed?",
        "answer": "Updating a database and publishing a message are two separate systems, so a crash between them loses the message or publishes one for a change that rolled back. The outbox writes the change and the message row in one local transaction, and a separate relay publishes rows and marks them sent. Delivery becomes at-least-once, so consumers must be idempotent."
      },
      {
        "question": "Your saga's compensation step keeps failing in production. What would you do?",
        "answer": "Treat compensation as a first-class operation: retry it with backoff and idempotency, and never silently drop it. If it still fails, park the saga in a visible 'needs attention' state with alerts and the full step history so an operator can finish it manually. Then look at the cause, since a flaky undo usually means the step ordering is wrong or the undo is not truly reversible."
      },
      {
        "question": "A customer insists on 'real transactions' across their ERP and your service. How do you respond?",
        "answer": "I would ask which states are actually unacceptable, since usually it is a few (double charge, shipped without payment) rather than all inconsistency. Most ERPs and SaaS tools do not support 2PC, so I would propose a saga or an idempotent sync with explicit pending states and a reconciliation report, and show them the failure table. If something must be atomic, I would look at moving that data under one owner instead."
      }
    ],
    "relatedTopics": [
      "saga-pattern",
      "outbox-pattern",
      "data-consistency",
      "eventual-consistency",
      "event-driven-architecture"
    ],
    "keywords": [
      "2PC",
      "two-phase commit",
      "saga",
      "compensation",
      "idempotency",
      "outbox",
      "XA",
      "atomicity"
    ]
  },
  {
    "id": "horizontal-and-vertical-scaling",
    "title": "Horizontal and vertical scaling",
    "level": "beginner",
    "description": "Phase 5 (Software architecture): handle more load by making one machine bigger or by adding more machines, and what each choice costs you.",
    "explanation": "**Scaling** means keeping a system fast and available as load grows. Load can be requests per second, data size, or number of users. There are two directions:\n- **Vertical scaling (scale up)**: give one machine more CPU, memory, disk or network. Nothing in the software changes.\n- **Horizontal scaling (scale out)**: run more copies of the machine and share the work between them. The software must tolerate having many copies.\n\n**Vertical scaling** is the right first move far more often than people admit. It is simple: no new failure modes, no data splitting, no distributed-systems problems. Its limits are a **ceiling** (the biggest machine you can rent), **cost** (large machines are priced non-linearly), **downtime** (resizing often means a restart), and a **single point of failure** (when that one machine dies, everything is down).\n\n**Horizontal scaling** has no hard ceiling and gives **redundancy**: lose one of ten machines and you lose ten percent of capacity, not everything. But it moves complexity into your software. Requests must be spread (see load balancing), state must be shared or partitioned, and you now run a distributed system, with partial failures, network delays and deployments across many nodes.\n\n**Stateless services scale out easily.** A **stateless** server keeps nothing between requests that another copy would need: no sessions in its memory, no uploaded files on its local disk, no in-process cache that must stay consistent. State lives in shared stores (database, cache, object storage). Then any server can handle any request, and you add or remove servers freely. Stateless web and API tiers are the easy part.\n\n**State is the hard part.** Databases are the usual bottleneck, and they scale differently:\n- **Read replicas**: copies that serve reads. Easy, but replicas lag behind the primary, so a user may not see their own write immediately.\n- **Caching**: keep hot data in memory. Cheap and powerful, but you must handle invalidation and cold starts.\n- **Partitioning (sharding)**: split data across databases by a key such as tenant or user id. This scales writes, but cross-shard queries, joins and transactions get hard, and re-balancing is painful.\nScaling writes is a big step; do it last, after queries, indexes and caching have been tuned.\n\n**Scaling is not linear.** Two servers rarely give twice the throughput. **Amdahl's law**: if a fraction s of the work is serial (cannot be parallelised, such as a single lock, a single database primary or a single queue consumer), speedup with n workers is at most 1 / (s + (1 - s) / n). With 20 percent serial work, no number of servers gives more than 5x. Find the bottleneck before buying capacity: more app servers do nothing if the database is the limit.\n\n**What actually goes wrong in production**\n- **Sticky state breaks on the second server**: sessions or uploads were in memory or on local disk, so users get logged out or lose files when the load balancer picks another node. Fix: move sessions and files to shared stores before scaling out; use sticky routing only as a short-term patch.\n- **Scale-out overloads the database**: 30 instances each with a pool of 20 connections is 600 connections against a database that allows 200. Fix: budget connections (max instances x pool size below the database limit), use a connection pooler, and cap the autoscaler.\n- **Autoscaling is too slow or too jumpy**: new instances take minutes to start and warm, so a traffic spike hurts before help arrives; aggressive scale-in then removes capacity just before the next spike. Fix: scale on a leading signal (queue depth, request rate), keep headroom, set minimum counts and cooldowns, and test with a load test.\n- **Hidden single points**: ten app servers behind one load balancer, one database primary, one cache node, one cron host. Fix: list every component and ask 'what if this dies?', then add redundancy where the answer is bad.\n- **Per-instance logic gives wrong results at scale**: an in-memory rate limiter allows N requests per instance, so ten instances allow ten times the limit; a scheduled job runs ten times. Fix: shared counters (Redis), leader election or a job lock, and idempotent jobs.\n\n**Rule of thumb for a forward deployed engineer.** Measure first (CPU, memory, queue depth, p95 latency, database load). Fix the cheap inefficiencies. Scale up if it buys enough time. Make the service stateless and scale out for resilience and growth. Only then think about sharding. Always tell the customer the cost and the operational burden of each step, not just the capacity.",
    "analogy": "A restaurant can hire a faster chef (vertical) or open more kitchens (horizontal). One super-chef is simple but there is a limit, and if she is sick the restaurant closes. More kitchens need a host to split the orders and recipes that any kitchen can follow.",
    "examples": [
      {
        "title": "Why stateless matters: sessions on two servers (runnable)",
        "code": "function makeServer(name, store) {\n  return {\n    login(user) {\n      store.set(user, { cart: [] });\n    },\n    addToCart(user, item) {\n      const session = store.get(user);\n      if (!session) return name + \": 401 please log in again\";\n      session.cart.push(item);\n      return name + \": cart=\" + session.cart.join(\",\");\n    },\n  };\n}\n\nfunction run(label, servers) {\n  let turn = 0;\n  const nextServer = () => servers[turn++ % servers.length];\n  console.log(label);\n  nextServer().login(\"ana\");\n  console.log(\"  \" + nextServer().addToCart(\"ana\", \"book\"));\n  console.log(\"  \" + nextServer().addToCart(\"ana\", \"pen\"));\n}\n\nrun(\"memory per server (stateful)\", [makeServer(\"A\", new Map()), makeServer(\"B\", new Map())]);\nconst sharedStore = new Map();\nrun(\"shared store (stateless servers)\", [makeServer(\"A\", sharedStore), makeServer(\"B\", sharedStore)]);",
        "explanation": "A round-robin load balancer sends the login to A and the next request to B. With per-server memory, B has never heard of the user and answers 401, and the cart is then split across servers. With a shared store (a Map standing in for Redis or a database) any server can serve any request, which is what makes adding servers safe.",
        "walkthrough": [
          {
            "code": "function makeServer(name, store) {",
            "explanation": "A 'server' only knows where its session store is. Passing the store in lets us run the same code with private or shared state."
          },
          {
            "code": "const session = store.get(user);\n      if (!session) return name + \": 401 please log in again\";",
            "explanation": "The session lookup is the whole story. If this server cannot find the session, the user looks logged out even though they are not."
          },
          {
            "code": "const nextServer = () => servers[turn++ % servers.length];",
            "explanation": "Round robin: each request goes to the next server in turn. This is what a load balancer does when it has no stickiness."
          },
          {
            "code": "run(\"memory per server (stateful)\", [makeServer(\"A\", new Map()), makeServer(\"B\", new Map())]);",
            "explanation": "Each server has its own Map. The output shows a 401 on server B and a cart that contains only 'pen' on server A."
          },
          {
            "code": "const sharedStore = new Map();\nrun(\"shared store (stateless servers)\", [makeServer(\"A\", sharedStore), makeServer(\"B\", sharedStore)]);",
            "explanation": "Same code, one shared store. Both requests succeed and the cart is 'book,pen'. Servers are now interchangeable, so you can add, remove or restart them freely."
          }
        ]
      },
      {
        "title": "Scaling is not linear: Amdahl's law (runnable)",
        "code": "const speedup = (serialFraction, workers) =>\n  1 / (serialFraction + (1 - serialFraction) / workers);\n\nconst workerCounts = [1, 2, 4, 8, 16, 64];\nconsole.log(\"workers  \" + workerCounts.map((n) => String(n).padStart(6)).join(\"\"));\nfor (const serial of [0.05, 0.2, 0.5]) {\n  const row = workerCounts.map((n) => speedup(serial, n).toFixed(1).padStart(6)).join(\"\");\n  console.log((\"s=\" + serial).padEnd(9) + row);\n}\nconsole.log(\"limit at s=0.2:\", 1 / 0.2);",
        "explanation": "Each row is a workload with a different serial fraction (the part that cannot run in parallel, for example every request needing the same database primary). With 5 percent serial work, 64 servers give about 15x, not 64x. With 50 percent serial work, nothing beats 2x. The practical lesson: find and shrink the serial part (cache, shard, batch) before adding machines."
      },
      {
        "title": "Failure case: autoscaling that exhausts database connections (runnable)",
        "code": "function connectionPlan({ databaseLimit, reservedForAdmin, poolPerInstance, maxInstances }) {\n  const usable = databaseLimit - reservedForAdmin;\n  const needed = maxInstances * poolPerInstance;\n  const safeInstances = Math.floor(usable / poolPerInstance);\n  if (needed > usable) {\n    return \"UNSAFE: \" + maxInstances + \" instances need \" + needed + \" connections, only \" + usable + \" usable. Cap at \" + safeInstances + \" or add a pooler.\";\n  }\n  return \"OK: \" + needed + \" of \" + usable + \" connections at full scale.\";\n}\n\nconsole.log(connectionPlan({ databaseLimit: 200, reservedForAdmin: 10, poolPerInstance: 20, maxInstances: 30 }));\nconsole.log(connectionPlan({ databaseLimit: 200, reservedForAdmin: 10, poolPerInstance: 20, maxInstances: 8 }));\nconsole.log(connectionPlan({ databaseLimit: 200, reservedForAdmin: 10, poolPerInstance: 5, maxInstances: 30 }));",
        "explanation": "The first plan looks fine until a traffic spike makes the autoscaler reach 30 instances: they open 600 connections to a database that allows 190 for the application, new connections are refused, and the outage spreads because every instance now fails its health checks. Do this arithmetic when you set the autoscaler maximum, then confirm with a load test. Fixes are a smaller pool, a lower maximum, or a pooler such as PgBouncer in front of the database."
      }
    ],
    "howItWorks": "**Scaling up** changes the machine size (a bigger instance type, more memory). Capacity rises immediately but the process usually restarts, and you eventually hit the largest size available.\n\n**Scaling out** adds identical instances behind a **load balancer**. A **health check** tells the balancer which instances are ready. An **autoscaler** watches a metric (CPU, request rate, queue depth), adds instances above a threshold and removes them below another, subject to minimum and maximum counts and a cooldown. New instances need time to boot, load code and warm caches, so scaling reacts with a delay.\n\n**Scaling data** is a ladder of steps: tune queries and indexes, add caching, add read replicas, then partition by a key. Each rung adds operational cost. Pick the partition key by looking at how data is accessed: a bad key (a hot customer, a timestamp) sends most load to one shard.",
    "diagram": "Vertical                    Horizontal\n--------                    ----------\n +--------------+                 +--> [ app 1 ]\n |  BIG SERVER  |    Clients -> [LB] -> [ app 2 ] --+\n | more CPU/RAM |                 +--> [ app 3 ]   |\n +--------------+                         |        v\n   one box, one                           v    [ database ]\n   point of failure                  [ shared session\n                                       cache + files ]\n\nScale out needs: stateless apps, shared state, health checks,\na load balancer, and a database that can take the extra clients.",
    "whyItExists": "Every system has a capacity limit, and real traffic is uneven and grows. Scaling techniques exist so you can match capacity to demand without rewriting the system each time, and so a single failure does not take the whole thing down.\n\nThe two directions exist because they trade differently: vertical buys simplicity now at the cost of a ceiling and a single failure point; horizontal buys growth and resilience at the cost of engineering complexity. Knowing both lets you choose the cheapest option that meets the real requirement.",
    "whenToUse": "Scale **vertically** when you are early, the bottleneck is one machine's resources, the load is modest, or the component is hard to distribute (a single-primary relational database, a legacy app with in-memory state). It buys time at the lowest engineering cost. Scale **horizontally** when you need redundancy, load is high or spiky, the tier is stateless, or you are approaching the biggest machine size. Combine them: moderately sized instances, several of them, across availability zones.",
    "whenNotToUse": "Do not scale out a service that is not stateless yet; fix state first or you will create bugs that appear only under load. Do not shard a database to fix a slow query: add an index or fix the query. Do not add servers if the bottleneck is elsewhere (database, a third-party API rate limit, a global lock). And do not build auto-scaling infrastructure for a tool with ten users: a single modest instance with a restart policy and backups is the correct design.",
    "commonMistakes": [
      "Scaling the app tier when the database is the bottleneck. Check where time is spent first; extra servers can make the database worse.",
      "Keeping sessions, uploads or caches in one server's memory or disk and then adding a second server.",
      "Setting autoscaler maximums without checking downstream limits: database connections, third-party rate limits, licence counts.",
      "Using CPU as the only scaling signal for an I/O-bound or queue-driven service; queue depth or latency is often a better trigger.",
      "Ignoring the minimum count: scaling to one instance at night means one failure is an outage and the morning spike hits a cold server.",
      "Assuming linear speedup. Always find the serial part (a lock, a single primary, one queue consumer) before predicting capacity.",
      "Sharding early with a poor key, then living with hot shards and cross-shard queries for years."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Concept: draw a three-tier app (users, load balancer, app servers, database, cache). Mark which parts you would scale vertically, which horizontally, and which are single points of failure. Explain in two sentences why a stateless server is easy to scale out."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement: write a Node HTTP server with an in-memory visit counter and run two copies on different ports. Show the inconsistency when you alternate requests, then move the counter to a shared file or tiny second service so both copies agree."
      },
      {
        "difficulty": "Medium",
        "prompt": "Project: take a small customer API (list and create orders). Make it stateless: externalise sessions or tokens, uploads and config. Write a script that starts three copies and a simple round-robin proxy and runs a mixed read and write test through it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it: with the three-copy setup, kill one copy under load, then restart it, then overload the database or lower its connection limit. Record what the client sees at each moment and which settings (timeouts, retries, pool sizes, health checks) changed the outcome."
      },
      {
        "difficulty": "Hard",
        "prompt": "Document: write a one-page scaling runbook for a customer system. Include current capacity and the measured bottleneck, the next three scaling steps in order with cost and risk, autoscaling settings and their downstream limits, what alerts fire before saturation, and how to roll back a scale-in that went wrong."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between horizontal and vertical scaling?",
        "answer": "Vertical scaling makes one machine bigger; horizontal adds more machines and spreads work across them. Vertical is simpler but has a ceiling and a single point of failure. Horizontal scales further and tolerates failures but needs stateless services, a load balancer and a design that handles many copies."
      },
      {
        "question": "What does it mean for a service to be stateless and why does it matter?",
        "answer": "It keeps no per-user data between requests that another instance would need, so any instance can serve any request. State goes into shared systems such as a database, cache or object store. This is what lets you add, remove or replace instances freely, including during deployments and failures."
      },
      {
        "question": "Traffic doubled and latency doubled after you added a second server. What do you check?",
        "answer": "I would find the real bottleneck: database CPU, locks and connection counts, a shared cache, an external API with a rate limit, or a global lock in the code. If all servers wait on the same resource, more servers add nothing. I would also check that the load balancer actually spreads traffic and that the new server passed its health check."
      },
      {
        "question": "How would you scale a database?",
        "answer": "In order of cost: fix queries and indexes, add caching, scale the machine up, add read replicas for read-heavy load, and only then partition by a key to scale writes. Replicas bring replication lag, and sharding brings cross-shard queries and re-balancing, so each step needs a clear reason backed by measurements."
      },
      {
        "question": "Explain Amdahl's law in practical terms.",
        "answer": "The part of a workload that cannot run in parallel limits the speedup however many workers you add. If 20 percent of work goes through one lock or one primary database, the best case is 5x. So I look for the serial part and reduce it, instead of just adding machines."
      },
      {
        "question": "How do you configure autoscaling safely?",
        "answer": "Choose a signal that reflects saturation (queue depth, latency, request rate, not only CPU), set a sensible minimum for resilience, and a maximum that downstream systems can survive. Add cooldowns to avoid flapping, make instances start fast, and run a load test to confirm it reacts before users notice."
      },
      {
        "question": "A customer wants to move from one big server to a cluster 'to be scalable'. How do you respond?",
        "answer": "I would first ask for their actual load, growth and uptime needs and measure the current server. If one machine handles it with headroom, the cheaper step may be better backups, monitoring and a warm standby. If they need resilience or growth, I would plan the move in stages: make it stateless, add the load balancer, move sessions and files, then add instances, explaining the new operational cost."
      },
      {
        "question": "Your rate limiter works in tests but allows too many requests in production. Why?",
        "answer": "Likely each instance keeps its own in-memory counter, so with ten instances the effective limit is ten times higher. Move the counter to a shared store such as Redis with atomic increments, or enforce the limit at the gateway. The general lesson is that per-instance state silently changes behavior when you scale out."
      }
    ],
    "relatedTopics": [
      "load-balancing",
      "capacity-estimation",
      "distributed-caching",
      "service-discovery"
    ],
    "keywords": [
      "scale up",
      "scale out",
      "stateless",
      "autoscaling",
      "Amdahl's law",
      "read replicas",
      "sharding",
      "connection pool"
    ]
  },
  {
    "id": "load-balancing",
    "title": "Load balancing",
    "level": "beginner",
    "description": "Phase 5 (Software architecture): spread incoming requests across several servers, avoid broken ones, and understand how each algorithm behaves under real conditions.",
    "explanation": "A **load balancer (LB)** sits in front of a group of servers (the **backends** or **pool**) and decides which backend handles each request. It gives you three things: **capacity** (many servers share the work), **availability** (traffic avoids dead servers) and **flexibility** (you can add, remove or upgrade backends without clients noticing, because clients only know the LB's address).\n\n**Layers.** A **Layer 4 (L4)** balancer works on TCP/UDP connections: it sees IP addresses and ports and forwards bytes without reading HTTP. It is fast and simple. A **Layer 7 (L7)** balancer understands HTTP: it can route by path or host (`/api` to one pool, `/static` to another), terminate TLS, add headers, retry, compress and apply rate limits, at the cost of more CPU and more moving parts. Cloud load balancers, Nginx, HAProxy and Envoy cover both modes.\n\n**Algorithms** (how the next backend is chosen):\n- **Round robin**: take turns. Simple and fair if requests cost the same and servers are equal.\n- **Weighted round robin**: bigger servers get proportionally more turns.\n- **Least connections**: send to the backend with the fewest in-flight requests. Adapts to slow servers and uneven request cost.\n- **Least response time / peak EWMA**: prefer fast backends using measured latency.\n- **Hash-based (IP hash, header or cookie hash)**: the same key always goes to the same backend, which gives **stickiness**. **Consistent hashing** keeps most keys on the same backend when backends are added or removed.\n- **Power of two choices**: pick two random backends and use the less loaded one. Almost as good as least connections without needing a global view, so it works well with several balancers.\n\n**Health checks** keep traffic away from broken backends. **Active** checks probe each backend on an interval (for example GET `/healthz` every few seconds); a backend is removed after a few consecutive failures and re-added after a few successes. **Passive** checks watch real traffic and eject a backend that returns errors or times out. A good health endpoint checks that the instance can actually serve (can reach its dependencies it cannot work without), but it should not fail just because a shared dependency is slow, or every backend is ejected at once.\n\n**Stickiness (session affinity)** pins a client to one backend using a cookie or hash. It is a patch for stateful servers: the sticky backend dies and the session is lost, load becomes uneven, and scaling in is awkward. Prefer stateless servers with a shared session store. Use stickiness for things that really are connection-bound, such as WebSockets (once connected, the connection stays) or a large per-user in-memory cache.\n\n**Connection handling matters.** Idle timeouts at the LB must be longer than the backend's keep-alive timeout, or the LB reuses a connection the backend just closed and clients see random 502 errors. Long-lived connections (WebSockets, gRPC streams, HTTP/2) spread poorly with connection-level balancing: a few connections can carry most of the load. **Draining** (connection draining) lets in-flight requests finish before a backend is removed during a deploy.\n\n**What actually goes wrong in production**\n- **One slow backend drags everything**: round robin keeps feeding a degraded server, its queue grows and clients wait. Fix: least connections or latency-aware balancing, passive ejection, and timeouts on every upstream call.\n- **Health check lies**: the check returns 200 while the app cannot reach its database, or fails because of a brief dependency blip and removes every backend. Fix: a purpose-built readiness endpoint, thresholds (several failures to remove, several successes to add), and a 'panic mode' where the LB sends to all backends if too many are marked down.\n- **Retry storms**: the LB or clients retry failed requests immediately, doubling load on an already struggling pool. Fix: retry budgets, exponential backoff with jitter, retry only idempotent requests and only to a different backend.\n- **The LB is itself a single point of failure** or a bottleneck. Fix: managed or redundant LBs across availability zones, with DNS or anycast in front, and capacity-test the LB.\n- **Uneven load from sticky sessions or hashing**: a few heavy users or a hot key overload one node. Fix: weaker stickiness, weighted pools, shard hot keys, monitor per-backend load and not just the average.\n\n**Related ideas.** **Service discovery** supplies the list of backends dynamically as instances come and go. **Client-side load balancing** puts the logic in the calling service (common in service meshes and gRPC) instead of a central box. **DNS round robin** hands out different addresses but cannot see health or load and is cached by clients, so it is a rough tool.",
    "analogy": "A host at a restaurant sending each party to a free table, skipping tables that are closed for cleaning, and sometimes sending a regular back to their usual waiter. A bad host who rotates tables blindly will keep seating guests at the table with the slow waiter.",
    "examples": [
      {
        "title": "Round robin and least connections with health checks (runnable)",
        "code": "function makeBalancer(servers) {\n  let next = 0;\n  const healthy = () => servers.filter((s) => s.healthy);\n  return {\n    roundRobin() {\n      for (let tries = 0; tries < servers.length; tries++) {\n        const candidate = servers[next++ % servers.length];\n        if (candidate.healthy) return candidate;\n      }\n      throw new Error(\"503 no healthy backends\");\n    },\n    leastConnections() {\n      const up = healthy();\n      if (up.length === 0) throw new Error(\"503 no healthy backends\");\n      return up.reduce((a, b) => (b.active < a.active ? b : a));\n    },\n  };\n}\n\nconst servers = [\n  { name: \"a\", healthy: true, active: 3 },\n  { name: \"b\", healthy: true, active: 1 },\n  { name: \"c\", healthy: true, active: 2 },\n];\nconst lb = makeBalancer(servers);\nconst pickMany = (pick) => Array.from({ length: 6 }, () => pick().name).join(\" \");\n\nconsole.log(\"round robin      :\", pickMany(lb.roundRobin));\nconsole.log(\"least connections:\", lb.leastConnections().name);\nservers[1].healthy = false;\nconsole.log(\"b down, rr       :\", pickMany(lb.roundRobin));\nservers.forEach((s) => (s.healthy = false));\ntry { lb.roundRobin(); } catch (error) { console.log(error.message); }",
        "explanation": "Round robin cycles a, b, c regardless of load. Least connections picks b because it has the fewest active requests. After b is marked unhealthy, round robin skips it. When every backend is down the balancer has nothing to offer and must fail fast with a 503 instead of hanging. Real balancers also add a panic mode here.",
        "walkthrough": [
          {
            "code": "const candidate = servers[next++ % servers.length];\n        if (candidate.healthy) return candidate;",
            "explanation": "Round robin advances a shared counter and skips unhealthy backends. The loop is bounded by the pool size so it cannot spin forever."
          },
          {
            "code": "return up.reduce((a, b) => (b.active < a.active ? b : a));",
            "explanation": "Least connections scans the healthy backends and keeps the one with the fewest in-flight requests. Real balancers must increment and decrement this counter around each request."
          },
          {
            "code": "console.log(\"round robin      :\", pickMany(lb.roundRobin));",
            "explanation": "Six picks from round robin show the strict rotation 'a b c a b c', even though a is the busiest."
          },
          {
            "code": "servers[1].healthy = false;",
            "explanation": "A health check marked b as down. The same rotation now only alternates between a and c."
          },
          {
            "code": "servers.forEach((s) => (s.healthy = false));\ntry { lb.roundRobin(); } catch (error) { console.log(error.message); }",
            "explanation": "With zero healthy backends the code throws a typed, explicit error. Failing fast lets the caller return 503 immediately, which is better than a request waiting until it times out."
          }
        ]
      },
      {
        "title": "Consistent hashing vs modulo when a server is added (runnable, Node built-ins)",
        "code": "const crypto = require(\"node:crypto\");\nconst hash = (text) => crypto.createHash(\"md5\").update(text).digest().readUInt32BE(0);\n\nfunction buildRing(nodes, virtualNodes = 100) {\n  const points = [];\n  for (const node of nodes) {\n    for (let i = 0; i < virtualNodes; i++) points.push({ at: hash(node + \"#\" + i), node });\n  }\n  points.sort((a, b) => a.at - b.at);\n  return (key) => {\n    const at = hash(key);\n    return (points.find((p) => p.at >= at) || points[0]).node;\n  };\n}\n\nconst moduloPicker = (nodes) => (key) => nodes[hash(key) % nodes.length];\nconst keys = Array.from({ length: 10000 }, (_, i) => \"user-\" + i);\nconst movedShare = (before, after) =>\n  keys.filter((key) => before(key) !== after(key)).length / keys.length;\n\nconst four = [\"s1\", \"s2\", \"s3\", \"s4\"];\nconst five = [...four, \"s5\"];\nconsole.log(\"modulo moved    :\", (movedShare(moduloPicker(four), moduloPicker(five)) * 100).toFixed(0) + \"%\");\nconsole.log(\"consistent moved:\", (movedShare(buildRing(four), buildRing(five)) * 100).toFixed(0) + \"%\");",
        "explanation": "With modulo hashing, going from four to five servers remaps most keys (roughly four in five), so a cache or sticky session behind it is mostly wiped on every scale event. A consistent hash ring remaps only about the share the new server should own (roughly one in five). Virtual nodes smooth out the distribution. Use this when the key matters: caches, sharded data and sticky routing."
      },
      {
        "title": "Failure case: one slow backend, round robin vs least connections (runnable)",
        "code": "function simulate(pick, requestCount) {\n  const servers = [1, 1, 5].map((serviceTime) => ({ serviceTime, freeAt: 0, finishes: [] }));\n  let total = 0;\n  let worst = 0;\n  for (let i = 0; i < requestCount; i++) {\n    const now = i * 0.5;\n    servers.forEach((s) => (s.finishes = s.finishes.filter((f) => f > now)));\n    const server = pick(servers, i);\n    const finish = Math.max(now, server.freeAt) + server.serviceTime;\n    server.freeAt = finish;\n    server.finishes.push(finish);\n    total += finish - now;\n    worst = Math.max(worst, finish - now);\n  }\n  return { avg: (total / requestCount).toFixed(1), worst: worst.toFixed(1) };\n}\n\nconst roundRobin = (servers, i) => servers[i % servers.length];\nconst leastConnections = (servers) =>\n  servers.reduce((a, b) => (b.finishes.length < a.finishes.length ? b : a));\n\nconsole.log(\"round robin      \", simulate(roundRobin, 300));\nconsole.log(\"least connections\", simulate(leastConnections, 300));",
        "explanation": "Two servers take 1 time unit per request and one degraded server takes 5; a request arrives every half unit. Round robin sends a third of traffic to the slow server, which can only handle a fifth of a request per unit, so its queue and the client latency grow without bound. Least connections prefers whichever backend has the fewest in-flight requests, so the slow server gets almost nothing while the fast ones keep up. This is the typical production lesson: blind rotation turns one sick node into a pool-wide slowdown."
      }
    ],
    "howItWorks": "**Request path.** A client connects to the LB's address (a DNS name pointing at one or more LB IPs). The LB picks a backend using its algorithm, among those currently healthy, opens or reuses a connection to it and forwards the request (L7 forwards HTTP requests, possibly reusing backend connections for many clients; L4 forwards the TCP stream). The response flows back through the LB. For L7 the LB commonly adds `X-Forwarded-For` so the backend can see the client's real IP.\n\n**State the LB keeps.** The pool membership, a health state per backend, counters (active connections, recent latency or errors) for the smarter algorithms, and optional stickiness tables or hash rings. Membership comes from static config, an autoscaling group, or service discovery. During deploys the LB marks a backend 'draining': no new requests, existing ones finish, then it is removed.\n\n**Failure handling.** On a connection error or timeout, an L7 LB can retry on another backend, but only safely for idempotent requests (GET, or POST with an idempotency key). Timeouts at each hop must nest: client timeout greater than LB timeout greater than backend call timeouts, or work continues for requests nobody is waiting for.",
    "diagram": "          clients\n             |\n        +----v-----+     health checks\n        |   LB     |<----------------------+\n        | (L4/L7)  |                       |\n        +--+--+--+-+                       |\n           |  |  |                         |\n     +-----+  |  +------+                  |\n     v        v         v                  |\n [ app 1 ] [ app 2 ] [ app 3 ]  ---------- +\n   ok        ok        FAILING -> removed from pool\n\n Algorithms: round robin | least connections | hash | latency\n Always: timeouts, draining on deploy, a redundant LB",
    "whyItExists": "One server has a capacity limit and a failure rate; a group of servers behind a single address removes both problems for clients. Without a balancer, clients would need to know every server, choose one, and notice failures themselves, and every deployment or scale event would break them.\n\nDifferent algorithms exist because workloads differ: equal short requests suit round robin, uneven or long requests suit least connections, caches and sessions suit hashing. The choice is a trade between simplicity, fairness and awareness of real load.",
    "whenToUse": "Use a load balancer whenever a service runs on more than one instance or you want zero-downtime deploys, which is nearly every production web or API service. Use L7 when you need path or host routing, TLS termination, header handling or smarter retries; use L4 for raw TCP or very high throughput. Use consistent hashing when requests for a key should land on the same node (caches, sharded data). Use least connections or latency-based balancing when request costs vary.",
    "whenNotToUse": "A single small internal tool with one instance does not need its own balancer; a restart policy is enough. Do not use IP hash or cookie stickiness as a substitute for fixing server-side state. Do not put a balancer in front of components that already balance themselves (a managed database cluster endpoint, a message broker client with built-in failover) without checking how the two interact. Do not use DNS round robin when you need health-aware failover or quick changes, because client DNS caching makes it slow and blind.",
    "commonMistakes": [
      "Using round robin with uneven requests or a degraded server, so a single slow backend grows a queue and hurts everyone.",
      "A health check that always returns 200 (so dead dependencies go unnoticed) or one that depends on a shared service (so one blip ejects every backend).",
      "Idle timeout on the LB longer than the backend's keep-alive, which causes sporadic 502s on reused connections.",
      "Retrying non-idempotent requests, or retrying instantly with no backoff, which duplicates orders and amplifies outages.",
      "Relying on sticky sessions instead of a shared session store, then losing sessions whenever a node restarts or scales in.",
      "Forgetting connection draining, so each deploy drops in-flight requests.",
      "Running a single load balancer instance and calling the system highly available."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Concept: explain the difference between L4 and L7 balancing with one example of a rule you can only write at L7. Classify these into round robin, least connections or hash and say why: (a) equal stateless API calls, (b) long report exports of varying length, (c) per-user cache on each node."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement: extend the first example with weighted round robin and a passive health check that ejects a backend after three consecutive failures and re-admits it after a cool-off period. Show a log of picks over time as one backend fails and recovers."
      },
      {
        "difficulty": "Medium",
        "prompt": "Project: write a tiny L7 reverse proxy in Node (http module only) in front of three local HTTP servers with a /healthz endpoint. Route /api to the pool, run active health checks every two seconds, and add X-Forwarded-For."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it: with your proxy, make one backend slow, then make one return 500s, then make /healthz return 200 while it fails real requests, then stop all backends. Add client retries and observe a retry storm. Record the effect of each on latency and errors, and add timeouts, retry budgets and panic mode to fix them."
      },
      {
        "difficulty": "Hard",
        "prompt": "Document: write a one-page load balancing README for a customer service. It must state the algorithm and why, health check definition and thresholds, timeout and keep-alive values with their relationship, retry policy, draining procedure for deploys, how to see per-backend load, and what to do if the LB itself fails."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does a load balancer do and why do we need one?",
        "answer": "It presents one address to clients and distributes requests across several backends, skipping unhealthy ones. That gives more capacity, better availability, and the ability to deploy or scale backends without clients noticing. It also centralises concerns such as TLS termination and routing at L7."
      },
      {
        "question": "Compare round robin and least connections.",
        "answer": "Round robin rotates in order, is trivial and works when requests are similar and backends equal. Least connections sends to the backend with the fewest in-flight requests, so it adapts when requests vary in cost or a backend slows down. The price is tracking connection counts, and with several balancers each sees only its own counts, where power of two choices helps."
      },
      {
        "question": "What is the difference between L4 and L7 load balancing?",
        "answer": "L4 forwards TCP or UDP connections using only IP and port, so it is fast and protocol-agnostic. L7 parses the application protocol such as HTTP, so it can route by path or header, terminate TLS, retry and rewrite, but uses more CPU and has more configuration to get wrong. Choose L7 when routing decisions need request content."
      },
      {
        "question": "How should health checks be designed?",
        "answer": "Use a dedicated readiness endpoint that verifies the instance can do its job, with thresholds so one failure does not flap the backend (for example three failures to eject and two successes to return). Avoid making it depend on a shared downstream service, or an outage there removes the whole pool. Add passive checks on real traffic errors, and a panic mode when too many backends look unhealthy."
      },
      {
        "question": "When would you use sticky sessions, and what are the downsides?",
        "answer": "For connection-bound work like WebSockets or when a node holds an expensive per-user cache. The downsides are lost sessions when the node dies, uneven load, and harder scale-in. For ordinary sessions I would use a shared store and keep servers stateless."
      },
      {
        "question": "Users report occasional 502 errors, but all backends look healthy. What do you investigate?",
        "answer": "First the timeouts: if the LB's idle timeout is longer than the backend's keep-alive, the LB reuses connections the backend has already closed. Then I check for backends restarting without draining, upstream timeouts shorter than request duration, and per-backend error rates in the LB logs to see whether it is one node. Fix by aligning keep-alive and idle timeouts and enabling draining."
      },
      {
        "question": "Why is consistent hashing used instead of hash modulo N?",
        "answer": "With modulo, changing N remaps most keys, which wipes caches and breaks sticky routing at every scale event. Consistent hashing places nodes and keys on a ring so adding or removing a node moves only the keys near it, roughly one over N of them. Virtual nodes even out the distribution."
      },
      {
        "question": "A deploy causes a burst of errors every time. How would you make deploys smooth?",
        "answer": "Use connection draining so a backend stops receiving new requests but finishes in-flight ones before termination, and gate new instances behind a readiness check so they get traffic only when warm. Roll out gradually with a surge of extra capacity, and make sure shutdown handles SIGTERM by finishing work. Then verify with a load test that errors stay flat during a deploy."
      }
    ],
    "relatedTopics": [
      "horizontal-and-vertical-scaling",
      "service-discovery",
      "capacity-estimation",
      "distributed-caching"
    ],
    "keywords": [
      "load balancer",
      "round robin",
      "least connections",
      "consistent hashing",
      "health check",
      "L4",
      "L7",
      "sticky sessions"
    ]
  },
  {
    "id": "capacity-estimation",
    "title": "Capacity estimation",
    "level": "intermediate",
    "description": "Phase 5 (Software architecture): do rough math on traffic, storage, bandwidth and servers before choosing a design, and know how wrong it can be.",
    "explanation": "**Capacity estimation** (also **back-of-the-envelope** math) is quick arithmetic that tells you the **order of magnitude** you are designing for: ten requests per second, a thousand, or a hundred thousand. The goal is not precision. It is to separate 'one database and one server is plenty' from 'we need a queue, caching and several nodes', and to do it with numbers the customer can challenge.\n\n**The core formulas.** There are 86,400 seconds in a day (use about 100,000 for mental math, a million seconds is roughly 12 days).\n- **Average requests per second (RPS)** = requests per day / 86,400.\n- **Peak RPS** = average RPS x **peak factor**. Traffic is not flat: a business-hours tool may peak at 3 to 10 times the daily average, and a flash event far more. Ask for or measure the real peak.\n- **Storage** = records per day x bytes per record x retention days x replication factor, plus index and overhead.\n- **Bandwidth** = peak RPS x response size (in bits for network speeds: multiply bytes by 8).\n- **Servers** = peak RPS x time per request (concurrency) / what one server handles at a safe utilisation.\n\n**Little's Law** links concurrency, rate and latency: **in-flight requests = arrival rate x average time in system**. If 460 requests arrive per second and each takes 0.2 s, about 92 requests are in flight at once. Divide by the concurrency one instance can handle (threads, event-loop capacity, connection limits) to get instance counts. This is the most useful single formula: it shows why slowing a dependency from 200 ms to 1 s needs five times the capacity with no change in traffic.\n\n**Headroom and redundancy.** Never plan for 100 percent utilisation. Latency climbs sharply as a server approaches saturation (queues build), so plan for roughly 50 to 70 percent at peak. Add **N+1** (or N+2) so losing one node, or one availability zone, does not push the rest over the edge. Then add growth: where will this be in a year?\n\n**Know your orders of magnitude.** Commonly quoted rough figures (vary by hardware and workload): memory access is nanoseconds to hundreds of nanoseconds, SSD reads are around tens to hundreds of microseconds, a round trip inside a data centre is around half a millisecond, a cross-continent round trip is around a hundred milliseconds. A single well-tuned relational database on modern hardware commonly handles from hundreds to a few thousand simple writes per second and many thousands of simple reads from memory; a single app instance commonly handles anywhere from tens to thousands of requests per second depending on what each one does. These are starting points to be replaced by measurement.\n\n**Estimate, then measure.** An estimate is a hypothesis. A load test on a realistic environment (real payload sizes, real data volume, real dependencies) replaces the guesses with measurements: requests per second at the point where p95 latency or errors exceed your target. Production metrics then keep the estimate honest as usage changes.\n\n**What actually goes wrong in production**\n- **Average used instead of peak**: capacity sized for 116 RPS on average falls over at the 460 RPS lunch-time spike. Fix: always estimate peak, ask when it happens, and model one burst scenario.\n- **Missing multipliers on storage**: forgot replication (x3), indexes (often 30 to 100 percent extra), backups and logs, so the disk fills months early. Fix: list every multiplier, add 'free space' headroom (many databases need 20 to 30 percent free), and alert on growth rate, not just percent full.\n- **Assumed latency is wrong**: the estimate used 50 ms per request but a slow third-party API makes it 2 s, so concurrency (Little's Law) explodes and threads or connections run out. Fix: use measured p95 for dependencies and put timeouts and bulkheads around slow ones.\n- **Estimate trusted too long**: the customer doubles usage after a launch or a new integration and nobody re-checked. Fix: record the assumptions, track real numbers against them, and set a review date.\n- **Hidden fan-out**: one user action triggers 20 internal calls or database queries, so the real load is 20 times the visible request rate. Fix: estimate at each tier and count calls per request.\n- **False precision**: presenting 'we need 7.34 servers' as fact. Fix: give ranges, state assumptions, and show which assumption matters most (sensitivity).\n\n**How a forward deployed engineer uses it.** In scoping calls you ask four numbers from the customer: how many users or records, how often, how big, and when is the busiest hour. Within minutes you can say 'this is about 500 requests per second at peak and 600 GB per year, one managed database and three app instances is comfortable' or, just as valuably, 'at that volume an hourly batch is a better fit than real-time calls'. Write the assumptions down; they become the contract for revisiting the design.",
    "analogy": "Planning food for a party. You do not count every crisp: you guess guests, how much each eats and when the rush happens, then add a safety margin. Forgetting that everyone arrives at 7pm, not spread over the evening, is how the snacks run out.",
    "examples": [
      {
        "title": "A back-of-the-envelope calculator (runnable)",
        "code": "function estimate(input) {\n  const dailyRequests = input.dailyActiveUsers * input.requestsPerUserPerDay;\n  const averageRps = dailyRequests / 86400;\n  const peakRps = averageRps * input.peakFactor;\n  const writesPerDay = dailyRequests * input.writeShare;\n  const storageBytes = writesPerDay * input.bytesPerRecord * input.retentionDays * input.replicas;\n  const egressMbps = (peakRps * input.bytesPerResponse * 8) / 1e6;\n  return {\n    dailyRequests,\n    averageRps: Math.round(averageRps),\n    peakRps: Math.round(peakRps),\n    storageGb: Math.round(storageBytes / 1e9),\n    egressMbps: Math.round(egressMbps),\n  };\n}\n\nconsole.log(estimate({\n  dailyActiveUsers: 200000,\n  requestsPerUserPerDay: 50,\n  peakFactor: 4,\n  bytesPerResponse: 5000,\n  bytesPerRecord: 500,\n  writeShare: 0.1,\n  retentionDays: 365,\n  replicas: 3,\n}));",
        "explanation": "200,000 daily users making 50 requests each is 10 million requests a day, about 116 per second on average and about 460 at a 4x peak. One request in ten writes a 500-byte record, kept a year and replicated three times: about 550 GB. Responses of 5 KB at peak need roughly 19 Mbps of outbound bandwidth. Every input is a named assumption you can change in front of the customer. Verdict: one managed database and a few small app instances are comfortably enough.",
        "walkthrough": [
          {
            "code": "const dailyRequests = input.dailyActiveUsers * input.requestsPerUserPerDay;",
            "explanation": "Start from the business numbers the customer knows: users and how often they act. Everything else derives from these two."
          },
          {
            "code": "const averageRps = dailyRequests / 86400;\n  const peakRps = averageRps * input.peakFactor;",
            "explanation": "Convert a daily total to a per-second rate, then multiply by the peak factor. Sizing for the average is the classic mistake; the peak is what breaks systems."
          },
          {
            "code": "const writesPerDay = dailyRequests * input.writeShare;",
            "explanation": "Only some requests create data. Splitting reads from writes matters because writes drive storage and are harder to scale."
          },
          {
            "code": "const storageBytes = writesPerDay * input.bytesPerRecord * input.retentionDays * input.replicas;",
            "explanation": "Storage multiplies records by size, retention and replication. Index overhead and backups would be further multipliers in a real estimate."
          },
          {
            "code": "const egressMbps = (peakRps * input.bytesPerResponse * 8) / 1e6;",
            "explanation": "Network speeds are in bits, so multiply bytes by 8. Divide by one million for megabits per second."
          }
        ]
      },
      {
        "title": "Little's Law: how many instances at peak (runnable)",
        "code": "function instancesNeeded({ peakRps, latencySeconds, concurrencyPerInstance, targetUtilization }) {\n  const inFlight = peakRps * latencySeconds;\n  const perInstance = concurrencyPerInstance * targetUtilization;\n  const base = Math.ceil(inFlight / perInstance);\n  return { inFlight: Math.round(inFlight), base, withSpare: base + 1 };\n}\n\nconst common = { peakRps: 460, concurrencyPerInstance: 20, targetUtilization: 0.6 };\nconsole.log(\"200 ms latency:\", instancesNeeded({ ...common, latencySeconds: 0.2 }));\nconsole.log(\"1 s latency   :\", instancesNeeded({ ...common, latencySeconds: 1 }));\nconsole.log(\"2x traffic    :\", instancesNeeded({ ...common, peakRps: 920, latencySeconds: 0.2 }));",
        "explanation": "At 200 ms latency, about 92 requests are in flight, which needs 8 instances at 60 percent target utilisation, 9 with a spare. If a slow dependency pushes latency to 1 second, the same traffic needs about 39 instances, five times as many. This is why a latency regression looks like a capacity problem, and why timeouts on slow dependencies are capacity controls."
      },
      {
        "title": "Failure case: storage runway with realistic multipliers (runnable Python)",
        "language": "python",
        "code": "def runway_days(disk_gb, used_gb, writes_per_day, record_bytes, replicas, index_overhead, monthly_growth):\n    daily_gb = writes_per_day * record_bytes * replicas * (1 + index_overhead) / 1e9\n    free_gb = disk_gb * 0.8 - used_gb\n    days = 0\n    while free_gb > 0 and days < 3650:\n        free_gb -= daily_gb\n        daily_gb *= (1 + monthly_growth) ** (1 / 30)\n        days += 1\n    return days\n\n\ndef naive_days(disk_gb, used_gb, writes_per_day, record_bytes):\n    return int((disk_gb - used_gb) / (writes_per_day * record_bytes / 1e9))\n\n\nplan = dict(disk_gb=2000, used_gb=300, writes_per_day=2_000_000, record_bytes=500)\nprint(\"naive runway     :\", naive_days(**plan), \"days\")\nprint(\"realistic runway :\", runway_days(**plan, replicas=3, index_overhead=0.5, monthly_growth=0.1), \"days\")\nprint(\"runway, no growth:\", runway_days(**plan, replicas=3, index_overhead=0.5, monthly_growth=0.0), \"days\")",
        "explanation": "The naive estimate ignores replication, index overhead, the free space a database needs to operate and growth, and says the disk lasts about 1,700 days. Including a factor of 3 for replicas, 50 percent for indexes, keeping 20 percent free and 10 percent monthly growth, it lasts a small fraction of that, a matter of months. The disk figure here is the cluster's total usable capacity; adapt it to per-node limits in a real system. The takeaway is to list every multiplier and to alert on the growth rate so you get warning months before the disk is full."
      }
    ],
    "howItWorks": "**Step by step.**\n1. **State the requirement** in business terms: users, actions per user, record sizes, retention, busiest period, acceptable latency and availability.\n2. **Convert to rates**: daily to average per second, then apply the peak factor. Split reads from writes.\n3. **Estimate each resource**: compute (Little's Law), memory (working set, cache size), storage (with all multipliers), network (bits, both directions), and downstream limits (database connections, third-party quotas).\n4. **Add headroom and redundancy**: target 50 to 70 percent utilisation at peak, N+1 nodes, plus a growth period.\n5. **Find the bottleneck**: the resource that saturates first sets the design.\n\n**Sanity-check with ratios.** Round numbers aggressively (86,400 is about 10^5; a million requests per day is about 12 per second). Compare to known anchors: if your estimate says a single node must do 50,000 writes per second, check whether anything you know supports that. Cross-check two routes to the same number (for example bandwidth from users and from storage written).\n\n**Close the loop.** After launch, compare predicted and measured numbers, and update the assumptions. Keep the calculator (a spreadsheet or small script) with the design record so anyone can change an input and see the effect.",
    "diagram": "Business inputs        Rates              Resources\n---------------        -----              ---------\nusers/day      -+\nactions/user   -+--> req/day --> avg RPS --> x peak --> peak RPS\nwrite share    -'                                         |\nrecord size  ------> writes/day --+                       |\nretention, replicas -> STORAGE (+indexes)                 v\nresponse size -------------------------------> BANDWIDTH (x8 for bits)\nlatency  ---> Little's Law: in-flight = peak RPS x latency\n                      |\n                      v\n        instances = in-flight / (concurrency x 0.6) + spare\nCheck: bottleneck? headroom? growth? limits downstream?",
    "whyItExists": "Design choices depend on scale, and scale is rarely obvious. A design for 10 requests per second and one for 10,000 differ in database choice, caching, queues and cost. Estimating early lets you pick the simplest design that works, and avoid both under-building (outages) and over-building (cost and complexity).\n\nIt also gives teams and customers a shared, checkable basis for decisions. A stated assumption ('4x peak at 9am') can be corrected in minutes, while an unstated one fails in production.",
    "whenToUse": "Use it at the start of any design or integration, when scoping a customer project, before choosing between a single database and something distributed, before sizing instances and disks, when preparing for a launch or marketing event, and when a customer asks 'will this handle our volume?'. Repeat it when assumptions change: new customers, new features that fan out, or longer retention.",
    "whenNotToUse": "Do not use estimation as a substitute for measurement when a system already exists: read the real metrics and run a load test. Do not spend days refining estimates for a small internal tool where any reasonable setup works. Avoid false precision when inputs are guesses; give ranges. And do not let a neat calculation override evidence from production, such as a dependency that is slower than assumed.",
    "commonMistakes": [
      "Sizing for average traffic instead of peak, or using a peak factor nobody checked with the customer.",
      "Forgetting multipliers on storage: replication, indexes, backups, logs and the free space databases need.",
      "Mixing bits and bytes, so bandwidth is off by 8, or using 1,000 versus 1,024 inconsistently for a large estimate.",
      "Ignoring latency: assuming requests are instant and missing that concurrency is rate times latency.",
      "Planning for 100 percent utilisation with no headroom, no spare node and no growth.",
      "Missing fan-out, where one user action causes many internal calls, queries or messages.",
      "Never rechecking: the estimate sits in a document while real usage grows ten times."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Concept: convert these to requests per second and say which is bigger: 5 million requests per day, 300 per minute, 40,000 per hour. Then explain in two sentences why peak load matters more than average load for sizing."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement: extend the calculator to take a response-time target and instance concurrency, and output instances using Little's Law with N+1, plus the share of capacity used if one instance dies. Print a warning when utilisation after a failure exceeds 85 percent."
      },
      {
        "difficulty": "Medium",
        "prompt": "Project: estimate a real feature, for example a document-processing service that ingests 50,000 PDFs per day averaging 2 MB with 30 seconds of processing each. Produce numbers for ingest bandwidth, storage for one year of originals plus extracted text, worker count for a 4x peak, and queue depth if workers are down for 10 minutes."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it: run a small load test against a simple local server (Node http module with a simulated 100 ms handler) and compare measured throughput and latency against your estimate. Then change one assumption (handler becomes 1 s, or traffic arrives in a 10x burst) and record where the estimate fails and what metric would have warned you."
      },
      {
        "difficulty": "Hard",
        "prompt": "Document: write a one-page capacity record for a customer system. It must list every assumption with its source and owner, the formulas and results for compute, storage, bandwidth and downstream limits, the headroom policy, the sensitivity (which assumption changes the answer most), measured versus estimated numbers after a load test, and the date and triggers for the next review."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How do you convert daily traffic into requests per second?",
        "answer": "Divide the daily total by 86,400 seconds to get the average, then multiply by a peak factor because traffic is uneven. For example 10 million requests a day is about 116 per second on average and several hundred at a typical 3 to 5x peak. I ask the customer when the busiest hour is rather than guessing."
      },
      {
        "question": "Why do we plan for 50 to 70 percent utilisation instead of 100?",
        "answer": "As a server approaches saturation, queues build and latency rises sharply, so it gets slow well before it is fully busy. Headroom also absorbs bursts, deploys and the loss of a node. The exact target depends on the service, but running at the limit leaves no room for variation."
      },
      {
        "question": "State Little's Law and give a use for it.",
        "answer": "The average number of requests in the system equals the arrival rate times the average time each spends in it. At 500 requests per second with 200 ms latency, about 100 are in flight, which tells me threads, connections or instances needed. It also shows that if latency grows tenfold, concurrency demand grows tenfold at the same traffic."
      },
      {
        "question": "How would you estimate storage for a new logging feature?",
        "answer": "Events per day times average event size times retention days, then multiply by replication and an index or compression factor, and add backups. I would add free-space headroom and a growth rate, and sanity check with a sample of real events because log sizes are usually bigger than expected. I would also propose retention limits as the main lever."
      },
      {
        "question": "Your estimate said 8 instances, but in production 8 fall over at peak. What do you check?",
        "answer": "First the assumptions against measurements: real peak RPS and peak factor, actual latency (especially dependencies), fan-out per request, and per-instance concurrency. Then whether another resource saturates first, such as database connections or CPU on a shared cache. I fix the bottleneck, update the estimate with real numbers, and add an alert for the leading indicator I lacked."
      },
      {
        "question": "How accurate does capacity estimation need to be?",
        "answer": "Right within an order of magnitude is usually enough to choose an architecture, and a factor of two is enough to size a first deployment with headroom. The more important thing is explicit assumptions and a way to validate them with load tests and production metrics. Precision beyond that is false comfort when the inputs are guesses."
      },
      {
        "question": "A customer says they have 'a million users'. What do you ask before sizing anything?",
        "answer": "How many are active daily, what each does and how often, which actions write data and how large, when the busiest hour is and how spiky, how long data is kept, and what latency and availability they expect. Registered users and active users differ by a large factor. Their answers become the stated assumptions in the estimate."
      },
      {
        "question": "How do you know when one database is enough?",
        "answer": "Estimate peak reads and writes, data size with replication and indexes, and compare with what one tuned instance commonly handles, then confirm with a load test using realistic data. If the peak is well within capacity, with headroom and a replica for failover, one database is the simpler and cheaper choice. I would revisit when growth, write volume or availability needs change."
      }
    ],
    "relatedTopics": [
      "horizontal-and-vertical-scaling",
      "load-balancing",
      "distributed-caching",
      "multi-tenant-architecture"
    ],
    "keywords": [
      "capacity planning",
      "back-of-the-envelope",
      "Little's Law",
      "peak load",
      "headroom",
      "storage estimate",
      "bandwidth",
      "RPS"
    ]
  },
  {
    "id": "multi-tenant-architecture",
    "title": "Multi-tenant architecture",
    "level": "intermediate",
    "description": "Phase 5 (Software architecture): one system that serves many customers while keeping each customer's data, performance and configuration separate.",
    "explanation": "A **tenant** is one customer organization. A **multi-tenant** system serves many tenants from one deployed application, so you ship, patch and monitor one thing instead of one copy per customer. The price is a hard promise: tenant A must never see, change or slow down tenant B. As a forward deployed engineer you will meet this from both sides: you build on a multi-tenant platform, or you are asked whether a customer's data can safely share one.\n\nThere are three classic **isolation models**. They sit on a spectrum from cheap-and-shared to expensive-and-separate:\n\n- **Shared tables with a `tenant_id` column (pool)**: every tenant's rows live in the same tables. Cheapest and simplest to operate; one migration covers everyone. A single query that forgets `WHERE tenant_id = ...` leaks data.\n- **Schema per tenant (bridge)**: one database, one schema per customer. Better separation and per-tenant migrations, but thousands of schemas strain tooling and migrations take longer to roll out.\n- **Database (or whole stack) per tenant (silo)**: strongest isolation, per-customer backup, restore, encryption keys and data residency. Highest cost and the most operational work.\n\nMost real products are **hybrid**: pooled for the long tail of small tenants, siloed for the few large or regulated ones. The architecture question is rarely 'which model' and more often 'can we move one tenant from pool to silo without a rewrite?'. Design for that by routing every request through a **tenant context**.\n\n**Tenant context** is the mental model. At the edge of every request (HTTP middleware, queue consumer, scheduled job) you resolve *who the tenant is* from something you trust: the verified auth token, never a header or body field the client can edit. You then carry that identity through the whole call chain, and every data access takes it as a required input. The safest pattern makes it impossible to forget: a repository object created *for* a tenant, or a database session where the tenant is set once and the database itself enforces the filter (**row-level security**, RLS, in Postgres).\n\n**Defence in depth** matters because application filters are written by humans. Layer them: scoped repositories in code, RLS in the database as a backstop, tenant-prefixed keys in caches and object storage, and an automated test that tries to cross the boundary. Any single layer will eventually have a bug; you want the bug to be harmless.\n\n**The noisy neighbour problem** is the other half. Isolation of data is not isolation of resources: one tenant running a huge export can starve everyone sharing the database or worker pool. Counter it with per-tenant rate limits and quotas, per-tenant concurrency caps on job queues, fair scheduling, and the option to move a heavy tenant to dedicated capacity.\n\n**What actually goes wrong in production**\n\n- **A missed filter**: a new report query forgets the tenant predicate, and tenant B's totals include tenant A's rows. Fix: queries only go through tenant-scoped repositories, RLS as a backstop, and a leak test that runs against every repository method in CI.\n- **Trusting a client-supplied tenant id**: an API takes `tenantId` from the request body, and a user changes it. Derive tenant from the authenticated session; reject mismatches.\n- **Cross-tenant IDs**: sequential ids let tenant A request `/invoices/17` and read tenant B's invoice because lookup was by id only. Always look up by `(tenant_id, id)`; return 404, not 403, so existence is not revealed.\n- **Shared caches and background jobs**: a cache key like `report:42` or a job payload without a tenant id serves one tenant's data to another. Put the tenant in every key and every job message.\n- **Noisy neighbour**: one tenant's bulk import saturates the database. Add per-tenant quotas and concurrency limits, and measure latency per tenant so you notice before the customer calls.\n- **Per-tenant migrations**: in schema- or database-per-tenant, a migration succeeds for 998 tenants and fails for 2, leaving the fleet on two versions. Make migrations idempotent, track version per tenant, and roll out in waves.",
    "analogy": "A multi-tenant system is an apartment building: one roof, one plumbing system, one landlord, but every flat has its own locked door. Shared tables is a building where doors exist but a careless tenant can wander into the wrong flat; database per tenant is separate houses, safer but each needs its own roof and maintenance.",
    "examples": [
      {
        "title": "A repository that is always scoped to one tenant (runnable)",
        "code": "const rows = [\n  { id: 1, tenantId: \"acme\", name: \"Invoice A\" },\n  { id: 2, tenantId: \"globex\", name: \"Invoice G\" },\n  { id: 3, tenantId: \"acme\", name: \"Invoice B\" },\n];\n\nfunction forTenant(tenantId) {\n  if (typeof tenantId !== \"string\" || tenantId === \"\") {\n    throw new Error(\"tenantId is required\");\n  }\n  return {\n    list: () => rows.filter((row) => row.tenantId === tenantId),\n    get: (id) => rows.find((row) => row.id === id && row.tenantId === tenantId) ?? null,\n    insert: (name) => {\n      const row = { id: rows.length + 1, tenantId, name };\n      rows.push(row);\n      return row;\n    },\n  };\n}\n\nconst acme = forTenant(\"acme\");\nconsole.log(acme.list().map((row) => row.name));\nconsole.log(acme.get(2));\nacme.insert(\"Invoice C\");\nconsole.log(forTenant(\"globex\").list().length);\ntry {\n  forTenant(\"\");\n} catch (error) {\n  console.log(\"rejected:\", error.message);\n}",
        "explanation": "The only way to reach data is through forTenant(...), and every method closes over the tenant id. A caller cannot forget the filter because there is no unfiltered method to call. Passing an empty tenant id fails immediately instead of silently matching everything.",
        "walkthrough": [
          {
            "code": "if (typeof tenantId !== \"string\" || tenantId === \"\") { throw ... }",
            "explanation": "Fail fast at the edge: a missing tenant must be an error, never 'no filter', which would mean every tenant."
          },
          {
            "code": "list: () => rows.filter((row) => row.tenantId === tenantId)",
            "explanation": "Every read closes over the tenant id given when the repository was created."
          },
          {
            "code": "get: (id) => rows.find((row) => row.id === id && row.tenantId === tenantId) ?? null",
            "explanation": "Lookup by id alone is the classic leak. Here the id must also belong to the tenant, so acme asking for globex's row 2 gets null."
          },
          {
            "code": "insert: (name) => { const row = { id: ..., tenantId, name }; ... }",
            "explanation": "Writes stamp the tenant id from the repository, not from caller input, so a tenant cannot create rows in another tenant."
          },
          {
            "code": "forTenant(\"\")",
            "explanation": "The last lines prove the guard: an empty tenant id is rejected with a clear message."
          }
        ]
      },
      {
        "title": "A leak test that proves isolation (runnable, includes a failing repo)",
        "code": "const rows = [];\nfor (const tenantId of [\"t1\", \"t2\", \"t3\"]) {\n  for (let n = 1; n <= 3; n++) rows.push({ id: rows.length + 1, tenantId, secret: tenantId + \"-\" + n });\n}\n\nconst goodRepo = (tenantId) => ({\n  list: () => rows.filter((row) => row.tenantId === tenantId),\n  get: (id) => rows.find((row) => row.id === id && row.tenantId === tenantId) ?? null,\n});\nconst buggyRepo = (tenantId) => ({\n  list: () => rows.filter((row) => row.tenantId === tenantId),\n  get: (id) => rows.find((row) => row.id === id) ?? null,\n});\n\nfunction findLeaks(makeRepo) {\n  const leaks = [];\n  for (const viewer of [\"t1\", \"t2\", \"t3\"]) {\n    const repo = makeRepo(viewer);\n    for (const row of repo.list()) if (row.tenantId !== viewer) leaks.push(\"list \" + viewer + \" saw \" + row.secret);\n    for (const row of rows) {\n      const hit = repo.get(row.id);\n      if (hit && hit.tenantId !== viewer) leaks.push(\"get \" + viewer + \" read \" + hit.secret);\n    }\n  }\n  return leaks;\n}\n\nconsole.log(\"good repo leaks:\", findLeaks(goodRepo).length);\nconst leaks = findLeaks(buggyRepo);\nconsole.log(\"buggy repo leaks:\", leaks.length, \"e.g.\", leaks[0]);\nif (findLeaks(goodRepo).length !== 0 || leaks.length === 0) process.exit(1);",
        "explanation": "Two repositories: one scoped everywhere, one with a bug in get (it forgets the tenant check, the classic id-only lookup). The test acts as every tenant against every row id and reports any row owned by someone else. The good repo reports zero leaks, the buggy one reports many, so the test would fail your build. The script exits non-zero if the test stops catching the bug."
      },
      {
        "title": "Postgres row-level security as a backstop (SQL, not runnable here)",
        "language": "sql",
        "code": "CREATE TABLE invoices (\n  id         bigserial PRIMARY KEY,\n  tenant_id  uuid NOT NULL,\n  total      numeric NOT NULL\n);\nCREATE INDEX invoices_tenant_idx ON invoices (tenant_id, id);\n\nALTER TABLE invoices ENABLE ROW LEVEL SECURITY;\nALTER TABLE invoices FORCE ROW LEVEL SECURITY;\n\nCREATE POLICY tenant_isolation ON invoices\n  USING (tenant_id = current_setting('app.tenant_id')::uuid)\n  WITH CHECK (tenant_id = current_setting('app.tenant_id')::uuid);\n\nBEGIN;\nSET LOCAL app.tenant_id = '11111111-1111-1111-1111-111111111111';\nSELECT id, total FROM invoices;\nCOMMIT;",
        "explanation": "Shown for syntax and intent; it needs a live Postgres and an application role that is not a superuser or table owner (those bypass RLS unless FORCE is set, and superusers always bypass it). The app sets app.tenant_id once per transaction with SET LOCAL, and the database then applies the filter to every statement, including ones a developer forgot to scope. The composite index leads with tenant_id so tenant-filtered queries stay fast."
      }
    ],
    "howItWorks": "**Request flow.** A request arrives, the gateway authenticates it, and middleware extracts the tenant from the verified token (a claim, or a lookup from the user's membership). It attaches a tenant context to the request. Handlers never read a tenant id from user input; they receive the context and pass it to a repository or database session.\n\n**Data layer.** In the pooled model the context becomes a `WHERE tenant_id = ?` on every query, ideally enforced twice: by the scoped repository and by RLS keyed to a session setting. In schema- or database-per-tenant, the context selects a connection or `search_path`, so the same code runs against different storage. A **tenant directory** (a small control-plane table mapping tenant to tier, region and connection details) makes moving a tenant between models a data change, not a code change.\n\n**Everything else carries the tenant too.** Cache keys (`t:acme:report:42`), object storage prefixes, search indexes, queue messages, log lines and metrics labels. Logging the tenant id on every line is what lets you answer 'is this one customer or everyone?' during an incident. Resource limits are applied per tenant: rate limiters keyed by tenant, per-tenant job concurrency, and per-tenant storage quotas.",
    "diagram": "   request + token\n         |\n   [ auth middleware ] --> tenant = \"acme\" (from verified token)\n         |\n   [ handler ]  gets TenantContext, never a raw tenant id\n         |\n   [ tenant-scoped repository ]\n         |            |               |\n     pooled DB    schema/tenant    DB/tenant\n   WHERE tenant   SET search_path  pick connection\n   + RLS policy   = acme           from tenant directory\n         |\n   cache key  t:acme:...    queue msg {tenant: acme}\n   limits: rate / jobs / storage keyed by tenant",
    "whyItExists": "Running one full copy of the stack per customer is simple but does not scale economically: a thousand small customers means a thousand deployments to patch, monitor and pay for. Multi-tenancy lets one fleet serve them all, which is the economic basis of most SaaS.\n\nThe trade-off is that the system, not the network, now carries the separation. Customers (and auditors) still expect their data to be as private as if it were on its own server, so the isolation model is a product and compliance decision as much as a technical one.",
    "whenToUse": "Use multi-tenancy when you serve many customers with the same product and want one deployment to operate: SaaS applications, internal platforms shared by business units, AI products where each customer has its own documents and prompts. Pick pooled for many small tenants with similar needs, siloed for a few large tenants with contractual isolation, and a hybrid when both exist.\n\nAs a forward deployed engineer, also use it as a design lens when you build a customer-specific integration on a shared platform: every cache key, job and log needs the tenant.",
    "whenNotToUse": "Avoid shared multi-tenancy when there are only a handful of customers with strict legal needs such as dedicated hardware, separate encryption keys or data residency in different countries; a database or stack per tenant is simpler and easier to defend. Also avoid it when tenants need very different versions, schemas or release schedules, because per-tenant divergence erodes the single-codebase benefit. A single-customer internal tool does not need the machinery at all.",
    "commonMistakes": [
      "Taking the tenant id from a request header or body instead of the authenticated session, so any user can impersonate another tenant by editing a field.",
      "Looking up records by primary key alone (`WHERE id = ?`), which turns every guessable id into a cross-tenant read.",
      "Forgetting the tenant in non-database places: cache keys, search indexes, object storage paths and queue messages are the usual leak routes.",
      "Relying on developers to remember the filter instead of making the safe path the only path (scoped repositories plus RLS).",
      "Running the application as the table owner or a superuser, which silently bypasses row-level security.",
      "Ignoring noisy neighbours: no per-tenant rate limits, quotas or job concurrency caps, so one big import slows every customer.",
      "Choosing a model once and hard-coding it, so promoting a large tenant to its own database later needs a rewrite."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Understand: explain pooled, schema-per-tenant and database-per-tenant isolation in your own words, and for each name one cost, one risk and one customer type it suits. Then draw the path a request takes from login to a database row and mark every place the tenant id must be present."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement: extend the scoped repository from the first example with update and delete methods that only affect the tenant's own rows, and make them return false (not throw) when the id belongs to someone else. Add three assertions that cover each method."
      },
      {
        "difficulty": "Medium",
        "prompt": "Apply in a project: build a small notes API (any stack) where each organization has users and notes. Resolve the tenant from a signed token, store notes pooled with tenant_id, add Postgres RLS, and prefix any cache keys with the tenant. Show a request for another tenant's note id returning 404."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: write queries that forget the filter, use an owner role that bypasses RLS, and cache a response under a key with no tenant. For each, write a test that fails, then the fix that makes it pass. Add a noisy-neighbour test: one tenant submits 10,000 jobs, and verify another tenant's job still starts within a set time."
      },
      {
        "difficulty": "Hard",
        "prompt": "Document: write a one-page tenancy decision record for a fictional customer. It must state the isolation model chosen and why, how tenant is resolved, the leak-test strategy, quota and rate-limit rules, how a tenant is offboarded and deleted, and what would trigger moving a tenant to a dedicated database."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is multi-tenancy and what are the main isolation models?",
        "answer": "One deployed application serves many customers (tenants) whose data must stay separate. The models are shared tables with a tenant_id column, a schema per tenant, and a database per tenant, ranging from cheapest-and-riskiest to strongest-and-costliest. Many products are hybrid, pooling small tenants and siloing large or regulated ones."
      },
      {
        "question": "Where should the tenant id come from on each request, and why?",
        "answer": "From the verified authentication token or session, resolved in middleware. A header or body field is under the client's control, so using it lets any user claim another tenant. Handlers should receive a tenant context object and never read the raw value from input."
      },
      {
        "question": "How do you guarantee a developer cannot forget the tenant filter?",
        "answer": "Make the safe path the only path: data access goes through a repository created for one tenant, and the database enforces the filter too with row-level security keyed to a per-transaction setting. Then add a CI leak test that acts as each tenant against every method. No single layer is trusted alone."
      },
      {
        "question": "A customer reports seeing another customer's invoice. What do you do?",
        "answer": "Contain first: disable or restrict the affected endpoint and preserve logs. Then find the root cause, commonly an id-only lookup, an unscoped cache key or a background job without a tenant. Determine exactly which tenants and records were exposed using tenant-tagged logs, notify per contract and legal duty, fix, and add the regression leak test plus a review of similar code paths."
      },
      {
        "question": "What is the noisy neighbour problem and how do you handle it?",
        "answer": "One tenant's workload consumes shared resources and degrades others even though data is isolated. Mitigate with per-tenant rate limits, quotas, job concurrency caps and fair queueing, track latency per tenant, and keep the option to move a heavy tenant to dedicated capacity."
      },
      {
        "question": "Does row-level security replace application-level scoping?",
        "answer": "No, it is a backstop. RLS protects against a missed filter, but it is bypassed by superusers and table owners unless forced, depends on the session setting being set correctly, and can hide performance problems. Use both, and test both."
      },
      {
        "question": "A large enterprise customer demands their data be physically separate. The product is pooled. What do you do?",
        "answer": "Check whether the requirement is contractual or just a preference. If it is real, offer a siloed tier: provision a dedicated database, register it in the tenant directory so the same code routes to it, migrate the tenant's data, and price it to cover the cost. This only works if the code already routes via a tenant context rather than hard-coding the pooled model."
      },
      {
        "question": "How do you run schema migrations with a database per tenant?",
        "answer": "Track the schema version per tenant, make migrations idempotent and backward compatible, and roll out in waves (internal tenant, small tenants, then the rest) with automatic halting on failures. Expect partial failure, so the application must tolerate tenants being on adjacent versions for a while."
      }
    ],
    "relatedTopics": [
      "attribute-based-access-control",
      "authentication-vs-authorization",
      "horizontal-and-vertical-scaling",
      "data-consistency"
    ],
    "keywords": [
      "multi-tenant",
      "tenant isolation",
      "row-level security",
      "tenant_id",
      "noisy neighbour",
      "saas",
      "pooled vs silo"
    ]
  },
  {
    "id": "service-discovery",
    "title": "Service discovery",
    "level": "intermediate",
    "description": "Phase 5 (Software architecture): how services find the current, healthy address of other services when instances start, stop and move.",
    "explanation": "**Service discovery** answers one question: 'where is the billing service right now?'. In a fixed setup you write an IP address in a config file. In a modern system instances are created and destroyed by autoscalers, deployments and crashes, so addresses change constantly and a hard-coded list goes stale within minutes. Discovery replaces the hard-coded address with a lookup by **name**.\n\nTerms used below: an **instance** is one running copy of a service. An **endpoint** is its address (host and port). A **registry** is a database of which instances of which services are alive. A **heartbeat** is a periodic 'I am still here' message. A **TTL** (time to live) is how long a registration stays valid without a heartbeat.\n\nThere are two halves to every design: **registration** (how instances get into the registry) and **lookup** (how callers get out of it).\n\n- **Self-registration**: the instance registers itself on startup and keeps heartbeating (Consul and Eureka style). Simple, but every service needs registry code.\n- **Third-party registration**: the platform watches instances and registers them for you (Kubernetes does this: it tracks pods that pass their readiness check). Services stay unaware.\n\nFor lookup there are two styles:\n\n- **Client-side discovery**: the caller asks the registry for the healthy instances and picks one itself (round robin, least loaded). Fewer network hops and smart balancing, but every client needs the logic and a cache of the registry.\n- **Server-side discovery**: the caller uses one stable name or virtual address, and a load balancer or platform proxy picks an instance. Clients stay dumb; the cost is an extra hop and a component that must itself be highly available.\n\n**DNS** is the oldest form of discovery and often good enough: a name resolves to one or many addresses. Its weakness is caching: clients and resolvers keep answers for the record's TTL, and some runtimes cache until restart, so a dead instance can keep receiving traffic. Kubernetes gives each Service a stable name and virtual IP, and the proxy layer updates the instance list behind it, which hides most of this.\n\n**Health checks** decide who is in the list. A **liveness** check asks 'is the process broken and in need of a restart?'. A **readiness** check asks 'can it serve traffic right now?'. Keep them separate: an instance that is warming a cache or draining before shutdown is alive but not ready, and should be removed from rotation without being killed. Never make a readiness check depend on a downstream dependency being up, or one database blip removes every instance at once.\n\n**What actually goes wrong in production**\n\n- **Stale entries**: an instance crashes, but the registry or a client cache still lists it, so a share of calls fail. Fix: short TTLs with heartbeats, passive removal on connection errors, and client-side retry on a different instance.\n- **Registry outage**: if every call needs the registry, a registry failure takes down everything. Clients should cache the last known good list and keep serving from it, and the registry itself must be clustered (Consul and etcd use consensus for this).\n- **Flapping**: a slow instance fails health checks, is removed, recovers, is added, fails again, churning the pool and spiking load on the others. Use hysteresis: several consecutive failures to remove, several successes to add back.\n- **Thundering herd on startup or deploy**: a new instance registers before it is warm and gets a full share of traffic. Register only after readiness passes and ramp traffic up gradually.\n- **Zombie instances**: the process is alive and heartbeating from a background thread while the request path is deadlocked. Make the health check exercise a real request path, not just a timer.\n- **Split brain**: a network partition lets two registry nodes disagree about who is alive. Choose a registry with consensus, and decide whether callers prefer availability (use stale data) or consistency (fail).",
    "analogy": "Service discovery is a company directory kept up to date by the front desk. Staff check in each morning and the desk crosses off anyone who has gone home or stopped answering. You ask for 'someone in billing', not for a specific desk number that changed last week.",
    "examples": [
      {
        "title": "A registry with heartbeats and TTL expiry (runnable, injected clock)",
        "code": "class Registry {\n  constructor(ttlMs, now) {\n    this.ttlMs = ttlMs;\n    this.now = now;\n    this.instances = new Map();\n  }\n  heartbeat(service, address) {\n    this.instances.set(service + \"@\" + address, { service, address, seenAt: this.now() });\n  }\n  healthy(service) {\n    const cutoff = this.now() - this.ttlMs;\n    return [...this.instances.values()]\n      .filter((entry) => entry.service === service && entry.seenAt > cutoff)\n      .map((entry) => entry.address)\n      .sort();\n  }\n}\nlet clock = 0;\nconst registry = new Registry(30, () => clock);\nlet turn = 0;\nconst pick = (service) => {\n  const live = registry.healthy(service);\n  if (live.length === 0) throw new Error(\"no healthy instance of \" + service);\n  return live[turn++ % live.length];\n};\nregistry.heartbeat(\"billing\", \"10.0.0.1:8080\");\nregistry.heartbeat(\"billing\", \"10.0.0.2:8080\");\nconsole.log([pick(\"billing\"), pick(\"billing\"), pick(\"billing\")]);\nclock = 20;\nregistry.heartbeat(\"billing\", \"10.0.0.1:8080\");\nclock = 40;\nconsole.log(\"after 10.0.0.2 stops heartbeating:\", registry.healthy(\"billing\"));\nclock = 100;\ntry {\n  pick(\"billing\");\n} catch (error) {\n  console.log(\"error:\", error.message);\n}",
        "explanation": "Registrations are only valid for ttlMs after the last heartbeat. A fake clock makes expiry deterministic. At time 40 the second instance has been silent too long and disappears from lookups; at time 100 nothing is left and the caller gets a clear error instead of a stale address.",
        "walkthrough": [
          {
            "code": "heartbeat(service, address) { this.instances.set(key, { service, address, seenAt: this.now() }); }",
            "explanation": "Registering and heartbeating are the same operation: record 'seen at this time'. A new instance simply sends its first heartbeat."
          },
          {
            "code": "const cutoff = this.now() - this.ttlMs;",
            "explanation": "An entry is healthy only if seen after the cutoff. Nothing needs to actively delete dead instances; they age out."
          },
          {
            "code": "pick = (service) => { const live = registry.healthy(service); ... live[turn++ % live.length] }",
            "explanation": "Client-side discovery: the caller fetches the live list and round-robins across it."
          },
          {
            "code": "clock = 40; registry.healthy(\"billing\")",
            "explanation": "Instance .2 last sent a heartbeat at time 0 and the TTL is 30, so it is dropped while .1 (heartbeat at 20) survives."
          },
          {
            "code": "if (live.length === 0) throw new Error(...)",
            "explanation": "When nobody is healthy, fail loudly with the service name instead of returning an old address."
          }
        ]
      },
      {
        "title": "Failover over a stale list, plus a circuit breaker (runnable)",
        "code": "const alive = new Map([[\"a:1\", true], [\"b:1\", true], [\"c:1\", true]]);\nconst registrySnapshot = [\"a:1\", \"b:1\", \"c:1\"];\nfunction call(address) {\n  if (!alive.get(address)) throw new Error(\"connection refused \" + address);\n  return \"ok from \" + address;\n}\nfunction callWithFailover(candidates, maxAttempts) {\n  const failed = [];\n  for (const address of candidates.slice(0, maxAttempts)) {\n    try {\n      return { result: call(address), failed };\n    } catch (error) {\n      failed.push(address);\n    }\n  }\n  throw new Error(\"all \" + failed.length + \" attempts failed: \" + failed.join(\", \"));\n}\nalive.set(\"a:1\", false);\nconsole.log(callWithFailover(registrySnapshot, 3));\nalive.set(\"b:1\", false);\nconsole.log(callWithFailover(registrySnapshot, 3));\nalive.set(\"c:1\", false);\ntry {\n  callWithFailover(registrySnapshot, 3);\n} catch (error) {\n  console.log(error.message);\n}\nclass CircuitBreaker {\n  constructor(limit) { this.limit = limit; this.failures = 0; }\n  run(fn) {\n    if (this.failures >= this.limit) throw new Error(\"circuit open, skipping call\");\n    try { const value = fn(); this.failures = 0; return value; }\n    catch (error) { this.failures++; throw error; }\n  }\n}\nconst breaker = new CircuitBreaker(2);\nfor (let i = 0; i < 4; i++) {\n  try { breaker.run(() => call(\"a:1\")); } catch (error) { console.log(i, error.message); }\n}",
        "explanation": "The caller holds a snapshot that still lists dead instances, which is what stale caches look like. callWithFailover tries the next candidate on a connection error, up to a cap, and reports which ones failed so they can be evicted. When all fail it gives one clear error. The circuit breaker stops hammering a known-bad target after two failures instead of waiting for the registry to catch up."
      },
      {
        "title": "Kubernetes Service with readiness probe (YAML, not runnable here)",
        "language": "yaml",
        "code": "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: billing\nspec:\n  replicas: 3\n  selector:\n    matchLabels: { app: billing }\n  template:\n    metadata:\n      labels: { app: billing }\n    spec:\n      containers:\n        - name: billing\n          image: registry.example.com/billing:1.4.2\n          ports:\n            - containerPort: 8080\n          readinessProbe:\n            httpGet: { path: /ready, port: 8080 }\n            periodSeconds: 5\n            failureThreshold: 3\n          livenessProbe:\n            httpGet: { path: /live, port: 8080 }\n            periodSeconds: 10\n            failureThreshold: 3\n---\napiVersion: v1\nkind: Service\nmetadata:\n  name: billing\nspec:\n  selector: { app: billing }\n  ports:\n    - port: 80\n      targetPort: 8080",
        "explanation": "Syntax-checked shape only; it needs a cluster. Other pods reach this service at the stable name billing (or billing.<namespace>.svc.cluster.local). The platform adds a pod to the Service only while its readiness probe passes, and removes it when the probe fails three times in a row, which is the hysteresis described above. The image name is a placeholder."
      }
    ],
    "howItWorks": "**Registration.** On startup an instance (or the platform on its behalf) tells the registry its service name, address, port and metadata such as version or zone. It must pass its readiness check first. It then heartbeats on an interval much shorter than the TTL, commonly a third or less, so one lost packet does not evict it. On graceful shutdown it **deregisters** first and then drains in-flight requests, so callers stop sending new work before the process exits.\n\n**Lookup.** A caller resolves the service name to a list of healthy endpoints. Client libraries cache the list and refresh it by polling or by a long-lived watch, so lookups stay off the hot path and survive a brief registry outage. The caller picks an endpoint (round robin, random, least connections, or zone-local first), and on failure retries a different one with a bounded attempt count.\n\n**Failure detection** has two sources: active (the registry or platform probes each instance, or expects heartbeats) and passive (callers notice connection errors and report or locally eject the endpoint). Combining both reacts faster than waiting for a TTL. The registry itself runs as a cluster using a consensus protocol so that it survives losing a node and does not hand out two conflicting views.",
    "diagram": "  Instance A  Instance B  Instance C\n     |  register + heartbeat (TTL)  |\n     v            v            v\n   +------------------------------------+\n   |  REGISTRY (clustered, consensus)   |\n   |  billing -> A:8080 B:8080 C:8080   |\n   +------------------------------------+\n        ^  health probe / heartbeat expiry removes dead ones\n        | lookup(\"billing\") + watch\n   +----------+   cached list   +----------+\n   |  Caller  | --------------> | pick one |\n   +----------+   retry other   +----------+\n        |\n        +-- or server-side: Caller -> [LB / proxy] -> instance",
    "whyItExists": "Autoscaling, rolling deploys, spot instances and crashes mean the set of running instances changes every few minutes. A static address list needs a human or a deploy to update, and it is wrong the moment an instance dies. Discovery turns 'which addresses exist' into data the system maintains itself.\n\nIt also decouples teams: the billing team can scale from 3 to 30 instances or move regions without telling every caller.",
    "whenToUse": "Use discovery whenever service instances are dynamic: containers, autoscaling groups, many services calling each other, or blue/green and canary deploys. On Kubernetes you already have it through Services and DNS, so use that before adding Consul or Eureka. Add a dedicated registry when you span platforms (VMs plus containers, several clusters or data centers) or need rich metadata and health-based routing.",
    "whenNotToUse": "Do not build a registry for a few long-lived services whose addresses rarely change; a config value, a load balancer in front, or plain DNS is cheaper and has fewer failure modes. Avoid client-side discovery in many languages if you cannot maintain a client library for each; server-side discovery (a proxy or load balancer) keeps clients thin. Do not add a service mesh just for discovery.",
    "commonMistakes": [
      "Hard-coding IPs or relying on long-lived DNS caches, so deployments leave callers talking to dead instances.",
      "Making the readiness check depend on downstream services, so one dependency outage marks every instance unready and turns a partial outage into a total one.",
      "Using one health endpoint for both liveness and readiness, so a warming or draining instance gets killed or still receives traffic.",
      "Setting heartbeat interval close to the TTL, so one delayed heartbeat evicts a healthy instance.",
      "Not deregistering on shutdown, leaving callers to discover the instance is gone through errors for a full TTL.",
      "No client-side cache or fallback, so a registry blip becomes a cluster-wide outage.",
      "Retrying without a cap or backoff, which turns a failing instance into a retry storm on the rest."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Understand: define registration, heartbeat, TTL, liveness and readiness. Classify each of these as client-side or server-side discovery: Kubernetes Service, Eureka with Ribbon, a cloud load balancer with a DNS name, Consul with a library. Explain one trade-off of each style."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement: extend the registry example with deregister-on-shutdown, a failure threshold (an instance is removed only after 3 consecutive failed checks) and a recovery threshold (added back after 2 passes). Show with a fake clock that a single failed check does not remove an instance."
      },
      {
        "difficulty": "Medium",
        "prompt": "Apply in a project: run two copies of a small HTTP service in docker compose behind a stable name, or two pods on a local cluster. Add /live and /ready endpoints, make /ready fail while a warmup delay runs, and show that no traffic reaches the instance until it is ready."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: kill an instance without deregistering, partition the registry from a client, and make /ready flap. Measure how many requests fail in each case and for how long, then tune TTL, retries, client caching and hysteresis until failures stay under a target you choose."
      },
      {
        "difficulty": "Hard",
        "prompt": "Document: write a runbook page titled 'A service cannot reach another service'. It must list the checks in order (name resolves, endpoints non-empty, readiness state, recent deploys, registry health), the commands for each on your platform, expected output, and when to escalate."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What problem does service discovery solve?",
        "answer": "Instances come and go, so addresses change constantly. Discovery lets callers look up the current healthy instances by service name instead of using hard-coded addresses, and keeps that data fresh through registration, heartbeats or health checks."
      },
      {
        "question": "Compare client-side and server-side discovery.",
        "answer": "In client-side discovery the caller queries the registry and picks an instance, which saves a hop and allows smart balancing but puts logic and caching in every client. In server-side discovery a proxy or load balancer does it behind a stable name, which keeps clients simple but adds a hop and a component that must be highly available."
      },
      {
        "question": "What is the difference between liveness and readiness?",
        "answer": "Liveness asks whether the process is healthy enough to keep running; failure means restart it. Readiness asks whether it can take traffic now; failure means remove it from rotation but leave it running. Warmup and draining are why they must differ."
      },
      {
        "question": "Calls to a service fail about one in three, and one instance is dead. What is likely happening and what do you do?",
        "answer": "The dead instance is still in a registry entry or client cache, so a third of calls land on it. Confirm the endpoint list, fix the immediate problem by removing it, then address the cause: shorter TTL or better probes, passive ejection on connection errors, and retry on another instance with a cap."
      },
      {
        "question": "What happens to callers if the registry goes down?",
        "answer": "It depends on design. Well-built clients cache the last known list and keep working, possibly with stale entries, so an outage is degraded rather than total. The registry should itself be a consensus-based cluster, and you should test the failure by taking it down."
      },
      {
        "question": "Why can DNS-based discovery be risky?",
        "answer": "Answers are cached by resolvers and sometimes by the runtime for the TTL or even until restart, so clients keep using removed instances. Short TTLs help but increase load, so many platforms put a stable virtual address or proxy in front and update the backends there instead."
      },
      {
        "question": "How should a service shut down so no requests fail during a deploy?",
        "answer": "First fail readiness or deregister so no new traffic arrives, wait a short period for propagation, finish in-flight requests within a deadline, then exit. Without that order, callers still hold the address and get connection errors during the rollout."
      },
      {
        "question": "Would you introduce Consul on a team that already uses Kubernetes?",
        "answer": "Probably not initially: Services, DNS and readiness probes already provide discovery, and a second registry adds operational cost. I would reconsider if workloads spanned clusters or non-Kubernetes platforms, or if we needed features Kubernetes lacks such as cross-datacenter health-aware routing."
      }
    ],
    "relatedTopics": [
      "load-balancing",
      "dns-resolution",
      "timeouts",
      "horizontal-and-vertical-scaling"
    ],
    "keywords": [
      "service discovery",
      "service registry",
      "health check",
      "heartbeat",
      "readiness probe",
      "client-side discovery",
      "consul",
      "kubernetes service"
    ]
  },
  {
    "id": "distributed-caching",
    "title": "Distributed caching",
    "level": "intermediate",
    "description": "Phase 5 (Software architecture): a shared in-memory cache such as Redis that many app servers use to avoid repeated slow work, and how it fails.",
    "explanation": "A **cache** keeps a copy of something expensive to compute or fetch (a database row, an API response, a rendered page) in something faster, so the next request skips the work. A **distributed cache** is a cache shared by many application servers over the network, typically an in-memory store such as Redis or Memcached. Compare it with a **local (in-process) cache**: that one is the fastest possible (no network) but each server holds its own copy, so copies drift apart and memory is duplicated across the fleet.\n\nTwo numbers describe a cache. The **hit rate** is the share of lookups answered from the cache. The **miss penalty** is what a miss costs: a database query, plus the cache write. A cache pays off when hit rate is high and misses are much slower than hits. It also **protects the database**: at a 95 percent hit rate the database sees 5 percent of the traffic, which is often the real reason to add a cache.\n\nThe standard pattern is **cache-aside** (lazy loading):\n\n1. Look the key up in the cache. On a hit, return it.\n2. On a miss, read from the database.\n3. Write the value into the cache with a **TTL** (time to live, an expiry), then return it.\n4. On a write, update the database and **invalidate** (delete) the cache entry so the next read reloads it.\n\nOther patterns trade simplicity for freshness: **read-through** (the cache layer loads on a miss for you), **write-through** (writes go to cache and database together, so reads are fresher but writes are slower) and **write-behind** (write to cache, flush to the database later: fast, but you can lose data if the cache dies). Cache-aside with a TTL is the right default.\n\n**Sharding the cache.** One node's memory and CPU are finite, so keys are spread across nodes. The naive way, `node = hash(key) % N`, remaps almost every key when N changes, so adding a node empties the cache and floods the database. **Consistent hashing** places nodes and keys on a ring and assigns each key to the next node clockwise; adding or removing one node only moves roughly 1/N of the keys. **Virtual nodes** (many ring positions per physical node) even out the load. Redis Cluster uses a related fixed set of hash slots instead of a ring.\n\n**Eviction** decides what to drop when memory is full: commonly LRU (least recently used) or LFU (least frequently used). Decide up front whether the cache may lose data at any time (it should: the database is the source of truth) and treat it as disposable.\n\n**What actually goes wrong in production**\n\n- **Cache stampede (thundering herd)**: a popular key expires, and hundreds of requests miss at the same instant and all hit the database. Fix: **single-flight** (one request recomputes while others wait for its result), add random jitter to TTLs so keys do not expire together, serve stale data while refreshing in the background, or pre-warm hot keys.\n- **Stale data**: you update the database but the cache still holds the old value until the TTL ends, or a race re-populates the cache with a value read before the write. Fix: delete on write rather than update, keep TTLs short enough for the business, and accept that cache-aside is only eventually consistent.\n- **Cache penetration**: requests for keys that do not exist (bots, bad ids) always miss and always reach the database. Fix: cache the 'not found' result briefly (negative caching), validate ids at the edge, or use a Bloom filter in front.\n- **Cache down or cold**: a restart or failover empties the cache and the database takes the full load. Fix: size the database for the cold case or limit it with rate limiting and load shedding, warm the cache gradually, and treat a cache outage as degraded service, not an error: fall back to the database with a timeout.\n- **Resharding storm**: changing node count with modulo hashing remaps most keys. Use consistent hashing or hash slots, and add nodes one at a time.\n- **Hot key**: one key (a celebrity profile, a feature flag) gets so much traffic that a single node saturates. Fix: replicate that key across nodes, add a short local in-process cache in front, or split the key.\n- **Cross-tenant or wrong-version keys**: a key without tenant or schema version returns the wrong data. Include tenant and a version in the key, and change the version on deploys that change the cached shape.",
    "analogy": "A cache is a sticky note on your monitor with a phone number you look up often, instead of walking to the filing cabinet each time. The risks: the number changes and your note is stale, the note falls off and everyone walks to the cabinet at once, or you copy a hundred numbers and run out of space.",
    "examples": [
      {
        "title": "Cache-aside with TTL and invalidation (runnable, fake clock)",
        "code": "class TtlCache {\n  constructor(ttlMs, now) {\n    Object.assign(this, { ttlMs, now, entries: new Map() });\n  }\n  get(key) {\n    const entry = this.entries.get(key);\n    if (entry && entry.expiresAt > this.now()) return entry.value;\n    this.entries.delete(key);\n    return undefined;\n  }\n  set(key, value) {\n    this.entries.set(key, { value, expiresAt: this.now() + this.ttlMs });\n  }\n  delete(key) {\n    this.entries.delete(key);\n  }\n}\nlet clock = 0;\nconst database = new Map([[\"user:1\", { name: \"Asha\" }]]);\nlet databaseReads = 0;\nconst cache = new TtlCache(60, () => clock);\nfunction getUser(id) {\n  const key = \"user:\" + id;\n  const cached = cache.get(key);\n  if (cached !== undefined) return cached;\n  databaseReads++;\n  const fresh = database.get(key) ?? null;\n  if (fresh !== null) cache.set(key, fresh);\n  return fresh;\n}\ngetUser(1);\ngetUser(1);\nconsole.log(\"reads after two gets:\", databaseReads);\ndatabase.set(\"user:1\", { name: \"Asha K\" });\nconsole.log(\"stale:\", getUser(1).name);\ncache.delete(\"user:1\");\nconsole.log(\"after invalidate:\", getUser(1).name);\nclock = 100;\ngetUser(1);\nconsole.log(\"reads after expiry:\", databaseReads);",
        "explanation": "The first two gets cost one database read. After a database change the cache still returns the old name (staleness is real), an explicit delete fixes it, and the TTL eventually refreshes anything nobody invalidated. A missing user is never cached by this code, so repeated lookups of a nonexistent id would keep hitting the database (the penetration problem); negative caching with a short TTL addresses that.",
        "walkthrough": [
          {
            "code": "const cached = cache.get(key); if (cached !== undefined) return cached;",
            "explanation": "Always check the cache first. undefined means miss, so null and other values can be cached as real answers."
          },
          {
            "code": "databaseReads++; const fresh = database.get(key) ?? null;",
            "explanation": "On a miss, pay the slow read. The counter lets the demo prove how many times the database was touched."
          },
          {
            "code": "if (fresh !== null) cache.set(key, fresh);",
            "explanation": "Store the result with a TTL so the next request is a hit and the entry cannot live forever."
          },
          {
            "code": "database.set(\"user:1\", ...); getUser(1).name",
            "explanation": "The database changed but the cache was not told, so the old value is returned until TTL or invalidation: the staleness trade-off."
          },
          {
            "code": "cache.delete(\"user:1\");",
            "explanation": "Delete on write is the usual invalidation: the next read reloads fresh data instead of trusting an update race."
          }
        ]
      },
      {
        "title": "Cache stampede and single-flight (runnable)",
        "code": "const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));\n\nfunction makeLoader() {\n  const state = { databaseCalls: 0 };\n  const load = async (key) => {\n    state.databaseCalls++;\n    await sleep(20);\n    return \"value-of-\" + key;\n  };\n  return { state, load };\n}\n\nasync function withoutProtection(load, key, requests) {\n  return Promise.all(Array.from({ length: requests }, () => load(key)));\n}\n\nfunction singleFlight(load) {\n  const inFlight = new Map();\n  return (key) => {\n    if (!inFlight.has(key)) {\n      const promise = load(key).finally(() => inFlight.delete(key));\n      inFlight.set(key, promise);\n    }\n    return inFlight.get(key);\n  };\n}\n\nasync function main() {\n  const plain = makeLoader();\n  await withoutProtection(plain.load, \"hot-key\", 200);\n  console.log(\"200 misses, no protection -> database calls:\", plain.state.databaseCalls);\n\n  const guarded = makeLoader();\n  const load = singleFlight(guarded.load);\n  const results = await Promise.all(Array.from({ length: 200 }, () => load(\"hot-key\")));\n  console.log(\"200 misses, single-flight -> database calls:\", guarded.state.databaseCalls);\n  console.log(\"all callers got the value:\", results.every((value) => value === \"value-of-hot-key\"));\n}\nmain();",
        "explanation": "200 requests miss the same key at the same moment. Without protection each one calls the database, 200 calls for one value. With single-flight, the first request starts the load and stores its promise; the other 199 await the same promise, so the database is called once and every caller gets the value. The entry is removed when the load settles, including on failure, so a failed load can be retried."
      },
      {
        "title": "Consistent hashing with virtual nodes (runnable)",
        "code": "function hash(text) {\n  let h = 2166136261;\n  for (let i = 0; i < text.length; i++) {\n    h ^= text.charCodeAt(i);\n    h = Math.imul(h, 16777619) >>> 0;\n  }\n  h ^= h >>> 15;\n  h = Math.imul(h, 2246822507) >>> 0;\n  h ^= h >>> 13;\n  return h >>> 0;\n}\nclass Ring {\n  constructor(virtualNodes) {\n    this.virtualNodes = virtualNodes;\n    this.points = [];\n  }\n  add(node) {\n    for (let i = 0; i < this.virtualNodes; i++) this.points.push({ at: hash(node + \"#\" + i), node });\n    this.points.sort((a, b) => a.at - b.at);\n  }\n  lookup(key) {\n    const at = hash(key);\n    const point = this.points.find((candidate) => candidate.at >= at) ?? this.points[0];\n    return point.node;\n  }\n}\nconst keys = Array.from({ length: 10000 }, (_, i) => \"key-\" + i);\nconst ring = new Ring(100);\n[\"cache-a\", \"cache-b\", \"cache-c\"].forEach((node) => ring.add(node));\nconst before = new Map(keys.map((key) => [key, ring.lookup(key)]));\nconst load = {};\nfor (const node of before.values()) load[node] = (load[node] ?? 0) + 1;\nconsole.log(\"load per node:\", load);\nring.add(\"cache-d\");\nconst moved = keys.filter((key) => ring.lookup(key) !== before.get(key)).length;\nconsole.log(\"moved after adding a 4th node:\", (moved / keys.length * 100).toFixed(1) + \"%\");\nconst modulo = (key, n) => hash(key) % n;\nconst movedModulo = keys.filter((key) => modulo(key, 3) !== modulo(key, 4)).length;\nconsole.log(\"moved with hash % N:\", (movedModulo / keys.length * 100).toFixed(1) + \"%\");",
        "explanation": "Ten thousand keys are spread over three cache nodes using 100 virtual points each, which gives a roughly even load. Adding a fourth node moves about a quarter of the keys (close to the ideal 1/4), while hash modulo N moves about three quarters, meaning most of the cache goes cold and the database absorbs the misses. The hash is a simple non-cryptographic one for demonstration only."
      }
    ],
    "howItWorks": "**Request path.** The app computes a **cache key** (include everything that changes the answer: tenant, id, version, locale), asks the cache client which node owns it (hash ring or hash slot), and sends a GET. A hit returns in well under a millisecond on a good network; a miss goes to the database and then SET with a TTL. Every cache call must have a short timeout, and a timeout is treated as a miss, not as an error that fails the request.\n\n**Placement.** The client library holds the node list and ring, and sends each key to its owner. When a node is added, only the keys that now map to it move; those become misses on the new node and are reloaded on demand. Replicas of each shard provide failover, but replication is usually asynchronous, so a failover can lose the latest writes. That is acceptable only because the cache is not the source of truth.\n\n**Protection layers.** Combine several: TTL with jitter, single-flight per key within each process, optionally a tiny local cache for hot keys, negative caching for missing ids, and rate limits or load shedding in front of the database so a cold cache cannot take it down. Monitor hit rate, evictions, latency, memory and per-key hot spots. A falling hit rate after a deploy usually means a key format changed.",
    "diagram": "   App servers (stateless)\n   +------+ +------+ +------+\n   | app1 | | app2 | | app3 |\n   +--+---+ +--+---+ +--+---+\n      |  key -> owner node (consistent hash)\n      v        v        v\n   +--------+ +--------+ +--------+     ring: each node has many\n   | cache  | | cache  | | cache  |     virtual points; key goes to\n   | node A | | node B | | node C |     next point clockwise\n   +--------+ +--------+ +--------+\n      | miss (rare, protected by single-flight + TTL jitter)\n      v\n   +----------------------+\n   |  database (truth)    |\n   +----------------------+\n   write: update DB, then DELETE key -> next read reloads",
    "whyItExists": "Databases are expensive per query and hard to scale for reads. Most traffic repeats: the same product pages, user profiles and permission checks. A cache absorbs repeat reads cheaply and cuts latency from milliseconds to sub-millisecond.\n\nA shared cache exists because local caches give each server a different view and waste memory. A single shared layer gives one consistent set of entries, one place to invalidate, and one pool of memory sized for the whole fleet.",
    "whenToUse": "Use a distributed cache when reads far outnumber writes, the same data is requested repeatedly, the source is slow or costly (database query, third-party API, large computation), and some staleness is acceptable. Typical fits: session data, user profiles, configuration, permission lookups, rate limit counters, rendered fragments, and expensive AI or report results keyed by input.\n\nPick a local in-process cache instead when the data is tiny, hot, and staleness of a few seconds is fine; combine both (local in front of distributed) for very hot keys.",
    "whenNotToUse": "Do not cache data that must be exactly current such as account balances at the point of payment, or data that is rarely read twice. Do not add a cache to hide a missing database index or a bad query; fix that first. Skip it when load is small enough that the database copes, since a cache adds invalidation bugs, another system to run, and a cold-start risk. Do not use it as a primary store: it can evict or lose any entry at any time.",
    "commonMistakes": [
      "Treating the cache as a source of truth, so a restart or eviction loses data that exists nowhere else.",
      "Updating the cached value on write instead of deleting it, which loses races between concurrent writers and readers and leaves stale entries.",
      "Giving every key the same TTL with no jitter, so a batch loaded together expires together and stampedes the database.",
      "Using hash(key) % N for sharding, so adding or removing a node invalidates most of the cache.",
      "No timeout on cache calls, so a slow cache node makes every request slow instead of falling back to the database.",
      "Keys that omit tenant, locale or schema version, which returns another customer's or an old-format value.",
      "Caching errors or empty results with the same long TTL as good data, so a brief outage becomes a long one."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Understand: draw the cache-aside read and write paths. Then classify four cases as read-through, write-through, write-behind or cache-aside, and state for each what happens if the cache node dies mid-operation."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement: add jitter to the TTLs in the cache-aside example (plus or minus 20 percent), add negative caching with a 5 second TTL for missing ids, and count database reads for 1,000 random lookups over a fixed key set with and without negative caching."
      },
      {
        "difficulty": "Medium",
        "prompt": "Apply in a project: put Redis in front of a small product-catalog API using docker. Cache product pages by key product:v1:id with a TTL, delete the key on update, expose hit and miss counters on a metrics endpoint, and show the hit rate under a repeated-request load script."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: flush the cache while a load test runs (cold start), expire one hot key under 500 concurrent requests, request a million nonexistent ids, and stop the cache entirely. For each, record database load and error rate, then add single-flight, negative caching, rate limits and a fallback with timeouts until the database stays healthy."
      },
      {
        "difficulty": "Hard",
        "prompt": "Document: write a one-page caching decision record for one feature. It must list what is cached and the key format, TTL and why, invalidation rules, expected hit rate, behaviour when the cache is down or cold, the metrics and alerts you will watch, and how to purge a bad entry safely in production."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Explain cache-aside and when staleness occurs.",
        "answer": "The app checks the cache, on a miss loads from the database and stores the value with a TTL; on writes it updates the database and deletes the cache key. Staleness appears between a database change and invalidation or expiry, and in races where a reader repopulates the cache with an old value, so cache-aside is eventually consistent."
      },
      {
        "question": "What is a cache stampede and how do you prevent it?",
        "answer": "Many concurrent requests miss the same key, usually right after it expires, and all hit the database at once. Use single-flight so one request loads and the rest wait, add TTL jitter, serve stale-while-revalidate, or refresh hot keys proactively before they expire."
      },
      {
        "question": "Why is hash(key) % N a bad way to shard a cache?",
        "answer": "When N changes, almost every key maps to a different node, so the cache goes effectively cold and the database receives a surge of misses. Consistent hashing or fixed hash slots move only about 1/N of keys when a node is added or removed."
      },
      {
        "question": "Your Redis node restarted and the database is now overloaded. What do you do?",
        "answer": "Shed load first with rate limits or by serving degraded responses, and let the cache warm gradually rather than letting everything miss at once. Afterwards address the cause: single-flight, pre-warming hot keys, replicas for failover, and capacity planning that includes the cold-cache case."
      },
      {
        "question": "Delete on write or update the cache on write?",
        "answer": "Delete is usually safer: the next read reloads from the source of truth. Updating requires you to compute the exact cached shape on every write and can lose a race between two writers, leaving the older value in the cache. Update-on-write can be fine for simple, single-writer data."
      },
      {
        "question": "How do you decide the TTL?",
        "answer": "Start from how stale the business can tolerate, not from convenience: seconds for inventory, minutes for profiles, hours for static reference data. Add jitter, shorten it for expensive-to-be-wrong data, and use explicit invalidation for anything that must change immediately. Measure hit rate to see if the TTL is too short to be useful."
      },
      {
        "question": "A single key accounts for most cache traffic and one node is at 100 percent CPU. What are the options?",
        "answer": "It is a hot key. Put a short-lived local in-process cache in front so most reads never reach Redis, or replicate the key under several suffixed names and pick one at random, or restructure the data. Also check whether the load could be reduced at the source, such as by serving the value from a CDN."
      },
      {
        "question": "When would you not use a cache?",
        "answer": "When the data must be exactly current, when reads are not repeated, when load is small, or when the real problem is a missing index or inefficient query. A cache hides a slow query rather than fixing it, and adds invalidation complexity and another failure mode."
      }
    ],
    "relatedTopics": [
      "caching-strategies",
      "redis-fundamentals",
      "data-consistency",
      "eventual-consistency",
      "load-balancing"
    ],
    "keywords": [
      "cache-aside",
      "redis",
      "cache stampede",
      "consistent hashing",
      "ttl",
      "invalidation",
      "single-flight",
      "hot key"
    ]
  },
  {
    "id": "data-consistency",
    "title": "Data consistency",
    "level": "intermediate",
    "description": "Phase 5 (Software architecture): how up to date and in agreement your data is across copies, the levels of guarantee, and what each costs.",
    "explanation": "As soon as the same data lives in more than one place (a primary and its read replicas, several nodes of a database, a cache and a database, two services), those copies can disagree. **Data consistency** describes what a reader is promised about what it will see. Different promises have very different costs in latency and availability, so choosing a level is a design decision, not a default.\n\nWhy copies exist: **replication** keeps several copies of data for durability (survive a machine loss), availability (keep serving if one node is down) and read scale (spread reads over more machines). The moment a write must reach several machines over a network, you must decide how many must confirm it before you say 'done', and what readers may see in between.\n\nThe common levels, from strongest to weakest:\n\n- **Strong (linearizable) consistency**: once a write completes, every later read, from anywhere, sees it. The system behaves as if there were one copy. It needs coordination between nodes, so writes are slower and the system may refuse requests during a partition.\n- **Read-your-writes**: after you write, your own later reads see it, even if other users still see older data. Often enough for user-facing apps.\n- **Monotonic reads**: you never see data go backwards in time (a newer value, then an older one).\n- **Eventual consistency**: if writes stop, all copies converge. In between, reads can return stale data and two copies can disagree. Fast and highly available.\n\n**The CAP trade-off** is the reasoning tool. When a network **partition** (nodes cannot talk to each other) happens, a replicated system must choose: stay **consistent** and reject some requests, or stay **available** and risk answering with stale or conflicting data. It is about behaviour during partitions, not a menu of two permanent picks. The related **PACELC** view adds that even with no partition, you trade latency against consistency, since waiting for more replicas is slower.\n\n**Quorums** let you tune that trade-off. With **N** replicas of each item, a write waits for **W** acknowledgements and a read asks **R** replicas. If **W + R > N**, every read set overlaps every write set in at least one replica, so a read always touches a replica with the latest write (the reader picks the highest version). If W + R is less than or equal to N, a read can miss the latest write entirely. Typical choices for N=3: W=2, R=2 (balanced), W=3, R=1 (fast reads, writes need all nodes), W=1, R=1 (fast but stale reads). Quorums alone do not give full linearizability; they are a building block, and details like retries, sloppy quorums and clock handling vary by database.\n\n**Concurrent writes** need a rule. Options: last-write-wins (simple, but silently drops one update and depends on clocks), version numbers with **optimistic concurrency** (reject a write if the row changed since you read it), merging with CRDTs or application logic, or serializing all writes for a key through one leader. Single-database transactions give ACID guarantees; across services you cannot get one transaction, so you use patterns like sagas and the outbox, covered in the related topics.\n\n**What actually goes wrong in production**\n\n- **Stale read after write**: a user saves their profile, the next page loads from a lagging replica, and it shows the old data, so they save again or file a bug. Fix: read-your-writes by sending the user's reads to the primary for a short time after a write, or by passing a version or token and only using a replica that has caught up.\n- **Lost update**: two admins edit the same record; the second save overwrites the first without either knowing. Fix: optimistic concurrency with a version column (update where version matches, otherwise return a conflict) or a conditional write.\n- **Replica lag spike**: a bulk job makes replicas minutes behind, and dashboards or authorization checks read old data. Fix: monitor lag, route sensitive reads (permissions, balances) to the primary, and shed or pause the heavy job.\n- **Split brain**: after a partition, two nodes both accept writes as leader and the data diverges. Fix: consensus-based leader election (Raft, Paxos families) with fencing, or a database that refuses writes without a quorum.\n- **Cache and database disagreement**: the cache serves a value the database has already changed. Fix: invalidate on write, short TTLs, and never use the cache as the authority.\n- **Double effects across services**: a message is delivered twice or a step half-fails, so an order is charged but not recorded. Fix: idempotency keys, the outbox pattern, and compensations; accept eventual consistency and design the user experience for it.",
    "analogy": "Several branches of a bank keep their own copy of the ledger. Strong consistency is calling head office before every withdrawal: always right, slow, and impossible if the phone line is down. Eventual consistency is each branch serving customers from its own book and reconciling overnight: fast and always open, but you can briefly spend the same money twice.",
    "examples": [
      {
        "title": "Quorum reads and writes: W + R > N (runnable simulation)",
        "code": "class Cluster {\n  constructor(n) {\n    this.replicas = Array.from({ length: n }, () => ({ version: 0, value: null, up: true }));\n    this.version = 0;\n  }\n  write(value, w) {\n    const version = ++this.version;\n    let acks = 0;\n    for (const replica of this.replicas) {\n      if (!replica.up || acks === w) continue;\n      replica.version = version;\n      replica.value = value;\n      acks++;\n    }\n    if (acks < w) throw new Error(\"write failed: only \" + acks + \" of \" + w + \" acks\");\n    return version;\n  }\n  read(r) {\n    const live = this.replicas.filter((replica) => replica.up).slice(-r);\n    if (live.length < r) throw new Error(\"read failed: only \" + live.length + \" of \" + r + \" replicas\");\n    return live.reduce((best, replica) => (replica.version > best.version ? replica : best)).value;\n  }\n}\nfunction demo(w, r) {\n  const cluster = new Cluster(3);\n  cluster.write(\"v1\", 3);\n  cluster.write(\"v2\", w);\n  return \"N=3 W=\" + w + \" R=\" + r + \" (W+R\" + (w + r > 3 ? \">\" : \"<=\") + \"N) read -> \" + cluster.read(r);\n}\n[[2, 2], [1, 1], [3, 1]].forEach(([w, r]) => console.log(demo(w, r)));\nconst cluster = new Cluster(3);\ncluster.write(\"v1\", 3);\ncluster.replicas[0].up = false;\ncluster.replicas[1].up = false;\ntry {\n  cluster.write(\"v2\", 2);\n} catch (error) {\n  console.log(error.message);\n}",
        "explanation": "Three replicas hold a value at version 1. A write of v2 reaches only W replicas. With W=2 and R=2 the read set always overlaps the write set, so it returns v2. With W=1 and R=1 the read can land on a replica that never saw v2 and returns stale v1. With W=3 even R=1 is safe. The last case shows the cost of strength: with two replicas down a W=2 write is refused, trading availability for consistency. The simulation is simplified (no repair, deterministic replica choice) to show the overlap rule.",
        "walkthrough": [
          {
            "code": "constructor(n) { this.replicas = Array.from({ length: n }, ...) }",
            "explanation": "N replicas, each with its own version and value, are the independent copies."
          },
          {
            "code": "write(value, w) { ... if (acks < w) throw ... }",
            "explanation": "A write goes to live replicas and succeeds only once W of them have it; otherwise it fails rather than pretend."
          },
          {
            "code": "read(r) { ... slice(-r) ... highest version }",
            "explanation": "A read asks R replicas and trusts the one with the highest version number."
          },
          {
            "code": "demo(2, 2) -> v2, demo(1, 1) -> v1",
            "explanation": "When W + R > N the sets must overlap, so v2 is seen. At 1 + 1 they do not, so the read returns stale v1."
          },
          {
            "code": "cluster.replicas[0].up = false; ... cluster.write(\"v2\", 2)",
            "explanation": "With too few live replicas the write is refused, which is availability traded for consistency."
          }
        ]
      },
      {
        "title": "Stale read after write, and read-your-writes (runnable)",
        "code": "class Store {\n  constructor() {\n    this.primary = new Map();\n    this.replica = new Map();\n    this.pending = [];\n    this.version = 0;\n  }\n  write(key, value) {\n    const version = ++this.version;\n    this.primary.set(key, { value, version });\n    this.pending.push({ key, value, version });\n    return version;\n  }\n  replicate() {\n    for (const change of this.pending) this.replica.set(change.key, { value: change.value, version: change.version });\n    this.pending = [];\n  }\n  read(key, minVersion = 0) {\n    const fromReplica = this.replica.get(key);\n    if (fromReplica && fromReplica.version >= minVersion) return { ...fromReplica, from: \"replica\" };\n    return { ...this.primary.get(key), from: \"primary\" };\n  }\n}\n\nconst store = new Store();\nstore.write(\"profile\", \"old bio\");\nstore.replicate();\n\nconst lastWrite = store.write(\"profile\", \"new bio\");\nconsole.log(\"naive read      :\", store.read(\"profile\"));\nconsole.log(\"read-your-writes:\", store.read(\"profile\", lastWrite));\nstore.replicate();\nconsole.log(\"after replication:\", store.read(\"profile\", lastWrite));",
        "explanation": "Writes go to the primary and reach the replica later (replicate()). The naive read hits the replica and returns the old bio, the exact bug users report as 'my change did not save'. Passing the version returned by the write as minVersion makes the read fall back to the primary unless the replica has caught up. Once replication runs, the replica serves the new data again, so you only pay the primary cost for a short window."
      },
      {
        "title": "Lost update prevented with optimistic concurrency (SQL, not runnable here)",
        "language": "sql",
        "code": "CREATE TABLE documents (\n  id       bigint PRIMARY KEY,\n  body     text    NOT NULL,\n  version  integer NOT NULL DEFAULT 1\n);\n\nSELECT body, version FROM documents WHERE id = 7;\n\nUPDATE documents\n   SET body = 'edited text', version = version + 1\n WHERE id = 7 AND version = 3;",
        "explanation": "Syntax only; it needs a live database. The editor reads the row and remembers version 3. The UPDATE succeeds only if the row is still at version 3. If someone else saved first, version is now 4, zero rows are updated, and the application returns a conflict so the user can reload and merge instead of silently overwriting the other change. Check the affected-row count in application code."
      }
    ],
    "howItWorks": "**Replication paths.** In leader-follower (primary-replica) setups, writes go to one leader that streams its log to followers. **Synchronous** replication waits for followers before acknowledging, so no acknowledged write is lost but latency rises and a slow follower can stall writes. **Asynchronous** replication acknowledges immediately and lags behind, which is fast but can lose recent writes on failover and creates stale reads. Many systems use semi-synchronous (wait for one or a quorum). Leaderless systems (Dynamo style) send writes to several replicas and use quorums, read repair and anti-entropy to converge.\n\n**Reading consistently** is a choice per request. You can read from the leader (latest), from a replica (maybe stale), or ask for a quorum. Mature systems let you pick per query, so permission checks and balances read strongly while feeds and dashboards read from replicas. Track a **version** or log position from each write and require reads to be at least that new to get read-your-writes and monotonic reads.\n\n**Coordination costs.** Strong consistency across nodes needs rounds of messages (consensus, two-phase commit), so cross-region strong writes cost at least a wide-area round trip. That is why globally distributed systems often relax consistency or confine strong writes to one region. Across microservices there is no shared transaction, so state changes propagate by events and each service is eventually consistent with the others.",
    "diagram": "   WRITE v2 (W=2 of N=3)         READ (R=2 of N=3)\n   client                         client\n     |                              |\n     +--> R1: v2  ack               +--> R2: v2   <- overlap\n     +--> R2: v2  ack               +--> R3: v1\n     |    R3: v1  (lagging)         pick highest version -> v2\n     done after 2 acks\n   W + R = 4 > N = 3  -> sets always overlap\n\n   W=1, R=1:  write hits R1, read hits R3 -> stale v1\n   Async replica:  primary v2 ... replica still v1 for a while\n   Fix for users:  read-your-writes (read primary until replica >= v)",
    "whyItExists": "A single machine can be fully consistent but fails together, holds limited data, and sits far from some users. Replicas fix those, and physics (network delay, partitions) means copies cannot always agree instantly. Consistency levels are the vocabulary for how much disagreement a system allows and who pays for avoiding it.\n\nWithout that vocabulary, teams discover the trade-off in production: a stale read in a checkout, a lost edit, or a database that goes read-only during a network blip.",
    "whenToUse": "Choose strong consistency for money movement, inventory that must not oversell, unique constraints, permissions and anything where a stale read causes real harm. Choose read-your-writes for user-facing flows where the author must see their own change. Choose eventual consistency for feeds, counters, search indexes, analytics, caches and cross-service data where a delay of seconds is acceptable and availability or latency matters more.\n\nDecide per data type, not per system: one product often uses all of these levels.",
    "whenNotToUse": "Do not demand strong consistency everywhere: it raises latency, lowers availability and complicates multi-region deployments, and most reads do not need it. Do not rely on eventual consistency for invariants such as 'balance never negative' or 'username unique' unless you add a mechanism (a conditional write, a single owner for that data, or a reservation step). Do not hide inconsistency from the user when it is visible; design the UI for pending states.",
    "commonMistakes": [
      "Assuming a replica read reflects a write that just succeeded on the primary, causing 'I saved it but it is not there' bugs.",
      "Using last-write-wins for data where both updates matter, silently discarding one user's change.",
      "Reading a value, deciding in application code, then writing back without a version check or transaction, which is a lost-update race.",
      "Treating the CAP theorem as 'pick two of three' permanently, instead of a choice about behaviour during a partition.",
      "Sending permission or balance checks to lagging replicas, so a revoked user keeps access for the length of the lag.",
      "Not monitoring replication lag, so nobody notices replicas are minutes behind until customers do.",
      "Promising strong consistency across services with ad hoc calls instead of using sagas, the outbox pattern or idempotent retries."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Understand: explain strong, read-your-writes, monotonic and eventual consistency with one real example for each. Then, for N=5, list the (W, R) pairs that guarantee overlap and say which pair you would choose for a read-heavy product catalog and which for a payment ledger."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement: extend the quorum simulation with read repair (after a read, push the highest version back to any replica read that was behind) and show that a later R=1 read from the repaired replica returns the new value. Add a counter of stale reads out of 1,000 random reads for W=1,R=1 versus W=2,R=2."
      },
      {
        "difficulty": "Medium",
        "prompt": "Apply in a project: build a small notes app with a Postgres primary and a read replica (docker compose). Add a version column and optimistic concurrency for edits, return HTTP 409 on conflict, and implement read-your-writes by reading from the primary for 5 seconds after a user's write."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: add artificial replication lag, then have two clients edit the same note simultaneously, partition the replica from the primary, and read permissions from the replica right after revoking access. For each, record the wrong behaviour users would see, then fix it and write a test that fails without the fix."
      },
      {
        "difficulty": "Hard",
        "prompt": "Document: write a one-page consistency decision record for a system you know. It must list each data type with its required consistency level and why, the read and write paths used, the worst acceptable staleness in seconds, how conflicts are detected and resolved, the replication-lag alert threshold, and what users see during a partition."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between strong and eventual consistency?",
        "answer": "With strong consistency, once a write completes every subsequent read sees it, as if there were one copy, at the cost of coordination, latency and availability during partitions. With eventual consistency, replicas converge if writes stop, but reads can be stale in the meantime, which gives higher availability and speed."
      },
      {
        "question": "Explain the CAP theorem accurately.",
        "answer": "When a network partition occurs, a distributed system cannot both stay fully consistent and answer every request; it must refuse some requests (favour consistency) or answer possibly stale or conflicting data (favour availability). Partitions are unavoidable, so it is really a choice about behaviour during failure. PACELC adds the latency versus consistency trade-off that exists even without partitions."
      },
      {
        "question": "What does W + R > N guarantee, and what does it not?",
        "answer": "It guarantees that any read quorum overlaps any write quorum in at least one replica, so a read can find the latest acknowledged write if it picks the highest version. It does not by itself give linearizability: concurrent writes, failed writes that reached some replicas, sloppy quorums and clock handling still need care, and details vary by database."
      },
      {
        "question": "A user updates their email and the next page shows the old one. How do you fix it?",
        "answer": "It is a stale replica read. Give that user read-your-writes: route their reads to the primary for a short window after a write, or carry the write's version or log position and require the replica to have reached it. I would also monitor replica lag, since a spike makes this worse."
      },
      {
        "question": "Two people edit the same document at once. How do you avoid lost updates?",
        "answer": "Use optimistic concurrency: each row has a version and updates apply only where the version still matches, otherwise the app returns a conflict for the user to resolve. For truly collaborative text, use operational transform or CRDTs. Last-write-wins is acceptable only if dropping one edit is fine."
      },
      {
        "question": "How would you keep data consistent between two microservices?",
        "answer": "There is no shared transaction, so accept eventual consistency and make it safe: write the change and an event atomically with the outbox pattern, deliver events at least once, make consumers idempotent, and use sagas with compensating actions for multi-step processes. Show pending states in the UI and monitor for stuck workflows."
      },
      {
        "question": "Synchronous or asynchronous replication for a payments database?",
        "answer": "Synchronous (or at least semi-synchronous to a replica in another zone), because losing an acknowledged payment on failover is unacceptable and the added write latency is tolerable. I would still read permissions and balances from the primary and measure the latency cost, accepting reduced availability if the replica is unreachable."
      },
      {
        "question": "A leader and a follower both accept writes after a network partition. What is that and how is it prevented?",
        "answer": "It is split brain: the data diverges and merging is hard or impossible. Prevent it with consensus-based leader election that requires a majority, fencing tokens so an old leader's writes are rejected, and by refusing writes on the minority side of a partition."
      }
    ],
    "relatedTopics": [
      "eventual-consistency",
      "distributed-transactions",
      "distributed-caching",
      "saga-pattern"
    ],
    "keywords": [
      "consistency",
      "quorum",
      "cap theorem",
      "replication lag",
      "read-your-writes",
      "optimistic concurrency",
      "eventual consistency",
      "linearizability"
    ]
  },
  {
    "id": "architecture-decision-records",
    "title": "Architecture decision records",
    "level": "beginner",
    "description": "Phase 5 (Software architecture): short, dated, immutable documents that record why an important technical choice was made, what was rejected, and when to revisit it.",
    "explanation": "An **architecture decision record (ADR)** is a short document, usually one page of markdown, that captures **one** significant technical decision: the situation that forced it, the choice made, the options rejected and what the choice costs. It lives in the repository next to the code, one file per decision, numbered in order (`0007-use-postgres-full-text-search.md`).\n\nWhy bother? Code shows **what** the system does. It almost never shows **why**. Six months later someone asks \"why on earth are we not using Elasticsearch?\" and the people who knew have moved on. For a forward deployed engineer (FDE) this is sharper: you are embedded with a customer for a while, then you hand the system over. The ADR log is the part of the handover that explains your reasoning to people who were not in the room, including the customer engineer who will own the system next year.\n\n**What counts as architecturally significant?** A decision is worth an ADR when it is hard or expensive to reverse, affects more than one team or component, or has real trade-offs that reasonable people would argue about. Examples: the datastore, sync versus queue integration, build versus buy, how secrets are stored, which auth provider. A choice of variable naming or a linter rule is not. A good test: \"Would a new engineer ask why we did this, and would a wrong guess cost us?\"\n\n**The standard shape** (popularised by Michael Nygard) is deliberately small:\n\n- **Title**: a short noun phrase naming the decision, with a number.\n- **Status**: `Proposed`, `Accepted`, `Deprecated` or `Superseded by NNNN`.\n- **Context**: the forces at play: constraints, requirements, team skills, deadlines. Neutral facts, not advocacy.\n- **Decision**: one or two sentences, in active voice: \"We will use...\".\n- **Consequences**: what becomes easier **and** what becomes harder, including follow-up work and the trigger for revisiting.\n- **Alternatives considered**: the options you rejected and why. This is the section that saves the most arguments later.\n\n**ADRs are immutable history.** You do not edit an old ADR to match what the system does today. If the decision changes, you write a **new** ADR that says \"Supersedes 0007\" and you flip the old one's status to `Superseded by 0012`. The log then reads like a ledger: you can see every turn the architecture took and why. The only edits to an accepted ADR are status changes and fixing typos.\n\n**Lightweight beats thorough.** The failure of most ADR efforts is not bad ADRs but no ADRs, because the template felt like a design document. Aim for 15 minutes and under a page. For bigger proposals (many options, many stakeholders) write a design doc first, then distil the result into an ADR. The ADR is the **decision**, the design doc is the **discussion**.\n\n**Review ADRs like code.** Open a pull request with the ADR status `Proposed`. The discussion happens in the PR, the merge flips it to `Accepted`. That gives you a timestamped record of who agreed, and it lets the customer's engineers push back before code exists, which is the cheapest moment to be wrong.\n\n**What actually goes wrong in production**\n\n- **Nobody writes them after the first week.** The log has three entries from the kickoff and then silence. Fix: make it part of the definition of done for any change that touches the shape of the system, add a line to the PR template (\"Does this need an ADR?\") and write them yourself first so it becomes normal.\n- **The ADR is written after the fact and justifies a done deal.** It lists a strawman alternative and reads like a sales pitch. Fix: write it while the decision is still open, record the real runner-up honestly and include the costs of the choice you made.\n- **Stale ADRs mislead.** The system moved on, the ADR still says Accepted, and a new hire follows it. Fix: supersede, never silently abandon; run a quarterly skim, and put a **revisit trigger** (a measurable condition) in the Consequences.\n- **Nobody can find them.** They live in a wiki nobody opens. Fix: keep them in the repo under `docs/adr/` with an index and link them from the README and from code comments at the spot where the decision bites.\n- **The record hides a disagreement.** One person decided, others silently disagreed and routed around it. Fix: record dissent in the ADR (\"Sam preferred X because...\") and name a decider; a recorded disagreement is cheaper than a silent one.",
    "analogy": "A ship's logbook. The crew at sea does not need the log to steer, but when the ship reaches a new port, the next captain reads it to learn why the course changed after the storm. You never tear out an old page; you add a new entry that says \"changed course, see above\".",
    "examples": [
      {
        "title": "A complete, small ADR (a document, not a program: nothing to run)",
        "language": "markdown",
        "code": "# 0007. Use Postgres full-text search instead of Elasticsearch\n\nStatus: Accepted\nDate: 2026-03-12\nDeciders: Dana (customer platform lead), Sam (FDE)\n\n## Context\nThe customer needs keyword search over about 400k support tickets.\nTheir team of three runs everything on one managed Postgres and has no\none on call for a search cluster. Peak load is roughly 5 queries per second.\n\n## Decision\nWe will use Postgres full-text search (tsvector + GIN index) inside the\nexisting database. We will not deploy Elasticsearch.\n\n## Consequences\n- Good: no new system to run, back up, secure or pay for.\n- Good: search results can join against ticket permissions in one query.\n- Bad: no fuzzy matching or typo tolerance out of the box.\n- Bad: ranking quality is basic; revisit if relevance complaints appear.\n- Revisit when: corpus passes 5M rows or p95 search latency exceeds 500 ms.\n\n## Alternatives considered\n- Elasticsearch: better relevance, but needs a cluster and an owner.\n- Managed search SaaS: ruled out, tickets may not leave the customer VPC.",
        "explanation": "This is the whole artifact: about 25 lines, readable in two minutes. It is a markdown file, so there is nothing to execute. Notice that the Consequences section lists bad outcomes as well as good ones, and ends with a measurable trigger for revisiting.",
        "walkthrough": [
          {
            "code": "# 0007. Use Postgres full-text search instead of Elasticsearch",
            "explanation": "A number plus a decision phrased as a choice. The number gives a stable name you can cite from code and PRs."
          },
          {
            "code": "Status: Accepted\nDate: 2026-03-12\nDeciders: Dana, Sam",
            "explanation": "Status tells a reader whether to follow this. Date and deciders say how old it is and who to ask."
          },
          {
            "code": "## Context\nThe customer needs keyword search over about 400k support tickets...",
            "explanation": "Only facts and constraints: the data size, the team size, the load. A reader should be able to judge the decision from these alone."
          },
          {
            "code": "## Decision\nWe will use Postgres full-text search...",
            "explanation": "One clear sentence in active voice, including the explicit non-choice, so nobody reopens it by accident."
          },
          {
            "code": "## Consequences\n- Good: ...\n- Bad: ...\n- Revisit when: corpus passes 5M rows",
            "explanation": "Honest costs plus a trigger. The trigger turns \"we will revisit someday\" into something checkable."
          },
          {
            "code": "## Alternatives considered",
            "explanation": "The rejected options and the reason. This section stops the same debate from restarting every quarter."
          }
        ]
      },
      {
        "title": "A linter that fails the build on a broken ADR log (runnable with Node)",
        "code": "const REQUIRED = [\"Context\", \"Decision\", \"Consequences\"];\nconst STATUSES = [\"Proposed\", \"Accepted\", \"Superseded\", \"Deprecated\"];\n\nfunction lintAdr(file, text) {\n  const problems = [];\n  const status = /^Status:\\s*(\\w+)(?:\\s+by\\s+(\\d{4}))?/m.exec(text);\n  if (!status) problems.push(\"missing Status line\");\n  else if (!STATUSES.includes(status[1])) problems.push(\"unknown status \" + status[1]);\n  for (const heading of REQUIRED) {\n    const body = new RegExp(\"^## \" + heading + \"\\\\n([\\\\s\\\\S]*?)(?=^## |$(?![\\\\s\\\\S]))\", \"m\").exec(text);\n    if (!body) problems.push(\"missing section \" + heading);\n    else if (body[1].trim().length < 20) problems.push(\"section \" + heading + \" is empty\");\n  }\n  return { file, number: file.slice(0, 4), supersededBy: status && status[2], status: status && status[1], problems };\n}\n\nconst adrs = {\n  \"0001-use-postgres.md\": \"Status: Superseded by 0003\\n## Context\\nWe need a database for orders and invoices.\\n## Decision\\nUse Postgres for all data.\\n## Consequences\\nOne engine to operate; scaling reads later.\\n\",\n  \"0002-add-queue.md\": \"Status: Accepted\\n## Context\\nWebhooks time out when the CRM is slow today.\\n## Decision\\nAdd a queue.\\n## Consequences\\n\",\n  \"0003-use-aurora.md\": \"Status: Accepted\\n## Context\\nPostgres on one VM keeps hitting storage limits.\\n## Decision\\nMove to managed Aurora Postgres.\\n## Consequences\\nHigher cost, no more disk babysitting.\\n\",\n  \"0004-misc.md\": \"## Context\\nSome long enough context text for the check.\\n\",\n};\n\nconst results = Object.entries(adrs).map(([file, text]) => lintAdr(file, text));\nconst known = new Set(results.map((r) => r.number));\nfor (const r of results) {\n  if (r.supersededBy && !known.has(r.supersededBy)) r.problems.push(\"superseded by missing ADR \" + r.supersededBy);\n  console.log(r.file, r.problems.length ? \"FAIL: \" + r.problems.join(\"; \") : \"ok\");\n}\nprocess.exitCode = results.some((r) => r.problems.length) ? 1 : 0;",
        "explanation": "A tiny CI check. It requires a valid Status line, three non-empty sections, and that any §Superseded by NNNN§ pointer refers to an ADR that exists. The sample data deliberately contains an empty Decision, a missing Status and a missing section. Output: 0001 and 0003 pass, 0002 and 0004 fail, and the process exits with code 1 so a CI step would go red. This is the failure case: a log that rots silently is caught on the pull request."
      },
      {
        "title": "Create the next numbered ADR file (bash, runs locally in any directory)",
        "language": "bash",
        "code": "#!/usr/bin/env bash\nset -euo pipefail\n\ndir=\"${1:?usage: new-adr.sh <adr-dir> <title words...>}\"\nshift\n[ \"$#\" -gt 0 ] || { echo \"title required\" >&2; exit 2; }\n\nmkdir -p \"$dir\"\nlast=$(ls \"$dir\" | grep -E '^[0-9]{4}-' | sort | tail -n 1 | cut -c1-4 || true)\nnext=$(printf '%04d' $((10#${last:-0} + 1)))\nslug=$(printf '%s' \"$*\" | tr '[:upper:]' '[:lower:]' | tr -cs 'a-z0-9' '-' | sed 's/^-//; s/-$//')\nfile=\"$dir/$next-$slug.md\"\n\n[ ! -e \"$file\" ] || { echo \"refusing to overwrite $file\" >&2; exit 1; }\nprintf '# %s. %s\\n\\nStatus: Proposed\\nDate: %s\\n\\n## Context\\n\\n## Decision\\n\\n## Consequences\\n' \\\n  \"$next\" \"$*\" \"$(date +%F)\" > \"$file\"\necho \"$file\"",
        "explanation": "Run as §./new-adr.sh docs/adr Use Postgres FTS§. It finds the highest existing number, adds one, builds a slug from the title and writes a template with Status: Proposed. It refuses to overwrite and refuses an empty title. The §10#§ prefix stops bash reading §0008§ as invalid octal. Low friction is the point: the easier it is to start one, the more get written."
      }
    ],
    "howItWorks": "The lifecycle is a tiny state machine: **Proposed** (open for discussion, in a pull request) goes to **Accepted** (merged, binding) and later to either **Deprecated** (no longer relevant, nothing replaced it) or **Superseded by NNNN** (a newer ADR replaces it). Each transition is a normal commit, so `git log` is the audit trail.\n\nThe day-to-day workflow: notice a significant choice is being made, copy the template, fill Context first (writing the context honestly often changes the decision), list at least two real alternatives, open a PR, collect comments from the people who will live with the result, record the decision, merge. Then link the ADR from wherever the decision shows up: a README, an infrastructure module, a comment next to a surprising workaround.\n\nFor a customer engagement keep two layers: the **ADR log** in the delivery repository (technical decisions) and a short **handover index** at the top of the log listing the five or six decisions the customer must understand first (data store, auth, deployment, integration pattern, failure handling). The index is what you walk them through in the final session.",
    "diagram": "  Idea / problem                              (hard to reverse?)\n        |                                             |\n        v                                             v\n  +-----------+   PR review    +----------+   code ships  +-------+\n  | Proposed  | -------------> | Accepted | ------------> | live  |\n  +-----------+  (discussion)  +----------+               +-------+\n        |                          |    |\n     rejected                      |    +-- no longer relevant\n   (keep the ADR,                  |              v\n    mark Rejected)                 |        +------------+\n                                   |        | Deprecated |\n                      new decision |        +------------+\n                                   v\n                         +--------------------+\n                         | Superseded by 0012 |  (old file kept, never\n                         +--------------------+  deleted/rewritten)",
    "whyItExists": "Teams keep losing the reasoning behind decisions. People leave, contexts fade, and the code only records the outcome. The usual consequence is one of two bad habits: nobody dares change anything (\"there must be a reason\"), or people change it and repeat a mistake the original team already explored and rejected.\n\nADRs move that reasoning out of heads and chat threads into something reviewable and permanent. The alternatives are wikis (they drift away from the code and nobody owns them), long design documents (too heavy, so they stop being written) and tribal knowledge (does not survive a handover). An ADR is deliberately the smallest thing that preserves the \"why\".\n\nFor FDE work they also protect you. When the customer asks in month eight why a pattern was chosen, you point to a dated record with the constraints they agreed to at the time, instead of relying on memory.",
    "whenToUse": "Write an ADR when the decision is costly to reverse (datastore, cloud region, auth model), when it has a real trade-off you had to argue about, when it will surprise a future reader (a deliberate shortcut, a non-standard pattern), or when a customer stakeholder needs to sign off on a constraint.\n\nIt is also the right tool when you reject something obvious. \"We did not use Kubernetes\" is exactly the kind of non-decision a future engineer will want explained. Write them at the moment of decision, not at handover, when you will have forgotten the details.",
    "whenNotToUse": "Do not write an ADR for small, easily reversed choices (a library for date formatting, a folder layout, a lint rule): a code comment or PR description is enough, and a log full of trivia buries the real decisions. Do not use an ADR to propose or explore options in depth: that is a design document's job, and the ADR is the short conclusion.\n\nDo not use ADRs as an approval gate that slows every change; that kills the habit. And do not rely on them as a replacement for documentation of how to operate the system: a runbook explains how, an ADR explains why.",
    "commonMistakes": [
      "Writing the ADR after the work is shipped, so it reads as justification instead of a decision with live alternatives.",
      "Editing an old ADR to match current reality instead of writing a superseding one, which destroys the history.",
      "Leaving out the negative consequences. An ADR with only benefits is a sales pitch and nobody trusts it.",
      "Recording a decision without alternatives, or with a strawman option nobody would have chosen.",
      "Making the template so long it feels like a design document, so people skip it. One page is the target.",
      "Burying ADRs in a wiki away from the code, where they go unfound and unreviewed.",
      "Recording trivial choices, which dilutes the log until nobody reads it."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Without notes, explain the difference between an ADR, a design doc and a runbook in one sentence each. Then classify these as ADR-worthy or not, with a reason: (a) choosing Postgres over MongoDB, (b) renaming a variable, (c) deciding webhooks are processed through a queue, (d) enabling a Prettier option, (e) picking an auth provider."
      },
      {
        "difficulty": "Medium",
        "prompt": "Copy the new-adr script and the lint script from the examples into a scratch repo. Create three ADRs with the script, make the second supersede the first (change the first status to Superseded by 0002), and run the linter. Extend the linter so it also fails when an ADR marked Accepted has no Alternatives considered section."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take a small project you built (or an open-source repo you know) and write five retrospective ADRs for its biggest choices (language, datastore, hosting, auth, how it handles failure). For each, list at least two real alternatives and a revisit trigger. Put them in docs/adr with an index file."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break the process on purpose. Create the situations: an ADR superseding a number that does not exist, two PRs that both take number 0005, an Accepted ADR that contradicts the code, and a reader who finds only the stale one. For each, describe how you would detect it (a CI check, a review rule, a quarterly skim) and implement at least the numbering-collision check."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page team guide, ADR-GUIDE.md, you would hand a customer team at kickoff. It must contain: what qualifies for an ADR, the template, the lifecycle and statuses, who reviews and who decides, where ADRs live, the rule on superseding instead of editing, and three example titles from this engagement."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is an ADR and what problem does it solve?",
        "answer": "An ADR is a short, dated document in the repo recording one significant technical decision: context, the choice, alternatives and consequences. It solves the loss of reasoning: code shows what exists but not why, and people leave. It lets later engineers judge whether the original constraints still hold."
      },
      {
        "question": "Why are ADRs immutable, and how do you change a decision?",
        "answer": "The log is a history of what the team knew and decided at each point. Rewriting it destroys that. To change a decision you write a new ADR that supersedes the old one and update the old status to point at the new one. A reader can follow the chain and see why the course changed."
      },
      {
        "question": "What makes a decision architecturally significant?",
        "answer": "Hard or costly to reverse, affects several components or teams, or has real trade-offs people would debate. A quick test is whether a wrong guess by a future engineer would be expensive. Everything else belongs in a PR description or a code comment."
      },
      {
        "question": "You join a project that has no ADRs and the original team has left. What do you do?",
        "answer": "Do not try to reconstruct everything. Interview whoever remains, read the history for the biggest forks (datastore, hosting, auth), and write retrospective ADRs for those, clearly marked as reconstructed with unknowns stated. Then start writing live ADRs for new decisions so the log improves from today."
      },
      {
        "question": "A customer architect disagrees with your decision but the deadline is tight. How does the ADR help?",
        "answer": "Record the decision with the disagreement visible: their preferred option, why it was not chosen, and the revisit trigger. That respects the dissent, keeps the project moving and gives a clear condition for reopening. Silent disagreement is what causes expensive rework later."
      },
      {
        "question": "How do ADRs differ from design docs?",
        "answer": "A design doc explores a problem and options in depth and is often long and temporary. An ADR is the short permanent record of the outcome. A common flow is to write the design doc for discussion, then distil the conclusion into an ADR that links back to it."
      },
      {
        "question": "How would you keep the ADR log from rotting?",
        "answer": "Put it in the repo and review ADRs through PRs. Add a PR template question, a CI lint for required sections and valid superseded links, and a revisit trigger in each ADR. Skim the log quarterly, and supersede or deprecate anything that no longer matches reality."
      },
      {
        "question": "At handover, the customer's team asks whether they must follow every ADR. What do you say?",
        "answer": "Accepted ADRs are the current rules until superseded, but they are not scripture. Each lists its context and revisit trigger, so if the constraints changed they should write a new ADR rather than quietly ignore the old one. I would walk them through the five most important and show how to supersede."
      }
    ],
    "relatedTopics": [
      "writing-technical-design-documents",
      "technical-decision-making",
      "architecture-reviews",
      "communicating-trade-offs",
      "code-reviews"
    ],
    "keywords": [
      "ADR",
      "architecture decision record",
      "decision log",
      "Nygard",
      "supersede",
      "design doc",
      "handover",
      "trade-offs"
    ]
  }
];
