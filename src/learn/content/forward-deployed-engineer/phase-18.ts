import type { Topic } from "../../types/content";

export const phase18Topics: Topic[] = [
  {
    "id": "writing-technical-design-documents",
    "title": "Writing technical design documents",
    "level": "advanced",
    "description": "Technical leadership: writing a short design doc that gets agreement before you build.",
    "explanation": "A **design document** (design doc, or RFC, \"request for comments\") is a short written proposal: what you will build, why, and what else you considered. Its job is to let other people find the flaws while changing the plan costs an hour of editing instead of a week of rework. As a forward deployed engineer you know the customer's constraints, and the doc is how that reaches their security team and whoever inherits the system.\n\nThe parts that carry the weight:\n- **Problem and context**: the pain, in numbers if you have them, and who feels it.\n- **Goals and non-goals**: non-goals are the underrated half. They stop scope creep and show reviewers what you deliberately left alone.\n- **Proposal**: the design at the level where a reviewer can spot a wrong assumption. One diagram, the data flow, the interfaces, the failure behaviour.\n- **Alternatives considered**: at least two real ones, including \"do nothing\", with the reason each lost. Without them the doc reads as a decision already made.\n- **Risks, open questions, rollout and rollback**: what could go wrong, what you do not know yet, how you ship in stages and how you undo it.\n\nWrite for a reader who is smart, busy and not in your head. Lead with a short summary and the decision you need. Length should follow risk: a one-pager for a small change, a few pages for a new system holding customer data. Mark its status (draft, in review, accepted, superseded) so nobody builds from a stale one.\n\n**What actually goes wrong in production**\n- **Nobody reads it.** A twelve-page doc gets approved by silence. Fix: shorter, a summary up top, and ask named reviewers for specific questions (\"security: is the token scope acceptable?\").\n- **It was written after the code.** Reviewers sense the work is done and only nitpick. Fix: share when the design is clear in your head but still cheap to change, even rough.\n- **The doc and the system drift.** Six months later the doc describes a design that no longer exists and misleads the next engineer. Fix: add a status line, link the later decisions, and mark superseded docs instead of deleting them.",
    "analogy": "It is the blueprint you show the family before the builders arrive: moving a wall on paper is free, moving it after the concrete is poured is not.",
    "examples": [
      {
        "title": "A design-doc linter that checks the sections reviewers need",
        "code": "const REQUIRED = [\"Problem\", \"Goals\", \"Non-goals\", \"Proposal\", \"Alternatives\", \"Risks\", \"Rollout\"];\n\nfunction lintDesignDoc(text) {\n  const sections = {};\n  let current = null;\n  for (const line of text.split(\"\\n\")) {\n    const heading = line.match(/^## (.+)/);\n    if (heading) {\n      current = heading[1].trim();\n      sections[current] = [];\n    } else if (current && line.trim()) {\n      sections[current].push(line.trim());\n    }\n  }\n  const problems = REQUIRED.filter((name) => !(sections[name] || []).length).map((name) => \"missing or empty: \" + name);\n  const options = (sections[\"Alternatives\"] || []).filter((line) => line.startsWith(\"- \"));\n  if (options.length === 1) problems.push(\"only 1 alternative, list at least 2\");\n  return problems;\n}\n\nconst draft = [\"## Problem\", \"Agents wait 4 minutes for order lookups\", \"## Goals\", \"- p95 lookup under 5 s\", \"## Proposal\", \"Read replica plus a search API\", \"## Alternatives\", \"- Direct database access: rejected, security\", \"## Risks\", \"- Stale data\"].join(\"\\n\");\nconsole.log(lintDesignDoc(draft));",
        "explanation": "This runs as-is with Node. The sample draft is deliberately incomplete, so the linter prints the missing Non-goals and Rollout sections and the thin Alternatives list. It checks structure only, not quality.",
        "walkthrough": [
          {
            "code": "const REQUIRED = [\"Problem\", \"Goals\", \"Non-goals\", \"Proposal\", \"Alternatives\", \"Risks\", \"Rollout\"];",
            "explanation": "The sections the team agreed every design doc needs. Changing the standard means changing one line."
          },
          {
            "code": "const heading = line.match(/^## (.+)/);",
            "explanation": "Each level-two heading starts a new section; the regex captures its name."
          },
          {
            "code": "sections[current].push(line.trim());",
            "explanation": "Non-empty lines are collected under the current heading, so we can tell an empty section from a filled one."
          },
          {
            "code": "REQUIRED.filter((name) => !(sections[name] || []).length)",
            "explanation": "A section that is absent or has no content counts as missing. The \"|| []\" avoids a crash when the heading never appeared."
          },
          {
            "code": "if (options.length === 1) problems.push(...)",
            "explanation": "A single alternative usually means the decision was made first. Flagging it nudges the author to add a second option or \"do nothing\"."
          }
        ]
      },
      {
        "title": "Template with a rollout and rollback section (failure handling built in)",
        "language": "markdown",
        "code": "# Design: order lookup API for support agents\nStatus: in review | Owner: you | Decision needed by: Fri\n\n## Summary\nCache orders in a read replica and expose search, so lookups drop from minutes to seconds.\n\n## Non-goals\nReplacing the order system; editing orders.\n\n## Alternatives\n- Do nothing: agents keep waiting.\n- Direct DB access: rejected, security.\n- Nightly export: rejected, data too stale.\n\n## Risks\n| Risk | Likelihood | Mitigation |\n| Replica lag shows old status | Medium | Show \"as of\" time |\n\n## Rollout and rollback\nPilot with one team. Roll back by flag if p95 > 5 s or error rate > 2% for 15 min.",
        "explanation": "A template, not runnable code. The failure-handling parts are the risks table with a named mitigation, and a rollback trigger written as numbers so nobody argues in the middle of an incident. The Decision needed by line tells reviewers what you want from them and when."
      }
    ],
    "howItWorks": "Draft a rough version early, share it with the people affected plus one sceptical reviewer, and collect comments in the doc rather than in side chats. When the decision is made, set the status to accepted, link the ticket and any ADR, and keep it in the repository or a wiki next to the work. If the plan changes, add a dated note or write a new doc that supersedes it.",
    "whyItExists": "Writing forces unclear thinking into the open, and a written proposal can be reviewed asynchronously by people in other time zones and companies. It also records why the system looks the way it does for the customer's team after you leave.",
    "whenToUse": "Use one for work that takes more than a few days, touches several teams, handles sensitive data, or is hard to reverse (new integration, data model change, new service). Scale the length to the risk.",
    "whenNotToUse": "Skip it for small, easily reversed changes; a clear ticket or PR description is enough, and a doc there is ceremony.",
    "commonMistakes": [
      "Writing a long doc nobody reads instead of a short one reviewers answer specific questions on.",
      "Listing only one option, or strawman alternatives, so the doc looks like a decision announcement.",
      "Leaving out non-goals, which invites scope creep and mismatched expectations.",
      "Describing the solution but not how it fails, rolls out or rolls back.",
      "Sharing it only after the code is written, so feedback arrives when changing course is expensive."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take a design doc you have read (or the template above) and label each section with the reviewer question it answers. Which section would you delete first for a tiny change, and why?"
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the linter to also fail when a Risks bullet has no mitigation (no colon or dash after the risk) and when the doc lacks a Status line. Run it against one good and one bad doc."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a two-page design doc for a mini-project: a webhook receiver that forwards customer events into your CRM. Include two real alternatives, a diagram of the data flow, and a rollback trigger with numbers."
      },
      {
        "difficulty": "Hard",
        "prompt": "Give your doc to a colleague and ask them to break it: find the unstated assumption, the missing failure case, the question you cannot answer. Record each finding and how the doc changed. Count how many came from the Risks section versus elsewhere."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page team guide titled \"How we write design docs\": when one is required, the template, who must review, how long reviews take, where docs are stored, and how superseded docs are marked."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What belongs in a design doc and what can you leave out?",
        "answer": "Problem, goals and non-goals, the proposal, real alternatives, risks, and rollout and rollback. Leave out implementation detail a reviewer cannot act on, such as every function name. The test is whether the section helps someone judge or challenge the design."
      },
      {
        "question": "Why include non-goals?",
        "answer": "They set the edge of the project in writing, so reviewers do not ask for features you never planned and stakeholders do not assume them. They also show you thought about the neighbouring problems and chose to leave them out."
      },
      {
        "question": "Your design doc got no comments after a week. What do you do?",
        "answer": "Silence is not approval. I would check the doc is short and starts with the decision I need, then ask two or three named people a specific question each, for example the security lead about token scope. If it is still quiet I offer a 20-minute walkthrough; a reviewer who sees it live often finds what a reading did not."
      },
      {
        "question": "When would you not write a design doc?",
        "answer": "For small, reversible changes, or when a spike answers the question faster than prose. A doc has a cost in author and reviewer time, so I spend it where being wrong is expensive: new systems, sensitive data, cross-team contracts, hard-to-undo migrations."
      },
      {
        "question": "A customer's architect rejects your proposal in review. How do you respond?",
        "answer": "I ask which constraint or risk drives the objection, since it is often something I did not know about, and write it into the doc. If their alternative is better I say so and update it. If I still disagree I lay out the trade-off in the Alternatives section and escalate the decision, with a date, to whoever owns it rather than arguing in comments."
      },
      {
        "question": "How do you keep design docs from rotting?",
        "answer": "A status field and dates on every doc, a link to the code or ADR that implemented it, and a rule that a changed design either updates the doc or supersedes it with a new one."
      }
    ],
    "relatedTopics": [
      "architecture-reviews",
      "technical-decision-making",
      "communicating-trade-offs",
      "risk-assessment"
    ],
    "keywords": [
      "design doc",
      "RFC",
      "non-goals",
      "alternatives considered",
      "rollback plan",
      "ADR"
    ]
  },
  {
    "id": "architecture-reviews",
    "title": "Architecture reviews",
    "level": "advanced",
    "description": "Technical leadership: running or joining a review of a system design to find problems early and agree on next steps.",
    "explanation": "An **architecture review** is a structured discussion, in a meeting or asynchronously, where people other than the author examine a design for gaps before it is built or before it goes live. Its output is a decision (approve, approve with changes, rework) plus a list of owned follow-ups. You will both present designs to a customer's architects and review designs you must integrate with.\n\nA useful review asks the same families of questions every time, so nothing depends on who happens to be in the room:\n- **Failure modes**: what happens when each dependency is slow, down or returns garbage? What retries, and does anything retry forever?\n- **Data**: where does sensitive data go, who can read it, how long is it kept, what is the source of truth?\n- **Scale and cost**: what is the expected load, what breaks first at ten times that, what does it cost per unit?\n- **Security**: authentication, authorisation, secrets, least privilege, audit trail.\n- **Operations**: how is it deployed, monitored, rolled back, and who is paged at 3 a.m.? Can the customer's team run it without you?\n- **Change and reversibility**: which decisions are one-way doors?\n\nRoles keep the meeting short. The **author** presents briefly from a doc reviewers read beforehand. A **facilitator** keeps to the agenda and parks tangents. A **scribe** writes findings and owners live. Findings carry a severity: **blocker** (do not proceed until fixed), **major** (fix before launch), **minor** (take or leave). Review against stated goals, not taste: \"this loses events if the consumer is down\" is a finding, \"I would use Kafka\" is not.\n\n**What actually goes wrong in production**\n- **Review as theatre.** Everyone approves a diagram in 30 minutes, then the first outage exposes the missing retry limit. Fix: pre-read, a standing checklist, and at least one reviewer assigned to argue the failure case.\n- **Findings with no owner.** Action items die in the notes. Fix: no finding is recorded without an owner and a date, and the next review starts by checking the last one.\n- **Bikeshedding and taste wars.** Forty minutes on naming, none on data retention. Fix: order the agenda by risk, and make reviewers tie each comment to a goal or risk.",
    "analogy": "It is a building inspector checking the plans and the wiring before the walls close: cheap to do early, impossible to do once the drywall is up.",
    "examples": [
      {
        "title": "Turn review findings into an outcome and block ownerless actions",
        "code": "const RANK = { blocker: 3, major: 2, minor: 1 };\n\nfunction reviewOutcome(findings) {\n  for (const finding of findings) {\n    if (!(finding.severity in RANK)) throw new Error(\"unknown severity: \" + finding.severity);\n    if (finding.severity !== \"minor\" && !finding.owner) throw new Error(\"no owner for: \" + finding.text);\n  }\n  const worst = Math.max(0, ...findings.map((finding) => RANK[finding.severity]));\n  if (worst === 3) return \"needs rework\";\n  if (worst === 2) return \"approved with changes\";\n  return \"approved\";\n}\n\nconst findings = [\n  { severity: \"major\", owner: \"asha\", text: \"Retries have no upper bound\" },\n  { severity: \"minor\", text: \"Rename queue to match convention\" },\n];\nconsole.log(reviewOutcome(findings));\nconsole.log(reviewOutcome([...findings, { severity: \"blocker\", owner: \"ravi\", text: \"PII logged in plain text\" }]));\ntry {\n  reviewOutcome([{ severity: \"major\", text: \"No dashboard\" }]);\n} catch (error) {\n  console.log(error.message);\n}",
        "explanation": "Runs with Node. The worst finding decides the outcome, which stops a review from ending \"approved\" with a blocker buried in the notes. The last call shows the discipline: a major finding without an owner is rejected instead of silently recorded.",
        "walkthrough": [
          {
            "code": "const RANK = { blocker: 3, major: 2, minor: 1 };",
            "explanation": "A small, fixed severity scale. Agreeing the words in advance avoids arguments about what \"important\" means."
          },
          {
            "code": "if (!(finding.severity in RANK)) throw new Error(...)",
            "explanation": "Validate at the edge: a typo like \"mjor\" would otherwise turn into NaN and a wrong outcome."
          },
          {
            "code": "if (finding.severity !== \"minor\" && !finding.owner) throw ...",
            "explanation": "Anything that must change needs a named person. Minor taste points are allowed to float."
          },
          {
            "code": "const worst = Math.max(0, ...findings.map(...))",
            "explanation": "The most severe finding sets the outcome; the 0 keeps an empty list from returning -Infinity."
          },
          {
            "code": "if (worst === 3) return \"needs rework\";",
            "explanation": "Blocker means stop; major means proceed with tracked changes; otherwise approve."
          }
        ]
      },
      {
        "title": "Worked review dialogue: catching a retry storm",
        "language": "text",
        "code": "Author: Orders sync worker calls the customer ERP, retries on any error.\nReviewer (ops): What if the ERP is down for an hour?\nAuthor: It keeps retrying every second.\nReviewer (ops): 50 workers x 3600 s = 180k calls into a recovering system.\nReviewer (sec): And each retry logs the request body, which has account numbers.\nFacilitator: Findings?\nScribe:\n  blocker  Log redaction for account numbers      owner: asha   due: Tue\n  major    Exponential backoff + jitter, max 6    owner: ravi   due: Fri\n  major    Alert when queue age > 15 min          owner: ravi   due: Fri\n  minor    Rename queue to match convention       owner: -\nOutcome: needs rework on the blocker; re-check Tuesday, then approved with changes.",
        "explanation": "A worked example, not runnable. Notice the reviewers asked questions about behaviour instead of proposing a different design, the severity is explicit, every non-minor item has an owner and date, and the outcome follows from the worst finding."
      }
    ],
    "howItWorks": "Share the design doc a few days ahead and name the reviewers and the questions you most want answered. In the session the author summarises in ten minutes, reviewers walk the checklist (failure, data, scale, security, operations, reversibility), and the scribe records findings with severity and owner. End by stating the outcome aloud, then send the notes the same day.",
    "whyItExists": "Authors are too close to their own design to see the missing failure case, and a second pair of eyes is far cheaper before launch. Reviews also spread knowledge and give customers' security teams a defined place to say yes or no.",
    "whenToUse": "Use one for new systems, major changes, integrations touching sensitive data, anything that changes who is paged, and before handing a solution over to a customer team. Run a lighter, asynchronous version for medium changes.",
    "whenNotToUse": "Do not convene a meeting for small, reversible changes; a PR review covers them.",
    "commonMistakes": [
      "Reviewing without a pre-read, so the meeting is spent explaining and nobody has real questions.",
      "Critiquing the author instead of the design, which makes people hide risks next time.",
      "Arguing preferences (tooling, naming) while skipping data, security and failure behaviour.",
      "Recording findings without severity, owner or date, so nothing gets fixed.",
      "Treating approval as permanent when the design later changes materially."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the review flow (pre-read, summary, questions, findings, outcome, follow-up). Then classify these as blocker, major or minor: plaintext passwords in logs; no dashboard; inconsistent naming."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend reviewOutcome to return an action list sorted by severity and due date, and to throw if a due date is missing. Test with three findings."
      },
      {
        "difficulty": "Medium",
        "prompt": "Pick a mini-project, such as a service that syncs invoices to a customer's ERP. Write a one-page architecture review checklist for it covering failure, data, scale, security and operations, and use it to review your own design."
      },
      {
        "difficulty": "Hard",
        "prompt": "Run a mock review with a friend playing a hostile reviewer. Plant a flaw in your design (unbounded retry, shared credentials, no rollback) and see whether the checklist catches it. Record which questions found it and which did not."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page review process for your team: who is invited, the pre-read deadline, the checklist, severity definitions, the outcome vocabulary, where notes go and how follow-ups are tracked."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the purpose of an architecture review?",
        "answer": "To find problems while they are cheap to fix and to make a recorded decision with owners for follow-up. It tests the design against goals and constraints; it is not a verdict on the author."
      },
      {
        "question": "How do you keep a review focused?",
        "answer": "Pre-read so the meeting is questions only, an agenda ordered by risk, a facilitator who parks tangents, and a rule that each comment ties to a goal, risk or constraint. Taste preferences get a note, not airtime."
      },
      {
        "question": "You are reviewing a design and you think the whole approach is wrong. What do you do?",
        "answer": "I first make sure I understand the constraints that led there, by asking questions. If the approach still fails a stated goal, I point to the concrete failure (data loss, cost at scale, a security gap), not my preferred stack. Then I propose an alternative as an option the author can weigh, and escalate only if the risk is a blocker."
      },
      {
        "question": "A customer's security team blocks your design in review two days before go-live. How do you handle it?",
        "answer": "I get the exact requirement in writing, separate what is truly mandatory from preference, and estimate the cost of each fix. Then I give the customer sponsor options with dates, such as launching with reduced scope or a short delay, instead of quietly absorbing the risk. The decision belongs to them with the facts in front of them."
      },
      {
        "question": "How do you make sure review findings actually get fixed?",
        "answer": "Every finding has a severity, an owner and a date, recorded in the same tracker as normal work. Blockers gate the launch checklist, and the next review opens by reviewing the last review's items. If something is deferred, that is a recorded decision, not a drift."
      },
      {
        "question": "What do you do when nobody on the team is qualified to review a part of the design?",
        "answer": "I bring in someone who is, for example a security engineer or the customer's DBA, for that part only, and say so in the doc rather than pretending the review covered it. An honest gap noted in the outcome beats an approval that implies coverage that did not happen."
      }
    ],
    "relatedTopics": [
      "writing-technical-design-documents",
      "risk-assessment",
      "technical-decision-making",
      "code-reviews"
    ],
    "keywords": [
      "architecture review",
      "failure modes",
      "design review",
      "findings",
      "severity",
      "pre-read"
    ]
  },
  {
    "id": "code-reviews",
    "title": "Code reviews",
    "level": "advanced",
    "description": "Technical leadership: reviewing code for correctness and clarity, and giving feedback people can act on.",
    "explanation": "A **code review** is a teammate reading your change before it merges. The goals, in order: catch defects, spread knowledge of the codebase, keep it consistent and maintainable. The unit of review is a **pull request** (PR): a proposed change with a description. You will also review code you did not write, such as a customer's integration.\n\nReview in layers, most important first:\n1. **Intent**: read the description. Does the change solve the stated problem? Is anything missing?\n2. **Correctness**: edge cases, error paths, concurrency, input validation, what happens on retry or duplicate delivery.\n3. **Security and data**: secrets, injection, authorisation, logging of sensitive data.\n4. **Tests**: do they fail without the change, and do they check behaviour rather than implementation?\n5. **Design and readability**: naming, size, fit with existing patterns.\n6. **Style**: leave this to a linter and formatter so humans do not spend attention on it.\n\nHow you word comments decides whether the review works. Use **conventional comment labels** (a common convention, adapt it to your team): `issue:` something that must change, `suggestion:` an optional improvement, `question:` you need to understand, `nitpick:` trivial taste, `praise:` something done well. Mark non-blocking items so the author knows what gates merge. Phrase as a request or question (\"Could you check what happens when the body is empty?\") and explain why, not just what. Keep PRs small, a few hundred lines at most; reviewers skim large diffs and miss defects. As author, self-review first, write a description with context and how you tested, and respond to every comment.\n\n**What actually goes wrong in production**\n- **Rubber-stamping.** A 1,200-line PR gets \"LGTM\" in five minutes, and a missing idempotency check ships. Fix: small PRs, a reviewer checklist, and a team norm that approving means you read it.\n- **Review as bottleneck.** PRs wait three days, authors stack branches and merges become risky. Fix: a response-time target (for example first look within one working day) and rotating owners.\n- **Harsh or vague feedback.** \"This is wrong\" causes defensiveness or silent resentment. Fix: labelled, specific, polite comments that name the scenario that breaks.",
    "analogy": "It is an editor reading your draft before it is printed: they catch the mistake you can no longer see, and they should also tell you what works.",
    "examples": [
      {
        "title": "Summarise labelled review comments and decide whether a PR can merge",
        "code": "function reviewStatus(comments) {\n  const counts = {};\n  const blocking = [];\n  for (const comment of comments) {\n    const match = comment.match(/^(\\w+)(?: \\((non-blocking|blocking)\\))?: (.+)/);\n    if (!match) {\n      counts.unlabeled = (counts.unlabeled || 0) + 1;\n      continue;\n    }\n    const [, label, flag, text] = match;\n    counts[label] = (counts[label] || 0) + 1;\n    const blocks = flag ? flag === \"blocking\" : label === \"issue\";\n    if (blocks) blocking.push(text);\n  }\n  return { counts, canMerge: blocking.length === 0, blocking };\n}\n\nconsole.log(reviewStatus([\n  \"praise: nice use of a timeout here\",\n  \"nitpick (non-blocking): rename tmp\",\n  \"issue: Could you check the empty-body case? It throws today\",\n  \"looks odd\",\n]));",
        "explanation": "Runs with Node. By the common convention an issue blocks unless marked non-blocking; other labels do not. The unlabeled comment is counted separately because it is ambiguous: the author cannot tell whether to act.",
        "walkthrough": [
          {
            "code": "const match = comment.match(/^(\\w+)(?: \\((non-blocking|blocking)\\))?: (.+)/);",
            "explanation": "Captures the label, an optional (blocking) or (non-blocking) flag, and the text after the colon."
          },
          {
            "code": "if (!match) { counts.unlabeled = ...; continue; }",
            "explanation": "A comment with no label is counted, not dropped. It signals the reviewer should clarify their intent."
          },
          {
            "code": "counts[label] = (counts[label] || 0) + 1;",
            "explanation": "A tally by label gives a quick feel for the review: all nitpicks and one praise is a very different PR from five issues."
          },
          {
            "code": "const blocks = flag ? flag === \"blocking\" : label === \"issue\";",
            "explanation": "An explicit flag wins; otherwise only issue blocks by default."
          },
          {
            "code": "return { counts, canMerge: blocking.length === 0, blocking };",
            "explanation": "The merge decision is derived from the blocking list, so it cannot disagree with the comments."
          }
        ]
      },
      {
        "title": "A worked review of a risky webhook handler",
        "language": "text",
        "code": "async function onPaymentWebhook(request) {\n  const event = JSON.parse(request.body);\n  await db.insert(\"payments\", { id: event.id, amount: event.amount });\n  await sendReceipt(event.customerEmail);\n  return { status: 200 };\n}\n\nissue: Could you check duplicate delivery? Providers commonly retry webhooks, so\n  this would insert twice and email twice. A unique key on id with\n  \"insert ... on conflict do nothing\" would make it safe to repeat.\nissue: Could you verify the signature before parsing? As far as I can tell\n  anyone who finds the URL can post fake payments.\nquestion: If sendReceipt fails after the insert, the provider retries and we skip\n  the email. Is that acceptable?\nsuggestion (non-blocking): return 400 on invalid JSON instead of a 500.\npraise: Good that the handler is this small.",
        "explanation": "Illustrative text, not meant to run (db and sendReceipt are placeholders; the review comments follow the code). Each comment names the failing scenario, says why it matters and offers a fix, uses a label, and is phrased as a request. Two issues block merge; the suggestion does not."
      }
    ],
    "howItWorks": "The author opens a small PR with a description (what, why, how tested) and runs checks (linter, tests, type check) first. The reviewer reads the description, then the tests, then the code, in layers from correctness to style. Comments are labelled and phrased constructively; the author replies or changes the code; the reviewer re-checks only what changed. The change merges after approval and green checks, and the author watches it after deploy.",
    "whyItExists": "Defects are cheapest to find before merge, and a second reader catches the assumptions the author cannot see. Reviews also spread knowledge and keep conventions consistent.",
    "whenToUse": "Use it for every change that reaches production, including scripts and configuration, and for infrastructure changes where a typo can take a system down. Apply extra scrutiny to security, data migrations and anything that touches money or customer data.",
    "whenNotToUse": "Do not use human review to enforce formatting or lint rules; automate those. For throwaway spikes and personal experiments it is overhead.",
    "commonMistakes": [
      "Approving a huge PR without reading it, because splitting it was never requested.",
      "Spending comments on style a formatter should enforce, and missing a real bug.",
      "Unlabelled or blunt comments that do not say whether they block or why.",
      "Reviewing only the diff and not the surrounding code, tests or the failure paths it touches.",
      "Authors pushing back defensively, or making silent changes without replying to comments."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain in your own words the difference between issue, suggestion, question, nitpick and praise, and decide which of them should block a merge on your team."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend reviewStatus to take a list of PR sizes in changed lines and warn when one exceeds 400. Add a check that every issue comment contains a question mark or the word \"could\" (polite phrasing), and report violations."
      },
      {
        "difficulty": "Medium",
        "prompt": "Review a real open-source PR in a language you know. Write six labelled comments, at least one praise, and ensure each failing scenario is concrete. Compare with the maintainers' review."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a 40-line change with three planted bugs (missing null check, unbounded retry, logged secret). Ask a colleague to review it. Record which bugs they caught, at what PR size, and what checklist item would have caught the others."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page code review guide for your team: PR size limit, description template, response-time target, comment labels and what blocks, what is automated, and when self-merge is allowed."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What do you look for first in a code review?",
        "answer": "Whether the change solves the stated problem, then correctness including error paths and edge cases, then security and data handling, then tests. Style comes last and mostly belongs to automation."
      },
      {
        "question": "How do you give feedback that is clear and not offensive?",
        "answer": "Label the comment, say what scenario breaks and why, and phrase it as a request or question, for example \"Could you check what happens when the list is empty?\". I also mark what is non-blocking and include praise when something is genuinely good."
      },
      {
        "question": "A PR with 1,500 changed lines lands in your queue. What do you do?",
        "answer": "I ask the author to split it, by refactor versus behaviour change or by layer, because I cannot review it reliably. If a split really is impossible I review it in passes with a call to walk through the design, and I say which parts I did not cover."
      },
      {
        "question": "You disagree with a reviewer's comment on your PR. What do you do?",
        "answer": "I ask what scenario they have in mind, since I may have missed it. If I still disagree, I explain my reasoning and the trade-off in the thread, and if we cannot converge I bring in a third person or follow the team's tie-break rule rather than going back and forth."
      },
      {
        "question": "How do you review code written by a customer's team that does not follow your standards?",
        "answer": "I separate defects (security, data loss, correctness) from preference and focus on the first, explaining the risk in the customer's terms. Style differences are noted once and left to their conventions. The aim is a safe integration and a good relationship, not rewriting their code."
      },
      {
        "question": "How would you speed up a slow review process on your team?",
        "answer": "Measure time to first review, then attack the cause: smaller PRs, a response-time target, automated linting and tests so humans review substance, and a rotating reviewer so it is not always the same person. I would not lower the bar by approving faster without reading."
      }
    ],
    "relatedTopics": [
      "architecture-reviews",
      "technical-mentoring",
      "managing-technical-debt",
      "owning-outcomes-rather-than-tasks"
    ],
    "keywords": [
      "code review",
      "pull request",
      "conventional comments",
      "idempotency",
      "small PRs",
      "feedback"
    ]
  },
  {
    "id": "technical-decision-making",
    "title": "Technical decision-making",
    "level": "advanced",
    "description": "Technical leadership: choosing between options with clear criteria and recording the decision.",
    "explanation": "A good technical decision is not the cleverest one; it is the one that fits the goals, the constraints and the team that must live with it, and that people can understand later. You often decide with incomplete information and a customer who wants an answer; a repeatable process is explainable and can be challenged.\n\nA workable process:\n1. **Frame the decision**: what exactly are we choosing, by when, and who decides? Many arguments are really about different questions.\n2. **List options**, including \"do nothing\" and a boring one. Two or three real options is usually enough.\n3. **Pick criteria** that reflect the situation (cost, time to deliver, risk, team skills, operability, lock-in) and weight them honestly.\n4. **Test the evidence**: a small spike, a benchmark on real data, or a call with a reference customer beats opinion.\n5. **Decide and record** it in an **ADR** (architecture decision record): context, options, decision, consequences, date, status.\n\nTwo ideas matter most. First, **reversibility**. A **two-way door** (cheap to undo, such as an internal library or a feature flag) should be decided fast by the people closest to it. A **one-way door** (a data model shipped to a customer, a vendor contract, a public API) deserves time, review and a written record. Second, **decision quality is not outcome quality**: a well-reasoned decision can turn out badly because of luck, and a lucky bad decision should not be repeated. Record the reasoning and the assumptions so you can learn from either. A **decision matrix** (options scored against weighted criteria) is a useful aid, but scores are opinions with numbers attached; use it to expose disagreement, not to produce an answer. Always check how sensitive the winner is to your weights.\n\n**What actually goes wrong in production**\n- **Decision by loudest voice or by fashion.** The team adopts a trendy database nobody can operate. Fix: criteria agreed before comparing options, and a spike on the real workload.\n- **Analysis paralysis on a two-way door.** Three weeks debating a logging library. Fix: time-box, decide with the person who will own it, revisit if it hurts.\n- **No record.** A year later nobody knows why the queue is on a single node, and the successor repeats the debate or reverses a decision whose reason still holds. Fix: an ADR for every one-way door, with a revisit trigger.",
    "analogy": "It is choosing a route: you compare time, tolls and traffic, check whether you can turn back, and write down why you took the highway so the next driver does not re-argue it.",
    "examples": [
      {
        "title": "A weighted decision matrix with a sensitivity check",
        "code": "const weights = { cost: 3, speed: 2, risk: 3 };\nconst options = {\n  buy: { cost: 4, speed: 5, risk: 2 },\n  build: { cost: 2, speed: 3, risk: 5 },\n};\n\nfunction ranking(w) {\n  return Object.entries(options)\n    .map(([name, scores]) => [name, Object.keys(w).reduce((sum, key) => sum + w[key] * scores[key], 0)])\n    .sort((a, b) => b[1] - a[1]);\n}\n\nconsole.log(ranking(weights));\nconst winners = new Set();\nfor (const key of Object.keys(weights)) {\n  for (const delta of [-1, 1]) {\n    const changed = { ...weights, [key]: Math.max(0, weights[key] + delta) };\n    winners.add(ranking(changed)[0][0]);\n  }\n}\nconsole.log(winners.size === 1 ? \"stable: \" + [...winners] : \"fragile, discuss weights: \" + [...winners]);",
        "explanation": "Runs with Node. On the base weights buy wins narrowly (28 to 27), and nudging a single weight by one point flips the winner, so the script prints fragile. That is the useful signal: the matrix did not decide anything, so the team should discuss the risk criterion and gather evidence instead of trusting the total.",
        "walkthrough": [
          {
            "code": "const weights = { cost: 3, speed: 2, risk: 3 };",
            "explanation": "How much each criterion matters. Agree these before scoring, or people will tune them to favour their pick."
          },
          {
            "code": "const options = { buy: {...}, build: {...} };",
            "explanation": "Each option scored 1 to 5 per criterion; higher is better, so a low risk score means risky."
          },
          {
            "code": "Object.keys(w).reduce((sum, key) => sum + w[key] * scores[key], 0)",
            "explanation": "Weighted total per option: the sum of weight times score."
          },
          {
            "code": ".sort((a, b) => b[1] - a[1]);",
            "explanation": "Highest total first, so the first entry is the winner."
          },
          {
            "code": "for (const delta of [-1, 1]) { ... winners.add(...) }",
            "explanation": "Nudge each weight up and down by one and collect every winner. More than one name means the result depends on opinion."
          }
        ]
      },
      {
        "title": "Decision record (ADR) with a revisit trigger",
        "language": "markdown",
        "code": "# ADR-014: Use a managed queue for order events\nStatus: accepted | Date: 2026-03-02 | Deciders: platform lead, customer architect\n\n## Context\nOrder events must reach the ERP within 5 minutes. Team of three, no on-call rota.\n\n## Options\n1. Managed queue (vendor-hosted)\n2. Self-hosted broker on VMs\n3. Database table polled by a worker (do nothing new)\n\n## Decision\nOption 1. Spike with real traffic showed no loss at 10x volume.\n\n## Consequences\n- Vendor lock-in on the client library; wrapped behind one interface.\n- Monthly cost grows with volume.\n\n## Revisit when\nMonthly cost exceeds the agreed budget, or we need ordering across partitions.",
        "explanation": "A template, not runnable. It captures the context and constraints the decision depended on, the options rejected, the cost accepted in Consequences, and a revisit trigger. That last part guards against the failure of a decision outliving the facts that justified it."
      }
    ],
    "howItWorks": "Frame the question and the deadline, name the decider, list options and criteria, gather evidence with a time-boxed spike, then decide. Classify the door: two-way decisions go ahead quickly; one-way decisions get a short review and an ADR. Store the record next to the code with a revisit trigger. When facts change, write a new ADR that supersedes the old one instead of editing history.",
    "whyItExists": "Without a process, decisions follow seniority, fashion or whoever argues longest, and teams relitigate them endlessly. A recorded method makes decisions faster, fairer and easy to hand over.",
    "whenToUse": "Use the full process for one-way doors: data stores, public interfaces, vendors, security model and build versus buy. Use a lighter version, a short message with options and the choice, for medium decisions that affect others.",
    "whenNotToUse": "Do not run a matrix or write an ADR for a reversible, local choice; decide and move on, and revisit if it hurts. Do not use scoring to disguise a decision already made.",
    "commonMistakes": [
      "Comparing options before agreeing the criteria, so the criteria get bent to fit a favourite.",
      "Treating matrix scores as facts and never checking how sensitive the winner is to the weights.",
      "Treating every decision as permanent, or none of them, instead of sorting one-way from two-way doors.",
      "Skipping \"do nothing\" and the boring option, so a new tool wins by default.",
      "Not recording the decision, the assumptions and a revisit trigger."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify five decisions as one-way or two-way doors (for example: choosing a JSON field name in a public API, picking a test runner, signing a three-year vendor contract). Say what would make each more reversible."
      },
      {
        "difficulty": "Medium",
        "prompt": "Add a third option to the matrix script and a \"tie\" check, and make it print which single criterion change would flip the result. Try it on a decision you actually face."
      },
      {
        "difficulty": "Medium",
        "prompt": "Pick a mini-project: choosing how to run a nightly sync (cron job, queue worker, workflow service). Define criteria, run a one-hour spike on the two leading options, and write an ADR with a revisit trigger."
      },
      {
        "difficulty": "Hard",
        "prompt": "Stress-test a past decision: list the three assumptions it depended on, change each one in turn, and see whether the decision would still hold. Record which assumption was the most fragile and how you would have detected a change earlier."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision guide for your team: when an ADR is required, who decides, how long a decision may take by door type, where records are stored and how they are superseded."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How do you make a technical decision with incomplete information?",
        "answer": "I frame the decision and its deadline, decide how reversible it is, and cheaply test the biggest unknown with a spike. If the door is two-way I decide with what I have and set a point to review; if it is one-way I invest more in evidence and review."
      },
      {
        "question": "What is an ADR and why write one?",
        "answer": "An architecture decision record is a short note with the context, options considered, the decision, its consequences, a date and a status. It saves the next engineer from re-arguing the decision or reversing it without knowing why, and it forces the reasoning to be explicit."
      },
      {
        "question": "Two senior engineers strongly disagree on an approach. What do you do?",
        "answer": "I move the argument from positions to criteria: what goals and constraints decide this? Then I look for evidence, a spike or benchmark, and ask what would change each person's mind. If it is a two-way door I let the owner decide; if one-way, I escalate to the named decider with the options written down."
      },
      {
        "question": "A customer pushes you to pick a technology you think is wrong for them. How do you respond?",
        "answer": "I ask what is driving the preference, since there is often a constraint (existing contracts, staff skills) I did not know. Then I show the trade-offs in their terms: cost, risk and who operates it. If they still choose it, I record the decision and the risks I raised, and make the choice as safe as possible rather than quietly working around it."
      },
      {
        "question": "When is a decision matrix a bad idea?",
        "answer": "When the weights are invented to justify a decision already made, or when the scores are guesses with no evidence behind them. It is a good tool for surfacing disagreement and checking sensitivity, but I would never let the total make the call."
      },
      {
        "question": "How do you know a past decision was good?",
        "answer": "I judge the quality of the process (were the options, evidence and constraints sound?) separately from the outcome, since luck plays a part. I check whether the assumptions in the ADR held, and the revisit trigger tells me when to reopen it."
      }
    ],
    "relatedTopics": [
      "writing-technical-design-documents",
      "communicating-trade-offs",
      "knowing-when-not-to-use-ai",
      "managing-technical-debt",
      "risk-assessment"
    ],
    "keywords": [
      "ADR",
      "decision matrix",
      "reversibility",
      "one-way door",
      "trade-offs",
      "sensitivity analysis"
    ]
  },
  {
    "id": "communicating-trade-offs",
    "title": "Communicating trade-offs",
    "level": "advanced",
    "description": "Technical leadership: explaining options, costs and risks so non-technical people can decide.",
    "analogy": "It is a travel agent saying \"cheaper with a layover, or direct and faster\" and telling you which one they would book for your trip.",
    "examples": [
      {
        "title": "Score options against weighted criteria",
        "language": "javascript",
        "code": "const criteria = { time: 3, risk: 2, cost: 1 };\nconst options = [\n  { name: \"Patch the CSV import\", time: 5, risk: 3, cost: 5 },\n  { name: \"Rebuild as API sync\", time: 2, risk: 4, cost: 2 },\n];\nconst score = (option) =>\n  Object.entries(criteria).reduce((sum, [key, weight]) => sum + option[key] * weight, 0);\nconst ranked = options\n  .map((option) => ({ ...option, total: score(option) }))\n  .sort((a, b) => b.total - a.total);\nfor (const option of ranked) console.log(option.name, option.total);\nconsole.log(\"Recommend:\", ranked[0].name);\nconsole.log(\"Close call:\", ranked[0].total - ranked[1].total < 3);",
        "explanation": "Scores run 1 to 5, higher is better, and weights say what this customer cares about. The point is not the number: it makes the criteria explicit and shows how close the call is. Runs as-is in Node.",
        "walkthrough": [
          {
            "code": "const criteria = { time: 3, risk: 2, cost: 1 };",
            "explanation": "Weights encode what the customer values; time matters most here. Agree these with the customer first."
          },
          {
            "code": "const options = [ ... ];",
            "explanation": "Two real options, each scored 1 to 5 per criterion (higher is better)."
          },
          {
            "code": "const score = (option) => Object.entries(criteria).reduce(...);",
            "explanation": "A weighted sum: each criterion score times its weight."
          },
          {
            "code": ".map(...).sort((a, b) => b.total - a.total);",
            "explanation": "Attach totals and order best first, without mutating the original options."
          },
          {
            "code": "console.log(\"Close call:\", ranked[0].total - ranked[1].total < 3);",
            "explanation": "A small gap means the scores are not decisive; say so and rely on the qualitative argument."
          }
        ]
      },
      {
        "title": "Failure case: lint a brief before sending it",
        "language": "javascript",
        "code": "const jargon = [\"idempotent\", \"eventual consistency\", \"p99\", \"backpressure\"];\nfunction reviewBrief(brief) {\n  const problems = [];\n  if (!brief.recommendation) problems.push(\"no recommendation\");\n  if (brief.options.length < 2 || brief.options.length > 3) problems.push(\"offer 2-3 options\");\n  for (const option of brief.options) {\n    for (const key of [\"gives\", \"costs\", \"risk\"]) {\n      if (!option[key]) problems.push(option.name + \": missing \" + key);\n    }\n    const text = Object.values(option).join(\" \").toLowerCase();\n    for (const word of jargon) if (text.includes(word)) problems.push(option.name + \": explain '\" + word + \"'\");\n  }\n  return problems;\n}\nconst brief = {\n  recommendation: \"\",\n  options: [\n    { name: \"Queue orders\", gives: \"No lost orders\", costs: \"2 weeks\", risk: \"\" },\n    { name: \"Retry inline\", gives: \"Ships Friday\", costs: \"Idempotent keys needed\", risk: \"Duplicates\" },\n  ],\n};\nconsole.log(reviewBrief(brief));",
        "explanation": "Catches the failures above before the customer sees them: no recommendation, wrong option count, missing cost or risk, unexplained jargon. The sample brief fails three checks; the output lists them. Runs as-is in Node."
      }
    ],
    "diagram": "Decision needed (owner, date)\n        |\n   Options (2-3 + baseline)\n  +-----------+-----------+\n  | gives     | costs     | risk\n  +-----------+-----------+\n        |\n  Recommendation + reason\n        |\n  Decision record (what, why, revisit when)",
    "whyItExists": "Technical choices have business consequences that the people paying for them cannot see. Without a clear trade-off conversation, decisions get made by whoever is loudest, or by default. Showing options and costs moves the decision to the people accountable for it and protects you later.",
    "whenToUse": "Use it for any choice with a real cost on both sides: build versus buy, scope cuts, a deadline against quality, a data model, a vendor. Use a short written brief for anything that spends money or is hard to reverse.",
    "whenNotToUse": "Do not write a brief for easily reversible, low-cost choices; decide, note it in the pull request and move on. Do not present fake options when only one is viable; say so and explain the constraint instead.",
    "commonMistakes": [
      "Presenting five or more options so the reader cannot compare them, instead of two or three plus a baseline.",
      "Listing options neutrally and hiding your recommendation, which leaves the least informed person to guess.",
      "Describing costs in engineering terms (\"more latency\") rather than the audience's terms (\"reports lag by a minute\").",
      "Giving single-number estimates and certainty instead of ranges with the main unknown named.",
      "Not writing down the outcome, so the same decision is reopened with the same information."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take a past technical choice and label each statement about it as fact, estimate or opinion. Then rewrite two jargon terms in plain business language."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the scoring script to accept weights from the command line, reject weights that are not positive, and print the single criterion that would flip the winner if its weight changed."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a customer wants nightly versus real-time sync from their CRM. Write a one-page brief with a baseline, two options, a recommendation and a decision deadline, and walk a colleague through it in 5 minutes."
      },
      {
        "difficulty": "Hard",
        "prompt": "Give your brief to someone non-technical and ask them to restate the decision, the cost of each option and the risk. Every wrong restatement is a defect; fix the brief and repeat until restated correctly."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision-record template for your team: it must include context, options considered, decision, owner, date, reversibility, what would make us revisit, and one filled-in example."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How do you present a technical trade-off to a non-technical stakeholder?",
        "answer": "I give two or three options plus a baseline, and for each say what it gives, costs and risks in their terms: money, time, customer impact. Then I recommend one and say why, and state the decision date. I avoid jargon or define it in one sentence."
      },
      {
        "question": "Why include a recommendation instead of staying neutral?",
        "answer": "The stakeholder asked because you know more. Neutral options leave a less informed person to guess, and that often means choosing the cheapest. A recommendation with reasons and an honest downside lets them agree, or push back on a specific point."
      },
      {
        "question": "The customer insists on the fastest option, which you think is risky. What do you do?",
        "answer": "Make the risk concrete: what fails, how likely, what it costs and how we would notice. Offer a cheaper mitigation (feature flag, limited rollout, monitoring) so speed does not require blind risk. If they still choose it, record that the risk was explained and agreed, and plan the mitigation."
      },
      {
        "question": "How do you give an estimate when you are unsure?",
        "answer": "A range with the biggest unknown named, for example \"2 to 3 weeks, depends on their SSO setup\", and a date by which the unknown will be resolved. Single numbers become promises. I narrow the range as uncertainty is removed."
      },
      {
        "question": "What goes in a decision record and why?",
        "answer": "Context, options considered, the decision, who decided and when, reversibility, and what would make us revisit it. It stops old debates repeating and explains the system to the customer team after you leave."
      },
      {
        "question": "Two senior people on the customer side disagree on the approach. How do you handle it?",
        "answer": "Separate the disagreement into facts, values and unknowns. Settle facts with a quick test, make the value difference explicit (speed versus safety), and ask the accountable owner to decide using one brief. Avoid picking a side privately; keep the record visible to both."
      }
    ],
    "relatedTopics": [
      "technical-decision-making",
      "writing-technical-design-documents",
      "risk-assessment",
      "managing-competing-priorities"
    ],
    "keywords": [
      "trade-offs",
      "decision brief",
      "options",
      "recommendation",
      "reversibility",
      "stakeholders"
    ],
    "explanation": "A **trade-off** is a choice where gaining one thing means giving up another: speed against reliability, cost against flexibility, now against later. **Communicating trade-offs** means putting that choice in front of the people who own the outcome (a customer sponsor, a product lead, a finance owner) in a form they can decide on. As a forward deployed engineer you are often the only person who understands both the technology and the customer's business, so this translation is the job, not a side task.\n\nThe mental model is a **decision brief**: the decision needed and the deadline, two or three real options, for each what it gives, what it costs and what could go wrong, then your recommendation and the one thing that would change it. Always include a cheap baseline option (do less, or do nothing) so the others are measured against something.\n\nSpeak in the audience's currency. An executive cares about money, dates, customer impact and risk; an operator cares about workload and what breaks at 2am. \"Eventual consistency\" becomes \"a new order may take up to a minute to show in the report\". Quantify with ranges and say how sure you are (\"2 to 3 weeks, the unknown is their SSO setup\").\n\nBe explicit about **reversibility**. A choice you can undo in a day (a library, a prompt) needs a quick decision; one that is expensive to undo (data model, vendor contract, public API) deserves more evidence. Then record the decision and why, in a short decision record, so nobody relitigates it in three months without new information.\n\n**What actually goes wrong in production**\n- **Hidden recommendation**: you list neutral options and the customer picks the cheapest, which you knew would fail at their volume. Fix: always recommend, give the reason, and state what you would regret.\n- **Jargon and false certainty**: you say \"low risk\" and mean \"I have not seen it fail\". It fails, and trust drops. Fix: describe the failure in business terms, with likelihood and impact, and what you will watch.\n- **Decision by silence**: the brief is sent, no one answers, and the team builds a default. Fix: state the decision owner, the date, and what happens if no decision is made.",
    "howItWorks": "A good brief follows one fixed shape so readers learn where to look: 1. **Decision and deadline** in one sentence. 2. **Context** the reader needs, max a short paragraph. 3. **Options** (2-3 plus the baseline), each with gives, costs, risk. 4. **Recommendation** and why. 5. **What would change my mind** and the next step."
  },
  {
    "id": "managing-technical-debt",
    "title": "Managing technical debt",
    "level": "advanced",
    "description": "Technical leadership: deciding which shortcuts to repay, when, and how to explain the cost.",
    "analogy": "It is like skipping maintenance on a house: fine for a season, then a leaking roof costs far more than the gutter would have.",
    "examples": [
      {
        "title": "Rank debt by payback",
        "language": "javascript",
        "code": "const debt = [\n  { item: \"Hardcoded tenant IDs\", hitsPerMonth: 12, minutesPerHit: 30, fixHours: 8, causesOutage: false },\n  { item: \"No retry on billing sync\", hitsPerMonth: 2, minutesPerHit: 120, fixHours: 6, causesOutage: true },\n  { item: \"Old logging format\", hitsPerMonth: 1, minutesPerHit: 10, fixHours: 40, causesOutage: false },\n];\nconst monthlyHours = (d) => (d.hitsPerMonth * d.minutesPerHit) / 60;\nconst paybackMonths = (d) => d.fixHours / monthlyHours(d);\nconst ranked = debt\n  .map((d) => ({ ...d, interest: monthlyHours(d), payback: paybackMonths(d) }))\n  .sort((a, b) => Number(b.causesOutage) - Number(a.causesOutage) || a.payback - b.payback);\nfor (const d of ranked) {\n  console.log(d.item, \"| interest h/mo:\", d.interest.toFixed(1), \"| payback months:\", d.payback.toFixed(1));\n}",
        "explanation": "Interest is hours lost per month; payback is fix hours divided by that. Outage-causing debt goes first, then shortest payback. The logging cleanup has a 240-month payback, so leave it. Runs as-is in Node.",
        "walkthrough": [
          {
            "code": "const debt = [ ... ];",
            "explanation": "Each item records how often it hurts, how long each hit takes, the fix effort and whether it can cause an outage."
          },
          {
            "code": "const monthlyHours = (d) => (d.hitsPerMonth * d.minutesPerHit) / 60;",
            "explanation": "The interest: hours per month lost to this debt."
          },
          {
            "code": "const paybackMonths = (d) => d.fixHours / monthlyHours(d);",
            "explanation": "How many months until fixing it pays for itself."
          },
          {
            "code": ".sort((a, b) => Number(b.causesOutage) - Number(a.causesOutage) || a.payback - b.payback);",
            "explanation": "Risk first (outage-causing items on top), then fastest payback."
          },
          {
            "code": "console.log(d.item, ...)",
            "explanation": "Print a ranked list you can show the customer to justify what is repaid now."
          }
        ]
      },
      {
        "title": "Failure case: audit shortcut markers",
        "language": "javascript",
        "code": "const source = `\nretry(call); // shortcut: fixed 3 retries, add backoff before 2027-01-15 (owner: dana)\nparse(csv); // shortcut: loads whole file, stream above 50MB\nsend(mail); // shortcut: no owner, expires 2026-01-01\n`;\nfunction auditShortcuts(text, today) {\n  return text.split(\"\\n\").filter((line) => line.includes(\"shortcut:\")).map((line) => {\n    const date = line.match(/(\\d{4}-\\d{2}-\\d{2})/);\n    const owner = line.match(/owner: (\\w+)/);\n    const issues = [];\n    if (!owner) issues.push(\"no owner\");\n    if (!date) issues.push(\"no deadline\");\n    else if (date[1] < today) issues.push(\"expired\");\n    return { line: line.trim().slice(0, 40), issues };\n  });\n}\nconsole.log(auditShortcuts(source, \"2026-12-07\"));",
        "explanation": "Scans code for `shortcut:` markers and flags those with no owner, no deadline or a passed deadline, which is how temporary hacks turn permanent. Run it in CI and the handover checklist. Runs as-is in Node."
      }
    ],
    "whyItExists": "Delivery pressure always pushes toward shortcuts, and shortcuts are often right. Debt management exists so those choices are conscious, bounded and repaid before the cost compounds. It also gives engineers a language to ask for repair time that non-engineers accept.",
    "whenToUse": "Keep a register on any system that will live beyond the engagement, and repay debt when it sits on a frequently changed path, causes incidents, or blocks a planned feature. Raise it in planning with numbers, not complaints.",
    "whenNotToUse": "Do not spend time paying debt in code that is stable, rarely touched or about to be deleted. Do not call every taste difference \"debt\" or start a rewrite for style; the alternative is leaving it and improving only what you must change.",
    "commonMistakes": [
      "Treating all debt as equal; the logging format and the missing retry on billing are not comparable.",
      "Taking a shortcut with no ticket, owner or trigger, so nobody ever sees it again.",
      "Asking for a rewrite instead of a sliced plan, which stakeholders rightly refuse.",
      "Explaining debt as engineering unhappiness rather than hours lost, incident risk or slowed delivery.",
      "Handing over without listing known shortcuts, so the customer inherits surprises.",
      "Never deleting register items, until the list is too long to be believed."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify five shortcuts from a real project as deliberate, accidental or mess. For each, say whether it needs a ticket, a refactor or a conversation."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the payback script to read a JSON file of debt items, reject entries missing any field, and group the output into Fix now, Schedule and Leave."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a debt register for a small integration you wrote. Add owner, trigger and expiry per item, then present the top three to a colleague as if they were the customer sponsor."
      },
      {
        "difficulty": "Hard",
        "prompt": "Plant three shortcut markers in a repo: one expired, one with no owner, one fine. Run the audit in CI so it fails the build on the first two. Then break it: write markers in a format your regex misses and fix the check."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page debt handover note for a customer: it must list each known shortcut, its impact, the trigger to fix it, a rough effort range, and who owns it after you leave."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is technical debt and is it always bad?",
        "answer": "It is the future cost of a shortcut taken now, with principal (work to fix) and interest (ongoing extra cost). It is not always bad: a deliberate shortcut to meet a real deadline can be the right trade, provided it is recorded, owned and repaid when the interest justifies it."
      },
      {
        "question": "How do you decide what debt to pay first?",
        "answer": "Risk first: anything that can cause outages or data loss. Then payback period, meaning fix effort divided by monthly hours lost, weighted by how often the code is changed. Debt in stable, rarely touched code is cheap to leave."
      },
      {
        "question": "A customer will not fund refactoring. What do you do?",
        "answer": "Translate debt into their terms: hours lost per month, incident risk, delayed features. Offer small slices tied to features they already want, so repair rides along with delivery. If they decline, record the risk and the decision, and make sure the handover lists it."
      },
      {
        "question": "How do you stop temporary hacks becoming permanent?",
        "answer": "Give each an owner, a trigger and a date, mark it in the code, and audit expired markers in CI or the monthly review. A shortcut without a deadline is a decision made by default."
      },
      {
        "question": "When is a rewrite justified?",
        "answer": "Rarely: when the design cannot meet a hard requirement, the cost to change is higher than a rebuild, and you can migrate in verified slices. Most of the time, strangling the old part behind tests is safer than a pause-and-rewrite that runs long."
      },
      {
        "question": "What debt do you leave behind at the end of an engagement?",
        "answer": "Some is inevitable, so the key is honesty: a list of known shortcuts, the impact of each, suggested fixes and effort ranges, and what to monitor. The customer should never find a shortcut in an incident that you knew about."
      }
    ],
    "relatedTopics": [
      "balancing-delivery-speed-and-reliability",
      "code-reviews",
      "risk-assessment",
      "managing-competing-priorities"
    ],
    "keywords": [
      "technical debt",
      "interest",
      "payback",
      "refactoring",
      "prioritization",
      "handover"
    ],
    "explanation": "**Technical debt** is the future cost of a shortcut taken now. Like financial debt it has a **principal** (the work to fix it properly) and **interest** (the extra time or risk you pay every time you work around it). Some debt is deliberate and wise: a demo for a customer on Friday justifies a hardcoded value. The danger is debt that is unrecorded, has no owner and keeps charging interest.\n\nNot everything called debt is debt. Separate **deliberate** shortcuts (\"we know, we will fix after launch\"), **accidental** ones (we only learned the better design later) and plain **mess** (carelessness). Treat them differently: deliberate debt needs a ticket and a deadline; accidental debt is normal learning, refactor as you touch it; mess needs a conversation, not a register entry.\n\nTo decide what to repay, estimate the **interest** (hours lost per month, incidents, onboarding drag) and the **principal** (hours to fix), and look at the **payback period**: principal divided by monthly interest. Debt on code you change often, or that can cause outages or data loss, is worth repaying first. Debt in code that nobody touches is cheap to leave, however ugly.\n\nIn customer work the pattern is sharper: you ship fast inside their environment and then hand over. Debt you leave becomes **their** debt, often without their knowing. So make shortcuts visible: mark them in code with an owner and a date, list them in the handover, and agree with the customer which to pay now. Repay in small steps beside feature work (boy-scout fixes, one slice per sprint) rather than a big rewrite nobody will approve.\n\n**What actually goes wrong in production**\n- **The temporary hack becomes permanent**: a fixed 3-retry loop ships, traffic grows, and a billing outage follows. Fix: every shortcut has an owner, a trigger (\"add backoff above 100 req/min\") and a date, and a scheduled check.\n- **The big rewrite**: the team pauses features for a rewrite that runs long and reintroduces old bugs. Fix: strangle it in slices behind tests, each one shippable.\n- **Invisible debt at handover**: the customer inherits undocumented shortcuts and discovers them in an incident. Fix: a handover list of known debt with impact and suggested fix.",
    "howItWorks": "A simple loop keeps debt healthy: 1. **Record** shortcuts when taken (code marker plus a ticket with impact and trigger). 2. **Measure** interest from real signals: incident notes, bug counts, time on repeated workarounds, build time. 3. **Prioritise** by risk, then payback. 4. **Repay** in small slices, usually 10 to 20 percent of capacity, agreed with the customer or product owner. 5. **Review** the register monthly and delete items that no longer matter."
  },
  {
    "id": "breaking-down-ambiguous-problems",
    "title": "Breaking down ambiguous problems",
    "level": "advanced",
    "description": "Technical leadership: turning a vague request into clear questions, small steps and a first deliverable.",
    "analogy": "It is cutting a huge cake into slices you can actually eat, starting with the one that tells you whether you like the flavor.",
    "examples": [
      {
        "title": "A breakdown that picks the first test",
        "language": "javascript",
        "code": "const request = \"Make support faster\";\nconst breakdown = {\n  outcome: { metric: \"median first reply time\", baseline: \"9h\", target: \"2h\", by: \"Q3\" },\n  known: [\"Tickets arrive by email\", \"4 agents\"],\n  assumptions: [\n    { text: \"Most delay is triage, not answering\", check: \"Time 50 tickets by stage\", risk: 3 },\n    { text: \"Help docs are up to date\", check: \"Sample 10 answers vs docs\", risk: 2 },\n  ],\n  slices: [\"Auto-label tickets\", \"Draft replies\", \"Route by topic\"],\n};\nconst riskiest = [...breakdown.assumptions].sort((a, b) => b.risk - a.risk)[0];\nconsole.log(\"Request:\", request);\nconsole.log(\"Success:\", breakdown.outcome.metric, breakdown.outcome.baseline, \"->\", breakdown.outcome.target);\nconsole.log(\"First, test:\", riskiest.text);\nconsole.log(\"By doing:\", riskiest.check);\nconsole.log(\"Then build:\", breakdown.slices[0]);",
        "explanation": "Turns a vague request into a measurable outcome, ranks assumptions by risk and decides what to test first, then build. Runs as-is in Node.",
        "walkthrough": [
          {
            "code": "const request = \"Make support faster\";",
            "explanation": "The vague request as heard, kept for reference."
          },
          {
            "code": "outcome: { metric, baseline, target, by }",
            "explanation": "The measurable version: what is measured, where it is now, where it should be and by when."
          },
          {
            "code": "known: [...], assumptions: [{ text, check, risk }]",
            "explanation": "Facts versus beliefs; each assumption has a cheap check and a risk score."
          },
          {
            "code": "const riskiest = [...breakdown.assumptions].sort(...)[0];",
            "explanation": "Copy and sort so the riskiest assumption comes first without changing the data."
          },
          {
            "code": "console.log(\"First, test:\", riskiest.text);",
            "explanation": "Test the riskiest belief before building the first slice."
          }
        ]
      },
      {
        "title": "Failure case: reject an unmeasurable breakdown",
        "language": "javascript",
        "code": "function validateBreakdown(b) {\n  const errors = [];\n  const o = b.outcome || {};\n  for (const key of [\"metric\", \"baseline\", \"target\", \"by\"]) {\n    if (!o[key]) errors.push(\"outcome.\" + key + \" is missing\");\n  }\n  if (!b.assumptions || b.assumptions.length === 0) errors.push(\"list at least one assumption\");\n  for (const a of b.assumptions || []) {\n    if (!a.check) errors.push(\"assumption has no check: \" + a.text);\n  }\n  if (!b.slices || b.slices.length === 0) errors.push(\"no first slice\");\n  return errors;\n}\nconst vague = {\n  outcome: { metric: \"faster support\" },\n  assumptions: [{ text: \"Customers want AI replies\" }],\n  slices: [],\n};\nconsole.log(validateBreakdown(vague));",
        "explanation": "Validates input at the edge: an outcome missing baseline, target or date, an assumption with no check and no first slice are all rejected with specific messages. Use it as a gate before planning starts. Runs as-is in Node."
      }
    ],
    "diagram": "Vague request\n    |  why? why?\nMeasurable outcome (metric, baseline, target, date)\n    |\nKnown | Assumptions | Unknowns\n    |\nTest riskiest assumption (cheap)\n    |\nThin slice 1 -> feedback -> re-plan",
    "whyItExists": "Building the wrong thing precisely is the most expensive failure in customer work. Breaking down ambiguity early replaces guesses with evidence while change is still cheap, and gives both sides a shared definition of success.",
    "whenToUse": "Use it at the start of any engagement or feature where the request names a solution without a measure, where stakeholders disagree, or where the data and systems are not yet understood.",
    "whenNotToUse": "Do not run a long discovery for a clear, small, reversible task; just do it. If discovery is dragging beyond a few days, stop analyzing and ship a thin slice, because real usage answers faster than meetings.",
    "commonMistakes": [
      "Accepting the proposed solution as the problem and never asking what outcome it serves.",
      "Agreeing a goal with no metric or baseline, so success can never be shown.",
      "Leaving assumptions implicit instead of listing them and ranking by risk.",
      "Slicing by layer (all backend first) so nothing is usable until the end.",
      "Doing endless discovery instead of time-boxing it and shipping a first slice.",
      "Not writing down non-goals, which invites silent scope growth."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take three vague requests (\"add AI\", \"fix onboarding\", \"make it scalable\"). For each, write the single question you would ask first and what a measurable answer would look like."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the breakdown script to take a JSON file, add a non-goals field, and print a one-page markdown summary only if validation passes."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a customer says \"we want a dashboard of our sales\". Run a 30-minute discovery (simulated with a colleague), produce the breakdown, and pick a first slice deliverable in two days."
      },
      {
        "difficulty": "Hard",
        "prompt": "Take a breakdown and attack it: invert the top assumption (suppose it is false) and rework the plan. Then run the cheap test on real or sample data and record whether the plan survived."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page discovery template for your team: it must have outcome (metric, baseline, target, date), known, assumptions with checks, unknowns, non-goals, first slice, and a time box for discovery."
      }
    ],
    "interviewQuestions": [
      {
        "question": "A customer says \"make support faster\". What do you do first?",
        "answer": "Ask what outcome they want and how they measure it now: first reply time, resolution time, backlog. I get a baseline, a target and a date, then look at where time is spent before proposing a solution. The first deliverable may be measurement itself."
      },
      {
        "question": "What is the difference between a fact and an assumption in a plan?",
        "answer": "A fact has been verified (a number, a document, a demo); an assumption is believed but unchecked. Plans fail on assumptions, so I list them, rank by impact if wrong, and test the riskiest cheaply before committing to the build."
      },
      {
        "question": "How do you choose the first slice?",
        "answer": "It should be thin and end to end, deliver real value to a real user, and reduce the biggest uncertainty. For example one ticket category through the whole flow, not all the data plumbing for every category."
      },
      {
        "question": "The customer cannot say what success looks like. What now?",
        "answer": "Offer candidate metrics and their trade-offs, propose a baseline measurement for the first week, and agree a review date to set the target. Do not build against an undefined goal; at least agree on the question we are answering."
      },
      {
        "question": "How do you avoid analysis paralysis?",
        "answer": "Time-box discovery to a few days with a clear exit: a written breakdown and a first slice. Then ship something small and learn from real use; feedback beats extra meetings."
      },
      {
        "question": "Stakeholders on the customer side want different things. How do you handle it?",
        "answer": "Surface it in writing with the options and who benefits, and ask the accountable owner to prioritise. Keep non-goals visible. Avoid quietly building for the loudest voice."
      }
    ],
    "relatedTopics": [
      "project-planning",
      "risk-assessment",
      "communicating-trade-offs",
      "managing-competing-priorities"
    ],
    "keywords": [
      "ambiguity",
      "scoping",
      "assumptions",
      "discovery",
      "vertical slice",
      "metrics"
    ],
    "explanation": "An **ambiguous problem** is one where the goal, the constraints or the success measure is unclear: \"make support faster\", \"add AI to onboarding\". Customers often describe a solution or a feeling rather than an outcome. **Breaking it down** means turning that into a clear outcome, a list of what is known and assumed, and a small first piece that reduces the biggest uncertainty.\n\nStart with the outcome, not the feature. Ask **why** until you reach something measurable: \"first reply time from 9 hours to 2\", not \"faster\". Agree the **metric, baseline, target and date**, and who will judge it. If the customer cannot name a baseline, measuring one is your first task, because without it you cannot show you helped.\n\nThen sort what you hear into three lists: **known** (checked facts), **assumptions** (believed, not verified) and **unknowns** (questions to answer). Rank assumptions by how much the plan collapses if they are wrong, and design the cheapest test for the riskiest one: a data sample, a spike of one day, a shadow run. This is the core move: spend a little to find out what is true before spending a lot to build.\n\nSlice the work into **thin vertical pieces** that each deliver something usable end to end (one ticket type, one customer group), not horizontal layers (all the data work first). Pick the first slice for learning plus value, and confirm the written breakdown with the customer so misunderstandings surface now. Re-plan as answers arrive; a breakdown is a living page, not a contract.\n\n**What actually goes wrong in production**\n- **Building the stated solution**: you build the chatbot asked for, but 70 percent of the delay was routing. Fix: test the main assumption with real data before building.\n- **Analysis paralysis**: weeks of questions, nothing shown. Fix: time-box discovery (a few days), then ship a thin slice that gives real feedback.\n- **Silent scope growth**: assumptions are never written down, so the customer expects things you never agreed. Fix: write the breakdown, list explicit non-goals, and get it acknowledged.",
    "howItWorks": "A repeatable routine: 1. **Restate** the request as an outcome and ask why until it is measurable. 2. **Gather** known facts, assumptions and unknowns. 3. **Test** the riskiest assumption cheaply (data sample, spike, interview). 4. **Slice** into thin end-to-end increments. 5. **Choose** the first slice by learning plus value. 6. **Confirm** the written breakdown with the customer, with non-goals, and revisit it after each slice."
  },
  {
    "id": "project-planning",
    "title": "Project planning",
    "level": "advanced",
    "description": "Technical leadership: turning scope into milestones, estimates and a plan you can track.",
    "analogy": "It is planning a road trip with stops, fuel and a spare tire, and knowing which road closure would actually delay arrival.",
    "examples": [
      {
        "title": "Range estimates along dependencies",
        "language": "javascript",
        "code": "const tasks = [\n  { name: \"Get API access\", low: 1, high: 10, after: [] },\n  { name: \"Build sync\", low: 5, high: 10, after: [\"Get API access\"] },\n  { name: \"Load test\", low: 2, high: 4, after: [\"Build sync\"] },\n  { name: \"Write runbook\", low: 2, high: 3, after: [\"Build sync\"] },\n];\nconst byName = Object.fromEntries(tasks.map((t) => [t.name, t]));\nconst memo = {};\nfunction finish(task) {\n  if (!memo[task.name]) {\n    const deps = task.after.map((name) => finish(byName[name]));\n    memo[task.name] = {\n      low: Math.max(0, ...deps.map((d) => d.low)) + task.low,\n      high: Math.max(0, ...deps.map((d) => d.high)) + task.high,\n    };\n  }\n  return memo[task.name];\n}\nconst ends = tasks.map(finish);\nfor (const task of tasks) {\n  const { low, high } = memo[task.name];\n  console.log(task.name, \"done in\", low + \"-\" + high, \"days\");\n}\nconsole.log(\"Plan:\", Math.max(...ends.map((e) => e.low)) + \"-\" + Math.max(...ends.map((e) => e.high)), \"days\");",
        "explanation": "Each task has a low and high estimate and a list of prerequisites. Finish time is the latest prerequisite finish plus its own duration, computed for low and high separately, so the plan reads 8 to 24 days, not a hopeful 8. Runs as-is in Node.",
        "walkthrough": [
          {
            "code": "const tasks = [ { name, low, high, after } ];",
            "explanation": "Each task carries a range in days and the tasks it must wait for."
          },
          {
            "code": "const byName = Object.fromEntries(...);",
            "explanation": "A lookup so dependencies by name can be resolved."
          },
          {
            "code": "const deps = task.after.map((name) => finish(byName[name]));",
            "explanation": "Compute finish times of all prerequisites first, using recursion."
          },
          {
            "code": "low: Math.max(0, ...deps.map((d) => d.low)) + task.low,",
            "explanation": "Start after the slowest prerequisite, separately for the best and worst case."
          },
          {
            "code": "console.log(\"Plan:\", ...)",
            "explanation": "The plan ends when the last task ends, so report the largest low and high."
          }
        ]
      },
      {
        "title": "Failure case: cycles and late customer access",
        "language": "javascript",
        "code": "const tasks = {\n  access: { days: 2, needs: [] },\n  build: { days: 8, needs: [\"access\"] },\n  test: { days: 3, needs: [\"build\", \"data\"] },\n  data: { days: 2, needs: [\"test\"] },\n};\nfunction schedule(tasks, blockedUntil = {}) {\n  const done = {};\n  const visiting = new Set();\n  function finish(name) {\n    if (name in done) return done[name];\n    if (visiting.has(name)) throw new Error(\"dependency cycle at \" + name);\n    visiting.add(name);\n    const task = tasks[name];\n    const start = Math.max(blockedUntil[name] || 0, ...task.needs.map(finish));\n    visiting.delete(name);\n    return (done[name] = start + task.days);\n  }\n  return Object.fromEntries(Object.keys(tasks).map((n) => [n, finish(n)]));\n}\ntry {\n  console.log(schedule(tasks));\n} catch (error) {\n  console.log(\"Plan rejected:\", error.message);\n}\ntasks.data.needs = [];\nconsole.log(schedule(tasks));\nconsole.log(schedule(tasks, { access: 10 }));",
        "explanation": "A scheduler that rejects a dependency cycle instead of looping, then shows how a customer-side access date of day 10 moves everything downstream (build ends at 20 instead of 10). Use it to rehearse the slip conversation. Runs as-is in Node."
      }
    ],
    "diagram": "Milestone 1: access + spike (risk first)\n      |\nMilestone 2: working sync (one object)\n      |\n   +--+-----------+\n   |              |\nLoad test    Runbook/handover\n      |\nMilestone 3: pilot live\n\nCritical path = longest chain\nDependencies: owner + needed-by date",
    "whyItExists": "Without a plan, work expands, dependencies are discovered late, and the customer learns of a slip only at the deadline. Planning forces the team to surface unknowns and order work so risk is retired early and everyone shares expectations.",
    "whenToUse": "Plan before starting anything that spans more than a week, involves customer-side dependencies, or has a fixed date such as a launch. Use a lightweight plan, a one-page milestone list, for small engagements.",
    "whenNotToUse": "Do not build a detailed Gantt chart for work that is mostly exploratory; plan the next few days in detail and the rest as ranges. Avoid heavy planning tools for tiny tasks where a short checklist and a weekly check-in are enough.",
    "commonMistakes": [
      "Quoting a single date from best-case estimates instead of a range with the main unknown named.",
      "Planning activities (\"build backend\") instead of milestones that demo something visible.",
      "Leaving customer-side dependencies untracked, then being surprised when access arrives late.",
      "Scheduling easy work first and leaving the risky task to the end, when it is too late to react.",
      "Forgetting security review, testing, documentation and handover from the plan.",
      "Not updating the plan, so by week three it describes a project that no longer exists."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For a project you know, draw the dependency graph on paper, mark the critical path and circle the tasks that depend on the customer."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the range script to print the critical path (the chain of task names that sets the high estimate) and the slack of each non-critical task."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: plan a 3-week integration of a CRM with an internal tool. Produce milestones, task ranges, dependencies with owners and needed-by dates, and a first risk list; review it with a colleague."
      },
      {
        "difficulty": "Hard",
        "prompt": "Stress-test the plan: delay the customer access by 10 days, cut one engineer, and make one estimate double. Record how each moves the end date, and what you would tell the customer on that day."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page weekly status template: it must show done, next, blocked (with owner and date), changes to the estimate range, risks, and decisions needed."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How do you estimate work you have never done?",
        "answer": "I give a range, name the main unknown, and reduce it with a short spike if I can. I compare with similar past tasks and add buffer where uncertainty is real. I update the range as the unknown resolves, and never present the lowest number alone."
      },
      {
        "question": "Why put risky tasks first?",
        "answer": "Because bad news is cheaper early. If an API cannot do what we need, finding out in week one leaves room to change scope or approach; finding out in week five can end the project."
      },
      {
        "question": "What is the critical path and why does it matter?",
        "answer": "The longest chain of dependent tasks; it sets the earliest end date. Delay on it moves the date, while delay on other tasks may be absorbed by slack, so that is where I focus attention and buffer."
      },
      {
        "question": "The customer delays access by two weeks. What do you do?",
        "answer": "Tell them the impact on the date right away with numbers, and see which work can proceed without access (stubs, sample data, design). Offer options: reduce scope, move the date or add resources, and record the dependency and decision."
      },
      {
        "question": "How do you keep a plan useful over time?",
        "answer": "Review weekly: what finished, what is blocked, how ranges changed, and the new end date. Share the same short view with the customer. A plan that is never updated stops being trusted and stops being read."
      },
      {
        "question": "When is detailed planning a waste?",
        "answer": "For exploratory or very small work. Plan the next few days in detail, keep later steps as milestones with ranges, and revisit once a spike has reduced uncertainty. Over-planning unknowns gives false precision."
      }
    ],
    "relatedTopics": [
      "breaking-down-ambiguous-problems",
      "risk-assessment",
      "managing-competing-priorities",
      "communicating-trade-offs"
    ],
    "keywords": [
      "milestones",
      "estimation",
      "dependencies",
      "critical path",
      "ranges",
      "planning"
    ],
    "explanation": "A **plan** answers four questions: what will be done, in what order, by whom, and by when, along with what could stop it. In customer work a plan is also a communication tool: it sets expectations, shows dependencies on the customer, and gives early warning when dates move. It is not a promise; it is your best current model, updated as you learn.\n\nBuild it from the outcome backward. Break the scope into **milestones** that each deliver something visible and demonstrable (a working sync for one object, a pilot with five users), not activities (\"do backend\"). Under each, list tasks small enough to estimate (a few days at most). Include the unglamorous work: environment access, security review, testing, documentation, handover.\n\n**Estimate in ranges**, not single numbers, with the biggest unknown named: \"5 to 10 days, depends on their API rate limits\". Single numbers get quoted as commitments. Add buffer where uncertainty is real, and put the **riskiest or unknown tasks first** so bad news arrives early, when there is time to react. Estimates grow when you sum uncertain parts, so show the range at the plan level, not just the optimistic sum.\n\nTrack **dependencies**, especially the ones you do not control: customer access, data, approvals, other teams. Each gets an owner and a needed-by date, because customer-side delays are the most common cause of slips. Find the **critical path**, the longest chain of dependent tasks, since only delays on that path move the end date. Review weekly: what finished, what is blocked, what changed in the range, what the new end date is.\n\n**What actually goes wrong in production**\n- **Waiting on access**: API credentials arrive in week 3, and a plan with a single-point date slips by three weeks. Fix: request access on day one, track it as a dependency with an owner, and plan work that does not need it.\n- **Circular or hidden dependencies**: task A needs data from B, which needs A's schema. Fix: model dependencies explicitly, detect cycles, and break them with a stub or an agreed sample.\n- **Optimism and no buffer**: all estimates are best case and nothing is reserved for review or rework. Fix: use ranges, buffer the risky parts, and report the range, not the lowest number.",
    "howItWorks": "A practical sequence: 1. Define the **outcome and deadline** with the customer. 2. List **milestones** that each produce a visible result. 3. Break each into **tasks** of at most a few days and estimate low and high. 4. Record **dependencies** with owners and needed-by dates; find the critical path. 5. Order so **risky and unknown** tasks come first. 6. Add **buffer** and publish the range. 7. Review weekly, update ranges, and tell the customer early when the end date moves."
  },
  {
    "id": "risk-assessment",
    "title": "Risk assessment",
    "level": "advanced",
    "description": "Technical leadership: finding what could go wrong, rating it and deciding what to do about it.",
    "analogy": "It is checking the forecast and packing a raincoat before a hike, and checking the sky again at the first ridge.",
    "examples": [
      {
        "title": "Score and rank a risk list",
        "language": "javascript",
        "code": "const risks = [\n  { name: \"Customer API rate limits\", likelihood: 4, impact: 3, response: \"reduce\" },\n  { name: \"Data quality worse than promised\", likelihood: 3, impact: 5, response: \"reduce\" },\n  { name: \"Key customer engineer leaves\", likelihood: 2, impact: 4, response: \"accept\" },\n];\n\nconst ranked = risks\n  .map((risk) => ({ ...risk, score: risk.likelihood * risk.impact }))\n  .sort((a, b) => b.score - a.score);\n\nfor (const risk of ranked) {\n  console.log(String(risk.score).padStart(2), risk.name, \"->\", risk.response);\n}",
        "explanation": "Scores each risk as likelihood times impact and prints them from highest to lowest with the chosen response. The numbers are judgment calls, so use them to start the conversation, not to end it.",
        "walkthrough": [
          {
            "code": "likelihood: 4, impact: 3, response: \"reduce\"",
            "explanation": "Each risk carries two 1-5 ratings and the response you chose. Writing the response forces a decision."
          },
          {
            "code": ".map((risk) => ({ ...risk, score: risk.likelihood * risk.impact }))",
            "explanation": "Add a score without mutating the original entries."
          },
          {
            "code": ".sort((a, b) => b.score - a.score);",
            "explanation": "Largest first so the top of the list is where the team spends attention."
          },
          {
            "code": "String(risk.score).padStart(2)",
            "explanation": "Right-align the score so the printed list reads as a table."
          },
          {
            "code": "console.log(... risk.name, \"->\", risk.response);",
            "explanation": "Prints data quality (15), rate limits (12), then engineer leaving (8). Note the 'accept' on the last: acceptable only if written down and agreed."
          }
        ]
      },
      {
        "title": "Audit a register for stale or incomplete risks",
        "language": "javascript",
        "code": "const today = new Date(\"2026-03-10\");\n\nfunction problems(risk) {\n  const found = [];\n  const inRange = (n) => Number.isInteger(n) && n >= 1 && n <= 5;\n  if (!inRange(risk.likelihood) || !inRange(risk.impact)) found.push(\"score must be 1-5\");\n  if (!risk.owner) found.push(\"no owner\");\n  if (!risk.trigger) found.push(\"no trigger\");\n  const ageInDays = (today - new Date(risk.reviewed)) / 86400000;\n  if (ageInDays > 14) found.push(\"not reviewed for \" + Math.floor(ageInDays) + \" days\");\n  return found;\n}\n\nconst register = [\n  { name: \"ERP sandbox differs from prod\", likelihood: 4, impact: 4, owner: \"Dana\", trigger: \"any sandbox-only test passes\", reviewed: \"2026-03-05\" },\n  { name: \"Go-live freeze overlaps launch\", likelihood: 9, impact: 5, reviewed: \"2026-02-01\" },\n];\n\nfor (const risk of register) console.log(risk.name + \":\", problems(risk).join(\"; \") || \"ok\");",
        "explanation": "The failure case: a register that looks complete but is not. This flags invalid scores, missing owners or triggers, and risks not reviewed for over 14 days. Run it in the weekly status prep; the second entry prints all four problems."
      }
    ],
    "howItWorks": "1. **Identify**: pre-mortem, past projects, and walking each dependency (systems, data, people, vendors).\n2. **Rate**: likelihood and impact on a shared scale; check the catastrophic items separately.\n3. **Respond**: avoid, reduce, transfer or accept, with an owner and a trigger.\n4. **Monitor**: review in the regular meeting, watch triggers, move risks to issues when they land.\n5. **Escalate**: anything you cannot reduce below the customer's tolerance goes to the sponsor with options, not just a warning.",
    "diagram": "Identify -> Rate -> Respond -> Monitor\n    ^                          |\n    +---- new facts / trigger -+\n\nRespond = avoid | reduce | transfer | accept",
    "whyItExists": "Projects fail from surprises that someone could have named earlier. A written register turns private worries into shared, owned decisions, and gives the customer's sponsor the chance to choose the trade-off instead of discovering it at launch.",
    "whenToUse": "At kickoff, before any irreversible step (migration, go-live, contract change), and whenever scope or dependencies change. Keep a light version running for the whole engagement.",
    "whenNotToUse": "Do not build a heavy scoring process for a two-day task; a quick pre-mortem is enough. Do not use a register as a substitute for fixing a known problem today, or as cover to avoid saying 'this will not work'.",
    "commonMistakes": [
      "Listing risks without owners or triggers, so nobody watches them.",
      "Treating the likelihood-times-impact score as precise, and ignoring rare but catastrophic risks like data loss.",
      "Accepting a risk silently instead of recording who accepted it and why.",
      "Only listing technical risks and missing people, approvals, vendors and dates.",
      "Writing the register at kickoff and never reviewing it."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take a project you know. Classify five things that could go wrong as risk or issue, and for each name which response (avoid, reduce, transfer, accept) fits and why."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the ranking script to read a JSON file of risks and print a 5x5 likelihood-by-impact grid showing which risks sit in each cell."
      },
      {
        "difficulty": "Medium",
        "prompt": "For a mini-project (syncing a customer's CRM to a data warehouse nightly), run a 20-minute pre-mortem alone, write 10 risks, and keep the top 5 with owner, trigger and next action."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break your register on purpose: let a trigger fire (for example the vendor API changes a field) and walk through what you would see, who is told, how long it takes, and what in the register would have shortened it. Fix the gaps."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page risk-management note for the customer team: the scale definitions, the template columns, review cadence, escalation rule and two filled examples."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between a risk and an issue?",
        "answer": "A risk is a possible future problem with a likelihood; an issue is a problem that is already happening. Managing risks means acting before they become issues; when one lands you switch to incident or issue handling and update the register."
      },
      {
        "question": "How do you rate and prioritise risks?",
        "answer": "Likelihood and impact on a shared 1-5 scale, multiplied to get an order. I treat the number as a ranking aid, review high-impact items separately, and keep only about ten live so the list stays actionable."
      },
      {
        "question": "Name the four standard responses and give an example of each.",
        "answer": "Avoid: drop a risky feature or move the launch date. Reduce: add retries and a rollback script. Transfer: put a vendor SLA or contract clause in place. Accept: live with a small risk knowingly, with the decision recorded."
      },
      {
        "question": "Midway through, you find the customer's sandbox does not behave like production. What do you do?",
        "answer": "Add it to the register with an owner and trigger, then reduce it: ask for a production-like test account or a read-only prod check, and mark which tests prove nothing. Tell the sponsor now with the schedule effect and options rather than waiting for the go-live rehearsal."
      },
      {
        "question": "A sponsor says 'we cannot accept any risk'. How do you respond?",
        "answer": "Explain that every plan carries risk, and that the real choice is which risks and how much cost to reduce them. Show two or three options with cost and residual risk so they decide with open eyes, then record the decision."
      },
      {
        "question": "How do you keep a risk register from becoming paperwork?",
        "answer": "Keep it short, tie each entry to an action and date, review it in a meeting that already exists, and delete entries that are closed. If a review produces no decisions, the register is too big or too vague."
      }
    ],
    "relatedTopics": [
      "project-planning",
      "technical-decision-making",
      "balancing-delivery-speed-and-reliability",
      "managing-technical-debt"
    ],
    "keywords": [
      "risk register",
      "pre-mortem",
      "likelihood",
      "impact",
      "mitigation",
      "trigger",
      "escalation"
    ],
    "explanation": "A **risk** is something that has not happened yet but could hurt the project; an **issue** is a risk that already happened. Risk assessment is the habit of listing risks early, rating them, picking a response and checking again as facts change. For a forward deployed engineer it matters more than usual: you depend on systems, data and people you do not control, and the customer will judge you on surprises, not on the plan.\n\nRate each risk on two axes: **likelihood** (how probable) and **impact** (how bad if it happens). A 1-5 scale for each, multiplied, is crude but enough to rank. Do not trust the exact number; trust the order, and always look at high-impact, low-likelihood items on their own (data loss, a security breach), because a low product score can hide a risk you cannot survive.\n\nPick one response per risk:\n- **Avoid**: change the plan so it cannot happen (do not migrate on the launch week).\n- **Reduce**: lower likelihood or impact (retries, a staging rehearsal, a rollback script).\n- **Transfer**: move it to someone better placed (a vendor SLA, a contract clause, insurance).\n- **Accept**: knowingly live with it, written down, with someone who agreed.\n\nA risk is only managed if it has an **owner** (one named person), a **trigger** (the observable sign it is becoming real, such as \"sandbox latency over 2s\") and a **review date**. Keep the register short, around the top 10, and review it in the regular status meeting. Start with a **pre-mortem**: ask the team to imagine the project failed in three months and write why.\n\n**What actually goes wrong in production**\n- **The register is written once and forgotten**: a risk becomes an issue and nobody noticed. Fix: review weekly, show the age of each entry, and delete or close stale ones.\n- **Only technical risks are listed**: the real killers are a sponsor leaving, a missing approval or an unclear owner. Fix: prompt for people, process, data, security, vendor and schedule risks.\n- **Everything is rated high**: the list loses meaning and nobody acts. Fix: force a ranking, cap the top list at ten, and pair every top risk with a concrete next action and date."
  },
  {
    "id": "technical-mentoring",
    "title": "Technical mentoring",
    "level": "advanced",
    "description": "Technical leadership: helping others grow through guidance, questions and feedback without doing their work for them.",
    "analogy": "It is teaching someone to ride a bike: you run alongside holding the seat, then let go a little at a time, and stay nearby for the first falls.",
    "examples": [
      {
        "title": "A coaching conversation that asks before telling",
        "language": "text",
        "code": "Mentee: The nightly sync is failing again, can you look?\nMentor: Sure. What have you checked so far?\nMentee: The logs say 429 from the ERP.\nMentor: Good. What does a 429 mean, and what do we know about the ERP limit?\nMentee: Too many requests. I think 60 a minute.\nMentor: Right. Where in our code could we be exceeding that?\nMentee: The loop that fetches each order separately.\nMentor: That fits. What are two ways to fix it?\nMentee: Batch the calls, or add a delay.\nMentor: Try the batch first. Open a PR and I will review it with you.",
        "explanation": "A worked dialogue, not runnable code. The mentor never gives the cause or the fix; each question narrows the search until the mentee names it, and the PR review is where the learning is checked.",
        "walkthrough": [
          {
            "code": "Mentor: Sure. What have you checked so far?",
            "explanation": "Start by learning their current understanding; do not jump in with your hypothesis."
          },
          {
            "code": "Mentor: What does a 429 mean, and what do we know about the ERP limit?",
            "explanation": "Check the concept. If they did not know it, this is the moment to teach it briefly."
          },
          {
            "code": "Mentor: Where in our code could we be exceeding that?",
            "explanation": "Pushes them from the symptom to the cause using the code they own."
          },
          {
            "code": "Mentor: What are two ways to fix it?",
            "explanation": "Asking for options builds judgment; there is rarely only one fix."
          },
          {
            "code": "Mentor: Try the batch first. Open a PR and I will review it with you.",
            "explanation": "The mentor decides only when needed, and sets the follow-up so the learning is closed with a review."
          }
        ]
      },
      {
        "title": "Is this person ready to own it? A handover check",
        "language": "javascript",
        "code": "const tasks = [\"deploy\", \"rotate-keys\", \"restore-backup\", \"triage-alert\"];\nconst levels = [\"watched\", \"assisted\", \"led\", \"solo\"];\n\nconst progress = {\n  Priya: { deploy: \"solo\", \"rotate-keys\": \"led\", \"restore-backup\": \"assisted\", \"triage-alert\": \"solo\" },\n  Sam: { deploy: \"assisted\", \"rotate-keys\": \"watched\" },\n};\n\nfor (const [person, done] of Object.entries(progress)) {\n  const missing = tasks.filter((task) => !(task in done));\n  const notSolo = tasks.filter((task) => task in done && done[task] !== \"solo\");\n  const ready = missing.length === 0 && notSolo.length === 0;\n  console.log(person, ready ? \"ready for handover\" : \"not ready\");\n  if (notSolo.length) console.log(\"  next step up:\", notSolo.map((t) => t + \" \" + done[t] + \" -> \" + levels[levels.indexOf(done[t]) + 1]).join(\", \"));\n  if (missing.length) console.log(\"  never practised:\", missing.join(\", \"));\n}",
        "explanation": "A failure case: handover assumed done because you showed it once. Each task is tracked on the ladder (watched, assisted, led, solo); anyone not solo on every task, or who never practised one, is not ready. Output: Priya still needs rotate-keys and restore-backup stepped up to solo, and Sam has two tasks never practised."
      }
    ],
    "howItWorks": "1. **Agree goals**: what they want to be able to do, and by when.\n2. **Pick tasks** one rung above comfort; start where support is highest.\n3. **Meet on a rhythm** (a short weekly one-to-one plus review of real work).\n4. **Give feedback** quickly, specifically, with the why.\n5. **Reduce support** step by step, track what is solo, and confirm with a rehearsed handover where they run it and you watch.",
    "diagram": "do for them -> do together -> they do, you watch\n                                    |\n         solo <- they do, you review <-+\n\nStep down in support only after one clean run.",
    "whyItExists": "Knowledge that lives in one person is a delivery risk, and a customer that cannot operate your work will call you at every incident. Mentoring spreads skill, improves the team's decisions and is what makes a clean handover possible.",
    "whenToUse": "With new teammates, with the customer engineers who will own the system, and any time you notice the same question or the same fix coming back to you.",
    "whenNotToUse": "Not during a live incident or a hard-deadline fix: act first, teach afterwards. Not when the person wants a quick answer and has said so; give it and offer the explanation later. Unstructured 'ask me anything' is a weaker alternative to scheduled, goal-based sessions.",
    "commonMistakes": [
      "Taking the keyboard and fixing it yourself because it is faster, so the person never learns.",
      "Giving the answer without the reasoning behind it.",
      "Vague feedback like 'be more careful' instead of naming the specific behaviour and its effect.",
      "Marking a handover done after a single demo instead of watching them do it alone.",
      "Correcting someone in front of their manager or the whole channel.",
      "Treating everyone the same; the right level of help depends on the person and the task."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the ladder of support and place five tasks you do at work on it for a new teammate. Explain what would move each one up a rung."
      },
      {
        "difficulty": "Medium",
        "prompt": "Take a real bug you fixed. Write the five questions you would ask a junior to lead them to the cause, without revealing it."
      },
      {
        "difficulty": "Medium",
        "prompt": "For a mini-project (hand a log-search dashboard to a customer engineer), write a four-week plan with one task per week and the support level for each."
      },
      {
        "difficulty": "Hard",
        "prompt": "Test the failure scenarios: role-play being stuck-for-an-hour and a live outage with a colleague. Note where you rescued too early or too late, and set a written rule for when you step in."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page mentoring agreement for a customer engineer: goals, meeting rhythm, how feedback is given, the solo-task checklist for handover, and how you will both know it is working."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between mentoring and just helping someone?",
        "answer": "Helping solves today's problem; mentoring builds the ability to solve the next one. That means asking questions, explaining the why, giving feedback and gradually reducing support."
      },
      {
        "question": "A customer engineer keeps asking you to fix the same kind of bug. What do you do?",
        "answer": "Pair once to show the method and the reasoning, then ask them to do the next one while I review. I also write down the pattern as a short runbook entry so the knowledge is not only in my head."
      },
      {
        "question": "How do you give feedback on a pull request from a junior?",
        "answer": "Lead with what works, focus on the few issues that matter and explain why, mark optional style points as such, and ask a question when it might be a gap in my understanding. I prefer a short call for anything that could be read as harsh."
      },
      {
        "question": "When do you stop coaching and take over?",
        "answer": "When production or a customer deadline is at risk, or they have been stuck beyond a limit we agreed. I say I am taking over, do it, and then walk through what I did so it still teaches."
      },
      {
        "question": "How do you know a handover has worked?",
        "answer": "They have run each critical task alone while I watched or was away, the docs were enough, and they handled at least one real incident without me. A demo and a document are not proof."
      },
      {
        "question": "Someone on the team is defensive about feedback. What would you do?",
        "answer": "Ask privately how they prefer to receive feedback, give it earlier and in smaller pieces, and stick to specific behaviour and its effect. I also share a mistake of my own, because it makes the conversation less personal."
      }
    ],
    "relatedTopics": [
      "code-reviews",
      "explaining-complex-systems-simply",
      "owning-outcomes-rather-than-tasks",
      "cross-functional-collaboration"
    ],
    "keywords": [
      "mentoring",
      "coaching",
      "feedback",
      "handover",
      "pairing",
      "code review",
      "knowledge transfer"
    ],
    "explanation": "**Mentoring** is deliberately helping someone become capable on their own, which is different from **doing** (you fix it), **telling** (you give the answer) and **managing** (you set priorities). For a forward deployed engineer it is a core deliverable: your success is measured by what the customer's engineers can do after you leave, not by what only you can do.\n\nA useful mental model is the **ladder of support**, from most to least help: *do it for them*, *do it together*, *they do it while you watch*, *they do it alone and you review afterwards*, *they do it alone*. Move each person up the ladder one task at a time. Pick the step by their experience on that specific task: a senior engineer may need step one on your unfamiliar deployment pipeline and step five on SQL.\n\nTechniques that work:\n- **Ask before telling**: \"what have you tried, and what did you expect?\" It reveals their mental model and often lets them find the answer.\n- **Give the why**: the principle behind a fix transfers; the fix alone does not.\n- **Feedback that is specific, timely and about the work**: \"this retry has no cap, so one outage floods the queue\", not \"be more careful\".\n- **Review for learning**: three comments that matter beat thirty nitpicks; label the optional ones.\n- **Stretch tasks with a safety net**: real work, one step above comfort, with a staging environment and a review.\n- **Share your own mistakes**: it makes asking for help normal.\n\nKnow when to step in. Let someone struggle while the cost is small and the learning is large; take over when production is at risk, the customer is waiting on a hard deadline, or they are stuck for more than a set time (many mentors use 30-60 minutes). Tell them you are taking over and then walk through what you did afterwards, so it still teaches.\n\n**What actually goes wrong in production**\n- **You become the bottleneck**: every question and every deploy goes through you, and the customer cannot run anything when you are away. Fix: track which tasks each person can do solo, and make a task \"done\" only when someone else has done it unaided.\n- **Mentoring turns into rescuing**: you fix their bugs in the PR and they learn nothing. Fix: leave comments that point to the cause, ask them to make the change, and pair only on the first attempt.\n- **Feedback lands as criticism in public**: a customer engineer is corrected in front of their manager and stops contributing. Fix: give corrections privately and early, praise specifically in public, and ask what would help."
  },
  {
    "id": "cross-functional-collaboration",
    "title": "Cross-functional collaboration",
    "level": "advanced",
    "description": "Technical leadership: working well with product, design, sales, support and the customer's teams.",
    "analogy": "It is an orchestra where each section reads different sheet music: the conductor does not play every instrument, but makes sure everyone shares the same tempo and the same song.",
    "examples": [
      {
        "title": "Check that every decision has exactly one decider",
        "language": "javascript",
        "code": "const decisions = [\n  { what: \"Pick the SSO provider\", roles: { CustomerIT: \"D\", Us: \"R\", Security: \"C\", Product: \"I\" } },\n  { what: \"Go-live date\", roles: { Product: \"D\", CustomerIT: \"C\", Us: \"C\" } },\n  { what: \"Data retention period\", roles: { Legal: \"D\", Security: \"D\", Us: \"I\" } },\n  { what: \"Which orders to migrate\", roles: { Us: \"R\", CustomerIT: \"C\" } },\n];\n\nfor (const { what, roles } of decisions) {\n  const deciders = Object.entries(roles)\n    .filter(([, role]) => role === \"D\")\n    .map(([name]) => name);\n  if (deciders.length === 1) console.log(\"ok  \", what, \"->\", deciders[0]);\n  else if (deciders.length === 0) console.log(\"FIX \", what, \"-> nobody decides\");\n  else console.log(\"FIX \", what, \"->\", deciders.join(\" and \"), \"both decide\");\n}",
        "explanation": "A tiny RACI check. Each decision lists roles as D (decides), R (does), C (consulted) or I (informed). It prints two OK lines and two fixes: the retention decision has two deciders, and the migration decision has none.",
        "walkthrough": [
          {
            "code": "{ what: \"Go-live date\", roles: { Product: \"D\", ... } }",
            "explanation": "Each decision is data: what is being decided and the role each party has."
          },
          {
            "code": "const deciders = Object.entries(roles)",
            "explanation": "Turn the roles object into name and role pairs so they can be filtered."
          },
          {
            "code": ".filter(([, role]) => role === \"D\")",
            "explanation": "Keep only the people who decide."
          },
          {
            "code": "if (deciders.length === 1) console.log(\"ok  \", ...)",
            "explanation": "Exactly one decider is the healthy case."
          },
          {
            "code": "else if (deciders.length === 0) ... else ... both decide",
            "explanation": "Zero or many are the two failure modes: nobody owns it, or two owners will collide. Raise these at the next meeting, before work starts."
          }
        ]
      },
      {
        "title": "Reporting bad news early, with options",
        "language": "text",
        "code": "Subject: Order sync: 2-day slip on go-live, decision needed by Thursday\n\nWhere we are: the sync works in staging. The ERP's test system returns\ndifferent invoice totals than production, so staging results prove less\nthan we planned.\n\nImpact: go-live moves from Mon 16 to Wed 18, unless we get production\nread access.\n\nOptions:\n1. Wait for read access (needs Customer IT, ask sent Tue). Go-live Mon 16, higher risk.\n2. Add a manual reconciliation step for the first week. Go-live Wed 18, lower risk.\n\nOur recommendation: option 2.\nDecision needed from: Maria (Product) by Thursday 12:00.\nNext update: Friday morning, or sooner if anything changes.",
        "explanation": "A failure-handling template (not runnable). It names the impact, gives two options with trade-offs, makes a recommendation, and states who must decide by when. The reader can act on it without a meeting."
      }
    ],
    "howItWorks": "1. **Map stakeholders** and what each cares about and can block.\n2. **Agree decision rights** (RACI) and who the single decider is for each important decision.\n3. **Set a rhythm**: a weekly status, a standing decision log, one shared channel.\n4. **Bring gatekeepers in early** (security, legal, procurement) and plan around their lead times.\n5. **Write it down**: decisions, assumptions, open questions and owners in one shared place.",
    "diagram": "Sponsor ----- decides scope, budget\nCustomer IT -- decides access, environments\nSecurity ----- approves data flow\nProduct ------ decides behaviour\n   |   |   |   |\n   +---+---+---+--> shared decision log + weekly status\n                    (one place, one decider each)",
    "whyItExists": "Most delivery problems are alignment problems: unclear ownership, hidden constraints and surprises. The work is the same size either way, but a project where stakeholders share facts and decision rights finishes with fewer reversals.",
    "whenToUse": "On every customer project from the first week, and especially before design sign-off, before security or legal review, and whenever two groups' needs conflict.",
    "whenNotToUse": "Do not add meetings and sign-off layers to a small, reversible change that one team owns; a short message and a decision log entry is enough. Do not use 'alignment' to avoid making a call that is clearly yours.",
    "commonMistakes": [
      "Assuming everyone shares your vocabulary and success measure.",
      "Letting a decision be made by whoever speaks last, with no named decider and no record.",
      "Involving security, legal or procurement only at the end.",
      "Reporting problems without options or a recommendation.",
      "Keeping decisions in private chats or calls instead of one shared log.",
      "Sending long updates when a five-line status would be read."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List five roles on a typical customer integration and write, for each, what they care about and what they can block."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the RACI script to also require at least one Responsible and print a summary count of OK versus FIX rows."
      },
      {
        "difficulty": "Medium",
        "prompt": "For a mini-project (add single sign-on to a customer's internal portal), build the stakeholder map, RACI for three decisions, and the weekly update format."
      },
      {
        "difficulty": "Hard",
        "prompt": "Simulate the failure scenarios: product and support disagree on a requirement, and security raises a blocker a week before go-live. Write what you say, who you ask to decide, and what you record."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page collaboration charter for a project: stakeholders, decision rights, meeting rhythm, escalation path, where information lives and how decisions are logged."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does RACI stand for and why is it useful?",
        "answer": "Responsible, Accountable, Consulted, Informed. It makes it clear who does the work, who decides, who gives input and who just needs to know, which removes the most common source of delay: unclear ownership."
      },
      {
        "question": "Two stakeholders give you conflicting requirements. What do you do?",
        "answer": "Confirm I understood each need, write both options with cost and risk, and take them to the person who owns the decision rather than choosing myself. I record the outcome so it is not reopened by accident."
      },
      {
        "question": "How do you explain a technical risk to a non-technical sponsor?",
        "answer": "Describe it in terms of their outcome, such as a delayed launch or a customer being charged twice, give a likelihood in plain words, and offer options with their cost. I avoid jargon and finish with what I need from them and by when."
      },
      {
        "question": "The security team raises a blocker one week before go-live. What would you do?",
        "answer": "Understand exactly what they need to approve, assess the smallest change that meets it, and put options with date impact to the sponsor the same day. Afterwards I would bring security into design reviews and plan their lead time from the start."
      },
      {
        "question": "How do you keep a project's information from living in people's heads?",
        "answer": "One shared decision log and one status channel, with a written summary after every meeting. I treat 'it was decided on a call' as not decided until it is written down."
      },
      {
        "question": "A stakeholder never replies to your questions. What do you do?",
        "answer": "Ask in their preferred channel with a short, specific question and a deadline, and say what I will assume if I hear nothing. If it blocks work, escalate to their manager or the sponsor with the impact, politely and with facts."
      }
    ],
    "relatedTopics": [
      "communicating-trade-offs",
      "project-planning",
      "managing-competing-priorities",
      "technical-decision-making",
      "explaining-complex-systems-simply"
    ],
    "keywords": [
      "stakeholders",
      "RACI",
      "decision log",
      "alignment",
      "escalation",
      "status updates",
      "customer success"
    ],
    "explanation": "**Cross-functional collaboration** means getting people with different jobs, vocabulary and incentives to deliver one outcome. On a customer engagement that is typically: the customer's sponsor and IT, security and legal, product and design, your own sales and support, and sometimes a third-party vendor. Each group has a different definition of success, so the code can be perfect and the project still stalls.\n\nStart with a **stakeholder map**: for each group write what they care about (cost, risk, speed, compliance, ease of use), what they need from you, what they can block, and how they like to be updated. Security cares about data flow and access; sales cares about the renewal; support cares about who gets paged; the sponsor cares about the business number they promised. You are rarely short of technical answers; you are short of knowing whose question it is.\n\nMake decision rights explicit. A simple **RACI** (Responsible does the work, Accountable decides, Consulted gives input before, Informed hears after) removes most of the friction. The rule that matters: **exactly one person decides each decision**. Two deciders produce deadlock or a quiet override; none produces drift. Write decisions down with the date, owner and reason in one shared place, so a later dispute is a lookup, not an argument.\n\nCommunicate on a rhythm, in the listener's language: translate \"idempotent retries\" into \"a failed order will not be charged twice\". Keep updates short and consistent: status, what changed, what is at risk, what you need and by when. **Raise bad news early**, with options and a recommendation, never just a problem.\n\n**What actually goes wrong in production**\n- **Two stakeholders give conflicting requirements**: product wants the field required, support wants it optional. Fix: do not pick a side silently; put both options with costs in front of the named decider and record the answer.\n- **A late blocker appears**: security review starts a week before go-live and finds a data-flow issue. Fix: bring security and legal in at design time, ask what their approval needs, and put their lead times in the plan.\n- **Information lives in private threads**: a decision made on a call is not shared and a teammate builds the old behaviour. Fix: one shared channel or doc for decisions, and a written summary after every meeting."
  },
  {
    "id": "managing-competing-priorities",
    "title": "Managing competing priorities",
    "level": "advanced",
    "description": "Technical leadership: deciding what to do first when many people want different things at once.",
    "analogy": "It is a waiter with five tables: you serve in a sensible order, tell people honestly how long it will be, and do not promise the same minute to everyone.",
    "examples": [
      {
        "title": "Rank requests by value, urgency and effort",
        "language": "javascript",
        "code": "const requests = [\n  { name: \"Fix duplicate invoices\", value: 5, urgency: 5, effort: 2 },\n  { name: \"New dashboard filter\", value: 3, urgency: 2, effort: 3 },\n  { name: \"Rewrite sync for speed\", value: 4, urgency: 1, effort: 8 },\n  { name: \"Demo data for sales\", value: 2, urgency: 4, effort: 1 },\n];\n\nconst scored = requests\n  .map((r) => ({ ...r, score: ((r.value * r.urgency) / r.effort).toFixed(1) }))\n  .sort((a, b) => b.score - a.score);\n\nfor (const r of scored) console.log(r.score.padStart(4), r.name);",
        "explanation": "Scores each request as value times urgency divided by effort and prints them highest first. The cheap demo data and the duplicate-invoice fix beat the expensive rewrite, even though the rewrite has high value. ",
        "walkthrough": [
          {
            "code": "{ name: \"Fix duplicate invoices\", value: 5, urgency: 5, effort: 2 }",
            "explanation": "Each request has 1-5 value and urgency and an effort estimate in days."
          },
          {
            "code": "(r.value * r.urgency) / r.effort",
            "explanation": "Benefit per unit of cost: high value and urgency raise the score, high effort lowers it."
          },
          {
            "code": ".toFixed(1)",
            "explanation": "One decimal is enough; more would suggest false precision. It returns a string."
          },
          {
            "code": ".sort((a, b) => b.score - a.score)",
            "explanation": "Descending order; subtraction coerces the numeric strings back to numbers."
          },
          {
            "code": "r.score.padStart(4)",
            "explanation": "Right-aligns the score. Output order: duplicate invoices 12.5, demo data 8.0, dashboard filter 2.0, rewrite 0.5."
          }
        ]
      },
      {
        "title": "Commit to capacity and escalate real conflicts",
        "language": "javascript",
        "code": "const capacityDays = 8;\n\nconst requests = [\n  { name: \"Fix duplicate invoices\", owner: \"Finance\", priority: 1, effort: 3 },\n  { name: \"Add SSO for pilot\", owner: \"IT\", priority: 1, effort: 4 },\n  { name: \"Export to CSV\", owner: \"Support\", priority: 2, effort: 2 },\n  { name: \"New dashboard filter\", owner: \"Product\", priority: 3, effort: 3 },\n];\n\nlet used = 0;\nconst clashes = requests.filter((r) => r.priority === 1);\nif (clashes.length > 1 && clashes.reduce((sum, r) => sum + r.effort, 0) > capacityDays - 2) {\n  console.log(\"Escalate: two priority-1 requests\", clashes.map((r) => r.owner).join(\" vs \"));\n}\n\nfor (const r of requests.sort((a, b) => a.priority - b.priority)) {\n  if (used + r.effort <= capacityDays) {\n    used += r.effort;\n    console.log(\"Doing    \", r.name);\n  } else {\n    console.log(\"Not now  \", r.name, \"- tell\", r.owner, \"with a date\");\n  }\n}",
        "explanation": "The failure case: two priority-1 requests from different owners plus limited capacity. Work is committed in order until the 8-day capacity is used, the rest become 'not now' with a reminder to tell the owner, and the script flags that two priority-1 owners need a decider. Here it prints an escalation and commits to the first two requests, deferring the others."
      }
    ],
    "howItWorks": "1. **Collect** every request in one list with owner, outcome and deadline.\n2. **Size** the effort and the capacity (leave slack for interruptions).\n3. **Rank** using value, urgency and effort, then adjust for dependencies and risk.\n4. **Resolve conflicts** by asking the decision owner, with trade-offs shown, not by deciding alone.\n5. **Communicate**: publish the order, give 'not now' answers with dates, and revisit the ranking when something new arrives or a date slips.",
    "diagram": "Requests --> one list --> value / urgency / effort\n                              |\n                        capacity check\n                         /          \\\n                  Doing (ordered)   Not now (+ date)\n                         \\          /\n                 conflict? -> decision owner",
    "whyItExists": "Capacity is fixed and demand is not, so someone chooses; the only question is whether it is done openly or by accident. Visible prioritisation protects the customer's real goals and your credibility when you decline something.",
    "whenToUse": "Whenever demand exceeds capacity, at the start of each week or sprint, and when a new urgent request arrives. Also when stakeholders each claim top priority.",
    "whenNotToUse": "Do not run a scoring exercise for two small tasks; just do the quicker one. Do not hide behind the score when a real incident or a safety, security or legal issue needs doing now.",
    "commonMistakes": [
      "Saying yes to everything and silently missing every date.",
      "Ranking by who asks loudest or most recently.",
      "Resolving a conflict between stakeholders yourself without asking the decision owner.",
      "Saying a bare 'no' instead of 'not now' with a reason and a date.",
      "Planning at 100% capacity with no slack for incidents.",
      "Letting important but not urgent work such as docs and monitoring disappear."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify ten recent tasks as urgent, important, both or neither, and explain which you would drop first and why."
      },
      {
        "difficulty": "Medium",
        "prompt": "Change the ranking script to read requests from a JSON file, add a deadline field that boosts the score within three days, and print the cumulative effort."
      },
      {
        "difficulty": "Medium",
        "prompt": "For a mini-project (a two-week sprint supporting one customer with five open requests), build the ranked list, the capacity plan with 25% slack, and the 'not now' messages."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break your plan: add a production incident on day 2 and a new top-priority request from the sponsor on day 4. Show what moves, what you tell each requester and when, and what rule decided it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page prioritisation policy for the customer engagement: scales for value, urgency and effort, who decides conflicts, how new requests enter, the slack rule and a template for 'not now' replies."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How do you decide what to work on first?",
        "answer": "I list everything with value, urgency and effort, rank it, then adjust for dependencies and risk. Real incidents and security or legal issues go first, and I make the order visible to the people affected."
      },
      {
        "question": "Your sponsor and your manager give you conflicting top priorities. What do you do?",
        "answer": "I put both requests, with effort and consequences, in front of both of them together and ask them to agree an order. I do not choose silently, because either choice would surprise one of them."
      },
      {
        "question": "How do you say no without damaging the relationship?",
        "answer": "Say 'not now' instead of 'no', give the reason, offer a date or a smaller option, and say what would have to move for it to jump the queue. Telling people early matters more than the answer."
      },
      {
        "question": "What is the difference between urgent and important?",
        "answer": "Urgent work has a consequence if it waits, such as a date or something broken. Important work builds long-term value, like monitoring and handover, but has no alarm, so it is the first to be dropped unless you schedule it deliberately."
      },
      {
        "question": "You are at 100% capacity and a new urgent request arrives. What now?",
        "answer": "I check it is truly urgent and who decides, then say what it will displace and what the new dates will be, and let the decision owner choose. If I silently absorb it, everything slips instead of one thing."
      },
      {
        "question": "Why is a scoring formula risky for prioritisation?",
        "answer": "The inputs are guesses, so the result looks more precise than it is, and it ignores dependencies, risk and politics. I use it to focus a discussion and always sanity-check the top and bottom of the list with the people involved."
      }
    ],
    "relatedTopics": [
      "project-planning",
      "cross-functional-collaboration",
      "communicating-trade-offs",
      "balancing-delivery-speed-and-reliability",
      "owning-outcomes-rather-than-tasks"
    ],
    "keywords": [
      "prioritisation",
      "capacity",
      "trade-offs",
      "escalation",
      "not now",
      "WIP limit",
      "stakeholders"
    ],
    "explanation": "In an embedded role you will always have more requests than capacity: a bug from support, a feature from the sponsor, a demo for sales, a security request, and your own planned work. **Prioritising** means choosing an order openly, with reasons, instead of letting the loudest or latest request win by default. Doing everything a little is the usual outcome of not choosing, and it means nothing is finished.\n\nFirst make the demand visible: put every request in one list with who asked, what outcome it serves, a deadline if there is a real one, and a rough **effort**. Then compare on three things: **value** (what happens if we do it), **urgency** (what happens if we wait: is there a date, is something broken now) and **effort** (cost, including risk). A simple score such as value times urgency divided by effort gives a first order. It is a conversation aid, not a verdict: dependencies, risk and relationships can override it.\n\nKnow your **capacity**: a week has fewer productive days than it seems, so keep slack for incidents and interruptions (commonly 20-30%, varies by role). Adding something means moving something out. Distinguish **urgent** (needs attention now) from **important** (matters over time, like documentation and handover); the second is first to be crowded out, so schedule it as real work.\n\nWhen two requests from people with equal standing really conflict, do not decide alone and do not average them. Show both with effort and consequence to the **single decision owner** (often the sponsor or your manager) and ask which wins. When you say no, say **\"not now\"** with a reason and a date, and tell the person early: \"I cannot take this this sprint; I can look Tuesday week. If it is blocking you, here is what would have to move.\"\n\n**What actually goes wrong in production**\n- **Everything is urgent**: each stakeholder marks theirs top priority, and you thrash between them. Fix: one ranked list that stakeholders can see, with a named decider, and a rule that a new top item displaces a named existing one.\n- **Silent overcommitment**: you say yes to everyone, then miss all dates. Fix: commit only up to capacity, state what is not being done, and renegotiate at the first slip, not the last day.\n- **Planned work starves**: documentation, monitoring and handover keep losing to requests, and the first outage exposes it. Fix: reserve a fixed slice of each week for important-not-urgent work and report it as a commitment."
  },
  {
    "explanation": "Explaining a system simply means giving a listener an accurate **mental model** (a small picture in their head that predicts how the system behaves) that fits what they need to decide or do. It is not dumbing down: a simple explanation is a faithful simplification, and a dumbed-down one is false. An FDE does this daily: to an executive approving budget, an operator running the system, and a lawyer asking where data goes.\n\nWork in this order:\n1. **Audience and decision**: who is listening and what will they do with this? A finance manager needs impact and cost, an operator needs what to watch, a CTO needs trade-offs.\n2. **Purpose first**: say what the system does for them in one sentence, before any component.\n3. **One analogy, with its limit**: pick one familiar thing and say where it stops being true.\n4. **Layers**: give the outline, then add detail only on request or need. Define each new term exactly once.\n5. **Picture and check**: a box-and-arrow diagram with at most 5 boxes, then ask them to say it back.\n\nThe honest part is the limit. Every analogy lies somewhere, so name the place. \"A queue is like a deli ticket line, except tickets can be retried and processed twice\" teaches the real hazard. Also keep a **fidelity line**: the points you may not simplify away, such as that the model can be wrong, that data leaves the building, or that a number is an estimate. Simplify everything else.\n\nReading the room matters as much as the content. Watch for signals that you lost them (nodding without questions, glazed looks, questions about unrelated details) and respond by going back one layer. Use their vocabulary, not yours: \"the nightly file\" not \"the batch ETL\". In writing, put the answer in the first line and the supporting detail below it.\n\n**What actually goes wrong in production**\n- **Jargon wall**: you explain a duplicate charge as \"non-idempotent at-least-once delivery\" and the manager approves the wrong fix. Do: lead with the business effect, define terms once, test the explanation on a non-engineer.\n- **The analogy becomes the spec**: the customer assumes the cache \"is the database, just faster\" and is angry when stale data appears. Do: always state where the analogy breaks.\n- **Oversimplifying a risk**: \"the AI reads the contracts\" hides that it sometimes misreads clauses. Do: keep the fidelity line and say the failure rate and the human check explicitly.",
    "id": "explaining-complex-systems-simply",
    "title": "Explaining complex systems simply",
    "level": "advanced",
    "description": "Phase 18 (Technical leadership): making a technical system understandable to any audience without lying about it.",
    "analogy": "Like giving directions: you describe the landmarks your friend knows, skip the side streets, and warn them about the one turn that is easy to miss.",
    "examples": [
      {
        "title": "Flag terms used before they are defined",
        "language": "javascript",
        "code": "const glossary = {\n  idempotent: \"safe to repeat: doing it twice has the same effect as once\",\n  queue: \"a waiting line of jobs processed in order\",\n};\n\nfunction undefinedTerms(text) {\n  const seen = new Set();\n  const problems = [];\n  for (const sentence of text.split(\". \")) {\n    for (const term of Object.keys(glossary)) {\n      const used = sentence.toLowerCase().includes(term);\n      const defined = sentence.includes(\"(\" + term + \":\");\n      if (defined) seen.add(term);\n      else if (used && !seen.has(term)) problems.push(term + \" used before defined\");\n    }\n  }\n  return problems;\n}\n\nconst draft = \"The retry is idempotent. Jobs wait in a queue (queue: a waiting line of jobs processed in order). Retrying a queue job is safe\";\nconsole.log(undefinedTerms(draft));",
        "explanation": "A tiny lint for your own writing: it reports glossary terms that appear before their definition. It is crude (substring matching) but shows the rule. Output: the draft uses \"idempotent\" in the first sentence without defining it, so it is flagged.",
        "walkthrough": [
          {
            "code": "const glossary = { idempotent: \"...\", queue: \"...\" };",
            "explanation": "List the jargon you are tempted to use. This is the set of words that need a definition on first use."
          },
          {
            "code": "const seen = new Set();",
            "explanation": "Tracks terms already defined so later uses are fine."
          },
          {
            "code": "const defined = sentence.includes(\"(\" + term + \":\");",
            "explanation": "Convention for this draft: a definition looks like (term: meaning). Simple and checkable."
          },
          {
            "code": "else if (used && !seen.has(term)) problems.push(...)",
            "explanation": "A term that appears but has never been defined is jargon the listener cannot follow."
          },
          {
            "code": "console.log(undefinedTerms(draft));",
            "explanation": "Prints [ 'idempotent used before defined' ]. Fix by defining it or replacing it with plain words."
          }
        ]
      },
      {
        "title": "Worked example: bad vs layered explanation",
        "language": "text",
        "code": "AUDIENCE: finance manager. QUESTION: \"Why did the invoice get charged twice?\"\n\nBAD (accurate, useless):\n\"The webhook handler was not idempotent, so the at-least-once\ndelivery from the payment provider caused a duplicate write.\"\n\nGOOD (layered):\n1. Purpose: \"Our system briefly processed the same payment\n   message two times, so one invoice was charged twice.\"\n2. Analogy + its limit: \"Like a cashier hearing the same\n   order shouted twice. Unlike a cashier, the system cannot\n   see the customer, so it needs a ticket number to notice.\"\n3. Cause in one line: \"We did not check the ticket number.\"\n4. Fix and effect on them: \"We now check it; the 14\n   affected customers are being refunded by Friday.\"\n5. Offer depth: \"Want the technical detail, or is that enough?\"",
        "explanation": "Not runnable; a model dialogue for a duplicate-charge incident. The bad version is correct but unusable. The good one leads with impact, uses one analogy with its limit, states cause, fix and effect, then offers more depth. Failure case handled: the audience cannot decode the jargon."
      }
    ],
    "howItWorks": "Treat an explanation as a small design task. Decide the one thing the listener must walk away with, build the shortest path from what they know to it, and mark the lossy steps. Keep a private list of what you simplified, so that if the detail matters later you can say \"I simplified X for the overview; here is the precise version\". Then verify by asking for teach-back: \"how would you explain this to your team?\".",
    "whyItExists": "Customers decide, fund and operate systems they did not build. If they cannot form an accurate picture, they approve the wrong thing, distrust the right thing, or cannot run it after you leave. Clear explanation is how technical judgment becomes a decision someone else can make.",
    "whenToUse": "Whenever the listener is not the builder: kickoffs, demos, incident updates, handovers, steering meetings, proposals. Prepare a 30-second, 3-minute and deep version of every system you own.",
    "whenNotToUse": "Do not simplify when precision is the point, such as a security review, a legal data-flow statement or an API contract, where a loose phrase becomes a commitment. There, use exact terms plus a plain summary on top.",
    "commonMistakes": [
      "Starting with architecture instead of what the system does for the listener.",
      "Using three analogies in one explanation, so none sticks and each contradicts the others.",
      "Never stating where the analogy fails, so the listener extends it to wrong conclusions.",
      "Hiding uncertainty or risk to sound simple; say \"usually right, checked by a person\" instead of \"it handles it\".",
      "Explaining to the loudest person in the room rather than the one who has to act.",
      "Never checking understanding; nodding is not comprehension, so ask for a teach-back."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Pick a system you know (a queue, a cache, OAuth). Write one analogy and one sentence saying exactly where it stops being true."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the undefined-terms script to also flag sentences over 25 words and report both. Run it on a paragraph from real documentation."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: explain a nightly CSV-to-ERP sync three times: for the finance lead (impact), the operator (what to watch), and the CTO (trade-offs). Max 5 sentences each plus one diagram of at most 5 boxes."
      },
      {
        "difficulty": "Hard",
        "prompt": "Test your explanation: give it to a non-engineer, ask for a teach-back, and record every wrong belief they hold. Fix the explanation per error and repeat until the teach-back is accurate."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page explanation kit for an engagement: audience map, the 30-second pitch, a glossary, the fidelity line (what must never be simplified), a diagram, and the three questions customers always ask with answers."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How do you explain a technical system to a non-technical stakeholder?",
        "answer": "I start from their decision and what the system does for them, use one analogy and state its limit, add detail in layers, and finish with a teach-back. I define each term once and use their words, not mine."
      },
      {
        "question": "What is wrong with a good analogy?",
        "answer": "Every analogy is wrong somewhere, and listeners extend it past the point where it holds. I say where it breaks, ideally at the very risk that matters, such as stale data for a cache or duplicates for a queue."
      },
      {
        "question": "An executive asks if the AI is accurate. How do you answer simply but honestly?",
        "answer": "I give a measured number from our evaluation set if we have one, plus what happens in the wrong cases: who catches it and what it costs. \"Right about nine in ten on our samples, and a person reviews the rest before it is sent\" is simple and truthful, and I only use figures I actually measured."
      },
      {
        "question": "How do you know your explanation worked?",
        "answer": "Ask them to explain it back to a colleague, or to predict what happens in one scenario. If they get it wrong, the explanation failed, not them. I then change the explanation and retry."
      },
      {
        "question": "When should you refuse to simplify?",
        "answer": "When the listener will rely on exact wording: security claims, compliance statements, SLAs. I give the precise statement and add a plain-language summary above it, so nobody mistakes the summary for the commitment."
      },
      {
        "question": "A customer stakeholder keeps interrupting with deep technical questions in a mixed audience. What do you do?",
        "answer": "Acknowledge the question, answer briefly, and offer a follow-up with them directly so the room is not lost. Then return to the main thread. If the question reveals a real risk, I note it visibly and promise a written answer."
      }
    ],
    "keywords": [
      "mental model",
      "analogy",
      "audience",
      "layers",
      "teach-back",
      "fidelity",
      "diagram",
      "jargon"
    ],
    "relatedTopics": [
      "communicating-trade-offs",
      "technical-mentoring",
      "cross-functional-collaboration"
    ]
  },
  {
    "explanation": "A **reusable solution** is code, a template or a process that you built for one customer and that solves the same problem for the next, with small changes made by configuration instead of rewriting. FDEs are well placed to build them because they see the same shape repeatedly: connect to a system, normalize data, call a model, hand back results. Reuse saves weeks, but premature reuse costs more than it saves.\n\nThe core rule is the **rule of three**: copy the first time, notice on the second, extract on the third. Abstractions built from one example guess at what varies, and they guess wrong. Three real cases show what is truly the same (the **core**) and what differs (the **configuration** or extension points). Extract the core only, and leave the differences visible.\n\nA good reusable piece has four properties:\n- **Small surface**: a few well-named functions or settings, not a framework.\n- **Config over code**: per-customer differences live in data that is validated at startup.\n- **Escape hatch**: a documented way to override one step without forking the whole thing.\n- **Owner, tests, docs, version**: otherwise it rots and each customer pins an old copy.\nAlso decide how it is shared: a repo or package with tags, so improvements reach others deliberately instead of by copy-paste.\n\nThe hidden costs are coupling and drift. Once two customers depend on a shared piece, a change for one can break the other, so you need versioning and a changelog. And customer-specific code that sneaks into the core (an `if (customer === \"acme\")`) is the sign the abstraction is wrong: move that behaviour into config or an extension.\n\n**What actually goes wrong in production**\n- **Over-generalized**: a \"universal connector\" with 40 options that nobody understands. Do: extract only what you have seen three times, delete unused options.\n- **Silent config typo**: a misspelled key falls back to a default and the sync writes to the wrong column. Do: validate config at startup and fail fast on unknown or missing keys.\n- **Fork and drift**: each engagement copies the repo and fixes bugs locally, so a security fix reaches only one. Do: one source of truth, tagged versions, and a documented upgrade path.",
    "id": "building-reusable-solutions",
    "title": "Building reusable solutions",
    "level": "advanced",
    "description": "Phase 18 (Technical leadership): turning one customer's work into something others can reuse, without over-engineering.",
    "analogy": "Like a good recipe card: the method is fixed, the quantities and one or two ingredients change per kitchen, and you do not write the card after cooking the dish only once.",
    "examples": [
      {
        "title": "Shared core, per-customer configuration",
        "language": "javascript",
        "code": "const customers = {\n  acme: { source: \"orders.csv\", idColumn: \"order_no\", amountColumn: \"total\", currency: \"USD\" },\n  globex: { source: \"sales.csv\", idColumn: \"ref\", amountColumn: \"value\", currency: \"EUR\" },\n};\n\nfunction normalize(rows, config) {\n  return rows.map((row) => ({\n    id: row[config.idColumn],\n    amount: Number(row[config.amountColumn]),\n    currency: config.currency,\n  }));\n}\n\nconst acmeRows = [{ order_no: \"A1\", total: \"10.5\" }];\nconst globexRows = [{ ref: \"G9\", value: \"99\" }];\nconsole.log(normalize(acmeRows, customers.acme));\nconsole.log(normalize(globexRows, customers.globex));",
        "explanation": "Two customers export differently named columns. The normalize function is the shared core; column names and currency are configuration. Output shows both customers produce the same shape.",
        "walkthrough": [
          {
            "code": "const customers = { acme: {...}, globex: {...} };",
            "explanation": "Everything that differs is data: file name, which column is the id, which is the amount, the currency."
          },
          {
            "code": "function normalize(rows, config)",
            "explanation": "The core takes rows and a config. It contains no customer names and no special cases."
          },
          {
            "code": "id: row[config.idColumn]",
            "explanation": "Look up the column by configured name, so a new customer needs no new code."
          },
          {
            "code": "amount: Number(row[config.amountColumn])",
            "explanation": "Convert once in the core. Both customers now produce numbers, not strings."
          },
          {
            "code": "console.log(normalize(acmeRows, customers.acme));",
            "explanation": "Prints the same shape for both customers, which is the contract downstream code can rely on."
          }
        ]
      },
      {
        "title": "Failure case: a config typo caught at startup",
        "language": "javascript",
        "code": "const required = [\"idColumn\", \"amountColumn\", \"currency\"];\n\nfunction validateConfig(name, config) {\n  const missing = required.filter((key) => !(key in config));\n  const unknown = Object.keys(config).filter((key) => !required.includes(key) && key !== \"source\");\n  if (missing.length || unknown.length) {\n    throw new Error(name + \": missing [\" + missing + \"] unknown [\" + unknown + \"]\");\n  }\n  return config;\n}\n\nconst configs = {\n  good: { source: \"a.csv\", idColumn: \"id\", amountColumn: \"amt\", currency: \"USD\" },\n  typo: { source: \"b.csv\", idColumn: \"id\", ammountColumn: \"amt\", currency: \"USD\" },\n};\n\nfor (const [name, config] of Object.entries(configs)) {\n  try {\n    validateConfig(name, config);\n    console.log(name + \": ok\");\n  } catch (error) {\n    console.log(error.message);\n  }\n}",
        "explanation": "Validates a per-customer config before the job runs, rejecting missing and unknown keys. The typo ammountColumn would otherwise be ignored and the amount read from nowhere. Output: good: ok, then an error naming the missing and unknown keys."
      }
    ],
    "howItWorks": "The path is: build for customer one the straightforward way, noting what looks generic. At customer two, copy and diff, and see what stayed identical. At customer three, extract the identical part into a small module with a validated config and a tested default, move the differences into config files, and publish a tagged version. Each later engagement consumes a version, reports gaps upstream, and contributes improvements back, so the core gets better instead of forked.",
    "whyItExists": "Writing the same connector, parser or prompt scaffolding for every customer wastes the most expensive resource, your time, and bugs get fixed in only one copy. A small shared core makes delivery faster, behaviour consistent, and handover simpler, since customers see a familiar structure.",
    "whenToUse": "When you have seen the same problem at least twice and expect a third, the differences are clearly data (columns, endpoints, thresholds), and someone will own and test the shared piece.",
    "whenNotToUse": "Do not generalize from one case, for a one-off migration, or when customers truly differ in logic, not just config. Duplication is cheaper than the wrong abstraction; keep the copies and revisit later.",
    "commonMistakes": [
      "Abstracting after one customer, so the shared design encodes that customer's quirks.",
      "Letting customer names or special-case branches leak into the core instead of using config or extensions.",
      "Accepting unvalidated config, so typos fall back silently to defaults.",
      "No versioning or changelog, so a fix for one customer breaks another.",
      "Building a framework when a 50-line function and a config file would do.",
      "No owner, tests or docs, so nobody trusts it and engineers copy it instead."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List three things you would copy and three you would extract if you had built the same data import for two customers. Say which signals told you."
      },
      {
        "difficulty": "Medium",
        "prompt": "Add a currency conversion step to the normalize function that is optional per config. Keep the output shape the same and run it for both customers."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take two small scripts that sync a customer CSV to a database. Diff them, extract the shared core into one module with a config file per customer, and keep behaviour identical."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it: add a third customer who needs different logic for refunds. Decide whether to add config, an extension hook, or a separate copy. Then test a typo, a missing key and an old config against a new version."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the README and decision record for the shared module: what it does and does not do, config reference, versioning and upgrade policy, owner, how to contribute, and when to fork instead."
      }
    ],
    "interviewQuestions": [
      {
        "question": "When do you turn a one-off solution into a reusable one?",
        "answer": "After I have seen the same problem about three times and know what varies. Before that I copy, because abstractions built from one example guess wrong. I also need someone to own and test it."
      },
      {
        "question": "How do you separate the core from customer-specific parts?",
        "answer": "Anything that differs by customer and is data goes into validated configuration. Anything that differs in behaviour goes into a small extension point. If I see a customer name in the core, the boundary is wrong."
      },
      {
        "question": "What can go wrong with shared code across customers?",
        "answer": "Coupling: one customer's change breaks another. Drift: copies diverge and fixes do not propagate. I use versioned releases, a changelog, tests that run each customer's config, and a documented upgrade path."
      },
      {
        "question": "A teammate wants to build a universal connector framework. Your response?",
        "answer": "I would ask for the three concrete cases it must serve and build the smallest thing that serves them. Frameworks built ahead of need pay interest forever. If the cases are real, the framework will fall out of them."
      },
      {
        "question": "How do you handle a config typo that silently changes behaviour?",
        "answer": "Validate config at startup against a schema: required keys present, unknown keys rejected, types checked. Failing fast with a message naming the key is cheaper than debugging wrong output in production."
      },
      {
        "question": "A customer needs a change that would break the shared behaviour for others. What do you do?",
        "answer": "Check whether it can be config or an extension. If it truly conflicts, I version the behaviour or fork for that customer with a note to reconcile, and tell the owner. Never edit the shared core in place for one customer."
      }
    ],
    "keywords": [
      "rule of three",
      "abstraction",
      "configuration",
      "core",
      "extension point",
      "versioning",
      "drift",
      "validation"
    ],
    "relatedTopics": [
      "technical-decision-making",
      "managing-technical-debt",
      "writing-technical-design-documents"
    ]
  },
  {
    "explanation": "A **large language model (LLM)** generates likely text from patterns it learned. That makes it strong at fuzzy language tasks and weak where you need exact, repeatable, auditable answers. An FDE is asked \"can we add AI to this?\" constantly, and part of the job is saying \"not here\" with evidence, because the wrong choice costs money, speed and trust.\n\nCompare the options on five axes before choosing:\n- **Exactness**: must the answer be right every time (tax, permissions, arithmetic)? Prefer code.\n- **Determinism**: same input, same output? LLM output varies, so audits and tests are harder.\n- **Cost and latency**: a regex takes microseconds; an LLM call commonly takes hundreds of milliseconds to seconds and costs money per call.\n- **Cost of error and ability to check**: can a wrong answer be detected cheaply, or reversed?\n- **Data and compliance**: should this text leave your environment?\n\nA practical ladder, cheapest first: **rules or plain code**, then **search or a database query**, then **classic machine learning** on structured data, then an **LLM**, and finally an LLM with tools or an agent. Climb only when the lower rung fails on real data. Often the best design is a hybrid: rules handle the clear 80 percent, the LLM handles ambiguous input, and a deterministic validator checks the output.\n\nDecide with evidence: collect 50 to 200 real examples, build the simple baseline, measure it, and only then ask what an LLM adds. If a baseline is already good enough, you are done. If you use an LLM, add a human review path for low-confidence cases and keep an eval set so you can notice drift when the model or prompt changes.\n\n**What actually goes wrong in production**\n- **LLM used for exact logic**: a model computes invoice totals and is occasionally off by a digit. Do: compute with code, use the LLM only to extract fields, and check the sum.\n- **AI where a lookup exists**: staff ask a chatbot for an order status that is one SQL query away, and it sometimes answers confidently and wrongly. Do: query the system of record and let the LLM only phrase the reply.\n- **Cost and latency blowup**: a per-row LLM call over 2 million rows is slow and expensive. Do: filter with rules first, batch, cache repeated inputs, and send only the hard cases.",
    "id": "knowing-when-not-to-use-ai",
    "title": "Knowing when not to use AI",
    "level": "advanced",
    "description": "Phase 18 (Technical leadership): spotting problems where rules, search or a normal program beat an LLM.",
    "analogy": "Like hiring a brilliant, fast-talking assistant: wonderful for reading messy letters, but you would not ask them to do your payroll arithmetic by memory.",
    "examples": [
      {
        "title": "Rules first, model only as fallback",
        "language": "javascript",
        "code": "function route(ticket) {\n  const text = ticket.toLowerCase();\n  if (/^\\s*refund\\b/.test(text)) return { queue: \"billing\", by: \"rule\" };\n  const orderId = text.match(/order #(\\d+)/);\n  if (orderId) return { queue: \"orders\", orderId: orderId[1], by: \"rule\" };\n  return { queue: \"needs-llm\", by: \"fallback\" };\n}\n\nconst tickets = [\n  \"Refund please\",\n  \"Where is order #4521?\",\n  \"my thing is weird after the update, kind of slow and also the colors\",\n];\nfor (const ticket of tickets) console.log(route(ticket));",
        "explanation": "A ticket router that resolves clear cases with cheap deterministic rules and marks only ambiguous ones for an LLM. The third ticket is the only one that would cost a model call. Output shows by: rule twice, then fallback.",
        "walkthrough": [
          {
            "code": "if (/^\\s*refund\\b/.test(text)) return {...}",
            "explanation": "A clear keyword rule is exact, free and testable. Rules handle the common cases."
          },
          {
            "code": "const orderId = text.match(/order #(\\d+)/);",
            "explanation": "Extracting an id is pattern matching, not language understanding, so use a regex."
          },
          {
            "code": "return { queue: \"needs-llm\", by: \"fallback\" };",
            "explanation": "Only unclear text reaches the model, which keeps cost and latency low."
          },
          {
            "code": "by: \"rule\"",
            "explanation": "Record who decided. This lets you measure how many tickets still need the model."
          },
          {
            "code": "for (const ticket of tickets) console.log(route(ticket));",
            "explanation": "Three tickets: billing by rule, orders by rule with id 4521, and one vague ticket sent to fallback."
          }
        ]
      },
      {
        "title": "Failure case: validate the model's output with code",
        "language": "javascript",
        "code": "function checkExtraction(extracted, lineItems) {\n  const sum = lineItems.reduce((total, item) => total + item.cents, 0);\n  const problems = [];\n  if (extracted.totalCents !== sum) problems.push(\"total \" + extracted.totalCents + \" != line sum \" + sum);\n  if (!/^[A-Z]{3}$/.test(extracted.currency)) problems.push(\"bad currency \" + extracted.currency);\n  return problems.length ? { ok: false, problems } : { ok: true };\n}\n\nconst lineItems = [{ cents: 1999 }, { cents: 501 }];\nconst llmGood = { totalCents: 2500, currency: \"USD\" };\nconst llmBad = { totalCents: 25000, currency: \"usd\" };\nconsole.log(checkExtraction(llmGood, lineItems));\nconsole.log(checkExtraction(llmBad, lineItems));",
        "explanation": "An LLM extracted an invoice total and currency. A deterministic check compares the total to the line items and validates the currency format. The bad sample has a total 10 times too big and a lowercase currency, and both are caught. The point: never trust model arithmetic."
      }
    ],
    "howItWorks": "Start with the decision, not the technology: write down the input, the required output, what a wrong answer costs, and how often inputs are messy. Build the simplest baseline, measure it on real samples, and list the failures. For each failure class ask whether a better rule, a lookup or an LLM fixes it. Where you use an LLM, wrap it: validate output with code, route low confidence to a human, log inputs and outputs, and keep a regression set so changes are measurable.",
    "whyItExists": "AI is the default answer in many sales conversations, but it adds cost, variance, latency, data-exposure risk and hard-to-debug failures. Deliberately choosing the simplest tool that works gives the customer a system that is cheaper, faster, auditable and easier to hand over.",
    "whenToUse": "Apply this check at the start of any AI proposal, and again whenever costs, errors or complaints grow. Use it with a baseline and real data, not opinion, and present the comparison to the customer.",
    "whenNotToUse": "Do not use this as a reason to avoid LLMs where they clearly win: free-form text understanding, summarization, extraction from varied documents, flexible conversation. Rule systems for those tasks become brittle and expensive to maintain.",
    "commonMistakes": [
      "Adding an LLM because it was promised in the pitch, before measuring a rule-based baseline.",
      "Using a model for arithmetic, date logic or permission decisions that code does exactly.",
      "Calling the model for every row without filtering, caching or batching, then being surprised by cost and latency.",
      "Judging quality on three cherry-picked examples instead of a few dozen real, messy ones.",
      "Having no deterministic validation or human review for outputs that trigger payments or customer messages.",
      "Ignoring data sensitivity: sending personal or contractual text to an external model without approval."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify ten tasks (sum a column, summarize a complaint, check a user's role, extract names from emails, find an order, and so on) as rules, search, classic ML or LLM, with one line of reasoning each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the ticket router with three more rules and count how many of 20 sample tickets still fall through to the fallback. Print the percentage."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: for invoice intake, build a baseline with regex and field lookups, then list exactly which of 30 sample invoices it fails and decide where an LLM would be justified."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it: feed the extraction validator wrong totals, missing currencies, negative amounts and duplicate line items, and list which a hybrid pipeline catches and which still need human review."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record template for AI versus non-AI: problem, baseline results, error cost, latency and cost per call, data sensitivity, decision, and review date. Fill it in for one real use case."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How do you decide whether a problem needs an LLM?",
        "answer": "I check exactness, error cost, volume and whether the answer already exists in a system. If rules, search or a query give acceptable results on real samples, I use them. I use an LLM for messy language where a baseline demonstrably fails."
      },
      {
        "question": "A customer wants a chatbot over their order database. Thoughts?",
        "answer": "Order status is a lookup, so I would query the system of record directly. An LLM can parse the question and phrase the answer, but the facts come from the database and not from the model. That avoids confident wrong answers."
      },
      {
        "question": "What is a hybrid design and why is it often better?",
        "answer": "Rules handle clear cases, the model handles ambiguous ones, and code validates the output. It cuts cost and latency, keeps most results deterministic, and limits the model's blast radius."
      },
      {
        "question": "How do you show a customer that AI is not needed?",
        "answer": "I build a quick baseline, run it on 50 to 100 of their real examples, and show accuracy, cost and speed next to an LLM attempt. Evidence from their own data is more convincing than an opinion."
      },
      {
        "question": "The model sometimes gets a computed field wrong. What do you do?",
        "answer": "Stop asking it to compute. Have it extract the inputs, compute in code, and add a consistency check such as comparing totals to line items. Route mismatches to a person."
      },
      {
        "question": "How would you handle a stakeholder who insists on AI for a task that code handles well?",
        "answer": "I take the goal behind the request seriously, show baseline results, and offer a place where AI adds value, such as summarizing exceptions. If they still want it, I add validation and a fallback and record the trade-off in writing."
      }
    ],
    "keywords": [
      "baseline",
      "rules",
      "determinism",
      "hybrid",
      "validation",
      "cost of error",
      "latency",
      "human review"
    ],
    "relatedTopics": [
      "technical-decision-making",
      "knowing-when-not-to-use-microservices",
      "communicating-trade-offs",
      "risk-assessment"
    ]
  },
  {
    "explanation": "A **microservice architecture** splits a system into many small services, each deployed on its own and talking to the others over the network. A **monolith** is one deployable application. A **modular monolith** is one deployable with strict internal modules that talk only through defined interfaces. Microservices mostly solve an organizational problem (many teams needing to ship independently), and a few technical ones (very different scaling or isolation needs). They do not make code cleaner by themselves.\n\nWhat you pay for the split:\n- **Network calls fail**: timeouts, retries, partial failures, duplicates. An in-process function call does not.\n- **Data consistency**: one transaction becomes a distributed process (sagas, outbox, eventual consistency).\n- **Operations**: per-service deploys, config, secrets, dashboards, alerts, tracing and versioned APIs between services.\n- **Debugging and testing**: a bug spans services and logs; local development needs many things running.\nA small team pays these costs with little of the benefit.\n\nThe usual better start is a **modular monolith**: clear module boundaries, each module exposes a small public API, no reaching into another module's tables, and one deploy. You keep simple transactions, and the boundaries are the seams you would cut along later. Extract only for a concrete reason.\n\nGood reasons to split, each with evidence: **independent deploys** blocked by team count; a component with a **different scaling profile** (a CPU-heavy image pipeline); a **different isolation need** (payment data in a compliance boundary); a **different technology** that cannot live in the same runtime; or a **different failure domain** that must not take the core down. Bad reasons: fashion, or messy code (messy code split into services is messy code with latency).\n\n**What actually goes wrong in production**\n- **Distributed monolith**: services must deploy together and share a database, so you have all the cost and none of the independence. Do: merge services that always change together.\n- **Half-completed operations**: one service decrements stock, the next times out, and stock is wrong with no order. Do: keep the operation in one transaction, or use an outbox, idempotency keys and compensation.\n- **Cascading failure**: one slow service exhausts threads in its callers. Do: timeouts, circuit breakers, bulkheads, and ask whether the call needed to exist.",
    "id": "knowing-when-not-to-use-microservices",
    "title": "Knowing when not to use microservices",
    "level": "advanced",
    "description": "Phase 18 (Technical leadership): why a simple single application is often the right start, and when splitting up pays off.",
    "analogy": "Like running a corner shop versus a chain of kiosks: one till, one stockroom and one person who knows everything is far simpler until the business really needs several locations.",
    "examples": [
      {
        "title": "A split-readiness checklist",
        "language": "javascript",
        "code": "const signals = {\n  teamsNeedingIndependentDeploys: 1,\n  partHasDifferentScalingProfile: false,\n  partHasDifferentComplianceBoundary: false,\n  monolithDeployTakesOverHour: false,\n};\n\nfunction recommendation(s) {\n  const reasons = [];\n  if (s.teamsNeedingIndependentDeploys > 3) reasons.push(\"many teams blocked on one deploy\");\n  if (s.partHasDifferentScalingProfile) reasons.push(\"part scales very differently\");\n  if (s.partHasDifferentComplianceBoundary) reasons.push(\"part needs isolation for compliance\");\n  if (s.monolithDeployTakesOverHour) reasons.push(\"deploys too slow to ship safely\");\n  return reasons.length ? \"consider extracting: \" + reasons.join(\"; \") : \"stay a modular monolith\";\n}\n\nconsole.log(recommendation(signals));\nconsole.log(recommendation({ ...signals, partHasDifferentScalingProfile: true }));",
        "explanation": "Encodes the rule that a split needs a concrete reason. With one team and no scaling, compliance or deploy problem, the answer is to stay a modular monolith; flipping a single real signal changes it.",
        "walkthrough": [
          {
            "code": "const signals = { teamsNeedingIndependentDeploys: 1, ... };",
            "explanation": "Gather facts, not feelings: number of teams, scaling needs, compliance boundary, deploy time."
          },
          {
            "code": "if (s.teamsNeedingIndependentDeploys > 3) reasons.push(...)",
            "explanation": "Team count is the classic real driver; the threshold is a judgment call you agree with the team."
          },
          {
            "code": "if (s.partHasDifferentScalingProfile) reasons.push(...)",
            "explanation": "A part that scales very differently justifies its own deployment."
          },
          {
            "code": "return reasons.length ? ... : \"stay a modular monolith\";",
            "explanation": "No reasons means no split. The default is the simpler architecture."
          },
          {
            "code": "console.log(recommendation({ ...signals, partHasDifferentScalingProfile: true }));",
            "explanation": "Prints stay a modular monolith, then consider extracting."
          }
        ]
      },
      {
        "title": "Failure case: partial failure across services vs one transaction",
        "language": "javascript",
        "code": "const stock = { widget: 5 };\nconst orders = [];\n\nfunction inProcess(item) {\n  const snapshot = { stock: stock[item], count: orders.length };\n  try {\n    stock[item] -= 1;\n    orders.push(item);\n    throw new Error(\"payment failed\");\n  } catch (error) {\n    stock[item] = snapshot.stock;\n    orders.length = snapshot.count;\n    return \"rolled back: \" + error.message;\n  }\n}\n\nfunction acrossServices(item) {\n  stock[item] -= 1;\n  try {\n    throw new Error(\"order service timed out\");\n  } catch (error) {\n    return \"stock now \" + stock[item] + \" with no order: \" + error.message;\n  }\n}\n\nconsole.log(inProcess(\"widget\"), stock);\nconsole.log(acrossServices(\"widget\"), stock);",
        "explanation": "inProcess restores state when the payment step fails, simulating a transaction rollback, so stock stays 5. acrossServices decrements stock and then the next call times out, leaving stock at 4 with no order. Simulated, not a real distributed system."
      }
    ],
    "howItWorks": "Start as a modular monolith. Enforce boundaries with folders or packages, public module APIs, and a rule that modules never read each other's tables. Watch for real pressure: deploy conflicts, one hot component, compliance isolation. When you extract, pick the module with the cleanest boundary, give it its own data, put a contract and versioning on its API, add timeouts, retries with idempotency keys and tracing, and only then cut over, keeping the old path until the new one is proven.",
    "whyItExists": "Microservices became popular because very large organizations needed independent teams and scaling. Copying the shape without the scale imports their costs. Naming the cost lets a small team keep shipping speed and still leave a clear path to split later.",
    "whenToUse": "Choose microservices when several teams are blocked by one deploy, a component clearly needs separate scaling or isolation, or a different runtime is unavoidable, and you have the operational maturity: CI/CD, monitoring, tracing and on-call.",
    "whenNotToUse": "Avoid for a small team, a young product with changing boundaries, or a customer who must run the system alone after handover. A modular monolith, or a monolith plus one or two extracted workers, is easier to operate and hand over.",
    "commonMistakes": [
      "Sharing one database between services, which couples them while pretending they are independent.",
      "Splitting before boundaries are understood, then paying to move them repeatedly across network APIs.",
      "Building synchronous call chains many services deep, multiplying latency and failure odds.",
      "Skipping idempotency keys, timeouts and tracing, which turns every partial failure into an incident.",
      "Ignoring the customer's operations capacity: a handover system needs to be runnable by their team."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw a four-module shop (orders, billing, inventory, users) as a modular monolith and mark which calls would become network calls if split, and what could fail in each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the readiness checklist with one more signal and a threshold you can defend, then run it on three realistic scenarios and show the output."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: refactor a small single-file app into modules with a public interface each, and an automated check (a script that greps imports) that fails if one module imports another's internals."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it: simulate timeouts and duplicate delivery between two functions standing in for services. Show an inconsistent state, then fix it with an idempotency key and an outbox-style retry. Report what remains eventually consistent."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write an architecture decision record for \"monolith first\" for a 4-person team: context, options, decision, triggers that would make you revisit (with measurable thresholds), and the extraction plan for the first service."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why not use microservices from the start?",
        "answer": "They add network failures, distributed data consistency, and heavy operations. Early on, boundaries are unclear and a small team gains little. A modular monolith keeps change cheap and still allows later extraction."
      },
      {
        "question": "What is a modular monolith?",
        "answer": "One deployable application whose internals are split into modules with small public interfaces and separate data ownership. It gives most of the design discipline of services without network and deployment cost."
      },
      {
        "question": "How do you tell a distributed monolith?",
        "answer": "Services must deploy together, one change touches several repositories, they share a database, or calls form deep synchronous chains. Independence is missing but the costs remain. Merge the tightly coupled ones."
      },
      {
        "question": "When would you extract a service?",
        "answer": "On evidence: teams blocked by deploys, a component with a different scaling or compliance need, or a failure domain to isolate. I pick the cleanest boundary, give it its own data, and keep a rollback path."
      },
      {
        "question": "A stakeholder says microservices are the modern standard. How do you respond?",
        "answer": "I ask what problem they expect it to solve, and compare the operational cost with the team's capacity. I propose a modular monolith with defined seams and agreed triggers to revisit, so the decision is reversible and not a matter of taste."
      },
      {
        "question": "How do you keep consistency when an operation spans two services?",
        "answer": "Avoid it if possible by keeping related data together. Otherwise use idempotency keys, an outbox, and a saga with compensating steps, and accept that parts are eventually consistent. I design what the user sees in the in-between state."
      }
    ],
    "keywords": [
      "monolith",
      "modular monolith",
      "microservices",
      "boundaries",
      "distributed monolith",
      "idempotency",
      "saga",
      "operational cost"
    ],
    "relatedTopics": [
      "technical-decision-making",
      "knowing-when-not-to-use-ai",
      "architecture-reviews",
      "managing-technical-debt"
    ]
  },
  {
    "id": "balancing-delivery-speed-and-reliability",
    "title": "Balancing delivery speed and reliability",
    "level": "advanced",
    "description": "Technical leadership: shipping quickly while keeping things safe, by choosing where to be careful.",
    "explanation": "**Speed** is how fast a change reaches users. **Reliability** is how often the system does what users expect. They pull against each other: more checks slow a release, and fewer checks let more bugs through. A forward deployed engineer sits in the middle, because the customer wants the feature this week and also cannot afford an outage during their busiest day.\n\nThe mental model is **risk per change**, not speed versus safety as a single dial. Two things set the risk: the **blast radius** (how many users or how much money is hit if it breaks) and **reversibility** (how fast and cleanly you can undo it). A copy change behind a flag is small and reversible, so ship it today. A database migration that rewrites billing rows is large and hard to undo, so slow down, rehearse it and get a second reviewer.\n\nMake the trade-off explicit with numbers. An **SLO** (service level objective) is a target such as 99.5% of requests succeed over 30 days. The **error budget** is what is left over: 0.5% of requests may fail. While budget remains, ship at normal pace. When it is burning too fast, pause risky releases and spend the time on fixes. This turns an argument about feelings into a shared rule the customer agreed to.\n\nMake going fast safer instead of choosing between them:\n- Small releases, so a bad one is easy to locate.\n- **Feature flags**, which switch behaviour on or off without a deploy.\n- **Canary or staged rollout**: 1%, then 5%, then 25%, then 100% of traffic, watching error rate between steps.\n- Automatic or one-command rollback, tested before you need it.\n- Tests concentrated on money, security, personal data and irreversible actions, not spread evenly.\n\n**What actually goes wrong in production**\n- **Everything gets the heavy process.** Every change waits for a full review and a weekly release, the customer loses trust in your speed and starts working around you. Fix: tier changes by risk with a fast lane.\n- **Nothing gets the heavy process.** A late Friday deploy skips staging, breaks a data sync and nobody can roll back because the migration was one-way. Fix: a checklist for irreversible changes (backup, rehearsed rollback, owner on call) and no risky deploys before weekends or customer peaks.\n- **Reliability target nobody agreed on.** The customer expects 100%, you assumed 99%, and the first incident becomes a dispute. Fix: agree the target and what happens when budget runs out early.",
    "analogy": "It is like driving: you go faster on an empty straight road and slow down in fog or near a school. Seat belts and brakes are what let you drive fast at all.",
    "examples": [
      {
        "title": "Error budget and burn rate (runs in Node)",
        "code": "const target = 0.995;\nconst windowDays = 30;\nconst requestsPerDay = 200000;\nconst failedSoFar = 24000;\nconst daysElapsed = 10;\n\nconst totalAllowed = Math.round(requestsPerDay * windowDays * (1 - target));\nconst remaining = totalAllowed - failedSoFar;\nconst burnRate = failedSoFar / daysElapsed / (totalAllowed / windowDays);\n\nconsole.log(\"budget:\", totalAllowed, \"failures\");\nconsole.log(\"remaining:\", remaining);\nconsole.log(\"burn rate:\", burnRate.toFixed(2));\nconsole.log(burnRate > 1 ? \"slow down: freeze risky releases\" : \"ship normally\");",
        "explanation": "A tiny calculator for the rule 'ship normally until the budget burns too fast'. It runs as-is. Burn rate above 1 means you would use up the whole budget before the window ends.",
        "walkthrough": [
          {
            "code": "const target = 0.995;\nconst windowDays = 30;",
            "explanation": "The SLO is 99.5% success over a 30-day window, so 0.5% of requests may fail."
          },
          {
            "code": "const totalAllowed = Math.round(requestsPerDay * windowDays * (1 - target));",
            "explanation": "Total failures you can afford in the window: this is the error budget. Rounding hides floating point noise."
          },
          {
            "code": "const remaining = totalAllowed - failedSoFar;",
            "explanation": "Budget left after the failures seen so far."
          },
          {
            "code": "const burnRate = failedSoFar / daysElapsed / (totalAllowed / windowDays);",
            "explanation": "Actual failures per day divided by the affordable failures per day. 1.0 is exactly on budget."
          },
          {
            "code": "console.log(burnRate > 1 ? \"slow down: freeze risky releases\" : \"ship normally\");",
            "explanation": "The decision rule. Here the burn rate is 2.4, so risky releases pause until it recovers."
          }
        ]
      },
      {
        "title": "Staged rollout that rolls back on errors (failure case, runs in Node)",
        "code": "function rollout(stages, errorRateAt, limit) {\n  for (const percent of stages) {\n    const rate = errorRateAt(percent);\n    console.log(percent + \"% traffic, error rate \" + rate);\n    if (rate > limit) {\n      console.log(\"rollback at \" + percent + \"%\");\n      return { shipped: false, stoppedAt: percent };\n    }\n  }\n  return { shipped: true, stoppedAt: 100 };\n}\n\nconst healthy = (percent) => 0.001;\nconst leaky = (percent) => (percent >= 25 ? 0.04 : 0.002);\n\nconsole.log(rollout([1, 5, 25, 100], healthy, 0.01));\nconsole.log(rollout([1, 5, 25, 100], leaky, 0.01));",
        "explanation": "Traffic moves up in stages and each stage is checked against an error limit. The second run simulates a bug that only shows at 25% load: it is caught before reaching everyone, which is the point of a canary."
      }
    ],
    "howItWorks": "Classify the change first: blast radius and reversibility. Low and reversible goes through the fast lane (tests, quick review, flag, deploy). High or irreversible goes through the careful lane (design note, rehearsed rollback, staged rollout, named owner watching).\n\nThen watch what the customer feels (error rate, latency, failed jobs, tickets) against the SLO. Healthy budget: keep the pace. Burning fast: stop risky feature work and fix reliability. After an incident, write a blameless review and turn the lesson into a test, check or alert.",
    "whyItExists": "Customers judge you on both: did it arrive in time, and did it stay up. Without an explicit trade-off, teams drift to reckless demos that break in production or slow perfectionism that misses the business window.",
    "whenToUse": "Use risk-tiered releases and an agreed SLO on any customer-facing integration that outlives your engagement, especially around money or personal data. Use error budgets once there is enough traffic to measure.",
    "whenNotToUse": "Do not build staged rollouts and budget dashboards for a throwaway prototype or a one-off script; a manual check and a backup is enough. Do not use an error budget as an excuse to ignore a single severe incident, such as a data leak, that no percentage can excuse.",
    "commonMistakes": [
      "Applying the same heavy process to every change, so cheap reversible fixes wait as long as dangerous ones.",
      "Skipping the rollback plan because the change is 'small'. Small changes to shared data or integrations are often the ones you cannot undo.",
      "Setting a target like 100% uptime. It is unreachable, and it makes every incident a crisis instead of a managed cost.",
      "Treating feature flags as free: old flags pile up and need an owner and a removal date.",
      "Deploying right before the customer's peak period or your own time off, when nobody can watch the result.",
      "Measuring server uptime instead of what the customer feels (failed orders, slow searches)."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify as fast or careful lane, citing blast radius and reversibility: a UI typo fix, a new billing column, a prompt tweak behind a flag, rotating an API key, deleting old customer records."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the calculator to take daily failure counts and print the first day the burn rate exceeds 1. Test a steady and a spiking series."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: add a feature flag and staged rollout (hash of user id picks the percentage) to a small API you built, and write down the rollback trigger."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: ship a bug that only appears above 25% load or only for one customer segment, and a migration without a rollback. See whether your checks catch each. Record what caught each and what you would add."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page release policy for a customer engagement: the SLO and how it is measured, the two lanes with example changes, the rollback owner, no-deploy windows, and what happens when the error budget is spent."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is an error budget and how does it help a team decide when to ship?",
        "answer": "It is the amount of unreliability the SLO allows, for example 0.5% failed requests over 30 days. While budget remains you ship normally; when it burns too fast you pause risky releases and fix reliability. It replaces opinion with a rule both engineering and the customer agreed to."
      },
      {
        "question": "How do you decide whether a change needs the careful process?",
        "answer": "I ask two questions: how many users or how much money is affected if it breaks, and how fast can I undo it. High blast radius or hard to reverse, such as billing data, security settings, deletes or migrations, gets rehearsal, review and staged rollout. Everything else gets a fast lane, so the careful process stays credible."
      },
      {
        "question": "The customer demands a feature by Friday and your tests are thin. What do you do?",
        "answer": "I offer options instead of a flat yes or no: ship a reduced scope that I can test well, or ship the full thing behind a flag to a small group first. I state the risk plainly. For money or personal data I hold the line on checks and move fast on the rest."
      },
      {
        "question": "What is a canary release and what can it miss?",
        "answer": "You send a small share of traffic to the new version, watch error rate and latency, then widen in steps. It catches bugs that appear under real traffic. It can miss rare inputs, slow effects such as gradual data corruption, and segments absent from the canary."
      },
      {
        "question": "A deploy caused an incident. What happens next?",
        "answer": "Restore service first, usually by rolling back, and tell the customer what is known. Then a blameless review: timeline, root cause, what let it through, ending in concrete changes with owners. Blame teaches people to hide problems."
      },
      {
        "question": "How do you keep a team from drifting to 'always slow' or 'always fast'?",
        "answer": "I make the trade-off visible: tiered lanes, an SLO and a budget, and a review of incidents against how fast we are shipping. Budget always full and we are slow: loosen. Always empty: invest in safety."
      }
    ],
    "relatedTopics": [
      "risk-assessment",
      "technical-decision-making",
      "communicating-trade-offs",
      "managing-technical-debt"
    ],
    "keywords": [
      "SLO",
      "error budget",
      "canary release",
      "feature flag",
      "rollback",
      "blast radius",
      "reliability"
    ]
  },
  {
    "id": "owning-outcomes-rather-than-tasks",
    "title": "Owning outcomes rather than tasks",
    "level": "advanced",
    "description": "Technical leadership: caring whether the customer's problem is solved, not only whether your tickets are closed.",
    "explanation": "A **task** is something you were asked to do: build an endpoint, write a prompt, set up a pipeline. An **outcome** is the change the customer needs: support tickets answered faster, invoices matched without manual work, a team that actually uses the new tool. You can finish every task and still miss the outcome, for example when the integration works but nobody trusts it and the old spreadsheet stays in use.\n\nOwning an outcome has four parts:\n1. **Know the goal and how it is measured.** Ask 'how will we know this worked?' in the first week and write the metric down with the customer.\n2. **Look beyond your ticket.** If bad source data, a missing permission or an unconvinced user group threatens the goal, it is your problem to raise, even if it is not yours to fix.\n3. **Follow through after launch.** Check the metric, watch real usage, talk to users and close the gaps.\n4. **Hand over so it lasts.** Docs, a runbook, training and a named customer owner, because the outcome has to survive your departure.\n\nOwnership does not mean doing everything yourself or ignoring scope. It means being **accountable for the result and honest about it**. You still negotiate scope, say no, and escalate. The difference is that when you say 'this ticket is done but the goal is at risk', you also bring the problem, the options and a recommendation.\n\nA useful tool is a short **outcome brief**: goal, target, baseline, people who must change, risks and a check date. Tasks hang off it, so you can question one that no longer moves the metric.\n\n**What actually goes wrong in production**\n- **Done but unused.** The feature ships, adoption stays at 12 users out of 40. Cause: no one trained the team or asked what they needed. Fix: measure adoption, sit with users, adjust the workflow, not just the code.\n- **Metric gaming.** You hit 'tickets auto-resolved 30%' by closing tickets the customer reopens. Fix: add a counter-metric such as reopen rate.\n- **Silent dependency.** The data owner leaves, the sync breaks a month after handover and nobody notices. Fix: monitoring with a named customer owner, a runbook, and a scheduled 30-day check-in.",
    "analogy": "A task is cooking the dish from the recipe. An outcome is the guest leaving full and happy, so you also notice that they are allergic to nuts and that nobody set the table.",
    "examples": [
      {
        "title": "Outcome brief as a template (YAML)",
        "language": "yaml",
        "code": "goal: Cut support first-response time for billing questions\nmetric:\n  name: median first response (minutes)\n  baseline: 95\n  target: 30\n  checked_on: 2026-03-01\ncounter_metric: reopen rate stays under 10%\nusers_who_must_change:\n  - billing support team (8 people)\nrisks:\n  - invoice data is a day old\n  - team lead has not agreed to use suggested replies\nhandover:\n  owner: support operations manager\n  runbook: written and reviewed\n  training: 2 sessions held\ntasks:\n  - invoice lookup tool\n  - reply drafting prompt\n  - dashboard for the metric",
        "explanation": "A template, not runnable code. Fill it in during week one and review it with the customer. Notice that tasks are last and hang off the goal, and that the risks include people, not only technology.",
        "walkthrough": [
          {
            "code": "goal: Cut support first-response time for billing questions",
            "explanation": "State the result the customer cares about, in their words, not the feature you will build."
          },
          {
            "code": "metric:\n  name: median first response (minutes)\n  baseline: 95\n  target: 30",
            "explanation": "A measurable target with today's baseline, so progress and success are not arguments."
          },
          {
            "code": "counter_metric: reopen rate stays under 10%",
            "explanation": "A second number that stops you hitting the target by cheating, such as closing tickets early."
          },
          {
            "code": "users_who_must_change:\n  - billing support team (8 people)",
            "explanation": "Outcomes need behaviour change. Naming the people makes adoption part of the plan."
          },
          {
            "code": "handover:\n  owner: support operations manager",
            "explanation": "A named customer owner and a runbook are what keep the result alive after you leave."
          }
        ]
      },
      {
        "title": "Checking the outcome after launch (failure case, runs in Node)",
        "code": "function checkOutcome(goal, measured) {\n  const gaps = [];\n  for (const [metric, target] of Object.entries(goal)) {\n    const actual = measured[metric];\n    if (actual === undefined) gaps.push(metric + \": not measured\");\n    else if (actual < target) gaps.push(metric + \": \" + actual + \" < \" + target);\n  }\n  return gaps.length ? { solved: false, gaps } : { solved: true, gaps };\n}\n\nconst goal = { weeklyActiveUsers: 40, ticketsAutoResolvedPct: 30, handoverDocsDone: 1 };\nconsole.log(checkOutcome(goal, { weeklyActiveUsers: 12, ticketsAutoResolvedPct: 35 }));\nconsole.log(checkOutcome(goal, { weeklyActiveUsers: 45, ticketsAutoResolvedPct: 31, handoverDocsDone: 1 }));",
        "explanation": "Compares measured values to the goal and lists the gaps. The first call models a launch that is technically done but not an outcome: adoption is low and the handover docs were never measured. Missing data counts as a gap on purpose, so unknowns do not look like success."
      }
    ],
    "howItWorks": "Start with the brief: goal, metric, baseline, target, people, risks. Break it into tasks and track tasks as usual, but review the metric at a fixed cadence, weekly during rollout and again 30 days after handover.\n\nWhen a task is finished, ask whether the metric moved. If not, find out why: wrong problem, wrong workflow, bad data, unconvinced users. Raise it with the customer early with evidence and options. Close the engagement only when the target is met or both sides agree to change it, and the customer owner can run the thing without you.",
    "diagram": "goal + metric --> tasks --> ship --> measure\n       ^                              |\n       |        gap?  <---------------+\n       |         |\n       +-- adjust (scope, training, data) --> handover + 30-day check",
    "whyItExists": "Customers pay for results, not tickets. Engineers who stop at 'it works' leave unused features and fragile integrations. Ownership is also what lets a small embedded team be trusted with large problems.",
    "whenToUse": "Use outcome ownership on every customer engagement, and especially on AI and automation work, where a demo can succeed while real adoption fails. Apply it from week one, not at the end.",
    "whenNotToUse": "Do not own results you cannot influence, such as the customer's sales numbers; own the part you affect and say so. Do not use 'outcome' to expand scope silently.",
    "commonMistakes": [
      "Never asking how success will be measured, then arguing about whether it succeeded.",
      "Treating launch day as the finish line and skipping the follow-up check.",
      "Picking a single easy metric that can be gamed, with no counter-metric.",
      "Fixing symptoms outside your ticket quietly instead of raising them, which hides the real risk from the customer.",
      "Handing over code without a named customer owner, a runbook or training.",
      "Confusing ownership with doing everything yourself instead of getting the right people involved."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For three tasks (build a chatbot, set up a data sync, write a report generator), write the outcome each might serve and one metric that would show it worked."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write an outcome brief in the template format for a small project of your choice. Then extend the Node checker to read the goal from a JSON file and exit with a non-zero code when any gap exists."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take a tool you built for someone, a teammate or a friend, and ask them how they use it. Measure real usage for a week, find one gap between 'done' and 'used', and ship one change that closes it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: pick a metric, then list three ways to hit it without helping the customer. Add a counter-metric for each. Also simulate a data owner leaving and check whether your runbook and monitoring would reveal the failure."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page handover document for an integration: goal and metric, how to check health, what breaks and how to fix it, who owns it, who to call, and a 30-day check-in date. Have someone who did not build it follow it."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between a task and an outcome?",
        "answer": "A task is an action you are asked to do; an outcome is the result the customer needs, measured in their terms. You can finish all tasks and miss the outcome, for instance a working feature nobody uses. I use outcomes to decide which tasks matter and when I am done."
      },
      {
        "question": "How do you find out what the outcome is when the customer only gives you a feature request?",
        "answer": "I ask what problem it solves, who has it, how it is handled today and how we would know it is fixed, then turn that into a number with a baseline and target. The real need often differs from the request."
      },
      {
        "question": "You finish your ticket but notice the goal is at risk because of bad source data. What do you do?",
        "answer": "I raise it now with evidence, impact, options (clean the data, narrow scope, accept lower accuracy) and a recommendation. I do not quietly work around it or wait for the end, and I find the owner if it is outside my remit."
      },
      {
        "question": "How do you avoid gaming a metric?",
        "answer": "Pair every target with a counter-metric that exposes the cheat, such as reopen rate next to resolution rate, and check qualitative feedback too. I also explain the intent of the metric to the customer, so we optimize the goal and not the number."
      },
      {
        "question": "What does a good handover contain?",
        "answer": "A named customer owner, a runbook for health checks and common failures, access and credentials documented properly, training for the users and operators, and a scheduled check-in after 30 days. The test is whether someone who did not build it can run it."
      },
      {
        "question": "How is ownership different from scope creep?",
        "answer": "Ownership means being accountable for the result and surfacing what threatens it; scope creep is quietly doing extra work nobody agreed to. When ownership shows a need for more work, I bring it to the customer as a decision with cost and benefit, and we change scope openly."
      }
    ],
    "relatedTopics": [
      "project-planning",
      "cross-functional-collaboration",
      "managing-competing-priorities",
      "communicating-trade-offs"
    ],
    "keywords": [
      "ownership",
      "outcomes",
      "success metric",
      "handover",
      "adoption",
      "follow-through",
      "counter-metric"
    ]
  }
];
