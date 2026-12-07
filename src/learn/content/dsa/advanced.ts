import type { Topic } from "../../types/content";

export const dsaAdvancedTopics: Topic[] = [
  {
    id: "sorting",
    title: "Sorting",
    level: "advanced",
    description: "Putting a list in order, and why the approach matters a lot at scale.",
    explanation: `
Putting a list in order (numbers ascending, names alphabetical) seems
simple, but there are many ways to do it, and they scale differently.
Simple approaches are easy to follow but slow badly on large lists
(O(n²)). Smarter ones stay efficient on huge data (O(n log n)).

Sorting also teaches patterns you'll use everywhere: comparing, swapping,
and splitting problems into smaller pieces.
    `.trim(),
    analogy:
      "Think of sorting a messy hand of cards. You could compare neighboring cards and swap any out of order, pass after pass, until nothing moves: simple but slow with many cards, like bubble sort. Or split the hand in half, sort each half, and merge them in order: much faster for a big hand, like merge sort.",
    examples: [
      {
        title: "Bubble sort (simple, but O(n²))",
        code: `function bubbleSort(arr) {
  for (let i = 0; i < arr.length; i++) {
    for (let j = 0; j < arr.length - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]]; // swap
      }
    }
  }
  return arr;
}`,
        explanation:
          "Bubble sort keeps swapping neighboring items that are out of order. It's easy to follow, but the nested loops make it O(n²), slow for large arrays.",
        walkthrough: [
          { code: "for (let i = 0; i < arr.length; i++) {", explanation: "One full pass for every item, part of what makes this O(n²)." },
          { code: "for (let j = 0; j < arr.length - i - 1; j++) {", explanation: "Each pass compares every pair of neighbors, stopping a little earlier as sorted items settle at the end." },
          { code: "if (arr[j] > arr[j + 1]) {", explanation: "Checks whether two neighbors are out of order." },
          { code: "[arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];", explanation: "Swaps them, moving the larger value one step toward the end." },
        ],
      },
      {
        title: "Using the built-in sort",
        code: `const numbers = [5, 2, 9, 1];
numbers.sort((a, b) => a - b); // [1, 2, 5, 9]`,
        explanation:
          "In real code, use the built-in `.sort()`. It uses an efficient algorithm internally (commonly a variant of merge sort or timsort).",
      },
    ],
    howItWorks: `
Simple algorithms like bubble sort compare neighbors and swap them if
they're out of order, over many passes: O(n²). Faster ones like merge
sort use "divide and conquer": split the list in half, sort each half
recursively, then merge the sorted halves.

The \`log n\` in O(n log n) comes from the same halving as binary search.
Halving a list of size n over and over takes about log₂(n) rounds to reach
single items. Merge sort has log n levels of splitting and does O(n)
merging work per level: O(n log n) overall.
    `.trim(),
    diagram: `
Merge sort:
[5, 2, 9, 1]
   ↓ split
[5, 2]     [9, 1]
   ↓ split     ↓ split
[5] [2]     [9] [1]
   ↓ merge     ↓ merge
 [2, 5]     [1, 9]
        ↓ merge
   [1, 2, 5, 9]
    `.trim(),
    whyItExists: `
Sorted data enables faster algorithms like binary search, and many real
systems (search results, leaderboards, logs) show data in order. Sorting
also teaches techniques you'll reuse: comparing, swapping and divide and
conquer.
    `.trim(),
    whenToUse: `
Sort when presentation order matters (leaderboards, search results,
alphabetical lists), or to prepare data for a faster algorithm like
binary search, which only works on sorted data.
    `.trim(),
    whenNotToUse: `
Don't sort data you'll scan only once for a single value; a linear search
is cheaper. In production code, don't hand-write a sort: the built-in
\`.sort()\` is well tested and usually faster.
    `.trim(),
    commonMistakes: [
      "Writing your own sort in production code instead of using the built-in, well-tested `.sort()`.",
      "Forgetting that JavaScript's default `.sort()` compares items as strings unless you pass a comparator: `[10, 2, 1].sort()` gives `[1, 10, 2]`.",
      "Assuming all sorts perform the same. An O(n²) algorithm can be dramatically slower past a few thousand items.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Implement bubble sort and test it on a small array of numbers." },
      { difficulty: "Medium", prompt: "Implement merge sort with recursion: split the array in half and merge the sorted halves." },
      { difficulty: "Hard", prompt: "Implement quicksort, and explain in your own words how it picks a 'pivot' to divide the array." },
    ],
    interviewQuestions: [
      { question: "How does merge sort achieve O(n log n)?", answer: "It splits the array in half recursively (log n levels) and merges the sorted halves in linear time at each level." },
      { question: "Quicksort is usually described as O(n log n) average but O(n²) worst case — why the gap?", answer: "If partitions split roughly in half, there are log n levels with O(n) work each: O(n log n). If a partition is badly unbalanced, removing just one element and leaving n-1 on one side, there are n levels instead, each still O(n): O(n²)." },
      { question: "How do real-world quicksort implementations avoid the O(n²) worst case?", answer: "They pick a random pivot or use median-of-three (the median of the first, middle and last elements), which makes consistently unbalanced partitions very unlikely, even on sorted or adversarial input. Some (introsort) also switch to heapsort if recursion gets too deep, guaranteeing O(n log n) worst case." },
      { question: "What does it mean for a sort to be 'stable'?", answer: "Equal elements keep their original relative order in the output." },
      { question: "Why does sort stability actually matter in practice?", answer: "It lets you sort by several keys in separate passes. Sort people by name, then stable-sort by department: within each department, people stay in name order, because the second sort never reorders equal departments." },
      { question: "Why is Ω(n log n) considered a hard lower bound for comparison-based sorting?", answer: "Model the sort as a binary decision tree: each internal node is one comparison, each leaf one of the n! possible orderings. Telling all n! apart needs at least log₂(n!) levels, and by Stirling's approximation log₂(n!) is Θ(n log n). So no comparison-only sort can beat that in the worst case." },
      { question: "How does counting sort achieve O(n+k), and how does it get around the Ω(n log n) limit?", answer: "It never compares elements. It counts each distinct value (from a known range of size k), turns the counts into prefix sums to get each value's final position, then places elements directly: O(n+k). The Ω(n log n) limit only applies to sorts that learn order from comparisons; counting sort uses the values as array indices." },
      { question: "In practice, when would you reach for quicksort over merge sort, or vice versa?", answer: "Quicksort for fast average performance with low memory, when you don't need stability or a worst-case guarantee. Merge sort when you need stability (multi-key sorting), a guaranteed O(n log n) worst case (e.g. latency-sensitive systems), or are sorting linked lists or on-disk data, where its sequential access fits better than quicksort's random-access partitioning." },
    ],
    prerequisites: ["recursion", "arrays", "binary-search"],
    relatedTopics: ["big-o", "arrays", "recursion", "binary-search"],
    keywords: ["sorting", "bubble sort", "merge sort", "quicksort", "divide and conquer"],
  },
];
