import type { Topic } from "../../types/content";

export const csFundamentalsTopics: Topic[] = [
  {
    "id": "how-computers-execute-programs",
    "title": "How computers execute programs",
    "level": "beginner",
    "description": "Computer science fundamentals: how your source code becomes instructions the CPU runs, and why that matters when you deploy it.",
    "explanation": "A CPU only understands **machine code**: tiny numbered instructions such as \"add these two registers\" or \"jump to this address\". Everything you write in Python, JavaScript, Go or SQL has to become machine code before the hardware can act on it. The **instruction set** (x86-64, ARM64) is the list one CPU family understands.\n\nThere are three common routes:\n- **Ahead-of-time compiled** (Go, Rust, C, C++): a compiler translates source into a native binary once. It runs fast with no runtime, but targets one OS and CPU architecture.\n- **Interpreted** (classic Python, shell): another program, the interpreter, reads your code and carries it out. Commonly it first compiles to **bytecode**, a compact instruction list for a virtual machine, then loops over it.\n- **JIT-compiled** (JavaScript in V8, Java, .NET): starts out interpreting, watches which code is hot, and compiles that part to machine code while running.\n\nWhat happens when you type `./app` or `python app.py`: the OS creates a **process**, loads the executable into memory, sets up a **stack** for function calls, and points the CPU at the first instruction. The CPU repeats a **fetch, decode, execute** cycle billions of times per second. Anything it cannot do alone (read a file, open a socket) is a **system call**: it asks the kernel.\n\nWhy a forward deployed engineer cares: the gap between \"works on my laptop\" and \"works on the customer's server\" is almost always a **runtime mismatch**. Wrong interpreter version, a native library built for another CPU architecture (ARM Mac versus x86 Linux server), a missing shared library. Knowing which route your code takes tells you what must be present where it runs.\n\n**What actually goes wrong in production**\n- *Architecture mismatch*: a container image built on an ARM laptop fails on an x86 server with an `exec format error`. Build for the target platform (or multi-arch) and test there.\n- *Missing runtime or library*: the customer VM has Python 3.8 and your code uses newer syntax, or a native addon needs a system library that is not installed. Pin the version, state it in the README, and check it at startup with a clear error.\n- *Slow cold start*: a JIT warms up, so first requests are slow and fresh-process benchmarks lie. Warm up first.",
    "analogy": "Source code is a recipe in your language; the CPU only reads one dialect of kitchen shorthand. A compiler translates the whole recipe once, an interpreter reads it aloud line by line, and a JIT memorises the lines the cook keeps repeating.",
    "examples": [
      {
        "title": "A tiny virtual machine: the fetch, decode, execute loop",
        "code": "const program = [[\"push\", 2], [\"push\", 3], [\"add\"], [\"push\", 4], [\"mul\"], [\"print\"]];\nconst stack = [];\nconst handlers = {\n  push: (value) => stack.push(value),\n  add: () => stack.push(stack.pop() + stack.pop()),\n  mul: () => stack.push(stack.pop() * stack.pop()),\n  print: () => console.log(\"result:\", stack.pop()),\n};\nfor (let counter = 0; counter < program.length; counter++) {\n  const [name, operand] = program[counter];\n  handlers[name](operand);\n  console.log(\"ran\", name, \"-> stack\", JSON.stringify(stack));\n}",
        "explanation": "This is what an interpreter does, shrunk to 15 lines: a program is just data (a list of instructions), and a loop with a counter executes them against a stack.",
        "walkthrough": [
          {
            "code": "const program = [[\"push\", 2], [\"push\", 3], [\"add\"], ...];",
            "explanation": "The program is plain data: each entry is an instruction name and an optional operand."
          },
          {
            "code": "const stack = [];",
            "explanation": "A stack is the VM's working memory. Operands are pushed on, operations pop their inputs and push the result."
          },
          {
            "code": "const handlers = { push: ..., add: ..., mul: ..., print: ... };",
            "explanation": "Each instruction maps to a small piece of native code. This table is the 'decode' step."
          },
          {
            "code": "for (let counter = 0; counter < program.length; counter++)",
            "explanation": "The counter plays the role of the CPU's program counter, pointing at the next instruction to run."
          },
          {
            "code": "handlers[name](operand);",
            "explanation": "Execute: (2 + 3) * 4 is evaluated as push 2, push 3, add, push 4, mul. The printed result is 20."
          }
        ]
      },
      {
        "title": "Failure case: fail fast when the runtime does not match",
        "code": "const required = { major: 20, arch: \"x64\" };\nfunction checkRuntime(version, arch) {\n  const major = Number(version.replace(\"v\", \"\").split(\".\")[0]);\n  const problems = [];\n  if (major < required.major) problems.push(\"needs Node \" + required.major + \"+, found \" + version);\n  if (arch !== required.arch) problems.push(\"native addon built for \" + required.arch + \", running on \" + arch);\n  if (problems.length) throw new Error(\"Cannot start: \" + problems.join(\"; \"));\n  return \"runtime ok\";\n}\nfor (const [version, arch] of [[\"v20.11.0\", \"x64\"], [\"v16.20.0\", \"arm64\"]]) {\n  try {\n    console.log(version, arch, \"->\", checkRuntime(version, arch));\n  } catch (error) {\n    console.log(version, arch, \"->\", error.message);\n  }\n}",
        "explanation": "Runnable. The second environment simulates an old Node on a different CPU; the guard turns a confusing crash into one actionable message."
      }
    ],
    "howItWorks": "1. The OS loader reads the executable (or the interpreter named on the first line), maps it into memory and starts a process.\n2. For compiled code the CPU runs native instructions directly. For interpreted code the interpreter's own native code runs, and it executes your bytecode one instruction at a time. A JIT swaps hot bytecode for generated machine code.\n3. When your code touches the outside world, it makes a system call and the kernel does the work.\n4. On exit, the OS reclaims memory and open files.",
    "whyItExists": "A CPU can only run its own instruction set, while people want to write in readable languages that work across machines. Compilers, interpreters and JITs are different trade-offs between run speed, startup time, portability and ease of change.",
    "whenToUse": "Reason about the execution model whenever you package, ship or debug code on a machine you do not control: choosing a language for a tool the customer will run, building container images, diagnosing 'it works here' bugs, or explaining a slow first request.",
    "whenNotToUse": "Do not pick a language or runtime purely on benchmark folklore. For most integration work the bottleneck is network and I/O, so a deployable, well-known runtime beats a faster one nobody on the customer's team can operate.",
    "commonMistakes": [
      "Assuming 'interpreted' means 'slow' and 'compiled' means 'fast'; most integration code waits on I/O, so the language rarely matters.",
      "Building a Docker image on an ARM laptop and shipping it to an x86 server without choosing the target platform.",
      "Not pinning the runtime version, so the customer's older Python or Node silently changes behaviour or fails on new syntax.",
      "Benchmarking a cold process and drawing conclusions before the JIT or caches have warmed up.",
      "Installing native-code dependencies on one OS and copying them to another."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify Go, Python, JavaScript (Node), Java and Rust as compiled, interpreted or JIT. For each, list what must exist on the target machine to run your program (binary only, runtime, or runtime plus libraries)."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the tiny VM with `sub`, `dup` and a `jump_if_zero` instruction, then write a program in it that counts down from 5 to 0 and prints each value."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: write a 'doctor' script for a tool you would hand to a customer. It checks language version, CPU architecture, OS, and one required environment variable, and prints every problem with a fix hint."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: run your 'doctor' script on a machine or container with an older runtime and a different architecture (for example `docker run --platform linux/amd64` versus arm64). Record each failure, the exact error text the customer would see, and whether your script caught it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page 'supported environments' note for a customer: supported OS and CPU architectures, runtime versions, install steps, how to check them, and what to send you if startup fails."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between a compiler, an interpreter and a JIT?",
        "answer": "A compiler translates the whole program to machine code ahead of time. An interpreter executes the program itself, usually via bytecode. A JIT starts interpreting and compiles hot code to machine code at runtime. They trade startup time, peak speed and portability."
      },
      {
        "question": "What does a system call do, and why should an engineer care?",
        "answer": "It is how a program asks the kernel to do something privileged, such as reading a file or opening a socket. Each call crosses the user/kernel boundary, so many tiny calls cost real time, and tools like `strace` show you exactly what a misbehaving program is asking for."
      },
      {
        "question": "A container works on your Mac but fails on the customer's Linux server with 'exec format error'. What happened?",
        "answer": "Most likely the image was built for ARM64 and the server is x86-64 (or vice versa), so the binary's instruction set does not match the CPU. I would check `uname -m` on both ends, rebuild with `--platform` for the target or publish a multi-arch image, and add the supported architectures to the docs."
      },
      {
        "question": "Your Node service is slow for the first minute after deploy, then fine. What do you suspect?",
        "answer": "Warm-up: the JIT has not optimised hot paths yet, caches are cold, and connection pools are empty. I would confirm with latency over time, then warm up before taking traffic, for example with a readiness check that fires a few representative requests."
      },
      {
        "question": "How would you make sure a tool you hand over runs on the customer's machine?",
        "answer": "Reduce what must exist there: ship a static binary or a container with its own runtime, pin versions, and run a startup check that fails fast with a clear message. Then test on a clean machine like theirs."
      },
      {
        "question": "When would you choose a compiled language for a customer integration over Python or Node?",
        "answer": "When the customer cannot install a runtime, needs a single file to copy, or has real CPU-bound work. Otherwise I default to what their team can read and maintain, because operability after handover usually outweighs raw speed."
      }
    ],
    "relatedTopics": [
      "cpu-ram-storage-and-i-o",
      "processes-and-threads",
      "operating-system-fundamentals"
    ],
    "keywords": [
      "compiler",
      "interpreter",
      "JIT",
      "bytecode",
      "machine code",
      "system call",
      "architecture",
      "runtime"
    ]
  },
  {
    "id": "cpu-ram-storage-and-i-o",
    "title": "CPU, RAM, storage and I/O",
    "level": "beginner",
    "description": "Computer science fundamentals: the four hardware parts, why their speeds differ by orders of magnitude, and how that shapes design.",
    "explanation": "Four parts decide how a program behaves:\n- **CPU**: executes instructions.\n- **RAM** (memory): holds the data and code a running program is using. Fast, but **volatile**: its contents vanish at power-off or process exit.\n- **Storage** (SSD, hard disk): holds data permanently. Far slower than RAM.\n- **I/O** (input/output): any exchange with something outside the CPU and RAM: disk, network, GPU, keyboard, another service.\n\nThe key mental model is a **latency ladder**. Commonly quoted orders of magnitude: a CPU cache hit takes about a nanosecond, RAM around a hundred nanoseconds, an SSD read tens to hundreds of microseconds, and a network round trip within a data center a fraction of a millisecond, across continents tens to hundreds of milliseconds. Figures vary by hardware, but each rung is roughly 10x to 1000x slower than the one above.\n\nThis gives you two terms. A program is **CPU-bound** when the processor is the limit (hashing, image resizing, parsing huge JSON). It is **I/O-bound** when it mostly waits for disk or network (calling APIs, querying a database). Most customer integration work is I/O-bound, so the fixes are fewer round trips, batching, caching and doing waits concurrently, not faster code.\n\nTwo more facts a senior knows. The OS keeps a **page cache**: recently read file data sits in RAM, so the second read of a file is far faster than the first, and a benchmark can accidentally measure RAM instead of disk. And RAM is finite: when it runs out the OS either **swaps** to disk (everything slows to a crawl) or kills a process (the **OOM killer** on Linux).\n\n**What actually goes wrong in production**\n- *Out of memory*: a job reads a 4 GB export into a list and the container is killed. Stream the file in chunks and set memory limits so the failure is predictable.\n- *Chatty I/O*: code calls an API or database once per row, 50,000 times. Batch requests, use bulk endpoints, and measure round trips, not just code time.\n- *Disk full or slow*: logs or temp files fill the disk and the app fails in unrelated ways. Rotate logs, clean temp files, and alert on disk usage before it is 100%.",
    "analogy": "The CPU is a chef, RAM is the counter within arm's reach, storage is the pantry down the hall, and a network call is ordering from a supplier across town. The chef is never the slow part; the walking and waiting are.",
    "examples": [
      {
        "title": "Memory versus file reads: feel the ladder",
        "language": "python",
        "code": "import os, tempfile, time\n\npath = os.path.join(tempfile.mkdtemp(), \"value.txt\")\nwith open(path, \"w\") as handle:\n    handle.write(\"42\")\ntable = {\"value\": \"42\"}\nreads = 20000\n\nstart = time.perf_counter()\nfor _ in range(reads):\n    found = table[\"value\"]\nmemory_ms = (time.perf_counter() - start) * 1000\n\nstart = time.perf_counter()\nfor _ in range(reads):\n    with open(path) as handle:\n        found = handle.read()\nfile_ms = (time.perf_counter() - start) * 1000\n\nprint(\"%d dict lookups : %.1f ms\" % (reads, memory_ms))\nprint(\"%d file reads   : %.1f ms\" % (reads, file_ms))\nprint(\"ratio: about %dx slower\" % (file_ms / memory_ms))\nos.remove(path)",
        "explanation": "Runnable (Python standard library only). It does the same 'read one small value' 20,000 times from a dictionary and from a file. Exact numbers differ per machine, and the page cache hides true disk latency, yet the file path is still hundreds of times slower because every read is a system call.",
        "walkthrough": [
          {
            "code": "table = {\"value\": \"42\"}",
            "explanation": "Data already in RAM: one hash lookup, no system call."
          },
          {
            "code": "for _ in range(reads): found = table[\"value\"]",
            "explanation": "20,000 in-memory lookups finish in about a millisecond."
          },
          {
            "code": "with open(path) as handle: found = handle.read()",
            "explanation": "Each iteration opens, reads and closes a file: three trips into the kernel."
          },
          {
            "code": "print(\"ratio: ...\")",
            "explanation": "The ratio is the lesson: design so hot data stays in memory and I/O is batched."
          }
        ]
      },
      {
        "title": "Failure case: reading everything into RAM versus streaming",
        "language": "python",
        "code": "import os, tempfile, tracemalloc\n\npath = os.path.join(tempfile.mkdtemp(), \"big.log\")\nwith open(path, \"w\") as handle:\n    for number in range(200000):\n        handle.write(\"line %d error=%d\\n\" % (number, number % 7 == 0))\n\ndef count_errors_all_at_once():\n    with open(path) as handle:\n        return sum(1 for line in handle.read().splitlines() if line.endswith(\"=1\"))\n\ndef count_errors_streaming():\n    with open(path) as handle:\n        return sum(1 for line in handle if line.endswith(\"=1\\n\"))\n\nfor function in (count_errors_all_at_once, count_errors_streaming):\n    tracemalloc.start()\n    answer = function()\n    peak = tracemalloc.get_traced_memory()[1]\n    tracemalloc.stop()\n    print(function.__name__, answer, \"peak KB:\", peak // 1024)\nos.remove(path)",
        "explanation": "Runnable. Both functions count the same lines in a 200,000-line file. `read()` loads the whole file and its split copy, so peak memory grows with file size (about 18 MB here, but 4 GB for a 4 GB file); iterating line by line keeps peak memory near zero. This is the fix for the container-killed-by-OOM scenario."
      }
    ],
    "howItWorks": "When code asks for a value, the CPU checks its caches, then RAM; if the data is not in RAM, the OS loads it from storage (a **page fault**) and usually caches it. For file and network access the program makes a **system call**; the kernel starts the device operation and the process either **blocks** (waits, letting other work run) or uses **non-blocking/async I/O** and is notified when data is ready. Writes are often buffered in RAM; `fsync` forces them to durable storage, at a latency cost.",
    "diagram": "  fastest / smallest\n  CPU registers + caches   ~ns\n        |\n  RAM                      ~100 ns\n        |\n  SSD / disk               ~100 us - ms\n        |\n  network (LAN to WAN)     ~0.5 ms - 100s ms\n  slowest / largest",
    "whyItExists": "Fast memory is expensive and small; cheap memory is big and slow. Computers are built as a hierarchy so that the data you use most sits closest to the CPU, and persistence is bought with speed.",
    "whenToUse": "Use this model to find the bottleneck before optimising: classify the slow step as CPU-bound or I/O-bound, count round trips, estimate data size versus available RAM, and decide between caching, batching, streaming and concurrency.",
    "whenNotToUse": "Do not hand-tune cache lines or memory layout for integration code that spends its time waiting on APIs. Measure first; if the profile shows I/O wait, extra CPU work is wasted effort and a cache or batch call is the right tool.",
    "commonMistakes": [
      "Loading a whole file, query result or API response into memory instead of paginating or streaming.",
      "Making one network or database call per item in a loop instead of batching.",
      "Benchmarking a file read twice and not noticing that the second run came from the page cache.",
      "Treating RAM as durable: keeping the only copy of important state in memory or an unflushed buffer.",
      "Letting logs or temp files fill the disk."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the latency ladder from memory with rough orders of magnitude for cache, RAM, SSD, same-region network and cross-continent network. Mark which steps are volatile."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a script that reads a large CSV two ways (whole file versus streaming), and prints rows processed, elapsed time and peak memory for each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take a script that calls an API once per record and change it to batch 100 records per call. Compare total request count and wall time on 1,000 records using a stub server or fake delay."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: run a memory-hungry job in a container with a small memory limit (for example `docker run -m 256m`) and watch it get killed. Then make it stream, rerun, and write down the exit code and log lines in both cases."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page capacity note for a data-sync job: expected data size, memory and disk needed, whether it is CPU- or I/O-bound, the main round trips, and the alert thresholds you would set."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between CPU-bound and I/O-bound work, and why does it matter?",
        "answer": "CPU-bound work is limited by computation, so more cores or better algorithms help. I/O-bound work is limited by waiting on disk or network, so batching, caching and concurrency help. Applying the wrong fix wastes effort, so I measure first."
      },
      {
        "question": "Why is the second read of a file usually faster than the first?",
        "answer": "The OS caches file data in RAM (the page cache). The first read hits storage, later reads are served from memory. It also means naive benchmarks can mislead, so I clear caches or use a realistic cold-start scenario."
      },
      {
        "question": "A nightly job is killed with exit code 137. How do you investigate?",
        "answer": "137 means the process got SIGKILL, commonly from the OOM killer or a container memory limit. I check container/kernel logs for OOM messages, look at peak memory versus the limit, and fix the cause, usually by streaming or chunking, before simply raising the limit."
      },
      {
        "question": "An integration takes 40 minutes to sync 50,000 records. Where do you look first?",
        "answer": "At the number of round trips. At 50 ms per call, 50,000 sequential calls is about 40 minutes by themselves. I would batch, use bulk endpoints, and run a bounded number of requests concurrently while respecting the vendor's rate limits."
      },
      {
        "question": "What does fsync do and when would you pay for it?",
        "answer": "It forces buffered writes to durable storage so data survives a crash or power loss, at a latency cost. I use it for data I cannot lose, such as a transaction log or a checkpoint, and avoid it for scratch output."
      },
      {
        "question": "How would you decide whether to cache something in memory?",
        "answer": "I ask how often it is read, how expensive it is to recompute, how stale it may be, and how big it is. Caching trades memory and staleness risk for speed, so I set a size limit and an expiry, and I make sure the cache can be cleared safely."
      }
    ],
    "relatedTopics": [
      "how-computers-execute-programs",
      "processes-and-threads",
      "concurrency-and-parallelism",
      "stack-and-heap"
    ],
    "keywords": [
      "latency",
      "RAM",
      "page cache",
      "I/O-bound",
      "CPU-bound",
      "streaming",
      "OOM",
      "fsync"
    ]
  },
  {
    "id": "processes-and-threads",
    "title": "Processes and threads",
    "level": "beginner",
    "description": "Computer science fundamentals: how the OS runs programs as isolated processes and lightweight threads, and what each costs you.",
    "explanation": "A **process** is a running instance of a program. The OS gives it its own **virtual address space** (a private view of memory), open file handles, environment variables and a **process ID (PID)**. One process cannot read another's memory, which is what keeps a buggy program from corrupting the rest of the machine.\n\nA **thread** is a unit of execution inside a process: its own program counter and stack, but **shared** heap memory and file handles with the other threads of that process. Threads are cheaper to create; the price is that two threads touching the same data at the same time can corrupt it.\n\nThe OS **scheduler** decides which thread runs on which CPU core, switching between them many times per second (a **context switch**: save one thread's state, load another's). More threads than cores means they take turns; each switch has a cost, so thousands of busy threads are slower than a few well-chosen ones.\n\nThe trade-off, in one table:\n- **Processes**: isolated, a crash stays contained, heavier to start, share data through pipes, sockets or files (inter-process communication).\n- **Threads**: light, share memory easily, but need coordination (locks) and one fatal bug can take down the whole process.\nLanguage runtimes add twists: CPython has a **GIL** (global interpreter lock), so threads do not run Python code in parallel on several cores (commonly, use processes for CPU-bound Python); Node.js runs your JavaScript on one main thread and offers worker threads and child processes.\n\n**What actually goes wrong in production**\n- *Race condition*: two threads read, add and write the same counter and updates are lost. Protect shared state with a lock, use atomic operations, or avoid sharing by passing messages.\n- *Zombie and orphan processes*: a parent that never waits for children leaves zombie entries, and a crashed supervisor leaves orphans holding ports. Use a supervisor (systemd, Docker, Kubernetes) and handle SIGTERM for clean shutdown.\n- *Thread or process explosion*: one thread per request melts the server under load. Use a bounded pool and a queue, and reject or delay work beyond the limit.",
    "analogy": "A process is a separate house with its own locked doors and kitchen. Threads are the people living in one house: they hand things to each other easily, but if two reach for the same pot at once, someone gets burned.",
    "examples": [
      {
        "title": "Threads share memory, processes do not",
        "language": "python",
        "code": "import multiprocessing, threading\n\nseen = []\n\ndef add(label):\n    seen.append(label)\n\nif __name__ == \"__main__\":\n    thread = threading.Thread(target=add, args=(\"thread\",))\n    thread.start()\n    thread.join()\n    process = multiprocessing.Process(target=add, args=(\"process\",))\n    process.start()\n    process.join()\n    print(\"list after thread and process:\", seen)",
        "explanation": "Runnable (Python standard library only). The thread appends to the same list the main program sees. The child process appends to its own private copy, so the parent's list only contains 'thread'. The `__main__` guard is required because a new process may re-import this file.",
        "walkthrough": [
          {
            "code": "seen = []",
            "explanation": "A module-level list in the main process's memory."
          },
          {
            "code": "thread = threading.Thread(target=add, args=(\"thread\",))",
            "explanation": "Creates a thread in the same process; it shares `seen`."
          },
          {
            "code": "thread.start(); thread.join()",
            "explanation": "Start it, then wait for it to finish so the result is visible."
          },
          {
            "code": "process = multiprocessing.Process(target=add, args=(\"process\",))",
            "explanation": "Starts a separate process with its own memory (a copy or a fresh import, depending on platform)."
          },
          {
            "code": "print(\"list after thread and process:\", seen)",
            "explanation": "Prints ['thread']: the process's append never reached the parent. Sharing between processes needs a queue, pipe or file."
          }
        ]
      },
      {
        "title": "Failure case: a race condition and the lock that fixes it",
        "language": "python",
        "code": "import threading, time\n\nclass Counter:\n    def __init__(self):\n        self.value = 0\n        self.lock = threading.Lock()\n\n    def unsafe_add(self):\n        current = self.value\n        time.sleep(0)\n        self.value = current + 1\n\n    def safe_add(self):\n        with self.lock:\n            self.unsafe_add()\n\ndef run(method_name):\n    counter = Counter()\n    method = getattr(counter, method_name)\n    def work():\n        for _ in range(2000):\n            method()\n    threads = [threading.Thread(target=work) for _ in range(4)]\n    for thread in threads: thread.start()\n    for thread in threads: thread.join()\n    return counter.value\n\nprint(\"unsafe (expected 8000):\", run(\"unsafe_add\"))\nprint(\"safe   (expected 8000):\", run(\"safe_add\"))",
        "explanation": "Runnable. `unsafe_add` reads the value, yields, then writes back `current + 1`, so threads overwrite each other's updates; the total lands far below 8000 (the exact number varies per run). `safe_add` holds a lock around the read-modify-write and always reaches 8000. `sleep(0)` just makes the race easy to reproduce; real ones are rarer, hence more dangerous."
      }
    ],
    "howItWorks": "At start the OS creates a process: address space, a first thread, standard input/output/error handles. `fork`/`spawn` create more processes; thread libraries create threads that the kernel schedules like small processes sharing one address space. The scheduler gives each runnable thread a time slice on a core; when a thread blocks on I/O it is taken off the core so another can run. Synchronisation primitives (mutex, semaphore, condition variable) make threads wait for each other, and a **deadlock** happens when each holds something the other needs.",
    "whyItExists": "Early computers ran one program at a time. Processes let many programs share a machine safely, and threads let one program do several things at once without the cost of copying its whole memory.",
    "whenToUse": "Use processes for isolation (running untrusted or crash-prone work, separate services, CPU-bound Python) and threads for lighter-weight concurrency that shares state (handling many connections, background work inside one service) with a bounded pool.",
    "whenNotToUse": "Avoid hand-written threads and shared mutable state when async I/O, a queue plus workers, or a managed service does the job; locks are hard to test and deadlocks appear only under load. Avoid processes for tiny tasks where startup cost dominates.",
    "commonMistakes": [
      "Sharing a mutable variable between threads with no lock and trusting that 'it worked in testing'.",
      "Starting a thread or process per request or per item with no upper bound.",
      "Using threads to speed up CPU-bound Python and seeing no gain because of the GIL.",
      "Forgetting to join threads or wait on children, leaving zombies or half-finished work at exit.",
      "Not handling SIGTERM, so a deploy kills the process in the middle of a write."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw a diagram of one process with three threads and a second process. Label what is shared, what is private, and how the two processes could exchange data."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a program that starts 4 threads, each incrementing a shared counter 10,000 times, with and without a lock. Print both totals and time both."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a small worker that handles SIGTERM, finishes its current job, and exits cleanly; run it under a supervisor or `docker stop` and confirm no job is cut in half."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: create a deadlock with two locks acquired in opposite orders, observe the hang, then fix it with a consistent lock order or a timeout. Also run 10,000 threads and note where the machine struggles."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page note for a service you maintain: why it uses processes or threads (or both), pool sizes and why, how it shuts down, and what to check when it hangs (thread dump, `ps`, `top`)."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between a process and a thread?",
        "answer": "A process has its own private memory and resources; threads in the same process share memory and file handles but each has its own stack. Processes give isolation, threads give cheap sharing, and the cost of sharing is the need for synchronisation."
      },
      {
        "question": "What is a race condition and how do you prevent it?",
        "answer": "A race is when the result depends on the unpredictable timing of threads touching the same data. Prevent it by not sharing mutable state, using a lock or atomic operation around the critical section, or sending messages through a queue. Then test with stress and repetition because races rarely show up once."
      },
      {
        "question": "Why might threads not speed up your Python program?",
        "answer": "CPython's GIL lets only one thread execute Python bytecode at a time, so CPU-bound code gains nothing from threads. I/O-bound work still benefits, because the GIL is released while waiting. For CPU-bound work I would use multiprocessing or a native extension."
      },
      {
        "question": "A service hangs and uses no CPU. What do you suspect and how do you check?",
        "answer": "A deadlock or all threads blocked on I/O. I take a thread dump or stack trace (for example `py-spy dump`, `jstack`, or `kill -3` on the JVM), look for threads waiting on locks or sockets, and check the downstream dependency and timeouts."
      },
      {
        "question": "How does a container stop cleanly on deploy?",
        "answer": "The runtime sends SIGTERM, waits a grace period, then SIGKILL. The app should catch SIGTERM, stop accepting work, finish or checkpoint in-flight jobs, and exit. Note that PID 1 in a container has special signal handling, so I use a proper init or make sure the app handles signals."
      },
      {
        "question": "How do you size a thread pool?",
        "answer": "For CPU-bound work, about the number of cores. For I/O-bound work, more, bounded by the downstream system's limits, memory, and rate limits. I start from a measured number, add a queue limit, and tune with load tests instead of guessing."
      }
    ],
    "relatedTopics": [
      "concurrency-and-parallelism",
      "operating-system-fundamentals",
      "environment-variables-and-processes",
      "concurrency-in-python"
    ],
    "keywords": [
      "process",
      "thread",
      "scheduler",
      "context switch",
      "race condition",
      "lock",
      "GIL",
      "deadlock"
    ]
  },
  {
    "id": "concurrency-and-parallelism",
    "title": "Concurrency and parallelism",
    "level": "beginner",
    "description": "Computer science fundamentals: handling many tasks at once versus running them at the same instant, and how to keep both under control.",
    "explanation": "**Concurrency** is structuring a program so many tasks are *in progress* at once, switching between them while some wait. **Parallelism** is tasks *literally running at the same instant* on several CPU cores. Concurrency is about dealing with lots of things; parallelism is about doing lots of things. You can have concurrency on one core (a single cook with many pots) but parallelism needs multiple cores.\n\nPick the tool by the kind of waiting:\n- **I/O-bound** work (HTTP calls, database queries, file reads) is helped by concurrency. While one request waits for the network, the program starts another. Tools: async/await, an event loop, or a thread pool.\n- **CPU-bound** work (resizing images, hashing, parsing huge files) is helped by parallelism: worker processes or threads across cores, or a faster algorithm.\n\nTwo common models. **Event loop / async** (JavaScript, Python asyncio): one thread runs tasks cooperatively; a task yields at each `await`. Cheap and no data races on shared variables, but one long synchronous computation **blocks the loop** and freezes everything. **Threads/processes**: the OS preempts them, so they can use many cores, but shared state needs locks.\n\nReal systems also need **limits**. Unbounded concurrency means 10,000 simultaneous requests to a vendor API, which triggers rate limiting (HTTP 429), exhausts sockets, or overwhelms your own memory. Use a **bounded pool** (a fixed number of workers pulling from a queue), add **timeouts**, and let failures of one task be reported without cancelling the rest. Apply **backpressure**: when work arrives faster than it completes, slow or reject the producer.\n\n**What actually goes wrong in production**\n- *Blocked event loop*: a CPU-heavy function inside an async service stalls every request. Move it to a worker thread or process, or split it into chunks.\n- *Thundering herd*: concurrency set to 'all at once' triggers vendor rate limits and cascading retries. Cap concurrency, retry with exponential backoff and jitter, and respect `Retry-After`.\n- *Silent partial failure*: with `Promise.all`, one rejection hides the other results. Use `Promise.allSettled` or per-task try/catch and report what failed.",
    "analogy": "One cook watching several pots, stirring whichever needs attention, is concurrency. Several cooks, each at their own stove, is parallelism. A kitchen with 200 pots and one door to the pantry is what happens when you forget the limit.",
    "examples": [
      {
        "title": "Concurrency speeds up waiting; a busy loop stops everything",
        "code": "const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));\nasync function timed(label, work) {\n  const start = Date.now();\n  await work();\n  console.log(label, Math.round((Date.now() - start) / 100) * 100, \"ms\");\n}\n(async () => {\n  await timed(\"sequential x5:\", async () => { for (let i = 0; i < 5; i++) await wait(100); });\n  await timed(\"concurrent x5:\", () => Promise.all([1, 2, 3, 4, 5].map(() => wait(100))));\n  const ticks = [];\n  const timer = setInterval(() => ticks.push(Date.now()), 10);\n  await wait(50);\n  const before = ticks.length;\n  const end = Date.now() + 200;\n  while (Date.now() < end) {}\n  await wait(0);\n  console.log(\"ticks during 200 ms busy loop:\", ticks.length - before);\n  clearInterval(timer);\n})();",
        "explanation": "Runnable (Node). Five 100 ms waits take about 500 ms in sequence but about 100 ms when started together, because they only wait. Then a 200 ms synchronous loop starves a 10 ms timer: it ticks about once instead of twenty times, showing the event loop cannot do anything else while your code computes.",
        "walkthrough": [
          {
            "code": "for (let i = 0; i < 5; i++) await wait(100);",
            "explanation": "Sequential: each wait starts after the last ends, so the total is the sum."
          },
          {
            "code": "await Promise.all([1, 2, 3, 4, 5].map(() => wait(100)));",
            "explanation": "Concurrent: all five waits start immediately; the total is the longest single wait."
          },
          {
            "code": "const timer = setInterval(() => ticks.push(Date.now()), 10);",
            "explanation": "A heartbeat that should fire every 10 ms if the loop is healthy."
          },
          {
            "code": "while (Date.now() < end) {}",
            "explanation": "A synchronous busy loop holds the single thread; no heartbeat can run until it ends."
          }
        ]
      },
      {
        "title": "Failure case: bounded concurrency, timeouts and partial failure",
        "code": "const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));\nlet running = 0, peak = 0;\nasync function call(id) {\n  running++; peak = Math.max(peak, running);\n  await wait(20);\n  running--;\n  if (id === 4) throw new Error(\"upstream 503 for item 4\");\n  return \"item \" + id;\n}\nfunction withTimeout(promise, ms) {\n  return Promise.race([promise, wait(ms).then(() => { throw new Error(\"timed out\"); })]);\n}\nasync function mapLimit(items, limit, task) {\n  const results = new Array(items.length);\n  let next = 0;\n  const worker = async () => {\n    while (next < items.length) {\n      const index = next++;\n      try { results[index] = { ok: await withTimeout(task(items[index]), 500) }; }\n      catch (error) { results[index] = { error: error.message }; }\n    }\n  };\n  await Promise.all(Array.from({ length: limit }, worker));\n  return results;\n}\nmapLimit([1, 2, 3, 4, 5, 6, 7, 8], 3, call).then((results) => {\n  console.log(JSON.stringify(results));\n  console.log(\"peak in flight:\", peak);\n});",
        "explanation": "Runnable (Node). Eight tasks run through 3 workers, so the peak in flight is never above 3. Each task has a 500 ms timeout, and item 4 fails without stopping the others: the result list records an `ok` or an `error` for every item, which is what you want to report back to the customer."
      }
    ],
    "howItWorks": "An event loop keeps a queue of ready callbacks. Your code runs until it awaits; the runtime registers the I/O with the OS (epoll, kqueue, IOCP), goes on to run other ready work, and resumes your function when the OS reports the I/O finished. With threads or processes, the OS scheduler places units on cores and preempts them. A bounded pool is a queue plus N workers: each worker takes the next item, runs it, and records the result, so N is a hard ceiling on parallel work and on load against the downstream.",
    "whyItExists": "I/O is slow compared to the CPU, so doing one thing at a time wastes most of the machine. Concurrency hides waiting, and parallelism uses all cores; together they turn idle time into throughput.",
    "whenToUse": "Use async or a thread pool when you make many independent network or disk calls. Use multiple processes or workers for CPU-heavy batches. Always bound concurrency, set timeouts, and report partial failures.",
    "whenNotToUse": "Do not add concurrency to code that is fast enough or that has hard ordering requirements (step 2 needs step 1's result, or writes that must be sequential). A plain loop is easier to debug.",
    "commonMistakes": [
      "Firing all requests at once with `Promise.all` over thousands of items and hitting rate limits or running out of sockets.",
      "Running CPU-heavy work on the event loop and wondering why every request is slow.",
      "Using `Promise.all` and losing which items succeeded when one fails.",
      "Retrying immediately and in lockstep instead of backing off with jitter.",
      "Having no timeout, so one hung connection blocks a worker forever."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For five tasks (resize 100 images, fetch 50 URLs, hash a large file, query a database 20 times, parse a 1 GB log) label each CPU-bound or I/O-bound and name the right tool: async, thread pool or process pool."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a `mapLimit(items, limit, task)` function in JavaScript or Python that runs at most `limit` tasks at once and returns results in input order. Test it with a fake task that records its peak concurrency."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a link checker that takes 200 URLs from a file, checks them with a concurrency of 10 and a 5-second timeout, and prints a table of status, time and failures."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: point your link checker at a stub server that returns 429 for every third request, hangs on some, and returns 500 on others. Add retry with backoff and jitter and a cap on total retries, then show that the run still finishes with an accurate failure report."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook for a bulk-sync job: chosen concurrency and why, timeouts, retry policy, what is logged per item, how to re-run only failures, and what to do when the vendor starts returning 429."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between concurrency and parallelism?",
        "answer": "Concurrency is managing many tasks in progress, typically by interleaving them while some wait. Parallelism is executing tasks simultaneously on multiple cores. Concurrency helps I/O-bound work; parallelism helps CPU-bound work."
      },
      {
        "question": "Why can one slow function freeze a Node.js server?",
        "answer": "JavaScript runs on one thread driven by an event loop. A long synchronous computation never yields, so no other request callbacks can run. I would move heavy work to a worker thread or separate process, or break it into smaller chunks."
      },
      {
        "question": "You need to call a vendor API 10,000 times. How do you design it?",
        "answer": "A bounded worker pool (say 5 to 20, tuned to their documented rate limit), a timeout per call, retries with exponential backoff and jitter honouring `Retry-After`, and per-item results. I would also make it resumable, so a failure at item 7,000 does not restart from zero."
      },
      {
        "question": "When is Promise.all a bad choice?",
        "answer": "When one failure should not hide the others, or when the list is large enough that starting everything at once causes overload. `Promise.allSettled` or a bounded pool with per-task error handling is safer, and I record which items failed."
      },
      {
        "question": "What is backpressure?",
        "answer": "A way for a slow consumer to signal the producer to slow down, so queues do not grow without limit. Examples are bounded queues, a full queue that blocks or rejects, and stream pause/resume. Without it, a burst becomes an out-of-memory crash."
      },
      {
        "question": "More workers made the job slower. Why?",
        "answer": "The bottleneck is probably elsewhere: the vendor's rate limit, a database lock, CPU saturation, or context-switch overhead. I would measure throughput against worker count, find the knee of the curve, and set concurrency just below it."
      }
    ],
    "relatedTopics": [
      "processes-and-threads",
      "cpu-ram-storage-and-i-o",
      "concurrency-in-python",
      "operating-system-fundamentals"
    ],
    "keywords": [
      "concurrency",
      "parallelism",
      "event loop",
      "async",
      "worker pool",
      "backpressure",
      "timeout",
      "rate limit"
    ]
  },
  {
    "id": "memory-management-and-garbage-collection",
    "title": "Memory management and garbage collection",
    "level": "beginner",
    "description": "Computer science fundamentals: how programs get and free memory, how garbage collection decides what is garbage, and how services still leak.",
    "explanation": "Every value your program creates (a string, an object, a buffer) lives in memory until something frees it. **Memory management** is the answer to \"who frees it, and when?\". Get it wrong and a service slowly eats RAM until the operating system (OS) kills it.\n\n- **Manual** (C, C++): you call free yourself. Forget and you get a **leak**; free too early and you get a **use-after-free** crash or security hole.\n- **Garbage collected (GC)** (JavaScript, Java, Go, C#): the runtime finds data the program can no longer reach and frees it.\n- **Reference counted** (CPython, Swift): every object counts how many references point to it and is freed at zero. Cycles (A points to B, B points to A) never reach zero, so CPython adds a separate cycle collector.\n\nThe key idea is **reachability**. A tracing GC (V8, the JVM, Go) starts from **roots** (global variables, the call stack, registers) and marks everything reachable by following references. Anything not marked is garbage. Collectors are commonly **generational**: most objects die young, so new objects are checked often and old ones rarely.\n\nThe most important sentence for a forward deployed engineer: **GC frees what is unreachable, not what is unused.** If a long-lived object still points at data you will never read again, the collector must keep it. That is a leak in a garbage-collected language.\n\n**What actually goes wrong in production:**\n- **Unbounded cache or map.** A `Map` keyed by user id grows forever; memory climbs linearly with traffic, then the container is OOM-killed (out of memory) and restarts. Fix: bound it (max entries, TTL, LRU), or use a real cache.\n- **Listeners and closures never released.** Each request adds an event listener or timer that is never removed, keeping its whole closure alive. Fix: remove listeners, clear timers, and watch for a listener-count warning.\n- **Memory limit smaller than the runtime assumes.** A JVM or Node process sizes its heap from the host, not the container, so the container cap is hit first. Fix: set the heap limit explicitly (for example the JVM max heap flag or Node `--max-old-space-size`) below the container limit, and alert on memory trend, not just crashes.",
    "analogy": "Garbage collection is a janitor who throws away anything no one is holding. If you keep a pile of old boxes on a shelf \"just in case\", the janitor must leave them alone, and the room still fills up.",
    "examples": [
      {
        "title": "Reference counting and the cycle collector (Python, runnable)",
        "language": "python",
        "code": "import gc\nimport sys\n\nclass Node:\n    pass\n\ndata = Node()\nprint(\"refs after create:\", sys.getrefcount(data) - 1)\nalias = data\nprint(\"refs after alias:\", sys.getrefcount(data) - 1)\ndel alias\nprint(\"refs after del:\", sys.getrefcount(data) - 1)\n\na, b = Node(), Node()\na.other, b.other = b, a\ndel a, b\nprint(\"cycle collector found unreachable objects:\", gc.collect() > 0)",
        "explanation": "Prints refs 1, 2, 1, then True. getrefcount itself adds a temporary reference, so the code subtracts one. The two Nodes point at each other, so their counts never hit zero after del; only the cycle collector frees them.",
        "walkthrough": [
          {
            "code": "data = Node()",
            "explanation": "One name (data) points at the new object, so its reference count is 1."
          },
          {
            "code": "alias = data",
            "explanation": "A second name points at the same object. Count is 2. No copy was made."
          },
          {
            "code": "del alias",
            "explanation": "Removing one name drops the count back to 1. The object stays alive because data still uses it."
          },
          {
            "code": "a.other, b.other = b, a",
            "explanation": "Each object now holds a reference to the other: a cycle."
          },
          {
            "code": "del a, b",
            "explanation": "Our names are gone, but each object still has one reference (from the other). Counts stay at 1, so plain reference counting cannot free them."
          },
          {
            "code": "gc.collect()",
            "explanation": "The cycle collector traces from roots, finds both unreachable, and frees them. It returns how many it found."
          }
        ]
      },
      {
        "title": "Failure case: an unbounded cache leak and the bounded fix (Node, runnable)",
        "code": "const cache = new Map();\n\nfunction handleRequest(userId) {\n  if (!cache.has(userId)) cache.set(userId, Buffer.alloc(50_000));\n  return cache.get(userId);\n}\n\nfunction boundedSet(map, key, value, maxEntries) {\n  if (map.size >= maxEntries) map.delete(map.keys().next().value);\n  map.set(key, value);\n}\n\nfor (let id = 0; id < 5000; id++) handleRequest(id);\nconsole.log(\"unbounded entries:\", cache.size, \"MB held:\", Math.round(cache.size * 50_000 / 1e6));\n\nconst bounded = new Map();\nfor (let id = 0; id < 5000; id++) boundedSet(bounded, id, Buffer.alloc(50_000), 100);\nconsole.log(\"bounded entries:\", bounded.size, \"MB held:\", Math.round(bounded.size * 50_000 / 1e6));",
        "explanation": "Prints 5000 entries / 250 MB for the unbounded cache, then 100 entries / 5 MB for the bounded one. Every cached buffer is reachable from the global Map, so the GC can never free it, and growth is proportional to distinct users. The fix evicts the oldest entry (first-in-first-out); a real LRU also refreshes entries on read."
      }
    ],
    "howItWorks": "A tracing collector runs in phases: **mark** (walk from roots, flag reachable objects), then **sweep** or **compact** (free unflagged objects, optionally slide survivors together to remove fragmentation). Generational collectors run a quick **young-generation** pass often and a heavier **old-generation** pass rarely.\n\nTo investigate a leak: watch memory over time (it should plateau under steady load), then take **heap snapshots** (Node DevTools or `--inspect`, Java heap dump, Python `tracemalloc`) at two points and diff them to see which object type grows and what retains it.",
    "whyItExists": "Manual memory management causes some of the worst bugs in software: leaks, double frees and use-after-free vulnerabilities. Garbage collection trades some CPU, memory headroom and predictability for removing a whole class of bugs. The alternative is manual management or compile-time ownership (Rust).",
    "whenToUse": "Understand GC any time you run a long-lived service (API, worker, queue consumer) where memory must stay flat for days. Reach for heap snapshots and memory limits when RAM climbs, restarts correlate with traffic, or latency spikes line up with GC pauses.",
    "whenNotToUse": "Do not tune GC settings first when memory is high. Most real problems are your code retaining data (caches, listeners, globals), and flags will not fix those. For hard real-time code, consider a language without a tracing GC.",
    "commonMistakes": [
      "Believing garbage collection means leaks are impossible. Anything still referenced from a global, cache or listener is kept forever.",
      "Using a plain Map or object as a cache with no size limit or expiry, so memory grows with every new key.",
      "Adding event listeners or timers per request and never removing them, which retains every closure they captured.",
      "Looking at one memory reading instead of a trend. A single high number may be normal heap headroom; a steady climb under constant load is the leak.",
      "Not setting a heap limit below the container limit, so the OS kills the process before the runtime can run a full collection or report an error."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain in your own words the difference between reference counting and tracing GC. Draw a small object graph with a cycle and mark which objects each approach frees without a cycle collector."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a small Node or Python script that creates objects in a loop and prints memory use (process.memoryUsage or tracemalloc). Run it with and without keeping references, and show the difference."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a tiny HTTP service that caches per-user responses with an LRU limit and a TTL, then load it and show memory stays flat."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: add a listener per request that is never removed, run a load loop, take two heap snapshots, and use the diff to find the retainer. Then run under a low heap limit and record the failure in the logs."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook titled \"Memory climbs on a customer service\". It must list what to measure first, how to take and diff a heap snapshot for your runtime, common retainers to check, how to set limits, and when to restart versus escalate."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a memory leak in a garbage-collected language?",
        "answer": "It is memory that is still reachable but no longer needed, such as entries in a cache that never evicts. The collector only frees unreachable objects, so it cannot help. The symptom is steady growth under constant load, ending in an out-of-memory kill."
      },
      {
        "question": "Why can reference counting leak but tracing GC does not leak cycles?",
        "answer": "In a cycle each object holds a reference to the other, so neither count reaches zero. A tracer asks whether anything reachable from the roots points to them, and nothing does, so it frees both. CPython adds a cycle collector to cover this gap."
      },
      {
        "question": "A customer's container restarts every few hours with exit code 137. What do you do?",
        "answer": "137 usually means the process was killed with SIGKILL, commonly by the OOM killer when memory exceeded the limit. I would graph memory over time, check whether it climbs or spikes, compare the heap limit to the container limit, and take heap snapshots to find the growing type. I do not call it fixed until the retainer is found."
      },
      {
        "question": "How does a tracing garbage collector decide what to free?",
        "answer": "It marks everything reachable from the roots (globals, stack, registers) and frees or compacts the rest."
      },
      {
        "question": "Latency spikes every minute in a Java service. How do you tell if GC is responsible?",
        "answer": "Turn on GC logging and line up pause times with the latency spikes. If pauses match, look at allocation rate and heap sizing before changing collectors. If they do not match, GC is not the cause and I look at downstream calls or locks instead."
      },
      {
        "question": "When would you choose a language without a tracing GC for part of a system?",
        "answer": "When pause times or memory footprint must be strictly bounded, such as embedded work, latency-critical data paths or very dense workloads. The cost is more engineering effort and, in manual languages, more risk of memory bugs. For most business integrations the productivity of GC wins."
      }
    ],
    "relatedTopics": [
      "stack-and-heap",
      "processes-and-threads",
      "operating-system-fundamentals",
      "environment-variables-and-processes"
    ],
    "keywords": [
      "garbage collection",
      "memory leak",
      "reference counting",
      "heap snapshot",
      "OOM killer",
      "generational GC",
      "retainer"
    ]
  },
  {
    "id": "stack-and-heap",
    "title": "Stack and heap",
    "level": "beginner",
    "description": "Computer science fundamentals: the two memory areas a program uses, how they differ, and why deep recursion crashes.",
    "explanation": "A running program uses two main memory areas, and knowing which one holds your data explains many bugs.\n\n- **Stack**: one per thread. Each function call pushes a **frame** holding its arguments, local variables and the return address; returning pops it. Allocation is just moving a pointer, so it is very fast, and cleanup is automatic. The stack is small and has a fixed maximum size (commonly around 1 MB to 8 MB depending on OS and thread settings).\n- **Heap**: a large shared pool for data that must outlive a function call or whose size is not known in advance (objects, arrays, strings). Allocation needs bookkeeping, so it is slower, and someone must free it (you, or the garbage collector).\n\nIn languages like JavaScript, Python and Java, almost all objects live on the heap, and variables hold **references** (pointers) to them. Small primitive values may sit directly in a stack frame or be handled by the engine in ways you cannot see, so treat \"primitives on the stack, objects on the heap\" as a useful model, not a guarantee.\n\nTwo different failures follow. A **stack overflow** happens when calls nest too deeply (usually unbounded recursion) and the stack runs out; the runtime throws an error such as RangeError in JavaScript or RecursionError in Python, or the process crashes in native code. An **out-of-memory** error happens when the heap is exhausted. They look similar in logs but have different fixes.\n\n**What actually goes wrong in production:**\n- **Recursive parser blows up on hostile input.** A deeply nested JSON or a long linked structure from a customer file overflows the stack and crashes the worker. Fix: cap nesting depth at the edge, or rewrite iteratively with your own stack (stored on the heap).\n- **Huge allocation per request.** Reading a whole 2 GB upload into one buffer exhausts the heap for everyone. Fix: stream, cap sizes, and reject early.\n- **Many threads, each with a big stack.** Hundreds of threads reserve a lot of stack memory. Fix: use a bounded pool or async I/O.",
    "analogy": "The stack is a pile of sticky notes: you add one when you start a task and remove it when done, always the top one. The heap is a big warehouse: you can store things of any size for as long as you like, but you need a clerk (or you) to track and clear it.",
    "examples": [
      {
        "title": "Recursion hits the stack limit; a loop with its own stack does not (Python, runnable)",
        "language": "python",
        "code": "import sys\n\ndef count_down(n):\n    if n == 0:\n        return 0\n    return count_down(n - 1)\n\nprint(\"recursion limit:\", sys.getrecursionlimit())\ntry:\n    count_down(100000)\nexcept RecursionError as error:\n    print(\"stack overflow caught:\", type(error).__name__)\n\ndef count_down_loop(n):\n    pending = [n]\n    while pending:\n        current = pending.pop()\n        if current > 0:\n            pending.append(current - 1)\n    return 0\n\nprint(\"loop version handled 100000:\", count_down_loop(100000) == 0)",
        "explanation": "Prints the limit (1000 by default), then the caught RecursionError, then True. Python guards the stack with a recursion limit rather than letting the C stack crash. The loop version keeps its pending work in a list, which lives on the heap, so depth is limited by memory instead of stack size.",
        "walkthrough": [
          {
            "code": "def count_down(n): ... return count_down(n - 1)",
            "explanation": "Each call pushes a new frame onto the stack and none can return until the deepest call finishes."
          },
          {
            "code": "sys.getrecursionlimit()",
            "explanation": "Python caps nesting (default 1000) so a runaway function raises an error instead of crashing the interpreter."
          },
          {
            "code": "except RecursionError",
            "explanation": "Calling 100000 deep exceeds the cap; the error is catchable, which is how you survive it in a service."
          },
          {
            "code": "pending = [n]",
            "explanation": "The loop version replaces the call stack with an explicit list. A list's storage is on the heap and can grow far larger."
          },
          {
            "code": "while pending: ... pop() ... append()",
            "explanation": "Each iteration does the same work one frame would have done, using constant stack depth."
          }
        ]
      },
      {
        "title": "Failure case: a 1M-node list on the heap, summed with a loop vs recursion (Node, runnable)",
        "code": "function frames(n) {\n  try {\n    return frames(n + 1);\n  } catch (error) {\n    return { depth: n, error: error.constructor.name };\n  }\n}\nconst result = frames(0);\nconsole.log(\"overflow caught:\", result.error, \"after more than 1000 frames:\", result.depth > 1000);\n\nfunction sumList(node) {\n  let total = 0;\n  while (node) {\n    total += node.value;\n    node = node.next;\n  }\n  return total;\n}\nlet head = null;\nfor (let i = 1; i <= 1_000_000; i++) head = { value: 1, next: head };\nconsole.log(\"heap-allocated list of 1M nodes, summed iteratively:\", sumList(head));\n\nfunction sumRecursive(node) {\n  return node ? node.value + sumRecursive(node.next) : 0;\n}\ntry {\n  sumRecursive(head);\n} catch (error) {\n  console.log(\"same list, recursive:\", error.name, error.message);\n}",
        "explanation": "A million small objects fit easily on the heap, and the loop walks them with constant stack. The recursive version needs a million frames and throws RangeError (Maximum call stack size exceeded). Exact depth varies by engine and version, so the code only checks that it is large."
      }
    ],
    "howItWorks": "On a call, the CPU pushes a frame (arguments, locals, return address) and moves the **stack pointer**. On return it moves the pointer back, so the frame's memory is instantly reusable. This last-in-first-out order is why the stack is fast and needs no cleanup logic.\n\nHeap allocation asks an allocator for a block, tracks free blocks, and returns a pointer. Over time the heap can **fragment**: plenty of free memory in total, but not in one large enough piece.",
    "whyItExists": "Function calls need cheap, automatic, strictly nested storage, which a stack gives. Data that outlives a call or has dynamic size needs flexible storage, which a heap gives. The split trades speed and simplicity (stack) against flexibility and lifetime control (heap); a single area could not do both well.",
    "whenToUse": "Think about stack versus heap when handling untrusted nested input (parsers, tree walks), debugging crashes with \"stack overflow\" or \"out of memory\", sizing thread pools, or deciding whether to stream data rather than load it whole.",
    "whenNotToUse": "Do not micro-optimize where values live in JavaScript, Python or Java; the runtime decides. Spend that effort on input limits and streaming. Only low-level work (C, Rust) usually needs explicit control.",
    "commonMistakes": [
      "Treating a stack overflow and an out-of-memory error as the same problem. One is call depth, the other is total heap use, and they need different fixes.",
      "Recursing over data a customer controls (nested JSON, directory trees, linked data) without a depth limit.",
      "Raising the stack size flag as the first fix instead of making the recursion iterative or bounding the input.",
      "Assuming copying a variable copies the object. You copy the reference, so both names change the same data.",
      "Creating one thread per connection, with each reserving its own stack, instead of a bounded pool or async I/O."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the stack and heap for a program where main calls a function that builds a list of three objects and returns it. Label frames, references and which parts survive after the call returns."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a recursive function that computes the depth of a nested list, find the nesting depth at which it fails in your language, then rewrite it iteratively with an explicit stack and compare."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a small JSON validator for customer files that rejects nesting deeper than a configured limit and files larger than a size cap, returning clear error messages instead of crashing."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: feed a recursive parser 100000 levels of nesting, and separately allocate buffers until you hit the heap limit. Record the exact error text, exit code and log line for each so you can recognize them on a customer machine."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record on \"how we protect workers from hostile or huge input\". It must cover depth limits, size caps, streaming versus loading, the error each limit returns, and how you tested them."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between the stack and the heap?",
        "answer": "The stack holds per-call frames (locals, return addresses), is fast, automatic and small. The heap holds objects that outlive a call or have dynamic size, is larger and slower, and needs a free mechanism such as GC. Each thread has its own stack; all threads share the heap."
      },
      {
        "question": "What causes a stack overflow and how do you fix it?",
        "answer": "Calls nest so deep, usually through unbounded or very deep recursion, that the frames exceed the stack size. Fix by adding a base case or depth limit, converting to an iterative loop with an explicit stack on the heap, or bounding the input. Increasing the stack size only postpones the problem."
      },
      {
        "question": "Where do JavaScript objects live?",
        "answer": "In practice on the heap, with variables holding references. Engines may optimize short-lived values, so you should not rely on exact placement. What matters is lifetime: if a reference escapes the function, the data must survive."
      },
      {
        "question": "A customer's import job crashes on certain files with a stack overflow. How do you investigate?",
        "answer": "I get the failing file and reproduce locally, then read the trace to find the recursive function. I check whether the file is unusually deeply nested or cyclic. I then add a depth limit with a clear error and, if legitimate depth is needed, rewrite the traversal iteratively, with a regression test using a generated deep input."
      },
      {
        "question": "Why does each thread have its own stack but share a heap?",
        "answer": "A stack records one flow of execution, so it cannot be shared. The heap holds shared data, so concurrent writes need synchronization."
      },
      {
        "question": "How would you process a 5 GB file on a machine with 2 GB of RAM?",
        "answer": "Stream it in chunks or lines so only a small window is on the heap at once, and keep per-chunk work bounded. I would avoid reading it whole or building a huge in-memory structure, and write results incrementally. If I need aggregation, I would use bounded state or an external sort or database."
      }
    ],
    "relatedTopics": [
      "memory-management-and-garbage-collection",
      "processes-and-threads",
      "how-computers-execute-programs",
      "operating-system-fundamentals"
    ],
    "keywords": [
      "stack overflow",
      "heap",
      "call stack",
      "stack frame",
      "recursion",
      "out of memory",
      "escape analysis"
    ]
  },
  {
    "id": "operating-system-fundamentals",
    "title": "Operating system fundamentals",
    "level": "beginner",
    "description": "Computer science fundamentals: processes, system calls, file descriptors and limits, and how the OS shapes your service's behavior.",
    "explanation": "The **operating system (OS)** sits between your code and the hardware. It shares one CPU, one pool of RAM and many devices between many programs, and keeps them from harming each other. The **kernel** is the privileged core that does this work; your code runs in **user space** and asks the kernel for help through **system calls** (open a file, read a socket, create a process).\n\nConcepts a forward deployed engineer uses constantly:\n- **Process**: a running program with its own virtual address space, file descriptors, environment and process id (PID). It has a parent, and when it ends it returns an **exit code** (0 means success by convention).\n- **Scheduler**: decides which thread runs on which CPU core and for how long. When there are more runnable threads than cores they take turns, which is why a busy machine slows everything down.\n- **Virtual memory**: each process sees its own address space; the OS maps it to physical RAM, and may swap pages to disk. Memory pressure shows up as swapping and slowness, or as the **OOM killer** terminating a process.\n- **File descriptor (FD)**: a small integer the kernel gives you for an open file, socket or pipe. On Unix, \"everything is a file\" means the same read and write calls work across them.\n- **Signals**: messages to a process. SIGTERM asks it to shut down gracefully; SIGKILL cannot be caught and ends it immediately.\n\n**What actually goes wrong in production:**\n- **File descriptor leak.** A handler opens a socket or file and forgets to close it on an error path. After a few hours the process hits its limit and every new connection fails with EMFILE (\"Too many open files\"). Fix: close in finally or context managers, monitor FD count, raise the limit only after fixing the leak.\n- **Ungraceful shutdown.** The orchestrator sends SIGTERM, the app ignores it, and after the grace period SIGKILL cuts off in-flight work. Fix: handle SIGTERM: stop new work, finish current requests, exit.\n- **Zombie processes.** A parent never reads its children's exit status. Fix: wait on children, or use a minimal init process.",
    "analogy": "The OS is a building manager. Tenants (programs) cannot touch the wiring or each other's rooms; they file requests at the front desk (system calls), and the manager hands out space, keys and time slots, and evicts anyone who breaks the rules.",
    "examples": [
      {
        "title": "Spawn a child process, read its exit code, send it a signal (Python, runnable)",
        "language": "python",
        "code": "import os\nimport subprocess\nimport sys\n\nprint(\"parent pid:\", os.getpid())\nchild = subprocess.run(\n    [sys.executable, \"-c\", \"import os; print('child pid', os.getpid(), 'parent', os.getppid()); raise SystemExit(3)\"],\n    capture_output=True,\n    text=True,\n)\nprint(child.stdout.strip())\nprint(\"exit code:\", child.returncode)\n\nkilled = subprocess.Popen([sys.executable, \"-c\", \"import time; time.sleep(30)\"])\nkilled.terminate()\nprint(\"killed by SIGTERM, returncode:\", killed.wait())",
        "explanation": "The child reports its own PID and its parent's PID (the first process), exits with 3, and the parent reads that code. The second child sleeps; terminate() sends SIGTERM, and wait() returns -15, because on Unix Python reports death-by-signal as the negative signal number. PIDs differ on each run, and this assumes macOS or Linux.",
        "walkthrough": [
          {
            "code": "os.getpid()",
            "explanation": "Asks the kernel for this process's id. Every process has a unique PID."
          },
          {
            "code": "subprocess.run([...])",
            "explanation": "Creates a new process (the OS forks and execs a new Python interpreter) and waits until it ends."
          },
          {
            "code": "os.getppid()  (in the child)",
            "explanation": "The child's parent id equals the parent's PID, showing the parent-child link the OS tracks."
          },
          {
            "code": "child.returncode",
            "explanation": "The child's exit code (3). Convention: 0 means success, nonzero means failure; scripts and orchestrators rely on this."
          },
          {
            "code": "killed.terminate(); killed.wait()",
            "explanation": "SIGTERM ends the sleeping child. The negative returncode (-15) tells you it died from a signal rather than exiting normally."
          }
        ]
      },
      {
        "title": "Failure case: running out of file descriptors and recovering (Python, runnable)",
        "language": "python",
        "code": "import errno\nimport os\nimport resource\n\nsoft, hard = resource.getrlimit(resource.RLIMIT_NOFILE)\nresource.setrlimit(resource.RLIMIT_NOFILE, (64, hard))\nopened = []\ntry:\n    while True:\n        opened.append(open(os.devnull))\nexcept OSError as error:\n    print(\"failed after\", len(opened), \"files:\", errno.errorcode[error.errno])\nfinally:\n    for handle in opened:\n        handle.close()\n\nwith open(os.devnull) as handle:\n    print(\"after closing, open works again, fd:\", handle.fileno())",
        "explanation": "Lowers this process's open-file limit to 64 (this works on Unix without special rights, as long as 64 is not above the hard limit), then opens files without closing until the kernel refuses with EMFILE. The exact count varies because a few descriptors are already in use. Closing the handles frees the slots, which is why a leak builds slowly and then fails suddenly."
      }
    ],
    "howItWorks": "A system call switches the CPU from user mode to kernel mode, the kernel checks permissions and does the work (read from disk, send on a network card), then returns the result. The kernel keeps a **process table** (PID, state, open FDs, memory map).\n\nStarting a process on Unix is usually **fork** (clone the current process) followed by **exec** (replace it with a new program). The parent can **wait** for the child to collect its exit status. A child never waited on stays a **zombie** process-table entry.",
    "whyItExists": "Without an OS every program would have to drive hardware directly and trust all others not to overwrite its memory. The OS provides isolation, sharing and one consistent interface (processes, files, sockets). The cost is overhead per system call and context switch.",
    "whenToUse": "Apply OS knowledge whenever behavior cannot be explained by your code: processes dying, \"Too many open files\", slow machines (CPU, memory, disk or I/O wait), shutdown handling in containers, and permissions or port-binding failures on a customer host.",
    "whenNotToUse": "Do not reach for OS-level tuning (ulimits, kernel parameters) before checking application causes such as leaks and slow queries. Tuning without a measurement hides the problem. On managed platforms many OS knobs are not yours to change.",
    "commonMistakes": [
      "Raising the open-files limit to \"fix\" EMFILE without finding the descriptor leak, so the failure just arrives later.",
      "Ignoring SIGTERM, so deployments cut requests off after the grace period with SIGKILL.",
      "Reading an exit code of 137 as an application error. It commonly means SIGKILL (128 + 9), often from the OOM killer or an orchestrator, not an exception in your code.",
      "Starting child processes and never waiting on them, leaving zombies.",
      "Assuming a container is a small virtual machine. It shares the host kernel, so kernel limits and noisy neighbors still apply."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain the difference between a program, a process and a thread, and name three things the kernel keeps per process. Draw the path of a read call from your code to the disk and back."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a script that starts three child processes, one exits 0, one exits 1 and one is killed by a signal, and prints a table of each child's PID and how it ended."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: write a small worker that handles SIGTERM by finishing the current job and exiting cleanly with code 0, and a wrapper script that sends the signal and proves no job is lost."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: leak file descriptors in a loop until EMFILE, then run under a memory cap until the process is killed. Record the exact error message and exit code for each, and show how you would spot each one in a customer's logs and with a process-inspection command."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook \"Service behaves strangely on the customer host\". It must list first checks (CPU, memory, disk, FDs, ports, recent kills), the commands for each, how to read exit codes and signals, and when to escalate."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a system call?",
        "answer": "It is how user-space code asks the kernel to do something privileged, such as reading a file, opening a socket or creating a process. The CPU switches into kernel mode, the kernel checks permissions and acts, then returns. Library functions like open or fetch ultimately rely on them."
      },
      {
        "question": "What is the difference between a process and a thread?",
        "answer": "A process has its own address space and resources and is isolated from others. Threads live inside one process and share its memory and open files, so they communicate cheaply but need synchronization. A crash in one thread can take down the whole process."
      },
      {
        "question": "What do SIGTERM and SIGKILL mean, and why does it matter for deployments?",
        "answer": "SIGTERM is a polite request to stop that the process can catch and use to finish in-flight work. SIGKILL cannot be caught and ends the process immediately. Orchestrators send SIGTERM, wait a grace period, then SIGKILL, so a service that ignores SIGTERM loses requests on every deploy."
      },
      {
        "question": "Your service logs \"Too many open files\" after running for a day. What do you do?",
        "answer": "That is EMFILE: the process hit its descriptor limit. I check the open FD count over time and list what they are (sockets, files, pipes) to find the leak, usually a path where close is skipped on error. I fix that with finally or context managers first, and raise the limit only if the legitimate peak needs it."
      },
      {
        "question": "A container exits with code 137. What does that tell you?",
        "answer": "Commonly it means the process received SIGKILL (128 + 9). The usual causes are the kernel's out-of-memory killer hitting the container's memory limit or the orchestrator force-killing after a shutdown timeout. I would check memory graphs and the orchestrator's events before touching application code."
      },
      {
        "question": "Why is a container not a virtual machine?",
        "answer": "A VM runs its own guest kernel on virtualized hardware. A container is a normal process on the host kernel, isolated with namespaces and limited with cgroups. Containers are lighter but share the host kernel, so isolation is weaker."
      }
    ],
    "relatedTopics": [
      "processes-and-threads",
      "file-systems-and-permissions",
      "environment-variables-and-processes",
      "linux-fundamentals",
      "cpu-ram-storage-and-i-o"
    ],
    "keywords": [
      "kernel",
      "system call",
      "process",
      "file descriptor",
      "signals",
      "SIGTERM",
      "OOM killer",
      "EMFILE"
    ]
  },
  {
    "id": "linux-fundamentals",
    "title": "Linux fundamentals",
    "level": "beginner",
    "description": "Computer science fundamentals: the Linux commands, pipes, exit codes and habits you need to work safely on customer servers.",
    "explanation": "Most customer servers run **Linux**, and you will often be handed a terminal on a machine you do not know, with limited time and no room for mistakes. The goal is not memorizing hundreds of commands; it is a small toolkit used with a clear method: **look, narrow down, then change**.\n\nCore toolkit by job:\n- **Navigate and read**: `pwd`, `ls -la`, `cd`, `cat`, `less`, `head`, `tail -f` (follow a log).\n- **Search and filter**: `grep`, `awk`, `sort`, `uniq`, `wc`, `find`.\n- **Processes**: `ps aux`, `top`, `kill` (default SIGTERM), `systemctl status` and `journalctl -u <service>` on systemd machines.\n- **Resources**: `df -h` (disk), `free -h` (memory), `ss -tlnp` (listening ports), `lsof -p <pid>` (open files).\n- **Network and remote**: `curl -v`, `ssh`, `scp`.\n- **Permissions**: `chmod`, `chown`, `sudo`, and the `rwx` bits for owner, group and others.\n\nThe superpower is the **pipe**: `a | b` sends the output of `a` into `b`. Small single-purpose tools chained together answer questions fast (\"which IPs caused 500 errors?\"). Every command also returns an **exit code**: 0 is success, nonzero is failure. Scripts and `&&` / `||` depend on it, and `$?` holds the last one.\n\nSafe habits on a customer box: read before you write (`ls`, `cat`, `grep` change nothing); prefer `tail`, `less` and copies over editing live files; never run a destructive command (`rm -rf`, `chmod -R`, `kill -9`) until you have printed what it would match; keep a note of every change you make so you can undo it;. Flags differ between distributions, so check `man <command>`.\n\n**What actually goes wrong in production:**\n- **Disk full.** The app fails writing logs or temp files with \"No space left on device\". Check `df -h`, then find big directories with `du -sh * | sort -h`, and also check `df -i` because running out of inodes (file entries) looks the same. Fix: rotate or compress logs, never blindly delete files an app has open.\n- **Script that keeps going after an error.** A deploy script runs `cd /app && rm -rf *` where the `cd` silently failed, wiping the wrong directory. Fix: `set -euo pipefail`, quote variables, and test with echo first.\n- **Permission denied after a deploy.** Files created by root cannot be read by the service user. Fix: check `ls -l` and the service's user, then set ownership and the minimum permissions needed, not 777.",
    "analogy": "The Linux command line is a set of simple kitchen tools: knife, peeler, pot. Alone each does one small job; chained with pipes they cook a full meal. And like a stranger's kitchen, you look around and ask before you touch the stove.",
    "examples": [
      {
        "title": "Answer a question with a pipeline (bash, runnable)",
        "language": "bash",
        "code": "printf '10.0.0.1 GET /api 200\\n10.0.0.2 GET /api 500\\n10.0.0.1 GET /login 200\\n10.0.0.3 GET /api 500\\n' > access.log\ngrep ' 500$' access.log | awk '{print $1}' | sort | uniq -c | sort -rn",
        "explanation": "Creates a tiny fake log in the current directory, then counts which client IPs produced a 500 response. It prints one line for 10.0.0.2 and one for 10.0.0.3, each with a count of 1 (tie order may vary). On a real server run only the second line, after checking the log format with head.",
        "walkthrough": [
          {
            "code": "printf '...\\n' > access.log",
            "explanation": "Writes four log lines to a file. > replaces the file, so use it carefully on real paths."
          },
          {
            "code": "grep ' 500$' access.log",
            "explanation": "Keeps only lines ending in a space then 500 ($ means end of line), so a path containing 500 will not match by accident."
          },
          {
            "code": "| awk '{print $1}'",
            "explanation": "Takes the first space-separated field of each line, the client IP."
          },
          {
            "code": "| sort | uniq -c",
            "explanation": "uniq only collapses adjacent duplicates, so sort first; -c prefixes each distinct IP with its count."
          },
          {
            "code": "| sort -rn",
            "explanation": "Sorts numerically, biggest count first, so the noisiest clients are at the top."
          }
        ]
      },
      {
        "title": "Failure case: a safe script stops at the first real error (bash, runnable)",
        "language": "bash",
        "code": "set -euo pipefail\nworkdir=$(mktemp -d)\ntrap 'rm -rf \"$workdir\"' EXIT\nprintf 'a\\nb\\n' > \"$workdir/input.txt\"\nstatus=0\ngrep -q 'zzz' \"$workdir/input.txt\" || status=$?\necho \"grep exit code: $status\"\nmissing=$(cat \"$workdir/nope.txt\" 2>/dev/null || echo \"none\")\necho \"fallback: $missing\"\ncat \"$workdir/nope.txt\"\necho \"never reached\"",
        "explanation": "Prints grep exit code 1 (grep returns 1 for no match, which is not a crash, so the script captures it on purpose), then fallback none, then cat prints its error and the script exits with status 1 without printing the last line. set -e stops on failure, -u rejects unset variables, pipefail makes a pipeline fail if any stage fails, and the trap deletes the temp directory however the script ends. Run it as a file, not pasted into an interactive shell, where set -e would close that shell."
      }
    ],
    "howItWorks": "The **shell** (bash, zsh) reads a line, expands it (variables, globs like `*.log`, quotes), and starts each command as a process. For a pipe it connects one process's standard output (**stdout**) to the next one's standard input (**stdin**); **stderr** is a separate stream for errors, which is why `2>&1` and `2>/dev/null` exist. When the command ends, the shell stores its exit code in `$?`.\n\nEverything is a file in a single tree starting at `/`: configuration in `/etc`, logs in `/var/log` (or the journal on systemd machines), per-process information in `/proc`, temporary files in `/tmp`. Permissions are three triples (owner, group, others) of read, write and execute, checked by the kernel on every access.",
    "whyItExists": "The Unix design of small tools that read and write plain text and compose through pipes lets you answer new questions without writing a program. A terminal is also the one interface present on nearly every server, even locked-down ones. Graphical admin tools are slower to script and often unavailable.",
    "whenToUse": "Use the command line for inspecting logs and processes, checking disk, memory and ports, quick data slicing, automating repeatable setup steps, and any time you must diagnose a customer machine over SSH.",
    "whenNotToUse": "Do not write long, branching business logic in shell; past a few dozen lines, use Python or Node. Do not run commands you have not read, and do not edit production by hand when the change belongs in a deploy pipeline.",
    "commonMistakes": [
      "Running a destructive command (rm -rf, chmod -R, kill -9) without first listing what it will affect with ls, echo or find.",
      "Forgetting to quote variables, so a path with a space or an empty value turns rm -rf \"$dir\"/* into something dangerous.",
      "Writing scripts without set -euo pipefail, so they continue after a failed step and report success.",
      "Using chmod 777 to make a permission error disappear instead of fixing ownership and the minimum needed access.",
      "Deleting log files an app still has open, which does not free disk space until the process restarts. Truncate or rotate instead."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify each command as read-only or changing: ls -l, tail -f app.log, chmod 600 key, grep -r token ., mv a b, curl -I url, kill 123. For each changing one, say how you would undo it."
      },
      {
        "difficulty": "Medium",
        "prompt": "Given a web server access log (generate a sample), write one pipeline for each: top 5 requested paths, count of each status code, and the slowest 10 requests if the log has a duration field."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: write a bash health-check script for a service that checks disk usage, memory, that a port is listening and that an HTTP endpoint returns 200, and exits nonzero with a clear message on the first problem."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose in a throwaway VM or container: fill a small disk, remove read permission from a config file, and kill a service with SIGKILL. For each, record the symptom the app shows, the commands you used to diagnose it and the fix."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page \"first 15 minutes on a customer server\" checklist. It must list the safe read-only commands in order, what each result tells you, what you must ask permission before running, and how you record your actions."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does the pipe operator do?",
        "answer": "It connects the standard output of one command to the standard input of the next, so small tools can be chained into a processing pipeline. Errors go to stderr, which is not piped unless you redirect it. Each stage runs as its own process at the same time."
      },
      {
        "question": "How do you find out why a service will not start on a systemd Linux host?",
        "answer": "I run systemctl status for the unit to see its state and recent lines, then journalctl -u for the full logs. Common causes are a bad config, a port already in use (check with ss), wrong file permissions or user, or a missing environment variable. I fix the cause, not just restart it repeatedly."
      },
      {
        "question": "The disk shows 100% full. What do you check and in what order?",
        "answer": "I confirm with df -h and df -i, since inodes can run out too. Then I find the largest directories with du, usually logs or temp files, and check for deleted-but-open files with lsof. I free space by rotating or compressing and tell the customer before deleting anything, because it is their data."
      },
      {
        "question": "What do the permission bits rwxr-x--- mean?",
        "answer": "The owner can read, write and execute; the group can read and execute; everyone else has no access. In octal that is 750. For a directory, execute means you can enter it."
      },
      {
        "question": "A teammate wants you to run a one-line cleanup script from a chat message on a production box. What do you do?",
        "answer": "I read every part first and run it in a dry form, replacing deletes with echo or ls to see what it would touch. I check it on a non-production or copy if possible, back up or record state, and get the customer's approval for anything destructive. Pasting unread commands as root is how outages start."
      },
      {
        "question": "When do you stop using shell and write a real program?",
        "answer": "When the script needs branching logic, data structures, retries, parsing beyond simple text, or tests, usually after a few dozen lines. Shell's error handling is weak and quoting bugs are easy. A Python or Node script is more readable, testable and safer for the customer to maintain after handover."
      }
    ],
    "relatedTopics": [
      "file-systems-and-permissions",
      "operating-system-fundamentals",
      "environment-variables-and-processes",
      "processes-and-threads"
    ],
    "keywords": [
      "linux",
      "bash",
      "pipes",
      "exit code",
      "permissions",
      "systemctl",
      "journalctl",
      "disk usage"
    ]
  },
  {
    "id": "file-systems-and-permissions",
    "title": "File systems and permissions",
    "level": "beginner",
    "description": "Computer science fundamentals: how files are organized, who may touch them, and how to debug \"permission denied\" on a customer's server.",
    "explanation": "A **file system** organizes bytes on disk into files and folders under one root, `/` on Linux. Each file is described by an **inode**: a record holding its size, owner, group, permission bits and where its data lives. A folder is just a file that maps names to inodes.\n\nPermissions are three sets of three bits: **owner** (user), **group**, and **other**. Each set has **r** (read), **w** (write) and **x** (execute). `-rwxr-x---` means owner all, group read+execute, others nothing. Octal shorthand adds read=4, write=2, execute=1 per set, so `750` is the same thing and `600` is owner read/write only.\n\nThe same bits mean something different on folders, and this is what trips people up:\n- **r** on a folder: you may list its names.\n- **w** on a folder: you may create, rename and delete entries inside it (even files you do not own, unless the sticky bit is set, as on `/tmp`).\n- **x** on a folder: you may traverse it, meaning open anything inside by path. Without x on every parent folder, a readable file is still unreachable.\n\nTwo more facts a senior knows. **root** (user id 0) bypasses these checks, so a service running as root hides permission bugs that appear the day someone fixes it. And a process runs as one user plus its groups, so \"who is it running as?\" (`id`, `ps -o user`, the systemd `User=` line, the container's `USER`) is the first question, not \"what is the file's mode?\".\n\n**What actually goes wrong in production**\n1. **Service cannot read its config or key.** Cause: file owned by root with mode 600 while the service runs as `app`. Fix: `chown root:app` and `chmod 640`, not 777.\n2. **Readable file, still denied.** Cause: a parent folder lacks the x bit for the service user (common after copying a tree with a restrictive umask). Fix: `namei -l /full/path` shows every component's mode.\n3. **Deploy works as root, fails as the service user, or writes break after a container restart.** Cause: files created by root in a mounted volume, or a volume owned by a different numeric uid than the container user. Fix: align uid/gid (`chown`, or `fsGroup` in Kubernetes), and run the smoke test as the real service user.\n\nThe **umask** sets the default mode of new files (022 turns 666 into 644). Create private files with a tight mode from the start; chmod afterwards leaves a window where others can read them. When the bits look right and access is still denied, suspect ACLs or SELinux/AppArmor.",
    "analogy": "A building with keycards: the folder is a corridor and the file is a room. The x bit is the card that lets you walk down the corridor at all, r lets you look in the room, w lets you rearrange it.",
    "examples": [
      {
        "title": "Create a private file and watch the mode change",
        "code": "const fs = require(\"fs\");\nconst os = require(\"os\");\nconst path = require(\"path\");\nconst dir = fs.mkdtempSync(path.join(os.tmpdir(), \"perm-\"));\nconst file = path.join(dir, \"key.txt\");\nfs.writeFileSync(file, \"secret\", { mode: 0o600 });\nconst show = () => (fs.statSync(file).mode & 0o777).toString(8);\nconsole.log(\"created with\", show());\nfs.chmodSync(file, 0o640);\nconsole.log(\"after chmod 640:\", show());\nfs.chmodSync(file, 0o777);\nconsole.log(\"after chmod 777:\", show(), \"(anyone can now rewrite it)\");\nfs.rmSync(dir, { recursive: true });",
        "explanation": "Runnable in Node. The file is created as 600 so it is never briefly readable by others, loosened to 640 (group can read, a sane choice for a service group), then to 777 to show what the anti-pattern looks like.",
        "walkthrough": [
          {
            "code": "fs.mkdtempSync(path.join(os.tmpdir(), \"perm-\"))",
            "explanation": "Make a unique scratch folder so the demo never touches real files."
          },
          {
            "code": "fs.writeFileSync(file, \"secret\", { mode: 0o600 })",
            "explanation": "Set the mode at creation time. The umask can only remove bits, so 600 stays 600."
          },
          {
            "code": "fs.statSync(file).mode & 0o777",
            "explanation": "stat returns file type and permission bits in one number; the mask keeps only the permission bits and toString(8) prints them in octal."
          },
          {
            "code": "fs.chmodSync(file, 0o640)",
            "explanation": "Grant the group read access."
          },
          {
            "code": "fs.chmodSync(file, 0o777)",
            "explanation": "Everyone can now read and rewrite it."
          }
        ]
      },
      {
        "title": "Failure case: readable file, folder missing x (turns \"denied\" into a clear message)",
        "code": "const fs = require(\"fs\");\nconst os = require(\"os\");\nconst path = require(\"path\");\nconst dir = fs.mkdtempSync(path.join(os.tmpdir(), \"perm-\"));\nconst file = path.join(dir, \"app.conf\");\nfs.writeFileSync(file, \"port=8080\");\n\nfunction readConfig() {\n  try {\n    return fs.readFileSync(file, \"utf8\");\n  } catch (error) {\n    if (error.code !== \"EACCES\") throw error;\n    const mode = (fs.statSync(dir).mode & 0o777).toString(8);\n    return \"permission denied: folder \" + dir + \" has mode \" + mode + \"; it needs the x bit for user \" + os.userInfo().username;\n  }\n}\n\nfs.chmodSync(dir, 0o600);\nconsole.log(\"no x on folder:\", readConfig());\nfs.chmodSync(dir, 0o700);\nconsole.log(\"with x on folder:\", readConfig());\nfs.rmSync(dir, { recursive: true });",
        "explanation": "Runnable in Node as a normal user. The config file is fine, but the folder has mode 600 so there is no x bit and the read fails with EACCES. The handler catches only that code, rethrows anything else, and reports the folder mode. Running as root skips the failure."
      }
    ],
    "howItWorks": "When a process calls `open(\"/srv/app/conf/app.conf\")`, the kernel walks the path one component at a time. For each folder it checks the x bit against the process's user and groups, then looks up the next name. At the last component it checks r or w against the requested access. The first failing check returns **EACCES** (\"permission denied\"); a missing name returns **ENOENT**, so a hidden folder can look like a missing file.\n\nThe check picks exactly one set of bits: if you are the owner, only the owner bits apply (even if \"other\" is more generous); otherwise if you are in the file's group, the group bits; otherwise other. A mode change applies on the next open; already-open descriptors keep their access.",
    "whyItExists": "Many users and services share one machine, and a bug or a compromised service must not read another's secrets or overwrite its files. Permission bits are the cheap, always-on baseline; the alternatives (ACLs, containers, SELinux) add finer control at the cost of complexity.",
    "whenToUse": "Reason about permissions whenever you deploy a service, mount a volume, ship a key or config file, or see EACCES in a log. Give each service its own user and the least access it needs.",
    "whenNotToUse": "Do not use file modes as the only protection for high-value secrets; use a secret manager or encrypted storage, since anyone with root or a backup copy bypasses the bits. Do not reach for chmod 777 or run as root to silence an error.",
    "commonMistakes": [
      "Using chmod 777 (or -R 777) to make an error disappear; the right fix is the correct owner, group or mode on the one path that is wrong.",
      "Running the service as root so permissions never fail in testing, then hitting a wall when security later demands a non-root user.",
      "Forgetting that a folder needs the x bit to be entered, and checking only the file's own mode.",
      "Creating a key with default permissions and chmod-ing afterwards, leaving a window where it is world-readable (set the mode at creation, or tighten the umask).",
      "Testing as your own user and not as the user the service really runs as."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the permission bits for 640, 755 and 600 as rwx triples, and say for each what the owner, a group member and a stranger can do to a file and to a folder."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a script that loops over folder modes 000 to 700 and prints whether reading, listing and creating inside work, as a table."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: set up a /srv/demo directory for a service user with a config file readable by the service but not by others, and a data folder the service can write to. Prove it with a test read and write as that user (sudo -u)."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: remove x from a middle folder, change a file's group, and mount a volume owned by another uid. Use namei -l and id to diagnose each, and write down the exact symptom and fix."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook titled \"Permission denied\": the questions to ask in order (which user, which path, which parent folders, ACL or SELinux, container uid), the commands for each, and what never to do."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does chmod 755 mean for a file and for a folder?",
        "answer": "Owner may read, write and execute; group and others may read and execute. On a folder that means everyone can list and traverse it but only the owner can create or delete entries inside."
      },
      {
        "question": "A service logs permission denied on its config file. Walk me through the diagnosis.",
        "answer": "Find which user the service really runs as, then run namei -l on the full path to see owner, group and mode of every component. Check the x bit on each parent folder, then r on the file, then ACLs or SELinux if the bits look right. Fix ownership or group, not the mode to 777."
      },
      {
        "question": "Why does a readable file still fail to open?",
        "answer": "Opening by path needs the x bit on every folder along the way. A parent folder without x for that user blocks access regardless of the file's own mode."
      },
      {
        "question": "Why is running a service as root a problem if it works?",
        "answer": "Root bypasses permission checks, so it hides permission mistakes and gives a compromised process full access to the machine. A dedicated user limits the damage and surfaces config errors in testing."
      },
      {
        "question": "A container writes files to a mounted volume and the host user cannot delete them. Why, and what do you do?",
        "answer": "Permissions use numeric uids, and the container user's uid does not match any host user, so files appear owned by a stranger or root. Align the uid/gid (run the container with the host uid, chown the volume, or use fsGroup in Kubernetes) rather than loosening modes."
      },
      {
        "question": "How do you ship an API key file to a server safely?",
        "answer": "Create it with mode 600 (or 640 with a service group) owned by the service user, never in the repo, and set the mode at creation so there is no readable window. Prefer a secret manager; file bits do not stop root or backups."
      }
    ],
    "relatedTopics": [
      "linux-fundamentals",
      "operating-system-fundamentals",
      "environment-variables-and-processes",
      "processes-and-threads"
    ],
    "keywords": [
      "chmod",
      "chown",
      "umask",
      "EACCES",
      "inode",
      "permissions",
      "namei",
      "sticky bit"
    ]
  },
  {
    "id": "environment-variables-and-processes",
    "title": "Environment variables and processes",
    "level": "beginner",
    "description": "Computer science fundamentals: how settings and secrets reach a running program, how child processes inherit them, and how that fails in deployments.",
    "explanation": "A **process** is a running program with its own memory, user identity and open files. An **environment variable** is a named string (`DATABASE_URL=postgres://...`) stored in a table inside the process. The program reads it at runtime instead of having the value baked into code, so the same build runs on a laptop, in staging and in production with different settings.\n\nThe rules that matter:\n- A child process gets a **copy** of its parent's variables when it starts (fork/exec, `subprocess`, `child_process`). After that, changes in either are invisible to the other.\n- A change can never flow up to the parent or sideways to a sibling. `export` in one terminal does not affect another terminal.\n- Values are always **strings**. `\"false\"`, `\"0\"` and `\"\"` need explicit parsing; `bool(\"false\")` is true in Python.\n- Who sets them depends on the launcher: your shell (`export`), systemd (`Environment=`/`EnvironmentFile=`), Docker (`-e`, `--env-file`), Kubernetes (`env`, ConfigMaps, Secrets), CI.\n\nRead all settings once at startup into a typed config object, validate it, and **refuse to start** with a clear message if something required is missing or malformed. Failing fast at boot beats a 3am crash on the first request that needs the variable.\n\nSecrets deserve care. Environment variables keep secrets out of source control, but they are readable by the process, inherited by every child it spawns, visible to root and often to other processes of the same user (for example via `/proc/<pid>/environ` on Linux), and routinely leak into crash reports, debug dumps and `docker inspect`. They deliver secrets; they are not a vault.\n\n**What actually goes wrong in production**\n1. **Works in my shell, fails under the service manager.** A variable exported in your login shell does not exist under systemd, cron or CI, which start with a minimal environment. Fix: declare them in the unit or job and test with `env -i`.\n2. **Wrong type or silent default.** `DEBUG=false` read as truthy, or `PORT` unset silently falling back to a dev default in production. Fix: parse explicitly, and give defaults only to non-critical settings.\n3. **Secret leaks.** An app logs `process.env` at startup, or an error reporter attaches the environment. Fix: log allowlisted names only, and rotate anything printed.",
    "analogy": "A sticky note handed to a worker at the start of a shift with today's settings. A worker they hire for a subtask gets a photocopy; scribbling on the copy does not change the original.",
    "examples": [
      {
        "title": "A child gets a copy: inheritance and override",
        "code": "import os\nimport subprocess\nimport sys\n\nos.environ[\"API_URL\"] = \"http://localhost:8000\"\nchild_code = \"import os; os.environ['API_URL'] = 'changed'; print('child sees', os.environ['API_URL'])\"\n\nsubprocess.run([sys.executable, \"-c\", child_code], check=True)\nprint(\"parent still has\", os.environ[\"API_URL\"])\n\nchild_env = {**os.environ, \"API_URL\": \"http://staging:9000\"}\nsubprocess.run([sys.executable, \"-c\", \"import os; print('override', os.environ['API_URL'])\"], env=child_env, check=True)\nprint(\"parent unchanged\", os.environ[\"API_URL\"])",
        "explanation": "Runnable with Python 3 stdlib. The child changes its own copy and the parent is unaffected. The second child gets an explicit modified environment through env=, which is how you pass different settings to a subprocess without touching your own.",
        "walkthrough": [
          {
            "code": "os.environ[\"API_URL\"] = \"http://localhost:8000\"",
            "explanation": "Set a variable in the parent's table. Children started afterwards will inherit it."
          },
          {
            "code": "subprocess.run([sys.executable, \"-c\", child_code], check=True)",
            "explanation": "Start a new Python process. It receives a copy of the parent's environment, and check=True raises if it exits non-zero."
          },
          {
            "code": "os.environ['API_URL'] = 'changed'",
            "explanation": "The child edits its own copy only; it prints 'changed'."
          },
          {
            "code": "print(\"parent still has\", os.environ[\"API_URL\"])",
            "explanation": "The parent still has the original value, proving changes do not flow upward."
          },
          {
            "code": "env={**os.environ, \"API_URL\": \"http://staging:9000\"}",
            "explanation": "Build a modified copy for one child; the parent is untouched."
          }
        ]
      },
      {
        "title": "Failure cases: missing, malformed and string-typed settings",
        "code": "import os\n\n\nclass ConfigError(Exception):\n    pass\n\n\ndef load_config(env):\n    missing = [name for name in (\"API_KEY\",) if not env.get(name)]\n    if missing:\n        raise ConfigError(\"missing required variables: \" + \", \".join(missing))\n    raw_port = env.get(\"PORT\", \"8000\")\n    if not raw_port.isdigit() or not 0 < int(raw_port) < 65536:\n        raise ConfigError(\"PORT must be a number from 1 to 65535, got \" + repr(raw_port))\n    return {\n        \"api_key\": env[\"API_KEY\"],\n        \"port\": int(raw_port),\n        \"debug\": env.get(\"DEBUG\", \"false\").strip().lower() in (\"1\", \"true\", \"yes\"),\n    }\n\n\nfor env in ({}, {\"API_KEY\": \"k\", \"PORT\": \"eighty\"}, {\"API_KEY\": \"k\", \"DEBUG\": \"false\"}, {\"API_KEY\": \"k\", \"PORT\": \"9000\", \"DEBUG\": \"1\"}):\n    try:\n        config = load_config(env)\n        print(\"ok:\", {**config, \"api_key\": \"***\"})\n    except ConfigError as error:\n        print(\"startup refused:\", error)\nprint(\"bug to avoid: bool('false') is\", bool(\"false\"))",
        "explanation": "Runnable with Python 3 stdlib. The loader takes a dict so it is easy to test. It refuses to start when API_KEY is missing, rejects a PORT that is not a valid port number, parses DEBUG explicitly so \"false\" really means false, and redacts the secret."
      }
    ],
    "howItWorks": "On Unix the kernel starts a program with `execve(path, argv, envp)`; **envp** is an array of `NAME=value` strings placed at the top of the new process's memory. The language runtime (`os.environ`, `process.env`) copies them into a map. `fork` duplicates the parent, so the child starts with the same table; `exec` keeps it unless the caller passes a different one, which is what `env=` and `env -i` do.\n\nOverride order varies by tool; commonly, defaults in code are beaten by a loaded `.env` file, then by launcher values (systemd, Docker, Kubernetes), then by inline `PORT=9000 node app.js`.",
    "whyItExists": "One build must run in many environments with different endpoints and credentials, and secrets must stay out of source control. Environment variables are a universal, language-neutral channel every launcher supports; the alternatives are config files (better for structured data) and secret managers (better for sensitive values).",
    "whenToUse": "Use them for deployment-specific settings: endpoints, feature flags, ports, and as a delivery path for credentials injected by the platform.",
    "whenNotToUse": "Do not put large or structured data in them (use a config file), and do not treat them as secure storage for high-value secrets (use a secret manager or restricted files).",
    "commonMistakes": [
      "Committing a .env file with real secrets, or leaving it out of .gitignore.",
      "Logging or crash-reporting the whole environment, which leaks every secret in it.",
      "Treating values as typed: \"false\", \"0\" and \"\" are strings, and a bare truthiness check passes them.",
      "Giving critical settings a silent default, so production quietly runs against a dev database.",
      "Testing in your own shell, then deploying under systemd, cron or CI without the variables."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain in your own words what a child process receives from its parent, and draw a diagram showing a variable set in the parent, changed in the child and unchanged in the parent afterwards."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a load_config function in Node or Python that reads PORT as an int with a default, DATABASE_URL as required and DEBUG as a real boolean, and raises one error listing everything that is wrong."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take a small script that hard-codes an API URL and key, move them to the environment, add a .env.example (no real values), a startup validation step and a README snippet showing how to run it locally and in Docker."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: run the app under env -i, then under a systemd unit or cron entry without the variables, then with a malformed PORT and DEBUG=false. Record each failure message and make sure each one tells the operator exactly what to fix."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page configuration reference for a service: every variable, type, default, whether it is required or secret, where it is set in each environment, and the rotation steps for each secret."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Does a child process see its parent's environment variables? Can it change the parent's?",
        "answer": "It gets a copy at start, so it sees the same values. It can change only its own copy; nothing flows back up to the parent or across to other processes."
      },
      {
        "question": "Why are environment variables commonly used for configuration and secrets?",
        "answer": "They keep deployment-specific values out of the code and version control, work in every language and launcher, and let one build run in many environments. They are a delivery channel rather than a secure store, since the process, root and its children can all read them."
      },
      {
        "question": "The app works when you run it by hand but fails under systemd. What do you check?",
        "answer": "Whether the variables exist in the unit file (Environment= or EnvironmentFile=), since services do not inherit your login shell. Reproduce with env -i."
      },
      {
        "question": "How would you design config loading so bad settings are caught early?",
        "answer": "Read everything once at startup into a typed object, validate required names, types and ranges, and exit non-zero with a message that names every problem. Give defaults only to non-critical settings, and never print secret values."
      },
      {
        "question": "A secret appeared in a log line from process.env dumps. What do you do?",
        "answer": "Treat it as compromised: rotate the secret first, then remove the logging and purge or restrict access to the affected logs. Add an allowlist-based config logger with redaction so it cannot recur."
      },
      {
        "question": "When would you not use environment variables for a secret?",
        "answer": "For high-value or long-lived secrets, or where children and crash tools might inherit them. A secret manager or a mode-400 mounted file limits exposure and eases rotation."
      }
    ],
    "relatedTopics": [
      "linux-fundamentals",
      "processes-and-threads",
      "file-systems-and-permissions",
      "operating-system-fundamentals"
    ],
    "keywords": [
      "environment variables",
      "process",
      "fork",
      "exec",
      "dotenv",
      "twelve-factor",
      "config",
      "secrets"
    ]
  }
];
