import type { Topic } from "../../types/content";

export const pythonTopics: Topic[] = [
  {
    "id": "python-syntax-and-data-structures",
    "title": "Python syntax and data structures",
    "level": "beginner",
    "description": "Python: syntax, the four built-in containers, how they behave in memory, and the bugs that cost real time.",
    "explanation": "Python groups code by **indentation** and needs no type declarations: a name is just a label attached to an object. That last point is the mental model that prevents most bugs. Variables do not hold values, they **reference** objects, so `b = a` makes two names for one object. Objects are either **mutable** (can change in place: list, dict, set) or **immutable** (cannot: int, str, tuple).\n\nThe four built-in containers and what each costs:\n- **list** `[1, 2]`: ordered, mutable. Append is cheap, `x in items` scans every element.\n- **tuple** `(1, 2)`: ordered, immutable. Use for fixed records and as dict keys.\n- **dict** `{\"id\": 7}`: key to value, keeps insertion order. Lookup, insert and delete are fast on average because keys are **hashed** (turned into a number that picks a storage slot).\n- **set** `{1, 2}`: unique items, fast membership and set maths (`|`, `&`, `-`).\n\nKeys of a dict and items of a set must be **hashable**, which in practice means immutable. A list cannot be a key; a tuple of numbers can. **Comprehensions** build a list, dict or set from another iterable in one expression: `{name: len(name) for name in names if name}`. Prefer them when they stay readable on one or two lines.\n\nTwo copy rules matter daily. Assignment never copies. `list(x)`, `x.copy()` and `x[:]` make a **shallow copy**: a new outer container whose items are the same objects, so nested lists are still shared. Use `copy.deepcopy` when you truly need independence, and prefer building new data over mutating shared data.\n\n**What actually goes wrong in production:**\n1. **Shared nested data.** `[[0] * 3] * 3` creates one row three times, so writing one cell changes every row. Build rows with a comprehension.\n2. **Mutating while iterating.** Deleting from a dict or list inside a loop over it raises `RuntimeError` (dict) or silently skips items (list). Iterate over a copy, or build a new filtered collection.\n3. **Slow membership tests.** Checking `id in big_list` inside a loop turns a linear job into a quadratic one that is fine in testing and crawls on the customer's 2-million-row export. Convert to a set once.",
    "analogy": "A list is a numbered queue, a dict is a phone book, a set is a guest list where nobody appears twice, and a tuple is a sealed envelope. Names are sticky notes: two notes on one box means a change to the box shows up under both.",
    "examples": [
      {
        "title": "Aggregate and reshape customer data",
        "language": "python",
        "code": "from collections import defaultdict\n\norders = [\n    {\"customer\": \"ada\", \"total\": 30},\n    {\"customer\": \"bob\", \"total\": 10},\n    {\"customer\": \"ada\", \"total\": 25},\n    {\"customer\": \"cy\", \"total\": 10},\n]\n\ntotals = defaultdict(int)\nfor order in orders:\n    totals[order[\"customer\"]] += order[\"total\"]\n\nbig_spenders = sorted(name for name, total in totals.items() if total > 20)\ndistinct_totals = {order[\"total\"] for order in orders}\nby_total = {total: name for name, total in totals.items()}\nprint(dict(totals), big_spenders, sorted(distinct_totals), by_total)",
        "explanation": "defaultdict removes the key-exists check. The set comprehension finds distinct totals, and the dict comprehension inverts the mapping. Note the inversion silently drops one of two customers who share a total of 10: dicts keep one value per key, so always ask whether your keys are really unique.",
        "walkthrough": [
          {
            "code": "totals = defaultdict(int)",
            "explanation": "A dict that creates a 0 the first time a missing key is read, so `+=` just works."
          },
          {
            "code": "totals[order[\"customer\"]] += order[\"total\"]",
            "explanation": "One pass over the data builds per-customer sums. Cost grows linearly with the number of orders."
          },
          {
            "code": "sorted(name for name, total in totals.items() if total > 20)",
            "explanation": "A generator expression feeds sorted(), giving a stable, readable output order."
          },
          {
            "code": "{order[\"total\"] for order in orders}",
            "explanation": "A set comprehension keeps unique values only: 10 appears twice but is stored once."
          },
          {
            "code": "{total: name for name, total in totals.items()}",
            "explanation": "Inverting a dict loses data when values repeat. Two customers share 10, so only one survives."
          }
        ]
      },
      {
        "title": "Failure case: aliasing and mutation during iteration",
        "language": "python",
        "code": "grid = [[0] * 2] * 2\ngrid[0][0] = 1\nprint(grid)\n\nsafe_grid = [[0] * 2 for _ in range(2)]\nsafe_grid[0][0] = 1\nprint(safe_grid)\n\nstock = {\"a\": 0, \"b\": 5, \"c\": 0}\ntry:\n    for sku, qty in stock.items():\n        if qty == 0:\n            del stock[sku]\nexcept RuntimeError as error:\n    print(\"error:\", error)\n\nstock = {sku: qty for sku, qty in stock.items() if qty > 0}\nprint(stock)",
        "explanation": "The first grid shares one row object, so one write shows up twice. The comprehension builds independent rows. Deleting from a dict inside its own loop raises RuntimeError, and the fix is to build a new dict from a filter. Run it and compare the outputs."
      }
    ],
    "howItWorks": "A list is a dynamic array of pointers: indexing is constant time, appending is amortised constant time, inserting at the front shifts everything. A dict is a hash table: Python hashes the key, uses that to pick a slot and compares for equality. Equal keys must have equal hashes, which is why mutable objects are not allowed as keys.\n\nBecause containers store references, `items = [obj] * 3` stores the same object three times, and a function that receives a list can change the caller's list. Immutable objects are safe to share; mutable ones need a deliberate copy or a documented 'this function mutates its argument' contract.",
    "whyItExists": "Python's built-ins are chosen so most data shaping needs no library: hashing gives fast lookups, ordering by insertion keeps output predictable, and comprehensions keep transforms short. The trade-off is that the reference model surprises people coming from languages with value semantics.",
    "whenToUse": "Use a dict to look things up by key, a set to deduplicate or test membership, a list for ordered sequences you append to, and a tuple for small fixed records. This is the right toolset for parsing API responses, cleaning customer CSV exports and building lookup tables in integration glue code.",
    "whenNotToUse": "For millions of numeric values or column-style analysis use NumPy or pandas; nested lists waste memory and are slow. When a record has many named fields and behaviour, use a dataclass instead of a dict with string keys that nobody can autocomplete or type-check.",
    "commonMistakes": [
      "Using `[[0] * n] * m` for a grid; every row is the same list object.",
      "Testing `x in some_list` in a loop over large data instead of building a set once.",
      "Adding or removing dict keys or list items while iterating over the same collection.",
      "Assuming `b = a` or a shallow copy duplicates nested data; edits leak through shared inner objects.",
      "Reading a missing key with `d[key]` when absence is normal; use `d.get(key, default)`, `setdefault` or `defaultdict`."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify each as mutable or immutable and hashable or not: `[1]`, `(1, 2)`, `(1, [2])`, `\"abc\"`, `{1}`, `frozenset({1})`. Explain why `(1, [2])` cannot be a dict key even though tuples can."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write `group_by(rows, key)` returning a dict of key to list of rows, using only dict methods. Then rewrite it with `defaultdict(list)` and compare readability."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: read a customer orders CSV with the `csv` module, report revenue per customer, the top three customers and the list of customers who ordered in two or more distinct months."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: reproduce the shared-row grid, a delete-during-iteration crash, and a silent skip when removing from a list in a loop. Then time `x in list` versus `x in set` on 100,000 items with `time.perf_counter` and write down the ratio you measured."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page 'Python data pitfalls' cheat sheet for your team: each pitfall, a three-line reproduction, the symptom you would see in logs, and the fix."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between a list and a tuple, and why does it matter beyond mutability?",
        "answer": "A list can change, a tuple cannot. Immutability makes a tuple hashable (if its items are), so it can be a dict key or set member, and signals that a record is fixed."
      },
      {
        "question": "Why is dict lookup fast and why can't a list be a key?",
        "answer": "A dict hashes the key to choose a storage slot, so lookup is O(1) on average. A key's hash must never change while it is stored; a list's contents can change, so it is unhashable. Use a tuple or frozenset instead."
      },
      {
        "question": "What is the difference between a shallow and a deep copy?",
        "answer": "A shallow copy makes a new outer container but reuses the inner objects, so nested lists are shared and edits to them show in both copies. A deep copy recursively duplicates everything. Deep copies cost more and can fail on odd objects, so I usually build new data instead."
      },
      {
        "question": "A customer's nightly job went from 2 minutes to 3 hours after their data grew 10x. Where would you look first in Python code?",
        "answer": "I would profile, but the usual cause is a quadratic pattern such as `if x in some_list` inside a loop, or repeated list concatenation. Converting the lookup list to a set or dict turns it into a linear pass. I would confirm with cProfile before and after and keep the numbers."
      },
      {
        "question": "You must remove all items below a threshold from a list or dict you are looping over. How?",
        "answer": "Never mutate it while iterating. Build a new collection with a comprehension filter and rebind it, or iterate over a copy (`list(d)`) if in-place removal is required. For dicts, the comprehension is clearer and avoids RuntimeError."
      },
      {
        "question": "How do you pick between a dict and a dataclass for records parsed from an API?",
        "answer": "A dict is fine for throwaway or highly dynamic payloads. Once the shape is stable and used in several places, I use a dataclass (or pydantic model) so fields are named, typo-resistant, type-checkable and validated at the boundary. The cost is a small conversion step."
      }
    ],
    "relatedTopics": [
      "functions-and-scope",
      "classes-and-object-oriented-programming",
      "type-hints-and-pydantic",
      "iterators-and-context-managers"
    ],
    "keywords": [
      "list",
      "dict",
      "set",
      "tuple",
      "hashable",
      "comprehension",
      "mutable",
      "shallow copy"
    ]
  },
  {
    "id": "functions-and-scope",
    "title": "Functions and scope",
    "level": "beginner",
    "description": "Python: arguments, return values, scope rules, closures, and the default-argument and late-binding traps.",
    "explanation": "A **function** packages reusable work behind a name. Its **parameters** are the names in the definition; **arguments** are the values passed in. Python supports several kinds:\n- **positional**: matched by order.\n- **keyword**: matched by name, `f(page=2)`.\n- **default**: `def f(x, retries=3)`.\n- `*args`: extra positional arguments, collected into a tuple.\n- `**kwargs`: extra keyword arguments, collected into a dict.\n- **keyword-only**: any parameter after a bare `*`, so callers must name it.\n\n**Scope** decides which names a piece of code can see. Python searches in the **LEGB** order: Local, Enclosing function, Global (module), Built-in. Assigning to a name inside a function makes it local for the whole function body. To rebind an outer variable you must say `nonlocal` (enclosing function) or `global` (module); reading needs no declaration.\n\nFunctions are ordinary objects: you can store them in a dict, pass them as arguments and return them. A **closure** is a function that remembers variables from the function that created it, which gives you cheap private state (`make_counter` below) and is the foundation of decorators. Default values are evaluated **once, when `def` runs**, not on each call.\n\nGood functions do one thing, return a value instead of printing, avoid hidden global state, and fail loudly on bad input (raise `ValueError`) rather than return `None` and let the problem surface three layers later. `lambda` is for tiny inline functions such as sort keys; anything with a name deserves a `def`.\n\n**What actually goes wrong in production:**\n1. **Mutable default argument.** `def f(x, items=[])` shares one list across all calls, so one customer's data leaks into the next request. Use `None` and create the list inside.\n2. **Late-binding closures.** Lambdas created in a loop all see the loop variable's final value, so every callback does the same thing. Bind with `lambda i=i: ...`.\n3. **UnboundLocalError.** Assigning to a global inside a function without `global` makes the name local, and the earlier read crashes. Prefer passing values in and returning results.",
    "analogy": "A function is a kitchen appliance: ingredients in, result out, and the wiring stays inside. Scope is which rooms you may walk into: you can look into the rooms around you, but you need permission to rearrange them. A default argument is the pre-filled order form printed once for everyone.",
    "examples": [
      {
        "title": "Argument kinds and a closure",
        "language": "python",
        "code": "def build_url(host, path=\"/\", *segments, secure=True, **params):\n    scheme = \"https\" if secure else \"http\"\n    url = f\"{scheme}://{host}{path}\" + \"/\".join(segments)\n    if params:\n        url += \"?\" + \"&\".join(f\"{key}={value}\" for key, value in sorted(params.items()))\n    return url\n\ndef make_counter(start=0):\n    count = start\n    def next_value():\n        nonlocal count\n        count += 1\n        return count\n    return next_value\n\nprint(build_url(\"example.com\", \"/api/\", \"v1\", \"users\", secure=False, page=2, limit=10))\ntick = make_counter()\nprint(tick(), tick(), tick())",
        "explanation": "build_url mixes positional, variable-length, keyword-only and **kwargs parameters. make_counter returns an inner function that remembers count between calls without any global variable.",
        "walkthrough": [
          {
            "code": "def build_url(host, path=\"/\", *segments, secure=True, **params):",
            "explanation": "`host` is required, `path` has a default, `*segments` collects extra positionals, `secure` must be named, and `**params` collects any other named values."
          },
          {
            "code": "\"/\".join(segments)",
            "explanation": "segments is a tuple; join builds the path pieces from it."
          },
          {
            "code": "sorted(params.items())",
            "explanation": "Sorting makes the query string deterministic, which matters for tests and caching."
          },
          {
            "code": "nonlocal count",
            "explanation": "Without this line, `count += 1` would create a new local variable and crash. It tells Python to rebind the enclosing variable."
          },
          {
            "code": "tick = make_counter()",
            "explanation": "Each call to make_counter creates a separate closure with its own count, so two counters never interfere."
          }
        ]
      },
      {
        "title": "Failure case: the three classic scope traps",
        "language": "python",
        "code": "def add_tag_bad(tag, tags=[]):\n    tags.append(tag)\n    return tags\n\nprint(add_tag_bad(\"a\"), add_tag_bad(\"b\"))\n\ndef add_tag(tag, tags=None):\n    tags = [] if tags is None else tags\n    tags.append(tag)\n    return tags\n\nprint(add_tag(\"a\"), add_tag(\"b\"))\n\nlate = [lambda: i for i in range(3)]\nbound = [lambda i=i: i for i in range(3)]\nprint([f() for f in late], [f() for f in bound])\n\ntotal = 0\ndef add(n):\n    total = total + n\ntry:\n    add(1)\nexcept UnboundLocalError as error:\n    print(\"error:\", error)",
        "explanation": "The mutable default accumulates across calls, while the None pattern does not. The loop lambdas all return 2 until bound with a default argument. The last block shows UnboundLocalError and prints the message. Run it and read each output line against its cause."
      }
    ],
    "howItWorks": "When Python executes `def`, it builds a function object, stores the default values on it right then, and binds the name. On each call it creates a fresh local namespace, binds arguments to parameter names, runs the body, and returns `None` unless a `return` runs. Name lookup follows LEGB at call time, not definition time, which is why loop lambdas see the final value.\n\nA closure keeps the variables it uses alive in 'cells' that outlive the outer call. Arguments are passed as references to objects (often described as 'pass by object reference'): rebinding a parameter inside the function does not affect the caller, but mutating a mutable argument does.",
    "whyItExists": "Functions let you name an idea once and reuse it, test it in isolation and hide detail. Scope rules stop local names colliding, and first-class functions let you pass behaviour as data.",
    "whenToUse": "Write a function whenever you repeat logic, need to test a step alone, or want a clear name for a block. Use keyword-only arguments for flags and options so call sites read clearly, and closures for small callbacks or configured behaviour.",
    "whenNotToUse": "Do not use closures or `nonlocal` for state that grows complex; a class with named attributes is easier to read, test and debug. Avoid `global` state in integration code: it makes behaviour depend on call order, which is miserable to debug at a customer site. Skip `*args, **kwargs` pass-through when explicit parameters would document the interface.",
    "commonMistakes": [
      "Using a mutable default such as `[]` or `{}`; use `None` and create the object inside the function.",
      "Creating lambdas or inner functions in a loop and expecting each to capture its own loop value.",
      "Assigning to a global inside a function without `global`, which creates a local and breaks earlier reads.",
      "Printing results instead of returning them, which makes the function impossible to reuse or test.",
      "Mutating an argument (sorting or appending to the caller's list) without saying so in the name or docs."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For `def f(a, b=2, *args, c, **kw)`, list which parameter each of `f(1, 2, 3, 4, c=5, d=6)` binds to. Then state which call forms are errors and why."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write `make_rate_limiter(max_calls)` returning a function that returns True for the first max_calls calls and False afterwards, using a closure and `nonlocal` only."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a `normalize_phone(raw, *, default_country=\"1\")` function for a customer contact import. It returns a cleaned string or raises `ValueError`; run it over a messy list and report the rejects."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: reproduce the mutable default leak, the late-binding loop bug and UnboundLocalError. For each, write the test that fails first and the fix that makes it pass."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a short team style guide for function design: when to use keyword-only parameters, how to document mutation, when to raise versus return None, with one before and after example each."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the LEGB rule?",
        "answer": "It is the order Python searches for a name: Local, Enclosing function, Global module, then Built-in. The first match wins. Assignment inside a function makes the name local unless declared global or nonlocal."
      },
      {
        "question": "Why is a mutable default argument dangerous?",
        "answer": "The default is evaluated once when the function is defined and stored on the function object, so every call that omits the argument shares the same list or dict. State leaks between calls. Use `None` as the default and create a fresh object in the body."
      },
      {
        "question": "What is a closure and where have you used one?",
        "answer": "A closure is an inner function that keeps access to variables of its enclosing function after that function returns. Common uses are configured callbacks, counters, and decorators that remember parameters such as retry counts. For anything with complex state I switch to a class."
      },
      {
        "question": "A bug report says one customer's records appear in another customer's API response. The handler has `def build(rows, extra=[])`. What happened?",
        "answer": "The shared mutable default accumulated entries across requests in the same process, so later callers saw earlier callers' data. I would fix it with a None default, add a regression test calling the function twice, and review the code for other mutable defaults and module-level caches. It is also worth treating as a data-exposure incident."
      },
      {
        "question": "When would you use keyword-only arguments?",
        "answer": "For flags and options where a bare `True` at the call site is unreadable, such as `send(msg, retry=True)`. They also let you add parameters later without breaking positional callers. The cost is slightly longer call sites."
      },
      {
        "question": "Does Python pass arguments by value or by reference?",
        "answer": "By object reference: the function gets a reference to the same object. Rebinding the parameter name does not change the caller's variable, but mutating a mutable argument does. So I document or avoid in-place mutation of arguments."
      }
    ],
    "relatedTopics": [
      "python-syntax-and-data-structures",
      "decorators-and-generators",
      "classes-and-object-oriented-programming",
      "exceptions-and-error-handling"
    ],
    "keywords": [
      "function",
      "scope",
      "LEGB",
      "closure",
      "args",
      "kwargs",
      "default argument",
      "nonlocal"
    ]
  },
  {
    "id": "classes-and-object-oriented-programming",
    "title": "Classes and object-oriented programming",
    "level": "beginner",
    "description": "Python: classes, dataclasses, inheritance versus composition, and the shared-state traps in class design.",
    "explanation": "A **class** bundles data (attributes) with the functions that act on it (methods); an **instance** is one object built from it. `__init__` sets up a new instance, and `self` is the instance the method runs on. The benefit is a single place that enforces rules about its own data, for example a cart that refuses negative quantities.\n\nPython gives you three levels of attribute. **Instance attributes** (`self.items`) belong to one object. **Class attributes** (declared in the class body) are shared by all instances. **Properties** (`@property`) look like attributes but run code, which lets you validate or compute a value without changing the callers. Special 'dunder' methods plug a class into the language: `__repr__` for debugging output, `__eq__` for equality, `__len__`, `__iter__` and more.\n\n**Dataclasses** (`@dataclass`) generate `__init__`, `__repr__` and `__eq__` from annotated fields, which removes boilerplate for records. **Inheritance** (`class Dog(Animal)`) models 'is a'; subclasses must call `super().__init__()` to run the parent setup. **Composition** (an object that holds other objects) models 'has a' and is usually the better default: it is easier to test and swap parts.\n\nPython favours **duck typing**: code cares what an object can do, not its type. If it has a `.read()` method it can be used like a file. There are no truly private attributes; a leading underscore (`_cache`) is a convention for 'internal'.\n\n**What actually goes wrong in production:**\n1. **Shared class attribute.** `items = []` in the class body is one list for every instance, so two baskets (or two customers) share data. Create mutable state in `__init__`.\n2. **Forgotten `super().__init__()`.** The subclass works until something touches an attribute the parent should have set, and you get `AttributeError` far from the cause.\n3. **Deep inheritance trees.** A change in a base class breaks five subclasses that nobody remembers. Prefer small classes composed together, and keep hierarchies one or two levels deep.",
    "analogy": "A class is a cookie cutter and each instance is a cookie. A class attribute is the one jar on the shelf everybody shares; an instance attribute is the plate each cookie sits on. Inheritance says 'a dog is an animal'; composition says 'a car has an engine'.",
    "examples": [
      {
        "title": "A dataclass cart with validation and a computed property",
        "language": "python",
        "code": "from dataclasses import dataclass, field\n\n@dataclass\nclass LineItem:\n    sku: str\n    price: float\n    qty: int = 1\n\n    @property\n    def subtotal(self):\n        return self.price * self.qty\n\n@dataclass\nclass Cart:\n    items: list = field(default_factory=list)\n\n    def add(self, item):\n        if item.qty <= 0:\n            raise ValueError(\"qty must be positive\")\n        self.items.append(item)\n\n    def total(self):\n        return sum(item.subtotal for item in self.items)\n\ncart = Cart()\ncart.add(LineItem(\"pen\", 2.5, 4))\ncart.add(LineItem(\"book\", 12.0))\nprint(cart.total(), cart.items[0])\nprint(LineItem(\"pen\", 2.5, 4) == cart.items[0])",
        "explanation": "LineItem is a plain record with a computed subtotal property. Cart owns its list through default_factory, validates input in add() and computes the total. Dataclass-generated __eq__ compares fields, so the last line prints True.",
        "walkthrough": [
          {
            "code": "@dataclass\nclass LineItem:",
            "explanation": "The decorator generates `__init__`, `__repr__` and `__eq__` from the annotated fields."
          },
          {
            "code": "qty: int = 1",
            "explanation": "A field with a default. Fields without defaults must come first."
          },
          {
            "code": "@property\ndef subtotal(self):",
            "explanation": "Callers write `item.subtotal` with no parentheses; the value is computed on access so it can never go stale."
          },
          {
            "code": "items: list = field(default_factory=list)",
            "explanation": "Creates a fresh list per Cart. A bare `= []` here would raise ValueError because it would be shared."
          },
          {
            "code": "raise ValueError(\"qty must be positive\")",
            "explanation": "The class guards its own rules at the point where data enters it, so bad data cannot be stored."
          }
        ]
      },
      {
        "title": "Failure case: shared class state and a missing super() call",
        "language": "python",
        "code": "class Basket:\n    items = []\n\n    def add(self, item):\n        self.items.append(item)\n\nfirst, second = Basket(), Basket()\nfirst.add(\"pen\")\nprint(second.items)\n\nclass FixedBasket:\n    def __init__(self):\n        self.items = []\n\n    def add(self, item):\n        self.items.append(item)\n\nfirst, second = FixedBasket(), FixedBasket()\nfirst.add(\"pen\")\nprint(second.items)\n\nclass Animal:\n    def __init__(self, name):\n        self.name = name\n\nclass Dog(Animal):\n    def __init__(self, name, tricks):\n        self.tricks = tricks\n\ntry:\n    print(Dog(\"rex\", 2).name)\nexcept AttributeError as error:\n    print(\"error:\", error)\n\nclass GoodDog(Animal):\n    def __init__(self, name, tricks):\n        super().__init__(name)\n        self.tricks = tricks\n\nprint(GoodDog(\"rex\", 2).name)",
        "explanation": "The first Basket shares one list across instances, so second sees the pen added to first. FixedBasket creates state in __init__. Dog forgets super().__init__ and fails with AttributeError; GoodDog calls it."
      }
    ],
    "howItWorks": "Calling `Basket()` creates an object, then runs `__init__`. Attribute lookup on an instance checks the instance first, then its class, then parent classes in the **method resolution order** (MRO, visible as `Class.__mro__`). That is why a class attribute is visible through every instance, and why `self.items.append(x)` mutates the shared class list instead of creating an instance one.\n\n`super()` finds the next class in the MRO, which also makes multiple inheritance work predictably. Methods are just functions stored on the class; accessing them through an instance binds `self` automatically.",
    "whyItExists": "Programs grow beyond what loose functions and dicts can keep consistent. Classes put data and the rules for it in one place, so integration code can pass around a Cart or a Client instead of ten loose variables. The trade-off is indirection: more structure means more code to read.",
    "whenToUse": "Use a class when data and behaviour belong together, when several functions pass the same group of variables around, or when you need to hold state such as a client with credentials and a session. Use a dataclass for records.",
    "whenNotToUse": "Do not wrap a single function in a class or build hierarchies 'for later'; a function or a dict is simpler. If a class has only data, use a dataclass or pydantic model; if it has only one method, it is usually a function. Prefer composition over inheritance when behaviour differs by configuration rather than by true 'is a' relationships.",
    "commonMistakes": [
      "Declaring mutable state (`items = []`) in the class body instead of `__init__`.",
      "Overriding `__init__` in a subclass without calling `super().__init__(...)`.",
      "Building inheritance hierarchies where composition or a simple function would do.",
      "Defining `__eq__` without `__hash__` and then using instances as dict keys (equality-defined classes become unhashable).",
      "Skipping `__repr__`, so logs show `<Client object at 0x7f...>` instead of useful state."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify each as instance attribute, class attribute or property in a small `Account` class you sketch: balance, interest_rate shared by all accounts, `is_overdrawn`. Draw which object each lives on."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement `Stack` with push, pop (raising a clear error when empty), `__len__` and `__repr__`. Then rewrite it with composition around a list and note what you hide."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a `CrmClient` class wrapping a fake HTTP function with `get_customer(id)`, a base URL and a retry count. Inject the fake function so you can test without a network."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: reproduce the shared class list, the missing super() call, and the `__eq__` without `__hash__` problem. Write a test for each, fix them, and note the symptom a customer would see."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page design note choosing inheritance, composition or a dataclass for three realistic features (a payment provider adapter, a config object, a report with several formats), with reasoning for each."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between a class attribute and an instance attribute?",
        "answer": "A class attribute lives on the class and is shared by every instance; an instance attribute lives on one object, set via `self`. Reading checks the instance first and then the class. Mutable class attributes are a classic source of cross-instance bugs."
      },
      {
        "question": "What does a dataclass give you and when would you not use one?",
        "answer": "It generates `__init__`, `__repr__` and `__eq__` from annotated fields, with options like `frozen` and `order`. I use it for records. For objects with significant behaviour, custom construction or external input needing validation, a normal class or a pydantic model fits better."
      },
      {
        "question": "Composition or inheritance?",
        "answer": "I default to composition: an object holds collaborators, which is easy to replace in tests. Inheritance is right for a genuine 'is a' relationship with a stable base class."
      },
      {
        "question": "What is duck typing and what is the trade-off?",
        "answer": "Code uses any object that has the needed methods, regardless of its class, which keeps things flexible and easy to fake. The trade-off is that errors appear at runtime and contracts are implicit; Protocols and type hints make the contract explicit and checkable by tools."
      },
      {
        "question": "A subclass raises AttributeError for a field the parent sets. What do you check?",
        "answer": "First whether the subclass overrides `__init__` without calling `super().__init__()`. Then I check the MRO and whether a property or class attribute shadows the name. The fix is to call super and add a test constructing the subclass."
      },
      {
        "question": "You are wrapping a third-party billing API for a customer. How do you structure it?",
        "answer": "A small client class holding configuration and a session, exposing a few domain methods and translating vendor errors into my own exceptions. Business code depends on that class, not the vendor's response shapes, so I can swap or fake it. I keep it thin rather than building a framework."
      }
    ],
    "relatedTopics": [
      "python-syntax-and-data-structures",
      "type-hints-and-pydantic",
      "exceptions-and-error-handling",
      "testing-with-pytest"
    ],
    "keywords": [
      "class",
      "dataclass",
      "inheritance",
      "composition",
      "property",
      "super",
      "dunder",
      "MRO"
    ]
  },
  {
    "id": "decorators-and-generators",
    "title": "Decorators and generators",
    "level": "beginner",
    "description": "Python: decorators that wrap functions with shared behaviour, and generators that produce data lazily.",
    "explanation": "A **decorator** is a function that takes a function and returns a replacement, usually one that does extra work around the original. The line `@timed` above `def total():` is shorthand for `total = timed(total)`. Typical uses are logging, timing, retries, caching, authorisation checks and registering handlers, where the same cross-cutting behaviour is wanted on many functions.\n\nAlways build the wrapper with `functools.wraps(func)`. Without it, the wrapped function loses its `__name__` and docstring, which breaks logs, debuggers, and frameworks that look functions up by name. A decorator with arguments (`@retry(times=3)`) is one more layer: a function that takes the arguments and returns the real decorator.\n\nA **generator** is a function that uses `yield`. Calling it does not run the body; it returns an iterator that runs until the next `yield`, hands out a value, then pauses with all local state intact. **Lazy** means values are produced on demand, so a generator can process a 10 GB log file or an endless stream in constant memory. A generator expression `(n * n for n in range(10))` is the compact form.\n\nThe trade-offs: a generator is **single-pass**. Once exhausted, iterating again yields nothing and no error. You cannot use `len()` or index it. Exceptions inside it appear when the consumer asks for the next item, not when the generator is created. Pick a list when you need to reuse or index the data, and a generator when data is large or streamed.\n\n**What actually goes wrong in production:**\n1. **Retry decorator hides or amplifies failure.** Catching every exception retries on bugs and bad input; no cap or sleep hammers a struggling service. Retry only specific transient errors, cap attempts, back off, and re-raise at the end.\n2. **Exhausted generator reuse.** The second pass over a generator returns empty results, so a report silently comes out blank. Materialise with `list()` if you need two passes.\n3. **Decorating a generator function with a timer or lock.** The wrapper measures only the creation of the generator, not the work, because the body runs later. Wrap the consumption instead.",
    "analogy": "A decorator is gift wrapping: the present inside is unchanged, but everything that goes through the wrapping gets the same label and handling. A generator is a vending machine that gives one item per press instead of dumping the whole warehouse on your desk.",
    "examples": [
      {
        "title": "A timing decorator with functools.wraps, plus a batching generator",
        "language": "python",
        "code": "import functools\nimport time\n\ndef timed(func):\n    @functools.wraps(func)\n    def wrapper(*args, **kwargs):\n        start = time.perf_counter()\n        try:\n            return func(*args, **kwargs)\n        finally:\n            elapsed = time.perf_counter() - start\n            print(f\"{func.__name__} took {elapsed:.4f}s\")\n    return wrapper\n\n@timed\ndef read_batches(rows, size):\n    \"\"\"Yield rows in batches.\"\"\"\n    for start in range(0, len(rows), size):\n        yield rows[start:start + size]\n\n@timed\ndef total(numbers):\n    return sum(numbers)\n\nprint(total(range(1000)))\nprint(read_batches.__name__, read_batches.__doc__)\nprint(list(read_batches([1, 2, 3, 4, 5], 2)))",
        "explanation": "timed wraps any function, runs it, and prints the elapsed time in a finally block so failures are timed too. wraps keeps the name and docstring. Notice that the timer on read_batches reports about zero and prints before the batches: the generator body has not run yet, which is the pitfall in explanation point 3.",
        "walkthrough": [
          {
            "code": "def timed(func):",
            "explanation": "The decorator receives the original function and must return a replacement."
          },
          {
            "code": "@functools.wraps(func)",
            "explanation": "Copies `__name__` and `__doc__` onto the wrapper so logs and tools still see the real function."
          },
          {
            "code": "def wrapper(*args, **kwargs):",
            "explanation": "Accepts anything and passes it through, so the decorator works on any signature."
          },
          {
            "code": "finally:",
            "explanation": "The timing line runs whether the function returns or raises."
          },
          {
            "code": "yield rows[start:start + size]",
            "explanation": "Each loop pass hands out one batch and pauses; memory holds only one batch at a time."
          }
        ]
      },
      {
        "title": "Failure case: retries, giving up, and a spent generator",
        "language": "python",
        "code": "import functools\n\ndef retry(times):\n    def decorator(func):\n        @functools.wraps(func)\n        def wrapper(*args, **kwargs):\n            for attempt in range(1, times + 1):\n                try:\n                    return func(*args, **kwargs)\n                except ConnectionError as error:\n                    print(f\"attempt {attempt} failed: {error}\")\n                    if attempt == times:\n                        raise\n        return wrapper\n    return decorator\n\ncalls = {\"n\": 0}\n\n@retry(times=3)\ndef flaky():\n    calls[\"n\"] += 1\n    if calls[\"n\"] < 3:\n        raise ConnectionError(\"reset\")\n    return \"ok\"\n\nprint(flaky())\n\n@retry(times=2)\ndef down():\n    raise ConnectionError(\"down\")\n\ntry:\n    down()\nexcept ConnectionError:\n    print(\"gave up\")\n\nsquares = (n * n for n in range(4))\nprint(list(squares), list(squares))",
        "explanation": "retry(times) is a decorator factory. It retries only ConnectionError, logs each attempt, and re-raises on the last one so the caller still learns about the failure. The final line shows that the second list(squares) is empty because the generator was already consumed."
      }
    ],
    "howItWorks": "Decoration happens once, at definition time: Python calls `decorator(func)` and binds the returned wrapper to the name. Every later call goes through the wrapper, which closes over `func`.\n\nA generator function returns a generator object implementing the iterator protocol. Each `next()` resumes the frame after the last `yield`; when the function returns, it raises `StopIteration`, which `for` loops handle silently. Generators chain into pipelines where each stage pulls from the previous one, so memory stays flat.",
    "whyItExists": "Cross-cutting behaviour such as logging, retries and auth would otherwise be copied into dozens of functions and drift apart. Decorators keep it in one tested place. Generators exist so programs can handle data bigger than memory and write streaming code that reads like a simple loop.",
    "whenToUse": "Use a decorator for behaviour shared by many functions that should not change their logic: timing, retries on transient network errors, caching, permission checks. Use generators for large files, paginated APIs and pipelines where you process one item at a time and may stop early.",
    "whenNotToUse": "Do not use a decorator when behaviour is specific to one function; a plain call or a context manager is clearer, and stacks of decorators make stack traces and control flow hard to follow. Do not use a generator when you need random access, the length, or multiple passes; a list is simpler.",
    "commonMistakes": [
      "Forgetting `functools.wraps`, so every decorated function is named `wrapper` in logs and tracebacks.",
      "Writing `@retry` when the decorator needs arguments, instead of `@retry(times=3)`, which wraps the function in the wrong layer.",
      "Retrying on bare `except Exception`, which repeats on programming errors and bad input and can duplicate side effects.",
      "Iterating a generator twice and treating the empty second pass as 'no data'.",
      "Wrapping a generator function in a timer or lock and measuring only its creation."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Rewrite `@timed def f(): ...` without the @ syntax, and explain in two sentences what Python does at definition time and at call time. Then name what is lost if you omit `wraps`."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement `read_lines(path)` as a generator that strips newlines, and `grep(lines, word)` as another generator. Chain them and show that only matching lines are held in memory."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a `@log_call` decorator for an integration script that logs function name, argument names (not values, to avoid leaking secrets) and duration, and re-raises exceptions unchanged."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: make the retry decorator retry a ValueError, remove `raise` on the last attempt, add a generator reuse bug, and time a generator function. Write a test for each and show the symptom."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record on retries for a customer integration: which errors are retried, attempt cap, backoff, idempotency requirements, what is logged, and when a human is alerted."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does `@decorator` actually do?",
        "answer": "It is shorthand for `func = decorator(func)`, executed once when the function is defined. The returned wrapper replaces the original name, so later calls go through it. With arguments, `@d(x)` first calls `d(x)` to get the real decorator."
      },
      {
        "question": "Why use functools.wraps?",
        "answer": "It copies the original name, docstring and other metadata to the wrapper. Without it, tracebacks, logs, help text and framework registries show `wrapper`, and tools that look up functions by name break."
      },
      {
        "question": "What is the difference between a list and a generator for processing a big file?",
        "answer": "A list holds everything in memory; a generator produces one item at a time and uses roughly constant memory. The generator can be consumed only once and has no length or indexing. I stream with a generator when data is large and a single pass is enough."
      },
      {
        "question": "Design a retry decorator for calls to a customer's flaky API. What do you decide?",
        "answer": "Retry only transient errors (timeouts, connection resets, 429 and 5xx), cap the attempts, add exponential backoff with jitter, and re-raise the final error. I only retry idempotent operations or pass an idempotency key."
      },
      {
        "question": "A report built from a generator comes back empty on the second run in the same process. Why?",
        "answer": "The generator was already exhausted by the first pass, and iterating it again yields nothing without raising. I would materialise with `list()` if two passes are needed, or recreate the generator by calling the function again."
      },
      {
        "question": "When is a decorator the wrong tool?",
        "answer": "When the behaviour belongs to one call site, depends heavily on the function's internals, or needs to wrap only part of the body. A context manager or explicit helper call is easier to read and debug then."
      }
    ],
    "relatedTopics": [
      "functions-and-scope",
      "iterators-and-context-managers",
      "exceptions-and-error-handling",
      "asyncio-and-await"
    ],
    "keywords": [
      "decorator",
      "generator",
      "yield",
      "functools.wraps",
      "lazy evaluation",
      "closure",
      "retry",
      "iterator"
    ]
  },
  {
    "id": "iterators-and-context-managers",
    "title": "Iterators and context managers",
    "level": "beginner",
    "description": "Python: how for loops really work and how `with` guarantees cleanup, so data pipelines stream and resources never leak.",
    "explanation": "An **iterable** is anything you can loop over (list, file, dict, generator). An **iterator** is the object that does the walking: it hands out one item per `next()` call, remembers where it is, and raises `StopIteration` when done. A `for` loop is just: call `iter()` on the iterable, then call `next()` until `StopIteration`. The key property is **laziness**: an iterator produces items on demand, so you can process a 40 GB export or a paginated API one record at a time without loading it all.\n\nA **context manager** pairs setup with guaranteed cleanup around a `with` block. `with open(path) as file:` closes the file when the block ends, whether it ends normally, with `return`, or with an exception. You write one either as a class with `__enter__` and `__exit__`, or, usually, as a generator function decorated with `@contextlib.contextmanager` where the code before `yield` is setup and the code after it is cleanup (put it in `finally`). `__exit__` also sees the exception, if any, and decides whether to swallow it.\n\nThe senior-level rules: iterators are **single-use** (once exhausted they stay empty, they do not restart); a **generator** function is the easy way to write an iterator; use `with` for every file, lock, DB connection, HTTP session, temp directory or temporary state change.\n\n**What actually goes wrong in production**\n\n- **Silent empty second pass.** You pass a generator to a function that loops over it twice (once to count, once to process). The second loop sees nothing and the job reports success on zero rows. Fix: materialise with `list()` when you truly need two passes, or restructure to one pass.\n- **Leaked connections.** A script opens a DB connection or file per customer file without `with`. After a few thousand it hits the OS file-descriptor limit and dies mid-run. Fix: `with` everywhere, and test with a failing body.\n- **Half-applied changes.** A context manager that commits in `finally` commits even after an error, writing bad data. Fix: commit in the success path (`else`) and roll back in `except`, then re-raise.",
    "analogy": "An iterator is a dispenser that gives one sweet per press and cannot be refilled; a context manager is a hotel room that is always cleaned and locked after you leave, even if you leave in a hurry.",
    "examples": [
      {
        "title": "The for loop by hand, and the single-use trap",
        "language": "python",
        "code": "numbers = [10, 20, 30]\niterator = iter(numbers)\nprint(next(iterator))\nprint(next(iterator))\nprint(next(iterator))\ntry:\n    next(iterator)\nexcept StopIteration:\n    print(\"exhausted\")\nprint(list(iterator))\n\ndef squares(limit):\n    for number in range(limit):\n        yield number * number\n\nstream = squares(4)\nprint(sum(stream))\nprint(sum(stream))",
        "explanation": "This runs as written. It shows exactly what a for loop does behind the scenes. The last two lines print 14 and then 0: a generator is an iterator, so the second sum finds it already used up.",
        "walkthrough": [
          {
            "code": "iterator = iter(numbers)",
            "explanation": "iter() asks the list for an iterator. The list itself is reusable; the iterator is a one-time cursor over it."
          },
          {
            "code": "print(next(iterator))",
            "explanation": "Each next() returns the following item and moves the cursor. Three calls consume 10, 20 and 30."
          },
          {
            "code": "except StopIteration:",
            "explanation": "When there is nothing left, next() raises StopIteration. A for loop catches this for you and simply ends."
          },
          {
            "code": "print(list(iterator))",
            "explanation": "An exhausted iterator stays empty, so this prints []. It does not restart."
          },
          {
            "code": "yield number * number",
            "explanation": "A function containing yield is a generator: calling it returns an iterator that computes values lazily, one per next()."
          },
          {
            "code": "print(sum(stream))",
            "explanation": "The first call prints 14 (0+1+4+9). The second prints 0, the silent-empty-pass bug from production."
          }
        ]
      },
      {
        "title": "Failure case: a transaction that rolls back on error",
        "language": "python",
        "code": "from contextlib import contextmanager\n\n@contextmanager\ndef transaction(rows):\n    staged = []\n    try:\n        yield staged\n    except Exception:\n        print(\"rolled back\")\n        raise\n    else:\n        rows.extend(staged)\n        print(\"committed\")\n\ndb = []\nwith transaction(db) as tx:\n    tx.append(\"a\")\ntry:\n    with transaction(db) as tx:\n        tx.append(\"b\")\n        raise ValueError(\"bad row\")\nexcept ValueError as error:\n    print(\"caught:\", error)\nprint(db)",
        "explanation": "A simulation with a list standing in for a database. The first block commits. In the second, the error triggers the rollback, then raise re-throws it so the caller still learns the load failed. Final rows: ['a'] only."
      }
    ],
    "howItWorks": "**Iteration protocol.** `iter(x)` calls `x.__iter__()`, which returns an iterator. An iterator has `__next__()` and its own `__iter__()` that returns itself. `for item in x:` is shorthand for a loop that calls `__next__()` and stops on `StopIteration`. Generators, `map`, `zip`, `enumerate`, file objects and `csv.reader` are all iterators.\n\n**Context manager protocol.** `with A() as a:` calls `A().__enter__()` (its return value is bound to `a`), runs the body, then calls `__exit__(exc_type, exc, traceback)` no matter how the body ended. If `__exit__` returns a true value the exception is suppressed; otherwise it propagates. With `@contextmanager`, the generator is resumed after the body; an exception is thrown into it at the `yield`, so `try`/`finally` around the `yield` works as expected.",
    "whyItExists": "Iterators give every collection and data source one loop interface and let you stream data larger than memory. Context managers exist because manual try/finally cleanup is easy to forget or get subtly wrong, and leaked files, locks and connections cause outages that only appear under load.",
    "whenToUse": "Use generators and iterators when processing large or unbounded data (files, paginated APIs, DB cursors) so memory stays flat. Use `with` for every resource that must be released or restored, and write your own context manager for repeated setup/teardown such as temporary config, timing, or transactions.",
    "whenNotToUse": "Do not stream when you need random access, length, or several passes: a list is simpler and fine for small data. Do not write a class-based iterator or context manager when a generator function or `@contextmanager` does the job in a few lines.",
    "commonMistakes": [
      "Looping over a generator twice and trusting the empty second pass, which silently processes zero records.",
      "Calling open() without with, relying on garbage collection to close the file, which is not guaranteed to happen promptly on every Python implementation.",
      "Writing a @contextmanager without try/finally around the yield, so cleanup is skipped when the body raises.",
      "Committing in a finally block, which commits partial or bad work after an error.",
      "Catching Exception inside the context manager and not re-raising, which hides failures from the caller."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain in your own words the difference between an iterable and an iterator, and say which of these are single-use: list, range, generator, open file, dict.keys()."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a generator read_batches(path, size) that yields lists of size lines from a text file without loading it all, and a context manager working_directory(path) that chdir's and always restores the original directory."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a customer-export loader that streams a large CSV through generators (parse, validate, batch) and loads each batch inside a transaction context manager."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: raise an error in the middle of the 3rd batch, kill the process mid-run, pass a generator to a function that iterates twice, and open 5,000 files without with. Record what each does to your data and what guards (idempotent reload, with, tests) prevent it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page 'resource handling' guideline for your team: when to use generators vs lists, the commit/rollback pattern, a checklist for reviewing code that opens resources, and the three bugs above with a fix for each."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does a for loop do under the hood?",
        "answer": "It calls iter() on the object to get an iterator, then repeatedly calls next() and runs the body for each value until StopIteration is raised. That is why anything with __iter__ works in a for loop, including files and generators."
      },
      {
        "question": "What is the difference between an iterable and an iterator?",
        "answer": "An iterable can produce an iterator (a list can, many times). An iterator holds the position and produces items one by one, and is exhausted after one pass. Mixing them up causes the 'second loop is empty' bug."
      },
      {
        "question": "A nightly job occasionally dies with 'too many open files'. How do you investigate?",
        "answer": "Look for resources opened without with, especially in error paths or loops. Check the open descriptor count over time (for example with lsof) to confirm it climbs, then wrap every open in with or ExitStack and add a test where the body raises."
      },
      {
        "question": "Why prefer a generator over building a list in a data pipeline?",
        "answer": "A generator uses constant memory and starts producing results immediately, so a huge export can be processed record by record. The trade-off is a single pass with no len() or indexing."
      },
      {
        "question": "How should a context manager treat exceptions from the body?",
        "answer": "Clean up, then let the exception propagate unless you can actually handle it. Swallowing exceptions in __exit__ or a bare except hides real failures. For transactions: commit on success, roll back on error, and re-raise."
      },
      {
        "question": "How would you manage a variable number of files that must all be closed?",
        "answer": "Use contextlib.ExitStack: enter each file with stack.enter_context(open(...)) inside one with block, and all of them close in reverse order when the block exits, even if opening one of them fails halfway."
      }
    ],
    "relatedTopics": [
      "decorators-and-generators",
      "exceptions-and-error-handling",
      "functions-and-scope",
      "testing-with-pytest"
    ],
    "keywords": [
      "iterator",
      "iterable",
      "generator",
      "with statement",
      "context manager",
      "contextlib",
      "StopIteration",
      "ExitStack"
    ]
  },
  {
    "id": "exceptions-and-error-handling",
    "title": "Exceptions and error handling",
    "level": "beginner",
    "description": "Python: raising, catching and designing errors so failures are clear, recoverable when they should be, and never hidden.",
    "explanation": "An **exception** is Python's mechanism for signalling that an operation could not do its job. Raising one unwinds the call stack until some `except` clause matches; if none does, the program stops with a traceback. The statement has four parts: `try` (risky code), `except SomeError` (handle that type), `else` (runs only if nothing was raised) and `finally` (always runs, for cleanup). Keep the `try` body as small as possible, so an `except` cannot accidentally catch an error from unrelated lines.\n\nDesign rule: **catch only what you can handle, at the level that can handle it.** A low-level function usually cannot decide what a failed request means, so it lets the error rise; a boundary (an API handler, a job runner, a retry wrapper) catches it and decides: retry, report to the user, or fail the job. Catching `Exception` is acceptable only at that outermost boundary, and then you must log it with the traceback and fail visibly.\n\nDefine your own exceptions for your domain (`class ConfigError(Exception)`) so callers can react precisely. Use `raise NewError(...) from original` to translate a low-level error into a meaningful one while keeping the cause chained in the traceback.\n\nIn integration work the most important split is **transient vs permanent** errors. A timeout, a 503 or a connection reset is transient: retrying with backoff may work. A 400, a validation failure or a missing permission is permanent: retrying only burns time and hammers the customer's system.\n\n**What actually goes wrong in production**\n\n- **Swallowed errors.** `except Exception: pass` around a sync job means the customer's data silently stops updating for days. Fix: log and re-raise or fail loudly, and alert on job failure.\n- **Retry storms.** A retry loop without a cap or backoff turns a short outage at the customer's API into a self-inflicted overload, or retries a permanent 400 forever. Fix: bounded attempts, exponential backoff with jitter, retry only transient errors.\n- **Lost cause.** Re-raising a new error without `from` hides the original traceback, so on-call sees 'sync failed' with no clue why. Fix: always chain.",
    "analogy": "Exceptions are fire alarms: they interrupt everything and travel up the building until someone responsible handles them. Swallowing one is taking out the batteries.",
    "examples": [
      {
        "title": "try / except / else / finally with a custom, chained error",
        "language": "python",
        "code": "class ConfigError(Exception):\n    pass\n\ndef read_port(raw):\n    try:\n        port = int(raw)\n    except ValueError as error:\n        raise ConfigError(f\"port must be a number, got {raw!r}\") from error\n    else:\n        return port\n    finally:\n        print(\"checked\", raw)\n\nprint(read_port(\"8080\"))\ntry:\n    read_port(\"http\")\nexcept ConfigError as error:\n    print(\"error:\", error)\n    print(\"cause:\", repr(error.__cause__))",
        "explanation": "This runs as written. finally prints for both calls. The ConfigError message is for humans, and __cause__ keeps the original ValueError attached for debugging.",
        "walkthrough": [
          {
            "code": "class ConfigError(Exception):",
            "explanation": "A domain-specific error lets callers catch exactly this problem without catching unrelated ones."
          },
          {
            "code": "port = int(raw)",
            "explanation": "Only the risky line is inside try, so an except cannot hide bugs elsewhere."
          },
          {
            "code": "except ValueError as error:",
            "explanation": "Catch the narrowest error int() can raise, not Exception."
          },
          {
            "code": "raise ConfigError(...) from error",
            "explanation": "Translate to a clear message and keep the cause chained for the traceback."
          },
          {
            "code": "else: return port",
            "explanation": "else runs only when no exception occurred, keeping the success path out of the try block."
          },
          {
            "code": "finally: print(\"checked\", raw)",
            "explanation": "finally always runs, on success, on error and even on return. Use it for cleanup, not logic."
          }
        ]
      },
      {
        "title": "Failure case: retry only transient errors, with a cap",
        "language": "python",
        "code": "import time\nclass TransientError(Exception): pass\nclass PermanentError(Exception): pass\n\ndef call_with_retry(operation, attempts=3, delay=0.01):\n    for attempt in range(1, attempts + 1):\n        try:\n            return operation()\n        except TransientError as error:\n            if attempt == attempts:\n                raise\n            print(f\"attempt {attempt} failed: {error}; retrying\")\n            time.sleep(delay * 2 ** attempt)\n\ncalls = {\"n\": 0}\ndef flaky():\n    calls[\"n\"] += 1\n    if calls[\"n\"] < 3:\n        raise TransientError(\"503\")\n    return \"ok\"\n\ndef fail(error):\n    raise error\n\nprint(call_with_retry(flaky))\nfor error in (PermanentError(\"400 bad request\"), TransientError(\"timeout\")):\n    try:\n        call_with_retry(lambda: fail(error))\n    except (PermanentError, TransientError) as caught:\n        print(type(caught).__name__, caught)",
        "explanation": "A simulation, no network. The flaky call succeeds on the third try. The permanent error is not retried at all (it propagates immediately). The always-down call stops after 3 attempts and re-raises, so the caller still sees the failure."
      }
    ],
    "howItWorks": "When code raises, Python builds a traceback and looks for a matching `except` in the current frame, then in each calling frame outward. `finally` blocks and `with` exits run as the stack unwinds. `except` clauses are checked top to bottom, so put specific types before general ones. Exceptions form a class hierarchy: `except OSError` also catches `FileNotFoundError`, and your own subclasses of a base error can be caught together.\n\n`raise` with no argument inside `except` re-raises the active exception unchanged. `raise X from Y` sets `X.__cause__ = Y`; raising inside an `except` without `from` still records the original as `__context__`.",
    "whyItExists": "Without exceptions every call would need its return value checked for failure, and forgotten checks silently continue with bad state. Exceptions make failure the default path that cannot be ignored by accident, and they carry a traceback to locate it.",
    "whenToUse": "Use exceptions for conditions where the function cannot fulfil its contract (invalid input, missing file, failed request). Define a small hierarchy of your own errors at integration boundaries, and use them to separate retryable from non-retryable failures.",
    "whenNotToUse": "Do not use exceptions for ordinary control flow you expect often, such as checking if a key exists (use dict.get or in). Do not catch exceptions you cannot meaningfully handle just to log and continue; let them propagate to the boundary instead.",
    "commonMistakes": [
      "Writing except Exception: pass, which hides outages and makes failures invisible.",
      "Using a bare except:, which also catches KeyboardInterrupt and SystemExit so the process cannot be stopped cleanly.",
      "Putting many lines in one try block, so an except catches an error from code you did not intend to guard.",
      "Raising a new exception inside except without from, losing the original cause.",
      "Retrying every error type, including 400 and 401, which can never succeed and may lock accounts or trigger rate limits."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify these as transient or permanent and say whether to retry: connection reset, HTTP 503, HTTP 404, HTTP 429, invalid JSON body, expired API token."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a domain error hierarchy (IntegrationError with RetryableError and FatalError children) and a retry decorator or function with attempts, exponential backoff and jitter."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a script that syncs records from a customer's API to a local file. It must retry transient failures, skip and log bad records with a reason, and exit non-zero with a summary if any records failed."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: make the fake API return timeouts forever, a 400 on one record, a 429 with a Retry-After, and an error raised inside finally. Verify there is no infinite loop, no silent success and that the original traceback survives."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page error-handling runbook for an integration: the error taxonomy, which errors retry and how many times, what gets logged (and what must never be logged), and who is alerted for which failure."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What are else and finally for in a try statement?",
        "answer": "else runs only if the try body raised nothing, which keeps the success path out of the guarded block. finally always runs, even on return or an uncaught error, so it is for cleanup. If you need cleanup of a resource, a with statement is usually cleaner."
      },
      {
        "question": "Why is except Exception: pass dangerous?",
        "answer": "It turns every failure, including bugs, into a silent no-op, so data stops flowing and nobody knows. You catch only what you can handle, and at the boundary you log with traceback and fail visibly or alert."
      },
      {
        "question": "How do you decide whether to retry a failed call?",
        "answer": "Retry only if the failure is plausibly temporary (timeouts, connection errors, 502/503, often 429 after waiting) and the operation is safe to repeat, meaning idempotent or protected by an idempotency key. Cap attempts, back off with jitter, and surface the error after the last attempt."
      },
      {
        "question": "What does raise ... from ... do and why use it?",
        "answer": "It sets the new exception's __cause__ so the traceback shows both. You use it to translate a low-level error into a domain error while keeping the root cause visible to whoever debugs it at 2am."
      },
      {
        "question": "A customer says our sync 'randomly misses records'. The code has try/except around the loop body. What do you check?",
        "answer": "I would look at the except clause first: if it logs nothing or continues silently, records are being dropped on errors. I would add structured logging with the record id and reason, count failures, make the job exit non-zero when any fail, and add a replay path for the failed records."
      },
      {
        "question": "How does exception handling differ when the failure is in someone else's system?",
        "answer": "You have less control, so you assume failures happen: classify errors, set timeouts on every call, retry with limits, and make the operation idempotent. You also report clearly to the customer, because 'their API returned 503 for 20 minutes' is a different conversation than 'our code crashed'."
      }
    ],
    "relatedTopics": [
      "iterators-and-context-managers",
      "type-hints-and-pydantic",
      "testing-with-pytest",
      "profiling-and-debugging"
    ],
    "keywords": [
      "exception",
      "try except",
      "finally",
      "raise from",
      "custom exception",
      "retry",
      "transient error",
      "traceback"
    ]
  },
  {
    "id": "type-hints-and-pydantic",
    "title": "Type hints and Pydantic",
    "level": "beginner",
    "description": "Python: annotating types for clarity and validating untrusted data (API payloads, LLM output) at the boundary with Pydantic.",
    "explanation": "**Type hints** are annotations like `def total(prices: list[float]) -> float`. Python **does not enforce them at runtime**: calling `total` with a string runs the function anyway. Their value is elsewhere: editors give better autocomplete, and a static checker such as mypy or pyright reads them to find bugs before the code runs (a `None` passed where a string is needed, a misspelled attribute, a wrong return type).\n\nThe gap is data that **arrives at runtime from outside**: a webhook body, a CSV row, a config file, or JSON from an LLM. A static checker cannot know what the network will send. That is where **Pydantic** comes in. You declare a model as a class with typed fields (`class Ticket(BaseModel): title: str; priority: int`) and Pydantic **validates and converts** incoming data against it, raising a `ValidationError` that lists every bad field. In Pydantic v2 you commonly use `Ticket.model_validate(dict)` or `model_validate_json(text)`.\n\nKey judgment: validate **at the boundary, once**, then pass trusted typed objects inside. Be strict about what you accept from untrusted sources, and decide deliberately between **lax mode** (Pydantic converts `\"5\"` to `5` by default) and **strict mode** (rejects it).\n\n**What actually goes wrong in production**\n\n- **Hints trusted as guarantees.** A function is annotated `int` but receives a string from JSON; it works until arithmetic fails deep inside, far from the cause. Fix: validate at the entry point, not just annotate.\n- **LLM output that almost matches.** A model returns `\"priority\": \"high\"` or wraps JSON in prose. Unvalidated, it corrupts downstream records. Fix: parse with a model, on `ValidationError` retry once with the error message or route to a human, never write the raw output.\n- **Surprising coercion.** In lax mode `True` can pass as `1`, or an ID `\"007\"` becomes `7` and loses its zeros. Fix: strict fields or `str` types for identifiers, and test with hostile samples.",
    "analogy": "Type hints are labels on boxes; Pydantic is a security guard at the door who opens each incoming box and checks the contents really match the label before it goes inside.",
    "examples": [
      {
        "title": "Hints are ignored at runtime; dataclasses do not validate either",
        "language": "python",
        "code": "from dataclasses import dataclass\n\ndef double(value: int) -> int:\n    return value * 2\n\nprint(double(4))\nprint(double(\"ab\"))\n\n@dataclass\nclass Invoice:\n    number: str\n    total: float\n    paid: bool = False\n\ninvoice = Invoice(\"A-1\", \"not a number\")\nprint(invoice)\nprint(Invoice.__annotations__)",
        "explanation": "This runs without errors, which is the point: double('ab') returns 'abab' and the Invoice accepts a string total. A checker like mypy would flag both lines before running, but nothing stops bad runtime data. That is the gap Pydantic fills.",
        "walkthrough": [
          {
            "code": "def double(value: int) -> int:",
            "explanation": "The annotations declare intent for readers and tools. Python stores them but never checks them."
          },
          {
            "code": "print(double(\"ab\"))",
            "explanation": "A string is multiplied by 2 instead of failing: prints abab. A static checker would catch this call."
          },
          {
            "code": "@dataclass",
            "explanation": "A dataclass generates __init__ and __repr__ from the annotated fields, saving boilerplate."
          },
          {
            "code": "Invoice(\"A-1\", \"not a number\")",
            "explanation": "No validation: a text total is stored. Dataclasses are for shape, not for checking untrusted data."
          },
          {
            "code": "Invoice.__annotations__",
            "explanation": "Annotations are just metadata you can read at runtime, which is what libraries like Pydantic build on."
          }
        ]
      },
      {
        "title": "Failure case: validating untrusted JSON at the boundary (stdlib stand-in for Pydantic)",
        "language": "python",
        "code": "import json\nfrom dataclasses import dataclass\nclass ValidationError(Exception): pass\n\n@dataclass\nclass Ticket:\n    title: str\n    priority: int\n\ndef parse_ticket(raw):\n    try:\n        data = json.loads(raw)\n    except json.JSONDecodeError as error:\n        raise ValidationError(\"not valid JSON: \" + error.msg) from error\n    data = data if isinstance(data, dict) else {}\n    problems = []\n    if not isinstance(data.get(\"title\"), str) or not data[\"title\"].strip():\n        problems.append(\"title must be a non-empty string\")\n    priority = data.get(\"priority\")\n    if isinstance(priority, bool) or not isinstance(priority, int) or not 1 <= priority <= 5:\n        problems.append(\"priority must be an integer 1-5\")\n    if problems:\n        raise ValidationError(\"; \".join(problems))\n    return Ticket(data[\"title\"].strip(), priority)\n\nfor sample in ['{\"title\": \"VPN down\", \"priority\": 2}', '{\"title\": \"\", \"priority\": \"high\"}', 'Sure! {\"title\": \"x\"}']:\n    try:\n        print(parse_ticket(sample))\n    except ValidationError as error:\n        print(\"rejected:\", error)",
        "explanation": "This hand-written validator stands in for a Pydantic model so the example needs no install. With Pydantic you would declare the fields (and constraints such as a 1-5 range) and get the same all-errors-at-once ValidationError. Note the bool check: in Python, True is an int, a classic gotcha."
      }
    ],
    "howItWorks": "**Static side:** a checker reads annotations and infers types through your code without running it. Generics (`list[str]`, `dict[str, int]`), unions (`int | None`), `TypedDict` for dict shapes and `Protocol` for duck typing all feed this analysis.\n\n**Runtime side (Pydantic):** at class creation Pydantic reads the annotations and builds a validator for each field. Validating an input walks the data, converts or rejects each value, applies constraints (min length, ranges), collects every error, and returns a typed object. Exact behaviour such as default coercions and method names differs between Pydantic v1 and v2, so check the version you depend on.",
    "diagram": "untrusted input (webhook / CSV / LLM text)\n        |\n        v\n  [ validate once: model_validate ]--bad--> reject / retry / review\n        |\n      good\n        v\n  typed object --> business logic (checked by mypy)",
    "whyItExists": "Dynamic typing makes Python quick to write but pushes type bugs to runtime and to production. Hints let tools catch many of them early, and validation libraries exist because external data is untrusted and needs checking whatever the annotations say.",
    "whenToUse": "Add hints to all function signatures in code you hand over, and run a type checker in CI. Use Pydantic (or an equivalent) wherever data enters from outside: API request bodies, webhook payloads, config, and structured output from an LLM.",
    "whenNotToUse": "Skip heavy validation models for throwaway scripts or for purely internal data already validated at the boundary; a plain dataclass or TypedDict is lighter. Do not expect annotations alone to protect you from bad input.",
    "commonMistakes": [
      "Assuming type hints are enforced at runtime and skipping input validation.",
      "Validating deep inside the code repeatedly instead of once at the entry point.",
      "Letting lax coercion rewrite identifiers (turning '007' into 7) or accepting booleans as integers.",
      "Silencing the type checker with Any or # type: ignore everywhere, which removes the benefit.",
      "Writing the raw LLM or webhook output to a database when validation fails instead of rejecting or retrying."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For five values of your choice, say what a static checker would flag, what Python raises at runtime, and what Pydantic would do."
      },
      {
        "difficulty": "Medium",
        "prompt": "Annotate a small module fully, run mypy or pyright on it and fix what it finds. Then write a Pydantic model for a support ticket with a constrained priority and a list of tags, and print the ValidationError for three bad inputs."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a webhook receiver (FastAPI or plain functions) that validates incoming order events with a model, returns a clear 422-style error list for bad ones, and passes only typed objects to the handler."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: feed the model booleans for ints, '007' for an id string, a missing field, extra fields, null, a huge string and JSON wrapped in prose. Decide strict vs lax per field and write tests that lock the decisions in."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record: where validation happens in your integration, lax vs strict policy, how LLM output failures are retried or escalated, and how the type checker runs in CI."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Does Python enforce type hints?",
        "answer": "No. They are metadata for editors, type checkers and libraries. A function annotated int accepts a string at runtime unless you or a library validate it."
      },
      {
        "question": "What does Pydantic add on top of type hints?",
        "answer": "Runtime validation and conversion of untrusted data according to the declared types, with a structured error listing every failing field. Static hints alone cannot check what arrives over the network."
      },
      {
        "question": "Where should validation happen in an integration?",
        "answer": "At the boundary where data enters: the webhook handler, the file loader, the LLM output parser. Validate once, convert to a typed object, and keep the interior trusting that type. Revalidating everywhere costs time and duplicates rules."
      },
      {
        "question": "An LLM sometimes returns JSON that does not fit our model. What do you do?",
        "answer": "Parse and validate, never trust raw text. On failure retry once, feeding the validation error back to the model, and if it still fails send the item to a review queue and log it."
      },
      {
        "question": "Lax or strict mode?",
        "answer": "For data from systems I control, lax coercion is convenient. For identifiers, money and anything from outside, I prefer strict (or string types) so '007' is not silently an int and true is not 1. The trade-off is more rejected input, so I decide per field and test it."
      },
      {
        "question": "How do you keep type hints useful in a long-lived customer codebase?",
        "answer": "Run mypy or pyright in CI and fail on new errors, avoid blanket Any and ignores, and use TypedDict or models for dict shapes."
      }
    ],
    "relatedTopics": [
      "exceptions-and-error-handling",
      "classes-and-object-oriented-programming",
      "testing-with-pytest",
      "iterators-and-context-managers"
    ],
    "keywords": [
      "type hints",
      "mypy",
      "pydantic",
      "validation",
      "dataclass",
      "TypedDict",
      "ValidationError",
      "structured output"
    ]
  },
  {
    "id": "asyncio-and-await",
    "title": "Asyncio and await",
    "level": "beginner",
    "description": "Python: running many waiting tasks on one thread with async and await, and keeping the event loop unblocked.",
    "explanation": "Most integration code spends its time **waiting**: for an API response, a database, a file. **Asyncio** lets one thread do other useful work during those waits. A function defined with `async def` is a **coroutine function**; calling it returns a coroutine object that does nothing until it is scheduled. Inside it, `await something` means 'pause me here until `something` finishes, and let other tasks run meanwhile'. The **event loop** is the scheduler that switches between paused and ready tasks; `asyncio.run(main())` starts it.\n\nThis is **cooperative** concurrency: a task only gives up control at an `await`. That has one huge consequence. If you call something blocking inside a coroutine (`time.sleep`, `requests.get`, a CPU-heavy loop), the entire loop freezes and every other task stalls. You need async-aware libraries (httpx's async client, aiohttp, async DB drivers), `await asyncio.sleep`, or `asyncio.to_thread(blocking_function)` to push unavoidable blocking work to a worker thread.\n\nThe main tools: `asyncio.gather(*coroutines)` runs several at once and returns results in order; `asyncio.create_task()` starts one in the background; `asyncio.Semaphore(n)` caps concurrency so you do not overwhelm the customer's API; `asyncio.timeout()` (Python 3.11+) or `asyncio.wait_for()` bounds waiting; `asyncio.TaskGroup` (3.11+) gives structured concurrency where a failure cancels siblings.\n\nAsyncio helps with **I/O-bound** work (many HTTP calls), not **CPU-bound** work, which needs processes.\n\n**What actually goes wrong in production**\n\n- **Blocked loop.** Someone adds `requests.get` or a big `json.loads` inside an async handler; latency of every request spikes and health checks time out. Fix: async libraries or `to_thread`, and measure loop lag.\n- **Unbounded fan-out.** `gather` over 10,000 URLs opens 10,000 connections at once, getting you rate-limited or banned by the customer's API. Fix: a semaphore or batches.\n- **Lost failures.** A task created with `create_task` and never awaited fails silently (you only see 'Task exception was never retrieved'), or one error in `gather` leaves the rest running. Fix: keep references and await them, use `return_exceptions=True` or a TaskGroup, and set timeouts everywhere.",
    "analogy": "One waiter serving many tables: while the kitchen cooks one order, they take another, and only freeze everyone's service if they stop to cook a dish themselves.",
    "examples": [
      {
        "title": "Run waits concurrently with gather",
        "language": "python",
        "code": "import asyncio\nimport time\n\nasync def fetch(name, delay):\n    await asyncio.sleep(delay)\n    return name + \" done\"\n\nasync def main():\n    start = time.perf_counter()\n    results = await asyncio.gather(fetch(\"a\", 0.3), fetch(\"b\", 0.3), fetch(\"c\", 0.3))\n    print(results)\n    print(\"elapsed\", round(time.perf_counter() - start, 1))\n\nasyncio.run(main())",
        "explanation": "This runs as written. Three 0.3 second waits finish in about 0.3 seconds total instead of 0.9, because the waits overlap. The sleeps stand in for network calls.",
        "walkthrough": [
          {
            "code": "async def fetch(name, delay):",
            "explanation": "Defines a coroutine function. Calling fetch(...) returns a coroutine object; nothing has run yet."
          },
          {
            "code": "await asyncio.sleep(delay)",
            "explanation": "Pauses this task and hands control back to the event loop so other tasks can run. A real call would be an async HTTP request."
          },
          {
            "code": "asyncio.gather(fetch(\"a\", 0.3), ...)",
            "explanation": "Schedules all three coroutines as tasks at the same time and waits for all of them."
          },
          {
            "code": "results = await ...",
            "explanation": "Results come back as a list in the same order as the inputs, regardless of finish order."
          },
          {
            "code": "asyncio.run(main())",
            "explanation": "Creates the event loop, runs main to completion and closes the loop. Call it once at the top level."
          }
        ]
      },
      {
        "title": "Failure case: concurrency limit, timeout and one bad call",
        "language": "python",
        "code": "import asyncio\n\nasync def fetch(name, delay, limiter):\n    async with limiter:\n        await asyncio.sleep(delay)\n        if name == \"bad\":\n            raise RuntimeError(\"upstream 500\")\n        return name\n\nasync def main():\n    limiter = asyncio.Semaphore(2)\n    jobs = [\n        fetch(\"a\", 0.05, limiter),\n        fetch(\"bad\", 0.01, limiter),\n        fetch(\"slow\", 5, limiter),\n    ]\n    guarded = [asyncio.wait_for(job, timeout=0.3) for job in jobs]\n    results = await asyncio.gather(*guarded, return_exceptions=True)\n    for result in results:\n        print(repr(result))\n\nasyncio.run(main())",
        "explanation": "A simulation, no network. The semaphore allows only 2 calls in flight. The bad call raises, the slow one times out after 0.3 seconds, and return_exceptions=True means the good result still comes back alongside both failures, so you can handle each one instead of losing everything to the first error. Expected output: 'a', RuntimeError('upstream 500'), TimeoutError()."
      }
    ],
    "howItWorks": "The event loop keeps a queue of ready tasks. It runs one until that task hits an `await` on something not yet ready, then parks it, registers interest in the underlying event (a socket becoming readable, a timer firing) and runs the next ready task. When the event fires, the parked task becomes ready again. Everything happens on a single thread, so there are no data races between awaits, but also no parallelism.\n\nA coroutine that is never awaited or scheduled never runs (Python warns 'coroutine was never awaited'). Cancellation works by raising `CancelledError` inside the task at its current await; let it propagate, and clean up in `finally`.",
    "diagram": "event loop (one thread)\n  task A: run -> await HTTP  (parked)\n  task B: run -> await DB    (parked)\n  task C: run -> await sleep (parked)\n  ... socket ready ...\n  task A: resume -> finish\n\ntime.sleep() / requests.get() inside a task = loop frozen",
    "whyItExists": "Threads cost memory and need locks, and a plain loop of blocking calls wastes nearly all its time idle. Asyncio gives high concurrency for I/O-heavy programs on one thread with explicit pause points, which makes shared-state reasoning simpler.",
    "whenToUse": "Use it for many concurrent network calls: fan-out to customer APIs, web servers such as FastAPI, scrapers, LLM calls in parallel, and anything with lots of idle waiting where a client library offers an async interface.",
    "whenNotToUse": "Do not use it for CPU-bound work (use multiprocessing or a worker) or for a small script making a handful of sequential calls, where plain synchronous code is simpler to read and debug.",
    "commonMistakes": [
      "Calling time.sleep, requests.get or heavy computation inside async def, which freezes the whole event loop.",
      "Forgetting await, so you get a coroutine object and a 'never awaited' warning instead of a result.",
      "Gathering thousands of calls with no semaphore and getting rate-limited by the customer's API.",
      "Creating background tasks and dropping the reference, so errors vanish and the task may be garbage collected.",
      "No timeouts, so one hung upstream call stalls a request or job forever.",
      "Calling asyncio.run() inside an already running loop, such as in a notebook or inside another coroutine."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain what happens, step by step, when three tasks each await a 1 second network call, and why the total is about 1 second."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write an async function that fetches 20 URLs with asyncio.gather using a fake async fetch (asyncio.sleep with random delays), limits concurrency to 5 with a Semaphore, and times the whole run versus a sequential version."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a bulk enrichment script that calls a customer's REST API for 500 record ids concurrently (use httpx.AsyncClient), with a concurrency cap, per-call timeout, retries on transient errors and a final report of failures."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: add a time.sleep(1) in a coroutine and measure loop lag, remove the semaphore against a rate-limited stub, drop a task reference, and hang one call without a timeout. Show each symptom and the fix."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page guide for your team: when async is worth it, the rules (no blocking calls, always timeouts, always a concurrency cap), how to run blocking code with to_thread, and how failures are collected and reported."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does await do?",
        "answer": "It suspends the current coroutine until the awaited operation completes and returns control to the event loop so other tasks can run. It only gives up control at that point, so concurrency is cooperative."
      },
      {
        "question": "Why does one time.sleep break an async server?",
        "answer": "Everything runs on one thread, and time.sleep blocks that thread without yielding, so no other task can progress until it returns. Use await asyncio.sleep, an async library, or asyncio.to_thread for unavoidable blocking work."
      },
      {
        "question": "Asyncio vs threads vs multiprocessing?",
        "answer": "Asyncio is best for many I/O-bound tasks with async libraries: low overhead, explicit switch points. Threads suit blocking libraries that have no async version, and the GIL limits CPU parallelism. For CPU-bound work you need processes (or native code that releases the GIL)."
      },
      {
        "question": "You must call a customer API 10,000 times. How?",
        "answer": "Use async HTTP with a semaphore sized to the customer's rate limit (or a token bucket), a timeout per call, retries with backoff for transient errors, and idempotent requests."
      },
      {
        "question": "How do you handle one failing task among many in gather?",
        "answer": "By default the first exception propagates while the others keep running, which can leave work half-done. With return_exceptions=True you get every result or exception and decide per item. TaskGroup is the alternative when a failure should cancel the rest."
      },
      {
        "question": "The service becomes slow under load but CPU is low. How do you investigate with asyncio?",
        "answer": "I would suspect a blocked event loop or missing concurrency limits. Enable asyncio debug mode to log slow callbacks, measure loop lag, look for sync calls in async paths, and check connection pool and upstream latency. Fixes are to_thread, async clients and timeouts."
      }
    ],
    "relatedTopics": [
      "concurrency-in-python",
      "exceptions-and-error-handling",
      "decorators-and-generators",
      "profiling-and-debugging"
    ],
    "keywords": [
      "asyncio",
      "async await",
      "event loop",
      "coroutine",
      "gather",
      "semaphore",
      "timeout",
      "to_thread"
    ]
  },
  {
    "id": "concurrency-in-python",
    "title": "Concurrency in Python",
    "level": "beginner",
    "description": "Python: choosing between threads, processes and asyncio, what the GIL really limits, and how concurrent code fails.",
    "explanation": "**Concurrency** means making progress on several jobs in overlapping time. Most programs are slow for one of two reasons, and the right tool depends on which. **I/O-bound** work spends its time waiting (network calls, disk, databases). **CPU-bound** work spends its time computing (parsing, image resizing, number crunching). Measure which one you have before choosing anything.\n\nPython gives you three tools:\n- **threading** (`ThreadPoolExecutor`): many threads in one process. Good for I/O waits; also the easiest way to wrap blocking libraries.\n- **asyncio**: one thread and an event loop switching between tasks at each `await`. Cheap for thousands of waiting connections, but every library must be async-aware.\n- **multiprocessing** (`ProcessPoolExecutor`): separate processes, each with its own interpreter. Uses several cores for CPU-bound code.\n\nThe **GIL** (Global Interpreter Lock) in standard CPython lets only one thread execute Python bytecode at a time. A thread releases it while waiting on I/O and inside many C extensions, so threads overlap waits but do not speed up pure-Python computation. Recent CPython has an optional free-threaded build; do not assume it on a customer machine.\n\nProcesses are not free: arguments and results are **pickled** (serialized) and copied, so big objects erase the speedup. Shared mutable state between threads needs a `Lock`; better, return results from workers instead of sharing.\n\n**What actually goes wrong in production**\n- **Swallowed exceptions:** an error inside a submitted job is stored in its `Future` and only raised when you call `result()`. If you never do, the failure is silent. Always collect results, and log failures with the input that caused them.\n- **Hung workers:** a stuck network call blocks a thread forever, and threads cannot be killed. Set timeouts on the call itself (socket, HTTP client), not only on `future.result(timeout=...)`, which stops waiting but does not stop the work.\n- **Unbounded fan-out:** launching one task per record against a customer API triggers rate limits or exhausts their connections. Cap `max_workers` (or use a semaphore in asyncio) and add retries with backoff.",
    "analogy": "Threads are cooks sharing one stove-top rule: only one can stir at a time, but while one waits for water to boil the others can work; processes are separate kitchens with their own stoves, at the cost of carrying ingredients between them.",
    "examples": [
      {
        "title": "Measure threads versus processes",
        "language": "python",
        "code": "import time\nfrom concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor\n\ndef fetch(url):\n    time.sleep(0.5)\n    return url\n\ndef crunch(n):\n    return sum(i * i for i in range(n))\n\ndef timed(label, pool_class, func, items):\n    start = time.perf_counter()\n    with pool_class(max_workers=4) as pool:\n        list(pool.map(func, items))\n    print(f\"{label}: {time.perf_counter() - start:.2f}s\")\n\nif __name__ == \"__main__\":\n    timed(\"io, 4 threads\", ThreadPoolExecutor, fetch, [\"u\"] * 8)\n    timed(\"cpu, 4 threads\", ThreadPoolExecutor, crunch, [10_000_000] * 8)\n    timed(\"cpu, 4 processes\", ProcessPoolExecutor, crunch, [10_000_000] * 8)",
        "explanation": "Run it yourself; numbers vary by machine. Typically the 8 sleeps on 4 threads take about one second, CPU work on 4 threads is no faster than serial (GIL), and 4 processes cut it noticeably.",
        "walkthrough": [
          {
            "code": "def fetch(url):\n    time.sleep(0.5)",
            "explanation": "Stands in for a network call. `sleep` releases the GIL, just as a real socket wait does."
          },
          {
            "code": "def crunch(n):\n    return sum(i * i for i in range(n))",
            "explanation": "Pure Python arithmetic. It holds the GIL the whole time, so threads take turns instead of running together."
          },
          {
            "code": "with pool_class(max_workers=4) as pool:\n    list(pool.map(func, items))",
            "explanation": "Both executors share one interface, so switching between threads and processes is a one-word change. The `with` block waits for all jobs."
          },
          {
            "code": "timed(\"io, 4 threads\", ThreadPoolExecutor, fetch, [\"u\"] * 8)",
            "explanation": "Eight jobs on four workers: two rounds of 0.5s, about 1s total."
          },
          {
            "code": "timed(\"cpu, 4 processes\", ProcessPoolExecutor, crunch, [10_000_000] * 8)",
            "explanation": "Each process has its own GIL, so the work spreads across cores. Compare with the threaded line directly above it."
          }
        ]
      },
      {
        "title": "Failure case: an error and a hang in a thread pool",
        "language": "python",
        "code": "import time\nfrom concurrent.futures import ThreadPoolExecutor, TimeoutError\n\ndef job(name):\n    if name == \"bad\":\n        raise ValueError(\"bad input\")\n    if name == \"slow\":\n        time.sleep(2)\n    return f\"{name} ok\"\n\npool = ThreadPoolExecutor(max_workers=3)\nfutures = {name: pool.submit(job, name) for name in [\"fine\", \"bad\", \"slow\"]}\nfor name, future in futures.items():\n    try:\n        print(future.result(timeout=0.5))\n    except TimeoutError:\n        print(f\"{name}: timed out, cancel={future.cancel()}\")\n    except ValueError as error:\n        print(f\"{name}: failed with {error}\")\npool.shutdown(wait=False, cancel_futures=True)",
        "explanation": "The `bad` error only appears when `result()` is called. The `slow` job times out, but `cancel()` returns False because it already started: the thread keeps running and the interpreter waits about two seconds at exit. The real fix is a timeout inside the job."
      }
    ],
    "howItWorks": "A **ThreadPoolExecutor** keeps a fixed set of worker threads and a queue. `submit` puts a job on the queue and returns a `Future`, a placeholder for the result. A worker runs the job and stores either the return value or the exception in the future. `result()` blocks until it is set, then returns it or re-raises.\n\nWith **asyncio** the same idea runs on one thread: a coroutine runs until it hits `await`, then the event loop picks another ready task. One blocking call (`time.sleep`, `requests.get`) inside a coroutine freezes every task, so push such calls to a thread with `asyncio.to_thread`.\n\n**Choosing:** async libraries and many connections, asyncio; blocking libraries, threads; CPU-bound pure Python, processes; heavy numeric work, often a C-backed library that releases the GIL.",
    "diagram": "submit(job) --> [ queue ] --> worker threads (N)\n  Future <---- result or exception stored\n  result(timeout) -> value, raises, or TimeoutError",
    "whyItExists": "Programs mostly wait on other systems; concurrency keeps many calls in flight. The GIL exists because it makes CPython's memory management simple and single-thread code fast, at the cost of limiting threaded CPU work.",
    "whenToUse": "Use threads or asyncio for many slow external calls (batch enrichment, webhooks). Use processes when profiling shows CPU-bound Python hot spots and the data passed between workers is small.",
    "whenNotToUse": "Do not add concurrency before measuring; a plain loop that finishes in seconds is easier to debug and retry. Avoid it under strict rate limits or when order matters; a durable queue (Celery, a cloud queue) gives retries and visibility raw threads lack.",
    "commonMistakes": [
      "Using threads to speed up CPU-bound loops, then wondering why four threads are no faster than one.",
      "Never calling `result()` on futures, so exceptions vanish and the run looks successful.",
      "Running a blocking call such as `time.sleep` or a sync HTTP client inside an `async def`, which stalls the whole event loop.",
      "Sharing mutable state between threads without a lock; `counter += 1` is not atomic.",
      "Omitting the `if __name__ == \"__main__\":` guard with multiprocessing, which can spawn workers recursively or crash on macOS and Windows."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify each as I/O-bound or CPU-bound and pick thread, process or asyncio with a reason: calling a CRM API for 500 contacts, hashing 2,000 large files, a websocket server holding 10,000 idle connections."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a function that takes a list of URLs and fetches them with a ThreadPoolExecutor (use time.sleep as a fake fetch). Return results in input order and a separate list of failures."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a batch job that enriches 1,000 records through a fake rate-limited API (max 5 concurrent calls). Add retries with backoff and a final summary of succeeded, failed and retried counts."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break your batch job on purpose: make 5% of calls raise, 1% hang, and kill the process midway. Then make it resumable by recording completed ids."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook for the job: threads versus processes, the worker cap and why, timeouts, spotting stuck workers, resuming after a crash, and what to do if the customer API throttles you."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the GIL and what does it mean for your design?",
        "answer": "It is a lock in standard CPython allowing one thread to run Python bytecode at a time. Threads therefore do not speed up CPU-bound Python, but they still overlap I/O waits because the lock is released while waiting. For CPU work I use processes or a C-backed library."
      },
      {
        "question": "Threads or asyncio for 2,000 concurrent HTTP calls?",
        "answer": "If an async client exists, asyncio is cheaper per connection and easy to cap with a semaphore. With a blocking SDK, a bounded thread pool is simpler."
      },
      {
        "question": "A thread pool job fails but the script exits 0. Why?",
        "answer": "Exceptions in submitted jobs are stored in the Future and only raised by result() or exception(). If the code never reads them, they are lost. Collect every future and exit non-zero on failure."
      },
      {
        "question": "Why can a ProcessPoolExecutor be slower than a loop?",
        "answer": "Arguments and results are pickled and copied between processes, and workers cost startup time and memory. If each task is short or moves big data, that overhead exceeds the gain. Batch work into larger chunks."
      },
      {
        "question": "A job hangs forever in production. How do you find and prevent it?",
        "answer": "Dump thread stacks (faulthandler or py-spy); the cause is usually a call without a timeout. Prevent it with timeouts on every network call and jobs that can be restarted safely."
      },
      {
        "question": "When would you leave raw concurrency and use a queue like Celery?",
        "answer": "When work must survive restarts, needs retries and scheduling, or runs for minutes. A durable queue stores jobs outside the process, gives visibility into failures, and scales workers independently."
      }
    ],
    "relatedTopics": [
      "asyncio-and-await",
      "concurrency-and-parallelism",
      "processes-and-threads",
      "profiling-and-debugging"
    ],
    "keywords": [
      "gil",
      "threading",
      "multiprocessing",
      "executor",
      "future",
      "asyncio",
      "cpu-bound"
    ]
  },
  {
    "id": "python-packaging-and-virtual-environments",
    "title": "Python packaging and virtual environments",
    "level": "beginner",
    "description": "Python: isolating each project's libraries, pinning versions, and shipping something a customer can install repeatably.",
    "explanation": "A **virtual environment** (venv) is a folder with its own Python interpreter link and its own `site-packages`, the place third-party libraries are installed. Each project gets one, so project A can use `requests 2.x` while project B uses another version without clashing.\n\nThe basic flow: `python -m venv .venv`, activate it (`source .venv/bin/activate`, or `.venv\\Scripts\\activate` on Windows) and `pip install ...`. Activation just puts the venv's `bin` first on `PATH`; you can also call `.venv/bin/python` directly, which is what scripts and CI should do.\n\n**Declaring dependencies** has two layers. Direct, loosely bounded requirements (`httpx>=0.27,<1`) describe what your code needs; a **lock** (a fully pinned list of every direct and transitive dependency, ideally with hashes) records what you actually tested. Commonly the first lives in `pyproject.toml` and the second in `requirements.txt` produced by `pip-compile`/`pip freeze`, or in `uv.lock` or `poetry.lock`. Tools such as **uv**, **poetry** and **pip-tools** automate this; the concepts are the same. A **package** is a directory with Python modules (and metadata) that can be built into a wheel and installed.\n\nFor customer work, repeatability is the product. Pin the Python version too (`requires-python` or the Docker base image tag) and install from the lock everywhere. Expect private indexes and offline machines; ship wheels or a container.\n\n**What actually goes wrong in production**\n- **Works on my machine:** an unpinned transitive dependency releases a breaking change overnight and the customer's fresh install differs from yours. Install from the lock and rebuild regularly in CI.\n- **Wrong interpreter:** `pip` points to one Python and `python` to another, so a package seems installed but imports fail. Use `python -m pip` and print `sys.executable`.\n- **Dependency conflicts or supply-chain risk:** two libraries need incompatible versions, or a typo-squatted package gets installed. Read the error, keep dependencies few, use hashes and a trusted index, and scan with `pip-audit`.",
    "analogy": "A virtual environment is a separate toolbox per job, and a lock file is the packing list that lets someone else fill an identical toolbox.",
    "examples": [
      {
        "title": "Create a venv and prove it is isolated",
        "language": "python",
        "code": "import subprocess\nimport sys\nimport tempfile\nfrom pathlib import Path\n\nwith tempfile.TemporaryDirectory() as folder:\n    env_dir = Path(folder) / \".venv\"\n    subprocess.run([sys.executable, \"-m\", \"venv\", \"--without-pip\", str(env_dir)], check=True)\n    env_python = env_dir / (\"Scripts\" if sys.platform == \"win32\" else \"bin\") / \"python\"\n    probe = \"import sys; print(sys.prefix != sys.base_prefix, sys.prefix)\"\n    result = subprocess.run([str(env_python), \"-c\", probe], capture_output=True, text=True, check=True)\n    print(\"inside venv:\", result.stdout.strip())\n    print(\"config:\", (env_dir / \"pyvenv.cfg\").read_text().splitlines()[0])\nprint(\"outside venv:\", sys.prefix != sys.base_prefix)",
        "explanation": "Uses only the standard library. `--without-pip` keeps it fast and offline; a real project would omit that flag.",
        "walkthrough": [
          {
            "code": "env_dir = Path(folder) / \".venv\"",
            "explanation": "A throwaway folder, so running the example leaves nothing behind."
          },
          {
            "code": "subprocess.run([sys.executable, \"-m\", \"venv\", \"--without-pip\", str(env_dir)], check=True)",
            "explanation": "`python -m venv` is what the command line does. `check=True` raises if creation fails instead of continuing quietly."
          },
          {
            "code": "env_python = env_dir / (\"Scripts\" if sys.platform == \"win32\" else \"bin\") / \"python\"",
            "explanation": "The venv's interpreter lives in `bin` (or `Scripts` on Windows). Calling it directly is the same as activating."
          },
          {
            "code": "probe = \"import sys; print(sys.prefix != sys.base_prefix, sys.prefix)\"",
            "explanation": "Inside a venv, `sys.prefix` points at the venv while `sys.base_prefix` still points at the original Python."
          },
          {
            "code": "print(\"outside venv:\", sys.prefix != sys.base_prefix)",
            "explanation": "The parent process prints False, confirming the two interpreters are separate."
          }
        ]
      },
      {
        "title": "Failure case: detect missing and drifted pins",
        "language": "python",
        "code": "from importlib.metadata import PackageNotFoundError, version\n\npins = [\"pip==0.0.1\", \"definitely-not-installed==1.0\", \"setuptools\"]\n\ndef check(pin):\n    name, _, wanted = pin.partition(\"==\")\n    try:\n        installed = version(name)\n    except PackageNotFoundError:\n        return f\"MISSING  {name}\"\n    if wanted and installed != wanted:\n        return f\"DRIFT    {name}: pinned {wanted}, installed {installed}\"\n    return f\"OK       {name} {installed}\"\n\nresults = [check(pin) for pin in pins]\nprint(\"\\n\".join(results))\nraise SystemExit(any(not line.startswith(\"OK\") for line in results))",
        "explanation": "A tiny preflight check, the idea behind `pip check` and lock verification. It compares pins with installed versions via `importlib.metadata` and exits non-zero on any problem so CI can stop early. The pins are deliberately wrong."
      }
    ],
    "howItWorks": "`venv` copies or links the interpreter, writes `pyvenv.cfg` (pointing at the base Python), and creates an empty `site-packages`. When that interpreter starts, it sees the config and puts its own `site-packages` on `sys.path`, so imports resolve there first. Activation only edits `PATH` and the prompt.\n\n`pip install` asks an index (PyPI by default) for candidate files, picks a version set via its resolver, downloads **wheels** (prebuilt archives) or builds an **sdist** (source archive) when no wheel fits your platform, then unpacks into `site-packages`. Building from source may need a compiler, a common surprise on locked-down customer machines.\n\nTo ship your own code, add a `pyproject.toml` (name, version, `requires-python`, dependencies) and build a wheel, for example with `python -m build`.",
    "diagram": "pyproject.toml (ranges) --resolve--> lock (exact pins)\n   --pip install--> .venv/site-packages",
    "whyItExists": "Libraries change, and one global install cannot satisfy every project at once. Isolation plus pinned versions turns 'it worked yesterday' into something you can reproduce, review and roll back. Packaging exists so code can be shared and installed without copying files by hand.",
    "whenToUse": "Always use a venv per project, and a lock for anything that runs outside your laptop: services, jobs and tools you hand to a customer. Build a wheel when the code is a library or CLI that others install; use a container when you must also fix the OS and system libraries.",
    "whenNotToUse": "A venv does not isolate system libraries or the Python version; use a container for those. For a throwaway one-file script, the standard library alone may need no environment at all, and inline script metadata with a runner like uv can replace a project setup.",
    "commonMistakes": [
      "Running `pip install` with the wrong interpreter, or outside the venv, and polluting the system Python.",
      "Committing the `.venv` folder instead of the lock file, or committing neither and relying on memory.",
      "Using `pip freeze` from a messy environment as the dependency list, which mixes direct and transitive packages and stale leftovers.",
      "Leaving everything unpinned, so a fresh install next month silently gets different versions.",
      "Pinning too tightly in a library, which makes it impossible to install alongside other packages. Pin exactly in applications, use ranges in libraries."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw what is on disk after `python -m venv .venv` and `pip install requests`, and explain what activation changes. Where do the packages actually live?"
      },
      {
        "difficulty": "Medium",
        "prompt": "Create a venv, install two packages, write a requirements file, delete the venv and rebuild it from the file."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: turn a small CLI that calls a public API into an installable package with pyproject.toml, a console script entry point, and a built wheel installed into a clean venv."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it: install in the wrong interpreter, make two packages with conflicting pins, and remove network access mid-install. Record each error message and the fix."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page README section titled 'Installing on the customer machine': Python version, how to create the env, install from the lock, offline option (wheelhouse or container), how to verify, and how to upgrade safely."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What problem does a virtual environment solve?",
        "answer": "It isolates one project's dependencies and interpreter configuration from others and from the system Python, so version needs do not collide. It also makes the setup reproducible, since the environment can be deleted and rebuilt from a recorded list."
      },
      {
        "question": "Difference between requirements.txt and pyproject.toml dependencies?",
        "answer": "pyproject.toml usually declares what the project needs, often as ranges. A requirements file or lock records exact versions of everything installed. Applications should deploy from the lock; libraries should publish ranges so they remain compatible with other packages."
      },
      {
        "question": "A teammate says 'pip installed it but import fails'. What do you check?",
        "answer": "Which interpreter runs the code versus which pip ran: print sys.executable and run python -m pip show on the package. The usual cause is two Pythons or an inactive venv. Calling python -m pip ties the installer to that interpreter."
      },
      {
        "question": "How do you make installs reproducible in a customer's environment?",
        "answer": "Pin the Python version, install from a fully pinned lock (ideally with hashes), and build in CI to catch drift. If the customer has no internet or a private index, ship wheels or a container image and document the install and verification steps."
      },
      {
        "question": "A new release of a transitive dependency breaks production. What now?",
        "answer": "Reinstall from the last known-good lock, constrain the offender, and add a test that would have caught it. Then update the lock on a schedule in a branch with tests."
      },
      {
        "question": "How would you vet a new third-party package before adding it?",
        "answer": "Check maintenance, license, security issues and transitive dependencies, confirm the exact name to avoid typo-squatting, and consider whether the standard library would do."
      }
    ],
    "relatedTopics": [
      "python-syntax-and-data-structures",
      "environment-variables-and-processes",
      "testing-with-pytest",
      "linux-fundamentals"
    ],
    "keywords": [
      "venv",
      "pip",
      "pyproject",
      "lock file",
      "wheel",
      "uv",
      "poetry",
      "requirements"
    ]
  },
  {
    "id": "testing-with-pytest",
    "title": "Testing with pytest",
    "level": "beginner",
    "description": "Python: writing fast, focused automated tests with pytest so changes can ship without fear.",
    "explanation": "An **automated test** is code that runs your code and checks the result, so you find out about a break in seconds instead of from a customer. **pytest** is the most common Python test runner. It collects files named `test_*.py` (or `*_test.py`), runs functions named `test_*`, and a test passes unless it raises. You write a plain `assert`; pytest rewrites it so a failure shows both sides of the comparison.\n\nCore tools:\n- **Fixtures** (`@pytest.fixture`): reusable setup, injected by naming them as test arguments. They can `yield` to run cleanup afterwards, and built-ins such as `tmp_path` and `monkeypatch` cover files and environment variables.\n- **parametrize**: one test body, many input rows, each reported separately.\n- **`pytest.raises`**: asserts that an error is raised, and with `match=` that the message is right.\n- **Fakes and mocks**: replace network, clock or database so tests are fast and deterministic. `unittest.mock` is in the standard library.\n\nAim at **behaviour through the public interface**: given this input, expect that output or error. Tests tied to private helpers break on every refactor. A healthy suite has many fast unit tests, fewer integration tests, and a few end-to-end checks. For a bug, write the failing test first, see it fail for the right reason, then fix it; that test is your regression guard.\n\n**What actually goes wrong in production**\n- **Tests pass, prod fails:** mocks encoded your assumption, not the real API's behaviour (a field is sometimes null, pagination exists). Build fixtures from real captured responses.\n- **Flaky tests:** they depend on the clock, random values, test order or the network, and the team learns to ignore red builds. Freeze or inject time, seed randomness, give each test its own `tmp_path`, and quarantine and fix flakes rather than rerunning.\n- **False confidence:** high coverage with assertions that check nothing. Check that a test fails when you break the code (mutate a line and see) and review what is asserted, not the percentage.",
    "analogy": "Tests are the pre-flight checklist: boring, quick, and the reason you do not rely on memory when the stakes are high.",
    "examples": [
      {
        "title": "Parametrized and error tests",
        "language": "python",
        "code": "import pytest\n\ndef apply_discount(price, percent):\n    if not 0 <= percent <= 100:\n        raise ValueError(\"percent must be between 0 and 100\")\n    return round(price * (1 - percent / 100), 2)\n\n@pytest.mark.parametrize(\"price, percent, expected\", [\n    (100, 0, 100),\n    (100, 25, 75),\n    (19.99, 100, 0),\n])\ndef test_apply_discount(price, percent, expected):\n    assert apply_discount(price, percent) == expected\n\ndef test_rejects_bad_percent():\n    with pytest.raises(ValueError, match=\"between 0 and 100\"):\n        apply_discount(100, 150)",
        "explanation": "Needs pytest installed in your environment (`python -m pip install pytest`, then `python -m pytest -q`). The three rows run as three separate tests, and the second test proves bad input is rejected with the right message.",
        "walkthrough": [
          {
            "code": "def apply_discount(price, percent):\n    if not 0 <= percent <= 100:\n        raise ValueError(\"percent must be between 0 and 100\")",
            "explanation": "The code under test. Validation happens at the edge so bad data fails loudly."
          },
          {
            "code": "@pytest.mark.parametrize(\"price, percent, expected\", [",
            "explanation": "Declares argument names and a table of cases. pytest creates one test per row."
          },
          {
            "code": "(19.99, 100, 0),",
            "explanation": "Include boundaries (0 and 100 percent), not only typical values."
          },
          {
            "code": "assert apply_discount(price, percent) == expected",
            "explanation": "A plain assert. On failure pytest prints the actual and expected values."
          },
          {
            "code": "with pytest.raises(ValueError, match=\"between 0 and 100\"):",
            "explanation": "The test passes only if that error type with a matching message is raised."
          }
        ]
      },
      {
        "title": "Failure case: a fake transport and a missing user",
        "language": "python",
        "code": "import pytest\n\nclass Client:\n    def __init__(self, transport):\n        self.transport = transport\n\n    def get_name(self, user_id):\n        response = self.transport(f\"/users/{user_id}\")\n        if response[\"status\"] != 200:\n            raise LookupError(f\"user {user_id} not found\")\n        return response[\"body\"][\"name\"]\n\n@pytest.fixture\ndef client():\n    def fake_transport(path):\n        if path.endswith(\"/1\"):\n            return {\"status\": 200, \"body\": {\"name\": \"Ada\"}}\n        return {\"status\": 404, \"body\": {}}\n    return Client(fake_transport)\n\ndef test_returns_name(client):\n    assert client.get_name(1) == \"Ada\"\n\ndef test_missing_user_raises(client):\n    with pytest.raises(LookupError, match=\"user 2 not found\"):\n        client.get_name(2)",
        "explanation": "Needs pytest. The client takes its transport as a parameter, so the test injects a fake instead of patching network libraries. A fixture builds the fake, and the second test covers the 404 path, the case people forget."
      }
    ],
    "howItWorks": "pytest walks the directory, imports each matching file, and collects test functions. For each test it reads the argument names, builds the matching fixtures (resolving fixtures that depend on other fixtures), calls the test, then tears the fixtures down in reverse order. Fixture **scope** (`function` by default, or `module`, `session`) controls how often setup runs.\n\nConfig lives in `pyproject.toml` or `pytest.ini` (test paths, markers). Useful flags: `-x` stop at first failure, `-k name` select by name, `--lf` rerun last failures. In CI, run `python -m pytest` in the project venv.\n\nPrefer a **fake you control**, injected as an argument, over patching library internals. If you must patch (`monkeypatch.setattr`, `unittest.mock.patch`), patch where the name is looked up, not where it is defined.",
    "diagram": "collect test_*.py -> per test: build fixtures -> run\n  -> assert fails: report diff -> teardown -> exit code",
    "whyItExists": "Code changes constantly, and manual checking does not scale or repeat. Tests turn requirements and past bugs into permanent, runnable checks. pytest exists because plain assert plus fixtures is far less ceremony than class-based frameworks.",
    "whenToUse": "Write tests for any logic that a customer depends on: parsing, transformations, retries, permission checks, integration adapters. Add a regression test with every bug fix, and run the suite in CI on every change.",
    "whenNotToUse": "Do not unit test trivial glue or the framework itself, and do not chase 100 percent coverage for its own sake. For behaviour that only a real external system can prove (auth flows, rate limits), use a small number of integration or smoke tests against a sandbox instead of piles of mocks.",
    "commonMistakes": [
      "Mocking so heavily that the test only checks the mocks, and passes while the real integration is broken.",
      "Testing private helpers or exact call sequences, so every refactor breaks tests that do not guard behaviour.",
      "Tests that depend on order, shared files, the current time or the network, producing flaky builds.",
      "Only testing the happy path; no tests for empty input, nulls, timeouts, duplicates or error responses.",
      "Writing the fix first and a test after, which skips proving the test fails without the fix."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Given a function slugify(title), list ten test cases that matter (empty, unicode, repeated spaces, very long, and so on) and say which are boundaries and which are error cases."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a pytest file for a function that parses 'key=value;key=value' strings. Use parametrize for valid inputs and pytest.raises for malformed ones."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: write a small client for a public JSON API with an injectable transport. Test it using a fake that returns saved real responses, including a 500 and an empty page."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: make a test flaky with time and randomness, then fix it by injecting a clock and seed. Then deliberately break the code under test and confirm each test fails; delete any test that does not."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page 'How we test' README: folder layout, how to run all and one test, fixture conventions, what to mock and what not, the CI command, and how to add a regression test for a bug."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a fixture and why use one?",
        "answer": "A fixture is a function that prepares something a test needs, and pytest injects it by argument name. It removes duplicate setup, can clean up after the test via yield, and its scope controls how often it runs."
      },
      {
        "question": "How do you test code that calls an external API?",
        "answer": "Pass the client or transport into the code and give tests a fake that returns recorded real responses, including errors. Add a few contract or smoke tests against a sandbox because fakes only encode what we think the API does."
      },
      {
        "question": "How do you fix a bug test-first?",
        "answer": "Reproduce it as a failing test through the public function, confirm it fails for the right reason, make the smallest fix, and watch it pass along with the rest. The test then stays as a regression guard."
      },
      {
        "question": "Tests pass locally but fail in CI. Where do you look?",
        "answer": "Differences in environment: Python and dependency versions, missing environment variables, time zone, file paths, test order, or reliance on local files and the network. Rerun with the same lock and a clean checkout, and run with random order to expose hidden dependencies."
      },
      {
        "question": "Is 90 percent coverage a good goal?",
        "answer": "Coverage shows what code ran, not whether anything was verified. I use it to find untested areas, not as a target, and prefer asserting on behaviour, covering risky paths first, and spot-checking that tests fail when code is broken."
      },
      {
        "question": "How do you handle a flaky test?",
        "answer": "Find the source of nondeterminism (time, randomness, ordering, network, shared state) and remove it, usually by injecting or freezing it. Track it; ignored red builds hide real failures."
      }
    ],
    "relatedTopics": [
      "exceptions-and-error-handling",
      "functions-and-scope",
      "python-packaging-and-virtual-environments",
      "profiling-and-debugging"
    ],
    "keywords": [
      "pytest",
      "fixture",
      "parametrize",
      "mock",
      "monkeypatch",
      "assert",
      "regression",
      "tmp_path"
    ]
  },
  {
    "id": "profiling-and-debugging",
    "title": "Profiling and debugging",
    "level": "beginner",
    "description": "Python: finding why code is wrong with a debugger and logs, and why it is slow or hungry with a profiler.",
    "explanation": "**Debugging** answers 'why is this wrong?'; **profiling** answers 'why is this slow or big?'. They need different tools, and both start with the same rule: reproduce first, then observe, then change one thing. Guessing wastes more time than any tool costs.\n\n**Debugging tools.** Read the traceback from the bottom: the last line is the error, the lines above are the call chain, and the deepest frame in your own code is usually where to look. `breakpoint()` drops into `pdb`, where `n` runs the next line, `s` steps into a call, `p expr` prints, `l` lists code, `w` shows the stack and `c` continues; `python -m pdb script.py` and `pytest --pdb` stop at a failure. For code you cannot pause (a customer's server), use **structured logging** with request ids, and `faulthandler` or `py-spy dump` to see where a hung process is stuck.\n\n**Profiling tools.** `cProfile` is a deterministic profiler that counts every call and its time; `pstats` sorts the output. Read **tottime** (time inside the function itself) to find hot spots and **cumtime** (including callees) to find the expensive path. Sampling profilers such as `py-spy` attach to a running process with low overhead, which is the safe way to look at production. `tracemalloc` shows which lines allocated memory still alive; compare two snapshots to find growth.\n\nThe method: define the symptom with a number (p95 latency, rows per second, MB at steady state), reproduce on realistic data, profile, change only the top hot spot, and measure again. Typical wins are algorithmic (a lookup inside a loop, an N+1 query), not micro-optimizations.\n\n**What actually goes wrong in production**\n- **Works on small data, dies on real data:** a quadratic loop is invisible on 100 rows. Profile with customer-sized input and check how time grows when you double it.\n- **Memory climbs until the process is killed:** often an unbounded cache, a global list, or a reference held by a closure. Snapshot with `tracemalloc` over time, find the growing line, and bound it (an LRU limit or TTL).\n- **Heisenbugs and unreproducible reports:** a bug only appears under load or on the customer's data. Add request-scoped logs, capture inputs safely, and replay them locally.",
    "analogy": "Debugging is a detective following clues to the one wrong step; profiling is a stopwatch on every runner to find who slows the relay.",
    "examples": [
      {
        "title": "Find the hot spot with cProfile",
        "language": "python",
        "code": "import cProfile\nimport pstats\n\ndef is_prime(n):\n    return n > 1 and all(n % d for d in range(2, n))\n\ndef count_primes(limit):\n    return sum(1 for n in range(limit) if is_prime(n))\n\ndef report(limit):\n    return {\"limit\": limit, \"primes\": count_primes(limit)}\n\nprofiler = cProfile.Profile()\nprofiler.enable()\nreport(3000)\nprofiler.disable()\npstats.Stats(profiler).sort_stats(\"tottime\").print_stats(3)",
        "explanation": "Counts primes with a deliberately naive check. Sorted by tottime, the generator inside `is_prime` and the `all` call dominate, so that is where any fix goes (for example only testing divisors up to the square root).",
        "walkthrough": [
          {
            "code": "profiler = cProfile.Profile()\nprofiler.enable()",
            "explanation": "Start recording every function call from here on."
          },
          {
            "code": "report(3000)",
            "explanation": "The code to measure. Use a realistic input size, not a toy one."
          },
          {
            "code": "profiler.disable()",
            "explanation": "Stop recording so printing the results is not measured."
          },
          {
            "code": "pstats.Stats(profiler).sort_stats(\"tottime\")",
            "explanation": "`tottime` ranks functions by time spent in their own code, which points at the real hot spot; use `cumulative` to see which top-level path is expensive."
          },
          {
            "code": ".print_stats(3)",
            "explanation": "Show only the top three rows. `ncalls` tells you how often it ran, which is often the real clue."
          }
        ]
      },
      {
        "title": "Failure case: find a memory leak with tracemalloc",
        "language": "python",
        "code": "import tracemalloc\n\ncache = {}\n\ndef handle(request_id):\n    cache[request_id] = str(request_id) * 300\n    return len(cache[request_id])\n\ntracemalloc.start()\nbefore = tracemalloc.take_snapshot()\nfor request_id in range(5000):\n    handle(request_id)\nafter = tracemalloc.take_snapshot()\n\nfor stat in after.compare_to(before, \"lineno\")[:2]:\n    print(stat)",
        "explanation": "A module-level cache that never evicts grows with every request. Comparing two snapshots shows the line that allocated the surviving memory (about 6 MB for 5,000 requests here; exact sizes vary). The fix is a bound, such as `functools.lru_cache(maxsize=...)` or a TTL, not more RAM. `tracemalloc` adds overhead; use it in staging."
      }
    ],
    "howItWorks": "`cProfile` hooks function call and return events in the interpreter and records counts and elapsed time per function, which is precise but slows the program (often noticeably), so it distorts very short functions. A **sampling** profiler instead looks at the stack many times per second from outside; overhead is tiny, and it can show where a live process spends time.\n\n`pdb` uses the interpreter's trace hook to stop at a line and give you a prompt in the live stack frame, so you can inspect variables and call functions. `tracemalloc` records the traceback of each allocation, so a snapshot can attribute live memory to source lines; `compare_to` between snapshots highlights growth.",
    "diagram": "wrong: traceback -> pdb -> logs\nslow:  cProfile / py-spy -> hot spot\nmemory: tracemalloc snapshots -> growing line\nthen change ONE thing -> measure again",
    "whyItExists": "Human intuition about where code is slow or wrong is often mistaken, and production problems cannot be solved by staring. Debuggers and profilers replace guessing with evidence, which is cheaper than rewriting code that was never the problem.",
    "whenToUse": "Debug when behaviour is wrong and the cause is not obvious from the traceback. Profile when there is a measured performance or memory problem, before any optimization, and when a customer reports slowness or restarts.",
    "whenNotToUse": "Do not profile code with no measured problem or tune before correctness is settled; clear code that is fast enough wins. Do not attach heavy tracing or an interactive debugger to a live customer system: use sampling tools, logs and a local reproduction instead.",
    "commonMistakes": [
      "Optimizing from intuition without profiling, and speeding up code that took 1 percent of the time.",
      "Profiling on tiny data, which hides algorithmic problems that appear at real size.",
      "Reading only the last traceback line and ignoring the frames that show how the program got there.",
      "Leaving `breakpoint()` or debug prints in committed code; a stray `breakpoint()` hangs a headless service.",
      "Reading cumtime when looking for the hot spot, or tottime when looking for the expensive call path, and drawing the wrong conclusion."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take a traceback with three frames and explain it bottom-up: which line raised, which frame is your code, and what you would print first. List the pdb commands n, s, p, c and w with one line each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a function with a hidden O(n squared) loop, profile it with cProfile for n = 1,000 and 4,000, and fix it. Report before and after numbers."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a small log-file analyzer, then profile it on a 200 MB generated file. Find and fix the top hot spot, and record memory use with tracemalloc before and after streaming instead of loading the whole file."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: add a leaking cache, a quadratic path and a bug that only occurs with empty input. Find each with only the tools in this topic, writing down the evidence that located it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook 'Service is slow or restarting': what to capture first, how to take a sampling profile or stack dump safely, memory checks, what not to do in production, and when to escalate."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Difference between tottime and cumtime?",
        "answer": "tottime is time spent inside the function's own code, excluding calls to others; cumtime includes everything it calls. Sort by tottime to find the hot spot and cumtime to see which high-level path is expensive."
      },
      {
        "question": "How do you debug a bug you can only see in production?",
        "answer": "Add or read request-scoped structured logs, capture the failing input safely, and reproduce locally with it. If the process is stuck, take a stack dump with faulthandler or py-spy rather than pausing it with a debugger, and avoid logging secrets."
      },
      {
        "question": "A service's memory grows steadily. What is your process?",
        "answer": "Confirm it is growth rather than normal caching, reproduce under load in staging, and take tracemalloc snapshots at intervals to see which lines hold the growing memory. Usual causes are unbounded caches, global collections and held references; the fix is a bound or removing the reference."
      },
      {
        "question": "Why measure before optimizing?",
        "answer": "Because the slow part is rarely where we guess, and speeding up a minor path gives no visible gain while adding complexity. Profiling also gives a baseline to prove the change helped."
      },
      {
        "question": "When is cProfile the wrong choice?",
        "answer": "On a live production process or for very short functions, since it adds overhead and distorts timings. A sampling profiler such as py-spy has low overhead and attaches to a running process; I would also use timeit for small snippets."
      },
      {
        "question": "A customer says the app is slow but your profile looks fine. What next?",
        "answer": "Question the setup: is my data realistic, and is the time actually spent outside Python (database, network, disk, a downstream API)? Add timing per stage in production logs and look at percentiles and concurrency, since waits do not appear as hot Python functions."
      }
    ],
    "relatedTopics": [
      "concurrency-in-python",
      "exceptions-and-error-handling",
      "testing-with-pytest",
      "memory-management-and-garbage-collection"
    ],
    "keywords": [
      "cprofile",
      "pdb",
      "tracemalloc",
      "py-spy",
      "breakpoint",
      "traceback",
      "hot spot",
      "memory leak"
    ]
  }
];
