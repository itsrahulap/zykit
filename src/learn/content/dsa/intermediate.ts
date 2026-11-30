import type { Topic } from "../../types/content";

export const dsaIntermediateTopics: Topic[] = [
  {
    id: "linked-lists",
    title: "Linked Lists",
    level: "intermediate",
    description: "A chain of items where each one points to the next, instead of sitting side by side in memory.",
    explanation: `
An array packs items together in memory: fast to read, slow to insert
into. In a **linked list**, each item (a **node**) stores its value plus a
pointer to the *next* node. Nodes can sit anywhere in memory; the pointers
connect them.

The trade-off is the opposite of an array's. Inserting or removing a node
is fast (change a couple of pointers). But finding the 5th item means
walking through the first four; you can't jump to a position.
    `.trim(),
    analogy:
      "A linked list is like a scavenger hunt: each clue tells you where the next one is. You can't jump to clue #5; you follow the chain from the start. But adding a new clue in the middle is easy: point the previous clue somewhere new.",
    examples: [
      {
        title: "A simple linked list in JavaScript",
        code: `class Node {
  constructor(value) {
    this.value = value;
    this.next = null;
  }
}

const first = new Node(10);
const second = new Node(20);
first.next = second; // 10 → 20

console.log(first.value);      // 10
console.log(first.next.value); // 20`,
        walkthrough: [
          { code: "class Node { constructor(value) {...} }", explanation: "The building block: a value plus a pointer to the next node." },
          { code: "const first = new Node(10);", explanation: "Creates the first node, holding 10." },
          { code: "const second = new Node(20);", explanation: "Creates a separate node, holding 20." },
          { code: "first.next = second;", explanation: "Links them: first now points to second." },
          { code: "first.next.value", explanation: "Follows the pointer from first to read second's value." },
        ],
      },
    ],
    howItWorks: `
Each node holds a value and a reference to the next node (\`null\` for the
last one). To read position 5, start at the first node and follow \`.next\`
five times. Unlike an array, you can't calculate the memory location
directly.
    `.trim(),
    diagram: `
[10] → [20] → [30] → null
 head

To reach 30: head → next → next
    `.trim(),
    whyItExists: `
Linked lists suit programs that insert and remove a lot (especially at the
front or middle) and don't need fast access by position. They're also the
foundation for structures like stacks and queues.
    `.trim(),
    whenToUse: `
Use a linked list when you insert and remove often, especially at the
front or middle, and never need to jump to a position by index.
    `.trim(),
    whenNotToUse: `
Avoid it if you need frequent access by index (get the 500th item): that's
O(n) here versus O(1) in an array. Plain arrays cover most everyday
JavaScript needs. Use a linked list mainly to build another structure (a
queue, a stack) or when a problem calls for one.
    `.trim(),
    commonMistakes: [
      "Forgetting to update the `next` pointer when inserting a node, which breaks the chain.",
      "Overwriting a `next` pointer before saving it, which loses the rest of the list.",
      "Assuming linked lists have fast random access like arrays. They don't.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Build a linked list of 3 nodes by hand and print each value by following `.next`." },
      { difficulty: "Medium", prompt: "Write a function that returns the length of a linked list by traversing it." },
      { difficulty: "Hard", prompt: "Write a function that reverses a singly linked list in place, without creating a new list." },
    ],
    interviewQuestions: [
      { question: "What's the main trade-off between arrays and linked lists?", answer: "Arrays give O(1) access by index but O(n) insertion/removal in the middle, since later elements shift. Linked lists give O(1) insertion/removal (given a reference to the node) but O(n) access by position, since you can't jump to an index." },
      { question: "What is a node?", answer: "The basic unit of a linked list: an object holding a value and a pointer (or pointers) to neighboring nodes." },
      { question: "What's the difference between a singly and doubly linked list?", answer: "Singly linked nodes point only to `next`, so you can only go forward. Doubly linked nodes also point to `prev`, so you can go both ways, at the cost of one extra pointer (and its upkeep) per node." },
      { question: "Why is inserting at the front of a linked list O(1), while inserting at the front of an array is O(n)?", answer: "For a linked list, create a node and point it at the old head; nothing else moves. For an array, every element shifts one slot right, touching all n elements." },
      { question: "What is Floyd's cycle detection algorithm, and how does it detect a cycle using O(1) extra space?", answer: "Also called 'tortoise and hare'. Move `slow` one node at a time and `fast` two at a time. If there's a cycle, `fast` laps `slow` and they land on the same node. If not, `fast` reaches `null` first. It uses only two pointers, so O(1) space." },
      { question: "What's a common bug when reversing a linked list iteratively?", answer: "Setting `current.next = prev` before saving the original `current.next`. The rest of the list becomes unreachable, so the reversal silently truncates it." },
      { question: "What is a sentinel (dummy) head node, and why does it simplify list code?", answer: "A placeholder node kept before the real head; its value is never used. The real first node is then always some node's `.next`, so inserting or removing at the front needs no special case." },
      { question: "Why do a doubly linked list and a hash map together form the backbone of a classic LRU cache implementation?", answer: "The hash map finds a key's node in O(1). The doubly linked list keeps nodes in recency order, and since each node knows both neighbors, it can remove a node from anywhere and re-insert it at the front in O(1). That moves a just-used item to the 'most recent' end without scanning." },
    ],
    prerequisites: ["arrays"],
    relatedTopics: ["arrays", "stack", "queue"],
    keywords: ["linked list", "node", "pointer", "traversal"],
  },
  {
    id: "stack",
    title: "Stack",
    level: "intermediate",
    description: "A structure where the last item added is always the first one removed.",
    explanation: `
Some problems process things in reverse order of arrival: undo history,
nested function calls, matching brackets. A **stack** handles this. You
can only add ("push") or remove ("pop") at one end, the top, so the most
recent item always comes out first.

This rule is called **LIFO**: Last In, First Out.
    `.trim(),
    analogy:
      "A stack is like a pile of plates. You add a plate on top and take the top one off first. You'd never pull one from the bottom.",
    examples: [
      {
        title: "Using an array as a stack",
        code: `const stack = [];

stack.push(1); // [1]
stack.push(2); // [1, 2]
stack.push(3); // [1, 2, 3]

console.log(stack.pop()); // 3 — removes and returns the top item
console.log(stack);       // [1, 2]`,
        explanation:
          "`push` and `pop` both work on the end of the array, which is exactly how a stack behaves. JavaScript needs no special structure.",
        walkthrough: [
          { code: "const stack = [];", explanation: "An empty array, used as a stack." },
          { code: "stack.push(1);", explanation: "Adds 1 to the top." },
          { code: "stack.push(2); stack.push(3);", explanation: "Adds 2, then 3. 3 is now on top." },
          { code: "stack.pop();", explanation: "Removes and returns the top item, 3, leaving [1, 2]." },
        ],
      },
    ],
    howItWorks: `
A stack has two main operations: \`push\` (add to the top) and \`pop\`
(remove from the top). Both are O(1), since no other item is touched. To
reach an item in the middle, you must first remove everything above it.
    `.trim(),
    diagram: `
push(1)   push(2)   push(3)     pop()
   ↓         ↓         ↓          ↓
  [1]      [1,2]    [1,2,3]    returns 3, leaves [1,2]
    `.trim(),
    whyItExists: `
Many real problems are last-in-first-out: undo/redo history, tracking
function calls (the call stack!), and checking that brackets are
balanced. A stack models that directly.
    `.trim(),
    whenToUse: `
Use a stack when the most recent item must come out first: undo history,
matching brackets, or tracking a path while backtracking through a maze
or tree.
    `.trim(),
    whenNotToUse: `
To process items in arrival order, use a queue instead. And if you often
need to inspect or remove items in the middle, the "only touch the top"
rule will fight you.
    `.trim(),
    commonMistakes: [
      "Trying to reach the middle of a stack directly instead of popping down to it.",
      "Popping an empty stack without checking first, which causes errors or `undefined`.",
      "Confusing a stack (LIFO) with a queue (FIFO). They solve different problems.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Implement a `Stack` class with `push`, `pop` and `peek` (view the top without removing it) methods." },
      { difficulty: "Medium", prompt: "Use a stack to check whether a string of parentheses like `\"(()())\"` is balanced." },
      { difficulty: "Hard", prompt: "Use a stack to reverse the words in a sentence without using built-in reverse methods." },
    ],
    interviewQuestions: [
      { question: "What does LIFO mean?", answer: "Last In, First Out: the most recently added item is always the first one removed." },
      { question: "What is a real-world use of a stack in programming?", answer: "The call stack, which tracks function calls. Also undo/redo, balanced-bracket checking, and browser back/forward-style history." },
      { question: "What's the time complexity of push and pop?", answer: "Both O(1). They only touch the top item; nothing shifts or gets scanned." },
      { question: "Compare an array-based stack to a linked-list-based one — what are the real tradeoffs?", answer: "An array-based stack is contiguous, so it has better cache locality, but a dynamic array sometimes resizes (an O(n) copy). A linked-list stack guarantees O(1) per operation with no resizing, but uses extra memory for a pointer per node and has worse cache locality." },
      { question: "How would you design a stack that supports `push`, `pop`, and `getMin()` (current minimum) all in O(1)?", answer: "Keep a second stack that tracks the minimum at each point. On push, also push the smaller of (new value, current top of the min stack) onto it. On pop, pop both stacks. `getMin()` peeks the min stack's top, no scanning needed." },
      { question: "How would you check whether a string like `\"{[()]}\"` has properly balanced brackets, using a stack?", answer: "Push each opening bracket. On a closing bracket, pop and check it matches; if it doesn't (or the stack is empty), the string is unbalanced. At the end, it's balanced only if the stack is empty." },
      { question: "How would you implement a queue using two stacks?", answer: "Push to an 'in' stack to enqueue. To dequeue, if the 'out' stack is empty, pop everything from 'in' onto 'out'. This reverses the order, putting the oldest item on top of 'out'. Then pop from 'out'. If 'out' isn't empty, pop from it directly." },
      { question: "Why should code check whether a stack is empty before calling `pop()` or `peek()`?", answer: "An empty stack has no top item. Depending on the implementation, it may throw, return `undefined`, or (in a fixed-size array with an index counter) underflow the counter into an invalid state. Checking first avoids all of these." },
    ],
    prerequisites: ["linked-lists"],
    relatedTopics: ["queue", "recursion", "linked-lists"],
    keywords: ["stack", "LIFO", "push", "pop", "call stack"],
  },
  {
    id: "queue",
    title: "Queue",
    level: "intermediate",
    description: "A structure where the first item added is always the first one removed.",
    explanation: `
Some work must be handled in arrival order: print jobs, support tickets,
tasks waiting to run. A **queue** adds items at the back and removes them
from the front, so whatever arrived first leaves first.

This rule is called **FIFO**: First In, First Out.
    `.trim(),
    analogy:
      "A queue is like a line at a coffee shop. New people join at the back, and whoever has waited longest is served next, from the front.",
    examples: [
      {
        title: "Using an array as a queue",
        code: `const queue = [];

queue.push("first");  // ["first"]
queue.push("second");  // ["first", "second"]

console.log(queue.shift()); // "first" — removes and returns the front item
console.log(queue);         // ["second"]`,
        explanation:
          "`push` adds to the back and `shift` removes from the front, so together they act like a queue. Note: `shift` is O(n) on a plain array, since every remaining item shifts down.",
        walkthrough: [
          { code: "const queue = [];", explanation: "An empty array, used as a queue." },
          { code: 'queue.push("first");', explanation: 'Adds "first" to the back.' },
          { code: 'queue.push("second");', explanation: 'Adds "second" behind "first".' },
          { code: "queue.shift();", explanation: 'Removes and returns the front item, "first", leaving ["second"].' },
        ],
      },
    ],
    howItWorks: `
A queue has two main operations: **enqueue** (add to the back) and
**dequeue** (remove from the front). Ideally both are O(1).

In JavaScript, a plain array's \`.shift()\` is O(n) because everything
shifts down. Real-world queues often use a linked list to keep both ends
O(1).
    `.trim(),
    diagram: `
enqueue("A")  enqueue("B")  dequeue()
     ↓             ↓            ↓
   [A]           [A,B]      returns "A", leaves [B]
    `.trim(),
    whyItExists: `
Queues model anything handled in arrival order: task scheduling, message
processing, serving requests, and breadth-first traversal of trees and
graphs.
    `.trim(),
    whenToUse: `
Use a queue when things must be handled in the order they arrived: a task
queue, a message queue, print jobs, or breadth-first traversal of a tree
or graph.
    `.trim(),
    whenNotToUse: `
If the newest item should go first, use a stack. For a high-throughput
queue in real code, avoid a plain array's \`.shift()\`; use a
linked-list-based queue or a dedicated library.
    `.trim(),
    commonMistakes: [
      "Confusing a queue's FIFO order with a stack's LIFO order.",
      "Using `.shift()` on a large array in performance-sensitive code without realizing it's O(n), not O(1).",
      "Not checking whether a queue is empty before dequeuing.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Implement a `Queue` class with `enqueue` and `dequeue` methods." },
      { difficulty: "Medium", prompt: "Use a queue to simulate a waiting line, printing the order people are served in." },
      { difficulty: "Hard", prompt: "Use a queue to do a breadth-first traversal of a simple tree of nested objects." },
    ],
    interviewQuestions: [
      { question: "What does FIFO mean?", answer: "First In, First Out: the earliest added item is always the first one removed." },
      { question: "What's a real-world use of a queue in software?", answer: "Task/job scheduling, request handling, and breadth-first search over trees and graphs." },
      { question: "Why is `.shift()` on a JavaScript array not ideal for a high-performance queue?", answer: "It's O(n): every remaining element moves down one index. A linked-list-based queue keeps both ends O(1)." },
      { question: "What is a circular buffer (ring buffer), and how does it give a queue O(1) enqueue and dequeue using a fixed-size array?", answer: "It reuses a fixed-size array with a `head` index (where the next dequeue reads) and a `tail` index (where the next enqueue writes). Both wrap back to 0 with modulo at the end of the array. Nothing shifts; each operation reads or writes at an index and advances it, so both are O(1)." },
      { question: "What is a deque (double-ended queue), and how does it differ from a plain queue?", answer: "A deque supports O(1) insertion and removal at *both* ends. A plain queue is a deque limited to enqueue-at-back and dequeue-at-front." },
      { question: "What is a priority queue, and what does it typically use for insert/extract, along with the complexity of those operations?", answer: "It always returns the highest- (or lowest-) priority item next, whatever the arrival order. It's usually a binary heap: insert O(log n), extract-min/max O(log n), peek at the top O(1)." },
      { question: "How does breadth-first search (BFS) use a queue, and what happens if you swap in a stack instead?", answer: "BFS enqueues newly discovered neighbors and dequeues from the front, so nodes are explored in discovery order, level by level. With a stack, the *most recent* node is explored next, giving depth-first order: a different traversal, not a slower BFS." },
      { question: "What happens if you call dequeue on an empty queue without checking first?", answer: "Depending on the implementation, it throws, returns `undefined`/`null`, or (in a hand-rolled circular buffer with no count check) reads stale data or corrupts the head/tail bookkeeping. Check for empty first." },
    ],
    prerequisites: ["stack"],
    relatedTopics: ["stack", "linked-lists"],
    keywords: ["queue", "FIFO", "enqueue", "dequeue"],
  },
  {
    id: "hash-tables",
    title: "Hash Tables",
    level: "intermediate",
    description: "A structure that finds a value almost instantly by its key, without searching everything.",
    explanation: `
Searching an array means checking items one at a time, which gets slow
with lots of data. A **hash table** turns a key (like a name or an id)
into a number with a **hash function**, then uses that number to jump
straight to where the value is stored.

In JavaScript, plain objects and the \`Map\` class both build on this idea.
    `.trim(),
    analogy:
      "A hash table is like a theater coat check. Instead of searching every coat, you get a numbered ticket (the hash), and the attendant goes straight to that spot for your coat.",
    examples: [
      {
        title: "Using an object (or Map) as a hash table",
        code: `const ages = {};

ages["amara"] = 28;
ages["diego"] = 34;

console.log(ages["amara"]); // 28 — near-instant lookup, not a search

const map = new Map();
map.set("amara", 28);
console.log(map.get("amara")); // 28`,
        walkthrough: [
          { code: "const ages = {};", explanation: "An empty object, used as a hash table." },
          { code: 'ages["amara"] = 28;', explanation: 'Stores 28 under the key "amara".' },
          { code: 'ages["diego"] = 34;', explanation: "Stores 34 under a different key." },
          { code: 'ages["amara"]', explanation: 'Jumps straight to the slot for "amara", no scanning.' },
        ],
      },
    ],
    howItWorks: `
A hash function turns a key into a number (a "hash") that maps to a
storage slot. A lookup hashes the key, jumps to that slot and reads the
value, with no scanning.

Sometimes two keys hash to the same slot (a "collision"). The table
handles this, for example by storing a small list at that slot.
    `.trim(),
    diagram: `
key "amara"
       ↓ hash function
    number: 42
       ↓
   slot 42 → 28
    `.trim(),
    whyItExists: `
Hash tables give O(1) average lookups, insertions and deletions. That
makes them essential for counting frequencies, caching results, removing
duplicates, and building sets and dictionaries.
    `.trim(),
    whenToUse: `
Use a hash table (object or Map) when you need fast lookup by key:
counting occurrences, checking for duplicates, caching results, or any
kind of dictionary.
    `.trim(),
    whenNotToUse: `
If you need items in a specific sequence, a hash table doesn't guarantee
position the way an array does. For a small, fixed handful of values,
checking each one directly can be faster.
    `.trim(),
    commonMistakes: [
      "Relying blindly on object key order. Modern JavaScript mostly preserves it for string keys, but know the rules rather than assume.",
      "Using an object when a `Map` would be safer, e.g. when keys aren't simple strings or when key order and size (`.size`) matter.",
      "Forgetting that average O(1) lookup can degrade if many keys collide (rare, but real).",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Use an object to count how many times each word appears in a sentence." },
      { difficulty: "Medium", prompt: "Write a function that returns `true` if an array has any duplicate values, using a hash table for O(n) performance." },
      { difficulty: "Hard", prompt: "Solve the 'two sum' problem (find two numbers in an array that add up to a target) in O(n) time using a hash table." },
    ],
    interviewQuestions: [
      { question: "What is a hash function?", answer: "A function that turns a key into a number that decides where its value is stored, ideally spreading keys evenly across slots." },
      { question: "What is the average time complexity of a hash table lookup?", answer: "O(1) on average, since the hash usually leads straight to the right slot." },
      { question: "What is a hash collision, and how is it handled?", answer: "Two different keys hash to the same slot. A common fix is to store several entries at that slot (e.g. in a small list) and check each one." },
      { question: "What is the load factor of a hash table, and why does it matter?", answer: "Stored entries divided by slots (`n / capacity`). As it rises, more keys share slots, so collisions grow and chains (or probe sequences) get longer, pushing lookups from O(1) toward O(n) in the worst case. Implementations resize when it crosses a threshold." },
      { question: "Why is resizing a hash table (rehashing) an O(n) operation, and why doesn't that ruin the 'O(1) average' claim for insertion?", answer: "Each entry's slot depends on `hash(key) % capacity`, so a new capacity moves almost every key. Resizing reinserts every entry into a bigger array: O(n). But resizes (usually doubling) get rarer as the table grows, so, like a dynamic array, the cost amortizes to O(1) per insertion." },
      { question: "Why can't you just delete an entry from an open-addressing hash table by clearing its slot to empty?", answer: "A lookup probes until it hits an *empty* slot, then concludes the key is absent. If a slot in the middle of a probe sequence is cleared, a lookup for a key stored further along stops there early and wrongly reports it missing." },
      { question: "What is the practical difference between using a plain JavaScript object and a `Map` as a hash table?", answer: "`Map` accepts any value as a key (including objects and functions, compared by reference), reliably keeps insertion order, and reports `.size`. A plain object coerces non-symbol keys to strings, inherits prototype properties unless guarded, and orders integer-like keys numerically before all others." },
      { question: "Compare a hash table to a balanced binary search tree (like a red-black tree) as a dictionary implementation — what does each give up?", answer: "A hash table gives O(1) average lookup/insert/delete but O(n) worst case, no ordering, and no efficient range queries or min/max. A balanced BST gives O(log n) worst case for all three, keeps keys sorted, and supports range queries and ordered traversal, but is slower on average for a plain exact-key lookup." },
    ],
    prerequisites: ["arrays"],
    relatedTopics: ["arrays", "strings", "big-o"],
    keywords: ["hash table", "hash map", "hash function", "collision", "dictionary"],
  },
  {
    id: "recursion",
    title: "Recursion",
    level: "intermediate",
    description: "A function that solves a problem by calling itself on a smaller version of the same problem.",
    explanation: `
Some problems are defined by smaller versions of themselves: the total of
a list, every folder inside a folder, a factorial. With **recursion**, a
function calls itself on a smaller input until the input is simple enough
to answer directly (the **base case**).

Every recursive function needs:

- a base case that stops the recursion
- a step that moves the problem toward that base case
    `.trim(),
    analogy:
      "Recursion is like Russian nesting dolls. You open each doll to find a smaller one inside, until you reach the smallest doll, which doesn't open. That smallest doll is the base case.",
    examples: [
      {
        title: "Factorial using recursion",
        code: `function factorial(n) {
  if (n <= 1) return 1;       // base case
  return n * factorial(n - 1); // recursive case
}

console.log(factorial(4)); // 4 * 3 * 2 * 1 = 24`,
        explanation:
          "Each call reduces `n` by 1 and calls itself, until `n` reaches 1 (the base case). Then the calls return back up the chain.",
        walkthrough: [
          { code: "function factorial(n) {", explanation: "Defines a function that calls itself." },
          { code: "if (n <= 1) return 1;", explanation: "The base case: stops the recursion once n is small enough." },
          { code: "return n * factorial(n - 1);", explanation: "The recursive case: multiplies n by the answer to a smaller version of the problem." },
        ],
      },
    ],
    howItWorks: `
Each recursive call goes on the call stack and waits for the call it made
to return. Once the base case is reached, the calls finish in reverse
order. Each one combines its result with what it got back, until the
original call returns.
    `.trim(),
    diagram: `
factorial(4)
  → 4 * factorial(3)
       → 3 * factorial(2)
            → 2 * factorial(1)
                 → returns 1 (base case)
            → returns 2 * 1 = 2
       → returns 3 * 2 = 6
  → returns 4 * 6 = 24
    `.trim(),
    whyItExists: `
Some structures and problems are naturally recursive: folders inside
folders, trees, some math definitions. Without recursion you need extra
bookkeeping that the call stack otherwise handles for you.
    `.trim(),
    whenToUse: `
Use recursion when a problem is defined by a smaller version of itself:
walking nested folders or a tree, or divide-and-conquer algorithms like
merge sort.
    `.trim(),
    whenNotToUse: `
For plain repetition (like summing a flat array), a loop is clearer and
avoids piling calls on the stack. On very large inputs, too many nested
calls can overflow the call stack.
    `.trim(),
    commonMistakes: [
      "Forgetting the base case, so the recursion never stops and the program crashes ('stack overflow').",
      "Writing a recursive case that doesn't move closer to the base case.",
      "Using recursion where a simple loop would be clearer and more efficient.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a recursive function that sums all numbers from 1 to n." },
      { difficulty: "Medium", prompt: "Write a recursive function that reverses a string." },
      { difficulty: "Hard", prompt: "Write a recursive function that returns all subsets of a given array." },
    ],
    interviewQuestions: [
      { question: "What two things does every recursive function need?", answer: "A base case that stops the recursion, and a recursive step that moves the input toward that base case." },
      { question: "What causes a 'stack overflow' in recursion?", answer: "Recursing too deeply (or forever, because of a missing or broken base case) fills the call stack past its limit." },
      { question: "When would you prefer recursion over a loop?", answer: "When the problem is recursive in shape, like trees, nested data or divide-and-conquer algorithms, where recursion reads more clearly than manual bookkeeping." },
      { question: "What is the time and space complexity of the recursive factorial function, and where does the space cost come from?", answer: "O(n) time: n calls before the base case. O(n) space, from the call stack, not the values: each pending call waits on the stack, so n frames are alive at the deepest point." },
      { question: "What is tail recursion, and does JavaScript automatically optimize it away like some other languages do?", answer: "A call is in tail position when it's the last thing the function does, with no work (like a multiplication) left afterwards. Engines with 'proper tail calls' reuse the current frame, making tail recursion O(1) stack space. ECMAScript 2015 includes proper tail calls, but most engines, including V8 (Chrome/Node.js), never shipped them; only Safari's JavaScriptCore does. So tail-recursive JavaScript does *not* reliably avoid stack growth." },
      { question: "What is memoization, and how does it change the time complexity of computing the nth Fibonacci number recursively?", answer: "Memoization caches each result by its input, so repeated calls return the cached value. Naive recursive Fibonacci recomputes the same subproblems (`fib(5)` calls `fib(3)` twice, `fib(2)` three times, and so on) and grows exponentially: usually quoted as O(2^n), with a tighter bound of O(φⁿ) ≈ O(1.618ⁿ). With memoization each `fib(k)` from 0 to n is computed once: O(n) time, plus O(n) space for the cache." },
      { question: "Why is naive recursive Fibonacci exponential, when the function only ever calls itself twice per invocation?", answer: "Each `fib(n)` calls `fib(n-1)` and `fib(n-2)`, and each of those calls two more. The number of calls roughly doubles per level over about n levels: exponential (usually bounded as O(2^n)). Many calls repeat the same subproblem; `fib(n-2)` is reached directly from `fib(n)` and again via `fib(n-1)`. That repeated work is what memoization removes." },
      { question: "What's the subtle bug in `function sum(arr) { if (arr.length === 0) return 0; sum(arr.slice(1)) + arr[0]; }`?", answer: "There's no `return` on the recursive line, so its value is computed and thrown away. For any non-empty array, the function returns `undefined` instead of the sum." },
    ],
    prerequisites: ["stack"],
    relatedTopics: ["stack", "binary-search"],
    keywords: ["recursion", "base case", "call stack", "stack overflow"],
  },
  {
    id: "binary-search",
    title: "Binary Search",
    level: "intermediate",
    description: "A fast way to find a value in a sorted list by repeatedly cutting the search area in half.",
    explanation: `
Checking items one at a time could take a million checks in a
million-item list. If the list is **sorted**, there's a faster way.

Check the middle item. If it's too big, the answer is in the left half;
if too small, the right half. Repeat on whatever is left. This is
**binary search**, and it finds a value among a million items in about
20 checks.
    `.trim(),
    analogy:
      "It's how you find a word in a paper dictionary. You don't start at page 1. You open to the middle, see whether you've gone too far, and jump to the middle of the correct half, repeating until you find the word.",
    examples: [
      {
        title: "Binary search implementation",
        code: `function binarySearch(sortedArray, target) {
  let low = 0;
  let high = sortedArray.length - 1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);

    if (sortedArray[mid] === target) return mid;
    if (sortedArray[mid] < target) {
      low = mid + 1; // search the right half
    } else {
      high = mid - 1; // search the left half
    }
  }

  return -1; // not found
}`,
        walkthrough: [
          { code: "let low = 0; let high = sortedArray.length - 1;", explanation: "Marks the search range: the whole array, to start." },
          { code: "const mid = Math.floor((low + high) / 2);", explanation: "Picks the middle index of the range." },
          { code: "if (sortedArray[mid] === target) return mid;", explanation: "Found it: return right away." },
          { code: "low = mid + 1; / high = mid - 1;", explanation: "Narrows the range to the half that could still hold the target." },
        ],
      },
    ],
    howItWorks: `
Each check rules out half of what's left. From \`n\` items you go to
\`n/2\`, then \`n/4\`, then \`n/8\`. That halving means only about
\`log2(n)\` steps, far fewer than checking every item.
    `.trim(),
    diagram: `
[1,3,5,7,9,11,13] — looking for 11
        ↓ check middle (7) → too small → search right half
   [9,11,13]
        ↓ check middle (11) → found!
    `.trim(),
    whyItExists: `
Binary search clearly shows why algorithm choice matters. On sorted data,
the same problem goes from O(n) to O(log n), a gap that becomes enormous
as data grows.
    `.trim(),
    whenToUse: `
Use binary search when you repeatedly search a large, sorted collection.
It turns an O(n) scan into an O(log n) lookup.
    `.trim(),
    whenNotToUse: `
If the data isn't sorted and can't easily stay sorted, sorting first costs
more than one linear search. For a very small list, just check each item.
    `.trim(),
    commonMistakes: [
      "Using binary search on unsorted data. It silently gives wrong answers instead of failing.",
      "Getting the `low`/`high` update backwards, causing an infinite loop or skipped elements.",
      "Off-by-one errors in the midpoint or the boundary updates.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Implement binary search on a sorted array of numbers, returning the target's index." },
      { difficulty: "Medium", prompt: "Change binary search to return the index where a value *should* be inserted to keep the array sorted, even if it isn't found." },
      { difficulty: "Hard", prompt: "Use binary search to find the smallest number in a sorted array that has been rotated (e.g. `[4,5,6,1,2,3]`)." },
    ],
    interviewQuestions: [
      { question: "What is required for binary search to work?", answer: "The data must be sorted. Binary search relies on ruling out half the remaining data with one comparison." },
      { question: "What is the time complexity of binary search?", answer: "O(log n), since each step halves the remaining search space." },
      { question: "In `const mid = Math.floor((low + high) / 2)`, why does this implementation need `while (low <= high)` rather than `while (low < high)`?", answer: "`low <= high` still checks the case `low === high`, the last remaining candidate. With `low < high`, that element is skipped and a target sitting there is wrongly reported 'not found'." },
      { question: "What's the classic overflow bug with `mid = Math.floor((low + high) / 2)` in languages with fixed-width integers, and how do implementations avoid it?", answer: "If `low + high` exceeds the maximum integer (32-bit signed overflow in Java/C++), it wraps to a negative or garbage value and `mid` is nonsense. The fix is `mid = low + Math.floor((high - low) / 2)`, which never adds the two. It's not a practical concern for array indices in JavaScript, whose numbers are IEEE-754 doubles that represent integers exactly up to 2^53, but it's a real trap in fixed-width-integer languages." },
      { question: "How would you modify binary search to find the leftmost (first) occurrence of a target value that appears multiple times in a sorted array?", answer: "On `arr[mid] === target`, don't return. Record `mid` as a candidate and keep searching the *left* half (`high = mid - 1`) until `low > high`. The last candidate recorded is the leftmost occurrence. Still O(log n)." },
      { question: "How would you search for a target in a sorted array that's been rotated at an unknown pivot (e.g. `[4,5,6,7,0,1,2]`), while keeping O(log n) time?", answer: "Each step, compare `arr[low]` with `arr[mid]` to find the normally sorted half. If `arr[low] <= arr[mid]`, the left half is sorted: search it if the target falls in its range, otherwise search the right half. If the right half is the sorted one, do the mirror image. One half is still discarded per step, so it stays O(log n)." },
      { question: "What is 'binary search on the answer,' and what property must the answer space have for it to apply, even with no literal sorted array to search?", answer: "It applies halving to a range of candidate answers. You need a cheap check for 'is this candidate feasible?', and feasibility must be monotonic: once a value works, every value on one side of it works too. That yes/no boundary lets you discard half the candidates per check, like a sorted array." },
      { question: "Compare a hash table lookup to binary search for finding a value — when would you prefer O(log n) binary search over O(1) average hash table lookup?", answer: "Prefer binary search on a sorted array when you also need range queries, min/max or ordered iteration, which a hash table can't do efficiently. For exact lookups only, the hash table's O(1) average beats O(log n)." },
    ],
    prerequisites: ["arrays", "recursion"],
    relatedTopics: ["big-o", "arrays", "recursion"],
    keywords: ["binary search", "sorted array", "log n", "divide and conquer"],
  },
];
