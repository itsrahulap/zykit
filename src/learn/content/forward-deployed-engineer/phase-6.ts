import type { Topic } from "../../types/content";

export const phase6Topics: Topic[] = [
  {
    "id": "linux-administration",
    "title": "Linux administration",
    "level": "beginner",
    "description": "Phase 6 (Cloud and infrastructure): the everyday Linux skills for files, permissions, processes, services, disks, networking and logs, and a calm method for diagnosing a customer's server.",
    "explanation": "Most customer systems you will touch run on **Linux**: a VM in their cloud account, a container host, a build agent, an on-prem box in a cupboard. **Linux administration** is the skill of operating such a machine: looking around safely, finding out what is wrong and changing things without making it worse. As an FDE you are often the only person on a call who can log in and answer \"what is it actually doing?\".\n\n**The mental model: everything is a file, a process or a socket.** Configuration is text under `/etc`. Logs are files under `/var/log` (or a journal). Devices, and even live kernel information, appear as files (`/proc`, `/sys`). A **process** is a running program with a numeric id (PID), an owner and open files. A **service** (daemon) is a long-running process that the init system, **systemd** on nearly all modern distributions, starts, stops and restarts for you.\n\n**Files and permissions.** Every file has an owner, a group and nine permission bits: read, write, execute for owner, group and others. `ls -l` shows `-rw-r-----`, and `chmod 640 file` sets it using octal (r=4, w=2, x=1). On a directory, execute means \"may enter\". Rules of thumb: secrets `600` or `640`, scripts `755` or `750`, never `777`. **umask** is the default mask removed from new files (a umask of `022` yields `644` files). Use `sudo` for a single privileged command; do not work as root.\n\n**Processes and resources.** The four resources to check are CPU, memory, disk and network. `uptime` shows **load average** (roughly, how many tasks want CPU; compare with the core count from `nproc`). `free -h` shows memory; \"available\" is the number that matters, not \"free\". `top` or `htop` and `ps aux --sort=-%mem | head` find hungry processes. `df -h` shows disk space, `df -i` shows **inodes** (a disk can be \"full\" with space left if inodes run out), `du -sh /var/* | sort -h` finds what is eating it.\n\n**Services and logs.** With systemd: `systemctl status app` (state, recent log lines, last exit code), `systemctl restart app`, `systemctl enable app` (start at boot), `journalctl -u app -n 100 --no-pager` and `journalctl -u app -f` to follow. Application logs may be in `/var/log/app/` instead; `tail -f`, `grep`, `less +F` do the reading. **Log rotation** (logrotate) compresses and deletes old logs; if it is missing, logs eventually fill the disk.\n\n**Networking basics from the box itself.** `ss -ltnp` lists listening TCP sockets and which process owns them (is the app really on port 8080, and on `0.0.0.0` or only `127.0.0.1`?). `curl -v localhost:8080/health` tests the app locally; `curl -v https://host` tests from outside; `dig` checks DNS. If local works and remote does not, the problem is between: bind address, host firewall (`ufw`, `iptables`/`nftables`), or the cloud security group.\n\n**A calm triage method** for \"the server is broken\": (1) **Reproduce and scope**: what exactly fails, since when, what changed? (2) **Look before touching**: uptime, disk, memory, top processes, `systemctl --failed`, recent `journalctl -p err`. (3) **Form one hypothesis**, test it with a read-only command. (4) **Change one thing**, note it, check the result. (5) **Write down** what you saw and did. The goal is to not become the cause of a second incident.\n\n**What actually goes wrong in production**\n\n- **Disk full.** The database stops, logs cannot write, a deploy fails half-way. Check `df -h` and `df -i`, find big directories with `du`, and look for **deleted-but-still-open files** (`lsof +L1`: space is not freed until the process closes them). Fix: truncate or rotate the log, add logrotate and a disk alert at 80 percent.\n- **Out of memory (OOM) kill.** A process vanishes with no application error. The kernel's OOM killer picked it. Evidence is in `dmesg -T | grep -i kill` or the journal. Fix: find the leak or set sane memory limits, add swap only as a cushion, size the instance properly.\n- **Permission denied after a deploy.** The app works as your user but fails under its service account because files are owned by root or are `600`. Check with `sudo -u appuser cat file` and `namei -l path` (which shows every directory's permission along the path). Fix ownership once, in the deploy script.\n- **Service flaps in a restart loop.** systemd restarts a crashing process every few seconds and the real error scrolls away. Use `journalctl -u app --since \"10 min ago\"` and `systemctl status` for the exit code. Fix: read the first error, not the last, and add a restart delay so a bad config does not hammer a dependency.\n- **Clock drift.** TLS validation, tokens and log correlation all break when the clock is wrong. Check `timedatectl`; fix with NTP (chrony or systemd-timesyncd).\n- **A fix applied by hand, then lost.** You edit `/etc` on one server, the next rebuild erases it. Fix: put every change into a script or config management and an ADR or ticket, never just a shell history.",
    "analogy": "A Linux server is a building with a caretaker's office. Files are rooms with locks (permissions), processes are people working inside, services are the staff who start each morning on their own, and logs are the visitor book at reception. Administration is knowing which book to read and which door to check before you start rearranging furniture.",
    "examples": [
      {
        "title": "First five minutes on an unfamiliar server (read-only; run locally here)",
        "language": "bash",
        "code": "#!/usr/bin/env bash\nset -u\n\necho \"== who and when ==\"\nwhoami; uname -sr; uptime\n\necho \"== disk (full disks break everything) ==\"\ndf -h . | tail -n 2\n\necho \"== top 5 processes by CPU ==\"\nps -eo pid,pcpu,pmem,comm | sort -k2 -nr | head -n 5\n\necho \"== top 5 processes by memory ==\"\nps -eo pid,pcpu,pmem,comm | sort -k3 -nr | head -n 5\n\necho \"== listening ports (Linux: ss -ltnp) ==\"\ncommand -v ss >/dev/null && ss -ltn | head -n 5 || lsof -nP -iTCP -sTCP:LISTEN 2>/dev/null | head -n 5 || echo \"no ss or lsof\"\n\necho \"== recent errors (Linux: journalctl -p err -n 20 --no-pager) ==\"\ncommand -v journalctl >/dev/null && journalctl -p err -n 20 --no-pager || echo \"journalctl not available here\"",
        "explanation": "Every command here only reads state, so it is safe on a customer machine and it was run on a laptop to verify. On a Linux server §ss§ and §journalctl§ take over; on macOS the script falls back to §lsof§ and says journalctl is unavailable. Run it first, paste the output into your notes, and only then form a hypothesis. This is the habit that matters more than any single command.",
        "walkthrough": [
          {
            "code": "whoami; uname -sr; uptime",
            "explanation": "Who you are, which kernel, and the load averages. Load above the core count means tasks are queuing for CPU."
          },
          {
            "code": "df -h . | tail -n 2",
            "explanation": "Disk usage. A full disk is the most common and most embarrassing root cause, so check it early (and run df -i for inodes)."
          },
          {
            "code": "ps -eo pid,pcpu,pmem,comm | sort -k2 -nr | head -n 5",
            "explanation": "The top CPU users. Sorting the same output by column 3 gives the top memory users."
          },
          {
            "code": "ss -ltn | head -n 5",
            "explanation": "Listening TCP ports. Check the bind address: 127.0.0.1 means local only."
          },
          {
            "code": "journalctl -p err -n 20 --no-pager",
            "explanation": "The last 20 error-level log entries across the system. Add -u name to scope to one service."
          }
        ]
      },
      {
        "title": "Permissions, symlinks and denial, in a throwaway directory (runs locally)",
        "language": "bash",
        "code": "#!/usr/bin/env bash\nset -eu\nwork=$(mktemp -d)\ntrap 'rm -rf \"$work\"' EXIT\ncd \"$work\"\n\numask 022\necho \"db_password=hunter2\" > app.env\nmkdir -p releases/v1 && echo \"hello\" > releases/v1/app.sh\nls -l app.env | cut -c1-10\n\nchmod 600 app.env\nls -l app.env | cut -c1-10\n\nchmod 750 releases/v1\nchmod 640 releases/v1/app.sh\nls -ld releases/v1 | cut -c1-10\n\nln -s releases/v1 current\nreadlink current\n\nchmod 000 app.env\nif cat app.env 2>/dev/null; then echo \"readable\"; else echo \"denied (exit $?)\"; fi\nchmod 600 app.env\nfind . -type f -perm -004 | sort || true\necho \"world-readable files above (none expected after chmod)\"",
        "explanation": "It builds a temp directory, shows a secret file starting world-readable (§-rw-r--r--§) under umask 022, then locking it to §600§, giving a directory §750§, using a symlink the way release-based deploys do (§current -> releases/v1§), and finally proving that §chmod 000§ makes even the owner's read fail with exit 1. The §trap§ removes everything afterwards. Output was verified on macOS; on Linux the same §ls -l§ strings appear."
      },
      {
        "title": "A disk-space check that survives malformed input (Python stdlib; runs locally)",
        "language": "python",
        "code": "import subprocess\nimport sys\n\nTHRESHOLD = 80\n\n\ndef parse_df(output):\n    rows, skipped = [], []\n    for line in output.splitlines()[1:]:\n        parts = line.split()\n        if len(parts) < 6 or not parts[4].endswith(\"%\"):\n            skipped.append(line)\n            continue\n        rows.append((parts[-1], int(parts[4].rstrip(\"%\"))))\n    return rows, skipped\n\n\ndef check(output, threshold=THRESHOLD):\n    rows, skipped = parse_df(output)\n    alerts = [(mount, pct) for mount, pct in rows if pct >= threshold]\n    return alerts, skipped\n\n\nsample = \"\"\"Filesystem 1024-blocks Used Available Capacity Mounted on\n/dev/sda1 1000 910 90 91% /\ntmpfs 500 0 500 0% /dev/shm\ngarbled line without enough columns\n/dev/sdb1 2000 1000 1000 50% /data\n\"\"\"\nalerts, skipped = check(sample)\nprint(\"alerts:\", alerts)\nprint(\"skipped:\", skipped)\n\nlive = subprocess.run([\"df\", \"-P\"], capture_output=True, text=True)\nif live.returncode != 0:\n    sys.exit(\"df failed: \" + live.stderr.strip())\nlive_alerts, live_skipped = check(live.stdout)\nprint(\"live: %d mounts over %d%%, %d unparsable\" % (len(live_alerts), THRESHOLD, len(live_skipped)))",
        "explanation": "It parses §df -P§ output and alerts at 80 percent. The failure case is built in: a garbled line is skipped and reported instead of crashing the check, and a non-zero exit from §df§ stops with a clear message. A monitoring script that dies on one odd line is worse than none, because you stop watching. The live part reports whatever mounts exist on the machine running it, so its numbers vary."
      }
    ],
    "howItWorks": "When you SSH in, a login **shell** runs as your user. Each command you type starts a **process**: the shell asks the kernel to fork a copy and exec the program, which inherits your user id, environment and current directory. Every file access is checked by the kernel against the process's user, group and the file's permission bits. That is why a service running as `appuser` fails on a file that you can read as yourself.\n\n**systemd** is PID 1, the first process. It reads **unit files** (`/etc/systemd/system/app.service`) describing what to run, as which user, with which environment and restart policy, and what must start first. It supervises the process, captures its stdout and stderr into the **journal**, and restarts it per policy. After editing a unit you must run `systemctl daemon-reload` before restart.\n\nThe kernel also manages memory with **virtual memory** and a page cache: free RAM is used to cache disk files, so \"low free memory\" is normal and `available` is the honest number. When memory is truly exhausted the **OOM killer** chooses a process to kill. Disk space is tracked per filesystem as blocks and inodes; deleting a file only frees space once no process holds it open.",
    "diagram": "   you (ssh) --> shell (bash) --> command = new process\n                                      |\n              +-----------------------+---------------------+\n              v                       v                     v\n        files (/etc, /var)      memory + CPU          network sockets\n        owner/group/mode        (kernel schedules,    (ss -ltnp shows\n        checked by kernel        OOM killer)           who listens)\n\n   PID 1 = systemd\n     |-- app.service    (User=appuser, Restart=on-failure)\n     |-- nginx.service\n     +-- stdout/stderr --> journal --> journalctl -u app\n\n   Triage order:  uptime -> df -h/-i -> free -h -> top\n                  -> systemctl --failed -> journalctl -p err",
    "whyItExists": "Linux dominates servers, containers and cloud images because it is free, scriptable and built on small composable tools. Almost every cloud service you deploy ends up as a Linux process, so when a managed layer hides the problem (\"the container keeps restarting\") the answer is usually found with ordinary Linux tools.\n\nFDEs need this because customer environments are messy and you rarely get a perfect platform team to hold your hand. Being able to look at a box, read its state and explain what is happening, calmly, in a call with the customer's engineers builds trust faster than any slide.",
    "whenToUse": "Use hands-on Linux administration to diagnose and recover a running system, to set up a small box or build agent, to inspect a container host when containers misbehave, and to reproduce a customer-side problem. Learn the read-only commands first and use them reflexively.\n\nFor anything you will do more than twice, turn it into a script, and for anything that must be consistent across machines, use infrastructure as code or configuration management instead of hand edits.",
    "whenNotToUse": "Do not hand-administer production servers as a long-term strategy: hand-edited machines drift, and nobody can rebuild them. Prefer immutable images, containers, managed services (managed database, serverless) and Terraform-style definitions, so the server is replaceable rather than precious.\n\nAnd do not log in to a production machine and \"just try things\". If the system is under real load or holds customer data, start with read-only observation, get agreement before restarting anything, and follow the customer's change process.",
    "commonMistakes": [
      "Fixing permissions with `chmod 777` or `chmod -R` on a broad path. It hides the real cause, opens a security hole and can break things like SSH keys, which require strict modes.",
      "Reading the wrong memory number: panicking over low \"free\" memory when \"available\" is healthy, or ignoring it when swap is in heavy use.",
      "Running `rm -rf` with a variable or a glob you have not echoed first (`rm -rf $DIR/*` with an empty variable becomes `rm -rf /*`).",
      "Editing a unit file and restarting without `systemctl daemon-reload`, then wondering why nothing changed.",
      "Looking only at the last log line of a crash loop instead of the first error after the process started.",
      "Forgetting inodes and deleted-but-open files when the disk is \"full\" but `du` cannot find the space.",
      "Making unrecorded changes by hand on one server, so the next rebuild or the next server silently differs."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the path from typing a command to the kernel allowing or denying a file read (shell, process, user, group, mode bits). Then say what each of 640, 755 and 600 mean and give one file where each is appropriate."
      },
      {
        "difficulty": "Medium",
        "prompt": "On a Linux VM or container, write a systemd unit for a tiny script (for example a Python http.server) that runs as a non-root user and restarts on failure. Start it, kill it with kill -9, watch it come back, and read its log with journalctl -u."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: write triage.sh, a read-only script that prints load vs cores, disk and inode usage, top 5 memory processes, failed units and the last 20 error log lines into a single timestamped text file you can attach to a ticket. Run it on two different machines."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break a throwaway VM on purpose: fill a small loopback filesystem until writes fail, hold a deleted file open to show missing space, create an app that gets OOM-killed under a memory limit, and set a wrong file owner for a service. For each, show the symptom and the exact commands that identify the cause, then fix it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page runbook, SERVER-TRIAGE.md, a customer's on-call engineer could follow at 3 am. It must contain: the first five read-only commands, a decision tree for slow, down and full disk, how to find logs for each service, what not to do (no blind restarts, no chmod 777), when to escalate, and a template for noting what you changed."
      }
    ],
    "interviewQuestions": [
      {
        "question": "A service runs fine when you start it by hand but fails under systemd. What do you check?",
        "answer": "The environment differs: user, working directory, environment variables, PATH and file permissions. Read §systemctl status§ and §journalctl -u§ for the actual error, check the unit's User= and Environment= settings, and test as the service user with §sudo -u appuser§. Most cases are a permission or a missing environment variable."
      },
      {
        "question": "The disk shows 100 percent but du does not add up. Why?",
        "answer": "Likely a deleted file still held open by a running process, whose space is not released until it closes. §lsof +L1§ lists them; restarting the process, or truncating the file via /proc, frees the space. The other causes are inode exhaustion (§df -i§), another filesystem mounted over a populated directory, or reserved blocks."
      },
      {
        "question": "What does load average tell you, and how do you read it?",
        "answer": "It is the average number of tasks running or waiting (including disk wait on Linux) over 1, 5 and 15 minutes. Compare it with the core count: load 8 on 8 cores is full, 8 on 2 cores means queuing. Then use top or vmstat to see whether it is CPU or I/O wait, since a high load can be a slow disk."
      },
      {
        "question": "A process disappears with no error in its logs. What happened and how do you confirm?",
        "answer": "Suspect the OOM killer or a signal. Check §dmesg -T§ or the journal for out of memory messages, look at the exit status in systemctl status (137 means SIGKILL), and check memory trends. Fix by finding the leak, limiting memory, or resizing, not just restarting."
      },
      {
        "question": "How do you safely investigate a production server you have never seen?",
        "answer": "Start read-only: uptime, df, free, top, failed units, recent errors, and note them. Ask what changed and when, change one thing at a time, and follow the customer's change process before restarting. I record every command so the incident has a trail and the fix can be repeated in code."
      },
      {
        "question": "Explain Linux file permissions for a directory versus a file.",
        "answer": "For files, r reads, w modifies and x executes. For directories, r lists names, w creates or deletes entries and x allows entering and accessing items by name. So a directory needs x to be usable at all, and you need x on every parent directory to reach a file."
      },
      {
        "question": "Local curl to the app works but external users cannot connect. Where do you look?",
        "answer": "Between the app and the user: the bind address (127.0.0.1 versus 0.0.0.0, via ss -ltn), the host firewall (ufw or nftables), the cloud security group and network ACLs, and the load balancer's health checks and target registration. Test from progressively farther points, so each hop is ruled in or out."
      },
      {
        "question": "A customer wants you to fix their server by hand because it is urgent. What do you do?",
        "answer": "Fix the incident, but leave it reproducible: do the minimum safe change, record each command, and afterwards turn it into a script, config or IaC change and a short note. Urgency is a reason for care, not for undocumented edits, because the unrecorded fix is what causes the next outage."
      }
    ],
    "relatedTopics": [
      "linux-fundamentals",
      "file-systems-and-permissions",
      "environment-variables-and-processes",
      "shell-scripting",
      "ssh-and-remote-servers"
    ],
    "keywords": [
      "linux",
      "systemd",
      "journalctl",
      "permissions",
      "chmod",
      "processes",
      "triage",
      "OOM"
    ]
  },
  {
    "id": "shell-scripting",
    "title": "Shell scripting",
    "level": "beginner",
    "description": "Phase 6 (Cloud and infrastructure): writing small, safe bash scripts that automate setup, checks and deploy steps, and stay correct when run twice or fail half-way.",
    "explanation": "A **shell script** is a text file of commands for a shell (usually **bash**) to run in order. It is the glue of operations: install a package, create a directory, call `curl`, check a result, copy files. The shell's strength is composing existing programs; its weakness is that it has very few safety rails, so a careless script can delete the wrong thing quietly. Writing scripts well is mostly about adding the rails yourself.\n\n**The core pieces.** A **shebang** line (`#!/usr/bin/env bash`) says which interpreter runs the file. **Variables** are set as `name=value` (no spaces) and read as `\"$name\"`. **Exit codes** are how commands report success: `0` means success and anything else means failure, available in `$?`. **Pipes** (`a | b`) feed one command's output to another, **redirects** (`> file`, `>> file`, `2>&1`) send output to files, and **command substitution** (`$(cmd)`) captures output into a variable. **Conditionals** (`if`, `[ -f file ]`, `[[ ... ]]`) and **loops** (`for`, `while read`) give control flow.\n\n**Strict mode: the three lines to start every script with.** `set -e` exits when a command fails. `set -u` treats an unset variable as an error (so a typo does not become an empty string). `set -o pipefail` makes a pipeline fail if any stage fails, not just the last. Written together: `set -euo pipefail`. It is not perfect (`set -e` is skipped inside `if` conditions and `||` chains, as the second example shows), but it converts many silent failures into loud ones.\n\n**Quoting is the number-one source of bugs.** Unquoted `$var` undergoes **word splitting** (spaces split it into several arguments) and **globbing** (`*` expands to filenames). A file called `my report.txt` becomes two arguments. Always write `\"$var\"` and `\"$@\"` unless you specifically want splitting. Use `[[ ]]` in bash for tests; use arrays for lists of arguments.\n\n**Make scripts safe to rerun (idempotent).** Customer setup scripts get run twice, on a broken half-finished machine, or by a colleague. Use commands that converge: `mkdir -p`, `ln -sfn`, and \"add this line only if absent\" (`grep -qxF line file || echo line >> file`). Write files **atomically**: write to a temp file in the same directory, then `mv` it over the target, so a crash never leaves a half-written file. Use a **lock** (an atomic `mkdir` of a lock directory, or `flock` on Linux) so two runs cannot overlap.\n\n**Clean up with trap.** `trap cleanup EXIT` runs your function however the script ends, including on `set -e` failures and Ctrl-C. Create scratch space with `mktemp -d`, never a fixed name like `/tmp/work` (which collides between runs and is a security risk), and remove it in the trap.\n\n**Arguments, messages, exit codes.** Validate input at the top: check the argument count, that files exist, that required variables are set (`: \"${API_URL:?API_URL is required}\"`). Print errors to stderr (`>&2`) and exit non-zero with meaningful codes (2 for usage, 1 for failure) so callers, CI and other scripts can react. Never print secrets, and avoid putting them in command-line arguments where `ps` shows them.\n\n**Know when to stop.** Past roughly 100 lines, or when you need real data structures, JSON parsing, retries with back-off, or tests, switch to Python or Node. Use `shellcheck`, a free linter, on every script: it catches most quoting and portability bugs. A good rule is that the shell **orchestrates** programs, and another language does the **thinking**.\n\n**What actually goes wrong in production**\n\n- **Unquoted variable deletes the wrong thing.** `rm -rf $BUILD_DIR/*` with `BUILD_DIR` empty becomes `rm -rf /*`. Fix: `set -u`, quote everything, use `\"${BUILD_DIR:?}\"` to abort when empty, and test destructive scripts with `echo` in front first.\n- **Failure hidden by a pipeline.** `pg_dump db | gzip > backup.gz` \"succeeds\" even when `pg_dump` fails, leaving a useless backup. Fix: `pipefail` and check sizes or restore-test the backup.\n- **The script works on your laptop only.** macOS and Linux differ (`sed -i`, `date`, `stat`, `readlink -f`), and a customer box may have dash or an old bash as `sh`. Fix: pin `#!/usr/bin/env bash`, avoid GNU-only flags or document them, and run in the target environment or a container.\n- **Two runs collide.** A cron job overlaps the previous run and both write the same file. Fix: a lock and atomic writes.\n- **Half-applied state.** The script fails on step 4 of 6 and a rerun fails on step 2 because it already happened. Fix: make each step idempotent, so rerun means converge.\n- **Secrets leak.** `set -x` debug tracing prints tokens, and logs capture them. Fix: never `set -x` around secrets, read secrets from environment or files with tight permissions.",
    "analogy": "A shell script is a checklist you hand to a very fast, very literal assistant. If the checklist says \"empty the folder\" and the folder name is blank, the assistant empties the wrong place without blinking. Strict mode, quoting and a cleanup step are the signs you add to the checklist so the assistant stops when something looks off.",
    "examples": [
      {
        "title": "A safe script skeleton: strict mode, validation, temp file, cleanup (runs locally)",
        "language": "bash",
        "code": "#!/usr/bin/env bash\nset -euo pipefail\n\nusage() { echo \"usage: $0 <input-file>\" >&2; exit 2; }\n[ \"$#\" -eq 1 ] || usage\ninput=\"$1\"\n[ -r \"$input\" ] || { echo \"cannot read: $input\" >&2; exit 1; }\n\ntmp=$(mktemp)\ncleanup() { rm -f \"$tmp\"; }\ntrap cleanup EXIT\n\nsort -u \"$input\" > \"$tmp\"\ncount=$(wc -l < \"$tmp\" | tr -d ' ')\necho \"unique lines: $count\"",
        "explanation": "Save as §uniq-count.sh§ and run §./uniq-count.sh input.txt§. It was verified here: on a file with lines b, a, b it prints §unique lines: 2§; on a missing file it prints an error to stderr and exits 1; with no arguments it prints usage and exits 2. The temp file is removed on every exit path.",
        "walkthrough": [
          {
            "code": "set -euo pipefail",
            "explanation": "Stop on failures, on unset variables, and on any failed pipeline stage. First line of every script."
          },
          {
            "code": "[ \"$#\" -eq 1 ] || usage",
            "explanation": "Validate the argument count at the edge. usage prints to stderr and exits 2, the conventional code for misuse."
          },
          {
            "code": "[ -r \"$input\" ] || { echo \"cannot read: $input\" >&2; exit 1; }",
            "explanation": "Fail fast with a clear message before doing any work."
          },
          {
            "code": "tmp=$(mktemp)\ntrap cleanup EXIT",
            "explanation": "mktemp gives a unique, private file. The trap deletes it however the script ends."
          },
          {
            "code": "sort -u \"$input\" > \"$tmp\"\ncount=$(wc -l < \"$tmp\" | tr -d ' ')",
            "explanation": "Real work. Redirecting wc's stdin avoids the filename in its output; tr strips the padding some systems add."
          }
        ]
      },
      {
        "title": "Four classic traps, shown failing (runs locally)",
        "language": "bash",
        "code": "#!/usr/bin/env bash\nwork=$(mktemp -d); trap 'rm -rf \"$work\"' EXIT; cd \"$work\"\ntouch \"my report.txt\" \"notes.txt\"\n\necho \"-- unquoted: word splitting --\"\nf=\"my report.txt\"\nls -1 $f 2>&1 | sed 's/^/  /'\necho \"-- quoted --\"\nls -1 \"$f\" | sed 's/^/  /'\n\necho \"-- pipeline hides failure without pipefail --\"\nfalse | cat; echo \"  exit without pipefail: $?\"\nset -o pipefail\nfalse | cat; echo \"  exit with pipefail:    $?\"\n\necho \"-- set -e does not fire inside conditions --\"\nset -e\ncheck() { false; echo \"  still running after false\"; }\nif check; then echo \"  check passed\"; fi\n\necho \"-- unset variable --\"\n( set -u; echo \"$UNDEFINED_VAR\" ) 2>&1 | sed 's/^/  /' || true",
        "explanation": "This is the failure-case example. Run it and read the output: (1) unquoted §$f§ makes §ls§ look for two files named §my§ and §report.txt§; (2) §false | cat§ returns 0 without pipefail and 1 with it; (3) inside an §if§ condition §set -e§ is ignored, so the function keeps running after §false§; (4) §set -u§ turns a typo'd variable into an error. The script itself does not use strict mode on purpose, to show what each flag changes."
      },
      {
        "title": "An idempotent, lock-protected setup step with atomic writes (runs locally)",
        "language": "bash",
        "code": "#!/usr/bin/env bash\nset -euo pipefail\n\nroot=$(mktemp -d)\ntrap 'rm -rf \"$root\"' EXIT\nconf=\"$root/app.conf\"\nlockdir=\"$root/.setup.lock\"\n\nmkdir \"$lockdir\" 2>/dev/null || { echo \"another run in progress\" >&2; exit 1; }\ntrap 'rmdir \"$lockdir\"; rm -rf \"$root\"' EXIT\n\nensure_line() {\n  local line=\"$1\" file=\"$2\"\n  touch \"$file\"\n  grep -qxF -- \"$line\" \"$file\" || echo \"$line\" >> \"$file\"\n}\n\nwrite_atomic() {\n  local dest=\"$1\" tmp\n  tmp=$(mktemp \"$dest.XXXXXX\")\n  cat > \"$tmp\"\n  mv \"$tmp\" \"$dest\"\n}\n\nfor run in 1 2 3; do\n  mkdir -p \"$root/data\"\n  ensure_line \"max_connections=50\" \"$conf\"\n  ensure_line \"log_level=info\" \"$conf\"\ndone\necho \"config after 3 runs:\"; cat \"$conf\"\n\nprintf 'version=2\\n' | write_atomic \"$root/data/state\"\ncat \"$root/data/state\"\n\nif mkdir \"$lockdir\" 2>/dev/null; then echo \"lock not held?\"; else echo \"second run blocked as expected\"; fi",
        "explanation": "It works in a temp dir so it is harmless. Three runs of the loop leave §app.conf§ with each line exactly once (idempotent). §write_atomic§ writes to a temp file in the same directory and §mv§s it into place, so readers never see a half file. The lock is an atomic §mkdir§: the second §mkdir§ at the end fails, proving a concurrent run would be blocked. Verified output: the two config lines, §version=2§, then §second run blocked as expected§."
      }
    ],
    "howItWorks": "When you run `./script.sh` the kernel reads the shebang and starts bash with the file. Bash reads **one line at a time**, expands it (variables, command substitution, globs, quotes) **before** running anything, splits it into words, and then starts the program as a child process. When the child ends, bash records its exit code in `$?` and moves on, unless `set -e` says to stop.\n\nThe **expansion order** explains most surprises: bash expands `$var` first and then splits on whitespace and expands globs, unless the expansion is inside double quotes. So `rm $file` is parsed after the value has been pasted into the line. Quotes protect the value from the second step. Single quotes stop expansion entirely.\n\nEach command in a pipeline runs as its own process at the same time, connected by an OS pipe. A **subshell** (`( ... )` or a pipeline stage) has a copy of the variables, so changes inside it do not reach the parent: the classic `count=0; cat f | while read; do count=$((count+1)); done` leaves `count` at 0. **Signals** (Ctrl-C is SIGINT) are delivered to the process group; `trap` lets the script catch them or the special `EXIT` pseudo-signal.",
    "diagram": "  ./deploy.sh app.tar.gz\n        |\n        v\n  +---------------------+     fail fast: wrong args / missing file\n  | 1 validate input    | --> stderr message, exit 2 or 1\n  +---------------------+\n        v\n  +---------------------+     mktemp -d, trap cleanup EXIT\n  | 2 lock + scratch    | --> second run? \"already running\", exit 1\n  +---------------------+\n        v\n  +---------------------+     each step safe to repeat\n  | 3 idempotent steps  | --> mkdir -p, ln -sfn, grep -q || append\n  +---------------------+\n        v\n  +---------------------+     write temp, mv into place\n  | 4 atomic switch     |\n  +---------------------+\n        v\n   exit 0   (trap removes scratch and lock in every case)",
    "whyItExists": "Operations work is full of small repeatable tasks: provision, configure, check, back up, rotate, deploy. Doing these by hand is slow and error prone, and a typed command in a terminal leaves no record. A script is the cheapest way to make a procedure repeatable, reviewable in git, and runnable by someone else.\n\nBash exists everywhere (every Linux image, CI runner and container), has no dependencies, and is built to compose existing tools like `grep`, `curl`, `tar` and `ssh`. That ubiquity is why it remains the default glue, despite its sharp edges.",
    "whenToUse": "Use shell for short glue: bootstrapping a machine or container, a CI step, a smoke test (`curl` the health endpoint and check the status), a backup or log-rotation job, a wrapper that sets environment and runs a program. It shines when the work is mostly launching other programs.\n\nIt is the right tool when the script must run in minimal environments where nothing else is installed, like an init step or a bare container.",
    "whenNotToUse": "Switch to Python or Node when the script has real logic: nested data, JSON or YAML parsing beyond a simple `jq` call, retries with back-off, concurrency, or unit tests. At that point the shell's lack of types, weak error handling and quoting traps cost more than they save.\n\nPrefer declarative tools (Terraform, Ansible, Dockerfiles, package managers) for state that must converge across many machines. And never put business logic or secrets handling in a script that nobody reviews or tests.",
    "commonMistakes": [
      "Leaving variables unquoted, so spaces in filenames or empty values change the meaning of the command.",
      "Skipping `set -euo pipefail`, so failures in the middle of a script are ignored and the script reports success.",
      "Assuming `set -e` is airtight: it does not trigger inside `if` tests, `&&`/`||` lists or command substitutions in some contexts.",
      "Parsing `ls` output to loop over files instead of using a glob or `find -print0` with `read -d ''`.",
      "Using fixed temp paths like `/tmp/out` instead of `mktemp`, causing collisions and security holes.",
      "Writing scripts that only work the first time, because a rerun fails on `mkdir`, duplicates config lines or re-adds users.",
      "Embedding secrets in the script or in arguments, or turning on `set -x` while secrets are in scope."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Without running anything, predict the output of: f=\"a b\"; for x in $f; do echo \"[$x]\"; done and the same loop with \"$f\". Explain word splitting, and say what each of the three strict-mode flags changes."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write backup.sh <source-dir> <dest-dir> that validates both arguments, creates a timestamped tar.gz in a temp file, moves it atomically into the destination, and keeps only the newest 5 backups. Run shellcheck on it and fix every warning."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: write bootstrap.sh for a small Python service host. It must create a service user, a directory layout, a config file with required lines (added only if absent), and be safe to run five times in a row. Prove idempotency by running it repeatedly in a container and diffing the resulting filesystem."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break your own script on purpose: pass a filename with spaces and a leading dash, an empty variable in a destructive path, kill the script mid-run with SIGINT and SIGKILL, run two copies at once, and make a middle pipeline stage fail. Record what each does and harden the script until every case ends in a clean, explained state."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write SCRIPTING-STANDARDS.md for the customer's team. It must contain: the mandatory header (shebang plus strict mode), quoting and naming rules, the idempotency and atomic-write rules, how to handle secrets, required use of shellcheck in CI, exit code conventions, and the point at which a script must be rewritten in Python."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does set -euo pipefail do, and what does it not do?",
        "answer": "-e exits on a failing command, -u errors on unset variables, and pipefail makes a pipeline fail if any stage fails. It does not cover everything: -e is ignored inside if conditions and in &&/|| chains, and a failure inside a function used in a condition is swallowed. It is a safety net, not a substitute for explicit checks on the commands that matter."
      },
      {
        "question": "Why must you quote variables in shell?",
        "answer": "Unquoted expansions are split on whitespace and glob-expanded, so a value with spaces becomes several arguments and a * matches files. That causes bugs and security problems, such as rm acting on the wrong paths. Quoting keeps the value as one word, which is almost always what you want."
      },
      {
        "question": "What does it mean for a script to be idempotent, and how do you achieve it?",
        "answer": "Running it once or ten times gives the same end state with no errors. Use converging commands (mkdir -p, ln -sfn), check before you change (grep -q before appending), write files atomically and design each step so a rerun after a partial failure picks up cleanly. It matters because setup scripts do get rerun."
      },
      {
        "question": "A backup script reports success but the backup file is empty. What went wrong?",
        "answer": "Probably a pipeline such as dump | gzip > file where the dump failed but only gzip's status counted, so the script saw success. Use pipefail, check the exit code, verify the output size, and ideally restore-test the backup. A backup is only real once you have restored from it."
      },
      {
        "question": "When would you stop using bash and switch to Python?",
        "answer": "When the script needs structured data, non-trivial branching, retries with back-off, concurrency or tests, or grows past a hundred lines or so. Bash is good at launching programs and poor at logic. I would keep a thin bash wrapper for environment setup if needed and move the logic into Python with proper error handling."
      },
      {
        "question": "How do you prevent two instances of a cron-driven script from overlapping?",
        "answer": "Take a lock at the start: flock on a lock file where available, or an atomic mkdir of a lock directory that is removed in a trap. If the lock exists, exit quietly with a message. Also write outputs atomically so even a crash leaves no half-written files."
      },
      {
        "question": "How do you handle secrets in scripts?",
        "answer": "Never hardcode them or commit them. Read from environment variables or a file with 600 permissions, or fetch them from a secrets manager at run time. Avoid passing them as arguments, because ps exposes them, and do not enable set -x around them or echo them into logs."
      },
      {
        "question": "A customer's script uses rm -rf $DIR/* in a deploy and you have to review it. What do you say?",
        "answer": "I would flag the unquoted and unchecked variable: if DIR is empty it expands to /*. I would require set -u, quoting, and a guard like \"${DIR:?}\" or an explicit check that the path is inside the expected prefix, and suggest a dry run with echo first. Then I would add shellcheck to CI so this class of bug is caught automatically."
      }
    ],
    "relatedTopics": [
      "linux-administration",
      "ssh-and-remote-servers",
      "environment-variables-and-processes",
      "ci-cd-fundamentals",
      "docker-fundamentals"
    ],
    "keywords": [
      "bash",
      "shell",
      "set -euo pipefail",
      "quoting",
      "trap",
      "idempotent",
      "shellcheck",
      "mktemp"
    ]
  },
  {
    "id": "ssh-and-remote-servers",
    "title": "SSH and remote servers",
    "level": "beginner",
    "description": "Phase 6 (Cloud and infrastructure): logging in to remote machines securely with SSH keys, jump hosts and config files, copying files, tunnelling, and handling failures safely.",
    "explanation": "**SSH (Secure Shell)** is the standard way to get a command line on a remote machine and to move files to and from it. Everything between you and the server is **encrypted** and the server is **authenticated**, so passwords, commands and data are not readable by anyone on the network. In customer engagements it is how you reach their VMs, bastion hosts, build agents and edge boxes, usually through a locked-down path you must understand.\n\n**Key-based authentication is the mental model.** You generate a **key pair**: a **private key** that never leaves your machine and a **public key** that you place on the server in `~/.ssh/authorized_keys`. At login the server challenges you; only the holder of the private key can answer. No secret is sent over the wire. `ssh-keygen -t ed25519` creates a modern key pair; protect the private key with a **passphrase** and load it into **ssh-agent** (`ssh-add`) so you type it once per session. The public key (`.pub`) is safe to share, the private key is a credential.\n\n**Host keys and trust.** The first time you connect, the server presents its **host key** and SSH asks you to confirm its fingerprint, then remembers it in `~/.ssh/known_hosts`. On later connections a changed key triggers a loud warning: either the server was rebuilt or someone is intercepting you (a man-in-the-middle attack). The right response is to **verify through another channel**, not to blindly delete the line. Never disable host key checking (`StrictHostKeyChecking no`) outside a throwaway lab.\n\n**The config file saves you from long commands.** `~/.ssh/config` lets you define a short alias with the hostname, user, key and options, so `ssh app-prod` replaces a ten-argument command. Because the options are in one file, you can review and share them (without keys) with the customer. `IdentitiesOnly yes` tells SSH to offer only the named key rather than every key in your agent, which avoids \"too many authentication failures\".\n\n**Jump hosts (bastions).** Customer servers are usually in private subnets with no public address. You reach them through a **bastion**, one hardened public machine. `ssh -J bastion app-prod` or `ProxyJump bastion` in the config opens the connection **through** the bastion without storing your private key on it. Avoid agent forwarding (`-A`) unless you trust the bastion completely, because anyone with root there can use your forwarded agent while you are connected.\n\n**Moving files.** `scp file host:/path` is simple for one-offs. `rsync -avz --partial src/ host:/dest/` is better for directories: it sends only changes and can resume. `sftp` gives an interactive session. For repeatable deploys, do not copy by hand: ship an artifact through CI, a container registry, or a package, and use SSH only to trigger or inspect.\n\n**Tunnels (port forwarding).** `ssh -L 5433:db.internal:5432 bastion` makes your local port 5433 reach a private database through the bastion, so you can use local tools against a private resource without opening it to the internet. `-R` is the reverse (expose a local port remotely) and should be rare. Tunnels are temporary access, not an architecture; for permanent access use a VPN or a managed session service.\n\n**Hardening the server side** (`/etc/ssh/sshd_config`): disable password login (`PasswordAuthentication no`), disallow root login (`PermitRootLogin no`), allow only named users or groups, keep OpenSSH updated, and consider a non-default port only as noise reduction, not as security. Key files need strict permissions: `~/.ssh` at `700`, private keys and `authorized_keys` at `600`, or SSH ignores them. Rotate or remove keys when people leave.\n\n**What actually goes wrong in production**\n\n- **Permission denied (publickey).** The most common failure. Causes: wrong user, public key not in `authorized_keys`, wrong permissions on `~/.ssh` on the server, SSH offering the wrong key. Diagnose with `ssh -vvv` (shows which keys are tried and why they are rejected) and the server's auth log (`journalctl -u ssh` or `/var/log/auth.log`).\n- **Connection hangs or times out.** A security group, network ACL or firewall blocks port 22, you are on the wrong network, or the instance has no route. SSH sits silently until it times out. Use `-o ConnectTimeout=5` so scripts fail fast, and test the port from the bastion. Note that \"Connection refused\" (nothing listening or firewall reject) and \"timed out\" (packets dropped) point at different causes.\n- **REMOTE HOST IDENTIFICATION HAS CHANGED.** The server was rebuilt or the IP was reused, or it is an attack. Verify the new fingerprint with the owner, then remove the old entry with `ssh-keygen -R host`. Do not train yourself to dismiss it.\n- **Dropped sessions kill long jobs.** A flaky network or NAT timeout closes an idle session, and the running command dies with it. Fix: `ServerAliveInterval 30` in the config, and run long work under `tmux`, `screen` or `nohup`, or better as a systemd service or CI job.\n- **A leaked or forgotten key.** A private key in a repo or on a laptop that was lost, or a key of someone who left. Fix: remove it from every `authorized_keys`, rotate, use short-lived credentials where possible (SSH certificates, cloud session managers) and keep an inventory of who has access.\n- **Scripts that hang on a prompt.** An automated ssh waits for a password or a host key confirmation forever. Fix: `-o BatchMode=yes` makes it fail instead of asking, and exit code 255 distinguishes a connection failure from the remote command's own exit code.",
    "analogy": "SSH is a courier service with sealed, tamper-evident packages. Your private key is a signature only you can produce; the server holds a copy of your sample signature (the public key) and lets in whoever can match it. The host key fingerprint is the courier's ID badge: if it changes unexpectedly, you check before you hand anything over.",
    "examples": [
      {
        "title": "Create and inspect a key pair safely (runs locally; touches no server)",
        "language": "bash",
        "code": "set -euo pipefail\ndir=$(mktemp -d)\ntrap 'rm -rf \"$dir\"' EXIT\n\nssh-keygen -t ed25519 -f \"$dir/id_demo\" -N \"\" -C \"fde-demo@laptop\" -q\nls -l \"$dir\" | awk 'NR>1 {print $1, $NF}'\nssh-keygen -lf \"$dir/id_demo.pub\"\ncut -d' ' -f1,3 \"$dir/id_demo.pub\"\n",
        "explanation": "It generates an ed25519 key pair in a temp directory with an empty passphrase (acceptable for a throwaway demo, never for real keys), lists the files, prints the fingerprint and shows the public key fields, then deletes everything on exit. The listing shows the private key is §-rw-------§ (600) and the public key §-rw-r--r--§. Installing the key and logging in need a real server and were **not run**: they are the commands in the walkthrough marked not run.",
        "walkthrough": [
          {
            "code": "ssh-keygen -t ed25519 -f \"$dir/id_demo\" -N \"\" -C \"fde-demo@laptop\" -q",
            "explanation": "Creates id_demo (private) and id_demo.pub (public). -N \"\" means no passphrase, only for this demo. Real keys get a passphrase."
          },
          {
            "code": "ls -l \"$dir\"",
            "explanation": "Private key mode is 600 (owner only). SSH refuses to use a private key that others can read."
          },
          {
            "code": "ssh-keygen -lf \"$dir/id_demo.pub\"",
            "explanation": "Prints the fingerprint (a SHA256 hash). This is what you compare when verifying a key out of band."
          },
          {
            "code": "ssh-copy-id -i id_demo.pub deploy@203.0.113.10",
            "explanation": "NOT RUN (needs a real server). Appends the public key to the server's ~/.ssh/authorized_keys. 203.0.113.10 is a documentation-only address."
          },
          {
            "code": "ssh -i id_demo deploy@203.0.113.10\nscp -i id_demo ./release.tar.gz deploy@203.0.113.10:/srv/app/",
            "explanation": "NOT RUN. The first opens a login; the second copies a file. Both authenticate with the key, never a password."
          }
        ]
      },
      {
        "title": "A ~/.ssh/config for a bastion plus private servers (config file, NOT RUN)",
        "language": "bash",
        "code": "Host bastion\n    HostName bastion.customer.example\n    User fde\n    IdentityFile ~/.ssh/id_customer\n    IdentitiesOnly yes\n\nHost app-*\n    User deploy\n    ProxyJump bastion\n    IdentityFile ~/.ssh/id_customer\n    IdentitiesOnly yes\n    ServerAliveInterval 30\n    ServerAliveCountMax 3\n    StrictHostKeyChecking yes\n\nHost app-prod\n    HostName 10.0.1.15\n\nHost app-staging\n    HostName 10.0.2.15",
        "explanation": "This is configuration, not a program, so it was not executed; the hostnames are placeholders. After saving it, §ssh app-prod§ connects through the bastion as user deploy using one named key. The §Host app-*§ block holds shared settings for both servers; the keepalive lines stop idle sessions being dropped, and §StrictHostKeyChecking yes§ refuses unknown hosts instead of prompting. Add §chmod 600 ~/.ssh/config§."
      },
      {
        "title": "A script wrapper that retries only connection failures (runs locally with a fake ssh)",
        "language": "bash",
        "code": "#!/usr/bin/env bash\nset -u\nSSH_BIN=\"${SSH_BIN:-ssh}\"\n\nremote() {\n  local host=\"$1\"; shift\n  local attempt rc=0\n  for attempt in 1 2 3; do\n    \"$SSH_BIN\" -o BatchMode=yes -o ConnectTimeout=5 -o StrictHostKeyChecking=yes \"$host\" \"$@\"\n    rc=$?\n    case \"$rc\" in\n      0) return 0 ;;\n      255) echo \"ssh connection problem (attempt $attempt), retrying\" >&2; sleep \"$attempt\" ;;\n      *) echo \"remote command failed with exit $rc, not retrying\" >&2; return \"$rc\" ;;\n    esac\n  done\n  echo \"giving up on $host after 3 connection failures\" >&2\n  return 255\n}\n\nremote \"$@\"",
        "explanation": "SSH exits with **255** when the connection or login itself fails, otherwise it returns the remote command's exit code. The wrapper retries on 255 only, with growing waits, and returns remote command failures immediately, so it never reruns a command that actually ran. §BatchMode=yes§ prevents hanging on a prompt and §ConnectTimeout=5§ bounds each attempt. It was verified against a stub (§SSH_BIN§ pointed at a script that fails twice with 255 then succeeds, one that always returns 255, and one that returns 3): results were success after retries, exit 255 after 3 attempts, and exit 3 with no retry. Against a real server it was **not run**."
      }
    ],
    "howItWorks": "A connection starts with a TCP connection to port 22. The two sides agree on encryption algorithms and perform a key exchange to create a shared session key, and the server proves its identity with its **host key**. You compare that to `known_hosts`. From then on the traffic is encrypted and integrity-protected.\n\nNext comes **user authentication**. For a key login the client tells the server which public key it wants to use; the server checks it against `authorized_keys` for that user, sends a challenge, and the client signs it with the private key (via ssh-agent if loaded). The private key never travels. Only after that does the server start a shell, run your single command, or open the requested forwarding.\n\nOne SSH connection carries several **channels**: the shell, file transfer, and any port forwards share the same encrypted pipe. `ControlMaster auto` and `ControlPersist` in the config reuse one connection for many commands, which makes repeated scripted calls much faster.",
    "diagram": "  your laptop                bastion (public)         private subnet\n  +-----------+  :22       +----------------+  :22    +-------------+\n  | ssh client| =========> | sshd (hardened)| ======> | app-prod    |\n  | agent:key |  encrypted | no app data    | encrypt | sshd        |\n  +-----------+            +----------------+   ed    +-------------+\n       |                          ^                          ^\n       |  ProxyJump bastion       | security group:        | allows 22\n       |  (key stays on laptop)   | 22 from office IPs     | only from\n       v                          |                          | bastion\n  known_hosts: bastion + app-prod host keys remembered\n\n  Tunnel:  ssh -L 5433:db.internal:5432 bastion\n  laptop:5433 ----(encrypted)----> bastion ----> db.internal:5432\n\n  Exit codes: 0 ok | 255 ssh itself failed | other = remote command",
    "whyItExists": "Early remote login tools (telnet, rsh) sent everything, including passwords, in plain text, so anyone on the path could read or alter a session. SSH replaced them with encryption and strong authentication, and public keys removed the need to type or share passwords at all.\n\nIt remains the universal remote-operation channel because it is installed on virtually every server, works through one port, and carries shell, file copy and tunnels in one tool. The alternatives (cloud session managers such as AWS Systems Manager Session Manager, VPNs, remote desktop) solve parts of the problem, but SSH is what you can count on in a customer's unknown environment.",
    "whenToUse": "Use SSH to inspect and debug a machine, to run one-off admin commands, to copy files in an emergency or a small setup, to reach private resources through a bastion tunnel, and as the transport under tools like rsync, Ansible and git over SSH.\n\nUse keys, an agent and a config file as the default, and treat each key as an identity that needs an owner and a way to be revoked.",
    "whenNotToUse": "Do not use hand-run SSH as your deployment or configuration process: it is not repeatable or auditable. Use CI/CD, container registries, infrastructure as code or configuration management, and keep SSH for diagnosis.\n\nWhere the customer's security policy allows it, prefer managed access with centralised audit and short-lived credentials (AWS Systems Manager Session Manager, SSH certificates, an identity-aware proxy) over long-lived keys scattered across laptops. And never expose port 22 to the whole internet when a bastion or private access path exists.",
    "commonMistakes": [
      "Committing or emailing a private key, or sharing one key between several people so access cannot be revoked or audited.",
      "Using passwordless private keys on laptops, so a stolen laptop is a stolen production login.",
      "Clearing a changed-host-key warning without verifying it, which defeats the whole point of host authentication.",
      "Setting `StrictHostKeyChecking no` or ignoring known_hosts in scripts, which invites man-in-the-middle attacks.",
      "Wrong permissions: a group-readable private key (SSH refuses it) or a writable home or `.ssh` directory on the server (sshd ignores authorized_keys).",
      "Forwarding the agent through every host (`ssh -A`), letting anyone with root on the intermediate machine borrow your identity.",
      "Running a long job over a bare SSH session without tmux, nohup or a service, then losing it when the network blips."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the SSH handshake in your own words: host key check, then key challenge. Label which file on each side is involved (known_hosts, authorized_keys, private key). Then explain the difference between 'Permission denied (publickey)' and 'Connection timed out'."
      },
      {
        "difficulty": "Medium",
        "prompt": "Create a key pair with a passphrase, load it into ssh-agent, then write a ~/.ssh/config alias for a server you control (or a local VM or container with sshd). Log in by alias, copy a file with scp, and sync a directory with rsync -avz --dry-run first."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: set up a bastion pattern in Docker or two local VMs: one 'bastion' reachable from your host and one 'app' reachable only from the bastion. Connect with ProxyJump, then open a -L tunnel to a service on the app host (for example an http.server) and fetch it from your laptop."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break access on purpose and fix each from the logs: wrong permissions on ~/.ssh and authorized_keys on the server, wrong username, wrong key offered, a firewall rule that drops port 22 versus rejects it, a rebuilt host that changes the host key, and a dropped idle session. For each, record the exact ssh -vvv lines and server log lines that identified it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write ACCESS-RUNBOOK.md for the customer's team. It must contain: the access path diagram (laptop, bastion, servers), how to request and revoke a key, key and passphrase rules, server sshd_config baseline, how to verify a changed host key, how to run long jobs safely, the troubleshooting order for denied vs timeout, and an offboarding checklist."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How does SSH key authentication work, and why is it better than passwords?",
        "answer": "The client proves it holds a private key by signing a server challenge; the server checks the signature against the public key in authorized_keys. The private key never crosses the network, so there is nothing to guess, phish in transit or reuse across servers. Keys with passphrases and an agent are also easier to revoke and audit per person."
      },
      {
        "question": "You get 'REMOTE HOST IDENTIFICATION HAS CHANGED'. What do you do?",
        "answer": "Stop and find out why. Common benign causes are a rebuilt server or a reused IP, but it can be interception. I would confirm the new fingerprint with the owner through another channel, such as the cloud console's instance output, and only then remove the old known_hosts entry with ssh-keygen -R."
      },
      {
        "question": "A script that runs ssh hangs forever in CI. Why, and how do you fix it?",
        "answer": "Probably a prompt for a password or host key confirmation, or a network drop with no timeout. Use BatchMode=yes so it fails rather than asking, ConnectTimeout, ServerAliveInterval, pre-populate known_hosts with the verified key, and run with a dedicated deploy key with minimal permissions."
      },
      {
        "question": "What is a bastion host, and what are the risks?",
        "answer": "A single hardened, publicly reachable machine that is the only door into a private network, with logging and tight security groups. Its risk is being a high-value target and a single point of failure, so keep it minimal, patched and monitored, use ProxyJump so private keys do not live on it, and avoid agent forwarding. Where possible replace it with a managed session service."
      },
      {
        "question": "How do you tell why an ssh connection fails?",
        "answer": "Use ssh -vvv to see the stages: TCP connect, host key, key offers, rejection. Timeout points at the network or firewall; refused points at no listener; Permission denied points at user, key or server-side permissions, confirmed in the server's auth log. I change one variable at a time, working from the network outward."
      },
      {
        "question": "Explain what ssh -L 5433:db.internal:5432 bastion does and when you would use it.",
        "answer": "It opens local port 5433 and forwards traffic through the encrypted connection to the bastion, which connects onward to db.internal:5432. It lets me use a local client against a private database without opening the database to the internet. It is temporary access for debugging; permanent access belongs in a VPN or managed access path."
      },
      {
        "question": "How would you manage SSH access for a customer team of twenty people over time?",
        "answer": "One key per person, never shared, with an inventory of who has access where, and removal at offboarding. Prefer short-lived credentials such as SSH certificates or cloud session managers with central audit, enforce passphrases or hardware-backed keys, and disable password login. Review authorized_keys periodically."
      },
      {
        "question": "A long database migration over SSH died when the VPN dropped. How do you prevent a repeat?",
        "answer": "Do not tie long work to an interactive session. Run it in tmux or screen, or better as a script launched as a service or CI job that logs to a file and can resume, and check it by reconnecting. Add keepalives, but the real fix is making the job independent of the terminal and idempotent."
      }
    ],
    "relatedTopics": [
      "linux-administration",
      "shell-scripting",
      "security-groups",
      "aws-ec2",
      "aws-iam"
    ],
    "keywords": [
      "ssh",
      "ssh keys",
      "bastion",
      "ProxyJump",
      "scp",
      "rsync",
      "known_hosts",
      "port forwarding"
    ]
  },
  {
    "id": "docker-fundamentals",
    "title": "Docker fundamentals",
    "level": "beginner",
    "description": "Phase 6 (Cloud and infrastructure): what containers really are (isolated Linux processes), how they differ from VMs, and how they behave and fail in production.",
    "explanation": "A **container** is an ordinary process (or a small group of processes) that the operating system has been told to isolate: it sees its own filesystem, its own process list, its own network interface and hostname, and it is only allowed a limited amount of CPU and memory. It is not a tiny computer. There is no second operating system inside it. **Docker** is the tool most people use to build, ship and run containers.\n\nFour words you must keep apart:\n- **Image**: a read-only package holding a filesystem (your app, its runtime, libraries) plus metadata such as the default command. Built once, run many times.\n- **Container**: a running (or stopped) instance of an image, plus a thin writable layer on top.\n- **Dockerfile**: the text recipe that builds an image.\n- **Registry**: a server that stores and distributes images (Docker Hub, Amazon ECR, GitHub Container Registry).\n\n**Containers vs virtual machines.** A VM emulates hardware and runs a full guest OS with its own kernel, so it boots in tens of seconds and costs hundreds of MB of memory even when idle. A container shares the host's kernel, so it starts in well under a second and costs almost nothing beyond the app itself. The price is weaker isolation: a kernel bug can affect every container on the host. Note that on a Mac or Windows laptop, Docker quietly runs a small Linux VM and your containers live inside it, because containers need a Linux kernel.\n\n**The mental model: a container is a process with a boundary.** Two Linux features make the boundary. **Namespaces** limit what the process can *see* (other processes, mounts, network, hostnames). **cgroups** (control groups) limit what it can *use* (memory, CPU, number of processes). The consequence that surprises beginners: **the container lives exactly as long as its main process (PID 1)**. If that process exits, the container stops. If you start a container whose command finishes immediately, it will look like Docker is broken, but it simply ran and exited.\n\n**Containers are disposable by design.** The writable layer is deleted with the container. Logs written to stdout and stderr are captured by Docker (`docker logs`). Anything you want to keep must live in a volume, a database or object storage. Treat containers like cattle: replace them, never nurse them. This is what makes rollbacks and scaling easy, and it is also why FDEs ship software as images: the customer runs the exact bytes you tested.\n\n**What actually goes wrong in production**\n- **Container exits immediately or restarts in a loop.** The main process crashed or finished. Check `docker logs` and the exit code in `docker inspect`. Code 1 is an app error, 137 means it was killed (SIGKILL), often by the out-of-memory killer, 143 is a graceful SIGTERM. A restart policy hides a crash loop, so alert on restart count.\n- **Killed by OOM.** No memory limit means one leaky container can take the host down; a limit that is too low means kills at traffic peaks. Set a limit based on measured usage, and watch memory.\n- **Slow, ugly shutdowns.** `docker stop` sends SIGTERM and after a grace period (10 seconds by default) SIGKILL. If your app is started through a shell wrapper, it never sees SIGTERM and in-flight requests are cut. Use the exec form of `CMD`, handle SIGTERM, and consider `--init`.\n- **Disk fills up.** Old images, stopped containers and unbounded JSON logs pile up. Set log rotation (`--log-opt max-size`) and prune on a schedule.\n- **Data vanishes after a redeploy.** It was written inside the container. Move it to a volume or external service before go-live.\n\n**The security reality.** Containers are not a security sandbox on par with a VM. Root inside a container is still root-ish on the kernel; run as a non-root user, drop capabilities you do not need, never mount the Docker socket into an app container, and keep the base image patched. For hostile multi-tenant code, use a VM-based isolation layer instead.",
    "analogy": "A container is a lunchbox: the meal and cutlery are packed inside, so it works the same at any table. A VM is bringing the whole kitchen.",
    "examples": [
      {
        "title": "A container is a process: lifecycle, environment and restarts (runnable model with Node)",
        "code": "const { spawnSync } = require(\"node:child_process\");\n\nfunction runContainer(name, script, timeoutMs = 2000) {\n  const result = spawnSync(process.execPath, [\"-e\", script], {\n    env: { APP_MODE: \"prod\" },\n    encoding: \"utf8\",\n    timeout: timeoutMs,\n  });\n  return { name, exitCode: result.status, signal: result.signal, stdout: result.stdout.trim() };\n}\n\nfunction runWithRestart(name, script, maxRestarts) {\n  for (let attempt = 0; attempt <= maxRestarts; attempt++) {\n    const outcome = runContainer(name, script);\n    console.log(name, \"attempt\", attempt, \"exit\", outcome.exitCode);\n    if (outcome.exitCode === 0) return outcome;\n  }\n  console.log(name, \"crash loop: giving up after\", maxRestarts, \"restarts\");\n}\n\nconsole.log(runContainer(\"web\", \"console.log(Object.keys(process.env).filter((k) => k.startsWith('APP_')).join(','))\"));\nrunWithRestart(\"flaky\", \"process.exit(1)\", 2);\nconsole.log(runContainer(\"hang\", \"setInterval(() => {}, 1000)\", 300));",
        "explanation": "This models, in plain Node, three facts: the child sees only the environment you hand it (like container env), a process that exits ends the container and a restart policy just reruns it a limited number of times, and a process that never exits must be stopped with a signal (exit code null, signal SIGTERM). It does not use real namespaces or cgroups; it is a model of the lifecycle.",
        "walkthrough": [
          {
            "code": "env: { APP_MODE: \"prod\" }",
            "explanation": "The child gets only this environment, like a container gets only the env vars you pass with -e. It does not inherit your shell's variables."
          },
          {
            "code": "exitCode: result.status, signal: result.signal",
            "explanation": "Exit code and signal are how you tell a crash (code 1), success (0) and a forced stop (signal) apart, exactly what docker inspect reports."
          },
          {
            "code": "for (let attempt = 0; attempt <= maxRestarts; attempt++)",
            "explanation": "A restart policy such as on-failure:2 is a bounded loop: rerun until success or give up."
          },
          {
            "code": "process.exit(1)",
            "explanation": "A process that always fails ends in a crash loop; the log line at the end is what an alert on restart count would catch."
          },
          {
            "code": "runContainer(\"hang\", \"setInterval(() => {}, 1000)\", 300)",
            "explanation": "A process that never exits is killed by the timeout, like docker stop escalating to a signal. status is null and signal is set."
          }
        ]
      },
      {
        "title": "The Docker lifecycle and resource limits (CLI, not run here)",
        "language": "bash",
        "code": "docker run -d --name api --memory 512m --cpus 1.5 \\\n  --restart on-failure:3 --init \\\n  --log-opt max-size=10m --log-opt max-file=3 \\\n  -p 127.0.0.1:8080:8080 -e APP_MODE=prod myorg/api:1.4.2\n\ndocker ps --filter name=api\ndocker logs --tail 50 -f api\ndocker stats --no-stream api\ndocker inspect -f '{{.State.ExitCode}} {{.State.OOMKilled}} {{.RestartCount}}' api\ndocker stop -t 30 api\ndocker rm api",
        "explanation": "Not run in this environment (it needs a Docker daemon and the image). It shows the production-minded flags: memory and CPU limits, a bounded restart policy, a proper init process, log rotation, a pinned image tag, and a port published only on localhost. The inspect line reads exit code, OOM flag and restart count, which answers most 'why did it die' questions."
      },
      {
        "title": "Debugging a container that exits immediately (CLI, not run here)",
        "language": "bash",
        "code": "docker ps -a --filter name=worker\ndocker logs worker\ndocker inspect -f 'exit={{.State.ExitCode}} oom={{.State.OOMKilled}} err={{.State.Error}}' worker\ndocker run --rm -it --entrypoint sh myorg/worker:1.4.2\ndocker run --rm -it --entrypoint sh -e APP_MODE=prod myorg/worker:1.4.2 -c \"env | sort && ls -la /app\"",
        "explanation": "Not run here. The order matters: confirm it exists (ps -a), read its output, read the exit state, then start a throwaway shell from the same image to inspect files and environment. Overriding the entrypoint lets you get in even when the real command crashes at start."
      }
    ],
    "howItWorks": "When you run `docker run`, the Docker client sends a request to the **Docker daemon** (`dockerd`), which hands container creation to a lower-level runtime (containerd, then runc). The runtime does the real work on Linux:\n1. Unpacks the image layers into a root filesystem and adds a writable layer.\n2. Creates namespaces (PID, mount, network, UTS, IPC, user) so the process sees a private view.\n3. Puts the process into a cgroup with your CPU and memory limits.\n4. Starts the image's command as PID 1 and connects its stdout and stderr to the log driver.\n\nThe daemon keeps the container's state (running, exited, exit code, restart count). When PID 1 exits, the runtime tears down the namespaces, the daemon records the exit code, and the restart policy decides whether to start it again. The container's writable layer survives until `docker rm`, which is why a stopped container can still be inspected or have files copied out with `docker cp`.\n\nBecause the kernel is shared, a container cannot run a different OS kernel or kernel version than the host, and architecture matters: an image built for amd64 will not run natively on arm64 (an Apple silicon laptop or a Graviton server) unless it is built multi-architecture or run under emulation, which is slow.",
    "diagram": "  docker CLI --> dockerd --> containerd --> runc\n                                              |\n        creates, for each container:          v\n   +---------------------------------------------+\n   | namespaces: PID, mount, net, UTS, IPC, user |  what it SEES\n   | cgroups:    memory, CPU, pids               |  what it USES\n   | rootfs:     image layers + writable layer   |\n   | PID 1:      your CMD (container ends with it)|\n   +---------------------------------------------+\n                     |\n          shared host kernel (Linux)\n\n  VM:  app | libs | guest OS kernel | virtual hardware\n  CTR: app | libs |  (host kernel shared)",
    "whyItExists": "\"It works on my machine\" comes from differences in OS packages, language versions and config between laptop, test and customer environments. VMs solved this but are heavy and slow to start. Containers ship the application and its dependencies as one immutable artifact that starts in milliseconds and packs densely onto servers. For an FDE the win is practical: the customer's team runs the exact image you tested, and a rollback is just starting the previous tag.",
    "whenToUse": "Use containers to package anything you deliver to a customer or deploy to ECS, Kubernetes or a VM, to give every developer an identical local stack (app plus Postgres plus Redis), to run tests against real dependencies, and to run several services on one host. They fit stateless services best. The alternatives are a plain systemd service on a VM (fine for one small app) or serverless functions (less ops, but tighter limits).",
    "whenNotToUse": "Skip containers for a single script on one machine you fully control, or when the customer's environment forbids them (some locked-down enterprises, or a platform that only accepts zip uploads). Do not rely on a container for strong isolation of untrusted code; use a VM or a sandbox designed for it. Be cautious running databases in containers in production unless you have solid volume, backup and failover handling; a managed database such as RDS is usually the safer choice.",
    "commonMistakes": [
      "Storing important data in the container's writable layer, which is deleted by docker rm or a redeploy.",
      "Running as root inside the container because it is the default, which widens the damage from any compromise.",
      "Expecting a container to keep running when its command is a short task or when a background process is detached: the container lives only as long as PID 1.",
      "Using the shell form of CMD so the app is not PID 1 and never receives SIGTERM, then wondering why deploys cut requests off.",
      "Setting no memory limit, so one memory leak takes down the whole host instead of one container.",
      "Treating Docker as a VM: SSHing into containers, patching them by hand, and building up unreproducible state.",
      "Ignoring CPU architecture, building on an Apple silicon laptop and deploying to amd64 servers (or the reverse) without a multi-platform build."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Without running anything, explain in your own words the difference between an image, a container, a Dockerfile and a registry, then draw the VM versus container stack. State what happens to the container the moment its main process exits and what happens to its writable layer."
      },
      {
        "difficulty": "Medium",
        "prompt": "Run `docker run --rm hello-world`, then run nginx detached with a name, port 8080 published, a 128m memory limit and a restart policy. Use ps, logs, stats and inspect to show its state, then stop and remove it. Write down which command told you each fact."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: containerise a tiny HTTP service for a pretend customer (any language). Run it with limits and a non-root user, pass config through environment variables, and prove it prints structured logs to stdout. Hand it over as a one-line docker run command plus the expected output."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose. (1) Start a container whose command exits with code 1 under --restart always and observe the loop and restart count. (2) Start a process that allocates memory past a 64m limit and confirm exit code 137 and OOMKilled true. (3) Run a server via shell-form CMD and time docker stop, then fix it with exec form and a SIGTERM handler. Record before and after for each."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook titled 'A container will not stay up'. It must contain the symptom, the exact diagnostic commands in order, a table of exit codes (0, 1, 137, 143) with likely causes, the first three fixes to try, what to alert on (restart count, OOM kills, disk usage), and who to escalate to."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between a container and a virtual machine?",
        "answer": "A VM virtualises hardware and runs a full guest OS with its own kernel, so it is heavy but strongly isolated. A container is an isolated process sharing the host kernel, using namespaces and cgroups, so it starts fast and is light but has a weaker isolation boundary. On Mac and Windows, containers actually run inside a hidden Linux VM."
      },
      {
        "question": "A container exits a second after starting. How do you diagnose it?",
        "answer": "Check docker ps -a, read docker logs, then inspect the exit code and OOMKilled flag. Code 1 usually means an app error such as bad config, 137 means killed, often by OOM, 127 means command not found. Then start a throwaway shell from the same image with the entrypoint overridden to look at files and env."
      },
      {
        "question": "Why does a container stop when you run a daemon in the background inside it?",
        "answer": "The container lives exactly as long as its main process, PID 1. If the command starts a daemon and returns, PID 1 exits and the container stops. The service must run in the foreground as the main process."
      },
      {
        "question": "What does docker stop actually do, and why can deploys drop requests?",
        "answer": "It sends SIGTERM to PID 1, waits a grace period (10 seconds by default), then sends SIGKILL. If the app is launched through a shell wrapper it never receives SIGTERM, so it is killed abruptly mid-request. Use the exec form of CMD, handle SIGTERM by finishing in-flight work, and raise the grace period if needed."
      },
      {
        "question": "Are containers secure?",
        "answer": "They isolate processes but share the kernel, so the boundary is weaker than a VM. Reduce risk by running as non-root, dropping capabilities, using read-only filesystems where possible, never mounting the Docker socket, patching base images and scanning them. For untrusted multi-tenant code I would use VM-level isolation."
      },
      {
        "question": "Where should a container's data and logs go?",
        "answer": "Logs go to stdout and stderr so the platform can collect them; do not write log files inside the container. Durable data goes to a volume, a managed database or object storage. The writable layer is for scratch only, because it disappears with the container."
      },
      {
        "question": "A customer's server is arm64 and your laptop is arm64, but their prod cluster is amd64. What do you do?",
        "answer": "Build for the target platform, either with docker buildx --platform linux/amd64 or a multi-architecture manifest, ideally in CI on the right architecture. Running the wrong architecture fails with an exec format error or runs very slowly under emulation. I would also test the final image on the real target before handover."
      },
      {
        "question": "How do you stop one container from taking down the host?",
        "answer": "Set memory and CPU limits, and a pids limit, so the kernel kills or throttles the offender instead of the host. Add log rotation, a bounded restart policy and alerts on OOM kills and restart counts. Size limits from measured usage rather than guessing, since too tight a limit causes kills at peak traffic."
      }
    ],
    "relatedTopics": [
      "docker-images-and-containers",
      "docker-networking",
      "docker-volumes",
      "docker-compose",
      "container-registries"
    ],
    "keywords": [
      "docker",
      "container",
      "namespaces",
      "cgroups",
      "pid 1",
      "restart policy",
      "exit code"
    ]
  },
  {
    "id": "docker-images-and-containers",
    "title": "Docker images and containers",
    "level": "beginner",
    "description": "Phase 6 (Cloud and infrastructure): how Dockerfiles become layered images, how the build cache works, and how to build small, safe, reproducible images.",
    "explanation": "An **image** is an ordered stack of read-only **layers** plus a small JSON config (default command, environment, user, exposed ports). A **Dockerfile** is the recipe. Instructions that change the filesystem (`RUN`, `COPY`, `ADD`) each add a layer; others (`ENV`, `CMD`, `USER`) only change metadata. When you run an image, Docker adds one thin **writable layer** on top; that is the container.\n\nThe instructions you use daily:\n- `FROM`: the base image to start from (`node:20-slim`, `python:3.12-slim`, `alpine`).\n- `WORKDIR`: sets the working directory.\n- `COPY`: copies files from your build context into the image.\n- `RUN`: executes a command at **build time** and saves the result as a layer.\n- `ENV` and `ARG`: environment variables and build-time arguments.\n- `USER`: which user the process runs as.\n- `ENTRYPOINT` and `CMD`: what runs at **start time**. `ENTRYPOINT` is the fixed program, `CMD` its default arguments. Prefer the exec form (`[\"node\", \"server.js\"]`) over the shell form so the app is PID 1 and receives signals.\n\n**The build cache** is the single most important thing to understand. Docker caches each layer, keyed by the parent layer plus the instruction. For `COPY`, the key also includes a checksum of the copied files. For `RUN`, the key is only the command text, not what the command would produce today. If a layer changes, **every layer after it is rebuilt**. So order instructions from least to most frequently changing: base image, system packages, dependency manifests (`package.json`, `requirements.txt`), install dependencies, and only then your source code.\n\n**Build context and `.dockerignore`.** `docker build .` first sends the whole directory (the context) to the builder. Without a `.dockerignore`, that includes `node_modules`, `.git`, `.env` files and test data. That slows builds, busts the cache whenever any of those change, and can leak secrets into the image. Ignore them.\n\n**Tags and digests.** A tag such as `node:20` is a mutable pointer; the same tag can point to a different image next month. A **digest** (`node@sha256:...`) is immutable. For reproducible customer deliveries, pin a specific version tag at minimum, and a digest where supply-chain safety matters. Never deploy `latest`; you cannot tell what is running or roll back to it.\n\n**Small images, fewer problems.** Use a slim base, install only what you need, and use **multi-stage builds**: compile in a fat stage that has compilers and dev dependencies, then copy only the built output into a small final stage. Deleting a file in a later layer does **not** shrink the image, because the earlier layer still contains it. Clean up in the same `RUN` that created the mess.\n\n**What actually goes wrong in production**\n- **Secrets baked into the image.** A `.env` or an `ARG TOKEN` ends up in a layer, and anyone who can pull the image can read it with `docker history` or by unpacking it. Pass secrets at run time or use BuildKit secret mounts (`RUN --mount=type=secret`), and rotate anything that leaked.\n- **Stale cache hides a security fix.** `RUN apt-get update` in its own layer is cached forever, so a later `apt-get install` uses old package lists. Combine them in one `RUN` and rebuild with `--no-cache` or `--pull` on a schedule.\n- **A mutable tag changes underneath you.** Staging and prod pull `node:20` on different days and behave differently. Pin versions and rebuild deliberately.\n- **Huge image, slow deploys.** A 1.5 GB image makes every rollout slow and every cold start painful. Use slim bases, multi-stage builds and a tight `.dockerignore`.\n- **Runs as root and ignores SIGTERM.** Add a `USER`, use the exec form, and test `docker stop` timing.",
    "analogy": "An image is a stack of transparent sheets: each Dockerfile step adds a sheet, unchanged sheets are reused, and a running container is a sticky note on top that you throw away.",
    "examples": [
      {
        "title": "A production-minded Dockerfile for a Node app (not run here)",
        "language": "dockerfile",
        "code": "FROM node:20-slim\nENV NODE_ENV=production\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN npm ci --omit=dev\nCOPY src ./src\nRUN chown -R node:node /app\nUSER node\nEXPOSE 3000\nHEALTHCHECK --interval=30s --timeout=3s CMD node -e \"fetch('http://localhost:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))\"\nCMD [\"node\", \"src/server.js\"]",
        "explanation": "Not built here (no Docker daemon and no app). Order is the point: the manifest is copied and dependencies installed before the source, so a code change reuses the expensive npm layer. It runs as the unprivileged node user, uses the exec form of CMD, and defines a health check. The HEALTHCHECK uses Node's built-in fetch, which exists in Node 18 and later.",
        "walkthrough": [
          {
            "code": "FROM node:20-slim",
            "explanation": "Start from a slim official base. Pin the major version at least; pin a digest for strict reproducibility."
          },
          {
            "code": "COPY package.json package-lock.json ./\nRUN npm ci --omit=dev",
            "explanation": "Only the manifests are copied first. This layer is rebuilt only when dependencies change. npm ci installs exactly what the lockfile says."
          },
          {
            "code": "COPY src ./src",
            "explanation": "Source comes last because it changes on every commit. Only this layer and later ones rebuild."
          },
          {
            "code": "USER node",
            "explanation": "The process no longer runs as root. Files it must write need the right ownership, which is why chown ran earlier."
          },
          {
            "code": "CMD [\"node\", \"src/server.js\"]",
            "explanation": "Exec form: node is PID 1 and receives SIGTERM directly, so docker stop shuts the app down gracefully."
          }
        ]
      },
      {
        "title": "Why instruction order matters: a model of the layer cache (runnable with Node)",
        "code": "const { createHash } = require(\"node:crypto\");\nconst sha = (text) => createHash(\"sha256\").update(text).digest(\"hex\").slice(0, 8);\n\nfunction build(steps, files, cache) {\n  let parent = \"scratch\";\n  return steps.map(([instruction, names]) => {\n    const copied = instruction === \"COPY\" ? names.map((n) => n + \":\" + files[n]).join(\"|\") : \"\";\n    const key = sha(parent + instruction + names.join(\",\") + copied);\n    const status = cache.has(key) ? \"CACHED\" : \"BUILT \";\n    cache.add(key);\n    parent = key;\n    return status + \" \" + instruction + \" \" + names.join(\",\");\n  });\n}\n\nconst files = { \"package.json\": \"v1\", \"src/app.js\": \"v1\" };\nconst bad = [[\"COPY\", [\"package.json\", \"src/app.js\"]], [\"RUN\", [\"npm install\"]]];\nconst good = [[\"COPY\", [\"package.json\"]], [\"RUN\", [\"npm install\"]], [\"COPY\", [\"src/app.js\"]]];\nconst caches = { bad: new Set(), good: new Set() };\n\nbuild(bad, files, caches.bad);\nbuild(good, files, caches.good);\nfiles[\"src/app.js\"] = \"v2\";\nconsole.log(\"bad order after editing app.js:\\n\" + build(bad, files, caches.bad).join(\"\\n\"));\nconsole.log(\"good order after editing app.js:\\n\" + build(good, files, caches.good).join(\"\\n\"));",
        "explanation": "Each layer's key hashes the parent key, the instruction and, for COPY, the file contents. Editing app.js changes the first layer in the bad order, so the slow install reruns. In the good order only the final COPY rebuilds. This is a model of the idea, not Docker's exact algorithm."
      },
      {
        "title": "Multi-stage build and .dockerignore for a Python service (not run here)",
        "language": "dockerfile",
        "code": "FROM python:3.12-slim AS build\nWORKDIR /src\nCOPY requirements.txt .\nRUN pip install --no-cache-dir --prefix=/install -r requirements.txt\n\nFROM python:3.12-slim\nWORKDIR /app\nCOPY --from=build /install /usr/local\nCOPY app ./app\nRUN useradd --create-home appuser\nUSER appuser\nCMD [\"python\", \"-m\", \"app.main\"]",
        "explanation": "Not built here. Pair it with a .dockerignore listing .git, .env, __pycache__/, tests/ and *.md. The first stage installs dependencies into a prefix; the final stage copies only that result, so pip caches and any build tools stay out of the shipped image. The .dockerignore keeps .env, .git and tests out of the build context, which both speeds the build and prevents secret leaks."
      }
    ],
    "howItWorks": "`docker build -t myapp:1.0 .` sends the build context to the builder (BuildKit in current Docker). It walks the Dockerfile top to bottom. For each instruction it computes a cache key; on a hit it reuses the stored layer, on a miss it executes the instruction in a temporary container, snapshots the filesystem changes as a new layer and stores it. Layers are content-addressed (named by the hash of their content), so images that share a base share those layers on disk and during pulls.\n\nAn image is described by a **manifest** listing its layers and a **config** blob. Pushing and pulling move only the layers the other side lacks, which is why a small code change produces a small push. A tag is just a label pointing at a manifest; the digest identifies the manifest content itself.\n\nAt `docker run`, a union filesystem (overlay2 on most Linux hosts) stacks the read-only layers and adds a writable layer on top using copy-on-write: reading a file finds it in the topmost layer that has it, and the first write to a lower-layer file copies it up into the writable layer. Remove the container and that top layer is deleted; the image layers are untouched, so starting another container is instant.",
    "diagram": "  Dockerfile                 Image (read-only layers)\n  ----------                 ------------------------\n  FROM node:20-slim      ->  [ base OS + node ]  shared\n  COPY package*.json ./  ->  [ manifests      ]  rarely changes\n  RUN npm ci             ->  [ node_modules   ]  big, cached\n  COPY src ./src         ->  [ your code      ]  changes often\n  CMD [\"node\", \"x.js\"]   ->  metadata only\n\n  docker run  -->  image layers (read-only)\n                   + [ writable layer ]  <- the container\n\n  change \"your code\"  =>  only the top layer rebuilds\n  change \"manifests\"  =>  manifests, npm ci, code all rebuild",
    "whyItExists": "Building an environment from scratch on every deploy is slow, and shipping a full copy of every dependency each time is wasteful. Layers plus content addressing let Docker rebuild only what changed, store shared parts once and transfer only missing layers. A written, versioned Dockerfile also turns 'how is this set up?' from tribal knowledge into code that anyone, including the customer's team, can read and rebuild.",
    "whenToUse": "Write a Dockerfile for every service you deploy as a container, and a multi-stage build whenever the build needs compilers or dev dependencies the runtime does not. Tune the cache order and .dockerignore as soon as builds take more than a minute. Use a pinned digest for customer handovers and regulated environments. Alternatives such as Buildpacks or Nix can build images without a Dockerfile if the customer standardises on them.",
    "whenNotToUse": "Do not bake secrets, per-environment config or customer data into an image; inject them at run time. Do not use an image as a place to persist state. Avoid exotic cleverness (hundreds of lines of shell in one RUN) when a simple multi-stage build would do, and avoid the huge 'one image that does everything' pattern: one process per container is easier to scale, monitor and replace.",
    "commonMistakes": [
      "Copying the whole project (COPY . .) before installing dependencies, so any source edit reinstalls everything.",
      "Having no .dockerignore, which ships node_modules, .git and .env into the context and sometimes into the image.",
      "Deploying the latest tag, so nobody knows which version runs and rollbacks are guesswork.",
      "Putting RUN apt-get update and RUN apt-get install in separate layers, so stale package lists are served from cache.",
      "Believing rm in a later RUN shrinks the image; the deleted files still sit in the earlier layer.",
      "Passing secrets with ARG or ENV, which remain visible in docker history and in the image config.",
      "Using the shell form CMD node server.js, so signals never reach the app, or running as root by default."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take this Dockerfile order: COPY . ., RUN npm ci, CMD. Label each instruction as build-time or start-time, mark which ones create layers, and say which ones rebuild when you edit one source file. Then rewrite the order so that edit rebuilds only one layer."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a Dockerfile for a tiny Node or Python HTTP service plus a .dockerignore. Build it, change one source file, rebuild, and capture the build output showing which steps were CACHED. Report the image size from docker images."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take a small API with a build step (TypeScript compile or a Python wheel build) and convert it to a multi-stage build that runs as a non-root user with a HEALTHCHECK. Compare image sizes before and after and list what you removed from the final stage."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose. (1) Put a fake secret in an ARG and recover it with docker history. (2) Create the stale apt cache problem by splitting update and install. (3) Delete a 100 MB file in a later RUN and show the image did not shrink. (4) Build the same Dockerfile on a different day with a floating tag and diff the image IDs. Document the fix for each."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page 'Image standards' decision record for a customer team. It must contain: the approved base images and why, the pinning policy (tag or digest), the required Dockerfile conventions (non-root, exec form, HEALTHCHECK, .dockerignore), how secrets are passed, the tagging scheme (git SHA plus semver), how often images are rebuilt for patches, and the scanning gate in CI."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Explain Docker layers and the build cache.",
        "answer": "Each filesystem-changing instruction produces a read-only layer, cached by parent layer plus the instruction (and file checksums for COPY). If a layer is invalidated, all later layers rebuild. So you order instructions from least to most frequently changing, putting dependency installs before source copies."
      },
      {
        "question": "CMD versus ENTRYPOINT versus RUN?",
        "answer": "RUN executes at build time and its filesystem result is baked into a layer. ENTRYPOINT is the program that runs when the container starts and CMD supplies its default arguments, which can be overridden on the command line. Use the exec (JSON array) form so the app is PID 1 and receives signals."
      },
      {
        "question": "How would you shrink a 1.2 GB image?",
        "answer": "Switch to a slim or distroless base, use a multi-stage build so compilers and dev dependencies stay out, add a thorough .dockerignore, install only production dependencies, and clean caches in the same RUN that creates them. Then check docker history to find the biggest layers. Removing files in a later layer does not help."
      },
      {
        "question": "How do you handle secrets at build time and run time?",
        "answer": "Never put them in the image: ARG, ENV and COPY of a .env all persist in layers or config. At build time use BuildKit secret mounts so they are never stored in a layer. At run time inject through the orchestrator or a secrets manager as environment variables or mounted files, and rotate anything that has leaked."
      },
      {
        "question": "Why is latest a bad tag for production?",
        "answer": "It is mutable and implicit: it changes without notice, so two environments can run different code under the same name and you cannot reliably roll back. Use immutable version tags such as a git SHA or semver, and a digest if you need cryptographic pinning."
      },
      {
        "question": "A build takes ten minutes every time even though only one file changed. What do you check?",
        "answer": "Look at the build output for which step first shows no CACHED. Usually COPY . . comes before the dependency install, or the .dockerignore is missing so a changing file such as .git or a log invalidates the copy. Reorder, add ignores, and consider a BuildKit cache mount for the package manager cache."
      },
      {
        "question": "What is the difference between an image digest and a tag?",
        "answer": "A tag is a movable label someone can repoint at a new image. A digest is the sha256 of the image manifest, so it always refers to exactly the same content. Pinning a digest gives reproducibility and supply-chain safety at the cost of needing a process to update it."
      },
      {
        "question": "A customer asks why your image runs as a non-root user and what breaks because of it. What do you say?",
        "answer": "Root inside a container weakens isolation, so I drop to an unprivileged user to limit damage if the app is compromised. What breaks is anything needing privileged ports below 1024 (use a high port and map it), or writing to paths owned by root (fix ownership at build time or use a volume with the right permissions)."
      }
    ],
    "relatedTopics": [
      "docker-fundamentals",
      "docker-volumes",
      "docker-compose",
      "container-registries",
      "ci-cd-fundamentals"
    ],
    "keywords": [
      "dockerfile",
      "layers",
      "build cache",
      "multi-stage",
      "dockerignore",
      "tags",
      "digest"
    ]
  },
  {
    "id": "docker-networking",
    "title": "Docker networking",
    "level": "intermediate",
    "description": "Phase 6 (Cloud and infrastructure): how containers reach each other and the outside world through bridge networks, name resolution and published ports.",
    "explanation": "Every container gets its own **network namespace**: its own interfaces, IP address, routing table and a private `localhost`. That isolation is why networking confuses people. Two questions cover almost everything: **who is calling whom**, and **which address does the caller use**.\n\nNetwork drivers you will meet:\n- **bridge**: the default on a single host. Docker creates a virtual switch and connects each container to it with its own IP (commonly in a 172.x.x.x range).\n- **host**: the container shares the host's network stack directly. No port mapping, no isolation, and port clashes are possible. Linux only in practice.\n- **none**: no network except loopback.\n- **overlay**: spans multiple hosts (Swarm and similar). Mostly not an FDE's first concern.\n\n**User-defined bridge networks** are the thing to use. On a network you create (`docker network create appnet`), Docker runs an **embedded DNS server** so containers resolve each other **by container name or service name**. The default `bridge` network does not provide this name resolution, so use your own network or Docker Compose (which creates one for you). Never hard-code container IPs; they change when containers are recreated.\n\n**Published ports** (`-p 8080:80`) are the front door from outside. The format is `host_port:container_port`. Docker adds forwarding rules (iptables or nftables on Linux) so traffic to the host's port 8080 goes to port 80 inside the container. Only published ports are reachable from outside the host. Containers on the **same** network talk to each other directly on the container's real port, with no publishing needed. `EXPOSE` in a Dockerfile is documentation only; it publishes nothing.\n\n**The five rules that explain most bugs**\n1. Inside a container, `localhost` is the container itself, not the host and not another container. To reach the database, use its service name.\n2. A server must listen on `0.0.0.0` inside the container. If it listens on `127.0.0.1`, even published ports and sibling containers are refused, because the traffic arrives on the container's other interface.\n3. A published port's default bind address is all host interfaces. `-p 5432:5432` can expose your database to the network; use `-p 127.0.0.1:5432:5432` for local-only.\n4. Reaching the host from a container: `host.docker.internal` works on Docker Desktop; on Linux add `--add-host=host.docker.internal:host-gateway`.\n5. Between containers use the container port; from the host use the published port. Mixing them up gives 'connection refused'.\n\n**What actually goes wrong in production**\n- **'Connection refused' to a sibling container.** Usually the app calls `localhost`, or the target binds to 127.0.0.1, or the callers are on different networks. Check with `docker network inspect` and `docker exec` plus `curl` or `nc` from inside the caller.\n- **'Port is already allocated'.** Another container or host process holds the host port. Find it with `docker ps` or `ss -ltnp`, or let the platform pick ports and put a reverse proxy in front.\n- **Database exposed to the internet.** A published 0.0.0.0 port plus a cloud security group that was opened too wide. Docker's own forwarding rules can also bypass host firewall tools like ufw. Publish to 127.0.0.1 or not at all, and keep the cloud firewall tight.\n- **Name resolves in one place but not another.** The service started before its dependency was ready or sits on another network. Add health checks and retries, and attach services to the right shared network.\n- **Intermittent timeouts.** Container IP changes after a restart while something cached the IP, or a connection pool never reconnects. Always resolve by name and handle reconnects.",
    "analogy": "A user-defined network is an office intercom: people inside call each other by name, and the published ports are the front door where outsiders can knock.",
    "examples": [
      {
        "title": "Models localhost, DNS names, bind addresses and published ports (runnable with Python)",
        "language": "python",
        "code": "class Container:\n    def __init__(self, name, ip, listens_on, bind=\"0.0.0.0\"):\n        self.name, self.ip, self.listens_on, self.bind = name, ip, listens_on, bind\n\ncontainers = {\n    \"web\": Container(\"web\", \"172.18.0.2\", {80}),\n    \"db\": Container(\"db\", \"172.18.0.3\", {5432}),\n    \"cache\": Container(\"cache\", \"172.18.0.4\", {6379}, bind=\"127.0.0.1\"),\n}\ndns = {name: c for name, c in containers.items()}\npublished = {8080: (\"web\", 80)}\n\ndef connect(source, host, port):\n    target = containers[source] if host in (\"localhost\", \"127.0.0.1\") else dns.get(host)\n    if target is None:\n        return \"FAIL: cannot resolve \" + host\n    if port not in target.listens_on:\n        return \"FAIL: connection refused, \" + target.name + \" is not listening on \" + str(port)\n    if target.name != source and target.bind == \"127.0.0.1\":\n        return \"FAIL: refused, \" + target.name + \" listens on 127.0.0.1 only\"\n    return \"ok: \" + source + \" -> \" + target.name + \":\" + str(port)\n\ndef from_host(host_port):\n    if host_port not in published:\n        return \"FAIL: host port \" + str(host_port) + \" is not published\"\n    name, port = published[host_port]\n    return \"ok: host:\" + str(host_port) + \" -> \" + name + \":\" + str(port)\n\nprint(connect(\"web\", \"db\", 5432))\nprint(connect(\"web\", \"localhost\", 5432))\nprint(connect(\"web\", \"cache\", 6379))\nprint(connect(\"web\", \"database\", 5432))\nprint(from_host(8080))\nprint(from_host(5432))",
        "explanation": "This is a model of the rules, not real networking. It reproduces the classic failures: localhost points at the caller itself, a server bound to 127.0.0.1 refuses siblings, an unknown name does not resolve, and an unpublished port is unreachable from the host. Each FAIL line matches a real error message pattern you will see in production."
      },
      {
        "title": "App and database on a user-defined network (CLI, not run here)",
        "language": "bash",
        "code": "docker network create appnet\n\ndocker run -d --name db --network appnet \\\n  -e POSTGRES_PASSWORD=dev postgres:16\n\ndocker run -d --name api --network appnet \\\n  -e DATABASE_URL=postgres://postgres:dev@db:5432/postgres \\\n  -p 127.0.0.1:8080:8080 myorg/api:1.4.2\n\ndocker exec api sh -c \"getent hosts db\"\ncurl -s http://127.0.0.1:8080/health",
        "explanation": "Not run here (needs a Docker daemon and an image). The api container reaches Postgres at the hostname db on port 5432 with no port published for the database. Only the api is published, and only to localhost. getent hosts db proves name resolution from inside the caller.",
        "walkthrough": [
          {
            "code": "docker network create appnet",
            "explanation": "Creates a user-defined bridge with built-in DNS, so containers on it can find each other by name."
          },
          {
            "code": "docker run -d --name db --network appnet ...",
            "explanation": "The container name db becomes its DNS name. No -p flag, so nothing outside the network can reach the database."
          },
          {
            "code": "-e DATABASE_URL=postgres://postgres:dev@db:5432/postgres",
            "explanation": "The app uses the service name db and the container port 5432, never localhost and never a hard-coded IP."
          },
          {
            "code": "-p 127.0.0.1:8080:8080",
            "explanation": "Publishes the API on the host's loopback only. Dropping the 127.0.0.1 prefix would expose it on every interface."
          },
          {
            "code": "docker exec api sh -c \"getent hosts db\"",
            "explanation": "First debugging move: run the lookup from inside the caller, because that is the viewpoint that matters."
          }
        ]
      },
      {
        "title": "Diagnosing 'connection refused' (CLI, not run here)",
        "language": "bash",
        "code": "docker network ls\ndocker network inspect appnet -f '{{range .Containers}}{{.Name}} {{.IPv4Address}}{{\"\\n\"}}{{end}}'\ndocker port api\ndocker exec api sh -c \"nc -zv db 5432\"\ndocker exec db sh -c \"ss -ltn\"\ndocker run --rm --network appnet curlimages/curl -sS http://api:8080/health",
        "explanation": "Not run here. Walk from outside in: are both containers on the same network, what is published, can the caller reach the callee's port from inside, and what address is the target actually listening on (127.0.0.1 versus 0.0.0.0). The last line uses a throwaway curl container on the same network as a neutral test client. Some minimal images lack nc or ss; use a debug image on the same network instead."
      }
    ],
    "howItWorks": "On a Linux host, Docker creates a virtual bridge device (commonly `docker0` for the default network, `br-<id>` for user-defined ones). For each container it creates a **veth pair**, a virtual cable with one end in the container's network namespace (shown as `eth0`) and the other plugged into the bridge. Docker assigns an IP from the network's subnet, and the bridge forwards traffic between containers on it.\n\nFor **name resolution** on user-defined networks, each container's resolver points at an embedded DNS server (at 127.0.0.11 inside the container). It answers container names, service names and aliases for peers on the same network, and forwards everything else to the host's DNS servers.\n\nFor **outbound traffic**, Docker sets up NAT (masquerade) so packets leave with the host's IP. For **inbound published ports**, it adds forwarding rules, with a small proxy for some cases, that rewrite traffic arriving at hostIP:hostPort to containerIP:containerPort. On Docker Desktop (Mac, Windows) all of this happens inside the hidden Linux VM, and Docker Desktop forwards published ports to your machine's localhost.",
    "diagram": "  Internet / your laptop\n          |  http://host:8080\n  +-------v----------------------------------------+\n  | HOST    published: 8080 -> web:80  (NAT rule)  |\n  |                                                |\n  |   user-defined bridge \"appnet\"  172.18.0.0/16  |\n  |   +--------+     +--------+     +--------+     |\n  |   | web    |---->| api    |---->| db     |     |\n  |   | .0.2   | DNS | .0.3   | DNS | .0.4   |     |\n  |   | :80    | api | :8080  | db  | :5432  |     |\n  |   +--------+     +--------+     +--------+     |\n  |  embedded DNS: names -> IPs (never hard-code)  |\n  +------------------------------------------------+\n  inside web: \"localhost\" = web itself, not api or db\n  db has no published port: unreachable from outside",
    "whyItExists": "Containers need isolation by default so one service cannot accidentally reach or bind another's ports, yet real applications are several cooperating services. Per-container network namespaces, DNS by name and explicit port publishing give you a private internal network and a deliberately small public surface. Without it you would juggle host ports and IPs by hand, and every environment would differ.",
    "whenToUse": "Use a user-defined network (or Compose, which creates one) whenever services must talk to each other, publish only the edge service, and keep databases and caches internal. Use the host driver only for rare cases such as very high packet-rate workloads or when you must see the host's interfaces. Use host.docker.internal for a container that must call a service running on the developer's machine.",
    "whenNotToUse": "Avoid the host network driver for normal apps: it removes isolation, causes port clashes between containers, and does not work the same on Docker Desktop. Do not publish every port 'to be safe'; each published port is attack surface. Do not use Docker's default bridge for multi-service apps (no DNS by name), and do not rely on container IPs. At multi-host scale, Docker networking alone is not enough; use the orchestrator's networking (ECS, Kubernetes).",
    "commonMistakes": [
      "Using localhost in an app container to reach the database or another service, which points at the container itself.",
      "Binding the server to 127.0.0.1 inside the container, so published ports and sibling containers are refused. Bind to 0.0.0.0.",
      "Publishing a database with -p 5432:5432 on a public host, exposing it on all interfaces.",
      "Hard-coding container IPs, which change on recreate, instead of using names on a user-defined network.",
      "Assuming EXPOSE publishes a port; it is documentation only and needs -p or Compose ports to take effect.",
      "Putting services on different networks and expecting them to resolve each other.",
      "Mixing host and container ports: calling the published host port from another container instead of the container port."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Without running anything, explain what -p 127.0.0.1:8080:80 means, who can reach it, and what localhost means inside a container. Draw the bridge network for a web, api and db setup and mark which ports are published."
      },
      {
        "difficulty": "Medium",
        "prompt": "Create a network, start a Redis container on it with no published port, then run a second throwaway container on the same network that pings or redis-cli's it by name. Then run a third container on the default bridge and show that the name does not resolve."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: wire a small web app, an API and Postgres on one user-defined network so that only the web app is published (on localhost). Prove from inside the api container that the database name resolves and that the database is not reachable from the host."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose. (1) Make a server bind 127.0.0.1 and show siblings are refused. (2) Start two containers publishing the same host port and read the error. (3) Use localhost for the DB host and capture the failure. (4) Restart the DB and see whether your client reconnects. Record the symptom, the one command that diagnoses it, and the fix."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page 'Container network troubleshooting' runbook. It must contain a decision tree (can it resolve, can it connect, is anything listening, on which address), the exact commands for each branch, a table of error messages to likely causes, the rules for what may be published and to which interface, and a note on Docker Desktop versus Linux differences."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why can't my app container reach the database at localhost:5432?",
        "answer": "Inside a container localhost is the container's own loopback, not the host or another container. Put both on a user-defined network and connect to the database's service name, for example db:5432. If the database is on your host instead, use host.docker.internal (or host-gateway on Linux)."
      },
      {
        "question": "What does -p 8080:80 do, and what does EXPOSE do?",
        "answer": "-p forwards traffic arriving at host port 8080 to port 80 in the container, on all host interfaces unless you prefix an address. EXPOSE only documents which port the image listens on; it publishes nothing by itself."
      },
      {
        "question": "Default bridge versus user-defined bridge?",
        "answer": "A user-defined bridge gives automatic DNS resolution of container names, better isolation and the ability to attach and detach containers live. The default bridge has no name resolution, so you would need legacy links or IPs. In practice always create your own network, or use Compose."
      },
      {
        "question": "A server works with curl inside its container but is refused from the host through a published port. Why?",
        "answer": "It is most likely bound to 127.0.0.1, so it only accepts connections arriving on loopback inside the container. Forwarded traffic arrives on the container's network interface, so the app must listen on 0.0.0.0. Check with ss -ltn inside the container."
      },
      {
        "question": "How do you keep a database private but let the app use it?",
        "answer": "Put them on the same user-defined network and do not publish the database port at all. The app connects by name on the container port. If you need local access for development, publish to 127.0.0.1 only. In the cloud, also keep security groups tight."
      },
      {
        "question": "A customer complains the database was reachable from the internet despite a host firewall. What happened?",
        "answer": "Probably a published port bound to 0.0.0.0, and Docker's forwarding rules can bypass host firewall tools such as ufw because they are applied in the packet path before those rules. I would publish only to 127.0.0.1 or not at all, use a reverse proxy for public traffic, and enforce rules at a cloud security group or in the DOCKER-USER chain."
      },
      {
        "question": "Two services start together and the app fails with could not resolve host or connection refused at boot. What do you do?",
        "answer": "Start order is not readiness. Add a health check on the dependency and make the app retry with backoff instead of crashing, and in Compose use depends_on with condition service_healthy. Also confirm both are on the same network. Making the app resilient is better than relying on start order."
      },
      {
        "question": "When would you use host networking?",
        "answer": "Rarely: when you need the host's real interfaces, such as network tools, or to avoid NAT overhead in a very high-throughput case. The trade-offs are no isolation, port clashes, and it does not behave the same on Docker Desktop. For normal services I prefer bridge networks with explicit published ports."
      }
    ],
    "relatedTopics": [
      "docker-compose",
      "security-groups",
      "docker-fundamentals",
      "aws-vpc-and-subnets"
    ],
    "keywords": [
      "bridge network",
      "published ports",
      "docker dns",
      "localhost",
      "0.0.0.0",
      "host.docker.internal",
      "iptables"
    ]
  },
  {
    "id": "docker-volumes",
    "title": "Docker volumes",
    "level": "intermediate",
    "description": "Phase 6 (Cloud and infrastructure): keeping data alive beyond a container with named volumes, bind mounts and tmpfs, and avoiding data-loss and permission traps.",
    "explanation": "A container's writable layer is deleted with the container. That is a feature for code and a disaster for data. A **volume** is storage that lives **outside** the container's lifecycle, mounted into the container at a path you choose. The container sees an ordinary directory; Docker keeps the data safe when the container is removed or replaced.\n\nThree kinds of mount:\n- **Named volume** (`-v pgdata:/var/lib/postgresql/data`): created and managed by Docker (on Linux under `/var/lib/docker/volumes`). Best for databases and application state: portable across container recreation, and Docker handles location and permissions.\n- **Bind mount** (`-v \"$PWD/src:/app/src\"`): maps an exact host path into the container. Best for development (edit code on the host, see it live) and for supplying config files. The host path must exist and its permissions matter.\n- **tmpfs mount**: in-memory storage that disappears when the container stops. Use for scratch data and secrets you do not want on disk.\n\n`--mount` is the explicit, verbose syntax (`--mount type=volume,source=pgdata,target=/data`) and `-v` is the short form. A key difference: with `-v`, a missing host path for a bind mount is silently created as a root-owned directory, while `--mount type=bind` errors. Prefer `--mount` in scripts, since typos then fail loudly.\n\n**Behaviour you must know**\n- A new, empty **named volume** is initialised with whatever the image already has at that path. A **bind mount** instead hides the image's content at that path with the host directory (empty folder in, empty folder seen).\n- Mounting over a path **replaces** the view of everything below it. Mount at the precise data directory, not at `/`.\n- A volume survives `docker rm`. It is removed only by `docker volume rm`, `docker volume prune`, or `docker compose down -v`.\n- A `VOLUME` instruction in a Dockerfile creates an **anonymous volume** per container if you do not name one, and these accumulate as orphans.\n- Volumes live on the host's disk. They are not backups and not shared across hosts by default.\n\n**What actually goes wrong in production**\n- **Data lost on redeploy.** The database was started without a volume, or the mount path does not match where the app really writes (a typo, or a different `PGDATA`). The container works perfectly and data silently goes to the writable layer. After go-live, `docker inspect` the mounts and confirm a restart keeps the data.\n- **Permission denied on a bind mount.** The container user's UID has no write access to the host folder. Fix ownership (`chown` to the container UID), run with a matching `--user`, or use a named volume. Bind mounts to root-owned directories created by `-v` are a frequent cause.\n- **Disk full.** Volumes, images and logs share the host disk, and `docker system df` shows where the space is. Add monitoring and alerts, and prune carefully.\n- **Accidental deletion.** `docker compose down -v` or `docker volume prune` wipes the data of stopped stacks. Make the data volume names explicit, restrict who can run prune on prod and keep backups.\n- **Inconsistent backups.** Copying a live database's files gives a corrupt backup. Use the database's own dump or snapshot tool (`pg_dump`), or stop the container first.\n- **Slow bind mounts.** On Docker Desktop, bind mounts of large trees (a huge `node_modules`) can be much slower than on Linux. Keep dependency folders in a named volume.",
    "analogy": "A volume is an external hard drive: swap the laptop, plug the drive into the new one, and your files are all still there.",
    "examples": [
      {
        "title": "Volume versus container layer: what survives removal (runnable model with Node)",
        "code": "const fs = require(\"node:fs\");\nconst os = require(\"node:os\");\nconst path = require(\"node:path\");\n\nconst root = fs.mkdtempSync(path.join(os.tmpdir(), \"volume-model-\"));\nconst volumes = path.join(root, \"volumes\");\nfs.mkdirSync(path.join(volumes, \"pgdata\"), { recursive: true });\n\nfunction startContainer(id, mounts) {\n  const layer = path.join(root, \"containers\", id);\n  const resolve = (file) => {\n    for (const [mountPath, volume] of Object.entries(mounts)) {\n      if (file.startsWith(mountPath + \"/\")) return path.join(volumes, volume, file.slice(mountPath.length + 1));\n    }\n    return path.join(layer, file);\n  };\n  return {\n    write(file, text) {\n      fs.mkdirSync(path.dirname(resolve(file)), { recursive: true });\n      fs.writeFileSync(resolve(file), text);\n    },\n    read: (file) => (fs.existsSync(resolve(file)) ? fs.readFileSync(resolve(file), \"utf8\") : null),\n    remove: () => fs.rmSync(layer, { recursive: true, force: true }),\n  };\n}\n\nconst first = startContainer(\"db1\", { \"/var/lib/data\": \"pgdata\" });\nfirst.write(\"/var/lib/data/orders.txt\", \"order-1\");\nfirst.write(\"/tmp/scratch.txt\", \"temp\");\nfirst.remove();\n\nconst second = startContainer(\"db2\", { \"/var/lib/data\": \"pgdata\" });\nconsole.log(\"correct mount  orders :\", second.read(\"/var/lib/data/orders.txt\"));\nconsole.log(\"correct mount  scratch:\", second.read(\"/tmp/scratch.txt\"));\n\nconst typo = startContainer(\"db3\", { \"/var/lib/dat\": \"pgdata\" });\ntypo.write(\"/var/lib/data/orders.txt\", \"order-2\");\ntypo.remove();\nconsole.log(\"typo'd mount   orders :\", startContainer(\"db4\", { \"/var/lib/data\": \"pgdata\" }).read(\"/var/lib/data/orders.txt\"));\nfs.rmSync(root, { recursive: true, force: true });",
        "explanation": "The 'container layer' is a directory deleted with the container, the 'volume' is a directory kept outside. The first run shows data under the mount survives while scratch data does not. The last case shows the classic production failure: a mount path that does not match where the app writes, so the order-2 write lands in the layer and is lost when db3 is removed, while the container still appears to work. The final read still shows order-1 because db3 never touched the real volume.",
        "walkthrough": [
          {
            "code": "fs.mkdirSync(path.join(volumes, \"pgdata\"), { recursive: true });",
            "explanation": "A named volume is a directory managed outside any container, like Docker's /var/lib/docker/volumes/pgdata."
          },
          {
            "code": "const layer = path.join(root, \"containers\", id);",
            "explanation": "Each container has its own writable layer directory, created on first write and removed with the container."
          },
          {
            "code": "if (file.startsWith(mountPath + \"/\")) return path.join(volumes, volume, ...)",
            "explanation": "Paths under a mount point go to the volume; everything else goes to the container's own layer. Mounting is just redirecting a path."
          },
          {
            "code": "first.remove();",
            "explanation": "docker rm deletes the writable layer only. The volume directory is untouched, which is exactly why scratch.txt is gone but orders.txt remains."
          },
          {
            "code": "startContainer(\"db3\", { \"/var/lib/dat\": \"pgdata\" })",
            "explanation": "A mount path typo means writes miss the volume. No error appears; the data is silently lost when the container is removed."
          }
        ]
      },
      {
        "title": "Persist, back up and restore a named volume (CLI, not run here)",
        "language": "bash",
        "code": "docker volume create pgdata\ndocker run -d --name db -v pgdata:/var/lib/postgresql/data \\\n  -e POSTGRES_PASSWORD=dev postgres:16\n\ndocker exec db pg_dump -U postgres postgres > backup.sql\ndocker rm -f db\ndocker run -d --name db2 -v pgdata:/var/lib/postgresql/data \\\n  -e POSTGRES_PASSWORD=dev postgres:16\n\ndocker run --rm -v pgdata:/data:ro -v \"$PWD\":/backup alpine \\\n  tar czf /backup/pgdata-files.tgz -C /data .\ndocker volume inspect pgdata\ndocker system df -v",
        "explanation": "Not run here (needs a Docker daemon and the postgres image). The second container starts on the first one's data. Prefer the pg_dump logical backup for a running database; the tar of raw files is only safe if the database is stopped, so treat it as a file-level copy, not a consistent backup. The :ro flag mounts the volume read-only for the backup."
      },
      {
        "title": "Bind mounts for development and the permissions trap (CLI, not run here)",
        "language": "bash",
        "code": "mkdir -p data\ndocker run --rm --mount type=bind,source=\"$PWD/src\",target=/app/src,readonly myorg/api:dev ls /app/src\n\ndocker run --rm -u 1000:1000 -v \"$PWD/data\":/data alpine sh -c \"touch /data/x\"\nls -ln data\n\nsudo chown -R 1000:1000 data\ndocker run --rm -u 1000:1000 --mount type=bind,source=\"$PWD/data\",target=/data alpine sh -c \"touch /data/x && ls -l /data\"\n\ndocker run --rm --tmpfs /scratch:rw,size=64m alpine df -h /scratch",
        "explanation": "Not run here (needs a Docker daemon). The first line mounts source read-only with the explicit --mount syntax. The second shows a typical permission failure when a non-root container user writes to a folder it does not own on a Linux host; the fix is matching ownership. The last line shows an in-memory tmpfs for scratch data. On Docker Desktop, ownership behaves differently because of how files are shared with the VM."
      }
    ],
    "howItWorks": "When a container starts, the runtime assembles its root filesystem from the image layers plus the writable layer, then **bind-mounts** each volume or host path onto the target path inside the container's mount namespace. For a **named volume**, the source is a directory Docker manages (commonly under `/var/lib/docker/volumes/<name>/_data`). For a **bind mount**, the source is the host path you gave. For **tmpfs**, it is memory.\n\nFiles written under a mount point go straight to the source, bypassing the copy-on-write layer, so they are not affected by `docker rm` and run at near-native disk speed (the overlay filesystem adds overhead the volume avoids, which is another reason databases use volumes). Volume **drivers** (plugins) can place a volume on network or cloud storage, but the default local driver uses the host's disk.\n\nOn first use of an empty named volume, Docker copies the image's existing content at the mount path into it; after that the volume's content wins. Ownership is numeric (UID and GID) and the container user and the host user are different namespaces unless you map them, which is the root of most permission errors.",
    "diagram": "  container FS (merged view)            host\n  --------------------------            ----------------------------\n  /app          image layers (RO)\n  /tmp          writable layer  ----->  deleted with the container\n  /var/lib/data -- mount ------------>  volume \"pgdata\"   (kept)\n  /app/src      -- mount ------------>  ./src  (bind, your folder)\n  /scratch      -- mount ------------>  RAM   (tmpfs, gone on stop)\n\n  docker rm db          -> writable layer gone, volume stays\n  docker volume rm      -> volume gone\n  compose down -v       -> volumes gone too (careful!)\n\n  Not a backup: same host, same disk.",
    "whyItExists": "Containers are meant to be disposable so that you can upgrade, roll back and scale by replacing them. That only works if state is kept elsewhere. Volumes give a container a durable, fast, Docker-managed place to write, decoupled from the container's life, and bind mounts give a development workflow where host files are edited live without rebuilding the image.",
    "whenToUse": "Use named volumes for databases, uploads, caches you want to keep and any state a single host's container owns. Use bind mounts for local development, to inject config files read-only, and to read host data. Use tmpfs for scratch and sensitive temporary data. For production state at scale, prefer managed services (RDS, S3, EFS) and treat the local volume as a convenience for a single host.",
    "whenNotToUse": "Do not treat a volume as a backup, replication or high availability; it dies with the host's disk. Do not keep configuration in volumes when environment variables or config files from the image or orchestrator suit better. Avoid bind-mounting the Docker socket or sensitive host directories into app containers. Avoid running a production database in a container with local volumes when a managed database fits; if you must, test restore regularly.",
    "commonMistakes": [
      "Starting a database without any volume, or with a mount path that does not match where it actually writes, and discovering the data loss after docker rm.",
      "Believing a volume is a backup; it shares the host's disk and fails with it.",
      "Running docker compose down -v or docker volume prune on the wrong stack and deleting production data.",
      "Backing up a live database by copying its files instead of using pg_dump or a snapshot.",
      "Bind-mounting a host folder with wrong ownership, then fighting permission denied; fix the UID and GID or use a named volume.",
      "Using -v with a non-existent host path, which Docker silently creates as a root-owned directory.",
      "Mounting a bind mount over a path that the image populated (like /app/node_modules) and hiding the installed content."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify these into named volume, bind mount, tmpfs or none of them, with a reason: Postgres data, source code during development, a temporary upload scratch area, an application log file, a TLS certificate supplied by the customer. State what happens to each on docker rm."
      },
      {
        "difficulty": "Medium",
        "prompt": "Create a volume, write a file into it from one container, remove that container, then read the file from a second one. Then repeat without a volume and show the file is gone. Inspect where the volume lives with docker volume inspect."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: run Postgres with a named volume, create a table and rows, remove the container, start a new one on the same volume and verify the data. Then take a pg_dump backup, destroy the volume, restore from the dump into a fresh volume and verify again."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose. (1) Mount at the wrong path and show data loss. (2) Bind-mount a root-owned folder with a non-root container and capture the permission error and its fix. (3) Run docker volume prune and see what is removed. (4) Copy the files of a running database and try to restore them. Document symptoms, diagnosis commands and fixes."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page 'State and backup' decision record for a customer deployment. It must contain what data exists and where it lives, which mount type is used for each and why, the backup method and schedule, an off-host copy location, the tested restore procedure with timing, who may run destructive commands, and disk-usage alerts."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between a named volume and a bind mount?",
        "answer": "A named volume is created and managed by Docker in its own storage area and is the right default for application state. A bind mount maps a specific host path into the container, which suits development and config injection but ties the container to the host's directory layout and permissions."
      },
      {
        "question": "What happens to data written inside a container without a volume?",
        "answer": "It goes to the container's writable layer and is deleted with the container on docker rm or a recreate during redeploy. It also does not carry over to a new container from the same image. Anything that must persist belongs in a volume or an external service."
      },
      {
        "question": "A database container lost its data after a redeploy even though you used a volume. What do you check?",
        "answer": "First whether the mount target matches the real data directory (docker inspect the mounts and compare with the database's data path). Then whether the volume name changed (Compose prefixes names with the project name) or a down -v or prune ran. Also check whether a bind mount hid the data."
      },
      {
        "question": "Why is a volume not a backup?",
        "answer": "It lives on the same host and disk as the container, so a disk failure, host loss or an accidental volume deletion removes it, and corruption or bad writes are replicated instantly. A backup is an independent copy, ideally off-host, with a restore procedure you have actually tested."
      },
      {
        "question": "How do you back up a Postgres running in a container?",
        "answer": "Use pg_dump or pg_basebackup against it, and ship the output off the host, rather than copying the data directory while it runs, which can be inconsistent. Alternatively use filesystem or EBS snapshots with proper quiescing. Then test restoring into a fresh container."
      },
      {
        "question": "A non-root container cannot write to a bind-mounted folder. How do you fix it?",
        "answer": "UIDs and GIDs are numeric and shared with the host, so the folder's owner must match the container user. Change ownership to that UID, run the container with a matching --user, or switch to a named volume where Docker sets this up. Avoid chmod 777 as a shortcut."
      },
      {
        "question": "A teammate wants to run the production database in Docker on a single VM. What do you advise?",
        "answer": "It can work with a named volume, pinned version, resource limits, health checks and tested off-host backups. But you take on upgrades, failover and monitoring yourself. If the customer is on AWS I would recommend a managed database such as RDS, and keep containers for the stateless services."
      },
      {
        "question": "Why might a dev setup with a bind-mounted project be slow on a Mac, and what do you do?",
        "answer": "On Docker Desktop, bind mounts cross a file-sharing layer between macOS and the Linux VM, which is slow for directories with many small files like node_modules. Keep dependency folders in a named volume (or inside the image), bind-mount only the source, and use the file-sharing option recommended by your Docker Desktop version."
      }
    ],
    "relatedTopics": [
      "docker-compose",
      "aws-rds",
      "docker-fundamentals",
      "docker-images-and-containers",
      "aws-s3"
    ],
    "keywords": [
      "volume",
      "bind mount",
      "tmpfs",
      "persistence",
      "backup",
      "uid gid",
      "named volume"
    ]
  },
  {
    "id": "docker-compose",
    "title": "Docker Compose",
    "level": "beginner",
    "description": "Phase 6 (Cloud and infrastructure): describing, starting and debugging a multi-container app with one YAML file, and where Compose stops being enough.",
    "explanation": "A real application is rarely one process. An API needs a database, maybe a cache and a queue, and each runs in its own **container** (an isolated process started from an image). Starting them by hand means a long `docker run` per service, with ports, environment variables, volumes and a shared network typed correctly every time. **Docker Compose** replaces that with one declarative file, `compose.yaml`, that describes the whole stack: its **services** (one per container definition), **networks**, **volumes** and configuration. `docker compose up` makes reality match the file.\n\nThe mental model has three layers:\n\n- **Service**: a named recipe for containers: an `image:` to pull or a `build:` context to build, plus `ports`, `environment`, `volumes`, `command`, `healthcheck`. Scaling a service means running more containers of the same recipe.\n- **Project**: everything started from one file. Compose prefixes names with a project name (by default the directory name), so two checkouts of the same repo do not collide.\n- **Default network**: Compose creates one network per project and attaches every service to it. Containers reach each other by **service name** through built-in DNS (`db:5432`), never by `localhost`. Inside a container, `localhost` is that container itself.\n\nDay-to-day commands: `docker compose up -d` (create and start, detached), `docker compose ps`, `docker compose logs -f api`, `docker compose exec api sh`, `docker compose up -d --build` (rebuild changed images), `docker compose down` (stop and remove containers and the network) and `docker compose down -v` (also delete named volumes, which destroys database data). Run `docker compose config` to print the fully resolved file after variable substitution and merging; it is the first thing to check when behaviour surprises you.\n\nThree details separate working Compose files from fragile ones:\n\n- **Port mapping is host:container.** `\"8080:3000\"` publishes the container's port 3000 on the host's 8080. Only the published ports are reachable from outside; service-to-service traffic needs no `ports:` at all. Publishing a database port to every interface (`5432:5432`) exposes it to the network the host sits on; bind to loopback with `127.0.0.1:5432:5432` when you only need local access.\n- **Start order is not readiness.** `depends_on: [db]` only orders container *creation*. A database container is 'started' long before it accepts connections. Use a `healthcheck` on the dependency and `depends_on: { db: { condition: service_healthy } }`, and still make the application retry its connection, because the database can also restart later.\n- **State lives in volumes.** A container's filesystem is discarded when the container is removed. Anything that must survive (database files) goes in a **named volume**; a **bind mount** (`./src:/app/src`) maps a host folder in, which is handy for live-reload during development.\n\nConfiguration comes from several places, and precedence matters. Compose substitutes `${VAR}` in the YAML from your shell environment and from a `.env` file next to the compose file (`${VAR:-default}` supplies a fallback, `${VAR:?message}` aborts with an error if it is unset or empty). Inside the container, `environment:` sets variables directly and `env_file:` loads a file. Multiple files merge: `docker compose -f compose.yaml -f compose.prod.yaml up` layers the second over the first, and a `compose.override.yaml` next to `compose.yaml` is picked up automatically, which is the usual way to add dev-only bind mounts. **Profiles** (`profiles: [debug]`) mark optional services that start only with `--profile debug`.\n\n**What actually goes wrong in production** (Compose is used on single servers, in CI and on laptops, and each has failure modes):\n\n- **App crashes at boot with 'connection refused' to the database.** Start order was mistaken for readiness. Fix: healthcheck plus `service_healthy`, plus connection retry with backoff in the app.\n- **'Works on my machine' because `.env` is missing.** Variables silently become empty strings and the app starts with a blank password or URL. Fix: use `${VAR:?}` for required values, commit a `.env.example`, and run `docker compose config` in CI to fail early.\n- **Data disappears after `docker compose down -v` or a renamed project.** The named volume was deleted, or the project name changed so Compose created a fresh volume. Fix: back up volumes, pin `name:` at the top of the file, and never put `-v` in a habitual command.\n- **Secrets baked into the file.** Passwords in `environment:` get committed and show up in `docker inspect`. Fix: keep them in an untracked env file or Compose `secrets:`, and for real deployments use the platform's secret store.\n- **A single host is a single point of failure.** Compose has no scheduling across machines, no rolling update with traffic shifting and limited self-healing (`restart: unless-stopped` restarts a crashed container but does not move it to another host). Fix: accept it for small customer deployments with a backup plan, or move to a managed service or orchestrator when availability matters.\n\nAs a forward deployed engineer you will use Compose most for three jobs: giving a customer a **one-command local environment** for their developers, building **integration test rigs** in CI (the app plus real Postgres rather than mocks), and **small on-premise installs** where the customer has one VM and no Kubernetes. Know its limits so you can say honestly when a customer has outgrown it.",
    "analogy": "Compose is a seating chart for a dinner party: one sheet says who sits at the table, who may talk to whom, and which dishes (volumes) stay when the guests leave. It cannot cook the meal for a hundred people in three different houses.",
    "examples": [
      {
        "title": "A web API plus Postgres with a real readiness check (config, not run)",
        "language": "yaml",
        "code": "name: orders\n\nservices:\n  api:\n    build: ./api\n    ports:\n      - \"8080:3000\"\n    environment:\n      DATABASE_URL: postgres://orders:${DB_PASSWORD:?set DB_PASSWORD}@db:5432/orders\n    depends_on:\n      db:\n        condition: service_healthy\n    restart: unless-stopped\n\n  db:\n    image: postgres:16\n    environment:\n      POSTGRES_USER: orders\n      POSTGRES_PASSWORD: ${DB_PASSWORD:?set DB_PASSWORD}\n      POSTGRES_DB: orders\n    volumes:\n      - pgdata:/var/lib/postgresql/data\n    healthcheck:\n      test: [\"CMD-SHELL\", \"pg_isready -U orders -d orders\"]\n      interval: 5s\n      timeout: 3s\n      retries: 10\n\nvolumes:\n  pgdata:",
        "explanation": "Not run here (no Docker available); this uses long-standing Compose syntax. Run it with DB_PASSWORD set in your shell or in a .env file. The api reaches the database at db:5432 by service name. The database is published to no host port at all, so only the api can talk to it.",
        "walkthrough": [
          {
            "code": "name: orders",
            "explanation": "Pins the project name so volumes and networks are named orders_* no matter which directory the file is checked out in."
          },
          {
            "code": "DATABASE_URL: postgres://orders:${DB_PASSWORD:?set DB_PASSWORD}@db:5432/orders",
            "explanation": "Compose substitutes the password from your environment and aborts with the message if it is unset. The host is db, the service name, resolved by Compose's DNS."
          },
          {
            "code": "condition: service_healthy",
            "explanation": "The api container is not created until the db healthcheck passes. Plain depends_on would only wait for the db container to exist."
          },
          {
            "code": "healthcheck:\n  test: [\"CMD-SHELL\", \"pg_isready -U orders -d orders\"]",
            "explanation": "Compose runs this command inside the db container every 5 seconds. After 10 consecutive failures the service is marked unhealthy and the api never starts, which is a clear failure instead of a crash loop."
          },
          {
            "code": "volumes:\n  - pgdata:/var/lib/postgresql/data",
            "explanation": "A named volume keeps database files across docker compose down and image upgrades. Only down -v deletes it."
          },
          {
            "code": "restart: unless-stopped",
            "explanation": "If the api process exits, Docker restarts it. This is crash recovery on one host, not high availability."
          }
        ]
      },
      {
        "title": "Model of depends_on with healthchecks: ordering and a timeout (runnable)",
        "code": "const services = {\n  db: { dependsOn: [], healthyAfterMs: 300 },\n  cache: { dependsOn: [], healthyAfterMs: 100 },\n  api: { dependsOn: [\"db\", \"cache\"], healthyAfterMs: 50 },\n  worker: { dependsOn: [\"db\", \"queue\"], healthyAfterMs: 50 },\n  queue: { dependsOn: [], healthyAfterMs: Infinity },\n};\n\nconst sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));\n\nasync function waitHealthy(name, timeoutMs) {\n  const { healthyAfterMs } = services[name];\n  const waited = Math.min(healthyAfterMs, timeoutMs);\n  await sleep(waited);\n  if (healthyAfterMs > timeoutMs) throw new Error(name + \" did not become healthy in \" + timeoutMs + \"ms\");\n}\n\nasync function up(name, started = new Map(), timeoutMs = 1000) {\n  if (started.has(name)) return started.get(name);\n  const task = (async () => {\n    await Promise.all(services[name].dependsOn.map((dep) => up(dep, started, timeoutMs)));\n    await waitHealthy(name, timeoutMs);\n    console.log(\"healthy:\", name);\n  })();\n  started.set(name, task);\n  return task;\n}\n\n(async () => {\n  await up(\"api\");\n  try {\n    await up(\"worker\");\n  } catch (error) {\n    console.log(\"worker blocked:\", error.message);\n  }\n})();",
        "explanation": "Runnable in Node. It models what Compose does with service_healthy: a service starts only when every dependency has reported healthy, independent dependencies start in parallel (db and cache), and a dependency that never becomes healthy (queue) blocks everything downstream with a clear error instead of letting worker crash-loop. It models the idea only; it does not talk to Docker."
      },
      {
        "title": "Compose variable substitution, including the required-variable failure (runnable)",
        "code": "function interpolate(text, env) {\n  let out = \"\";\n  let i = 0;\n  while (i < text.length) {\n    const start = text.indexOf(\"${\", i);\n    if (start === -1) {\n      out += text.slice(i);\n      break;\n    }\n    const end = text.indexOf(\"}\", start);\n    if (end === -1) throw new Error(\"unterminated variable at offset \" + start);\n    out += text.slice(i, start);\n    const expression = text.slice(start + 2, end);\n    const required = expression.indexOf(\":?\");\n    const fallback = expression.indexOf(\":-\");\n    if (required !== -1) {\n      const name = expression.slice(0, required);\n      if (!env[name]) throw new Error(name + \" is required: \" + expression.slice(required + 2));\n      out += env[name];\n    } else if (fallback !== -1) {\n      const name = expression.slice(0, fallback);\n      out += env[name] || expression.slice(fallback + 2);\n    } else {\n      out += env[expression] || \"\";\n    }\n    i = end + 1;\n  }\n  return out;\n}\n\nconst line = \"image: postgres:${PG_VERSION:-16} password=${DB_PASSWORD:?set DB_PASSWORD}\";\nconsole.log(interpolate(line, { DB_PASSWORD: \"s3cret\" }));\nconsole.log(interpolate(\"tag=${MISSING}\", {}) === \"tag=\");\ntry {\n  interpolate(line, {});\n} catch (error) {\n  console.log(\"fails fast:\", error.message);\n}",
        "explanation": "Runnable in Node. It shows the three behaviours that decide whether a missing .env file is caught or ships: a default (:-) fills in, a bare variable silently becomes an empty string (the dangerous case), and a required variable (:?) stops the run with an actionable message. Real Compose supports more forms; this models the ones that matter for config bugs."
      }
    ],
    "howItWorks": "`docker compose up` is a reconcile loop between your file and the Docker Engine:\n\n1. **Load and merge** the compose files, substitute variables from the shell and `.env`, and validate the result (`docker compose config` shows exactly this).\n2. **Create the project network** and any named volumes that do not exist yet. Existing volumes are reused, which is why data survives `down`.\n3. **Order the services** by `depends_on` into a graph, then for each service build or pull its image, create the container with the resolved ports, env, mounts and network aliases, and start it. A dependency with `service_healthy` must report healthy first.\n4. **Compare on repeat runs.** Compose hashes each service's configuration. If it changed, the container is recreated; if not, it is left alone. If only the code behind a `build:` changed, you must pass `--build` or the old image is reused.\n5. **Stay out of the way afterwards.** Compose does not watch the stack. Docker's restart policy handles crashes; anything beyond that (rolling updates, scaling across hosts) is outside its scope.",
    "diagram": "   compose.yaml  +  .env  +  shell env\n          |\n          v\n   [ merge + substitute ]  <-- docker compose config\n          |\n          v\n   +---------- project: orders (one default network) ---------+\n   |                                                          |\n   |  host :8080 --> [ api ] ----db:5432----> [ db ]          |\n   |                   |                        |             |\n   |                   +--cache:6379--> [cache] |             |\n   |                                            v             |\n   |                                    volume: pgdata        |\n   +----------------------------------------------------------+\n   db has a healthcheck; api waits for service_healthy",
    "whyItExists": "Running `docker run` by hand for each service does not scale past two containers: commands are long, easy to mistype, and live in someone's shell history instead of version control. Compose turns the topology of a dev or test environment into a reviewable file that a new teammate or a customer's engineer can start with one command. The alternative for a single machine is a pile of shell scripts, which drift; the alternative for many machines is an orchestrator such as Kubernetes or a managed container service, which is far heavier.",
    "whenToUse": "Use Compose for local development environments, integration tests in CI that need real dependencies (Postgres, Redis, a message broker), demos and proofs of concept, and small single-server deployments where a short outage during an upgrade is acceptable and there is a tested backup. It is also a fast way to hand a customer a reproducible setup for your connector or service on their own VM. Keep production Compose files separate from dev ones using override files rather than editing one file back and forth.",
    "whenNotToUse": "Do not rely on Compose when you need zero-downtime rolling deploys, autoscaling, multi-host scheduling or automatic failover; use a managed container service (for example ECS or Cloud Run) or Kubernetes. Do not run production databases in a Compose volume on one disk without backups and restore tests; a managed database is usually safer. Do not use it as a secrets manager: variables in files and environments are not protected storage.",
    "commonMistakes": [
      "Using `localhost` to reach another service. Inside a container that is the container itself; use the service name (`db`) on the Compose network.",
      "Treating `depends_on` as a readiness wait. It orders creation only; add a healthcheck with `condition: service_healthy` and retries in the app.",
      "Running `docker compose down -v` out of habit and deleting the database volume, or changing the project name and silently getting an empty volume.",
      "Publishing every service port to the host (`5432:5432` on all interfaces). Publish only what outsiders must reach, and bind local-only ports to `127.0.0.1`.",
      "Committing real passwords in `environment:` or a tracked `.env`. Commit `.env.example`, ignore the real file, and use `${VAR:?}` so a missing value fails loudly.",
      "Expecting code changes to appear after `up` when the service uses `build:`. Add `--build`, or use bind mounts or `docker compose watch` for development.",
      "Using the `latest` tag or an unpinned `postgres` image, so an upgrade happens by accident the day someone pulls. Pin a major version and upgrade deliberately."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain in your own words the difference between a service, a container and a project in Compose, and draw the network for a stack of web, api and db. Mark which ports are published to the host and which are reachable only inside the network. Then explain why the api uses `db` as a hostname."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a compose.yaml for any small app you have plus Postgres, with a named volume, a healthcheck and `service_healthy`. Run `docker compose config` and read the resolved output. Start it, stop it with `down`, start again and prove the data survived; then confirm `down -v` deletes it."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a CI integration-test rig for a service you maintain. A Compose file starts the service and its real database; a script waits for health, runs the test suite against it, prints logs on failure and always tears the stack down. Add a compose.override.yaml for local bind mounts that CI does not use."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose. (1) Remove the healthcheck and start the stack on a slow disk. (2) Unset DB_PASSWORD with and without `:?`. (3) Kill the db container mid-request. (4) Fill the disk. For each, record what the app does, what the logs show and what you changed so the failure becomes visible and recoverable rather than silent."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page handover runbook for a customer who runs your Compose stack on one VM. It must list how to start, stop, upgrade (pull, backup, up -d), roll back to the previous image tags, back up and restore the volume, rotate the database password, read logs, and the exact conditions under which they should call you or move to a managed platform."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does Docker Compose do and when would you pick it over plain docker run?",
        "answer": "Compose describes a multi-container application (services, networks, volumes, config) in one file and reconciles Docker to match it with a single command. Over docker run it gives reproducibility, version control and a shared network with DNS by service name. I pick it as soon as there is more than one container or when someone else must reproduce the setup."
      },
      {
        "question": "A service crashes at startup with 'connection refused' to Postgres, but works when restarted a minute later. What is happening and how do you fix it?",
        "answer": "The database container had started but was not accepting connections yet, because depends_on only orders creation. I add a healthcheck (pg_isready) to the database and `condition: service_healthy` on the dependent service. I also add connection retry with backoff in the application, since the database can restart or be slow after startup in any environment."
      },
      {
        "question": "How do containers in a Compose project find each other?",
        "answer": "Compose creates a project network and registers each service name as a DNS name on it, so the api connects to db:5432. Ports need publishing only for traffic coming from outside. Using localhost fails because it points at the container itself."
      },
      {
        "question": "How would you run the same stack differently in dev and in production?",
        "answer": "Keep a base compose.yaml with the common services and layer compose.override.yaml for dev (bind mounts, debug ports) that Compose loads automatically, and a compose.prod.yaml passed explicitly with -f for production (pinned image tags, restart policies, no bind mounts). I check each with docker compose config. Profiles are a good fit for optional tools like a database admin UI."
      },
      {
        "question": "A customer says 'we ran docker compose down and our data is gone'. What do you check?",
        "answer": "First whether they used -v, which deletes named volumes, or whether the project name changed so a new empty volume was created; docker volume ls shows what exists. If the data used an anonymous volume or no volume, it was in the container filesystem and is gone. Prevention: named volumes, a pinned project name, and tested backups, which I would add to the runbook."
      },
      {
        "question": "Is Docker Compose acceptable for production?",
        "answer": "It depends on the availability requirement. For a single-server deployment with tolerable downtime, a tested backup and restart policies, it is simple and works. It has no multi-host scheduling, rolling updates with traffic shifting or automatic failover, so for anything needing those I recommend a managed container service or Kubernetes, and a managed database. I say this to customers explicitly, with the failure scenario spelled out."
      },
      {
        "question": "How do you keep secrets out of a Compose-based setup?",
        "answer": "Never commit them: keep a .env.example in the repo and the real values in an untracked file or injected by the CI or host. Use `${VAR:?}` so absence fails fast, and Compose secrets or the platform's secret store for anything sensitive, since environment variables are visible through docker inspect. In production I would load them from a secrets manager and rotate them."
      },
      {
        "question": "Your integration tests pass locally with Compose but are flaky in CI. How do you investigate?",
        "answer": "The usual cause is timing: a service is used before it is ready, or tests share state through a volume. I check that every dependency has a healthcheck and the test runner waits on it, use fresh volumes and a unique project name (-p) per run, and always dump service logs on failure. I also pin image versions so CI does not drift from local."
      }
    ],
    "relatedTopics": [
      "docker-fundamentals",
      "docker-networking",
      "docker-volumes",
      "container-registries"
    ],
    "keywords": [
      "docker compose",
      "compose.yaml",
      "healthcheck",
      "depends_on",
      "multi-container",
      "volumes",
      "service_healthy"
    ]
  },
  {
    "id": "container-registries",
    "title": "Container registries",
    "level": "beginner",
    "description": "Phase 6 (Cloud and infrastructure): storing, tagging, pinning and pulling container images from Docker Hub, GHCR or ECR, and how that breaks in production.",
    "explanation": "A **container image** is a stack of read-only filesystem layers plus metadata (the default command, environment, exposed ports). A **container registry** is the server that stores those images so any other machine can pull them: your CI pushes after a build, and your servers, Kubernetes cluster or a customer's VM pull to run. Common registries are Docker Hub, GitHub Container Registry (GHCR, `ghcr.io`), AWS ECR, Google Artifact Registry and Azure Container Registry. They all speak the same standard HTTP API (the OCI distribution specification), which is why `docker pull` works against any of them.\n\nAn image reference has up to four parts: `registry/repository:tag@digest`. For example `ghcr.io/acme/api:1.4.2`. Defaults fill in what you omit: no registry means Docker Hub (`docker.io`), a single-name repo like `nginx` means `library/nginx`, and no tag means `latest`. Know these defaults, because an unqualified `api` in a Compose file quietly means a Docker Hub image, not your private one.\n\nThe two ways to name a version behave very differently, and this is the most important idea in the topic:\n\n- **Tag**: a human-friendly label such as `1.4.2`, `main` or `latest`. A tag is a **mutable pointer**. Whoever can push to the repository can move it to a different image at any time, and `latest` is just a tag with no special meaning beyond being the default.\n- **Digest**: `sha256:` followed by the hash of the image **manifest** (the small JSON document listing the layers and config). It identifies exact content. If one byte differs, the digest differs. Pulling `api@sha256:...` always gives the same bytes or fails verification.\n\nThat gives a rule used across the industry: **tags are for humans, digests are for machines.** Let people and release tooling use readable tags (`1.4.2`), but have deployments record and deploy the digest, so 'what is running in production' has an exact answer and a rollback is just redeploying the previous digest. A good scheme tags each build with the git commit SHA (unique, immutable by convention), adds a semantic version tag on release, and never deploys from `latest`. Some registries (ECR, for example) can enforce **tag immutability** per repository so a pushed tag cannot be overwritten.\n\n**Multi-architecture images** add one layer of indirection: a tag can point to an **image index** (also called a manifest list) that holds one manifest per platform (`linux/amd64`, `linux/arm64`). The client picks the entry that matches its CPU. This is why an image built on an Apple-silicon laptop can fail on an amd64 server with 'exec format error' when it was built for arm64 only; build for the platform you deploy to, or publish a multi-platform image with `docker buildx`.\n\n**Authentication and access.** Public images pull anonymously, though some registries rate-limit anonymous pulls, which can break CI at the worst moment. Private repositories need credentials: a personal or CI token for GHCR (in GitHub Actions, the built-in `GITHUB_TOKEN` with `packages: write`), an IAM-backed short-lived password for ECR (`aws ecr get-login-password`, valid for hours), and a robot account or token for Docker Hub. Give CI push rights and runtime nodes pull-only rights, and prefer short-lived credentials such as OIDC federation over long-lived keys.\n\n**What actually goes wrong in production:**\n\n- **The tag moved.** A deploy of `api:stable` on Monday and a node reschedule on Friday pull different images, so 'the same version' behaves differently on two nodes. Fix: deploy by digest or immutable tag, and record the digest at deploy time.\n- **Pull failures during an incident.** The registry is down, credentials expired, or the anonymous rate limit was hit exactly when you need to scale or roll back. Fix: keep production images in a registry you control in the same region, use pull-through caching or mirroring for third-party base images, and test the pull path with expired-credential alarms.\n- **Registry sprawl and cost.** Every CI build pushes an image and nobody deletes any, so storage grows without bound; deleting by hand can remove an image a rollback needs. Fix: lifecycle policies (keep the last N per branch, keep anything tagged as a release, delete untagged after a few days).\n- **Vulnerable or tampered images.** A base image gets a known vulnerability, or a compromised account pushes a malicious tag. Fix: pin by digest, scan images on push (registry-native scanning or a scanner in CI), keep base images small and updated on a schedule, and where required sign images and verify signatures at admission.\n- **Secrets inside layers.** A token copied into the build and 'deleted' in a later step is still in an earlier layer, and anyone who can pull can extract it. Fix: use build secrets (`--secret`), multi-stage builds, and rotate anything that ever leaked.\n\nIn customer work the registry is also a **trust boundary**. In a regulated or air-gapped customer environment you often cannot pull from the public internet at all: you push images to their internal registry (often via `docker save` and `docker load` on a transfer medium, or `skopeo copy` between registries), and you reference images by their internal name and digest. Plan for that early, since it affects how your Compose files and Helm charts name images.",
    "analogy": "A registry is a warehouse with a catalogue. A tag is the sticker on the shelf that says 'newest widgets', which staff can move to another box. A digest is the box's serial number: it always names exactly one box, and you can check the contents against it.",
    "examples": [
      {
        "title": "Parse an image reference into registry, repository, tag and digest (runnable)",
        "language": "python",
        "code": "def parse_reference(reference):\n    if not reference.strip():\n        raise ValueError(\"empty image reference\")\n    digest = None\n    if \"@\" in reference:\n        reference, digest = reference.split(\"@\", 1)\n    first, _, rest = reference.partition(\"/\")\n    has_registry = rest != \"\" and (\".\" in first or \":\" in first or first == \"localhost\")\n    registry, path = (first, rest) if has_registry else (\"docker.io\", reference)\n    name, _, tag = path.rpartition(\":\") if \":\" in path.split(\"/\")[-1] else (path, \"\", \"\")\n    if \"/\" not in name and registry == \"docker.io\":\n        name = \"library/\" + name\n    if not tag and not digest:\n        tag = \"latest\"\n    return {\"registry\": registry, \"repository\": name, \"tag\": tag or None, \"digest\": digest}\n\n\nsamples = [\n    \"nginx\",\n    \"nginx:1.27\",\n    \"ghcr.io/acme/api:1.4.2\",\n    \"123456789.dkr.ecr.eu-west-1.amazonaws.com/api@sha256:\" + \"ab\" * 32,\n    \"localhost:5000/team/tool\",\n]\nfor sample in samples:\n    print(sample[:48].ljust(48), parse_reference(sample))\n\ntry:\n    parse_reference(\"\")\nexcept ValueError as error:\n    print(\"rejected:\", error)",
        "explanation": "Runnable with python3. It reproduces the defaulting rules that surprise people: bare nginx is docker.io/library/nginx:latest, a first segment containing a dot or a colon is a registry host, and a digest suppresses the implicit latest tag. Empty input is rejected up front. This is a teaching parser; production code should use a real reference parser from a library, which also validates characters and lengths.",
        "walkthrough": [
          {
            "code": "if \"@\" in reference:\n    reference, digest = reference.split(\"@\", 1)",
            "explanation": "Everything after @ is a digest. Splitting it off first keeps the colon inside sha256:... from being mistaken for a tag separator."
          },
          {
            "code": "has_registry = rest != \"\" and (\".\" in first or \":\" in first or first == \"localhost\")",
            "explanation": "The first path segment is a registry only if it looks like a host: it contains a dot or a port, or is localhost. Otherwise acme/api means the Docker Hub user acme."
          },
          {
            "code": "registry, path = (first, rest) if has_registry else (\"docker.io\", reference)",
            "explanation": "With no explicit registry the reference resolves to Docker Hub. This is why an unqualified name in a Compose file can pull a public image by accident."
          },
          {
            "code": "if \"/\" not in name and registry == \"docker.io\":\n    name = \"library/\" + name",
            "explanation": "Single-word Docker Hub images are official images under the library namespace."
          },
          {
            "code": "if not tag and not digest:\n    tag = \"latest\"",
            "explanation": "A missing tag means latest, but a pinned digest needs no tag because it already identifies exact content."
          }
        ]
      },
      {
        "title": "Mutable tags vs digests, with content verification (runnable)",
        "code": "const crypto = require(\"crypto\");\nconst sha256 = (text) => \"sha256:\" + crypto.createHash(\"sha256\").update(text).digest(\"hex\");\nclass Registry {\n  constructor() {\n    this.blobs = new Map();\n    this.tags = new Map();\n  }\n  push(repo, tag, content) {\n    const digest = sha256(content);\n    this.blobs.set(digest, content);\n    this.tags.set(repo + \":\" + tag, digest);\n    return digest;\n  }\n  pull(reference) {\n    const [repo, ref] = reference.includes(\"@\") ? reference.split(\"@\") : reference.split(\":\");\n    const digest = reference.includes(\"@\") ? ref : this.tags.get(repo + \":\" + ref);\n    if (!digest || !this.blobs.has(digest)) throw new Error(\"not found: \" + reference);\n    const content = this.blobs.get(digest);\n    if (sha256(content) !== digest) throw new Error(\"digest mismatch for \" + digest.slice(0, 19));\n    return { digest, content };\n  }\n}\nconst registry = new Registry();\nconst v1 = registry.push(\"api\", \"stable\", \"build 1: code v1\");\nconsole.log(\"monday pulls stable ->\", registry.pull(\"api:stable\").content);\nregistry.push(\"api\", \"stable\", \"build 2: code v2 (bug)\");\nconsole.log(\"friday pulls stable ->\", registry.pull(\"api:stable\").content);\nconsole.log(\"pinned digest still  ->\", registry.pull(\"api@\" + v1).content);\nregistry.blobs.set(v1, \"evil build\");\ntry {\n  registry.pull(\"api@\" + v1);\n} catch (error) {\n  console.log(\"tampering caught:\", error.message);\n}\ntry {\n  registry.pull(\"api:missing\");\n} catch (error) {\n  console.log(\"missing:\", error.message);\n}",
        "explanation": "Runnable in Node (uses only the built-in crypto module). The tag stable pointed at two different builds on two days, while the digest kept returning build 1, and altering the stored bytes made the digest check fail. Real registries and the Docker client perform the same verification: the client recomputes the hash of what it downloaded and compares it to the digest it asked for."
      },
      {
        "title": "Build, tag, push and pin an image on GHCR (shell, not run)",
        "language": "bash",
        "code": "export IMAGE=ghcr.io/acme/api\nexport SHA=$(git rev-parse --short=12 HEAD)\n\necho \"$GHCR_TOKEN\" | docker login ghcr.io -u \"$GHCR_USER\" --password-stdin\n\ndocker build -t \"$IMAGE:$SHA\" .\ndocker tag \"$IMAGE:$SHA\" \"$IMAGE:1.4.2\"\ndocker push \"$IMAGE:$SHA\"\ndocker push \"$IMAGE:1.4.2\"\n\ndocker buildx imagetools inspect \"$IMAGE:1.4.2\"\n\nDIGEST=$(docker inspect --format '{{index .RepoDigests 0}}' \"$IMAGE:$SHA\")\necho \"deploy this exact image: $DIGEST\"\ndocker pull \"$DIGEST\"",
        "explanation": "Not run here (needs Docker, a registry and credentials); the commands are standard Docker CLI usage. The token goes in through stdin so it does not appear in the process list or shell history. The commit SHA tag is unique per build; the 1.4.2 tag is a readable alias. RepoDigests only exists after the image has been pushed or pulled, and the final line is what a deploy system should record and run. Replace acme/api and the token variables with your own."
      }
    ],
    "howItWorks": "Under the API, a registry stores two kinds of objects, both addressed by their sha256 digest: **blobs** (layer tarballs and the image config) and **manifests** (JSON listing the config and layer digests). A tag is only a small name-to-manifest-digest entry.\n\n**Push:** the client checks which layers the registry already has (by digest), uploads only the missing ones, then uploads the manifest and sets the tag to point at it. This is why a rebuild that changes only your app code uploads a few megabytes, not the whole base image.\n\n**Pull:** the client resolves the tag to a manifest digest (for a multi-platform tag it first picks the entry for its CPU), downloads the manifest, downloads any layers it does not have locally in parallel, verifies each against its digest, and unpacks them. Because layers are content-addressed, two images sharing a base share those layers on disk and in the registry.",
    "diagram": "  developer / CI            registry              runtime node\n  --------------            --------              ------------\n  docker build\n      |\n  docker push --layers--> blobs (by sha256)\n      |       manifest->  manifest sha256:ab12\n      |       tag ------> api:1.4.2 (movable)\n                          api@sha256:ab12 (fixed)\n                                  |\n                                  +-- docker pull --> verify hash\n                                                      run container\n  Deploy records the digest; tags are labels on top.",
    "whyItExists": "Builds and runtime happen on different machines, so something has to carry the built artifact between them reliably. A registry gives one addressable place with access control, layer deduplication and verification by hash, which beats copying tarballs or building on every server. The alternative for tiny setups is `docker save` and `docker load` over a file transfer, which works offline but has no versioning, access control or sharing of layers. Content-addressing exists so that 'the thing we tested' and 'the thing we deployed' can be proven identical.",
    "whenToUse": "Use a private registry in the same cloud as your runtime (ECR for AWS, Artifact Registry for GCP, GHCR if your code and CI are on GitHub) for every image you deploy. Use Docker Hub for public base images and open-source distribution. Use a pull-through cache or an internal mirror for third-party base images in production and in customer environments with restricted internet. Deploy by digest or by an immutable per-build tag.",
    "whenNotToUse": "Do not deploy production straight from a mutable tag like `latest` or `stable`, and do not rely on anonymous Docker Hub pulls for anything on the critical path. Do not push images containing secrets or customer data to a public registry, or to a shared one without checking who can pull. For a single machine with no network, `docker save` and `docker load` may be simpler than running a registry; for static sites or pure serverless code you may not need containers or a registry at all.",
    "commonMistakes": [
      "Deploying `latest` (or any moving tag) and assuming it means the newest tested build. Two nodes can pull different content; pin by digest or immutable per-build tag.",
      "Forgetting the implicit defaults: an unqualified image name pulls from Docker Hub and no tag means `latest`.",
      "Building on an Apple-silicon laptop and pushing an arm64-only image that fails with 'exec format error' on amd64 servers. Use `--platform` or a multi-platform buildx build.",
      "Never cleaning up the registry, so storage and cost grow forever; or cleaning too aggressively and deleting the image a rollback needs. Use lifecycle rules that keep releases.",
      "Baking secrets into a layer and deleting them in a later step. They remain in the earlier layer; use build secrets and multi-stage builds.",
      "Giving CI long-lived admin credentials and runtime nodes push rights. Use push-only for CI, pull-only for runtime, and short-lived credentials.",
      "Skipping vulnerability scanning and base-image updates, so a known CVE in a base image ships in every service for months."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify each reference and name its registry, repository, tag and digest, including the implicit parts: `redis`, `ghcr.io/acme/api:1.4.2`, `myorg/tool@sha256:abc...`, `localhost:5000/dev/web`. Then explain in two sentences why a tag can change meaning while a digest cannot."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the Python reference parser so it also rejects malformed references (spaces, uppercase repository names, a bad digest length) with a ValueError, and returns a canonical string. Write five assert-based checks covering Docker Hub defaults, a digest-only reference, and invalid input."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: design the tagging and promotion scheme for a service with dev, staging and production. CI tags every build with the commit SHA; releases add a semantic version; deploy tooling records the digest and promotes the same digest across environments. Write the scheme and a small script (or the CI steps) that prints the digest to deploy."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: move a tag after a deploy and show two nodes running different builds; let the registry credential expire and observe the pull failure; fill the repository with untagged images and measure growth; push an arm64-only image to an amd64 host. For each, write the symptom, how you detected it, and the fix (digest pinning, credential expiry alert, lifecycle policy, multi-platform build)."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record for 'Where do our images live and how are they promoted?'. It must state the registry choice and why, naming and tagging rules, who may push and pull, immutability and retention policy, scanning and base-image update cadence, how a customer with no internet access receives images, and the rollback procedure by digest."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between an image tag and a digest?",
        "answer": "A tag is a movable, human-readable label; anyone with push access can repoint it. A digest is the sha256 of the image manifest and identifies exact content, so it cannot change without becoming a different digest. I use tags for humans and release naming, and deploy by digest so production is reproducible and rollbacks are exact."
      },
      {
        "question": "Why is deploying `latest` to production a bad idea?",
        "answer": "Latest is only a default tag that points wherever the last push put it. Two nodes pulling at different times can run different code, a rollback has nothing exact to return to, and you cannot say what version is running. Pin an immutable tag or digest, and keep a record of what each environment runs."
      },
      {
        "question": "A new node cannot pull your private image and pods sit in ImagePullBackOff. How do you debug it?",
        "answer": "I read the pull error first: authentication, not found, or network. For auth I check that the pull credentials exist in that namespace or on that node role and have not expired (ECR tokens last hours, so a static token breaks). I try the same pull manually from the node, then check repository permissions and that the tag or digest actually exists in that registry and region."
      },
      {
        "question": "How do you design image retention?",
        "answer": "Keep every image that is deployed in any environment and every released version, keep the last N builds per branch, and expire untagged and old PR images after days. Use the registry's lifecycle policy rather than manual deletes, and never delete a digest referenced by a running deployment. I also alert on repository size so cost does not creep up."
      },
      {
        "question": "An engineer built the image on an M-series laptop and it crashes on the server with 'exec format error'. Why?",
        "answer": "The image was built for arm64 and the server is amd64, and the binary format does not match. I would build in CI on the target platform or use docker buildx with --platform linux/amd64 or a multi-platform index so the client pulls the right variant. It is a good reason to build releases in CI, not on laptops."
      },
      {
        "question": "How would you handle supply-chain risk for images?",
        "answer": "Start from small, maintained base images and pin them by digest. Scan on push and in CI, rebuild on a schedule to pick up base-image patches, and keep CI credentials short-lived and narrow. For higher assurance, sign images and verify signatures at deploy time and keep an SBOM. I match the effort to the customer's risk, since each control has an operational cost."
      },
      {
        "question": "The customer's production network has no internet access. How do you deliver your images?",
        "answer": "Agree on an internal registry with them, then transfer images either with skopeo copy from a connected staging registry, or docker save to an archive carried across and docker load or push on the inside. I deploy by digest so we can verify what arrived is what we tested, and I make image names configurable in Compose or Helm values."
      },
      {
        "question": "A security review finds an API key in an old image layer, though the Dockerfile deletes it at the end. What do you do?",
        "answer": "Layers are additive, so deleting the file later does not remove it from the earlier layer; anyone who can pull the image can extract it. First rotate the key, because it must be treated as leaked, then rebuild with build secrets and a multi-stage build and remove or restrict the old images. Add a secret scan to CI so it is caught earlier next time."
      }
    ],
    "relatedTopics": [
      "docker-images-and-containers",
      "docker-compose",
      "ci-cd-fundamentals",
      "secrets-manager",
      "production-release-management"
    ],
    "keywords": [
      "container registry",
      "image digest",
      "image tag",
      "GHCR",
      "ECR",
      "OCI",
      "multi-arch",
      "immutable tags"
    ]
  },
  {
    "id": "ci-cd-fundamentals",
    "title": "CI/CD fundamentals",
    "level": "beginner",
    "description": "Phase 6 (Cloud and infrastructure): building, testing and shipping every change through an automated, fail-fast pipeline, and keeping that pipeline trustworthy.",
    "explanation": "Shipping software by hand fails in predictable ways: someone forgets to run the tests, builds on a laptop with different tool versions, or deploys at 5pm on a Friday from memory. **CI/CD** replaces that memory with a **pipeline**: a defined sequence of automated steps that runs on every change.\n\nThe acronym covers three related practices, often confused:\n\n- **Continuous integration (CI)**: every change is merged into a shared branch frequently and is automatically built and tested on a clean machine. The goal is to find integration problems within minutes, while the change is small and the author still remembers it.\n- **Continuous delivery**: every change that passes the pipeline is *releasable*; the artifact is built, stored and can be deployed at any time, usually after a human approval click.\n- **Continuous deployment**: the same, but with no human gate. Every passing change goes to production automatically. It needs strong tests, monitoring and fast rollback, so it is a maturity milestone, not a default.\n\nA typical pipeline is a chain of **stages**, each made of **jobs** or steps, ordered cheapest-and-fastest first so failures surface early:\n\n1. **Checks**: lint, formatting, type checks, dependency and secret scanning. Seconds to a minute.\n2. **Build**: compile the code and produce one **artifact** (a container image, a package, a bundle). Build it **once**.\n3. **Test**: unit tests, then slower integration and end-to-end tests against the built artifact.\n4. **Publish**: push the artifact to a registry or package store, tagged with the commit SHA and recorded by digest.\n5. **Deploy**: roll the *same artifact* to staging, run smoke tests, then (after approval or automatically) to production, with a health check and a rollback path.\n\nThe core design principles a senior holds to:\n\n- **Fail fast**: the first failing stage stops the pipeline and nothing after it runs. Later stages assume earlier ones passed.\n- **Build once, promote the same artifact**: if you rebuild for production you ship something nobody tested. Configuration differs per environment; the artifact does not.\n- **Reproducible**: the pipeline starts from a clean runner, pins tool and dependency versions (lockfiles, pinned base images) and gets configuration from the environment, so a re-run gives the same result.\n- **Fast**: a pipeline people wait 40 minutes for is a pipeline they bypass. Cache dependencies, run independent jobs in parallel, run slow tests only where they add value.\n- **Pipeline as code**: the definition lives in the repo, is reviewed like code and is versioned with the change it builds.\n- **Least privilege**: CI can read the source and push images; only the deploy job, from a protected branch, can touch production, using short-lived credentials.\n\n**Deployment strategies** decide what happens at the last step: replace in place (simple, brief downtime), **rolling** (replace instances gradually), **blue-green** (start the new version next to the old and switch traffic) and **canary** (send a small share of traffic first). Whichever you choose, a deploy is only finished when a **health check** or smoke test passes; otherwise the pipeline must roll back automatically.\n\n**What actually goes wrong in production:**\n\n- **Flaky tests.** A test that fails 1 time in 20 trains everyone to hit 're-run', then real failures get re-run too. Fix: track flakiness, quarantine or fix the test within days, and never solve it by raising retries on everything.\n- **Works in CI, breaks in production.** Staging differs from production, or you rebuilt the artifact per environment. Fix: promote the identical digest, keep environments structurally alike, and run smoke tests after every deploy.\n- **Leaked or over-powerful secrets.** A long-lived cloud key in CI variables is printed in a log or exfiltrated by a malicious dependency or pull request. Fix: short-lived credentials via OIDC, secrets scoped to the environment that needs them, masked logs and no secrets for untrusted forks.\n- **Slow or stuck pipelines.** A cold cache, a serial test suite or a hung job blocks every merge. Fix: cache by lockfile hash, parallelise, set timeouts on every job and measure pipeline duration as a metric.\n- **Deploy succeeds, service is down.** The pipeline went green when the command exited 0, not when the service was healthy; or a database migration is incompatible with the old version still running. Fix: gate on a real health check, make migrations backward compatible (expand, then contract), and roll back automatically.\n- **Two deploys race.** Two merges trigger overlapping production deploys and the older one finishes last, so old code wins. Fix: serialise deploys per environment (a concurrency group or lock) and deploy by explicit version.\n\nFor a forward deployed engineer, the pipeline is part of what you hand over. A customer team that cannot rebuild, test and redeploy your solution without you has an integration they cannot own. Often you will be adding a pipeline to a repository that has none, or adapting to the customer's existing system (Jenkins, GitLab CI, Azure DevOps): the principles above are the same in all of them, only the syntax changes.",
    "analogy": "A pipeline is a factory assembly line with inspectors: cheap checks first, and if one inspector rejects the part the line stops, so nothing broken reaches the shipping dock. You build the car once and ship that car, not a new one for each showroom.",
    "examples": [
      {
        "title": "A fail-fast stage runner with artifacts and guaranteed cleanup (runnable)",
        "code": "async function runPipeline(stages) {\n  const artifacts = {};\n  const report = [];\n  let failed = null;\n  for (const stage of stages) {\n    if (failed && !stage.always) {\n      report.push(stage.name + \": skipped\");\n      continue;\n    }\n    try {\n      await stage.run(artifacts);\n      report.push(stage.name + \": passed\");\n    } catch (error) {\n      report.push(stage.name + \": FAILED (\" + error.message + \")\");\n      failed = failed || error;\n    }\n  }\n  return { ok: !failed, report, artifacts };\n}\n\nconst stages = (testsPass) => [\n  { name: \"lint\", run: async () => {} },\n  { name: \"build\", run: async (a) => { a.image = \"api:3f9c2d1\"; } },\n  { name: \"test\", run: async () => { if (!testsPass) throw new Error(\"2 tests failed\"); } },\n  { name: \"publish\", run: async (a) => { a.digest = \"sha256:\" + a.image.length; } },\n  { name: \"deploy\", run: async (a) => { if (!a.digest) throw new Error(\"no artifact\"); } },\n  { name: \"cleanup\", always: true, run: async () => {} },\n];\n\n(async () => {\n  for (const testsPass of [true, false]) {\n    const result = await runPipeline(stages(testsPass));\n    console.log(\"tests pass:\", testsPass, \"-> ok:\", result.ok);\n    console.log(\" \", result.report.join(\" | \"));\n  }\n})();",
        "explanation": "Runnable in Node. It models the control flow every CI system implements: stages run in order, the first failure marks the run failed and later stages are skipped, an artifact built early is passed to later stages, and a stage marked always (cleanup) still runs after a failure. The second run shows publish and deploy never executing after the test failure, which is the guarantee you rely on.",
        "walkthrough": [
          {
            "code": "if (failed && !stage.always) {\n  report.push(stage.name + \": skipped\");\n  continue;\n}",
            "explanation": "Once any stage has failed, every later stage is skipped unless it opted in to always running. This is fail-fast."
          },
          {
            "code": "await stage.run(artifacts);",
            "explanation": "Each stage receives the shared artifacts object. The build stage puts the image there and later stages use it, so the same artifact flows through."
          },
          {
            "code": "failed = failed || error;",
            "explanation": "Keep the first error as the cause. Later always-stages may also fail but the original failure is the one to report."
          },
          {
            "code": "{ name: \"cleanup\", always: true, run: async () => {} }",
            "explanation": "Cleanup (stopping test containers, releasing locks) must run whether the pipeline passed or failed; CI systems express this as always or if: always()."
          },
          {
            "code": "return { ok: !failed, report, artifacts };",
            "explanation": "The pipeline result is a single boolean plus a record of every stage, which is what a status check on a pull request displays."
          }
        ]
      },
      {
        "title": "Promote one artifact, gate on a health check, roll back on failure (runnable)",
        "language": "python",
        "code": "environments = {\"staging\": \"sha256:old111\", \"production\": \"sha256:old111\"}\nhealthy_digests = {\"sha256:old111\", \"sha256:new222\"}\nhistory = []\n\n\ndef health_check(digest):\n    return digest in healthy_digests\n\n\ndef deploy(environment, digest):\n    previous = environments[environment]\n    environments[environment] = digest\n    history.append((environment, previous, digest))\n    if not health_check(digest):\n        environments[environment] = previous\n        history.append((environment, digest, previous))\n        raise RuntimeError(environment + \": \" + digest + \" unhealthy, rolled back to \" + previous)\n    return environment + \" now runs \" + digest\n\n\ndef promote(digest):\n    for environment in [\"staging\", \"production\"]:\n        print(deploy(environment, digest))\n\n\npromote(\"sha256:new222\")\ntry:\n    promote(\"sha256:bad333\")\nexcept RuntimeError as error:\n    print(\"pipeline red:\", error)\n\nprint(environments)\nprint(len(history), \"deploy events recorded\")",
        "explanation": "Runnable with python3. The same digest is deployed to staging first and only then to production, so production never receives an artifact staging has not run. A digest that fails the health check is rolled back immediately to the previous digest and the pipeline fails, leaving both environments on the last good version. The bad promote stops at staging, so production is never touched. It models the decision logic, not a real deployment."
      },
      {
        "title": "Cache keys from lockfile hashes: hit, miss and invalidation (runnable)",
        "code": "const crypto = require(\"crypto\");\n\nconst cache = new Map();\n\nfunction cacheKey(os, lockfileText) {\n  const hash = crypto.createHash(\"sha256\").update(lockfileText).digest(\"hex\").slice(0, 12);\n  return os + \"-deps-\" + hash;\n}\n\nfunction installDependencies(os, lockfileText) {\n  const key = cacheKey(os, lockfileText);\n  if (cache.has(key)) return { key, source: \"cache hit\", seconds: 2 };\n  cache.set(key, true);\n  return { key, source: \"cache miss, full install\", seconds: 90 };\n}\n\nconst lockfileV1 = '{\"express\":\"4.19.2\",\"zod\":\"3.23.8\"}';\nconst lockfileV2 = '{\"express\":\"4.19.2\",\"zod\":\"3.24.0\"}';\n\nconsole.log(installDependencies(\"linux\", lockfileV1));\nconsole.log(installDependencies(\"linux\", lockfileV1));\nconsole.log(installDependencies(\"linux\", lockfileV2));\nconsole.log(installDependencies(\"macos\", lockfileV2));\nconsole.log(\"entries:\", cache.size);",
        "explanation": "Runnable in Node. The key combines the operating system with a hash of the lockfile, which is what CI cache actions do. An unchanged lockfile gives a hit (fast), a changed dependency changes the hash and forces a fresh install (correct, never stale), and a different OS gets its own entry because native modules differ. Keying on a branch name or a fixed string instead is the classic bug: stale dependencies survive upgrades. The seconds values are illustrative, not measurements."
      }
    ],
    "howItWorks": "A CI/CD system is essentially an event-driven job scheduler plus clean, disposable machines:\n\n1. **Trigger**: an event arrives (push, pull request, tag, schedule, manual button, or another pipeline finishing). The system reads the pipeline definition from the repository at that commit.\n2. **Plan**: it builds a graph of jobs from the dependencies you declared (test needs build, deploy needs test) and runs independent jobs in parallel.\n3. **Execute**: each job gets a fresh **runner** (a VM or container), checks out the commit, restores caches, injects environment variables and secrets, and runs the steps. A non-zero exit code means failure.\n4. **Hand over artifacts**: jobs run on different machines, so anything a later job needs (a built image, a test report) must be uploaded as an artifact or pushed to a registry, not left on disk.\n5. **Report and gate**: results appear as status checks on the pull request; branch protection can require them to pass before merge. Deploy jobs can require a manual approval and run with environment-scoped secrets.\n6. **Record**: logs, artifacts and timings are kept for debugging and audit: who deployed which commit, when.",
    "diagram": "  push / PR / tag\n        |\n        v\n  +--------+   +-------+   +------+   +---------+   +--------+\n  | checks |-->| build |-->| test |-->| publish |-->| deploy |\n  | lint   |   | image |   | unit |   | registry|   | stage  |\n  | types  |   |  1x   |   | e2e  |   | digest  |   | prod   |\n  +--------+   +-------+   +------+   +---------+   +--------+\n      |            |           |           |            |\n   fail=stop    cache key   parallel     same        health check\n                = lockfile    jobs      artifact     -> rollback\n  A failure at any stage skips everything to its right.",
    "whyItExists": "Manual releases are slow, inconsistent and risky, and the longer changes wait to be integrated the harder they are to merge and debug. Automating the path from commit to production makes releases routine and small, which is what makes them safe: a small change is easy to review, test and roll back. The alternative of periodic big-bang releases with a manual checklist trades a little setup effort for large, infrequent, high-stress deployments.",
    "whenToUse": "Set up CI on every repository that more than one person touches, and as soon as there are tests worth running. Add continuous delivery when you deploy often enough that manual steps cause mistakes or delay; add continuous deployment to production only when you have good automated tests, observability and fast rollback. For customer engagements, automate the build, test and deploy path before handover so the customer team can operate it without you.",
    "whenNotToUse": "Do not build an elaborate multi-stage pipeline for a throwaway script or a prototype that will be rewritten; run the tests locally and add CI when it becomes shared. Do not automate deploys to production when nobody can tell whether the service is healthy afterwards or when migrations cannot be rolled back; fix observability and rollback first. For regulated releases that legally need human sign-off, keep a manual approval gate rather than full continuous deployment.",
    "commonMistakes": [
      "Rebuilding the artifact for each environment, so production runs something no one tested. Build once and promote the same digest.",
      "Treating flaky tests as normal and clicking re-run. Quarantine and fix them; otherwise red builds stop meaning anything.",
      "Putting long-lived cloud credentials in CI variables available to every job and every fork. Scope secrets to the deploy job and use short-lived credentials.",
      "Declaring a deploy successful because the command exited 0. Gate on a health check or smoke test and roll back automatically.",
      "Caching dependencies by branch name or a constant key so stale packages survive upgrades. Key on a hash of the lockfile.",
      "Giving jobs no timeout, so one hung job blocks the queue for hours. Set a timeout on every job.",
      "Allowing overlapping production deploys with no lock, so an older deploy can finish after a newer one. Serialise per environment."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Define CI, continuous delivery and continuous deployment in your own words. Draw a pipeline for a web API with five stages, mark which one produces the artifact, which stage failures should stop everything after them, and where a human approval would sit for delivery versus deployment."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the stage runner example so stages can declare dependencies and independent stages run in parallel, a stage can have a timeout, and the report includes duration. Write checks that a failed stage skips only its dependents, not unrelated stages."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: add a pipeline to a small repository you own. Run lint, tests and build on every pull request, publish an image tagged with the commit SHA on merge to main, and deploy it to a free-tier or local environment with a smoke test. Record how long each stage takes and speed up the slowest one."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: introduce a flaky test, a stale cache, a failing health check after deploy, a hung job and two overlapping deploys. For each, record what the pipeline did, what a developer would see, and the control you add (quarantine, lockfile cache key, automatic rollback, timeout, concurrency lock)."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the pipeline README for a customer team taking over your repository. It must cover what each stage does and how long it takes, how to run the checks locally, how to deploy and roll back, where secrets live and how to rotate them, who approves production, what to do when the pipeline is red, and who to call when it cannot be fixed."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between continuous delivery and continuous deployment?",
        "answer": "In both, every change that passes the pipeline is releasable. Delivery stops at a manual approval before production; deployment has no human gate and ships automatically. Deployment needs strong automated tests, monitoring and quick rollback; I choose it when the team and system have that maturity, and delivery otherwise."
      },
      {
        "question": "Why build the artifact once and promote it instead of rebuilding per environment?",
        "answer": "A rebuild can produce a different artifact (new dependency versions, different tooling), so what reaches production was never tested. Building once and promoting the same image digest means staging evidence applies to production. Environment differences should be configuration injected at deploy time, not code."
      },
      {
        "question": "A pipeline takes 35 minutes and developers have started merging without waiting. What do you do?",
        "answer": "Measure per-stage time first, then attack the biggest costs: cache dependencies by lockfile hash, run independent jobs in parallel, split or shard slow tests, and run the expensive end-to-end suite on merge or nightly rather than on every push. Keep a fast required check (under about ten minutes) so the safe path is also the quick one."
      },
      {
        "question": "Tests pass in CI but the deploy breaks production. How do you investigate?",
        "answer": "I compare what CI tested with what ran: was it the same digest, the same configuration, the same database schema and data shape? Common causes are rebuilding per environment, staging differing from production, and an unsafe migration. I add a post-deploy smoke test and health gate with automatic rollback, and make migrations backward compatible."
      },
      {
        "question": "How do you handle secrets and credentials in CI?",
        "answer": "Keep them out of the repository and logs, scope each secret to the job or environment that needs it, and prefer short-lived credentials through OIDC federation over stored keys. Do not expose secrets to builds triggered by untrusted forks, and rotate on any suspicion of leak. Production deploy credentials only exist in the protected deploy job."
      },
      {
        "question": "How would you deal with flaky tests?",
        "answer": "Measure them: record failures per test over time. Quarantine a flaky test so it stops blocking merges but still runs and reports, and assign an owner with a deadline to fix the root cause (shared state, timing, network). I avoid blanket retries because they hide real failures and slow everything."
      },
      {
        "question": "Two merges happen minutes apart and the older commit ends up deployed. How did this happen and how do you prevent it?",
        "answer": "Both pipelines deployed concurrently and the older one finished last. I serialise deploys per environment with a concurrency group or lock, and either cancel superseded pending runs or make the deploy compare versions and refuse to go backwards unless it is an explicit rollback. Deploying by explicit version rather than 'latest' helps too."
      },
      {
        "question": "What would you put in a minimal but solid pipeline for a customer who has none?",
        "answer": "On every pull request: lint, type check and unit tests, required to merge. On merge to main: build one image tagged with the commit SHA, push it, deploy to staging, run a smoke test. Production: manual approval, deploy the same digest, health check, automatic rollback, and a concurrency lock. All of it documented so the customer owns it; I would add more only where they have a real pain."
      }
    ],
    "relatedTopics": [
      "github-actions",
      "container-registries",
      "production-release-management",
      "blue-green-deployments",
      "canary-releases"
    ],
    "keywords": [
      "CI/CD",
      "pipeline",
      "continuous integration",
      "continuous delivery",
      "fail fast",
      "artifact promotion",
      "rollback",
      "flaky tests"
    ]
  },
  {
    "id": "github-actions",
    "title": "GitHub Actions",
    "level": "beginner",
    "description": "Phase 6 (Cloud and infrastructure): building CI/CD pipelines as YAML workflows on GitHub, with safe secrets, caching, matrices and deployment gates.",
    "explanation": "**GitHub Actions** is GitHub's built-in automation and CI/CD service. You describe automation as YAML files in `.github/workflows/`, and GitHub runs them in response to events in the repository. Because it lives next to the code, pull request checks, branch protection, secrets, environments and package hosting are all integrated, which is why it is the default choice for GitHub-hosted projects.\n\nThe vocabulary, from outside in:\n\n- **Workflow**: one YAML file. It has a `name`, one or more triggers under `on:`, and one or more jobs.\n- **Event**: what starts a run: `push`, `pull_request`, `workflow_dispatch` (manual button), `schedule` (cron, always UTC), `release`, `workflow_call` (reusable workflow), and many more. Triggers can be narrowed with `branches`, `tags` and `paths` filters.\n- **Job**: a set of steps that runs on **one runner** (a fresh virtual machine, or your own self-hosted machine). Jobs run **in parallel by default**; `needs: [other]` makes a job wait, and a job whose dependency failed is skipped.\n- **Step**: either `run:` (a shell command) or `uses:` (a packaged **action** such as `actions/checkout@v4`). Steps in one job share the filesystem; jobs do not, so pass files between jobs with artifacts and small values with **job outputs**.\n- **Runner**: `runs-on: ubuntu-latest` (or a version-pinned label) selects a GitHub-hosted runner. Hosted runners are wiped after each job, so builds start clean.\n\n**Expressions and contexts.** `${{ ... }}` evaluates an expression against contexts: `github` (event data, `sha`, `ref`, `actor`), `secrets`, `vars` (non-secret configuration), `env`, `matrix`, `needs` and `steps`. `if:` conditions use the same syntax, with status helpers: a step skips after a failure unless it says `if: always()` or `if: failure()`.\n\n**Matrix builds** run one job definition across combinations: `strategy.matrix: { node: [20, 22], os: [ubuntu-latest, windows-latest] }` creates four jobs. By default `fail-fast: true` cancels the remaining matrix jobs as soon as one fails; set it to `false` when you want the full compatibility picture.\n\n**Speed and cost.** Use `actions/setup-node` (or the equivalent for your language) with `cache:` or `actions/cache` keyed on a hash of the lockfile. Add `concurrency:` with `cancel-in-progress: true` so a new push cancels the now-pointless run on the same branch, and `timeout-minutes:` on jobs so a hang cannot burn runner time. Private repositories consume a monthly minutes quota that varies by plan; check your plan rather than assuming.\n\n**Security is the part that bites.** Workflows execute code with access to your repository and potentially your cloud, so treat them as production infrastructure:\n\n- **Least-privilege `GITHUB_TOKEN`.** Every run gets an automatic token. Set `permissions:` explicitly (start with `contents: read`) and grant extra scopes (`packages: write`, `id-token: write`) only on the job that needs them.\n- **Secrets** are stored in repository, environment or organization settings and read as `secrets.NAME`. They are masked in logs, but masking is best effort: do not print them, and never assume a transformed value is still masked. Secrets are not passed to workflows triggered by pull requests from forks.\n- **Prefer OIDC over stored cloud keys.** With `permissions: id-token: write`, the job requests a short-lived token from GitHub that your cloud (AWS, Azure, GCP) trusts through an identity provider and role, so no long-lived access key sits in settings. Restrict the cloud role's trust policy to your repository, branch or environment.\n- **Script injection.** Never interpolate untrusted data (`github.event.pull_request.title`, branch names, issue text) directly into a `run:` script: `run: echo \"${{ github.event.pull_request.title }}\"` lets a title containing quotes and shell commands execute. Pass it through `env:` and reference the shell variable.\n- **`pull_request_target` and `workflow_run`** run with the base repository's privileges and secrets. Never check out and run code from the pull request there; that is the classic way to leak secrets from public repos.\n- **Third-party actions are supply-chain dependencies.** Tags like `@v4` can move. For sensitive workflows pin to a full commit SHA, prefer actions from verified creators, and let Dependabot propose updates.\n\n**Deployment control** comes from **environments**: a job with `environment: production` can require reviewers' approval, restrict which branches may deploy and use environment-scoped secrets. Combine it with `concurrency:` so only one deploy runs at a time. **Reusable workflows** (`workflow_call`) and composite actions let a customer's many repositories share one tested pipeline instead of copy-pasting YAML.\n\n**What actually goes wrong in production:**\n\n- **Secret leak through injection or a fork.** A PR title runs shell commands, or a `pull_request_target` workflow runs PR code with secrets. Fix: env-var indirection, no PR code in privileged triggers, minimal `permissions`, OIDC instead of keys.\n- **Supply-chain compromise via a third-party action.** A moved tag runs new code in your pipeline with your token. Fix: pin by SHA for anything that touches secrets or deploys, review updates.\n- **The workflow never runs or runs on the wrong branch.** YAML indentation errors, a `paths:` filter that excludes the change, a workflow file only on a non-default branch for `schedule` or `workflow_dispatch`, or a required check whose job name changed so the PR waits forever. Fix: validate in the Actions tab, keep required-check names stable, and use `actionlint` locally.\n- **Overlapping or stuck runs.** Two deploys race, or a job hangs until the six-hour default limit. Fix: `concurrency` groups, job `timeout-minutes`, and `cancel-in-progress` for CI only (not for deploys mid-flight).\n- **Quota and cache surprises.** Minutes run out mid-week, or the cache is evicted and builds slow down. Fix: cache on lockfile hash, cancel superseded runs, avoid matrices larger than needed, consider self-hosted runners with hardened isolation for heavy workloads.\n\nRun Actions locally for quick iteration only with community tools and treat the result as approximate, since they do not reproduce hosted runners exactly. The reliable feedback loop is a small branch and a real run.",
    "analogy": "A workflow is a standing instruction card pinned in the repo: when someone pushes code, a fresh robot arrives, follows the card step by step, and leaves. Giving the robot a master key (long-lived secrets) is risky, so you hand it a one-day visitor pass (OIDC) that opens only the doors it needs.",
    "examples": [
      {
        "title": "A pull request CI workflow with a matrix, caching and safe input handling (config, not run)",
        "language": "yaml",
        "code": "name: ci\n\non:\n  push:\n    branches: [main]\n  pull_request:\n\npermissions:\n  contents: read\n\nconcurrency:\n  group: ci-${{ github.ref }}\n  cancel-in-progress: true\n\njobs:\n  test:\n    runs-on: ubuntu-latest\n    timeout-minutes: 15\n    strategy:\n      fail-fast: false\n      matrix:\n        node: [20, 22]\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with:\n          node-version: ${{ matrix.node }}\n          cache: npm\n      - run: npm ci\n      - run: npm test\n      - name: Print PR title safely\n        if: github.event_name == 'pull_request'\n        env:\n          TITLE: ${{ github.event.pull_request.title }}\n        run: echo \"$TITLE\"",
        "explanation": "Not run here (it needs a GitHub repository); the syntax is standard Actions YAML. Save it as .github/workflows/ci.yml in a Node project with a lockfile and an npm test script. It runs on pull requests and on pushes to main, on Node 20 and 22, with read-only token permissions.",
        "walkthrough": [
          {
            "code": "on:\n  push:\n    branches: [main]\n  pull_request:",
            "explanation": "Two triggers: every push to main and every pull request. Pull requests get the checks before merge; main gets a check after."
          },
          {
            "code": "permissions:\n  contents: read",
            "explanation": "The automatic GITHUB_TOKEN can only read the repository. A compromised step cannot push code or write packages."
          },
          {
            "code": "concurrency:\n  group: ci-${{ github.ref }}\n  cancel-in-progress: true",
            "explanation": "A new push to the same branch cancels the older, now-obsolete run, which saves minutes and shows the latest result sooner."
          },
          {
            "code": "strategy:\n  fail-fast: false\n  matrix:\n    node: [20, 22]",
            "explanation": "One job definition becomes two jobs. With fail-fast false, a failure on one Node version does not cancel the other, so you see the whole picture."
          },
          {
            "code": "- uses: actions/setup-node@v4\n  with:\n    node-version: ${{ matrix.node }}\n    cache: npm",
            "explanation": "Installs the matrix's Node version and caches npm downloads keyed on the lockfile, so repeat runs are faster."
          },
          {
            "code": "env:\n  TITLE: ${{ github.event.pull_request.title }}\nrun: echo \"$TITLE\"",
            "explanation": "The untrusted title reaches the script as an environment variable, not as pasted shell text, so quotes or commands in it cannot execute."
          }
        ]
      },
      {
        "title": "Publish an image to GHCR, then deploy with OIDC behind an approval (config, not run)",
        "language": "yaml",
        "code": "name: release\n\non:\n  push:\n    tags: [\"v*\"]\n\njobs:\n  publish:\n    runs-on: ubuntu-latest\n    permissions:\n      contents: read\n      packages: write\n    outputs:\n      digest: ${{ steps.push.outputs.digest }}\n    steps:\n      - uses: actions/checkout@v4\n      - uses: docker/login-action@v3\n        with:\n          registry: ghcr.io\n          username: ${{ github.actor }}\n          password: ${{ secrets.GITHUB_TOKEN }}\n      - id: push\n        uses: docker/build-push-action@v6\n        with:\n          push: true\n          tags: ghcr.io/${{ github.repository }}:${{ github.sha }}\n\n  deploy:\n    needs: publish\n    runs-on: ubuntu-latest\n    environment: production\n    concurrency: deploy-production\n    permissions:\n      id-token: write\n      contents: read\n    steps:\n      - uses: aws-actions/configure-aws-credentials@v4\n        with:\n          role-to-assume: arn:aws:iam::123456789012:role/gha-deploy\n          aws-region: eu-west-1\n      - run: ./deploy.sh \"ghcr.io/${{ github.repository }}@${{ needs.publish.outputs.digest }}\"",
        "explanation": "Not run here (needs a repository, a registry package, an AWS role and a deploy.sh you provide); it uses widely documented actions. The publish job gets packages: write and nothing else. The deploy job requests an OIDC token (id-token: write), exchanges it for temporary AWS credentials for a role whose trust policy you restrict to this repository, waits for the production environment's required reviewers, and deploys the exact digest that was built. Docker image names must be lowercase, so a repository with capital letters needs the name lowercased first. The account id and role name are placeholders."
      },
      {
        "title": "Model of matrix expansion and fail-fast cancellation (runnable)",
        "code": "function expandMatrix(matrix) {\n  const { include = [], exclude = [], ...axes } = matrix;\n  let combos = [{}];\n  for (const [axis, values] of Object.entries(axes)) {\n    combos = combos.flatMap((combo) => values.map((value) => ({ ...combo, [axis]: value })));\n  }\n  const excluded = (combo) => exclude.some((rule) => Object.entries(rule).every(([key, value]) => combo[key] === value));\n  return [...combos.filter((combo) => !excluded(combo)), ...include];\n}\n\nfunction runMatrix(combos, failFast, runJob) {\n  const results = [];\n  let cancelled = false;\n  for (const combo of combos) {\n    const name = Object.values(combo).join(\"/\");\n    if (cancelled) {\n      results.push(name + \": cancelled\");\n      continue;\n    }\n    const passed = runJob(combo);\n    results.push(name + \": \" + (passed ? \"passed\" : \"FAILED\"));\n    if (!passed && failFast) cancelled = true;\n  }\n  return results;\n}\n\nconst matrix = { os: [\"ubuntu\", \"windows\"], node: [20, 22], exclude: [{ os: \"windows\", node: 20 }], include: [{ os: \"macos\", node: 22 }] };\nconst jobs = expandMatrix(matrix);\nconsole.log(jobs.length, \"jobs:\", jobs.map((job) => job.os + \"/\" + job.node).join(\", \"));\n\nconst failsOnWindows = (combo) => combo.os !== \"windows\";\nconsole.log(\"fail-fast true :\", runMatrix(jobs, true, failsOnWindows).join(\" | \"));\nconsole.log(\"fail-fast false:\", runMatrix(jobs, false, failsOnWindows).join(\" | \"));",
        "explanation": "Runnable in Node. It models how a matrix becomes a list of jobs (a cross product of the axes, minus excluded combinations, plus included extras) and what fail-fast does when one job fails: with true the remaining jobs are cancelled, with false they all run and you get the full compatibility picture. Real runners execute matrix jobs in parallel, so which jobs are already running when one fails depends on timing; this sequential model shows the policy, not the scheduling."
      }
    ],
    "howItWorks": "1. **Event arrives.** GitHub matches it against the `on:` triggers of the workflow files *at the commit that triggered it* (for `pull_request`, the merge result of the PR and its base) and creates a **workflow run**.\n2. **Jobs are queued.** The `needs` graph decides order; each job is assigned a runner matching `runs-on`. A hosted runner is a fresh VM, so there is no state from previous runs except caches you restore.\n3. **Steps execute in order.** The runner downloads each `uses:` action (JavaScript, Docker or composite) at the pinned ref, runs `run:` steps in a shell, and writes step outputs to files the runner reads back. `GITHUB_TOKEN` and any secrets are provided to the job as masked values.\n4. **Results flow outward.** Job outputs feed `needs`, artifacts store files for later jobs, and each job's conclusion becomes a **status check** on the commit, which branch protection can require before merging.\n5. **Deployments are gated.** A job targeting an environment pauses for configured approvals and branch rules before it starts and can use that environment's secrets.",
    "diagram": "  event: push / pull_request / tag / schedule\n              |\n              v\n   .github/workflows/ci.yml  (read at that commit)\n              |\n     +--------+---------+   jobs run in parallel\n     |                  |   unless linked by needs\n  [ test ]           [ lint ]\n  matrix: n20, n22      |\n     |                  |\n     +--------+---------+\n              v\n        [ publish ]  packages: write, outputs digest\n              |\n     environment: production  (approval gate)\n              v\n        [ deploy ]  id-token: write -> OIDC -> cloud role\n  Each job = fresh runner. Share data via outputs/artifacts.",
    "whyItExists": "Teams need CI/CD integrated with where the code, reviews and permissions already live. Before this, you ran and maintained a separate CI server (Jenkins) or used an external service with its own accounts and webhooks. Actions removes that glue: the workflow is versioned with the code, authentication to GitHub is automatic, and a large marketplace of reusable actions covers common tasks. The trade-off is coupling to GitHub and the trust you place in third-party actions.",
    "whenToUse": "Use it when your code is on GitHub and you want pull request checks, builds, releases, scheduled maintenance jobs (dependency updates, nightly tests) and deployments with little infrastructure to run. It suits customer engagements where the customer already uses GitHub: you can leave them a working, documented pipeline in the repository. Use reusable workflows to avoid copying the same YAML across many repositories.",
    "whenNotToUse": "Do not use it as your only deployment control if the customer's policy requires an on-premises or air-gapped pipeline; a self-hosted runner or another CI such as Jenkins or GitLab CI may fit better. Do not run untrusted code with secrets on self-hosted runners that persist state between jobs. Avoid very long, heavy workloads on hosted runners where minutes and time limits become expensive; use dedicated build infrastructure for those. If code is hosted elsewhere, use that platform's native CI instead of mirroring.",
    "commonMistakes": [
      "Interpolating untrusted values like PR titles or branch names directly into `run:` scripts. Pass them through `env:` to avoid script injection.",
      "Leaving `GITHUB_TOKEN` with default broad permissions. Set `permissions:` at workflow level to `contents: read` and raise it per job.",
      "Storing long-lived cloud access keys as secrets when OIDC with a tightly scoped role is available.",
      "Using `pull_request_target` and checking out the PR's code, which runs untrusted code with secrets and write access.",
      "Referencing third-party actions by moving tags in sensitive workflows. Pin to a full commit SHA and update through Dependabot.",
      "Forgetting `timeout-minutes` and `concurrency`, so hung jobs burn minutes and two deploys can race.",
      "Renaming a job that is a required status check, so pull requests wait forever for a check that no longer exists."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the structure of a workflow: event, workflow, job, step, runner. Then state which of these run in parallel by default, which share a filesystem, and how data moves from one job to the next (outputs and artifacts). Explain why `${{ secrets.X }}` in a pull request from a fork is empty."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a workflow for a repository you own that runs lint and tests on pull requests with a dependency cache and a two-version matrix, with `permissions: contents: read`, a job timeout and a concurrency group. Open a PR, watch it run, then break a test and confirm the check turns red and blocks merge via branch protection."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: add a release workflow that triggers on a version tag, builds and pushes an image to GHCR tagged with the commit SHA, then deploys to a test environment through an `environment` with required reviewers. Output the image digest as a job output and deploy by digest."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose in a throwaway repository: a workflow with a script-injectable run step and a PR title crafted to print the environment; a stale cache key; a deploy job with no concurrency while you push twice; a typo in a trigger path filter. For each, document the symptom and fix it with env indirection, lockfile-keyed caching, a concurrency group and actionlint or the Actions tab validation."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page pipeline security and operations record for a customer: list each workflow and its triggers, the permissions each job has, where secrets and OIDC roles live and their trust conditions, the third-party actions used and their pinning policy, required checks and approvers, how to rotate credentials, and how to disable the pipeline in an emergency."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What are workflows, jobs and steps, and which run in parallel?",
        "answer": "A workflow is a YAML file triggered by events; it contains jobs, and each job contains ordered steps. Jobs run in parallel on separate fresh runners unless linked with needs; steps in a job run sequentially and share the filesystem. Data between jobs moves by job outputs (small values) and artifacts (files)."
      },
      {
        "question": "How do you authenticate a workflow to AWS without storing access keys?",
        "answer": "Use OIDC federation: set permissions id-token: write, and use the AWS configure-credentials action to assume an IAM role that trusts GitHub's identity provider. The role's trust policy should restrict the repository and ideally the branch or environment through the token's subject claim. Credentials are temporary, so there is nothing long-lived to leak or rotate."
      },
      {
        "question": "What is script injection in Actions and how do you prevent it?",
        "answer": "If you put untrusted data such as a PR title directly into a run script with ${{ }}, the expression is substituted into the shell text first, so a crafted value can execute commands. Instead assign it to an env variable and reference it as a shell variable, so it is data, not code. Also restrict token permissions to limit the damage."
      },
      {
        "question": "Why is pull_request_target dangerous?",
        "answer": "It runs in the context of the base repository, with its secrets and a writable token, even when triggered by a fork. If the workflow checks out and builds the fork's code, the attacker's code runs with those privileges. Use pull_request for untrusted code, or keep pull_request_target limited to actions that never execute PR contents, such as labelling."
      },
      {
        "question": "Your required status check is stuck as 'Expected' on every pull request. What happened?",
        "answer": "Commonly the job or workflow name changed, the workflow did not trigger because of a paths or branches filter, or the workflow file has a syntax error. I check the Actions tab for the run and the parse error, compare the check name to the branch protection setting, and fix either the trigger or the required name. Keeping check names stable avoids it."
      },
      {
        "question": "How do you make workflows faster and cheaper?",
        "answer": "Cache dependencies keyed on the lockfile hash, run independent jobs in parallel, cancel superseded runs with concurrency, limit triggers with path filters where safe, and keep matrices only as large as needed. Set timeouts so hung jobs cannot burn minutes. I measure the slowest job first rather than guessing."
      },
      {
        "question": "How do you control who can deploy to production from Actions?",
        "answer": "Use a protected environment named production with required reviewers and a branch or tag restriction, keep production secrets or the OIDC role bound to that environment, and add a concurrency group so only one deploy runs. Combine it with branch protection so only reviewed code reaches the deploying branch. I would also log who approved each deploy."
      },
      {
        "question": "You must put a pipeline in a customer repository and then leave. What do you deliver?",
        "answer": "A small set of readable workflows (checks on PRs, build and publish, gated deploy) using least-privilege permissions, OIDC instead of stored keys, and pinned third-party actions. I add a README covering how it works, how to run the same steps locally, how to rotate secrets and how to roll back. I confirm a customer engineer can ship a change through it unaided before I go."
      }
    ],
    "relatedTopics": [
      "ci-cd-fundamentals",
      "container-registries",
      "secrets-manager",
      "production-release-management"
    ],
    "keywords": [
      "GitHub Actions",
      "workflow",
      "runner",
      "OIDC",
      "matrix",
      "GITHUB_TOKEN",
      "environments",
      "script injection"
    ]
  },
  {
    "id": "aws-iam",
    "title": "AWS IAM",
    "level": "intermediate",
    "description": "Phase 6 (Cloud and infrastructure): controlling who and what can do which actions in AWS with users, roles and policies, and how requests are evaluated.",
    "explanation": "**IAM** (Identity and Access Management) is the service that answers one question for every call made to AWS: **is this caller allowed to perform this action on this resource right now?** Every console click, CLI command, SDK call and service-to-service call is authenticated (who are you?) and then authorized (are you allowed?). IAM is free to use, global rather than per-region, and the most common source of both security incidents and 'AccessDenied' tickets in customer accounts, so a forward deployed engineer must be fluent in it.\n\nThe building blocks:\n- **Principal**: whoever makes the request: the account **root user**, an IAM **user**, an assumed **role** session, or an AWS service.\n- **User**: an identity with long-lived credentials (a password, or access keys). Fine for almost nobody today: people should use SSO (IAM Identity Center) and workloads should use roles.\n- **Role**: an identity with no permanent credentials. A principal **assumes** it through the **STS** (Security Token Service) and receives **temporary credentials**: an access key, a secret and a session token that expire (one hour is the default for a plain AssumeRole call).\n- **Policy**: a JSON document made of **statements**. Each statement has an `Effect` (Allow or Deny), `Action` (such as `s3:GetObject`), `Resource` (an **ARN**, the unique name of a thing), and optionally a `Condition` (only if the caller's IP, MFA state, tags, and so on match).\n\n**Two kinds of policy attach in different places.** An **identity-based policy** is attached to a user, group or role and says what that identity may do. A **resource-based policy** is attached to the thing being accessed (an S3 bucket policy, an SQS queue policy, a role's **trust policy**) and says who may touch it. A role has both: its **permissions policy** (what it can do once assumed) and its **trust policy** (who is allowed to assume it). Mixing these two up is the number one beginner confusion.\n\n**The evaluation rule you must be able to recite.** Start from **implicit deny**: everything is denied by default. Then: 1. If any applicable policy has an **explicit Deny** that matches, the answer is deny, full stop. 2. Otherwise, an applicable **Allow** is needed. 3. No match means implicit deny. On top of that sit **guardrails that only restrict and never grant**: **permissions boundaries** (a cap on what one user or role can ever receive), **service control policies** (SCPs, set across accounts in AWS Organizations) and **session policies** (passed when assuming a role). The effective permission is the **intersection**: allowed by the identity policy AND inside every guardrail. Within a single account, a resource-based policy that names your principal can grant access on its own; across accounts, both sides must allow.\n\n**Least privilege** means granting only the actions and resources a job needs. In practice you reach it iteratively, not in one shot: start from a tightly scoped policy, run the workload, read the AccessDenied messages and **CloudTrail** (the audit log of every API call), and widen deliberately. IAM Access Analyzer and the 'last accessed' data in IAM show which granted permissions were never used so you can remove them. Prefer narrow `Resource` ARNs over `*`, specific actions over `service:*`, and use `Condition` keys (for example requiring MFA, or restricting to your organization with `aws:PrincipalOrgID`) for extra safety.\n\n**Credentials hygiene.** The root user is for a handful of account-level tasks only: lock it with MFA and no access keys. Humans sign in through SSO and get short-lived role sessions. Code running on AWS (EC2, Lambda, ECS) uses the **role attached to the compute**, and the SDK finds the temporary credentials automatically, so no key appears in code, images or environment files. Code running elsewhere (GitHub Actions, a customer's data center) can use **OIDC federation** or **IAM Roles Anywhere** to trade its own identity for a role session instead of storing a key.\n\n**What actually goes wrong in production**\n- **A leaked access key** (committed to a public repo, baked into an image). Attackers scan for these within minutes. Do: deactivate the key first, then investigate with CloudTrail, rotate everything it could reach, and move the workload to a role so no long-lived key exists.\n- **`AdministratorAccess` or `Action: *` on a pipeline role 'just to get it working'**. A compromised pipeline then owns the account. Do: start from the actions CloudTrail shows were used and add a permissions boundary.\n- **Confused deputy**: a third-party SaaS assumes a role in the customer account on behalf of many customers, and an attacker tricks it into using the victim's role ARN. Do: require a unique `sts:ExternalId` in the trust policy, or `aws:SourceArn` and `aws:SourceAccount` conditions for service principals.\n- **Privilege escalation through `iam:PassRole` or `iam:*`**: a principal that can pass a powerful role to a service it can launch (Lambda, EC2) effectively becomes that role. Do: restrict PassRole to specific role ARNs and the specific service via `iam:PassedToService`.\n- **The silent explicit deny**: a request fails even though an Allow exists, because an SCP, permissions boundary, session policy or a bucket-policy Deny blocks it. Do: read the full error message (newer messages name the policy type), use the IAM policy simulator, and check guardrails before editing the identity policy again.\n\n**Trade-offs.** Fine-grained policies are safer but take longer to write and break when the app starts calling a new API, so teams are tempted by wildcards. The honest middle path for a customer engagement: scope by resource (specific bucket, queue, secret) first, scope by action second, and automate review of drift. Another trade-off is role chaining and cross-account roles, which are clean for isolation but make debugging harder because 'who am I right now?' (`aws sts get-caller-identity`) depends on the chain.",
    "analogy": "IAM is a building's badge system with a strict default: every door is locked. A badge opens only the doors written on it, a 'do not enter' flag on any door beats every badge, and contractors get a visitor badge that expires at the end of the day rather than a permanent one.",
    "examples": [
      {
        "title": "Policy evaluation: explicit deny, allow, implicit deny and a permissions boundary (runnable, offline)",
        "code": "const glob = (p, s) =>\n  p === \"\" ? s === \"\" :\n  p[0] === \"*\" ? glob(p.slice(1), s) || (s !== \"\" && glob(p, s.slice(1))) :\n  s !== \"\" && p[0] === s[0] && glob(p.slice(1), s.slice(1));\n\nconst list = (x) => [].concat(x);\nconst matches = (st, req) =>\n  list(st.Action).some((a) => glob(a, req.action)) &&\n  list(st.Resource).some((r) => glob(r, req.resource));\n\nfunction evaluate(identity, boundary, req) {\n  const hits = identity.filter((st) => matches(st, req));\n  const boundHits = boundary.filter((st) => matches(st, req));\n  if ([...hits, ...boundHits].some((st) => st.Effect === \"Deny\")) return \"DENY (explicit)\";\n  const allowed = hits.some((st) => st.Effect === \"Allow\");\n  const inBoundary = boundary.length === 0 || boundHits.some((st) => st.Effect === \"Allow\");\n  return allowed && inBoundary ? \"ALLOW\" : \"DENY (implicit)\";\n}\n\nconst identity = [\n  { Effect: \"Allow\", Action: [\"s3:GetObject\", \"s3:PutObject\"], Resource: \"arn:aws:s3:::reports/*\" },\n  { Effect: \"Allow\", Action: \"iam:*\", Resource: \"*\" },\n  { Effect: \"Deny\", Action: \"s3:*\", Resource: \"arn:aws:s3:::reports/secret/*\" },\n];\nconst boundary = [{ Effect: \"Allow\", Action: [\"s3:*\", \"sqs:*\"], Resource: \"*\" }];\n\nconst asks = [\n  [\"s3:GetObject\", \"arn:aws:s3:::reports/2025/a.pdf\"],\n  [\"s3:GetObject\", \"arn:aws:s3:::reports/secret/key.txt\"],\n  [\"s3:DeleteObject\", \"arn:aws:s3:::reports/2025/a.pdf\"],\n  [\"iam:CreateUser\", \"arn:aws:iam::123456789012:user/x\"],\n];\nfor (const [action, resource] of asks)\n  console.log(action.padEnd(16), evaluate(identity, boundary, { action, resource }));",
        "explanation": "The boundary never grants anything: iam:* is allowed by the identity policy but falls outside the boundary, so it is denied. The secret/ prefix is allowed by the first statement and then blocked by an explicit Deny, which always wins. This is a model of the documented rules, not the real engine, which also handles conditions, NotAction, resource policies and more.",
        "walkthrough": [
          {
            "code": "const glob = (p, s) => ...",
            "explanation": "Policies use * wildcards in actions and ARNs. This tiny recursive matcher lets 's3:*' match 's3:GetObject'."
          },
          {
            "code": "const matches = (st, req) => ...",
            "explanation": "A statement applies to a request only if both its Action and its Resource patterns match."
          },
          {
            "code": "if ([...hits, ...boundHits].some((st) => st.Effect === \"Deny\")) return \"DENY (explicit)\";",
            "explanation": "Step one of evaluation: any matching explicit Deny, in any policy, ends the decision immediately."
          },
          {
            "code": "const inBoundary = boundary.length === 0 || boundHits.some(...)",
            "explanation": "A permissions boundary is an extra gate. With no boundary the gate is open; with one, an Allow must also match there."
          },
          {
            "code": "return allowed && inBoundary ? \"ALLOW\" : \"DENY (implicit)\";",
            "explanation": "Only an identity Allow inside the boundary succeeds. Anything unmatched falls through to the default: implicit deny."
          }
        ]
      },
      {
        "title": "A role for a service: trust policy plus scoped permissions with a deny guard (JSON, not run)",
        "language": "json",
        "code": "{\n  \"TrustPolicy\": {\n    \"Version\": \"2012-10-17\",\n    \"Statement\": [{\n      \"Effect\": \"Allow\",\n      \"Principal\": { \"Service\": \"lambda.amazonaws.com\" },\n      \"Action\": \"sts:AssumeRole\"\n    }]\n  },\n  \"PermissionsPolicy\": {\n    \"Version\": \"2012-10-17\",\n    \"Statement\": [\n      {\n        \"Effect\": \"Allow\",\n        \"Action\": \"s3:PutObject\",\n        \"Resource\": \"arn:aws:s3:::customer-reports/exports/*\"\n      },\n      {\n        \"Effect\": \"Allow\",\n        \"Action\": [\"logs:CreateLogStream\", \"logs:PutLogEvents\"],\n        \"Resource\": \"arn:aws:logs:*:*:log-group:/aws/lambda/export-job:*\"\n      },\n      {\n        \"Effect\": \"Deny\",\n        \"Action\": \"s3:*\",\n        \"Resource\": \"*\",\n        \"Condition\": { \"Bool\": { \"aws:SecureTransport\": \"false\" } }\n      }\n    ]\n  }\n}",
        "explanation": "Not run (needs an AWS account). The two top-level keys are only labels for this page: in AWS the trust policy is supplied when the role is created and the permissions policy is attached separately. The trust policy says Lambda may assume the role; the permissions say it can write only under one prefix and write its own logs; the Deny rejects any S3 call over plain HTTP."
      },
      {
        "title": "Failure case: a linter that flags over-broad statements (runnable, offline)",
        "code": "const list = (x) => [].concat(x ?? []);\n\nfunction audit(policy) {\n  const findings = [];\n  policy.Statement.forEach((st, i) => {\n    if (st.Effect !== \"Allow\") return;\n    const actions = list(st.Action);\n    const resources = list(st.Resource);\n    if (actions.includes(\"*\")) findings.push([i, \"Action * grants every API\"]);\n    for (const a of actions)\n      if (a.endsWith(\":*\") && a !== \"*\") findings.push([i, a + \" grants a whole service\"]);\n    if (resources.includes(\"*\") && !st.Condition) findings.push([i, \"Resource * with no condition\"]);\n    if (st.NotAction) findings.push([i, \"NotAction with Allow grants everything else\"]);\n    if (actions.includes(\"iam:PassRole\") && resources.includes(\"*\"))\n      findings.push([i, \"PassRole on * allows privilege escalation\"]);\n  });\n  return findings;\n}\n\nconst risky = {\n  Statement: [\n    { Effect: \"Allow\", Action: \"s3:*\", Resource: \"*\" },\n    { Effect: \"Allow\", Action: [\"iam:PassRole\"], Resource: \"*\" },\n    { Effect: \"Allow\", NotAction: \"iam:*\", Resource: \"*\" },\n    { Effect: \"Allow\", Action: \"s3:GetObject\", Resource: \"arn:aws:s3:::reports/*\" },\n  ],\n};\nfor (const [index, message] of audit(risky)) console.log(\"statement \" + index + \": \" + message);\nconsole.log(\"findings:\", audit(risky).length);",
        "explanation": "A cheap review gate to run in CI over policy files before they reach a customer account. It will miss subtle problems (a narrow-looking action that is powerful, such as iam:CreatePolicyVersion), so treat it as a first filter next to IAM Access Analyzer, not a replacement."
      }
    ],
    "howItWorks": "**Authenticate, then authorize.** A request arrives signed (SigV4) with credentials. AWS maps the access key to a principal; for temporary credentials it also checks the session token and expiry. Then it gathers every policy that could apply: the principal's identity policies, the permissions boundary, any session policy, the SCPs on the account, and the resource-based policy of the target. It also builds a **request context** (the action, the resource ARN, the caller's tags, source IP, whether MFA was used, and so on) which `Condition` blocks are compared against.\n\n**Decision.** Explicit Deny anywhere wins. Otherwise the request needs an Allow that survives every guardrail. Same-account resource policies can allow on their own; cross-account access needs the identity side and the resource side to agree. The result is logged in CloudTrail whether it succeeds or not, which is your best debugging tool.\n\n**Assuming a role** is itself an authorization check: the caller needs `sts:AssumeRole` in its own identity policy AND the role's trust policy must name that caller. STS then returns temporary credentials scoped by the role's permissions (and any session policy). Services such as EC2 do this for you through an **instance profile**, and the SDK fetches and refreshes the credentials automatically.",
    "diagram": "  request (action + resource + context)\n              v\n   +--------------------------+\n   | any matching Deny?       |--yes--> DENY (explicit)\n   +------------+-------------+\n                | no\n                v\n   +--------------------------+\n   | SCP allows?              |--no---> DENY (implicit)\n   | boundary allows?         |--no---> DENY (implicit)\n   | session policy allows?   |--no---> DENY (implicit)\n   +------------+-------------+\n                | yes\n                v\n   +--------------------------+\n   | identity/resource Allow? |--yes--> ALLOW\n   +------------+-------------+\n                | no\n                v\n          DENY (implicit)",
    "whyItExists": "A cloud account is a programmable control plane: one stolen credential can delete data, mine crypto on your bill or exfiltrate customer records. Before IAM-style models, people shared one superuser login. IAM lets you split duties, grant temporary and narrow access, and audit every call. The alternative of network-level trust only ('anything inside the VPC is trusted') fails the first time a single workload is compromised.",
    "whenToUse": "Always, for every identity: engineers (through SSO roles), CI/CD pipelines (OIDC to a role), every Lambda, container task and EC2 instance (its own role), and every cross-account integration (a role with ExternalId). When you integrate with a customer's account, ask for a role you can assume with a documented, minimal policy rather than any access key.",
    "whenNotToUse": "Do not use IAM users with access keys for workloads that run on AWS, do not use the root user for daily work, and do not use IAM alone as a substitute for application-level authorization of your own end users (use Cognito or your own auth for that). Do not encode high-volume per-user permissions as IAM policies either: policy size limits and management overhead make that impractical, and an app-level check or a resource-scoped design is better.",
    "commonMistakes": [
      "Attaching `AdministratorAccess` or `Action: \"*\"` to a pipeline or application role and never revisiting it.",
      "Creating an IAM user and access keys for an app that runs on EC2, Lambda or ECS, when an attached role gives credentials with no key to leak.",
      "Confusing the trust policy (who can assume the role) with the permissions policy (what the role can do), then editing the wrong one while debugging AccessDenied.",
      "Forgetting that SCPs, permissions boundaries and resource-policy Denies override an Allow, and spending hours widening an identity policy that was never the blocker.",
      "Granting `iam:PassRole` on `*` or `iam:*` to something that is not an admin, which is a privilege-escalation path.",
      "Using a third-party cross-account role without an ExternalId, or leaving root with active access keys and no MFA.",
      "Never reviewing: leaving unused users, keys and broad roles in place after the project ends because nobody owns the cleanup."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the decision flow for a request: implicit deny, explicit deny, Allow, and where a permissions boundary and an SCP sit. Then classify these as identity policy, resource policy or trust policy: a bucket policy, a policy attached to a role, the JSON that names which service may assume a role."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the runnable evaluator example with a Condition on the source IP (a function on the request). Add three test requests that prove an Allow with a failing condition becomes an implicit deny, and that an explicit Deny with a failing condition does not apply."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a nightly export job (Lambda or container) writes CSV files to one S3 prefix and reads one secret. Write its role: trust policy, permissions policy scoped to exact ARNs, and a permissions boundary for the team. Run the policy through the IAM policy simulator or Access Analyzer and record the results."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose in a sandbox account: give a role `iam:PassRole` on `*` plus `lambda:CreateFunction`, and show how it could run code as a more powerful role; then add an SCP Deny and show an Allow being overridden. Leak a throwaway access key to a private test repo and measure how you would detect it (CloudTrail query for its use) and how fast you can revoke it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page IAM runbook for a customer handover: how humans sign in (SSO), the list of roles and what each may do, how pipelines assume roles, the break-glass procedure for root, how to rotate or revoke a leaked key, how to debug AccessDenied step by step, and a quarterly review checklist (unused roles, wide policies, MFA coverage)."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between an IAM user and an IAM role?",
        "answer": "A user is an identity with long-lived credentials tied to one person or tool. A role has no permanent credentials: a trusted principal assumes it through STS and gets temporary credentials that expire. Roles are the right choice for services, pipelines, cross-account access and humans signing in through SSO, because a leaked temporary credential is far less damaging than a leaked long-lived key."
      },
      {
        "question": "Explain how AWS decides whether a request is allowed.",
        "answer": "Everything starts as implicit deny. If any applicable policy has a matching explicit Deny, the request is denied. Otherwise it needs an Allow, from an identity policy or (in the same account) a resource policy, and that Allow must also fit inside guardrails like SCPs, permissions boundaries and session policies. No Allow means implicit deny."
      },
      {
        "question": "What is the difference between a trust policy and a permissions policy?",
        "answer": "The trust policy is the role's resource-based policy: it says which principals may assume the role. The permissions policy says what the role can do after it is assumed. Fixing 'cannot assume role' means editing the trust policy and the caller's sts:AssumeRole permission; fixing 'assumed but AccessDenied on S3' means editing the permissions policy."
      },
      {
        "question": "A Lambda gets AccessDenied reading an S3 object although its role clearly allows s3:GetObject. What do you check?",
        "answer": "First read the full error and CloudTrail event to see which principal and which ARN were used. Then check for an explicit Deny in the bucket policy, an SCP or a permissions boundary, whether the Resource ARN includes the object path (bucket/*) rather than just the bucket, whether the object is encrypted with a KMS key the role cannot use, and whether the bucket is in another account and needs a bucket policy too."
      },
      {
        "question": "A customer's SaaS integration wants an access key for your service to read their account. What do you propose?",
        "answer": "A cross-account role in their account that your AWS account is allowed to assume, with a minimal permissions policy and a unique ExternalId in the trust policy to prevent the confused deputy problem. That gives temporary credentials, easy revocation by deleting the role, and a CloudTrail record in their account. I would supply the policy as infrastructure code so they can review it."
      },
      {
        "question": "How do you achieve least privilege without breaking the app every week?",
        "answer": "Start narrow on resources, run in a non-production account, and use CloudTrail and Access Analyzer's generated policies to see what is actually called. Widen by named action rather than by wildcard, keep a permissions boundary as the ceiling, and review last-accessed data periodically to remove unused grants. The goal is a process, not a one-time perfect policy."
      },
      {
        "question": "An access key was committed to a public repository an hour ago. Walk through your response.",
        "answer": "Deactivate the key immediately (deleting can come after investigation), then query CloudTrail for everything that key did, including resources created and policies changed, and rotate any credentials or data it could access. Remove it from git history and check for other keys, then replace the workflow with a role so a long-lived key no longer exists, and add secret scanning plus a short postmortem."
      },
      {
        "question": "What is a permissions boundary and when would you use it instead of an SCP?",
        "answer": "A permissions boundary caps the maximum permissions of one IAM user or role: effective access is the intersection of its policies and the boundary. It is useful for delegation, such as letting a team create roles for their apps only if every role carries the boundary. An SCP applies to whole accounts or organizational units and cannot be changed from inside the account, so it fits account-wide guardrails like denying regions or disabling CloudTrail changes."
      }
    ],
    "relatedTopics": [
      "secrets-manager",
      "aws-lambda",
      "aws-s3",
      "aws-ec2"
    ],
    "keywords": [
      "iam",
      "roles",
      "policies",
      "least privilege",
      "sts",
      "explicit deny",
      "permissions boundary"
    ]
  },
  {
    "id": "aws-ec2",
    "title": "AWS EC2",
    "level": "intermediate",
    "description": "Phase 6 (Cloud and infrastructure): renting virtual servers in AWS, and the lifecycle, storage, access and scaling choices that decide whether they stay reliable and affordable.",
    "explanation": "**EC2** (Elastic Compute Cloud) rents you virtual machines (**instances**) on demand. You choose an **AMI** (Amazon Machine Image: the operating system and preinstalled software), an **instance type** (CPU, memory, network), storage, a network location (a **subnet** in a **VPC**, which lives in one **availability zone**, or AZ) and a **security group** (a stateful firewall). Billing for compute runs while the instance is in the running state, and you can launch or delete servers in minutes.\n\n**Instance types** are named by family and size, for example `m5.large`. Commonly: `t` types are **burstable** (cheap baseline CPU with credits you spend during spikes), `m` is general purpose, `c` is compute-optimized, `r` is memory-optimized, and others cover storage, GPUs and so on. Newer generations are usually better value than older ones. The right habit is to **measure** CPU, memory and network under realistic load and pick the smallest type that meets your target, then revisit.\n\n**Storage is where people get hurt.** There are two kinds:\n- **EBS** (Elastic Block Store) volumes are network disks that live in one AZ and survive stop and start. They can be snapshotted to S3-backed storage, and a snapshot can be restored in another AZ. By default the **root volume is deleted when the instance terminates**, while extra volumes you attach are kept unless you set otherwise.\n- **Instance store** is a disk physically attached to the host. It is fast but **ephemeral**: data is lost when the instance stops, terminates or the host fails. Use it only for caches and scratch data.\n\n**Lifecycle you must know.** `pending` then `running`. **Reboot** keeps everything. **Stop** shuts the OS down, stops compute charges (you still pay for EBS volumes and any Elastic IP), keeps EBS data, loses instance-store data, and on the next start the instance usually lands on a different host and gets a **new public IP** unless you attached an **Elastic IP** (a static public address). **Terminate** deletes the instance, and its root volume by default. **Termination protection** blocks accidental termination through the API and console.\n\n**Access and identity.** Attach an **IAM role** (through an instance profile) so software on the box gets temporary credentials from the **instance metadata service** (IMDS) at `169.254.169.254`. Require **IMDSv2**, the session-token version, because it blocks a whole class of SSRF attacks where a vulnerable web app is tricked into fetching credentials from the metadata address. For human access, prefer **SSM Session Manager** (no inbound port, access controlled by IAM and logged) over opening port 22 to the internet. **User data** is a script run by cloud-init on first boot; use it to bootstrap, not to hold secrets.\n\n**Buying options.** **On-Demand** (pay as you go, no commitment), **Savings Plans or Reserved Instances** (commit to steady usage for a discount), and **Spot** (spare capacity at a large discount, but AWS can reclaim it with a short warning, so only for interruptible, stateless or checkpointed work). Do not quote prices to a customer from memory: they vary by region, type and over time, so use the pricing calculator.\n\n**Scaling and health.** One instance is a single point of failure in one AZ. The standard pattern is a **launch template** (the instance recipe) plus an **Auto Scaling group** across at least two AZs behind a load balancer, with health checks that replace failed instances and scaling policies (for example target tracking on average CPU or request count per instance). The AMI should be baked or the bootstrap fully automated so a new instance becomes healthy without a human. Servers become **cattle, not pets**: anything that cannot be rebuilt from code and data stored elsewhere is a risk.\n\n**What actually goes wrong in production**\n- **'We stopped and restarted it and the customer's allowlist broke.'** The public IP changed. Do: use an Elastic IP or, better, a load balancer or DNS name, and give customers the stable address.\n- **Data vanished after stop or host failure.** It lived on instance store, or the root volume was deleted on termination. Do: put data on EBS or managed services, enable snapshots (AWS Backup or lifecycle policies), and test a restore.\n- **The disk filled up and the app froze.** Logs grew unbounded. Do: ship logs to CloudWatch, rotate them, alarm on disk usage (needs the CloudWatch agent, as memory and disk metrics are not collected by default).\n- **`t` instance became slow after weeks.** CPU credits ran out and the instance throttled to baseline. Do: watch credit balance, switch to a non-burstable type or enable unlimited mode knowing it can cost extra.\n- **Autoscaling flapped or could not scale.** Thresholds oscillated, the maximum size was too low, or a new instance took too long to warm up. Do: use target tracking with warm-up time, raise limits, and run a load test before launch.\n- **SSH exposed and brute-forced**, or credentials stolen via IMDSv1 and SSRF. Do: no public port 22, require IMDSv2, patch the OS.\n\n**Trade-offs.** EC2 gives full control (custom kernel settings, any software, GPUs) at the price of owning patching, scaling and hardening. If you run only containers, ECS or Fargate removes the OS layer; for short event handlers, Lambda removes servers entirely. Choose EC2 when you need that control or have steady load that makes reserved capacity cheap.",
    "analogy": "EC2 is renting an apartment by the hour. You choose the size and furnish it, and you pay while you live there. Move out (terminate) and the furniture inside goes with it, so valuables belong in a rented storage unit (EBS snapshots), not on the living-room floor.",
    "examples": [
      {
        "title": "The instance lifecycle and what survives each action (runnable, offline model)",
        "language": "python",
        "code": "class Instance:\n    def __init__(self):\n        self.state = \"running\"\n        self.public_ip = \"54.0.0.1\"\n        self.elastic_ip = False\n        self.root_ebs = {\"os\": \"ok\", \"app.log\": \"...\"}\n        self.instance_store = {\"cache\": \"warm\"}\n        self.delete_root_on_terminate = True\n        self.extra_ebs = {\"db\": \"rows\"}\n\n    def stop(self):\n        self.state = \"stopped\"\n        self.instance_store = {}\n        if not self.elastic_ip:\n            self.public_ip = None\n\n    def start(self):\n        self.state = \"running\"\n        if self.public_ip is None:\n            self.public_ip = \"54.0.0.99\"\n\n    def terminate(self):\n        self.state = \"terminated\"\n        self.instance_store = {}\n        if self.delete_root_on_terminate:\n            self.root_ebs = None\n\n    def billed_for_compute(self):\n        return self.state == \"running\"\n\nvm = Instance()\nvm.stop()\nprint(\"stopped   :\", vm.state, \"| compute billed:\", vm.billed_for_compute(), \"| ip:\", vm.public_ip, \"| store:\", vm.instance_store)\nvm.start()\nprint(\"restarted :\", vm.state, \"| ip changed to\", vm.public_ip, \"| ebs kept:\", vm.root_ebs is not None)\nvm.terminate()\nprint(\"terminated:\", vm.state, \"| root ebs:\", vm.root_ebs, \"| extra ebs:\", vm.extra_ebs)",
        "explanation": "A teaching model of documented defaults, not an AWS API. It shows why a stop/start changes the public address, why the instance-store cache is empty after a restart, and why terminating loses the root volume but not the extra data volume. You should verify each default for your own launch settings.",
        "walkthrough": [
          {
            "code": "self.instance_store = {\"cache\": \"warm\"}",
            "explanation": "Instance store is host-local scratch space. Nothing here is durable."
          },
          {
            "code": "def stop(self): ... self.instance_store = {}",
            "explanation": "Stopping loses instance-store data but keeps EBS volumes, and compute billing stops."
          },
          {
            "code": "if not self.elastic_ip: self.public_ip = None",
            "explanation": "A normal public IPv4 address is released on stop. Only an Elastic IP survives."
          },
          {
            "code": "def start(self): ... self.public_ip = \"54.0.0.99\"",
            "explanation": "On start you get a different address, which breaks anything that hard-coded the old one."
          },
          {
            "code": "if self.delete_root_on_terminate: self.root_ebs = None",
            "explanation": "Termination removes the instance, and the root volume goes with it by default. Extra volumes stay unless configured otherwise."
          }
        ]
      },
      {
        "title": "Launch hardened: IMDSv2 required, role attached, no SSH key (shell, not run)",
        "language": "bash",
        "code": "aws ec2 run-instances \\\n  --image-id ami-0123456789abcdef0 \\\n  --instance-type t3.small \\\n  --subnet-id subnet-0123456789abcdef0 \\\n  --security-group-ids sg-0123456789abcdef0 \\\n  --iam-instance-profile Name=app-instance-profile \\\n  --metadata-options HttpTokens=required,HttpEndpoint=enabled \\\n  --block-device-mappings 'DeviceName=/dev/xvda,Ebs={VolumeSize=20,Encrypted=true}' \\\n  --disable-api-termination \\\n  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=customer-api},{Key=owner,Value=platform}]' \\\n  --user-data file://bootstrap.sh\n\naws ssm start-session --target i-0123456789abcdef0\n\naws ec2 create-snapshot --volume-id vol-0123456789abcdef0 --description \"pre-upgrade\"",
        "explanation": "Not run: it needs an AWS account, and every ID is a placeholder. HttpTokens=required enforces IMDSv2, the instance profile supplies temporary credentials, the root volume is encrypted, and termination protection is on. Access is through SSM Session Manager, which needs the SSM agent and an instance role with the SSM permissions. Tags make cost and ownership searchable."
      },
      {
        "title": "Failure case: target-tracking scale-out with a cap and a scale-in cooldown (runnable, offline model)",
        "code": "function desiredCapacity(current, metric, target, min, max) {\n  const wanted = Math.ceil(current * (metric / target));\n  return Math.min(max, Math.max(min, wanted));\n}\n\nconst policy = { target: 50, min: 2, max: 8, scaleInCooldown: 4 };\nlet capacity = 4;\nlet lastScaleOut = -Infinity;\nconst cpuByMinute = [45, 90, 95, 98, 40, 30, 30, 30];\n\ncpuByMinute.forEach((cpu, minute) => {\n  let next = desiredCapacity(capacity, cpu, policy.target, policy.min, policy.max);\n  if (next < capacity && minute - lastScaleOut < policy.scaleInCooldown) next = capacity;\n  if (next > capacity) lastScaleOut = minute;\n  const note = next === policy.max && cpu > policy.target * 1.5 ? \" <- at max, still overloaded\" : \"\";\n  console.log(\"min\", minute, \"cpu\", cpu, \"capacity\", capacity, \"->\", next + note);\n  capacity = next;\n});",
        "explanation": "A simplified model (real policies use CloudWatch metrics, warm-up and their own cooldown rules). It shows the two production surprises: the group is capped at max while load is still high, and without a scale-in cooldown the group would shrink right after a spike and flap. Raise the max, load test, and alarm when you sit at max."
      }
    ],
    "howItWorks": "**Launch.** You call RunInstances (or an Auto Scaling group does it from a launch template). AWS picks physical capacity in the chosen AZ, boots the AMI on a hypervisor (the **Nitro** system on current generations), attaches an elastic network interface in your subnet, creates or attaches the EBS volumes, and starts the OS. cloud-init then reads user data and runs it once on first boot by default.\n\n**Networking and storage.** The instance gets a private IP in the subnet (stable for its life) and optionally a public one. Traffic is filtered by the security group and the subnet's network ACL, and routed by the subnet's route table. EBS volumes are replicated within their AZ and attached over the network, so if the host dies, the data is still there but the instance must be restarted elsewhere in the same AZ, or rebuilt from a snapshot in another.\n\n**Health.** AWS runs **status checks**: a system check (the underlying host and network) and an instance check (the OS responding). A failed system check can trigger **auto-recovery**, which restarts the instance on healthy hardware. Application health is your job: an Auto Scaling group with a load balancer health check replaces instances whose app stops responding.",
    "diagram": "  Internet\n     |\n  [ Load balancer ]  (public subnets, 2+ AZs)\n     |         |\n  AZ-a        AZ-b\n  +-----+     +-----+\n  | EC2 |     | EC2 |    <- Auto Scaling group\n  | app |     | app |       (launch template)\n  +--+--+     +--+--+\n     |           |\n   [EBS]       [EBS]      <- one AZ each, snapshot to S3\n     \\         /\n      [ RDS (Multi-AZ) ]\n\n  role -> IMDS -> temp credentials -> S3 / SQS / Secrets",
    "whyItExists": "Buying and racking servers means weeks of lead time and paying for peak capacity all year. EC2 turns capacity into an API call billed by use, and lets you rebuild servers from code. The alternatives sit on either side: containers and serverless hide the machine to reduce operations, while bare-metal or colocated servers give lower cost at steady scale but much slower change.",
    "whenToUse": "When you need full control of the operating system or hardware: custom or legacy software, lift-and-shift of an existing server, GPU or memory-heavy workloads, long-running processes, or a steady baseline load where Savings Plans make it cheap. It also suits self-hosting something a customer already runs on VMs, where changing the packaging is out of scope.",
    "whenNotToUse": "For short event-driven functions use Lambda; for containerized services ECS or EKS on Fargate removes patching and capacity management; for databases prefer RDS or another managed service rather than running your own on a single instance with no backups. Avoid a lone, hand-configured 'pet' server for anything that matters: if it cannot be rebuilt from code and restored from backup, it is a liability.",
    "commonMistakes": [
      "Leaving test instances, unattached volumes and old snapshots running, then being surprised by the bill; tag everything with an owner and an expiry.",
      "Storing important data on instance store or the root volume with no snapshots, then losing it on stop, termination or host failure.",
      "Depending on a public IP that changes on stop and start, instead of an Elastic IP, load balancer or DNS name.",
      "Opening SSH or RDP to 0.0.0.0/0, or sharing one key pair across a team, instead of SSM Session Manager and per-person IAM access.",
      "Leaving IMDSv1 enabled, so an SSRF bug in the app can hand attackers the instance role's credentials.",
      "Running one instance in one AZ and calling it highly available, or choosing a burstable type for a constantly busy workload.",
      "Hard-coding secrets or configuration in user data or the AMI, which anyone with describe access or the image can read."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Make a table with columns 'reboot', 'stop/start', 'terminate' and rows 'compute billing', 'EBS data', 'instance-store data', 'public IP', 'root volume'. Fill it in from memory, then check it against the AWS documentation."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the runnable lifecycle model with a snapshot method and a restore-to-another-AZ method. Add checks that restoring a snapshot taken before an accidental terminate recovers the data, and that a snapshot older than the last change loses that change."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: bootstrap a small web app with user data (install, start, health endpoint), put two instances in an Auto Scaling group behind a load balancer using a launch template, and require IMDSv2. Capture it as Terraform or CLI so another engineer can rebuild it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose in a sandbox: stop and restart an instance and confirm the IP changes; kill the app process and watch the load balancer health check replace the instance; fill the disk and see the symptoms; run a CPU load test on a t-type instance and observe credit exhaustion; terminate an instance and prove the data on each volume type. Write what each failure looked like in the metrics."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the EC2 runbook for a customer handover: instance inventory and owners, how to patch and replace instances, how to restore from snapshot, the Auto Scaling limits and how to change them, how humans get shell access (SSM), the IMDSv2 and encryption standards, and the cost review checklist (rightsizing, idle resources, savings plans)."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between stopping and terminating an instance?",
        "answer": "Stopping shuts the OS down but keeps the EBS volumes and the instance record, so you can start it again and compute billing pauses, though storage billing continues. Terminating deletes the instance, and the root volume by default, and it cannot be undone. Also note that a stopped instance loses instance-store data and usually gets a new public IP when restarted."
      },
      {
        "question": "How should an application on EC2 access S3 or other AWS services?",
        "answer": "Attach an IAM role through an instance profile and let the SDK pick up the temporary credentials from the metadata service. No keys are stored on disk, credentials rotate automatically, and permissions are scoped to that role. I would also require IMDSv2 to reduce the SSRF risk to those credentials."
      },
      {
        "question": "EBS versus instance store: which would you pick for a database and why?",
        "answer": "EBS, for anything you cannot afford to lose, because it persists independently of the instance and supports snapshots. Instance store is faster and local, but it is wiped when the instance stops or the host fails, so it only suits caches, buffers or data replicated elsewhere. In most cases a managed database such as RDS is preferable to self-managing one on either."
      },
      {
        "question": "How do you make an EC2-based app highly available?",
        "answer": "Run at least two instances in different AZs from a launch template in an Auto Scaling group, behind a load balancer with a real health check, and keep state off the instances (a managed database, S3, or a shared service). Make the bootstrap fully automated so replacements come up unattended, and test by terminating an instance during load."
      },
      {
        "question": "A customer's firewall allowlist stopped working after a maintenance restart. What happened and what do you change?",
        "answer": "The instance probably had an ordinary public IPv4 address, which is released on stop and reassigned on start. The short-term fix is an Elastic IP; the better design is to put the app behind a load balancer or NAT gateway with a stable address, or give the customer a DNS name, so instance replacement never changes what they allow."
      },
      {
        "question": "A t3 instance is slow every afternoon but CPU graphs look low. What do you investigate?",
        "answer": "Check the CPU credit balance and surplus-credit metrics: a burstable instance that exhausts its credits is throttled to its baseline, which can look like an underused CPU on a utilization graph. Also check memory and disk (which need the CloudWatch agent), EBS throughput limits and network limits. The fix is a non-burstable type or a larger size, chosen from a load test."
      },
      {
        "question": "When would you use Spot instances, and what must the design handle?",
        "answer": "For fault-tolerant or flexible work such as batch processing, CI runners, rendering or stateless workers behind a queue. The design must assume AWS can reclaim capacity with a short interruption notice, so work should be checkpointed or retryable, jobs idempotent, and the fleet spread across several instance types and AZs. I would not run a single-instance database on Spot."
      },
      {
        "question": "You inherit a hand-built production EC2 server nobody can reproduce. What is your plan?",
        "answer": "First make it safe: snapshot its volumes, tag it, enable termination protection and basic alarms, and write down what runs on it. Then capture the configuration as code (an AMI build or scripted bootstrap), build a second instance from that, test it behind a load balancer and switch traffic over. Finally rehearse a restore from snapshot so the next failure is routine."
      }
    ],
    "relatedTopics": [
      "security-groups",
      "aws-vpc-and-subnets",
      "aws-iam",
      "cloudwatch",
      "cost-optimization"
    ],
    "keywords": [
      "ec2",
      "instance",
      "ami",
      "ebs",
      "auto scaling",
      "imdsv2",
      "elastic ip"
    ]
  },
  {
    "id": "aws-s3",
    "title": "AWS S3",
    "level": "beginner",
    "description": "Phase 6 (Cloud and infrastructure): storing files as objects in buckets, with safe access, versioning, lifecycle and temporary sharing.",
    "explanation": "**S3** (Simple Storage Service) is **object storage**: you store whole files (**objects**) inside containers (**buckets**) and address each by a **key**, such as `exports/2025/report.pdf`. You talk to it over HTTPS with `PUT`, `GET`, `DELETE` and `LIST`, not by mounting a disk. It is designed for very high durability (AWS states eleven nines) and scales without you managing capacity. It is the default place for uploads, backups, logs, data lakes, static assets and anything services hand to each other.\n\n**The mental model.** A bucket is a flat namespace: its name is globally unique and it lives in one region. There are **no real folders**. The slash in a key is just a character, and the console draws folders by grouping on a **prefix**. Objects are **immutable as a whole**: you replace an object, you cannot edit bytes in the middle. Each object has the data, **metadata** (content type, custom headers) and optional **tags**. Since late 2020, S3 gives **strong read-after-write consistency**: after a successful write or delete, the next read or list reflects it.\n\n**Access control is the part that causes incidents.**\n- **Block Public Access** is a set of switches at account and bucket level that overrides any policy that would make data public. Leave it on unless a bucket is deliberately a public website.\n- **IAM policies** on the caller and a **bucket policy** on the bucket both feed the normal IAM evaluation. Same account: one Allow is enough; cross-account: both sides must allow.\n- **ACLs** are a legacy mechanism; new buckets disable them by default (**Object Ownership: bucket owner enforced**), and you should keep them off.\n- **Encryption**: new objects are encrypted at rest by default with S3-managed keys (SSE-S3). For stricter control use **SSE-KMS**, remembering the caller then also needs KMS permissions. Require HTTPS with a Deny on `aws:SecureTransport=false`.\n\n**Sharing temporarily: presigned URLs.** A **presigned URL** is a normal object URL with a signature and expiry baked into the query string. Whoever holds it can perform exactly that one operation (a GET or a PUT) until it expires, **with the permissions of the identity that signed it**. This lets a browser upload straight to S3 without your server proxying the bytes or the user having an AWS account. Important details: the signature covers the method, the path and the expiry, so changing any of them fails; if the signer used temporary role credentials, the URL stops working when those credentials expire even if you asked for longer; and a leaked URL works for anyone until it expires, so keep expiries short.\n\n**Versioning, lifecycle and cost.** With **versioning** on, overwriting an object keeps the old version and deleting adds a **delete marker** instead of removing data, so you can recover from mistakes (but you pay for every stored version). **Lifecycle rules** automatically transition objects to cheaper **storage classes** (Standard, Infrequent Access, Glacier tiers, Intelligent-Tiering) and expire old data or old versions, and should also **abort incomplete multipart uploads**, which otherwise sit around invisible and billed. Large objects are uploaded in **multipart** pieces, which allows parallelism and retrying one piece. Cost has three parts: storage by class, requests, and data transfer out, so a bucket full of tiny objects or heavy cross-region downloads can cost more than you expect. Check current prices on the AWS pricing page.\n\n**Other features worth knowing.** **Event notifications** (to Lambda, SQS or EventBridge) trigger work when an object lands. **Replication** copies objects to another bucket or region (it needs versioning and is asynchronous). **Object Lock** gives write-once-read-many retention for compliance. **CORS** rules are needed when a browser on another origin calls S3 directly, such as a presigned PUT from your web app.\n\n**What actually goes wrong in production**\n- **A bucket becomes public and customer data leaks.** Usually a bucket policy with `Principal: *` or an old ACL. Do: Block Public Access at the account level, serve public content through CloudFront with origin access control, and alert on public-access findings.\n- **A bulk delete or a bad deploy overwrites data.** Do: enable versioning on important buckets, restrict `s3:DeleteObject` and `s3:DeleteObjectVersion`, consider Object Lock, and rehearse restoring a previous version.\n- **A presigned upload URL is abused or expires mid-upload.** Do: short expiry, sign for a specific key and content-type, enforce size limits with a presigned POST policy, and handle retries by requesting a fresh URL.\n- **The bill grows silently.** Old versions, abandoned multipart uploads, logs and giant prefixes pile up. Do: lifecycle rules for expiry and tiering, storage lens or cost reports, and tags per team.\n- **AccessDenied that nobody can explain.** Often the object is KMS-encrypted and the role lacks `kms:Decrypt`, or the object was written by another account that still owns it, or a Deny condition applies. Do: read CloudTrail and the error, check KMS and ownership before editing the identity policy.\n- **Listing a huge bucket is slow and expensive.** LIST returns pages of keys and is not a database. Do: keep an index in a database, or use S3 Inventory reports for bulk work.\n\n**Trade-offs.** S3 is cheap, durable and almost infinitely scalable, but latency per request is much higher than a local disk, there are no in-place edits or transactions, and listing is limited. It is the right store for blobs and the wrong store for records you query and update. Put the metadata and the S3 key in a database and the bytes in S3.",
    "analogy": "S3 is a huge warehouse of labelled lockers with no hallways: you hand over a whole box with a label (the key) and later ask for it by label. A presigned URL is a paper ticket from the front desk that opens one locker until a printed expiry time.",
    "examples": [
      {
        "title": "A presigned-URL-style signed link with expiry and tamper checks (runnable, offline)",
        "code": "import { createHmac, timingSafeEqual } from \"node:crypto\";\n\nconst SECRET = \"demo-signing-secret\";\n\nfunction sign(method, path, expires) {\n  return createHmac(\"sha256\", SECRET).update([method, path, expires].join(\"|\")).digest(\"hex\");\n}\n\nfunction presign(method, path, ttlSeconds, now) {\n  const expires = now + ttlSeconds;\n  return path + \"?expires=\" + expires + \"&signature=\" + sign(method, path, expires);\n}\n\nfunction verify(method, url, now) {\n  const parsed = new URL(url, \"https://bucket.example\");\n  const expires = Number(parsed.searchParams.get(\"expires\"));\n  const given = Buffer.from(parsed.searchParams.get(\"signature\") ?? \"\", \"hex\");\n  const expected = Buffer.from(sign(method, parsed.pathname, expires), \"hex\");\n  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return \"403 bad signature\";\n  if (now > expires) return \"403 expired\";\n  return \"200 ok\";\n}\n\nconst now = 1_000_000;\nconst url = presign(\"GET\", \"/exports/report.pdf\", 3600, now);\nconsole.log(url);\nconsole.log(\"fresh      :\", verify(\"GET\", url, now + 10));\nconsole.log(\"expired    :\", verify(\"GET\", url, now + 3601));\nconsole.log(\"wrong verb :\", verify(\"PUT\", url, now + 10));\nconsole.log(\"other key  :\", verify(\"GET\", url.replace(\"report\", \"payroll\"), now + 10));\nconsole.log(\"longer ttl :\", verify(\"GET\", url.replace(\"expires=\" + (now + 3600), \"expires=\" + (now + 99999)), now + 5000));",
        "explanation": "A model of the idea, not the real AWS Signature Version 4 algorithm: the link carries its own expiry and a keyed signature over the method, path and expiry, so changing any of them is rejected, and the server needs no per-link state. Real S3 also checks that the signing identity still has permission when the URL is used.",
        "walkthrough": [
          {
            "code": "createHmac(\"sha256\", SECRET).update([method, path, expires].join(\"|\")).digest(\"hex\")",
            "explanation": "The signature is a keyed hash of exactly what the link grants: verb, object path and expiry time."
          },
          {
            "code": "return path + \"?expires=\" + expires + \"&signature=\" + sign(...)",
            "explanation": "The link carries the expiry and the signature in the query string. Nothing is stored on the server."
          },
          {
            "code": "if (given.length !== expected.length || !timingSafeEqual(given, expected))",
            "explanation": "Verification recomputes the signature from the request and compares in constant time. A tampered path, verb or expiry produces a different hash."
          },
          {
            "code": "if (now > expires) return \"403 expired\";",
            "explanation": "Only after the signature is valid do we trust the expiry value and check it against the clock."
          },
          {
            "code": "verify(\"GET\", url.replace(\"report\", \"payroll\"), now + 10)",
            "explanation": "Trying to reuse the signature for another object fails, which is why one presigned URL is for one object and one operation."
          }
        ]
      },
      {
        "title": "Create a locked-down bucket, enable versioning, expire old data, share a file (shell, not run)",
        "language": "bash",
        "code": "aws s3api create-bucket --bucket customer-reports-example \\\n  --region eu-west-1 \\\n  --create-bucket-configuration LocationConstraint=eu-west-1\n\naws s3api put-public-access-block --bucket customer-reports-example \\\n  --public-access-block-configuration \\\n  BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true\n\naws s3api put-bucket-versioning --bucket customer-reports-example \\\n  --versioning-configuration Status=Enabled\n\naws s3api put-bucket-lifecycle-configuration --bucket customer-reports-example \\\n  --lifecycle-configuration file://lifecycle.json\n\naws s3 cp report.pdf s3://customer-reports-example/exports/report.pdf\naws s3 presign s3://customer-reports-example/exports/report.pdf --expires-in 900",
        "explanation": "Not run (needs an account; bucket names are global so choose your own). Outside us-east-1 the create-bucket call needs the LocationConstraint. The lifecycle.json it refers to is shown in the next example."
      },
      {
        "title": "Lifecycle rule file: tier, expire old versions, abort stale uploads (JSON, not run)",
        "language": "json",
        "code": "{\n  \"Rules\": [\n    {\n      \"ID\": \"exports-tiering-and-cleanup\",\n      \"Status\": \"Enabled\",\n      \"Filter\": { \"Prefix\": \"exports/\" },\n      \"Transitions\": [{ \"Days\": 30, \"StorageClass\": \"STANDARD_IA\" }],\n      \"Expiration\": { \"Days\": 365 },\n      \"NoncurrentVersionExpiration\": { \"NoncurrentDays\": 30 },\n      \"AbortIncompleteMultipartUpload\": { \"DaysAfterInitiation\": 7 }\n    }\n  ]\n}",
        "explanation": "Not run. Objects under exports/ move to Infrequent Access after 30 days and expire after a year, old versions are removed 30 days after being replaced, and abandoned multipart uploads are cleaned up after a week. Choose the numbers from your retention and recovery needs, since infrequent-access classes have minimum storage durations and retrieval charges that you should check against current documentation."
      }
    ],
    "howItWorks": "**Requests.** Each operation is an HTTPS request to `bucket.s3.region.amazonaws.com/key`, signed with SigV4 (via headers or, for presigned URLs, query parameters). S3 authenticates the signer, evaluates IAM policies, the bucket policy, Block Public Access and any KMS permission, then performs the operation. Writes are stored redundantly across multiple devices and facilities within the region before the success response, which is where the durability comes from.\n\n**Versioning mechanics.** With versioning enabled each PUT creates a new **version id** and the old versions become **noncurrent**. A plain DELETE writes a **delete marker** that hides the object, and a GET of the key returns 404 until the marker is removed; deleting a specific version id removes data permanently. Recovery from an accidental delete is therefore just deleting the delete marker, and from an overwrite, copying an older version back.\n\n**Multipart upload.** Large files are split into parts uploaded independently (and in parallel), then completed with one call that stitches them together. A failed part is retried alone. Parts of an upload that is never completed or aborted continue to cost storage, which is why the lifecycle abort rule matters.",
    "diagram": "  client / app\n      |  signed HTTPS request (PUT / GET / LIST)\n      v\n  +-----------------------------------+\n  |  S3 front end                     |\n  |  1. authenticate (SigV4)          |\n  |  2. IAM + bucket policy + BPA     |\n  |  3. KMS permission (if SSE-KMS)   |\n  +----------------+------------------+\n                   |\n                   v\n  +-----------------------------------+\n  | bucket (region)                   |\n  |  key: exports/a.pdf  v3 (current) |\n  |       exports/a.pdf  v2 (old)     |\n  |       exports/a.pdf  v1 (old)     |\n  +-----------------------------------+\n        |                      |\n   lifecycle rules       event notification\n   (tier / expire)       (Lambda / SQS)",
    "whyItExists": "Local disks and file servers are fragile, limited in size and awkward to share between services. S3 offers cheap, durable, effectively unlimited storage behind a simple HTTP API, so applications stay stateless and data can outlive any server. The alternatives are block storage (EBS) for one machine's disk, a shared file system (EFS) when many servers need POSIX semantics, and a database for records you query and update.",
    "whenToUse": "User uploads and downloads, backups and exports, static assets behind a CDN, log and data-lake storage, artifacts from pipelines, and as the handoff point between systems (one writes a file, an event triggers the next step). With presigned URLs it is also the clean way to let browsers or customers upload and download large files without routing bytes through your servers.",
    "whenNotToUse": "Not a database: no queries, transactions or partial updates. Not a low-latency mounted filesystem for many small random writes, and listing a huge bucket is not a substitute for an index. Use RDS or DynamoDB for records, EBS or EFS for file-system workloads, and keep S3 for whole objects. Do not make a bucket public to share one file when a presigned URL or CloudFront would do.",
    "commonMistakes": [
      "Making a bucket or object public by accident (a `Principal: *` policy, a legacy ACL) and leaking customer data; keep Block Public Access on at the account level.",
      "Giving applications `s3:*` on `*` instead of the specific actions on `bucket/prefix/*`, and forgetting that listing needs the bucket ARN while object actions need the `/*` ARN.",
      "Treating prefixes as real folders, for example expecting to rename or atomically move a 'directory'.",
      "Not enabling versioning or backups on irreplaceable data, so one bad script or a delete is permanent.",
      "Never adding lifecycle rules, and never cleaning up old versions or incomplete multipart uploads, so the bill grows quietly.",
      "Issuing presigned URLs with very long expiries, or from short-lived role credentials and then wondering why they fail early.",
      "Uploading through your own server instead of presigned or multipart uploads, which wastes bandwidth and hits timeouts on big files."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain in your own words why S3 has no folders, what a prefix is, and why 'rename a folder' is really a copy-and-delete of every object under the prefix. Classify five workloads as 'good for S3' or 'needs something else'."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a small in-memory model of a versioned bucket in the language of your choice with put, delete (delete marker), get, list_versions and restore. Add tests showing recovery after an overwrite and after a delete."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a web page where a user uploads a PDF directly to S3 through a presigned PUT or POST from a tiny backend endpoint, which stores the key in a database. Include CORS configuration, a size limit, a content-type restriction and a presigned GET for download."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose in a sandbox: try to read an object with an expired presigned URL; sign with temporary credentials and observe the early expiry; delete an object in a versioned bucket and recover it; start a multipart upload and never complete it, then find it; add a Deny policy and see it override an Allow. Record the error codes and what fixed each."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the S3 decision record and runbook for a customer: bucket layout and naming, Block Public Access and encryption standards, who gets which role, versioning and retention, lifecycle policy with cost reasoning, how to restore a deleted or overwritten object, and how to investigate a suspected data exposure with CloudTrail data events and access logs."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Are S3 folders real?",
        "answer": "No. S3 is a flat key-value store, and a key like 'a/b/c.txt' is just a string. The console and the list API group keys by prefix and delimiter so it looks like folders. Practical consequences: you cannot rename a folder atomically, and an empty 'folder' only exists if someone created a zero-byte marker object."
      },
      {
        "question": "How do you let a user upload a large file from a browser without exposing credentials?",
        "answer": "Have your backend authenticate the user, then return a short-lived presigned PUT URL (or a presigned POST with a size and content-type policy) for a specific key. The browser uploads directly to S3, using multipart for big files, and S3 or your backend records completion. This keeps credentials private and avoids proxying bytes through your servers."
      },
      {
        "question": "What does a presigned URL actually grant, and what are the risks?",
        "answer": "It grants one operation on one object until the expiry, using the permissions of the identity that signed it. The risks are that anyone who obtains the URL can use it, it cannot easily be revoked before expiry (other than by changing the signer's permissions or the object), and it dies early if signed with temporary credentials. So use short expiries and sign for specific keys."
      },
      {
        "question": "A customer says files in a bucket were deleted. How do you recover and prevent a repeat?",
        "answer": "If versioning was on, list versions and delete the delete markers or copy back previous versions; check CloudTrail data events for who deleted them. If versioning was off, check replication, backups or snapshots, which is often too late. To prevent a repeat, enable versioning, restrict delete permissions, consider MFA delete or Object Lock for critical data, and add lifecycle rules for old versions so cost stays controlled."
      },
      {
        "question": "How would you reduce S3 cost for a bucket that has grown to many terabytes?",
        "answer": "First find where the bytes are: storage metrics, S3 Storage Lens or Inventory by prefix, class and version. Then add lifecycle rules to transition cold data to cheaper classes and expire what is not needed, delete noncurrent versions and abort incomplete multipart uploads, and consider Intelligent-Tiering when access patterns are unknown. Also check request and transfer costs, since the big line is not always storage."
      },
      {
        "question": "Why would a role with s3:GetObject still get AccessDenied?",
        "answer": "Common causes: the Resource ARN lacks the '/*' object suffix, a bucket policy or SCP has an explicit Deny, the object is encrypted with a KMS key the role cannot use, the bucket is in another account without a matching bucket policy, or the object is owned by a different account. CloudTrail and the full error text usually point to which of these it is."
      },
      {
        "question": "S3 versus EBS versus EFS: how do you choose?",
        "answer": "S3 for whole objects accessed over HTTP by many clients: cheap and durable but with higher latency and no in-place edits. EBS for one instance's block device, such as a database disk, in a single AZ. EFS when several instances need a shared POSIX file system. Often the answer is a combination: bytes in S3, state in a database, local scratch on EBS."
      },
      {
        "question": "How do you secure a bucket that holds customer data?",
        "answer": "Block Public Access on at the account and bucket level, ACLs disabled, a bucket policy that requires TLS and limits principals (for example to the organization), least-privilege roles, default encryption with SSE-KMS where key control matters, versioning plus restricted deletes, and CloudTrail data events or access logs for auditing. I would add Access Analyzer or Macie-style checks to catch drift."
      }
    ],
    "relatedTopics": [
      "aws-iam",
      "cost-optimization",
      "aws-lambda",
      "sqs-and-sns"
    ],
    "keywords": [
      "s3",
      "bucket",
      "object storage",
      "presigned url",
      "versioning",
      "lifecycle",
      "block public access"
    ]
  },
  {
    "id": "aws-rds",
    "title": "AWS RDS",
    "level": "intermediate",
    "description": "Phase 6 (Cloud and infrastructure): running managed relational databases such as PostgreSQL or MySQL on AWS, including backups, failover and what you still own.",
    "explanation": "**RDS** (Relational Database Service) runs a relational database engine (PostgreSQL, MySQL, MariaDB, Oracle, SQL Server, Db2) for you on a managed instance. AWS handles provisioning, OS and engine patching windows, automated backups, storage management and failover. You still own the **schema, queries, indexes, connection handling, capacity choices and your recovery plan**. 'Managed' reduces toil; it does not remove responsibility. Aurora is a related AWS-built engine family with a different storage layer; this topic is about standard RDS instances.\n\n**Core concepts.**\n- **DB instance**: the compute (an instance class such as `db.m6g.large`, with CPU and memory) plus attached storage. You do not get a shell on the host or superuser access to the OS.\n- **Parameter group**: the engine configuration (for example connection limits and logging). Some changes need a reboot.\n- **Subnet group**: which private subnets, in at least two AZs, the database may live in.\n- **Security group**: the firewall. Allow the database port only from the application's security group, never from the internet.\n- **Endpoint**: a DNS name your app connects to. It is a name, not an IP, and that matters at failover.\n\n**High availability versus scaling reads: two different features people mix up.** **Multi-AZ** keeps a **synchronous standby** in another AZ. If the primary or its AZ fails, or during some maintenance, RDS **fails over** by moving the endpoint's DNS to the standby, which typically takes on the order of a minute or two. In the classic Multi-AZ instance setup the standby cannot serve traffic; it is only for availability. A **read replica** is a separate instance fed by **asynchronous** replication, used to serve read-only queries and offload reporting. Because replication is asynchronous, a replica can lag, so reading your own write from a replica may show old data. Replicas can be promoted, but that is a different operation from automatic Multi-AZ failover.\n\n**Backups: automated, point-in-time, manual.**\n- **Automated backups** are daily snapshots plus continuously uploaded **transaction logs**, kept for a **retention period** you set (up to 35 days; setting 0 turns them off). Together they allow **point-in-time restore** (PITR) to any second within the window, to a point commonly a few minutes behind the present.\n- **A restore always creates a new instance** with a new endpoint. It never rolls back the existing one. You then repoint the app or copy the data you need.\n- **Manual snapshots** are kept until you delete them, survive instance deletion, and can be copied across regions or accounts. Automated backups, by default, are deleted when you delete the instance unless you retain them, so take a **final snapshot** before deleting.\n- **A backup you have never restored is a hypothesis.** Test restores on a schedule and time them: your real **RTO** (recovery time objective, how long you are down) is the restore time plus repointing and verification; your **RPO** (recovery point objective, how much data you can lose) is the gap between the last restorable point and the failure.\n\n**Security.** Place the instance in **private subnets** with public accessibility off. Enable **storage encryption** at creation (you cannot simply toggle it on an existing unencrypted instance; you restore an encrypted copy of a snapshot instead). Keep the master password out of code: RDS can manage it in **Secrets Manager** with rotation, or your app can fetch a secret at startup. Use TLS for connections, and consider IAM database authentication for short-lived tokens. Create a limited application user rather than using the master user everywhere.\n\n**Connections are a hidden limit.** The maximum number of connections depends on the engine and instance memory. Autoscaling app instances or many short-lived Lambda invocations can open far more connections than the database can handle, which fails long before CPU does. Use a **connection pool** in the app, and **RDS Proxy** or PgBouncer-style pooling when you have many clients. Always set timeouts and a pool maximum.\n\n**What actually goes wrong in production**\n- **Failover looks like an outage to the app.** The endpoint's DNS flips and existing connections break. Do: retry with backoff and jitter, make writes idempotent, keep DNS caching short in the client, and rehearse a failover (the console and CLI allow a reboot with failover) in a test environment.\n- **Connection exhaustion.** Deploys or traffic spikes open too many connections. Do: cap pool sizes, use RDS Proxy, alarm on `DatabaseConnections`, and fix leaked connections in code.\n- **Storage fills up or IOPS run out.** Latency climbs, then writes fail. Do: enable storage autoscaling, alarm on free storage and read/write latency, and watch burst balance on burstable storage and instance classes.\n- **A bad migration or accidental delete.** Do: use PITR to a new instance, extract the rows, then fix forward; protect with deletion protection, review migrations, and test them on a restored copy first.\n- **Replica lag shows stale data.** Do: send reads that need freshness to the primary, monitor `ReplicaLag`, and design screens to tolerate lag.\n- **A forced engine or maintenance change causes surprise downtime.** Do: set the maintenance window deliberately, test major version upgrades on a restored copy, and track engine end-of-support dates.\n\n**Trade-offs.** RDS costs more than a self-managed database on a bare instance and limits you (no OS access, restricted superuser, a set of supported extensions), but removes a large amount of risky operational work. Multi-AZ roughly doubles database compute cost for availability, so use it for production, not every scratch environment. Choose Aurora, DynamoDB or a self-managed engine when you need what RDS cannot provide.",
    "analogy": "RDS is a database with a maintenance crew and a night security guard: they patch it, copy it every night and swap in a spare if it breaks. They do not know whether your tables make sense, and a backup nobody has ever tried to restore is just a locked box with an unknown key.",
    "examples": [
      {
        "title": "Point-in-time restore reasoning: snapshots, logs, RPO and a retention check (runnable, offline model)",
        "language": "python",
        "code": "from datetime import datetime, timedelta\n\nNOW = datetime(2025, 3, 10, 12, 0)\nRETENTION_DAYS = 7\nLOG_UPLOAD_LAG = timedelta(minutes=5)\nSNAPSHOT_HOUR = 2\n\ndef latest_restorable(now):\n    return now - LOG_UPLOAD_LAG\n\ndef snapshot_before(target):\n    snap = target.replace(hour=SNAPSHOT_HOUR, minute=0, second=0, microsecond=0)\n    return snap if snap <= target else snap - timedelta(days=1)\n\ndef plan_restore(target, now):\n    earliest = now - timedelta(days=RETENTION_DAYS)\n    if target < earliest:\n        raise ValueError(\"target \" + str(target) + \" is before retention window \" + str(earliest))\n    if target > latest_restorable(now):\n        raise ValueError(\"target is newer than latest restorable time \" + str(latest_restorable(now)))\n    snap = snapshot_before(target)\n    return {\"restore_snapshot\": snap, \"replay_logs_until\": target, \"replay_span\": target - snap}\n\nbad_delete = datetime(2025, 3, 10, 11, 30)\nprint(\"run DELETE at   :\", bad_delete)\nprint(\"restore to      :\", bad_delete - timedelta(seconds=1))\nprint(plan_restore(bad_delete - timedelta(seconds=1), NOW))\nprint(\"RPO if primary dies now:\", NOW - latest_restorable(NOW))\n\nfor label, target in [(\"too old\", NOW - timedelta(days=9)), (\"too new\", NOW - timedelta(minutes=1))]:\n    try:\n        plan_restore(target, NOW)\n    except ValueError as error:\n        print(label, \"->\", error)",
        "explanation": "A model of the documented behaviour (daily snapshot plus continuous log upload, retention window, restore creates a new instance), not an AWS API. It shows the logic you must be able to explain: pick the snapshot before the target, replay logs up to a second before the bad statement, and refuse targets outside the retention window or newer than the last uploaded log. Real timings and the exact restorable time come from the console or describe-db-instances.",
        "walkthrough": [
          {
            "code": "LOG_UPLOAD_LAG = timedelta(minutes=5)",
            "explanation": "Transaction logs are uploaded continuously with a small delay, so the newest restorable point trails real time. That gap is your realistic RPO for a PITR restore."
          },
          {
            "code": "def snapshot_before(target): ...",
            "explanation": "A restore starts from the most recent daily snapshot taken before the target moment."
          },
          {
            "code": "if target < earliest: raise ValueError(...)",
            "explanation": "Backups expire. Asking for a moment older than the retention period cannot be satisfied."
          },
          {
            "code": "if target > latest_restorable(now): raise ValueError(...)",
            "explanation": "You also cannot restore to a time the logs have not reached yet."
          },
          {
            "code": "return {\"restore_snapshot\": snap, \"replay_logs_until\": target, ...}",
            "explanation": "The plan is snapshot plus log replay. The longer the replay span, the longer the restore usually takes, which feeds your RTO."
          }
        ]
      },
      {
        "title": "Create a production-style Postgres and restore to a point in time (shell, not run)",
        "language": "bash",
        "code": "aws rds create-db-instance \\\n  --db-instance-identifier customer-db \\\n  --engine postgres \\\n  --db-instance-class db.t4g.medium \\\n  --allocated-storage 50 \\\n  --storage-encrypted \\\n  --master-username dbadmin \\\n  --manage-master-user-password \\\n  --db-subnet-group-name private-db-subnets \\\n  --vpc-security-group-ids sg-0123456789abcdef0 \\\n  --no-publicly-accessible \\\n  --multi-az \\\n  --backup-retention-period 7 \\\n  --deletion-protection\n\naws rds restore-db-instance-to-point-in-time \\\n  --source-db-instance-identifier customer-db \\\n  --target-db-instance-identifier customer-db-restore \\\n  --restore-time 2025-03-10T11:29:59Z\n\naws rds reboot-db-instance --db-instance-identifier customer-db --force-failover",
        "explanation": "Not run: it needs an AWS account, and the names, IDs and instance class are placeholders you should choose from your own sizing. --manage-master-user-password lets RDS keep the password in Secrets Manager. The restore creates a new instance named customer-db-restore, and the last command forces a failover on a Multi-AZ instance, which is only for a rehearsal in a test environment."
      },
      {
        "title": "Failure case: surviving a failover with backoff, jitter and idempotent writes (runnable, offline simulation)",
        "code": "const FAILOVER_STARTS = 10;\nconst FAILOVER_ENDS = 75;\nconst applied = new Set();\n\nfunction dbInsert(requestId, time) {\n  if (time >= FAILOVER_STARTS && time < FAILOVER_ENDS) throw new Error(\"connection reset\");\n  applied.add(requestId);\n}\n\nfunction withRetry(operation, startTime, maxAttempts, seed) {\n  let time = startTime;\n  let state = seed;\n  const random = () => (state = (state * 1664525 + 1013904223) % 4294967296) / 4294967296;\n  for (let attempt = 1; attempt <= maxAttempts; attempt++) {\n    try {\n      operation(time);\n      return \"ok on attempt \" + attempt + \" at t=\" + Math.round(time) + \"s\";\n    } catch (error) {\n      const ceiling = Math.min(30, 2 ** attempt);\n      const wait = random() * ceiling;\n      console.log(\"  t=\" + Math.round(time) + \"s attempt \" + attempt + \" failed, waiting \" + wait.toFixed(1) + \"s\");\n      time += wait;\n    }\n  }\n  return \"gave up after \" + maxAttempts + \" attempts\";\n}\n\nconsole.log(\"order A1:\", withRetry((t) => dbInsert(\"A1\", t), 12, 12, 42));\nconsole.log(\"order A1 retried by a duplicate message:\", withRetry((t) => dbInsert(\"A1\", t), 90, 3, 7));\nconsole.log(\"rows stored:\", [...applied]);\nconsole.log(\"tiny budget:\", withRetry((t) => dbInsert(\"B2\", t), 12, 3, 1));",
        "explanation": "A simulation with a fake clock, not a real database. During the failover window every call fails; capped exponential backoff with random jitter spreads clients out so they do not stampede the new primary, and the idempotency key (the request id) means a retry or duplicate delivery stores the row only once. The last line shows the failure case: too small a retry budget gives up, so the budget must exceed the expected failover time."
      }
    ],
    "howItWorks": "**Storage and replication.** The engine runs on an EC2-based instance with EBS storage that RDS manages. In a Multi-AZ deployment, every committed write is replicated synchronously to a standby in another AZ before it is acknowledged, which is why you lose no committed data on failover, at the cost of slightly higher write latency. Read replicas receive the engine's log stream asynchronously, so they trail the primary.\n\n**Failover.** RDS detects a failure (instance, storage, network or AZ), promotes the standby and updates the **endpoint DNS name** to point at it. Clients that cached the old address or kept a broken connection must reconnect, which is why retry logic and short DNS caching in your driver matter. After failover RDS builds a new standby in the background.\n\n**Backups.** Automated backups use storage-level snapshots plus archived transaction logs in S3-backed storage. PITR picks the snapshot before the target time, creates new storage from it and replays logs to the requested second. Because the result is a fresh instance, restoring is safe to rehearse without touching production, but you must copy security groups, parameter settings and users' access paths to make it usable.",
    "diagram": "   app (private subnet)\n     |  connects to endpoint (DNS name)\n     v\n  +-------------+   sync replication   +-------------+\n  |  primary    | -------------------> |  standby    |\n  |  (AZ-a)     |                      |  (AZ-b)     |\n  +------+------+                      +-------------+\n         |  async                       on failure: DNS\n         |  replication                 flips to standby\n         v\n  +-------------+\n  | read replica|  (reads, may lag)\n  +-------------+\n\n  daily snapshot + transaction logs --> S3-backed backup store\n  restore (PITR) --> NEW instance, new endpoint",
    "whyItExists": "Running a relational database well means patching, backups, failover, monitoring and storage growth, all of which are easy to get subtly wrong and painful to discover during an outage. RDS packages those operational practices behind an API so a small team can run a production database. The trade is less control compared with self-managing on EC2, while Aurora and DynamoDB offer other trade-offs in scale, cost and data model.",
    "whenToUse": "For structured data with relationships, transactions and SQL, when you want a managed service and your engine and extensions are supported: most business applications, customer-facing APIs and systems of record. Use Multi-AZ, backups and private networking by default in production, and read replicas when reporting or read-heavy traffic would otherwise slow the primary.",
    "whenNotToUse": "When you need OS-level access, an unsupported extension or engine feature, or a custom storage setup, run the database yourself on EC2 and accept the operations work. For simple key-value access at very large scale, DynamoDB fits better; for an analytics warehouse use Redshift or Athena rather than a transactional instance. For tiny throwaway environments, a single-AZ instance or a container is cheaper than a full production setup.",
    "commonMistakes": [
      "Making the instance publicly accessible, or opening its security group to 0.0.0.0/0, instead of allowing only the app's security group in a private subnet.",
      "Running production without Multi-AZ or with backup retention set to 0, and never doing a test restore until the day it is needed.",
      "Assuming Multi-AZ is a read replica (the standby takes no reads in the classic setup) or that a read replica gives automatic failover.",
      "Hard-coding the master password, or using the master user for the application, instead of Secrets Manager and a limited app user.",
      "Letting every app instance or Lambda open its own connections with no pool or proxy, then hitting the connection limit during a traffic spike.",
      "Deleting an instance without a final snapshot, or assuming automated backups survive the deletion of the instance.",
      "Choosing storage encryption after the fact: it must be set at creation, so retrofitting means a snapshot copy and a migration."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw a diagram showing a primary, a Multi-AZ standby and one read replica, labelling which replication is synchronous and which is asynchronous. Then write a two-column table: what AWS manages for you versus what you still own (schema, indexes, connections, restore testing)."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the runnable restore model so it takes a list of manual snapshots as well, picks the better starting point, and reports an estimated replay span. Add tests for a target exactly at the retention boundary and for a target one second after a snapshot."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: put a small API (container or Lambda) in front of a Postgres RDS instance in private subnets, with credentials from Secrets Manager, a connection pool or RDS Proxy, and security groups that allow only the API. Add a health endpoint that reports pool usage and run a migration through a pipeline."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose in a test account: force a Multi-AZ failover during a load test and measure the error window; exhaust connections with a runaway script; fill the disk; run a destructive UPDATE and recover with PITR to a new instance, then extract the rows and apply them. Record RTO and RPO you actually observed and what in the app broke."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the database runbook and decision record for a customer: engine and version choice, instance sizing rationale, Multi-AZ and replica policy, backup retention and test-restore schedule with measured RTO and RPO, the failover and incident procedure, credentials and rotation, maintenance windows and upgrade plan, monitoring alarms, and cost review."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Multi-AZ versus read replica: what is the difference?",
        "answer": "Multi-AZ is for availability: a synchronous standby in another AZ that RDS promotes automatically on failure, and in the classic setup it serves no reads. A read replica is for scaling reads: asynchronous, can lag, serves read-only queries, and promoting it is a manual decision. You can use both together."
      },
      {
        "question": "Why should an RDS instance be in a private subnet?",
        "answer": "A private subnet has no route from the internet, so the database cannot be reached directly. Combined with a security group that allows only the application's security group on the database port, the attack surface shrinks to the app tier. Humans reach it through a bastion alternative like SSM port forwarding, not by exposing the database."
      },
      {
        "question": "How does point-in-time restore work, and what does it not do?",
        "answer": "RDS keeps daily snapshots and continuously uploaded transaction logs for the retention period. A PITR restore builds a new instance from the snapshot before the target time and replays logs up to it. It does not roll back the existing instance and it cannot reach before the retention window or after the latest uploaded log, so you restore, verify, and then repoint or copy data back."
      },
      {
        "question": "A deploy ran a bad UPDATE on production at 11:30. What do you do?",
        "answer": "Stop further damage first, for example by pausing the job or switching the app to read-only. Note the exact time, restore to a new instance just before it with PITR, verify the data there, then either repoint the app to the restored instance (accepting loss of writes since) or extract the affected rows and apply them to production. Afterwards add a safeguard such as migration review and test restores."
      },
      {
        "question": "Your Lambda functions cause 'too many connections' errors during a spike. How do you fix it?",
        "answer": "Each concurrent invocation can open its own connection, and the database has a fixed connection ceiling. Put RDS Proxy (or a pooler) between them so connections are shared, reuse the connection across invocations, cap function concurrency, and keep queries short. Scaling up the instance only raises the ceiling, it does not fix the pattern."
      },
      {
        "question": "How would you test that your backups actually work?",
        "answer": "On a schedule, restore the latest snapshot and a PITR target into a separate instance, run integrity and application smoke checks, and time the whole thing. Record the observed RTO and RPO, and compare them with what the customer was promised. I would also test copying a snapshot to another region or account if disaster recovery requires it."
      },
      {
        "question": "What happens to your application during a Multi-AZ failover and how should it behave?",
        "answer": "Existing connections drop and the endpoint's DNS record moves to the new primary, so for roughly a minute or two requests fail. The app should treat connection errors as retryable, reconnect with exponential backoff and jitter, make writes idempotent so a retried request does not duplicate data, and not cache the resolved IP indefinitely. I would rehearse it before launch."
      },
      {
        "question": "When would you choose RDS over running Postgres on EC2, and over DynamoDB?",
        "answer": "RDS over EC2 when the team should not own patching, backups and failover and the supported engine features are enough; EC2 only for unsupported extensions, OS access or unusual tuning. RDS over DynamoDB when you need relational queries, joins and transactions across entities; DynamoDB when access patterns are known, simple key-based and need massive scale with little operational overhead."
      }
    ],
    "relatedTopics": [
      "aws-vpc-and-subnets",
      "secrets-manager",
      "security-groups",
      "postgresql-architecture",
      "cloudwatch"
    ],
    "keywords": [
      "rds",
      "postgres",
      "multi-az",
      "read replica",
      "backup",
      "point-in-time restore",
      "failover"
    ]
  },
  {
    "id": "aws-vpc-and-subnets",
    "title": "AWS VPC and subnets",
    "level": "intermediate",
    "description": "Phase 6 (Cloud and infrastructure): your private network in AWS, how CIDR ranges, subnets and route tables decide who can talk to whom, and what to check when traffic does not flow.",
    "explanation": "A **VPC** (Virtual Private Cloud) is your own logically isolated network inside an AWS region. You choose its IP range as a **CIDR block**, written like `10.0.0.0/16`: the number after the slash says how many leading bits are fixed, so `/16` leaves 16 bits free (65,536 addresses) and `/24` leaves 8 (256 addresses). A smaller number after the slash means a bigger network. As a customer-facing engineer you will draw this on a whiteboard in the first week of almost every AWS engagement.\n\nYou carve the VPC into **subnets**. A subnet is a slice of the VPC range that lives in exactly **one availability zone** (AZ, an isolated data center within the region). To survive an AZ outage you create the same kind of subnet in at least two AZs. AWS reserves five addresses in every subnet (the first four and the last one), so a `/24` gives 251 usable addresses, and very small subnets get tiny very quickly.\n\nWhat makes a subnet \"public\" or \"private\" is not a setting called public. It is purely **its route table**:\n- **Route table**: a list of `destination CIDR -> target` rules. Every subnet is associated with exactly one. Every table has an implicit **local** route for the VPC range that you cannot remove, so anything inside the VPC can reach anything else inside the VPC at the network layer (security groups and NACLs still apply).\n- **Public subnet**: its table has `0.0.0.0/0 -> internet gateway (IGW)`. A resource there is reachable from the internet only if it also has a public IPv4 address (or Elastic IP) and its security group allows it.\n- **Private subnet**: no route to an IGW. Resources have only private addresses.\n- **NAT gateway**: sits in a *public* subnet; private subnets point `0.0.0.0/0 -> NAT`. It lets private resources start outbound connections (package updates, third-party APIs) while nothing outside can start a connection in.\n\nWhen several routes match a destination, the route with the **longest prefix** (most specific) wins. `10.0.0.0/16 -> local` beats `0.0.0.0/0 -> nat` for an internal address. This single rule explains most routing puzzles, including why peering or VPN routes can accidentally hijack traffic if their ranges overlap yours.\n\nWays to reach other things from a private subnet without the public internet:\n- **VPC endpoints**: a *gateway endpoint* (S3 and DynamoDB) adds a route; an *interface endpoint* (PrivateLink) puts a network interface with a private IP in your subnet for services such as ECR, CloudWatch Logs or Secrets Manager. They keep traffic on the AWS network and can remove the need for a NAT for those services.\n- **VPC peering**: connects two VPCs. It is **not transitive** (A-B and B-C does not give A-C) and the ranges must not overlap.\n- **Transit Gateway**: a hub that connects many VPCs and on-premises networks when peering becomes a mesh.\n- **VPN / Direct Connect**: the usual ways to join the customer's data center.\n\n**Plan the CIDR before you build; you cannot resize it casually.** The decision that hurts most later is overlap: if your VPC is `10.0.0.0/16` and the customer's office or another VPC uses the same range, you cannot peer or VPN them without painful NAT workarounds. In a customer engagement, ask for their IP allocation plan first. Leave room: a `/16` per VPC cut into `/20` or `/24` subnets, with spare ranges unallocated. Many teams also keep a tier layout: public (load balancers, NAT), private app, private data.\n\n**What actually goes wrong in production**\n- **Private instance cannot reach the internet.** Almost always the route is missing or points at a deleted NAT (shows as `blackhole`), or the NAT sits in a private subnet. Check the subnet's route table first, then that the NAT is in a public subnet whose table has the IGW route.\n- **Out of IP addresses.** Container and Lambda workloads can consume many addresses (some modes give each task its own network interface). A tight `/27` fills up and new tasks fail to start. Size subnets for peak scale plus deployments, and monitor available IPs.\n- **Overlapping CIDRs.** Discovered when the customer asks for a VPN or peering. Prevention is the only cheap fix: agree ranges up front and record them in a shared document.\n- **Single NAT gateway in one AZ.** It is a zonal resource: if that AZ fails, every private subnet losing its route breaks outbound calls. Commonly you run one per AZ for production and accept one shared NAT for dev, knowing the trade-off. Also note cross-AZ traffic through a shared NAT is billed; check current AWS pricing rather than guessing.\n- **Accidentally public database.** Someone puts a database in a public subnet with a public IP and a permissive security group. Keep data stores in private subnets with no IGW route, so one mistake in a security group is not enough to expose them.",
    "analogy": "A VPC is a gated office park: the CIDR is the park's address range, each subnet is a building in one town (AZ), and the route table is the signpost at each building's door that decides whether the street, the guard booth (NAT) or only the inside corridors are reachable.",
    "examples": [
      {
        "title": "CIDR subnet calculator (runnable, offline)",
        "code": "function toInt(ip) {\n  const parts = ip.split(\".\").map(Number);\n  if (parts.length !== 4 || parts.some((p) => !Number.isInteger(p) || p < 0 || p > 255)) {\n    throw new Error(\"Bad IPv4 address: \" + ip);\n  }\n  return parts.reduce((acc, p) => acc * 256 + p, 0);\n}\nfunction toIp(n) {\n  return [24, 16, 8, 0].map((shift) => Math.floor(n / 2 ** shift) % 256).join(\".\");\n}\nfunction parseCidr(cidr) {\n  const [ip, bitsText] = cidr.split(\"/\");\n  const bits = Number(bitsText);\n  if (!Number.isInteger(bits) || bits < 0 || bits > 32) throw new Error(\"Bad prefix: \" + cidr);\n  const size = 2 ** (32 - bits);\n  const start = Math.floor(toInt(ip) / size) * size;\n  return { start, size, bits };\n}\nfunction describe(cidr) {\n  const { start, size, bits } = parseCidr(cidr);\n  return { cidr: toIp(start) + \"/\" + bits, first: toIp(start), last: toIp(start + size - 1), total: size, usable: size - 5 };\n}\nfunction split(vpcCidr, newBits, count) {\n  const { start, bits } = parseCidr(vpcCidr);\n  const size = 2 ** (32 - newBits);\n  if (newBits <= bits || count * size > parseCidr(vpcCidr).size) throw new Error(\"Does not fit\");\n  return Array.from({ length: count }, (_, i) => toIp(start + i * size) + \"/\" + newBits);\n}\nconsole.log(describe(\"10.0.0.0/16\"));\nconst azs = [\"a\", \"b\", \"c\"];\nsplit(\"10.0.0.0/16\", 24, 6).forEach((cidr, i) => {\n  const tier = i < 3 ? \"public \" : \"private\";\n  console.log(tier, \"us-east-1\" + azs[i % 3], describe(cidr).cidr, \"usable:\", describe(cidr).usable);\n});\ntry { split(\"10.0.0.0/24\", 24, 2); } catch (e) { console.log(\"error:\", e.message); }\ntry { parseCidr(\"10.0.0.300/16\"); toInt(\"10.0.0.300\"); } catch (e) { console.log(\"error:\", e.message); }",
        "explanation": "Pure Node, no AWS needed. It parses a CIDR, reports the range and AWS's usable count (total minus the 5 reserved addresses; the usable figure only makes sense for a subnet, so ignore it on the /16 line), and splits a VPC into equal subnets across three AZ letters. The last two lines show failure handling: a split that does not fit and an invalid address both fail loudly instead of producing a wrong plan.",
        "walkthrough": [
          {
            "code": "const [ip, bitsText] = cidr.split(\"/\");\nconst size = 2 ** (32 - bits);",
            "explanation": "A CIDR block holds 2 to the power of the free bits addresses. A /24 leaves 8 free bits, so 256 addresses."
          },
          {
            "code": "const start = Math.floor(toInt(ip) / size) * size;",
            "explanation": "Rounds the address down to the start of its block, so 10.0.0.77/24 is treated as 10.0.0.0/24, as AWS would."
          },
          {
            "code": "usable: size - 5",
            "explanation": "AWS reserves the first four and the last address of each subnet (network, router, DNS, future use, broadcast)."
          },
          {
            "code": "split(\"10.0.0.0/16\", 24, 6)",
            "explanation": "Cuts the VPC into six consecutive /24 blocks: three for public subnets and three for private, one per AZ."
          },
          {
            "code": "if (newBits <= bits || count * size > parseCidr(vpcCidr).size) throw",
            "explanation": "Refuses a plan that cannot fit, such as two /24 blocks inside a /24."
          },
          {
            "code": "throw new Error(\"Bad IPv4 address: \" + ip);",
            "explanation": "Validates input at the edge, so a typo like 10.0.0.300 is caught here and not discovered in a failed deployment."
          }
        ]
      },
      {
        "title": "Route table lookup with longest-prefix match, including the failure case (runnable)",
        "code": "const ipToInt = (ip) => ip.split(\".\").reduce((acc, p) => acc * 256 + Number(p), 0);\nfunction matches(cidr, ip) {\n  const [base, bitsText] = cidr.split(\"/\");\n  const size = 2 ** (32 - Number(bitsText));\n  return Math.floor(ipToInt(ip) / size) === Math.floor(ipToInt(base) / size);\n}\nfunction lookup(routeTable, destinationIp) {\n  const candidates = routeTable.filter((route) => matches(route.destination, destinationIp));\n  if (candidates.length === 0) return { target: \"none\", verdict: \"dropped: no route\" };\n  const best = candidates.reduce((a, b) => (Number(b.destination.split(\"/\")[1]) > Number(a.destination.split(\"/\")[1]) ? b : a));\n  if (best.target === \"blackhole\") return { target: best.target, verdict: \"dropped: blackhole\" };\n  return { target: best.target, verdict: \"forwarded\" };\n}\nconst publicTable = [\n  { destination: \"10.0.0.0/16\", target: \"local\" },\n  { destination: \"0.0.0.0/0\", target: \"igw-1\" },\n];\nconst privateTable = [\n  { destination: \"10.0.0.0/16\", target: \"local\" },\n  { destination: \"0.0.0.0/0\", target: \"nat-1\" },\n];\nconst isolatedTable = [{ destination: \"10.0.0.0/16\", target: \"local\" }];\nconst brokenNatTable = [\n  { destination: \"10.0.0.0/16\", target: \"local\" },\n  { destination: \"0.0.0.0/0\", target: \"blackhole\" },\n];\nconst cases = [\n  [\"public\", publicTable, \"10.0.2.15\"],\n  [\"public\", publicTable, \"93.184.216.34\"],\n  [\"private\", privateTable, \"93.184.216.34\"],\n  [\"isolated\", isolatedTable, \"93.184.216.34\"],\n  [\"deleted-nat\", brokenNatTable, \"93.184.216.34\"],\n];\nfor (const [name, table, ip] of cases) {\n  const result = lookup(table, ip);\n  console.log(name.padEnd(12), ip.padEnd(15), \"->\", result.target.padEnd(10), result.verdict);\n}",
        "explanation": "A model of how a subnet's route table picks a target. The public table sends internet traffic to the IGW, the private one to a NAT, the isolated one has no default route so the packet is dropped, and the last case models a NAT that was deleted (AWS shows such routes as blackhole). It models the concept only; real routing also involves security groups and NACLs."
      },
      {
        "title": "A VPC with public and private subnets in Terraform (NOT RUN, needs an AWS account)",
        "language": "hcl",
        "code": "resource \"aws_vpc\" \"main\" { cidr_block = \"10.20.0.0/16\" }\nresource \"aws_internet_gateway\" \"igw\" { vpc_id = aws_vpc.main.id }\nresource \"aws_subnet\" \"public_a\" {\n  vpc_id     = aws_vpc.main.id\n  cidr_block = \"10.20.0.0/24\"\n}\nresource \"aws_subnet\" \"private_a\" {\n  vpc_id     = aws_vpc.main.id\n  cidr_block = \"10.20.3.0/24\"\n}\nresource \"aws_eip\" \"nat\" { domain = \"vpc\" }\nresource \"aws_nat_gateway\" \"a\" {\n  allocation_id = aws_eip.nat.id\n  subnet_id     = aws_subnet.public_a.id\n}\nresource \"aws_route_table\" \"public\" {\n  vpc_id = aws_vpc.main.id\n  route {\n    cidr_block = \"0.0.0.0/0\"\n    gateway_id = aws_internet_gateway.igw.id\n  }\n}\nresource \"aws_route_table\" \"private_a\" {\n  vpc_id = aws_vpc.main.id\n  route {\n    cidr_block     = \"0.0.0.0/0\"\n    nat_gateway_id = aws_nat_gateway.a.id\n  }\n}\nresource \"aws_route_table_association\" \"public_a\" {\n  subnet_id      = aws_subnet.public_a.id\n  route_table_id = aws_route_table.public.id\n}\nresource \"aws_route_table_association\" \"private_a\" {\n  subnet_id      = aws_subnet.private_a.id\n  route_table_id = aws_route_table.private_a.id\n}",
        "explanation": "Not run here; syntax only. It shows the two ideas that matter: the public subnet's route table has the IGW route, and the private one routes to a NAT that lives in the public subnet. Real stacks add a second AZ, a NAT per AZ for production, and often a module such as the community VPC module. Run `terraform plan` and review before applying."
      }
    ],
    "howItWorks": "When an instance sends a packet, the VPC network looks up the destination in the route table of the sender's subnet and uses the **most specific matching route**. `local` delivers inside the VPC. An IGW target performs one-to-one translation between the instance's private address and its public address. A NAT gateway target translates the private source address to the NAT's own public address and tracks the connection so replies find their way back; it will not accept connections started from outside.\n\nTwo filters sit around that routing. **Security groups** work at the resource level and are stateful allow-lists. **Network ACLs** (NACLs) work at the subnet boundary, are **stateless** (you must allow the reply traffic and ephemeral return ports yourself), are evaluated in rule-number order and can **deny**. Most designs leave NACLs at their permissive default and use security groups; reach for NACLs to block a specific bad range at the subnet level.\n\nDNS inside the VPC is provided at the base of the VPC range plus two (the \"Amazon-provided DNS\"). Private hosted zones and the DNS-resolution and DNS-hostnames VPC settings decide whether names resolve; a surprising number of \"can't connect\" tickets are really a DNS setting.\n\nTo debug a connection that does not work, walk the path in order: source security group outbound, source subnet route table and NACL, destination subnet NACL, destination security group inbound, then the application listening on the right port. VPC Reachability Analyzer and VPC Flow Logs (accepted and rejected records per network interface) are the tools that show which hop dropped it.",
    "diagram": "  VPC 10.0.0.0/16\n  +-------------------------------------------------------------+\n  |  AZ a                          AZ b                         |\n  |  +---------------------+       +---------------------+      |\n  |  | public 10.0.0.0/24  |       | public 10.0.1.0/24  |      |\n  |  | ALB, NAT gateway    |       | ALB, NAT gateway    |      |\n  |  | 0.0.0.0/0 -> IGW    |       | 0.0.0.0/0 -> IGW    |      |\n  |  +----------+----------+       +----------+----------+      |\n  |             |                             |                 |\n  |  +----------v----------+       +----------v----------+      |\n  |  | private 10.0.3.0/24 |       | private 10.0.4.0/24 |      |\n  |  | app tasks           |       | app tasks           |      |\n  |  | 0.0.0.0/0 -> NAT-a  |       | 0.0.0.0/0 -> NAT-b  |      |\n  |  +---------------------+       +---------------------+      |\n  |  (data subnets: only the local route, no way out)           |\n  +------------------------------+------------------------------+\n                                 |\n                         Internet gateway",
    "whyItExists": "Before VPCs, early cloud servers shared one flat network and public addressing, which made isolation and compliance hard. A VPC gives each customer a private address space they control, with explicit routes to the outside, so you can keep databases unreachable and expose only a load balancer. The trade-off is that networking is now your problem: ranges, routes, NAT and endpoints must be designed, and mistakes show up as silent timeouts. The alternative for tiny workloads is a managed platform (a PaaS, or Lambda outside a VPC) where AWS or the vendor owns the network; you give up control and, at times, private connectivity to your data.",
    "whenToUse": "Use a custom VPC with public and private subnets for any production workload that has a database, a compliance requirement, or private connectivity to the customer's network. Use at least two AZs for anything that must stay up. Use VPC endpoints when private workloads talk heavily to S3, ECR or similar services, since that avoids NAT traffic and keeps data off the internet path. In a forward deployed setting, always agree the CIDR plan with the customer's network team before creating anything.",
    "whenNotToUse": "Do not hand-build subnets in the console for anything that must be repeatable; define them in Terraform or CloudFormation so the customer can recreate them. Do not use the default VPC for production: its subnets are public by default, which encourages exposure. Do not add Transit Gateway, multiple VPCs and complex peering for a single small app; one VPC with three subnet tiers is easier to reason about. If your function never touches private resources, running Lambda outside a VPC avoids the extra network configuration entirely.",
    "commonMistakes": [
      "Choosing a small CIDR (a `/24` VPC or `/28` subnets) and running out of addresses once containers, Lambda network interfaces and rolling deployments multiply the IPs in use.",
      "Using a range that overlaps the customer's network or another VPC, which blocks peering and VPN later. Collect their allocation plan before you choose.",
      "Assuming a subnet is public because of its name. It is public only if its route table sends `0.0.0.0/0` to an IGW, and the resource still needs a public IP and an open security group.",
      "Placing the NAT gateway in a private subnet, or forgetting that the private route table must point at it. Outbound calls then time out with no error.",
      "Running one NAT gateway for the whole VPC in production, so a single AZ failure removes outbound access for every private subnet.",
      "Forgetting that peering is not transitive and that each side needs a route and, for DNS, the right settings. A peering connection that shows active but has no routes does nothing.",
      "Putting databases in public subnets 'just for now'. Temporary exposure tends to become permanent; keep data tiers private from day one."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Understand: draw a VPC with two AZs, a public and a private subnet in each, an IGW and NATs. For each of the four route tables write its rows. Then explain in two sentences why a subnet is public or private, and what the five reserved addresses are for."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement: extend the subnet calculator so `split` accepts a list of different prefix sizes (for example one /22 and two /24) and packs them without overlap, rejecting a plan that does not fit. Add a function that, given two CIDRs, reports whether they overlap."
      },
      {
        "difficulty": "Medium",
        "prompt": "Apply in a project: design the network for a small three-tier app (load balancer, API containers, Postgres) for a customer whose office uses `10.0.0.0/8` addresses in `10.20.0.0/16`. Choose a non-overlapping VPC range, subnet layout across two AZs, route tables and where NAT or endpoints go. Write it as a Terraform sketch plus a diagram, and mark every part you did not apply as not run."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: using the route-lookup model, simulate each failure (deleted NAT, route table associated with the wrong subnet, overlapping peering route more specific than the default, missing local-style route for a peered range) and show the verdict each produces. Then list the real AWS tool you would use to confirm each (Reachability Analyzer, Flow Logs, route table view)."
      },
      {
        "difficulty": "Hard",
        "prompt": "Document: write the one-page network runbook for the customer. It must include the CIDR allocation table (VPC, each subnet, AZ, tier), who owns each range, a 'traffic cannot get out / cannot get in' troubleshooting checklist in path order, how to add a subnet safely, and the rule for never placing data stores in public subnets."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What makes a subnet public?",
        "answer": "Its route table has a default route (`0.0.0.0/0`) to an internet gateway. A resource in it is reachable from the internet only if it also has a public or Elastic IP and its security group allows the traffic. There is no 'public' checkbox on the subnet itself that changes routing."
      },
      {
        "question": "A task in a private subnet cannot call an external API. How do you debug it?",
        "answer": "Walk the path. Check the security group's outbound rules, then the subnet's route table for a `0.0.0.0/0` route to a NAT gateway (and that it is not a blackhole), then that the NAT sits in a public subnet whose table has the IGW route, then NACLs, then DNS. VPC Flow Logs and Reachability Analyzer show where the packet was dropped."
      },
      {
        "question": "How many usable IPs does a /24 subnet have in AWS and why?",
        "answer": "251. A /24 has 256 addresses and AWS reserves five in each subnet: the network address, the VPC router, the DNS server, one for future use and the broadcast address. The same rule means a /28 has only 11 usable addresses, which is why small subnets run out so fast."
      },
      {
        "question": "Explain security groups versus NACLs.",
        "answer": "Security groups attach to resources, are stateful and allow-only, so replies are automatic. NACLs apply at the subnet boundary, are stateless, ordered by rule number and can deny, so you must allow return traffic yourself. Most designs rely on security groups and use NACLs only to block a specific range or add a coarse second layer."
      },
      {
        "question": "The customer wants to peer your VPC with theirs and a third one. What do you check?",
        "answer": "Overlapping CIDRs first, since peering cannot work with overlap. Then remember peering is not transitive, so the third VPC cannot be reached through the second; for many VPCs I would propose Transit Gateway. Each side also needs route table entries and security rules that allow the peer's range."
      },
      {
        "question": "Why would you add VPC endpoints?",
        "answer": "A gateway endpoint for S3 or DynamoDB and interface endpoints for services like ECR or Secrets Manager keep traffic on the AWS network and let private subnets reach them without a NAT. That improves security and can cut NAT data costs, though interface endpoints have their own hourly and data charges, so I compare current pricing for the traffic pattern."
      },
      {
        "question": "You are asked to design the network for a production app with a hard uptime requirement. What is your layout?",
        "answer": "One VPC with a non-overlapping `/16`, at least two (usually three) AZs, public subnets for load balancers and NAT, private app subnets and isolated data subnets, a NAT gateway per AZ with per-AZ route tables, and endpoints for heavy AWS-service traffic. Everything is in Terraform, with Flow Logs enabled and the CIDR plan documented for the customer."
      },
      {
        "question": "A deployment fails because new containers cannot start, with an error about no free IP addresses. What happened and how do you prevent it?",
        "answer": "The subnets were too small for the workload plus the surge of a rolling deployment, since each task or Lambda environment may take its own network interface address. Short term, add larger subnets in the same AZs and move the service; long term, size subnets for peak plus deployment overlap, track available IPs per subnet and alert before they run low."
      }
    ],
    "relatedTopics": [
      "security-groups",
      "aws-ec2",
      "ip-addresses-and-ports",
      "docker-networking",
      "terraform"
    ],
    "keywords": [
      "vpc",
      "subnet",
      "cidr",
      "route table",
      "nat gateway",
      "internet gateway",
      "vpc endpoint",
      "network acl"
    ]
  },
  {
    "id": "security-groups",
    "title": "Security groups",
    "level": "intermediate",
    "description": "Phase 6 (Cloud and infrastructure): stateful allow-list firewalls for AWS resources, how rules and group references work, and how mistakes turn into outages or exposure.",
    "explanation": "A **security group** (SG) is a virtual firewall attached to a **network interface** (so, in practice, to an EC2 instance, a load balancer, a database, an ECS task, a Lambda in a VPC). It holds a list of **rules**. Each rule says: this protocol, this port or range, from (inbound) or to (outbound) this **source or destination**, which can be a CIDR block like `10.0.0.0/16`, another security group, or a managed prefix list. If traffic matches no rule it is dropped. That is the whole model, and it is why SGs are easy to start with and easy to get subtly wrong.\n\nFour properties to hold in your head:\n- **Allow-only.** There are no deny rules. You cannot say 'everything except this IP'. To block one bad address you need a network ACL, a WAF, or to stop allowing a wide range.\n- **Default deny inbound, default allow outbound.** A newly created SG has no inbound rules and one outbound rule allowing everything. Tightening outbound is optional but valuable for data stores and sensitive tiers.\n- **Stateful.** Return traffic for an allowed connection is permitted automatically. If the app is allowed into the database on 5432, the database's replies flow back with no outbound rule. The firewall tracks the connection, not just packets.\n- **Rules are additive.** A resource can have several SGs, and the effective rule set is the union of all of them. There is no rule ordering and no priority, so the order you list rules never matters.\n\nThe most important feature is the **security group reference**: a rule whose source is another SG, such as 'allow 5432 from `app-sg`'. It means 'from any resource that has `app-sg` attached', regardless of IP. When the app autoscaled from 3 to 30 tasks and its IPs changed, the rule still holds. Chain groups by tier: `alb-sg` (443 from the internet) -> `app-sg` (8080 from `alb-sg`) -> `db-sg` (5432 from `app-sg`). Each tier only accepts traffic from the tier in front of it, so even if an attacker reaches the app, they cannot talk to the database directly from the internet.\n\n**Security groups versus network ACLs.** NACLs sit on the subnet, are stateless, number-ordered and can deny. SGs sit on the resource, are stateful and allow-only. They are layers, both must allow a flow. A common troubleshooting trap is a custom NACL that allows inbound 443 but not the ephemeral return ports (commonly 1024-65535), which breaks connections even though the SG looks perfect.\n\nOperational details worth knowing:\n- Rule changes apply quickly to new traffic. An already-tracked connection commonly keeps working for a while even after you remove its rule, so a revoked rule is not an instant kill switch.\n- SGs belong to one VPC. Referencing a group in a peered VPC is possible under conditions that vary by setup, so verify it in a test instead of assuming.\n- There are per-account limits on rules per group and groups per interface, and they change over time, so check the current quotas page instead of designing around a remembered number.\n- Give groups descriptive names and tag them with an owner; an SG called `launch-wizard-7` is a future incident.\n\n**What actually goes wrong in production**\n- **`0.0.0.0/0` on a database or SSH port.** Often added 'temporarily' to debug. Bots find it within minutes. Fix: reference the app SG, use SSM Session Manager or a bastion instead of public SSH, and run a periodic audit (the example below shows the idea; AWS Config and Security Hub have managed rules for it).\n- **Connection hangs, not refused.** A dropped packet gives a timeout; a closed port with nothing listening gives 'connection refused'. If the client hangs, suspect an SG, NACL or route; if refused, the network is fine and the app is not listening. This one distinction saves hours.\n- **Rule references the wrong group or the wrong direction.** The DB allows from `app-sg` but the app container task actually has `default-sg`. Check which SG is on the network interface that sends the traffic, not the one you think is on it.\n- **Locked-out environment after tightening outbound.** Removing the default allow-all outbound rule blocks calls to DNS, package mirrors, ECR, CloudWatch or the metadata endpoint, and tasks fail to start. Tighten outbound deliberately, with a tested list of destinations (or VPC endpoints).\n- **Circular or shared groups.** Two services share one SG 'for convenience'. Later one needs port 22 and the other gets it too. Use one SG per role and let references express who talks to whom.\n\nIn a customer engagement, security groups are the part their security team reviews line by line. Keep the rule set small and explainable, define it in Terraform so changes go through review, and prefer references over CIDRs inside the VPC. When you must open to the internet (a public load balancer on 443), say so explicitly in the design document and why.",
    "analogy": "A security group is a guest list at the door of each room: only listed visitors on the listed floors get in, and once a guest is let in, they are allowed to leave the same way without checking the list again.",
    "examples": [
      {
        "title": "Stateful rule evaluation (runnable, offline)",
        "language": "python",
        "code": "import ipaddress\n\nclass SecurityGroup:\n    def __init__(self, name, inbound, outbound):\n        self.name, self.inbound, self.outbound = name, inbound, outbound\n        self.tracked = set()\n\n    def allows(self, rules, src_ip, src_groups, port):\n        for rule in rules:\n            if rule[\"port\"] != port:\n                continue\n            if \"cidr\" in rule and ipaddress.ip_address(src_ip) in ipaddress.ip_network(rule[\"cidr\"]):\n                return True\n            if \"group\" in rule and rule[\"group\"] in src_groups:\n                return True\n        return False\n\n    def inbound_ok(self, src_ip, src_groups, port):\n        if self.allows(self.inbound, src_ip, src_groups, port):\n            self.tracked.add((src_ip, port))\n            return True\n        return False\n\n    def reply_ok(self, dst_ip, port):\n        return (dst_ip, port) in self.tracked\n\ndb = SecurityGroup(\"db\", [{\"port\": 5432, \"group\": \"app\"}], [])\napp_ip, outsider_ip = \"10.0.3.10\", \"203.0.113.7\"\n\nprint(\"app -> db:5432      \", db.inbound_ok(app_ip, {\"app\"}, 5432))\nprint(\"db reply to app     \", db.reply_ok(app_ip, 5432), \"(no outbound rules needed)\")\nprint(\"outsider -> db:5432 \", db.inbound_ok(outsider_ip, set(), 5432))\nprint(\"app -> db:22        \", db.inbound_ok(app_ip, {\"app\"}, 22))\nprint(\"db reply to outsider\", db.reply_ok(outsider_ip, 5432))\nprint(\"db starts a call out\", db.allows(db.outbound, \"0.0.0.0\", set(), 443))",
        "explanation": "Python standard library only. It models a database SG with one inbound rule that references the app group. Inbound traffic that matches a rule is allowed and remembered, so the reply is allowed even though there are no outbound rules. Everything else, including traffic from outside and traffic on the wrong port, is dropped by default, and the DB cannot start its own outbound connections because it has no outbound rule. It models the concept; real SGs track full connection tuples, not just IP and port.",
        "walkthrough": [
          {
            "code": "db = SecurityGroup(\"db\", [{\"port\": 5432, \"group\": \"app\"}], [])",
            "explanation": "One inbound rule: port 5432 from anything carrying the app group. No outbound rules at all."
          },
          {
            "code": "if \"group\" in rule and rule[\"group\"] in src_groups:",
            "explanation": "A group reference matches by the sender's attached groups, not by IP address, so autoscaled app instances are covered."
          },
          {
            "code": "self.tracked.add((src_ip, port))",
            "explanation": "When an inbound packet is allowed the firewall remembers the connection. This is what makes it stateful."
          },
          {
            "code": "return (dst_ip, port) in self.tracked",
            "explanation": "A reply is allowed because it belongs to a tracked connection, with no outbound rule needed."
          },
          {
            "code": "print(\"outsider -> db:5432 \", db.inbound_ok(outsider_ip, set(), 5432))",
            "explanation": "A sender without the app group matches no rule, so the packet is dropped. Default deny is simply 'no rule matched'."
          }
        ]
      },
      {
        "title": "Audit rules and check reachability between tiers (runnable)",
        "code": "const groups = {\n  alb: { inbound: [{ port: 443, cidr: \"0.0.0.0/0\" }] },\n  app: { inbound: [{ port: 8080, group: \"alb\" }] },\n  db: { inbound: [{ port: 5432, group: \"app\" }] },\n  debug: { inbound: [{ port: 5432, cidr: \"0.0.0.0/0\" }, { port: 22, cidr: \"0.0.0.0/0\" }] },\n};\nconst sensitivePorts = new Set([22, 3389, 5432, 3306, 6379, 27017]);\nfunction audit(allGroups) {\n  const findings = [];\n  for (const [name, group] of Object.entries(allGroups)) {\n    for (const rule of group.inbound) {\n      if (rule.cidr === \"0.0.0.0/0\" && sensitivePorts.has(rule.port)) {\n        findings.push(name + \": port \" + rule.port + \" open to the whole internet\");\n      }\n      if (rule.group && !allGroups[rule.group]) {\n        findings.push(name + \": references unknown group \" + rule.group);\n      }\n    }\n  }\n  return findings;\n}\nfunction canReach(allGroups, fromGroup, toGroup, port) {\n  return allGroups[toGroup].inbound.some((rule) => rule.port === port && rule.group === fromGroup);\n}\nconsole.log(\"app -> db 5432:\", canReach(groups, \"app\", \"db\", 5432));\nconsole.log(\"alb -> db 5432:\", canReach(groups, \"alb\", \"db\", 5432));\nconsole.log(audit(groups));\nconsole.log(audit({ app: { inbound: [{ port: 80, group: \"gone\" }] } }));",
        "explanation": "Models a three-tier setup plus a 'debug' group someone left open. canReach shows the tier chain: app can reach db on 5432, but the load balancer cannot. audit flags sensitive ports open to 0.0.0.0/0 and rules that reference a group that does not exist. The same checks are what AWS Config rules and security scanners do against real describe-security-groups output."
      },
      {
        "title": "Create tier groups and let only the app reach the database (NOT RUN, AWS CLI)",
        "language": "bash",
        "code": "aws ec2 create-security-group --group-name app-sg --description \"app tier\" --vpc-id vpc-0abc1234\naws ec2 create-security-group --group-name db-sg --description \"database tier\" --vpc-id vpc-0abc1234\n\naws ec2 authorize-security-group-ingress \\\n  --group-id sg-0db00000000000000 \\\n  --protocol tcp --port 5432 \\\n  --source-group sg-0app0000000000000\n\naws ec2 describe-security-groups --group-ids sg-0db00000000000000 \\\n  --query \"SecurityGroups[0].IpPermissions\"\n\naws ec2 revoke-security-group-ingress \\\n  --group-id sg-0db00000000000000 \\\n  --protocol tcp --port 5432 \\\n  --cidr 0.0.0.0/0",
        "explanation": "Not run: it needs an AWS account, real VPC and group IDs (the IDs here are placeholders). It creates two groups, allows 5432 into the database group only from the app group, shows the rules, then removes a world-open rule. In real use prefer Terraform so rules are reviewed, and confirm a revoke with a connection test rather than assuming it took effect on existing connections."
      }
    ],
    "howItWorks": "Every network interface has one or more SGs. For each packet, AWS checks the sender's outbound rules and the receiver's inbound rules. If the SG allows a new connection, the connection is **tracked** (protocol, addresses, ports) and the reply is allowed in the opposite direction without consulting rules. A rule that allows all traffic from everywhere on all ports is commonly treated as untracked, since the return path is already open, which is one reason you should not rely on subtle tracking behaviour for a security design.\n\nA rule that references another SG is evaluated by membership: the sender's interface must have that group attached. The match uses the sender's private address within the VPC, so it works for traffic that stays inside the network, not for traffic that arrives from the internet through a NAT with a different address.\n\nEvaluation is a union across all groups on the interface, with no deny and no priority. So the question for any flow is only: does at least one rule on the sender's SG allow the outbound and at least one rule on the receiver's SG allow the inbound? The subnet's NACLs and route tables must also allow it.",
    "diagram": "   Internet\n      | 443\n      v\n  +-----------+  8080 from alb-sg  +-----------+  5432 from app-sg\n  |  alb-sg   | -----------------> |  app-sg   | -----------------+\n  | in: 443   |                    | in: 8080  |                  |\n  | from      |  <-- replies --    |           |  <-- replies --  v\n  | 0.0.0.0/0 |   (stateful)       |           |            +-----------+\n  +-----------+                    +-----------+            |   db-sg   |\n                                                            | in: 5432  |\n        no rule matched -> packet dropped                   | from      |\n        (hangs, timeout, no error)                          | app-sg    |\n                                                            +-----------+",
    "whyItExists": "Hosts used to rely on a firewall at the network edge plus host firewalls that drifted per machine. In the cloud, instances come and go and IPs change, so rules tied to IP addresses and manual configuration do not scale. Security groups move the allow-list to the resource, express intent by role (the app tier may talk to the database) and apply it to anything that wears the group. The trade-off is simplicity over power: no deny rules and no ordering, so you cannot express every policy. For that, use NACLs, AWS Network Firewall or WAF in front, and accept more moving parts.",
    "whenToUse": "Use SGs as the primary access control for every resource in a VPC: one per role, with group references between tiers instead of IP ranges inside the VPC. Use CIDR rules for known external ranges such as the customer's office or VPN, and prefix lists when the same set of ranges appears in many groups. Use them to prove a design to a customer: 'the database accepts connections only from the app group on one port' is a sentence a security reviewer can check.",
    "whenNotToUse": "Do not use SGs to block a specific malicious IP or a country; with no deny rules the right tools are NACLs, a WAF, or AWS Network Firewall. Do not treat them as application-layer security: they do not inspect HTTP, authenticate users or stop SQL injection. Do not use one shared group for several services to save time, because a rule added for one opens it for all. Do not rely on SGs alone for sensitive data: combine them with private subnets, IAM and encryption.",
    "commonMistakes": [
      "Opening a database or SSH port to `0.0.0.0/0` during debugging and never closing it; use the app SG as the source and SSM Session Manager instead of public SSH.",
      "Using CIDR rules for traffic inside the VPC, so rules break when IPs change. Reference the sending group instead.",
      "Assuming a revoked rule instantly cuts existing connections; already-tracked connections can continue, so restart or verify the connection after tightening.",
      "Removing the default outbound allow-all without listing what the workload needs (DNS, ECR, logs, secrets), which stops tasks from starting.",
      "Debugging the destination SG when the sender's SG or the sender's subnet NACL is the one blocking. Check both directions and both layers.",
      "Confusing a timeout with a refusal. A timeout points to an SG, NACL or route dropping packets; 'connection refused' means the network is fine and nothing is listening on that port.",
      "Sharing one group across unrelated services, or leaving auto-generated names like `launch-wizard-3`, so nobody dares to edit them later."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Understand: for a public ALB, ECS app and RDS database, write the SG for each tier as a table (direction, port, source). Then explain stateful versus stateless with the example of the DB's reply, and say what 'no deny rules' means for blocking one abusive IP."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement: extend the Python model so a rule can use a CIDR range, a group reference or a port range, and add outbound evaluation so a client's outbound rule must also allow the connection before the inbound rule is checked. Include tests (plain asserts) for the cases that must be allowed and the ones that must be dropped."
      },
      {
        "difficulty": "Medium",
        "prompt": "Apply in a project: take a small web app with a Redis cache and a Postgres database for a customer. Write the full set of SGs in Terraform (not applied), one per role, using references only inside the VPC, with a short note beside each rule on why it exists."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: using the model, reproduce these failures and note the symptom each causes (timeout or refused): wrong group attached to the sender, wrong port, missing outbound rule, a NACL that does not allow return ports, and a database open to the world. Then write the audit check that would catch each of those that can be detected from configuration."
      },
      {
        "difficulty": "Hard",
        "prompt": "Document: write a one-page decision record 'How we manage security groups' for the customer. It must cover naming and tagging, one-group-per-role, references over CIDRs, who may open `0.0.0.0/0` and with whose approval, how changes are reviewed, how you verify them with a connection test, and the quarterly audit steps."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does it mean that security groups are stateful?",
        "answer": "The firewall tracks allowed connections, so once traffic is allowed in one direction, the reply is automatically allowed back without a matching rule. If the app is allowed to open a connection to the database, the database's responses need no outbound rule. NACLs are stateless and need explicit rules both ways."
      },
      {
        "question": "Can you deny a single IP with a security group?",
        "answer": "No. Security groups have only allow rules, so anything not allowed is dropped but you cannot carve out an exception from a wide allow. To block a specific address use a network ACL, a WAF or Network Firewall, or simply stop allowing the wide range that included it."
      },
      {
        "question": "Why prefer a security group as the source of a rule rather than a CIDR?",
        "answer": "The group reference follows the resources, not their addresses. When autoscaling adds instances or tasks with new IPs they are covered automatically if they carry the group. It also expresses intent ('the app may reach the DB') and avoids stale ranges."
      },
      {
        "question": "A client connection to your database hangs, then times out. What do you suspect and what do you check?",
        "answer": "A hang means packets are being dropped, so SG, NACL or routing. I check the DB's inbound rule for that port and source, the client's outbound rules, which groups are actually attached to the client's network interface, then NACLs and routes. A 'connection refused' would instead mean the network path works and the database is not listening."
      },
      {
        "question": "How would you find overly permissive security groups across an account?",
        "answer": "Use describe-security-groups or AWS Config managed rules to flag `0.0.0.0/0` on sensitive ports such as 22, 3306 or 5432, plus Security Hub or Trusted Advisor checks. Then either fix them or require an owner tag and exception. I would also add a check in the Terraform pipeline so new open rules fail review."
      },
      {
        "question": "The customer's security team wants outbound traffic locked down. How do you do it safely?",
        "answer": "Inventory what each tier actually needs first: DNS, package or container registries, AWS APIs, third-party endpoints. Prefer VPC endpoints for AWS services, then replace the allow-all outbound with specific rules and roll it out to a non-production environment first. Watch for timeouts and rejected Flow Log records, because tasks failing to start or pull images are the typical casualties."
      },
      {
        "question": "You removed an inbound rule but an existing session still works. Is that a bug?",
        "answer": "No. Already-tracked connections commonly continue until they end, because the firewall tracks the connection rather than re-evaluating every packet. If you must cut access immediately, terminate the session or restart the process, and test with a fresh connection to confirm the rule is effective."
      },
      {
        "question": "Design the SGs for an ALB, ECS service and RDS database, and say what you would not do.",
        "answer": "ALB group: inbound 443 from the internet. App group: inbound on the container port from the ALB group only. DB group: inbound 5432 from the app group only. I would not use CIDR rules inside the VPC, share one group across tiers or open any of this to `0.0.0.0/0` apart from the load balancer's public port. All of it goes in Terraform and is tested with a connection check from each tier."
      }
    ],
    "relatedTopics": [
      "aws-vpc-and-subnets",
      "aws-ec2",
      "aws-rds",
      "load-balancers",
      "aws-iam"
    ],
    "keywords": [
      "security group",
      "firewall",
      "stateful",
      "ingress",
      "egress",
      "nacl",
      "least privilege",
      "network"
    ]
  },
  {
    "id": "aws-ecs-and-ecr",
    "title": "AWS ECS and ECR",
    "level": "intermediate",
    "description": "Phase 6 (Cloud and infrastructure): storing images in ECR and running them as services on ECS with Fargate, including rolling deployments, roles and the failures that block a rollout.",
    "explanation": "**ECR** (Elastic Container Registry) is AWS's private store for container images, like a private Docker Hub inside your account. **ECS** (Elastic Container Service) is AWS's container orchestrator: you describe what to run and how many copies, and it starts them, replaces ones that die and rolls out new versions. Together they are the shortest path on AWS from 'a Dockerfile' to 'a service with a load balancer', and the one most customers choose when they do not want to operate Kubernetes.\n\nVocabulary you need, in the order you meet it:\n- **Task definition**: a versioned (revision 1, 2, 3...) recipe: which image(s), CPU and memory, port mappings, environment variables, secrets, log configuration, health check and the IAM roles. A revision is immutable; to change anything you register a new revision.\n- **Task**: one running instance of a task definition (one or more containers that start and stop together).\n- **Service**: the controller that keeps **desired count** tasks running, replaces failed ones, registers them with a load balancer and performs deployments. Use a service for long-running apps; a standalone task (`run-task`) for one-off jobs and scheduled batch.\n- **Cluster**: the logical grouping of services and tasks.\n- **Launch type / capacity**: **Fargate** (AWS runs the underlying servers, you pay for the CPU and memory you size) or **EC2** (you run and patch a fleet of instances that tasks are placed on). Fargate is the default recommendation for small teams; EC2 can make sense for special hardware, very large steady workloads or cost tuning, at the price of operating the fleet.\n\n**Two IAM roles, often confused.** The **task execution role** is used by ECS itself to start your task: pull the image from ECR, write logs to CloudWatch, fetch secrets for injection. The **task role** is used by *your application code* at runtime to call AWS (read an S3 bucket, send to SQS). Give the task role only what the app needs; never bake access keys into the image. If the task cannot even start, think execution role; if it starts but gets AccessDenied calling AWS, think task role.\n\n**Networking.** Fargate uses `awsvpc` mode: every task gets its own network interface in your subnet, with its own private IP and its own security groups. That is excellent for isolation (the app SG can reference the ALB SG) and it also means each task consumes a subnet IP. The task must be able to reach ECR and CloudWatch Logs to start: in a private subnet that means a NAT gateway route or VPC endpoints for ECR (API and Docker registry), S3 (image layers are served from it) and logs. Forgetting this is the number one reason a new Fargate service never starts.\n\n**Deployments.** The default is a **rolling update**. Two numbers govern it: `minimumHealthyPercent` (how much of the desired count must stay healthy during the rollout) and `maximumPercent` (how many tasks may run in total, so ECS can start new ones before stopping old ones). With 3 tasks, min 100 and max 200, ECS starts new tasks up to 6 in total, waits until the load balancer's health check passes, then stops old ones, so capacity never dips. The **deployment circuit breaker** can detect a rollout that keeps failing and roll back to the last good revision automatically. Blue/green deployments with CodeDeploy are available when you need traffic shifting and instant rollback.\n\n**Images and tags in ECR.** Tags are labels you can move; a **digest** (`sha256:...`) identifies exact bytes. Tags are mutable by default, so `latest` today is not `latest` tomorrow, and re-pulling can change what a service runs on restart. Practice that holds up: tag by git SHA or semantic version, enable tag immutability, reference the digest or an immutable tag in task definitions, turn on image scanning, and add a **lifecycle policy** to expire old untagged images so the registry does not grow without bound.\n\n**What actually goes wrong in production**\n- **Tasks stop immediately ('CannotPullContainerError').** No route to ECR from the private subnet, the execution role lacks permission, or the image tag does not exist. Check the stopped task's reason in the console or `describe-tasks`, then fix the route (NAT or endpoints) or the role.\n- **Rollout never completes; tasks flap.** The container starts but fails the load balancer health check (wrong port, slow startup, `/health` depends on a database that is unreachable). The service keeps replacing tasks. Raise the health check grace period for slow starts, make the health endpoint cheap and honest, and enable the circuit breaker so a bad revision rolls back.\n- **OOM kills (exit code 137).** The task's memory limit is lower than the app's real use, so the container is killed and restarted in a loop. Look at CloudWatch memory metrics and the task's stopped reason; raise the limit or fix the leak.\n- **`latest` surprise.** A restart pulled a newer image than the one tested. Pin versions or digests.\n- **Secrets in plain environment variables.** They show in task definitions and logs. Use the `secrets` field that injects from Secrets Manager or Parameter Store, and make sure the execution role can read them.",
    "analogy": "ECR is the stockroom of sealed, labelled product boxes, and ECS is the shift manager with a headcount: told 'keep three of these on the shop floor', they replace anyone who collapses and swap in the new version one at a time without ever leaving the floor understaffed.",
    "examples": [
      {
        "title": "A rolling deploy and the circuit breaker, modelled (runnable, offline)",
        "language": "python",
        "code": "def rolling_deploy(desired, old_image, new_image, new_is_healthy, max_percent=200, min_healthy=100):\n    tasks = [{\"image\": old_image, \"healthy\": True} for _ in range(desired)]\n    limit = desired * max_percent // 100\n    floor = desired * min_healthy // 100\n    failures = 0\n    while any(t[\"image\"] == old_image for t in tasks):\n        if len(tasks) < limit:\n            tasks.append({\"image\": new_image, \"healthy\": new_is_healthy})\n            if not new_is_healthy:\n                failures += 1\n                if failures >= 3:\n                    tasks = [t for t in tasks if t[\"image\"] == old_image]\n                    return \"rolled back\", tasks\n                tasks.pop()\n                continue\n        healthy = sum(t[\"healthy\"] for t in tasks)\n        old = next(t for t in tasks if t[\"image\"] == old_image)\n        if healthy - 1 >= floor:\n            tasks.remove(old)\n    return \"completed\", tasks\n\nfor ok in (True, False):\n    status, tasks = rolling_deploy(3, \"app:v1\", \"app:v2\", ok)\n    print(\"new healthy =\", ok, \"->\", status, [t[\"image\"] for t in tasks])",
        "explanation": "A simplified model, not ECS itself. With max 200 percent and min 100 percent, new tasks are started first and old ones are removed only while enough healthy tasks remain. When the new image never becomes healthy, three failed starts trigger a rollback, so the service ends on the old version with full capacity. It shows the shape of the behaviour; real ECS also waits for health checks and observes timing.",
        "walkthrough": [
          {
            "code": "limit = desired * max_percent // 100",
            "explanation": "With 3 tasks and 200 percent, up to 6 tasks may run during the rollout (maximumPercent)."
          },
          {
            "code": "floor = desired * min_healthy // 100",
            "explanation": "With 100 percent, all 3 tasks must stay healthy at all times (minimumHealthyPercent)."
          },
          {
            "code": "tasks.append({\"image\": new_image, \"healthy\": new_is_healthy})",
            "explanation": "A new task starts first. It is only counted as healthy if the new version passes its checks."
          },
          {
            "code": "if healthy - 1 >= floor:\n    tasks.remove(old)",
            "explanation": "An old task is stopped only if doing so keeps healthy capacity at or above the floor."
          },
          {
            "code": "if failures >= 3:\n    tasks = [t for t in tasks if t[\"image\"] == old_image]\n    return \"rolled back\", tasks",
            "explanation": "Repeated failures trigger the rollback: the bad tasks are dropped and the old version keeps serving."
          }
        ]
      },
      {
        "title": "A Fargate task definition (NOT RUN, config)",
        "language": "json",
        "code": "{\n  \"family\": \"api\",\n  \"requiresCompatibilities\": [\"FARGATE\"],\n  \"networkMode\": \"awsvpc\",\n  \"cpu\": \"256\",\n  \"memory\": \"512\",\n  \"executionRoleArn\": \"arn:aws:iam::123456789012:role/ecsTaskExecutionRole\",\n  \"taskRoleArn\": \"arn:aws:iam::123456789012:role/api-task-role\",\n  \"containerDefinitions\": [\n    {\n      \"name\": \"api\",\n      \"image\": \"123456789012.dkr.ecr.us-east-1.amazonaws.com/api@sha256:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef\",\n      \"essential\": true,\n      \"portMappings\": [{ \"containerPort\": 8080 }],\n      \"environment\": [{ \"name\": \"LOG_LEVEL\", \"value\": \"info\" }],\n      \"secrets\": [\n        { \"name\": \"DB_PASSWORD\", \"valueFrom\": \"arn:aws:secretsmanager:us-east-1:123456789012:secret:api/db-AbCdEf\" }\n      ],\n      \"healthCheck\": {\n        \"command\": [\"CMD-SHELL\", \"curl -f http://localhost:8080/health || exit 1\"],\n        \"interval\": 30,\n        \"timeout\": 5,\n        \"retries\": 3\n      },\n      \"logConfiguration\": {\n        \"logDriver\": \"awslogs\",\n        \"options\": {\n          \"awslogs-group\": \"/ecs/api\",\n          \"awslogs-region\": \"us-east-1\",\n          \"awslogs-stream-prefix\": \"api\"\n        }\n      }\n    }\n  ]\n}",
        "explanation": "Not run here; it needs an AWS account, real ARNs (the ones shown are placeholders) and a real image digest. Points to notice: awsvpc network mode, separate execution and task roles, the image pinned by digest, the database password injected from Secrets Manager rather than written in environment, a container health check and logs sent to CloudWatch. Register it with `aws ecs register-task-definition`, which gives a new revision."
      },
      {
        "title": "Push an image and roll out a new revision (NOT RUN, AWS CLI and Docker)",
        "language": "bash",
        "code": "REGISTRY=123456789012.dkr.ecr.us-east-1.amazonaws.com\n\naws ecr get-login-password --region us-east-1 \\\n  | docker login --username AWS --password-stdin $REGISTRY\n\ndocker build -t api:1.4.2 .\ndocker tag api:1.4.2 $REGISTRY/api:1.4.2\ndocker push $REGISTRY/api:1.4.2\n\naws ecs register-task-definition --cli-input-json file://taskdef.json\n\naws ecs update-service --cluster prod --service api \\\n  --task-definition api:12\n\naws ecs wait services-stable --cluster prod --services api\naws ecs describe-services --cluster prod --services api \\\n  --query \"services[0].deployments\"",
        "explanation": "Not run: it needs Docker, AWS credentials, a repository named api and a real account ID (placeholder here). The flow is login to ECR, build, tag with a version, push, register a new task definition revision, point the service at it, wait for stability and inspect the deployment. In real use CI does this, and the rollback is updating the service back to the previous revision."
      }
    ],
    "howItWorks": "The ECS control plane runs a **scheduler** loop on every service. It compares desired state (count, task definition revision) with actual state (running healthy tasks). If a task stops or fails its health check, it starts a replacement. When you update the service to a new task definition revision, the scheduler creates a new **deployment** and moves tasks over according to minimum and maximum percent.\n\nTo start a Fargate task: ECS picks a subnet and capacity, the **execution role** pulls the image layers from ECR, injects secrets, creates the network interface in your subnet and attaches the security groups, starts the containers and registers the task's IP with the target group. The load balancer's health check must pass before traffic arrives; the service also has an optional health check grace period for slow starters.\n\nWhen a task stops, ECS records a **stopped reason** and exit code on the task. That record is your first debugging stop for any failure ('Essential container exited', 'Task failed ELB health checks', 'OutOfMemoryError: Container killed'). Application logs go to CloudWatch Logs through the log driver; ECS service events show scheduler decisions.",
    "diagram": "  git push -> CI -> docker build -> docker push\n                                      |\n                                      v\n                              +---------------+\n                              |  ECR  api:1.4 |\n                              +-------+-------+\n                                      | pull (execution role)\n  +--------------- ECS service (desired = 3) ---------------+\n  |  scheduler: compare desired vs running, replace failures |\n  |   +--------+     +--------+     +--------+               |\n  |   | task 1 |     | task 2 |     | task 3 |  (awsvpc: own |\n  |   | ENI+SG |     | ENI+SG |     | ENI+SG |   IP each)    |\n  |   +---+----+     +---+----+     +---+----+               |\n  +-------|--------------|--------------|--------------------+\n          +--------------+--------------+\n                         |\n                  ALB target group (health check /health)\n                         ^\n                         | 443 from users",
    "whyItExists": "Running containers reliably means more than `docker run`: something has to restart crashed containers, spread them across machines, roll out new versions without downtime and wire up load balancing, logs and permissions. ECS provides that as an AWS-native service with no control plane to operate, and ECR keeps images inside your account with IAM access control. The trade-off versus Kubernetes is portability and ecosystem: ECS is simpler and deeply integrated with AWS but ties you to AWS, while Kubernetes is portable and extensible but far more to learn and operate. For code that is a few small functions, Lambda needs even less operations.",
    "whenToUse": "Use ECS on Fargate for long-running HTTP services, workers that consume queues, and scheduled containers when the team wants containers without managing servers. Use ECR whenever the image should stay private and be pulled by AWS services with IAM instead of shared passwords. Use the EC2 launch type when you need GPUs, particular instance types or tight cost control on a large steady workload. For a customer who already knows AWS and wants a straightforward deployment, it is usually the fastest to hand over.",
    "whenNotToUse": "Do not choose ECS if the customer requires portability across clouds or already runs Kubernetes with its tooling; use EKS or their cluster. Do not run a few short, spiky, event-driven jobs as always-on services: Lambda, or ECS scheduled tasks, costs and operates less. Do not use Fargate for workloads that need privileged containers, special kernel features or direct host access; those need the EC2 launch type. Do not keep one giant task with many unrelated containers, because they scale and fail together.",
    "commonMistakes": [
      "Putting private-subnet Fargate tasks in a VPC with no NAT and no ECR, S3 and logs endpoints, so the task cannot pull its image and stops with CannotPullContainerError.",
      "Mixing up the execution role and the task role, then giving the app's AWS permissions to the wrong one or granting far too much to either.",
      "Using the `latest` tag in the task definition, so a restart quietly runs a different image than the one you tested. Pin a version tag or a digest.",
      "A health check that depends on the database or is too strict for the startup time, so a healthy app is killed and replaced in a loop. Add a grace period and a cheap `/health`.",
      "Setting memory too low and ignoring exit code 137 (killed for out of memory), or setting limits so high that you pay for capacity the app never uses.",
      "Passing secrets as plain environment variables in the task definition instead of the `secrets` field backed by Secrets Manager or Parameter Store.",
      "Never setting an ECR lifecycle policy or tag immutability, so the registry fills with old images and a tag can be overwritten after it was approved."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Understand: explain the difference between a task definition, a task and a service, and between the execution role and the task role. Draw the path of a request from a user to a container, and the path of an image from `docker push` to a running task."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement: extend the deployment model so health becomes known only after a number of ticks, tasks have a start time, and a health check grace period prevents a slow but healthy task from being counted as failed. Add asserts for the 'slow but healthy' and 'bad image' cases."
      },
      {
        "difficulty": "Medium",
        "prompt": "Apply in a project: containerise a small HTTP API with a `/health` endpoint, write the Dockerfile, a task definition (as JSON, not registered), the ECR push commands and the service definition with min 100 percent, max 200 percent and the circuit breaker enabled. State clearly which parts you did not run."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: in your model and then in a written plan against a sandbox account, cover these failures and say what you would see and fix: image tag missing, no route to ECR, execution role missing a permission, wrong container port in the health check, OOM kill, and a bad revision that passes start but fails health. For each, name the exact place you would look (stopped reason, service events, logs, metrics)."
      },
      {
        "difficulty": "Hard",
        "prompt": "Document: write the one-page runbook for the customer's team: how a release goes out, how to roll back (previous revision), how to read a stopped task's reason, how to rotate a secret, how images are tagged and retained, who owns each IAM role, and the five checks you run when a deployment is stuck."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between ECS and ECR?",
        "answer": "ECR is the registry that stores your container images; ECS runs containers from those images and keeps the right number of them running. ECS can also pull images from other registries, but ECR integrates with IAM and keeps the images in your account."
      },
      {
        "question": "Explain the task execution role versus the task role.",
        "answer": "The execution role is used by ECS to start your task: pull the image, write logs and fetch secrets for injection. The task role is what your application code uses at runtime to call AWS services. If a task will not start I check the execution role; if it starts but gets AccessDenied from AWS APIs I check the task role."
      },
      {
        "question": "A new Fargate service in a private subnet keeps failing with CannotPullContainerError. What do you check?",
        "answer": "Network path to ECR first: a NAT gateway route in the private subnet, or VPC endpoints for ECR API, ECR Docker and the S3 gateway endpoint for layers. Then the execution role's ECR permissions and the security group's outbound rules, then confirm the image and tag exist in that region and account."
      },
      {
        "question": "How does a rolling deployment keep the service available?",
        "answer": "minimumHealthyPercent and maximumPercent let ECS start new tasks before it stops old ones. With 100 and 200 percent, it brings up new tasks, waits for them to pass load balancer health checks, then stops old tasks, so capacity never drops. A circuit breaker can roll back when new tasks keep failing."
      },
      {
        "question": "Fargate or EC2 launch type?",
        "answer": "Fargate by default, since AWS manages the hosts and you only size CPU and memory, which reduces operations and patching. EC2 when you need GPUs or specific instance types, privileged access, or you run a large steady workload where managing a fleet pays off. The choice is operations effort versus control and sometimes cost, so I would check current pricing for the actual workload."
      },
      {
        "question": "Why not deploy with the `latest` tag?",
        "answer": "A tag can be moved, so `latest` changes meaning over time. A task restart or scale-out can pull a different image than the one you tested, and you cannot reliably roll back. Tag with a version or git SHA, enable immutability and ideally reference the digest."
      },
      {
        "question": "A rollout is stuck: new tasks start and then stop, over and over. What is your process?",
        "answer": "Look at the stopped tasks' reasons and exit codes, and the service events. If they fail the load balancer health check, check the container port, the health path and the startup time, and consider a grace period. If exit 137, memory is too low. I also confirm the circuit breaker is on so the service rolls back, then restore the last good revision while I debug."
      },
      {
        "question": "A customer asks whether to use ECS, Lambda or Kubernetes for a new API. How do you answer?",
        "answer": "Ask about traffic shape, team skills and portability. For spiky, event-driven, short work I lean to Lambda; for steady HTTP services where the team knows AWS and wants low operations, ECS on Fargate; Kubernetes only if they already run it or need portability and its ecosystem, accepting the operations cost. I would write down the reasoning as a decision record so the customer owns the choice."
      }
    ],
    "relatedTopics": [
      "docker-fundamentals",
      "container-registries",
      "aws-vpc-and-subnets",
      "security-groups",
      "cloud-deployment-strategies"
    ],
    "keywords": [
      "ecs",
      "ecr",
      "fargate",
      "task definition",
      "service",
      "rolling deployment",
      "container registry",
      "task role"
    ]
  },
  {
    "id": "aws-lambda",
    "title": "AWS Lambda",
    "level": "intermediate",
    "description": "Phase 6 (Cloud and infrastructure): event-driven functions without servers, how execution environments, cold starts, retries and concurrency behave, and how to make handlers safe to run twice.",
    "explanation": "**AWS Lambda** runs a function you upload (code in Node.js, Python, Java, Go, .NET, Ruby, or a container image) in response to an **event** and bills for the time it runs, with no servers for you to patch or scale. The event can be an HTTP request through API Gateway or a function URL, an object created in S3, a message in SQS, a schedule from EventBridge, a DynamoDB stream record, and many more. For a forward deployed engineer it is the glue: small integrations, webhooks, file processing and queue workers that you can hand over without asking the customer to run infrastructure.\n\nHow it runs matters more than how you write it:\n- A function runs inside an **execution environment**, a small isolated sandbox (a microVM) with memory you choose. **CPU is allocated in proportion to memory**, so a CPU-bound function often gets faster and sometimes cheaper by raising memory; test, do not guess.\n- Lambda creates environments **on demand**. The first call into a new environment is a **cold start**: download the code, start the runtime, run your **init code** (everything outside the handler), then run the handler. Later calls into the same environment are **warm** and skip all of that. Cold start length depends on runtime, package size, init work and VPC settings; measure it in your own function before calling it a problem.\n- One environment handles **one request at a time**. Ten simultaneous requests need ten environments. That number is your **concurrency**.\n- Each invocation has a **timeout** (configurable, at most 15 minutes). If the work needs longer, it is the wrong tool or it must be split.\n\n**Stateless, with a sharp edge.** Environments are reused, so global variables survive between calls. Use that for expensive setup (SDK clients, database connections, loaded config): create it once in init code. Never use it as the only home of important state, because environments are recycled without warning and parallel calls run in different environments. The local `/tmp` directory is scratch space with the same lifetime caveat. Durable state belongs in S3, DynamoDB, a database or a queue.\n\n**Retries and duplicates: the part people learn the hard way.** Event sources are **at-least-once**. Depending on how the function is invoked:\n- **Synchronous** (API Gateway, direct invoke): errors go back to the caller, who decides whether to retry.\n- **Asynchronous** (S3, EventBridge, SNS): Lambda retries failed invocations (commonly twice by default) and can route failures to a dead-letter queue or an on-failure destination.\n- **Polling sources** (SQS, Kinesis, DynamoDB streams): Lambda polls and invokes you with a **batch**. For SQS, if the function errors the whole batch becomes visible again and is redelivered, so successful messages in the batch are processed again.\nTherefore every handler must be **idempotent**: running the same event twice must have the same effect as once. Typical tools are an idempotency key (message ID or business ID) recorded with a conditional write in DynamoDB, or natural idempotency such as `PUT` to a fixed key.\n\n**Permissions and networking.** The function's **execution role** decides what AWS APIs it may call (and lets it write logs to CloudWatch). Resource policies decide who may invoke it. If you attach the function to a **VPC** so it can reach a private database, it uses network interfaces in your subnets, so it needs security groups and, to reach the internet or AWS APIs, a NAT gateway or VPC endpoints. A function not attached to a VPC has outbound internet by default but cannot reach private resources.\n\n**Controlling scale.** **Reserved concurrency** caps a function (and guarantees it capacity out of the account's pool); it is how you stop a runaway function from overwhelming a downstream database. **Provisioned concurrency** keeps environments initialised in advance to avoid cold starts for latency-sensitive paths, at extra cost. Account-level concurrency limits exist and can be raised by request; check the current value in your account rather than assuming one.\n\n**What actually goes wrong in production**\n- **Duplicate processing.** A retry or SQS redelivery charges a customer twice. Fix: idempotency key with a conditional write, and return partial batch failures so only failed messages return to the queue.\n- **Timeouts and poison messages.** The function times out mid-batch, the queue redelivers forever. Set the SQS visibility timeout comfortably above the function timeout (commonly several times larger), set a maxReceiveCount and a dead-letter queue, and alert on DLQ depth.\n- **Downstream overload.** A burst of 1,000 messages spawns hundreds of concurrent invocations that exhaust the database's connections. Fix: reserved concurrency or a max concurrency on the event source mapping, connection reuse in init code, and a connection pooling proxy for relational databases.\n- **Cold start latency on a user-facing path.** First requests after idle are slow. Fix: reduce package size and init work, pick a lighter runtime, avoid unnecessary VPC attachment, or use provisioned concurrency for the critical path. Measure p99, not just the average.\n- **Recursive or runaway loops.** A function writes to the bucket that triggers it. Use separate prefixes or buckets, and a concurrency cap as a brake.\n- **Silent failures.** Async errors vanish if no one watches. Configure DLQ or destinations, structured logs with the request ID, and alarms on error and throttle metrics.",
    "analogy": "Lambda is a taxi, not a car you own: you pay per ride and never park or service it, but a ride that was cancelled and re-dispatched may arrive twice, so the passenger (your handler) must cope with being picked up again.",
    "examples": [
      {
        "title": "Cold start and idempotency simulation (runnable, offline)",
        "code": "let coldStarts = 0;\nlet connection = null;\nconst processed = new Map();\n\nfunction initConnection() {\n  coldStarts += 1;\n  return { id: \"conn-\" + coldStarts };\n}\n\nasync function handler(event) {\n  if (!connection) connection = initConnection();\n  const messageId = event && event.messageId;\n  if (!messageId) throw new Error(\"messageId is required\");\n  if (processed.has(messageId)) return { status: \"duplicate\", result: processed.get(messageId) };\n  const result = \"charged \" + event.amount + \" via \" + connection.id;\n  processed.set(messageId, result);\n  return { status: \"ok\", result };\n}\n\nfunction recycleEnvironment() {\n  connection = null;\n  processed.clear();\n}\n\nasync function main() {\n  console.log(await handler({ messageId: \"m1\", amount: 10 }));\n  console.log(await handler({ messageId: \"m2\", amount: 5 }));\n  console.log(await handler({ messageId: \"m1\", amount: 10 }));\n  recycleEnvironment();\n  console.log(await handler({ messageId: \"m1\", amount: 10 }));\n  await handler({ amount: 1 }).catch((e) => console.log(\"rejected:\", e.message));\n  console.log(\"cold starts:\", coldStarts);\n}\nmain();",
        "explanation": "A Node model of the concept, not the real Lambda runtime. Setup that lives outside the handler runs once per environment (the cold start), and a duplicate message ID is recognised and not processed twice. The fourth call happens after the environment is recycled: the in-memory idempotency record is gone, so the same message is processed again. The lesson is that the dedupe record must live in durable storage such as DynamoDB, never in function memory. The last case shows bad input being rejected.",
        "walkthrough": [
          {
            "code": "if (!connection) connection = initConnection();",
            "explanation": "Expensive setup runs only when the environment has none yet. That first call is the cold start, and later calls reuse it."
          },
          {
            "code": "if (!messageId) throw new Error(\"messageId is required\");",
            "explanation": "Validate at the edge: an event without an id cannot be made idempotent, so fail loudly."
          },
          {
            "code": "if (processed.has(messageId)) return { status: \"duplicate\", result: processed.get(messageId) };",
            "explanation": "A repeat delivery returns the stored result instead of charging again."
          },
          {
            "code": "processed.set(messageId, result);",
            "explanation": "Record the outcome. In the real world this is a conditional write to a database, done together with the effect."
          },
          {
            "code": "recycleEnvironment();",
            "explanation": "Simulates AWS discarding the environment. Memory is wiped, a new cold start occurs, and the earlier record is lost."
          }
        ]
      },
      {
        "title": "SQS batch handler with partial failures (runnable, offline)",
        "language": "python",
        "code": "import json\n\ndef process(body):\n    order = json.loads(body)\n    if order[\"qty\"] <= 0:\n        raise ValueError(\"qty must be positive\")\n    return order[\"id\"]\n\ndef handler(event, context=None):\n    failures = []\n    for record in event[\"Records\"]:\n        try:\n            process(record[\"body\"])\n        except (ValueError, KeyError, json.JSONDecodeError) as error:\n            print(\"failed\", record[\"messageId\"], type(error).__name__)\n            failures.append({\"itemIdentifier\": record[\"messageId\"]})\n    return {\"batchItemFailures\": failures}\n\nevent = {\"Records\": [\n    {\"messageId\": \"a\", \"body\": json.dumps({\"id\": 1, \"qty\": 2})},\n    {\"messageId\": \"b\", \"body\": json.dumps({\"id\": 2, \"qty\": 0})},\n    {\"messageId\": \"c\", \"body\": \"not json\"},\n    {\"messageId\": \"d\", \"body\": json.dumps({\"id\": 4})},\n]}\nprint(handler(event))",
        "explanation": "A Python handler shaped like a real SQS-triggered function, run with a fake event. Each record is processed on its own, bad ones (invalid quantity, malformed JSON, missing field) are collected, and the handler returns `batchItemFailures` so only those messages go back to the queue. This works when the event source mapping has ReportBatchItemFailures enabled; without it, an exception would retry the whole batch. Combine it with idempotency, a dead-letter queue and a maxReceiveCount so a poison message does not loop forever."
      },
      {
        "title": "Create a function, wire it to a queue and cap concurrency (NOT RUN, AWS CLI)",
        "language": "bash",
        "code": "aws lambda create-function \\\n  --function-name order-worker \\\n  --runtime nodejs20.x \\\n  --handler index.handler \\\n  --role arn:aws:iam::123456789012:role/order-worker-role \\\n  --timeout 30 --memory-size 512 \\\n  --zip-file fileb://function.zip\n\naws lambda create-event-source-mapping \\\n  --function-name order-worker \\\n  --event-source-arn arn:aws:sqs:us-east-1:123456789012:orders \\\n  --batch-size 10 \\\n  --function-response-types ReportBatchItemFailures\n\naws lambda put-function-concurrency \\\n  --function-name order-worker \\\n  --reserved-concurrent-executions 20\n\naws lambda invoke --function-name order-worker \\\n  --cli-binary-format raw-in-base64-out \\\n  --payload '{\"Records\":[]}' out.json",
        "explanation": "Not run: it needs an AWS account, a role, a zip of your code and a queue (the ARNs are placeholders). It creates the function with a 30 second timeout, connects it to SQS with batch size 10 and partial-batch reporting, and limits concurrency to 20 to protect a downstream database. Check that the runtime name is currently supported before using it, since AWS retires old runtimes. In real projects this is Terraform or SAM, deployed by CI."
      }
    ],
    "howItWorks": "When an event arrives, the Lambda service looks for an idle **warm** execution environment for that function version. If one exists, your handler is invoked in it. If not, Lambda creates one: it fetches your code package or image, starts the language runtime, runs your init code, then invokes the handler. After the handler returns the environment is kept for a while, then frozen or discarded. You are not told when.\n\nFor **synchronous** invokes the caller waits and gets the result or error. For **asynchronous** invokes Lambda queues the event internally, invokes the function, retries on error and finally uses the configured failure destination. For **event source mappings** (SQS, Kinesis, DynamoDB streams) a poller managed by Lambda reads batches from the source, invokes your function, and deletes or checkpoints only on success, which is where redelivery and partial batch responses come from.\n\nThrottling happens when concurrency demand exceeds the function's reserved limit or the account limit: synchronous callers receive a throttle error, async events are retried for a period, and queue pollers back off. Logs go to CloudWatch Logs with a `START`, `END` and `REPORT` line per invocation (duration, billed duration, memory used, and an init duration on cold starts), which is the quickest way to see cold starts and right-size memory.",
    "diagram": "  Event sources                      Lambda service\n  +--------------+  sync        +---------------------------+\n  | API Gateway  |------------->|  warm environment free?   |\n  +--------------+              |    yes -> run handler     |\n  +--------------+  async       |    no  -> COLD START:     |\n  | S3 / SNS     |--(retries)-->|      fetch code           |\n  +--------------+              |      start runtime        |\n  +--------------+  batch       |      run init code        |\n  | SQS queue    |<--poller---->|      run handler          |\n  +--------------+  (redeliver  +------------+--------------+\n        |          on error)                  |\n        v                                     v\n  DLQ after N receives              CloudWatch logs + metrics\n                                    (duration, errors, throttles)",
    "whyItExists": "Many tasks are small, bursty and event-driven: resize an uploaded image, receive a webhook, process a message. Running a server for them means paying for idle time and operating, patching and scaling it. Lambda turns that into pay-per-use with scaling handled for you, so a team can ship an integration in an afternoon and hand it over with little to operate. The trade-offs are real: cold starts, a maximum run time, at-least-once delivery that forces idempotent code, hard-to-reproduce local behaviour, and cost that can exceed a container for steady high-volume traffic. The alternatives are containers on ECS or EC2 for steady, long or specialised workloads.",
    "whenToUse": "Use Lambda for event-driven glue (S3 uploads, webhooks, scheduled jobs, queue workers), spiky or low-volume APIs, and fast prototypes that must become production quickly. It suits an FDE handover well because the customer operates almost nothing. Choose it when each unit of work is short, independent and can tolerate a retry. For queue consumers, pair it with a DLQ, a concurrency cap and idempotent processing from day one.",
    "whenNotToUse": "Avoid Lambda for work longer than its timeout or that needs a persistent connection (long WebSockets without a managed gateway), for steady high-throughput services where an always-on container is cheaper and simpler to profile, and for latency-critical paths where cold starts cannot be managed. Avoid it when the code needs unusual system dependencies that do not fit a package or container image, or when strict portability across clouds matters. Do not use it as a database or a place to keep state. ECS on Fargate or EC2 is the usual alternative.",
    "commonMistakes": [
      "Writing handlers that are not idempotent, so retries and redeliveries duplicate payments, emails or records. Record an idempotency key in durable storage with a conditional write.",
      "Keeping the dedupe record or other important state in memory or `/tmp`, which disappears when the environment is recycled.",
      "Setting the function timeout longer than the SQS visibility timeout, so messages reappear while the first attempt is still running and get processed twice.",
      "Throwing on one bad message and retrying the whole batch, without returning partial batch failures or setting up a dead-letter queue and maxReceiveCount.",
      "Creating SDK clients and database connections inside the handler on every call, which wastes time and exhausts database connections. Initialise once outside the handler.",
      "Attaching every function to a VPC 'for safety' and then wondering why calls time out: without a NAT or endpoints a VPC function cannot reach the internet or AWS APIs, and cold starts and subnet IP use are affected.",
      "Letting a function trigger itself (writing to the bucket it listens on) or scale without a cap, creating loops or overloading a downstream database. Separate prefixes and set reserved concurrency."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Understand: explain cold start versus warm start and what runs outside versus inside the handler. Classify these event sources as synchronous, asynchronous or polling: API Gateway, S3 upload, SQS, EventBridge schedule. Say what happens on an error in each case."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement: take the cold-start model and replace the in-memory `processed` map with a fake durable store object that survives `recycleEnvironment`, using a conditional put (fails if the key exists). Prove with asserts that a duplicate delivered after a recycle is not processed twice and that two concurrent identical messages result in one effect."
      },
      {
        "difficulty": "Medium",
        "prompt": "Apply in a project: build a webhook receiver for a customer's order system as a handler (verify the signature, validate the JSON, write the order idempotently by order ID, return fast). Run it locally with fake events, and write the Terraform or SAM template as a sketch labelled not applied."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: with fake SQS events test these cases and record the outcome and the fix: duplicate delivery, one poison message in a batch of ten, a timeout halfway through a batch, a malformed payload, and a burst that would exceed what the database tolerates (simulate concurrency with a counter and show the cap). State which AWS settings enforce each fix."
      },
      {
        "difficulty": "Hard",
        "prompt": "Document: write the one-page runbook for the function. It must cover what triggers it, the idempotency key and where it is stored, timeout, memory, concurrency cap and the reason for each, where the DLQ is and how to replay it safely, which alarms exist (errors, throttles, DLQ depth, duration), how to roll back a deployment, and who owns the execution role."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a cold start and how do you reduce it?",
        "answer": "It is the extra latency when Lambda creates a new execution environment: fetching code, starting the runtime and running init code before the handler. Reduce it with smaller packages, less work at init, a lighter runtime, avoiding a VPC attachment unless needed, and provisioned concurrency for latency-critical paths. I would measure init duration and p99 first, since many functions do not need it."
      },
      {
        "question": "Why must Lambda handlers be idempotent?",
        "answer": "Event sources deliver at least once: async invokes are retried, and queue messages are redelivered after errors or timeouts, so the same event can arrive twice. If the handler is not safe to repeat, you get duplicate charges or records. I use an idempotency key (message or business ID) recorded with a conditional write in durable storage."
      },
      {
        "question": "An SQS-triggered function fails on one message in a batch of ten. What happens and what do you do?",
        "answer": "Without partial batch response the whole batch returns to the queue and the nine good messages are processed again. Enable ReportBatchItemFailures and return the failed message IDs, make processing idempotent, and configure a DLQ with maxReceiveCount so a poison message eventually stops retrying and raises an alert."
      },
      {
        "question": "How do you stop a Lambda burst from overwhelming a database?",
        "answer": "Cap concurrency with reserved concurrency or the event source mapping's maximum concurrency, reuse connections created in init code, and for relational databases put a connection pooler such as RDS Proxy in front. Also buffer with a queue so the rate of work becomes something the database can handle."
      },
      {
        "question": "Lambda or ECS for a new service?",
        "answer": "Lambda for short, event-driven or spiky work where I want almost no operations; ECS on Fargate for steady HTTP services, long-running work, larger dependencies or easier local reproduction. Cost and latency cross over at sustained high volume, so I estimate with real numbers and current pricing, not intuition."
      },
      {
        "question": "What state can you keep in a Lambda function?",
        "answer": "Anything that is safe to lose: caches, SDK clients, connections, loaded config in globals, and scratch files in /tmp. They survive across warm invocations in one environment but not across environments or recycles. Anything that must persist or be shared lives in S3, DynamoDB, a database or a queue."
      },
      {
        "question": "A customer reports an order was charged twice. The charge ran in a Lambda behind SQS. How do you investigate and fix?",
        "answer": "Find both invocations by message ID in CloudWatch Logs and see why: a timeout, an error after the charge, or a visibility timeout shorter than the run time. Fix by making the charge idempotent with the order ID as the key (and pass an idempotency key to the payment provider if it supports one), fix the timeouts, enable partial batch failures and add alerts. Then reconcile and refund the existing duplicates."
      },
      {
        "question": "Your function times out at the configured limit on large files. What are the options?",
        "answer": "First check whether memory (and so CPU) is the bottleneck and measure. If the work genuinely exceeds the maximum time, split it (S3 ranges, fan out through a queue, Step Functions) or move it to ECS or a batch service that has no 15 minute cap. Raising the timeout alone only hides a design problem and risks queue redelivery."
      }
    ],
    "relatedTopics": [
      "sqs-and-sns",
      "aws-iam",
      "cloudwatch",
      "aws-s3",
      "aws-ecs-and-ecr"
    ],
    "keywords": [
      "lambda",
      "serverless",
      "cold start",
      "idempotency",
      "sqs",
      "concurrency",
      "event-driven",
      "dlq"
    ]
  },
  {
    "id": "sqs-and-sns",
    "title": "SQS and SNS",
    "level": "intermediate",
    "description": "Phase 6 (Cloud and infrastructure): decoupling services with queues (SQS) and publish/subscribe messaging (SNS), and living with at-least-once delivery.",
    "explanation": "A **message queue** is a buffer between two programs. The **producer** writes a message ('charge order 42') and moves on; a **consumer** reads it later, at its own speed. **SQS** (Simple Queue Service) is AWS's managed queue. **SNS** (Simple Notification Service) is **publish/subscribe** (pub/sub): a publisher sends one message to a **topic**, and SNS pushes a copy to every subscriber (SQS queues, Lambda functions, HTTPS endpoints, email).\n\nWhy this matters for a forward deployed engineer: customer systems are slow, flaky and have office-hours maintenance windows. If your service calls theirs synchronously, their outage becomes yours. A queue turns 'must succeed right now' into 'will succeed eventually, and we can see how far behind we are'.\n\nThe mental model for SQS has three states for a message: **available** (waiting), **in flight** (a consumer received it and it is temporarily hidden), and **deleted** (the consumer confirmed it is done). The key mechanism is the **visibility timeout**: when a consumer receives a message, SQS hides it for N seconds. If the consumer calls delete within that time, the message is gone. If it crashes, hangs or is just too slow, the timeout expires and the message becomes available again for another consumer. This is how SQS gives you retries for free, and it is also why you will see duplicates.\n\n**Delivery guarantees you must memorize:**\n- **Standard queues** are **at-least-once** with best-effort ordering: a message may be delivered twice, and messages may arrive out of order. Throughput is very high.\n- **FIFO queues** keep order within a **message group** (`MessageGroupId`) and de-duplicate sends that share a `MessageDeduplicationId` within a short window. Throughput is lower, and one slow message blocks the rest of its group.\n- Neither gives you 'exactly once' side effects in your own database or in the customer's API. Only **idempotent consumers** (running twice has the same effect as once) give you that.\n\n**Dead-letter queues (DLQ).** A **redrive policy** says 'after `maxReceiveCount` failed receives, move the message to another queue'. Without it, a **poison message** (one that always fails, such as malformed JSON) is retried forever, burning compute and, on FIFO, blocking its group. The DLQ must be the same type as the source queue. Put an alarm on the DLQ depth: a DLQ nobody watches is just a slower way of losing data. Most teams also keep a documented way to **redrive** messages back to the source queue after the bug is fixed.\n\n**SNS plus SQS fan-out.** One event ('order placed') often needs several reactions (billing, email, analytics). Publish once to an SNS topic and subscribe one SQS queue per consumer. Each service now has its own buffer, its own retry behavior and its own DLQ, and adding a new consumer touches no existing code. SNS **filter policies** let a subscriber receive only messages whose attributes match, and **raw message delivery** hands the original body to the queue instead of the SNS JSON envelope. The queue's access policy must allow the topic to send to it, a very common setup bug.\n\n**Other settings a senior knows:** **long polling** (`WaitTimeSeconds` up to 20) cuts empty responses and cost versus short polling; **message retention** is configurable (default of days, with a maximum) and messages older than it are silently dropped; **delay queues** postpone delivery; messages have a size cap, so large payloads go in S3 with a pointer in the message (check the current limit rather than trusting memory). With Lambda as the consumer, set the queue visibility timeout comfortably above the function timeout (AWS guidance is a multiple of it), and use **partial batch responses** so one bad record does not force the whole batch to retry.\n\n**What actually goes wrong in production:**\n1. **Duplicate processing.** A handler takes longer than the visibility timeout, or crashes after the side effect but before delete. Result: the customer is charged twice. Fix: make handlers idempotent with a business key (order id) recorded in the same database transaction as the effect, or a conditional write; and set the timeout from measured processing time, extending it (`ChangeMessageVisibility`) for long jobs.\n2. **Poison message loop.** One malformed message fails forever. Fix: DLQ with a small `maxReceiveCount`, validate input at the top of the handler, alarm on DLQ depth, and keep the failing body for diagnosis.\n3. **Backlog grows silently.** The consumer is down or slow and nobody notices for days, then messages expire. Fix: alarm on `ApproximateAgeOfOldestMessage` and queue depth, and set retention longer than your worst plausible outage.\n4. **Ordering assumed.** 'Update' arrives before 'create' on a standard queue. Fix: carry a version or timestamp in the message and ignore stale updates, or use FIFO with a sensible group id, accepting the throughput limit.\n5. **Fan-out silently broken.** The SNS subscription exists but the queue policy denies it, or a filter policy drops everything. Fix: test end to end after every infra change and alarm on subscription delivery failures and on queues that go quiet when they should not.",
    "analogy": "SQS is a ticket line at a busy counter: tickets wait their turn, and a clerk who walks away without finishing leaves the ticket on the counter for someone else. SNS is a loudspeaker in a building: one announcement, and every department that subscribed hears it.",
    "examples": [
      {
        "title": "A queue with visibility timeout and a dead-letter queue (runnable model, offline)",
        "code": "class Queue {\n  constructor(visibilityTimeout, maxReceives, dlq) {\n    Object.assign(this, { visibilityTimeout, maxReceives, dlq, messages: [], nextId: 1 });\n  }\n  send(body) {\n    this.messages.push({ id: this.nextId++, body, receives: 0, hiddenUntil: 0 });\n  }\n  receive(now) {\n    const message = this.messages.find((m) => m.hiddenUntil <= now);\n    if (!message) return null;\n    if (this.dlq && message.receives >= this.maxReceives) {\n      this.delete(message.id);\n      this.dlq.send(message.body);\n      return this.receive(now);\n    }\n    message.receives++;\n    message.hiddenUntil = now + this.visibilityTimeout;\n    return message;\n  }\n  delete(id) {\n    this.messages = this.messages.filter((m) => m.id !== id);\n  }\n}\nconst dlq = new Queue(30, 5, null);\nconst orders = new Queue(30, 3, dlq);\norders.send(\"order-1\");\norders.send(\"poison\");\nfor (let now = 0; now <= 200; now += 31) {\n  const message = orders.receive(now);\n  if (!message) continue;\n  try {\n    if (message.body === \"poison\") throw new Error(\"cannot parse\");\n    orders.delete(message.id);\n    console.log(now, \"done\", message.body);\n  } catch (error) {\n    console.log(now, \"failed\", message.body, \"attempt\", message.receives);\n  }\n}\nconsole.log(\"main:\", orders.messages.length, \"dlq:\", dlq.messages.map((m) => m.body));",
        "explanation": "This is a small in-memory model of SQS semantics, not the real service. Time is a number the loop passes in, so you can see the visibility timeout without waiting. The healthy message is deleted on success. The poison message is received three times, never deleted, and on the next receive it is moved to the DLQ instead of being retried again.",
        "walkthrough": [
          {
            "code": "send(body) { this.messages.push({ id: this.nextId++, body, receives: 0, hiddenUntil: 0 }); }",
            "explanation": "Every message tracks how many times it was received and until what time it is hidden. hiddenUntil 0 means available now."
          },
          {
            "code": "const message = this.messages.find((m) => m.hiddenUntil <= now);",
            "explanation": "A consumer can only see messages whose hiding period has ended. This is the whole visibility timeout idea."
          },
          {
            "code": "message.receives++;\nmessage.hiddenUntil = now + this.visibilityTimeout;",
            "explanation": "Receiving does not remove the message. It counts the attempt and hides the message, so another consumer will not grab it while this one works."
          },
          {
            "code": "if (this.dlq && message.receives >= this.maxReceives) {\n  this.delete(message.id);\n  this.dlq.send(message.body);",
            "explanation": "This is the redrive policy. After maxReceives attempts the message is moved to the dead-letter queue instead of looping forever."
          },
          {
            "code": "if (message.body === \"poison\") throw new Error(\"cannot parse\");\norders.delete(message.id);",
            "explanation": "Deleting is the consumer's acknowledgement. If the handler throws, delete is skipped and the message reappears after the timeout, which is how retries happen."
          }
        ]
      },
      {
        "title": "Duplicate delivery and an idempotent consumer (runnable, failure case)",
        "code": "const processed = new Set();\nconst charges = [];\n\nfunction chargeNaive(message) {\n  charges.push(message.orderId);\n  return \"charged\";\n}\n\nfunction chargeIdempotent(message) {\n  if (processed.has(message.messageKey)) return \"skipped duplicate\";\n  charges.push(message.orderId);\n  processed.add(message.messageKey);\n  return \"charged\";\n}\n\nconst message = { messageKey: \"order-42-payment\", orderId: 42 };\nconst deliveries = [message, message];\n\nfor (const delivery of deliveries) chargeNaive(delivery);\nconsole.log(\"naive charges:\", charges.length);\n\ncharges.length = 0;\nfor (const delivery of deliveries) console.log(chargeIdempotent(delivery));\nconsole.log(\"idempotent charges:\", charges.length);",
        "explanation": "The same message is delivered twice, as happens when a handler outlives its visibility timeout. The naive handler charges twice. The idempotent one remembers a business key. In production that memory must be durable and updated atomically with the effect (same database transaction, or a conditional write that fails if the key exists). An in-memory Set, as here, is lost on restart and not shared between consumers."
      },
      {
        "title": "Queue with a DLQ, plus SNS fan-out (AWS CLI, not run)",
        "language": "bash",
        "code": "DLQ_URL=$(aws sqs create-queue --queue-name orders-dlq --query QueueUrl --output text)\nDLQ_ARN=$(aws sqs get-queue-attributes --queue-url \"$DLQ_URL\" \\\n  --attribute-names QueueArn --query Attributes.QueueArn --output text)\n\naws sqs create-queue --queue-name orders --attributes '{\n  \"VisibilityTimeout\": \"60\",\n  \"ReceiveMessageWaitTimeSeconds\": \"20\",\n  \"RedrivePolicy\": \"{\\\"deadLetterTargetArn\\\":\\\"'\"$DLQ_ARN\"'\\\",\\\"maxReceiveCount\\\":\\\"3\\\"}\"\n}'\n\nTOPIC_ARN=$(aws sns create-topic --name order-events --query TopicArn --output text)\naws sns subscribe --topic-arn \"$TOPIC_ARN\" --protocol sqs \\\n  --notification-endpoint \"$ORDERS_QUEUE_ARN\" \\\n  --attributes RawMessageDelivery=true\naws sns publish --topic-arn \"$TOPIC_ARN\" --message '{\"orderId\": 42}'",
        "explanation": "Not run: it needs an AWS account and the placeholders ORDERS_QUEUE_ARN must be set first. The queue also needs an access policy that lets the topic send messages to it, otherwise the subscription exists but nothing arrives. Prefer defining all of this in Terraform so it is reviewable."
      }
    ],
    "howItWorks": "A producer calls SendMessage. SQS stores the message redundantly across multiple servers and returns once it is durable. A consumer calls ReceiveMessage (ideally with long polling) and gets up to a batch of messages plus a **receipt handle** for each. The messages stay in the queue but are hidden for the visibility timeout. The consumer processes each one and calls DeleteMessage with its receipt handle; only then is the message removed.\n\nEach receive increments the message's receive count. When the count passes `maxReceiveCount`, SQS moves the message to the DLQ. If nothing deletes a message before the retention period ends, it is dropped.\n\nSNS is a different shape: a **topic** holds a list of subscriptions. Publish evaluates each subscription's filter policy and pushes a copy to the ones that match, retrying delivery to each subscriber on its own schedule. SNS does not store messages for slow consumers the way a queue does, which is why the pattern is SNS then SQS: the queue is the durable buffer.",
    "diagram": "Producer --> [ SNS topic: order-events ]\n                   |            |\n          filter ok |            | filter ok\n                   v            v\n            [ SQS billing ] [ SQS email ]\n                   |            |\n              consumer A    consumer B\n                   |\n     receive -> hidden for visibility timeout\n        | delete within timeout?\n        |-- yes -> message gone\n        '-- no  -> reappears, receives + 1\n                     |\n          receives > maxReceiveCount?\n                     |-- yes -> [ DLQ ] -> alarm + redrive\n                     '-- no  -> retried",
    "whyItExists": "Direct service-to-service calls couple availability: if B is slow, down or deploying, A fails or waits. A queue lets A hand off work and continue, absorbs traffic spikes so B is not overwhelmed, and gives retries and a record of backlog. SNS exists so a publisher does not need to know who cares about an event. The cost is that you give up an immediate answer and take on eventual consistency and duplicates.",
    "whenToUse": "Use SQS for background jobs, spike smoothing, retrying calls to unreliable customer systems, and buffering between a fast producer and a slow consumer. Use SNS with SQS when one event has several independent consumers, or when you will add consumers later. Use FIFO only when order within a key truly matters (per-account updates) and you can accept lower throughput.",
    "whenNotToUse": "When the caller needs the result now (a user waiting on a price), use a direct API call, and handle its failures with timeouts and retries. For replayable event history with many readers at their own offsets, a log-style service such as Kinesis or Kafka fits better than SQS, which deletes on consume. For workflows with branching, waiting and compensation, a state machine service such as Step Functions is clearer than chaining queues by hand.",
    "commonMistakes": [
      "Not deleting the message after success, so it reappears and is processed repeatedly.",
      "Setting the visibility timeout shorter than real processing time, creating duplicates under load; and for Lambda consumers, leaving it below the function timeout.",
      "No DLQ, or a DLQ with no alarm, so failures vanish or loop quietly.",
      "Assuming exactly-once and ordered delivery on a standard queue, then double-charging or applying updates out of order.",
      "Recording 'processed' after the side effect outside a transaction, so a crash between the two still produces a duplicate.",
      "Putting large payloads in messages instead of storing them in S3 and sending a reference.",
      "Using short polling with many idle consumers, paying for empty receives, instead of long polling."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Without code, draw the lifecycle of one SQS message (available, in flight, deleted) and mark where the visibility timeout, the receive count and the DLQ move happen. Then classify these as 'use SQS', 'use SNS plus SQS' or 'use a direct call': send a welcome email, show a live price, notify billing and analytics of a signup."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the runnable queue model with a changeVisibility(id, now, seconds) method and a consumer whose processing time exceeds the timeout. Show that a duplicate appears, then show it disappears when you extend visibility during the work."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: an order-intake service receiving webhooks from a customer system. The webhook handler only validates and enqueues; a worker calls the customer's slow ERP API. Implement it locally with the queue model or a local SQS-compatible emulator, with an idempotency key from the webhook id and a DLQ after three attempts."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: send malformed JSON, kill the worker mid-message, deliver the same message twice in parallel, and stop the worker for longer than retention (in the model, simulate with time). For each, write down what you observed, which alarm should have fired, and the fix. Include the redrive procedure for the DLQ."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook for 'queue backlog or DLQ alarm'. It must contain: the metrics and alarm thresholds (age of oldest message, depth, DLQ depth), how to inspect a failed message safely without leaking customer data, how to decide between fix-and-redrive versus discard, who is paged, and the idempotency guarantee consumers must keep."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between SQS and SNS?",
        "answer": "SQS is a pull-based queue that stores messages until a consumer deletes them; each message is handled by one consumer of that queue. SNS is push-based pub/sub: one publish is delivered to every subscriber and SNS does not buffer for a slow one. They are often combined: SNS fans out to one SQS queue per consumer so each gets its own durable buffer."
      },
      {
        "question": "What is the visibility timeout and how do you choose it?",
        "answer": "It is how long a received message stays hidden from other consumers. Choose it above the worst realistic processing time, based on measurement, and extend it for long jobs rather than setting it huge, because a huge value delays retries after a crash. For Lambda consumers keep it well above the function timeout."
      },
      {
        "question": "A standard queue delivered the same message twice and a customer was double-charged. What do you do?",
        "answer": "First, refund and stop the bleeding. Then recognize this is expected behavior of at-least-once delivery, so the fix is in the consumer: an idempotency key (order or payment id) checked and recorded atomically with the charge, plus passing that key to the payment provider if it supports idempotency. Also check whether processing exceeded the visibility timeout, which made duplicates frequent."
      },
      {
        "question": "When would you pick FIFO over standard?",
        "answer": "When order within an entity matters and you cannot tolerate out-of-order application, for example sequential updates to one account, and when the lower throughput is acceptable. I would still make consumers idempotent, and choose a message group id that spreads load, because one slow message blocks its whole group."
      },
      {
        "question": "What is a dead-letter queue and what makes one useful?",
        "answer": "It collects messages that exceeded maxReceiveCount so they stop blocking healthy traffic and can be inspected. It is only useful with an alarm on its depth, retention long enough to investigate, and a tested redrive path. Without those it is just a place data goes to be forgotten."
      },
      {
        "question": "Messages seem to disappear from a queue. Where do you look?",
        "answer": "Check the DLQ and the redrive policy, then retention (messages are dropped when they age out), then whether a consumer is deleting messages before real success, for example deleting before the work completes. Also check for a second consumer reading the same queue, and for the SNS queue policy and filter policy if the messages never arrive at all."
      },
      {
        "question": "How do you make a Lambda SQS consumer robust to one bad record in a batch?",
        "answer": "Enable partial batch responses so the function reports only the failed message ids and the rest are deleted. Without it, one failure makes the whole batch return and good records are retried and duplicated. Combine it with a DLQ and idempotent handling."
      },
      {
        "question": "A customer wants 'real-time' but their ERP is down for hours each night. How do you design the integration?",
        "answer": "Accept requests synchronously into a queue so the caller is never blocked, and let workers drain it against the ERP with retry and backoff. Retention must exceed the longest outage, I alarm on message age rather than only depth, and I tell the customer honestly that the result is eventually consistent, with a status endpoint so users can see pending work."
      }
    ],
    "relatedTopics": [
      "aws-lambda",
      "cloudwatch",
      "aws-iam",
      "terraform"
    ],
    "keywords": [
      "sqs",
      "sns",
      "queue",
      "pub/sub",
      "dlq",
      "visibility timeout",
      "idempotency"
    ]
  },
  {
    "id": "cloudwatch",
    "title": "CloudWatch",
    "level": "intermediate",
    "description": "Phase 6 (Cloud and infrastructure): collecting logs and metrics in AWS, alerting on user-visible symptoms, and avoiding noisy or silent alarms.",
    "explanation": "**Observability** is being able to answer 'what is my system doing and why?' from the outside. In AWS the built-in service for this is **CloudWatch**, with three main parts: **Logs** (text events), **Metrics** (numbers over time) and **Alarms** (rules that watch a metric and act). A fourth habit ties them together: **dashboards** and a clear idea of who gets woken up.\n\n**Logs.** Applications write to stdout or a logging library; Lambda and ECS (with the right log driver) ship that to a **log group**, which contains **log streams** (one per function instance or container). Two facts bite everyone: log groups are commonly created with **no expiry**, so you pay to keep logs forever until you set a retention period; and you pay for ingestion, so chatty debug logging in a hot path is a cost bug. **Logs Insights** lets you query logs with a small query language, and **metric filters** turn matching log lines into metrics (for example, count lines containing an error level).\n\n**Metrics.** A metric belongs to a **namespace** (`AWS/Lambda`, or your own like `Orders`), has a **name**, and is sliced by **dimensions** (key-value pairs such as `FunctionName`). Each unique combination of namespace, name and dimensions is a separate time series. Statistics such as Sum, Average, Maximum and percentiles (p99) are computed over a **period** (for example 60 or 300 seconds). Most AWS services publish metrics automatically at a coarse resolution; for your own numbers you publish custom metrics, and the **Embedded Metric Format** lets you emit them from a structured log line. Beware of high-cardinality dimensions such as user id or request id: each value creates a new metric and a new bill, and the chart becomes useless.\n\n**Alarms.** An alarm watches one metric (or a math expression over several) and is in one of three states: **OK**, **ALARM** or **INSUFFICIENT_DATA**. It evaluates the most recent `EvaluationPeriods` periods and goes to ALARM if at least `DatapointsToAlarm` of them breach the threshold (the 'M out of N' rule, which stops one blip from paging someone). **Treat missing data** decides what happens when no data arrives: `missing`, `notBreaching`, `breaching` or `ignore`. This one setting causes more silent failures than any other, because a dead service emits nothing, and 'no data' may look healthy. The alarm's action is usually an **SNS** topic that notifies people or triggers automation.\n\n**What to alert on.** Alert on symptoms a user feels, not on every cause. The common starting set is the four golden signals: **latency**, **traffic**, **errors** and **saturation** (how full the resource is: queue age, CPU, connections, memory). Use averages for 'how busy' and **percentiles for latency**: an average can look healthy while 2 percent of users wait seconds, as the second example shows. Every alarm should have an owner and a documented first action; if a page does not need a human, make it a ticket or a dashboard.\n\n**Cost and ownership as a forward deployed engineer.** Customers often already run Datadog, Grafana or Splunk. Do not build a second monitoring world: ship logs and metrics where their on-call already looks, or at least forward alarms to their paging tool. When you hand a system over, the alarm list with owners and runbook links is part of the deliverable.\n\n**What actually goes wrong in production:**\n1. **Alarm never fires because data is missing.** The Lambda stopped being invoked, so the Errors metric has no points and the alarm sits at INSUFFICIENT_DATA or OK. Fix: alarm on absence of success (invocations or a heartbeat metric below a minimum) and choose `breaching` for 'no data means broken' metrics.\n2. **Alert fatigue.** Alarms flap on single spikes, so people mute the channel and miss the real one. Fix: use M-out-of-N, longer periods, and delete alarms nobody acted on.\n3. **Average hides the tail.** Latency alarm on Average never fires while p99 is terrible. Fix: alarm on p95 or p99 and on error rate.\n4. **Secrets or personal data in logs.** A debug line prints a token or a customer record, and now it is replicated, searchable and retained. Fix: redact at the logging layer, avoid logging payloads, set retention, and restrict who can read the group.\n5. **Cost surprise.** Verbose logs with infinite retention, or a custom metric with a user-id dimension. Fix: set retention on every group (ideally in Terraform), sample debug logs, and review dimensions before publishing.",
    "analogy": "CloudWatch is a car's dashboard and black box in one: logs are the recorder of what happened, metrics are the gauges, and alarms are the warning lights. A warning light that comes on for every bump gets ignored, and one that stays dark because the sensor died is worse.",
    "examples": [
      {
        "title": "Evaluating a metric alarm, including missing data (runnable model, offline)",
        "code": "function evaluate(points, config) {\n  const { threshold, evaluationPeriods, datapointsToAlarm, treatMissing } = config;\n  const window = points.slice(-evaluationPeriods);\n  if (window.every((value) => value === null) && treatMissing === \"missing\") {\n    return \"INSUFFICIENT_DATA\";\n  }\n  const breaching = window.filter((value) => {\n    if (value === null) return treatMissing === \"breaching\";\n    return value > threshold;\n  }).length;\n  return breaching >= datapointsToAlarm ? \"ALARM\" : \"OK\";\n}\n\nconst base = { threshold: 80, evaluationPeriods: 3, datapointsToAlarm: 2 };\nconst cases = [\n  [\"two of three high\", [70, 85, 90], \"missing\"],\n  [\"single spike\", [70, 85, 60], \"missing\"],\n  [\"no data, missing\", [null, null, null], \"missing\"],\n  [\"no data, notBreaching\", [null, null, null], \"notBreaching\"],\n  [\"no data, breaching\", [null, null, null], \"breaching\"],\n];\nfor (const [label, points, treatMissing] of cases) {\n  console.log(label.padEnd(24), evaluate(points, { ...base, treatMissing }));\n}",
        "explanation": "A simplified model of how CloudWatch decides an alarm state, not the exact service algorithm. It shows two ideas: M-out-of-N (2 of the last 3 periods) ignores a single spike, and the missing-data policy decides whether a silent service looks fine or alarms. For a metric that should always report, a dead source is an emergency, so 'breaching' is often the right choice.",
        "walkthrough": [
          {
            "code": "const window = points.slice(-evaluationPeriods);",
            "explanation": "Only the most recent N periods are considered. Older data does not matter to the current state."
          },
          {
            "code": "if (window.every((value) => value === null) && treatMissing === \"missing\") return \"INSUFFICIENT_DATA\";",
            "explanation": "When every period is empty and the policy is the default, the alarm cannot judge, so it reports INSUFFICIENT_DATA rather than OK."
          },
          {
            "code": "if (value === null) return treatMissing === \"breaching\";",
            "explanation": "With 'breaching', an empty period counts as a bad datapoint. With 'notBreaching', it counts as good."
          },
          {
            "code": "return value > threshold;",
            "explanation": "A real datapoint breaches only when it crosses the threshold in the configured direction (here, greater than)."
          },
          {
            "code": "return breaching >= datapointsToAlarm ? \"ALARM\" : \"OK\";",
            "explanation": "The M-out-of-N rule: one bad period is not enough when two are required, which is how you avoid paging on a blip."
          }
        ]
      },
      {
        "title": "Average versus p99 latency (runnable, failure case)",
        "language": "python",
        "code": "import random\n\nrandom.seed(7)\nlatencies_ms = [random.uniform(80, 120) for _ in range(980)]\nlatencies_ms += [random.uniform(4000, 6000) for _ in range(20)]\n\n\ndef percentile(values, p):\n    ordered = sorted(values)\n    index = max(0, round(p / 100 * len(ordered)) - 1)\n    return ordered[index]\n\n\naverage = sum(latencies_ms) / len(latencies_ms)\np99 = percentile(latencies_ms, 99)\nthreshold_ms = 500\n\nprint(\"average ms:\", round(average))\nprint(\"p99 ms:\", round(p99))\nprint(\"alarm on average:\", average > threshold_ms)\nprint(\"alarm on p99:\", p99 > threshold_ms)",
        "explanation": "Two percent of requests are very slow. The average stays under the threshold, so an alarm on Average stays green while one user in fifty waits several seconds. The p99 alarm fires. CloudWatch can alarm on percentile statistics for supported metrics, so choose p95 or p99 for latency."
      },
      {
        "title": "Retention, an error metric filter and an alarm (AWS CLI, not run)",
        "language": "bash",
        "code": "aws logs put-retention-policy \\\n  --log-group-name /aws/lambda/orders --retention-in-days 30\n\naws logs put-metric-filter \\\n  --log-group-name /aws/lambda/orders \\\n  --filter-name app-errors \\\n  --filter-pattern '{ $.level = \"error\" }' \\\n  --metric-transformations \\\n    metricName=AppErrors,metricNamespace=Orders,metricValue=1\n\naws cloudwatch put-metric-alarm \\\n  --alarm-name orders-app-errors \\\n  --namespace Orders --metric-name AppErrors \\\n  --statistic Sum --period 60 \\\n  --evaluation-periods 5 --datapoints-to-alarm 3 \\\n  --threshold 5 --comparison-operator GreaterThanOrEqualToThreshold \\\n  --treat-missing-data notBreaching \\\n  --alarm-actions \"$ONCALL_TOPIC_ARN\"",
        "explanation": "Not run: it needs an AWS account, a log group that emits JSON lines with a level field, and an SNS topic ARN in ONCALL_TOPIC_ARN. Here notBreaching is right because 'no error lines' means healthy; pair it with a separate alarm on missing invocations so a dead function is still caught. Define these in Terraform so retention and alarms are not forgotten."
      }
    ],
    "howItWorks": "AWS services publish metrics to CloudWatch automatically. Your code or runtime writes log events to a log group through the service integration or an agent. Both are stored with a timestamp. A **metric filter** scans incoming log events and increments a metric when the pattern matches.\n\nAn alarm evaluates on a schedule: it fetches the metric statistic for each period in its window, compares each datapoint with the threshold, applies the missing-data rule and the M-out-of-N rule, and moves between OK, ALARM and INSUFFICIENT_DATA. **State changes**, not every evaluation, trigger the alarm actions (SNS publish, auto scaling, and so on). Metrics are not instantaneous: there is delay between an event and a datapoint, so alarms are minutes behind, not seconds.",
    "diagram": "app / Lambda / ECS            AWS services\n     |  stdout / logger            | automatic metrics\n     v                             v\n[ Log group ] --metric filter--> [ Metrics ]\n     |                           (namespace, name, dimensions)\n     | Logs Insights query            |\n     v                                v\n  debugging                    [ Alarm ] OK / ALARM / NO DATA\n                                      |\n                       state change   v\n                              [ SNS topic ]\n                              |      |      |\n                           email   pager   Lambda\n                                      |\n                                  runbook",
    "whyItExists": "Distributed systems fail in ways you cannot reproduce by staring at code. You need a record of what happened and a signal when behavior changes, ideally before the customer calls. CloudWatch exists so every AWS service has monitoring without you running a monitoring stack. The trade-off is that it is AWS-specific, its query and dashboard tools are less rich than dedicated products, and its bills grow with volume and cardinality.",
    "whenToUse": "Use it on every AWS deployment: set log retention, alarm on error rate, latency percentile, saturation (queue age, CPU, connections) and on absence of expected activity. It is the lowest-friction choice for Lambda, ECS and managed services when the customer has no monitoring platform.",
    "whenNotToUse": "If the customer already has Datadog, Grafana, New Relic or Splunk with an on-call process, forward data there rather than creating a parallel system that nobody watches. For deep distributed tracing across services, add a tracing tool (X-Ray or OpenTelemetry) rather than stretching logs. Do not use metrics for per-user or per-request detail; that belongs in logs or traces.",
    "commonMistakes": [
      "Leaving log retention at 'never expire', so logs keep costing money and keep sensitive data around.",
      "Alarming on Average latency and missing the tail that users actually feel.",
      "Ignoring the missing-data setting, so a crashed service looks healthy or stays in INSUFFICIENT_DATA.",
      "Creating alarms nobody owns, or that flap on single spikes, until the channel is muted.",
      "Logging secrets, tokens or full customer payloads.",
      "Adding high-cardinality dimensions such as user id to custom metrics.",
      "Only alarming on causes (CPU high) and not on user-visible symptoms (error rate, latency)."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain in your own words the difference between a log, a metric and an alarm, and give one example of each for a Lambda function that processes orders. Then say what INSUFFICIENT_DATA means and why it is not the same as OK."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the runnable alarm model with the 'ignore' policy (keep the previous state) and a check for the case where only some periods are missing. Write five cases and assert the expected state for each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: instrument a small order-processing service (or the queue model from the SQS topic). Emit one JSON log line per order with level, orderId and durationMs, define the error metric filter and latency alarm in CLI or Terraform, and write the Logs Insights query that finds the slowest ten orders."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: stop the traffic source, raise latency for 2 percent of requests, emit a log line containing a fake token, and produce a single-sample spike. For each, state whether your alarms fire, which should have, and adjust thresholds, periods, missing-data policy or add an absence alarm. Redact the token at the logger."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the monitoring handover document for a customer: a table of alarms (name, metric, threshold, period, M-of-N, missing-data policy, owner, action), the log retention policy, how to query logs for a failed order, what dashboards exist, and which alarms page versus ticket. Include the cost levers (retention, log verbosity, metric dimensions)."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between logs and metrics, and when do you use each?",
        "answer": "Logs are detailed events used to explain what happened to one request. Metrics are numeric time series that are cheap to chart and alert on. I alert on metrics (error rate, latency percentile, saturation) and use logs to investigate once an alarm fires."
      },
      {
        "question": "What are the three alarm states and why does INSUFFICIENT_DATA matter?",
        "answer": "OK, ALARM and INSUFFICIENT_DATA. The last means there are not enough datapoints to decide, which is exactly what a crashed or disconnected source produces. If you do not choose the missing-data behavior deliberately you can have a dead service and a quiet dashboard."
      },
      {
        "question": "What does evaluation periods versus datapoints to alarm control?",
        "answer": "Evaluation periods is the window of recent periods examined; datapoints to alarm is how many of those must breach. Together they implement M out of N, which filters single spikes while still reacting to sustained problems, at the cost of slower detection."
      },
      {
        "question": "Why alarm on p99 rather than the average latency?",
        "answer": "Averages are dominated by the majority and can hide a slow tail. If two percent of requests take seconds, the average may look fine while those users suffer. Percentiles expose the tail, though I still watch error rate and traffic alongside."
      },
      {
        "question": "A Lambda stopped being triggered after a deployment and no alarm fired. Why, and what do you change?",
        "answer": "Error alarms only fire when there are errors, and a function that never runs has none. I add an absence alarm on invocations or a success heartbeat with missing data treated as breaching, plus alarms on the upstream source (such as queue age growing). I would also add a deployment smoke test."
      },
      {
        "question": "How would you control CloudWatch cost on a customer account?",
        "answer": "Set a retention period on every log group, reduce verbose logging in hot paths or sample it, avoid high-cardinality metric dimensions, delete unused custom metrics and alarms, and review the largest log groups periodically. I would put retention in Terraform so new groups cannot be created without one."
      },
      {
        "question": "The on-call team ignores the alert channel. What do you do?",
        "answer": "Treat it as a design defect, not a people problem. Review each alarm for an owner and a documented action, delete or demote anything nobody acted on to a ticket or dashboard, add M-out-of-N and longer periods to flapping ones, and keep a small set of symptom-based pages. Then track pages per week as a quality metric."
      },
      {
        "question": "The customer uses Datadog. Do you still use CloudWatch?",
        "answer": "Yes for collecting AWS-native metrics and logs, but I route them into the customer's tooling and paging so there is one place to look. I avoid duplicating alarms in two systems, and I document which system is the source of truth for each alert."
      }
    ],
    "relatedTopics": [
      "infrastructure-monitoring",
      "aws-lambda",
      "sqs-and-sns",
      "cost-optimization"
    ],
    "keywords": [
      "cloudwatch",
      "logs",
      "metrics",
      "alarms",
      "percentiles",
      "retention",
      "observability"
    ]
  },
  {
    "id": "secrets-manager",
    "title": "Secrets Manager",
    "level": "intermediate",
    "description": "Phase 6 (Cloud and infrastructure): storing credentials centrally, reading them at runtime with caching, rotating them safely and keeping them out of logs and git.",
    "explanation": "A **secret** is a value that grants access: a database password, an API key, a signing key, an OAuth client secret. **AWS Secrets Manager** stores secrets encrypted (using a KMS key), lets only specified IAM roles read them, records access in CloudTrail, and can **rotate** them on a schedule. Your code asks for the secret by name at runtime, so the value is never in your source code, container image or deployment config.\n\nThe threat model is simple and worth stating to a customer: secrets leak through **git history** (committed once, copied forever), **images** (anyone who can pull the image can read what is baked in), **logs and error messages**, **screenshots and chat**, and **long-lived shared credentials** nobody dares rotate. A secrets store addresses these by centralizing storage, enforcing who can read, leaving an audit trail, and making rotation routine rather than an emergency.\n\n**Key concepts.**\n- **Secret and version**: a secret holds one or more versions, each with the value. **Staging labels** mark them: `AWSCURRENT` is what readers get by default, `AWSPREVIOUS` is the one before, `AWSPENDING` is a new value mid-rotation.\n- **Access control** is two layers: the IAM identity policy on the caller (`secretsmanager:GetSecretValue` on a specific secret ARN) and, if the secret is encrypted with a customer-managed KMS key, permission to use that key (`kms:Decrypt`). Cross-account access also needs a resource policy on the secret.\n- **Rotation** runs a Lambda function that follows four steps: create the new secret value, set it in the target system (for example the database), test that it works, then finish by moving `AWSCURRENT` to the new version. Managed rotation templates exist for common AWS databases; for third-party APIs you write the function.\n- **Deletion** has a recovery window, so an accidental delete is recoverable for a while.\n\n**Secrets Manager versus Parameter Store.** Systems Manager Parameter Store (`SecureString`) also stores encrypted values and is a common choice for simple config and low-stakes secrets. Secrets Manager adds built-in rotation, cross-region replication and richer secret types, and costs more. Plain non-secret configuration (feature flags, hostnames) belongs in neither a secret nor the image: use ordinary config or Parameter Store standard parameters.\n\n**How applications should read secrets.** Fetch at startup or on first use, **cache in memory with a time-to-live (TTL)** (for example a few minutes), and refresh on an authentication failure. Calling the API for every request adds latency, can hit API throttling and adds cost. AWS provides caching client libraries and a Lambda extension for this. Do not write the value to disk, to environment variables that get dumped in crash reports, or to logs. Note that some platforms (ECS task definitions) inject secrets as environment variables at container start: that is simple and keeps them out of the image, but rotation then requires restarting the tasks.\n\n**Rotation done right** needs the application and the database to agree during the switch. With **single-user** rotation the password changes in place, so there is a short window where cached credentials fail; the fix is retry-with-refresh in the client. With **alternating users** rotation there are two database users and the secret flips between them, so the old credentials still work during the grace period, which is safer for busy systems.\n\n**What actually goes wrong in production:**\n1. **Rotation breaks the app.** The password changes, but the app has cached the old one and every connection fails until restart. Fix: cache with a TTL, on an authentication error refetch once and retry, and prefer alternating-users rotation for hot databases. Test rotation in staging before enabling it in production.\n2. **Rotation fails halfway.** The rotation Lambda cannot reach the database (VPC or security group missing) or lacks IAM permission, leaving a pending version. Fix: put the rotation function in the right network, alarm on rotation failure, and rehearse it.\n3. **Secret leaked through logs.** A request dump, exception message or debug print contains the value. Fix: redact by key name and by known secret value at the logging layer, and never log full connection strings.\n4. **Over-broad access.** A wildcard policy lets every service read every secret, so one compromised function exposes everything. Fix: one role per workload, resource-scoped ARNs, and a naming convention such as `prod/api/db` that policies can target.\n5. **A key was committed to git.** Deleting the commit does not help; assume it is copied. Fix: rotate the credential immediately, then clean history if policy requires, and add secret scanning to CI.",
    "analogy": "It is a bank safe-deposit room: staff get a key only after showing the right badge, every opening is logged, and the bank can change the lock on a schedule. The mistake is copying the key and leaving it taped under a desk, which is what a password in git is.",
    "examples": [
      {
        "title": "Secret cache with TTL and refresh after rotation (runnable model, offline)",
        "language": "python",
        "code": "store = {\"AWSCURRENT\": \"pw-1\", \"api_calls\": 0}\ndatabase = {\"password\": \"pw-1\"}\ncache = {\"value\": None, \"fetched_at\": 0}\nnow = [0]\n\n\ndef fetch():\n    store[\"api_calls\"] += 1\n    return store[\"AWSCURRENT\"]\n\n\ndef rotate(new_password):\n    store[\"AWSPREVIOUS\"], store[\"AWSCURRENT\"] = store[\"AWSCURRENT\"], new_password\n    database[\"password\"] = new_password\n\n\ndef get_secret(force=False):\n    expired = now[0] - cache[\"fetched_at\"] >= 300\n    if force or cache[\"value\"] is None or expired:\n        cache[\"value\"], cache[\"fetched_at\"] = fetch(), now[0]\n    return cache[\"value\"]\n\n\ndef connect(password):\n    if password != database[\"password\"]:\n        raise PermissionError(\"authentication failed\")\n    return \"connected\"\n\n\ndef connect_with_refresh():\n    try:\n        return connect(get_secret())\n    except PermissionError:\n        return connect(get_secret(force=True))\n\n\nprint(connect_with_refresh(), \"calls:\", store[\"api_calls\"])\nprint(connect_with_refresh(), \"calls:\", store[\"api_calls\"])\nrotate(\"pw-2\")\nprint(connect_with_refresh(), \"calls:\", store[\"api_calls\"])",
        "explanation": "A model of the client side, with a dict standing in for the store and another for the database (no AWS involved). The second connection hits the cache, so there is one API call for two connects. After rotation the cached password is stale, the connect fails once, the cache refetches the new AWSCURRENT value and the retry succeeds. Without the refresh-on-failure step, the app would fail until the TTL expired or the process restarted. The retry is deliberately limited to one refetch, so a genuinely wrong password does not loop.",
        "walkthrough": [
          {
            "code": "store = {\"AWSCURRENT\": \"pw-1\", \"api_calls\": 0}",
            "explanation": "The store keeps versions under staging labels. Readers always ask for AWSCURRENT."
          },
          {
            "code": "expired = now[0] - cache[\"fetched_at\"] >= 300",
            "explanation": "The cache serves its in-memory copy until the TTL runs out. This avoids an API call, and its latency and cost, on every request."
          },
          {
            "code": "store[\"AWSPREVIOUS\"], store[\"AWSCURRENT\"] = store[\"AWSCURRENT\"], new_password",
            "explanation": "Rotation shifts labels: the old value becomes AWSPREVIOUS and the new one becomes AWSCURRENT."
          },
          {
            "code": "except PermissionError:\n    return connect(get_secret(force=True))",
            "explanation": "An authentication failure is the signal that the cache may be stale. Refetch once, bypassing the TTL, and retry."
          },
          {
            "code": "print(connect_with_refresh(), \"calls:\", store[\"api_calls\"])",
            "explanation": "The call counter shows the effect: cached reads cost nothing, and the rotation costs exactly one extra fetch."
          }
        ]
      },
      {
        "title": "Redacting secrets from logs by key and by value (runnable, failure case)",
        "code": "const SECRET_KEYS = /password|secret|token|api[_-]?key|authorization/i;\n\nfunction redactKeys(value) {\n  if (Array.isArray(value)) return value.map(redactKeys);\n  if (value && typeof value === \"object\") {\n    return Object.fromEntries(\n      Object.entries(value).map(([key, inner]) => [\n        key,\n        SECRET_KEYS.test(key) ? \"[REDACTED]\" : redactKeys(inner),\n      ]),\n    );\n  }\n  return value;\n}\n\nfunction redactValues(text, secrets) {\n  return secrets.reduce((out, secret) => out.split(secret).join(\"[REDACTED]\"), text);\n}\n\nconst dbPassword = \"s3cr3t-pa55\";\nconst request = {\n  url: \"/orders\",\n  headers: { authorization: \"Bearer abc.def.ghi\", accept: \"json\" },\n  body: { orderId: 42, password: dbPassword },\n};\nconsole.log(JSON.stringify(redactKeys(request)));\n\nconst error = new Error(\"connect failed for postgres://app:\" + dbPassword + \"@db:5432/orders\");\nconsole.log(\"by key only :\", error.message);\nconsole.log(\"by value too:\", redactValues(error.message, [dbPassword]));",
        "explanation": "Key-based redaction catches structured fields named like secrets, but an exception message carries the secret as free text under no key at all. Value-based scrubbing, using the secret values you already loaded, catches that. Neither is perfect (a transformed or partial secret slips through), so the stronger rule is not to log request bodies, headers or connection strings in the first place."
      },
      {
        "title": "Least-privilege IAM policy for one secret (JSON, not run)",
        "language": "json",
        "code": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Sid\": \"ReadOnlyThisSecret\",\n      \"Effect\": \"Allow\",\n      \"Action\": \"secretsmanager:GetSecretValue\",\n      \"Resource\": \"arn:aws:secretsmanager:eu-west-1:123456789012:secret:prod/api/db-*\"\n    },\n    {\n      \"Sid\": \"DecryptWithAppKey\",\n      \"Effect\": \"Allow\",\n      \"Action\": \"kms:Decrypt\",\n      \"Resource\": \"arn:aws:kms:eu-west-1:123456789012:key/REPLACE-WITH-KEY-ID\"\n    }\n  ]\n}",
        "explanation": "Not run: attach it to the application's task or function role, with your own account id, region and key id. The trailing -* on the secret ARN is needed because Secrets Manager appends a random suffix to the ARN. The KMS statement is only needed when the secret uses a customer-managed key. To create and rotate with the CLI you would use aws secretsmanager create-secret and aws secretsmanager rotate-secret with a rotation Lambda and --rotation-rules AutomaticallyAfterDays=30 (not run here)."
      }
    ],
    "howItWorks": "The application calls GetSecretValue with a secret id. Secrets Manager checks the caller's IAM permissions (and any resource policy), asks KMS to decrypt the stored value, and returns it over TLS. The call is recorded in CloudTrail, which is the audit trail of who read what and when.\n\nRotation is driven by a schedule or an API call. A rotation Lambda is invoked once per step. **createSecret** writes a new value as `AWSPENDING`. **setSecret** applies it to the target (for example `ALTER USER`). **testSecret** connects using the pending value. **finishSecret** moves the `AWSCURRENT` label to the new version and `AWSPREVIOUS` to the old. If any step fails the pending version never becomes current, so readers keep getting the working credential.",
    "diagram": "   App (IAM role)\n        |  GetSecretValue(\"prod/api/db\")\n        v\n  [ IAM check ] --deny--> AccessDenied (logged)\n        | allow\n        v\n  [ Secrets Manager ] <--decrypt--> [ KMS key ]\n        |  value over TLS\n        v\n  App: cache in memory (TTL), never log it\n\n  Rotation (scheduled):\n  [ Rotation Lambda ]\n     1 createSecret  -> AWSPENDING\n     2 setSecret     -> change password in the DB\n     3 testSecret    -> connect with AWSPENDING\n     4 finishSecret  -> AWSCURRENT = new, AWSPREVIOUS = old\n  CloudTrail logs every read and change",
    "whyItExists": "Hard-coded and shared credentials are among the most common causes of breaches, and they are hard to rotate because nobody knows where they are used. Secrets Manager centralizes storage, ties access to identity instead of possession of a file, audits reads, and makes rotation a routine operation. The trade-offs are a per-secret and per-call cost, an added runtime dependency (your app must handle the call failing), and rotation complexity you must test.",
    "whenToUse": "Use it for credentials an application needs at runtime in AWS: database passwords you want rotated, third-party API keys, signing keys. It is especially valuable at a customer site because you can show an access policy and audit log rather than promises, and hand over rotation as an operational process.",
    "whenNotToUse": "Not for non-secret configuration, where Parameter Store or plain environment variables are simpler and cheaper, and not for large files or blobs. For credentials to AWS itself, prefer IAM roles (no stored secret at all) over storing access keys. For a single low-risk value in a small project, Parameter Store SecureString may be enough. If the customer standardizes on Vault or another store, integrate with theirs instead.",
    "commonMistakes": [
      "Committing a secret to git and believing a later commit removes it; the credential must be rotated.",
      "Fetching the secret on every request instead of caching with a TTL.",
      "Caching forever, so rotation breaks the app until a restart.",
      "Granting secretsmanager:* or a wildcard resource instead of one role per secret ARN.",
      "Forgetting kms:Decrypt for a customer-managed key, or the resource policy for cross-account access.",
      "Logging request bodies, headers or connection strings that contain the secret.",
      "Enabling rotation in production without testing the rotation Lambda's network path and permissions."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw where a database password could leak in a typical deployment (repo, image, environment, logs, chat) and mark which of those a secrets store removes and which it does not. Explain AWSCURRENT, AWSPREVIOUS and AWSPENDING in one sentence each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the cache model with a maximum of one refetch per failure and a metric counting refetches. Add a test where the password is genuinely wrong and confirm the client gives up after one retry rather than hammering the store."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a small API that connects to a database. Load credentials from a secret (use a local fake store for the exercise), cache them, refresh on auth failure, redact logs, and write the IAM policy and Terraform for a role that can read only that secret. Describe how it would behave during rotation."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: rotate the secret while the app is serving traffic, make the rotation fail at the test step, log an exception containing the password, and attach a wildcard policy. For each, record what the system did, how you detected it, and the fix. Compare single-user with alternating-users rotation on connection errors seen."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a secrets handover and incident runbook: naming convention, who can read what, how rotation is scheduled and verified, what to do within the first hour when a key is exposed (rotate, revoke, audit CloudTrail, check logs, notify), and how to add secret scanning to CI."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why use Secrets Manager instead of environment variables baked into the image?",
        "answer": "Anything in the image or its layers is readable by whoever can pull it, and changing a value means rebuilding and redeploying. A secrets store keeps the value out of the artifact, restricts reads by IAM role, logs access and allows rotation without a rebuild."
      },
      {
        "question": "A developer committed an API key to a public repo and deleted it in the next commit. Is that fixed?",
        "answer": "No. Git history and forks keep it, and automated scanners find keys within minutes. I would revoke and rotate the key immediately, check provider logs for misuse, then optionally rewrite history, and add secret scanning to CI so it is caught before merge."
      },
      {
        "question": "How should an application fetch a secret?",
        "answer": "Once at startup or on first use, cached in memory with a TTL, and refetched on authentication failure. Fetching on every request costs latency and money and risks throttling, while caching forever breaks on rotation. I also keep it out of logs and disk."
      },
      {
        "question": "Walk me through how rotation works and what can break.",
        "answer": "A rotation Lambda creates a new pending value, sets it in the database, tests it, then flips AWSCURRENT. It can break if the function cannot reach the database or lacks permissions, or if the app has cached the old value. I test it in staging, alarm on failures, use retry-with-refresh in clients, and consider alternating users for busy databases."
      },
      {
        "question": "Secrets Manager or Parameter Store?",
        "answer": "Parameter Store SecureString is cheaper and fine for simple encrypted values. I choose Secrets Manager when I need managed rotation, replication or richer audit expectations, such as database credentials for a customer. Non-secret config goes in plain parameters or environment variables."
      },
      {
        "question": "How do you give least privilege to a service?",
        "answer": "A dedicated role per workload, an Allow on GetSecretValue for the specific secret ARN (including the random suffix wildcard), kms:Decrypt on only the needed key, and no wildcards. A naming convention like env/service/name makes policies and audits easier. I verify with IAM policy simulation and CloudTrail."
      },
      {
        "question": "A secret appears in application logs. What now?",
        "answer": "Treat it as exposed: rotate it, then find and purge or restrict the logs, and check who could read them. Fix the cause by removing the log statement and adding redaction at the logger, by key and by known value, and add a test. Afterward, shorten retention and tighten who can read the log group."
      },
      {
        "question": "The customer asks you to set a password in a shared spreadsheet 'just for now'. What do you do?",
        "answer": "I decline politely and offer a faster safe route: create the secret and a scoped role, or share through the customer's approved channel and rotate right after. Convenience exceptions become permanent, and as the embedded engineer I am the one who must be able to show the audit trail later."
      }
    ],
    "relatedTopics": [
      "aws-iam",
      "aws-rds",
      "aws-lambda",
      "terraform"
    ],
    "keywords": [
      "secrets",
      "rotation",
      "kms",
      "credentials",
      "iam",
      "ttl cache",
      "least privilege"
    ]
  },
  {
    "id": "terraform",
    "title": "Terraform",
    "level": "intermediate",
    "description": "Phase 6 (Cloud and infrastructure): defining cloud resources as code, reading plans, managing state safely and handing environments over.",
    "explanation": "**Infrastructure as code (IaC)** means you describe servers, networks, queues and permissions in text files, keep them in git, and let a tool make reality match. **Terraform** (and its open source fork **OpenTofu**) is the most common tool. You write **desired state** in HCL (HashiCorp Configuration Language); Terraform compares it with what exists and computes the changes needed. This is **declarative**: you say what you want, not the steps.\n\nWhy it matters for a forward deployed engineer: you will build the same environment for several customers, or for dev, staging and production, and you must hand it over. Console clicking cannot be reviewed in a pull request, repeated exactly, or rolled back. Terraform makes an environment reviewable (the diff is the plan), repeatable (run it again), and documented (the code is the inventory).\n\n**The core workflow.**\n1. `terraform init` downloads providers (plugins that talk to AWS, and so on) and configures the backend.\n2. `terraform plan` refreshes knowledge of reality and shows what would be created (+), changed (~), replaced (-/+) or destroyed (-). It changes nothing.\n3. `terraform apply` executes that plan and updates the state.\n4. `terraform destroy` removes everything the configuration manages.\n\n**Building blocks.** A **provider** is the plugin for a platform. A **resource** is one managed object (`aws_s3_bucket`). A **data source** reads something that already exists. **Variables** are inputs, **outputs** expose values, **locals** name computed values. **Modules** are reusable bundles of resources, which is how you stamp out the same stack per customer. Terraform builds a **dependency graph** from references (`aws_s3_bucket.reports.id` means 'create the bucket first'), creates independent resources in parallel and destroys in reverse order.\n\n**State is the part that surprises people.** Terraform records what it created in a **state file**, mapping each resource in your code to a real id. Without it Terraform cannot tell whether a bucket was created by it or was already there. For a team, state lives in a **remote backend** (commonly an S3 bucket with encryption and versioning) with **locking** so two applies cannot run at once; the way locking is configured varies by Terraform version and backend. Never commit state to git: it can contain **secrets in plaintext** (database passwords, generated keys), so treat the state bucket like a secret store with tight access.\n\n**Drift** is when reality no longer matches the code, usually because someone changed something in the console. The next plan will propose to undo their change. That is the system working as designed, but it can also revert an urgent hotfix, so agree on a rule: changes go through code, and emergency console changes are back-ported the same day. `terraform plan -refresh-only` shows drift without proposing changes. To bring existing resources under management, use `terraform import` or `import` blocks, then write matching configuration until the plan is empty. To rename or move a resource without destroying it, use `moved` blocks rather than editing state by hand.\n\n**Safety habits.** Read every plan, especially anything marked destroy or replace: changing an immutable attribute (such as a database's name or a bucket's name) replaces the resource, and replacing a database loses data. Use `lifecycle { prevent_destroy = true }` on stateful resources, pin provider and Terraform versions, run plan in CI on every pull request and apply only from the merged main branch, and keep one state per environment so a mistake in dev cannot touch production. Avoid `-target` as a routine tool; it skips the dependency picture and leaves you with partial applies.\n\n**What actually goes wrong in production:**\n1. **Plan shows a destroy you did not expect.** A renamed resource or changed immutable field makes Terraform replace a database. Fix: read the plan, use `moved` blocks for renames, `prevent_destroy` on stateful resources, and require review of plans containing destroy.\n2. **State lock stuck or two people apply at once.** A crashed run leaves a lock; or there is no locking and state gets corrupted. Fix: a backend with locking, CI as the only applier, and `force-unlock` only after confirming nobody is running.\n3. **Secrets in state or in git.** A password variable ends up in plaintext state, or in a committed `.tfvars`. Fix: encrypted, access-restricted remote state, read secrets from a secrets store at runtime instead of generating them into state where possible, and keep `.tfvars` with secrets out of git.\n4. **Console drift reverts a hotfix.** Someone widened a security group by hand to fix an outage; the next apply closes it. Fix: back-port emergency changes to code, run scheduled drift detection, and restrict console write access.\n5. **Dependency cycle or ordering bug.** Two resources reference each other, or a dependency exists that Terraform cannot see. Fix: break the cycle with a separate resource (for example a standalone security group rule), and use `depends_on` only for hidden dependencies.",
    "analogy": "Terraform is a blueprint plus a builder with a ledger. You change the blueprint, the builder compares it with the ledger and the actual building, and shows you a list of work before touching anything. If the ledger is lost, the builder no longer knows which rooms are his.",
    "examples": [
      {
        "title": "A plan: diff desired against actual (runnable model, offline)",
        "language": "python",
        "code": "def plan(desired, actual):\n    changes = []\n    for name, config in desired.items():\n        if name not in actual:\n            changes.append((\"create\", name, config))\n        elif actual[name] != config:\n            diff = {k: (actual[name].get(k), v) for k, v in config.items() if actual[name].get(k) != v}\n            changes.append((\"update\", name, diff))\n    for name in actual:\n        if name not in desired:\n            changes.append((\"destroy\", name, None))\n    return changes\n\n\ndef apply(changes, actual):\n    for action, name, detail in changes:\n        if action == \"destroy\":\n            del actual[name]\n        elif action == \"create\":\n            actual[name] = dict(detail)\n        else:\n            actual[name].update({k: new for k, (old, new) in detail.items()})\n\n\ndef show(changes):\n    symbols = {\"create\": \"+\", \"update\": \"~\", \"destroy\": \"-\"}\n    for action, name, detail in changes or [(\"nothing\", \"(no changes)\", None)]:\n        print(symbols.get(action, \" \"), name, detail if detail else \"\")\n\n\ndesired = {\"bucket.logs\": {\"versioning\": True}, \"queue.orders\": {\"retention\": 4}}\nactual = {\"bucket.logs\": {\"versioning\": False}, \"vm.old\": {\"size\": \"small\"}}\nchanges = plan(desired, actual)\nshow(changes)\napply(changes, actual)\nprint(\"second plan:\")\nshow(plan(desired, actual))\nactual[\"queue.orders\"][\"retention\"] = 1\nprint(\"after manual edit:\")\nshow(plan(desired, actual))",
        "explanation": "A tiny model of what plan and apply do (real Terraform also tracks state and a dependency graph). The first plan creates the queue, updates the bucket and destroys the VM that is not in the code. After apply the second plan is empty, which is idempotence: applying twice does nothing new. A manual edit shows up as drift and the next plan proposes to revert it. Note the destroy: that is the line to read twice in a real plan.",
        "walkthrough": [
          {
            "code": "if name not in actual:\n    changes.append((\"create\", name, config))",
            "explanation": "Anything wanted but missing gets created."
          },
          {
            "code": "diff = {k: (actual[name].get(k), v) for k, v in config.items() if actual[name].get(k) != v}",
            "explanation": "For an existing resource, only the attributes that differ are listed, as old and new values. This is the part of a plan you review."
          },
          {
            "code": "for name in actual:\n    if name not in desired:\n        changes.append((\"destroy\", name, None))",
            "explanation": "Anything that exists but is no longer in the code is scheduled for removal. Terraform only destroys things it manages in its state."
          },
          {
            "code": "apply(changes, actual)",
            "explanation": "Apply executes the plan and brings actual in line with desired."
          },
          {
            "code": "show(plan(desired, actual))",
            "explanation": "Planning again returns no changes. If this is not empty right after an apply, something in the configuration is not converging."
          }
        ]
      },
      {
        "title": "Dependency order and a cycle (runnable, failure case)",
        "language": "python",
        "code": "from graphlib import CycleError, TopologicalSorter\n\nresources = {\n    \"vpc\": [],\n    \"subnet\": [\"vpc\"],\n    \"security_group\": [\"vpc\"],\n    \"database\": [\"subnet\", \"security_group\"],\n    \"app\": [\"database\", \"security_group\"],\n}\norder = list(TopologicalSorter(resources).static_order())\nprint(\"create:\", order)\nprint(\"destroy:\", list(reversed(order)))\n\nresources[\"security_group\"].append(\"app\")\ntry:\n    list(TopologicalSorter(resources).static_order())\nexcept CycleError as error:\n    print(\"cycle detected:\", error.args[1])",
        "explanation": "Terraform builds a graph from references: a resource that mentions another is created after it and destroyed before it. Here the security group is made to depend on the app while the app already depends on the security group, which is the classic mutual-reference mistake (for example two security groups that each reference the other inline). Terraform reports a cycle error at plan time. The usual fix is to split one side out as a separate resource, such as a standalone security group rule."
      },
      {
        "title": "Remote state, variable validation and a protected resource (HCL, not run)",
        "language": "hcl",
        "code": "terraform {\n  required_version = \">= 1.6\"\n  required_providers {\n    aws = {\n      source  = \"hashicorp/aws\"\n      version = \"~> 5.0\"\n    }\n  }\n  backend \"s3\" {\n    bucket       = \"acme-terraform-state\"\n    key          = \"customer-a/prod/terraform.tfstate\"\n    region       = \"eu-west-1\"\n    encrypt      = true\n    use_lockfile = true\n  }\n}\n\nvariable \"environment\" {\n  type = string\n  validation {\n    condition     = contains([\"dev\", \"staging\", \"prod\"], var.environment)\n    error_message = \"environment must be dev, staging or prod.\"\n  }\n}\n\nresource \"aws_s3_bucket\" \"reports\" {\n  bucket = \"customer-a-reports-${var.environment}\"\n  lifecycle {\n    prevent_destroy = true\n  }\n}\n\noutput \"reports_bucket_arn\" {\n  value = aws_s3_bucket.reports.arn\n}",
        "explanation": "Not run: it needs AWS credentials, an existing state bucket and a globally unique bucket name. The use_lockfile setting is available in recent Terraform versions; older ones lock with a DynamoDB table, so check your version's backend docs. Use terraform plan -var environment=dev -out plan.tfplan, review it, then terraform apply plan.tfplan so exactly the reviewed plan runs."
      }
    ],
    "howItWorks": "Terraform loads your configuration, the state and the provider plugins. During plan it **refreshes**: it asks the provider APIs for the current attributes of each resource it knows about. It then diffs desired configuration against refreshed state, builds the dependency graph from references, and produces an ordered list of create, update, replace and destroy actions.\n\nDuring apply it walks the graph, running independent branches in parallel, calls the provider API for each action, and writes the resulting ids and attributes to the state after each step (so a failed run keeps a record of what did get created). The next plan starts from that state. The provider, not Terraform core, knows how to turn 'update this attribute' into API calls and whether the attribute can change in place or forces replacement.",
    "diagram": "  *.tf files (desired)         state (what TF created)\n         |                              |\n         |        provider APIs         |\n         |        (what exists now)     |\n         v               |              v\n      +--------------------------------------+\n      |  terraform plan: refresh + diff      |\n      +--------------------------------------+\n                        |\n         + create   ~ update   -/+ replace   - destroy\n                        |\n                 human / CI reviews\n                        |\n                        v\n      +--------------------------------------+\n      |  terraform apply: walk graph,        |\n      |  call APIs, write state              |\n      +--------------------------------------+\n                        |\n         remote backend (S3) with locking",
    "whyItExists": "Hand-built infrastructure is slow to repeat, impossible to review and easy to get subtly different between environments. Terraform exists to make environments declared, versioned and reproducible across many providers with one workflow. The trade-offs are real: you must manage state carefully, plans can be large and hard to read, a provider can lag a new cloud feature, and a wrong apply can destroy production, so process and review matter as much as the tool.",
    "whenToUse": "Use it for any environment you must recreate, hand over, audit, or keep identical across dev, staging and production, and for customer deployments you will repeat. Use modules when you stamp out the same stack many times, and CI-driven plan and apply when more than one person touches the infrastructure.",
    "whenNotToUse": "For a throwaway experiment, the console or CLI is faster; do not leave it half managed. If the whole team lives in the AWS ecosystem and prefers general-purpose languages, CloudFormation or the CDK may fit, and the customer may already mandate one tool (Pulumi, Bicep, CloudFormation), in which case follow theirs. Do not manage frequently changing application deployments or data (rows, objects) with Terraform; use a deploy pipeline for those.",
    "commonMistakes": [
      "Committing state files or `.tfvars` containing secrets, or leaving the state bucket readable by too many people.",
      "Running apply without reading the plan, especially destroy and replace lines.",
      "Editing resources in the console so they drift from the code, then being surprised when apply reverts them.",
      "Keeping one huge state for everything, so every change has a large blast radius and slow plans.",
      "Not pinning provider and Terraform versions, so a teammate's apply behaves differently from CI.",
      "Renaming a resource in code without a moved block, so Terraform destroys and recreates it.",
      "Using -target or manual state edits as a routine fix instead of correcting the configuration."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain, in your own words and with a small diagram, the roles of the configuration, the state, and the real cloud in a terraform plan. Classify these plan lines as safe, risky or dangerous: '+ create bucket', '~ change tag', '-/+ replace database', '- destroy queue'."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the plan model to handle dependencies: given the dependency graph, order the actions so creates follow dependencies and destroys run in reverse. Add a rule that refuses to run a destroy on a resource marked prevent_destroy."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: write a Terraform module for 'one customer environment' (a private S3 bucket, an SQS queue with a DLQ, and a CloudWatch alarm on queue age). Parametrize environment and customer name, add outputs, and run terraform validate and plan against a free local setup or a sandbox account if you have one."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: create a resource, rename it in code without a moved block, edit it in the console, simulate a stuck lock, and introduce a dependency cycle. For each, record the plan output or error, how you would detect it in CI, and the correct recovery (moved block, drift review, force-unlock with verification, splitting the cycle)."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the infrastructure handover README for a customer: repository layout, how to run plan and apply, where state lives and who can access it, how secrets are provided, the drift policy, how to roll back, a table of environments, and the manual steps that Terraform does not cover. State explicitly what the customer must never do (console edits, deleting state)."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is Terraform state and why does it matter?",
        "answer": "It maps resources in your configuration to real resource ids and attributes. Without it Terraform cannot tell what it manages, so it would try to recreate everything or leave orphans. For teams it lives in a remote backend with locking and encryption, and it must be protected because it can contain secrets in plaintext."
      },
      {
        "question": "What does terraform plan do, and why do you care about it in review?",
        "answer": "It refreshes real state, diffs it against the configuration and prints the create, update, replace and destroy actions without changing anything. The plan is the reviewable artifact: I read destroy and replace lines closely, and in CI I save the plan and apply exactly that file."
      },
      {
        "question": "What is drift and how do you handle it?",
        "answer": "Drift is reality diverging from code, usually from manual console changes. I detect it with scheduled plans or plan -refresh-only, then decide per change whether to revert it or back-port it into code. I also restrict console write access and agree that emergency fixes are codified the same day."
      },
      {
        "question": "A plan wants to destroy and recreate the production database. What do you do?",
        "answer": "Stop and do not apply. Find what attribute forced replacement, and decide whether it can be changed in place, ignored with lifecycle ignore_changes, or avoided by reverting the edit. For renames use a moved block. I also add prevent_destroy to stateful resources and require a second reviewer for any plan containing a destroy."
      },
      {
        "question": "How do you structure Terraform for several customers or environments?",
        "answer": "Reusable modules for the common stack, with a separate root configuration and separate remote state per customer and environment, so a mistake in one cannot touch another. Variables carry the differences, and CI runs plan on pull requests and apply from the main branch only. Smaller states keep plans fast and limit blast radius."
      },
      {
        "question": "How do you bring existing manually created resources under Terraform?",
        "answer": "Write the resource configuration, then import them with an import block or terraform import, and iterate on the configuration until plan shows no changes. I do it in small slices, starting with the least risky resources, and verify nothing is planned for destruction."
      },
      {
        "question": "How should secrets be handled with Terraform?",
        "answer": "Assume anything Terraform sees can land in state in plaintext, so protect the state backend and avoid generating secrets into it where possible. Reference secrets from a secrets store at runtime instead of passing them as variables, mark outputs sensitive, and keep secret tfvars out of git."
      },
      {
        "question": "The customer's team wants to keep editing in the console as well. How do you respond?",
        "answer": "I explain the cost, since every console edit becomes drift that apply may revert, and propose a clear boundary: Terraform owns these resources, and console is read-only for them, with a fast path for emergency changes that must be back-ported. If they will not agree, I limit Terraform to the parts they will not hand-edit rather than half managing everything."
      }
    ],
    "relatedTopics": [
      "cloud-deployment-strategies",
      "aws-s3",
      "aws-iam",
      "ci-cd-fundamentals",
      "github-actions"
    ],
    "keywords": [
      "terraform",
      "iac",
      "plan",
      "state",
      "drift",
      "modules",
      "opentofu"
    ]
  },
  {
    "id": "cloud-deployment-strategies",
    "title": "Cloud deployment strategies",
    "level": "intermediate",
    "description": "Phase 6 (Cloud and infrastructure): rolling, blue-green and canary releases, feature flags, safe database changes and how to roll back without drama.",
    "explanation": "A **deployment strategy** is the plan for replacing the running version of a service with a new one while limiting two risks: **downtime** (users get errors during the switch) and **blast radius** (how many users a bad release hurts before you notice). Shipping code is easy. Shipping it so that a mistake costs minutes instead of an incident is the skill. As a forward deployed engineer you often deploy into a customer's environment, where you may not own the pipeline, cannot watch a dashboard all night and the customer's trust is on the line, so a boring, reversible release is worth more than a clever one.\n\nTwo ideas make the rest easy to follow:\n- **Deploy is not release.** Deploying puts new code on servers. Releasing exposes it to users. Strategies and feature flags are tools for separating the two.\n- **A rollback you have never practised is a hope, not a plan.** Every strategy below is only as good as its rollback path and the signal that triggers it.\n\nThe four common strategies:\n- **Recreate**: stop the old version, start the new one. Simplest, but there is downtime. Fine for internal tools and batch jobs.\n- **Rolling**: replace instances a few at a time (for example 25 percent), waiting for each batch to pass health checks. No extra capacity needed, but old and new versions serve traffic at the same time, and rollback means rolling forward to the old version again, which takes as long as the deploy did. This is the default on ECS and Kubernetes.\n- **Blue-green**: run the new version (green) next to the live one (blue) at full size, test green, then switch the load balancer. Rollback is switching back, which takes seconds. The cost is double capacity during the switch and care with shared state.\n- **Canary**: send a small share of real traffic (say 1 to 5 percent) to the new version, compare its error rate and latency with the old version, and widen in steps only while it stays healthy. The smallest blast radius, but you need good metrics and enough traffic to see a difference.\n\n**Feature flags** (configuration that turns behaviour on or off at runtime, optionally per user or tenant) let you ship code dark and enable it gradually. They give you the fastest rollback of all, flipping a flag, but they add branches to test and flags that must be deleted later. For AI features they are especially useful: a new prompt, model or retrieval setting can be enabled for one customer first.\n\n**The database is the hard part.** During a rolling or canary release, old and new code run at once against the same database, and after a rollback old code runs against whatever the new code wrote. So schema changes use **expand and contract**: (1) *expand*: add the new column or table, keeping the old one; (2) deploy code that writes both and reads the new one; (3) backfill old rows; (4) deploy code that only uses the new shape; (5) *contract*: drop the old column in a later release. Never rename or drop a column in the same release that stops using it.\n\n**What actually goes wrong in production**\n1. **The health check lies.** A `/health` endpoint that returns 200 as soon as the process starts sends traffic to instances still warming caches or lacking a database connection. Fix: a readiness check that verifies real dependencies, plus a warm-up period and a smoke test before shifting traffic.\n2. **Mixed versions break each other.** During a rolling deploy a new API response shape or queue message format reaches an old consumer. Fix: backward-compatible changes, version your messages and deploy consumers before producers.\n3. **The rollback cannot roll back.** A destructive migration or a message already written in the new format makes the old version crash. Fix: expand and contract, and test the rollback in staging, not just the deploy.\n4. **The canary is too small to prove anything.** At 1 percent of low traffic you see 20 requests, so a 5 percent error rate is invisible. Fix: choose step sizes and durations from traffic volume, and judge by comparing with the baseline rather than an absolute number.\n5. **Nobody is watching.** The deploy finishes at 17:55 on Friday and the failure shows up at 02:00. Fix: automated rollback on metric thresholds, deploy at times people can respond, and write who decides what in a runbook.\n6. **Blue-green and sessions.** Users logged in on blue are logged out on green because sessions lived in process memory. Fix: keep session and cache state outside the instances.",
    "analogy": "Rolling is swapping the bulbs in a hallway one at a time, blue-green is keeping a second lamp plugged in that you can switch to in a second, and canary is trying the new bulb in one room and watching whether anyone complains before changing the rest.",
    "examples": [
      {
        "title": "Canary release with automatic rollback (runnable simulation)",
        "language": "javascript",
        "code": "function makeRelease(errorRateOfNew) {\n  return { oldErrors: 0.002, newErrors: errorRateOfNew };\n}\n\nfunction canary(release, steps, maxErrorRate, requestsPerStep) {\n  for (const percent of steps) {\n    const toNew = Math.round((requestsPerStep * percent) / 100);\n    const failures = Math.round(toNew * release.newErrors);\n    const observed = toNew === 0 ? 0 : failures / toNew;\n    console.log(\"canary at \" + percent + \"% -> \" + toNew + \" requests, error rate \" + observed.toFixed(3));\n    if (observed > maxErrorRate) {\n      console.log(\"ROLLBACK: new version at \" + percent + \"% exceeded \" + maxErrorRate);\n      return { finalPercent: 0, rolledBack: true };\n    }\n  }\n  return { finalPercent: 100, rolledBack: false };\n}\n\nconst steps = [5, 25, 50, 100];\nconsole.log(canary(makeRelease(0.001), steps, 0.01, 2000));\nconsole.log(canary(makeRelease(0.08), steps, 0.01, 2000));",
        "explanation": "A simulation, not a real load balancer: each step sends a growing share of a fixed request count to the new version and measures its error rate. The good release walks up to 100 percent. The bad release is caught at 5 percent, so only a small slice of users ever saw the failures, and traffic returns to the old version.",
        "walkthrough": [
          {
            "code": "function makeRelease(errorRateOfNew) {\n  return { oldErrors: 0.002, newErrors: errorRateOfNew };\n}",
            "explanation": "A release is modelled by how often the new version fails. The old version's rate is the baseline."
          },
          {
            "code": "const toNew = Math.round((requestsPerStep * percent) / 100);",
            "explanation": "At each step a percentage of requests is routed to the new version, so early steps expose few users."
          },
          {
            "code": "const observed = toNew === 0 ? 0 : failures / toNew;",
            "explanation": "Judge the canary by its observed error rate over the requests it actually served, guarding against dividing by zero."
          },
          {
            "code": "if (observed > maxErrorRate) {\n  return { finalPercent: 0, rolledBack: true };\n}",
            "explanation": "Crossing the threshold stops the rollout and sends all traffic back to the old version, the automated rollback."
          },
          {
            "code": "const steps = [5, 25, 50, 100];",
            "explanation": "Widening in steps is the canary idea: each step is a checkpoint where a bad release can still be stopped cheaply."
          }
        ]
      },
      {
        "title": "Rolling deploy that halts and reverts a bad batch (failure case)",
        "language": "javascript",
        "code": "function rollingDeploy(instances, newVersion, maxUnavailable, isHealthy) {\n  const total = instances.length;\n  for (let i = 0; i < total; i += maxUnavailable) {\n    const batch = instances.slice(i, i + maxUnavailable);\n    const previous = batch.map((instance) => instance.version);\n    batch.forEach((instance) => { instance.version = newVersion; });\n    const healthy = batch.every((instance) => isHealthy(instance));\n    console.log(\"batch \" + (i / maxUnavailable + 1) + \": \" + batch.map((b) => b.name).join(\",\") + \" healthy=\" + healthy);\n    if (!healthy) {\n      batch.forEach((instance, index) => { instance.version = previous[index]; });\n      console.log(\"HALT: reverted batch, \" + instances.filter((x) => x.version === newVersion).length + \" instances already on \" + newVersion);\n      return false;\n    }\n  }\n  return true;\n}\n\nconst fleet = [\"a\", \"b\", \"c\", \"d\", \"e\", \"f\"].map((name) => ({ name, version: \"v1\" }));\nconst ok = rollingDeploy(fleet, \"v2\", 2, (instance) => instance.name !== \"e\");\nconsole.log(\"success:\", ok);\nconsole.log(fleet.map((x) => x.name + \":\" + x.version).join(\" \"));",
        "explanation": "Instance e fails its health check, so the rollout stops and reverts that batch. Notice the result: four instances run v2 and two run v1. A halted rolling deploy leaves a mixed fleet, which is why both versions must be compatible with the shared database and message formats."
      },
      {
        "title": "Blue-green switch with a smoke test gate and instant rollback",
        "language": "javascript",
        "code": "const environments = { blue: { version: \"v1\", ready: true }, green: { version: null, ready: false } };\nlet live = \"blue\";\n\nfunction deployToIdle(version, smokeTest) {\n  const idle = live === \"blue\" ? \"green\" : \"blue\";\n  environments[idle] = { version, ready: false };\n  environments[idle].ready = smokeTest(version);\n  console.log(\"deployed \" + version + \" to \" + idle + \", smoke test passed: \" + environments[idle].ready);\n  return idle;\n}\n\nfunction switchTraffic(target) {\n  if (!environments[target].ready) {\n    console.log(\"refused: \" + target + \" is not ready, staying on \" + live);\n    return;\n  }\n  const previous = live;\n  live = target;\n  console.log(\"live is now \" + live + \" (\" + environments[live].version + \"), \" + previous + \" kept warm for rollback\");\n}\n\nswitchTraffic(deployToIdle(\"v2\", () => false));\nswitchTraffic(deployToIdle(\"v3\", () => true));\nswitchTraffic(\"blue\");\nconsole.log(\"serving:\", environments[live].version);",
        "explanation": "The idle environment receives the new version and must pass a smoke test before traffic is switched. The first deploy fails the test and is refused, so users stay on blue. The second goes live, and the last line shows rollback as nothing more than pointing the switch back at the environment that is still warm."
      }
    ],
    "howItWorks": "All strategies rest on the same machinery: a **load balancer** (or a service mesh or Kubernetes Service) sends requests only to instances that pass **health checks**, and the strategy decides how instances enter and leave that pool and in what proportions.\n\n- **Rolling**: the orchestrator starts new instances, waits until they are ready, removes old ones and repeats. Two knobs matter: how many instances may be unavailable at once, and how many extra may be started (often called max unavailable and max surge).\n- **Blue-green**: two full environments. Traffic moves by changing a load balancer target group, a DNS record (slower and cached by clients, so avoid it for fast rollback) or a router rule.\n- **Canary**: the router splits by weight or by cohort (a header, a tenant, a percentage of users). A promotion step reads metrics such as error rate and p95 latency for the canary and the baseline, and either advances, holds or rolls back.\n\nFlow of a safe release: build once and promote the same artifact through environments, run migrations in expand mode, deploy with the chosen strategy, run smoke tests, watch golden signals for a bake time, then clean up (remove the old environment, delete the old column in a later release, remove the flag).",
    "diagram": "Canary (weighted routing)\n\n   users\n     |\n [load balancer]\n   |95%     |5%\n   v        v\n [v1 x N] [v2 x 1] --> metrics\n                          |\n          error rate and latency vs v1\n                          |\n        good: 5 -> 25 -> 50 -> 100\n        bad : weight back to 0\n\nBlue-green (switch)\n\n [load balancer] ---> blue  (v1, live)\n        :\n        :.........> green (v2, tested)\n   rollback = point back at blue",
    "whyItExists": "Early deployments were stop, copy files, start, which meant downtime and an all-or-nothing bet on every release. As systems became services that users expect to be always on, teams needed to ship many times a day without outages. These strategies trade extra capacity, complexity or observability work for smaller blast radius and faster recovery. The alternative of releasing rarely in big batches makes each release riskier, not safer.",
    "whenToUse": "Use rolling as the default for stateless services where a brief mix of versions is fine and you want no extra capacity. Use blue-green when you need near-instant rollback and can afford double capacity, such as a customer-facing API with strict uptime. Use canary when you have enough traffic and solid metrics and the change is risky, such as a new model, prompt or retrieval pipeline. Add feature flags when you need to separate deploy from release or enable a change per customer.",
    "whenNotToUse": "Do not build a canary pipeline for a service with a handful of requests per hour, because you cannot measure anything; use blue-green with a good smoke test, or release in a quiet window. Do not use blue-green when the system holds heavy state that cannot be duplicated cheaply, or when double capacity is unaffordable; use rolling. Recreate is perfectly fine for internal batch jobs where downtime is acceptable. Do not add feature flags for everything, because each flag is a branch you must test and later delete.",
    "commonMistakes": [
      "Treating a process-is-up health check as readiness, so traffic reaches instances that cannot serve it yet.",
      "Changing the database schema in the same release as the code that needs it, which makes rollback impossible.",
      "Never practising the rollback, then discovering during an incident that it needs a manual step nobody remembers.",
      "Judging a canary by an absolute number on tiny traffic instead of comparing against the baseline over enough requests.",
      "Rolling out message or API format changes producer-first, so old consumers receive messages they cannot parse.",
      "Using DNS changes as the blue-green switch and being surprised that clients keep hitting the old address for minutes.",
      "Leaving old environments, flags and compatibility code in place for months, so the system accumulates complexity and cost."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the traffic flow for rolling, blue-green and canary releases of a service with four instances. For each, state how long a rollback takes, how much extra capacity it needs and how many users see a bad release before you notice."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the canary simulation so the error threshold is relative (new rate must stay within 2x the old rate and above a minimum request count) and add a minimum bake time of three checks per step. Show that a tiny canary with too few requests holds instead of promoting."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take a small web or AI service and deploy it with Docker Compose behind a reverse proxy as blue-green. Write a script that starts the idle color, runs a smoke test against /health and one real request, switches the proxy upstream and can switch back. Time the rollback."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: ship a release whose health check passes but whose first real request fails, a release that adds a NOT NULL column without a default, and a release that changes a queue message format. For each, observe what happens during a rolling deploy and during rollback, then fix it using readiness checks, expand and contract and versioned messages."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page release runbook for a customer deployment: the chosen strategy and why, pre-deploy checklist, the exact metrics and thresholds that trigger rollback, who can decide, the rollback command, how migrations are staged and how the customer is told. Include a rehearsed rollback time."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between rolling, blue-green and canary deployments?",
        "answer": "Rolling replaces instances gradually in the same pool, so it needs no extra capacity but mixes versions and rolls back slowly. Blue-green keeps two full environments and switches traffic at once, giving near-instant rollback at the cost of double capacity. Canary sends a small share of real traffic to the new version first and widens it based on metrics, giving the smallest blast radius but needing good observability and enough traffic."
      },
      {
        "question": "Why is deploy not the same as release?",
        "answer": "Deploying puts code on servers; releasing makes it visible to users. Separating them with feature flags or traffic weights means you can deploy often with low risk and release deliberately, and rollback becomes turning something off rather than redeploying. It also lets you release to one customer or tenant before everyone."
      },
      {
        "question": "How do you change a database schema without downtime during a rolling release?",
        "answer": "Use expand and contract. Add the new structure first while keeping the old, deploy code that works with both, backfill, switch reads, and only drop the old structure in a later release once nothing depends on it. Each step is compatible with both the previous and next code version, so a rollback at any point is safe."
      },
      {
        "question": "A canary at 5 percent shows no errors, but you have only 40 requests. Do you promote?",
        "answer": "No. Forty requests cannot distinguish a 1 percent error rate from zero. I would extend the bake time or the step size until there is enough volume to be meaningful, compare against the baseline rather than a fixed number, and consider synthetic traffic or a targeted cohort such as an internal tenant to exercise the new path."
      },
      {
        "question": "Your deploy passed health checks but users report errors. What do you do first?",
        "answer": "Roll back first, then diagnose. Restoring service is cheaper than debugging live, and with blue-green or a flag that is seconds. Afterwards I would find why the health check did not catch it, usually because it only proves the process is up, and add a readiness check or smoke test that exercises a real dependency."
      },
      {
        "question": "How would you roll out a new LLM prompt or model to a customer who depends on the output?",
        "answer": "Put it behind a flag keyed by tenant, run it in shadow mode first so its outputs are logged but not shown, compare against the current version on a fixed evaluation set and live samples, then enable for a small cohort with metrics for quality, latency, cost and refusals, and keep one-step rollback. LLM changes are harder to judge than error rates, so I would agree on the quality measure with the customer in advance."
      },
      {
        "question": "When would you pick blue-green over canary?",
        "answer": "When I need an instant, simple rollback, traffic is too low to measure a canary, or the change is all-or-nothing such as a schema-coupled release behind a single switch. Canary is better when the change is risky, traffic is large and I want to limit how many users are exposed. The cost comparison is capacity for blue-green versus observability effort for canary."
      },
      {
        "question": "What makes a rollback actually safe?",
        "answer": "The previous version must still be able to run against current data: backward-compatible schema changes, messages the old consumers can parse, and no one-way data transformations in the same release. The old artifact must still exist and the rollback path must be rehearsed with a measured time. A trigger defined in advance, such as an error rate threshold, stops the decision from being made under pressure."
      }
    ],
    "keywords": [
      "rolling deployment",
      "blue-green",
      "canary release",
      "feature flags",
      "rollback",
      "expand and contract",
      "health checks",
      "blast radius"
    ],
    "relatedTopics": [
      "ci-cd-fundamentals",
      "aws-ecs-and-ecr",
      "load-balancing",
      "infrastructure-monitoring"
    ]
  },
  {
    "id": "infrastructure-monitoring",
    "title": "Infrastructure monitoring",
    "level": "intermediate",
    "description": "Phase 6 (Cloud and infrastructure): golden signals, SLOs and error budgets, alerts that page for real problems, health checks and runbooks.",
    "explanation": "**Monitoring** means collecting signals from a running system so you can answer two questions fast: *is it healthy right now?* and *if not, where is the problem?* Without it you learn about outages from your customer, which is the worst way for a forward deployed engineer to find out. A few terms first. A **metric** is a number sampled over time (requests per second, CPU percent). A **log** is a record of an event. A **trace** follows one request across services. Together they are **observability**. This lesson is mostly about metrics and the alerts built from them.\n\n**Watch what users feel first, machines second.** The four **golden signals** are the minimum set for any service:\n- **Latency**: how long requests take. Look at percentiles (p95, p99), not the average, because the average hides the slow tail. Track failed requests separately, since a fast error looks like good latency.\n- **Traffic**: how much demand, such as requests per second. A sudden drop is often an outage too.\n- **Errors**: the share of requests that fail (5xx responses, timeouts, wrong answers).\n- **Saturation**: how full the scarcest resource is (CPU, memory, disk, database connections, queue depth). It predicts trouble before errors begin.\n\n**Infrastructure metrics** (CPU, memory, disk, network, queue depth, connection counts) explain *why* a golden signal moved. They are good dashboard material and poor paging material: high CPU that no user feels is not an emergency. For AI systems add domain signals: model call latency and error rate, token usage and cost per request, queue age for background jobs and retrieval failures.\n\n**Health checks** are endpoints a load balancer or orchestrator calls. Distinguish **liveness** (the process is not stuck, restart it if not) from **readiness** (it can serve traffic now, meaning dependencies are reachable). A readiness check that fails because a downstream is slow can take every instance out of rotation at once, so check only what the instance cannot work without.\n\n**SLOs and error budgets.** A **service level objective (SLO)** is a target such as \"99.9 percent of requests succeed over 30 days\". The **error budget** is the allowed failure: 0.1 percent, or 1,000 failed requests per million. The **burn rate** is how fast you spend it: 1.0 means exactly on budget, 14.4 means the whole 30-day budget would be gone in about two days. Alerting on burn rate pages you when the budget is being consumed dangerously fast, with a fast window (minutes) for severe burns and a slow window (hours or days) for gradual ones, instead of paging on every spike.\n\n**Good alerts** are about symptoms, are actionable and link to a **runbook** (written steps: what this means, how to confirm, how to fix, who to call). Page a human only when something needs action now; send everything else to a ticket or dashboard. Use a **for-duration** (the condition must hold for several samples) so brief blips do not page anyone.\n\n**What actually goes wrong in production**\n1. **Alert fatigue.** Dozens of noisy alerts train the team to ignore the pager, and the real one gets missed. Fix: delete or downgrade alerts nobody acted on, page only on user-visible symptoms and review alerts after every incident.\n2. **The monitor is blind.** The agent crashes or the metrics pipeline fails and dashboards go quiet, which looks like healthy. Fix: alert on missing data, and monitor from outside with a synthetic check that behaves like a user.\n3. **Averages hide pain.** Average latency is fine while one in twenty requests takes ten seconds. Fix: alert on p95 or p99.\n4. **Everything restarts at once.** A readiness check that depends on a flaky downstream removes all instances from the load balancer. Fix: separate liveness from readiness and keep readiness to hard dependencies.\n5. **No one knows what to do at 3 a.m.** The alert fires and the only person who understands it is asleep. Fix: runbooks, an on-call rotation and a handover document for the customer.\n6. **High-cardinality metrics blow up the bill.** Labelling a metric with user id or request id creates millions of series. Fix: keep labels bounded (service, route, status class), and put per-request detail in logs and traces.",
    "analogy": "It is a hospital monitor. A few vital signs tell a nurse in seconds whether the patient is fine, an alarm sounds only when a vital sign crosses a line for long enough, and a protocol on the wall says what to do next.",
    "examples": [
      {
        "title": "Compute the four golden signals and decide what alerts (runnable)",
        "language": "javascript",
        "code": "function goldenSignals(requests, windowSeconds, cpuPercent) {\n  const sorted = requests.map((r) => r.ms).sort((a, b) => a - b);\n  const p95 = sorted[Math.max(0, Math.ceil(sorted.length * 0.95) - 1)];\n  const errors = requests.filter((r) => r.status >= 500).length;\n  return {\n    latencyP95: p95,\n    trafficRps: requests.length / windowSeconds,\n    errorRate: errors / requests.length,\n    saturation: cpuPercent / 100,\n  };\n}\n\nconst limits = { latencyP95: 800, errorRate: 0.02, saturation: 0.85 };\n\nfunction alerts(signals) {\n  return Object.keys(limits)\n    .filter((name) => signals[name] > limits[name])\n    .map((name) => name + \"=\" + signals[name].toFixed(2) + \" exceeds \" + limits[name]);\n}\n\nconst healthy = Array.from({ length: 200 }, (_, i) => ({ ms: 100 + (i % 50), status: 200 }));\nconst degraded = Array.from({ length: 200 }, (_, i) => ({ ms: 300 + i * 5, status: i % 20 === 0 ? 503 : 200 }));\n\nconsole.log(alerts(goldenSignals(healthy, 60, 40)));\nconsole.log(alerts(goldenSignals(degraded, 60, 92)));",
        "explanation": "Two simulated windows of traffic: a healthy one and a degraded one. The function turns raw requests into latency (p95), traffic, error rate and saturation, and the alert function compares each with a limit. The healthy window raises nothing. The degraded window breaches all three limits, and each message says which signal and by how much.",
        "walkthrough": [
          {
            "code": "const p95 = sorted[Math.max(0, Math.ceil(sorted.length * 0.95) - 1)];",
            "explanation": "p95 is the value below which 95 percent of requests fall; sort the latencies and pick that position instead of averaging."
          },
          {
            "code": "const errors = requests.filter((r) => r.status >= 500).length;",
            "explanation": "Server errors (5xx) count as failures. Client errors such as 404 usually do not mean your service is unhealthy."
          },
          {
            "code": "trafficRps: requests.length / windowSeconds,",
            "explanation": "Traffic is requests per second over the window. Alerting on a sharp drop catches outages that produce no errors."
          },
          {
            "code": "saturation: cpuPercent / 100,",
            "explanation": "Saturation is how full the scarcest resource is. Here CPU stands in; a real service might also track memory, connections or queue depth."
          },
          {
            "code": "return Object.keys(limits)\n  .filter((name) => signals[name] > limits[name])",
            "explanation": "Each signal with a limit is checked, and only breaching signals produce a message, so a quiet system produces an empty list."
          }
        ]
      },
      {
        "title": "SLO error budget and burn rate (arithmetic you will use in alerts)",
        "language": "javascript",
        "code": "function burnRate(errorRate, sloTarget) {\n  return errorRate / (1 - sloTarget);\n}\n\nfunction budgetRemaining(totalRequests, failedRequests, sloTarget) {\n  const allowed = totalRequests * (1 - sloTarget);\n  return (allowed - failedRequests) / allowed;\n}\n\nconst slo = 0.999;\nconsole.log(\"allowed failures per 1M:\", Math.round(1000000 * (1 - slo)));\nconsole.log(\"burn at 0.05% errors:\", burnRate(0.0005, slo).toFixed(1));\nconsole.log(\"burn at 1.44% errors:\", burnRate(0.0144, slo).toFixed(1));\nconsole.log(\"budget left after 400 of 1M failed:\", budgetRemaining(1000000, 400, slo).toFixed(2));\nconsole.log(\"budget left after 1500 of 1M failed:\", budgetRemaining(1000000, 1500, slo).toFixed(2));\nconst hoursToExhaust = 30 * 24 / burnRate(0.0144, slo);\nconsole.log(\"30-day budget gone in hours at 14.4x:\", hoursToExhaust.toFixed(0));",
        "explanation": "With a 99.9 percent target you may fail 1,000 of every million requests. A 0.05 percent error rate burns at 0.5x, which is sustainable. A 1.44 percent error rate burns at 14.4x and would use up a 30-day budget in about 50 hours, which is why fast-burn alerts page immediately. The last budget line goes negative, meaning the SLO is already missed for the period."
      },
      {
        "title": "Debounced alerts: why a for-duration prevents flapping (failure case)",
        "language": "javascript",
        "code": "function makeAlert(threshold, forSamples) {\n  let breaching = 0;\n  let firing = false;\n  return function sample(value) {\n    breaching = value > threshold ? breaching + 1 : 0;\n    const shouldFire = breaching >= forSamples;\n    const change = shouldFire !== firing ? (shouldFire ? \"FIRE\" : \"RESOLVE\") : null;\n    firing = shouldFire;\n    return change;\n  };\n}\n\nconst noisy = [0.1, 0.9, 0.1, 0.9, 0.1, 0.9, 0.1];\nconst sustained = [0.1, 0.9, 0.9, 0.9, 0.9, 0.1, 0.1];\n\nfor (const [label, series] of [[\"noisy\", noisy], [\"sustained\", sustained]]) {\n  const naive = makeAlert(0.5, 1);\n  const debounced = makeAlert(0.5, 3);\n  const naivePages = series.map(naive).filter((x) => x === \"FIRE\").length;\n  const debouncedPages = series.map(debounced).filter((x) => x === \"FIRE\").length;\n  console.log(label + \": naive pages=\" + naivePages + \", debounced pages=\" + debouncedPages);\n}",
        "explanation": "The noisy series crosses the threshold every other sample. The naive alert pages three times and teaches people to ignore it. Requiring three consecutive breaching samples produces no page for noise but still fires once for the sustained problem. The trade-off is detection delay: a for-duration of N samples means you learn about a real incident N samples later."
      }
    ],
    "howItWorks": "A typical pipeline has four stages. **Collect**: agents or SDKs on each host and service expose or push metrics, logs and traces (on AWS, CloudWatch collects many automatically, and you add custom metrics). **Store**: a time-series database keeps samples at a resolution that coarsens with age. **Evaluate**: an alert engine runs rules on a schedule, for example error rate above 2 percent for 5 minutes. **Notify**: a firing alert goes to a pager, chat channel or ticket with a link to the dashboard and runbook.\n\nDesign alerts top-down. Start with the user journey (can a customer submit a document and get an answer?), measure it with a **synthetic check** (a scripted request every minute from outside) and the golden signals, then add alerts for saturation that will cause trouble soon (disk 90 percent full, queue age growing). Dashboards are organised the same way: one overview per service with the four signals, then drill-downs per dependency.\n\nEvery alert needs an owner and a decision: page now, ticket for working hours, or dashboard only. After an incident, ask which signal would have caught it earlier and whether any alert fired that nobody needed.",
    "diagram": "  services/hosts --> [collector] --> [time-series store]\n   metrics, logs,                          |\n   traces                                  v\n                                    [alert rules]\n                                     for 5 min\n                                          |\n            +-----------------------------+\n            v                             v\n       page a human                  ticket / chat\n       (user pain now)               (needs work soon)\n            |\n            v\n        [runbook] --> confirm --> fix --> note what to improve\n\n  outside the system: synthetic check every minute",
    "whyItExists": "Distributed systems fail in partial, surprising ways: a slow dependency, a full disk, a queue that quietly backs up. You cannot fix what you cannot see, and people cannot watch screens forever. Monitoring turns system behaviour into numbers a machine can watch, so humans are interrupted only when it matters and have evidence when it does. For a customer deployment it is also part of the handover: it shows the customer's team how to know the system is healthy without you.",
    "whenToUse": "Set up monitoring before the first customer traffic, not after the first incident. Use golden signals and a synthetic check for every service, add saturation alerts for resources that fill up (disks, connections, queues), and use SLOs with burn-rate alerts once you have real traffic and a clear promise to keep. Agree with the customer who is on call and what the runbook says before go-live.",
    "whenNotToUse": "Do not page on raw infrastructure metrics such as CPU above 80 percent when no user is affected; put them on a dashboard or a ticket queue. Do not build a heavy metrics platform for a one-off script or prototype, where logs and a manual check are enough. Do not set SLOs you cannot measure or do not intend to defend, because an ignored SLO is worse than none. Avoid copying generic alert templates without tuning thresholds to the real traffic.",
    "commonMistakes": [
      "Alerting on every metric that can be graphed, so the pager is noisy and people stop trusting it.",
      "Watching average latency instead of p95 or p99, which hides the slow tail users actually complain about.",
      "No alert on missing data, so a broken collector looks the same as a healthy quiet system.",
      "A readiness check that calls every downstream, so one flaky dependency removes all instances from rotation.",
      "Alerts with no runbook or owner, which leaves the on-call engineer guessing at 3 a.m.",
      "Using unbounded labels such as user id on metrics, which explodes storage and cost.",
      "Setting thresholds once and never revisiting them as traffic grows or after incidents."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For a document-summarising API, list one concrete metric for each of the four golden signals. Then classify these as page, ticket or dashboard only: p95 latency above 5 s for 10 minutes, disk at 70 percent, one failed health probe, queue age growing for 30 minutes."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the alert simulation to require N consecutive breaching samples to fire and M consecutive healthy samples to resolve. Show that it stops flapping on a noisy series, and measure the added detection delay for a real outage."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: add a /health (liveness) and /ready (readiness) endpoint plus a /metrics endpoint exposing request count, error count and a latency histogram to a small Node or Python service. Write a script that polls it every second, prints the four golden signals and flags breaches."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: kill the metrics collector, fill the disk, make a dependency 10x slower, and return errors for 3 percent of requests. For each, check whether your alerts fire, how long they take and whether the alert text says what to do. Fix gaps, including an alert on missing data."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the monitoring handover document for a customer: the SLOs and their error budgets, the dashboard layout, every paging alert with threshold and runbook link, the on-call expectations, and a short section on which alerts are deliberately not paging and why."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What are the four golden signals and why those four?",
        "answer": "Latency, traffic, errors and saturation. Together they describe a service from the user's side (how fast, how much, how often it fails) plus how close it is to running out of its scarcest resource. They are generic enough to apply to any service and are a good first set before you add domain metrics."
      },
      {
        "question": "Why prefer p95 or p99 over average latency?",
        "answer": "The average blends fast and slow requests, so a slow tail can hurt many users while the average looks fine. Percentiles show what a given share of users actually experience. For alerting I use p95 or p99 with a duration, and I chart the distribution so I can see the tail."
      },
      {
        "question": "What is an error budget and how do you use it?",
        "answer": "It is the failure allowed by your SLO: 99.9 percent over 30 days leaves 0.1 percent. When budget is plentiful you can ship faster or take risks; when it is nearly spent you slow down and fix reliability. Burn-rate alerts page when the budget is being consumed fast enough to matter."
      },
      {
        "question": "Your pager fires 30 times a week and nobody reacts. What do you do?",
        "answer": "Audit every alert from the last weeks: which required action, which were duplicates, which self-resolved. Delete or downgrade those that did not need a human, add a for-duration to flappy ones, and keep paging only for user-visible symptoms with runbooks. The goal is that each page is rare and means something."
      },
      {
        "question": "What is the difference between liveness and readiness checks?",
        "answer": "Liveness asks whether the process is stuck and should be restarted. Readiness asks whether it can serve traffic now and should receive requests. Mixing them causes restart loops when a dependency is down, or traffic to instances that are not ready."
      },
      {
        "question": "How do you know your monitoring itself is working?",
        "answer": "Alert on absent data and on the collector's own health, run an external synthetic check that behaves like a user, and test alerts deliberately by causing a controlled failure in staging. If a dashboard can go quiet without anyone noticing, it is not monitoring."
      },
      {
        "question": "You inherit a customer's system with no monitoring. What do you set up in the first week?",
        "answer": "An external synthetic check on the main user path, golden-signal dashboards and alerts for the main service, saturation alerts for disks, database connections and queues, log aggregation, and a minimal runbook with an owner. Then I agree SLOs with the customer once I have some real data on what normal looks like."
      },
      {
        "question": "How would you monitor an LLM-backed feature differently from a normal API?",
        "answer": "Add model latency and error rate by provider, token counts and cost per request, queue age for async jobs, rate-limit responses and quality proxies such as empty or refused answers and user feedback. Correctness is harder to alert on, so I sample outputs for review and track an offline evaluation set over time."
      }
    ],
    "keywords": [
      "golden signals",
      "SLO",
      "error budget",
      "burn rate",
      "alerting",
      "runbook",
      "readiness check",
      "observability"
    ],
    "relatedTopics": [
      "cloudwatch",
      "workflow-monitoring",
      "cloud-deployment-strategies",
      "audit-logging"
    ]
  },
  {
    "id": "cost-optimization",
    "title": "Cost optimization",
    "level": "intermediate",
    "description": "Phase 6 (Cloud and infrastructure): seeing where cloud money goes, then removing waste with right-sizing, scheduling, commitments and storage tiers without hurting reliability.",
    "explanation": "Cloud bills grow quietly, because every engineer can create a resource and nobody is reminded to delete it. **Cost optimization** (often called FinOps) means making spend visible, attributing it to owners, and removing waste while keeping the service reliable. For a forward deployed engineer this matters twice: you often build in the customer's account, so the bill is theirs, and a surprise bill damages trust faster than most bugs.\n\nThe order matters: **measure, then cut, then commit.**\n1. **See it.** Turn on cost reporting and budgets with alerts, and **tag** every resource with at least project, environment and owner. Untagged spend cannot be assigned and so is never fixed.\n2. **Remove waste.** Delete what nobody uses: unattached disks, old snapshots, idle load balancers, forgotten dev stacks.\n3. **Right-size.** Match instance size to measured usage. If average CPU is 5 percent and the peak is 20, a smaller instance does the same work.\n4. **Schedule.** Non-production environments rarely need to run at night or at weekends: 50 working hours out of 168 is about 30 percent of the time.\n5. **Commit only for what is steady.** Reserved capacity and savings plans give a discount in return for a one- or three-year commitment of a certain hourly spend. **Spot** instances are spare capacity at a steep discount that the provider can take back with short notice, so they suit interruptible work such as batch jobs, not your only web server.\n\n**Where bills usually hide surprises**\n- **Data transfer.** Traffic out to the internet, across regions and sometimes across availability zones is charged; ingress is generally cheap or free. Chatty cross-AZ designs and large downloads add up.\n- **NAT gateways.** They charge per hour and per gigabyte processed, so a private subnet pulling container images or calling an LLM API through a NAT can cost more than the servers behind it. Gateway endpoints for services such as S3 avoid that path.\n- **Storage that never shrinks.** Logs, snapshots and S3 objects accumulate. Use lifecycle rules to move old data to cheaper tiers and expire it, and set log retention.\n- **Idle but billed.** Databases, load balancers and provisioned capacity cost money while doing nothing.\n- **Pricing varies by provider, region and over time**, so always check the current price list or use the provider's calculator for real decisions.\n\n**AI workloads add their own cost model.** LLM calls are priced per token (input and output usually priced differently), so cost scales with prompt size, retrieved context and the number of agent steps. Levers: shorter prompts and tighter retrieval, a smaller model for easy steps, caching repeated prompts (prompt caching, where the provider supports it, and your own result cache), batching non-urgent work (many providers offer discounted batch APIs), and per-tenant budgets and rate limits so one customer cannot run up the bill. GPU instances are expensive per hour, so scale them to zero when idle.\n\n**Optimise against a unit cost, not just the total.** A total that rises because customers grew is fine; **cost per document processed** or **cost per active tenant** rising is the warning. Unit cost also lets you price your solution honestly.\n\n**What actually goes wrong in production**\n1. **Over-commitment.** You buy a one-year commitment sized for peak usage, then the workload shrinks or moves, and you pay for capacity you do not use. Fix: commit only to the steady baseline you have observed for months, and ramp commitments in steps.\n2. **Cost cutting causes an outage.** A right-sizing from peak-blind averages starves the service under load, or spot instances are used for a stateful service. Fix: size by high percentiles, load test after changes, keep spot to interruptible work with checkpointing.\n3. **The runaway loop.** A retry storm or a buggy agent calls a paid API thousands of times overnight. Fix: budgets with alerts, rate limits and spend caps per tenant, a maximum number of steps per run.\n4. **Untagged mystery spend.** Nobody owns a large line item, so nobody deletes it. Fix: enforce tags at creation, review the untagged report weekly.\n5. **Savings that cost more engineer time than they save.** Spending two weeks to shave 20 dollars a month. Fix: rank by monthly savings and risk, and start with the biggest line items.\n6. **Deleting something someone needed.** A cleanup script removes a snapshot that was the only backup. Fix: tag and notify first, stop before delete, and keep a grace period.",
    "analogy": "It is like checking your electricity bill: first find which appliances use the most, switch off lights in empty rooms and fit a smaller heater, and only after months of steady use sign a fixed-price contract. Signing it first locks in a plan for a house you may not keep.",
    "examples": [
      {
        "title": "A cost model: right-size and schedule a dev environment (runnable)",
        "language": "javascript",
        "code": "const ILLUSTRATIVE_PRICES = { vcpuHour: 0.04, gbRamHour: 0.005, gbStorageMonth: 0.02, gbEgress: 0.08 };\nconst HOURS_PER_MONTH = 730;\n\nfunction monthlyCost(workload) {\n  const compute = workload.vcpus * ILLUSTRATIVE_PRICES.vcpuHour * HOURS_PER_MONTH * workload.hoursOnFraction;\n  const memory = workload.gbRam * ILLUSTRATIVE_PRICES.gbRamHour * HOURS_PER_MONTH * workload.hoursOnFraction;\n  const storage = workload.gbStored * ILLUSTRATIVE_PRICES.gbStorageMonth;\n  const egress = workload.gbEgress * ILLUSTRATIVE_PRICES.gbEgress;\n  return { compute, memory, storage, egress, total: compute + memory + storage + egress };\n}\n\nconst devBefore = { vcpus: 8, gbRam: 32, gbStored: 500, gbEgress: 100, hoursOnFraction: 1 };\nconst devAfter = { ...devBefore, vcpus: 4, gbRam: 16, hoursOnFraction: 50 / 168 };\n\nfor (const [label, workload] of [[\"before\", devBefore], [\"right-sized and nights/weekends off\", devAfter]]) {\n  const cost = monthlyCost(workload);\n  console.log(label + \": \" + cost.total.toFixed(2) + \" (compute \" + cost.compute.toFixed(2) + \", egress \" + cost.egress.toFixed(2) + \")\");\n}",
        "explanation": "The prices in this example are made-up numbers labelled ILLUSTRATIVE, not any provider's real rates. The point is the shape of the calculation: compute and memory scale with size and with hours switched on, storage does not shrink when you switch off, and egress is a separate line. Halving the size and running 50 hours a week cuts the dev environment's cost dramatically, while storage and transfer stay put, so the next cuts must come from other levers.",
        "walkthrough": [
          {
            "code": "const ILLUSTRATIVE_PRICES = { vcpuHour: 0.04, gbRamHour: 0.005, gbStorageMonth: 0.02, gbEgress: 0.08 };",
            "explanation": "Made-up unit prices. Real ones vary by provider, region and instance family, so replace them with numbers from the current price list."
          },
          {
            "code": "const compute = workload.vcpus * ILLUSTRATIVE_PRICES.vcpuHour * HOURS_PER_MONTH * workload.hoursOnFraction;",
            "explanation": "Compute cost is size times price times hours. The hoursOnFraction factor is where scheduling saves money."
          },
          {
            "code": "const storage = workload.gbStored * ILLUSTRATIVE_PRICES.gbStorageMonth;",
            "explanation": "Storage is billed for what exists, not for hours switched on. Stopping a machine does not stop disk charges."
          },
          {
            "code": "const devAfter = { ...devBefore, vcpus: 4, gbRam: 16, hoursOnFraction: 50 / 168 };",
            "explanation": "The after scenario halves the size and runs 50 of the 168 hours in a week, using object spread to change only those fields."
          },
          {
            "code": "console.log(label + \": \" + cost.total.toFixed(2) + ...",
            "explanation": "Print the total and the biggest components, so you can see which lever moved the bill and which line is now dominant."
          }
        ]
      },
      {
        "title": "Find waste in a resource inventory, including untagged spend (Python, offline)",
        "language": "python",
        "code": "import datetime\n\ntoday = datetime.date(2026, 1, 31)\n\ninventory = [\n    {\"id\": \"vol-1\", \"kind\": \"disk\", \"attached\": False, \"last_used\": datetime.date(2025, 11, 2), \"tags\": {\"project\": \"search\", \"env\": \"prod\"}},\n    {\"id\": \"i-2\", \"kind\": \"instance\", \"cpu_avg\": 3, \"last_used\": today, \"tags\": {\"project\": \"search\", \"env\": \"dev\"}},\n    {\"id\": \"lb-3\", \"kind\": \"load_balancer\", \"requests_7d\": 0, \"last_used\": datetime.date(2025, 12, 1), \"tags\": {}},\n    {\"id\": \"i-4\", \"kind\": \"instance\", \"cpu_avg\": 61, \"last_used\": today, \"tags\": {\"project\": \"billing\", \"env\": \"prod\"}},\n]\n\nREQUIRED_TAGS = {\"project\", \"env\"}\n\n\ndef findings(item):\n    result = []\n    missing = REQUIRED_TAGS - set(item[\"tags\"])\n    if missing:\n        result.append(\"untagged: missing \" + \",\".join(sorted(missing)))\n    if item[\"kind\"] == \"disk\" and not item[\"attached\"]:\n        result.append(\"unattached disk\")\n    if item[\"kind\"] == \"instance\" and item[\"cpu_avg\"] < 5:\n        result.append(\"idle instance, candidate to right-size or schedule off\")\n    if item[\"kind\"] == \"load_balancer\" and item[\"requests_7d\"] == 0:\n        result.append(\"load balancer with no traffic\")\n    return result\n\n\nfor item in inventory:\n    problems = findings(item)\n    print(item[\"id\"], \"->\", problems if problems else \"ok\")",
        "explanation": "The inventory is hard-coded sample data standing in for what a provider's API or cost report would return. The checks flag an unattached disk, an idle instance, a load balancer with no traffic and missing tags, and the clean production instance passes. The load balancer shows a failure case: it is both untagged and unused, so nobody knows whom to ask before deleting it. Real tools should list candidates and notify owners, not delete automatically."
      },
      {
        "title": "Commitment break-even: when reserving capacity beats on-demand",
        "language": "javascript",
        "code": "const ILLUSTRATIVE = { onDemandPerHour: 0.10, commitPerHour: 0.062 };\n\nfunction monthlyCosts(utilization) {\n  const hours = 730;\n  const onDemand = ILLUSTRATIVE.onDemandPerHour * hours * utilization;\n  const committed = ILLUSTRATIVE.commitPerHour * hours;\n  return { onDemand, committed };\n}\n\nconst breakEven = ILLUSTRATIVE.commitPerHour / ILLUSTRATIVE.onDemandPerHour;\nconsole.log(\"commitment pays off above utilization:\", breakEven.toFixed(2));\n\nfor (const utilization of [1, 0.8, 0.7, 0.4]) {\n  const { onDemand, committed } = monthlyCosts(utilization);\n  const verdict = committed < onDemand ? \"commit wins\" : \"on-demand wins\";\n  console.log(\"utilization \" + utilization + \": on-demand \" + onDemand.toFixed(2) + \" vs committed \" + committed.toFixed(2) + \" -> \" + verdict);\n}",
        "explanation": "Again with illustrative prices. A commitment charges every hour whether used or not, so it only wins above a break-even utilisation, here the committed price divided by the on-demand price. At 40 percent utilisation the commitment costs more than just paying on-demand, which is the over-commitment failure in numbers. Commit to the part of the load that runs nearly all the time and leave the variable part on-demand."
      }
    ],
    "howItWorks": "Providers meter usage per resource (instance-hours, gigabyte-months, requests, gigabytes transferred, tokens) and bill the sum. Cost tooling reads that metering, groups it by service, account and **cost allocation tags**, and lets you set **budgets** that alert at thresholds (for example 50, 80 and 100 percent of a monthly amount) or on forecasted overspend. On AWS the usual tools are the billing console, Cost Explorer, Budgets and the Cost and Usage Report.\n\nA repeatable review loop works well: pull last month's spend by service and by tag, list the top five line items, ask of each whether it is needed, the right size, running only when needed, on the cheapest suitable pricing model, and in the cheapest suitable storage tier. Make a small change, check metrics for a week, record the saving and move to the next.\n\nBuild guardrails so waste does not return: mandatory tags enforced by policy, automatic shutdown schedules for non-production, log retention defaults, per-environment budgets, and per-tenant limits for paid AI APIs.",
    "diagram": "  usage metered per resource\n          |\n          v\n  [billing data] --tags--> by project / env / owner\n          |\n          v\n   top line items\n          |\n   +------+--------+---------+---------+\n   v      v        v         v         v\n delete  right-   schedule  commit    storage\n unused  size     off hours steady    lifecycle\n          |\n          v\n  check metrics/SLOs after each change\n  budget alerts catch regressions",
    "whyItExists": "The cloud's pay-per-use model removes up-front cost but also the natural brake of buying hardware, so spending follows how engineers behave rather than a procurement plan. Left alone, bills drift up through forgotten resources, oversized defaults and hidden transfer fees. Cost optimization puts a feedback loop on that. For a customer engagement, a solution that works but costs more to run than the value it delivers is a failed solution.",
    "whenToUse": "Do a basic pass early: tags, budgets with alerts and schedules for non-production, which are cheap and prevent the worst surprises. Do deeper right-sizing and commitments once you have a few weeks to months of real usage data. Revisit when traffic patterns change, before renewing commitments and whenever unit cost per document or per tenant moves. Always do it before handing a system to a customer, who inherits the bill.",
    "whenNotToUse": "Do not cut cost at the expense of reliability for a customer-facing path, for example by running production on spot or by removing redundancy, unless the customer has accepted the risk. Do not buy long commitments for a workload that is new, shrinking or likely to move. Do not spend engineering weeks chasing small savings when one large line item is untouched, and do not prematurely optimise a prototype whose bill is a few dollars.",
    "commonMistakes": [
      "Buying reserved capacity or a savings plan before observing steady usage, then paying for idle commitment.",
      "Ignoring data transfer and NAT gateway charges until they exceed the compute bill.",
      "Right-sizing from average CPU instead of high percentiles, so the service falls over at peak.",
      "Running dev and test environments around the clock because nobody owns switching them off.",
      "Skipping tags, so large cost lines have no owner and no one is asked to justify them.",
      "Letting logs and snapshots grow forever without retention or lifecycle rules.",
      "Giving an AI feature no per-tenant limit or budget, so one runaway loop or heavy user produces a large bill."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify each as waste, right-sizing, scheduling, commitment or storage lifecycle: an unattached disk, an instance at 5 percent CPU, a dev stack running at night, a database that runs 24/7 for a year, 2-year-old logs in the standard storage tier. Explain which carries the most risk to remove."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the inventory checker to read resources from a JSON file, add a rule for snapshots older than 90 days with no owner tag, and output a report sorted by estimated monthly saving using made-up unit prices clearly labelled as illustrative."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a cost calculator for a document-processing pipeline (storage, compute per document, LLM tokens per document, egress). Given documents per month, output total and unit cost, then show the effect of a smaller model for easy documents, prompt caching and batch processing."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: simulate a retry storm or agent loop that calls a paid API 10,000 times. Add a per-tenant budget, rate limit and step cap, and show each stopping the damage. Then simulate right-sizing too far and a commitment bigger than steady usage, and record what each costs."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the cost runbook for a customer handover: tagging standard, budgets and alert thresholds, what is scheduled off and when, the monthly review checklist with top-five line items, unit-cost definitions, the commitment policy and the steps to follow when a budget alert fires."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Where do you start when a customer says their cloud bill is too high?",
        "answer": "Make the spend visible: pull spend by service and by tag, list the top line items and find the untagged share. Then work on the biggest items first, asking whether each is needed, the right size, running only when needed and on the right pricing model. I avoid buying commitments until I understand the baseline."
      },
      {
        "question": "What is right-sizing and what is the risk?",
        "answer": "Choosing an instance or database size that matches measured usage instead of a guessed or default one. The risk is sizing from averages and starving the service at peak, so I use high percentiles, add headroom, change one thing at a time and watch latency and saturation afterwards."
      },
      {
        "question": "When do reserved capacity or savings plans make sense and when do they not?",
        "answer": "When a workload runs steadily for the length of the commitment, so the discount outweighs paying for hours you might not use. They are wrong for new, shrinking or spiky workloads, because the commitment is charged whether or not you use it. The break-even is the committed price divided by the on-demand price, expressed as utilisation."
      },
      {
        "question": "What is spot capacity good for?",
        "answer": "Interruptible, restartable work such as batch processing, queue workers that checkpoint, CI runners and some training jobs, because the provider can reclaim it on short notice. It is a poor fit for a single stateful server or latency-sensitive front end unless you have fallback capacity."
      },
      {
        "question": "A NAT gateway charge is the biggest line on the bill. What do you check?",
        "answer": "What traffic goes through it: image pulls, calls to storage or to external APIs, and cross-AZ flows. I would add gateway or interface endpoints for AWS services such as S3, cache images, put heavy traffic in public subnets where appropriate with security controls, and confirm the savings against the processed-gigabyte metric."
      },
      {
        "question": "How would you control the cost of an LLM-powered feature?",
        "answer": "Measure cost per request in tokens, then reduce prompt and retrieved context size, route simple steps to a smaller model, cache repeated work, batch non-urgent jobs where the provider offers discounts, and cap agent steps. Add per-tenant budgets and alerts so one customer cannot run up the bill unnoticed."
      },
      {
        "question": "How do you stop cost optimisation from breaking production?",
        "answer": "Rank changes by saving and risk, change one thing at a time, keep a rollback, check golden signals before and after, and load test where the change affects capacity. Deletions go through a notify, stop, then delete process with a grace period and a backup."
      },
      {
        "question": "What metrics would you give a customer to track cost over time?",
        "answer": "Total spend by project and environment, unit cost such as cost per document processed or per active tenant, budget burn against forecast, the untagged percentage and commitment coverage and utilisation. Unit cost matters most because it separates healthy growth from waste."
      }
    ],
    "keywords": [
      "FinOps",
      "right-sizing",
      "savings plans",
      "spot instances",
      "cost allocation tags",
      "data transfer",
      "budgets",
      "unit cost"
    ],
    "relatedTopics": [
      "aws-ec2",
      "aws-s3",
      "cloudwatch",
      "terraform"
    ]
  }
];
