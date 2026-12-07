import type { Topic } from "../../types/content";
import { md } from "../ai-engineering/md";

export const phase8Topics: Topic[] = [
  {
    id: "what-is-artificial-intelligence",
    title: "What is artificial intelligence?",
    level: "beginner",
    description: "LLM fundamentals: AI is software that does tasks we normally link with human thinking, such as understanding text or spotting patterns.",
    explanation: md(
      "**Artificial intelligence (AI)** is a broad name for software that performs tasks that usually need human judgement: understanding language, recognising images, making predictions, planning.",
      "- **Rule-based software**: a person writes the rules (\"if the amount is over 1000, flag it\").\n- **Machine learning**: the program learns the rules from examples.\n- **Generative AI**: models that create new text, images or code. A **large language model (LLM)** is a generative model for text.",
      "AI is a tool that is very good at some tasks and unreliable at others. Your job is to know which is which.",
    ),
    analogy: "A rule-based program follows a recipe card; a learning system is a cook who has tasted thousands of dishes and guesses what works.",
    examples: [
      {
        title: "Rules vs a learned guess (toy)",
        language: "javascript",
        code: `const flagByRule = (amount) => amount > 1000;

const examples = [
  { amount: 100, fraud: false },
  { amount: 900, fraud: false },
  { amount: 1500, fraud: true },
  { amount: 4000, fraud: true },
];

const frauds = examples.filter((e) => e.fraud).map((e) => e.amount);
const learnedThreshold = Math.min(...frauds);
const flagByLearning = (amount) => amount >= learnedThreshold;

console.log(flagByRule(1200), flagByLearning(1200));`,
        explanation: "The rule is chosen by a person; the threshold is derived from labelled examples, which is the idea behind learning.",
      },
    ],
    howItWorks: "Modern AI systems are trained on large amounts of data to find patterns, then used on new input to produce an output. They give likely answers, not guaranteed facts.",
    whyItExists: "Some problems have too many cases to write rules for, such as free text, speech and images. Learning from examples handles that variety.",
    whenToUse: "For fuzzy, language-heavy or pattern-heavy tasks where an approximate answer is useful and checkable.",
    whenNotToUse: "When exact, auditable results are needed and simple rules or a database query will do.",
    commonMistakes: [
      "Treating AI as one thing instead of different techniques with different strengths.",
      "Assuming the output is always correct.",
      "Using AI where a simple rule would be cheaper and more reliable.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List five tasks in a customer's business and mark each as better for rules, for machine learning, or for an LLM." },
      { difficulty: "Medium", prompt: "Run the toy example, add a mislabelled data point, and explain how the learned threshold changes." },
    ],
    interviewQuestions: [
      { question: "How is an LLM different from rule-based software?", answer: "Rules are written by people and behave the same each time. An LLM learned patterns from data and produces a likely answer, so it is flexible but not guaranteed correct." },
      { question: "When would you not use AI?", answer: "When a deterministic rule or query solves it exactly, or when errors are costly and cannot be checked." },
    ],
    relatedTopics: ["machine-learning-vs-deep-learning", "knowing-when-not-to-use-ai"],
    keywords: ["AI", "LLM", "generative AI", "rule-based"],
  },
  {
    id: "machine-learning-vs-deep-learning",
    title: "Machine learning vs deep learning",
    level: "beginner",
    description: "LLM fundamentals: deep learning is a kind of machine learning that uses many-layered neural networks.",
    explanation: md(
      "**Machine learning (ML)** is the idea of learning a function from data instead of coding it by hand. **Deep learning** is the part of ML that uses neural networks with many layers. LLMs are deep learning models.",
      "- **Classic ML** (linear models, decision trees) works well on tables of numbers and needs smaller data. People often design the input features.\n- **Deep learning** learns its own features from raw text, images or audio, but needs much more data and computing power.",
      "Learning styles you will hear: **supervised** (examples with answers), **unsupervised** (find structure), and **reinforcement** (learn from rewards).",
    ),
    analogy: "Classic ML is a student who studies the chapter summaries you prepared; deep learning reads the whole library and builds its own summaries.",
    examples: [
      {
        title: "Fit a line from examples (supervised learning)",
        language: "python",
        code: `xs = [1, 2, 3, 4]
ys = [2, 4, 6, 8]

w = 0.0
for _ in range(200):
    gradient = sum(2 * (w * x - y) * x for x, y in zip(xs, ys)) / len(xs)
    w -= 0.05 * gradient

print(round(w, 3))
print(round(w * 10, 2))`,
        explanation: "The program discovers that y is about 2 times x by repeatedly reducing its error, which is the core of training.",
      },
    ],
    howItWorks: "Every approach has the same loop: guess, measure the error against known answers, adjust, repeat. Deep learning does this with millions or billions of adjustable numbers.",
    whyItExists: "Hand-written rules cannot capture language or images, and deep networks scale well when given enough data.",
    whenToUse: "Classic ML for tabular predictions such as churn or pricing; deep learning for text, images, audio and generation.",
    whenNotToUse: "Do not reach for a deep model when a small classic model or simple rule is enough, since it is cheaper and easier to explain.",
    commonMistakes: [
      "Using deep learning on a tiny table of data.",
      "Mixing up training (learning) with inference (using the model).",
      "Skipping a simple baseline to compare against.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "For churn prediction, image tagging and email drafting, say whether you would pick classic ML or deep learning and why." },
      { difficulty: "Medium", prompt: "Run the example with noisy ys (like 2.1, 3.9, 6.2, 7.8) and check the learned w stays near 2." },
    ],
    interviewQuestions: [
      { question: "How are ML and deep learning related?", answer: "Deep learning is a subset of machine learning that uses neural networks with many layers; machine learning is a subset of AI." },
      { question: "What is supervised learning?", answer: "Training on examples where the correct answer is known, so the model learns to map inputs to answers." },
    ],
    relatedTopics: ["neural-network-fundamentals", "what-is-artificial-intelligence"],
    keywords: ["machine learning", "deep learning", "supervised", "training"],
  },
  {
    id: "neural-network-fundamentals",
    title: "Neural network fundamentals",
    level: "intermediate",
    description: "LLM fundamentals: layers of simple math units whose weights are adjusted by training to map inputs to outputs.",
    explanation: md(
      "A **neural network** is a stack of layers. Each unit (neuron) multiplies its inputs by **weights**, adds them, and passes the result through an **activation function** (a small non-linear step). Without activations, many layers would collapse into one simple formula.",
      "- **Weights** are the numbers the network learns.\n- **Loss** measures how wrong an output is.\n- **Backpropagation** works out how each weight affected the loss, and **gradient descent** nudges weights to lower it.",
      "Training repeats this over many examples until the loss is small.",
    ),
    analogy: "Many tiny dials; training is turning each dial slightly, again and again, until the answers improve.",
    examples: [
      {
        title: "One neuron in code",
        language: "javascript",
        code: `const sigmoid = (x) => 1 / (1 + Math.exp(-x));

function neuron(inputs, weights, bias) {
  const sum = inputs.reduce((total, x, i) => total + x * weights[i], bias);
  return sigmoid(sum);
}

console.log(neuron([1, 0], [2, -1], -0.5));`,
        explanation: "A weighted sum plus a bias, squashed by an activation to a value between 0 and 1.",
      },
    ],
    howItWorks: "A forward pass pushes an input through the layers to get an output. The loss compares it with the right answer. A backward pass computes how to change each weight, and an optimizer applies small updates. Billions of weights are just this repeated at scale.",
    whyItExists: "Stacked layers can represent very complex patterns, and the same recipe works for text, images and audio.",
    whenToUse: "Know it to reason about what models can and cannot do. You will rarely build one from scratch as a forward deployed engineer.",
    whenNotToUse: "For small structured data problems, simpler models are often as good and far easier to maintain.",
    commonMistakes: [
      "Thinking a network stores facts like a database; it stores weights that encode patterns.",
      "Confusing training with using the model.",
      "Believing more layers always means better results.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Explain in three sentences what weights, loss and gradient descent are, without using formulas." },
      { difficulty: "Medium", prompt: "Extend the neuron example to a 2-neuron layer and print both outputs for two different input pairs." },
    ],
    interviewQuestions: [
      { question: "Why do we need activation functions?", answer: "They add non-linearity. Without them, stacked layers behave like one linear layer and cannot learn complex patterns." },
      { question: "What does training change in a network?", answer: "The weights (and biases), which are adjusted to reduce the loss on training examples." },
    ],
    relatedTopics: ["machine-learning-vs-deep-learning", "transformer-architecture"],
    keywords: ["neuron", "weights", "backpropagation", "gradient descent"],
  },
  {
    id: "transformer-architecture",
    title: "Transformer architecture",
    level: "intermediate",
    description: "LLM fundamentals: the neural network design behind modern LLMs, built around attention.",
    explanation: md(
      "The **transformer** is the network design introduced in 2017 that most LLMs use. It reads a whole sequence of tokens at once and uses **attention** to let each token look at the others.",
      "Main parts, in simple terms:",
      "- **Embedding layer**: turns tokens into vectors (lists of numbers).\n- **Position information**: tells the model the order of tokens.\n- **Blocks** repeated many times, each with attention (mix information between tokens) and a feed-forward network (process each token).\n- **Output layer**: gives a probability for every possible next token.",
      "Most chat LLMs are **decoder-only**: they generate text by predicting one next token at a time.",
    ),
    analogy: "A meeting where, for each sentence, every person quickly listens to all the others before updating their own notes, round after round.",
    examples: [],
    howItWorks: "Tokens become vectors, flow through many blocks that refine them using attention, and the final vector for the last position is turned into next-token probabilities. A token is chosen, added to the input, and the loop runs again.",
    whyItExists: "Earlier designs read text word by word and struggled with long text and slow training. Transformers can process tokens in parallel and relate far-apart words, so they scale well.",
    whenToUse: "Understand it when you reason about context limits, cost and speed, since they come from this design.",
    whenNotToUse: "You do not need to implement it to build applications; use a hosted or open-weight model.",
    commonMistakes: [
      "Thinking the model looks facts up; it predicts the next token from patterns.",
      "Ignoring that cost and memory grow with input length.",
      "Assuming every LLM has the same architecture details.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Draw the loop: tokens in, blocks, probabilities out, pick a token, repeat. Label each part in one line." },
      { difficulty: "Medium", prompt: "Explain to a non-technical customer in under 100 words why an LLM can be fluent and still wrong." },
    ],
    interviewQuestions: [
      { question: "What is special about transformers?", answer: "They use attention to relate all tokens in the input and process them in parallel, which scales better than earlier sequence models." },
      { question: "What does a decoder-only model do?", answer: "It predicts the next token from the tokens so far, and generates text by repeating that step." },
    ],
    relatedTopics: ["attention-mechanism", "llm-inference"],
    keywords: ["transformer", "decoder-only", "embeddings", "next token"],
  },
  {
    id: "attention-mechanism",
    title: "Attention mechanism",
    level: "intermediate",
    description: "LLM fundamentals: how each token decides which other tokens matter when building its meaning.",
    explanation: md(
      "**Attention** lets each token score how relevant every other token is, then mix their information by those scores. In \"The trophy did not fit in the suitcase because **it** was too big\", attention helps connect \"it\" with \"trophy\".",
      "- Each token makes a **query** (what am I looking for?), a **key** (what do I offer?) and a **value** (the information I carry).\n- The query is compared with all keys to give scores; scores become weights that sum to 1; the output is the weighted mix of values.\n- **Multi-head attention** does this several times in parallel to capture different relations.",
    ),
    analogy: "Reading a sentence with a highlighter that colours the words most useful for understanding the word you are on.",
    examples: [
      {
        title: "Attention weights for one token",
        language: "python",
        code: `import math

def softmax(scores):
    exps = [math.exp(s) for s in scores]
    total = sum(exps)
    return [e / total for e in exps]

query = [1.0, 0.0]
keys = [[1.0, 0.0], [0.0, 1.0], [0.5, 0.5]]
scores = [sum(q * k for q, k in zip(query, key)) for key in keys]

print([round(w, 2) for w in softmax(scores)])`,
        explanation: "The first key matches the query best, so it gets the largest weight.",
      },
    ],
    howItWorks: "Scores come from dot products of queries and keys, are scaled and passed through softmax to become weights, and are used to average the values. In a decoder, a mask stops tokens from seeing future tokens. Every token compares with every other, so cost grows roughly with the square of the length.",
    whyItExists: "Meaning often depends on distant words. Attention connects them directly, however far apart they are.",
    whenToUse: "Understand it to explain why long inputs are slow and costly, and why placement of information in a prompt can matter.",
    whenNotToUse: "You never call attention directly in application code; it lives inside the model.",
    commonMistakes: [
      "Believing the model pays equal attention to everything in the prompt.",
      "Ignoring that longer contexts cost more compute and memory.",
      "Treating attention scores as a full explanation of why the model answered as it did.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "In your own words, explain query, key and value using a library search analogy." },
      { difficulty: "Medium", prompt: "Change the query in the example to [0, 1] and explain how the weights move." },
    ],
    interviewQuestions: [
      { question: "What problem does attention solve?", answer: "It lets a token use information from any other token directly, so long-range relationships are captured without reading strictly in order." },
      { question: "Why does long context get expensive?", answer: "Each token attends to all others, so compute and memory grow quickly with input length." },
    ],
    relatedTopics: ["transformer-architecture", "tokens-and-context-windows"],
    keywords: ["attention", "query key value", "softmax", "multi-head"],
  },
  {
    id: "tokenization",
    title: "Tokenization",
    level: "beginner",
    description: "LLM fundamentals: text is split into tokens (pieces of words) before a model can read it.",
    explanation: md(
      "Models do not read characters or words. A **tokenizer** splits text into **tokens**, which are common chunks such as a short word, part of a word or punctuation. Each token maps to an integer id.",
      "- Common words are often one token; rare words, names and code split into several.\n- Spaces and capital letters change the tokens.\n- Different models use different tokenizers, so the same text has different token counts.",
      "This explains odd model behaviour such as trouble counting letters or doing exact string work.",
    ),
    analogy: "Cutting text into Lego bricks of common sizes before the model can build with them.",
    examples: [
      {
        title: "Count tokens with a tokenizer library",
        language: "python",
        code: `import tiktoken

encoder = tiktoken.get_encoding("cl100k_base")
tokens = encoder.encode("Unbelievable results, again!")

print(len(tokens))
print([encoder.decode([t]) for t in tokens])`,
        explanation: "tiktoken is one tokenizer implementation; other model families use their own, so counts differ.",
      },
    ],
    howItWorks: "Most tokenizers learn a vocabulary of frequent pieces from lots of text (for example byte-pair encoding). Encoding greedily matches text to the vocabulary and produces ids; decoding turns ids back into text.",
    whyItExists: "A fixed vocabulary of pieces handles any text, including new words, with a manageable number of symbols.",
    whenToUse: "When estimating cost, checking whether input fits the context window, or debugging strange outputs.",
    whenNotToUse: "Do not estimate tokens by word count for billing decisions; use the model's own tokenizer or the provider's token counter.",
    commonMistakes: [
      "Assuming one word equals one token.",
      "Using one model's token count for another model.",
      "Forgetting that non-English text and code often use more tokens.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Use an online tokenizer demo and compare token counts for an English sentence, a code line and a sentence in another language." },
      { difficulty: "Medium", prompt: "Write a function that estimates whether a document fits a given token budget using a tokenizer library, and test it on two files." },
    ],
    interviewQuestions: [
      { question: "What is a token?", answer: "A chunk of text, often part of a word, that the model uses as its basic unit. Each token has an integer id." },
      { question: "Why can LLMs struggle with spelling or counting letters?", answer: "They see tokens, not individual characters, so letter-level tasks are indirect." },
    ],
    relatedTopics: ["tokens-and-context-windows", "token-usage-and-pricing"],
    keywords: ["tokenizer", "BPE", "vocabulary", "token count"],
  },
  {
    id: "tokens-and-context-windows",
    title: "Tokens and context windows",
    level: "beginner",
    description: "LLM fundamentals: the context window is the maximum number of tokens a model can consider in one request.",
    explanation: md(
      "The **context window** is the most tokens a model can handle in one request, counting your input **and** its output. Everything the model knows about your task right now must fit inside it. The model has no memory between requests beyond what you send again.",
      "- Long chats, big documents and many tool results fill the window.\n- If you exceed it, the request fails or old content must be cut.\n- A bigger window costs more and models may use information in the middle of long inputs less reliably.",
      "Check each model's documented limit rather than assuming one.",
    ),
    analogy: "A desk of fixed size: you can only work on the papers that fit on it at once.",
    examples: [
      {
        title: "Trim old messages to fit a budget",
        language: "javascript",
        code: `const roughTokens = (text) => Math.ceil(text.length / 4);

function fitHistory(messages, budget) {
  const kept = [];
  let used = 0;
  for (const message of [...messages].reverse()) {
    const cost = roughTokens(message.content);
    if (used + cost > budget) break;
    kept.unshift(message);
    used += cost;
  }
  return kept;
}`,
        explanation: "Keeps the newest messages that fit. The /4 is a rough English-only estimate; use the real tokenizer in production.",
      },
    ],
    howItWorks: "The provider counts tokens for the system prompt, history, retrieved text, tool definitions and tool results, and reserves space for the answer. Your app must decide what to keep, shorten or drop.",
    whyItExists: "Attention cost and memory grow with length, so every model has a hard limit.",
    whenToUse: "Plan the token budget whenever you build chat, document question-answering or agents.",
    whenNotToUse: "Do not push everything into the window just because it fits; extra text adds cost, latency and noise. Retrieve only what is relevant.",
    commonMistakes: [
      "Forgetting to reserve room for the model's reply.",
      "Resending the full history forever.",
      "Assuming the model uses all of a huge context equally well.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Estimate the token budget of a request: system prompt, five messages, one retrieved document and a reply. Add it up against a limit you choose." },
      { difficulty: "Medium", prompt: "Use fitHistory with 10 messages and a small budget and show that the newest ones survive." },
    ],
    interviewQuestions: [
      { question: "What counts toward the context window?", answer: "Everything in the request (system prompt, history, documents, tool definitions and results) plus the generated output." },
      { question: "What do you do when a conversation gets too long?", answer: "Trim or summarize old turns, keep key facts, and retrieve relevant information instead of resending everything." },
    ],
    relatedTopics: ["context-window-management", "context-engineering", "tokenization"],
    keywords: ["context window", "token budget", "history", "truncation"],
  },
  {
    id: "embeddings",
    title: "Embeddings",
    level: "intermediate",
    description: "LLM fundamentals: vectors of numbers that capture meaning, so similar things end up close together.",
    explanation: md(
      "An **embedding** is a list of numbers (a **vector**) that represents the meaning of a piece of text or an image. Texts with similar meaning get vectors that point in similar directions. \"Refund my order\" lands near \"I want my money back\".",
      "- You get them from an embedding model through an API call.\n- You compare two vectors with **cosine similarity** (1 means same direction, near 0 means unrelated).\n- Use them for semantic search, retrieval for RAG, clustering and duplicate detection.",
      "Always use the same embedding model for stored data and for queries.",
    ),
    analogy: "Placing every sentence as a pin on a huge map where sentences about the same idea sit in the same neighbourhood.",
    examples: [
      {
        title: "Cosine similarity",
        language: "javascript",
        code: `function cosine(a, b) {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] ** 2;
    normB += b[i] ** 2;
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

console.log(cosine([1, 2, 3], [2, 4, 6]));
console.log(cosine([1, 0], [0, 1]));`,
        explanation: "Same direction gives 1, perpendicular vectors give 0. Real embeddings have hundreds or thousands of numbers.",
      },
    ],
    howItWorks: "An embedding model is trained so that related texts map to nearby vectors. You embed documents once and store them, embed each query at search time, and return the stored vectors closest to the query.",
    whyItExists: "Keyword search misses synonyms and paraphrases. Vectors let you search by meaning.",
    whenToUse: "For semantic search, RAG retrieval, recommendations and grouping similar items.",
    whenNotToUse: "For exact lookups (ids, codes, names) use normal search or a database query; embeddings are approximate.",
    commonMistakes: [
      "Mixing vectors from different embedding models.",
      "Embedding huge documents as one vector instead of sensible chunks.",
      "Expecting embeddings to match exact keywords.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Explain why \"cheap flights\" and \"low-cost airfare\" are close in embedding space but would not match as keywords." },
      { difficulty: "Medium", prompt: "Using any embedding API or local model, embed five short sentences and print the most similar pair using cosine." },
    ],
    interviewQuestions: [
      { question: "What is an embedding?", answer: "A vector of numbers that represents the meaning of data so that similar items are close together." },
      { question: "Why must query and document embeddings use the same model?", answer: "Different models create different vector spaces, so distances between them are meaningless." },
    ],
    relatedTopics: ["embedding-generation", "vector-databases", "semantic-search"],
    keywords: ["embeddings", "vectors", "cosine similarity", "semantic search"],
  },
  {
    id: "llm-inference",
    title: "LLM inference",
    level: "intermediate",
    description: "LLM fundamentals: how a trained model produces an answer, one token at a time.",
    explanation: md(
      "**Inference** is using a trained model to produce output, as opposed to training. For an LLM it has two phases:",
      "- **Prefill**: the model reads the whole prompt at once and builds internal state. Time here grows with prompt length and decides the **time to first token**.\n- **Decode**: it generates one token, appends it, and repeats until it stops. Each new token takes about the same time, so long answers are slow.",
      "A **KV cache** stores attention data for earlier tokens so they are not recomputed each step. Serving many users at once is done by batching requests together on GPUs.",
    ),
    analogy: "Reading the whole question first (prefill), then writing the answer one word at a time (decode).",
    examples: [
      {
        title: "Measure time to first token with streaming",
        language: "javascript",
        code: `async function measure(streamChunks) {
  const start = performance.now();
  let first = null;
  let count = 0;
  for await (const chunk of streamChunks) {
    if (first === null) first = performance.now() - start;
    count += 1;
  }
  const total = performance.now() - start;
  return { firstTokenMs: first, totalMs: total, chunks: count };
}`,
        explanation: "Pass any async iterable of streamed chunks; you see how long the wait for the first piece is versus the whole answer.",
      },
    ],
    howItWorks: "The model outputs probabilities for the next token, one is chosen (see sampling), it is appended to the input, and the step repeats. Output length drives most of the time, input length drives prefill, and both drive cost.",
    whyItExists: "Autoregressive generation is how these models work, so understanding it explains latency, streaming and cost.",
    whenToUse: "Think about it when tuning response time, choosing streaming, and setting maximum output length.",
    whenNotToUse: "If you only call a hosted API you do not manage inference yourself, but the same mental model still applies.",
    commonMistakes: [
      "Ignoring output length when estimating latency.",
      "Not streaming, so users wait for the full answer.",
      "Forgetting that the model has no memory between calls unless you resend context.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write down which part of latency (prefill or decode) grows with a long prompt, and which with a long answer." },
      { difficulty: "Medium", prompt: "Call a streaming LLM API and log time to first token and total time for a short and a long answer." },
    ],
    interviewQuestions: [
      { question: "What is the difference between prefill and decode?", answer: "Prefill processes the prompt in one pass; decode generates output tokens one at a time. Prefill affects time to first token; decode affects total time for long answers." },
      { question: "What does a KV cache do?", answer: "It stores attention keys and values of past tokens so the model does not recompute them for each new token, making generation faster." },
    ],
    relatedTopics: ["model-latency-and-throughput", "streaming-responses"],
    keywords: ["inference", "prefill", "decode", "KV cache"],
  },
  {
    id: "temperature-and-sampling",
    title: "Temperature and sampling",
    level: "intermediate",
    description: "LLM fundamentals: settings that control how random or predictable the next-token choice is.",
    explanation: md(
      "At each step the model gives a probability to every possible next token. **Sampling** picks one. Settings change how:",
      "- **Temperature**: low (near 0) makes it pick the most likely token, so answers are steady. Higher values flatten the odds, so answers vary more.\n- **Top-p** (nucleus sampling): only consider the smallest set of tokens whose probabilities add up to p.\n- **Top-k**: only consider the k most likely tokens.",
      "For extraction, classification and tool calls use low temperature. For brainstorming, higher can help. Even at 0, output may not be perfectly repeatable, and some newer models fix or ignore these settings, so check the provider docs.",
    ),
    analogy: "A dice game: low temperature loads the dice towards the best move; high temperature lets a wild move through more often.",
    examples: [
      {
        title: "Temperature changes the probabilities",
        language: "python",
        code: `import math

def softmax_with_temperature(logits, temperature):
    scaled = [x / temperature for x in logits]
    exps = [math.exp(x) for x in scaled]
    total = sum(exps)
    return [round(e / total, 3) for e in exps]

logits = [2.0, 1.0, 0.1]
print(softmax_with_temperature(logits, 0.5))
print(softmax_with_temperature(logits, 1.5))`,
        explanation: "At 0.5 the top token dominates; at 1.5 the probabilities are closer, so more variety appears.",
      },
    ],
    howItWorks: "The model produces raw scores (logits) per token. Temperature divides them before softmax, which reshapes the probabilities. Top-p or top-k then trims the candidates, and one token is drawn at random from what is left.",
    whyItExists: "Always choosing the top token gives dull, repetitive text; controlled randomness gives variety when you want it.",
    whenToUse: "Low for factual, structured or tool-using tasks; moderate to high for creative drafts.",
    whenNotToUse: "Do not rely on temperature 0 to guarantee identical outputs or to prevent wrong answers; it only makes the most likely choice.",
    commonMistakes: [
      "Using a high temperature for JSON or tool calls.",
      "Changing temperature and top-p together without testing each.",
      "Assuming temperature 0 removes hallucination.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Pick a temperature range for each task: invoice extraction, marketing slogans, SQL generation. Explain why." },
      { difficulty: "Medium", prompt: "Run the same prompt 5 times at two temperatures through an API and compare how much the outputs differ." },
    ],
    interviewQuestions: [
      { question: "What does temperature do?", answer: "It scales how spread out the next-token probabilities are: low is more deterministic, high is more random." },
      { question: "Which setting for structured extraction?", answer: "A low temperature, ideally with schema-constrained output, since you want consistency over creativity." },
    ],
    relatedTopics: ["model-parameters", "structured-outputs"],
    keywords: ["temperature", "top-p", "top-k", "sampling"],
  },
  {
    id: "model-parameters",
    title: "Model parameters",
    level: "intermediate",
    description: "LLM fundamentals: the word means two things, the model's learned weights and the settings you send with a request.",
    explanation: md(
      "\"Parameters\" is used for two different things, so be clear which one is meant.",
      "- **Model parameters (weights)**: the learned numbers inside the model. A \"7B\" model has about seven billion. More parameters usually mean more capability, more memory and more cost, but data and training quality matter too.\n- **Request parameters**: settings you send per call, such as `max_tokens` (cap on output), `temperature`, `top_p`, `stop` sequences and the system prompt.",
      "Parameter names and what is supported differ between providers, so read the docs of the one you use.",
    ),
    analogy: "Weights are what the chef has learned over a lifetime; request parameters are the order you hand over at the counter.",
    examples: [
      {
        title: "Request parameters in an API call",
        language: "javascript",
        code: `const request = {
  model: "your-model-name",
  max_tokens: 300,
  temperature: 0.2,
  stop: ["###"],
  messages: [{ role: "user", content: "Summarize this ticket in 2 sentences." }],
};

console.log(JSON.stringify(request, null, 2));`,
        explanation: "The shape varies by provider; the idea is to cap length, control randomness and mark where to stop.",
      },
    ],
    howItWorks: "Weights are fixed after training; you cannot change them by prompting. Request parameters change only how this one generation runs, such as how long it may be and how random it is.",
    whyItExists: "Weights give the model its ability, and request settings let you adapt one model to many tasks without retraining.",
    whenToUse: "Set max_tokens to control cost and latency, and tune sampling for the task.",
    whenNotToUse: "Do not assume a bigger parameter count is always the right choice; a smaller model may be cheaper, faster and good enough.",
    commonMistakes: [
      "Mixing up weights count with request settings.",
      "Leaving max_tokens unset and paying for long, rambling answers.",
      "Judging model quality only by parameter count.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write two sentences, one explaining model weights and one explaining request parameters, for a non-technical customer." },
      { difficulty: "Medium", prompt: "Call a model with max_tokens set low and show how the answer is cut off; note the finish reason the API returns." },
    ],
    interviewQuestions: [
      { question: "What does a 70B model mean?", answer: "It has about 70 billion learned parameters (weights). It usually needs far more memory and compute than a 7B model." },
      { question: "Name three request parameters.", answer: "For example max_tokens (output cap), temperature (randomness) and stop sequences (where to end)." },
    ],
    relatedTopics: ["temperature-and-sampling", "model-selection"],
    keywords: ["parameters", "weights", "max_tokens", "7B"],
  },
  {
    id: "hallucinations",
    title: "Hallucinations",
    level: "beginner",
    description: "LLM fundamentals: fluent output that is false, made up or not supported by the source.",
    explanation: md(
      "A **hallucination** is an answer that sounds confident but is wrong or invented: a fake citation, a function that does not exist, a wrong number. It happens because the model predicts likely text, not verified truth.",
      "- More likely with niche facts, missing context and questions with a false premise.\n- It cannot be fully eliminated, only reduced and caught.\n- Reduce it by giving the model the source text (grounding with RAG), allowing \"I don't know\", requiring citations, using tools for exact data, and validating output.",
    ),
    analogy: "A confident storyteller who fills gaps with plausible details rather than admitting they forgot.",
    examples: [
      {
        title: "Check that a quote really appears in the source",
        language: "javascript",
        code: `function isGrounded(answerQuote, sourceText) {
  const normalize = (s) => s.toLowerCase().replace(/\\s+/g, " ").trim();
  return normalize(sourceText).includes(normalize(answerQuote));
}

const source = "Refunds are available within 30 days of purchase.";
console.log(isGrounded("available within 30 days", source));
console.log(isGrounded("available within 90 days", source));`,
        explanation: "Ask the model to quote its evidence, then verify the quote exists in the source text.",
      },
    ],
    howItWorks: "The model has no built-in fact check. Without good context it fills the gap with the most plausible continuation. Grounding supplies the facts, and validation checks the answer against them.",
    whyItExists: "Next-token prediction rewards fluent text, and training data contains gaps and errors, so fluent but false output is a natural side effect.",
    whenToUse: "Design for it in every AI feature: show sources, add checks and keep a human in the loop for high-stakes answers.",
    whenNotToUse: "Do not use ungrounded LLM output as the single source of truth for legal, medical, financial or similar decisions.",
    commonMistakes: [
      "Trusting confident tone as a sign of accuracy.",
      "Asking for facts with no source text provided.",
      "Believing a better prompt alone removes the problem.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Ask a model a question about a very obscure topic and note whether it admits uncertainty or invents details." },
      { difficulty: "Medium", prompt: "Build a prompt that answers only from a given paragraph and returns a quote; verify the quote with isGrounded." },
    ],
    interviewQuestions: [
      { question: "Why do LLMs hallucinate?", answer: "They generate the most likely next tokens, not verified facts, so when knowledge or context is missing they can produce plausible but wrong text." },
      { question: "How do you reduce hallucinations in production?", answer: "Ground answers in retrieved sources, require citations, allow the model to say it does not know, validate outputs and use human review for risky cases." },
    ],
    relatedTopics: ["grounded-responses", "hallucination-evaluation", "model-limitations"],
    keywords: ["hallucination", "grounding", "citations", "validation"],
  },
  {
    id: "model-limitations",
    title: "Model limitations",
    level: "beginner",
    description: "LLM fundamentals: what LLMs are poor at, so you set expectations and design around them.",
    explanation: md(
      "Know the limits before promising a customer anything:",
      "- **Knowledge cutoff**: the model does not know recent events unless you give them.\n- **No private data**: it only knows your documents if you supply them.\n- **Hallucination** and inconsistent answers.\n- **Weak at exact work**: arithmetic, counting, precise dates and long multi-step logic can fail; use tools or code.\n- **Limited context window** and slow, costly long inputs.\n- **Sensitive to wording** and to injected instructions in untrusted text.\n- **Bias** from training data.",
      "Good design adds tools, retrieval, validation and human review around the model.",
    ),
    analogy: "A brilliant new hire who read a lot years ago, has no access to your files, and sometimes bluffs.",
    examples: [],
    howItWorks: "Each limit follows from how models work: training on a fixed snapshot of data, predicting likely tokens, and a bounded context. Fixes live outside the model: retrieval for fresh data, calculators or code for exact math, schemas for format, and checks for correctness.",
    whyItExists: "Models are statistical text predictors, not databases or calculators, so they have predictable weak spots.",
    whenToUse: "Review this list when scoping any AI feature and when explaining risks to a customer.",
    whenNotToUse: "Limits change as models improve, so test your own use case instead of relying on old assumptions.",
    commonMistakes: [
      "Using an LLM for exact calculations instead of calling a tool.",
      "Assuming it knows your company's data or yesterday's news.",
      "Promising a customer 100 percent accuracy.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "For a customer-support bot, list three limitations that matter and one mitigation for each." },
      { difficulty: "Medium", prompt: "Ask a model to multiply two 6-digit numbers, then check it with code; write down how you would route such questions to a calculator tool." },
    ],
    interviewQuestions: [
      { question: "Name three LLM limitations and a mitigation for each.", answer: "Stale knowledge (use retrieval), wrong exact math (use a calculator tool), hallucination (ground in sources and validate)." },
      { question: "How do you set expectations with a customer?", answer: "Explain that outputs are probabilistic, show sources, define quality metrics and keep human review for risky cases." },
    ],
    relatedTopics: ["hallucinations", "knowing-when-not-to-use-ai"],
    keywords: ["limitations", "knowledge cutoff", "exact math", "bias"],
  },
  {
    id: "open-weight-vs-proprietary-models",
    title: "Open-weight vs proprietary models",
    level: "intermediate",
    description: "LLM fundamentals: models you can download and run yourself versus models you only reach through a vendor's API.",
    explanation: md(
      "**Proprietary** models (for example from large AI labs) are used only through an API. You do not get the weights. **Open-weight** models publish their weights, so you can run and often fine-tune them on your own hardware. \"Open-weight\" is not always \"open source\": check the license.",
      "- **Proprietary**: strongest quality on many tasks, no infrastructure to run, pay per use, data goes to the vendor under its terms.\n- **Open-weight**: control over data location, no per-token fee to a vendor, customisation, but you pay for GPUs and operations.",
      "Customers with strict data rules sometimes require the open-weight route.",
    ),
    analogy: "Renting a car with a driver versus buying a car you can modify and park in your own garage.",
    examples: [
      {
        title: "Same code, two backends (OpenAI-compatible API)",
        language: "javascript",
        code: `const backends = {
  hosted: { baseUrl: "https://api.vendor.example/v1", key: process.env.VENDOR_KEY },
  local: { baseUrl: "http://localhost:8000/v1", key: "not-needed" },
};

async function ask(backend, model, text) {
  const response = await fetch(backend.baseUrl + "/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + backend.key },
    body: JSON.stringify({ model, messages: [{ role: "user", content: text }] }),
  });
  return (await response.json()).choices[0].message.content;
}`,
        explanation: "Many servers that run open-weight models expose an OpenAI-compatible endpoint, so swapping backends can be a config change. Check the server's docs.",
      },
    ],
    howItWorks: "With an API you send text and get text back. With open weights you download the model, load it into a serving tool on GPUs, and expose your own endpoint, then handle scaling, updates and monitoring yourself.",
    whyItExists: "Teams trade quality and convenience against privacy, cost control and customisation.",
    whenToUse: "Proprietary to start fast and for top quality; open-weight when data cannot leave the customer's environment, volume makes self-hosting cheaper, or you need fine-tuning.",
    whenNotToUse: "Do not self-host just to save money at low volume; operations and GPU costs usually outweigh API fees.",
    commonMistakes: [
      "Ignoring the license terms of an open-weight model.",
      "Underestimating GPU, serving and on-call costs of self-hosting.",
      "Hard-wiring the code to one vendor so switching is painful.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Make a pros and cons table of hosted API vs self-hosted for a customer with strict data residency." },
      { difficulty: "Medium", prompt: "Run a small open-weight model locally with a tool of your choice and call it from the ask() function." },
    ],
    interviewQuestions: [
      { question: "What is the difference between open-weight and open-source?", answer: "Open-weight releases the trained weights, but the license may limit use and the training data and code may not be shared. Open source implies a free-use license." },
      { question: "When would you pick open-weight for a customer?", answer: "When data must stay inside their environment, when they need customisation, or when high volume makes self-hosting cheaper." },
    ],
    relatedTopics: ["model-selection", "model-quantization", "provider-abstraction"],
    keywords: ["open-weight", "proprietary", "self-hosting", "license"],
  },
  {
    id: "model-quantization",
    title: "Model quantization",
    level: "advanced",
    description: "LLM fundamentals: storing model weights with fewer bits so models use less memory and run faster, at a small quality cost.",
    explanation: md(
      "**Quantization** stores a model's weights with fewer bits, for example 8-bit or 4-bit integers instead of 16-bit numbers. The model gets smaller and often faster, so a bigger model can fit on one GPU or a laptop.",
      "- Less memory: roughly a quarter of the size going from 16-bit to 4-bit.\n- Some loss in quality, usually small at 8-bit and larger at very low bit counts.\n- Always test on your own task before choosing a quantized version.",
    ),
    analogy: "Saving a photo at lower quality: the file is much smaller and usually still looks fine.",
    examples: [
      {
        title: "Quantize numbers to 8 bits",
        language: "python",
        code: `weights = [0.12, -0.5, 0.91, -0.03]

scale = max(abs(w) for w in weights) / 127
quantized = [round(w / scale) for w in weights]
restored = [round(q * scale, 3) for q in quantized]

print(quantized)
print(restored)`,
        explanation: "Weights become small integers plus one scale; the restored values are close but not exact.",
      },
    ],
    howItWorks: "Weights are grouped, each group gets a scale, and numbers are rounded to a small integer range. At run time they are used in that form or converted back, which saves memory and memory bandwidth, the usual bottleneck.",
    whyItExists: "Large models need lots of GPU memory. Quantization lowers that cost so more people can run them.",
    whenToUse: "When self-hosting or running models on limited hardware, and the quality loss on your task is acceptable.",
    whenNotToUse: "When using a hosted API (the vendor handles it), or when your task is sensitive to small quality drops and you have enough hardware.",
    commonMistakes: [
      "Assuming 4-bit quality equals full precision without testing.",
      "Comparing speeds without the same hardware and settings.",
      "Forgetting that the cache and activations also use memory.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Compute the approximate memory for a 7B-parameter model at 16-bit and 4-bit (parameters times bytes per weight)." },
      { difficulty: "Medium", prompt: "Run the example on 20 random numbers and print the largest rounding error." },
    ],
    interviewQuestions: [
      { question: "What is quantization?", answer: "Representing model weights with fewer bits to cut memory and often speed up inference, at some cost in accuracy." },
      { question: "How do you decide whether a quantized model is good enough?", answer: "Evaluate it on your own test set and compare quality, latency and cost against the full-precision model." },
    ],
    relatedTopics: ["open-weight-vs-proprietary-models", "model-latency-and-throughput"],
    keywords: ["quantization", "4-bit", "8-bit", "memory"],
  },
  {
    id: "context-engineering",
    title: "Context engineering",
    level: "intermediate",
    description: "LLM fundamentals: deciding exactly what goes into the model's context window so it can do the job well.",
    explanation: md(
      "**Context engineering** is choosing what the model sees on each call: instructions, relevant documents, examples, tool results and a trimmed history. The model can only use what is in its context, so quality depends heavily on it.",
      "- Include what is **needed** and relevant, nothing more. Extra text adds cost, latency and distraction.\n- Put clear instructions first and the user's question last, and label sections.\n- Retrieve documents on demand instead of pasting everything.\n- Summarise or drop old history.\n- Keep untrusted text clearly separate from instructions.",
    ),
    analogy: "Packing a briefing folder for an expert: only the pages they need, in a sensible order, with a clear cover note.",
    examples: [
      {
        title: "Assemble a labelled context",
        language: "javascript",
        code: `function buildContext({ instructions, documents, history, question }) {
  const docs = documents.map((d, i) => "[doc " + (i + 1) + "] " + d).join("\\n");
  return [
    "## Instructions\\n" + instructions,
    "## Reference documents\\n" + docs,
    "## Conversation so far\\n" + history.join("\\n"),
    "## Question\\n" + question,
  ].join("\\n\\n");
}`,
        explanation: "Each part has a heading and a numbered document, so the model can find and cite what it needs.",
      },
    ],
    howItWorks: "Before each call your code selects instructions, retrieves relevant chunks, trims history and formats everything within the token budget. Then you test changes against a fixed set of examples to see whether answers improved.",
    whyItExists: "Prompt wording is only one input. In real apps the bigger lever is giving the model the right information at the right time.",
    whenToUse: "In any app beyond a single question: chat, RAG and agents.",
    whenNotToUse: "For a one-off simple prompt, a short instruction is enough.",
    commonMistakes: [
      "Dumping whole documents into the prompt.",
      "Mixing user-supplied text with instructions without clear boundaries.",
      "Changing the context without a test set to measure the effect.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Take a long prompt you have used and cut it to only the parts the model needs; list what you removed and why." },
      { difficulty: "Medium", prompt: "Use buildContext with three documents and a history, then add a token budget check that drops the oldest history first." },
    ],
    interviewQuestions: [
      { question: "What is context engineering?", answer: "Designing what information goes into the model's context for each call: instructions, retrieved data, examples and trimmed history." },
      { question: "Why not put everything in the context?", answer: "It costs more, slows responses, can exceed the window, and irrelevant text can distract the model." },
    ],
    relatedTopics: ["tokens-and-context-windows", "prompt-engineering", "context-window-management"],
    keywords: ["context engineering", "retrieval", "prompt structure", "token budget"],
  },
  {
    id: "model-selection",
    title: "Model selection",
    level: "intermediate",
    description: "LLM fundamentals: picking the cheapest model that meets your quality, speed and data requirements.",
    explanation: md(
      "There is no best model, only the best fit for a task. Compare on:",
      "- **Quality on your task** (test it, do not trust leaderboards alone).\n- **Latency** and throughput.\n- **Cost** per request.\n- **Context window** size.\n- **Features**: tool use, structured output, image or audio input.\n- **Data and compliance**: where data goes and what the contract says.",
      "A common pattern is to use a small, fast model for simple steps and a larger one for hard steps.",
    ),
    analogy: "Choosing a vehicle: a bicycle for the corner shop, a truck for furniture, not a truck for every trip.",
    examples: [
      {
        title: "A tiny comparison on your own cases",
        language: "javascript",
        code: `async function compare(models, cases, run, isCorrect) {
  const results = [];
  for (const model of models) {
    let correct = 0;
    const start = Date.now();
    for (const testCase of cases) {
      const answer = await run(model, testCase.input);
      if (isCorrect(answer, testCase.expected)) correct += 1;
    }
    results.push({ model, accuracy: correct / cases.length, ms: Date.now() - start });
  }
  return results;
}`,
        explanation: "Run each candidate on the same labelled cases and compare accuracy and time before choosing.",
      },
    ],
    howItWorks: "Write 20 to 50 real examples with expected answers, run candidate models on them, and compare accuracy, speed and cost. Start with a smaller model and move up only if it fails. Re-run when models change.",
    whyItExists: "Models differ a lot in price, speed and ability, and the strongest one is often unnecessary for simple tasks.",
    whenToUse: "At the start of a project and whenever a new model or a cost problem appears.",
    whenNotToUse: "Do not spend weeks comparing; a small test set and a decision are enough for most tasks.",
    commonMistakes: [
      "Choosing by public benchmark scores alone.",
      "Using the most expensive model everywhere.",
      "Hard-coding a model name with no way to switch.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a selection checklist with six criteria and weight each for a support-ticket classifier." },
      { difficulty: "Medium", prompt: "Build 10 labelled cases and run compare() against two models, then pick one and justify it in two sentences." },
    ],
    interviewQuestions: [
      { question: "How do you choose a model for a customer project?", answer: "Define the task and constraints, test candidates on real examples for quality, speed and cost, and pick the cheapest that meets the bar." },
      { question: "Why use more than one model in a system?", answer: "A small model can handle simple steps cheaply and quickly while a larger model handles hard ones, which lowers cost and latency." },
    ],
    relatedTopics: ["model-benchmarks", "token-usage-and-pricing", "model-comparison"],
    keywords: ["model selection", "trade-offs", "evaluation", "cost"],
  },
  {
    id: "model-latency-and-throughput",
    title: "Model latency and throughput",
    level: "intermediate",
    description: "LLM fundamentals: how long one request takes versus how many requests a system handles at once.",
    explanation: md(
      "**Latency** is how long one request takes. For LLMs, watch two numbers: **time to first token** (when text starts appearing) and **total time**. **Throughput** is how much work the system does per second, such as tokens per second or requests per second.",
      "- Longer prompts increase time to first token.\n- Longer answers increase total time.\n- Smaller models are usually faster.\n- Streaming makes the wait feel shorter.\n- Caching repeated prompt prefixes (where the provider supports it), shorter outputs and parallel independent calls all help.",
      "Latency and throughput can pull in opposite directions when servers batch requests.",
    ),
    analogy: "A restaurant: latency is how long your own meal takes; throughput is how many meals the kitchen serves per hour.",
    examples: [
      {
        title: "Percentile latency from measurements",
        language: "javascript",
        code: `function percentile(values, p) {
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[index];
}

const timesMs = [820, 910, 780, 2400, 850, 900, 870, 3100, 800, 840];
console.log(percentile(timesMs, 50), percentile(timesMs, 95));`,
        explanation: "The median looks fine while the 95th percentile shows the slow tail users actually notice.",
      },
    ],
    howItWorks: "Total time is roughly queueing + prefill (grows with input) + decode (grows with output length). Providers also apply rate limits that cap throughput. Measure each stage separately to know what to fix.",
    whyItExists: "Users abandon slow interfaces, and voice or interactive tools have strict time limits.",
    whenToUse: "Measure whenever you ship a user-facing AI feature or a high-volume batch job.",
    whenNotToUse: "For overnight batch work, throughput and cost matter more than latency.",
    commonMistakes: [
      "Looking only at average latency instead of p95 or p99.",
      "Asking for long answers when short ones are enough.",
      "Forgetting that retries after rate limits add to latency.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "State which latency number (first token or total) matters most for a chat UI, a voice agent and a nightly summary job." },
      { difficulty: "Medium", prompt: "Time 20 calls to a model with short and long prompts and report p50 and p95 for each." },
    ],
    interviewQuestions: [
      { question: "What is the difference between latency and throughput?", answer: "Latency is the time for one request; throughput is how much work is completed per unit time." },
      { question: "How can you make an LLM feature feel faster?", answer: "Stream the response, use a smaller model, shorten prompts and outputs, and run independent calls in parallel." },
    ],
    relatedTopics: ["llm-inference", "latency-measurement", "voice-agent-latency"],
    keywords: ["latency", "throughput", "time to first token", "p95"],
  },
  {
    id: "token-usage-and-pricing",
    title: "Token usage and pricing",
    level: "beginner",
    description: "LLM fundamentals: providers charge by tokens, so input and output size drive your bill.",
    explanation: md(
      "Most LLM APIs charge per token, with separate prices for **input** tokens (what you send) and **output** tokens (what the model writes). Output tokens usually cost more per token. Prices change, so read the provider's current price page.",
      "- Cost per request is about: input tokens times input price plus output tokens times output price.\n- Big prompts, long histories and repeated documents raise cost on every call.\n- Some providers offer discounts for cached prompt prefixes or batch jobs; check the docs.\n- Set `max_tokens` and track usage per customer or feature.",
    ),
    analogy: "A taxi meter that counts both the distance you give directions for and the distance it drives.",
    examples: [
      {
        title: "Estimate cost from usage",
        language: "javascript",
        code: `function estimateCost(usage, price) {
  const input = (usage.inputTokens / 1_000_000) * price.inputPerMillion;
  const output = (usage.outputTokens / 1_000_000) * price.outputPerMillion;
  return input + output;
}

const price = { inputPerMillion: 1, outputPerMillion: 4 };
console.log(estimateCost({ inputTokens: 3000, outputTokens: 500 }, price));`,
        explanation: "The prices here are made-up placeholders; use your provider's real rates and the usage numbers returned by its API.",
      },
    ],
    howItWorks: "Each API response reports how many input and output tokens it used. Log them with a customer or feature label, multiply by current prices, and add up. Agents and RAG multiply cost because one task can make many calls.",
    whyItExists: "Compute cost scales with the number of tokens processed, so pricing follows the same unit.",
    whenToUse: "Estimate cost before you commit to a design, and track it continuously in production.",
    whenNotToUse: "Do not over-optimise tokens early in a prototype; first make it work, then measure where cost really goes.",
    commonMistakes: [
      "Forgetting that every call resends the full history and documents.",
      "Ignoring output length and leaving max_tokens unset.",
      "Using old prices from memory instead of the current price page.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Estimate the monthly cost of a chatbot with 1,000 chats a day, 2,000 input and 300 output tokens each, at placeholder prices you choose." },
      { difficulty: "Medium", prompt: "Wrap an API call so it logs input tokens, output tokens and estimated cost per request to a file." },
    ],
    interviewQuestions: [
      { question: "What drives LLM cost?", answer: "The number of input and output tokens per request times the model's prices, multiplied by request volume and the number of calls per task." },
      { question: "How do you reduce cost without hurting quality?", answer: "Shorten prompts, retrieve only relevant context, cap output, use a smaller model for easy steps, and use caching or batch discounts where offered." },
    ],
    relatedTopics: ["cost-tracking", "token-consumption-monitoring", "tokenization"],
    keywords: ["pricing", "input tokens", "output tokens", "cost"],
  },
  {
    id: "model-benchmarks",
    title: "Model benchmarks",
    level: "intermediate",
    description: "LLM fundamentals: public test sets that compare models, and why you still need your own tests.",
    explanation: md(
      "A **benchmark** is a fixed test set with a scoring method, used to compare models on skills such as knowledge, reasoning, coding or maths. Vendors and leaderboards publish scores.",
      "- They give a rough first filter when shortlisting models.\n- Scores may not reflect your task, your data or your language.\n- Test data can leak into training, and models can be tuned to the test, so scores can be inflated.\n- Different setups (prompts, settings) give different numbers.",
      "Treat public benchmarks as a starting point, then measure on your own examples.",
    ),
    analogy: "A university entrance exam score says something about a student, but not whether they suit your particular job.",
    examples: [
      {
        title: "Your own mini benchmark",
        language: "javascript",
        code: `const cases = [
  { input: "Refund for order 42", expected: "billing" },
  { input: "App crashes on login", expected: "technical" },
  { input: "Change my invoice address", expected: "billing" },
];

async function score(classify) {
  let correct = 0;
  for (const c of cases) {
    if ((await classify(c.input)) === c.expected) correct += 1;
  }
  return correct / cases.length;
}`,
        explanation: "A small labelled set from the customer's real data often tells you more than a public leaderboard.",
      },
    ],
    howItWorks: "A benchmark feeds questions to the model, compares answers with the known ones and reports a score. Your own version does the same with examples taken from the real task, which makes the result relevant.",
    whyItExists: "Without a shared yardstick it is hard to compare models or to see whether a new version is better.",
    whenToUse: "Use public benchmarks to shortlist models, and your own benchmark to make the decision and to catch regressions.",
    whenNotToUse: "Do not choose a model from a single leaderboard number for a specialised customer task.",
    commonMistakes: [
      "Trusting a headline score without checking the test setup.",
      "Building a test set of only easy examples.",
      "Never re-running your tests after a model or prompt change.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Pick a public benchmark, read what it measures, and write two reasons it may not match a customer's task." },
      { difficulty: "Medium", prompt: "Extend the mini benchmark to 15 cases including 3 tricky ones, and run it on two prompts." },
    ],
    interviewQuestions: [
      { question: "Why not rely only on public benchmarks?", answer: "They test general skills, may be contaminated by training data, and may not reflect your data, language or constraints, so you need your own tests." },
      { question: "What makes a good custom test set?", answer: "Real examples from the use case with trusted expected answers, covering common, edge and failure cases." },
    ],
    relatedTopics: ["evaluation-datasets", "model-selection", "golden-test-cases"],
    keywords: ["benchmarks", "leaderboards", "evaluation", "test set"],
  },
];