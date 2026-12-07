import type { Topic } from "../../types/content";
import { md } from "../ai-engineering/md";

export const dsaTopics: Topic[] = [
  {
    id: "big-o-notation",
    title: "Big O notation",
    level: "beginner",
    description: "Data structures and algorithms: a way to describe how the work of a program grows as the input gets bigger.",
    explanation: md(
      "**Big O** describes how running time (or memory) grows as the input size **n** grows. It ignores small details and keeps only the biggest growth term.",
      "- **O(1)**: constant, does not depend on n.\n- **O(log n)**: grows very slowly, like halving the data each step.\n- **O(n)**: grows in step with n, like one loop.\n- **O(n log n)**: typical for good sorting.\n- **O(n^2)**: a loop inside a loop; gets slow fast.",
    ),
    analogy: "Finding a name in a phone book: reading every page is O(n), but opening in the middle and halving is O(log n).",
    examples: [
      {
        title: "Same answer, different growth",
        code: `function hasDuplicateSlow(items) {
  for (let i = 0; i < items.length; i++)
    for (let j = i + 1; j < items.length; j++)
      if (items[i] === items[j]) return true;
  return false;
}

function hasDuplicateFast(items) {
  return new Set(items).size !== items.length;
}`,
        language: "javascript",
        explanation: "The first is O(n^2), the second is O(n) because a Set lookup is constant time on average.",
      },
    ],
    howItWorks: "Count how many steps the code takes as n grows, then drop constants and smaller terms. 3n + 10 becomes O(n). Nested loops multiply; sequential loops add.",
    whyItExists: "A solution that works on 100 records can freeze on 1 million. Big O lets you predict that before it happens.",
    whenToUse: "Use it to compare approaches and to spot slow code on large data, such as a customer's full export.",
    whenNotToUse: "Do not optimize small inputs. Measure first; a clear O(n^2) on 20 items is fine.",
    commonMistakes: [
      "Forgetting that built-ins like includes, indexOf and slice are O(n) loops.",
      "Optimizing code that is not the bottleneck.",
      "Ignoring memory: fast code that stores everything can run out of RAM.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "State the Big O of: reading arr[5], looping once over arr, and two nested loops over arr." },
      { difficulty: "Medium", prompt: "Time hasDuplicateSlow and hasDuplicateFast on arrays of 1,000, 10,000 and 50,000 items and note how each time grows." },
    ],
    interviewQuestions: [
      { question: "What does O(n log n) mean?", answer: "Work grows a little faster than linearly, as in efficient comparison sorts like merge sort." },
      { question: "Why drop constants in Big O?", answer: "Big O describes growth for large n, where constants matter much less than the shape of the growth." },
    ],
    relatedTopics: ["hash-maps-and-sets", "sorting-and-searching"],
    keywords: ["Big O", "time complexity", "space complexity", "growth"],
  },
  {
    id: "arrays-and-strings",
    title: "Arrays and strings",
    level: "beginner",
    description: "Data structures and algorithms: ordered lists and text, the most common data you handle, and what their operations cost.",
    explanation: md(
      "An **array** is an ordered list with an index. Reading by index is O(1). Adding or removing at the end is O(1). Adding or removing at the start or middle is O(n) because items must shift.",
      "A **string** is like an array of characters, but in JavaScript it is **immutable**: you cannot change it in place. Building a string piece by piece makes new strings, so collect pieces in an array and join them.",
    ),
    analogy: "An array is a row of numbered lockers: you jump to any locker instantly, but squeezing a new one in the middle means moving all those after it.",
    examples: [
      {
        title: "Reverse words efficiently",
        code: `function reverseWords(text) {
  return text.trim().split(/\\s+/).reverse().join(" ");
}

console.log(reverseWords("  hello big   world "));`,
        language: "javascript",
        explanation: "This prints 'world big hello' in O(n): split into words, reverse the array, join back.",
      },
    ],
    howItWorks: "Array items sit next to each other in memory, so an index maps straight to a position. That is why reads are fast and inserts in the middle are slow.",
    whyItExists: "Most input from APIs and files is lists and text. Knowing their costs helps you pick the right tool.",
    whenToUse: "Use arrays when order matters and you mostly read by position or add to the end.",
    whenNotToUse: "Do not use an array for frequent lookups by value (use a Map or Set) or for frequent inserts at the front (use a queue).",
    commonMistakes: [
      "Using shift in a loop on a big array, which makes it O(n^2).",
      "Comparing arrays with ===, which compares references, not contents.",
      "Concatenating strings in a big loop instead of joining.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write isPalindrome(text) that ignores case and spaces." },
      { difficulty: "Medium", prompt: "Write a function that finds the longest word in a sentence and, on ties, returns the first one, in one pass." },
    ],
    interviewQuestions: [
      { question: "Why is shift slow on big arrays?", answer: "Removing the first item moves every other item one place left, so it is O(n)." },
      { question: "Are JavaScript strings mutable?", answer: "No. Operations like replace return a new string, which is why heavy concatenation can be wasteful." },
    ],
    relatedTopics: ["two-pointers-and-sliding-window", "hash-maps-and-sets"],
    keywords: ["array", "string", "index", "immutable"],
  },
  {
    id: "hash-maps-and-sets",
    title: "Hash maps and sets",
    level: "beginner",
    description: "Data structures and algorithms: key-value lookups in constant time, and unique collections, the most useful tool for speeding up code.",
    explanation: md(
      "A **hash map** (`Map` in JavaScript) stores key-value pairs. A **set** (`Set`) stores unique values. Both can add, check and remove in **O(1) on average**.",
      "A **hash function** turns a key into a number that picks where to store it. Two keys can land in the same spot (a **collision**), which the structure handles internally.",
    ),
    analogy: "A coat check: hand over a ticket (key) and get the right coat instantly, with no searching through the whole rack.",
    examples: [
      {
        title: "Count with a Map",
        code: `function countBy(items) {
  const counts = new Map();
  for (const item of items) counts.set(item, (counts.get(item) ?? 0) + 1);
  return counts;
}

console.log(countBy(["a", "b", "a"]));`,
        language: "javascript",
        explanation: "One pass with constant-time updates gives O(n) instead of counting each item with a nested loop.",
      },
    ],
    howItWorks: "The key is hashed to a slot in an internal array. Lookups go straight to that slot. Worst case is slower with many collisions, but on average it is constant.",
    whyItExists: "Looking up by value in an array is O(n). Hashing makes it nearly instant, which turns many O(n^2) solutions into O(n).",
    whenToUse: "Use them for counting, grouping, de-duplicating, joining two datasets by id, and caching results.",
    whenNotToUse: "Do not use them when you need sorted order or range queries; the keys are not ordered.",
    commonMistakes: [
      "Using an object as a map with user-controlled keys, which risks keys like __proto__. Prefer Map.",
      "Using objects as Map keys and expecting equal-looking objects to match; they compare by reference.",
      "Using array.includes on large data instead of a Set.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write firstDuplicate(items) that returns the first repeated value using a Set." },
      { difficulty: "Medium", prompt: "Given two arrays of records with an id, join them into one array by id using a Map, in O(n + m)." },
    ],
    interviewQuestions: [
      { question: "Why are hash map lookups O(1)?", answer: "The key is hashed straight to a storage slot, so no scanning is needed. This is on average; many collisions can slow it." },
      { question: "Map versus plain object?", answer: "Map accepts any key type, keeps insertion order, and has no prototype key problems. Use it for dynamic key-value data." },
    ],
    relatedTopics: ["big-o-notation", "arrays-and-strings"],
    keywords: ["Map", "Set", "hash", "lookup"],
  },
  {
    id: "linked-lists",
    title: "Linked lists",
    level: "beginner",
    description: "Data structures and algorithms: a chain of nodes where each points to the next, with cheap inserts but slow lookups.",
    explanation: md(
      "A **linked list** is a chain of **nodes**. Each node holds a value and a pointer to the next node. You can only reach a node by walking from the head, so lookup is O(n).",
      "Inserting or deleting after a node you already hold is O(1), because only pointers change. A **doubly linked list** also has a pointer to the previous node.",
    ),
    analogy: "A treasure hunt: each clue tells you where the next one is, and you cannot skip ahead.",
    examples: [
      {
        title: "Build and reverse a list",
        code: `function toList(values) {
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = { value: values[i], next: head };
  return head;
}

function reverse(head) {
  let previous = null;
  while (head) [head.next, previous, head] = [previous, head, head.next];
  return previous;
}

let node = reverse(toList([1, 2, 3]));
while (node) { console.log(node.value); node = node.next; }`,
        language: "javascript",
        explanation: "Reversing walks the list once and flips each pointer, in O(n) time and O(1) extra space.",
      },
    ],
    howItWorks: "Nodes can be anywhere in memory; only the pointers connect them. To insert, create a node and update two pointers. To find the middle, a common trick uses a slow and a fast pointer.",
    whyItExists: "It avoids shifting items on insert, and it is the basis for queues, caches (like LRU) and other structures.",
    whenToUse: "Use one when you add and remove at known positions very often, such as building an LRU cache.",
    whenNotToUse: "In everyday JavaScript, arrays are almost always better: faster to read and friendlier to the CPU cache.",
    commonMistakes: [
      "Losing the rest of the list by overwriting next before saving it.",
      "Not handling an empty list or a single node.",
      "Creating an accidental cycle that makes loops run forever.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write length(head) that counts the nodes in a list." },
      { difficulty: "Medium", prompt: "Write hasCycle(head) using a slow and a fast pointer; test it with a list whose tail points back to a node." },
    ],
    interviewQuestions: [
      { question: "Array versus linked list?", answer: "Arrays give O(1) access by index but slow middle inserts. Linked lists give O(1) insert at a known node but O(n) access." },
      { question: "How do you detect a cycle?", answer: "Move one pointer one step and another two steps at a time. If they ever meet, there is a cycle." },
    ],
    relatedTopics: ["stacks-and-queues", "arrays-and-strings"],
    keywords: ["linked list", "node", "pointer", "cycle"],
  },
  {
    id: "stacks-and-queues",
    title: "Stacks and queues",
    level: "beginner",
    description: "Data structures and algorithms: last-in-first-out and first-in-first-out collections used for undo, parsing and job processing.",
    explanation: md(
      "A **stack** is last in, first out (LIFO): you add (**push**) and remove (**pop**) at the same end. A **queue** is first in, first out (FIFO): you add at the back and remove from the front.",
      "Stacks power undo, matching brackets and the call stack. Queues power job processing, message systems and breadth-first search.",
    ),
    analogy: "A stack is a pile of plates; a queue is the line at a shop.",
    examples: [
      {
        title: "Balanced brackets with a stack",
        code: `function isBalanced(text) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const stack = [];
  for (const char of text) {
    if ("([{".includes(char)) stack.push(char);
    else if (pairs[char] && stack.pop() !== pairs[char]) return false;
  }
  return stack.length === 0;
}

console.log(isBalanced("{[()]}"), isBalanced("(]"));`,
        language: "javascript",
        explanation: "Each closing bracket must match the most recent opening one, which is exactly what a stack gives you.",
      },
    ],
    howItWorks: "In JavaScript, push and pop on an array make a stack in O(1). For a queue, array shift is O(n) on big arrays, so use two pointers or a linked list for large queues.",
    whyItExists: "Many problems have a natural 'most recent first' or 'oldest first' order, and these structures enforce it.",
    whenToUse: "Use a stack for nested structures and undo. Use a queue for fair, in-order processing of jobs or requests.",
    whenNotToUse: "If you need to pick items by priority or by key, use a heap or a map instead.",
    commonMistakes: [
      "Using shift for a large queue, making it slow.",
      "Popping from an empty stack without checking.",
      "Mixing up LIFO and FIFO order in a design.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Reverse a string using a stack built from an array." },
      { difficulty: "Medium", prompt: "Implement a Queue class with enqueue, dequeue and size that dequeues in O(1) using a head index." },
    ],
    interviewQuestions: [
      { question: "Stack versus queue?", answer: "A stack removes the newest item first (LIFO); a queue removes the oldest first (FIFO)." },
      { question: "Where do queues appear in real systems?", answer: "In job queues and message brokers, where work is processed in order and producers and consumers run at different speeds." },
    ],
    relatedTopics: ["linked-lists", "graphs"],
    keywords: ["stack", "queue", "LIFO", "FIFO"],
  },
  {
    id: "binary-trees-and-bsts",
    title: "Binary trees and BSTs",
    level: "beginner",
    description: "Data structures and algorithms: tree shaped data where each node has up to two children, and sorted trees that search fast.",
    explanation: md(
      "A **tree** is nodes connected downward from one **root**. In a **binary tree** each node has at most two children, left and right.",
      "A **binary search tree** (BST) keeps smaller values on the left and larger on the right of each node. Searching then halves the options each step: O(log n) if the tree is balanced, but O(n) if it degenerates into a line.",
    ),
    analogy: "A tree is a family tree, and a BST is a guessing game where each answer sends you left or right.",
    examples: [
      {
        title: "Insert, search and in-order walk",
        code: `function insert(node, value) {
  if (!node) return { value, left: null, right: null };
  if (value < node.value) node.left = insert(node.left, value);
  else node.right = insert(node.right, value);
  return node;
}

function inOrder(node, out = []) {
  if (node) { inOrder(node.left, out); out.push(node.value); inOrder(node.right, out); }
  return out;
}

let root = null;
for (const n of [5, 2, 8, 1, 3]) root = insert(root, n);
console.log(inOrder(root));`,
        language: "javascript",
        explanation: "An in-order walk of a BST returns values in sorted order: 1, 2, 3, 5, 8.",
      },
    ],
    howItWorks: "Tree work is mostly recursion: do something with the node, then handle the left and right children. Depth-first walks go deep first; breadth-first walks go level by level using a queue.",
    whyItExists: "Trees model hierarchies (folders, comments, JSON) and give fast sorted search and range queries.",
    whenToUse: "Use trees for hierarchical data and when you need sorted data with inserts and lookups.",
    whenNotToUse: "If you only need lookup by key, a hash map is simpler and faster.",
    commonMistakes: [
      "Forgetting the base case for null in recursion.",
      "Assuming a BST is always balanced; sorted input makes it a line.",
      "Mixing up the in-order, pre-order and post-order walks.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write height(node) that returns the depth of a tree using recursion." },
      { difficulty: "Medium", prompt: "Write isValidBst(node) that checks the whole tree using min and max bounds, not just each node's direct children." },
    ],
    interviewQuestions: [
      { question: "What is the cost of searching a BST?", answer: "O(log n) when balanced, because each step discards half the tree. O(n) in the worst case when the tree is a line." },
      { question: "What does an in-order walk of a BST give?", answer: "The values in sorted order." },
    ],
    relatedTopics: ["recursion-and-backtracking", "heaps-and-priority-queues"],
    keywords: ["binary tree", "BST", "traversal", "recursion"],
  },
  {
    id: "heaps-and-priority-queues",
    title: "Heaps and priority queues",
    level: "beginner",
    description: "Data structures and algorithms: a structure that always gives you the smallest (or largest) item first, used for top-k and scheduling.",
    explanation: md(
      "A **priority queue** hands you the item with the highest priority first, not the oldest. It is usually built with a **heap**: a tree stored in an array where each parent is smaller than (or equal to) its children in a **min-heap**.",
      "Reading the minimum is O(1). Adding and removing the minimum are O(log n). JavaScript has no built-in heap, so you write one or use a library.",
    ),
    analogy: "A hospital emergency room: the most urgent patient is seen first, not the one who arrived first.",
    examples: [
      {
        title: "A small min-heap",
        code: `class MinHeap {
  constructor() { this.items = []; }
  push(value) {
    const a = this.items;
    a.push(value);
    let i = a.length - 1;
    while (i > 0 && a[(i - 1) >> 1] > a[i]) {
      [a[(i - 1) >> 1], a[i]] = [a[i], a[(i - 1) >> 1]];
      i = (i - 1) >> 1;
    }
  }
  pop() {
    const a = this.items, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        let s = i;
        for (const c of [2 * i + 1, 2 * i + 2]) if (c < a.length && a[c] < a[s]) s = c;
        if (s === i) break;
        [a[s], a[i]] = [a[i], a[s]];
        i = s;
      }
    }
    return top;
  }
}`,
        language: "javascript",
        explanation: "Push bubbles a new value up; pop moves the last value to the top and sinks it. Both take O(log n).",
      },
    ],
    howItWorks: "The children of index i are at 2i + 1 and 2i + 2, so no pointers are needed. Pushing adds at the end and swaps upward; popping swaps in the last item at the top and sinks it down.",
    whyItExists: "Sorting everything just to get the smallest few is wasteful. A heap keeps just enough order to give the next best item cheaply.",
    whenToUse: "Use it for top-k results, schedulers, merging sorted streams, and shortest-path algorithms.",
    whenNotToUse: "If you need the full list sorted, or to search for arbitrary items, a heap is the wrong tool.",
    commonMistakes: [
      "Re-sorting an array on every insert instead of using a heap.",
      "Confusing a heap with a BST; a heap does not keep full sorted order.",
      "Using a min-heap when you need the largest k items without bounding its size.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Push the numbers 5, 1, 4, 2 into the MinHeap and pop them all. Confirm you get 1, 2, 4, 5." },
      { difficulty: "Medium", prompt: "Find the 3 largest numbers in a large array by keeping a min-heap of size 3." },
    ],
    interviewQuestions: [
      { question: "What are the costs of a heap?", answer: "Peek is O(1); push and pop are O(log n). Building from n items can be done in O(n)." },
      { question: "How do you get the top k items efficiently?", answer: "Keep a min-heap of size k and drop the smallest when it grows. That takes O(n log k)." },
    ],
    relatedTopics: ["binary-trees-and-bsts", "sorting-and-searching"],
    keywords: ["heap", "priority queue", "top-k", "min-heap"],
  },
  {
    id: "graphs",
    title: "Graphs",
    level: "beginner",
    description: "Data structures and algorithms: nodes connected by edges, used for maps, dependencies and relationships, plus BFS and DFS.",
    explanation: md(
      "A **graph** is a set of **nodes** (vertices) joined by **edges**. Edges can be directed (one way) or undirected, and may have weights. Most real relationships are graphs: roads, friends, service dependencies.",
      "The usual way to store one is an **adjacency list**: a map from each node to its neighbours. The two basic walks are **BFS** (breadth-first, uses a queue, finds the shortest path in an unweighted graph) and **DFS** (depth-first, uses a stack or recursion).",
    ),
    analogy: "A subway map: stations are nodes, tracks are edges, and the fewest stops is a BFS.",
    examples: [
      {
        title: "Shortest path with BFS",
        code: `function shortestPath(graph, start, goal) {
  const queue = [[start]];
  const seen = new Set([start]);
  for (let i = 0; i < queue.length; i++) {
    const path = queue[i];
    const node = path[path.length - 1];
    if (node === goal) return path;
    for (const next of graph[node] ?? []) {
      if (!seen.has(next)) { seen.add(next); queue.push([...path, next]); }
    }
  }
  return null;
}

console.log(shortestPath({ a: ["b", "c"], b: ["d"], c: ["d"], d: [] }, "a", "d"));`,
        language: "javascript",
        explanation: "BFS visits nodes in order of distance, so the first path to the goal is the shortest. The seen set prevents loops.",
      },
    ],
    howItWorks: "Visit a node, mark it seen, then add its unseen neighbours to a queue (BFS) or stack (DFS). Time is O(V + E): every node and edge is looked at once.",
    whyItExists: "Many problems, like dependency order, routing and recommendations, are really questions about connections.",
    whenToUse: "Use graphs for dependencies, networks, permissions that inherit, and anything with many-to-many links.",
    whenNotToUse: "If the data is a plain list or a strict hierarchy, an array or tree is simpler.",
    commonMistakes: [
      "Forgetting a seen set, which loops forever on cycles.",
      "Using DFS when the shortest path is needed.",
      "Using an adjacency matrix for a large sparse graph, which wastes memory.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Build an adjacency list from an array of [from, to] pairs and print each node's neighbours." },
      { difficulty: "Medium", prompt: "Given task dependencies as pairs, write a function that returns a valid order to run the tasks, or reports a cycle." },
    ],
    interviewQuestions: [
      { question: "BFS versus DFS?", answer: "BFS explores level by level with a queue and finds shortest paths in unweighted graphs. DFS goes deep first with a stack or recursion and suits cycle checks and ordering." },
      { question: "What is the cost of BFS?", answer: "O(V + E) time, where V is the number of nodes and E the number of edges." },
    ],
    relatedTopics: ["stacks-and-queues", "recursion-and-backtracking"],
    keywords: ["graph", "BFS", "DFS", "adjacency list"],
  },
  {
    id: "recursion-and-backtracking",
    title: "Recursion and backtracking",
    level: "beginner",
    description: "Data structures and algorithms: solving a problem by calling the same function on smaller pieces, and trying then undoing choices.",
    explanation: md(
      "**Recursion** means a function calls itself on a smaller version of the problem. It needs a **base case** that stops, and a step that moves toward it.",
      "**Backtracking** is recursion that explores choices: pick one, go deeper, and if it fails **undo** the pick and try the next. It is used for permutations, puzzles and search with constraints.",
    ),
    analogy: "Like a maze: at each fork pick a path, and when you hit a dead end walk back to the last fork and try another.",
    examples: [
      {
        title: "All subsets with backtracking",
        code: `function subsets(items) {
  const result = [];
  function walk(start, current) {
    result.push([...current]);
    for (let i = start; i < items.length; i++) {
      current.push(items[i]);
      walk(i + 1, current);
      current.pop();
    }
  }
  walk(0, []);
  return result;
}

console.log(subsets([1, 2, 3]).length);`,
        language: "javascript",
        explanation: "Choose an item, recurse, then pop it to undo the choice. It prints 8, which is 2 to the power of 3.",
      },
    ],
    howItWorks: "Each call goes on the call stack. Calls stop at the base case and the results come back up. Very deep recursion can overflow the stack, so deep problems may need a loop.",
    whyItExists: "Many problems (trees, nested data, combinations) are naturally made of smaller copies of themselves.",
    whenToUse: "Use it for trees, nested JSON and exploring combinations with limits.",
    whenNotToUse: "Avoid it when depth can be huge or the same subproblems repeat (use a loop or dynamic programming).",
    commonMistakes: [
      "Missing or wrong base case, which causes a stack overflow.",
      "Forgetting to undo a choice in backtracking.",
      "Pushing the same array reference into results instead of a copy.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write sumDigits(n) recursively, with a clear base case." },
      { difficulty: "Medium", prompt: "Write permutations(items) using backtracking and check that [1, 2, 3] gives 6 results." },
    ],
    interviewQuestions: [
      { question: "What makes a recursive function correct?", answer: "A base case that stops it and a recursive step that always makes the problem smaller." },
      { question: "What is backtracking?", answer: "Recursive search that builds a solution step by step and undoes a step when it leads nowhere, then tries another." },
    ],
    relatedTopics: ["dynamic-programming-basics", "binary-trees-and-bsts"],
    keywords: ["recursion", "base case", "backtracking", "call stack"],
  },
  {
    id: "sorting-and-searching",
    title: "Sorting and searching",
    level: "beginner",
    description: "Data structures and algorithms: how sorting works, which sorts are fast, and how to sort and search data in practice.",
    explanation: md(
      "Sorting puts items in order. Simple sorts (bubble, insertion) are **O(n^2)**. Good general sorts like **merge sort** and quicksort are **O(n log n)**. Merge sort splits the list in half, sorts each half, then merges them.",
      "In practice you use the built-in sort. Searching an unsorted list means checking each item (O(n)); in a sorted list you can use binary search instead.",
    ),
    analogy: "Sorting a deck of cards: you can compare cards one by one for hours, or split the deck into piles and merge them.",
    examples: [
      {
        title: "Sort objects the right way",
        code: `const orders = [
  { id: "b", total: 30 },
  { id: "a", total: 30 },
  { id: "c", total: 10 },
];

orders.sort((x, y) => y.total - x.total || x.id.localeCompare(y.id));
console.log(orders.map((o) => o.id));`,
        language: "javascript",
        explanation: "Sorts by total descending, then by id. Always pass a comparator for numbers; the default sorts as text.",
      },
    ],
    howItWorks: "A comparison sort cannot beat O(n log n) in general. Array.sort in modern JavaScript is stable: equal items keep their original order, which helps when sorting by several fields.",
    whyItExists: "Sorted data is easier to search, de-duplicate, merge and present.",
    whenToUse: "Sort when you need ordered output or want to prepare for binary search or merging.",
    whenNotToUse: "Do not sort just to find a min or max; one pass is O(n). Do not sort inside a loop.",
    commonMistakes: [
      "Using sort without a comparator on numbers, so 10 comes before 2.",
      "Forgetting that sort changes the original array.",
      "Writing a comparator that returns a boolean instead of a number.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Sort [10, 2, 33, 4] correctly in ascending order and show what happens without a comparator." },
      { difficulty: "Medium", prompt: "Implement merge sort on an array of numbers and check it against Array.sort on random input." },
    ],
    interviewQuestions: [
      { question: "Why is the default JavaScript sort surprising for numbers?", answer: "It compares items as strings, so [10, 2] sorts as 10 before 2. Pass (a, b) => a - b." },
      { question: "What does a stable sort mean?", answer: "Items that compare as equal stay in their original relative order." },
    ],
    relatedTopics: ["binary-search", "big-o-notation"],
    keywords: ["sorting", "merge sort", "comparator", "stable sort"],
  },
  {
    id: "binary-search",
    title: "Binary search",
    level: "beginner",
    description: "Data structures and algorithms: finding a value in sorted data by repeatedly halving the search range in O(log n).",
    explanation: md(
      "**Binary search** finds a value in a **sorted** array. Look at the middle: if it is the target, done. If the target is smaller, search the left half; otherwise the right half. Each step halves the range, so it takes O(log n) steps.",
      "It also works on any yes/no question that flips once, such as 'what is the first version with a bug?'.",
    ),
    analogy: "Guessing a number from 1 to 100: 50? Higher. 75? Lower. You find it in about 7 guesses.",
    examples: [
      {
        title: "Binary search",
        code: `function binarySearch(sorted, target) {
  let low = 0;
  let high = sorted.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (sorted[mid] === target) return mid;
    if (sorted[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}

console.log(binarySearch([1, 3, 5, 7, 9], 7));`,
        language: "javascript",
        explanation: "It returns index 3. The range shrinks every loop, so it always ends.",
      },
    ],
    howItWorks: "Keep two bounds, low and high. Pick mid, compare, and move one bound past mid. Stop when low passes high, which means the value is not there.",
    whyItExists: "Checking every item in a million-item list takes up to a million steps. Binary search needs about 20.",
    whenToUse: "Use it on sorted data, or to find a threshold in a monotonic yes/no problem.",
    whenNotToUse: "Do not use it on unsorted data, or on small lists where a simple loop is just as clear.",
    commonMistakes: [
      "Using it on data that is not sorted.",
      "Off-by-one errors: low <= high, mid + 1 and mid - 1.",
      "Forgetting that finding the first or last duplicate needs a slight change.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run binarySearch on a sorted list for a present and a missing value and print the steps taken." },
      { difficulty: "Medium", prompt: "Write firstBad(isBad, n) that finds the first version from 1 to n where isBad returns true, with the fewest calls." },
    ],
    interviewQuestions: [
      { question: "What is the cost of binary search?", answer: "O(log n) time and O(1) extra space for the loop version. The data must already be sorted." },
      { question: "What are common bugs?", answer: "Off-by-one errors in the bounds and loop condition, and using it on unsorted data." },
    ],
    relatedTopics: ["sorting-and-searching", "big-o-notation"],
    keywords: ["binary search", "sorted", "log n", "bounds"],
  },
  {
    id: "two-pointers-and-sliding-window",
    title: "Two pointers and sliding window",
    level: "beginner",
    description: "Data structures and algorithms: two indexes moving over an array to turn nested loops into a single pass.",
    explanation: md(
      "**Two pointers** uses two indexes that move through data, often from both ends towards the middle of a sorted array. It replaces a nested loop with one pass, O(n).",
      "A **sliding window** keeps a range [left, right] that you grow on the right and shrink on the left, tracking a running value like a sum or a set of characters. Use it for 'longest/shortest stretch where...' questions.",
    ),
    analogy: "A sliding window is moving a magnifying glass along a line of text, widening or narrowing it as you read.",
    examples: [
      {
        title: "Longest substring without repeats",
        code: `function longestUnique(text) {
  const seen = new Set();
  let left = 0;
  let best = 0;
  for (let right = 0; right < text.length; right++) {
    while (seen.has(text[right])) seen.delete(text[left++]);
    seen.add(text[right]);
    best = Math.max(best, right - left + 1);
  }
  return best;
}

console.log(longestUnique("abcabcbb"));`,
        language: "javascript",
        explanation: "Each character enters and leaves the window at most once, so it is O(n). It prints 3.",
      },
    ],
    howItWorks: "Move the right edge to take in new items. When the rule breaks, move the left edge until it holds again. Each pointer only moves forward, so total work is linear.",
    whyItExists: "Checking every pair or every substring is O(n^2) or worse. These patterns avoid repeated work.",
    whenToUse: "Use two pointers for sorted arrays and pair problems, and a window for contiguous ranges.",
    whenNotToUse: "They do not fit when items you need are not contiguous, or when the data is unsorted and order cannot change.",
    commonMistakes: [
      "Using two pointers on unsorted data without sorting first.",
      "Forgetting to shrink the window, or updating the answer at the wrong time.",
      "Off-by-one when computing the window length (right - left + 1).",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Given a sorted array and a target, find a pair that sums to it using two pointers from both ends." },
      { difficulty: "Medium", prompt: "Find the maximum sum of any 3 consecutive numbers with a sliding window in O(n)." },
    ],
    interviewQuestions: [
      { question: "When does two pointers apply?", answer: "Usually when the data is sorted or when you scan from both ends. It cuts an O(n^2) pair search to O(n)." },
      { question: "Why is a sliding window O(n)?", answer: "Each pointer only moves forward, so every element is added and removed at most once." },
    ],
    relatedTopics: ["arrays-and-strings", "hash-maps-and-sets"],
    keywords: ["two pointers", "sliding window", "O(n)", "substring"],
  },
  {
    id: "dynamic-programming-basics",
    title: "Dynamic programming basics",
    level: "beginner",
    description: "Data structures and algorithms: solving a problem by storing answers to overlapping smaller problems instead of recomputing them.",
    explanation: md(
      "**Dynamic programming** (DP) solves a problem by breaking it into smaller subproblems and **remembering** each answer so it is computed only once. It applies when subproblems overlap and the best answer is built from the best answers to smaller ones.",
      "Two styles: **top-down** (recursion plus a cache, called memoization) and **bottom-up** (fill a table from small cases up).",
    ),
    analogy: "Writing an answer in your notebook the first time, so next time you look it up instead of working it out again.",
    examples: [
      {
        title: "Fibonacci with memoization",
        code: `function fib(n, memo = new Map()) {
  if (n <= 1) return n;
  if (memo.has(n)) return memo.get(n);
  const value = fib(n - 1, memo) + fib(n - 2, memo);
  memo.set(n, value);
  return value;
}

console.log(fib(50));`,
        language: "javascript",
        explanation: "Without the memo this takes exponential time; with it each n is computed once, so O(n).",
      },
    ],
    howItWorks: md(
      "- Define what a subproblem means (for example, the best answer for the first i items).\n- Write how a bigger answer comes from smaller ones.\n- Set the base cases, then store results in a map or array.",
    ),
    whyItExists: "Plain recursion can repeat the same work an exponential number of times. DP turns that into polynomial time.",
    whenToUse: "Use it for counting ways, best-value choices and minimum-cost problems with overlapping subproblems.",
    whenNotToUse: "Skip it when subproblems do not overlap, or a greedy or simple loop gives the answer.",
    commonMistakes: [
      "Not defining clearly what each table cell or memo key means.",
      "Missing base cases.",
      "Using DP where no subproblem repeats, adding memory for nothing.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Compute fib(40) with and without the memo and compare timing." },
      { difficulty: "Medium", prompt: "Count the ways to climb n stairs taking 1 or 2 steps at a time, bottom-up with two variables." },
    ],
    interviewQuestions: [
      { question: "What is memoization?", answer: "Caching the result of a function call by its inputs so repeated calls return the stored answer instead of recomputing." },
      { question: "How do you know a problem fits DP?", answer: "It breaks into smaller subproblems that repeat, and the best overall answer is made from best answers to those subproblems." },
    ],
    relatedTopics: ["recursion-and-backtracking", "hash-maps-and-sets"],
    keywords: ["dynamic programming", "memoization", "subproblem", "tabulation"],
  },
];
