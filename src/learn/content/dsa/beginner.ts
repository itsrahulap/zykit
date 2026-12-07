import type { Topic } from "../../types/content";

export const dsaBeginnerTopics: Topic[] = [
  {
    id: "big-o",
    title: "Big O",
    level: "beginner",
    description: "A way to describe how much slower or bigger a program gets as its input grows.",
    explanation: `
Two solutions can both "work" but behave very differently as data grows.
One stays fast with a million items; another grinds to a halt.

**Big O notation** describes that growth: how the time (or memory) a
program needs scales with input size, regardless of hardware. Written
\`O(1)\`, \`O(n)\`, or \`O(n²)\`, where \`n\` is the input size.
    `.trim(),
    analogy:
      "Looking up a word in a dictionary is fast, even a huge one. Checking every page one by one gets much slower as the dictionary grows. Big O describes that difference.",
    examples: [
      {
        title: "O(1) vs O(n)",
        code: `// O(1) — constant time: same speed no matter the array size
function getFirst(arr) {
  return arr[0];
}

// O(n) — linear time: gets slower as the array grows
function findValue(arr, target) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === target) return i;
  }
  return -1;
}`,
        explanation:
          "`getFirst` always does one step. `findValue` may check every item, so its worst-case work grows with the array.",
        walkthrough: [
          { code: "return arr[0];", explanation: "One step, no matter how big arr is: O(1)." },
          { code: "for (let i = 0; i < arr.length; i++) {", explanation: "In the worst case, runs once for every item in arr." },
          { code: "if (arr[i] === target) return i;", explanation: "Checks one item per pass, so work grows with arr's size: O(n)." },
        ],
      },
    ],
    howItWorks: `
Big O describes the *shape* of growth and ignores constant factors.

- \`O(1)\`: the work stays the same whatever the input size.
- \`O(n)\`: the work grows in step with the input.
- \`O(n²)\`: the work grows with the square of the input, often from a loop nested inside another loop over the same data.
    `.trim(),
    diagram: `
Input size (n) grows →

O(1)   ▬▬▬▬▬▬▬▬▬▬  (flat — stays fast)
O(n)   ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬  (grows steadily)
O(n²)  ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬  (grows steeply)
    `.trim(),
    whyItExists: `
With thousands or millions of items, an efficient approach is the
difference between an app that feels instant and one that freezes. Big O
is a shared way to compare approaches before writing code, or while
debugging it.
    `.trim(),
    whenToUse: `
Comparing how two approaches scale, or explaining in an interview or
code review why one solution is better.
    `.trim(),
    whenNotToUse: `
Tiny, fixed-size inputs that never grow: O(n) versus O(n²) may not
matter. Don't let Big O become premature optimization.
    `.trim(),
    commonMistakes: [
      "Assuming code that works on a small test array will work at real scale.",
      "Confusing best case with worst case. Big O usually describes the worst case.",
      "Missing nested loops over the same data, one of the most common causes of O(n²) code.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "What is the Big O of a function that returns `array.length`?" },
      { difficulty: "Medium", prompt: "What is the Big O of a function with one loop that checks every item in an array? Explain why." },
      { difficulty: "Hard", prompt: "What is the Big O of a function with a loop inside a loop, both over the same array? Explain what causes the extra cost." },
    ],
    interviewQuestions: [
      { question: "What does Big O notation measure?", answer: "How an algorithm's running time or memory use grows as the input grows, regardless of hardware." },
      { question: "What's the difference between O(n) and O(n²)?", answer: "O(n) work grows in step with input size. O(n²) work grows with its square, usually from a loop nested inside another loop over the same input." },
      { question: "Is Big O about the best case or the worst case?", answer: "Usually the worst case, the guarantee you can rely on. Best-case and average-case notations exist too." },
      { question: "Why is `O(2n)` simply written as `O(n)` in Big O notation?", answer: "Big O describes the *shape* of growth, not exact runtime. A constant factor like 2 doesn't change whether growth is flat, linear or quadratic, so constants are dropped." },
      { question: "What is `O(log n)`, and what kind of code produces it?", answer: "Logarithmic time: work grows very slowly with `n`, because each step eliminates a large fraction (often half) of the remaining input. Doubling the input adds about one step." },
      { question: "What's the difference between time complexity and space complexity?", answer: "Time complexity: how running time grows with input size. Space complexity: how much extra memory is needed. Measured independently: an algorithm can be fast but memory-hungry, or slow but memory-efficient." },
      { question: "Why can a recursive function have hidden space costs even if it doesn't create any new arrays or objects?", answer: "Each recursive call adds a frame to the call stack. Recursing to depth `n` means `n` frames in memory at once, so depth alone can make an algorithm O(n) space." },
      { question: "If a loop runs `n` times, and each iteration calls `array.includes()` (itself O(n)) on an array of size n, what's the overall time complexity — and why is it not just O(n)?", answer: "O(n²). Counting only the outer loop ignores the work *inside* each iteration. Each of n iterations does O(n) work: n × n." },
    ],
    relatedTopics: ["arrays", "sorting", "binary-search"],
    keywords: ["complexity", "time complexity", "space complexity", "growth rate"],
  },
  {
    id: "arrays",
    title: "Arrays",
    level: "beginner",
    description: "The most basic way to store an ordered list of items in memory.",
    explanation: `
An **array** stores values side by side in memory, in order. Know an
item's position (its index) and you jump straight to it. Arrays are a
building block for almost every other data structure.

Reading by index is very fast. Inserting or removing in the middle can be
slow, because everything after it may need to shift.
    `.trim(),
    analogy:
      "An array is a row of numbered parking spaces. Know the number and you walk straight to the car. But to add a car in the middle of a full row, every car after it must shift over one space.",
    examples: [
      {
        title: "Reading vs inserting",
        code: `const arr = [10, 20, 30, 40];

console.log(arr[2]); // 30 — instant, O(1)

arr.splice(1, 0, 15); // insert 15 at index 1
// arr is now [10, 15, 20, 30, 40] — everything after index 1 had to shift`,
        walkthrough: [
          { code: "const arr = [10, 20, 30, 40];", explanation: "Creates an array of 4 numbers, stored in order." },
          { code: "arr[2]", explanation: "Jumps straight to position 2: O(1), whatever the array's size." },
          { code: "arr.splice(1, 0, 15);", explanation: "Inserts 15 at index 1 and shifts every later item by one: O(n)." },
        ],
      },
    ],
    howItWorks: `
Array elements sit in one continuous block of memory, so \`arr[i]\` is a
direct calculation ("jump to this spot"): O(1).

Inserting or deleting anywhere but the end shifts every later element by
one, which takes time proportional to the array's size: O(n).
    `.trim(),
    whyItExists: `
Fast access by position matters for countless problems: searching,
sorting, storing sequences of steps or events. Arrays are the default
when order matters and you mostly read rather than insert in the middle.
    `.trim(),
    whenToUse: `
Fast access by position and mostly reads: a leaderboard, a list of
recent events, a lookup table by index.
    `.trim(),
    whenNotToUse: `
Frequent inserts or removes at the front or middle of a large
collection: the O(n) shifting adds up. A linked list or another structure
may fit better.
    `.trim(),
    commonMistakes: [
      "Repeatedly inserting or removing items at the front of a large array, which is slower than it looks.",
      "Assuming search by value is instant. Finding a value (not an index) still checks items one by one: O(n).",
      "Forgetting JavaScript arrays can hold mixed types: convenient but easy to misuse.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a function that returns the largest number in an array." },
      { difficulty: "Medium", prompt: "Write a function that reverses an array without using the built-in `.reverse()` method." },
      { difficulty: "Hard", prompt: "Write a function that removes duplicate values from an array while preserving the original order." },
    ],
    interviewQuestions: [
      { question: "Why is accessing an array by index O(1)?", answer: "Elements sit in contiguous memory, so any index's position is calculated directly, with no searching." },
      { question: "Why is inserting into the middle of an array O(n)?", answer: "Every element after the insertion point must shift over by one to make room." },
      { question: "When would you choose an array over a linked list?", answer: "When you need fast random access by index and rarely insert or remove items in the middle." },
      { question: "Why is `array.push()` described as *amortized* O(1) rather than plain O(1)?", answer: "Most pushes place the element in the next free slot: O(1). But storage has a fixed capacity. When it fills, the engine allocates a bigger block and copies every element: O(n) for that push. Capacity usually doubles, so copies get rarer and the *average* per push stays O(1)." },
      { question: "Why is `array.pop()` O(1) but `array.shift()` (removing the first element) is O(n)?", answer: "`pop()` reads the last element and decrements the length; nothing moves. `shift()` leaves a gap at index 0, so every remaining element shifts one place left, which grows with the array's size." },
      { question: "What's the key difference between `.slice()` and `.splice()`?", answer: "`.slice()` returns a shallow copy of part of the array and leaves the original alone. `.splice()` changes the original in place, removing and/or inserting elements, and returns the removed ones." },
      { question: "Why is copying an array with `[...arr]` called a *shallow* copy?", answer: "It makes a new top-level array, but nested objects or arrays are copied by *reference*, not duplicated. Original and copy share those nested objects, so changing one through either array affects both." },
      { question: "If you need to repeatedly check whether values exist in a collection, why might converting the array to a `Set` first be worth it?", answer: "`array.includes()` is O(n) per check. Building a `Set` costs O(n) once, then each lookup is O(1) on average thanks to hashing. With many lookups, the one-time cost pays off." },
    ],
    prerequisites: ["big-o"],
    relatedTopics: ["big-o", "strings", "linked-lists"],
    keywords: ["array", "index", "contiguous memory", "insertion", "access time"],
  },
  {
    id: "strings",
    title: "Strings",
    level: "beginner",
    description: "A sequence of characters, and how to work with them efficiently.",
    explanation: `
A **string** is a sequence of characters, like "hello". It stores text:
a username, a message, a file's contents.

A string behaves much like an array of characters. Many classic coding
problems process strings efficiently: reversing, searching within them,
checking how two strings relate.
    `.trim(),
    analogy:
      "A string is a train where each car carries one letter. You can look at any car by position, but checking whether it 'matches' another train means looking at the whole train. You can't repaint one car: any 'edit' builds a new train, car by car.",
    examples: [
      {
        title: "Treating a string like an array of characters",
        code: `const word = "hello";

console.log(word[0]);        // "h"
console.log(word.length);    // 5

const reversed = word.split("").reverse().join("");
console.log(reversed);       // "olleh"`,
        explanation:
          "`split(\"\")` breaks the string into characters, `.reverse()` flips them, and `.join(\"\")` glues them back together.",
        walkthrough: [
          { code: 'const word = "hello";', explanation: "Creates a five-character string." },
          { code: "word[0]", explanation: "Reads the character at index 0, like an array." },
          { code: 'word.split("")', explanation: "Breaks the string into an array of characters." },
          { code: ".reverse()", explanation: "Reverses that array." },
          { code: '.join("")', explanation: "Glues the characters back into one string." },
        ],
      },
    ],
    howItWorks: `
JavaScript strings are immutable: once created, their contents never
change. Anything that seems to "modify" a string (\`.toUpperCase()\`,
concatenation) returns a new string and leaves the original alone.
    `.trim(),
    whyItExists: `
Text is everywhere: usernames, messages, file contents, search queries.
Efficient string handling underpins search engines, spell checkers, text
editors and almost every user-facing app.
    `.trim(),
    whenToUse: `
Validating text, searching within it, or comparing two texts (anagrams,
palindromes). Think in string terms: immutability, character-by-character
processing.
    `.trim(),
    whenNotToUse: `
Building a huge string piece by piece with concatenation in a loop is
slow. Collect the pieces in an array and join once at the end.
    `.trim(),
    commonMistakes: [
      "Changing a character directly (`str[0] = \"H\"`). Strings are immutable, so this silently does nothing.",
      "Concatenating strings in a large loop instead of building an array and joining once.",
      "Forgetting that string comparison (`===`) is case-sensitive.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a function that checks if a string is a palindrome (reads the same forwards and backwards)." },
      { difficulty: "Medium", prompt: "Write a function that counts how many times each character appears in a string." },
      { difficulty: "Hard", prompt: "Write a function that checks if two strings are anagrams (the same letters, in any order)." },
    ],
    interviewQuestions: [
      { question: "Are strings mutable in JavaScript?", answer: "No, strings are immutable. Any method that seems to change a string returns a new one." },
      { question: "How would you check if a string is a palindrome?", answer: "Compare it to its reverse, or move two pointers from both ends toward the middle, checking the characters match at each step." },
      { question: "What's an efficient way to count character frequency in a string?", answer: "One pass with a hash table (or plain object) mapping each character to a running count." },
      { question: "Why is building up a large string with `+=` inside a loop inefficient?", answer: "Strings are immutable, so each `+=` builds a new string by copying the old characters plus the new piece. Growing by one piece per iteration, total copying over n iterations is about `1 + 2 + ... + n`: O(n²), not O(n)." },
      { question: "What's a more efficient way to build a large string piece by piece, and why?", answer: "Push each piece into an array, then `.join(\"\")` once. Each push is amortized O(1), so filling the array is O(n), and `.join` is one O(n) pass. No recopying the whole string on every `+=`." },
      { question: "What's the time complexity of a naive substring search, like `str.includes(sub)`?", answer: "O(n × m) worst case, where n is the main string's length and m the substring's. For each of about n starting positions, up to m characters are compared." },
      { question: "What are two ways to check if two strings are anagrams, and what's the time complexity of each?", answer: "Sort both strings' characters and compare: O(n log n), dominated by the sort. Or count character frequencies in a hash map for both and compare: O(n). Counting is faster; sorting is simpler to write." },
      { question: "Does `.length` always give the correct number of visible characters in a string?", answer: "Not always. `.length` counts UTF-16 *code units*, not visible characters. Many emoji and other characters outside the Basic Multilingual Plane are a *surrogate pair* of two code units, so one emoji can report `.length === 2`. Code assuming one unit per character silently breaks." },
    ],
    prerequisites: ["arrays"],
    relatedTopics: ["arrays", "hash-tables"],
    keywords: ["string", "immutable", "palindrome", "anagram", "character"],
  },
];
