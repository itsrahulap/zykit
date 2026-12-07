import type { Topic } from "../../types/content";
import { md } from "../ai-engineering/md";

export const pythonTopics: Topic[] = [
  {
    id: "python-syntax-and-data-structures",
    title: "Python syntax and data structures",
    level: "beginner",
    description: "Python: the basic syntax and the four built-in containers you use every day.",
    explanation: md(
      "Python uses indentation to group code and needs no type declarations. The four main containers are:",
      "- **list**: ordered and changeable, `[1, 2, 3]`.\n- **tuple**: ordered and fixed, `(1, 2)`.\n- **dict**: key to value lookup, `{\"name\": \"Ada\"}`.\n- **set**: unique items with fast membership checks, `{1, 2, 3}`.",
      "**Comprehensions** build a list or dict from another in one line, such as `[n * 2 for n in numbers if n > 0]`.",
    ),
    analogy: "A list is a numbered queue, a dict is a phone book, and a set is a guest list where nobody appears twice.",
    examples: [
      {
        title: "Count and filter data",
        language: "python",
        code: `orders = [
    {"customer": "ada", "total": 30},
    {"customer": "bob", "total": 10},
    {"customer": "ada", "total": 25},
]

totals = {}
for order in orders:
    totals[order["customer"]] = totals.get(order["customer"], 0) + order["total"]

big = [name for name, total in totals.items() if total > 20]
print(totals, big)`,
        explanation: "Builds a dict of totals per customer, then a list comprehension picks customers above 20.",
      },
    ],
    howItWorks: md(
      "Lists and dicts store references to objects. Dict and set lookups are fast on average because they use hashing, while checking `x in some_list` scans every item.",
    ),
    whyItExists: "Built-in containers cover most data-shaping work without extra libraries.",
    whenToUse: "Use dicts for lookups, sets for uniqueness and membership, lists for ordered data.",
    whenNotToUse: "For large numeric arrays or tables, use NumPy or pandas instead of nested lists.",
    commonMistakes: [
      "Checking membership in a long list instead of a set.",
      "Modifying a list while looping over it.",
      "Using a mutable default like [] as a function argument.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Given a list of words, build a dict of word to length with a comprehension." },
      { difficulty: "Medium", prompt: "Group a list of order dicts by customer using setdefault or collections.defaultdict, and print each customer's average total." },
    ],
    interviewQuestions: [
      { question: "When would you choose a set over a list?", answer: "When you need uniqueness or fast membership checks. Set lookups are roughly constant time, while list lookups scan the whole list." },
      { question: "What is the difference between a list and a tuple?", answer: "A list can change after creation and a tuple cannot. Tuples can be dict keys when their items are hashable." },
    ],
    relatedTopics: ["functions-and-scope", "classes-and-object-oriented-programming"],
    keywords: ["list", "dict", "set", "comprehension"],
  },
  {
    id: "functions-and-scope",
    title: "Functions and scope",
    level: "beginner",
    description: "Python: how to define functions, pass arguments and understand where variables live.",
    explanation: md(
      "A function packages reusable work. Arguments can be positional, named (keyword), have defaults, or collect extras with `*args` and `**kwargs`.",
      "**Scope** is where a name is visible. Python looks in this order: local, enclosing function, global, built-in. Variables made inside a function are local unless declared otherwise. Functions are values too, so you can pass them around and return them.",
    ),
    analogy: "A function is a kitchen appliance: put ingredients in, get a result out, and its inner parts stay inside.",
    examples: [
      {
        title: "Defaults, keywords and a closure",
        language: "python",
        code: `def greet(name, greeting="Hello", *, punctuation="!"):
    return f"{greeting}, {name}{punctuation}"

def make_counter():
    count = 0
    def next_value():
        nonlocal count
        count += 1
        return count
    return next_value

print(greet("Ada", punctuation="?"))
counter = make_counter()
print(counter(), counter())`,
        explanation: "The inner function remembers count from its enclosing scope, so each call returns the next number.",
      },
    ],
    howItWorks: md(
      "Each call creates a fresh local scope. Default values are created once, when the function is defined, not on each call. That is why a mutable default is shared between calls.",
    ),
    whyItExists: "Functions remove repetition and let you test small pieces separately.",
    whenToUse: "Write a function whenever you copy the same logic twice or a block needs a name.",
    whenNotToUse: "Avoid functions that change global variables; pass values in and return results.",
    commonMistakes: [
      "Using a list or dict as a default argument.",
      "Assigning to a global name inside a function and expecting it to change.",
      "Writing functions that do many unrelated things.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a function that takes a list of numbers and an optional multiplier (default 1) and returns the scaled sum." },
      { difficulty: "Medium", prompt: "Show the mutable default bug with def add(item, items=[]), then fix it using None as the default." },
    ],
    interviewQuestions: [
      { question: "What is the mutable default argument problem?", answer: "A default list or dict is created once at definition, so every call shares and changes the same object. Use None and create a new one inside." },
      { question: "What is a closure?", answer: "A function that remembers variables from the scope where it was defined, even after that scope has finished." },
    ],
    relatedTopics: ["decorators-and-generators", "stack-and-heap"],
    keywords: ["function", "scope", "closure", "args kwargs"],
  },
  {
    id: "classes-and-object-oriented-programming",
    title: "Classes and object-oriented programming",
    level: "beginner",
    description: "Python: bundling data and behaviour into classes and when that helps.",
    explanation: md(
      "A **class** is a blueprint and an **object** is one thing built from it. It bundles data (attributes) and behaviour (methods). `__init__` sets up a new object, and `self` is the object itself.",
      "- **Inheritance**: a class can extend another and reuse its code.\n- **Dunder methods** like `__repr__` and `__eq__` let objects work with print and `==`.\n- **dataclasses** generate the boring parts for plain data holders.",
      "Prefer simple composition (an object holding other objects) over deep inheritance trees.",
    ),
    analogy: "A class is a cookie cutter and objects are the cookies.",
    examples: [
      {
        title: "A dataclass and a small class",
        language: "python",
        code: `from dataclasses import dataclass

@dataclass
class Customer:
    name: str
    plan: str = "free"

class Account:
    def __init__(self, customer):
        self.customer = customer
        self.balance = 0

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("amount must be positive")
        self.balance += amount

account = Account(Customer("Ada"))
account.deposit(50)
print(account.customer, account.balance)`,
        explanation: "The dataclass gives a readable print for free. Account protects its balance with a check inside deposit.",
      },
    ],
    howItWorks: md(
      "Calling a class creates an object and runs `__init__`. Looking up a method checks the object, then its class, then parent classes. Methods receive the object as the first argument, `self`.",
    ),
    whyItExists: "Grouping related data and the functions that use it keeps larger programs organized.",
    whenToUse: "Use a class when data and behaviour belong together or you need several objects with their own state.",
    whenNotToUse: "A plain function or dict is enough for one-off logic; do not create classes just to hold one method.",
    commonMistakes: [
      "Forgetting self in method definitions.",
      "Using inheritance when one object simply holds another.",
      "Putting mutable data on the class instead of on each object.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Create a dataclass Product with name and price and print two instances." },
      { difficulty: "Medium", prompt: "Write a Cart class with add, remove and total methods, and raise a clear error when removing an item that is not in the cart." },
    ],
    interviewQuestions: [
      { question: "What is self in Python?", answer: "The object the method is called on, passed automatically as the first argument." },
      { question: "Composition or inheritance?", answer: "Prefer composition: build objects from other objects. Use inheritance only for a true is-a relationship." },
    ],
    relatedTopics: ["python-syntax-and-data-structures", "type-hints-and-pydantic"],
    keywords: ["class", "object", "dataclass", "inheritance"],
  },
  {
    id: "decorators-and-generators",
    title: "Decorators and generators",
    level: "beginner",
    description: "Python: wrapping functions with decorators and producing values lazily with generators.",
    explanation: md(
      "A **decorator** wraps a function to add behaviour such as logging, timing or retries, without changing the function itself. You apply it with `@name` above the definition.",
      "A **generator** is a function that uses `yield` to hand back values one at a time instead of building a whole list. It pauses after each yield and resumes on the next request, so it can handle huge or endless data using very little memory.",
    ),
    analogy: "A decorator is gift wrap around a present; a generator is a tap that gives water as needed instead of filling a bathtub.",
    examples: [
      {
        title: "A timing decorator and a generator",
        language: "python",
        code: `import time
from functools import wraps

def timed(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        print(func.__name__, round(time.perf_counter() - start, 4))
        return result
    return wrapper

@timed
def total(n):
    return sum(i * i for i in range(n))

def read_lines(lines):
    for line in lines:
        yield line.strip()

print(total(100000))
print(list(read_lines(["a \\n", " b"])))`,
        explanation: "timed prints how long total takes. read_lines yields cleaned lines one by one. functools.wraps keeps the original function's name.",
      },
    ],
    howItWorks: md(
      "`@timed` is shorthand for `total = timed(total)`: the name now points to the wrapper. Calling a generator function returns an iterator without running the body; each `next()` runs until the next `yield`.",
    ),
    whyItExists: "Decorators reuse cross-cutting logic in one place. Generators avoid loading everything into memory.",
    whenToUse: "Use decorators for retries, auth checks and logging. Use generators to stream large files or API pages.",
    whenNotToUse: "Do not use a generator when you need the whole data twice or need its length; a list is simpler.",
    commonMistakes: [
      "Forgetting functools.wraps, which loses the function name and docs.",
      "Iterating a generator twice; it is empty the second time.",
      "Writing a decorator that swallows the function's return value.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a generator that yields the first n even numbers and print them." },
      { difficulty: "Medium", prompt: "Write a retry(times) decorator that reruns a function when it raises, and re-raises after the last attempt." },
    ],
    interviewQuestions: [
      { question: "What does yield do?", answer: "It returns a value and pauses the function, keeping its state, so the next call continues from that point." },
      { question: "Why use functools.wraps in a decorator?", answer: "It copies the wrapped function's name and docstring to the wrapper, which keeps debugging and tools accurate." },
    ],
    relatedTopics: ["iterators-and-context-managers", "functions-and-scope"],
    keywords: ["decorator", "generator", "yield", "functools"],
  },
  {
    id: "iterators-and-context-managers",
    title: "Iterators and context managers",
    level: "beginner",
    description: "Python: how for loops really work and how `with` guarantees cleanup.",
    explanation: md(
      "An **iterator** is an object you can ask for the next item until it runs out. A `for` loop works on anything **iterable**, meaning it can produce an iterator, such as lists, files and generators.",
      "A **context manager** runs setup and cleanup around a block with `with`. Cleanup happens even if an error is raised. Files, locks, database connections and network sessions use it.",
    ),
    analogy: "An iterator is a dispenser giving one sweet per press; a context manager is a hotel room that is cleaned and locked after you leave no matter what.",
    examples: [
      {
        title: "Write your own context manager",
        language: "python",
        code: `from contextlib import contextmanager
import time

@contextmanager
def stopwatch(label):
    start = time.perf_counter()
    try:
        yield
    finally:
        print(label, round(time.perf_counter() - start, 4))

with stopwatch("work"):
    sum(range(1_000_000))

with open("notes.txt", "w") as file:
    file.write("closed automatically")`,
        explanation: "The finally block runs even if the body fails. The file is closed on leaving the with block.",
      },
    ],
    howItWorks: md(
      "A for loop calls `iter()` to get an iterator, then calls `next()` until `StopIteration`. `with` calls `__enter__` first and `__exit__` last, which `@contextmanager` builds from a generator.",
    ),
    whyItExists: "Iterators give one common way to loop over anything. Context managers stop resource leaks from forgotten cleanup.",
    whenToUse: "Use with for every file, lock, connection or temporary state you must release.",
    whenNotToUse: "Do not write custom iterator classes when a generator function does the job.",
    commonMistakes: [
      "Opening a file without with and never closing it.",
      "Expecting an exhausted iterator to restart.",
      "Writing a context manager without a finally, so cleanup is skipped on errors.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Call iter() and next() by hand on a list until StopIteration is raised." },
      { difficulty: "Medium", prompt: "Write a context manager that changes the working directory and always restores it afterwards." },
    ],
    interviewQuestions: [
      { question: "What is the difference between an iterable and an iterator?", answer: "An iterable can give you an iterator. An iterator produces items with next() and remembers its position." },
      { question: "Why use with when opening files?", answer: "It closes the file automatically, even if an exception happens in the block." },
    ],
    relatedTopics: ["decorators-and-generators", "exceptions-and-error-handling"],
    keywords: ["iterator", "with statement", "context manager", "contextlib"],
  },
  {
    id: "exceptions-and-error-handling",
    title: "Exceptions and error handling",
    level: "beginner",
    description: "Python: raising, catching and designing errors so failures are clear and not hidden.",
    explanation: md(
      "An **exception** is Python's way to signal that something went wrong. `try` runs risky code, `except` catches a specific error, `else` runs if nothing failed, and `finally` always runs.",
      "- Catch the narrowest error you can handle, never a bare `except:`.\n- Use `raise` to signal a problem and `raise ... from error` to keep the cause.\n- Define your own exception classes for your domain so callers can react precisely.",
      "Never swallow errors silently. Either handle them or let them continue upward with a clear message.",
    ),
    analogy: "An exception is a fire alarm: it stops normal activity and must be handled by someone who knows what to do.",
    examples: [
      {
        title: "Custom error and clear handling",
        language: "python",
        code: `class InvalidOrder(Exception):
    pass

def parse_quantity(text):
    try:
        quantity = int(text)
    except ValueError as error:
        raise InvalidOrder(f"quantity must be a number, got {text!r}") from error
    if quantity <= 0:
        raise InvalidOrder("quantity must be positive")
    return quantity

for value in ["3", "abc", "-1"]:
    try:
        print(parse_quantity(value))
    except InvalidOrder as error:
        print("rejected:", error)`,
        explanation: "The low-level ValueError is turned into a domain error with a useful message, and the caller catches only that.",
      },
    ],
    howItWorks: md(
      "When an exception is raised, Python unwinds the call stack looking for a matching `except`. If none is found, the program stops and prints a traceback showing the path.",
    ),
    whyItExists: "It separates the normal path from the failure path so error codes do not clutter every line.",
    whenToUse: "Raise for conditions the current code cannot handle, and catch at the level that can recover or report.",
    whenNotToUse: "Do not use exceptions for ordinary control flow or hide them to keep a program running.",
    commonMistakes: [
      "Writing except: pass, which hides every bug.",
      "Catching Exception too broadly and losing the real problem.",
      "Showing raw tracebacks to end users.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Wrap int(input()) in try/except and ask again until the user enters a number." },
      { difficulty: "Medium", prompt: "Write a function that reads a JSON config file and raises your own ConfigError for a missing file, bad JSON and missing keys." },
    ],
    interviewQuestions: [
      { question: "Why is a bare except a bad idea?", answer: "It catches everything, including bugs and Ctrl+C, and can hide the real problem. Catch specific errors." },
      { question: "What does raise ... from do?", answer: "It links a new exception to the original cause so the traceback shows both." },
    ],
    relatedTopics: ["iterators-and-context-managers", "testing-with-pytest"],
    keywords: ["exception", "try except", "raise", "traceback"],
  },
  {
    id: "type-hints-and-pydantic",
    title: "Type hints and Pydantic",
    level: "beginner",
    description: "Python: annotating types for clarity and validating incoming data with Pydantic.",
    explanation: md(
      "**Type hints** like `def area(width: float) -> float` document what a function expects. Python itself ignores them at runtime, but editors and checkers such as mypy use them to catch mistakes early.",
      "**Pydantic** goes further: you describe data as a class and it **validates and converts** input at runtime, giving clear errors for bad data. It is widely used with FastAPI and for checking LLM or API output.",
    ),
    analogy: "Type hints are labels on boxes; Pydantic is a security guard who opens each box and checks the contents match the label.",
    examples: [
      {
        title: "Validate untrusted data",
        language: "python",
        code: `from pydantic import BaseModel, ValidationError

class Order(BaseModel):
    id: int
    email: str
    quantity: int = 1

print(Order(id="7", email="a@b.com"))

try:
    Order(id="x", email="a@b.com")
except ValidationError as error:
    print(error.errors()[0]["msg"])`,
        explanation: "The string \"7\" is converted to an integer. A bad id raises ValidationError that says what is wrong. Needs pip install pydantic.",
      },
    ],
    howItWorks: md(
      "Pydantic reads the class annotations, checks each field of the incoming data against its type, converts where safe, and collects every problem into one error. Plain hints are only checked when you run a type checker.",
    ),
    whyItExists: "Data from APIs, files and LLMs is untrusted, and catching bad shapes at the edge prevents confusing failures later.",
    whenToUse: "Use hints everywhere and Pydantic where data enters your system: request bodies, config, model outputs.",
    whenNotToUse: "Skip Pydantic for small internal structures where a dataclass is enough.",
    commonMistakes: [
      "Thinking type hints are enforced when the program runs.",
      "Trusting external JSON without validating it.",
      "Catching ValidationError and ignoring the details.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Add type hints to three functions you wrote and run mypy on them." },
      { difficulty: "Medium", prompt: "Define a Pydantic model for a support ticket and validate three sample JSON payloads, one valid and two broken." },
    ],
    interviewQuestions: [
      { question: "Are Python type hints enforced?", answer: "Not at runtime by Python. They are for editors and tools like mypy. Libraries such as Pydantic can enforce them on data." },
      { question: "Why validate LLM output with Pydantic?", answer: "Model output can be malformed or miss fields, so validating it turns bad shapes into clear errors you can retry or handle." },
    ],
    relatedTopics: ["classes-and-object-oriented-programming", "exceptions-and-error-handling"],
    keywords: ["type hints", "pydantic", "validation", "mypy"],
  },
  {
    id: "asyncio-and-await",
    title: "Asyncio and await",
    level: "beginner",
    description: "Python: running many waiting tasks on one thread with async and await.",
    explanation: md(
      "`asyncio` lets one thread juggle many tasks that spend time waiting, such as API calls. A function defined with `async def` is a **coroutine**. Inside it, `await` pauses that task so others can run until the awaited thing is ready.",
      "- `asyncio.run(main())` starts the **event loop**.\n- `asyncio.gather(...)` runs several coroutines at the same time.\n- You need async-aware libraries (httpx, aiohttp). A normal blocking call freezes everything.",
    ),
    analogy: "One waiter taking orders for many tables, never standing still while the kitchen cooks.",
    examples: [
      {
        title: "Run three waits at once",
        language: "python",
        code: `import asyncio

async def fetch(name, delay):
    await asyncio.sleep(delay)
    return f"{name} done"

async def main():
    results = await asyncio.gather(
        fetch("a", 1), fetch("b", 1), fetch("c", 1)
    )
    print(results)

asyncio.run(main())`,
        explanation: "Three one-second waits finish in about one second total, not three.",
      },
    ],
    howItWorks: md(
      "The event loop keeps a list of tasks. When a task hits `await` on something not ready, it hands control back and the loop runs another. When the awaited work finishes, the task resumes.",
    ),
    whyItExists: "Threads cost memory and are hard to get right; async handles thousands of waiting connections cheaply.",
    whenToUse: "Use it for many concurrent network calls, such as calling an LLM API for hundreds of items.",
    whenNotToUse: "Do not use it for CPU-heavy work; the loop would stall. Use processes instead.",
    commonMistakes: [
      "Calling time.sleep or requests inside async code, which blocks the loop.",
      "Forgetting await, so you get a coroutine object instead of a result.",
      "Starting unlimited tasks at once and overloading the API.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Change the example to take its delays from a list and print the total time." },
      { difficulty: "Medium", prompt: "Process 20 simulated API calls with asyncio.Semaphore(5) so at most 5 run at once." },
    ],
    interviewQuestions: [
      { question: "What does await do?", answer: "It pauses the current coroutine until the awaited operation finishes and lets the event loop run other tasks meanwhile." },
      { question: "Why is time.sleep harmful in async code?", answer: "It blocks the whole thread, so the event loop cannot run any other task. Use await asyncio.sleep instead." },
    ],
    relatedTopics: ["concurrency-in-python", "concurrency-and-parallelism"],
    keywords: ["asyncio", "await", "coroutine", "event loop"],
  },
  {
    id: "concurrency-in-python",
    title: "Concurrency in Python",
    level: "beginner",
    description: "Python: choosing between threads, processes and asyncio, and what the GIL means.",
    explanation: md(
      "Python offers three tools:",
      "- **threading**: good for I/O waits like network or disk.\n- **multiprocessing**: separate processes, for CPU-heavy work across cores.\n- **asyncio**: one thread, many waiting tasks, best for lots of network calls.",
      "The **GIL** (Global Interpreter Lock) in standard CPython lets only one thread run Python code at a time. So threads do not speed up CPU-bound code, though they still help with waiting. Processes avoid this because each has its own interpreter.",
    ),
    analogy: "Threads are workers sharing one pen so only one writes at a time, but they can wait on deliveries together; processes each have their own pen.",
    examples: [
      {
        title: "Threads for I/O, processes for CPU",
        language: "python",
        code: `from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor

def cpu_task(n):
    return sum(i * i for i in range(n))

if __name__ == "__main__":
    with ProcessPoolExecutor() as pool:
        print(list(pool.map(cpu_task, [2_000_000] * 4)))

    with ThreadPoolExecutor(max_workers=8) as pool:
        print(list(pool.map(len, ["a", "bb", "ccc"])))`,
        explanation: "The process pool spreads heavy math across cores. The thread pool is the right tool when tasks mostly wait.",
      },
    ],
    howItWorks: md(
      "Both pools take a function and a list of inputs and hand back results in order. The GIL is released while a thread waits on I/O, which is why threads help there but not for pure computation.",
    ),
    whyItExists: "Real programs either wait on I/O or compute, and each needs a different tool.",
    whenToUse: "Identify first whether the job is I/O-bound or CPU-bound, then pick the tool.",
    whenNotToUse: "Do not parallelize before measuring; a simple loop may already be fast enough.",
    commonMistakes: [
      "Using threads to speed up CPU-bound loops.",
      "Sharing mutable state between threads without a lock.",
      "Forgetting the __main__ guard when using multiprocessing.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Say which of thread, process or asyncio fits: scraping 100 pages, resizing 1000 images, a chat server with 5000 sockets." },
      { difficulty: "Medium", prompt: "Time a CPU task run serially, with threads and with processes, and explain the three results." },
    ],
    interviewQuestions: [
      { question: "What is the GIL?", answer: "A lock in CPython that allows only one thread to run Python bytecode at a time, so threads do not speed up CPU-bound code." },
      { question: "How do you use multiple cores in Python?", answer: "Use multiprocessing or ProcessPoolExecutor, since each process has its own interpreter and GIL." },
    ],
    relatedTopics: ["asyncio-and-await", "concurrency-and-parallelism", "processes-and-threads"],
    keywords: ["gil", "threading", "multiprocessing", "executor"],
  },
  {
    id: "python-packaging-and-virtual-environments",
    title: "Python packaging and virtual environments",
    level: "beginner",
    description: "Python: keeping each project's libraries separate and installing them repeatably.",
    explanation: md(
      "A **virtual environment** is a private folder holding one project's Python and libraries, so projects do not clash over versions. **pip** installs packages into it.",
      "- Create: `python -m venv .venv`, then activate it.\n- Install: `pip install requests`.\n- Record versions in `requirements.txt` or `pyproject.toml` so others can recreate the setup.",
      "Tools such as **uv** and **poetry** manage environments and lock exact versions for you. A **package** is code organized so it can be installed and imported.",
    ),
    analogy: "A virtual environment is a separate toolbox for each job so tools from one job never get mixed up with another.",
    examples: [
      {
        title: "Create, use and freeze an environment",
        language: "bash",
        code: `python -m venv .venv
source .venv/bin/activate
pip install requests
python -c "import requests; print(requests.__version__)"
pip freeze > requirements.txt
pip install -r requirements.txt`,
        explanation: "On Windows activate with .venv\\Scripts\\activate. The freeze file lets a teammate or server install the same versions.",
      },
    ],
    howItWorks: md(
      "Activating the environment puts its python and pip first on your PATH, so installs go into its folder instead of the system Python. Pinned versions make installs repeatable.",
    ),
    whyItExists: "Different projects need different library versions, and installing everything globally causes conflicts.",
    whenToUse: "Use one environment per project, always, including on customer machines.",
    whenNotToUse: "Do not install project libraries into the system Python.",
    commonMistakes: [
      "Installing packages globally and getting version clashes.",
      "Committing the .venv folder to git.",
      "Not pinning versions, so a fresh install behaves differently.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Create a venv, install one package and confirm which python is running with which python." },
      { difficulty: "Medium", prompt: "Make a project with a pyproject.toml listing two dependencies and install it into a fresh venv on a clean folder." },
    ],
    interviewQuestions: [
      { question: "Why use a virtual environment?", answer: "It isolates a project's dependencies so different projects can use different versions without conflicts." },
      { question: "Why pin dependency versions?", answer: "So every install gets the same versions, making builds and deployments repeatable." },
    ],
    relatedTopics: ["testing-with-pytest", "environment-variables-and-processes"],
    keywords: ["venv", "pip", "pyproject", "uv"],
  },
  {
    id: "testing-with-pytest",
    title: "Testing with pytest",
    level: "beginner",
    description: "Python: writing small automated tests that prove your code works and keeps working.",
    explanation: md(
      "**pytest** runs functions named `test_*` in files named `test_*.py`. A test uses a plain `assert`; if it is false, the test fails and pytest shows why.",
      "- **Fixtures** provide setup data to tests.\n- **parametrize** runs one test with many inputs.\n- **Mocks** replace outside things like network calls so tests are fast and repeatable.",
      "Test behaviour through the public function, not its internals. For a bug, first write a test that fails, then fix it.",
    ),
    analogy: "Tests are a checklist a pilot runs before every flight so you never rely on memory.",
    examples: [
      {
        title: "A parametrized test and an error test",
        language: "python",
        code: `import pytest

def divide(a, b):
    if b == 0:
        raise ValueError("b must not be zero")
    return a / b

@pytest.mark.parametrize("a, b, expected", [(6, 3, 2), (5, 2, 2.5), (0, 4, 0)])
def test_divide(a, b, expected):
    assert divide(a, b) == expected

def test_divide_by_zero():
    with pytest.raises(ValueError):
        divide(1, 0)`,
        explanation: "Save as test_math.py and run pytest. The first test runs three times; the second checks that the error is raised.",
      },
    ],
    howItWorks: md(
      "pytest finds test files, runs each test in isolation, rewrites assert statements to show helpful details on failure, and reports a summary with the exit code your CI reads.",
    ),
    whyItExists: "Manual checking does not scale, and tests let you change code with confidence.",
    whenToUse: "Write tests for logic that matters or breaks often, and for every bug you fix.",
    whenNotToUse: "Do not test third-party libraries or trivial getters; test your own behaviour.",
    commonMistakes: [
      "Tests that call real external APIs and fail randomly.",
      "Tests with no meaningful assert.",
      "Testing implementation details so every refactor breaks them.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write three pytest tests for a function that returns the longest word in a list." },
      { difficulty: "Medium", prompt: "Test a function that calls requests.get by replacing the network call with unittest.mock.patch." },
    ],
    interviewQuestions: [
      { question: "What is a fixture?", answer: "A reusable setup function that gives tests the data or resources they need, and can clean up afterwards." },
      { question: "Why mock external services in tests?", answer: "To keep tests fast, deterministic and independent of the network or third-party outages." },
    ],
    relatedTopics: ["exceptions-and-error-handling", "profiling-and-debugging"],
    keywords: ["pytest", "assert", "fixture", "mock"],
  },
  {
    id: "profiling-and-debugging",
    title: "Profiling and debugging",
    level: "beginner",
    description: "Python: finding why code is wrong with a debugger and why it is slow with a profiler.",
    explanation: md(
      "**Debugging** finds why code misbehaves. Read the traceback bottom-up, reproduce the bug, then step through with the debugger: `breakpoint()` pauses the program and opens `pdb`, where `n` runs the next line, `s` steps in, `p name` prints a value and `c` continues.",
      "**Profiling** finds why code is slow. Use `cProfile` to see which functions take the most time, and `tracemalloc` to see where memory goes. Measure first, then change only the hot spot.",
    ),
    analogy: "Debugging is a detective following clues; profiling is a stopwatch on each runner to see who slows the relay.",
    examples: [
      {
        title: "Find the slow function",
        language: "python",
        code: `import cProfile
import pstats

def slow():
    return sum(i * i for i in range(2_000_000))

def fast():
    return 42

def main():
    slow()
    fast()

cProfile.run("main()", "profile.out")
pstats.Stats("profile.out").sort_stats("cumulative").print_stats(5)`,
        explanation: "The report shows slow taking nearly all the time, so that is where to optimize.",
      },
    ],
    howItWorks: md(
      "cProfile records every function call and its time while the program runs. pdb pauses execution at a line so you can inspect variables and step forward.",
    ),
    whyItExists: "Guessing at bugs and slowness wastes time; tools show the real cause.",
    whenToUse: "Reach for the debugger when behaviour is surprising, and a profiler when something is measurably slow or uses too much memory.",
    whenNotToUse: "Do not optimize without a measurement showing a real problem.",
    commonMistakes: [
      "Optimizing code that was never the bottleneck.",
      "Debugging with only print statements in a complex flow.",
      "Leaving breakpoint() calls in committed code.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Put breakpoint() in a small loop and use n, p and c in pdb to watch a variable change." },
      { difficulty: "Medium", prompt: "Profile a function that builds a list with repeated string concatenation, switch to str.join, and compare the numbers." },
    ],
    interviewQuestions: [
      { question: "How do you find out why a Python function is slow?", answer: "Profile it with cProfile, look at which calls take the most cumulative time, and optimize only those." },
      { question: "How do you read a Python traceback?", answer: "Start at the bottom for the exception type and message, then go up to see the chain of calls that led to it, focusing on your own code." },
    ],
    relatedTopics: ["memory-management-and-garbage-collection", "testing-with-pytest"],
    keywords: ["cprofile", "pdb", "debugging", "tracemalloc"],
  },
];
