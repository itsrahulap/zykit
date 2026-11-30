import type { Topic } from "../../types/content";

export const webFundamentalsBeginnerTopics: Topic[] = [
  {
    id: "how-the-web-works",
    title: "How the Web Works",
    level: "beginner",
    description:
      "What happens, step by step, between typing a web address and seeing the page.",
    explanation: `
You type an address, press enter, and a page appears. It feels instant,
but it's a chain of hand-offs between machines you never see.

**1. Look up.** The address is a human-friendly name, not a location a
computer can connect to. A lookup turns the name into the numeric address
of a specific machine.

**2. Request.** Your browser sends that machine a message: "please send me
the page at this address." The machine is a **server**, a computer that
listens for these requests all day.

**3. Respond.** The server sends back a response: a file on disk, or
something built on the spot from a database. Usually a document
describing the page's content and structure.

**4. Render.** Your browser reads the document, fetches any extra files it
mentions (images, styles, code), and paints everything on screen.

Look up, request, respond, render. Later topics cover each step.
  `.trim(),
    analogy:
      "Mailing a letter to a company when you only know its name. A directory looks up the street address, the letter travels there, someone writes a reply, and the reply travels back to your mailbox.",
    examples: [
      {
        title: "The trip a request takes",
        code: `1. You type: example.com
2. Browser looks up which server "example.com" points to
3. Browser sends: "GET / please"
4. Server sends back: an HTML document
5. Browser reads the document and displays it`,
        explanation:
          "The round trip in plain steps. No protocol names yet, just the shape of the conversation.",
        walkthrough: [
          { code: "You type: example.com", explanation: "You give the browser a readable name, not a machine address." },
          { code: "Browser looks up which server...", explanation: "A lookup turns the name into the server's location." },
          { code: 'Browser sends: "GET / please"', explanation: "The browser asks the server for a page, here the homepage." },
          { code: "Server sends back: an HTML document", explanation: "The server replies with the page's content and structure." },
          { code: "Browser reads the document and displays it", explanation: "The browser turns the document into the page you see." },
        ],
      },
      {
        title: "A page is rarely just one file",
        code: `index.html          <- the page structure
  ├── styles.css     <- fetched separately, for appearance
  ├── logo.png       <- fetched separately, an image
  └── app.js         <- fetched separately, for behavior`,
        explanation:
          "The first document almost always references more files. The browser fetches each one, so one page usually means several requests.",
      },
    ],
    howItWorks: `
The process rests on three systems working together:

- a naming system that maps readable addresses to machine locations
- a network that carries messages between any two connected computers
- a shared format that browser and server both use to ask for and describe a page

Your operating system and browser handle the networking. What matters
here is the sequence: look up, request, respond, render.
  `.trim(),
    diagram: `
[ You ]  --type address-->  [ Browser ]
                                 |
                          1. look up server
                                 |
                                 v
                          [ Naming lookup ]
                                 |
                          2. send request
                                 v
                            [  Server  ]
                                 |
                          3. send response
                                 v
                          [ Browser renders ]
                                 |
                                 v
                          [   Page shown   ]
  `.trim(),
    whyItExists: `
The web connects *any* browser to *any* server, run by different people
on different machines anywhere in the world. Splitting the job into steps
(naming, requesting, responding, rendering) let each piece be built and
improved on its own. That's why any browser works with any server.
  `.trim(),
    whenToUse: `
When a site is slow or broken and you need to find *where*: is the
lookup failing, the server not responding, or the page failing to render?

Every deeper web topic (HTTP, DNS, rendering, caching) is a closer look at
one step.
  `.trim(),
    whenNotToUse: `
Writing HTML or styling a button lives entirely in the "render" step, so
you don't need the whole chain. The model helps most when something
crosses between browser and server, or goes wrong.
  `.trim(),
    commonMistakes: [
      "Thinking the address you type is the server's location, not a name that gets looked up.",
      "Assuming a webpage is one file. It's usually a document plus many separately fetched files.",
      "Believing the page 'just appears'. The browser builds it step by step after the response arrives.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List the four main steps between typing an address and seeing a page." },
      { difficulty: "Medium", prompt: "Open your browser's developer tools, go to the Network panel, and reload a page. Count how many files were fetched to build it." },
      { difficulty: "Hard", prompt: "For each of the four steps (lookup, request, response, render), explain what might go wrong and how the symptom would look to a user." },
    ],
    interviewQuestions: [
      { question: "At a high level, what happens between typing a URL and seeing a page?", answer: "The browser looks up which server owns the address (DNS), opens a connection and sends a request, gets back a response with the page's content, and renders it on screen." },
      { question: "What is DNS, and what does it actually return?", answer: "DNS (Domain Name System) is the web's naming lookup. Given a domain name, it returns the IP address of a server for that domain." },
      { question: "Why is looking up the same domain often faster the second time?", answer: "Browsers, operating systems, and network resolvers cache DNS answers for a set time (the TTL). A repeat lookup comes from cache." },
      { question: "What role does a port number play in a request, and what are the default ports for HTTP and HTTPS?", answer: "One machine can run many services; the port says which handles the connection. HTTP defaults to port 80 and HTTPS to 443, so you don't type them in a URL." },
      { question: "What's the difference between HTTP and HTTPS?", answer: "HTTPS is HTTP over an encrypted connection (TLS). Same requests and responses, but anyone intercepting the traffic can't read or tamper with it." },
      { question: "What do the main HTTP status code categories mean?", answer: "2xx: success. 3xx: redirect to another location. 4xx: the client's request was invalid or unauthorized (404 Not Found). 5xx: the server failed while handling a valid request." },
      { question: "What's the difference between latency and bandwidth?", answer: "Latency is how long one piece of data takes for the round trip. Bandwidth is how much data moves per second once the connection is flowing. High bandwidth can still feel slow if latency is high." },
      { question: "How would the symptoms differ between a DNS failure, a server being down, and a rendering failure?", answer: "DNS failure: an error before any connection is tried, often 'server not found.' Server down: a connection error after the lookup succeeds. Rendering failure: a blank or broken page even though the request completed." },
    ],
    relatedTopics: ["html-basics", "browser-rendering"],
    keywords: ["web", "internet", "request", "response", "server", "browser", "how the web works"],
  },
  {
    id: "html-basics",
    title: "HTML Basics",
    level: "beginner",
    description:
      "The language that describes what's on a page and how it's structured, not how it looks.",
    explanation: `
Before a page can be styled or made interactive, something has to say
*what's on it*: a heading, a paragraph, a picture, a link. That's
**HTML** (HyperText Markup Language).

HTML doesn't handle colors, fonts, or spacing; that's CSS. It only says
what each piece of content *is* and how the pieces relate: this is the
main heading, this is a list, this text links to another page.

You write HTML with **tags**: short instructions in angle brackets, like
\`<p>\` for a paragraph. Most come in pairs, an opening and a closing tag
with content between. Together they form an **element**. Tags can carry
**attributes**, extra details such as which image file to show.

Choosing tags that match the content's *meaning* (a heading tag for a
heading, a button tag for a button) instead of generic tags is
**semantic HTML**. It lets screen readers, search engines, and other
tools understand your page, not just display it.
  `.trim(),
    analogy:
      "HTML is a document's labeled outline ('this is the title,' 'this is a bullet list,' 'this is a footnote'), written before anyone picks a font or color.",
    examples: [
      {
        title: "A minimal page",
        code: `<!DOCTYPE html>
<html>
  <head>
    <title>My Page</title>
  </head>
  <body>
    <h1>Welcome</h1>
    <p>This is a paragraph of text.</p>
  </body>
</html>`,
        explanation:
          "Every HTML page has this shape: a document type declaration, a head with metadata, and a body with the visible content.",
        walkthrough: [
          { code: "<!DOCTYPE html>", explanation: "Tells the browser to render this as modern HTML." },
          { code: "<html> ... </html>", explanation: "Wraps the whole page." },
          { code: "<head> <title>My Page</title> </head>", explanation: "Information about the page, like the browser tab title, not visible content." },
          { code: "<body> ... </body>", explanation: "Everything the user sees." },
          { code: "<h1>Welcome</h1>", explanation: "Marks this text as the page's main heading, not just large text." },
          { code: "<p>This is a paragraph of text.</p>", explanation: "A paragraph element wrapping a block of text." },
        ],
      },
      {
        title: "Attributes and semantic elements",
        code: `<img src="cat.jpg" alt="A sleeping orange cat">

<nav>
  <a href="/">Home</a>
  <a href="/about">About</a>
</nav>

<button type="submit">Send</button>`,
        explanation:
          "src and alt are attributes giving the image tag extra detail. nav and button are semantic elements: they tell the browser and assistive tools what role the content plays.",
      },
    ],
    howItWorks: `
The browser reads the tags top to bottom and builds a tree. Each element
becomes a node, nested inside the element that contains it.

The browser renders from that tree, and JavaScript can change it later.
The HTML text is only the starting blueprint.
  `.trim(),
    whyItExists: `
HTML separates *what content is* from *how it looks* and *how it
behaves*. One simple language for structure and meaning lets browsers,
search engines, screen readers, and other tools read any page the same
way, whoever built it and however it's styled.
  `.trim(),
    whenToUse: `
Every webpage needs HTML; it's never optional. Use the semantic tag
whenever one exists: a button for a clickable action, a heading tag for a
real heading, a list for a real list. Don't style a generic element to
look the part.
  `.trim(),
    whenNotToUse: `
Don't use HTML to control appearance (CSS) or behavior (JavaScript).
Tags added to force a visual effect produce confusing, hard-to-maintain
markup.
  `.trim(),
    commonMistakes: [
      "Styling a generic element to look like a button instead of using a real one, which breaks keyboard and screen-reader support.",
      "Forgetting to close tags, so the browser misreads how content is nested.",
      "Treating an image's alt attribute as optional decoration instead of a real description screen readers use.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a minimal HTML page with a title, one heading, and one paragraph." },
      { difficulty: "Medium", prompt: "Build a simple page with a navigation bar (nav), a list of three items, and an image with meaningful alt text." },
      { difficulty: "Hard", prompt: "Take a page built only from generic div elements and rewrite it with semantic tags (header, nav, main, button, footer) where they fit. Explain each change." },
    ],
    interviewQuestions: [
      { question: "What is HTML responsible for, and what is it not responsible for?", answer: "Structure and meaning of content: headings, paragraphs, links, images. Visual styling is CSS's job; interactive behavior is JavaScript's." },
      { question: "What's the difference between a tag, an element, and an attribute?", answer: "A tag is the bracketed instruction, like `<p>` or `</p>`. An element is the opening tag, content, and closing tag together. An attribute is extra information inside an opening tag, such as `src` or `href`." },
      { question: "What is semantic HTML, and why does it matter?", answer: "Tags that describe what content *is* (`<nav>` for navigation, `<button>` for a clickable action) instead of generic tags styled to look the part. Screen readers, search engines, and browsers use that meaning to present or announce the content." },
      { question: "What does the `<!DOCTYPE html>` declaration do, and what happens if it's missing?", answer: "It tells the browser to use the modern HTML standard. Without it, browsers fall back to `quirks mode`, an older, less consistent mode kept for backward compatibility, which subtly changes things like box sizing." },
      { question: "If you forget to close a `<p>` tag before opening another one, does the browser throw an error?", answer: "No. HTML parsers are deliberately forgiving and follow a defined error-recovery algorithm. Some elements, like `<p>`, close automatically when an incompatible tag appears. The page renders, maybe not with the structure you meant." },
      { question: "Why is a `<div>` with a click handler a worse choice than an actual `<button>` for a clickable action?", answer: "A `<button>` comes with keyboard support free: reachable with Tab, activated with Enter or Space, announced as a button by screen readers. A `<div>` has none of that; you'd rebuild focus, keyboard activation, and the accessible role yourself." },
      { question: "What's the difference between an element's `id` and its `class` attribute?", answer: "An `id` identifies one unique element. A `class` is reused across many elements sharing a role or style. `id` also serves in-page links (`#section`) and is usually the fastest way to look up an element." },
      { question: "What does the default `type` of a `<button>` inside a `<form>` do, and why does it surprise people?", answer: "A `<button>` with no type defaults to `type=\"submit\"`, so clicking it submits the form and reloads or navigates. To only run JavaScript, set `type=\"button\"` explicitly." },
    ],
    relatedTopics: ["how-the-web-works", "css-basics", "the-dom"],
    keywords: ["html", "tags", "elements", "attributes", "semantic html", "markup"],
  },
  {
    id: "css-basics",
    title: "CSS Basics",
    level: "beginner",
    description:
      "The language that controls how a page looks, kept separate from what the page contains.",
    explanation: `
HTML says what's on a page: a heading, a paragraph, an image. It says
nothing about the heading's color, the text size, or the space around the
image. That's **CSS** (Cascading Style Sheets).

Keeping style separate from structure means the same HTML can look
completely different with different styles, and one set of rules can be
reused across many pages instead of repeating "make this text blue."

CSS is made of **rules**. A **selector** says *which* elements a rule
applies to, and one or more **properties** with values say *what* to
change. A property might be \`color\`, \`font-size\`, or \`margin\`; the
value is the setting, like \`blue\` or \`16px\`.

Often several rules apply to the same element: a general rule for all
paragraphs, a more specific one for a single paragraph. How the browser
decides which value wins is the **cascade**, where CSS gets its name.
  `.trim(),
    analogy:
      "If HTML is a document's labeled outline, CSS is the style guide applied on top ('make all headings blue, add space between paragraphs') without changing a word.",
    examples: [
      {
        title: "A basic rule",
        code: `p {
  color: darkslategray;
  font-size: 16px;
  line-height: 1.5;
}`,
        explanation:
          "Targets every paragraph and sets its text color, font size, and line spacing.",
        walkthrough: [
          { code: "p {", explanation: "The selector: this rule applies to every <p> element." },
          { code: "color: darkslategray;", explanation: "A property (color) and a value (darkslategray)." },
          { code: "font-size: 16px;", explanation: "Sets the text size." },
          { code: "line-height: 1.5;", explanation: "Sets the vertical space between lines." },
        ],
      },
      {
        title: "The cascade in action",
        code: `p { color: black; }
.highlight { color: orange; }
#intro { color: red; }`,
        explanation:
          "A paragraph with both class=\"highlight\" and id=\"intro\" matches all three rules. Specificity and order settle it: the id selector wins, so the paragraph is red.",
      },
    ],
    howItWorks: `
The browser reads all the CSS that applies (stylesheet file, style tag,
or inline on an element) and matches each rule's selector against the
page's elements.

For each element, it gathers every matching rule and picks the final
value per property. Roughly: more specific selectors win, and when
specificity ties, the later rule wins.
  `.trim(),
    whyItExists: `
CSS keeps appearance out of content. Before it, changing a site's look
meant editing styling scattered across every page. Now one stylesheet
restyles a whole site, and the same content can look different in
different contexts, like print versus screen.
  `.trim(),
    whenToUse: `
Anything about *how* a page looks or is arranged: colors, spacing,
fonts, sizing, positioning, layout. When a look should be consistent
across elements or pages, use a shared stylesheet, not one-off inline
styles.
  `.trim(),
    whenNotToUse: `
CSS doesn't describe what content is (HTML) or add behavior in response
to user actions (JavaScript). It can handle small interactive touches like
hover effects on its own.
  `.trim(),
    commonMistakes: [
      "Wondering why a style 'isn't applying' when a more specific rule elsewhere overrides it.",
      "Overusing inline styles instead of a shared stylesheet, so one visual change is hard to apply everywhere.",
      "Forgetting that order matters when specificity is equal: the later rule wins.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a CSS rule that makes all h1 elements on a page green and centered." },
      { difficulty: "Medium", prompt: "Write three rules that all apply to the same element (by tag, class, and id) and predict which value wins for a shared property." },
      { difficulty: "Hard", prompt: "Given a small HTML page with conflicting styles, trace the cascade by hand to find the final color of a specific element." },
    ],
    interviewQuestions: [
      { question: "What problem does CSS solve that HTML alone doesn't?", answer: "HTML describes structure and content, nothing about appearance. CSS controls how content looks (color, size, spacing, layout). Keeping it separate lets you restyle content, or reuse styles across pages, without touching the markup." },
      { question: "What is 'the cascade' in CSS?", answer: "The tie-breaking rules when several CSS rules set the same property on the same element. Specificity decides first; if that ties, the later rule in the source wins." },
      { question: "How is specificity calculated, at a high level?", answer: "Strongest to weakest: inline styles, id selectors, class/attribute/pseudo-class selectors, plain tag selectors. The stronger selector wins wherever it appears in the stylesheet." },
      { question: "If two CSS rules have exactly equal specificity, which one wins?", answer: "The one later in the source, whether in a later stylesheet or later in the same one. The part of the cascade that depends only on order." },
      { question: "What does `!important` do, and why is it generally discouraged?", answer: "It makes a declaration win regardless of specificity or source order. Discouraged because once two `!important` declarations fight, normal cascade logic no longer helps; you search the whole codebase to know what wins." },
      { question: "What is the CSS box model?", answer: "Every element is a box with four layers: content, padding around it, border around the padding, margin outside the border. The rendered size is the sum of all four unless `box-sizing` changes the calculation." },
      { question: "What's the difference between `box-sizing: content-box` and `box-sizing: border-box`?", answer: "With `content-box` (the default), `width` covers only the content; padding and border add pixels on top. With `border-box`, `width` includes padding and border, so the rendered width matches the value you wrote." },
      { question: "Do all CSS properties inherit from a parent element to its children?", answer: "No. Text properties like `color` and `font-family` inherit by default, so setting them on a container affects the text inside. Box-model properties like `margin`, `padding`, and `border` don't inherit; each element needs its own." },
    ],
    relatedTopics: ["html-basics", "browser-rendering", "css-layout"],
    keywords: ["css", "styling", "selectors", "properties", "cascade", "specificity"],
  },
  {
    id: "the-dom",
    title: "The DOM",
    level: "beginner",
    description:
      "The live, in-memory version of a page that the browser builds and JavaScript can read and change.",
    explanation: `
The HTML you write is text in a file: the *starting instructions* for a
page, not the running page. When the browser loads it, it builds a
separate, live version in memory: a tree of objects, one per element,
each knowing its content, attributes, and what's nested inside it.

This tree is the **DOM** (Document Object Model). The browser draws the
page from it, and JavaScript changes it after load: adding a list item,
changing a heading's text, removing an element.

So editing the HTML file does nothing to an open page, but changing the
DOM does, because the DOM is what's rendered. Inspecting an element in
developer tools shows the live DOM, which may no longer match the HTML
first sent.
  `.trim(),
    analogy:
      "The HTML file is a printed recipe. The DOM is the dish being cooked right now: add salt or swap an ingredient mid-cook, and the printed recipe doesn't change.",
    examples: [
      {
        title: "HTML source vs. the live DOM",
        code: `<!-- original HTML file -->
<ul id="list">
  <li>Apples</li>
</ul>

// JavaScript, run after the page loads
document.getElementById("list").innerHTML += "<li>Bananas</li>";`,
        explanation:
          "The HTML file has one list item. After the script runs, the live DOM has two. The raw source still shows one; the file never changed.",
        walkthrough: [
          { code: '<ul id="list"> <li>Apples</li> </ul>', explanation: "The original HTML: one list with one item." },
          { code: 'document.getElementById("list")', explanation: "Finds the live element in the DOM tree, not in the file." },
          { code: '.innerHTML += "<li>Bananas</li>"', explanation: "Adds a list item to the live element. The screen updates immediately." },
        ],
      },
      {
        title: "Reading and changing an element",
        code: `const heading = document.querySelector("h1");
console.log(heading.textContent); // reads the current text
heading.textContent = "New Title"; // changes it live`,
        explanation:
          "querySelector finds a node in the DOM tree. JavaScript reads its current state or assigns new values, and the page updates immediately.",
      },
    ],
    howItWorks: `
As the browser parses HTML, it creates a node object per tag and
attaches it to a tree, nested the same way the tags were. Each node has
properties (tag name, attributes, text, children) and methods JavaScript
calls to read or change them.

The DOM is objects in memory, so any change (adding a node, deleting one,
changing text) shows on screen almost immediately, no reload.
  `.trim(),
    diagram: `
HTML source (text)
      |
      | browser parses it
      v
   DOM tree (live objects in memory)
      |
      |<--- JavaScript reads/writes here
      v
  Rendered page on screen
  `.trim(),
    whyItExists: `
Pages need to change *after* they load, without re-fetching and
re-parsing the whole HTML file for every small update. A tree of live,
addressable objects lets JavaScript inspect and change exactly the parts
that need it.
  `.trim(),
    whenToUse: `
Whenever JavaScript reads or changes what's on a page (showing a new
element, hiding something, updating text after fetching data). It goes
through the DOM, not HTML files.
  `.trim(),
    whenNotToUse: `
Content that never changes after load: skip DOM scripting; plain HTML
and CSS are simpler and faster. Large interfaces that change often: a
framework that manages DOM updates efficiently beats doing it by hand.
  `.trim(),
    commonMistakes: [
      "Confusing 'view page source' (the original HTML from the server) with the live DOM in the inspector. They differ after scripts run.",
      "Assuming editing the HTML file changes a page already open in a tab.",
      "Querying the DOM for the same element repeatedly in a loop instead of looking it up once.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Use document.querySelector to select an element on a page and log its text content to the console." },
      { difficulty: "Medium", prompt: "Write a script that adds a new paragraph to the page after it loads. Explain why 'view page source' wouldn't show it." },
      { difficulty: "Hard", prompt: "Explain the difference between the DOM and HTML. Describe one situation where mixing them up leads to a debugging mistake." },
    ],
    interviewQuestions: [
      { question: "What is the DOM?", answer: "The Document Object Model: a live, in-memory tree of objects for the page's current structure. The browser builds it from the HTML, renders from it, and JavaScript reads and changes it." },
      { question: "How is the DOM different from the original HTML source?", answer: "The HTML source is static text describing the starting state. The DOM is a live version built from it. JavaScript changes the DOM after load; the HTML file stays the same." },
      { question: "What's the difference between `textContent` and `innerHTML`, and why does it matter for security?", answer: "`textContent` treats what you assign as plain text and escapes markup. `innerHTML` parses the string as HTML and creates real elements. Untrusted user input through `innerHTML` can let attacker-supplied `<script>` or event-handler markup run: XSS." },
      { question: "Is the NodeList returned by `querySelectorAll` live or static? What about `getElementsByClassName`?", answer: "`querySelectorAll` returns a static snapshot: elements added later won't appear. `getElementsByClassName` (and `getElementsByTagName`) return a live HTMLCollection that updates as matching elements are added or removed." },
      { question: "What is event bubbling?", answer: "An event fires on an element, runs its handlers, then moves upward, running matching handlers on each ancestor up to the document, unless something stops it." },
      { question: "What is event delegation, and why does bubbling make it possible?", answer: "Instead of a click handler on every list item, one handler on their shared parent checks `event.target` to see which item was clicked. It works because a click on any descendant bubbles up to the parent." },
      { question: "What's the difference between `event.stopPropagation()` and `event.preventDefault()`?", answer: "`stopPropagation()` stops the event moving on to other handlers (bubbling up or capturing down) but leaves the browser's default behavior alone. `preventDefault()` cancels the default action (following a link, submitting a form) but the event still reaches other handlers." },
      { question: "A `<script>` at the top of `<head>` runs `document.querySelector(\"#footer\")` and gets `null`, even though `<div id=\"footer\">` clearly exists further down in the `<body>`. Why?", answer: "The DOM is built top to bottom as the browser parses. A script in `<head>` runs before the parser reaches `<body>`, so `#footer` doesn't exist yet." },
    ],
    prerequisites: ["html-basics"],
    relatedTopics: ["html-basics", "browser-rendering"],
    keywords: ["dom", "document object model", "javascript", "tree", "nodes"],
  },
  {
    id: "browser-rendering",
    title: "Browser Rendering",
    level: "beginner",
    description:
      "How a browser turns HTML and CSS into the pixels you see on screen.",
    explanation: `
With the HTML and CSS in hand, the browser still has to work out what
each element is, how it looks, and where it goes, then draw it. That's
**rendering**, in roughly four stages:

- **DOM:** read the HTML and build the live tree of elements.
- **Render tree:** work out which CSS rules apply to which elements. Combining the two gives a tree of only the visible elements and their styles.
- **Layout:** calculate the exact size and position of every visible element, in pixels.
- **Paint:** fill in the pixels (colors, text, images, borders) according to that layout, and the page appears.

When something changes later (new content, modified CSS, a resized
window), the browser may redo some or all of these steps.
  `.trim(),
    analogy:
      "Building a stage set. Decide which props are used (render tree), measure where each goes (layout), then stagehands place and paint everything (paint) so the audience sees the finished scene.",
    examples: [
      {
        title: "The stages, named",
        code: `HTML  ──┐
        ├──> Render Tree ──> Layout ──> Paint ──> Pixels on screen
CSS   ──┘`,
        explanation:
          "HTML and CSS combine into a render tree of visible elements and their styles. Then the browser computes sizes and positions (layout) and fills in the pixels (paint).",
        walkthrough: [
          { code: "HTML + CSS", explanation: "The two inputs: structure and content, plus appearance." },
          { code: "Render Tree", explanation: "Only the visible elements, each with its applied styles." },
          { code: "Layout", explanation: "The exact size and position, in pixels, of every visible element." },
          { code: "Paint", explanation: "Colors, text, images, and borders drawn according to the layout." },
          { code: "Pixels on screen", explanation: "The final result the user sees." },
        ],
      },
      {
        title: "A change that triggers re-rendering",
        code: `// This changes an element's width — the browser
// must recalculate layout for anything nearby,
// then repaint the affected area.
box.style.width = "400px";`,
        explanation:
          "Some changes cost more than others. Changing size or position (width) makes the browser redo layout. A purely visual change (color) can skip straight to repainting.",
      },
    ],
    howItWorks: `
The browser doesn't wait for the whole HTML file. It parses HTML as it
streams in and builds the DOM bit by bit. CSS is parsed the same way, and
once enough of both has arrived, the render tree and layout start.

Elements hidden with \`display: none\` are left out of the render tree
entirely; they never need layout or paint.
  `.trim(),
    diagram: `
Parse HTML  --> DOM tree      \\
                                >--> Render Tree --> Layout --> Paint
Parse CSS   --> Style rules   /
  `.trim(),
    whyItExists: `
Separate stages let the browser redo only what a change affects. If only
colors change, it doesn't recompute every element's size and position. If
one element's size changes, it doesn't repaint the whole screen. That
keeps pages responsive while content keeps updating.
  `.trim(),
    whenToUse: `
Once you care *why* a page feels slow or janky, especially when
animating or updating it often. Knowing which changes are cheap (paint
only) and which are expensive (they trigger layout) shapes how you write
CSS and JavaScript.
  `.trim(),
    whenNotToUse: `
A mostly static page of HTML and CSS: the browser handles the pipeline
for you. This model mainly pays off during performance work.
  `.trim(),
    commonMistakes: [
      "Assuming every CSS change is equally cheap. Changes to size or position force a costlier layout recalculation.",
      "Thinking the whole page re-renders from scratch on every small update. The browser recomputes only what changed.",
      "Forgetting that display: none elements are skipped entirely during rendering, unlike elements made invisible other ways.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List the four main stages of the rendering pipeline in order." },
      { difficulty: "Medium", prompt: "Explain why changing an element's color is usually cheaper for the browser than changing its width." },
      { difficulty: "Hard", prompt: "In your browser's developer tools performance panel, record a page interaction and find a 'layout' or 'paint' step in the timeline." },
    ],
    interviewQuestions: [
      { question: "What are the main stages of browser rendering?", answer: "Parse HTML and CSS into a render tree of visible elements and their matched styles. Compute layout: the exact size and position of each. Then paint the pixels: colors, text, images, borders." },
      { question: "What is the render tree?", answer: "The DOM combined with the CSS rules matching each node, containing only elements that will be drawn. Elements set to `display: none` get no node in it." },
      { question: "What's the difference between 'layout' (also called reflow) and 'paint' (also called repaint)?", answer: "Layout calculates the exact size and position, in pixels, of every visible element. Paint comes after and fills in the pixels (colors, text, borders, images) using that geometry. A change can trigger both, only paint, or neither." },
      { question: "What is compositing, and how does it let some changes skip both layout and paint?", answer: "The browser can put some elements on separate layers the GPU can move, scale, or fade on their own. If a change only affects one layer (sliding it, changing its transparency), the browser recombines the layers on the GPU with no layout or repaint." },
      { question: "Why are `transform` and `opacity` recommended for animations over animating `top`/`left` or `width`/`height`?", answer: "`transform` and `opacity` can usually be handled entirely by compositing, skipping layout and paint. Animating `top`/`left` or `width`/`height` changes geometry, so layout (and usually paint) reruns every frame: far more expensive and likely to drop frames." },
      { question: "What's the difference between `display: none` and `visibility: hidden`, in terms of rendering?", answer: "`display: none` removes the element from the render tree: no box, no space, no layout or paint. `visibility: hidden` keeps it in the render tree and layout reserves its space; it isn't painted, so neighbors don't shift into the gap." },
      { question: "What is the Critical Rendering Path, and why does it matter for perceived load speed?", answer: "The steps that must finish before any pixels appear: parse HTML into a DOM, parse CSS into matched styles, build the render tree, layout, paint. Anything delaying an early step (a slow stylesheet, a blocking script) delays everything after, so the user stares at a blank screen longer." },
      { question: "What is 'layout thrashing,' and how does it happen?", answer: "Code forcing the browser to recalculate layout synchronously, again and again, in a loop. Usually reading a layout property (like `offsetHeight`) right after a style change, which forces pending layout to flush immediately instead of batching once per frame." },
    ],
    prerequisites: ["html-basics", "css-basics", "the-dom"],
    relatedTopics: ["the-dom", "css-basics", "web-performance-basics"],
    keywords: ["rendering", "render tree", "layout", "paint", "reflow", "rendering pipeline"],
  },
];
