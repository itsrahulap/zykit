import type { Topic } from "../../types/content";

export const networkingTopics: Topic[] = [
  {
    "id": "how-the-internet-works",
    "title": "How the internet works",
    "level": "beginner",
    "description": "Networking: how a request travels from your device to a server and back, and which layer to blame when it breaks.",
    "explanation": "The internet is a network of networks. Data is cut into **packets** (small chunks with a destination address), and **routers** forward each packet toward its destination one **hop** at a time. No router knows the whole path, and different packets of one conversation can take different routes.\n\nNetworking is built in **layers**, each doing one job for the layer above:\n- **Link**: moves bits across one cable or Wi-Fi hop.\n- **IP**: addresses machines and moves packets between networks. Best effort: packets can be lost, duplicated or reordered.\n- **TCP / UDP**: adds ports, and for TCP, reliable ordered delivery.\n- **TLS**: encrypts and authenticates the connection.\n- **HTTP** (or your own protocol): gives the bytes meaning.\n\nA page load is a chain: **DNS** turns the name into an IP, **TCP** opens a connection (a handshake costs one round trip), **TLS** negotiates keys (commonly one or two more round trips), then **HTTP** sends the request and the response flows back. Each step has its own failure signature, which is why a good debugger asks \"which step failed?\" instead of saying \"the network is down\".\n\n**What actually goes wrong in production**\n- **Name does not resolve** (DNS error): fix the record, resolver or typo. The server is never reached.\n- **Connection refused**: the machine answered but nothing listens on that port, or a firewall rejected it. Check the service and port.\n- **Connection hangs then times out**: packets are silently dropped (firewall, security group, wrong route) or the server is overloaded. Always set client timeouts, and test the path with `curl -v` or `nc -vz host port`.\n- **Connected but slow**: latency is bounded by round trips and distance, so a chatty protocol across regions hurts more than bandwidth does.",
    "analogy": "Posting a large parcel as many small envelopes through post offices that each only know the next office to hand it to; the receiver reassembles them.",
    "examples": [
      {
        "title": "Speak HTTP by hand over a raw TCP socket",
        "code": "const http = require(\"http\");\nconst net = require(\"net\");\n\nconst server = http.createServer((req, res) => {\n  res.setHeader(\"Content-Type\", \"text/plain\");\n  res.end(\"hello from \" + req.url);\n});\n\nserver.listen(0, \"127.0.0.1\", () => {\n  const { port } = server.address();\n  const socket = net.connect(port, \"127.0.0.1\");\n  socket.write(\"GET /demo HTTP/1.1\\r\\nHost: localhost\\r\\nConnection: close\\r\\n\\r\\n\");\n  let reply = \"\";\n  socket.on(\"data\", (chunk) => (reply += chunk));\n  socket.on(\"end\", () => {\n    console.log(reply);\n    server.close();\n  });\n});",
        "explanation": "Runs entirely on localhost. HTTP is just text sent over a TCP connection; browsers and libraries do exactly this, plus DNS and TLS.",
        "walkthrough": [
          {
            "code": "server.listen(0, \"127.0.0.1\", ...)",
            "explanation": "Starts an HTTP server on a free port chosen by the OS (0 means pick one), reachable only from this machine."
          },
          {
            "code": "net.connect(port, \"127.0.0.1\")",
            "explanation": "Opens a plain TCP connection. IP and port are already known, so there is no DNS and no TLS here."
          },
          {
            "code": "socket.write(\"GET /demo HTTP/1.1\\r\\nHost: ...\")",
            "explanation": "The HTTP request is a request line, headers, and a blank line (CRLF CRLF) that marks the end of the headers."
          },
          {
            "code": "Connection: close",
            "explanation": "Asks the server to close after replying, so the 'end' event tells us the response is complete."
          },
          {
            "code": "socket.on(\"data\", ...)",
            "explanation": "TCP delivers a stream of bytes in chunks. We append them and print the status line, headers and body once the stream ends."
          }
        ]
      },
      {
        "title": "Refused versus silent: two different failures",
        "code": "const net = require(\"net\");\n\nfunction probe(port, timeoutMs) {\n  return new Promise((resolve) => {\n    const socket = net.connect(port, \"127.0.0.1\");\n    socket.setTimeout(timeoutMs);\n    socket.on(\"connect\", () => socket.write(\"ping\"));\n    socket.on(\"timeout\", () => {\n      socket.destroy();\n      resolve(\"timeout: connected, no reply within \" + timeoutMs + \"ms\");\n    });\n    socket.on(\"error\", (error) => resolve(\"error: \" + error.code));\n  });\n}\n\nconst silent = net.createServer(() => {});\nsilent.listen(0, \"127.0.0.1\", async () => {\n  console.log(await probe(silent.address().port, 300));\n  const closed = net.createServer();\n  closed.listen(0, \"127.0.0.1\", () => {\n    const freePort = closed.address().port;\n    closed.close(async () => {\n      console.log(await probe(freePort, 300));\n      silent.close();\n    });\n  });\n});",
        "explanation": "A server that accepts but never answers produces a timeout; a port with no listener produces ECONNREFUSED immediately. The fix and the owner differ, so the client must report them differently. Localhost only."
      }
    ],
    "howItWorks": "1. The OS asks a **resolver** for the IP (DNS), unless it already has a cached answer.\n2. TCP handshake with that IP and port (SYN, SYN-ACK, ACK). Your packets leave through your **default gateway** (usually the home or office router), and NAT may rewrite your private address to a public one.\n3. For HTTPS, a TLS handshake follows. Then the HTTP request goes out and the response comes back as a stream of packets that TCP reassembles in order.\n4. Each router looks only at the destination IP and picks the next hop from its routing table. If a link fails, routing adapts and later packets take another path.\n\nLatency is mostly **round trips times distance**. Distance sets a floor on round-trip time however fast your code is. Reusing connections (keep-alive) and fewer sequential calls are the main levers.",
    "diagram": "client           router(s)            server\n  | --DNS--> resolver                    |\n  | ---- TCP SYN ---------------------> |\n  | <--- SYN-ACK ---------------------- |\n  | ---- ACK -------------------------> |\n  | ---- TLS handshake <--------------> |\n  | ---- HTTP request ----------------> |\n  | <--- HTTP response ---------------- |",
    "whyItExists": "Packet switching lets many users share the same links and lets traffic route around failures, unlike a dedicated circuit per call. Layering lets each piece (cables, IP, TCP, HTTP) be replaced without rewriting the others.",
    "whenToUse": "Use the layered model whenever a customer reports \"it can't connect\" or \"it is slow\": walk DNS, TCP, TLS, HTTP in order and find the first step that fails. It also guides integration design, such as deciding timeouts and retries per layer.",
    "whenNotToUse": "Do not start at packet level when the service already returns a clear application error such as an HTTP 401 or 500; the network worked, so read the response. Reach for packet captures only after cheaper checks (DNS, port, curl -v, logs) agree there is nothing else.",
    "commonMistakes": [
      "Saying \"the network is down\" without checking which step failed: DNS, connect, TLS or HTTP all fail differently.",
      "Making network calls with no timeout, so one silent drop hangs the whole worker.",
      "Assuming packets arrive once and in order; IP does not promise that, TCP rebuilds it.",
      "Testing only from your laptop; the customer's firewall, proxy and DNS often differ from yours.",
      "Ignoring latency: sequential round trips add up even when bandwidth is plentiful."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the five layers (link, IP, TCP/UDP, TLS, HTTP) and write one sentence on what each adds. Then classify these symptoms by layer: NXDOMAIN, connection refused, certificate expired, HTTP 502."
      },
      {
        "difficulty": "Medium",
        "prompt": "Run the raw-socket example, then change it to send a POST with a small body and a Content-Length header. Print only the status line and one header."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: write a 'connectivity doctor' script that, given a URL, reports separately the DNS result, TCP connect time, TLS handshake time and first byte time, so a customer can paste its output into a ticket."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: point the doctor script at a closed port, a port that accepts but never replies, and a name that does not exist. Confirm each produces a distinct, actionable message and that no run can hang longer than your timeout."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook 'Customer cannot reach the service'. It must list the checks in order (DNS, port, TLS, HTTP), the command for each, the symptom each result means, and who to escalate to for each failure."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What happens when you type a URL into a browser?",
        "answer": "The browser checks caches, resolves the name via DNS, opens a TCP connection to the IP, does a TLS handshake for HTTPS, sends the HTTP request, then receives and renders the response, fetching sub-resources the same way."
      },
      {
        "question": "Why does the internet use packets instead of dedicated circuits?",
        "answer": "Packets let many senders share links efficiently, and the network can reroute around failures. The cost is that delivery is best effort, so reliability and ordering are rebuilt at higher layers such as TCP."
      },
      {
        "question": "A customer says your API is unreachable. What do you check first?",
        "answer": "I reproduce from their network if possible and test each step: does the name resolve, does the port connect, does TLS succeed, what does HTTP return. Locating the first failing step tells me whether it is DNS, a firewall, the service or the application, and avoids guessing."
      },
      {
        "question": "Connection refused versus a timeout: what is the difference and why does it matter?",
        "answer": "Refused means the host answered and rejected the connection: no listener, or a firewall reject rule. A timeout means no answer at all, commonly silent drops, a wrong route or an overloaded host. Refused points at the service or port config; timeouts point at the path or capacity."
      },
      {
        "question": "Your integration is fast in staging but slow at the customer site in another region. Why?",
        "answer": "Probably round trips: each sequential call, TCP handshake and TLS handshake pays the full latency. I would measure per step, reuse connections, batch or parallelise calls, and move compute closer to the data if needed."
      },
      {
        "question": "How would you make a client robust against network failures?",
        "answer": "Set connect and read timeouts, retry only idempotent operations with backoff and jitter, cap retries, and surface a clear error that names the failing step."
      }
    ],
    "relatedTopics": [
      "ip-addresses-and-ports",
      "dns-resolution",
      "tcp-vs-udp",
      "http-and-https",
      "request-response-lifecycle"
    ],
    "keywords": [
      "packets",
      "routers",
      "layers",
      "latency",
      "timeout",
      "connection refused",
      "traceroute"
    ]
  },
  {
    "id": "ip-addresses-and-ports",
    "title": "IP addresses and ports",
    "level": "beginner",
    "description": "Networking: how machines and the programs on them are addressed, and why bind and firewall mistakes break integrations.",
    "explanation": "An **IP address** identifies a network interface, such as `93.184.216.34` (IPv4, four numbers 0-255) or `2001:db8::1` (IPv6, much larger space). A **port** (0-65535) picks one program on that machine. A connection is identified by the four values source IP, source port, destination IP, destination port.\n\nAddress ranges you must recognise:\n- `127.0.0.1` (and `::1`): **loopback**, this machine only.\n- **Private** ranges `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`: used inside networks, not routable on the internet. NAT lets many private hosts share one public address.\n- `169.254.x.x`: link-local, often means DHCP failed.\n- `0.0.0.0`: as a bind address, \"all interfaces\".\nWell-known ports: 80 HTTP, 443 HTTPS, 22 SSH, 5432 PostgreSQL. The client side uses a temporary **ephemeral** port chosen by the OS, commonly from a high range.\n\nA server **binds** to an address and port, then **listens**. Binding to `127.0.0.1` accepts only local clients; binding to `0.0.0.0` accepts connections on every interface. Inside containers, a service bound to `127.0.0.1` is unreachable even with a published port, a classic first-day bug.\n\n**What actually goes wrong in production**\n- **Address already in use**: two processes (or a stale one) want the same port. Find the owner with `lsof -i :PORT` or `ss -ltnp`, and make the port configurable.\n- **Works locally, not for the customer**: you bound to loopback, or a firewall or security group blocks the port. Bind to `0.0.0.0` where intended, and check the firewall in the direction of the traffic.\n- **Private IP in a config**: a `192.168.x.x` address that worked in the lab is meaningless at the customer site. Use hostnames and configuration, and ask for network diagrams early.\n- **Ephemeral port exhaustion**: a client opening a new connection per request can run out of local ports under load; reuse connections.",
    "analogy": "The IP address is the building's street address and the port is the apartment number; the doorman (the OS) hands each visitor to the right apartment.",
    "examples": [
      {
        "title": "Listen, connect, and see both addresses",
        "language": "python",
        "code": "import socket\nimport threading\n\nserver = socket.socket(socket.AF_INET, socket.SOCK_STREAM)\nserver.bind((\"127.0.0.1\", 0))\nserver.listen()\nhost, port = server.getsockname()\nprint(\"listening on\", host, port)\n\ndef client():\n    with socket.create_connection((host, port)) as connection:\n        print(\"client local address:\", connection.getsockname())\n\nthread = threading.Thread(target=client)\nthread.start()\nconnection, address = server.accept()\nprint(\"server sees client:\", address)\nconnection.close()\nthread.join()\nserver.close()",
        "explanation": "Runs on localhost. The server picks a free port; the client gets an ephemeral port from the OS, and both ends print the same pair.",
        "walkthrough": [
          {
            "code": "server.bind((\"127.0.0.1\", 0))",
            "explanation": "Claims an address and port. Port 0 asks the OS for any free port, which avoids clashes in tests."
          },
          {
            "code": "server.listen()",
            "explanation": "Marks the socket as accepting connections; the OS queues incoming handshakes."
          },
          {
            "code": "server.getsockname()",
            "explanation": "Reads back the real port the OS assigned, which the client then needs."
          },
          {
            "code": "socket.create_connection((host, port))",
            "explanation": "The client connects; the OS picks a random ephemeral source port."
          },
          {
            "code": "server.accept()",
            "explanation": "Returns a new socket for this client plus its (ip, port); the listening socket stays open for more."
          }
        ]
      },
      {
        "title": "Port clash, refused connection and address classification",
        "language": "python",
        "code": "import errno\nimport ipaddress\nimport socket\n\nfirst = socket.socket()\nfirst.bind((\"127.0.0.1\", 0))\nfirst.listen()\nport = first.getsockname()[1]\n\nsecond = socket.socket()\ntry:\n    second.bind((\"127.0.0.1\", port))\nexcept OSError as error:\n    print(\"bind failed:\", errno.errorcode[error.errno])\nsecond.close()\nfirst.close()\n\ntry:\n    socket.create_connection((\"127.0.0.1\", port), timeout=1)\nexcept ConnectionRefusedError:\n    print(\"connect failed: nothing listening on\", port)\n\nfor text in [\"10.1.2.3\", \"192.168.0.9\", \"127.0.0.1\", \"8.8.8.8\", \"169.254.1.1\"]:\n    address = ipaddress.ip_address(text)\n    print(text, \"private\" if address.is_private else \"public\", address.is_loopback)",
        "explanation": "Reproduces two classic errors (EADDRINUSE on bind, connection refused on connect) and uses the stdlib ipaddress module to classify addresses. Nothing leaves localhost; it only parses 8.8.8.8, it never contacts it."
      }
    ],
    "howItWorks": "The OS keeps a table of sockets. When a packet arrives, it looks at the destination IP and port, finds the socket (or listener) that owns them, and hands the data over. If no socket matches, the OS replies with a TCP reset, which the client sees as **connection refused**. A firewall instead usually drops silently, which the client sees as a **timeout**.\n\nRouting decides where outgoing packets go: if the destination is in the same subnet (for example `192.168.1.0/24`), the host talks to it directly, otherwise it sends the packet to its default gateway. **CIDR notation** `10.0.0.0/16` means the first 16 bits are the network and the rest identify hosts, so `/24` holds 256 addresses.",
    "whyItExists": "IPv4 gave every interface a short numeric address and ports let many services share one. NAT and private ranges were added because IPv4 addresses ran short; IPv6 restores a vast space but adoption varies by network.",
    "whenToUse": "Reason about addresses and ports when diagnosing refused or timed-out connections, writing firewall or security-group rules, configuring Docker or Kubernetes services, and choosing bind addresses. Ask customers for the exact IP ranges and ports they allow before you ship.",
    "whenNotToUse": "Do not hard-code IPs in code or configs you hand over; use DNS names or service discovery, because IPs change on redeploys and failovers. Do not expose a service on 0.0.0.0 just to make it work; bind narrowly or put a proxy in front.",
    "commonMistakes": [
      "Binding to 127.0.0.1 inside a container, then wondering why the published port is dead.",
      "Starting a second copy of a service on a port that is already taken and reading the error as a code bug.",
      "Assuming 192.168.x.x or 10.x.x.x addresses are reachable from the internet or from another network.",
      "Opening a firewall port for the wrong direction or protocol (TCP versus UDP).",
      "Treating refused and timeout as the same error when one means no listener and the other means a blocked path.",
      "Relying on IP allowlists for customers behind NAT or cloud egress addresses that change."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify each as loopback, private, link-local or public: 127.0.0.1, 172.20.5.4, 172.32.0.1, 169.254.7.7, 203.0.113.9. Say how many addresses a /24 and a /16 hold."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the listening example into a TCP echo server that handles three clients in turn. Run it bound to 127.0.0.1 and print each client's address and ephemeral port."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: write a port checker that takes a list of host:port pairs from a file, tries each with a 2 second timeout, and prints OPEN, REFUSED or TIMEOUT per line."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: occupy a port, then start your service on it and confirm a clear message is shown. Bind to 127.0.0.1 versus 0.0.0.0 inside a container and show which one the host can reach. Record which symptom (refused, timeout, in use) each case produces."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page 'network requirements' template for customer onboarding. It must list every needed port and protocol, direction (inbound or outbound), source and destination ranges, whether NAT is involved, and how to test each rule."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between binding to 127.0.0.1 and 0.0.0.0?",
        "answer": "127.0.0.1 accepts only connections from the same machine; 0.0.0.0 listens on all interfaces, so other machines can connect if the firewall allows it. Use loopback for private services and 0.0.0.0 (or a specific interface) for services meant to be reached remotely."
      },
      {
        "question": "What does 'connection refused' mean, and what does a timeout mean?",
        "answer": "Refused means the host responded with a reset because nothing listens on that port (or a reject rule applied). A timeout means no response at all, commonly a firewall dropping packets, a wrong route or a dead host. They send you to different owners and fixes."
      },
      {
        "question": "A service runs in Docker and curl on the host to the published port fails. What do you check?",
        "answer": "First whether the app inside binds to 0.0.0.0 rather than 127.0.0.1, then the port mapping, then host firewall rules and whether another process already owns the host port. I would test from inside the container and from the host to split app issues from mapping issues."
      },
      {
        "question": "Why do private addresses exist, and what is NAT?",
        "answer": "IPv4 has too few public addresses, so networks reuse private ranges internally and a NAT device rewrites source addresses to a shared public one for outbound traffic. The trade-off is that inbound connections need explicit forwarding, and address-based identification gets unreliable."
      },
      {
        "question": "A customer wants to allowlist your service's IP in their firewall. What do you advise?",
        "answer": "Ask whether the address is stable: cloud services and CDNs often change IPs. Offer a dedicated egress IP or a published range if available, or prefer allowlisting by DNS name or private connectivity. Document the process for notifying them of any change."
      },
      {
        "question": "Your high-throughput client starts failing with 'cannot assign requested address'. Why?",
        "answer": "Likely ephemeral port exhaustion: many short-lived connections leave sockets in TIME_WAIT and use up the local port range. Reuse connections with keep-alive or pooling, and only as a last resort widen the port range or tune kernel settings."
      }
    ],
    "relatedTopics": [
      "how-the-internet-works",
      "dns-resolution",
      "tcp-vs-udp",
      "proxies-and-reverse-proxies",
      "load-balancers"
    ],
    "keywords": [
      "ip address",
      "port",
      "localhost",
      "bind",
      "NAT",
      "CIDR",
      "EADDRINUSE"
    ]
  },
  {
    "id": "dns-resolution",
    "title": "DNS resolution",
    "level": "beginner",
    "description": "Networking: how a domain name becomes an IP address, how caching and TTLs shape migrations, and how DNS fails.",
    "explanation": "**DNS** (Domain Name System) is a distributed database that maps names to records. Programs ask a **recursive resolver** (provided by your ISP, company or a public service), which does the work and caches results. The data lives on **authoritative nameservers** that the domain owner controls.\n\nRecord types you will meet:\n- **A / AAAA**: name to IPv4 / IPv6 address.\n- **CNAME**: this name is an alias of another name (not allowed at the bare zone apex under standard rules; providers offer ALIAS or ANAME workarounds).\n- **MX**: mail servers. **TXT**: free text, used for domain verification, SPF and similar.\n- **NS**: which nameservers are authoritative.\n- **TTL**: seconds an answer may be cached.\nA lookup that finds no such name returns **NXDOMAIN**, and that negative answer is cached too.\n\nCaching happens at many layers: the browser, the OS, your application runtime, the resolver, sometimes a sidecar. That is why a record change is not instant and why two machines can legitimately see different answers for a while. Many runtimes (JVM, some HTTP clients) cache lookups for their own durations, ignoring the TTL.\n\n**What actually goes wrong in production**\n- **Stale answer after a migration**: the old IP keeps receiving traffic until caches expire. Lower the TTL (for example to 60 seconds) a full old-TTL ahead of the change, migrate, then raise it again.\n- **Split-horizon or private zones**: the name resolves inside the customer's VPN or VPC to a private IP and publicly to another. Always test from the customer's network and with the customer's resolver.\n- **Resolver outage or slow DNS**: every request suddenly takes seconds because lookups time out. Cache lookups, set DNS timeouts and monitor lookup latency.\n- **IPv6 first, broken IPv6 path**: the name returns AAAA, the connect hangs, then falls back to IPv4. Test both families.",
    "analogy": "A phone's contact list: you tap a name, and the phone looks up the number it actually dials; if the person changes numbers, your stored copy is wrong until you refresh it.",
    "examples": [
      {
        "title": "Ask the OS resolver, with no external lookup",
        "language": "python",
        "code": "import socket\n\nfor family, kind, proto, canonical, address in socket.getaddrinfo(\"localhost\", 8080, type=socket.SOCK_STREAM):\n    print(family.name, address)\n\nprint(socket.gethostbyname(\"localhost\"))",
        "explanation": "localhost is answered from the local hosts file, so this never reaches a remote server. getaddrinfo is the call that real programs use: it returns every address (IPv4 and IPv6) in the order you should try them.",
        "walkthrough": [
          {
            "code": "socket.getaddrinfo(\"localhost\", 8080, ...)",
            "explanation": "Asks the OS to resolve the name and service into connectable addresses. The OS decides the source: hosts file, cache or DNS."
          },
          {
            "code": "type=socket.SOCK_STREAM",
            "explanation": "Limits results to TCP, otherwise each address repeats for UDP and raw sockets."
          },
          {
            "code": "family.name, address",
            "explanation": "AF_INET means IPv4 and AF_INET6 means IPv6. Clients should try each in order, not assume one."
          },
          {
            "code": "socket.gethostbyname(\"localhost\")",
            "explanation": "The older IPv4-only call. Prefer getaddrinfo in new code."
          }
        ]
      },
      {
        "title": "Simulated TTL cache: stale answers after a migration",
        "code": "let clock = 0;\nconst authority = new Map([[\"api.example.test\", { address: \"10.0.0.1\", ttl: 300 }]]);\nconst cache = new Map();\n\nfunction lookup(name) {\n  const hit = cache.get(name);\n  if (hit && hit.expires > clock) return hit.address + \" (cached)\";\n  const record = authority.get(name);\n  if (!record) return \"NXDOMAIN\";\n  cache.set(name, { address: record.address, expires: clock + record.ttl });\n  return record.address + \" (fresh)\";\n}\n\nconsole.log(lookup(\"api.example.test\"));\nauthority.set(\"api.example.test\", { address: \"10.0.0.2\", ttl: 300 });\nclock = 100;\nconsole.log(lookup(\"api.example.test\"), \"<- stale, record already moved\");\nclock = 301;\nconsole.log(lookup(\"api.example.test\"));\nconsole.log(lookup(\"missing.example.test\"));",
        "explanation": "A pure in-memory model, no network. The record moves at time 0, but clients keep the old IP until the TTL expires, which is why you lower the TTL before a migration. Names under .test are reserved and never real."
      }
    ],
    "howItWorks": "If the resolver has no fresh cached answer it walks the hierarchy: ask a **root server** who handles `.com`, ask the `.com` servers who handles `example.com`, then ask that domain's authoritative nameserver for the record. Each answer carries a TTL and the resolver caches it. DNS mostly uses UDP port 53, falling back to TCP for large answers; the stub on your machine usually only talks to the one configured resolver.\n\nTools: `dig example.com A` shows records and TTL, `dig +trace` walks the hierarchy, `dig @resolver name` queries a specific resolver, and `nslookup` is the portable alternative. Remember `dig` talks to DNS directly while applications go through the OS (hosts file, local cache), so the two can disagree.",
    "diagram": "app -> OS cache -> resolver cache\n                          | miss\n                          v\n                      root server  (who has .com?)\n                          v\n                      .com server  (who has example.com?)\n                          v\n                      authoritative nameserver\n                          | A 93.x.x.x, TTL 300\n          cached at every step <-----+",
    "whyItExists": "Humans use names, machines route by IP, and services need to move without telling every client. The hierarchical, cached design scales to the whole internet without one central server, at the cost of delayed propagation.",
    "whenToUse": "Check DNS first when a service works by IP but not by name, when behaviour differs between networks, and before and after any migration, failover or customer onboarding. Use hostnames, never IPs, in configs, and use short TTLs on records you expect to move.",
    "whenNotToUse": "Do not use DNS as an instant failover switch; TTLs and client caching make it slow and uneven, so use a load balancer or health-checked routing for fast failover. Do not blame DNS when the connection already reached the server and returned an HTTP error.",
    "commonMistakes": [
      "Changing a record and expecting every client to follow immediately, when the old TTL (and runtime-level caches) still apply.",
      "Debugging only from your own laptop, whose cache and resolver differ from the customer's.",
      "Putting a CNAME at the zone apex, which breaks other records such as MX and is not allowed by standard rules.",
      "Forgetting that NXDOMAIN is cached, so creating a missing record may not help right away.",
      "Hard-coding IPs 'to avoid DNS issues', then breaking at the next failover.",
      "Ignoring AAAA records, so IPv6-only or broken-IPv6 paths fail while IPv4 works."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For a domain you own or a public one, use dig to find its A, MX and NS records and TTLs. Explain which server is authoritative and which one cached the answer."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the TTL cache simulation with negative caching (remember NXDOMAIN for 60 seconds) and a flush function. Show that a record created after a miss is invisible until the negative TTL passes."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: write a DNS check script that resolves a list of hostnames with getaddrinfo, prints all addresses, and times each lookup, flagging anything over 200 ms."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: add a hosts-file entry that points a name at the wrong address, and compare dig versus curl results. Then pretend the resolver is slow by wrapping lookups in a timeout and check the client fails fast with a clear message."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page 'DNS cutover plan' for moving a customer-facing hostname to a new IP. It must include the TTL lowering schedule, the verification commands from several networks, the rollback step and the time to raise the TTL again."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Walk through what happens when an app resolves api.example.com.",
        "answer": "The app asks the OS, which checks the hosts file and its cache, then queries the configured recursive resolver. On a miss the resolver walks root, TLD and authoritative servers, caches the answer for the TTL and returns it. The app then connects to one of the returned addresses."
      },
      {
        "question": "What does TTL control, and how do you use it in a migration?",
        "answer": "It is how long a cached answer may be reused. Before a migration I lower the TTL at least one old-TTL ahead of the change so caches expire quickly, switch the record, verify, and raise the TTL again afterwards. The trade-off is more query load while it is low."
      },
      {
        "question": "Site works from the office but not from the customer's network. How could DNS cause that?",
        "answer": "Split-horizon DNS, a different resolver with stale or blocked data, a corporate filter, or private records only visible on one network. I would compare dig results against each resolver and check what the customer's resolver actually returns."
      },
      {
        "question": "Why is DNS-based failover unreliable for fast recovery?",
        "answer": "Resolvers and clients cache for at least the TTL, some ignore small TTLs, and long-lived connections never re-resolve. Recovery times become minutes and uneven across users. A load balancer, anycast or health-checked routing reacts faster."
      },
      {
        "question": "Your app is randomly slow with seconds-long pauses before requests. What would you check?",
        "answer": "Lookup latency: resolver timeouts, search-domain expansions, a dead first resolver in resolv.conf, or IPv6 attempts falling back. I would time getaddrinfo separately from connect, add DNS timeouts and consider caching lookups in the client."
      },
      {
        "question": "What is the difference between a CNAME and an A record, and when is a CNAME a problem?",
        "answer": "An A record maps a name directly to an IP; a CNAME makes it an alias for another name, so the target can change independently. A CNAME cannot coexist with other record types on the same name, so it cannot sit at the apex, and an extra hop adds a lookup."
      }
    ],
    "relatedTopics": [
      "how-the-internet-works",
      "ip-addresses-and-ports",
      "http-and-https",
      "load-balancers"
    ],
    "keywords": [
      "dns",
      "resolver",
      "A record",
      "CNAME",
      "TTL",
      "NXDOMAIN",
      "nameserver"
    ]
  },
  {
    "id": "tcp-vs-udp",
    "title": "TCP vs UDP",
    "level": "beginner",
    "description": "Networking: the two transport choices, reliable byte stream versus unreliable datagrams, and the bugs each one invites.",
    "explanation": "Both carry data between programs over IP using ports. They make very different promises.\n\n- **TCP** (Transmission Control Protocol): connection-oriented. A handshake sets it up, every byte is numbered and acknowledged, lost segments are retransmitted, and data arrives **in order** as a **stream**. It also does flow control (do not overrun the receiver) and congestion control (slow down when the network is crowded). Used by HTTP/1.1 and HTTP/2, SSH, databases.\n- **UDP** (User Datagram Protocol): sends independent **datagrams** with a checksum and nothing else. No connection, no retransmit, no ordering, no congestion control. Used by DNS, many real-time audio and video streams, and as the base of QUIC (and so HTTP/3), which rebuilds reliability on top.\n\nThe key mental difference: **TCP is a stream, UDP is messages**. A TCP `send` of 100 bytes does not mean the other side gets exactly one `recv` of 100 bytes; it may arrive merged with the next message or split in two. So every TCP protocol needs **framing**: a delimiter (newline), a length prefix, or a self-describing format like HTTP headers. UDP preserves message boundaries but each datagram may be lost, duplicated, reordered, or truncated if larger than the receiver's buffer.\n\nChoose by cost of the failure modes. If a lost message is worse than a delay, use TCP. If late data is worthless (live audio, game position) or you want your own retry rules, UDP, or a library built on it, can fit.\n\n**What actually goes wrong in production**\n- **Message boundaries assumed**: code does one `recv` per message and works in tests but corrupts under load. Always frame and loop until a full message arrives.\n- **Half-open or dead connections**: a peer vanishes (power loss, NAT drops the mapping) and TCP does not tell you for a long time. Use application heartbeats, keep-alive and read timeouts.\n- **UDP loss treated as impossible**: a dropped datagram means a hung request. Use timeouts, retries with a cap, and idempotent handlers, since a retry may duplicate a request.\n- **Head-of-line blocking**: one lost TCP segment stalls everything behind it on that connection, which hurts latency-sensitive streams.",
    "analogy": "TCP is a phone call where both sides confirm they heard each sentence and repeat what was missed; UDP is shouting short notes across a field and hoping they land.",
    "examples": [
      {
        "title": "TCP is a stream: two sends, one read",
        "language": "python",
        "code": "import socket\nimport threading\nimport time\n\nserver = socket.socket()\nserver.bind((\"127.0.0.1\", 0))\nserver.listen()\n\ndef send_two_messages():\n    connection, _ = server.accept()\n    connection.sendall(b\"one\\n\")\n    connection.sendall(b\"two\\n\")\n    connection.close()\n\nthreading.Thread(target=send_two_messages).start()\nclient = socket.create_connection(server.getsockname())\ntime.sleep(0.2)\ndata = client.recv(1024)\nprint(\"raw recv:\", data)\nprint(\"framed by newline:\", data.split(b\"\\n\")[:-1])\nclient.close()\nserver.close()",
        "explanation": "Two separate sendall calls typically arrive in a single recv, so message boundaries are lost. Splitting on a delimiter restores them. A real reader must also buffer a trailing partial message. Localhost only.",
        "walkthrough": [
          {
            "code": "connection.sendall(b\"one\\n\")",
            "explanation": "Writes bytes into the TCP stream. The kernel may combine small writes into one segment."
          },
          {
            "code": "connection.sendall(b\"two\\n\")",
            "explanation": "A second write, with no promise it stays separate on the other side."
          },
          {
            "code": "time.sleep(0.2)",
            "explanation": "Gives both writes time to arrive so the merge is visible; real timing is never guaranteed either way."
          },
          {
            "code": "client.recv(1024)",
            "explanation": "Returns whatever bytes are available now, up to 1024. Usually both messages, sometimes only part of one."
          },
          {
            "code": "data.split(b\"\\n\")",
            "explanation": "The newline is our framing rule. The last empty item is dropped because the data ended with a newline."
          }
        ]
      },
      {
        "title": "UDP loss handled with timeout and retry",
        "language": "python",
        "code": "import socket\nimport threading\n\nserver = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)\nserver.bind((\"127.0.0.1\", 0))\naddress = server.getsockname()\n\ndef flaky_echo():\n    for attempt in range(2):\n        data, sender = server.recvfrom(1024)\n        if attempt == 1:\n            server.sendto(b\"ack:\" + data, sender)\n\nthreading.Thread(target=flaky_echo).start()\n\nclient = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)\nclient.settimeout(0.3)\nfor attempt in range(1, 4):\n    client.sendto(b\"reading=42\", address)\n    try:\n        reply, _ = client.recvfrom(1024)\n        print(\"attempt\", attempt, \"got\", reply)\n        break\n    except socket.timeout:\n        print(\"attempt\", attempt, \"timed out, retrying\")\nelse:\n    print(\"gave up\")\nclient.close()\nserver.close()",
        "explanation": "The server deliberately ignores the first datagram to simulate loss. The client never learns about loss except by silence, so it needs a timeout, a retry cap and a handler that tolerates the duplicate. Localhost only."
      }
    ],
    "howItWorks": "**TCP handshake**: client sends SYN, server replies SYN-ACK, client sends ACK, then data flows. Each segment carries a sequence number; the receiver acknowledges, and the sender retransmits anything unacknowledged after a timeout. A **window** limits unacknowledged data, and congestion control grows or shrinks it, so a new connection starts slowly (slow start). Closing uses FIN packets, and the closer may hold the port in **TIME_WAIT** for a while.\n\n**UDP** just wraps your payload in a small header (ports, length, checksum) and hands it to IP. The OS gives you a socket that can send to any address without connecting. Large datagrams get fragmented and losing one fragment loses all, so keep payloads under the path MTU (commonly about 1,200 to 1,500 bytes).",
    "whyItExists": "IP alone is best effort, so applications needed a choice: a transport that hides loss and reordering (TCP) for the many programs that need correct data, and a thin one (UDP) for programs that want to decide for themselves or cannot afford waiting.",
    "whenToUse": "Default to TCP for APIs, databases, file transfer and anything where correctness matters; most integrations are TCP over HTTP. Choose UDP, or protocols built on it such as QUIC or RTP, for live media, telemetry where the newest sample replaces the last, and tiny request-reply exchanges like DNS.",
    "whenNotToUse": "Do not hand-roll reliability over raw UDP; you will reinvent retransmission, ordering and congestion control badly, so use TCP or a mature library. Do not pick UDP only because it sounds faster: for bulk data, TCP's congestion control is what stops you from collapsing the network.",
    "commonMistakes": [
      "Assuming one send equals one recv on TCP, instead of framing messages and looping until complete.",
      "Assuming UDP datagrams always arrive, arrive once, or arrive in order.",
      "Having no read timeout, so a vanished peer hangs the worker forever.",
      "Sending UDP datagrams bigger than the path MTU and losing them to fragmentation.",
      "Retrying non-idempotent operations over UDP or TCP without a request ID, creating duplicates."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Say TCP or UDP for each and why: web page, DNS lookup, live video call, database query, game player position, file download. Then explain what 'stream' means in one sentence."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a TCP echo server and client with length-prefixed framing (4-byte length, then payload). Send a message in two separate sends and confirm it is reassembled."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a tiny 'heartbeat monitor' where a UDP sender emits a sequence-numbered heartbeat every second and a receiver prints gaps in the sequence and marks the sender 'down' after 3 missed beats."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: make a TCP client recv with no timeout against a server that accepts and never replies, and watch it hang; add a timeout. For UDP, drop random datagrams in a relay and show your retry logic neither hangs nor double-processes duplicates."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record 'Which transport for this integration?' for a real use case. It must state requirements (loss tolerance, latency, ordering, firewall constraints), the choice, the framing and timeout rules, and the failure behaviour."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What are the main differences between TCP and UDP?",
        "answer": "TCP is connection-oriented and reliable: ordered byte stream, retransmission, flow and congestion control. UDP is connectionless datagrams with no delivery, order or congestion guarantees but lower overhead and delay. The choice is correctness and ordering versus latency and control."
      },
      {
        "question": "Why does a single TCP send not equal a single receive?",
        "answer": "TCP is a byte stream with no message boundaries; the kernel may merge writes or split them across segments and reads. Protocols must frame messages with delimiters, length prefixes or a format like HTTP, and readers must loop until they have a complete message."
      },
      {
        "question": "A client occasionally hangs forever on a read. What are the likely causes and fixes?",
        "answer": "The peer or a middlebox died without closing, a NAT or firewall dropped the idle mapping, or the server accepted but never replied. I would add read timeouts, TCP keep-alive or application heartbeats, and make the client retry or fail with a clear error."
      },
      {
        "question": "When would you pick UDP in a customer integration?",
        "answer": "For live audio or video, high-rate telemetry where stale data is worthless, or DNS-style tiny exchanges. If the customer's firewall only allows TCP 443, or messages must never be lost, I would stay on TCP, perhaps over WebSockets, and accept the latency."
      },
      {
        "question": "Why do HTTP/3 and QUIC run over UDP?",
        "answer": "Building on UDP avoids TCP head-of-line blocking across multiple streams, allows faster handshakes with TLS integrated, and lets the protocol evolve in user space instead of in operating-system kernels and middleboxes. QUIC provides its own reliability and congestion control."
      },
      {
        "question": "How do you make a request over unreliable transport safe to retry?",
        "answer": "Attach an idempotency key or request ID so the receiver can detect and ignore duplicates, use timeouts with capped, jittered retries, and make handlers idempotent where possible. Without that, a retry after a lost acknowledgement performs the action twice."
      }
    ],
    "relatedTopics": [
      "how-the-internet-works",
      "ip-addresses-and-ports",
      "http-and-https",
      "websockets-and-server-sent-events"
    ],
    "keywords": [
      "tcp",
      "udp",
      "handshake",
      "datagram",
      "stream framing",
      "retransmission",
      "QUIC"
    ]
  },
  {
    "id": "http-and-https",
    "title": "HTTP and HTTPS",
    "level": "beginner",
    "description": "Networking: the text protocol of the web, how HTTPS wraps it, and how it behaves when input and networks misbehave.",
    "explanation": "**HTTP** is a request/response protocol. The client sends a **request**: method and path (`GET /orders/7`), **headers** (metadata such as `Host`, `Authorization`, `Content-Type`) and an optional **body**. The server replies with a status code, headers and an optional body. In HTTP/1.1 this is plain text over TCP, which is why `curl -v` is such a good debugging tool.\n\n**HTTPS** is HTTP inside a **TLS** connection (port 443; plain HTTP is 80). TLS gives **confidentiality**, **integrity** and **server authentication**. It does not hide which host you contact, and it does not make the server's code safe.\n\n**HTTP is stateless**: each request stands alone. Sessions come from data the client resends (a cookie, an `Authorization` token), which is what lets many identical servers sit behind a load balancer.\n\n**Versions.** HTTP/1.1 handles one request at a time per connection (**keep-alive** reuses connections). HTTP/2 multiplexes requests on one connection. HTTP/3 runs over QUIC (UDP). Methods, headers and status codes mean the same in all, so application code rarely changes.\n\n**What actually goes wrong in production:**\n1. **Unbounded or malformed input.** A huge body or invalid JSON exhausts memory or crashes the handler. Cap body size, check Content-Type, parse in a try/catch, return 413 or 400.\n2. **Plain-HTTP leaks.** An integration still calls `http://` or puts tokens in URLs, which proxies and servers log. Use HTTPS everywhere, send `Strict-Transport-Security`, keep secrets out of URLs.\n3. **Idle-connection resets.** A load balancer closes idle connections after about a minute while the client reuses one and gets a reset. Keep client idle time below the proxy's and retry idempotent requests once.",
    "analogy": "HTTP is a postcard: the address, the question and the answer are all readable by every post office on the route. HTTPS is the same card sealed in a tamper-evident envelope that only the real recipient can open.",
    "examples": [
      {
        "title": "Speak HTTP by hand over a raw socket (runs locally)",
        "code": "const http = require(\"http\");\nconst net = require(\"net\");\n\nconst server = http.createServer((req, res) => {\n  const body = JSON.stringify({ method: req.method, path: req.url, agent: req.headers[\"user-agent\"] });\n  res.writeHead(200, { \"Content-Type\": \"application/json\", \"Content-Length\": Buffer.byteLength(body) });\n  res.end(body);\n});\n\nserver.listen(0, \"127.0.0.1\", () => {\n  const { port } = server.address();\n  const socket = net.connect(port, \"127.0.0.1\");\n  socket.write(\"GET /hello?x=1 HTTP/1.1\\r\\nHost: localhost\\r\\nUser-Agent: raw-demo\\r\\nConnection: close\\r\\n\\r\\n\");\n  let raw = \"\";\n  socket.on(\"data\", (chunk) => (raw += chunk));\n  socket.on(\"end\", () => {\n    const [head, body] = raw.split(\"\\r\\n\\r\\n\");\n    const [statusLine, ...headerLines] = head.split(\"\\r\\n\");\n    console.log(statusLine);\n    for (const line of headerLines) {\n      const index = line.indexOf(\":\");\n      console.log(line.slice(0, index).toLowerCase(), \"=>\", line.slice(index + 1).trim());\n    }\n    console.log(JSON.parse(body));\n    server.close();\n  });\n});",
        "explanation": "Starts a local server, then talks to it over a plain TCP socket to show HTTP/1.1 is text. Prints the status line, each response header and the JSON body.",
        "walkthrough": [
          {
            "code": "http.createServer((req, res) => { ... })",
            "explanation": "A tiny server that replies with JSON describing the method, path and User-Agent it received."
          },
          {
            "code": "res.writeHead(200, {... \"Content-Length\": ...})",
            "explanation": "Status and headers come before the body. Content-Length tells the client where the body ends."
          },
          {
            "code": "server.listen(0, \"127.0.0.1\", ...)",
            "explanation": "Port 0 picks any free port, and 127.0.0.1 keeps the server off the network."
          },
          {
            "code": "socket.write(\"GET /hello?x=1 HTTP/1.1\\r\\nHost: ...\\r\\n\\r\\n\")",
            "explanation": "The whole request is request line, headers, then a blank line (CRLF CRLF) that ends the headers."
          },
          {
            "code": "raw.split(\"\\r\\n\\r\\n\")",
            "explanation": "The response has the same shape, so the first blank line splits headers from body."
          }
        ]
      },
      {
        "title": "Failure case: oversized and malformed bodies (runs locally)",
        "code": "const http = require(\"http\");\nconst server = http.createServer((req, res) => {\n  if (Number(req.headers[\"content-length\"] || 0) > 20) return res.writeHead(413).end(\"body too large\");\n  let text = \"\";\n  req.on(\"data\", (chunk) => (text += chunk));\n  req.on(\"end\", () => {\n    try {\n      res.writeHead(200).end(\"ok \" + Object.keys(JSON.parse(text)).join(\",\"));\n    } catch {\n      res.writeHead(400).end(\"invalid JSON\");\n    }\n  });\n});\n\nfunction post(port, body) {\n  return new Promise((resolve) => {\n    const req = http.request({ port, host: \"127.0.0.1\", method: \"POST\", agent: false }, (res) => {\n      let text = \"\";\n      res.on(\"data\", (chunk) => (text += chunk));\n      res.on(\"end\", () => resolve(res.statusCode + \" \" + text));\n    });\n    req.end(body);\n  });\n}\n\nserver.listen(0, \"127.0.0.1\", async () => {\n  const { port } = server.address();\n  for (const body of ['{\"a\":1}', \"{not json\", JSON.stringify({ big: \"x\".repeat(100) })]) console.log(await post(port, body));\n  server.close();\n});",
        "explanation": "Rejects a declared body over 20 bytes with 413 and bad JSON with 400 instead of crashing. Real servers must also cap the bytes they read, since Content-Length can be missing or wrong. Expected: 200 ok a, 400 invalid JSON, 413 body too large."
      }
    ],
    "howItWorks": "1. Resolve the host (DNS) and open TCP to port 80 or 443; for HTTPS run the TLS handshake and verify the certificate.\n2. Write the request line, headers, a blank line, then the body.\n3. The server parses it, runs your handler and writes status line, headers, blank line, body.\n4. The connection is reused (keep-alive) or closed.\n\nA body ends at `Content-Length` bytes or when `Transfer-Encoding: chunked` finishes. Header names are case-insensitive. Proxies add headers such as `X-Forwarded-For`; trust them only when they come from your own proxy.",
    "whyItExists": "The web needed one simple, language-neutral way for any client to ask any server for something. HTTPS exists because plain HTTP is readable and editable by every hop. The trade-off of stateless text requests is header overhead on every call, which HTTP/2 and 3 reduce.",
    "whenToUse": "Use HTTP(S) for request/response APIs, webhooks and downloads across company boundaries; every firewall and proxy understands it. Use HTTPS even on internal networks you do not fully control.",
    "whenNotToUse": "For continuous two-way or server-pushed streams, WebSockets or Server-Sent Events fit better than polling. For very high-throughput internal service calls with strict typing, gRPC or a message queue may suit better. Plain HTTP (without TLS) is acceptable only on localhost or inside a trusted, isolated test setup.",
    "commonMistakes": [
      "Putting secrets, tokens or personal data in the URL query string; URLs end up in logs, browser history and Referer headers.",
      "Reading a request body with no size limit, so one client can exhaust memory.",
      "Treating HTTP as stateful and storing session data in one server's memory, which breaks behind a load balancer.",
      "Disabling certificate verification to make a call work, instead of fixing the trust problem.",
      "Assuming a 200 means the business operation succeeded without checking the body, or assuming a dropped connection means the request was not processed.",
      "Trusting X-Forwarded-For or Host from clients that did not come through your own proxy."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the steps of one HTTPS request, mark where encryption begins, and list two things HTTPS does not protect."
      },
      {
        "difficulty": "Medium",
        "prompt": "Using only a raw socket, send a POST with a JSON body to a local server. Try a wrong Content-Length and note what happens."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a webhook receiver that accepts JSON up to 64 KB, checks Content-Type and returns 400, 413 or 200. Test with curl."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: a chunked 1 GB stream, a client sending one byte per second, and invalid UTF-8. Add a streamed byte cap and read timeout until the server survives all three."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook \"customer API calls fail\": ordered checks (DNS, connect, TLS, status, body), the curl -v command for each, and what each failure looks like."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between HTTP and HTTPS?",
        "answer": "HTTPS is HTTP inside TLS. It adds encryption, tamper detection and a server identity check via a certificate. The messages themselves are the same."
      },
      {
        "question": "What does stateless mean, and how do apps cope?",
        "answer": "The server keeps no memory between requests. Apps resend state in cookies or tokens and keep durable state in a database or cache, so any instance can answer any request. That makes load balancing simple."
      },
      {
        "question": "Why are secrets in query strings a problem?",
        "answer": "URLs land in access logs, browser history and Referer headers. Put credentials in the Authorization header or body."
      },
      {
        "question": "A client gets 'connection reset' on the first request after being idle. What do you check?",
        "answer": "Compare idle timeouts. If a proxy closes idle connections sooner than the client's keep-alive, the client reuses a dead socket. Shorten the client's idle time and retry idempotent requests once."
      },
      {
        "question": "What changes between HTTP/1.1, 2 and 3 for an app developer?",
        "answer": "Mostly nothing in semantics. HTTP/2 multiplexes requests on one connection; HTTP/3 uses QUIC to avoid TCP head-of-line blocking. Connection reuse, proxy support and performance under loss can change."
      },
      {
        "question": "How do you protect an endpoint from huge or malformed requests?",
        "answer": "Validate at the edge: cap bytes while streaming, set header and read timeouts, check Content-Type, parse in a guarded block and return 400 or 413. Add proxy limits in front; the app should not be the only defence."
      }
    ],
    "relatedTopics": [
      "tls-and-certificates",
      "request-response-lifecycle",
      "http-methods-and-status-codes",
      "headers-cookies-and-sessions"
    ],
    "keywords": [
      "HTTP",
      "HTTPS",
      "stateless",
      "keep-alive",
      "Content-Length",
      "HTTP/2",
      "TLS"
    ]
  },
  {
    "id": "tls-and-certificates",
    "title": "TLS and certificates",
    "level": "beginner",
    "description": "Networking: how TLS encrypts traffic, how certificates prove identity, and how to debug the errors customers actually hit.",
    "explanation": "**TLS** sits between TCP and HTTP. It **authenticates** the server (optionally the client) and **encrypts** the traffic. A **certificate** says \"this public key belongs to these names\" and is signed by a **certificate authority** (CA) the client trusts, directly or through **intermediate** CAs.\n\n**The handshake.** (1) Client hello: supported versions, ciphers and the hostname wanted (SNI). (2) The server sends its certificate chain. (3) The client verifies each signature up to a root in its **trust store**, the dates, and that the hostname appears in the **Subject Alternative Names** (SAN; modern clients ignore the Common Name). (4) Both sides run an ephemeral key exchange, giving **forward secrecy**: stealing the key later cannot decrypt recorded traffic. (5) Data is encrypted with fast symmetric keys. TLS 1.3 needs fewer round trips than 1.2.\n\n**Variants.** **mTLS** also makes the client present a certificate (service-to-service, partner APIs). **TLS-inspecting proxies** re-sign traffic with an **internal CA**, so clients must trust that CA. **Self-signed** certificates suit local development only. Public certificates are short-lived (commonly 90 days or less via ACME, the protocol Let's Encrypt uses), so renewal must be automated and monitored.\n\n**What actually goes wrong in production:**\n1. **Expired certificate.** The renewal job failed or one server was missed. Automate with ACME or a managed service, alert at 30, 14 and 7 days, and monitor from outside.\n2. **Name mismatch or missing intermediate.** Browsers cope but Java or curl in slim images fail. Include correct SANs, serve the full chain, test with `openssl s_client -connect host:443 -servername host`.\n3. **Untrusted internal CA.** A customer proxy re-signs traffic. Add their CA to the trust store the supported way; never disable verification.",
    "analogy": "A certificate is like a passport: a trusted authority vouched for the name and photo, it expires, and the border officer (your client) checks the stamp, the name and the date. The encryption afterward is the private room you step into once the check passes.",
    "examples": [
      {
        "title": "Create and inspect a self-signed certificate (bash, needs openssl)",
        "language": "bash",
        "code": "openssl req -x509 -newkey rsa:2048 -nodes -days 1 \\\n  -keyout key.pem -out cert.pem \\\n  -subj \"/CN=localhost\" -addext \"subjectAltName=DNS:localhost,IP:127.0.0.1\"\nopenssl x509 -in cert.pem -noout -subject -issuer -dates -ext subjectAltName",
        "explanation": "Creates a one-day certificate for localhost and prints subject, issuer, dates and SANs. Subject equals issuer, which is what self-signed means. Writes cert.pem and key.pem into the current directory; never commit key.pem.",
        "walkthrough": [
          {
            "code": "openssl req -x509 -newkey rsa:2048 -nodes",
            "explanation": "Create a certificate with a new 2048-bit key. -nodes leaves the key unencrypted, acceptable only for throwaway tests."
          },
          {
            "code": "-days 1 -keyout key.pem -out cert.pem",
            "explanation": "One-day validity (short lifetimes make expiry easy to test). The key stays on the server; cert.pem is the public part."
          },
          {
            "code": "-addext \"subjectAltName=DNS:localhost,IP:127.0.0.1\"",
            "explanation": "The names the certificate is valid for. A client using any other name fails hostname verification."
          },
          {
            "code": "openssl x509 -in cert.pem -noout -subject -issuer -dates -ext subjectAltName",
            "explanation": "Reads it back. Run this on any certificate a customer sends you."
          }
        ]
      },
      {
        "title": "Failure cases: untrusted and mismatched certificates (Python, run after the bash example)",
        "language": "python",
        "code": "import socket\nimport ssl\nimport threading\ncontext = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)\ncontext.load_cert_chain(\"cert.pem\", \"key.pem\")\nlistener = socket.socket()\nlistener.bind((\"127.0.0.1\", 0))\nlistener.listen(5)\ndef serve():\n    while True:\n        connection, _ = listener.accept()\n        try:\n            with context.wrap_socket(connection, server_side=True) as secure:\n                secure.sendall(b\"hello over TLS\")\n        except ssl.SSLError:\n            connection.close()\n\nthreading.Thread(target=serve, daemon=True).start()\n\ndef attempt(label, client_context, name):\n    try:\n        with socket.create_connection(listener.getsockname()) as raw:\n            with client_context.wrap_socket(raw, server_hostname=name) as secure:\n                print(label, \"OK\", secure.version(), secure.recv(100).decode())\n    except ssl.SSLCertVerificationError as error:\n        print(label, \"FAILED:\", error.verify_message)\n\nattempt(\"system trust store:\", ssl.create_default_context(), \"localhost\")\nattempt(\"pinned, right name:\", ssl.create_default_context(cafile=\"cert.pem\"), \"localhost\")\nattempt(\"pinned, wrong name:\", ssl.create_default_context(cafile=\"cert.pem\"), \"example.test\")",
        "explanation": "Runs after the bash example, in the same directory. A local TLS server uses the two files; the client connects three ways. Expected: the system trust store rejects it (self-signed), trusting that cert succeeds, and a name outside the SAN fails with a hostname mismatch. The fix for the first case is to trust the right CA, never to disable verification."
      }
    ],
    "howItWorks": "**Trust is a chain.** The client builds a path from the leaf to a trusted root and checks signatures, validity and constraints. Roots live in the OS, browser or runtime trust store; containers carry their own, so a call that works on your laptop can fail in a slim image.\n\n**Hostname check.** After the chain is valid, the client confirms the name it meant to reach is in the SANs (`*.example.com` matches one label). Connecting by IP needs an IP SAN. This stops a valid certificate for another site being accepted.",
    "whyItExists": "Without TLS, anyone on the path could read or modify traffic or impersonate a server. Certificates plus a small set of trusted authorities let strangers verify identity. The costs are operational: expiry, differing trust stores, and inspecting proxies.",
    "whenToUse": "Use TLS for every connection crossing a network you do not fully control, including service-to-service traffic in the cloud. Use mTLS when both sides must prove identity, accepting the rotation cost.",
    "whenNotToUse": "Do not hand-roll certificate renewal when your cloud's certificate manager or ACME exists. Do not use self-signed certificates on public endpoints. For local development, trust a locally generated CA instead of disabling checks.",
    "commonMistakes": [
      "Setting verify=False or NODE_TLS_REJECT_UNAUTHORIZED=0 to silence an error, which removes all authentication and often ships to production.",
      "Forgetting the intermediate certificate in the server's chain, so browsers work but API clients fail.",
      "Generating a certificate with only a Common Name and no SAN; modern clients reject it.",
      "Renewing a certificate on one server but not on the load balancer, CDN or second region.",
      "Having no expiry monitoring, so the first alert is a customer outage.",
      "Committing private keys to git or pasting them into tickets; treat a leaked key as compromised and reissue."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain what a CA, a chain of trust and a SAN each do. Which fails when you call https://203.0.113.5 for a certificate issued to example.com?"
      },
      {
        "difficulty": "Medium",
        "prompt": "Generate a certificate with openssl, serve it locally, and make curl succeed with --cacert instead of -k. Check dates and SANs with openssl x509."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a script that connects to hostnames you own and prints days until certificate expiry, flagging anything under 21 days."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose against a local server: expired cert, wrong SAN, missing intermediate, clock set ahead. Record the exact error each produces in your client library."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook \"TLS error at a customer site\": reading the error, the openssl s_client and curl -v commands, likely causes in order, and how to add a custom CA safely for your runtime."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What happens during a TLS handshake?",
        "answer": "Client and server agree on version and cipher, the server presents its chain, the client verifies chain, dates and hostname, then both derive session keys through a key exchange. Data is then encrypted symmetrically."
      },
      {
        "question": "It works in a browser but fails with curl or Java. Why?",
        "answer": "Most often the server omits an intermediate certificate, which browsers can fetch. Other causes: a different trust store or an older TLS version. Inspect the chain with openssl s_client."
      },
      {
        "question": "A customer says disable certificate verification, it is only internal. What do you say?",
        "answer": "Decline politely: it removes the only proof of who the server is, and workarounds reach production. Fix the root cause, usually an untrusted internal CA or a name mismatch. If an exception is unavoidable, scope it to one environment, document it and set an end date."
      },
      {
        "question": "What is mTLS and when would you use it?",
        "answer": "The client presents a certificate too, so the server authenticates callers cryptographically instead of by shared secret. It suits service-to-service and partner APIs. The cost is issuing and rotating client certificates, so automate it."
      },
      {
        "question": "How do you prevent certificate-expiry outages?",
        "answer": "Automate issuance and renewal (ACME or a managed service), deploy renewals everywhere the certificate lives, and monitor expiry externally at several thresholds. Test renewal in staging."
      },
      {
        "question": "What is forward secrecy and why does it matter?",
        "answer": "Each session uses fresh keys that are discarded afterward, so a later leak of the server's private key cannot decrypt recorded traffic. TLS 1.3 requires it."
      }
    ],
    "relatedTopics": [
      "http-and-https",
      "request-response-lifecycle",
      "proxies-and-reverse-proxies",
      "load-balancers"
    ],
    "keywords": [
      "TLS",
      "certificate",
      "CA",
      "SAN",
      "mTLS",
      "chain of trust",
      "ACME",
      "forward secrecy"
    ]
  },
  {
    "id": "request-response-lifecycle",
    "title": "Request/response lifecycle",
    "level": "beginner",
    "description": "Networking: every phase one web request passes through, where time goes, and which error points at which phase.",
    "explanation": "One API call is several steps, each able to fail or be slow: **DNS lookup** -> **TCP connect** (one round trip) -> **TLS handshake** (one or two more) -> **send request** -> **server processing** -> **time to first byte** (TTFB) -> **download body** -> connection reused or closed. Warm calls skip the first three through DNS caching and connection reuse.\n\nAsk **which phase failed**; the error says:\n- `ENOTFOUND` / unknown host: DNS.\n- `ECONNREFUSED`: reachable, nothing listens on that port.\n- Connect timeout (silence): a firewall drops packets or the host is down.\n- Certificate errors: TLS.\n- 502/503/504: you reached a proxy; look behind it.\n- Read timeout after sending: the server is slow or hung.\n\n**Timeouts are several settings**: connect, read, and an overall deadline including retries. Without them a hung server holds your socket and thread forever. **Retries** are safe only for idempotent requests or POSTs with an idempotency key; use exponential backoff with jitter and a cap. A timeout does not mean the server did nothing; the reply may have been lost.\n\n**What actually goes wrong in production:**\n1. **No timeout.** One slow dependency piles up threads until the caller is down too. Set timeouts on every outbound call and add a circuit breaker.\n2. **Retry storm.** An outage makes thousands of clients retry at once. Use backoff with jitter, retry budgets, and honour `Retry-After`.\n3. **Duplicate side effects.** A client timed out and retried a POST, charging twice. Use idempotency keys and dedupe on the server.",
    "analogy": "Ordering at a restaurant by phone: look up the number (DNS), get through to the line (TCP), confirm it is the real restaurant (TLS), place the order, wait while the kitchen cooks (server processing), then receive the food. If the food is late you need to know whether the line was busy or the kitchen is slow.",
    "examples": [
      {
        "title": "Measure the phases of one request (runs locally)",
        "code": "const http = require(\"http\");\n\nconst server = http.createServer((req, res) => {\n  setTimeout(() => res.end(\"done\"), 80);\n});\n\nserver.listen(0, \"127.0.0.1\", () => {\n  const start = process.hrtime.bigint();\n  const ms = () => Number(process.hrtime.bigint() - start) / 1e6;\n  const marks = {};\n  const req = http.get({ host: \"localhost\", port: server.address().port, agent: false }, (res) => {\n    marks.firstByte = ms();\n    res.resume();\n    res.on(\"end\", () => {\n      marks.done = ms();\n      for (const [name, value] of Object.entries(marks)) console.log(name.padEnd(10), value.toFixed(1), \"ms\");\n      server.close();\n    });\n  });\n  req.on(\"socket\", (socket) => {\n    socket.on(\"lookup\", (error, address) => {\n      marks.dns = ms();\n      console.log(\"resolved to\", address);\n    });\n    socket.on(\"connect\", () => (marks.connect = ms()));\n  });\n});",
        "explanation": "Times DNS lookup, TCP connect and time to first byte against a local server that waits 80 ms. The big gap before firstByte is server processing. Numbers vary by machine; HTTPS adds a secureConnect event for TLS.",
        "walkthrough": [
          {
            "code": "setTimeout(() => res.end(\"done\"), 80);",
            "explanation": "The fake server work: 80 ms before the response is written."
          },
          {
            "code": "const ms = () => Number(process.hrtime.bigint() - start) / 1e6;",
            "explanation": "A monotonic millisecond clock; unlike Date.now it ignores system clock jumps."
          },
          {
            "code": "host: \"localhost\", agent: false",
            "explanation": "A hostname forces a DNS lookup, and agent:false opens a fresh connection so connect time is measured."
          },
          {
            "code": "socket.on(\"lookup\", ...) / socket.on(\"connect\", ...)",
            "explanation": "The socket reports when each phase finished. Marks are cumulative, so subtract to get a phase's length."
          },
          {
            "code": "marks.firstByte = ms();",
            "explanation": "The response callback fires when headers arrive: send time plus server processing."
          }
        ]
      },
      {
        "title": "Failure cases: timeout and connection refused (runs locally)",
        "code": "const http = require(\"http\");\n\nconst server = http.createServer((req, res) => {\n  if (req.url === \"/slow\") return;\n  res.end(\"fast\");\n});\n\nfunction get(port, path, timeoutMs) {\n  return new Promise((resolve) => {\n    const req = http.get({ host: \"127.0.0.1\", port, path, timeout: timeoutMs, agent: false }, (res) => {\n      res.resume();\n      res.on(\"end\", () => resolve(path + \" -> \" + res.statusCode));\n    });\n    req.on(\"timeout\", () => req.destroy(new Error(\"timeout\")));\n    req.on(\"error\", (error) => resolve(path + \" -> \" + (error.code || error.message)));\n  });\n}\n\nserver.listen(0, \"127.0.0.1\", async () => {\n  const { port } = server.address();\n  console.log(await get(port, \"/ok\", 300));\n  console.log(await get(port, \"/slow\", 300));\n  server.close();\n  console.log(await get(port, \"/ok\", 300));\n});",
        "explanation": "A fast route returns 200, a route that never answers is cut off by a 300 ms timeout, and after the server stops a call fails fast with ECONNREFUSED. Silence (timeout) and immediate refusal are different failures. Expected: /ok -> 200, /slow -> timeout, /ok -> ECONNREFUSED. Retry only when the operation is idempotent."
      }
    ],
    "howItWorks": "Each network phase costs round trips, so a distant region multiplies latency; connection reuse removes them. After the request is sent the server's own work (database, downstream calls) usually dominates, and proxies add their own timeouts, so a gateway may return 504 while your app is still working.\n\nTools by phase: `dig` for DNS, `nc -vz host port` for connect, `openssl s_client` for TLS, and `curl -w '%{time_namelookup} %{time_connect} %{time_appconnect} %{time_starttransfer} %{time_total}\\n' -o /dev/null -s URL` for every phase at once.",
    "diagram": "DNS --> TCP --> TLS --> send --> server work --> response\n ENOTFOUND  REFUSED/   cert   write   504 or read   truncated\n            timeout    errors errors  timeout       or reset",
    "whyItExists": "Layering (naming, reliable transport, security, application protocol) let each part be built and replaced independently. For an engineer the lifecycle is a debugging map: the same symptom, a failed call, has different fixes per phase.",
    "whenToUse": "Use the phase model when you debug connectivity, tune latency, or set timeouts and retries for an integration. Measure with curl -w or client timings before changing anything.",
    "whenNotToUse": "Do not tune network phases when the time is in the server (a 2-second query). Do not retry non-idempotent calls without a key, and never retry a 400 unchanged.",
    "commonMistakes": [
      "Setting no timeout, or one huge timeout, on outbound HTTP calls.",
      "Retrying immediately, without backoff or jitter, creating a retry storm.",
      "Retrying non-idempotent POSTs, so a timeout causes duplicate charges or records.",
      "Reading the average latency only; the slow p99 is what users and timeouts feel.",
      "Opening a new connection per request instead of reusing connections."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List the phases of a request in order and name one error you would see if only that phase failed."
      },
      {
        "difficulty": "Medium",
        "prompt": "Run curl with the -w timing format against a local server and a site you may test. Explain which phases are larger and why."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a client function with connect timeout, overall deadline, 3 retries with exponential backoff and jitter, retrying only GETs and 502/503/504. Test against a flaky local server."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: a server that accepts then never replies, one that sends half a body then closes, one returning 503 with Retry-After, and a closed port. Confirm your client never hangs."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record \"Timeouts and retries for outbound calls\": chosen values and why, which calls are retried, how duplicates are prevented, and how you observe it."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Walk me through what happens between calling an API and getting the response.",
        "answer": "DNS resolves the name, TCP connects, TLS handshakes for HTTPS, the request is sent, the server processes it, and the response comes back before the connection is reused or closed. I would name which phase an error belongs to."
      },
      {
        "question": "Connection refused versus timed out?",
        "answer": "Refused means the host replied with a reset: reachable, but nothing listens on that port. A timeout means no reply, usually a firewall, wrong route or down host. Different causes, different owners."
      },
      {
        "question": "An integration is slow only on the first call of the day. How do you investigate?",
        "answer": "Measure each phase. Cold DNS, a new TCP and TLS handshake, a cold cache or a cold-started function can each cause it. Fix with keep-alive and pooling, or warming and caching, after the timings point to one."
      },
      {
        "question": "How do you decide what to retry?",
        "answer": "Only failures that can succeed later (timeouts, resets, 502/503/504, 429 after Retry-After) and only repeat-safe operations: idempotent methods or requests with an idempotency key. Cap attempts, add jitter and respect an overall deadline."
      },
      {
        "question": "A client times out but the server logs show success. What now?",
        "answer": "The outcome is unknown to the client. Make the operation idempotent so the retry is safe, or give the client a way to query the result. Revisit timeout sizes and latency too."
      },
      {
        "question": "Why can a gateway return 504 while your service is fine?",
        "answer": "The gateway has its own upstream timeout and gave up. Compare it with your p99 latency, then speed the work up or move it to an async job with polling or a callback."
      }
    ],
    "relatedTopics": [
      "dns-resolution",
      "tcp-vs-udp",
      "tls-and-certificates",
      "http-methods-and-status-codes",
      "load-balancers"
    ],
    "keywords": [
      "DNS",
      "TCP handshake",
      "TTFB",
      "timeout",
      "retry",
      "backoff",
      "keep-alive",
      "latency"
    ]
  },
  {
    "id": "http-methods-and-status-codes",
    "title": "HTTP methods and status codes",
    "level": "beginner",
    "description": "Networking: what each method promises, what each status family means, and how idempotency keeps retries safe.",
    "explanation": "A **method** states intent: **GET** reads, **POST** creates or triggers, **PUT** replaces, **PATCH** changes part, **DELETE** removes, **HEAD** is GET without a body, **OPTIONS** asks what is allowed (and drives CORS preflight). **Safe** methods do not change state (GET, HEAD, OPTIONS). **Idempotent** methods give the same end state when repeated (GET, PUT, DELETE and the safe ones). **POST is neither**; PATCH is not guaranteed idempotent. These are conventions your server must honour.\n\n**Status codes** are grouped by who is at fault. **2xx** success (200, **201 Created** with `Location`, **202 Accepted** for async work, **204 No Content**). **3xx** redirects (307/308 keep the method, 301/302 often turn POST into GET; **304** supports caching). **4xx** the client must change something: 400 malformed, **401** not authenticated, **403** not allowed, 404 missing, **405** wrong method (send `Allow`), 409 conflict, 413 too large, **422** invalid, **429** slow down (send `Retry-After`). **5xx** the server failed: 500, **502** bad upstream, **503** overloaded, **504** upstream timeout.\n\nThe family drives behaviour: do not retry a 4xx unchanged; 5xx and 429 (after waiting) may be retried. Monitoring alerts on 5xx, so a 200 with an error body hides failures from dashboards and retry logic.\n\n**Idempotency keys make POST retry-safe.** The client sends a unique key per operation (an `Idempotency-Key` header is common; the name varies by vendor). The server stores the key with the result: the first request does the work, a repeat returns the stored result. Scope keys per customer and expire them.\n\n**What actually goes wrong in production:**\n1. **Duplicate creations.** A timeout makes the client retry POST and two orders exist. Use an idempotency key or a unique business ID with a uniqueness constraint.\n2. **Errors behind 200.** Alerting and retries never fire. Use real codes and one error body shape.\n3. **Wrong auth code.** 403 for an expired token stops clients refreshing; 401 for a permission problem causes login loops. 401 means who are you, 403 means you may not.\n4. **GET with side effects.** A crawler triggers deletions. GET must be safe.",
    "analogy": "Methods are the form you hand over at a counter: a request slip to read, to create, to replace or to cancel. Status codes are the clerk's reply, grouped as done, go elsewhere, you filled it in wrong, or our system broke.",
    "examples": [
      {
        "title": "A tiny API: 200, 404 and 405 with an Allow header (Python, runs locally)",
        "language": "python",
        "code": "import threading\nimport urllib.error\nimport urllib.request\nfrom http.server import BaseHTTPRequestHandler, HTTPServer\n\nORDERS = {\"1\": \"book\"}\nclass Handler(BaseHTTPRequestHandler):\n    def respond(self, status, text, allow=None):\n        self.send_response(status)\n        if allow:\n            self.send_header(\"Allow\", allow)\n        self.end_headers()\n        self.wfile.write(text.encode())\n\n    def do_GET(self):\n        item = ORDERS.get(self.path.rsplit(\"/\", 1)[-1])\n        self.respond(200, item) if item else self.respond(404, \"no such order\")\n\n    def do_POST(self):\n        self.respond(405, \"use GET here\", allow=\"GET\")\n\nserver = HTTPServer((\"127.0.0.1\", 0), Handler)\nthreading.Thread(target=server.serve_forever, daemon=True).start()\nfor method, order_id in [(\"GET\", 1), (\"GET\", 9), (\"POST\", 1)]:\n    url = \"http://127.0.0.1:%d/orders/%d\" % (server.server_port, order_id)\n    try:\n        request = urllib.request.Request(url, method=method, data=b\"\" if method == \"POST\" else None)\n        print(method, order_id, urllib.request.urlopen(request).status)\n    except urllib.error.HTTPError as error:\n        print(method, order_id, error.code, error.headers.get(\"Allow\"), error.read().decode())",
        "explanation": "A local server with one order; the client sends GET /orders/1 (200), GET /orders/9 (404) and POST /orders/1 (405 with Allow: GET). Expected: GET 1 200, GET 9 404 None no such order, POST 1 405 GET use GET here.",
        "walkthrough": [
          {
            "code": "ORDERS = {\"1\": \"book\"}",
            "explanation": "The data store: order 1 exists, order 9 does not."
          },
          {
            "code": "def respond(self, status, text, allow=None)",
            "explanation": "One helper writes status, optional Allow header and body, so every route answers consistently."
          },
          {
            "code": "self.respond(200, item) if item else self.respond(404, ...)",
            "explanation": "A missing resource is 404, not a 200 with an error message."
          },
          {
            "code": "def do_POST(...): self.respond(405, ..., allow=\"GET\")",
            "explanation": "A valid method on the wrong resource is 405; Allow lists what works."
          },
          {
            "code": "except urllib.error.HTTPError as error:",
            "explanation": "urllib raises for 4xx and 5xx; the status is error.code and headers are on the exception."
          }
        ]
      },
      {
        "title": "Failure case: a retried POST without duplicates, using an idempotency key (runs locally)",
        "code": "const http = require(\"http\");\nconst orders = [];\nconst seenKeys = new Map();\nconst server = http.createServer((req, res) => {\n  const key = req.headers[\"idempotency-key\"];\n  if (!key) return res.writeHead(400).end(\"Idempotency-Key header required\");\n  if (seenKeys.has(key)) return res.writeHead(200, { \"Idempotent-Replay\": \"true\" }).end(JSON.stringify(seenKeys.get(key)));\n  const order = { id: orders.length + 1 };\n  orders.push(order);\n  seenKeys.set(key, order);\n  res.writeHead(201).end(JSON.stringify(order));\n});\nfunction post(port, key) {\n  return new Promise((resolve) => {\n    const headers = key ? { \"Idempotency-Key\": key } : {};\n    const req = http.request({ port, host: \"127.0.0.1\", method: \"POST\", headers, agent: false }, (res) => {\n      let text = \"\";\n      res.on(\"data\", (chunk) => (text += chunk));\n      res.on(\"end\", () => resolve(res.statusCode + \" \" + text));\n    });\n    req.end();\n  });\n}\n\nserver.listen(0, \"127.0.0.1\", async () => {\n  const { port } = server.address();\n  for (const key of [\"abc-1\", \"abc-1\", null]) console.log(await post(port, key));\n  console.log(\"orders stored:\", orders.length);\n  server.close();\n});",
        "explanation": "Sending the same POST twice with key abc-1 creates one order: 201, then 200 with the stored order, and a request without a key gets 400. Expected: 201 {\"id\":1}, 200 {\"id\":1}, 400 ..., orders stored: 1. The Map is a shortcut: production stores keys durably with a unique constraint and expiry, and handles concurrent requests with the same key."
      }
    ],
    "howItWorks": "The router picks a handler from method plus path. The handler returns a status and headers (`Location` after creation, `Retry-After`, `Allow`, `Cache-Control`). Intermediaries read the code: caches store GET results, load balancers drop servers failing health checks with 5xx, and clients decide retries from method and code.\n\nKeep the status authoritative and add a stable error field and message, for example `{\"error\": \"order_not_found\"}`, without stack traces or internal paths.",
    "whyItExists": "A shared vocabulary lets caches, proxies, SDKs and monitors behave correctly without knowing your business logic. The catch: these are conventions and help only if your API follows them.",
    "whenToUse": "Follow these semantics in every HTTP API you build or integrate with, and use idempotency keys on any POST that creates money, orders or messages.",
    "whenNotToUse": "Do not force every operation into CRUD: \"approve invoice\" can be a POST to a sub-resource if codes stay honest. For streaming or chatty internal calls, gRPC or messaging may fit better.",
    "commonMistakes": [
      "Returning 200 for errors, which hides failures from clients, load balancers and monitoring.",
      "Using GET for actions that change state, so prefetchers and crawlers trigger them.",
      "Confusing 401 and 403, or returning 404 versus 403 inconsistently and leaking existence of resources.",
      "Retrying POST on timeout without an idempotency key.",
      "Using 500 for validation errors; use 400 or 422 so clients know not to retry."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify GET, PUT, DELETE, POST, PATCH and HEAD as safe, idempotent or neither. Which code do you return for malformed JSON, an expired token, and a valid token without permission?"
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the first example with DELETE /orders/{id}: 204 on success, 404 when missing. Show a repeated DELETE leaves the same end state."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: an orders API with POST (201 plus Location), GET and an Idempotency-Key header. Test with curl, including a repeated POST."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: send one key concurrently from two clients, reuse a key with a different body, and fail the first request halfway. Decide and implement what the server returns in each case."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page API conventions guide: code per error class, error body shape, which calls are retryable, idempotency key rules and expiry, one example per code."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does idempotent mean, and which methods are?",
        "answer": "Repeating the request leaves the same state as one request. GET, HEAD, PUT, DELETE and OPTIONS are idempotent by convention; POST is not. It matters because clients and proxies can safely retry idempotent calls after a timeout."
      },
      {
        "question": "401 versus 403?",
        "answer": "401 means not authenticated, and new credentials may fix it. 403 means known but not allowed. Correct codes let clients refresh tokens or stop retrying."
      },
      {
        "question": "How do you make a payment POST safe to retry?",
        "answer": "Require an idempotency key stored with the outcome under a unique constraint; repeats return the stored result. Handle concurrent duplicates and expire keys after a documented window."
      },
      {
        "question": "A vendor API returns 200 with an error in the body. How do you integrate?",
        "answer": "Wrap the client to inspect the body and raise real errors with proper retry classification, log raw responses, and tell the vendor. Do not let the wrong 200 reach your dashboards unnoticed."
      },
      {
        "question": "502, 503 and 504: what is the difference?",
        "answer": "502 is an invalid or broken upstream response, 503 is unavailable or overloaded (often with Retry-After), 504 is an upstream timeout. All are commonly retryable with backoff."
      },
      {
        "question": "When would you return 202?",
        "answer": "When work is accepted but done later, like a batch import. Return a status URL in Location and let the client poll or get a webhook. It avoids holding connections past gateway timeouts."
      }
    ],
    "relatedTopics": [
      "http-and-https",
      "request-response-lifecycle",
      "headers-cookies-and-sessions",
      "load-balancers"
    ],
    "keywords": [
      "HTTP methods",
      "status codes",
      "idempotency",
      "idempotency key",
      "401 vs 403",
      "429",
      "REST",
      "retry"
    ]
  },
  {
    "id": "headers-cookies-and-sessions",
    "title": "Headers, cookies and sessions",
    "level": "beginner",
    "description": "Networking: the metadata sent with every request, and how servers remember who you are across stateless HTTP calls.",
    "explanation": "**HTTP headers** are `Name: value` lines sent before the body of every request and response. They describe the message rather than being the message. Four families matter most day to day:\n\n- **Content**: `Content-Type` (such as `application/json`), `Content-Length`.\n- **Auth**: `Authorization: Bearer <token>`.\n- **Caching**: `Cache-Control`, `ETag`.\n- **Routing and tracing**: `Host`, `X-Forwarded-For`, request-ID headers.\n\nHTTP is **stateless**: each request stands alone, and the server keeps nothing between them. To remember a user it needs a handle that the client sends every time. A **cookie** is that handle: the server answers with `Set-Cookie: sid=abc`, the browser stores it, and then attaches `Cookie: sid=abc` to every later request to that site. A **session** is the server-side record (user, expiry) found by that ID. The alternative is a **signed token** such as a JWT, which carries the data itself, signed so it cannot be altered. Server-side sessions are easy to revoke but need shared storage; signed tokens need no lookup but are hard to revoke early.\n\nCookie attributes are your security controls. `HttpOnly` hides the cookie from JavaScript, limiting what an XSS bug can steal. `Secure` sends it only over HTTPS. `SameSite=Lax` or `Strict` stops most cross-site sends, the main defence against CSRF (a malicious site making your browser act as you). `Max-Age` sets lifetime. Never trust unsigned cookie data.\n\n**What actually goes wrong in production**\n\n- **Sessions vanish behind a load balancer.** Sessions sit in one server's memory, so another instance sees a logged-out user. Fix: Redis or a database, or signed tokens.\n- **Login loops at the customer.** A TLS-terminating proxy makes the app think the request is HTTP, so it skips `Secure` cookies or redirects to `http://`. Fix: trust `X-Forwarded-Proto` from your own proxy only, and test the full chain.\n- **Cookie dropped or 431 errors.** Oversized headers (many cookies, a fat JWT) exceed proxy limits, commonly 4 to 8 KB, and `SameSite=Lax` cookies are withheld on cross-site POSTs such as SSO callbacks. Fix: keep cookies small and read the browser's cookie warnings.",
    "analogy": "A cookie is a wristband at a festival: staff do not remember you, they just check the wristband at every gate. A signed wristband is hard to forge, but a server-side list lets staff cancel one instantly.",
    "examples": [
      {
        "title": "Set a cookie, send it back, get recognised (runnable, localhost only)",
        "code": "const http = require(\"http\");\nconst sessions = new Map();\n\nconst server = http.createServer((req, res) => {\n  if (req.url === \"/login\") {\n    const id = \"s\" + Math.random().toString(36).slice(2);\n    sessions.set(id, { user: \"ada\" });\n    res.setHeader(\"Set-Cookie\", \"sid=\" + id + \"; HttpOnly; SameSite=Lax; Path=/; Max-Age=3600\");\n    return res.end(\"logged in\");\n  }\n  const sid = (req.headers.cookie || \"\").split(\"; \").find((c) => c.startsWith(\"sid=\"));\n  const session = sid && sessions.get(sid.slice(4));\n  res.statusCode = session ? 200 : 401;\n  res.end(session ? \"hello \" + session.user : \"who are you?\");\n});\n\nconst get = (port, path, headers = {}) =>\n  new Promise((resolve) =>\n    http.get({ port, path, headers }, (res) => res.on(\"data\", (b) => resolve({ res, body: b.toString() })))\n  );\n\nserver.listen(0, async () => {\n  const port = server.address().port;\n  console.log(\"before login:\", (await get(port, \"/me\")).res.statusCode);\n  const setCookie = (await get(port, \"/login\")).res.headers[\"set-cookie\"][0];\n  console.log(\"Set-Cookie:\", setCookie);\n  const me = await get(port, \"/me\", { Cookie: setCookie.split(\";\")[0] });\n  console.log(\"with cookie:\", me.res.statusCode, me.body);\n  server.close();\n});",
        "explanation": "The server keeps the session in a Map and gives the client only a random ID. The client copies name=value from Set-Cookie into a Cookie header, as a browser does automatically.",
        "walkthrough": [
          {
            "code": "res.setHeader(\"Set-Cookie\", \"sid=\" + id + \"; HttpOnly; SameSite=Lax; ...\");",
            "explanation": "Tells the browser to store the cookie; HttpOnly and SameSite are security attributes."
          },
          {
            "code": "req.headers.cookie.split(\"; \").find(...)",
            "explanation": "The browser returns all matching cookies in one header; the server parses out its own."
          },
          {
            "code": "setCookie.split(\";\")[0]",
            "explanation": "Only name=value goes back; attributes are for the browser."
          }
        ]
      },
      {
        "title": "Failure case: a signed token that rejects tampering, expiry and garbage",
        "code": "const crypto = require(\"crypto\");\nconst SECRET = \"demo-secret\";\n\nconst sign = (value) => crypto.createHmac(\"sha256\", SECRET).update(value).digest(\"hex\");\n\nfunction issue(user, ttlSeconds) {\n  const payload = user + \".\" + (Math.floor(Date.now() / 1000) + ttlSeconds);\n  return payload + \".\" + sign(payload);\n}\n\nfunction verify(token, now = Date.now()) {\n  const parts = token.split(\".\");\n  if (parts.length !== 3) return { ok: false, reason: \"malformed\" };\n  const [user, expires, signature] = parts;\n  const expected = Buffer.from(sign(user + \".\" + expires));\n  const given = Buffer.from(signature);\n  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) {\n    return { ok: false, reason: \"bad signature\" };\n  }\n  if (Number(expires) * 1000 < now) return { ok: false, reason: \"expired\" };\n  return { ok: true, user };\n}\n\nconst token = issue(\"ada\", 60);\nconsole.log(\"valid   :\", verify(token));\nconsole.log(\"tampered:\", verify(token.replace(\"ada\", \"root\")));\nconsole.log(\"expired :\", verify(token, Date.now() + 120000));\nconsole.log(\"garbage :\", verify(\"abc\"));",
        "explanation": "A stateless alternative: the HMAC signature lets the server trust the payload without a lookup. The cost is no revocation before expiry without extra state."
      }
    ],
    "howItWorks": "1. On login the server creates a record and a random, unguessable ID (commonly 128 bits or more).\n2. `Set-Cookie` delivers it; the browser stores it per domain and path, honouring the attributes.\n3. Every later matching request carries `Cookie` automatically.\n4. The server looks up the ID: missing or expired means 401.\n5. Logout deletes the record and clears the cookie with `Max-Age=0`.\n\nAPIs without a browser set `Authorization: Bearer <token>` themselves, which avoids CSRF because nothing is attached automatically.",
    "whyItExists": "Stateless HTTP keeps servers simple and scalable, but applications need identity. Cookies carry state without changing the protocol; headers are one extensible place for metadata proxies can act on.",
    "whenToUse": "Server-side sessions with a hardened cookie for browser apps needing instant logout. Bearer tokens in Authorization for APIs and machine clients. Signed tokens when many services must verify identity without a central store.",
    "whenNotToUse": "Do not keep permissions in an unsigned cookie or large payloads in cookies. Do not use a long-lived JWT where you need instant revocation.",
    "commonMistakes": [
      "Omitting `HttpOnly`, `Secure` or `SameSite` on session cookies, so XSS or a cross-site form abuses the session.",
      "Keeping sessions in one server's memory behind a load balancer, so users are logged out when another instance serves them.",
      "Trusting `X-Forwarded-For` or `X-Forwarded-Proto` from any client; strip incoming copies at the edge.",
      "Decoding a JWT without verifying signature and expiry, or accepting `alg: none`.",
      "Comparing signatures with `==` instead of a constant-time check, and using predictable session IDs."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw login then a protected page, marking where Set-Cookie and Cookie appear. Classify as server-side session or signed token: Redis sid, JWT in a cookie, API key looked up in a database."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the cookie example with a /logout route that deletes the session and clears the cookie with Max-Age=0. Verify with a client that the same cookie then gets 401."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a tiny notes API with login, Map-based sessions, and an Authorization-header variant for scripts."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: run two instances behind a round-robin proxy and watch logins fail; tamper with a token, send a 12 KB Cookie header, replay an expired token. Fix each and note the symptom."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page auth runbook: session storage, cookie attributes, lifetime, mass revocation, trusted proxy headers, 'keeps logging me out' debugging."
      }
    ],
    "interviewQuestions": [
      {
        "question": "HTTP is stateless. How do web apps know who you are?",
        "answer": "The server issues an ID via Set-Cookie and the browser returns it on every request; the server maps it to a session or reads identity from a signed token. The protocol stays stateless; the application adds state."
      },
      {
        "question": "Server-side session or JWT: how do you choose?",
        "answer": "Sessions revoke instantly but need shared storage. JWTs verify without a lookup but cannot be revoked before expiry unless you add a denylist, which brings state back. I default to sessions for web apps and short-lived JWTs between services."
      },
      {
        "question": "What do HttpOnly, Secure and SameSite each protect against?",
        "answer": "HttpOnly hides it from page JavaScript (limits XSS damage), Secure keeps it off plain HTTP, SameSite blocks most cross-site sends (CSRF). They are layers, not alternatives."
      },
      {
        "question": "Users at a customer site get logged out randomly after you scale to three instances. Diagnose.",
        "answer": "Sessions are probably in per-process memory. I would confirm the failures correlate with the serving instance, then move sessions to Redis or the database; sticky sessions are a stopgap that fails on restarts."
      },
      {
        "question": "The app works locally but login redirects loop behind the customer's TLS-terminating proxy. What do you check?",
        "answer": "The app sees plain HTTP and may skip Secure cookies or redirect to http://. I trust X-Forwarded-Proto from that proxy only and check Set-Cookie and redirects in the network tab."
      },
      {
        "question": "How would you handle session revocation for a signed-token design after an account is compromised?",
        "answer": "Short-lived access tokens, server-side refresh tokens that can be deleted, and for instant cutoff a per-user token version or small denylist."
      }
    ],
    "relatedTopics": [
      "http-and-https",
      "tls-and-certificates",
      "request-response-lifecycle",
      "proxies-and-reverse-proxies",
      "load-balancers"
    ],
    "keywords": [
      "cookie",
      "session",
      "Set-Cookie",
      "SameSite",
      "JWT",
      "Authorization header",
      "CSRF",
      "HttpOnly"
    ]
  },
  {
    "id": "websockets-and-server-sent-events",
    "title": "WebSockets and Server-Sent Events",
    "level": "beginner",
    "description": "Networking: two ways for a server to push live data to a client, and the production traps around long-lived connections.",
    "explanation": "Ordinary HTTP is request then response. For live data (progress, chat, streaming LLM tokens) the server must speak first. **Polling** (asking every few seconds) works everywhere but wastes requests and adds delay. Two real push mechanisms exist.\n\n**Server-Sent Events (SSE)** is one normal HTTP response that never finishes. The server sends `Content-Type: text/event-stream` and writes events as text blocks (`id:`, `event:`, `data:` lines ended by a blank line). It is **one-way**, server to client, and the browser's `EventSource` reconnects automatically and sends a `Last-Event-ID` header so the server can resume. It is plain HTTP, so proxies, headers and cookies work as usual. A **WebSocket** starts as an HTTP request with `Upgrade: websocket`; after the server answers `101 Switching Protocols` the connection becomes a **two-way** message channel (text or binary frames) outside normal HTTP semantics. Reconnect and resume are yours to build.\n\nServer-only updates (notifications, token streaming) fit SSE. Chat and collaborative editing fit WebSockets. Both hold one open connection per client, so servers must handle many idle sockets, and a restart drops everyone at once.\n\n**What actually goes wrong in production**\n\n- **Stream stalls or arrives in a lump.** A proxy buffers it, or an idle timeout (commonly 30 to 120 seconds) kills a quiet connection. Fix: disable buffering for that route (for Nginx, the `X-Accel-Buffering: no` response header), send a `: ping` comment every 15 to 30 seconds, raise the read timeout.\n- **Reconnect storm after a deploy.** All clients retry in the same second. Fix: backoff with random jitter, graceful draining, a connection limit.\n- **Lost or duplicated events.** Fix: monotonic event IDs, a short replay buffer, resume from the last ID, idempotent handlers.\n- **Leaked connections.** Fix: handle `close`, clear timers, cap connections per user.",
    "analogy": "SSE is a radio broadcast you tune into: you only listen, and if the signal drops you retune and catch up. A WebSocket is a phone call where both people speak at any moment, but you must redial yourself if it drops.",
    "examples": [
      {
        "title": "Server streams events, client reads them (runnable, localhost only)",
        "code": "const http = require(\"http\");\n\nconst server = http.createServer((req, res) => {\n  res.writeHead(200, { \"Content-Type\": \"text/event-stream\", \"Cache-Control\": \"no-cache\" });\n  let n = 0;\n  const timer = setInterval(() => {\n    n += 1;\n    res.write(\"id: \" + n + \"\\nevent: tick\\ndata: \" + JSON.stringify({ n }) + \"\\n\\n\");\n    if (n === 3) res.end();\n  }, 50);\n  req.on(\"close\", () => clearInterval(timer));\n});\n\nserver.listen(0, () => {\n  http.get({ port: server.address().port }, (res) => {\n    console.log(\"content-type:\", res.headers[\"content-type\"]);\n    let buffer = \"\";\n    res.setEncoding(\"utf8\");\n    res.on(\"data\", (chunk) => {\n      buffer += chunk;\n      let end;\n      while ((end = buffer.indexOf(\"\\n\\n\")) !== -1) {\n        const raw = buffer.slice(0, end);\n        buffer = buffer.slice(end + 2);\n        console.log(\"event ->\", raw.replace(/\\n/g, \" | \"));\n      }\n    });\n    res.on(\"end\", () => server.close());\n  });\n});",
        "explanation": "The server holds the response open and writes three events. The client splits on a blank line, as EventSource does. TCP delivers bytes, not messages, so a chunk can hold half an event; the buffer handles that.",
        "walkthrough": [
          {
            "code": "res.writeHead(200, { \"Content-Type\": \"text/event-stream\", ... });",
            "explanation": "Headers go out at once and mark the response as a stream."
          },
          {
            "code": "res.write(\"id: \" + n + \"\\nevent: tick\\ndata: ...\\n\\n\");",
            "explanation": "One event is a few field lines ended by an empty line; id lets a client say where it stopped."
          },
          {
            "code": "req.on(\"close\", () => clearInterval(timer));",
            "explanation": "On disconnect, stop producing. Otherwise the timer leaks."
          },
          {
            "code": "buffer.indexOf(\"\\n\\n\")",
            "explanation": "Reads are arbitrary chunks, so only complete events are handled."
          }
        ]
      },
      {
        "title": "Failure case: client drops mid-stream and resumes with Last-Event-ID",
        "code": "const http = require(\"http\");\nconst history = [\"a\", \"b\", \"c\", \"d\", \"e\"].map((text, i) => ({ id: i + 1, text }));\nlet open = 0;\n\nconst server = http.createServer((req, res) => {\n  const last = Number(req.headers[\"last-event-id\"] || 0);\n  res.writeHead(200, { \"Content-Type\": \"text/event-stream\" });\n  open += 1;\n  req.on(\"close\", () => (open -= 1));\n  for (const e of history.filter((e) => e.id > last)) res.write(\"id: \" + e.id + \"\\ndata: \" + e.text + \"\\n\\n\");\n});\n\nconst read = (headers, count) =>\n  new Promise((resolve) => {\n    const ids = [];\n    const req = http.get({ port: server.address().port, headers }, (res) => {\n      res.on(\"data\", (chunk) => {\n        ids.push(...[...chunk.toString().matchAll(/id: (\\d+)/g)].map((m) => Number(m[1])));\n        if (ids.length >= count) resolve(ids.slice(0, count), req.destroy());\n      });\n    });\n  });\n\nserver.listen(0, async () => {\n  const first = await read({}, 2);\n  console.log(\"first connection got ids\", first);\n  const lastId = first[first.length - 1];\n  console.log(\"Last-Event-ID\", lastId, \"-> got\", await read({ \"Last-Event-ID\": String(lastId) }, 3));\n  await new Promise((r) => setTimeout(r, 50));\n  console.log(\"open server connections:\", open);\n  server.close();\n});",
        "explanation": "The client drops after two events, reconnects with Last-Event-ID: 2 and receives only events 3 to 5, as EventSource does automatically. The server ends with zero open connections, so nothing leaked."
      }
    ],
    "howItWorks": "**SSE**: the client sends a GET; the server keeps the response open and flushes each event. On a break the browser reconnects (the server can set `retry: <ms>`) with `Last-Event-ID`.\n\n**WebSocket**: the client sends `Upgrade: websocket` and a random `Sec-WebSocket-Key`; the server replies `101` with a hash of it. Then both sides exchange framed messages, with ping/pong frames to detect dead peers.",
    "diagram": "SSE (one-way):\n  client --GET /events--------------> server\n  client <==event==event==event====== server   (one open response)\n\nWebSocket (two-way):\n  client --GET Upgrade: websocket---> server\n  client <-101 Switching Protocols--- server\n  client <======= frames ==========> server",
    "whyItExists": "Polling wastes bandwidth and adds latency, and HTTP cannot let a server initiate. SSE standardised the one-way case on top of HTTP; WebSockets added a full-duplex channel for interactive apps.",
    "whenToUse": "Use SSE for token streaming, job progress, notifications and live feeds, where clients only listen. Use WebSockets when clients also send frequent messages with low latency, as in chat or collaborative tools. Use plain polling when updates are rare, the audience is small, or the customer's network blocks long-lived connections.",
    "whenNotToUse": "Do not use WebSockets for server-only pushes; SSE is simpler. Do not hold connections for hourly events; poll or use webhooks.",
    "commonMistakes": [
      "Choosing WebSockets for a one-way feed, then rebuilding what SSE gives free.",
      "Forgetting heartbeats, so an idle proxy or load balancer silently kills the connection and the client never learns.",
      "Letting a proxy or compression layer buffer the stream, which makes live events arrive in bursts. Disable buffering and compression on that route.",
      "No event IDs or replay buffer, so every reconnect loses data and clients cannot tell what they missed.",
      "Not cleaning up on disconnect, which leaks timers, sockets and memory until the server runs out of file descriptors.",
      "Reconnecting immediately in a tight loop with no backoff or jitter, turning a short outage into a self-inflicted denial of service."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw polling, SSE and WebSocket, marking who can send. Classify: stock ticker, chat, LLM token stream, upload progress, multiplayer cursor."
      },
      {
        "difficulty": "Medium",
        "prompt": "Make the SSE server send a ': ping' comment every 15 seconds; write a client that ignores comments."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a job-progress feed. A fake 10-step job streams over SSE with event IDs; a client joining mid-way replays missed events."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: put the stream behind a proxy with a 2-second read timeout, kill clients mid-stream, restart the server with ten clients connected. Then add heartbeats, jittered backoff and cleanup."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a decision record: SSE vs WebSocket vs polling for a customer dashboard (data direction, clients, proxy limits, resume, deploy plan)."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between SSE and WebSockets?",
        "answer": "SSE is a long-lived HTTP response of one-way events with automatic reconnect and resume. A WebSocket upgrades to a two-way framed protocol, with reconnect left to you. SSE when only the server pushes; WebSockets for interactive traffic."
      },
      {
        "question": "Why do streamed responses sometimes arrive all at once in production?",
        "answer": "Something is buffering: a proxy, CDN or compression layer. I would disable buffering and compression for that route and confirm by hitting the app directly versus through the proxy."
      },
      {
        "question": "How do you make a stream reliable when connections drop?",
        "answer": "Give events monotonic IDs, keep a bounded replay buffer, and reconnect with the last ID. Make consumers idempotent; add heartbeats."
      },
      {
        "question": "You deploy a new version and the server collapses a minute later. What happened?",
        "answer": "A reconnect storm: every client dropped and retried together. Fix with exponential backoff plus jitter, gradual draining on shutdown, rate limits on new connections and cheap per-connection setup."
      },
      {
        "question": "How do you authenticate a WebSocket from a browser?",
        "answer": "Browsers cannot set custom headers on the handshake, so use a cookie, a short-lived one-time ticket in the URL fetched over authenticated HTTP, or an auth first frame. I prefer the ticket, since long-lived tokens in URLs leak into logs."
      },
      {
        "question": "A customer's corporate network blocks your WebSocket. What do you do?",
        "answer": "Find where it fails: a proxy without Upgrade support, TLS inspection or idle timeouts. Ask their network team to allow it, or fall back to SSE plus POSTs or long polling, which look like ordinary HTTP."
      }
    ],
    "relatedTopics": [
      "http-and-https",
      "tcp-vs-udp",
      "proxies-and-reverse-proxies",
      "load-balancers",
      "request-response-lifecycle"
    ],
    "keywords": [
      "SSE",
      "EventSource",
      "WebSocket",
      "Last-Event-ID",
      "heartbeat",
      "long polling",
      "streaming",
      "reconnect"
    ]
  },
  {
    "id": "proxies-and-reverse-proxies",
    "title": "Proxies and reverse proxies",
    "level": "beginner",
    "description": "Networking: servers that sit in the middle of a connection, what they change, and why they cause so many customer-site mysteries.",
    "explanation": "A **proxy** is a server that relays traffic on behalf of someone else. The direction decides which kind it is. A **forward proxy** acts for **clients**: a company routes outbound traffic through it to filter, log or share one exit IP. Clients are configured to use it (`HTTPS_PROXY`), and for HTTPS they ask it to open a tunnel with `CONNECT`. A **reverse proxy** acts for **servers**: clients think they talk to your service but reach the proxy, which forwards to backends. Nginx, HAProxy, Envoy, API gateways and CDNs work this way.\n\nA reverse proxy does shared jobs once: **TLS termination**, **routing** by host or path, caching, compression, rate and size limits, and access logs. It also hides backend addresses so you can swap or scale servers.\n\nThe catch: the backend no longer sees the real client; its TCP peer is the proxy. So proxies add `X-Forwarded-For` (client IP chain), `X-Forwarded-Proto` (original scheme) or the standard `Forwarded`. These are **plain text any client can send**, so trust them only from a proxy you control, and have the edge proxy overwrite inbound values.\n\n**What actually goes wrong in production**\n\n- **502 or 504.** 502: no valid answer from the backend (down, refused, crashed mid-reply). 504: backend slower than the proxy timeout. Fix: check backend health and logs, then compare the timeout with your slowest legitimate request; slow work belongs in an async job, not an infinite timeout.\n- **Wrong client IP or scheme.** Rate limiting bans everyone (all traffic shows the proxy IP) or redirects go to `http://`. Fix: trust forwarded headers from the proxy address only.\n- **Customer's forward proxy breaks your tool.** Certificate errors (TLS inspection re-signs with a corporate CA) or timeouts because `HTTPS_PROXY` was ignored. Fix: honour proxy variables, support a custom CA bundle, request a hostname and port allowlist.",
    "analogy": "A forward proxy is a company mailroom: every letter staff send out goes through it. A reverse proxy is a receptionist at your office: visitors only meet the receptionist, who decides which room they go to and tells them who is waiting.",
    "examples": [
      {
        "title": "A tiny reverse proxy that strips a prefix and adds forwarding headers (runnable)",
        "code": "const http = require(\"http\");\n\nconst backend = http.createServer((req, res) => {\n  res.end(JSON.stringify({ path: req.url, forwardedFor: req.headers[\"x-forwarded-for\"], host: req.headers.host }));\n});\n\nconst proxy = http.createServer((clientReq, clientRes) => {\n  const headers = { ...clientReq.headers };\n  headers[\"x-forwarded-for\"] = clientReq.socket.remoteAddress;\n  headers[\"x-forwarded-proto\"] = \"https\";\n  const upstream = http.request(\n    { host: \"127.0.0.1\", port: backend.address().port, path: clientReq.url.replace(/^\\/api/, \"\"), method: clientReq.method, headers },\n    (upstreamRes) => {\n      clientRes.writeHead(upstreamRes.statusCode, upstreamRes.headers);\n      upstreamRes.pipe(clientRes);\n    }\n  );\n  clientReq.pipe(upstream);\n});\n\nbackend.listen(0, \"127.0.0.1\", () =>\n  proxy.listen(0, \"127.0.0.1\", () => {\n    http.get({ host: \"127.0.0.1\", port: proxy.address().port, path: \"/api/users\" }, (res) => {\n      let body = \"\";\n      res.on(\"data\", (chunk) => (body += chunk));\n      res.on(\"end\", () => {\n        console.log(\"backend saw:\", body);\n        proxy.close();\n        backend.close();\n      });\n    });\n  })\n);",
        "explanation": "The proxy rewrites /api/users to /users, records the client address in X-Forwarded-For and forwards. The backend prints what it received. This demo overwrites the header; real proxies append to the chain.",
        "walkthrough": [
          {
            "code": "const headers = { ...clientReq.headers };",
            "explanation": "Copy the client's headers to pass through."
          },
          {
            "code": "headers[\"x-forwarded-for\"] = clientReq.socket.remoteAddress;",
            "explanation": "The proxy names the real client."
          },
          {
            "code": "path: clientReq.url.replace(/^\\/api/, \"\")",
            "explanation": "Path-based routing."
          },
          {
            "code": "upstreamRes.pipe(clientRes);",
            "explanation": "The response streams back unbuffered."
          }
        ]
      },
      {
        "title": "Failure case: backend refuses or hangs, proxy answers 502 or 504",
        "code": "const http = require(\"http\");\nconst { once } = require(\"events\");\n\nconst proxyTo = (targetPort) =>\n  http.createServer((clientReq, clientRes) => {\n    const upstream = http.request(\n      { port: targetPort, path: clientReq.url, method: clientReq.method, timeout: 200 },\n      (upstreamRes) => {\n        clientRes.writeHead(upstreamRes.statusCode, upstreamRes.headers);\n        upstreamRes.pipe(clientRes);\n      }\n    );\n    upstream.on(\"timeout\", () => upstream.destroy(Object.assign(new Error(\"slow\"), { code: \"ETIMEDOUT\" })));\n    upstream.on(\"error\", (err) => {\n      const [code, text] = err.code === \"ETIMEDOUT\" ? [504, \"upstream timed out\"] : [502, \"upstream unreachable\"];\n      clientRes.writeHead(code).end(text);\n    });\n    clientReq.pipe(upstream);\n  });\n\nconst status = (port) =>\n  new Promise((resolve) =>\n    http.get({ port }, (res) => res.on(\"data\", (b) => resolve(res.statusCode + \" \" + b)))\n  );\n\nconst hung = http.createServer(() => {});\nhung.listen(0, async () => {\n  const proxies = [proxyTo(hung.address().port), proxyTo(1)].map((p) => p.listen(0));\n  await Promise.all(proxies.map((p) => once(p, \"listening\")));\n  console.log(\"backend hangs:\", await status(proxies[0].address().port));\n  console.log(\"backend down :\", await status(proxies[1].address().port));\n  [hung, ...proxies].forEach((s) => s.close());\n});",
        "explanation": "One proxy fronts a server that accepts connections but never answers: the 200 ms timeout fires and the client gets 504. The other fronts a closed port: refused, so 502. Without the error handler the request would hang or the process crash."
      }
    ],
    "howItWorks": "A reverse proxy accepts the connection (often terminating TLS), picks a backend by host or path, forwards the request with adjusted headers and streams the response back. It can answer itself: from cache, 429 for rate limits, 502/504 on failure.\n\nFor HTTPS the client sends `CONNECT host:443` to a forward proxy, which relays encrypted bytes, unless it does TLS inspection with its own certificate, which clients must trust via a company CA.",
    "diagram": "Forward proxy (acts for clients):\n  laptop --> [ proxy ] --> internet sites\n\nReverse proxy (acts for servers):\n  client --> [ proxy ] --+--> /api -> api-1\n   (HTTPS)  TLS, cache,  |\n            rate limit   +--> /    -> web-1",
    "whyItExists": "Companies need a control point for outbound traffic; services need one front door for TLS, routing and caching.",
    "whenToUse": "Put a reverse proxy in front of any production service. Expect forward proxies at enterprise customers.",
    "whenNotToUse": "Skip it for one internal service where it only adds latency. Do not hold business logic in untested config.",
    "commonMistakes": [
      "Trusting `X-Forwarded-For` from any client, which lets attackers spoof their IP to evade rate limits or logs.",
      "Setting a proxy timeout shorter than the slowest legitimate request, then chasing 504s.",
      "Forgetting to forward the `Host`, scheme or `Upgrade` headers, which breaks redirects, absolute URLs and WebSockets.",
      "Leaving default body-size limits that return 413 for real files, or buffering streams.",
      "Ignoring `HTTPS_PROXY`/`NO_PROXY` or failing on a TLS-inspection certificate instead of supporting a custom CA bundle."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw both proxy types, marking who configures each, the client IP the backend sees, and where TLS ends. Classify: corporate web filter, Nginx in front of an API, a CDN."
      },
      {
        "difficulty": "Medium",
        "prompt": "Make the proxy append to X-Forwarded-For and route /static to a second backend."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a gateway for two toy services adding a request-ID header, a 1 MB limit (413) and JSON 502/504 errors."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: kill a backend mid-response, hang one past the timeout, spoof X-Forwarded-For, exceed the body limit. Verify status codes and no leaked sockets."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a checklist for deploying your tool behind a customer forward proxy: hostnames, ports, proxy variables, custom CA, connectivity test, questions for their network team."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between a forward proxy and a reverse proxy?",
        "answer": "A forward proxy fronts clients and relays their outbound requests, often for filtering. A reverse proxy fronts servers, handling TLS, routing, caching and limits. Clients know about a forward proxy but usually not a reverse one."
      },
      {
        "question": "Users report 502s and 504s. What is the difference and how do you triage?",
        "answer": "502: no valid response (crash, refusal, closed mid-reply). 504: no answer within the timeout. I check backend health and logs by request ID, compare latency with the timeout, then fix the backend, tune the timeout or move slow work async."
      },
      {
        "question": "Why is the client IP wrong in your logs after adding a proxy, and how do you fix it safely?",
        "answer": "The TCP peer is now the proxy. X-Forwarded-For carries the original IP but is spoofable, so trust it only from known proxy addresses and take the right-most untrusted entry. The edge proxy should overwrite inbound values."
      },
      {
        "question": "How does HTTPS work through a forward proxy?",
        "answer": "The client sends CONNECT for the host and port, and the proxy tunnels encrypted bytes it cannot read. With TLS inspection it terminates TLS with a corporate-CA certificate instead, so your client must trust that CA or see certificate errors."
      },
      {
        "question": "Your SaaS agent installs fine at a customer but cannot reach your API. What do you check?",
        "answer": "Whether outbound traffic must use their proxy and whether my client reads HTTPS_PROXY, then DNS, port 443 allowlisting and TLS inspection errors. I would test curl through the proxy to separate network policy from my code."
      },
      {
        "question": "What would you put in a reverse proxy, and what would you keep out of it?",
        "answer": "In: TLS, routing, compression, coarse limits, logs, header normalisation. Out: business rules and per-user authorisation, which need tests with the application. Proxy config is easy to change and hard to test, so I keep it thin."
      }
    ],
    "relatedTopics": [
      "http-and-https",
      "tls-and-certificates",
      "load-balancers",
      "headers-cookies-and-sessions",
      "websockets-and-server-sent-events"
    ],
    "keywords": [
      "reverse proxy",
      "forward proxy",
      "X-Forwarded-For",
      "502",
      "504",
      "TLS termination",
      "CONNECT",
      "gateway"
    ]
  },
  {
    "id": "load-balancers",
    "title": "Load balancers",
    "level": "beginner",
    "description": "Networking: spreading traffic over several servers, removing unhealthy ones, and the state problems that appear when you scale out.",
    "explanation": "A **load balancer (LB)** gives clients one address and spreads their requests across several identical servers (**backends**, or a **pool**). It gives you two things: capacity beyond one machine, and availability when a machine fails or is being deployed. It is a reverse proxy whose main job is choosing a backend.\n\n**L4 vs L7.** An L4 balancer works on TCP/UDP connections, picking a backend by IP and port without reading HTTP: fast and protocol-agnostic. An L7 balancer understands HTTP, so it can route by path, terminate TLS and retry safely, at more cost per request.\n\n**Algorithms.** *Round robin* takes turns (*weighted* favours bigger servers). *Least connections* picks the least busy backend, which helps when request durations vary. *Hashing* on client IP keeps a client on one backend: **sticky sessions**.\n\n**Health checks** decide who is in rotation. *Active* checks probe (for example `GET /health`) and eject a backend after N failures, readmitting after M successes. *Passive* checks eject on real errors. A good endpoint checks the app can do its job without letting one slow dependency empty the whole pool.\n\nAny backend may serve any request, so servers must be **stateless**: keep sessions and files in Redis, a database or object storage. Sticky sessions paper over local state but unbalance load and lose data on restart.\n\n**What actually goes wrong in production**\n\n- **One bad server poisons traffic.** A backend that accepts connections but errors gets 1/N of requests until ejected. Fix: health checks that exercise the real app, passive ejection, retries only for idempotent requests.\n- **Deploys drop in-flight requests.** Fix: connection draining: leave rotation, let requests finish within a deadline, then stop.\n- **Uneven load or lost sessions.** Sticky hashing overloads one node; local sessions vanish on restart. Fix: stateless servers, least-connections. Also keep the backend's keep-alive longer than the LB idle timeout, or reused dead connections cause random 502s.",
    "analogy": "A restaurant host who sends each new group to a free table and skips closed tables. If the host kept sending guests to a table with a broken chair, every Nth guest would have a bad evening, so the host must notice and stop.",
    "examples": [
      {
        "title": "Round robin that skips unhealthy servers",
        "code": "class RoundRobin {\n  constructor(servers) {\n    this.servers = servers.map((name) => ({ name, healthy: true }));\n    this.next = 0;\n  }\n  pick() {\n    for (let tries = 0; tries < this.servers.length; tries++) {\n      const server = this.servers[this.next++ % this.servers.length];\n      if (server.healthy) return server.name;\n    }\n    throw new Error(\"no healthy servers\");\n  }\n}\n\nconst lb = new RoundRobin([\"app-1\", \"app-2\", \"app-3\"]);\nconst picks = () => Array.from({ length: 6 }, () => lb.pick()).join(\" \");\n\nconsole.log(\"all healthy :\", picks());\nlb.servers[1].healthy = false;\nconsole.log(\"app-2 down  :\", picks());\nlb.servers.forEach((s) => (s.healthy = false));\ntry {\n  lb.pick();\n} catch (err) {\n  console.log(\"all down    :\", err.message);\n}",
        "explanation": "The pool cycles through servers and skips unhealthy ones, so requests split evenly over app-1 and app-3 once app-2 is down. With none healthy it throws rather than loop or hit a dead server.",
        "walkthrough": [
          {
            "code": "this.servers = servers.map((name) => ({ name, healthy: true }));",
            "explanation": "Each backend has a health flag, updated by health checks in a real LB."
          },
          {
            "code": "this.servers[this.next++ % this.servers.length]",
            "explanation": "Counter plus modulo gives 0, 1, 2, 0, 1, 2."
          },
          {
            "code": "if (server.healthy) return server.name;",
            "explanation": "Unhealthy backends are skipped."
          },
          {
            "code": "throw new Error(\"no healthy servers\");",
            "explanation": "Total failure is explicit, so the caller can return 503."
          }
        ]
      },
      {
        "title": "Failure case: passive ejection and retries only for safe requests",
        "code": "class Pool {\n  constructor(backends, maxFailures) {\n    this.backends = backends.map((send, i) => ({ name: \"app-\" + (i + 1), send, failures: 0 }));\n    this.maxFailures = maxFailures;\n    this.next = 0;\n  }\n  healthy() {\n    return this.backends.filter((b) => b.failures < this.maxFailures);\n  }\n  request(method) {\n    const candidates = this.healthy();\n    for (let i = 0; i < candidates.length; i++) {\n      const backend = candidates[this.next++ % candidates.length];\n      try {\n        const reply = backend.send();\n        backend.failures = 0;\n        return backend.name + \" ok \" + reply;\n      } catch (err) {\n        backend.failures += 1;\n        if (method !== \"GET\") return backend.name + \" failed, not retrying \" + method;\n      }\n    }\n    return \"503 no backend answered\";\n  }\n}\n\nconst down = () => { throw new Error(\"ECONNREFUSED\"); };\nconst pool = new Pool([() => \"a\", down, () => \"c\"], 2);\nfor (const m of [\"GET\", \"GET\", \"GET\", \"POST\", \"GET\", \"GET\", \"GET\"]) console.log(m.padEnd(4), pool.request(m));\nconsole.log(\"in rotation:\", pool.healthy().map((b) => b.name).join(\", \"));",
        "explanation": "app-2 always fails. A GET that hits it is retried elsewhere, and after two failures it is ejected. A POST that hits it is not retried, because the server may have processed it before failing and a retry could charge twice. Retry only idempotent requests, or use idempotency keys."
      }
    ],
    "howItWorks": "The client connects to the LB address (usually via DNS). The LB picks a healthy backend by its algorithm, forwards the connection (L4) or request (L7) and relays the response, while a health checker removes failing backends and readmits recovered ones.\n\nL7 balancers reuse backend connections, add `X-Forwarded-*` headers, enforce timeouts and can retry on another backend. **Draining** stops new requests to an instance while existing ones finish.",
    "diagram": "                  +--> app-1  healthy\n client --> [ LB ] +--> app-2  FAILED (ejected)\n  (one IP)    ^     +--> app-3  healthy\n              |\n   health checks: GET /health every 5s\n   2 fails -> out, 2 passes -> back in",
    "whyItExists": "One server has a capacity ceiling and is a single point of failure. A load balancer lets you add machines, replace them without downtime and hide failures behind one address.",
    "whenToUse": "Whenever a service runs on several instances, needs zero-downtime deploys or must survive a machine failure. L7 for path routing, TLS and HTTP-aware retries; L4 for non-HTTP protocols or raw throughput.",
    "whenNotToUse": "A single small internal tool does not need one. It will not fix stateful servers or slow queries; it spreads them. For global traffic steering, DNS or CDN routing may fit better.",
    "commonMistakes": [
      "Keeping sessions or uploads on local memory or disk, so scaling out or restarting a node logs users out or loses files.",
      "A health check that only returns 200 from the web server, so a backend with a broken database stays in rotation.",
      "Retrying non-idempotent requests (POST) automatically, causing duplicate orders or charges.",
      "Timeouts that disagree: LB idle timeout longer than the backend's keep-alive causes random 502s on reused connections.",
      "Skipping connection draining on deploys, which cuts off in-flight requests and uploads.",
      "Using sticky sessions as a permanent fix, creating hot servers and lost sessions on every restart."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Say which of round robin, least connections or IP hash suits (a) identical fast requests, (b) a mix of 10 ms and 10 s requests, (c) a legacy app with in-memory sessions."
      },
      {
        "difficulty": "Medium",
        "prompt": "Add least-connections and an active health check that readmits a backend after two good probes."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: three local HTTP servers behind a Node balancer; add GET /health and count responses per instance."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: kill one backend, make another return 500, make a third slow, send POSTs. Then add ejection, timeouts, safe retries and draining."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a runbook for a load-balanced service: health endpoint contract, timeouts, draining, rolling deploy steps, what is stateless, bad node vs bad release."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does a load balancer do, and what is the difference between L4 and L7?",
        "answer": "It spreads requests over backends and removes unhealthy ones, behind one address. L4 balances TCP/UDP connections without reading HTTP: fast and protocol-agnostic. L7 reads HTTP, so it can route by path, terminate TLS and retry, at higher cost."
      },
      {
        "question": "Why must backend servers be stateless behind a load balancer?",
        "answer": "Any request may land on any server, so local sessions or files would differ between them. Shared state in Redis, a database or object storage lets you add, remove and restart servers freely. Sticky sessions trade away balance and resilience."
      },
      {
        "question": "How do health checks work and what makes a good one?",
        "answer": "Active probes call an endpoint and eject after consecutive failures, readmitting after successes; passive checks eject on real errors. A good endpoint verifies the app can serve (say, a quick database ping) but is cheap and does not cascade."
      },
      {
        "question": "After a deploy, users see random errors for a few seconds. What do you suspect?",
        "answer": "Instances are stopped while still in rotation. I would add draining: deregister, wait for in-flight work with a deadline, then terminate, and require readiness checks before new instances get traffic."
      },
      {
        "question": "A POST failed once and the LB retried it; now there are duplicate orders. Fix it.",
        "answer": "The first attempt may have succeeded before the connection failed. Retry only idempotent methods, and make writes idempotent with a client-supplied key so a repeat returns the original result."
      },
      {
        "question": "Round robin or least connections for an API with highly variable request times?",
        "answer": "Least connections, since round robin ignores load and long requests can pile onto one node. For uniform requests round robin is simpler. I would check per-backend latency metrics first."
      }
    ],
    "relatedTopics": [
      "proxies-and-reverse-proxies",
      "dns-resolution",
      "headers-cookies-and-sessions",
      "websockets-and-server-sent-events",
      "http-methods-and-status-codes"
    ],
    "keywords": [
      "load balancer",
      "round robin",
      "least connections",
      "health check",
      "sticky sessions",
      "draining",
      "L4",
      "L7"
    ]
  }
];
