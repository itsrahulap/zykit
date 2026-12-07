import type { Topic } from "../../types/content";
import { md } from "../ai-engineering/md";

export const networkingTopics: Topic[] = [
  {
    id: "how-the-internet-works",
    title: "How the internet works",
    level: "beginner",
    description: "Networking: how a request travels from your device to a server and back.",
    explanation: md(
      "The internet is a huge network of networks. Computers send data as small **packets**, and routers pass each packet along until it reaches its destination.",
      "- A **client** (browser, script) asks for something.\n- A **server** is a computer that answers.\n- Layers split the job: IP moves packets between machines, TCP makes delivery reliable, HTTP says what the request means.",
      "Nobody owns the whole path. Your packets cross many networks run by different companies.",
    ),
    analogy: "Sending a letter in many small envelopes through post offices that each forward it closer to the address.",
    examples: [
      {
        title: "Trace the path to a server",
        language: "bash",
        code: `traceroute example.com`,
        explanation: "Lists each router (hop) your packets pass. On Windows the command is tracert.",
      },
    ],
    howItWorks: md(
      "Your device finds the server's IP address (DNS), opens a connection (TCP), usually secures it (TLS), then sends an HTTP request. Routers forward packets hop by hop, and the reply returns the same way.",
    ),
    whyItExists: "Breaking data into packets lets many users share the same links and routes around failures.",
    whenToUse: "Use this mental model whenever a customer says \"it can't connect\": ask which step failed.",
    whenNotToUse: "Do not dig into packets when the issue is an application bug that returns a clear error.",
    commonMistakes: [
      "Blaming \"the network\" without checking DNS, firewall or the server first.",
      "Assuming every packet arrives or arrives in order.",
      "Confusing the internet with the web; the web is one service on top.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run traceroute to two sites and compare the number of hops." },
      { difficulty: "Medium", prompt: "Write down every step that happens between typing a URL and seeing a page, naming the protocol at each step." },
    ],
    interviewQuestions: [
      { question: "What happens when you type a URL in a browser?", answer: "The browser resolves the domain to an IP with DNS, opens a TCP connection, does a TLS handshake for HTTPS, sends an HTTP request, and renders the response." },
      { question: "Why are packets used?", answer: "Small packets let many senders share links, and lost ones can be resent without redoing everything." },
    ],
    relatedTopics: ["ip-addresses-and-ports", "dns-resolution", "request-response-lifecycle"],
    keywords: ["packets", "routers", "client server", "internet"],
  },
  {
    id: "ip-addresses-and-ports",
    title: "IP addresses and ports",
    level: "beginner",
    description: "Networking: how machines and the programs on them are addressed.",
    explanation: md(
      "An **IP address** identifies a machine on a network, like `93.184.216.34` (IPv4) or a longer IPv6 address. A **port** is a number from 0 to 65535 that picks one program on that machine.",
      "- `127.0.0.1` (localhost) always means \"this machine\".\n- Private ranges such as `10.x.x.x` and `192.168.x.x` are used inside local networks and are not reachable from the internet.\n- Common ports: 80 for HTTP, 443 for HTTPS, 22 for SSH, 5432 for PostgreSQL.",
      "A server **listens** on a port. A client connects to IP plus port.",
    ),
    analogy: "The IP address is the building's street address, and the port is the apartment number.",
    examples: [
      {
        title: "Listen on a port",
        language: "python",
        code: `import socket

server = socket.socket()
server.bind(("127.0.0.1", 9000))
server.listen()
print("listening on 9000")
connection, address = server.accept()
print("client:", address)
connection.close()`,
        explanation: "Run it, then in another terminal run nc 127.0.0.1 9000. The server prints the client's IP and port.",
      },
    ],
    howItWorks: md(
      "The OS keeps a table of which program owns each port. Incoming packets carry a destination IP and port, so the OS hands the data to the right program.",
    ),
    whyItExists: "Many programs share one machine, so a machine address alone is not enough.",
    whenToUse: "Check IPs and ports when diagnosing connection refused errors, firewall rules or service setup.",
    whenNotToUse: "Avoid hard-coding IP addresses in code; use hostnames, because IPs change.",
    commonMistakes: [
      "Binding to 127.0.0.1 and wondering why other machines cannot connect.",
      "Starting two programs on the same port.",
      "Forgetting that private addresses are not reachable from outside.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Find your machine's private IP and name three ports your computer already listens on." },
      { difficulty: "Medium", prompt: "Run the example on 127.0.0.1 and then on 0.0.0.0. Try connecting from another device and explain the difference." },
    ],
    interviewQuestions: [
      { question: "What does connection refused mean?", answer: "The machine was reached, but nothing is listening on that port, or a firewall actively rejected it." },
      { question: "What is the difference between 127.0.0.1 and 0.0.0.0 when binding?", answer: "127.0.0.1 accepts only local connections. 0.0.0.0 listens on all network interfaces." },
    ],
    relatedTopics: ["dns-resolution", "tcp-vs-udp"],
    keywords: ["ip address", "port", "localhost", "ipv6"],
  },
  {
    id: "dns-resolution",
    title: "DNS resolution",
    level: "beginner",
    description: "Networking: how a domain name like example.com becomes an IP address.",
    explanation: md(
      "**DNS** (Domain Name System) is the internet's phone book. It turns names people remember into IP addresses machines use.",
      "- **A record**: name to IPv4 address. **AAAA**: name to IPv6.\n- **CNAME**: one name is an alias for another.\n- **TTL**: how many seconds an answer may be cached.",
      "Answers are cached by your device and by a **resolver** (often run by your ISP or company), so a DNS change can take time to reach everyone.",
    ),
    analogy: "Looking up a friend's name in your contacts to get the phone number you actually dial.",
    examples: [
      {
        title: "Look up a name",
        language: "python",
        code: `import socket

for entry in socket.getaddrinfo("example.com", 443, type=socket.SOCK_STREAM):
    print(entry[4][0])`,
        explanation: "Asks the OS resolver for the addresses of example.com. You can also run dig example.com.",
      },
    ],
    howItWorks: md(
      "If the answer is not cached, the resolver asks a root server, then the top-level domain server (.com), then the domain's own nameserver, which returns the record. The resolver caches it for the TTL.",
    ),
    whyItExists: "People remember names, and names let the operator move a service to a new IP without telling anyone.",
    whenToUse: "Check DNS first when a site works by IP but not by name, or after moving a service.",
    whenNotToUse: "Do not blame DNS for errors that already show a reached server, such as an HTTP 500.",
    commonMistakes: [
      "Expecting a DNS change to take effect instantly despite a long TTL.",
      "Testing only from your own machine and its cache.",
      "Using a CNAME at the bare domain where it is not allowed.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run dig or nslookup on a domain and identify the A record and the TTL." },
      { difficulty: "Medium", prompt: "Edit your hosts file to point a made-up name at 127.0.0.1, then call it with curl. Explain why DNS was skipped." },
    ],
    interviewQuestions: [
      { question: "What is a TTL in DNS?", answer: "The time in seconds a resolver may cache an answer before asking again. Lower it before a planned migration." },
      { question: "Site works by IP but not by name. What is wrong?", answer: "Likely DNS: a wrong or missing record, a stale cache or an unreachable resolver." },
    ],
    relatedTopics: ["how-the-internet-works", "ip-addresses-and-ports"],
    keywords: ["dns", "resolver", "a record", "cname", "ttl"],
  },
  {
    id: "tcp-vs-udp",
    title: "TCP vs UDP",
    level: "beginner",
    description: "Networking: the two ways to move data, reliable and ordered versus fast and loose.",
    explanation: md(
      "Both send data between programs over IP. They make different promises.",
      "- **TCP**: sets up a connection first, resends lost packets and delivers bytes in order. Reliable but with some delay. Used by HTTP, SSH, databases.\n- **UDP**: just sends packets with no connection, no resend and no ordering. Fast and light. Used by DNS, video calls, games.",
      "If one lost packet is worse than a small delay, choose TCP. If late data is useless, choose UDP.",
    ),
    analogy: "TCP is registered mail with a receipt; UDP is dropping postcards in a mailbox.",
    examples: [
      {
        title: "Send one UDP message",
        language: "python",
        code: `import socket

receiver = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
receiver.bind(("127.0.0.1", 9001))

sender = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
sender.sendto(b"hello", ("127.0.0.1", 9001))

data, address = receiver.recvfrom(1024)
print(data, address)`,
        explanation: "No connection step. The datagram is simply sent. SOCK_STREAM would give you TCP instead.",
      },
    ],
    howItWorks: md(
      "TCP starts with a three-step handshake (SYN, SYN-ACK, ACK), numbers every byte, waits for acknowledgements and slows down if the network is congested. UDP skips all of that.",
    ),
    whyItExists: "Some data must arrive perfectly and some must arrive quickly; one protocol cannot be best at both.",
    whenToUse: "Use TCP by default. Use UDP for live audio, video or telemetry where old data is worthless.",
    whenNotToUse: "Do not use raw UDP for anything where you would have to rebuild reliability yourself.",
    commonMistakes: [
      "Assuming UDP messages always arrive or arrive in order.",
      "Assuming one TCP send equals one receive; TCP is a stream with no message boundaries.",
      "Picking UDP only because it sounds faster.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List which protocol (TCP or UDP) each of these uses: web page, DNS lookup, video call, file download." },
      { difficulty: "Medium", prompt: "Write a TCP echo server and client in Python using socket. Send two messages quickly and see whether they arrive as one or two reads." },
    ],
    interviewQuestions: [
      { question: "Why would you pick UDP over TCP?", answer: "When low delay matters more than perfect delivery, such as live video or games, where a resent old packet is useless." },
      { question: "What is the TCP three-way handshake?", answer: "Client sends SYN, server replies SYN-ACK, client sends ACK. Then both sides can send data." },
    ],
    relatedTopics: ["ip-addresses-and-ports", "http-and-https"],
    keywords: ["tcp", "udp", "handshake", "datagram"],
  },
  {
    id: "http-and-https",
    title: "HTTP and HTTPS",
    level: "beginner",
    description: "Networking: the text protocol of the web and its encrypted version.",
    explanation: md(
      "**HTTP** is how clients and servers talk on the web. The client sends a **request** (method, path, headers, optional body). The server returns a **response** (status code, headers, optional body).",
      "**HTTPS** is HTTP wrapped in TLS encryption, so nobody in between can read or change the data. It uses port 443 by default; plain HTTP uses 80.",
      "HTTP is **stateless**: each request stands alone, so the server remembers you only through things like cookies or tokens you send each time.",
    ),
    analogy: "HTTP is a postcard anyone can read on the way; HTTPS is the same message in a sealed, tamper-proof envelope.",
    examples: [
      {
        title: "Make a request and read the response",
        language: "python",
        code: `import urllib.request

with urllib.request.urlopen("https://example.com") as response:
    print(response.status)
    print(response.headers["Content-Type"])
    print(response.read(100))`,
        explanation: "Prints the status code, a header and the first bytes of the body.",
      },
    ],
    howItWorks: md(
      "A request is plain text: a start line like `GET /users HTTP/1.1`, header lines, a blank line, then an optional body. The response mirrors that with a status line first. Newer versions (HTTP/2, HTTP/3) keep the same meaning but send it more efficiently.",
    ),
    whyItExists: "A shared, simple protocol lets any client talk to any server.",
    whenToUse: "Use HTTPS for essentially every API and web page.",
    whenNotToUse: "HTTP alone is only acceptable on a closed local machine; use WebSockets or gRPC when you need long-lived two-way streams.",
    commonMistakes: [
      "Sending passwords or tokens over plain HTTP.",
      "Disabling certificate checks to make an error go away.",
      "Assuming the server remembers the previous request.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run curl -v https://example.com and mark the request line, a header and the status line." },
      { difficulty: "Medium", prompt: "Write a tiny HTTP server with http.server that returns JSON at /health and 404 for other paths." },
    ],
    interviewQuestions: [
      { question: "What does stateless mean for HTTP?", answer: "The server treats each request independently and keeps no memory of earlier ones unless the client sends identifying data like a cookie or token." },
      { question: "What does HTTPS add to HTTP?", answer: "TLS encryption and server authentication, protecting privacy and integrity in transit." },
    ],
    relatedTopics: ["tls-and-certificates", "http-methods-and-status-codes", "request-response-lifecycle"],
    keywords: ["http", "https", "request", "response", "stateless"],
  },
  {
    id: "tls-and-certificates",
    title: "TLS and certificates",
    level: "beginner",
    description: "Networking: how HTTPS encrypts traffic and proves a server's identity.",
    explanation: md(
      "**TLS** (Transport Layer Security) encrypts a connection and checks who is on the other end. A **certificate** is a file that links a domain name to a public key, signed by a trusted **certificate authority (CA)**.",
      "- The client checks the certificate is signed by a CA it trusts, matches the domain, and has not expired.\n- Client and server then agree on a shared secret key and use it to encrypt everything.",
      "Typical customer errors are an expired certificate, a name mismatch, or an internal CA the client does not trust.",
    ),
    analogy: "A certificate is a government-issued ID for a website, and TLS is the locked tunnel you talk through after checking it.",
    examples: [
      {
        title: "Inspect a server's certificate",
        language: "bash",
        code: `openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null | openssl x509 -noout -subject -issuer -dates`,
        explanation: "Shows who the certificate was issued to, who issued it and when it expires.",
      },
    ],
    howItWorks: md(
      "In the handshake the server sends its certificate. The client verifies it and both sides use public-key cryptography to agree on a fresh session key. After that, fast symmetric encryption protects the data.",
    ),
    whyItExists: "Without it, anyone on the path could read or alter traffic or pretend to be the server.",
    whenToUse: "Use it for all traffic that leaves a single trusted machine, including between internal services when practical.",
    whenNotToUse: "Never turn it off to fix a certificate error; fix the certificate or trust the right CA.",
    commonMistakes: [
      "Using verify=False or curl -k in real code.",
      "Letting a certificate expire without a renewal reminder.",
      "Forgetting to add an internal CA to the client's trust store.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run the example on two sites and compare their expiry dates." },
      { difficulty: "Medium", prompt: "Write a Python script that connects with ssl and reports the days left until a given host's certificate expires." },
    ],
    interviewQuestions: [
      { question: "What does a certificate prove?", answer: "That the public key belongs to the named domain, vouched for by a certificate authority the client trusts." },
      { question: "A client says certificate verify failed for an internal service. What do you check?", answer: "Whether the cert is expired, whether the hostname matches, and whether the client trusts the internal CA that signed it." },
    ],
    relatedTopics: ["http-and-https", "proxies-and-reverse-proxies"],
    keywords: ["tls", "ssl", "certificate", "certificate authority"],
  },
  {
    id: "request-response-lifecycle",
    title: "Request/response lifecycle",
    level: "beginner",
    description: "Networking: every step a single web request goes through, and where time is spent.",
    explanation: md(
      "When a client calls an API, these steps happen in order:",
      "- **DNS lookup**: find the IP.\n- **TCP connect**: open the connection.\n- **TLS handshake**: secure it.\n- **Send request**, then the server **processes** it (code, database).\n- **Receive response**, then the connection is closed or reused.",
      "Each step can be slow or fail, and the error you see tells you which step. Knowing the order lets you place the blame quickly.",
    ),
    analogy: "Ordering by phone: look up the number, dial, confirm who you are, give the order, wait while they cook, receive the food.",
    examples: [
      {
        title: "Time each stage with curl",
        language: "bash",
        code: `curl -s -o /dev/null https://example.com -w "dns %{time_namelookup}\\nconnect %{time_connect}\\ntls %{time_appconnect}\\nfirst byte %{time_starttransfer}\\ntotal %{time_total}\\n"`,
        explanation: "Prints cumulative seconds at each stage so you can see which one is slow.",
      },
    ],
    howItWorks: md(
      "Timings are cumulative. A big gap before connect points at DNS or the network, before TLS points at the handshake, and between TLS and first byte points at server processing.",
    ),
    whyItExists: "Seeing the stages turns a vague \"it is slow\" into a specific place to look.",
    whenToUse: "Use it when diagnosing slow or failing calls to a customer's API.",
    whenNotToUse: "Skip stage-by-stage analysis when the response already contains a clear application error message.",
    commonMistakes: [
      "Treating all failures as one problem instead of by stage.",
      "Opening a new connection for every request instead of reusing it.",
      "Ignoring client timeouts, so a call hangs forever.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run the curl timing command on two sites and say which stage dominates." },
      { difficulty: "Medium", prompt: "Compare 20 requests with a new connection each time versus one reused requests.Session. Explain the difference." },
    ],
    interviewQuestions: [
      { question: "An API call is slow. How do you find out where?", answer: "Break the request into DNS, connect, TLS, server wait and download, for example with curl timings, and see which stage takes the time." },
      { question: "Why reuse connections?", answer: "It avoids repeating the TCP and TLS setup for every request, which saves time." },
    ],
    relatedTopics: ["how-the-internet-works", "http-and-https"],
    keywords: ["latency", "handshake", "timeout", "curl"],
  },
  {
    id: "http-methods-and-status-codes",
    title: "HTTP methods and status codes",
    level: "beginner",
    description: "Networking: the verbs a client uses and the numbers a server answers with.",
    explanation: md(
      "A **method** says what the client wants to do:",
      "- **GET**: read data. **POST**: create or trigger something. **PUT**: replace. **PATCH**: change part. **DELETE**: remove.\n- GET, PUT and DELETE are **idempotent**: repeating them has the same effect as doing them once. POST is not.",
      "A **status code** says what happened:",
      "- **2xx** success (200 OK, 201 Created, 204 No Content)\n- **3xx** redirect\n- **4xx** client mistake (400 bad request, 401 not logged in, 403 forbidden, 404 not found, 429 too many requests)\n- **5xx** server failure (500, 502, 503, 504)",
    ),
    analogy: "Methods are what you ask the waiter to do; status codes are the waiter's reply, from \"here you go\" to \"we are out\".",
    examples: [
      {
        title: "Handle a status code",
        language: "python",
        code: `import urllib.request
import urllib.error

try:
    urllib.request.urlopen("https://example.com/missing")
except urllib.error.HTTPError as error:
    print(error.code, error.reason)`,
        explanation: "A 4xx or 5xx response raises HTTPError, and the code tells you whose fault it was.",
      },
    ],
    howItWorks: md(
      "The method and path pick the action on the server, and the server picks a status code to describe the outcome. Clients should retry safely only on idempotent methods and on temporary errors like 503 or 429.",
    ),
    whyItExists: "Shared meanings let clients, caches and tools react correctly without custom rules.",
    whenToUse: "Use the correct method and code in every API you build or debug.",
    whenNotToUse: "Do not return 200 with an error inside the body; use a proper 4xx or 5xx code.",
    commonMistakes: [
      "Using GET for actions that change data.",
      "Mixing up 401 (not authenticated) and 403 (not allowed).",
      "Retrying non-idempotent POST calls blindly and creating duplicates.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "For each of 200, 201, 301, 400, 401, 404, 500, 503, write one sentence on what it means and who should fix it." },
      { difficulty: "Medium", prompt: "Write a small retry helper that retries on 429 and 503 with growing delays and never retries on other 4xx." },
    ],
    interviewQuestions: [
      { question: "What is the difference between PUT and PATCH?", answer: "PUT replaces the whole resource. PATCH changes only the fields you send." },
      { question: "What is the difference between 401 and 403?", answer: "401 means you are not authenticated. 403 means you are known but not allowed to do this." },
    ],
    relatedTopics: ["http-and-https", "headers-cookies-and-sessions"],
    keywords: ["get", "post", "idempotent", "status code"],
  },
  {
    id: "headers-cookies-and-sessions",
    title: "Headers, cookies and sessions",
    level: "beginner",
    description: "Networking: the extra data sent with requests, and how servers remember who you are.",
    explanation: md(
      "**Headers** are key-value lines sent with every request and response. They carry metadata, for example:",
      "- `Content-Type`: the format of the body, like `application/json`.\n- `Authorization`: credentials, like `Bearer <token>`.\n- `Cache-Control`: how long a response may be cached.",
      "Since HTTP is stateless, servers use a **cookie** to remember you. The server sends `Set-Cookie`, your browser stores it and sends it back on later requests. A **session** is the server-side record, found by an ID in that cookie. APIs often use a token in the Authorization header instead.",
    ),
    analogy: "A cookie is a wristband at a festival: you show it each time instead of proving who you are again.",
    examples: [
      {
        title: "Send headers with a request",
        language: "python",
        code: `import json
import urllib.request

request = urllib.request.Request(
    "https://httpbin.org/headers",
    headers={"Authorization": "Bearer demo-token", "Accept": "application/json"},
)
with urllib.request.urlopen(request) as response:
    print(json.load(response))`,
        explanation: "The test service echoes back the headers it received so you can see yours arrived.",
      },
    ],
    howItWorks: md(
      "The server sets a session ID cookie after login. The browser attaches it automatically to later requests to that site, and the server looks up who it belongs to. Flags like `HttpOnly`, `Secure` and `SameSite` limit how the cookie can be read or sent.",
    ),
    whyItExists: "Requests need to carry context, and the web needed a way to keep a login across stateless calls.",
    whenToUse: "Use cookies for browser logins and headers with tokens for API calls.",
    whenNotToUse: "Do not put secrets in URLs or in cookies without Secure and HttpOnly.",
    commonMistakes: [
      "Logging Authorization headers and leaking tokens.",
      "Forgetting the Content-Type header, so the server cannot read the body.",
      "Storing session tokens where scripts can read them.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Use browser dev tools to find the request headers and any cookies for a site you use." },
      { difficulty: "Medium", prompt: "Call a login endpoint with curl -c to save the cookie, then call a protected endpoint with curl -b." },
    ],
    interviewQuestions: [
      { question: "How does a server remember a logged-in user over stateless HTTP?", answer: "It stores a session and gives the client an ID in a cookie, or gives a token the client sends in a header on each request." },
      { question: "What do HttpOnly and Secure on a cookie do?", answer: "HttpOnly hides it from JavaScript. Secure sends it only over HTTPS." },
    ],
    relatedTopics: ["http-and-https", "http-methods-and-status-codes"],
    keywords: ["headers", "cookies", "session", "authorization"],
  },
  {
    id: "websockets-and-server-sent-events",
    title: "WebSockets and Server-Sent Events",
    level: "beginner",
    description: "Networking: two ways for a server to push live data to a client.",
    explanation: md(
      "Plain HTTP is client-asks, server-answers. For live updates you need the server to send data on its own.",
      "- **Server-Sent Events (SSE)**: one long HTTP response where the server keeps sending text events. One direction only (server to client). Reconnects automatically. Used for streaming AI responses.\n- **WebSocket**: a connection upgraded from HTTP that lets both sides send messages at any time. Used for chat and multiplayer features.",
      "Pick SSE when only the server pushes, and WebSocket when both sides talk.",
    ),
    analogy: "SSE is a radio broadcast you listen to; a WebSocket is a phone call where both can speak.",
    examples: [
      {
        title: "Read an SSE stream",
        language: "javascript",
        code: `const source = new EventSource("/events");

source.onmessage = (event) => {
  console.log("update:", event.data);
};

source.onerror = () => {
  console.log("connection lost, browser will retry");
};`,
        explanation: "EventSource opens the stream and calls onmessage for each event the server sends.",
      },
    ],
    howItWorks: md(
      "SSE keeps one response open with `Content-Type: text/event-stream` and writes lines starting with `data:`. A WebSocket starts with an HTTP request carrying an Upgrade header, then switches protocols on the same connection.",
    ),
    whyItExists: "Polling wastes requests and adds delay; pushing data on an open connection is faster and cheaper.",
    whenToUse: "Use SSE for dashboards, notifications and token streaming. Use WebSocket for chat or collaboration.",
    whenNotToUse: "Do not use either for data that changes rarely; ordinary requests are simpler.",
    commonMistakes: [
      "Choosing WebSocket when one-way SSE would do.",
      "Not handling reconnects and dropped connections.",
      "Letting a proxy or load balancer close idle connections.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List three features and say whether each fits polling, SSE or WebSocket." },
      { difficulty: "Medium", prompt: "Build a small server that sends the current time every second over SSE and show it in a page with EventSource." },
    ],
    interviewQuestions: [
      { question: "SSE or WebSocket for streaming an LLM answer to a browser?", answer: "SSE, because data flows one way from server to client and it works over plain HTTP with automatic reconnect." },
      { question: "Why do idle WebSockets sometimes drop?", answer: "Proxies and load balancers close idle connections. Sending periodic ping messages keeps them open." },
    ],
    relatedTopics: ["http-and-https", "load-balancers"],
    keywords: ["websocket", "sse", "streaming", "real time"],
  },
  {
    id: "proxies-and-reverse-proxies",
    title: "Proxies and reverse proxies",
    level: "beginner",
    description: "Networking: servers that sit in the middle of a connection and why customers use them.",
    explanation: md(
      "A **forward proxy** sits in front of clients. A company may force all outgoing traffic through one to filter or log it. Customers often need it configured in your tools.",
      "A **reverse proxy** sits in front of servers. Clients talk to it and it forwards requests to the real servers. Nginx, Envoy and cloud gateways do this.",
      "A reverse proxy commonly handles TLS, caching, compression, routing by path and rate limiting. The original client IP is passed along in a header like `X-Forwarded-For`.",
    ),
    analogy: "A forward proxy is a company mailroom that sends your letters out; a reverse proxy is a receptionist who decides which office gets each visitor.",
    examples: [
      {
        title: "A minimal Nginx reverse proxy",
        language: "bash",
        code: `server {
    listen 80;
    location /api/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $remote_addr;
    }
}`,
        explanation: "Requests to /api/ are forwarded to an app on port 8000, with the client IP kept in a header.",
      },
    ],
    howItWorks: md(
      "The client connects to the proxy. The proxy opens its own connection to the target, passes the request, and returns the response. Because it sees each request, it can add security and caching.",
    ),
    whyItExists: "It gives one entry point to secure, observe and control traffic without changing every app.",
    whenToUse: "Use a reverse proxy in front of any production service. Expect forward proxies in locked-down customer networks.",
    whenNotToUse: "Skip extra proxy layers for a simple local prototype.",
    commonMistakes: [
      "Trusting X-Forwarded-For from untrusted clients.",
      "Forgetting proxy timeouts, which cut long requests.",
      "Not setting HTTP_PROXY or HTTPS_PROXY where the customer network requires it.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Draw a diagram of client, reverse proxy and two app servers and label what the proxy does." },
      { difficulty: "Medium", prompt: "Run Nginx or Caddy locally in front of a small app and confirm the app sees the client IP in X-Forwarded-For." },
    ],
    interviewQuestions: [
      { question: "What is the difference between a forward and a reverse proxy?", answer: "A forward proxy acts for clients going out. A reverse proxy acts for servers, receiving incoming traffic and passing it on." },
      { question: "How does an app see the real client IP behind a proxy?", answer: "Through a header such as X-Forwarded-For, which should be trusted only when it comes from your own proxy." },
    ],
    relatedTopics: ["load-balancers", "tls-and-certificates"],
    keywords: ["proxy", "reverse proxy", "nginx", "gateway"],
  },
  {
    id: "load-balancers",
    title: "Load balancers",
    level: "beginner",
    description: "Networking: spreading traffic over several servers and removing unhealthy ones.",
    explanation: md(
      "A **load balancer** receives requests and spreads them across several identical servers. If one server dies, it stops sending traffic there.",
      "- **Algorithms**: round robin (take turns), least connections (pick the least busy).\n- **Health checks**: it pings each server regularly and removes failing ones.\n- **Layer 4** balancers route by IP and port. **Layer 7** balancers understand HTTP and can route by path or header.",
      "Servers behind it should be **stateless**, or use shared storage for sessions, so any server can handle any request.",
    ),
    analogy: "A restaurant host who sends each new group to a free table and skips tables that are closed.",
    examples: [
      {
        title: "Round robin in a few lines",
        language: "python",
        code: `from itertools import cycle

servers = ["10.0.0.1", "10.0.0.2", "10.0.0.3"]
healthy = {"10.0.0.1": True, "10.0.0.2": False, "10.0.0.3": True}
rotation = cycle(servers)

def pick():
    for _ in servers:
        server = next(rotation)
        if healthy[server]:
            return server
    raise RuntimeError("no healthy servers")

print([pick() for _ in range(4)])`,
        explanation: "Takes servers in turn and skips the one marked unhealthy, which is what a health check achieves.",
      },
    ],
    howItWorks: md(
      "Clients connect to one stable address owned by the balancer. For each request or connection it picks a healthy server using its algorithm and forwards the traffic. Optional sticky sessions send one user to the same server.",
    ),
    whyItExists: "One server limits capacity and is a single point of failure.",
    whenToUse: "Use one when running more than one copy of a service for scale or availability.",
    whenNotToUse: "A single small internal tool does not need one; add it when you add a second server.",
    commonMistakes: [
      "Storing sessions in one server's memory, so users are logged out when routed elsewhere.",
      "Using a health check that always says OK.",
      "Forgetting the balancer itself can be a single point of failure.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Explain what happens to users when one of three servers behind a load balancer crashes." },
      { difficulty: "Medium", prompt: "Run three copies of a small app on different ports behind Nginx upstream and confirm requests rotate between them." },
    ],
    interviewQuestions: [
      { question: "Layer 4 versus layer 7 load balancing?", answer: "Layer 4 forwards by IP and port without reading the content. Layer 7 reads HTTP and can route by path, host or header." },
      { question: "Why must servers behind a balancer be stateless?", answer: "Any request may land on any server, so per-user state kept in one server's memory would be missing elsewhere." },
    ],
    relatedTopics: ["proxies-and-reverse-proxies", "websockets-and-server-sent-events"],
    keywords: ["load balancer", "round robin", "health check", "high availability"],
  },
];
