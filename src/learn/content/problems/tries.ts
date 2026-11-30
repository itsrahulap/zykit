import type { Problem } from "../../types/problem";

export const triesProblems: Problem[] = [
  {
    id: "implement-trie",
    title: "Implement Trie (Prefix Tree)",
    difficulty: "Medium",
    category: "tries",
    description: `
Design a data structure that stores words and quickly answers two
questions: "is this *exact* word stored?" and "does *any* stored word
start with this prefix?"

Build a class with three operations:

- \`insert(word)\` - adds a word.
- \`search(word)\` - true only if that exact word was inserted.
- \`startsWith(prefix)\` - true if any inserted word begins with that prefix (the prefix itself needn't be a stored word).
    `.trim(),
    examples: [
      {
        input: 'insert("apple"); search("apple"); search("app"); startsWith("app"); insert("app"); search("app")',
        output: "undefined, true, false, true, undefined, true",
        explanation: 'search("apple") is true. search("app") is false because "app" was never inserted on its own, but startsWith("app") is true because "apple" starts with "app". After inserting "app", search("app") becomes true too.',
      },
      {
        input: 'insert("cat"); search("car"); startsWith("ca")',
        output: "undefined, false, true",
        explanation: '"car" was never inserted, so search is false, even though "cat" shares the prefix "ca".',
      },
    ],
    constraints: [
      "1 <= word.length, prefix.length <= 2000",
      "word and prefix consist only of lowercase English letters",
      "At most 3 * 10^4 calls total to insert, search, and startsWith",
    ],
    hints: [
      "A hash set of full words answers search() but not startsWith() efficiently: you'd check every stored word.",
      "What if each tree node represented one letter, and a path from the root spelled a prefix?",
      "Each node needs its children by letter, plus a flag for 'a complete word ends exactly here'.",
    ],
    approachOverview: `
Many words share prefixes ("app" and "apple" both start "a" -> "p" -> "p").
A **trie** (prefix tree) uses this: each letter position gets its own
node, shared by every word matching up to that point. Each node links to
its next letters (children) and has a flag for "a word ends here."

- \`insert\` walks the word letter by letter, creating missing nodes, and flags the last one.
- \`search\` walks the same way, fails if a letter is missing, and needs the last node's flag set.
- \`startsWith\` is \`search\` without the flag check: the path just has to exist.
    `.trim(),
    solutions: [
      {
        approach: "Brute Force - Array of Words",
        explanation: "Keep every word in an array. search() looks for an exact match; startsWith() checks if any word begins with the prefix. Every lookup scans the whole array.",
        code: `class Trie {
  constructor() {
    this.words = [];
  }

  insert(word) {
    this.words.push(word);
  }

  search(word) {
    return this.words.includes(word);
  }

  startsWith(prefix) {
    return this.words.some((w) => w.startsWith(prefix));
  }
}`,
        timeComplexity: "O(L) for insert, O(n * L) for search/startsWith, where n is the number of stored words and L is average word length",
        spaceComplexity: "O(n * L) to store all the words",
      },
      {
        approach: "Optimal - Trie Node Tree",
        explanation: "A tree of letters. Each node maps letters to child nodes and flags whether a word ends there. All three operations walk down the tree one letter at a time.",
        code: `class TrieNode {
  constructor() {
    this.children = new Map();
    this.isWord = false;
  }
}

class Trie {
  constructor() {
    this.root = new TrieNode();
  }

  insert(word) {
    let node = this.root;
    for (const ch of word) {
      if (!node.children.has(ch)) {
        node.children.set(ch, new TrieNode());
      }
      node = node.children.get(ch);
    }
    node.isWord = true;
  }

  // Walks the given string letter by letter; returns the node at the end
  // of the path, or null if the path doesn't fully exist.
  _walk(str) {
    let node = this.root;
    for (const ch of str) {
      if (!node.children.has(ch)) return null;
      node = node.children.get(ch);
    }
    return node;
  }

  search(word) {
    const node = this._walk(word);
    return node !== null && node.isWord;
  }

  startsWith(prefix) {
    return this._walk(prefix) !== null;
  }
}`,
        timeComplexity: "O(L) for every operation, where L is the length of the word/prefix involved",
        spaceComplexity: "O(N) total across all nodes, where N is the total number of letters inserted (shared prefixes reuse nodes)",
        walkthrough: [
          { code: "this.children = new Map();\n  this.isWord = false;", explanation: "Each node tracks its next letters and whether a word ends here." },
          { code: "if (!node.children.has(ch)) {\n        node.children.set(ch, new TrieNode());\n      }", explanation: "Creates a child node only the first time a letter is needed; shared prefixes reuse existing nodes." },
          { code: "node.isWord = true;", explanation: "Flags the last letter so search() can tell the word 'app' from 'app' as a prefix of 'apple'." },
          { code: "_walk(str) { ... }", explanation: "Shared by search and startsWith: follow the letters down the tree, stopping early if a child is missing." },
          { code: "return node !== null && node.isWord;", explanation: "search() needs the walk to end on a flagged node, not just a valid path." },
        ],
      },
    ],
    relatedProblems: ["design-add-and-search-words", "word-search-ii"],
    keywords: ["trie", "prefix tree", "design", "startsWith", "insert search"],
  },
  {
    id: "design-add-and-search-words",
    title: "Design Add and Search Words Data Structure",
    difficulty: "Medium",
    category: "tries",
    description: `
Design a data structure that stores and searches words. The twist: a
search query may contain \`.\` characters, each matching *any single
letter*.

Build a class with two operations:

- \`addWord(word)\` - adds a word.
- \`search(word)\` - true if a stored word matches the query, with each \`.\` standing in for any one letter. Only stored words of the *same length* can match.
    `.trim(),
    examples: [
      {
        input: 'addWord("bad"); addWord("dad"); addWord("mad"); search("pad"); search("bad"); search(".ad"); search("b..")',
        output: "false, true, true, true",
        explanation: '"pad" was never added. "bad" matches exactly. ".ad" matches "bad", "dad", or "mad": "." covers the first letter. "b.." matches "bad": "." covers the 2nd and 3rd letters.',
      },
      {
        input: 'addWord("a"); search(".")',
        output: "true",
        explanation: 'A single "." matches any single-letter word, including "a".',
      },
    ],
    constraints: [
      "1 <= word.length <= 25",
      "word in addWord consists of lowercase English letters",
      "word in search consists of lowercase English letters and/or '.'",
      "At most 2 * 10^4 calls total to addWord and search",
    ],
    hints: [
      "Almost a plain trie; the only new part is the wildcard in search.",
      "At a '.' you don't know which child to follow, so try all of them.",
      "Trying all children is naturally recursive (backtracking): if any child's path leads to a full match, the search succeeds.",
    ],
    approachOverview: `
Store words in a trie, as in the plain prefix-tree problem: children
keyed by letter plus a word-ending flag.

Only \`search\` changes. A regular letter follows exactly one child; a \`.\`
tries every child and succeeds if *any* matches the rest of the query.
That's a small backtracking search on the trie, so \`search\` becomes a
recursive helper taking the current node and the position in the query.
    `.trim(),
    solutions: [
      {
        approach: "Brute Force - Array of Words",
        explanation: "Keep every word in an array. To search, compare the query with every stored word of the same length, treating '.' as any letter.",
        code: `class WordDictionary {
  constructor() {
    this.words = [];
  }

  addWord(word) {
    this.words.push(word);
  }

  search(word) {
    for (const stored of this.words) {
      if (stored.length !== word.length) continue;
      let matches = true;
      for (let i = 0; i < word.length; i++) {
        if (word[i] !== "." && word[i] !== stored[i]) {
          matches = false;
          break;
        }
      }
      if (matches) return true;
    }
    return false;
  }
}`,
        timeComplexity: "O(1) for addWord; O(n * L) for search, where n is stored word count and L is word length",
        spaceComplexity: "O(n * L) to store all words",
      },
      {
        approach: "Optimal - Trie with Wildcard Backtracking",
        explanation: "Store words in a trie. Search walks the query recursively: a letter follows one child; a '.' tries every child and succeeds if any matches the rest.",
        code: `class TrieNode {
  constructor() {
    this.children = new Map();
    this.isWord = false;
  }
}

class WordDictionary {
  constructor() {
    this.root = new TrieNode();
  }

  addWord(word) {
    let node = this.root;
    for (const ch of word) {
      if (!node.children.has(ch)) {
        node.children.set(ch, new TrieNode());
      }
      node = node.children.get(ch);
    }
    node.isWord = true;
  }

  search(word) {
    // Recursively tries to match word[i..] starting at trie node \`node\`.
    const dfs = (node, i) => {
      if (node === null) return false;
      if (i === word.length) return node.isWord;

      const ch = word[i];
      if (ch === ".") {
        for (const child of node.children.values()) {
          if (dfs(child, i + 1)) return true;
        }
        return false;
      }

      return dfs(node.children.get(ch) ?? null, i + 1);
    };

    return dfs(this.root, 0);
  }
}`,
        timeComplexity: "O(L) for addWord. For search, O(L) in the average case, worst case O(26^L) when the query is all dots and every node is fully branching",
        spaceComplexity: "O(N) total for the trie's stored letters, plus O(L) recursion depth per search",
        walkthrough: [
          { code: "if (i === word.length) return node.isWord;", explanation: "Base case: the query is used up, so it matches only if a word ends here." },
          { code: "if (ch === \".\") {\n        for (const child of node.children.values()) {\n          if (dfs(child, i + 1)) return true;\n        }\n        return false;\n      }", explanation: "A wildcard tries every next letter; any matching branch succeeds." },
          { code: "return dfs(node.children.get(ch) ?? null, i + 1);", explanation: "A normal letter follows one branch, as in a plain trie search." },
        ],
      },
    ],
    relatedProblems: ["implement-trie", "word-search-ii"],
    keywords: ["trie", "wildcard search", "backtracking", "design", "dfs"],
  },
  {
    id: "word-search-ii",
    title: "Word Search II",
    difficulty: "Hard",
    category: "tries",
    description: `
Given a 2-D grid of letters and a list of words, find every word that
can be spelled by tracing a path through the grid.

A path starts at any cell and moves up, down, left or right (not
diagonally), never using the same cell twice in one word. Return the
found words in any order, no duplicates.
    `.trim(),
    examples: [
      {
        input: 'board = [["o","a","a","n"],["e","t","a","e"],["i","h","k","r"],["i","f","l","v"]], words = ["oath","pea","eat","rain"]',
        output: '["eat","oath"]',
        explanation: '"oath" traces down the first column then right along row 2 (o-a-t-h). "eat" traces e-a-t using cells from rows 1-2. "pea" and "rain" have no adjacent path in this grid.',
      },
      {
        input: 'board = [["a","b"],["c","d"]], words = ["abcb"]',
        output: "[]",
        explanation: '"abcb" would revisit the "b" cell, which isn\'t allowed in one word\'s path.',
      },
    ],
    constraints: [
      "1 <= board rows, columns <= 12",
      "board[i][j] is a lowercase English letter",
      "1 <= words.length <= 3 * 10^4",
      "1 <= words[i].length <= 10",
      "All words are unique",
    ],
    hints: [
      "A DFS/backtracking search per word from every cell works, but with many words it repeats a lot of work.",
      "Many words share prefixes. What if you searched the grid once, with a structure holding all the words?",
      "Build a trie from the word list, then run one DFS over the grid, moving down the trie as you move through the grid. A trie node marked as a complete word is a match.",
    ],
    approachOverview: `
Searching the grid once per word repeats work, since many words share
prefixes. Instead, build one **trie** from the whole word list.

Then DFS from every cell. Only step into a neighbor if the current trie
node has a child for that cell's letter, so the search stops as soon as
the letters so far aren't a prefix of *any* word. Reaching a node marked
as a complete word finds that word. Cells in the current path are marked
so they aren't reused, then unmarked (backtracked) when the branch is
done.

Two optimizations:

- Once a word is found, remove it from the trie so it isn't found again.
- Prune trie nodes with no children left.
    `.trim(),
    solutions: [
      {
        approach: "Brute Force - DFS per Word",
        explanation: "For each word, DFS/backtrack from every cell to check whether its letters can be traced.",
        code: `function findWords(board, words) {
  const rows = board.length;
  const cols = board[0].length;
  const found = [];

  function dfs(r, c, word, i) {
    if (i === word.length) return true;
    if (r < 0 || r >= rows || c < 0 || c >= cols) return false;
    if (board[r][c] !== word[i]) return false;

    const temp = board[r][c];
    board[r][c] = "#"; // mark as visited for this path

    const result =
      dfs(r + 1, c, word, i + 1) ||
      dfs(r - 1, c, word, i + 1) ||
      dfs(r, c + 1, word, i + 1) ||
      dfs(r, c - 1, word, i + 1);

    board[r][c] = temp; // backtrack
    return result;
  }

  for (const word of words) {
    let ok = false;
    for (let r = 0; r < rows && !ok; r++) {
      for (let c = 0; c < cols && !ok; c++) {
        if (dfs(r, c, word, 0)) ok = true;
      }
    }
    if (ok) found.push(word);
  }

  return found;
}`,
        timeComplexity: "O(W * rows * cols * 4^L), where W is the number of words and L is the max word length - each word triggers its own full grid search",
        spaceComplexity: "O(L) recursion depth per search",
      },
      {
        approach: "Optimal - Trie + Combined DFS",
        explanation: "Build one trie from all words. A single DFS over the grid moves down the trie in step with the path, so shared prefixes are explored once. A word is found as soon as its trie node is reached.",
        code: `class TrieNode {
  constructor() {
    this.children = new Map();
    this.word = null; // stores the full word when this node completes one
  }
}

function findWords(board, words) {
  const root = new TrieNode();

  // Build the trie from every word in the list.
  for (const word of words) {
    let node = root;
    for (const ch of word) {
      if (!node.children.has(ch)) {
        node.children.set(ch, new TrieNode());
      }
      node = node.children.get(ch);
    }
    node.word = word;
  }

  const rows = board.length;
  const cols = board[0].length;
  const result = [];

  function dfs(r, c, node) {
    if (r < 0 || r >= rows || c < 0 || c >= cols) return;

    const ch = board[r][c];
    if (ch === "#" || !node.children.has(ch)) return;

    const next = node.children.get(ch);
    if (next.word !== null) {
      result.push(next.word);
      next.word = null; // avoid pushing the same word again
    }

    board[r][c] = "#"; // mark visited for this path

    dfs(r + 1, c, next);
    dfs(r - 1, c, next);
    dfs(r, c + 1, next);
    dfs(r, c - 1, next);

    board[r][c] = ch; // backtrack

    // Prune dead trie branches so future searches skip them faster.
    if (next.children.size === 0) {
      node.children.delete(ch);
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      dfs(r, c, root);
    }
  }

  return result;
}`,
        timeComplexity: "O(rows * cols * 4 * 3^(L-1)) roughly - one combined DFS over the grid guided by the trie, where L is the max word length, versus a separate search per word",
        spaceComplexity: "O(N) for the trie (N = total letters across all words), plus O(L) recursion depth",
        walkthrough: [
          { code: "node.word = word;", explanation: "Instead of a boolean flag, the node stores the word itself, so a match is reported directly." },
          { code: "if (ch === \"#\" || !node.children.has(ch)) return;", explanation: "Stops if the cell is already in this path, or no word continues with this letter." },
          { code: "if (next.word !== null) {\n      result.push(next.word);\n      next.word = null;\n    }", explanation: "Records the word and clears it so several grid paths don't add it twice." },
          { code: "board[r][c] = \"#\"; ... board[r][c] = ch;", explanation: "Marks the cell as used while this branch is explored, then restores it (backtracks) for other paths." },
          { code: "if (next.children.size === 0) {\n      node.children.delete(ch);\n    }", explanation: "Deletes a trie branch with no words left, so later DFS calls skip it." },
        ],
      },
    ],
    relatedProblems: ["implement-trie", "design-add-and-search-words"],
    keywords: ["trie", "word search", "backtracking", "dfs", "grid", "prefix tree"],
  },
];
