import type { Topic } from "../../types/content";

export const dsaTopics: Topic[] = [
  {
    "id": "big-o-notation",
    "title": "Big O notation",
    "level": "beginner",
    "description": "Data structures and algorithms: how the work (time or memory) of a program grows as its input grows, and how to spot a slow shape before a customer does.",
    "explanation": "**Big O** describes how the cost of code (running time or memory) **grows as the input size n grows**. It keeps only the fastest-growing term and drops constants, so `3n + 20` is O(n). It answers one question: if the customer's data gets 10 times bigger, does my code get 10 times slower, 100 times slower, or barely change?\n\nThe shapes you meet daily:\n- **O(1)**: constant. Array index, Map lookup (on average).\n- **O(log n)**: halve the problem each step. Binary search, balanced tree lookup.\n- **O(n)**: touch every item once. One loop.\n- **O(n log n)**: good general sorting.\n- **O(n^2)**: a loop inside a loop over the same data. Fine at 1,000 items (about a million steps), painful at 1,000,000 (about a trillion).\n- **O(2^n)**: tries every subset. Only for tiny n.\n\nDetails a senior keeps in mind. Big O is about **growth, not speed**: an O(n^2) routine can beat an O(n log n) one for small n because of constants and cache effects. By default it means **worst case**; say \"average\" or \"amortized\" when that is what you mean (appending to a dynamic array is amortized O(1), though one append occasionally copies everything). **Space** counts too: a Set that makes a check O(1) costs O(n) memory. Calling an O(n) method such as `includes`, `indexOf`, `slice`, or `shift` inside a loop makes the loop O(n^2) even though no second `for` is visible.\n\n**What actually goes wrong in production**\n1. **Works on the demo, dies on real data.** A nested-loop match of 200 demo rows against 200 rows is instant; the customer's 200,000 rows take minutes and pin the CPU. Fix: ask for realistic data volumes early, load-test with synthetic data at 10x, and replace the inner loop with a Map lookup.\n2. **Hidden quadratic in a library call.** `array.shift()` or `arr.includes(x)` in a loop, or string concatenation in a loop on some runtimes. Fix: profile the real hot path before guessing, then swap the structure (Set, index pointer, join).\n3. **Optimizing the wrong thing.** Rewriting an O(n log n) sort to save microseconds while the real cost is 40,000 sequential network calls. Big O of the code is irrelevant if I/O dominates; measure first.",
    "analogy": "Finding a name in a phone book: reading every page is O(n), opening in the middle and halving is O(log n), and asking a friend who knows the number by heart is O(1).",
    "examples": [
      {
        "title": "Same answer, very different growth (runnable)",
        "code": "function hasDuplicateSlow(items) {\n  let steps = 0;\n  for (let i = 0; i < items.length; i++) {\n    for (let j = i + 1; j < items.length; j++) {\n      steps++;\n      if (items[i] === items[j]) return { found: true, steps };\n    }\n  }\n  return { found: false, steps };\n}\nfunction hasDuplicateFast(items) {\n  const seen = new Set();\n  let steps = 0;\n  for (const item of items) {\n    steps++;\n    if (seen.has(item)) return { found: true, steps };\n    seen.add(item);\n  }\n  return { found: false, steps };\n}\nfor (const n of [100, 1000, 10000]) {\n  const data = Array.from({ length: n }, (_, i) => i);\n  console.log(n, hasDuplicateSlow(data).steps, hasDuplicateFast(data).steps);\n}",
        "explanation": "Counting steps instead of milliseconds makes growth visible and machine-independent. Slow version: time O(n^2), space O(1); steps go 4,950 then 499,500 then about 50 million. Fast version: time O(n), space O(n) for the Set; steps equal n. You trade memory for time. Worst case here is data with no duplicates, which is why the test uses distinct numbers.",
        "walkthrough": [
          {
            "code": "for (let j = i + 1; j < items.length; j++)",
            "explanation": "The inner loop starts after i, so each pair is compared once: n(n-1)/2 comparisons, which is O(n^2)."
          },
          {
            "code": "steps++;",
            "explanation": "Counting the unit of work shows growth directly, without timer noise."
          },
          {
            "code": "const seen = new Set();",
            "explanation": "A Set gives O(1) average membership checks, at the cost of O(n) extra memory."
          },
          {
            "code": "if (seen.has(item)) return { found: true, steps };",
            "explanation": "One pass: check, then remember. Early exit makes the best case fast, but Big O reports the worst case."
          },
          {
            "code": "for (const n of [100, 1000, 10000])",
            "explanation": "Multiply n by 10 and watch: the slow count grows about 100x, the fast count about 10x."
          }
        ]
      },
      {
        "title": "Failure case: a hidden quadratic in a library call",
        "code": "function dedupeSlow(items) {\n  return items.filter((item, index) => items.indexOf(item) === index);\n}\nfunction dedupeFast(items) {\n  return [...new Set(items)];\n}\nfunction time(label, fn, input) {\n  const start = performance.now();\n  const result = fn(input);\n  console.log(label, result.length, \"unique,\", Math.round(performance.now() - start), \"ms\");\n}\nconst small = Array.from({ length: 20 }, (_, i) => i % 5);\nconsole.log(dedupeSlow(small).length, dedupeFast(small).length);\nconst big = Array.from({ length: 40000 }, (_, i) => i);\ntime(\"slow\", dedupeSlow, big);\ntime(\"fast\", dedupeFast, big);",
        "explanation": "Only one loop is visible, but indexOf scans the array inside it, so dedupeSlow is O(n^2) time (O(n) space for the result). dedupeFast is O(n) time, O(n) space. On 20 items both are instant and agree, which is exactly how this bug ships. At 40,000 the slow one commonly takes noticeable time while the fast one is a few milliseconds (exact numbers vary by machine). Handling: test at realistic size, and know which built-in methods are O(n)."
      }
    ],
    "howItWorks": "To find the Big O of code, follow four steps: (1) pick what n is (items in the array, rows in the file); (2) count how many times the innermost work runs as a function of n; (3) **drop constants and lower-order terms** (`n^2 + 5n + 100` becomes n^2); (4) if loops are nested, **multiply**; if they run one after another, **add** and keep the larger.\n\nBinary search is O(log n) because 1,000,000 items need only about 20 halvings.",
    "whyItExists": "Timing a program on your laptop tells you about your laptop and your test data. Big O gives a vocabulary to predict behavior on data you have not seen, and to compare two designs on paper before building either. The alternative, benchmarking everything, is slow and misses scale cliffs.",
    "whenToUse": "Use it when choosing a data structure, reviewing a loop that touches customer-sized data, estimating whether an integration will survive a bulk import, and explaining a trade-off to a teammate.",
    "whenNotToUse": "Do not use it to argue about code that runs on 50 items once a day, or when I/O (network, disk, database) dominates the cost. There, measure with a profiler.",
    "commonMistakes": [
      "Treating Big O as exact speed. It describes growth; a lower class can lose for small n.",
      "Forgetting that built-ins have a cost: `indexOf`, `includes`, `slice`, `splice`, `shift` and spreading are all O(n).",
      "Reporting only time and ignoring space; the O(1)-lookup Set or cache is O(n) memory and can exhaust a small container.",
      "Mixing up best, average and worst case, then promising a customer the best case.",
      "Using one n for everything. With two inputs (rows a and b) the cost is O(a * b), not O(n^2); say which variables you mean.",
      "Optimizing a loop that is not the bottleneck instead of profiling first."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify each as O(1), O(log n), O(n), O(n log n) or O(n^2): reading `arr[5]`, a single `for` over n items, binary search, `sort()`, comparing every pair. Then draw growth for n = 10, 1,000 and 1,000,000."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a function that counts basic operations and use it to compare a linear scan against binary search on sorted arrays of size 10, 1,000 and 1,000,000. Print the counts in a table."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a CSV reconciliation script that matches 50,000 customer rows against 50,000 ledger rows by id. Write the nested-loop version, then the Map version, and report time for both at 1,000, 10,000 and 50,000 rows."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: build inputs that trigger the worst case of your slow version (no duplicates, reverse-sorted, all equal keys). Find three built-in calls in your own code that hide O(n) work inside a loop, and fix one."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record, \"How we reason about scale on customer data\": the checklist you run (what is n, expected max n, worst case, memory), the thresholds where you stop and measure, and one before/after example."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does O(n) actually tell you, and what does it hide?",
        "answer": "It says cost grows proportionally to input size in the worst case, ignoring constants. It hides constant factors, memory layout and caching, so an O(n) pass with a heavy body can be slower than an O(n log n) pass with a light one at realistic sizes."
      },
      {
        "question": "Why is appending to a dynamic array called amortized O(1)?",
        "answer": "Most appends write into spare capacity. Occasionally the array is full and is copied into a larger one, which costs O(n). Because capacity grows geometrically, those copies are rare enough that the average cost per append stays constant."
      },
      {
        "question": "A teammate's endpoint is fine in staging and times out for one customer. How do you investigate?",
        "answer": "First compare data volumes, because staging often has tiny n. Then profile the real request to find the hot path rather than guessing, and check for nested loops or O(n) calls inside loops and for N+1 queries. Reproduce with synthetic data at the customer's size before changing anything."
      },
      {
        "question": "When is an O(n^2) algorithm the right choice?",
        "answer": "When n is small and bounded (say a few hundred), when the simple code is easier to maintain and verify, or when constants make it faster. I would document the bound and add a guard so a surprise large input fails loudly instead of hanging."
      },
      {
        "question": "What is the space cost of using a Set to make a duplicate check O(n)?",
        "answer": "O(n) extra memory to hold the seen values. That is usually a good trade, but for a stream too large for memory I would use sorting on disk, or a Bloom filter if some false positives are acceptable."
      },
      {
        "question": "How would you explain to a non-technical customer why 10x the data made the job 100x slower?",
        "answer": "The job compares every record against every other record, so doubling the records quadruples the comparisons. I would show the numbers, then propose indexing the lookup so the work grows in step with the data instead of with its square."
      }
    ],
    "relatedTopics": [
      "arrays-and-strings",
      "hash-maps-and-sets",
      "sorting-and-searching"
    ],
    "keywords": [
      "big o",
      "complexity",
      "time complexity",
      "space complexity",
      "amortized",
      "worst case",
      "scaling"
    ]
  },
  {
    "id": "arrays-and-strings",
    "title": "Arrays and strings",
    "level": "beginner",
    "description": "Data structures and algorithms: ordered lists and text, the data you handle most, what their operations cost, and where text handling bites.",
    "explanation": "An **array** is an ordered list of items you reach by **index**. Under the hood it is a block of memory, so reading `arr[i]` is O(1). Appending or popping at the end is amortized O(1). Inserting or removing at the **front or middle is O(n)** because every later item must shift. Searching an unsorted array is O(n); in a sorted array, binary search is O(log n).\n\nA **string** is a sequence of characters, but in JavaScript it is **immutable**: operations like `replace` or `+` produce new strings. In JavaScript and Java, string `length` counts **UTF-16 code units**, not characters a person sees. An emoji such as a smiley is two units, and an accented letter may be one or two units depending on whether it is composed.\n\nTechniques worth knowing: **two pointers** (one from each end, for reversing or palindromes), **sliding window** (a moving range for substrings and running totals), **prefix sums** (precomputed running totals so any range sum is O(1)), and **sorting first** to make later steps simple. When building text, collect pieces in an array and `join` once; modern engines often optimize repeated `+`, but join is the predictable choice.\n\n**What actually goes wrong in production**\n1. **Corrupted text.** Reversing, truncating or slicing a name by index splits an emoji or accent in half, producing a broken character that a downstream system rejects. Handle: iterate by code point (`[...text]`) or use `Intl.Segmenter` for user-visible characters, and never cut a string at an arbitrary byte or unit offset.\n2. **Off-by-one and empty input.** A loop that reads `arr[arr.length]` gets `undefined`, and `Math.max(...[])` is `-Infinity`. Handle: test empty, single-item and boundary inputs explicitly, and validate input at the edge.\n3. **Quadratic list surgery.** Calling `shift()` or `splice(0, 1)` in a loop over a 500,000-item array makes the loop O(n^2). Handle: walk with an index, build a new array with `filter`, or use a proper queue.",
    "analogy": "An array is a row of numbered lockers: you jump to any locker instantly, but squeezing a new one into the middle means moving all those after it. A string is a printed sentence: to change one word you reprint the page.",
    "examples": [
      {
        "title": "Reverse the words in a sentence (runnable)",
        "code": "function reverseWords(text) {\n  const words = text.trim().split(/\\s+/).filter(Boolean);\n  const reversed = [];\n  for (let i = words.length - 1; i >= 0; i--) {\n    reversed.push(words[i]);\n  }\n  return reversed.join(\" \");\n}\nconsole.log(reverseWords(\"  the quick  brown fox \"));\nconsole.log(JSON.stringify(reverseWords(\"\")));\nconsole.log(reverseWords(\"one\"));",
        "explanation": "Time O(n) in the length of the text: one split, one pass, one join. Space O(n) for the word array. Edge cases are part of the example: leading and trailing spaces, repeated spaces, an empty string (the filter removes the single empty token that split would otherwise give) and a single word. Output: `fox brown quick the`, then an empty string, then `one`.",
        "walkthrough": [
          {
            "code": "text.trim().split(/\\s+/)",
            "explanation": "Trim the ends, then split on any run of whitespace so repeated spaces do not create empty words."
          },
          {
            "code": ".filter(Boolean)",
            "explanation": "For an empty string, split returns [\"\"], so drop empty entries to avoid a bogus word."
          },
          {
            "code": "for (let i = words.length - 1; i >= 0; i--)",
            "explanation": "Walk from the last index to the first. The loop does nothing for an empty array."
          },
          {
            "code": "reversed.push(words[i]);",
            "explanation": "push at the end is amortized O(1); inserting at the front would cost O(n) each time."
          },
          {
            "code": "return reversed.join(\" \");",
            "explanation": "Join once at the end: one new string, not one per word."
          }
        ]
      },
      {
        "title": "Failure case: reversing text that contains emoji",
        "code": "function reverseNaive(text) {\n  return text.split(\"\").reverse().join(\"\");\n}\nfunction reverseByCodePoint(text) {\n  return [...text].reverse().join(\"\");\n}\nfunction reverseByGrapheme(text) {\n  const segmenter = new Intl.Segmenter();\n  return Array.from(segmenter.segment(text), (part) => part.segment).reverse().join(\"\");\n}\nconst input = \"hi 😀!\";\nconsole.log(input.length, [...input].length);\nconsole.log(JSON.stringify(reverseNaive(input)));\nconsole.log(reverseByCodePoint(input));\nconst family = \"a👨‍👩‍👧b\";\nconsole.log([...family].length, Array.from(new Intl.Segmenter().segment(family)).length);\nconsole.log(reverseByGrapheme(family) === \"b👨‍👩‍👧a\");",
        "explanation": "All versions are O(n) time and O(n) space. `split(\"\")` cuts the emoji's two UTF-16 halves apart, so the result contains lone surrogates (shown escaped by JSON.stringify). Spreading by code point fixes that case, but a family emoji is several code points joined by zero-width joiners, so only grapheme segmentation keeps it whole. Handling: pick the unit (code unit, code point, grapheme) that matches what the user sees. Intl.Segmenter is available in current Node and browsers."
      }
    ],
    "howItWorks": "An array stores items side by side in memory, so `arr[i]` is a base address plus i times the item size: one step, whatever n is. That is also why inserting in the middle is slow: the items after the gap are moved one slot. When a dynamic array runs out of capacity it allocates a bigger block (commonly about double) and copies, which is why appends are amortized O(1).\n\nA string is an array of units with the extra rule that it cannot change. `a + b` allocates a new string and copies both. UTF-16 stores most common characters in one 16-bit unit and others in a surrogate pair of two. Comparison and search (`includes`, `indexOf`) are O(n * m) in the naive worst case for text of length n and pattern of length m.",
    "whyItExists": "Contiguous memory makes indexed access and scanning very fast, and nearly all real data (rows, tokens, log lines, API payloads) arrives as a sequence. Arrays are the default because the hardware likes them; alternatives such as linked lists or trees only win for specific operations.",
    "whenToUse": "Reach for an array when order matters, you read by position, or you mostly add and remove at the end and scan the whole thing. Use string methods and a join for text assembly, and a regular expression for simple patterns.",
    "whenNotToUse": "Avoid arrays for frequent membership checks (use a Set or Map) and for heavy insertion or removal at the front (use a queue or linked structure). Avoid hand-parsing structured text such as CSV, JSON or dates by splitting strings; use a real parser, since quoting, escaping and encodings break naive splits.",
    "commonMistakes": [
      "Using `shift()` or `unshift()` in a loop over a big array; each call is O(n).",
      "Assuming `string.length` is the number of characters a user sees; emoji and combined characters break that.",
      "Concatenating strings in a loop and assuming it scales; collect pieces and join.",
      "Mutating an array while looping over it, or sorting with no comparator (default sort is lexicographic, so 10 sorts before 2).",
      "Forgetting empty and single-element inputs, and `arr[arr.length]` off-by-one reads.",
      "Splitting CSV on commas, which breaks on quoted fields containing commas."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For arrays, state the cost of read by index, push, pop, shift, insert in the middle, and search in sorted and unsorted data. Explain in two sentences why strings are immutable in JavaScript."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement `isPalindrome(text)` with two pointers that ignores case and punctuation, and a `maxWindowSum(numbers, k)` with a sliding window. Both must run in O(n)."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a log summarizer that reads 100,000 lines of text, splits them, counts lines per level (INFO, WARN, ERROR) and prints the 5 most recent errors. Keep every step O(n) and handle blank and malformed lines."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: feed your truncation function names with emoji, combining accents and right-to-left text, and an empty string. Show where `slice` corrupts output, then fix it with Intl.Segmenter."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook, \"Text handling rules for customer data\": which unit you count (code unit, code point, grapheme), how you truncate for display, when you normalize (`normalize(\"NFC\")`), and the edge-case test list."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why is reading an array element O(1) but inserting at the start O(n)?",
        "answer": "Items sit in contiguous memory, so an index maps straight to an address. Inserting at the front requires shifting every other item one slot to make room, which touches all n items."
      },
      {
        "question": "Why is repeated string concatenation in a loop risky?",
        "answer": "Strings are immutable, so naive concatenation copies the growing string each time, giving O(n^2) total work. Engines often optimize this, but the behavior varies. Collecting pieces and joining once is predictably O(n)."
      },
      {
        "question": "A customer's names show as garbled boxes after your export truncates them to 20 characters. What happened?",
        "answer": "Truncating by code unit likely cut a surrogate pair or combining sequence in half, leaving invalid text. I would truncate on grapheme boundaries, make sure the output encoding is UTF-8 end to end, and add test fixtures with emoji and accents."
      },
      {
        "question": "How do you find the longest substring without repeating characters?",
        "answer": "Use a sliding window with a Map of last-seen index per character. Move the right edge forward, and when a repeat is inside the window move the left edge past it. It runs in O(n) time and O(k) space for k distinct characters, instead of O(n^2) for checking every substring."
      },
      {
        "question": "When would you pick a typed array instead of a normal array?",
        "answer": "For large numeric data such as audio samples, image bytes or binary file parsing. Typed arrays have fixed size and element type, use less memory and are faster to scan, but cannot hold mixed values or grow in place."
      },
      {
        "question": "You must process a 2 GB text file in a Node service. What do you do?",
        "answer": "Do not read it into one string; that can exceed memory and blocks the event loop. Stream it line by line, keep only running aggregates, apply backpressure, and put the heavy work in a worker or a separate job so the service stays responsive."
      }
    ],
    "relatedTopics": [
      "big-o-notation",
      "hash-maps-and-sets",
      "two-pointers-and-sliding-window",
      "stacks-and-queues"
    ],
    "keywords": [
      "array",
      "string",
      "unicode",
      "utf-16",
      "two pointers",
      "sliding window",
      "immutable",
      "index"
    ]
  },
  {
    "id": "hash-maps-and-sets",
    "title": "Hash maps and sets",
    "level": "beginner",
    "description": "Data structures and algorithms: key-value lookups and unique collections in constant average time, the most useful tool for speeding up code and for deduplicating data.",
    "explanation": "A **hash map** (`Map` in JavaScript, `dict` in Python) stores key-value pairs. A **set** stores unique values with no values attached. Both offer insert, lookup and delete in **O(1) on average**, which is why they turn many O(n^2) loops into O(n): replace \"scan the list for a match\" with \"ask the map\".\n\nHow it works in one paragraph: a **hash function** turns the key into a number, and that number picks a **bucket** (slot) in an internal array. Two different keys can pick the same bucket, a **collision**; the structure resolves it (commonly by chaining a small list per bucket or by probing for the next free slot). When the table gets too full it **resizes** and re-places everything, an O(n) step that happens rarely, so inserts are amortized O(1). The worst case is O(n) if many keys collide, which is why hash flooding (an attacker sending keys crafted to collide) is a real denial-of-service technique and runtimes mitigate it.\n\nRules a senior respects. Keys need stable equality: `Map` uses **SameValueZero**, so objects are compared by **identity** (two equal-looking objects are different keys) while strings and numbers compare by value. Mutating a key object does not move it. In JavaScript, a plain object `{}` is a poor map for arbitrary keys: it inherits names like `constructor` and `__proto__`, and keys become strings. Use `Map` for dynamic keys, or `Object.create(null)`.\n\n**What actually goes wrong in production**\n1. **Prototype keys corrupt counts.** Counting words in a plain object, a customer's text contains the word `constructor` and you get a garbage string instead of 1. Handle: use `Map`, and test with hostile keys.\n2. **Unbounded growth.** A Map used as a cache that never evicts grows until the process runs out of memory. Handle: cap size with an eviction rule (LRU), expire entries, or use a `WeakMap` when keys are objects that should be collectable.\n3. **Wrong key identity.** Using an object like `{id: 1}` as a key and never finding it again, or using a float or `\"1\"` versus `1`. Handle: key by a normalized string or number (for example `orderId`), never by a freshly built object.",
    "analogy": "A coat check: hand over a ticket (the key) and get the right coat at once, with no searching through the rack. A set is the guest list at the door: you only ask whether a name is on it.",
    "examples": [
      {
        "title": "Two-sum with a Map (runnable)",
        "code": "function twoSum(numbers, target) {\n  const seenAt = new Map();\n  for (let i = 0; i < numbers.length; i++) {\n    const needed = target - numbers[i];\n    if (seenAt.has(needed)) return [seenAt.get(needed), i];\n    seenAt.set(numbers[i], i);\n  }\n  return null;\n}\nconsole.log(twoSum([2, 7, 11, 15], 9));\nconsole.log(twoSum([3, 3], 6));\nconsole.log(twoSum([1, 2], 10));\nconsole.log(twoSum([], 0));",
        "explanation": "Find two positions whose values add to the target. The brute force checks every pair, O(n^2) time and O(1) space. This version is O(n) time and O(n) space: for each number, ask the Map whether its complement was already seen. Output: `[ 0, 1 ]`, `[ 0, 1 ]` (duplicates work because the check happens before the insert), `null`, `null`.",
        "walkthrough": [
          {
            "code": "const seenAt = new Map();",
            "explanation": "Maps each value already visited to its index. This is the extra O(n) memory we trade for speed."
          },
          {
            "code": "const needed = target - numbers[i];",
            "explanation": "Instead of searching for a partner, compute exactly which value would complete the pair."
          },
          {
            "code": "if (seenAt.has(needed)) return [seenAt.get(needed), i];",
            "explanation": "An O(1) average lookup replaces an O(n) scan. If found, we have the pair."
          },
          {
            "code": "seenAt.set(numbers[i], i);",
            "explanation": "Insert after checking, so an element is never paired with itself."
          },
          {
            "code": "return null;",
            "explanation": "Make the no-answer case explicit rather than returning undefined by accident."
          }
        ]
      },
      {
        "title": "Failure case: a plain object as a counter",
        "code": "function countWithObject(words) {\n  const counts = {};\n  for (const word of words) counts[word] = (counts[word] || 0) + 1;\n  return counts;\n}\nfunction countWithMap(words) {\n  const counts = new Map();\n  for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1);\n  return counts;\n}\nconst words = [\"apple\", \"constructor\", \"apple\", \"toString\"];\nconst bad = countWithObject(words);\nconsole.log(typeof bad.constructor, JSON.stringify(bad.toString).slice(0, 40));\nconst good = countWithMap(words);\nconsole.log(good.get(\"constructor\"), good.get(\"toString\"), good.get(\"apple\"));\nconst key = { id: 1 };\nconst byObject = new Map([[key, \"found\"]]);\nconsole.log(byObject.get(key), byObject.get({ id: 1 }));",
        "explanation": "Both counters are O(n) time and O(k) space for k distinct words. For the word `constructor`, `counts[\"constructor\"] || 0` finds the inherited Object function (truthy), so the result becomes a string like `function Object() { [native code] }1`. The Map has no inherited keys and returns 1, 1, 2. The last two lines show identity keys: the same object finds its value, an equal-looking new object returns `undefined`. Handling: use Map for untrusted keys and key by primitive ids."
      }
    ],
    "howItWorks": "Insert `set(key, value)`: compute `hash(key)`, map it to a bucket index (commonly `hash % capacity`), and store the pair. Lookup repeats the same hash, jumps to the bucket and compares keys there with equality, so cost does not depend on how many other items exist, as long as buckets stay short. A **load factor** (items divided by buckets) triggers a resize when it gets high.\n\nA **Set** is the same machinery with keys only. Typical uses: deduplicate, membership test, find the intersection or difference of two collections, track visited nodes in a graph walk, and group records by key (`Map<key, array>`).",
    "whyItExists": "Searching a list is O(n) and keeping it sorted costs on every insert. Hashing trades some memory and ordering for near-constant lookup, which is the missing piece for joins, caches, dedup and counting at scale. The alternative, a balanced tree map, gives sorted keys and a guaranteed O(log n) at the cost of slower lookups.",
    "whenToUse": "Use a Map for id lookups, joins, counting, grouping and caching. Use a Set for dedup, membership and visited-tracking. Reach for these first when you catch yourself writing a loop inside a loop to find a match.",
    "whenNotToUse": "Do not use a hash map when you need keys in sorted order or range queries (use a sorted array or tree), when n is tiny and an array scan is clearer, or when memory is tight and the keys are small integers (a plain array indexed by the number is cheaper).",
    "commonMistakes": [
      "Using `{}` as a map for user-supplied keys; names like `constructor` and `__proto__` collide with inherited properties.",
      "Using a freshly built object or array as a Map key and expecting equal contents to match.",
      "Letting a Map used as a cache grow forever with no eviction or size cap.",
      "Assuming O(1) is guaranteed; it is average, and bad keys or hash flooding can degrade it.",
      "Relying on iteration order of a plain object with numeric-looking keys (they sort first); use Map when order matters.",
      "Mutating an object after using it as a key, then wondering why a lookup by content fails."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain what a hash function, a bucket and a collision are, using a diagram. Say which of these is a valid Map key and why: `\"1\"` vs `1`, two equal object literals, `NaN`."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement `groupBy(items, keyFn)` returning a Map of arrays, and `intersection(a, b)` using a Set. State time and space complexity for each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: reconcile two lists of 100,000 orders (system A and system B) and report ids missing from each side and ids with differing amounts. Use Maps keyed by order id and compare the time against a nested-loop version."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: run a word-count on text containing `constructor`, `__proto__` and `hasOwnProperty`; show the failures with a plain object; fix with Map. Then write a size-capped cache and show it staying bounded under 1,000,000 distinct keys."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page README for a tiny `LruCache` module: the API, eviction rule, complexity of each operation, memory bound, and the test list (capacity 0, capacity 1, repeated gets, key identity)."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why is Map lookup O(1) on average but O(n) in the worst case?",
        "answer": "The hash picks a bucket directly, so with short buckets a lookup touches a constant number of items. If many keys land in the same bucket, lookup degrades to scanning that bucket, which in the worst case holds all n keys. Good hash functions, resizing and randomized seeds keep this rare."
      },
      {
        "question": "Map or plain object in JavaScript?",
        "answer": "Map for dynamic or untrusted keys, non-string keys, frequent adds and removes, and when order or size matters. Plain objects for fixed-shape records and JSON. Objects carry inherited properties and stringify keys, which causes subtle bugs as a general-purpose dictionary."
      },
      {
        "question": "A service's memory grows steadily and restarts every few days. A Map cache is suspected. What do you do?",
        "answer": "Confirm with a heap snapshot or by logging cache size. Then bound it: set a maximum entry count with LRU eviction, add a time-to-live, and expose size as a metric. If keys are objects tied to a lifecycle, a WeakMap lets them be collected."
      },
      {
        "question": "How would you find duplicates across two 50 GB files that do not fit in memory?",
        "answer": "Partition both by a hash of the key into many smaller files so equal keys land in the same partition, then load each partition pair into a Set or Map and compare. This keeps memory bounded."
      },
      {
        "question": "How can you speed up a function called repeatedly with the same arguments?",
        "answer": "Memoize it with a Map keyed by a normalized form of the arguments. I would cap the cache size, make sure the function is pure, and watch that building the key string does not cost more than the computation saved."
      },
      {
        "question": "What is hash flooding and does it matter to you?",
        "answer": "An attacker sends many keys crafted to collide, turning O(1) operations into O(n) and a request into a CPU sink. Runtimes commonly randomize hashing to defend. For my code, I also cap the number of keys accepted from a request and validate input size at the edge."
      }
    ],
    "relatedTopics": [
      "big-o-notation",
      "arrays-and-strings",
      "graphs",
      "two-pointers-and-sliding-window"
    ],
    "keywords": [
      "hash map",
      "map",
      "set",
      "dictionary",
      "hash table",
      "collision",
      "lookup",
      "cache"
    ]
  },
  {
    "id": "linked-lists",
    "title": "Linked lists",
    "level": "beginner",
    "description": "Data structures and algorithms: a chain of nodes where each points to the next, with cheap inserts at a known spot but slow lookups, and the pointer bugs that come with it.",
    "explanation": "A **linked list** is a chain of **nodes**. Each node stores a value and a **pointer** (reference) to the next node. You hold the **head**, the first node, and the last node points to `null`. A **doubly linked list** also keeps a pointer to the previous node, so you can walk both ways and remove a node you already hold in O(1).\n\nCosts: reaching the k-th item means walking k steps, so **lookup is O(n)** (an array does it in O(1)). Inserting or removing **after a node you already hold is O(1)**: only pointers change, nothing shifts. Adding at the head is O(1); adding at the tail is O(1) only if you also keep a tail pointer. Nodes are scattered in memory, so scanning is slower in practice than an array (poor cache locality).\n\nHonest take: in everyday application code you almost never write a linked list; arrays, Maps and queues cover it. It matters because it teaches **pointer manipulation**, it sits inside real systems (LRU caches combine a hash map with a doubly linked list; queues, free lists and undo histories use chains), and it is a standard interview topic. Key patterns: **reverse in place**, the **dummy head** node (removes first-node special cases) and **fast and slow pointers** (find the middle, detect a cycle).\n\n**What actually goes wrong in production**\n1. **Lost nodes.** Overwriting `next` before saving it drops the rest of the list, silently losing data. Handle: save the next pointer first, and write a test that checks length and order after every operation.\n2. **Accidental cycles.** A node pointing back into the list makes any traversal loop forever, hanging a request thread. Handle: detect with fast and slow pointers, or add a step cap that throws a clear error.\n3. **Null dereference on empty or one-node lists.** Removing the head, or calling `.next.next` on a short list, crashes. Handle: use a dummy head and test the empty, one-node and remove-head cases first.",
    "analogy": "A treasure hunt: each clue only tells you where the next one is, so you cannot skip ahead, but swapping one clue for another only changes a single note.",
    "examples": [
      {
        "title": "Build and reverse a list (runnable)",
        "code": "function toList(values) {\n  let head = null;\n  for (let i = values.length - 1; i >= 0; i--) {\n    head = { value: values[i], next: head };\n  }\n  return head;\n}\nfunction toArray(head) {\n  const out = [];\n  for (let node = head; node !== null; node = node.next) out.push(node.value);\n  return out;\n}\nfunction reverse(head) {\n  let previous = null;\n  let current = head;\n  while (current !== null) {\n    const next = current.next;\n    current.next = previous;\n    previous = current;\n    current = next;\n  }\n  return previous;\n}\nconsole.log(toArray(reverse(toList([1, 2, 3, 4]))));\nconsole.log(toArray(reverse(toList([7]))));\nconsole.log(toArray(reverse(toList([]))));",
        "explanation": "reverse runs in O(n) time and O(1) extra space: it re-points each node backwards as it walks. Building from the back lets each node link to the head created so far. Output: `[ 4, 3, 2, 1 ]`, `[ 7 ]`, `[]`. The empty and one-node cases pass with no special code, which is the sign of a well-shaped loop.",
        "walkthrough": [
          {
            "code": "head = { value: values[i], next: head };",
            "explanation": "Create a node whose next is the list built so far, then make it the new head."
          },
          {
            "code": "const next = current.next;",
            "explanation": "Save the rest of the list before changing any pointer, or it is lost."
          },
          {
            "code": "current.next = previous;",
            "explanation": "Flip this node to point backwards."
          },
          {
            "code": "previous = current; current = next;",
            "explanation": "Advance both pointers one step along the original chain."
          },
          {
            "code": "return previous;",
            "explanation": "When current is null, previous is the old tail, which is the new head. For an empty list it is null."
          }
        ]
      },
      {
        "title": "Failure case: detect a cycle before it hangs your loop",
        "code": "function node(value, next = null) {\n  return { value, next };\n}\nfunction hasCycle(head) {\n  let slow = head;\n  let fast = head;\n  while (fast !== null && fast.next !== null) {\n    slow = slow.next;\n    fast = fast.next.next;\n    if (slow === fast) return true;\n  }\n  return false;\n}\nfunction safeToArray(head, limit = 1000) {\n  const out = [];\n  for (let n = head; n !== null; n = n.next) {\n    if (out.length >= limit) throw new Error(\"list longer than \" + limit + \", possible cycle\");\n    out.push(n.value);\n  }\n  return out;\n}\nconst c = node(3);\nconst list = node(1, node(2, c));\nconsole.log(hasCycle(list), safeToArray(list));\nc.next = list.next;\nconsole.log(hasCycle(c), hasCycle(null));\ntry { safeToArray(list, 50); } catch (error) { console.log(error.message); }",
        "explanation": "hasCycle (Floyd's tortoise and hare) is O(n) time and O(1) space: the fast pointer moves two steps, the slow one step, and they can only meet inside a loop; a Set of visited nodes would also work but costs O(n) space. safeToArray shows a second defense, a hard cap that fails with an actionable message. Output: `false [ 1, 2, 3 ]`, `true false`, then `list longer than 50, possible cycle`."
      }
    ],
    "howItWorks": "Insert after node `p`: create `n`, set `n.next = p.next`, then `p.next = n`. Delete after `p`: set `p.next = p.next.next`, which unlinks the node (garbage collection or a free call reclaims it). Using a **dummy head** (a fake node before the real head) lets inserting or deleting at the front use the same code as everywhere else.\n\nThe **fast and slow pointer** trick: advance one pointer by 1 and another by 2. When fast reaches the end, slow is at the middle. If the list has a cycle, fast laps slow and they meet.",
    "diagram": "  head\n   |\n   v\n [1|*]-->[2|*]-->[3|*]-->null\n\n insert 9 after 2:\n [1|*]-->[2|*]-->[3|*]-->null\n            \\      ^\n             [9|*]-+   (1) 9.next = 2.next  (2) 2.next = 9",
    "whyItExists": "Arrays make insertion in the middle expensive because everything shifts. A linked list makes it a constant-time pointer change when you hold the spot, and grows one node at a time with no big copy. The trade-off is slow lookup and poor cache behavior, so arrays remain the default.",
    "whenToUse": "Use a linked structure when you frequently insert or remove at known positions and never need random access: LRU caches, queues with cheap dequeue, free lists, undo chains. In interviews and low-level code it is the pattern for in-place pointer work.",
    "whenNotToUse": "Do not use one when you need index access, sorting, binary search or fast scanning; arrays win on all of those. In JavaScript and Python, a plain array or `collections.deque` is almost always better than a hand-rolled list, with less code and fewer bugs.",
    "commonMistakes": [
      "Overwriting `node.next` before saving it, which silently drops the rest of the list.",
      "Not handling the empty list, a single node or removal of the head; use a dummy head.",
      "Forgetting to update the tail pointer (or the previous pointer in a doubly linked list) after an insert or delete.",
      "Assuming insertion is O(1) without a reference to the node; finding the spot is still O(n).",
      "Creating an accidental cycle and looping forever; add a detection or a step cap in anything that traverses untrusted structure.",
      "Reaching for a linked list in app code where an array would be simpler and faster."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw a three-node singly linked list and show, step by step, inserting a node in the middle and deleting the head. Compare the cost of each operation with an array."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement `removeValue(head, value)` using a dummy head, and `middle(head)` using fast and slow pointers. Test with empty, one-node and head-removal cases."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build an LRU cache from a Map plus a doubly linked list with `get` and `put` both O(1) and a fixed capacity. Print the eviction order after a sequence of operations."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: create a cycle, a lost-tail bug (swap the two insert lines) and a null-dereference on a one-node list. Show each failure, then add cycle detection and the tests that catch each."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record, \"Linked list or array?\": the operations you need, complexity table for both, cache-locality caveat, and the rule you apply in real code."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between an array and a linked list?",
        "answer": "An array gives O(1) access by index and fast scans because items are contiguous, but inserting in the middle shifts elements. A linked list gives O(1) insert or delete at a held node but O(n) lookup and poorer cache behavior. Arrays are the default; lists win only for specific insertion-heavy patterns."
      },
      {
        "question": "How do you reverse a singly linked list in place?",
        "answer": "Walk the list with three references: previous, current and next. For each node, save its next, point it at previous, then advance both. It is O(n) time and O(1) space, and returns previous as the new head."
      },
      {
        "question": "How do you detect a cycle, and what is the cost?",
        "answer": "Floyd's fast and slow pointers: if they ever meet there is a cycle. It uses O(n) time and O(1) space, versus O(n) space for a visited Set. In production traversal code I also add a maximum step count so a corrupt structure fails loudly."
      },
      {
        "question": "Why is an LRU cache built from a hash map and a doubly linked list?",
        "answer": "The map finds an entry in O(1). The doubly linked list keeps entries in recency order, and because the map holds node references, moving a node to the front or evicting the tail is O(1) too. A single-direction list could not unlink a node without finding its predecessor."
      },
      {
        "question": "A queue implemented as a singly linked list with only a head pointer is slow to enqueue. Fix it.",
        "answer": "Enqueue at the tail needs O(n) to find it. Keep a tail pointer so enqueue at the tail and dequeue at the head are both O(1). Update the tail on every enqueue and reset both pointers when the list becomes empty."
      },
      {
        "question": "When would you refuse to use a linked list in a code review?",
        "answer": "When code uses it for random access, sorting, or small collections in a language with good arrays and deques. The extra pointer handling adds bug risk and is usually slower in practice because of cache misses. I would ask for a benchmark or a concrete operation that justifies it."
      }
    ],
    "relatedTopics": [
      "stacks-and-queues",
      "arrays-and-strings",
      "hash-maps-and-sets",
      "graphs"
    ],
    "keywords": [
      "linked list",
      "node",
      "pointer",
      "doubly linked",
      "cycle detection",
      "fast slow pointers",
      "reverse list"
    ]
  },
  {
    "id": "stacks-and-queues",
    "title": "Stacks and queues",
    "level": "beginner",
    "description": "Data structures and algorithms: last-in-first-out and first-in-first-out collections used for undo, parsing, graph search and job processing, plus how queues fail under load.",
    "explanation": "A **stack** is **last in, first out (LIFO)**: you **push** and **pop** at the same end, so the most recent item comes out first. A **queue** is **first in, first out (FIFO)**: you **enqueue** at the back and **dequeue** from the front, so items are handled in arrival order. A **priority queue** is different: the highest-priority item comes out first.\n\nBoth give O(1) for their main operations, if built right. A JavaScript array is a fine stack (`push`, `pop` are amortized O(1)). It is a poor queue: `shift()` is O(n) because items move. A queue needs a head index, a linked list or a ring buffer. Python's `collections.deque` gives O(1) at both ends.\n\nWhere you meet them. **Stacks**: the call stack (and why deep recursion overflows), undo, back button, matching brackets, parsing expressions, depth-first search. **Queues**: breadth-first search, rate limiting, work queues, message brokers, request buffers, print jobs. Under stress, ask: **bounded or unbounded**, what happens when full, and how does **backpressure** (telling producers to slow down) work? Job queues with retries are commonly **at-least-once**, so consumers must be idempotent.\n\n**What actually goes wrong in production**\n1. **Unbounded queue, then memory blowup.** Producers are faster than consumers, the queue grows without limit and the process is killed, losing every queued job. Handle: set a maximum size and reject or block when full, expose queue depth as a metric, and alert on growing age of the oldest item.\n2. **Poison message.** One job always throws, is retried forever, and blocks everything behind it. Handle: cap retries and move it to a dead-letter queue for inspection.\n3. **Stack overflow from deep recursion or unbalanced input.** A recursive parser on a deeply nested payload from a customer crashes the process. Handle: use an explicit stack with a depth limit, reject input beyond it, and pop only after checking the stack is not empty.",
    "analogy": "A stack is a pile of plates: you take the one you put on last. A queue is the line at a shop: the person who arrived first is served first.",
    "examples": [
      {
        "title": "Balanced brackets with a stack (runnable)",
        "code": "function isBalanced(text) {\n  const pairs = { \")\": \"(\", \"]\": \"[\", \"}\": \"{\" };\n  const stack = [];\n  for (const char of text) {\n    if (char === \"(\" || char === \"[\" || char === \"{\") {\n      stack.push(char);\n    } else if (char in pairs) {\n      if (stack.pop() !== pairs[char]) return false;\n    }\n  }\n  return stack.length === 0;\n}\nconsole.log(isBalanced(\"{[()]}\"));\nconsole.log(isBalanced(\"{[(])}\"));\nconsole.log(isBalanced(\"((\"));\nconsole.log(isBalanced(\")\"));\nconsole.log(isBalanced(\"\"));",
        "explanation": "Time O(n), space O(n) in the worst case (all openers). Output: true, false, false, false, true. Three failure shapes are covered: wrong order (`{[(])}`), unclosed openers (`((`, caught by the final length check) and a closer with nothing open (`)`, where `pop()` on an empty array returns undefined, which never equals a bracket).",
        "walkthrough": [
          {
            "code": "const pairs = { \")\": \"(\", \"]\": \"[\", \"}\": \"{\" };",
            "explanation": "Map each closing bracket to the opener it must match."
          },
          {
            "code": "stack.push(char);",
            "explanation": "Remember every opener; the most recent one must be closed first, which is exactly LIFO."
          },
          {
            "code": "if (stack.pop() !== pairs[char]) return false;",
            "explanation": "A closer must match the most recent opener. An empty stack yields undefined, so a stray closer also fails."
          },
          {
            "code": "return stack.length === 0;",
            "explanation": "Anything left on the stack is an opener that was never closed."
          },
          {
            "code": "console.log(isBalanced(\"\"));",
            "explanation": "The empty string is balanced; always test empty input."
          }
        ]
      },
      {
        "title": "Failure case: a bounded queue that pushes back",
        "code": "class BoundedQueue {\n  constructor(capacity) {\n    this.capacity = capacity;\n    this.items = [];\n    this.head = 0;\n  }\n  get size() {\n    return this.items.length - this.head;\n  }\n  enqueue(item) {\n    if (this.size >= this.capacity) return false;\n    this.items.push(item);\n    return true;\n  }\n  dequeue() {\n    if (this.size === 0) return undefined;\n    const item = this.items[this.head];\n    this.items[this.head++] = undefined;\n    if (this.head > 32 && this.head * 2 > this.items.length) {\n      this.items = this.items.slice(this.head);\n      this.head = 0;\n    }\n    return item;\n  }\n}\nconst queue = new BoundedQueue(3);\nconst results = [1, 2, 3, 4, 5].map((job) => queue.enqueue(job));\nconsole.log(results, queue.size);\nconsole.log(queue.dequeue(), queue.dequeue(), queue.enqueue(6), queue.size);\nconsole.log(new BoundedQueue(1).dequeue());",
        "explanation": "Enqueue is O(1); dequeue is amortized O(1) because the array is compacted only when more than half of it is dead space (a plain shift would be O(n) each). Space is bounded by capacity plus compaction slack. The failure case is overload: jobs 4 and 5 are refused (`false`) so the caller can retry later, return an error or slow down, instead of the queue silently growing. Output: `[ true, true, true, false, false ] 3`, then `1 2 true 2`, then `undefined`. It is in memory, so a crash loses its contents."
      }
    ],
    "howItWorks": "A stack needs one pointer, the top. Push adds at the top, pop removes from the top; an array's end does both in constant time. A queue needs two ends. A **ring buffer** keeps a fixed array and two indexes (head and tail) that wrap around with modulo, so enqueue and dequeue never shift anything and capacity is fixed. A **linked list** with head and tail pointers gives the same costs with growable size.\n\nBreadth-first search uses a queue (nearest first); depth-first search uses a stack or recursion (deep first).",
    "whyItExists": "Many problems are naturally about order of handling: undo needs the most recent action first, fairness needs the oldest request first. These two structures encode the order in the data structure so the code cannot get it wrong. A queue also decouples producers from consumers so a spike does not take down the slow side.",
    "whenToUse": "Use a stack for undo, nested structure matching, expression parsing and depth-first walks. Use a queue for fair processing, breadth-first search, buffering bursts and background jobs.",
    "whenNotToUse": "Do not use a queue when callers need an immediate answer and the work is fast; a direct call is simpler. Use a priority queue when some work is urgent. For durability use a broker or a job table.",
    "commonMistakes": [
      "Using `array.shift()` as a queue on large arrays; it is O(n) per dequeue.",
      "Popping from an empty stack or dequeuing from an empty queue without checking, and treating `undefined` as valid data.",
      "Unbounded in-memory queues with no depth metric, so overload shows up as an out-of-memory crash.",
      "Retrying a failing message forever with no retry cap or dead-letter queue.",
      "Assuming a queue gives exactly-once processing; most give at-least-once, so handlers must tolerate duplicates.",
      "Using deep recursion on customer-controlled input instead of an explicit stack with a depth limit."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Say whether each is a stack or queue and why: browser back button, print spooler, undo in an editor, call stack, breadth-first search, depth-first search. Draw three pushes and two pops on a stack."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a stack with `push`, `pop`, `peek` and `min` all in O(1), and a queue built from two stacks. Test with empty and single-item cases."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a job runner that takes tasks from an in-memory bounded queue, processes them with a limited number of concurrent workers, retries a failed task up to 3 times, then moves it to a dead-letter list. Print queue depth after each step."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: make producers 10x faster than the consumer with an unbounded queue and watch memory grow; then add the bound and backpressure. Also send a job that always throws and show it blocking the line before the retry cap."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook for a queue-backed integration: how to read depth and oldest-message age, what to do when depth keeps growing, how to inspect and replay the dead-letter queue, and the idempotency rule for consumers."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between a stack and a queue, and where does each appear in real systems?",
        "answer": "A stack is last in, first out and a queue is first in, first out. Stacks appear in the call stack, undo and depth-first search; queues appear in breadth-first search, rate limiting, job systems and message brokers. The structure encodes the order in which work is handled."
      },
      {
        "question": "How would you implement a queue efficiently in JavaScript?",
        "answer": "Avoid `shift()` on large arrays. Keep a head index and advance it on dequeue, compacting occasionally, or use a ring buffer or linked list with head and tail pointers. All give O(1) enqueue and amortized or constant O(1) dequeue."
      },
      {
        "question": "Producers are overwhelming a consumer and the queue keeps growing. What do you do?",
        "answer": "First make it visible: measure depth and age of the oldest item. Then apply backpressure by bounding the queue and rejecting or slowing producers, scale consumers if the work is parallelizable, and find why consumers are slow. Dropping or shedding low-value work is better than running out of memory."
      },
      {
        "question": "A single bad message keeps crashing your consumer. How do you handle it?",
        "answer": "Cap retries with backoff, then route the message to a dead-letter queue with its error, so the rest of the queue flows. Alert on dead-letter growth and replay once fixed."
      },
      {
        "question": "Why must queue consumers usually be idempotent?",
        "answer": "Brokers commonly guarantee at-least-once delivery: a message can be redelivered if an acknowledgement is lost or a consumer crashes after doing the work. Without idempotency, you charge twice or send two emails. Use a unique message id or a natural key and record what was processed."
      },
      {
        "question": "When would you pick a priority queue over a FIFO queue?",
        "answer": "When some work is more urgent or more valuable than older work, such as paid customers' jobs or short tasks first. A heap-backed priority queue gives O(log n) insert and remove. The cost is that low-priority items can starve, so I would add aging or a reserved share."
      }
    ],
    "relatedTopics": [
      "linked-lists",
      "arrays-and-strings",
      "heaps-and-priority-queues",
      "graphs",
      "recursion-and-backtracking"
    ],
    "keywords": [
      "stack",
      "queue",
      "lifo",
      "fifo",
      "deque",
      "backpressure",
      "dead letter queue",
      "ring buffer"
    ]
  },
  {
    "id": "binary-trees-and-bsts",
    "title": "Binary trees and BSTs",
    "level": "beginner",
    "description": "Data structures and algorithms: tree shaped data where each node has up to two children, and sorted trees that search fast until they go lopsided.",
    "explanation": "A **tree** is nodes connected downward from one **root**. A **binary tree** gives each node at most two children, **left** and **right**. A node with no children is a **leaf**. The **height** is the number of edges on the longest root-to-leaf path. Tree-shaped data is everywhere in customer work: org charts, file systems, JSON and XML documents, UI component trees, and the indexes inside databases.\n\nA **binary search tree** (BST) adds one rule: for every node, everything in its left subtree is smaller and everything in its right subtree is larger. To search, compare with the current node and go left or right, discarding about half the remaining nodes each step. Search, insert and delete cost **O(h)**, where h is the height.\n\nThe catch is that h depends on insertion order. Random inserts give a height near log n, so operations are O(log n). Inserting already-sorted data (ids from an export, timestamps) makes every node a right child: the tree becomes a linked list, h = n, and every operation is O(n). **Self-balancing** trees (AVL, red-black) rotate nodes after inserts to keep h near log n. In practice you use a database index or a library's sorted structure, not your own.\n\nThe **traversals** matter more than the tree itself. **In-order** (left, node, right) yields a BST's values sorted. **Pre-order** (node first) copies or serializes a tree. **Post-order** (children first) deletes a tree or computes sizes bottom-up. **Level-order** uses a queue and goes depth by depth.\n\n**What actually goes wrong in production:**\n\n- **Sorted input degenerates the tree.** A bulk import in id order turns a lookup structure into a list and latency grows with data size. Fix: use a balanced structure or library, or a sorted array if the data is static.\n- **Recursion overflows on deep trees.** A degenerate tree or a hostile deeply nested JSON document recurses once per level and throws a stack overflow. Fix: cap the depth when parsing untrusted input, or walk with an explicit stack.\n- **Duplicates and mutation surprises.** A BST that silently ignores or double-stores equal keys gives wrong counts, and deleting a node with two children is easy to get wrong. Decide the duplicate policy up front and test all delete cases.",
    "analogy": "A BST is a guessing game with 'higher or lower' hints: each answer cuts the options in half, unless someone feeds you the numbers in order and every hint says 'higher'.",
    "examples": [
      {
        "title": "Insert, search and in-order walk (O(h) per operation, O(n) in-order)",
        "code": "function insert(node, value) {\n  if (node === null) return { value, left: null, right: null };\n  if (value < node.value) node.left = insert(node.left, value);\n  else if (value > node.value) node.right = insert(node.right, value);\n  return node;\n}\n\nfunction contains(node, value) {\n  if (node === null) return false;\n  if (value === node.value) return true;\n  return contains(value < node.value ? node.left : node.right, value);\n}\n\nfunction inOrder(node, out = []) {\n  if (node === null) return out;\n  inOrder(node.left, out);\n  out.push(node.value);\n  inOrder(node.right, out);\n  return out;\n}\n\nlet root = null;\nfor (const v of [50, 30, 70, 20, 40, 60, 80, 30]) root = insert(root, v);\nconsole.log(inOrder(root));\nconsole.log(contains(root, 60), contains(root, 65));",
        "explanation": "Time is O(h) for insert and contains, O(n) for the in-order walk. Space is O(h) for the recursion stack. Equal values are ignored, so the duplicate 30 appears once.",
        "walkthrough": [
          {
            "code": "if (node === null) return { value, left: null, right: null };",
            "explanation": "The base case: an empty spot is where the new node goes. Returning the new node lets the parent link to it."
          },
          {
            "code": "if (value < node.value) node.left = insert(node.left, value);",
            "explanation": "Smaller values go into the left subtree. Assigning the result back keeps the links intact as the call unwinds."
          },
          {
            "code": "else if (value > node.value) node.right = insert(node.right, value);",
            "explanation": "Larger values go right. An equal value matches neither branch, so duplicates are dropped by policy."
          },
          {
            "code": "return contains(value < node.value ? node.left : node.right, value);",
            "explanation": "Search follows exactly one path, so it touches h nodes, not n."
          }
        ]
      },
      {
        "title": "Failure case: sorted input makes the tree a list",
        "code": "function insertIterative(root, value) {\n  const node = { value, left: null, right: null };\n  if (root === null) return node;\n  let current = root;\n  while (true) {\n    const side = value < current.value ? \"left\" : \"right\";\n    if (current[side] === null) { current[side] = node; return root; }\n    current = current[side];\n  }\n}\n\nfunction height(root) {\n  let best = 0;\n  const stack = root ? [[root, 1]] : [];\n  while (stack.length) {\n    const [node, depth] = stack.pop();\n    best = Math.max(best, depth);\n    if (node.left) stack.push([node.left, depth + 1]);\n    if (node.right) stack.push([node.right, depth + 1]);\n  }\n  return best;\n}\n\nconst n = 2000;\nconst sorted = Array.from({ length: n }, (_, i) => i);\nconst shuffled = sorted.slice().sort(() => Math.random() - 0.5);\nfor (const [label, data] of [[\"sorted\", sorted], [\"shuffled\", shuffled]]) {\n  let root = null;\n  for (const v of data) root = insertIterative(root, v);\n  console.log(label, \"height:\", height(root));\n}",
        "explanation": "Inserting 2000 sorted values gives height 2000 (every lookup is O(n)); shuffled values give a height of roughly 20 to 30. Both functions are iterative, so a degenerate tree cannot overflow the call stack: space is O(h) for height, O(1) for insert. The shuffle is demo-grade; use Fisher-Yates for real data."
      }
    ],
    "howItWorks": "A node is an object holding a value and two references. A tree is just a reference to the root, and null means empty. Every BST operation is a walk from the root: compare, pick a side, repeat.\n\n- **Insert**: search for the value and attach a new leaf where the search fell off the tree.\n- **Delete**: a leaf is removed; a node with one child is replaced by it; a node with two children takes the value of its in-order successor (smallest in the right subtree), which is then deleted.",
    "whyItExists": "Arrays give fast lookup only if sorted, but inserting into a sorted array is O(n). Hash maps give O(1) lookup but no ordering. A balanced tree gives O(log n) for search, insert and delete while keeping data ordered, so you can also do range queries and find the next larger value.",
    "whenToUse": "Use a tree when data is naturally hierarchical (files, org charts, parsed documents), or when you need ordered data with frequent inserts and range queries. In real systems this usually means a database index or a library's sorted map, not a hand-written tree.",
    "whenNotToUse": "Do not hand-roll a BST for plain key lookup: a hash map is simpler and faster. For static data, a sorted array with binary search is smaller and more cache-friendly. Avoid an unbalanced BST on data you do not control.",
    "commonMistakes": [
      "Assuming a BST is O(log n) without checking balance. Sorted or nearly sorted input (ids, timestamps) makes it O(n).",
      "Forgetting to assign the recursive call's result (node.left = insert(...)), so new nodes are never linked in.",
      "Validating a BST by comparing each node only to its children. A deep left-subtree node can still exceed an ancestor; pass min and max bounds down.",
      "Recursing on untrusted or deep trees with no depth limit, risking a stack overflow.",
      "Having no duplicate policy, so equal keys are dropped, double-inserted or sent to an arbitrary side."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the BST you get from inserting 8, 3, 10, 1, 6, 14 in that order. Write its in-order, pre-order and post-order traversals, then redraw it for the insert order 1, 3, 6, 8, 10, 14 and state both heights."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement `isValidBst(root)` using min and max bounds, plus `levelOrder(root)` using a queue. Test with a tree that looks valid locally but is not (a right child of a left child that exceeds the root)."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: parse paths like `a/b/c.txt` into a tree and print it indented, with per-folder size totals from a post-order walk."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: insert 20,000 sorted keys into a recursive BST and record the stack overflow, height and lookup time. Fix it three ways (shuffle, iterative walk, sorted array) and compare."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record 'Which ordered structure do we use?' comparing BST, balanced tree, sorted array and database index. State the workload, the choice, and when to revisit it."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the time complexity of searching a BST, and when does it degrade?",
        "answer": "It is O(h), where h is the height. Random insertion gives h near log n, but sorted insertion produces a chain with h = n, so search becomes O(n). Self-balancing trees keep h near log n."
      },
      {
        "question": "What does an in-order traversal of a BST produce, and why is that useful?",
        "answer": "The values in sorted order, since left values are smaller and right values larger. It gives sorted output without a separate sort and underlies range queries."
      },
      {
        "question": "How do you check whether a binary tree is a valid BST?",
        "answer": "Walk it with an allowed range per node: going left tightens the upper bound, going right tightens the lower bound. Checking only parent and child is a classic bug. Alternatively, an in-order walk must be strictly increasing."
      },
      {
        "question": "A customer imports a million records by id order into your in-memory index and lookups get slower as it grows. What happened and what do you do?",
        "answer": "Most likely an unbalanced BST degenerated into a list because of ordered inserts. I would confirm by measuring height, then switch to a balanced or library structure, or a sorted array if the data is static, and add a test that inserts sorted data and asserts a height bound."
      },
      {
        "question": "How does deleting a node with two children work?",
        "answer": "Replace its value with its in-order successor (minimum of the right subtree), then delete that successor, which has at most one child."
      },
      {
        "question": "When would you choose a hash map, a sorted array or a tree?",
        "answer": "A hash map for exact-key lookup, a sorted array with binary search for static data, and a balanced tree (usually a database index) for ordered iteration, range queries and frequent inserts together."
      }
    ],
    "relatedTopics": [
      "recursion-and-backtracking",
      "heaps-and-priority-queues",
      "graphs",
      "sorting-and-searching"
    ],
    "keywords": [
      "binary tree",
      "BST",
      "traversal",
      "balanced tree",
      "height",
      "in-order"
    ]
  },
  {
    "id": "heaps-and-priority-queues",
    "title": "Heaps and priority queues",
    "level": "beginner",
    "description": "Data structures and algorithms: a structure that always hands you the smallest (or largest) item first, used for top-k, scheduling and shortest paths.",
    "explanation": "A **priority queue** is an abstract interface: add items with a priority, and always remove the one with the best priority, not the oldest. A **binary heap** is the usual implementation: a complete binary tree stored in a plain array. In a **min-heap** every parent is less than or equal to its children, so the smallest item is always at index 0. A max-heap is the mirror image.\n\nThe array layout needs no pointers. For the item at index i, the parent is at `floor((i - 1) / 2)` and the children are at `2i + 1` and `2i + 2`. **Push** appends at the end and **sifts up**, swapping with the parent while smaller. **Pop** takes index 0, moves the last item to the root, and **sifts down**, swapping with the smaller child. Both take **O(log n)**; peeking at the minimum is O(1); building a heap from n items is O(n).\n\nThe big uses are **top-k** (keep a min-heap of size k and evict the smallest when it grows: O(n log k) time, O(k) memory, and it works on a stream you cannot hold in memory), **scheduling** (next job by priority or by due time), **merging k sorted lists**, and **Dijkstra's shortest path**. A heap is only partially ordered: finding an arbitrary item is O(n), which is why it is cheaper than a full sort. JavaScript has no built-in heap; Python has `heapq`.\n\n**What actually goes wrong in production:**\n\n- **Wrong direction.** Using a min-heap when you need the top-k largest, or the reverse. For the k largest, keep a min-heap of size k: the root is the weakest of the current winners. Test with a tiny input where you know the answer.\n- **Priorities that change.** Heaps cannot update an item cheaply, and stale entries break schedulers. Fix: push a new entry and skip stale ones when popped (lazy deletion).\n- **Unstable ordering and bad comparators.** Equal priorities pop in arbitrary order, which surprises customers who expect first-in first-out. Add a sequence number as a tiebreaker. A comparator that subtracts mixed or non-numeric values (NaN) corrupts the heap silently.",
    "analogy": "A hospital emergency room: the most urgent patient is seen next, but the waiting room is not a sorted list, only the next patient is guaranteed.",
    "examples": [
      {
        "title": "A min-heap with push and pop (O(log n) each)",
        "code": "class MinHeap {\n  constructor() { this.items = []; }\n  get size() { return this.items.length; }\n  peek() { return this.items[0]; }\n  push(value) {\n    const a = this.items;\n    a.push(value);\n    let i = a.length - 1;\n    while (i > 0) {\n      const parent = (i - 1) >> 1;\n      if (a[parent] <= a[i]) break;\n      [a[parent], a[i]] = [a[i], a[parent]];\n      i = parent;\n    }\n  }\n  pop() {\n    const a = this.items;\n    if (a.length === 0) return undefined;\n    const top = a[0];\n    const last = a.pop();\n    if (a.length > 0) {\n      a[0] = last;\n      let i = 0;\n      while (true) {\n        let smallest = i;\n        for (const c of [2 * i + 1, 2 * i + 2]) if (c < a.length && a[c] < a[smallest]) smallest = c;\n        if (smallest === i) break;\n        [a[smallest], a[i]] = [a[i], a[smallest]];\n        i = smallest;\n      }\n    }\n    return top;\n  }\n}\n\nconst heap = new MinHeap();\n[5, 3, 8, 1, 9, 2].forEach((v) => heap.push(v));\nconst out = [];\nwhile (heap.size) out.push(heap.pop());\nconsole.log(out, heap.pop());",
        "explanation": "Push and pop are O(log n) because each moves along one root-leaf path; space is O(n) for the array. Popping everything gives sorted output [1,2,3,5,8,9] (heap sort, O(n log n)). Popping an empty heap returns undefined, which callers must check.",
        "walkthrough": [
          {
            "code": "const parent = (i - 1) >> 1;",
            "explanation": "The tree lives in an array: the parent of index i is floor((i - 1) / 2). No node objects or pointers are needed."
          },
          {
            "code": "if (a[parent] <= a[i]) break;",
            "explanation": "Sift up stops as soon as the new item is not smaller than its parent, so the heap rule holds again."
          },
          {
            "code": "const last = a.pop(); a[0] = last;",
            "explanation": "To remove the root, move the last item into its place. This keeps the tree complete (no holes) and breaks only the root's ordering."
          },
          {
            "code": "for (const c of [2 * i + 1, 2 * i + 2]) if (c < a.length && a[c] < a[smallest]) smallest = c;",
            "explanation": "Sift down picks the smaller of the two children, with bounds checks for nodes that have fewer than two."
          }
        ]
      },
      {
        "title": "Top-k largest from a stream, with input validation",
        "code": "class MinHeap {\n  constructor() { this.items = []; }\n  get size() { return this.items.length; }\n  push(v) {\n    const a = this.items; a.push(v);\n    for (let i = a.length - 1; i > 0;) {\n      const p = (i - 1) >> 1;\n      if (a[p] <= a[i]) break;\n      [a[p], a[i]] = [a[i], a[p]]; i = p;\n    }\n  }\n  pop() {\n    const a = this.items, top = a[0], last = a.pop();\n    if (a.length) {\n      a[0] = last;\n      for (let i = 0;;) {\n        let s = i;\n        for (const c of [2 * i + 1, 2 * i + 2]) if (c < a.length && a[c] < a[s]) s = c;\n        if (s === i) break;\n        [a[s], a[i]] = [a[i], a[s]]; i = s;\n      }\n    }\n    return top;\n  }\n}\n\nfunction topK(stream, k) {\n  if (!Number.isInteger(k) || k < 1) throw new RangeError(\"k must be a positive integer\");\n  const heap = new MinHeap();\n  for (const x of stream) {\n    if (typeof x !== \"number\" || Number.isNaN(x)) continue;\n    heap.push(x);\n    if (heap.size > k) heap.pop();\n  }\n  return heap.items.slice().sort((a, b) => b - a);\n}\n\nconsole.log(topK([4, 9, 1, 7, NaN, 12, 3, \"x\", 8], 3));\nconsole.log(topK([5, 2], 10));\ntry { topK([1, 2], 0); } catch (e) { console.log(e.name + \": \" + e.message); }",
        "explanation": "Time is O(n log k) and extra space is O(k), so a million-item stream needs only k slots. It prints [12,9,8], then [5,2] when k exceeds the input, then the RangeError for k = 0. Bad items (NaN, strings) are skipped instead of corrupting the heap's comparisons. Skipping silently is a policy choice; in a real integration, count and report skipped rows."
      }
    ],
    "howItWorks": "The heap is a complete binary tree: every level is full except possibly the last, which fills left to right. That shape is what lets an array store it with index arithmetic and guarantees height floor(log2 n).\n\nSift up after push: swap with the parent while smaller. Sift down after pop: swap with the smaller child until in place. **Heapify** (build from an unsorted array) sifts down from the last parent to the root and totals O(n).",
    "whyItExists": "Sorting everything just to read the smallest few items wastes work, and scanning for the minimum each time is O(n) per request. A heap gives the next-best item in O(log n) and lets you maintain a running top-k in bounded memory, which is what schedulers, rankers and graph algorithms need.",
    "whenToUse": "Use a heap for top-k, for always processing the most urgent or earliest-due item, for merging sorted streams, and inside Dijkstra's algorithm: whenever you repeatedly need only the best item while items keep arriving.",
    "whenNotToUse": "If you need the whole list sorted once, just sort it. If you need lookups of arbitrary items, updates by key, or range queries, use a map or an ordered tree. For a handful of items a linear scan is simpler and fast enough.",
    "commonMistakes": [
      "Using a max-heap (or the wrong direction) for top-k. Keep a min-heap of size k for the k largest.",
      "Comparing values that can be NaN, strings or mixed types by subtraction, which corrupts ordering.",
      "Expecting a heap to be sorted. Only the root is guaranteed.",
      "Updating an item's priority in place with no way to re-sift it, leaving the heap invalid. Push a new entry and discard stale ones on pop.",
      "Ignoring ties, so equal-priority jobs run in surprising order. Add a sequence number as a tiebreaker."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the min-heap after pushing 7, 4, 9, 1, 3 one at a time, showing the array after each push. Then show it after one pop."
      },
      {
        "difficulty": "Medium",
        "prompt": "Make the heap take a comparator function so it works as a min-heap or max-heap and orders objects like `{ priority, seq }`. Test that equal priorities pop in insertion order."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a job scheduler that holds jobs with a due time and, given a clock value, runs all jobs that are due in order. Support cancelling a job by id using lazy deletion."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: feed top-k NaN, undefined, strings, k = 0, k larger than the input, and 5 million numbers. Compare heap and full-sort behaviour and memory."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page README for the priority queue module: interface, complexity per operation, tie-breaking rule, cancel policy, and the tests proving each."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How does a heap differ from a sorted array and from a BST?",
        "answer": "A heap guarantees only the minimum at the root, so push and pop are O(log n) with a plain array. A sorted array gives full order but O(n) inserts. A balanced BST gives full order and O(log n), but is more complex and slower if you only need the next best item."
      },
      {
        "question": "How do you find the k largest of a huge stream?",
        "answer": "Keep a min-heap of size k. For each item push it, and if the size exceeds k pop the minimum. At the end the heap holds the k largest. It is O(n log k) time and O(k) memory, and it works without holding the stream in memory."
      },
      {
        "question": "Why is building a heap from n items O(n) rather than O(n log n)?",
        "answer": "Sift down from the last parent to the root. Most nodes are near the bottom and move a level or two; few move log n. The total converges to O(n)."
      },
      {
        "question": "A customer's scheduler must support changing a job's priority. What do you do?",
        "answer": "A plain heap cannot update in place cheaply. I would push a new entry and mark the old one stale, skipping stale entries on pop. If updates are frequent, use an indexed heap that tracks positions, or a database table with an index."
      },
      {
        "question": "Equal-priority jobs are running in the wrong order. Why?",
        "answer": "Binary heaps are not stable: ties come out in arbitrary order. Add a monotonically increasing sequence number and compare by (priority, sequence) so ties are first-in first-out."
      },
      {
        "question": "Where are heaps used in real systems?",
        "answer": "Schedulers and timers, merging sorted log files, top-k ranking, expiry queues, and Dijkstra's algorithm. Libraries expose them as priority queues, such as Python's heapq or Java's PriorityQueue."
      }
    ],
    "relatedTopics": [
      "binary-trees-and-bsts",
      "sorting-and-searching",
      "graphs",
      "arrays-and-strings"
    ],
    "keywords": [
      "heap",
      "priority queue",
      "top-k",
      "min-heap",
      "sift down",
      "scheduler"
    ]
  },
  {
    "id": "graphs",
    "title": "Graphs",
    "level": "beginner",
    "description": "Data structures and algorithms: nodes connected by edges, used for maps, dependencies and relationships, with BFS, DFS and cycle detection.",
    "explanation": "A **graph** is a set of **nodes** (vertices) joined by **edges**. Edges can be **directed** (A depends on B, not the reverse) or **undirected** (friendship), and may carry **weights** (distance, cost). A **path** is a sequence of edges; a **cycle** is a path that returns to its start. A **DAG** is a directed graph with no cycles. Most real data is a graph: service dependencies, build steps, org and permission models, road networks, and the relationships a customer's data model hides in foreign keys.\n\nStore a graph as an **adjacency list**: a map from each node to its neighbours. It uses O(V + E) space and suits sparse graphs (most real ones). An **adjacency matrix** uses O(V^2) space and only pays off for small dense graphs. Both walks need a **visited set**, because graphs can loop back.\n\nThe two basic walks both cost **O(V + E)** time. **BFS** (breadth-first) uses a queue and explores in rings, so it finds the **fewest-edges path** in an unweighted graph. **DFS** (depth-first) uses a stack or recursion and goes deep first; it is the tool for cycle detection, connected components and **topological sort** (ordering a DAG so every dependency comes before its dependents; also done with Kahn's algorithm, which repeatedly removes nodes with no incoming edges). With **weights**, BFS is wrong: use **Dijkstra** (needs non-negative weights, built on a priority queue) or Bellman-Ford if weights can be negative.\n\n**What actually goes wrong in production:**\n\n- **Cycles in dependency data.** A customer's 'depends on' data contains A to B to A, and your deploy ordering or recursive resolver loops forever or overflows. Fix: detect cycles up front (Kahn's algorithm leaves nodes unprocessed), and report the nodes involved in the error message.\n- **Missing visited tracking or marking too late.** Marking a node visited when popped, not when queued, lets it enter the queue many times. Mark on enqueue.\n- **Scale and shape surprises.** Real graphs may have millions of edges or a hub with a million neighbours. Recursive DFS overflows on long chains; use an explicit stack. Dangling edges to nodes with no entry crash naive code, so treat them as having no neighbours and flag them.",
    "analogy": "A subway map: stations are nodes, tracks are edges, and 'fewest stops' is a BFS. A broken map where two lines lead into each other forever is a cycle.",
    "examples": [
      {
        "title": "Shortest path with BFS (O(V + E) time, O(V) space)",
        "code": "function shortestPath(graph, start, goal) {\n  const cameFrom = new Map([[start, null]]);\n  const queue = [start];\n  for (let head = 0; head < queue.length; head++) {\n    const node = queue[head];\n    if (node === goal) break;\n    for (const next of graph[node] ?? []) {\n      if (!cameFrom.has(next)) {\n        cameFrom.set(next, node);\n        queue.push(next);\n      }\n    }\n  }\n  if (!cameFrom.has(goal)) return null;\n  const path = [];\n  for (let n = goal; n !== null; n = cameFrom.get(n)) path.unshift(n);\n  return path;\n}\n\nconst graph = {\n  api: [\"auth\", \"db\"],\n  auth: [\"db\", \"cache\"],\n  db: [],\n  cache: [\"db\"],\n  worker: [\"queue\"],\n};\nconsole.log(shortestPath(graph, \"api\", \"cache\"));\nconsole.log(shortestPath(graph, \"api\", \"worker\"));",
        "explanation": "Each node enters the queue at most once and each edge is looked at once: O(V + E) time, O(V) space. The first call prints [api, auth, cache]. The second prints null because worker is not reachable, which is the 'no path' case callers must handle.",
        "walkthrough": [
          {
            "code": "const cameFrom = new Map([[start, null]]);",
            "explanation": "One map does two jobs: it is the visited set and it remembers each node's parent so the path can be rebuilt."
          },
          {
            "code": "for (let head = 0; head < queue.length; head++)",
            "explanation": "The array acts as a FIFO queue. Moving a head index avoids the O(n) cost of Array.shift()."
          },
          {
            "code": "for (const next of graph[node] ?? [])",
            "explanation": "A node with no entry is treated as having no neighbours instead of crashing on a dangling reference."
          },
          {
            "code": "if (!cameFrom.has(next)) { cameFrom.set(next, node); queue.push(next); }",
            "explanation": "Mark on enqueue. Because BFS explores in rings, the first time a node is reached is via a shortest path."
          }
        ]
      },
      {
        "title": "Failure case: dependency order and cycle detection (Kahn's algorithm)",
        "code": "function buildOrder(dependsOn) {\n  const nodes = new Set(Object.keys(dependsOn));\n  for (const deps of Object.values(dependsOn)) for (const d of deps) nodes.add(d);\n  const remaining = new Map();\n  const dependents = new Map();\n  for (const n of nodes) { remaining.set(n, 0); dependents.set(n, []); }\n  for (const [n, deps] of Object.entries(dependsOn)) {\n    for (const d of deps) {\n      remaining.set(n, remaining.get(n) + 1);\n      dependents.get(d).push(n);\n    }\n  }\n  const ready = [...nodes].filter((n) => remaining.get(n) === 0);\n  const order = [];\n  while (ready.length) {\n    const n = ready.pop();\n    order.push(n);\n    for (const m of dependents.get(n)) {\n      remaining.set(m, remaining.get(m) - 1);\n      if (remaining.get(m) === 0) ready.push(m);\n    }\n  }\n  if (order.length < nodes.size) {\n    const stuck = [...nodes].filter((n) => !order.includes(n));\n    throw new Error(\"Dependency cycle involving: \" + stuck.join(\", \"));\n  }\n  return order;\n}\n\nconsole.log(buildOrder({ app: [\"lib\", \"db\"], lib: [\"util\"], db: [] }));\ntry { buildOrder({ a: [\"b\"], b: [\"c\"], c: [\"b\"], d: [] }); } catch (e) { console.log(e.message); }",
        "explanation": "Time is O(V + E) for building and processing (the error-path filter uses includes, O(V^2) worst case; use a Set at scale). The first call prints a valid order such as [db, util, lib, app]. In the second, b and c depend on each other, so they never reach zero unmet dependencies; the function throws 'Dependency cycle involving: a, b, c'. Note a is reported only because the cycle blocks it; a real tool should trace the actual loop."
      }
    ],
    "howItWorks": "Both traversals share one skeleton: put the start node in a container, then repeatedly take a node out and add its unvisited neighbours. A **queue** gives BFS, a **stack** gives DFS, and a **min-heap** keyed by distance so far gives Dijkstra. For shortest paths, store each node's parent when first reached and walk back from the goal. For topological sort, count unmet dependencies per node; nodes that never reach zero mean a cycle.",
    "whyItExists": "Relationships between things do not fit rows or trees: a service can depend on several others, and many things can share one dependency. Graphs give a common model and a small set of algorithms (reachability, shortest path, ordering, cycle detection) that answer most of those questions.",
    "whenToUse": "Use a graph model for dependencies and build order, routing and recommendations, permission inheritance, impact analysis ('what breaks if this service goes down'), and any 'is X connected to Y' question. ",
    "whenNotToUse": "Do not reach for a graph when the data is a strict hierarchy (a tree is simpler) or just a flat list with lookups (a map). For huge persistent relationship data with deep traversals, consider a graph database or recursive SQL rather than loading it into memory.",
    "commonMistakes": [
      "Forgetting a visited set, so cycles cause infinite loops.",
      "Marking nodes visited on dequeue instead of enqueue, which adds duplicates to the queue and wastes time and memory.",
      "Using queue.shift() on a large array in BFS, which is O(n) per call and makes the walk quadratic.",
      "Using BFS for weighted shortest paths, or Dijkstra with negative weights.",
      "Adding only one direction of each edge in an undirected graph, so reachability is wrong.",
      "Recursive DFS on long chains with no depth guard."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take five services and their 'calls' relationships. Draw the graph, write its adjacency list, and mark which one answers 'what is affected if db goes down?' using reverse edges."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement DFS (iterative, with an explicit stack) and a `connectedComponents(graph)` function for an undirected graph. Test with an empty graph, a single node, and two separate islands."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: read a package.json-style dependency map and print the install order, detect cycles, and list every transitive dependency of one package."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: build graphs with a cycle, a self-loop, a dangling edge, a duplicate edge and a 200,000-node chain. Record how BFS, recursive DFS and topological sort behave, and fix each failure."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a runbook 'Mapping a customer's system dependencies': how to capture the data, which algorithm answers which question, what to do about cycles, and how to present results."
      }
    ],
    "interviewQuestions": [
      {
        "question": "When do you use BFS versus DFS?",
        "answer": "BFS for the fewest-edges path in an unweighted graph and for level-by-level exploration. DFS for exhaustive exploration, cycle detection, topological sort and connected components. Both are O(V + E); the difference is the container (queue vs stack) and the order of visiting."
      },
      {
        "question": "Why does a graph walk need a visited set?",
        "answer": "Graphs have cycles and multiple paths to the same node. Without it the walk loops forever or repeats work. Mark nodes on enqueue so each is processed once."
      },
      {
        "question": "How do you detect a cycle in a directed graph?",
        "answer": "Run Kahn's algorithm: if you cannot process all nodes, a cycle exists. Or run DFS tracking nodes on the current path; reaching one again means a cycle."
      },
      {
        "question": "A customer's deploy tool hangs. Their config says service A needs B and B needs A. What do you do?",
        "answer": "That is a dependency cycle in a graph that must be a DAG. I would add up-front validation with a topological sort that names the offending services before anything deploys, then work with the customer to break the loop, for example by splitting out a shared piece."
      },
      {
        "question": "Why can't you use BFS for shortest path on a road network?",
        "answer": "BFS minimizes the number of edges, not total weight, so a route with fewer roads can be much longer. Use Dijkstra with non-negative weights, or Bellman-Ford if weights can be negative."
      },
      {
        "question": "Adjacency list or matrix?",
        "answer": "A list for sparse graphs, which is most real data: O(V + E) memory. A matrix only for small dense graphs or O(1) edge checks, since it costs O(V^2) memory regardless of edges."
      }
    ],
    "relatedTopics": [
      "stacks-and-queues",
      "recursion-and-backtracking",
      "heaps-and-priority-queues",
      "binary-trees-and-bsts"
    ],
    "keywords": [
      "graph",
      "BFS",
      "DFS",
      "topological sort",
      "adjacency list",
      "cycle detection",
      "Dijkstra"
    ]
  },
  {
    "id": "recursion-and-backtracking",
    "title": "Recursion and backtracking",
    "level": "beginner",
    "description": "Data structures and algorithms: solving a problem by calling the same function on smaller pieces, and trying then undoing choices.",
    "explanation": "**Recursion** means a function calls itself on a smaller version of the same problem. Every recursive function needs a **base case** that returns without recursing, and a **recursive step** that moves strictly toward the base case. Each call gets its own **stack frame** on the **call stack**, holding its arguments and local variables, so recursion depth costs memory: depth d means O(d) space even if you allocate nothing else.\n\nRecursion fits self-similar data: trees, nested JSON, directory listings. Any recursion can be rewritten as a loop with an explicit stack that you control.\n\n**Backtracking** is recursion over *choices*. You build a candidate solution step by step: **choose** an option, **explore** by recursing, then **unchoose** (undo it) so the next option starts from a clean state. It enumerates permutations, subsets and combinations, and solves constraint problems (sudoku, scheduling). **Pruning** means abandoning a branch the moment it cannot lead to a valid answer, which is what separates a usable search from a hopeless one. Cost is still exponential in the worst case: n items give 2^n subsets and n! permutations.\n\nWhen the same subproblem repeats (naive Fibonacci), cache results by arguments: **memoization**, the doorway to dynamic programming.\n\n**What actually goes wrong in production:**\n\n- **Stack overflow.** Recursing once per element on a long list or a deeply nested document throws a stack overflow (RangeError in JavaScript, RecursionError in Python; limits vary). Fix: use an explicit stack, cap nesting depth on untrusted input, and do not rely on tail-call optimization, which most runtimes lack.\n- **Missing or wrong base case.** The function never reaches the base case on some input (a cyclic structure, a negative number) and recurses until it crashes. Fix: validate input at the edge and test the smallest and weird inputs first.\n- **Shared mutable state not undone.** In backtracking, pushing onto a shared array and forgetting to pop gives corrupted results, and pushing the shared array itself into results (instead of a copy) makes every result identical. Fix: choose, explore, unchoose in strict order, and copy when recording a result.",
    "analogy": "Exploring a maze with a ball of string: at each fork you pick a path, and at a dead end you rewind to the last fork and try another. The string is the call stack.",
    "examples": [
      {
        "title": "All permutations with backtracking (O(n * n!) time, O(n) extra space)",
        "code": "function permutations(items) {\n  const results = [];\n  const current = [];\n  const used = new Array(items.length).fill(false);\n\n  function explore() {\n    if (current.length === items.length) {\n      results.push([...current]);\n      return;\n    }\n    for (let i = 0; i < items.length; i++) {\n      if (used[i]) continue;\n      used[i] = true;\n      current.push(items[i]);\n      explore();\n      current.pop();\n      used[i] = false;\n    }\n  }\n\n  explore();\n  return results;\n}\n\nconsole.log(permutations([\"a\", \"b\", \"c\"]).map((p) => p.join(\"\")));\nconsole.log(permutations([]).length);",
        "explanation": "There are n! permutations and each is copied in O(n), so time is O(n * n!); the recursion depth and the used and current arrays are O(n). The first line prints the six orderings abc, acb, bac, bca, cab, cba. The empty input returns one empty permutation, which is the mathematically correct answer for n = 0 and a common edge case.",
        "walkthrough": [
          {
            "code": "if (current.length === items.length) { results.push([...current]); return; }",
            "explanation": "The base case: a full-length candidate is a finished answer. The spread copies it, because current will keep changing."
          },
          {
            "code": "if (used[i]) continue;",
            "explanation": "Skip items already placed in this candidate. This is the constraint that prunes duplicates."
          },
          {
            "code": "used[i] = true; current.push(items[i]);",
            "explanation": "Choose: commit to this item at the current position."
          },
          {
            "code": "explore();",
            "explanation": "Explore: recurse to fill the remaining positions."
          },
          {
            "code": "current.pop(); used[i] = false;",
            "explanation": "Unchoose: undo exactly what the choose step did, so the next loop iteration sees the same state as this one did."
          }
        ]
      },
      {
        "title": "Failure case: stack overflow on deep nesting, fixed with an explicit stack",
        "code": "function depthRecursive(value) {\n  if (!Array.isArray(value)) return 0;\n  let deepest = 0;\n  for (const child of value) deepest = Math.max(deepest, depthRecursive(child));\n  return deepest + 1;\n}\n\nfunction depthIterative(value) {\n  let deepest = 0;\n  const stack = [[value, 0]];\n  while (stack.length) {\n    const [node, depth] = stack.pop();\n    if (!Array.isArray(node)) continue;\n    deepest = Math.max(deepest, depth + 1);\n    for (const child of node) stack.push([child, depth + 1]);\n  }\n  return deepest;\n}\n\nlet nested = [];\nfor (let i = 0; i < 200000; i++) nested = [nested];\n\nconsole.log(depthRecursive([1, [2, [3]]]), depthIterative([1, [2, [3]]]));\ntry {\n  depthRecursive(nested);\n} catch (e) {\n  console.log(\"recursive failed:\", e.name);\n}\nconsole.log(\"iterative:\", depthIterative(nested));",
        "explanation": "Both versions are O(n) time. The recursive one uses O(depth) call-stack space and throws RangeError on the 200,000-level input; the iterative one keeps its stack on the heap and returns 200001. For untrusted input also reject nesting beyond a sensible limit."
      }
    ],
    "howItWorks": "Calling a function pushes a frame; returning pops it. The stack grows until a base case starts returning, then answers combine as frames unwind. An explicit-stack version keeps that stack on the heap, as large as memory allows.\n\nBacktracking walks a **decision tree** depth-first. At each level you loop over the options, and the loop body is choose, explore, unchoose. Your pruning checks decide how much of the tree you visit.",
    "whyItExists": "Many problems are defined in terms of smaller copies of themselves, and recursion states that directly. Backtracking exists because some problems have no formula: you must try combinations, and a systematic search that undoes its choices is the simplest correct way to enumerate them.",
    "whenToUse": "Use recursion for trees, nested data and divide-and-conquer where depth is small and bounded. Use backtracking for small search spaces: permutations, combinations, constraint puzzles, configuration validity checks, with pruning to cut branches early.",
    "whenNotToUse": "Avoid recursion on unbounded depth or untrusted input (use an explicit stack or a loop). Avoid naive recursion that repeats subproblems (use memoization or dynamic programming). Do not backtrack over large spaces with weak pruning: 2^40 is not a search, it is an outage. Consider a solver library or a smarter algorithm instead.",
    "commonMistakes": [
      "Writing no base case, or one the input can never reach (for example a negative n), causing infinite recursion.",
      "Pushing the shared working array into the results instead of a copy, so every result ends up identical after the later pops.",
      "Forgetting to unchoose, or undoing something different from what was chosen, which corrupts later branches.",
      "Assuming the language eliminates tail calls. Most JavaScript and Python runtimes do not, so deep recursion still overflows.",
      "Recomputing the same subproblems (naive Fibonacci is exponential) instead of caching by arguments."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Trace `factorial(4)` by hand, writing the call stack at its deepest point and the value returned by each frame as it unwinds. Name the base case and the recursive step."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement `subsets(items)` and `combinations(items, k)` with choose, explore, unchoose. Test with an empty array, k = 0, and k larger than the array length."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a function that walks a nested folder object and returns every file path whose name matches a pattern, once recursively and once with an explicit stack. Confirm they return the same results."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: nest an array 100,000 levels deep, call a recursive function on a cyclic object, and call naive Fibonacci(45). Record each failure (stack overflow, infinite recursion, time), then fix with an explicit stack, a visited set and memoization."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page team guideline: when recursion is allowed, the depth limit for untrusted input, when to convert to iteration, and how to test it (smallest, deepest, cyclic input)."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What are the two parts every recursive function needs?",
        "answer": "A base case that returns without recursing, and a recursive step that makes the problem strictly smaller so it must reach the base case. Missing either causes infinite recursion or wrong answers."
      },
      {
        "question": "What is the space cost of recursion?",
        "answer": "O(depth) for the call stack, even if the function allocates nothing else. A recursion that goes n levels deep uses O(n) space and can overflow the stack, so for long lists or untrusted input an iterative version is safer."
      },
      {
        "question": "Explain backtracking in one sentence and name its three steps.",
        "answer": "It is depth-first search over choices where you undo a choice when it leads nowhere: choose an option, explore by recursing, then unchoose to restore the state. Pruning invalid branches early is what keeps it practical."
      },
      {
        "question": "A parser in production crashes with a stack overflow on one customer's document. What do you do?",
        "answer": "Likely a deeply nested input hitting a recursive parser. Short term, enforce a maximum depth and return a clear error. Longer term, use an explicit stack if deep input is legitimate. Add a 100,000-level test so it cannot regress."
      },
      {
        "question": "How is memoization related to recursion?",
        "answer": "Memoization caches a recursive call's result by its arguments, so overlapping subproblems are computed once. It turns naive Fibonacci from exponential to linear time, at the cost of cache memory."
      },
      {
        "question": "Can every recursive algorithm be written iteratively?",
        "answer": "Yes, by managing your own stack of pending work. It is more code for tree-like problems but avoids stack limits. Pick recursion for clarity when depth is bounded, iteration when it is not."
      }
    ],
    "relatedTopics": [
      "dynamic-programming-basics",
      "binary-trees-and-bsts",
      "graphs",
      "stacks-and-queues"
    ],
    "keywords": [
      "recursion",
      "base case",
      "backtracking",
      "call stack",
      "memoization",
      "pruning"
    ]
  },
  {
    "id": "sorting-and-searching",
    "title": "Sorting and searching",
    "level": "beginner",
    "description": "Data structures and algorithms: how sorting works, which sorts to trust, and how to sort and search real data without off-by-one bugs.",
    "explanation": "**Sorting** puts items in order; **searching** finds one. Simple sorts (bubble, insertion) are **O(n^2)**. Good general sorts (**merge sort**, **quicksort**, **heap sort**) are **O(n log n)**, and that is the proven lower bound for sorting by comparison alone. Merge sort splits the list in half, sorts each half, and merges them: O(n log n) always, O(n) extra space, and **stable**. Quicksort partitions around a pivot: usually fastest in practice, O(n^2) on bad pivots, and not stable. A sort is **stable** if items with equal keys keep their original relative order, which matters when you sort by one field after another.\n\nIn practice you use the built-in sort and spend your effort on the **comparator** (the function that says which of two items comes first). Engines commonly use a hybrid of merge and insertion sort, and the language specifications of both JavaScript (since ES2019) and Python guarantee stability. JavaScript's `Array.prototype.sort` with no comparator converts items to strings and compares them as text, so `[10, 9, 1].sort()` gives `[1, 10, 9]`. Always pass a comparator for numbers, and for text shown to humans use `localeCompare`.\n\nSearching an unsorted list is **O(n)**. On a sorted array use **binary search**: check the middle, discard the half that cannot contain the target, repeat; O(log n), about 20 steps for a million items. Any monotonic yes/no condition can be binary searched, such as 'first failing build'. For key lookups use a hash map, and for huge data a database index.\n\n**What actually goes wrong in production:**\n\n- **Comparator bugs.** The default string sort misorders numbers, `a - b` breaks on NaN, undefined or huge values, and a comparator that is inconsistent (sometimes says a<b and b<a) gives engine-dependent results. Fix: write explicit comparators, handle missing values deliberately, and test with negatives, ties and nulls.\n- **Binary search off-by-one.** Wrong bounds loop forever, skip the last element, or return an arbitrary duplicate. Fix: use a fixed invariant (search in [low, high)) and test empty, one element, first, last, absent and duplicates.\n- **Searching unsorted or differently sorted data.** Binary search on data sorted by a different key or locale quietly returns wrong answers with no error. Fix: sort and search with the same comparator, and assert sortedness in tests.",
    "analogy": "Sorting a deck of cards by splitting it into piles and merging them is merge sort. Binary search is finding a name in a printed phone book: open to the middle and keep halving, but it only works because the book is sorted.",
    "examples": [
      {
        "title": "Sort objects the right way (O(n log n) time, stable)",
        "code": "const orders = [\n  { id: 1, customer: \"Zoe\", total: 40 },\n  { id: 2, customer: \"adam\", total: 120 },\n  { id: 3, customer: \"Zoe\", total: 15 },\n  { id: 4, customer: \"Adam\", total: 120 },\n];\n\nconsole.log([10, 9, 1].sort());\nconsole.log([10, 9, 1].sort((a, b) => a - b));\n\nconst sorted = orders\n  .slice()\n  .sort((a, b) => b.total - a.total || a.customer.localeCompare(b.customer));\nconsole.log(sorted.map((o) => o.id + \":\" + o.customer + \":\" + o.total));\nconsole.log(orders.map((o) => o.id));",
        "explanation": "Sorting is O(n log n) time; slice() copies in O(n) space so the original array is not mutated (sort changes the array in place). The first line prints [1,10,9], the default text ordering bug; the second prints [1,9,10]. The object sort orders by total descending, then by customer name ignoring case, giving 2 and 4 first.",
        "walkthrough": [
          {
            "code": "[10, 9, 1].sort()",
            "explanation": "With no comparator, items are compared as strings, so '10' sorts before '9'. This is the most common sorting bug in JavaScript."
          },
          {
            "code": "[10, 9, 1].sort((a, b) => a - b)",
            "explanation": "A comparator returns negative if a goes first, positive if b goes first, and zero for a tie. Subtraction works for finite numbers."
          },
          {
            "code": "orders.slice().sort(...)",
            "explanation": "sort mutates its array. Copy first when the original order matters elsewhere."
          },
          {
            "code": "b.total - a.total || a.customer.localeCompare(b.customer)",
            "explanation": "Multi-key sort: the second comparison only runs when the first returns 0. localeCompare gives human-friendly, case-aware text ordering."
          }
        ]
      },
      {
        "title": "Failure case: binary search with duplicates, empty input and a miss",
        "code": "function lowerBound(sorted, target) {\n  let low = 0;\n  let high = sorted.length;\n  while (low < high) {\n    const mid = low + ((high - low) >> 1);\n    if (sorted[mid] < target) low = mid + 1;\n    else high = mid;\n  }\n  return low;\n}\n\nfunction indexOf(sorted, target) {\n  const i = lowerBound(sorted, target);\n  return i < sorted.length && sorted[i] === target ? i : -1;\n}\n\nconst data = [1, 3, 3, 3, 7, 9];\nconsole.log(lowerBound(data, 3), indexOf(data, 3));\nconsole.log(indexOf(data, 8), lowerBound(data, 8));\nconsole.log(indexOf([], 5), lowerBound([], 5));\nconsole.log(indexOf(data, 10), indexOf(data, 0));\n\nconst unsorted = [9, 1, 7, 3];\nconsole.log(indexOf(unsorted, 3));",
        "explanation": "Time is O(log n), space O(1). The search range is the half-open interval [low, high), so the loop always shrinks and cannot run forever. lowerBound returns the first position where target could be inserted, so with duplicates it returns the first 3 (index 1); a miss still returns a useful insertion point (index 5 for 8). The last line shows the silent failure: on unsorted input it prints -1 even though 3 is present, with no error. Binary search has a precondition you must guarantee or assert."
      }
    ],
    "howItWorks": "**Merge sort**: split until pieces have one item, then merge pairs by taking the smaller front item; log n levels of O(n) work. **Quicksort**: partition around a pivot, then sort each side; random or median-of-three pivots keep it near O(n log n).\n\n**Binary search** keeps an interval that must contain the answer if it exists, checks the middle and drops half. A half-open interval with 'lower bound' semantics (first index whose value is >= target) removes most off-by-one bugs.",
    "whyItExists": "Ordered data makes everything after it cheaper: lookups drop from O(n) to O(log n), duplicates become adjacent, and merging and range queries become linear passes. Sorting algorithms exist to pay the O(n log n) cost once so many later operations are cheap.",
    "whenToUse": "Sort with the built-in whenever data must be displayed or processed in order, or before binary search, deduplication or merging. Use binary search on sorted arrays for repeated lookups, and on monotonic conditions ('first bad version', capacity tuning).",
    "whenNotToUse": "Do not hand-write a sort; the built-in is tested and tuned. Do not sort just to find the min, max or top few (scan or heap). For key-to-value lookup use a hash map, and for large or persistent data let the database sort and index.",
    "commonMistakes": [
      "Calling sort() on numbers with no comparator, which orders them as text ([1, 10, 9]).",
      "Using `a - b` as a comparator on values that may be NaN, undefined, strings or huge numbers, giving inconsistent order.",
      "Forgetting that sort mutates the array in place, then being surprised the original order is gone.",
      "Binary search off-by-one errors: wrong loop condition, wrong bound update, or an overflow-prone midpoint in fixed-width integer languages.",
      "Running binary search on data that is not sorted, or sorted by a different key, so it returns wrong answers silently."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Hand-sort [38, 27, 43, 3, 9, 82, 10] with merge sort, drawing every split and merge. State the time and space cost and why it is stable."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement merge sort and lowerBound/upperBound. Use them to count how many times a value appears in a sorted array in O(log n). Test with empty input, one element, all equal values and absent values."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take a CSV export of orders and write a script that sorts by customer then date descending, stably, and lets you look up the first order on or after a given date with binary search."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: sort arrays with NaN, undefined and mixed types, and 1 million items with an inconsistent comparator; run binary search on unsorted input and duplicates. Record results and add guards."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a decision record 'How we sort and search customer data': built-in sort vs database ORDER BY, stable multi-key comparators, locale handling, when to use binary search or an index, and the guarding tests."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does `[10, 9, 1].sort()` return in JavaScript and why?",
        "answer": "[1, 10, 9]. With no comparator, items are converted to strings and compared lexicographically, so '10' comes before '9'. Pass `(a, b) => a - b` for numbers."
      },
      {
        "question": "What does it mean for a sort to be stable, and when does it matter?",
        "answer": "Items with equal keys keep their original relative order. It matters for multi-pass sorting and for UI lists where rows should not jump around. Merge sort is stable, quicksort typically is not; JavaScript and Python guarantee a stable built-in sort."
      },
      {
        "question": "Explain binary search and its preconditions.",
        "answer": "Keep an interval that must contain the target, check the middle, discard half each step: O(log n). It needs random access and data sorted by the same ordering; on unsorted data it returns wrong results with no error."
      },
      {
        "question": "How would you avoid the classic off-by-one bugs in binary search?",
        "answer": "Keep one invariant: a half-open interval [low, high), loop while low < high, set high = mid or low = mid + 1. Implement lower bound and build lookups on it, then test empty, single, first, last, absent and duplicates."
      },
      {
        "question": "A report that sorts 5 million rows in the browser freezes the page. What do you do?",
        "answer": "Measure first. Options: sort in the database with an index, use a Web Worker, paginate or virtualize so only visible rows are needed, or use a heap for top-k. Also check the comparator for repeated work like date parsing and precompute keys."
      },
      {
        "question": "Why is O(n log n) the best you can do for comparison sorting, and how can you beat it?",
        "answer": "A comparison sort must distinguish n! orderings and each comparison gives one bit, so it needs about log2(n!), on the order of n log n. You beat it only by not comparing: counting or radix sort for small integer or fixed-width keys."
      }
    ],
    "relatedTopics": [
      "binary-search",
      "big-o-notation",
      "heaps-and-priority-queues",
      "two-pointers-and-sliding-window"
    ],
    "keywords": [
      "sorting",
      "merge sort",
      "binary search",
      "comparator",
      "stable sort",
      "lower bound"
    ]
  },
  {
    "id": "binary-search",
    "title": "Binary search",
    "level": "beginner",
    "description": "Data structures and algorithms: finding a value, or the point where a yes/no answer flips, in sorted data by halving the range in O(log n).",
    "explanation": "**Binary search** finds a position in data that is **ordered**. Compare the middle element with what you want, throw away the half that cannot contain it, repeat. Each step halves the range, so 1,000,000 items need about 20 comparisons (O(log n)) instead of up to 1,000,000 for a linear scan.\n\nThe general form matters more than the textbook one. Binary search works on any **monotonic predicate**: a yes/no question that is false for a while and then true forever after (`isBad(build)`, `size >= needed`, `timestamp >= cutoff`). You are finding the **boundary**. Searching a sorted array for a target is just the predicate `sorted[i] >= target`.\n\nThe senior skill is getting the boundary details right. Use a **half-open range** `[low, high)` and ask for the **lower bound** (first index where the predicate is true). Then duplicates, missing values and 'insert here' all fall out of one loop, and the loop always shrinks. Use `low + (high - low) / 2` for the midpoint to avoid integer overflow.\n\n**What actually goes wrong in production**\n- **Unsorted or not monotonic input.** Binary search never checks. A flaky test, a bisect over builds where a bug comes and goes, or an array sorted with a different comparator than the search uses returns a plausible but wrong boundary. Verify both ends first, use one comparator, and re-run the culprit it names.\n- **Off-by-one and infinite loops.** Mixing closed and half-open ranges, or `low = mid` without rounding up, makes the range stop shrinking and the loop spin forever. Pick one convention and write a test for empty, one-element, all-true and all-false inputs.",
    "analogy": "Finding a word in a dictionary: open near the middle, see whether your word comes before or after, and ignore the half you just ruled out.",
    "examples": [
      {
        "title": "Lower bound: first index at or above a target",
        "language": "javascript",
        "code": "function lowerBound(sorted, target) {\n  let low = 0;\n  let high = sorted.length;\n  while (low < high) {\n    const mid = low + Math.floor((high - low) / 2);\n    if (sorted[mid] < target) low = mid + 1;\n    else high = mid;\n  }\n  return low;\n}\n\nconst ids = [3, 8, 8, 8, 15, 21];\nconsole.log(lowerBound(ids, 8));\nconsole.log(lowerBound(ids, 9));\nconsole.log(lowerBound(ids, 99));\nconsole.log(lowerBound([], 5));\nconst found = lowerBound(ids, 15);\nconsole.log(found < ids.length && ids[found] === 15);",
        "explanation": "Runs as is. Time O(log n), space O(1). The return value is where the target is, or where it would be inserted to keep the array sorted, so a hit needs the extra check on the last line.",
        "walkthrough": [
          {
            "code": "let low = 0;\n  let high = sorted.length;",
            "explanation": "The range is half-open: low is a candidate, high is one past the last candidate. The answer can be sorted.length, meaning 'after everything'."
          },
          {
            "code": "while (low < high) {",
            "explanation": "Keep going while the range still holds at least one candidate. An empty array skips the loop and returns 0."
          },
          {
            "code": "const mid = low + Math.floor((high - low) / 2);",
            "explanation": "Always strictly less than high, so sorted[mid] is a real element."
          },
          {
            "code": "if (sorted[mid] < target) low = mid + 1;\n    else high = mid;",
            "explanation": "If mid is too small, it and everything left of it are ruled out. Otherwise mid might be the answer, so keep it by setting high = mid. Both branches shrink the range."
          },
          {
            "code": "return low;",
            "explanation": "When low meets high, that is the first index whose value is >= target."
          }
        ]
      },
      {
        "title": "Bisecting builds, and the non-monotonic failure",
        "language": "javascript",
        "code": "function firstFailing(lowGood, highBad, isBad) {\n  if (isBad(lowGood)) throw new Error(\"lowGood is already bad\");\n  if (!isBad(highBad)) throw new Error(\"highBad is not bad\");\n  let checks = 0;\n  while (highBad - lowGood > 1) {\n    const mid = lowGood + Math.floor((highBad - lowGood) / 2);\n    checks++;\n    if (isBad(mid)) highBad = mid;\n    else lowGood = mid;\n  }\n  return { build: highBad, checks };\n}\n\nconsole.log(firstFailing(0, 1000, (build) => build >= 637));\ntry {\n  firstFailing(0, 1000, (build) => build >= 2000);\n} catch (error) {\n  console.log(error.message);\n}\nconst flaky = (build) => build === 1000 || (build >= 300 && build < 400);\nconsole.log(firstFailing(0, 1000, flaky));",
        "explanation": "Runs as is. This is `git bisect` in miniature: 10 checks for 1,000 builds, O(log n) time and O(1) space. The last case is the trap: a flaky predicate that is bad in 300-399 and again at 1000 sends the search to build 1000 with no error, because binary search cannot detect a non-monotonic predicate. Re-run the build it names before trusting it."
      }
    ],
    "howItWorks": "The invariant is the whole algorithm: everything before `low` is known to fail the predicate, everything from `high` on is known to pass it. Each iteration tests the midpoint and moves one bound, keeping that invariant true.\n\nThe 'array' is often implicit: you call the check on a build number, never building a list. Cost is dominated by the predicate, so with a 10-minute test run, 10 checks versus 1,000 is the whole story.",
    "diagram": "range [low, high)   predicate: F F F F T T T T\n\n step 1  low=0              high=8   mid=4  T -> high=4\n step 2  low=0     high=4            mid=2  F -> low=3\n step 3           low=3 high=4       mid=3  F -> low=4\n done    low=4=high  -> first True is index 4",
    "whyItExists": "Binary search turns a huge search into a few dozen checks by using order as information. The alternative for repeated lookups is a hash map (O(1), no order); binary search wins when you need ranges, nearest values, or a boundary.",
    "whenToUse": "Use it on sorted arrays when you need position, range or nearest-value queries, and on any monotonic question over an expensive check: bisecting a regression across commits, finding a capacity threshold, or locating a time in sorted logs.",
    "whenNotToUse": "Skip it for small arrays (a linear scan is as fast and simpler) and for data that is unsorted or constantly changing, where sorting once per query costs more than scanning. For exact-match lookups with no ordering need, a hash map is O(1). For persistent data, a database index (a B-tree) does this for you.",
    "commonMistakes": [
      "Mixing closed and half-open range conventions between the loop condition and the updates, causing off-by-one results or infinite loops.",
      "Writing `low = mid` with a rounding-down midpoint on a two-element range, so the range never shrinks and the loop hangs.",
      "Treating the result as a match without checking it: a lower bound is an insertion point and may equal the array length.",
      "Running it on data that is not sorted by the same comparator, such as strings sorted case-insensitively but compared case-sensitively.",
      "Using `(low + high) / 2` in languages with fixed-width integers, which can overflow for very large indexes.",
      "Bisecting a flaky failure and trusting the answer without re-running the first bad build it reports."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Without running code, trace a lower-bound search for 15 over [2, 4, 7, 7, 9, 12, 15, 20] and write down low, high and mid at every step. Then explain in one sentence why the loop is guaranteed to terminate."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement `upperBound` (first index strictly greater than target) and use lower and upper bound together to count how many times a value appears in a sorted array in O(log n). Test empty, single-element and all-equal arrays."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: write `findFirstLogLine(file, isoTimestamp)` that binary searches a large time-sorted log by seeking to byte offsets and reading to the next newline, never loading the whole file."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: run the bisect example with a flaky predicate, with an unsorted array, and with a comparator mismatch. For each, record what the search returns, why nothing throws, and add the cheapest guard (endpoint checks, repeated runs, or a sortedness assertion in tests)."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record titled 'When we bisect and when we do not'. It must cover the monotonicity assumption, the range template, how many repeats you run on flaky checks, and the cost (checks x minutes) versus a linear scan."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What are the preconditions for binary search, and which one do people forget?",
        "answer": "The data must be ordered by the same comparator you search with, or the question must be a monotonic predicate that flips once. People forget it for predicates: a flaky or non-monotonic check still returns a boundary, just not the first one. The algorithm cannot detect the violation, so you validate the endpoints and re-verify the answer."
      },
      {
        "question": "Why prefer a half-open range and a lower-bound formulation?",
        "answer": "One loop then handles first occurrence, insertion point, missing values and duplicates, and both branches strictly shrink the range so it cannot hang. The closed-range version needs special cases and careful rounding. Fewer special cases means fewer off-by-one bugs."
      },
      {
        "question": "How would you find the first failing build among 5,000 when each build test takes 20 minutes?",
        "answer": "Bisect: about 13 checks, roughly 4.5 hours serially instead of up to 1,666 hours. Confirm the first build passes and the last fails, run each check more than once if the failure is intermittent, and run independent checks in parallel if you have agents (a k-ary search trades more total checks for less wall-clock time)."
      },
      {
        "question": "A teammate's search over a sorted list sometimes misses an item that is present. What do you check?",
        "answer": "First whether the list is really sorted under the comparator used (case, locale). Then the loop bounds: a closed/half-open mix commonly skips the last element. Finally whether the list is mutated concurrently. I would reproduce with a small failing array and add a property test that compares against a linear scan."
      },
      {
        "question": "When would you not use binary search even though the data is sorted?",
        "answer": "When the array is tiny, when you only do exact-match lookups so a hash map is simpler and O(1), or when the data lives in a database where an index already provides this."
      },
      {
        "question": "What is the complexity, and what dominates in practice?",
        "answer": "O(log n) comparisons and O(1) extra space. In practice the cost of one comparison dominates: nanoseconds in memory, minutes for a build, so the log factor is what matters."
      }
    ],
    "relatedTopics": [
      "big-o-notation",
      "sorting-and-searching",
      "arrays-and-strings",
      "two-pointers-and-sliding-window"
    ],
    "keywords": [
      "binary search",
      "lower bound",
      "bisect",
      "monotonic predicate",
      "O(log n)",
      "git bisect",
      "sorted array"
    ]
  },
  {
    "id": "two-pointers-and-sliding-window",
    "title": "Two pointers and sliding window",
    "level": "beginner",
    "description": "Data structures and algorithms: two indexes moving over an array or string to turn nested loops into a single O(n) pass.",
    "explanation": "**Two pointers** means keeping two indexes into the same data and moving them according to a rule, so each element is visited a constant number of times. The naive way to check every pair or every range is a nested loop, O(n^2). With two pointers it is one pass, O(n).\n\nThere are two common shapes. **Opposite ends**: start at both ends of a *sorted* array and move inward (pair that sums to a target, palindrome check, container with most water). **Same direction, a window**: a `left` and `right` pointer define a range; you grow it by moving `right` and shrink it by moving `left`. A **sliding window** carries a running value (sum, count, set of characters) updated incrementally.\n\nEach pointer only moves forward, so there are at most 2n moves. It is valid only if moving a pointer can never skip the answer: sortedness for opposite ends, **monotonicity** for a window (adding elements only pushes the value one way, removing the other). Without that, the technique silently gives wrong answers.\n\n**What actually goes wrong in production**\n- **Negative values break sum windows.** 'Shortest subarray with sum at least k' relies on sums only growing as you add elements. One refund or negative delta in a data stream makes shrinking the window skip valid answers. Reject negatives or use prefix sums with another structure.\n- **Stale window state.** Forgetting to remove the element that leaves the window makes results drift on long inputs. Test against a brute force on random small inputs.",
    "analogy": "A sliding window is a magnifying glass moved along a line of text: you widen it to take in more, narrow it from the left when it holds something you do not want.",
    "examples": [
      {
        "title": "Longest substring without repeating characters",
        "language": "javascript",
        "code": "function longestUnique(text) {\n  const lastSeen = new Map();\n  let left = 0;\n  let best = 0;\n  for (let right = 0; right < text.length; right++) {\n    const char = text[right];\n    if (lastSeen.has(char) && lastSeen.get(char) >= left) {\n      left = lastSeen.get(char) + 1;\n    }\n    lastSeen.set(char, right);\n    best = Math.max(best, right - left + 1);\n  }\n  return best;\n}\n\nconsole.log(longestUnique(\"abcabcbb\"));\nconsole.log(longestUnique(\"pwwkew\"));\nconsole.log(longestUnique(\"abba\"));\nconsole.log(longestUnique(\"\"));",
        "explanation": "Runs as is. Time O(n): each character is visited once and `left` only moves forward. Space O(k) for k distinct characters. Storing the last index of each character lets `left` jump straight past a repeat instead of shrinking one step at a time. The `abba` case shows why the `>= left` check is needed: the stale index of the first `a` must be ignored.",
        "walkthrough": [
          {
            "code": "const lastSeen = new Map();\n  let left = 0;\n  let best = 0;",
            "explanation": "lastSeen remembers the most recent index of each character. [left, right] is the current window, which always has no repeats."
          },
          {
            "code": "for (let right = 0; right < text.length; right++) {\n    const char = text[right];",
            "explanation": "right moves forward exactly once per iteration, adding one new character to the window."
          },
          {
            "code": "if (lastSeen.has(char) && lastSeen.get(char) >= left) {\n      left = lastSeen.get(char) + 1;\n    }",
            "explanation": "If the character already appears inside the window, move left just past that earlier copy. The >= left test ignores copies that already fell out of the window."
          },
          {
            "code": "lastSeen.set(char, right);",
            "explanation": "Record this position so a later repeat can find it."
          },
          {
            "code": "best = Math.max(best, right - left + 1);",
            "explanation": "The window is valid again, so measure it and keep the largest. After the loop, best is the answer; an empty string returns 0."
          }
        ]
      },
      {
        "title": "Shortest subarray with a sum, and the negative-number trap",
        "language": "python",
        "code": "def shortest_at_least(values, target):\n    if any(value < 0 for value in values):\n        raise ValueError(\"window sums are only monotonic for non-negative values\")\n    left = 0\n    total = 0\n    best = None\n    for right, value in enumerate(values):\n        total += value\n        while total >= target:\n            length = right - left + 1\n            best = length if best is None else min(best, length)\n            total -= values[left]\n            left += 1\n    return best\n\n\nprint(shortest_at_least([2, 3, 1, 2, 4, 3], 7))\nprint(shortest_at_least([1, 1, 1], 10))\ntry:\n    shortest_at_least([5, -4, 6], 6)\nexcept ValueError as error:\n    print(error)",
        "explanation": "Runs as is with python3. Time O(n) because `left` and `right` each move at most n times, space O(1). The shrink loop is only valid when values are non-negative, so the function rejects negative input explicitly instead of returning a wrong answer: with [5, -4, 6] and target 6 the window logic would shrink past a valid answer."
      }
    ],
    "howItWorks": "Template for a variable window: expand `right` one step and add that element to the running state. While the window is invalid (or, for shortest-window problems, while it is valid), record or fix up and move `left` forward, removing the leaving element from the state. Record the best window at the right moment: after fixing for 'longest valid', inside the shrink loop for 'shortest valid'.\n\nFor a fixed window of k, add the new element and subtract the one that left: O(1) per step. A map or set inside the window handles 'distinct' and 'at most k kinds' problems.",
    "diagram": " text: a b c a b c b b\n\n right=3 sees 'a' again (seen at 0)\n   [a b c] a  ->  a [b c a]   left jumps to 1\n\n sorted pair, target 10:  [1 3 4 6 9]\n   L=1 R=9 sum 10 found; small: L++  big: R--",
    "whyItExists": "Brute force over all pairs or ranges is O(n^2), which collapses on large inputs such as log lines, metrics streams or text. These patterns use structure (sorted order or monotonic growth) to prove most pairs never need checking. Alternatives: a hash map when order does not matter, prefix sums when values can be negative.",
    "whenToUse": "Reach for it on contiguous-range questions ('longest/shortest stretch where...', 'max sum of k consecutive'), pair-finding in sorted data, and streaming metrics such as the last 5 minutes of requests.",
    "whenNotToUse": "Avoid it when the property is not monotonic (negative numbers in a sum window, non-contiguous selections), or when the data is unsorted and you need pairs: a hash set of seen values is simpler and O(n).",
    "commonMistakes": [
      "Applying a sum window to data with negative numbers, where shrinking no longer preserves correctness.",
      "Forgetting to remove the leaving element from the running sum, count or map, so the state drifts.",
      "Updating the best answer at the wrong moment, such as before the window has been made valid again.",
      "Using two pointers on unsorted data for pair problems, where moving a pointer can skip the answer.",
      "Letting a streaming window grow forever instead of evicting by time or size."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify each as fixed window, variable window, opposite-end pointers, or none: max sum of 3 consecutive readings; two numbers in a sorted list summing to 50; longest run with at most 2 distinct values; any pair (not contiguous) with the largest product in an unsorted list. Justify each in one line."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement `twoSumSorted(numbers, target)` using opposite-end pointers and `maxSumOfK(values, k)` using a fixed window. State the time and space complexity of each and test arrays shorter than k."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a `RateLimiter` with `allow(nowMs)` permitting at most N requests per rolling 60 seconds, using a queue of timestamps and evicting old ones on every call. Test bursts at the boundary."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: write a brute-force O(n^2) reference and a randomized test comparing it to your window code on small arrays, first with non-negative values and then with negatives. Capture the smallest failing input and explain which assumption failed."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page README for a 'windowing' helper in a metrics service. It must state the monotonicity assumption, how invalid input (negatives, out-of-order timestamps) is handled, the eviction policy, and the memory bound."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why is a sliding window O(n) even though it has a loop inside a loop?",
        "answer": "Because left and right each only move forward and never past n. The inner loop's iterations across the whole run total at most n, so the whole algorithm does at most 2n pointer moves. Counting work per element, not per loop nesting, is the right way to analyze it."
      },
      {
        "question": "What condition must hold for a variable-size window to be correct?",
        "answer": "Monotonicity: if the window [left, right] is valid or invalid, extending it right and shrinking it left must move validity in a predictable direction. Sums of non-negative numbers, or counts of distinct characters, satisfy this. With negative numbers they do not, so you would use prefix sums with a sorted structure or a monotonic deque instead."
      },
      {
        "question": "How do you find two numbers that sum to a target in an unsorted array, and when would you prefer two pointers?",
        "answer": "On unsorted data, a hash set of seen values gives O(n) time and O(n) space. Two pointers needs sorted data; sorting costs O(n log n) but then uses O(1) extra space. Choose two pointers when the data is already sorted or memory matters, the hash set when it is not."
      },
      {
        "question": "You implement a rolling 'errors in the last 5 minutes' alert and memory keeps growing. What is the likely bug?",
        "answer": "Events are added but old ones are not evicted, or eviction only happens when an alert fires. I would evict from the front of a queue on every insert and every read, bound the structure by time, and consider bucketing counts per second so memory is fixed regardless of event volume."
      },
      {
        "question": "How would you test a sliding-window function?",
        "answer": "Compare against a brute force on thousands of random small inputs, plus edge cases: empty input, window larger than input, no valid window, and values that break the assumption. The brute force catches stale-state bugs that hand-picked examples miss."
      },
      {
        "question": "Can this work on a stream, and what changes?",
        "answer": "Yes, since pointers only move forward. The window becomes a queue (or deque for min/max) of current elements. You must bound memory, handle out-of-order events, and decide whether the window is by count or by time."
      }
    ],
    "relatedTopics": [
      "big-o-notation",
      "arrays-and-strings",
      "hash-maps-and-sets",
      "binary-search"
    ],
    "keywords": [
      "two pointers",
      "sliding window",
      "O(n)",
      "subarray",
      "monotonic",
      "rolling window",
      "prefix sums"
    ]
  },
  {
    "id": "dynamic-programming-basics",
    "title": "Dynamic programming basics",
    "level": "beginner",
    "description": "Data structures and algorithms: solving a problem by storing answers to overlapping subproblems instead of recomputing them.",
    "explanation": "**Dynamic programming** (DP) is a way to turn an exponential recursion into a polynomial one by never solving the same subproblem twice. It applies when two things are true: **overlapping subproblems** (the recursion keeps asking the same question) and **optimal substructure** (the best answer to the big problem is built from best answers to smaller ones).\n\nMethod, in order. 1. Define the **state**: what the smaller question is, such as 'fewest coins to make total t'. 2. Write the **recurrence**: how a state is computed from smaller states, `best[t] = 1 + min(best[t - coin])`. 3. Set the **base cases**: `best[0] = 0`. 4. Choose the **order**: compute smaller states first. 5. Read the answer from the state you wanted.\n\nTwo implementations of the same idea. **Top-down** is plain recursion plus a cache (**memoization**): easy to write from the recurrence, computes only states that are needed, but uses the call stack. **Bottom-up** (tabulation) fills a table from small to large: no recursion, easier to cut memory (keep only the last row or two), but computes every state.\n\n**What actually goes wrong in production**\n- **Stack overflow in top-down.** A memoized recursion that is fine for n = 30 hits the language's recursion limit at n in the thousands. Convert to bottom-up, or raise the limit only when depth is bounded and known.\n- **Memory blow-up.** Estimate states x bytes before coding; roll the table (keep two rows) or change the formulation.\n- **Wrong state or missing base case.** If the state omits information the answer depends on (for example which items are already used), results are quietly wrong. Cross-check against brute force on tiny inputs. Handle 'impossible' explicitly.",
    "analogy": "Writing each answer in a notebook the first time you work it out, so the next time the same question comes up you look it up instead of calculating again.",
    "examples": [
      {
        "title": "Fewest coins for an amount (bottom-up)",
        "language": "javascript",
        "code": "function minCoins(coins, amount) {\n  const best = new Array(amount + 1).fill(Infinity);\n  best[0] = 0;\n  for (let total = 1; total <= amount; total++) {\n    for (const coin of coins) {\n      if (coin <= total && best[total - coin] + 1 < best[total]) {\n        best[total] = best[total - coin] + 1;\n      }\n    }\n  }\n  return best[amount] === Infinity ? -1 : best[amount];\n}\n\nconsole.log(minCoins([1, 5, 10, 25], 63));\nconsole.log(minCoins([1, 3, 4], 6));\nconsole.log(minCoins([5, 10], 3));\nconsole.log(minCoins([2], 0));",
        "explanation": "Runs as is. Time O(amount x coins), space O(amount). The state `best[total]` is the fewest coins to make that total. The input [1, 3, 4] with amount 6 shows why greedy fails: greedy takes 4+1+1 (3 coins) but DP finds 3+3 (2). `Infinity` marks unreachable totals; the last line turns it into -1.",
        "walkthrough": [
          {
            "code": "const best = new Array(amount + 1).fill(Infinity);\n  best[0] = 0;",
            "explanation": "One slot per total from 0 to amount. Infinity means 'not reachable yet'. Making 0 takes zero coins, the base case everything builds on."
          },
          {
            "code": "for (let total = 1; total <= amount; total++) {",
            "explanation": "Go in increasing order, so every smaller total is final before it is used."
          },
          {
            "code": "for (const coin of coins) {",
            "explanation": "Try each coin as the last coin used to reach this total."
          },
          {
            "code": "if (coin <= total && best[total - coin] + 1 < best[total]) {\n        best[total] = best[total - coin] + 1;\n      }",
            "explanation": "The recurrence: using this coin costs one more than the best way to make the remainder. Keep it if it beats the current best. Infinity + 1 stays Infinity, so unreachable remainders never win."
          },
          {
            "code": "return best[amount] === Infinity ? -1 : best[amount];",
            "explanation": "Read the answer from the state you wanted. -1 reports impossible amounts, like 3 with coins [5, 10]. Amount 0 returns 0."
          }
        ]
      },
      {
        "title": "Memoization versus the recursion limit",
        "language": "python",
        "code": "from functools import lru_cache\n\n\n@lru_cache(maxsize=None)\ndef ways_top_down(steps):\n    if steps <= 1:\n        return 1\n    return ways_top_down(steps - 1) + ways_top_down(steps - 2)\n\n\ndef ways_bottom_up(steps):\n    previous, current = 1, 1\n    for _ in range(steps - 1):\n        previous, current = current, previous + current\n    return current\n\n\nprint(ways_top_down(30), ways_bottom_up(30))\ntry:\n    ways_top_down(5000)\nexcept RecursionError:\n    print(\"top-down hit the recursion limit\")\nprint(len(str(ways_bottom_up(5000))))",
        "explanation": "Runs as is with python3. Counting ways to climb n steps taking 1 or 2 at a time is the Fibonacci recurrence. Both are O(n) time, but top-down uses O(n) stack depth and cache memory while bottom-up keeps two values, O(1) space. For n = 5000 the top-down version raises `RecursionError` (Python's default limit is about 1000 frames), while bottom-up finishes and returns a number with over 1,000 digits."
      }
    ],
    "howItWorks": "Draw the recursion tree. For Fibonacci, `fib(5)` calls `fib(4)` and `fib(3)`, and `fib(4)` calls `fib(3)` again: the same subtree is repeated, which is why plain recursion is exponential. Memoization stores the first result under its arguments and returns it on every later call, so each distinct state is computed once.\n\nBottom-up turns that cache into a table filled in dependency order. States x work per state is the complexity. If a state needs only the previous row or two values, keep just those. Common shapes: one index (coins), two indexes (edit distance, LCS), index plus capacity (knapsack).",
    "diagram": "fib(5) without cache      with cache\n\n        fib(5)             fib(5)\n       /      \\           /      \\\n   fib(4)    fib(3)    fib(4)   fib(3) <- cached\n   /    \\                /\n fib(3) fib(2)        fib(3)\n  ...   (repeated)     (each state once)",
    "whyItExists": "Many problems have exponentially many choices but only polynomially many distinct subproblems; DP exploits that gap. The alternatives are greedy algorithms (fast but only correct when a local best choice is globally best) and brute-force search with pruning.",
    "whenToUse": "Use it for 'minimum/maximum/number of ways' questions with choices at each step and repeating sub-questions: coin change, knapsack, edit distance, longest common subsequence, text diffing.",
    "whenNotToUse": "Skip it when a greedy rule is provably correct (and simpler), when subproblems do not overlap (plain divide and conquer, like merge sort), or when the state space is too large to store.",
    "commonMistakes": [
      "Using greedy where DP is needed: coins [1, 3, 4] for 6 gives 3 coins greedily but 2 optimally.",
      "Defining a state that leaves out information the answer depends on, so equal states give different answers.",
      "Missing or wrong base cases, or not handling the 'impossible' result (returning Infinity or a huge number to the caller).",
      "Using top-down recursion for large n and hitting the recursion limit in production.",
      "Allocating a full table when only the last row is needed, or when the table cannot fit in memory at all.",
      "Skipping a brute-force cross-check on small inputs, so a subtle recurrence bug ships."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the recursion tree for fib(6) and mark repeated calls. Then write coin change's state, recurrence and base case in one sentence each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement the climbing-stairs count both top-down with a Map and bottom-up with two variables, then implement 'longest common subsequence length' of two strings with a 2D table. State time and space for each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a command-line `diff` for two text files using longest common subsequence on lines, and test it on 1,000-line files to see the table cost."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: run the memoized recursion at n = 10,000, observe the failure, then convert to bottom-up and then to O(1) space. Also compare greedy against DP on 1,000 random coin sets and record the smallest input where greedy loses."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page checklist titled 'Is this a DP problem?'. It must give the two properties, the five-step method, how to estimate time and memory before coding, and the brute-force test."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What two properties make a problem suitable for dynamic programming?",
        "answer": "Overlapping subproblems, meaning the same smaller question is asked many times, and optimal substructure, meaning the best answer is built from best answers to smaller questions. Without overlap, plain recursion or divide and conquer is enough; without optimal substructure, stored answers cannot be combined into a correct one."
      },
      {
        "question": "Top-down memoization or bottom-up tabulation: how do you choose?",
        "answer": "Top-down is quicker to write straight from the recurrence and only computes reachable states, but it is limited by recursion depth. Bottom-up avoids the stack, is usually faster in practice, and allows space optimization. For production code with large inputs I default to bottom-up."
      },
      {
        "question": "Why does greedy fail for coins [1, 3, 4] and amount 6, and how does DP fix it?",
        "answer": "Greedy takes the largest coin first: 4+1+1 uses three coins, but 3+3 uses two. Greedy commits to a local choice that rules out the best global one. DP evaluates every coin as the last coin for each total, so it considers 3+3."
      },
      {
        "question": "How do you estimate whether a DP solution is feasible before writing it?",
        "answer": "Multiply the number of states by the work per state for time, and states by bytes per state for memory. A table of 10^4 x 10^4 integers is about 100 million entries, usually too much, so I would look for a rolling array or a different formulation. If the estimate does not fit, I say so before coding."
      },
      {
        "question": "A top-down DP function works in tests but crashes in production on large inputs. What happened and what do you do?",
        "answer": "Almost certainly stack depth: tests used small n, production hits the recursion limit or exhausts the stack. I would reproduce with a large input, convert to an iterative bottom-up fill, and add a test at the maximum supported size."
      },
      {
        "question": "When is DP the wrong choice in a real customer project?",
        "answer": "When a library already does it (diffing, fuzzy matching), a greedy rule is provably correct, or the state space is too large and a heuristic is good enough. I would pick the simplest solution the customer can maintain after handover."
      }
    ],
    "relatedTopics": [
      "big-o-notation",
      "recursion-and-backtracking",
      "hash-maps-and-sets",
      "arrays-and-strings"
    ],
    "keywords": [
      "dynamic programming",
      "memoization",
      "tabulation",
      "overlapping subproblems",
      "optimal substructure",
      "coin change",
      "recurrence"
    ]
  }
];
