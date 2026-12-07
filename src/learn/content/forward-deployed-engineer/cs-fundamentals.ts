import type { Topic } from "../../types/content";
import { md } from "../ai-engineering/md";

export const csFundamentalsTopics: Topic[] = [
  {
    id: "how-computers-execute-programs",
    title: "How computers execute programs",
    level: "beginner",
    description: "Computer science fundamentals: how your source code becomes instructions the CPU runs.",
    explanation: md(
      "A CPU only understands **machine code**, tiny instructions like \"add these two numbers\". Your code has to be turned into that before it runs.",
      "There are two common paths:",
      "- **Compiled** languages (Go, Rust, C) are translated to machine code ahead of time into a binary file.\n- **Interpreted** languages (Python, JavaScript) are read and run by another program, the interpreter, which translates as it goes. Many add a JIT (just-in-time) compiler that speeds up hot code.",
      "When you run a program, the operating system loads it into memory and the CPU runs its instructions one after another.",
    ),
    analogy: "A compiled program is a book fully translated before you read it; an interpreted one is a live translator speaking beside you.",
    examples: [
      {
        title: "See the instructions Python actually runs",
        language: "python",
        code: `import dis

def add(a, b):
    return a + b

dis.dis(add)`,
        explanation: "Python compiles your function to bytecode, a list of small steps its interpreter executes. dis prints those steps.",
      },
    ],
    howItWorks: md(
      "- Source code is parsed and turned into machine code or bytecode.\n- The OS loads the result into RAM and starts a process.\n- The CPU repeats a cycle: fetch an instruction, decode it, execute it.",
    ),
    whyItExists: "Humans write readable code but hardware only runs binary instructions, so a translation step is needed.",
    whenToUse: "Knowing this helps you explain why a customer's Python script is slower than a compiled tool, or why a binary built on one OS will not run on another.",
    whenNotToUse: "Do not hand-optimize for CPU details before you have measured a real slowdown.",
    commonMistakes: [
      "Thinking interpreted means never compiled; Python compiles to bytecode first.",
      "Assuming a binary built on macOS runs on Linux.",
      "Blaming the language for slowness before checking for waiting on network or disk.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run dis.dis on a function with a loop and count how many instructions it has." },
      { difficulty: "Medium", prompt: "Write the same sum-to-a-million loop in Python and in a compiled language you know. Time both and note the gap." },
    ],
    interviewQuestions: [
      { question: "What is the difference between a compiler and an interpreter?", answer: "A compiler translates the whole program to machine code before it runs. An interpreter reads and executes the program while running, translating as it goes." },
      { question: "Is Python compiled or interpreted?", answer: "Both. CPython compiles source to bytecode, then its interpreter runs that bytecode." },
    ],
    relatedTopics: ["cpu-ram-storage-and-i-o", "processes-and-threads"],
    keywords: ["compiler", "interpreter", "bytecode", "machine code"],
  },
  {
    id: "cpu-ram-storage-and-i-o",
    title: "CPU, RAM, storage and I/O",
    level: "beginner",
    description: "Computer science fundamentals: the four hardware parts and why their speeds differ so much.",
    explanation: md(
      "Four parts matter to every program:",
      "- **CPU**: runs instructions. Very fast.\n- **RAM**: short-term memory for data in use. Fast, but wiped when power is off.\n- **Storage** (SSD or disk): long-term memory. Much slower, but it keeps data.\n- **I/O** (input/output): talking to anything outside the CPU, such as disk, network or a keyboard.",
      "The key idea: each step down is far slower than the one above. Most real programs are slow because they **wait on I/O**, not because the CPU is busy.",
    ),
    analogy: "The CPU is a chef, RAM is the counter, storage is the pantry, and I/O is a delivery truck you wait for.",
    examples: [
      {
        title: "Memory work versus disk work",
        language: "python",
        code: `import time

data = list(range(5_000_000))

start = time.perf_counter()
sum(data)
print("RAM:", time.perf_counter() - start)

start = time.perf_counter()
with open("big.txt", "w") as f:
    f.write("x" * 100_000_000)
print("disk:", time.perf_counter() - start)`,
        explanation: "Summing numbers already in RAM is quick. Writing a large file waits on storage. Compare the two timings on your machine.",
      },
    ],
    howItWorks: md(
      "The CPU keeps tiny fast caches close by. When it needs data it checks the cache, then RAM, then storage. Slow I/O is why programs use buffers, caches and async code to avoid sitting idle.",
    ),
    whyItExists: "Fast memory is expensive and small, cheap memory is large and slow, so computers layer them.",
    whenToUse: "Reach for this model when a customer system is slow: first ask whether it waits on CPU, memory, disk or network.",
    whenNotToUse: "Do not guess the bottleneck. Measure it with a tool before changing hardware or code.",
    commonMistakes: [
      "Adding CPU cores to a program that is waiting on the network.",
      "Treating RAM as permanent; data is lost on restart.",
      "Loading a huge file fully into memory instead of reading it in chunks.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run the example and write down which is slower and by roughly how much." },
      { difficulty: "Medium", prompt: "Read a 500 MB file two ways, all at once and line by line. Compare peak memory using your OS activity monitor." },
    ],
    interviewQuestions: [
      { question: "Why is a service often slow even when CPU use is low?", answer: "It is probably waiting on I/O such as a database, disk or network call. The CPU sits idle while it waits." },
      { question: "What is the difference between RAM and storage?", answer: "RAM is fast and temporary and holds data in use. Storage is slower and keeps data after power-off." },
    ],
    relatedTopics: ["how-computers-execute-programs", "concurrency-and-parallelism"],
    keywords: ["cpu", "ram", "disk", "io bound"],
  },
  {
    id: "processes-and-threads",
    title: "Processes and threads",
    level: "beginner",
    description: "Computer science fundamentals: how the OS runs programs as processes and threads.",
    explanation: md(
      "A **process** is a running program. It has its own private memory, so one process cannot read another's data.",
      "A **thread** is a path of execution inside a process. Threads of one process **share** its memory, which makes them light but risky: two threads changing the same data can corrupt it.",
      "- Processes are isolated and heavier to start.\n- Threads are lighter and share memory.\n- A crash in one process usually does not kill others; a crash in a thread can take down its whole process.",
    ),
    analogy: "A process is a separate house; threads are people living in the same house sharing the kitchen.",
    examples: [
      {
        title: "Threads share memory, processes do not",
        language: "python",
        code: `import threading
import multiprocessing

counter = []

def add():
    counter.append(1)

t = threading.Thread(target=add)
t.start()
t.join()
print("thread:", len(counter))

if __name__ == "__main__":
    p = multiprocessing.Process(target=add)
    p.start()
    p.join()
    print("process:", len(counter))`,
        explanation: "The thread's append is visible, so both lines print 1. The child process appended to its own copy, so the parent's list did not grow to 2.",
      },
    ],
    howItWorks: md(
      "The OS scheduler gives each thread short turns on a CPU core, switching so fast it looks simultaneous. Each process gets its own address space, a private view of memory.",
    ),
    whyItExists: "Isolation keeps programs from breaking each other, and threads let one program do several things at once cheaply.",
    whenToUse: "Use threads for waiting on I/O inside one program. Use separate processes for isolation or to use many CPU cores.",
    whenNotToUse: "Do not add threads when a simple sequential loop is fast enough; shared state brings bugs.",
    commonMistakes: [
      "Changing shared data from several threads without a lock.",
      "Creating thousands of threads instead of a small pool.",
      "Assuming a new process can see the parent's variables.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run the example and explain why the process did not change the parent's list." },
      { difficulty: "Medium", prompt: "Start 4 threads that each add 100000 to a shared integer, first without and then with a threading.Lock. Compare results." },
    ],
    interviewQuestions: [
      { question: "What is the main difference between a process and a thread?", answer: "A process has its own memory and is isolated. Threads inside a process share its memory, so they are lighter but need care." },
      { question: "What is a race condition?", answer: "A bug where the result depends on the timing of threads touching shared data. A lock or avoiding shared state fixes it." },
    ],
    relatedTopics: ["concurrency-and-parallelism", "operating-system-fundamentals"],
    keywords: ["process", "thread", "scheduler", "race condition"],
  },
  {
    id: "concurrency-and-parallelism",
    title: "Concurrency and parallelism",
    level: "beginner",
    description: "Computer science fundamentals: handling many tasks at once versus running them at the same instant.",
    explanation: md(
      "**Concurrency** means managing many tasks at once, switching between them while some wait. **Parallelism** means actually running tasks at the same instant on several CPU cores.",
      "- Waiting-heavy work (network calls, disk) benefits from concurrency.\n- Computing-heavy work (image processing, math) needs parallelism.",
      "You can have concurrency on one core. You need multiple cores for parallelism.",
    ),
    analogy: "One cook juggling several pots is concurrency; several cooks each at their own stove is parallelism.",
    examples: [
      {
        title: "Concurrency speeds up waiting",
        language: "python",
        code: `import time
from concurrent.futures import ThreadPoolExecutor

def fetch(i):
    time.sleep(1)
    return i

start = time.perf_counter()
with ThreadPoolExecutor(max_workers=5) as pool:
    print(list(pool.map(fetch, range(5))))
print(round(time.perf_counter() - start, 1), "seconds")`,
        explanation: "Five one-second waits finish in about one second because the threads wait together.",
      },
    ],
    howItWorks: md(
      "Concurrency uses threads or an event loop so the program does other work while one task waits. Parallelism assigns tasks to separate cores, usually through separate processes.",
    ),
    whyItExists: "Programs spend much time waiting, and modern CPUs have many cores that would sit unused otherwise.",
    whenToUse: "Use concurrency to call many APIs at once. Use parallelism to crunch large data on all cores.",
    whenNotToUse: "Skip both for small, fast jobs; the added complexity costs more than it saves.",
    commonMistakes: [
      "Using parallelism for work that only waits on the network.",
      "Treating the two words as the same thing in an interview.",
      "Forgetting that more workers can overload the API you are calling.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Change max_workers in the example to 1 and 10. Note how the total time changes." },
      { difficulty: "Medium", prompt: "Fetch 10 URLs one at a time, then with a thread pool. Report the speedup and cap the workers to be polite." },
    ],
    interviewQuestions: [
      { question: "Explain concurrency versus parallelism.", answer: "Concurrency is dealing with many tasks in overlapping time, even on one core. Parallelism is running tasks at the same instant on multiple cores." },
      { question: "Which would you use for 100 API calls?", answer: "Concurrency, such as threads or async, because the work is waiting on the network, not computing." },
    ],
    relatedTopics: ["processes-and-threads", "concurrency-in-python"],
    keywords: ["concurrency", "parallelism", "cores", "io bound"],
  },
  {
    id: "memory-management-and-garbage-collection",
    title: "Memory management and garbage collection",
    level: "beginner",
    description: "Computer science fundamentals: how programs get and free memory, and what garbage collection does.",
    explanation: md(
      "Programs ask for memory when they create data and must give it back when done. There are two main styles:",
      "- **Manual** (C, C++): you free memory yourself. Forgetting causes a **memory leak**; freeing too early causes crashes.\n- **Garbage collected** (Python, JavaScript, Java, Go): the runtime finds data nothing points to anymore and frees it for you.",
      "Python mainly uses **reference counting**: each object counts who points to it, and it is freed at zero. A cycle detector handles objects that point at each other. Even with garbage collection, you can leak by keeping references you no longer need.",
    ),
    analogy: "Garbage collection is a cleaner who removes plates nobody is still eating from.",
    examples: [
      {
        title: "Reference counts in Python",
        language: "python",
        code: `import sys

data = [1, 2, 3]
print(sys.getrefcount(data))

alias = data
print(sys.getrefcount(data))

del alias
print(sys.getrefcount(data))`,
        explanation: "The count rises when another name points to the list and falls when that name is deleted. At zero the memory is freed.",
      },
    ],
    howItWorks: md(
      "The runtime tracks which objects are still reachable from your variables. Unreachable ones are reclaimed, either immediately (reference counting) or in periodic sweeps (tracing collectors).",
    ),
    whyItExists: "Manual memory handling causes crashes and security bugs, so most languages automate it.",
    whenToUse: "Understand it when a long-running customer service slowly grows in memory.",
    whenNotToUse: "Do not tune the garbage collector first; look for leaked references in your own code.",
    commonMistakes: [
      "Storing items in a global list or cache that never shrinks.",
      "Assuming garbage collection means leaks are impossible.",
      "Tuning GC settings before measuring memory growth.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run the example and explain each printed number." },
      { difficulty: "Medium", prompt: "Write a loop that appends to a module-level list and watch memory grow. Then fix it with a bounded collections.deque." },
    ],
    interviewQuestions: [
      { question: "How can a garbage collected program still leak memory?", answer: "By holding references to objects it no longer needs, such as an ever-growing cache or list, so the collector sees them as still in use." },
      { question: "What does reference counting do?", answer: "It counts references to each object and frees the object when the count reaches zero." },
    ],
    relatedTopics: ["stack-and-heap", "profiling-and-debugging"],
    keywords: ["garbage collection", "memory leak", "reference counting"],
  },
  {
    id: "stack-and-heap",
    title: "Stack and heap",
    level: "beginner",
    description: "Computer science fundamentals: the two memory areas a program uses and how they differ.",
    explanation: md(
      "A running program uses two main memory areas:",
      "- **Stack**: stores function calls and their local variables. Space is added when a function is called and removed when it returns. Very fast, but small.\n- **Heap**: stores data that must live longer or has a size not known in advance. Larger, slower, and managed by you or the garbage collector.",
      "If functions call themselves too deep, the stack runs out: a **stack overflow**.",
    ),
    analogy: "The stack is a pile of plates you add and remove from the top; the heap is a big warehouse where you rent shelves.",
    examples: [
      {
        title: "Hitting the stack limit",
        language: "python",
        code: `import sys

def down(n):
    return down(n + 1)

print(sys.getrecursionlimit())
try:
    down(0)
except RecursionError as error:
    print("stack ran out:", error)`,
        explanation: "Every call adds a stack frame. Python stops with RecursionError instead of crashing the process.",
      },
    ],
    howItWorks: md(
      "Calling a function pushes a frame holding its variables onto the stack. Returning pops it. In Python, objects themselves live on the heap and variables on the stack point to them.",
    ),
    whyItExists: "The stack gives cheap automatic cleanup for short-lived data. The heap handles data that outlives a single call.",
    whenToUse: "Knowing this explains recursion errors and why deep recursion should become a loop.",
    whenNotToUse: "Do not worry about stack versus heap placement in day to day Python code.",
    commonMistakes: [
      "Writing unbounded recursion without a stopping case.",
      "Believing Python variables hold the data itself instead of pointing to it.",
      "Raising the recursion limit instead of using a loop.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a recursive factorial and find the largest input that works before RecursionError." },
      { difficulty: "Medium", prompt: "Rewrite a recursive tree walk as a loop using an explicit list as your own stack." },
    ],
    interviewQuestions: [
      { question: "What is a stack overflow?", answer: "It happens when too many nested function calls use up the stack memory, usually from recursion with no stop condition." },
      { question: "Where do objects live in Python?", answer: "On the heap. Local variables in the call stack hold references pointing to them." },
    ],
    relatedTopics: ["memory-management-and-garbage-collection", "functions-and-scope"],
    keywords: ["stack", "heap", "recursion", "stack overflow"],
  },
  {
    id: "operating-system-fundamentals",
    title: "Operating system fundamentals",
    level: "beginner",
    description: "Computer science fundamentals: what the operating system does between your code and the hardware.",
    explanation: md(
      "The **operating system (OS)** manages the hardware and shares it between programs. Its core jobs are:",
      "- **Processes and scheduling**: decide which program runs on the CPU and when.\n- **Memory**: give each process its own space and keep them apart.\n- **Files and devices**: provide a common way to read disks, networks and screens.\n- **Security**: control who can do what.",
      "Programs ask the OS for help through **system calls**, such as open a file or send data on a socket. The **kernel** is the core part of the OS that handles them.",
    ),
    analogy: "The OS is a building manager who hands out rooms, power and keys so tenants do not collide.",
    examples: [
      {
        title: "Ask the OS about your process",
        language: "python",
        code: `import os

print("process id:", os.getpid())
print("parent id:", os.getppid())
print("working dir:", os.getcwd())
print("cpu cores:", os.cpu_count())`,
        explanation: "Each value comes from the OS through a system call.",
      },
    ],
    howItWorks: md(
      "User programs run with limited rights. When they need hardware, they make a system call, the CPU switches into kernel mode, the kernel does the work, then returns the result.",
    ),
    whyItExists: "Without it every program would need to drive hardware itself and could damage other programs.",
    whenToUse: "Use this model when debugging why a program cannot open a file, bind a port or use more memory.",
    whenNotToUse: "Do not reach for OS internals when the bug is plain application logic.",
    commonMistakes: [
      "Assuming Windows, macOS and Linux behave the same for paths and signals.",
      "Ignoring OS limits such as maximum open files.",
      "Running everything as an administrator.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run the example and find the same process id in your OS task manager." },
      { difficulty: "Medium", prompt: "Open files in a loop without closing them until you hit the OS limit, then catch and explain the error." },
    ],
    interviewQuestions: [
      { question: "What is a system call?", answer: "It is how a program asks the kernel to do something privileged, like reading a file or opening a network connection." },
      { question: "What does the kernel do?", answer: "It is the core of the OS that manages the CPU, memory, devices and security for all programs." },
    ],
    relatedTopics: ["linux-fundamentals", "processes-and-threads"],
    keywords: ["kernel", "system call", "scheduler", "os"],
  },
  {
    id: "linux-fundamentals",
    title: "Linux fundamentals",
    level: "beginner",
    description: "Computer science fundamentals: the Linux commands you need to work on customer servers.",
    explanation: md(
      "Most servers run **Linux**, so you will often work through a terminal on a customer machine. Learn a small set of commands:",
      "- `ls`, `cd`, `pwd`: look around.\n- `cat`, `less`, `tail -f`: read files and follow logs.\n- `grep`: search text.\n- `ps`, `top`: see running processes.\n- `curl`: call a URL.\n- `ssh`: log in to another machine.",
      "You can chain commands with a **pipe** `|`, which sends one command's output into the next.",
    ),
    analogy: "The terminal is a text conversation with the computer: you type a request and it answers.",
    examples: [
      {
        title: "Find errors in a log",
        language: "bash",
        code: `tail -n 1000 app.log | grep -i error | sort | uniq -c | sort -rn | head`,
        explanation: "Takes the last 1000 lines, keeps error lines, counts duplicates and shows the most frequent first.",
      },
    ],
    howItWorks: md(
      "A shell such as bash reads your command, finds the program, starts it as a process and shows its output. Each program does one small job and pipes let you combine them.",
    ),
    whyItExists: "Text commands are scriptable, work over slow connections and run on servers that have no screen.",
    whenToUse: "Use it for inspecting logs, checking services and debugging a customer's deployment.",
    whenNotToUse: "Do not hand-edit production servers repeatedly; capture the fix in a script or config.",
    commonMistakes: [
      "Running rm -rf with a wrong path or variable.",
      "Copying commands from the internet without reading them.",
      "Fixing a server by hand and not recording what changed.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Use ls, cd and pwd to walk to your home folder, then list hidden files." },
      { difficulty: "Medium", prompt: "Write a one-line pipeline that counts how many times each HTTP status appears in a sample access log." },
    ],
    interviewQuestions: [
      { question: "How do you watch a log file live?", answer: "Use tail -f path/to/file. It prints new lines as they are written." },
      { question: "What does a pipe do?", answer: "It connects one command's output to the next command's input so you can combine small tools." },
    ],
    relatedTopics: ["file-systems-and-permissions", "environment-variables-and-processes"],
    keywords: ["linux", "shell", "bash", "terminal"],
  },
  {
    id: "file-systems-and-permissions",
    title: "File systems and permissions",
    level: "beginner",
    description: "Computer science fundamentals: how files are organized and who is allowed to touch them.",
    explanation: md(
      "A **file system** organizes data as files inside folders, starting from the root `/` on Linux.",
      "Every file has an **owner**, a **group** and three permission sets: owner, group and everyone else. Each set can allow **r** (read), **w** (write) and **x** (execute).",
      "- `ls -l` shows them, such as `-rwxr-x---`.\n- `chmod` changes them; `chown` changes the owner.\n- Numbers are shorthand: read is 4, write 2, execute 1, so `755` means owner all, others read and execute.",
    ),
    analogy: "Permissions are keys: some people may only look in a room, some may rearrange it, some may open the door.",
    examples: [
      {
        title: "Inspect and change permissions",
        language: "bash",
        code: `echo "secret" > key.txt
ls -l key.txt
chmod 600 key.txt
ls -l key.txt`,
        explanation: "600 means only the owner can read and write. This is the right setting for private keys.",
      },
    ],
    howItWorks: md(
      "When a process opens a file, the kernel checks the process's user and group against the file's permission bits and either allows or denies it.",
    ),
    whyItExists: "Many users and services share one machine and must not read or break each other's files.",
    whenToUse: "Check this first when a service says \"permission denied\" or cannot read a config.",
    whenNotToUse: "Never solve a permission error with chmod 777; give the right owner or group instead.",
    commonMistakes: [
      "Using chmod 777 to make an error disappear.",
      "Running a service as root so permissions never matter.",
      "Forgetting that folders need the execute bit to be entered.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Create a file, set it to 640, and explain who can do what with it." },
      { difficulty: "Medium", prompt: "Make a folder where a service user can write but others can only read, and prove it with a test write." },
    ],
    interviewQuestions: [
      { question: "What does chmod 755 mean?", answer: "The owner can read, write and execute. Group and others can read and execute only." },
      { question: "A service gets permission denied reading a file. What do you check?", answer: "The file's owner, group and mode, the user the service runs as, and execute permission on every parent folder." },
    ],
    relatedTopics: ["linux-fundamentals", "operating-system-fundamentals"],
    keywords: ["chmod", "chown", "permissions", "file system"],
  },
  {
    id: "environment-variables-and-processes",
    title: "Environment variables and processes",
    level: "beginner",
    description: "Computer science fundamentals: how settings and secrets are passed to a running program.",
    explanation: md(
      "An **environment variable** is a named setting, like `DATABASE_URL`, that the OS gives to a process when it starts. The program reads it instead of having the value written in code.",
      "- A child process **inherits** a copy of its parent's variables.\n- Changes inside a process do not affect the parent or other processes.\n- Teams use them for settings that differ between laptop, test and production, including secrets such as API keys.",
    ),
    analogy: "Environment variables are a sticky note handed to a worker at the start of a shift with that day's settings.",
    examples: [
      {
        title: "Read configuration from the environment",
        language: "python",
        code: `import os

api_url = os.environ.get("API_URL", "http://localhost:8000")
api_key = os.environ["API_KEY"]
print(api_url)`,
        explanation: "API_URL has a default. API_KEY is required, so a missing value fails fast with a KeyError. Run with API_KEY=abc python app.py.",
      },
    ],
    howItWorks: md(
      "When a process starts, the OS copies a table of key-value strings into it. Shells set them with `export NAME=value`. Tools like Docker and Kubernetes can inject them for you.",
    ),
    whyItExists: "The same code must run in many places with different settings, and secrets must stay out of source control.",
    whenToUse: "Use them for deployment settings, endpoints and credentials.",
    whenNotToUse: "Do not store large or structured data in them; use a config file or secret manager.",
    commonMistakes: [
      "Committing a .env file with real secrets.",
      "Printing all variables in logs.",
      "Forgetting that values are always strings, so \"false\" is truthy.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run the example with and without API_KEY set and describe each result." },
      { difficulty: "Medium", prompt: "Write a small config function that reads PORT as an int with a default and raises a clear error if it is not a number." },
    ],
    interviewQuestions: [
      { question: "Why use environment variables for secrets?", answer: "They keep secrets out of the code and version control, and each environment can supply its own values." },
      { question: "Does a child process see its parent's variables?", answer: "Yes, it gets a copy at start. Later changes in either process are not shared." },
    ],
    relatedTopics: ["linux-fundamentals", "processes-and-threads"],
    keywords: ["environment variables", "config", "secrets", "dotenv"],
  },
];
