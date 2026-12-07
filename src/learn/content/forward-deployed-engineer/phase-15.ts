import type { Topic } from "../../types/content";

export const phase15Topics: Topic[] = [
  {
    "id": "understanding-customer-businesses",
    "title": "Understanding customer businesses",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): learn how the customer makes money, where they lose it, and which numbers they trust, before touching their systems.",
    "explanation": "A **business model** is how an organisation turns effort into money: who pays, for what, and what it costs to deliver. As a forward deployed engineer you are paid to move a business number, not to ship code. If you do not know which numbers matter, you will build something clever that nobody can justify keeping.\n\nFour things to learn early:\n- **Revenue model**: subscription, per order, per seat, fees, contracts.\n- **Cost drivers**: the biggest costs are usually people-hours, errors (refunds, rework) and delays.\n- **Key metrics**: the numbers leadership reviews weekly, and who owns each. A **baseline** is the current value of a metric before you change anything; without one you cannot show improvement.\n- **Constraints and politics**: regulation, seasonality, budget cycles, and who can say yes or no.\n\nMental model: translate in both directions. Customer language (\"reconciliation takes forever\") becomes a measurable problem (hours per week, error rate). Your technical result (\"we automated matching\") becomes a business outcome (\"close the books two days earlier\"). Use the customer's own vocabulary and metric names, not yours.\n\nSources, cheapest first: public site and docs, any annual report or pricing page, then short conversations with people at different levels. An executive tells you strategy and which metrics they are judged on; a manager tells you where the team loses time; an operator tells you what really happens. They often disagree, and the disagreement is data.\n\n**What actually goes wrong in production:**\n- **You optimise a metric nobody owns.** The project works but no one cares. Fix: for each target metric, name a business owner and the baseline before design starts.\n- **Researching for weeks instead of asking.** Fix: time-box desk research to a day, write down your open questions, and ask.\n- **Only the sponsor was interviewed.** The operators then reject the tool because it ignores their exceptions. Fix: talk to at least one person who does the work daily.",
    "analogy": "Like a doctor who asks about your job, sleep and diet before prescribing: the same symptom needs a different treatment in a different life.",
    "examples": [
      {
        "title": "Turn a business summary into numbers",
        "language": "javascript",
        "code": "const business = {\n  ordersPerMonth: 12000,\n  revenuePerOrder: 40,\n  refundRate: 0.06,\n  supportMinutesPerOrder: 3,\n  supportCostPerHour: 30,\n};\n\nconst revenue = business.ordersPerMonth * business.revenuePerOrder;\nconst refunds = revenue * business.refundRate;\nconst supportCost =\n  (business.ordersPerMonth * business.supportMinutesPerOrder / 60) * business.supportCostPerHour;\n\nconsole.log(\"Revenue:\", revenue);\nconsole.log(\"Refund cost:\", refunds);\nconsole.log(\"Support cost:\", supportCost);\nconsole.log(\"Refunds are\", (refunds / supportCost).toFixed(1), \"x support cost\");",
        "explanation": "Plain arithmetic, not a model: it shows how fast a business picture becomes a priority. The figures are invented; use the customer's own.",
        "walkthrough": [
          {
            "code": "const business = { ordersPerMonth: 12000, revenuePerOrder: 40, ... };",
            "explanation": "Capture the facts from interviews as plain data. Every figure should have a source you can name."
          },
          {
            "code": "const revenue = business.ordersPerMonth * business.revenuePerOrder;",
            "explanation": "Revenue is the base everything else is compared with."
          },
          {
            "code": "const refunds = revenue * business.refundRate;",
            "explanation": "Errors have a price. Refunds are money lost to a process failure."
          },
          {
            "code": "const supportCost = (orders * minutes / 60) * costPerHour;",
            "explanation": "Convert time into money using one agreed hourly cost, so different problems compare."
          },
          {
            "code": "console.log(\"Refunds are\", ..., \"x support cost\");",
            "explanation": "The surprise (refunds cost more than support) redirects the project. Check such findings with the customer before acting."
          }
        ]
      },
      {
        "title": "Check a claimed benefit before it enters the plan",
        "language": "javascript",
        "code": "function checkValueClaim(claim) {\n  const problems = [];\n  if (claim.baseline === undefined) problems.push(\"no baseline measured\");\n  if (!claim.metric) problems.push(\"no metric named\");\n  if (claim.unit !== claim.baselineUnit) problems.push(\"units differ: \" + claim.unit + \" vs \" + claim.baselineUnit);\n  if (claim.owner === undefined) problems.push(\"no business owner for the metric\");\n  return problems.length ? { ok: false, problems } : { ok: true };\n}\n\nconst claims = [\n  { metric: \"refund rate\", baseline: 0.06, unit: \"ratio\", baselineUnit: \"ratio\", owner: \"Head of Ops\" },\n  { metric: \"faster support\", unit: \"minutes\", baselineUnit: \"hours\" },\n];\nfor (const claim of claims) console.log(claim.metric, JSON.stringify(checkValueClaim(claim)));",
        "explanation": "Runs as written. A value claim needs a named metric, a baseline, matching units and an owner. The second claim fails all of that, which is how vague goals look in real kickoff notes."
      }
    ],
    "howItWorks": "Spend a day on public material, then hold three or four short interviews (one executive, one manager, one operator, one person from finance or ops analytics). Ask: how do you make money, what costs the most, which numbers do you review, what would you fix first. Write a one-page brief: what they sell and to whom, the cost drivers, three to five metrics with owner and baseline, known constraints, and open questions. Send it back to the customer to correct. Their corrections are the most valuable output.",
    "whyItExists": "Technical work only matters if it moves something the business measures. Customers rarely state the real goal as a number, so you derive it. The alternative, building what you are first asked for, produces features that are accepted politely and unused.",
    "whenToUse": "At the start of every engagement, again when a new department joins, and before any estimate or demo. Revisit the brief when priorities shift, such as a new quarter or a leadership change.",
    "whenNotToUse": "Do not turn it into weeks of research before speaking to anyone, and do not demand a full business analysis for a small, well-bounded fix the customer already priced. Learn enough to ask good questions, then ask.",
    "commonMistakes": [
      "Jumping to tools and code before knowing which metric the work should move.",
      "Interviewing only the sponsor and never the people who do the work.",
      "Accepting a goal like \"faster\" or \"better\" with no baseline, unit or owner.",
      "Using your own jargon, so the customer nods without agreeing.",
      "Treating public marketing claims as how the business actually runs.",
      "Writing the brief once and never sending it back for correction."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Pick any company you know. In four bullets state: who pays, for what, the biggest cost driver and one metric leadership likely watches. Mark which parts you are guessing."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the unit-economics script with a second scenario (for example a 20 percent drop in refund rate) and print the monthly saving. State which input you are least sure about."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: choose a local shop or a public SaaS company and write the one-page business brief (revenue model, cost drivers, three metrics with owner and baseline, constraints, five open questions)."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: write a brief where the sponsor's metric contradicts what an operator says. Plan the three questions you would ask to find which is true, and how you would present the conflict without blaming anyone."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page discovery checklist you could reuse: sources to read, roles to interview, questions per role, the brief template, and the stop rule for when you have learned enough."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why learn the business before the technology?",
        "answer": "Because value is measured in business terms, and the same technical task can be worth a lot or nothing depending on the metric it moves. Knowing the model lets you choose the problem, justify the work and recognise when a requested feature will not help."
      },
      {
        "question": "What is a baseline and why does it matter?",
        "answer": "It is the current value of a metric before your change, measured the same way you will measure afterwards. Without it, any improvement claim is an opinion, and a good result can look like nothing."
      },
      {
        "question": "The sponsor asks for an AI chatbot. How do you respond in discovery?",
        "answer": "I treat it as a proposed solution and ask what problem it solves, who has it, how often and what it costs today. The real need may be search, a workflow fix or a report. I keep the chatbot as an option and compare it to the measured problem."
      },
      {
        "question": "How do you build trust with operators who fear automation?",
        "answer": "Spend time watching their work, learn their exceptions and credit their knowledge in the design. Show how the tool removes the tedious part and keeps them in control. People defend a process they were never asked about."
      },
      {
        "question": "You have three days. What do you produce?",
        "answer": "A one-page brief with revenue model, cost drivers, three to five metrics with baselines and owners, constraints and open questions, reviewed by the customer. Anything deeper waits until we pick a problem."
      },
      {
        "question": "Two executives name different top metrics. What do you do?",
        "answer": "Do not pick silently. Write both with their owners, find what each metric is trading off, and ask the sponsor to rank them or confirm that both matter. Documenting the decision protects the project later."
      }
    ],
    "relatedTopics": [
      "customer-discovery",
      "identifying-business-pain-points",
      "requirement-gathering",
      "measuring-business-outcomes"
    ],
    "keywords": [
      "business model",
      "baseline",
      "metrics",
      "cost drivers",
      "stakeholders",
      "discovery",
      "unit economics"
    ]
  },
  {
    "id": "customer-discovery",
    "title": "Customer discovery",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): run a structured set of conversations to find the real problem, who owns it and what success means, before anyone proposes a solution.",
    "explanation": "**Customer discovery** is the work of finding out what the customer actually needs, through conversations and observation, before you design or build. The word that matters is *actually*. A customer's first message is almost never the problem. It is usually a **proposed solution** (\"we need a chatbot\"), a **symptom** (\"support is slow\") or a **fashion** (\"leadership wants AI\"). Your job as a forward deployed engineer (FDE, an engineer embedded with a customer) is to walk back from that sentence to the problem underneath it.\n\nSome terms used throughout:\n- **Stakeholder**: anyone affected by or able to affect the project.\n- **Buyer** (or sponsor): holds the budget and decides if the project continues. Cares about outcomes and risk.\n- **User**: lives with the system daily. Knows the real workflow, the workarounds and the data quirks.\n- **Owner** (or operator): runs, secures and approves changes to the systems you will touch. Can say no, or just stay slow.\n- **Pain point**: a specific, repeated, costly thing that goes wrong.\n- **Job to be done**: the outcome a person is trying to achieve, regardless of tool.\n\nThe mental model is a funnel with two directions. First you **diverge**: gather stories from many people, including ones that contradict each other. Then you **converge**: group them into themes, name the one or two problems worth solving, and agree on how success will be measured. Skipping divergence gives you the sponsor's opinion. Skipping convergence gives you a pile of notes and a project with no focus.\n\nThe core technique is to **ask about the past, not the future**. \"Would you use a dashboard?\" invites a polite yes. \"Tell me about the last time you needed that number and how you got it\" produces facts: who was involved, which tool, how long it took, what went wrong. People are poor at predicting their own behaviour and good at describing what already happened. Three follow-ups carry most interviews: \"What happened next?\", \"What did that cost you (time, money, a customer)?\" and \"What have you already tried?\". If nothing was tried, the problem may not hurt enough to fix.\n\nA usable discovery loop:\n1. **Map people**: list the buyer, 3 to 6 users, the system owner, security/compliance and anyone who will inherit the system. Ask your sponsor who is missing.\n2. **Plan** each interview: one goal, 5 to 8 open questions, 30 to 45 minutes.\n3. **Interview and observe**: ask for a screen share of the real process, not a slide about it. Watching reveals the spreadsheet on the second monitor that nobody mentioned.\n4. **Write up within a day**: facts, direct quotes, numbers, open questions. Mark each item as *observed*, *reported* or *assumed*.\n5. **Synthesize**: cluster notes into themes, count how many people raised each, and note conflicts.\n6. **Play back** a one-page summary and let the customer correct it. The correction is often the most valuable conversation.\n\nDiscovery has an **exit criterion**. You are done when you can state, in one paragraph the customer agrees with: the problem, who has it, how often it happens, what it costs today, what \"better\" looks like as a measurable number, and what is out of scope. That paragraph is the input to requirement gathering. If you cannot write it, you are not done. If you could write it after the first call, do not hold ten more interviews to feel thorough.\n\n**What actually goes wrong in production** (discovery failures surface later as rework, so treat them as production incidents):\n- **Solution masquerading as problem.** The customer asks for \"an AI agent for support\" and you build it. Eight weeks later you learn 70% of tickets are password resets that a self-service link would remove. Fix: when you hear a solution, ask \"what would that let you do that you cannot do today?\" until you reach an outcome.\n- **Talking only to the sponsor.** The VP describes the process as designed. The agents describe a different one with five manual workarounds. Fix: require at least two interviews with daily users, and shadow one real work session.\n- **The loud stakeholder wins.** One senior person's pet need dominates while a quieter, higher-volume problem is ignored. Fix: count frequency and cost per theme, and show the numbers.\n- **Hidden veto.** Security or a data owner appears in week six and blocks access. Fix: interview them in week one, and ask every interviewee \"who else needs to say yes?\".\n- **Notes lost, memory edited.** Three weeks on, nobody agrees what was promised. Fix: written playback after every meeting, sent to attendees, kept in a shared place.\n\nTrade-offs and judgment. Discovery costs the customer's time, and busy people resent long interview programs, so keep each conversation short and make every question earn its place. In a small engagement, discovery may be two conversations and an afternoon of shadowing. In a regulated enterprise it may take weeks because of access and approvals. Also remember that you are a participant, not a neutral observer: your face, your questions and your enthusiasm shape answers. Stay curious, do not pitch during interviews, and keep a list of your own assumptions so you can test them.",
    "analogy": "Like a doctor taking a history before prescribing: the patient says 'I need antibiotics', and a good doctor asks what happened, when it started and what has been tried before deciding what is actually wrong.",
    "examples": [
      {
        "title": "Question linter: spot leading questions before the interview (runnable Python)",
        "language": "python",
        "code": "LEADING = (\"would you\", \"do you want\", \"don't you\", \"wouldn't you\", \"isn't it\", \"do you like\")\nPAST = (\"tell me about\", \"walk me through\", \"what happened\", \"what did\", \"how do you\")\n\n\ndef lint(question):\n    if not isinstance(question, str) or not question.strip():\n        raise ValueError(\"question must be a non-empty string\")\n    low = question.lower().strip()\n    if low.startswith(LEADING):\n        return \"leading: asks for an opinion on your idea\"\n    if low.startswith(PAST) or \"last time\" in low:\n        return \"ok: asks about real past behaviour\"\n    if low.startswith(\"why\"):\n        return \"careful: sounds like blame, try 'what led to'\"\n    return \"unclear: rewrite as a story question\"\n\n\nquestions = [\n    \"Would you like a dashboard?\",\n    \"Walk me through the last time a refund went wrong.\",\n    \"Why do you still use spreadsheets?\",\n    \"Reports?\",\n]\nfor q in questions:\n    print(q, \"->\", lint(q))\n\ntry:\n    lint(\"   \")\nexcept ValueError as error:\n    print(\"rejected:\", error)",
        "explanation": "A tiny heuristic that flags opinion-seeking questions and accepts story-style ones. It is deliberately crude (it only looks at how a question starts), so treat it as a prompt for your own judgement, not a verdict. Bad input is rejected loudly instead of silently returning a result.",
        "walkthrough": [
          {
            "code": "LEADING = (\"would you\", \"do you want\", \"don't you\", \"wouldn't you\", \"isn't it\", \"do you like\")",
            "explanation": "Openings that ask the customer to agree with your idea. They produce polite yeses, not evidence."
          },
          {
            "code": "PAST = (\"tell me about\", \"walk me through\", \"what happened\", \"what did\", \"how do you\")",
            "explanation": "Openings that ask for real behaviour and stories, the pattern good discovery questions follow."
          },
          {
            "code": "if not isinstance(question, str) or not question.strip():\n    raise ValueError(\"question must be a non-empty string\")",
            "explanation": "Validate at the edge: an empty question is a bug in your plan, so fail fast instead of returning a misleading label."
          },
          {
            "code": "if low.startswith(LEADING):\n    return \"leading: asks for an opinion on your idea\"",
            "explanation": "Leading questions are checked first so a question like 'Would you like to walk me through...' is still caught."
          },
          {
            "code": "if low.startswith(\"why\"):\n    return \"careful: sounds like blame, try 'what led to'\"",
            "explanation": "'Why do you still use spreadsheets?' sounds like an accusation and makes people defensive. 'What led to using spreadsheets?' gets the same facts."
          },
          {
            "code": "for q in questions:\n    print(q, \"->\", lint(q))",
            "explanation": "Run your whole interview plan through it before the call. Rewrite anything flagged."
          }
        ]
      },
      {
        "title": "Interview notes template (markdown, not executable)",
        "language": "markdown",
        "code": "# Interview: Dana Ruiz, Support Team Lead\nDate: 2026-03-04 | Duration: 40 min | Interviewer: you | Role: USER\nGoal: understand how refund requests are handled today\n\n## Facts (observed or reported)\n- [observed] Agent copies order ID from email into 3 tools\n- [reported] ~400 refund requests/week; median 22 min each\n- [reported] Refunds over 200 USD need a manager click\n\n## Quotes\n> \"I spend half my day finding out what the customer already told us.\"\n\n## Numbers to verify\n- 400/week: ask finance for the export\n\n## Assumptions (mine, untested)\n- Most refunds follow one of 3 patterns\n\n## Open questions\n- Who approves policy changes? (ask Omar, ops)\n\n## Follow-ups / people to meet\n- Omar Haddad (ops), Priya (IT, owns order API)",
        "explanation": "Notes are only useful if you can later tell what was seen, what was claimed and what you guessed. Separate those labels from the start. Send the facts section to the interviewee the same day as a playback."
      },
      {
        "title": "Worked conversation: from a solution to a problem (transcript, not executable)",
        "language": "text",
        "code": "Customer (VP Ops): We need an AI agent to handle support.\nFDE: Helpful. What would that let you do that you can't today?\nVP: Cut our response time. It's 9 hours.\nFDE: Walk me through the last ticket that took a long time.\nVP: I'd have to ask the team.\nFDE: Could I sit with an agent for an hour?\n\n[Shadowing the next day, Dana, support agent]\nDana: This one is waiting on Finance for a refund check.\nFDE: How often does that happen?\nDana: Maybe a third of tickets. Finance replies in a day.\nFDE: And the rest?\nDana: Mostly 'where is my order'. I look it up in two systems.\n\n[Playback to VP]\nFDE: About a third of delay is waiting on Finance, and a large share is order-status lookups.\nVP: Finance? I didn't know that. Let's fix status lookups first, then the Finance handoff.",
        "explanation": "The request was a solution (an agent) tied to a vague symptom (9 hours). One past-behaviour question and one hour of shadowing exposed two different problems with different fixes. The playback let the sponsor change the plan with evidence rather than opinion. Numbers here are illustrative."
      }
    ],
    "howItWorks": "Discovery runs as a loop of **plan, listen, record, synthesize, play back**. Before each conversation you write the goal of the call in one sentence (for example \"learn how refunds flow from request to payout\") and pick questions that serve it. During the call you spend about 80% of the time listening, use silence, and follow interesting threads with \"tell me more\". Afterwards you turn raw notes into labelled facts within 24 hours, while memory is fresh.\n\nSynthesis is mechanical. Put every fact, quote and pain on a card, group cards by theme, then rank themes by **frequency** (how many people), **cost** (time, money, risk per occurrence) and **fixability** (could a software change plausibly help). Conflicts between interviewees are data: write both versions down and resolve them by observation or by asking a third person.\n\nThe output of discovery is a short artifact the customer signs off on: the problem statement, the stakeholder map, the ranked themes with evidence, the baseline numbers (current time per task, volume, error rate), and the list of open risks. Those baselines matter later because you cannot show improvement without a measured \"before\".",
    "diagram": "  Sponsor ask: \"we need an AI agent\"\n          v\n  +-----------------+     +-----------------+\n  | map stakeholders|---->| plan interviews |\n  +-----------------+     +--------+--------+\n                                   |\n                                   v\n  +-----------------+     +-----------------+\n  | shadow + listen |<----| interview       |\n  +--------+--------+     +-----------------+\n           |\n           v\n  +-----------------+     +-----------------+\n  | write up, label |---->| themes + numbers|\n  +-----------------+     +--------+--------+\n                                   |\n                                   v\n                       +-------------------+\n                       | playback + sign-off|\n                       +-------------------+",
    "whyItExists": "Projects fail far more often from solving the wrong problem than from bad code, and the cost of finding that out grows every week you build. Customers rarely lack intelligence; they lack the vantage point to separate symptom from cause, and the people who know the real process are rarely the people who ordered the project. Discovery is the cheapest insurance against building something technically fine that nobody uses. The alternative, building from the first request, is faster to start and slower to finish.",
    "whenToUse": "At the start of every engagement, whenever a request is phrased as a solution or a buzzword, and whenever a new team or department joins the scope. Run a lighter loop again when metrics stop moving after launch, because the real problem may sit next to the one you fixed. It is also the right move when two stakeholders describe the same process differently.",
    "whenNotToUse": "Do not rerun full discovery when the problem, users and success metric are already written down and agreed; go to requirement gathering or a proof of concept. Do not turn it into weeks of interviews when a short observation session would answer the question. And do not use discovery to delay a decision the customer has already made for a good reason, such as a compliance deadline; there, focus on constraints instead.",
    "commonMistakes": [
      "Pitching your solution during interviews, which turns the customer into an audience and corrupts their answers.",
      "Asking leading or hypothetical questions (\"Wouldn't a bot help?\") and recording the yes as evidence.",
      "Interviewing only the buyer, then discovering at launch that users have a different workflow.",
      "Relying on memory instead of written notes, so promises and numbers drift between meetings.",
      "Treating a loud opinion as a frequent problem without counting how often it actually happens.",
      "Never asking \"who else needs to approve or be informed?\", so security or data owners surface late as blockers.",
      "Skipping the playback, so misunderstandings survive into the requirements document."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify each as solution, symptom or problem and rewrite it as a past-behaviour question: (a) \"We need a chatbot\", (b) \"Reports take forever\", (c) \"Agents re-enter the same order ID into three tools\". Explain which one you would pursue first and why."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the question linter: add 10 more leading-question openings, make it also flag questions longer than 25 words and questions containing 'and' (double-barrelled). Write 6 test questions and print the results."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a logistics company wants 'AI to predict late deliveries'. Build a discovery plan: stakeholder map (5 roles), three 30-minute interview guides with a goal and 5 questions each, one shadowing session plan, and the exit-criterion paragraph with blanks for the numbers you still need."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: role-play with a colleague who plays a sponsor who (1) insists on a solution, (2) refuses to let you meet users, (3) gives contradictory numbers, and (4) mentions security only at the end. Record what you did at each point, what worked, and rewrite your plan so each failure is caught in week one."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page discovery playbook for your team: who to interview and in what order, the question bank, the note format with observed/reported/assumed labels, the playback template, the exit criterion, and a table of the five failure scenarios with the signal that tells you it is happening."
      }
    ],
    "interviewQuestions": [
      {
        "question": "A customer says 'we need an AI agent'. What do you do first?",
        "answer": "Treat it as a proposed solution and ask what it would let them do that they cannot today, then ask for the most recent concrete example of that pain. I would shadow a real session and measure the baseline before agreeing on any technology. The agent may still be right, but I want the problem and a number first."
      },
      {
        "question": "Why prefer questions about the past over questions about the future?",
        "answer": "People are unreliable at predicting their own behaviour but good at recounting what happened. A story gives me who, which tool, how long and what it cost, while 'would you use it?' gives me politeness. Past behaviour is evidence; future intent is opinion."
      },
      {
        "question": "Who do you talk to and why?",
        "answer": "The buyer for outcomes and constraints, daily users for the true workflow, system owners for access and change rules, and security or compliance early because they can block delivery. I also ask each person who else I should meet, which usually reveals a missing stakeholder."
      },
      {
        "question": "Two stakeholders describe the process differently. What now?",
        "answer": "I record both versions without picking a side, then resolve it by observation: shadow the process or look at real tickets or logs. If it is still unclear, I bring both into one short conversation. The conflict itself often shows an undocumented exception or a team that works around the official process."
      },
      {
        "question": "How do you know discovery is finished?",
        "answer": "When I can write one paragraph the customer agrees with: the problem, who has it, how often, what it costs now, a measurable target and what is out of scope. If I can't, I'm missing information. If I could after one call, further interviews are theatre."
      },
      {
        "question": "How do you stop your own bias from steering interviews?",
        "answer": "I list my assumptions before the call, avoid pitching, prefer open questions, and label notes as observed, reported or assumed. I look for evidence against my favourite idea. A colleague reviewing my notes for leading questions also helps."
      },
      {
        "question": "The sponsor won't give you access to end users. What would you do?",
        "answer": "Explain that without user input I'm building from a second-hand description and the risk of rework is high, and offer a small ask such as one 30-minute observation. If that is refused I proceed but record the risk and the assumptions in writing, and design the first release as a small test that users will validate. I escalate through the project lead rather than going around the sponsor."
      },
      {
        "question": "How do you decide which problem to solve when discovery finds five?",
        "answer": "I rank by frequency, cost per occurrence, fixability with software and fit with the sponsor's goal, using numbers from interviews and data. I present the ranking and recommend one or two, with the rest parked visibly. The customer picks, because it is their priority; my job is to make the trade-off clear."
      }
    ],
    "relatedTopics": [
      "understanding-customer-businesses",
      "asking-technical-discovery-questions",
      "identifying-business-pain-points",
      "requirement-gathering"
    ],
    "keywords": [
      "discovery",
      "interviews",
      "stakeholders",
      "problem statement",
      "shadowing",
      "playback"
    ]
  },
  {
    "id": "asking-technical-discovery-questions",
    "title": "Asking technical discovery questions",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): ask the questions that reveal systems, data, scale, access and failure behaviour, and turn vague answers into numbers you can design against.",
    "explanation": "**Technical discovery** is the part of discovery where you find out what the solution will have to plug into and survive. Business discovery tells you *what is worth building*. Technical discovery tells you *what will make it hard, slow or impossible*. Almost every late surprise in an integration project (an API that does not exist, data that is 40% blank, a firewall that needs a three-week approval) was knowable in the first two calls if somebody asked.\n\nSeven areas cover most projects. Remember them as **SDSAFOC**, or just keep the list:\n- **Systems**: which tools run this process today, what versions, who owns each, and which are being replaced?\n- **Data**: where does it live, what format, how big, how clean, how fresh, how sensitive, who can grant access?\n- **Scale**: users, requests, records per day, peak hour, growth, and seasonal spikes.\n- **Access**: APIs (REST, SOAP, database, file drop), authentication method, VPN, IP allow-lists, test accounts, sandbox versus production.\n- **Failure**: what happens today when it breaks, who is paged, what is the tolerated downtime, is there a manual fallback?\n- **Operations**: who deploys, how, how often, change freeze windows, monitoring and logging standards.\n- **Compliance**: PII, health or payment data, residency, retention, audit, approved vendors and cloud regions.\n\nThe mental model is **breadth first, then depth where it smells risky**. Start with one question per area to build a map. Then drill where answers are vague, surprising or owned by someone you have not met. A useful smell test: if an answer contains a word with no number (\"a lot\", \"fast\", \"soon\", \"some\"), or a name nobody can give you (\"IT handles that\"), it is a risk, not an answer.\n\nTechniques that make answers reliable:\n- **Quantify.** Replace \"a lot\" with \"about how many in a typical day, and in the busiest hour?\". Offer a range if they hesitate: \"closer to a thousand or a hundred thousand?\". Then do a quick sanity check aloud: 12,000 requests a day is about 0.14 per second on average, but if 40% arrive in one hour it is about 1.3 per second, which still fits comfortably on a small service.\n- **Ask for the artifact.** \"Can you send the API docs, a sample export, an architecture diagram, or share your screen?\" A 20-row sample file beats a 20-minute description and shows the dirty data.\n- **Trace one real record end to end.** Pick last week's order or ticket and follow it through every system. This reveals integrations nobody listed.\n- **Ask about failure and the unhappy path.** \"What happens when the nightly job fails?\" \"What did the last outage look like?\"\n- **Ask who, not just what.** Every system needs a named owner and an approver for access.\n- **Confirm back.** \"So I'm writing down ~12,000 orders a day, peak 9 to 10am, in Postgres 13, read access via a replica. Correct?\"\n\nPick the right person for each area. A sponsor cannot tell you the rate limit of the ERP; the engineer who maintains it can. If you are speaking to the wrong person, say so kindly and ask for an introduction. Keep technical questions in plain language with non-technical staff (\"Where is this list kept?\" rather than \"What is your persistence layer?\") and save the vocabulary for engineers. Never use jargon to look expert; the aim is accurate answers.\n\nOrder and pacing matter. Ask business-flavoured questions first to build trust, then technical ones. Do not run a 60-question interrogation: send a short pre-read checklist, let the customer fill what they know offline, and use the call to discuss gaps. Treat each unanswered item as an owned action (\"Priya will send the API docs by Friday\") so it does not evaporate.\n\n**What actually goes wrong in production**:\n- **\"We have an API\" that turns out not to exist, or is read-only, or is a nightly CSV.** Integration scope doubles. Fix: ask to see the docs and make a real call from a test account in week one.\n- **Data quality surprise.** The model or pipeline assumes clean customer IDs, but 30% are blank or duplicated. Fix: request a sample extract in discovery and profile it (null rates, duplicates, formats) before estimating.\n- **Scale misread.** \"10,000 a day\" turns out to be 10,000 in one batch at midnight, and the service times out. Fix: ask for peak, burst shape and the largest batch ever, not just the average.\n- **Access blocker.** VPN, security review or data-sharing agreement takes weeks and nobody owned it. Fix: ask in call one \"what approvals do I need and who gives them?\" and start them immediately, in parallel with design.\n- **Undisclosed dependency or freeze.** The ERP is migrating next quarter, or deploys are frozen during year-end close. Fix: ask about planned changes, vendors under contract and freeze windows.\n\nTrade-offs. More questions up front buys certainty but costs the customer's patience and delays momentum. A reasonable rule: ask enough to estimate within a factor of two and to name the top three technical risks, then validate the riskiest with a spike (a throwaway test, such as one real API call or one data profile) instead of more talk. Also be aware that people sometimes overstate their capabilities (\"we're fully API-first\") out of pride or not knowing, so verify the claims that your design depends on, and be kind about the reality you find.",
    "analogy": "Like a home inspector before a renovation: you do not just ask whether the house is fine, you check the pipes, wiring and foundation and write down the exact condition, so the quote does not change when the walls are opened.",
    "examples": [
      {
        "title": "Gap finder: flag unanswered and vague discovery answers (runnable JavaScript)",
        "code": "const VAGUE = [\"a lot\", \"many\", \"some\", \"huge\", \"fast\", \"soon\", \"few\", \"usually\", \"not sure\"];\n\nfunction findGaps(answers, required) {\n  const gaps = [];\n  for (const topic of required) {\n    const answer = answers[topic];\n    if (answer === undefined || String(answer).trim() === \"\") {\n      gaps.push({ topic, problem: \"unanswered\" });\n    } else if (!/\\d/.test(String(answer)) && VAGUE.some((word) => String(answer).toLowerCase().includes(word))) {\n      gaps.push({ topic, problem: \"vague, ask for a number: \" + answer });\n    }\n  }\n  return gaps;\n}\n\nconst answers = {\n  records: \"a lot of data\",\n  requestsPerDay: \"about 12,000, peaks at 9am\",\n  apiAccess: \"\",\n  owner: \"Priya in IT\",\n};\nconst required = [\"records\", \"requestsPerDay\", \"apiAccess\", \"owner\", \"failureHandling\"];\nconsole.log(findGaps(answers, required));\n\ntry {\n  findGaps(null, required);\n} catch (error) {\n  console.log(\"bad input:\", error.constructor.name);\n}",
        "explanation": "Feeds a record of answers against a required list and reports what is missing or fuzzy. Answers containing a number pass; vague words without numbers are flagged to be re-asked. Passing null throws a TypeError, so bad input fails loudly rather than reporting 'no gaps'.",
        "walkthrough": [
          {
            "code": "const VAGUE = [\"a lot\", \"many\", \"some\", \"huge\", \"fast\", \"soon\", \"few\", \"usually\", \"not sure\"];",
            "explanation": "Words that sound like answers but cannot be designed against. Each should trigger 'how many, exactly?'."
          },
          {
            "code": "if (answer === undefined || String(answer).trim() === \"\") {\n  gaps.push({ topic, problem: \"unanswered\" });",
            "explanation": "A missing or blank answer is a gap that needs an owner and a date."
          },
          {
            "code": "} else if (!/\\d/.test(String(answer)) && VAGUE.some((word) => String(answer).toLowerCase().includes(word))) {",
            "explanation": "Only flag vague wording when there is no digit, so 'about 12,000, peaks at 9am' passes but 'a lot of data' does not."
          },
          {
            "code": "gaps.push({ topic, problem: \"vague, ask for a number: \" + answer });",
            "explanation": "The message tells you the follow-up action, not just that something is wrong."
          },
          {
            "code": "const required = [\"records\", \"requestsPerDay\", \"apiAccess\", \"owner\", \"failureHandling\"];\nconsole.log(findGaps(answers, required));",
            "explanation": "Run it after each call. The output is your follow-up list: records is vague, apiAccess and failureHandling were never answered."
          }
        ]
      },
      {
        "title": "Starter question list by area (markdown, not executable)",
        "language": "markdown",
        "code": "## Systems\n- Which tools touch this process today, and who owns each?\n- Which are being replaced or upgraded this year?\n\n## Data\n- Where does the data live? Can I see 20 anonymized rows?\n- How many records, how fast is it growing, how fresh must it be?\n- What fields are unreliable or often blank?\n\n## Scale\n- Requests or records on a typical day? In the busiest hour?\n- Biggest batch or spike you remember?\n\n## Access\n- API, database, file drop or none? Docs and sandbox available?\n- Auth method, VPN, IP allow-list? Who approves access, how long does it take?\n\n## Failure\n- What happened the last time this broke? Who was paged?\n- Is there a manual fallback, and what downtime is tolerable?\n\n## Operations\n- Who deploys, how often? Any change-freeze windows?\n- Where do logs and alerts go?\n\n## Compliance\n- Any personal, health or payment data? Region or retention rules?\n- Which vendors and cloud regions are pre-approved?",
        "explanation": "Send this as a pre-read so the customer can fill the easy parts offline, and use live calls for the gaps and for the people who own each answer. Trim it for each engagement; a checklist is a memory aid, not a script."
      },
      {
        "title": "Worked conversation: turning 'a lot' into numbers (transcript, not executable)",
        "language": "text",
        "code": "FDE: How much order data do you have?\nIT lead: A lot. Years of it.\nFDE: Roughly how many orders a day now, and how many rows in total?\nIT lead: Maybe ten, twelve thousand a day. Total, I don't know, millions.\nFDE: Are they spread through the day?\nIT lead: No, most land between 9 and 11 in the morning.\nFDE: Can I see how orders reach your system?\nIT lead: A vendor SFTP drops a CSV every 15 minutes.\nFDE: So no real-time API today. What happens if a file is late?\nIT lead: Support gets angry calls. Marcus restarts the import by hand.\nFDE: Who approves read access to the database replica?\nIT lead: Security. Usually takes a couple of weeks.\nFDE: I'll send the request today. I'm noting: 10-12k orders/day, peak 9-11am, CSV every 15 min, manual restart owner Marcus, access via Security (about 2 weeks). Correct?\nIT lead: Yes. Oh, and we freeze deploys during quarter close.",
        "explanation": "Each vague answer was followed with a number request, each system with a failure question, and each access gap with an owner. The final playback surfaced a deploy freeze that would have hit the schedule. Figures are illustrative."
      }
    ],
    "howItWorks": "Treat technical discovery as building a **system context map**: a picture of the customer's systems, the data that flows between them, who owns each piece and what limits apply. You gather it in layers. Layer one is a one-line answer per area. Layer two goes deep on risky parts, using artifacts (docs, samples, diagrams, a screen share). Layer three verifies claims with a quick hands-on spike.\n\nKeep a **risk and unknowns register** as you go. Every item gets a type (access, data, scale, ownership, compliance), an owner, a due date and a status. A good register shrinks over the first one or two weeks. If it grows, discovery is finding real problems and your estimate must widen.\n\nFinally translate answers into design inputs: peak load drives capacity and queueing, data cleanliness drives pre-processing and evaluation effort, access lead time drives the schedule, failure tolerance drives retries and fallbacks, and compliance drives hosting, logging and retention choices. If an answer changes none of your decisions, you probably asked the wrong question.",
    "diagram": "  call 1: one question per area\n   Systems  Data  Scale  Access  Failure  Ops  Compliance\n      |       |      |      |        |      |       |\n      +-------+------+------+--------+------+-------+\n                          |\n                          v\n                +--------------------+\n                | vague / unowned?   |--yes--> drill down,\n                +---------+----------+         ask for artifact\n                          | no                       |\n                          v                          |\n                +--------------------+               |\n                | confirm back, write|<--------------+\n                +---------+----------+\n                          |\n                          v\n                +--------------------+\n                | risk register +    |\n                | spike riskiest item|\n                +--------------------+",
    "whyItExists": "Integration and data problems are the usual reason AI and software projects slip, and they are cheap to find early but expensive to find after design is fixed. Customers often cannot volunteer what they do not realise matters, such as the shape of their traffic or an approval process, so the engineer must ask. Without these questions, estimates are guesses and architecture is built on assumptions. The alternative to asking is a spike or a prototype, which is more reliable but slower and best saved for the highest risks.",
    "whenToUse": "In discovery calls, before giving any estimate, before choosing an architecture or vendor, and whenever a new system is added to the scope. Also use them when something surprising appears in production; asking 'what changed upstream?' is the same skill. Send the checklist ahead of time to let people gather facts offline.",
    "whenNotToUse": "Do not interrogate non-technical sponsors about things they cannot know; ask for an introduction to the right owner instead. Do not ask 60 questions in one meeting, since you will get shallow answers and tire people. If the same fact could be found in 5 minutes by reading docs or looking at a sample, read first and ask only what remains. And skip deep detail on areas that do not affect your design.",
    "commonMistakes": [
      "Accepting words like 'a lot', 'fast' or 'soon' instead of asking for a number or an example.",
      "Asking only about the happy path and never what happens when the system or a nightly job fails.",
      "Not asking who owns each system and who approves access, which leaves blockers without a name.",
      "Taking descriptions on trust instead of requesting docs, a sample extract or a live demo.",
      "Asking only the sponsor and never the engineer who runs the system.",
      "Using heavy jargon with non-technical people and getting polite, wrong answers.",
      "Writing the answers nowhere, so the numbers change between the call and the design document."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take these five answers and write the follow-up question that would turn each into something testable: 'We have lots of users', 'The API is fine', 'IT handles access', 'It rarely goes down', 'The data is mostly clean'."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the gap finder: add a numeric parser that extracts the first number and flags answers with 'k' or 'million' for confirmation, add a 'confidence' field (observed, reported, assumed) and print a follow-up list sorted by area. Test with 6 sample answers."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a clinic chain wants an AI assistant that summarizes patient calls into their scheduling system. Write a 25-question technical discovery list covering all seven areas (include at least 4 compliance questions), mark which 5 you would ask first, and name who should answer each."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: invent a customer scenario with three planted traps (an API that is actually a nightly CSV, a peak that is 20x the average, and an approval that takes a month). Give a classmate only your question list and see which traps it exposes. Rewrite the list so each trap is caught by a specific question."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page technical discovery guide for your team: the seven areas with 3 key questions each, the 'ask for a number' rule, the artifacts to request, the risk-register template (columns and example rows), and how each answer maps to a design decision."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What technical questions do you ask first on a new integration project?",
        "answer": "Which systems are involved and who owns them, where the data lives and roughly how much, what access exists (API, database, file) and who approves it, and what happens when something fails. These four decide feasibility and schedule, so I confirm them before estimating or choosing an architecture."
      },
      {
        "question": "The customer says 'we have a REST API for that'. What do you do?",
        "answer": "I ask for the docs and a test account and make one real call in the first week. 'We have an API' can mean read-only, rate-limited, undocumented, or a nightly export. I also ask who maintains it and what its limits are, because that will shape the design."
      },
      {
        "question": "How do you handle vague answers like 'a lot of data'?",
        "answer": "I ask for a number or an example, offer a range if they hesitate, and confirm it back in writing. I also ask for peak and worst case, not just the average. If nobody knows, I record it as an unknown with an owner and a way to measure it, such as a data profile."
      },
      {
        "question": "Why ask about failure when the customer wants to talk about features?",
        "answer": "Because failure behaviour sets requirements for retries, fallbacks, monitoring and downtime tolerance, and it is where integrations break. A good question is 'what happened the last time this broke?', which gives me a real story and the existing incident process."
      },
      {
        "question": "How do you decide when you have asked enough?",
        "answer": "When I can estimate within about a factor of two and name the top three technical risks with owners. Beyond that I validate the riskiest assumptions with a small spike rather than more conversation. Diminishing returns show up as repeated answers or tired people."
      },
      {
        "question": "You discover the data is far dirtier than described. What next?",
        "answer": "Quantify it with a profile of a sample (null rates, duplicates, format variants), show the customer the results and agree who fixes upstream and who cleans downstream. I then update the estimate and success metrics and add clean-up and evaluation work. I avoid silently absorbing the cost, because it changes scope."
      },
      {
        "question": "How do you ask technical questions of a non-technical stakeholder?",
        "answer": "Use their words and concrete examples ('where is that list kept?', 'what happens when this report is wrong?'), and treat their answers as pointers to the right technical owner. I do not force them to guess; I ask for an introduction and note who will provide each answer."
      },
      {
        "question": "Security says it will take six weeks to approve access. What do you do?",
        "answer": "Start the paperwork the same day, clarify exactly what is needed (read-only, scoped, masked data) to speed it up, and look for unblocked work in the meantime: synthetic or sample data, a sandbox, design and tests. I tell the sponsor the date risk clearly and offer options such as a reduced first scope that needs less access."
      }
    ],
    "relatedTopics": [
      "customer-discovery",
      "existing-system-analysis",
      "identifying-constraints",
      "requirement-gathering"
    ],
    "keywords": [
      "technical discovery",
      "integration",
      "data profiling",
      "scale",
      "access",
      "risk register",
      "questions"
    ]
  },
  {
    "id": "identifying-business-pain-points",
    "title": "Identifying business pain points",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): find, measure and rank the recurring problems that cost the customer time, money or trust.",
    "explanation": "A **pain point** is a recurring problem that costs the customer something measurable: time, money, errors or trust. Good projects fix pain points. Nice-to-haves and loud complaints often are not pain points.\n\nWhere they hide:\n- **Manual work**: copying data between tools, re-typing, assembling reports.\n- **Delays**: waiting days for an approval or an answer.\n- **Errors and rework**: wrong data, refunds, repeat contacts.\n- **Workarounds**: the spreadsheet that holds the real process, the colleague everyone asks. A workaround is a fossilised pain point.\n\nMental model: **cost = frequency x duration x people x unit cost**, plus a risk or revenue term when an error is expensive. Ask \"how often?\" and \"how long each time?\" until you have numbers, even rough ranges. Then rank by cost and by how fixable the problem is. Loudness is not on the formula; the person who complains most is often the one who is least affected.\n\nSeparate the **symptom** from the **root cause** by asking why repeatedly. \"Reports are late\" may be \"data arrives in three formats\", which is a different project. Confirm by watching the work, not only by listening to the description of it.\n\n**What actually goes wrong in production:**\n- **You fix the loudest complaint.** The quiet 200-per-week task keeps eating hours. Fix: measure frequency and duration for every candidate and show the ranking to the sponsor.\n- **Estimates are guesses presented as facts.** Fix: record ranges, who gave them and how sure they are; sample a week of real data for the top two.\n- **The pain disappears or moves.** A reorganisation removes it, or fixing it shifts the bottleneck. Fix: re-check with the owner before building, and define the metric that proves it improved.",
    "analogy": "Like tracing a ceiling stain to the leak: the wet spot you see is rarely where the water gets in.",
    "examples": [
      {
        "title": "Rank pains by weekly cost",
        "language": "javascript",
        "code": "const pains = [\n  { name: \"Re-keying orders into ERP\", perWeek: 400, minutes: 4, people: 3 },\n  { name: \"Weekly report assembly\", perWeek: 1, minutes: 240, people: 1 },\n  { name: \"Wrong address rework\", perWeek: 30, minutes: 25, people: 2 },\n];\nconst hourlyCost = 30;\n\nconst ranked = pains\n  .map((p) => ({ ...p, hoursPerWeek: (p.perWeek * p.minutes) / 60 }))\n  .map((p) => ({ ...p, costPerWeek: p.hoursPerWeek * hourlyCost }))\n  .sort((a, b) => b.costPerWeek - a.costPerWeek);\n\nfor (const p of ranked) console.log(p.name, p.hoursPerWeek.toFixed(1) + \"h\", \"$\" + p.costPerWeek.toFixed(0));",
        "explanation": "Runs as written. It is a simple ranking script; the real work is getting honest inputs. The cost model leaves out risk, so add that for error-heavy problems.",
        "walkthrough": [
          {
            "code": "const pains = [{ name: \"Re-keying orders into ERP\", perWeek: 400, minutes: 4, people: 3 }, ...];",
            "explanation": "Each candidate records frequency and duration, the two numbers people usually forget to give."
          },
          {
            "code": "const hourlyCost = 30;",
            "explanation": "One agreed hourly cost keeps the comparison fair. Ask the customer's finance team for a realistic figure."
          },
          {
            "code": ".map((p) => ({ ...p, hoursPerWeek: (p.perWeek * p.minutes) / 60 }))",
            "explanation": "Convert to hours per week so a rare long task and a frequent short task compare directly."
          },
          {
            "code": ".sort((a, b) => b.costPerWeek - a.costPerWeek);",
            "explanation": "Sort by cost, not by who complained. The small frequent task wins here."
          },
          {
            "code": "for (const p of ranked) console.log(...)",
            "explanation": "A ranked list is something you can put in front of the sponsor and defend."
          }
        ]
      },
      {
        "title": "Handle missing numbers and loud complaints",
        "language": "javascript",
        "code": "const complaints = [\n  { name: \"Slow dashboard\", loudness: 9, perWeek: 5, minutes: 1 },\n  { name: \"Manual invoice matching\", loudness: 3, perWeek: 200, minutes: 6 },\n  { name: \"Duplicate customer records\", loudness: 5, perWeek: undefined, minutes: 15 },\n];\n\nconst scored = complaints.map((c) => {\n  if (c.perWeek === undefined || c.minutes === undefined) {\n    return { name: c.name, status: \"needs measurement\", hours: null };\n  }\n  return { name: c.name, status: \"measured\", hours: (c.perWeek * c.minutes) / 60 };\n});\n\nconst measured = scored.filter((s) => s.hours !== null).sort((a, b) => b.hours - a.hours);\nconst unknown = scored.filter((s) => s.hours === null);\nconsole.log(\"Rank:\", measured.map((s) => s.name + \" \" + s.hours.toFixed(1) + \"h\").join(\" > \"));\nconsole.log(\"Measure first:\", unknown.map((s) => s.name).join(\", \"));",
        "explanation": "Complaints without frequency or duration are not ranked as zero; they are flagged \"needs measurement\". The loudest complaint (slow dashboard) ranks last once measured, and the unknown one is measured first."
      }
    ],
    "howItWorks": "Collect candidate problems from interviews and from observing real work. For each, record who has it, how often, how long each time, what it causes downstream and which workaround exists. Convert to weekly cost with an agreed hourly rate, add a note for risk or lost revenue, and rank. Check the top two by sampling real records from one week. Then ask whether each is fixable, who owns it, and what metric would prove the fix worked. Pick one or two to take forward.",
    "whyItExists": "Customers have many wishes and limited budget. Ranking pain by cost keeps the project aimed at the thing that matters, and gives you a baseline to show value afterwards. The alternative, building the first request, often fixes something cheap and visible and leaves the expensive problem untouched.",
    "whenToUse": "Early in discovery, when choosing what to build first, and whenever scope grows and you must decide what to cut.",
    "whenNotToUse": "Do not hunt for pain to justify a solution you already like, and do not over-measure a trivial problem the customer will fix anyway. If the pain is regulatory or safety-related, rank by risk, not hours.",
    "commonMistakes": [
      "Treating every complaint as equally important instead of measuring frequency and cost.",
      "Taking a described problem at face value without watching the work happen.",
      "Mixing up the symptom (late reports) with the root cause (inconsistent source data).",
      "Presenting a rough guess as a precise number without recording the source.",
      "Ignoring the workaround, which is evidence of where the real process lives.",
      "Ranking only by hours and missing rare problems with expensive failures."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify these as manual work, delay, error or workaround: weekly copy-paste of a CSV into a portal, three-day approval wait, duplicate customers, a shared spreadsheet that tracks orders the CRM cannot."
      },
      {
        "difficulty": "Medium",
        "prompt": "Change the ranking script to add a risk column (expected cost of an error = probability x cost) and re-rank. Note whether the order changes."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: interview a friend about their weekly admin work, list six pain points with frequency and duration, rank them, and write a half-page recommending the first one to fix."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: give three people's estimates for the same task that disagree by 5x. Plan how you would resolve it (sample real records, timed observation) and show how the ranking changes across the range."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page pain-point register template (columns, how to fill each, how to rank, review cadence) and fill two sample rows. State how it feeds the scope document."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a pain point and how is it different from a feature request?",
        "answer": "A pain point is a measured, recurring cost to the customer. A feature request is a proposed solution that may or may not address one. I trace each request back to the underlying problem and number before accepting it."
      },
      {
        "question": "How do you quantify pain when the customer has no data?",
        "answer": "Ask for ranges, sample one week of real records or time two or three people doing the task, and record confidence. A rough number with a stated source beats a vague adjective."
      },
      {
        "question": "The loudest stakeholder wants dashboard speed fixed. Data says invoice matching costs far more. What do you do?",
        "answer": "Show both numbers to the sponsor and the stakeholder and let the ranking speak. If the dashboard fix is cheap, offer it as a quick win alongside the main project so the person feels heard."
      },
      {
        "question": "How do you find pain nobody mentions?",
        "answer": "Watch the work and look for workarounds: spreadsheets, sticky notes, copy-paste, people who are the single point of knowledge. People stop noticing problems they have coped with for years."
      },
      {
        "question": "How do you avoid solving a symptom?",
        "answer": "Keep asking why and check each answer against the process or data. If fixing the symptom would leave the cause in place, I say so and propose the root fix or a clearly temporary patch."
      },
      {
        "question": "What makes a pain point worth a project?",
        "answer": "Meaningful cost, enough frequency, an owner who cares, data we can reach and a fix within the customer's constraints. If one of those is missing the project may fail even when the problem is real."
      }
    ],
    "relatedTopics": [
      "understanding-customer-businesses",
      "process-mapping",
      "requirement-gathering",
      "estimation-and-prioritization"
    ],
    "keywords": [
      "pain point",
      "root cause",
      "workaround",
      "prioritization",
      "cost of delay",
      "rework",
      "discovery"
    ]
  },
  {
    "id": "process-mapping",
    "title": "Process mapping",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): draw how work really happens today, with owners, tools, handoffs, waits and exceptions.",
    "explanation": "A **process map** is a picture of how a piece of work moves from start to finish: each step, who does it, which system they use, where it is handed over and where it waits. The **as-is** map is how it works today; the **to-be** map is the proposed change. You map as-is first.\n\nWhat to capture per step:\n- **Action** in a short verb phrase (\"Approve invoice\").\n- **Owner** (a role) and **tool**.\n- **Touch time** (hands-on work) and **wait time** (queued, in someone's inbox).\n- **Decision points** and the paths out of them.\n- **Exceptions**: what happens when the input is odd, missing or late.\n\nMental model: most elapsed time is waiting, not working. **Flow efficiency** is touch time divided by total elapsed time, and in manual office processes it is often surprisingly low. Automating a step that takes five minutes does little if the item then waits three days for approval. Maps point you at the wait and the handoff, which is where delay and errors concentrate.\n\nMap what really happens, not what the manual says. The documented process is the intention; the real one includes phone calls, spreadsheet fixes and side agreements. Get it by following one real case end to end (a **walkthrough** or \"gemba\" visit) and then check with several people, because each only sees their part. Stop at the right level: five to fifteen steps, not fifty.\n\n**What actually goes wrong in production:**\n- **You mapped the happy path.** Roughly a third of cases take exceptions, and your automation breaks on them. Fix: sample real cases, count exception types and handle or route the top ones.\n- **Different teams run different processes.** The map matches one office only. Fix: map each variant, note the differences and ask whether they are intentional.\n- **The map is stale.** It was true last quarter. Fix: date it, name an owner and re-walk one case before building.",
    "analogy": "Like tracing the route of a parcel from shop to door, including every depot where it sat overnight.",
    "examples": [
      {
        "title": "Measure touch time and waiting",
        "language": "javascript",
        "code": "const steps = [\n  { step: \"Receive invoice\", owner: \"Mailroom\", touchMin: 5, waitMin: 240 },\n  { step: \"Enter into ERP\", owner: \"Clerk\", touchMin: 10, waitMin: 480 },\n  { step: \"Approve\", owner: \"Manager\", touchMin: 2, waitMin: 4320 },\n  { step: \"Pay\", owner: \"Finance\", touchMin: 5, waitMin: 1440 },\n];\n\nconst touch = steps.reduce((sum, s) => sum + s.touchMin, 0);\nconst wait = steps.reduce((sum, s) => sum + s.waitMin, 0);\nconst slowest = steps.reduce((a, b) => (b.waitMin > a.waitMin ? b : a));\n\nconsole.log(\"Touch minutes:\", touch);\nconsole.log(\"Elapsed days:\", ((touch + wait) / 1440).toFixed(1));\nconsole.log(\"Flow efficiency:\", ((touch / (touch + wait)) * 100).toFixed(1) + \"%\");\nconsole.log(\"Biggest wait:\", slowest.step, \"(\" + slowest.owner + \")\");",
        "explanation": "Runs as written. Times are in minutes and invented; collect real ones from timestamps in email, ERP or ticket history where possible.",
        "walkthrough": [
          {
            "code": "const steps = [{ step: \"Receive invoice\", owner: \"Mailroom\", touchMin: 5, waitMin: 240 }, ...];",
            "explanation": "Each step is a record with owner, hands-on time and waiting time, in minutes."
          },
          {
            "code": "const touch = steps.reduce((sum, s) => sum + s.touchMin, 0);",
            "explanation": "Total hands-on work: this is what automation of the steps could remove."
          },
          {
            "code": "const wait = steps.reduce((sum, s) => sum + s.waitMin, 0);",
            "explanation": "Total queue time: this is what the customer feels as delay."
          },
          {
            "code": "(touch + wait) / 1440",
            "explanation": "Elapsed days, with 1440 minutes in a day. Here about four and a half."
          },
          {
            "code": "touch / (touch + wait)",
            "explanation": "Flow efficiency is tiny. The biggest wait is the manager approval, so a reminder or routing rule beats automating data entry."
          }
        ]
      },
      {
        "title": "Compare the documented process with real cases",
        "language": "javascript",
        "code": "const documented = [\"Receive invoice\", \"Enter into ERP\", \"Approve\", \"Pay\"];\nconst observed = [\n  [\"Receive invoice\", \"Enter into ERP\", \"Approve\", \"Pay\"],\n  [\"Receive invoice\", \"Enter into ERP\", \"Ask buyer by phone\", \"Approve\", \"Pay\"],\n  [\"Receive invoice\", \"Fix vendor name in spreadsheet\", \"Enter into ERP\", \"Approve\", \"Pay\"],\n  [\"Receive invoice\", \"Enter into ERP\", \"Ask buyer by phone\", \"Approve\", \"Pay\"],\n];\n\nconst extras = {};\nfor (const run of observed) {\n  for (const step of run) {\n    if (!documented.includes(step)) extras[step] = (extras[step] || 0) + 1;\n  }\n}\nconst offScript = observed.filter((run) => run.some((s) => !documented.includes(s))).length;\nconsole.log(\"Cases off the documented path:\", offScript + \"/\" + observed.length);\nconsole.log(\"Undocumented steps:\", extras);",
        "explanation": "Three of four real cases leave the documented path, with phone calls and spreadsheet fixes the manual never mentions. These undocumented steps are the exceptions your solution must handle or deliberately reject."
      }
    ],
    "howItWorks": "Pick one process and one outcome (\"invoice paid\"). Walk one real case end to end with the person doing it, writing steps as they happen. Add owners, tools, times and decisions. Repeat with two or three more cases to expose variants and exceptions. Draw it as a simple swimlane (one row per role) or as a table, mark the waits and handoffs, and have each participant confirm their part. Pull real timestamps to replace guesses. Then mark candidate improvement points and what data each step produces.",
    "diagram": "Mailroom   Clerk        Manager      Finance\n   |          |            |            |\n[Receive]-->[Enter ERP]-->[Approve]-->[Pay]\n   |  wait 4h |  wait 8h   | wait 3d    | wait 1d\n              |<-- phone call (exception, undocumented)",
    "whyItExists": "You cannot improve or automate something you have not seen. The map shows where time and errors concentrate, and gives you and the customer a shared picture to agree on before design. The alternative, trusting the written procedure or one person's memory, misses exceptions and undocumented steps.",
    "whenToUse": "After pain points are chosen, before requirements and design, and again before handover to confirm the new process matches what people do.",
    "whenNotToUse": "Do not map every process in the company; map the one linked to the chosen problem. For a trivial one-person task a few bullet points are enough, and heavy notation such as full BPMN rarely helps in discovery.",
    "commonMistakes": [
      "Mapping the documented process instead of walking real cases.",
      "Recording steps but not owners, tools, waits or handoffs.",
      "Ignoring exceptions, which is where most automation breaks.",
      "Mapping from one person's account, so the other roles' work is missing.",
      "Going to such fine detail that nobody reads or checks the map.",
      "Treating wait time as unavoidable instead of asking who is holding the item and why."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the as-is process for making a coffee order at a cafe with at least four steps, a handoff, one wait and one exception (out of milk). Mark touch time versus wait."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the touch/wait script to print each step's share of total elapsed time, sorted, and add a step with an unknown wait time that is reported as unknown rather than zero."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: map how a leave request or an expense claim moves through your own organisation, with real timestamps from email, and list the top three delay points."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: take the documented path and 20 invented cases with 30 percent exceptions. Show what an automation built only for the happy path does to those cases and design routes for the top two exceptions."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page process-mapping guide: how to pick a process, walk a case, notation, what to record per step, how to validate, and when a map is considered done."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between as-is and to-be maps?",
        "answer": "As-is is how work happens now, including workarounds. To-be is the intended future process. Do as-is first, since changes designed on an imagined baseline break on real exceptions."
      },
      {
        "question": "Why is elapsed time usually much larger than working time?",
        "answer": "Items spend most of their life queued in inboxes, waiting for approval or for missing information. So the cheapest improvement is often routing, reminders or removing a handoff, not speeding up a task."
      },
      {
        "question": "How do you find the real process rather than the documented one?",
        "answer": "Follow actual cases end to end, ideally sitting with the person, and read timestamps and ticket history. Then compare with the manual and ask about every difference."
      },
      {
        "question": "Teams in two regions run the process differently. What now?",
        "answer": "Map both and find out why they differ: regulation, tooling or habit. Standardise only where the difference is accidental, and design the solution for the differences that must stay."
      },
      {
        "question": "How many exceptions are acceptable to leave manual?",
        "answer": "Count them from real cases and weigh frequency and cost. A common approach is to automate the common path, detect the rest and route it to a person with context. Never silently drop or guess."
      },
      {
        "question": "How do you know the map is good enough?",
        "answer": "When each participant confirms their steps, a fresh real case fits the map without surprises, and the wait and handoff points are measured. Stopping there avoids a detailed map nobody uses."
      }
    ],
    "relatedTopics": [
      "identifying-business-pain-points",
      "existing-system-analysis",
      "requirement-gathering",
      "functional-requirements"
    ],
    "keywords": [
      "process map",
      "swimlane",
      "handoff",
      "flow efficiency",
      "as-is",
      "exceptions",
      "wait time"
    ]
  },
  {
    "id": "existing-system-analysis",
    "title": "Existing-system analysis",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): inventory what is already running, how it connects, how good its data is and how risky it is to change.",
    "explanation": "Almost every customer already runs systems: a CRM, an ERP, spreadsheets, a mainframe export. **Existing-system analysis** is working out what each one does, who owns it, how it is reached, how healthy it is and how it connects to others, before you add to it. Greenfield is rare; integration is the job.\n\nFour lenses:\n- **Inventory**: name, owner, version, hosting, vendor, support status.\n- **Interfaces**: REST or SOAP API, database access, file drops (CSV over SFTP), email, or only screens. This decides integration cost. Also note auth, rate limits, and environments (is there a test one?).\n- **Data**: key entities, formats, identifiers, volume, and quality (missing, duplicate, inconsistent values). A **system of record** is the one that is authoritative for a piece of data.\n- **Health and risk**: known bugs, outages, unsupported software, single points of knowledge, change freezes.\n\nMental model: draw a **context diagram** with boxes for systems and arrows labelled with what flows, how and how often. Mark each arrow as automated, semi-manual or human. Surprises live on the arrows: a nightly file nobody monitors, a macro that fixes dates, a person who re-types between two screens.\n\nJudge the data with the real thing. Ask for a sample export, profile it (null rates, duplicates, format mix, unique keys) and compare with what people say. Documentation is usually out of date; trust code, schemas and sampled data over slides. Always get access through the owner, in read-only form first, and keep production data handling within the customer's rules.\n\n**What actually goes wrong in production:**\n- **\"There is an API\" and it is not usable.** It is read-only, rate-limited or missing the field you need. Fix: call it with a real credential early and check fields, limits and error behaviour.\n- **Bad data poisons the solution.** Duplicate IDs and mixed date formats break matching. Fix: profile a sample in discovery, agree who cleans what, and validate at the boundary.\n- **Hidden dependencies.** Your change breaks a nightly job nobody listed. Fix: ask who consumes each output, search for scheduled jobs and notify owners before changes.",
    "analogy": "Like checking the wiring and plumbing of an old house before adding a new room: the plans on the wall may not match what is behind it.",
    "examples": [
      {
        "title": "Inventory entries with automatic risk flags",
        "language": "javascript",
        "code": "const systems = [\n  { name: \"Legacy CRM\", owner: \"Sales ops\", api: false, supported: false, feeds: [\"Billing\"] },\n  { name: \"Billing\", owner: \"Finance\", api: true, supported: true, feeds: [] },\n  { name: \"Order sheet\", owner: undefined, api: false, supported: true, feeds: [\"Billing\", \"Legacy CRM\"] },\n];\n\nfor (const s of systems) {\n  const risks = [];\n  if (!s.api) risks.push(\"no API: needs file or screen integration\");\n  if (!s.supported) risks.push(\"vendor support ended\");\n  if (!s.owner) risks.push(\"no owner: who approves access?\");\n  if (s.feeds.length > 1) risks.push(\"feeds \" + s.feeds.length + \" systems: changes ripple\");\n  console.log(s.name + \": \" + (risks.join(\"; \") || \"no flags\"));\n}",
        "explanation": "Runs as written. It shows the checks that matter: how many rows break which rule.",
        "walkthrough": [
          {
            "code": "const systems = [{ name: \"Legacy CRM\", owner: \"Sales ops\", api: false, supported: false, feeds: [\"Billing\"] }, ...];",
            "explanation": "One record per system with the facts that drive integration risk."
          },
          {
            "code": "if (!s.api) risks.push(\"no API: needs file or screen integration\");",
            "explanation": "No API means file exports or screen automation, which is slower and more fragile."
          },
          {
            "code": "if (!s.supported) risks.push(\"vendor support ended\");",
            "explanation": "Unsupported software cannot be patched or easily fixed when it breaks."
          },
          {
            "code": "if (!s.owner) risks.push(\"no owner: who approves access?\");",
            "explanation": "No owner means nobody can grant access or approve change. This blocks projects."
          },
          {
            "code": "if (s.feeds.length > 1) risks.push(...)",
            "explanation": "A system feeding several others has a wide blast radius when you change its output."
          }
        ]
      },
      {
        "title": "Profile a sample export for data quality",
        "language": "javascript",
        "code": "const rows = [\n  \"id,email,created\",\n  \"1,ann@x.com,2024-03-01\",\n  \"2,,03/04/2024\",\n  \"2,bob@x.com,2024-03-05\",\n  \"4,cy@x.com,2024-13-40\",\n];\nconst [header, ...lines] = rows;\nconst cols = header.split(\",\");\nconst records = lines.map((l) => Object.fromEntries(l.split(\",\").map((v, i) => [cols[i], v])));\n\nconst emptyEmails = records.filter((r) => r.email === \"\").length;\nconst ids = records.map((r) => r.id);\nconst dupIds = ids.filter((id, i) => ids.indexOf(id) !== i);\nconst badDates = records.filter((r) => !/^\\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\\d|3[01])$/.test(r.created));\n\nconsole.log(\"Empty emails:\", emptyEmails + \"/\" + records.length);\nconsole.log(\"Duplicate ids:\", dupIds);\nconsole.log(\"Dates not ISO or invalid:\", badDates.map((r) => r.created));",
        "explanation": "Runs as written on a tiny invented CSV. It finds an empty email, a duplicate id and two bad dates. On real data use a proper CSV parser, since quoted commas break this split. Do the same on a real sample, and agree who fixes problems at source."
      }
    ],
    "howItWorks": "Start from the process map and list every system it touches. For each, ask the owner for purpose, hosting, version, support status, interfaces and credentials, and request read-only access plus a test environment. Draw the context diagram with data flows and frequencies. Pull a representative data sample and profile it. Test any API with a real call. Record risks and unknowns in a register with owner and next step. Share the diagram with the customer's IT staff and correct it, then use it to choose an integration approach for each system.",
    "diagram": "[Order sheet]--manual-->[Legacy CRM]--nightly CSV-->[Billing]\n      |                                              ^\n      +-------------------API------------------------+\n(owner: ?)         (no API, support ended)    (owner: Finance)",
    "whyItExists": "New work sits on top of old systems, and integration constraints dominate cost and risk. Finding a missing API or unusable data in week one is cheap; finding it after the design is agreed is not. The alternative, assuming systems behave as documented, produces surprises late.",
    "whenToUse": "During discovery after the process is mapped, again before any integration design, and before changing or retiring a system.",
    "whenNotToUse": "Do not audit the entire estate. Limit it to the systems on the path of the chosen process. Do not request production write access for analysis; read-only and a sample are normally enough.",
    "commonMistakes": [
      "Trusting documentation and diagrams without checking against code, schemas or samples.",
      "Assuming an \"API\" covers the fields, volume and write operations you need.",
      "Skipping data profiling and discovering duplicates and mixed formats during build.",
      "Missing manual and spreadsheet systems because they are not in the official inventory.",
      "Not identifying owners, so access and change approval stall the project.",
      "Ignoring downstream consumers of the data you plan to change."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List the systems you use to book and pay for a holiday. For each give one interface type (API, file, email, screen) and say which is likely the system of record for the booking."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the profiling script with a check for invalid emails (no at sign) and a count of rows with missing required fields. Print one summary line per rule."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take a small business that tracks orders in a spreadsheet and email, write an inventory of four systems and a context diagram with arrows labelled by flow and frequency."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: build a sample export with mixed date formats, duplicate keys, trailing spaces and a quoted comma. Show which checks catch each issue, which miss it, and what you would add."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page existing-system analysis template: inventory columns, interface checklist, data-profile checks, risk register format, access request wording and when the analysis is done."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What do you want to know about each existing system?",
        "answer": "Purpose, owner, version, hosting and support status, how I can read and write data (API, database, files, screen), authentication, limits, environments and known problems. Owner and interface decide most of the cost."
      },
      {
        "question": "The customer says they have an API. How do you verify?",
        "answer": "Make a real call early with a real credential, and check the fields, pagination, rate limits, write support and error behaviour against my needs. Documentation tells me what is promised; a call tells me what works."
      },
      {
        "question": "A system has no API and no support. What are your options?",
        "answer": "Use a file export, a database read replica, or screen automation as a last resort, with monitoring since these are brittle. Or propose replacing the system if its risk blocks the goal. State the trade-off to the customer and let them decide."
      },
      {
        "question": "How do you assess data quality early?",
        "answer": "Get a representative sample, profile null rates, duplicates, key uniqueness and format mix, and compare against what stakeholders say. Share results with the owner and agree who fixes which problems and where we validate."
      },
      {
        "question": "How do you avoid breaking something you did not know existed?",
        "answer": "Ask who consumes each output, look for scheduled jobs and macros, trace data lineage on the diagram, test in a non-production copy and tell owners before changing anything. A change plan lists who is affected."
      },
      {
        "question": "How deep should the analysis go?",
        "answer": "As deep as the chosen process requires and no deeper: the systems it touches, their interfaces and a data sample. Record unknowns and revisit when design reveals new dependencies."
      }
    ],
    "relatedTopics": [
      "process-mapping",
      "solution-feasibility",
      "identifying-constraints",
      "requirement-gathering"
    ],
    "keywords": [
      "legacy systems",
      "inventory",
      "interfaces",
      "data quality",
      "system of record",
      "integration risk",
      "context diagram"
    ]
  },
  {
    "id": "requirement-gathering",
    "title": "Requirement gathering",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): turn discovery findings into written, testable, prioritized requirements that the customer has agreed to.",
    "explanation": "**Requirement gathering** (also called requirements elicitation) is the step after discovery where you collect, clarify and write down what the solution must do and be, in a form that two people can read and reach the same conclusion. Discovery answers \"what is the problem?\". Requirements answer \"what exactly will we deliver, and how will we know it works?\". The written result is the contract between you and the customer, even if nobody signs it.\n\nKey terms:\n- **Requirement**: a statement of something the solution must do or a quality it must have.\n- **Functional requirement (FR)**: a behaviour. \"The assistant must look up an order by ID and show its status.\"\n- **Non-functional requirement (NFR)**: a quality or limit such as speed, availability, security, cost or accessibility. \"95% of replies within 3 seconds.\"\n- **Constraint**: a fixed limit not up for negotiation, such as \"data must stay in the EU\".\n- **Acceptance criteria**: concrete checks that decide whether a requirement is met.\n- **Assumption**: something you believe but have not verified. Write it down and give it an owner.\n- **Out of scope**: things deliberately not included, which is as important as what is.\n\nA good requirement has six properties, easy to check with a review: **necessary** (someone needs it), **unambiguous** (one reading), **testable** (you can decide pass or fail, usually via a number or an example), **atomic** (one thing, not two joined by \"and\"), **feasible** (within known constraints) and **owned** (a named person can answer questions and approve changes). \"The bot should be fast and user-friendly\" fails nearly all of them. \"The bot must answer 95% of order-status questions within 3 seconds, measured over a week of production traffic\" passes.\n\nThe mental model is **traceability from problem to proof**. Every requirement should trace backwards to a problem in discovery (\"why do we need this?\") and forwards to a check (\"how will we test it?\"). A requirement with no problem behind it is gold-plating; a problem with no requirement is a gap; a requirement with no test is a wish. Keep a small table with columns: ID, requirement, reason, priority, owner, acceptance test, status.\n\nHow to gather, in practice:\n1. **Start from discovery output**: the problem statement, baseline numbers and stakeholder map.\n2. **Elicit with several techniques**: interviews, workshops, observing real work, reviewing existing tickets and documents, and prototypes or mockups (people react to something concrete far better than to a description).\n3. **Draft in plain language** using the pattern \"The <system> must <behaviour> <measurable condition>\". Add an example for every vague term.\n4. **Prioritize** with **MoSCoW**: Must (project fails without it), Should (important, workaround exists), Could (nice to have), Won't (agreed not now). Keep Musts to a minority; if everything is a Must, nothing is.\n5. **Review with each stakeholder group**, and especially with users and owners, not only the sponsor.\n6. **Baseline and sign off**: version the document, record who agreed and when, and agree how changes will be handled (see requirement changes).\n\nFor AI solutions add requirements that classic software lacks. Output quality is probabilistic, so state it as a target on an evaluation set (\"at least 90% of 200 labelled test questions answered correctly, and no answer may expose another customer's data\"). Specify what must happen when the model is unsure (hand to a human, ask a clarifying question), what data it may use, how outputs are logged, cost per request ceiling, and latency under load. Without these the \"requirement\" is a demo.\n\n**What actually goes wrong in production**:\n- **Vague requirement, disputed delivery.** \"Fast\" means 3 seconds to you and 300 ms to the customer. Fix: every quality gets a number, a measurement method and a worked example.\n- **Missing non-functional requirements.** Features work in the demo, then the system is too slow at month-end, leaks PII in logs or fails accessibility review. Fix: walk an NFR checklist (performance, availability, security, privacy, audit, cost, accessibility, supportability) in every project.\n- **Hidden or conflicting requirements.** Finance needs an approval step that support never mentioned and it contradicts the \"one-click refund\" requirement. Fix: review with every stakeholder group together, and list conflicts explicitly for the sponsor to decide.\n- **Scope creep through ambiguity.** \"Integrate with the CRM\" grows from one read to a two-way sync. Fix: write an out-of-scope list and be precise about the interface (which objects, which fields, which direction).\n- **Requirements nobody can test.** At acceptance, people argue over opinions. Fix: write acceptance criteria while writing the requirement, not at the end, and keep a small set of real example cases the customer supplies.\n\nTrade-offs and judgment. More detail up front reduces ambiguity but costs time and may be wasted if the customer changes direction, so be precise on the things that are expensive to change (data model, integrations, compliance, success metric) and lighter on the things that are cheap (button layout, wording). In fast iterations, a short requirement list plus a working prototype can replace a long document, but you still need written acceptance criteria. Finally, the customer owns the requirements. You advise, you challenge and you estimate, but you do not decide the priority on their behalf.",
    "analogy": "Like an architect's blueprint agreed before the builders start: 'a nice kitchen' is a wish, but 'a 3 by 4 metre kitchen with a gas hob, island and two sockets on each wall' can be built, checked and paid for.",
    "examples": [
      {
        "title": "Requirement quality checker (runnable Python)",
        "language": "python",
        "code": "import re\n\nVAGUE = (\"fast\", \"easy\", \"user-friendly\", \"robust\", \"scalable\", \"secure\", \"flexible\", \"etc\", \"as needed\", \"seamless\")\n\n\ndef check(requirement):\n    if not isinstance(requirement, dict) or \"text\" not in requirement:\n        raise ValueError(\"requirement needs a 'text' field\")\n    text = requirement[\"text\"]\n    problems = []\n    if not re.search(r\"\\bshall\\b|\\bmust\\b\", text, re.I):\n        problems.append(\"no 'shall' or 'must'\")\n    for word in VAGUE:\n        if re.search(r\"\\b\" + re.escape(word) + r\"\\b\", text, re.I):\n            problems.append(\"vague word: \" + word)\n    if not re.search(r\"\\d\", text):\n        problems.append(\"no number to test against\")\n    if \" and \" in text.lower():\n        problems.append(\"may be two requirements joined by 'and'\")\n    if not requirement.get(\"owner\"):\n        problems.append(\"no owner\")\n    return problems\n\n\nrequirements = [\n    {\"id\": \"R1\", \"text\": \"The bot must be fast and easy to use.\", \"owner\": \"Dana\"},\n    {\"id\": \"R2\", \"text\": \"The bot must answer 95% of order-status questions within 3 seconds.\", \"owner\": \"Dana\"},\n    {\"id\": \"R3\", \"text\": \"The bot must hand off to a human after 2 failed attempts.\", \"owner\": \"\"},\n]\nfor item in requirements:\n    print(item[\"id\"], check(item) or \"ok\")\n\ntry:\n    check({\"id\": \"R4\"})\nexcept ValueError as error:\n    print(\"rejected:\", error)",
        "explanation": "A linter for requirement text: it flags missing 'shall/must', vague words, no number to test, possible compound requirements and no owner. It is a heuristic to catch obvious problems before a review, not a replacement for one. Malformed input raises a clear error.",
        "walkthrough": [
          {
            "code": "VAGUE = (\"fast\", \"easy\", \"user-friendly\", \"robust\", \"scalable\", \"secure\", \"flexible\", \"etc\", \"as needed\", \"seamless\")",
            "explanation": "Words that sound meaningful but cannot be tested. Each needs a number or an example."
          },
          {
            "code": "if not isinstance(requirement, dict) or \"text\" not in requirement:\n    raise ValueError(\"requirement needs a 'text' field\")",
            "explanation": "Validate the input shape first so bad data from a spreadsheet import does not produce a false 'ok'."
          },
          {
            "code": "if not re.search(r\"\\bshall\\b|\\bmust\\b\", text, re.I):\n    problems.append(\"no 'shall' or 'must'\")",
            "explanation": "A requirement states an obligation. 'The bot answers questions' is a description, not a commitment."
          },
          {
            "code": "if not re.search(r\"\\d\", text):\n    problems.append(\"no number to test against\")",
            "explanation": "No digit usually means no threshold, so pass or fail becomes an opinion."
          },
          {
            "code": "if \" and \" in text.lower():\n    problems.append(\"may be two requirements joined by 'and'\")",
            "explanation": "Atomic requirements can be accepted or rejected independently. This is a hint only; some 'and's are legitimate."
          },
          {
            "code": "for item in requirements:\n    print(item[\"id\"], check(item) or \"ok\")",
            "explanation": "R1 fails several checks, R2 passes, R3 has a good statement but nobody owns it."
          }
        ]
      },
      {
        "title": "Sample requirement document (markdown, not executable)",
        "language": "markdown",
        "code": "# Order-status assistant: requirements v0.3\nOwner: Dana Ruiz (Support) | Sponsor: Omar Haddad | Date: 2026-03-18\n\n## Problem (from discovery)\nOrder-status lookups take agents about 6 min each and are 55% of tickets.\n\n## Success metric\nMedian status-ticket handling time drops from 6 min to under 1 min.\n\n## Functional\n- FR1 (Must): The assistant must return an order's status when given an order ID or email.\n- FR2 (Must): The assistant must hand the conversation to a human after 2 failed attempts.\n- FR3 (Should): The assistant should offer the tracking link when one exists.\n\n## Non-functional\n- NFR1 (Must): 95% of replies within 3 s at 20 concurrent chats.\n- NFR2 (Must): No customer data may appear in logs.\n- NFR3 (Must): At least 90% correct on the 200-case test set supplied by Support.\n\n## Constraints\n- Data stays in the EU region. Read-only access to the order API.\n\n## Out of scope\n- Refunds, address changes, voice channel.\n\n## Assumptions\n- A1: Order API supports lookup by email (owner: Priya, verify by 03-22).\n\n## Acceptance\n- Each requirement maps to a test in the shared sheet; Dana signs off.",
        "explanation": "One page, each item owned and testable, with scope, constraints and assumptions stated. Notice that the success metric traces back to a discovery number and that the AI-specific requirement (NFR3) names an evaluation set. All figures are illustrative."
      },
      {
        "title": "Worked conversation: from vague to testable (transcript, not executable)",
        "language": "text",
        "code": "Customer: The assistant should be fast and accurate.\nFDE: When it is fast enough, what would you see?\nCustomer: Customers don't complain about waiting.\nFDE: Roughly how long do they wait before complaining on chat?\nCustomer: Over 5 seconds feels slow. Under 3 is great.\nFDE: Then I'll write: 95% of replies within 3 seconds. Is 1 in 20 slower acceptable?\nCustomer: Yes, if none go over 10.\nFDE: Good: 95% within 3 s, none over 10 s. Now accurate. Can your team give me 200 real questions with the right answers?\nCustomer: We can do 100 this week.\nFDE: Then: at least 90% correct on that set. What counts as wrong?\nCustomer: Wrong status, or showing someone else's order.\nFDE: The second is never acceptable, so it becomes its own Must: zero cross-customer disclosures.",
        "explanation": "Each vague adjective was converted into a number, a measurement set and a hard limit. The conversation also surfaced a separate, stricter requirement (privacy) that the original sentence hid. Numbers are illustrative."
      }
    ],
    "howItWorks": "Requirement gathering is a cycle of **elicit, draft, validate, prioritize, baseline**. Elicitation pulls information from people and artifacts. Drafting converts it to numbered, atomic statements with a reason and an owner. Validation puts the draft back in front of every stakeholder group, ideally with a prototype or sample outputs, to catch misunderstandings and conflicts. Prioritization (MoSCoW or similar) separates the minimum viable scope from the rest. Baselining freezes a version that later changes must go through.\n\nA **traceability table** keeps the whole thing honest. Each row links a discovery finding, a requirement, a priority, an owner and an acceptance test. When someone asks for a new feature, you can ask which problem it serves and what it replaces; when a test fails, you know which requirement and which person to talk to; when the budget shrinks, you can drop Could items without breaking Musts.\n\nAcceptance criteria are commonly written either as a measurable threshold (\"95% within 3 s over a week\") or as an example in the form Given a context, When an action happens, Then an observable result follows. Use thresholds for qualities and examples for behaviours. Keep a customer-supplied set of real cases; it doubles as test data and as the evaluation set for AI features.",
    "diagram": "  discovery output (problem, baseline, stakeholders)\n                     |\n                     v\n   +-----------+   +-----------+   +-----------+\n   |  elicit   |-->|   draft   |-->| validate  |\n   +-----------+   +-----------+   +-----+-----+\n         ^                               |\n         |   conflicts / gaps found      v\n         +-------------------------+-----------+\n                                   | prioritize|\n                                   | (MoSCoW)  |\n                                   +-----+-----+\n                                         |\n                                         v\n                                   +-----------+\n                                   | baseline  |\n                                   | + sign-off|\n                                   +-----+-----+\n                                         |\n                          trace: problem -> requirement -> test",
    "whyItExists": "Without written requirements, each person carries a private picture of the finished product, and the differences only appear at delivery when fixing them is most expensive. Writing forces ambiguity into the open while it is cheap to resolve, gives acceptance a definition other than opinion, and creates a baseline against which change can be priced fairly. The alternative, working from conversations and a prototype alone, can be fine for small, fast projects but breaks down once several stakeholders, integrations or compliance rules are involved.",
    "whenToUse": "After discovery and before design or estimation on any project with more than one stakeholder, an integration, a deadline or money attached. Revisit it at each phase boundary and whenever the customer proposes a change. For AI projects use it to fix quality targets, escalation behaviour and data rules before building anything that looks like a demo.",
    "whenNotToUse": "Do not produce a 40-page specification for a two-week prototype whose purpose is to learn; write a short goal, a few acceptance checks and the out-of-scope list. Do not pin down details that are cheap to change and likely to change, such as visual layout in an early prototype. And do not treat requirements as frozen when evidence shows they are wrong; use the change process instead of defending the document.",
    "commonMistakes": [
      "Writing quality words ('fast', 'user-friendly', 'accurate') with no number, measurement or example.",
      "Packing several requirements into one sentence with 'and', so partial delivery cannot be judged.",
      "Skipping non-functional requirements (performance, privacy, availability, accessibility, cost) until they fail in production.",
      "Having only the sponsor sign off while users and system owners never read the document.",
      "Leaving out the out-of-scope list and assumptions, which invites scope creep and hidden dependencies.",
      "Marking everything as Must so priorities carry no information when time or budget shrinks.",
      "Writing acceptance tests at the end instead of with each requirement, so acceptance becomes an argument."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify each as functional, non-functional, constraint or assumption, and say whether it is testable as written: (a) 'The app must be fast', (b) 'Reply within 2 seconds for 95% of requests', (c) 'Data must remain in the EU', (d) 'The CRM exposes an export API', (e) 'The user can reset a password by email'."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the requirement checker: add a check for passive voice patterns such as 'will be handled', a check that a priority from M, S, C, W is present, and a summary that counts passing and failing requirements. Run it on 8 requirements you wrote for a to-do app."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a law firm wants an AI tool to summarize contracts. Using a discovery summary you invent, write a one-page requirement document with a problem statement, success metric, 5 FRs, 5 NFRs (include one AI-quality target on a test set and one privacy requirement), constraints, out-of-scope items, assumptions with owners, and an acceptance test for each requirement."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: give your document to two peers and ask each to find three ways to deliver something that technically meets a requirement but disappoints the customer (for example, 3 s at one concurrent user). Log each loophole, fix the requirement wording, and add the missing NFR or constraint. Also plant a conflict between two requirements and check whether reviewers find it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page requirements runbook for your team: the template, the six quality properties, MoSCoW rules, the NFR checklist, who must review, how to baseline and version, and a worked before/after example of a vague requirement turned testable."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What makes a good requirement?",
        "answer": "It is necessary, unambiguous, testable, atomic, feasible and owned. In practice that means one behaviour or quality, a number or example that decides pass or fail, a reason traced back to a customer problem and a person who can answer questions. 'Fast' fails; '95% within 3 seconds over a week' passes."
      },
      {
        "question": "How do you handle a customer who says 'just make it user-friendly'?",
        "answer": "I ask what a user doing a specific task would experience when it is friendly, then convert that into measurable terms such as task completion rate, steps or time for a new user, or a usability test with five real users. I confirm the numbers with the customer and put the test in the acceptance criteria."
      },
      {
        "question": "Difference between functional and non-functional requirements, and why do NFRs get missed?",
        "answer": "Functional requirements describe what the system does; non-functional ones describe how well and within what limits (speed, availability, security, privacy, cost, accessibility). NFRs get missed because customers think in features and demos hide them. I use a checklist in every project so the questions are asked even when nobody volunteers them."
      },
      {
        "question": "Two stakeholders give conflicting requirements. What do you do?",
        "answer": "I write both down with their owners and the reasons, show the impact of each choice, and put the conflict in front of the sponsor or a joint meeting for a decision. I do not quietly pick one. The decision and its date go in the document so it is not reopened by accident."
      },
      {
        "question": "How do you write requirements for an AI feature whose output varies?",
        "answer": "I specify measurable targets on a labelled evaluation set (accuracy, no unsafe or cross-customer outputs), latency and cost limits, and what happens on low confidence, such as handoff to a human. I get real example cases from the customer, and I define how the set is refreshed. The requirement is a quality bar plus a fallback, not a promise of perfect answers."
      },
      {
        "question": "Mid-project the customer adds a big new requirement. How do you respond?",
        "answer": "I ask which problem it serves, trace it against the baseline and estimate the impact on scope, time and cost. Then I give options: swap it for a lower-priority item, extend the timeline or defer it. The customer decides; I make the trade-off visible and update the baseline with their agreement."
      },
      {
        "question": "How much requirement detail is enough?",
        "answer": "Enough that two people reading it would build and test the same thing for the parts that are costly to change: integrations, data, compliance and the success metric. Cheap, reversible details can stay light and be settled through a prototype. I match the level of detail to the cost of getting it wrong."
      },
      {
        "question": "How do you make sure the requirements are actually agreed, not just written?",
        "answer": "I review them with every stakeholder group, including users and system owners, not only the sponsor, and use sample outputs or a prototype so people react to something concrete. I record who agreed and when, version the document and agree on the change process. Silence in a meeting is not agreement; I ask each owner to confirm their items."
      }
    ],
    "relatedTopics": [
      "customer-discovery",
      "functional-requirements",
      "non-functional-requirements",
      "scope-definition",
      "requirement-changes"
    ],
    "keywords": [
      "requirements",
      "acceptance criteria",
      "MoSCoW",
      "traceability",
      "scope",
      "NFR"
    ]
  },
  {
    "id": "functional-requirements",
    "title": "Functional requirements",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): describe what the system does, in a form you can test.",
    "explanation": "A **functional requirement** states a behaviour: given some situation, the system does something observable for a user or another system. \"A manager can approve a submitted expense\" is functional; \"it should feel quick\" is not. They matter because they are the contract: what you build, demo, test and get paid for is measured against them.\n\nA usable requirement has three parts. A **subject and verb** (who or what does what), a **trigger or precondition** (when), and **acceptance criteria**: concrete checks that decide done. A common format is **Given / When / Then**: Given a submitted expense and a manager, when the manager approves, then the status is approved and the employee is notified. Stories (\"As a manager I want... so that...\") add the reason, which is what lets you suggest a cheaper way to meet the real need.\n\nThe mental model: a requirement is a **testable claim about observable behaviour**. If two people could read it and build different things, it is not finished. Cover the unhappy paths too: what happens on an invalid input, a duplicate submit, a missing permission, an empty result.\n\n**What actually goes wrong in production:**\n- **Vague wording.** \"Fast\", \"easy\", \"etc.\" mean different things to each reader, and the dispute arrives at acceptance. Fix: rewrite until each has a check a stranger could run, and flag vague words in review.\n- **Missing edge cases.** The build works for the demo data, then fails on a duplicate, a refund or a user with two roles. Fix: for every requirement ask \"what if it is empty, repeated, late, or not allowed?\" and write those as criteria.\n- **Implicit requirements.** The old system silently did something (rounded to cents, skipped weekends) nobody listed, and users notice on day one. Fix: walk through the existing system's outputs and real records with the people who use them.",
    "analogy": "Like the list of buttons on a remote control, each with an exact promise: press this, this happens. A button that does \"something sensible\" cannot be tested or relied on.",
    "examples": [
      {
        "title": "A requirement as an executable acceptance check",
        "code": "const requirement = {\n  id: \"FR-12\",\n  text: \"A manager can approve a submitted expense.\",\n  given: { expense: { status: \"submitted\", owner: \"eve\" }, user: { name: \"bob\", role: \"manager\" } },\n  when: \"approve\",\n  then: { status: \"approved\", notify: \"eve\" },\n};\n\nfunction approve({ expense, user }) {\n  if (user.role !== \"manager\") throw new Error(\"forbidden\");\n  if (expense.status !== \"submitted\") throw new Error(\"not submitted\");\n  return { status: \"approved\", notify: expense.owner };\n}\n\nconst actual = approve(requirement.given);\nconst passed = JSON.stringify(actual) === JSON.stringify(requirement.then);\nconsole.log(requirement.id, passed ? \"PASS\" : \"FAIL\", actual);",
        "explanation": "Given/When/Then written as data and checked against a small implementation. Real projects put this in the test suite, but the shape is the same: the requirement itself says what to assert. Runs as-is with Node.",
        "walkthrough": [
          {
            "code": "given: { expense: {...}, user: { role: \"manager\" } }",
            "explanation": "The precondition: a submitted expense and a user who is a manager. Stating it removes guesswork about starting state."
          },
          {
            "code": "then: { status: \"approved\", notify: \"eve\" }",
            "explanation": "The observable outcome, including the side effect (the email). If it is not listed, nobody checks it."
          },
          {
            "code": "if (user.role !== \"manager\") throw new Error(\"forbidden\");",
            "explanation": "The implementation also guards the unhappy paths, which a good requirement would list as extra criteria."
          },
          {
            "code": "JSON.stringify(actual) === JSON.stringify(requirement.then)",
            "explanation": "Comparing actual and expected turns the sentence into PASS or FAIL, which is what acceptance means."
          }
        ]
      },
      {
        "title": "Failure case: a lint for vague requirements",
        "code": "const vague = [\"fast\", \"easy\", \"user-friendly\", \"etc\", \"flexible\", \"appropriate\", \"as needed\", \"robust\"];\n\nfunction lint(requirement) {\n  const problems = [];\n  const text = requirement.text.toLowerCase();\n  for (const word of vague) if (text.includes(word)) problems.push(`vague word \"${word}\"`);\n  if (!/\\b(can|shall|must|returns|sends)\\b/.test(text)) problems.push(\"no clear behaviour verb\");\n  if (!requirement.acceptance || requirement.acceptance.length === 0) problems.push(\"no acceptance criteria\");\n  return problems;\n}\n\nconst requirements = [\n  { id: \"FR-1\", text: \"The system should be fast and user-friendly, etc.\", acceptance: [] },\n  { id: \"FR-2\", text: \"The API returns orders for a customer ID.\", acceptance: [\"Unknown ID returns 404\", \"Orders sorted newest first\"] },\n];\nfor (const r of requirements) console.log(r.id, lint(r).join(\"; \") || \"ok\");",
        "explanation": "A small review aid that flags vague words, a missing verb and missing acceptance criteria. FR-1 fails on all counts, FR-2 passes. It is a heuristic that catches lazy cases, not meaning. Runs as-is with Node."
      }
    ],
    "howItWorks": "Elicit through interviews, workflow walk-throughs and real records, then write each need as a short statement with an id, an owner and acceptance criteria. Review the list with the customer in plain words, trace each item to a test or demo step, and keep it as a living list: changes go through the same format (see requirement changes). During delivery, every demo and test maps back to an id, so \"done\" is a count of passing criteria rather than an opinion.",
    "whyItExists": "Without written behaviour you and the customer each hold a different picture, and the gap shows up at acceptance when fixing it is most expensive. Written requirements also let you estimate, test and push back on scope from evidence.",
    "whenToUse": "Whenever you build or integrate something for a customer, even a small one: a half-page list with acceptance criteria is enough.",
    "whenNotToUse": "Do not freeze a 60-page specification for exploratory work such as an AI proof of concept where the behaviour is discovered by trying. There, write goals and success measures, then refine requirements as you learn.",
    "commonMistakes": [
      "Writing solutions (\"use a dropdown\") instead of needs (\"pick one of 5 regions quickly\"), which locks in a design before it is understood.",
      "Accepting adjectives like \"fast\", \"simple\" or \"intuitive\" as requirements. Turn each into a number or a check, or move it to non-functional requirements.",
      "Listing only the happy path. Errors, empty states, permissions and duplicates are where integrations break.",
      "Taking one stakeholder's view as the whole. The approver, the operator and the data owner each need their own questions.",
      "Mixing several behaviours in one line (\"approve and notify and archive\"), so a partial result cannot be marked pass or fail."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take five sentences from a real or invented customer email and classify each as functional, non-functional, a constraint or a solution in disguise. Draw the line between \"what it does\" and \"how well\"."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write ten functional requirements for an expense-approval feature in Given/When/Then form, each with an id and at least two acceptance criteria. Turn three into small automated checks like the first example."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: interview someone about a manual process they own (for example, weekly report assembly). Produce a one-page requirements list with priorities and an \"unhappy paths\" section, then review it with them and record what they corrected."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: give the vague-requirement lint five sneaky requirements it passes but that are still ambiguous. Then rewrite each, and list which classes of ambiguity a script cannot catch."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page template you would reuse on engagements: id, statement, rationale, owner, priority, acceptance criteria, unhappy paths, linked test. Include a filled-in example and a review checklist of vague words and missing cases."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What makes a requirement testable?",
        "answer": "It states an observable outcome under a stated precondition, with no words that two readers could interpret differently. If you can write a pass/fail check from it without asking the author anything, it is testable. Acceptance criteria are how you force that."
      },
      {
        "question": "A customer says \"the report should be easy to use\". What do you do?",
        "answer": "I do not write it down as is. I ask who uses it, how often, and what they do today that is hard, then turn the answers into checks such as \"a new analyst produces the weekly report in under five minutes without help\". Anything I cannot make concrete I record as an open question, not a requirement."
      },
      {
        "question": "How do you separate a need from a stated solution?",
        "answer": "I ask \"what problem does that solve and what happens if we do not do it?\". Customers often say \"add an export button\" when the need is \"finance must reconcile weekly\", which may be met by a scheduled feed. I record both, and propose the cheaper way to meet the need."
      },
      {
        "question": "How do you find requirements nobody mentions?",
        "answer": "I shadow real use and read real data from the old system: odd rounding, special cases, manual workarounds. Those encode rules people no longer notice. I also ask \"what went wrong last time?\" because past incidents reveal hidden duties."
      },
      {
        "question": "Two stakeholders give conflicting requirements. How do you proceed?",
        "answer": "I show the conflict to both in writing with the trade-off, and ask the sponsor or process owner to decide, recording the decision and date. Quietly picking one side is how you get blamed later. If it blocks work, I build the part that does not depend on it first."
      },
      {
        "question": "How detailed should requirements be on a short engagement?",
        "answer": "Detailed enough that acceptance is not an argument, and no more. For a two-week integration, a one-page list with criteria is right; for a regulated system, add traceability to tests. I scale the format to the cost of a misunderstanding."
      }
    ],
    "relatedTopics": [
      "non-functional-requirements",
      "requirement-gathering",
      "scope-definition",
      "requirement-changes"
    ],
    "keywords": [
      "functional requirements",
      "user stories",
      "acceptance criteria",
      "given when then",
      "traceability",
      "edge cases"
    ]
  },
  {
    "id": "non-functional-requirements",
    "title": "Non-functional requirements",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): define how well the system must work, with numbers you can test.",
    "explanation": "**Non-functional requirements** (NFRs, also called quality attributes) describe how well the system must behave rather than what it does: speed, availability, security, privacy, capacity, observability, maintainability, cost. Customers rarely volunteer them, yet they often decide acceptance: a correct system that takes 40 seconds per page or loses data once a month is a failed project.\n\nAn NFR is only useful when it is **measurable**: a metric, a threshold, a condition and a way to measure. Compare \"must be fast\" with \"95% of search requests complete in under 500 ms at 50 concurrent users, measured at the load balancer\". The second can be tested, priced and argued about. Use **percentiles** (p95, p99) for latency, not averages: an average hides the slow tail that users actually feel.\n\nAvailability targets translate to a **downtime budget**: 99% allows roughly 7 hours per month, 99.9% about 43 minutes, 99.99% about 4 minutes. Each extra nine commonly costs disproportionately more (redundancy, on-call, failover testing). So an NFR is also a **price tag**: ask what an hour of downtime really costs the customer, and let that set the target instead of picking a nice-sounding number.\n\nOther qualities need the same treatment. **Security and privacy**: who may see which data, encryption in transit and at rest, audit trail, retention, applicable regulations (varies by country and industry). **Scalability**: expected volume now and in a year, plus peak versus average. **Recoverability**: RPO (how much data you can lose) and RTO (how long recovery may take). **Operability**: logs, alerts, who is paged.\n\n**What actually goes wrong in production:**\n- **Unstated NFR discovered at go-live.** The nightly job must finish before 6 am, but nobody said so, and it now takes 9 hours. Fix: ask for deadlines, volumes and peak periods in discovery, and test with production-sized data early.\n- **Average hides the tail.** Mean latency looks fine while 5% of users wait seconds. Fix: agree percentile targets and measure them from day one.\n- **Targets chosen without cost.** The customer demands 99.99%, then refuses to fund a second region. Fix: show the price of each target and let them choose with the trade-off in front of them.",
    "analogy": "Like a car: it has to drive (functional), but also be safe, economical and comfortable (non-functional). Nobody lists \"brakes work\" until the day they do not.",
    "examples": [
      {
        "title": "A measurable latency target: mean versus p95",
        "code": "const latenciesMs = [120, 135, 140, 150, 160, 170, 180, 200, 220, 240, 260, 300, 320, 380, 450, 520, 600, 700, 1900, 2600];\n\nfunction percentile(values, p) {\n  const sorted = [...values].sort((a, b) => a - b);\n  return sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)];\n}\n\nconst target = { p95Ms: 500 };\nconst mean = latenciesMs.reduce((a, b) => a + b, 0) / latenciesMs.length;\nconst p95 = percentile(latenciesMs, 95);\n\nconsole.log(\"mean\", Math.round(mean), \"ms\");\nconsole.log(\"p95\", p95, \"ms\");\nconsole.log(p95 <= target.p95Ms ? \"NFR met\" : \"NFR violated: p95 target is \" + target.p95Ms + \" ms\");",
        "explanation": "A percentile helper and a threshold check. The mean here is under the 500 ms target, yet the p95 is far over, so a mean-based check would wrongly pass. Runs as-is with Node.",
        "walkthrough": [
          {
            "code": "const latenciesMs = [120, 135, ..., 1900, 2600];",
            "explanation": "Sample request times in milliseconds. Most are quick, a few are very slow, which is typical of real systems."
          },
          {
            "code": "Math.ceil((p / 100) * sorted.length) - 1",
            "explanation": "The nearest-rank method: the index below which p percent of samples fall. Simple and good enough for a check."
          },
          {
            "code": "const mean = ...; const p95 = percentile(latenciesMs, 95);",
            "explanation": "Compute both so the contrast is visible: the mean looks healthy, the p95 does not."
          },
          {
            "code": "p95 <= target.p95Ms ? \"NFR met\" : \"NFR violated...\"",
            "explanation": "The requirement becomes pass or fail, and the message states which target was missed."
          }
        ]
      },
      {
        "title": "Failure case: what an availability target really allows",
        "code": "const MINUTES_PER_30_DAYS = 30 * 24 * 60;\n\nfunction downtimeBudget(availabilityPercent) {\n  return MINUTES_PER_30_DAYS * (1 - availabilityPercent / 100);\n}\n\nfunction check(availabilityPercent, outagesMinutes) {\n  const budget = downtimeBudget(availabilityPercent);\n  const used = outagesMinutes.reduce((a, b) => a + b, 0);\n  return { target: availabilityPercent, budget: +budget.toFixed(1), used, ok: used <= budget };\n}\n\nfor (const target of [99, 99.9, 99.99]) {\n  console.log(target + \"%\", \"allows\", downtimeBudget(target).toFixed(1), \"min/month\");\n}\nconsole.log(check(99.9, [12, 20, 15]));\nconsole.log(check(99.9, [12, 20]));",
        "explanation": "Converts an availability percentage to minutes of allowed downtime per 30 days, then checks real outages against it. Three outages totalling 47 minutes break a 99.9% target of 43.2 minutes, which surprises customers who heard \"three nines\" as \"basically always up\". Runs as-is with Node."
      }
    ],
    "howItWorks": "In discovery, walk a checklist of quality areas and for each ask for a number and its reason: how many users, how many requests at peak, how fast, what outage hurts and how much, what data is sensitive, what must be recoverable. Write each as metric, threshold, condition and measurement method. Then price the demanding ones, agree the priority order when they conflict, and turn each into a test (a load test, a failover drill, a security scan) that runs before acceptance, not after.",
    "whyItExists": "Functional correctness is not enough: users abandon slow or unreliable systems, and security or compliance failures can end a project. Stating NFRs early lets you pick architecture to fit them, because retrofitting speed, security or resilience later usually means rebuilding.",
    "whenToUse": "On every engagement, scaled to the stakes. A small internal tool needs a few lines (users, response time, who may access); a payment or healthcare integration needs a full list with compliance and recovery targets.",
    "whenNotToUse": "Do not gold-plate: demanding 99.99% and sub-100 ms for a weekly back-office report wastes budget. When the quality level is genuinely unknown, as in an early prototype, state a hypothesis and a date to revisit it instead of inventing precise numbers.",
    "commonMistakes": [
      "Writing adjectives (\"fast\", \"secure\", \"scalable\") with no number, so they can never be shown to pass or fail.",
      "Using averages for latency targets. Use p95 or p99 and say where it is measured.",
      "Quoting an availability target without computing the downtime it allows or what it costs to achieve.",
      "Testing performance with toy data. Volumes, record sizes and concurrency should resemble production.",
      "Forgetting NFRs that live outside the code: backups, restore tests, alerting, who is on call, data retention."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List eight quality areas (performance, availability, security, and so on) and, for a customer-facing order portal, write one question for each that you would ask in discovery. Mark which ones the customer will probably not mention."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the percentile script to take a list of samples from a file and report p50, p95 and p99, and to exit non-zero when a target is missed. Add a check that fails if fewer than 100 samples were provided."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: for an invoice-processing service, write six measurable NFRs (latency, throughput, availability, recovery point and time, data retention, access control) each with metric, threshold, condition and test method, and a cost note for the strictest one."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: load test a simple local HTTP server with production-sized payloads and a slow dependency (add a sleep). Show how mean, p95 and p99 diverge, then find which NFR would have caught it and when in the project."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page NFR record for a project: the table of targets, who approved each, the measurement method, the priority order for conflicts, and a section listing NFRs deliberately left unspecified with the date to revisit them."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between a functional and a non-functional requirement?",
        "answer": "Functional requirements say what the system does; non-functional ones say how well it does it, such as speed, availability and security. Both decide acceptance, but NFRs are usually unstated and shape the architecture, so they need to be drawn out deliberately."
      },
      {
        "question": "Why use p95 rather than the average for latency?",
        "answer": "Averages are dominated by the many fast requests and hide the slow tail. At scale, a few percent of slow requests means many unhappy users, and users on busy pages hit the tail often. Percentiles describe what a typical bad experience looks like."
      },
      {
        "question": "A customer asks for 99.99% availability. What do you say?",
        "answer": "I translate it: about four minutes of downtime per month, which usually means redundancy across zones, automated failover and an on-call rotation. Then I ask what an outage costs them per hour and show the price difference to 99.9%. Often a lower target with a good recovery plan is the better deal."
      },
      {
        "question": "How do you find NFRs the customer has not mentioned?",
        "answer": "I ask about deadlines (\"must finish by 6 am\"), peaks (month-end, campaigns), data sensitivity, past incidents and who gets called when it breaks. I also ask for production volumes rather than \"a few records\"."
      },
      {
        "question": "Performance is fine in the demo but poor at the customer's site. What do you check?",
        "answer": "Data volume and shape, concurrency, network distance and the speed of their slowest dependency, since the demo used small data and a local stack. I reproduce with production-sized data, measure percentiles and find the bottleneck before changing anything."
      },
      {
        "question": "Two NFRs conflict, such as strict audit logging and low latency. How do you handle it?",
        "answer": "I make the trade-off explicit to the sponsor with measured numbers, for example asynchronous logging with a short guaranteed buffer. They choose the priority, I record the decision, and the architecture follows it. Hidden trade-offs are what cause disputes later."
      }
    ],
    "relatedTopics": [
      "functional-requirements",
      "identifying-constraints",
      "technical-trade-off-analysis",
      "solution-feasibility"
    ],
    "keywords": [
      "NFR",
      "performance",
      "availability",
      "percentile",
      "downtime budget",
      "RPO",
      "RTO"
    ]
  },
  {
    "id": "scope-definition",
    "title": "Scope definition",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): agree in writing what is included, what is not, and what you assume.",
    "explanation": "**Scope** is the boundary of the work: the features, integrations, environments, data and responsibilities you will deliver by a given date. A good scope statement has four parts: **in scope**, **out of scope**, **assumptions** (facts you rely on, with an owner and a date) and **deliverables with acceptance criteria**. The out-of-scope list is the most valuable and the most often missing, because unspoken expectations are where disputes grow.\n\nScope is one corner of the **project triangle**: scope, time and cost (with quality in the middle). You cannot change one without moving another. This is why scope control is not stubbornness; it is honest arithmetic. When a customer adds something, the useful reply is \"yes, and here is what that does to the date or the budget, or what we could drop\".\n\nMake scope **specific and checkable**. \"Integrate with the ERP\" is a promise of unlimited work; \"read new orders every 15 minutes from the ERP's orders API in the test and production environments, and write them to the warehouse table\" can be estimated and tested. Treat **assumptions** as risks: \"customer provides sandbox access by week 2\" has an owner, and if it slips, the date slips and you say so at once.\n\n**Scope creep** is growth through many small, individually reasonable requests, none approved or priced. It is mostly not malice; it is the natural result of a friendly relationship and a vague boundary. The control is a light **change process**: record the request, estimate its effect, have the sponsor approve or decline, and update the plan.\n\n**What actually goes wrong in production:**\n- **Silent absorption.** You add a few small features without logging them; the buffer disappears and the final week is a crunch. Fix: log every request and its effort, and review the total weekly.\n- **Assumption fails.** Sandbox access arrives six weeks late and the customer expects the original date. Fix: put assumptions in the document with owners, and raise a slip the day it happens, with the date impact.\n- **Ambiguous word, big difference.** \"Migration\" meant one table to you and ten years of history to them. Fix: list data, volumes and cut-offs explicitly, and read the scope aloud with the customer before signing.",
    "analogy": "Like drawing a fence around the garden you will plant. Anyone can ask for flowers outside the fence, but they are a separate job with its own seeds, time and bill.",
    "examples": [
      {
        "title": "A scope document as data, with a request triage",
        "code": "const scope = {\n  inScope: [\"Sync orders to ERP\", \"Daily error report\"],\n  outOfScope: [\"Mobile app\", \"Historical data migration\"],\n  assumptions: [{ text: \"Sandbox API access by week 2\", owner: \"customer IT\", dueWeek: 2 }],\n};\n\nfunction triage(request) {\n  const text = request.toLowerCase();\n  if (scope.inScope.some((item) => text.includes(item.toLowerCase()))) return \"in scope: proceed\";\n  if (scope.outOfScope.some((item) => text.includes(item.toLowerCase()))) return \"out of scope: raise a change request\";\n  return \"unlisted: clarify, then decide\";\n}\n\nfor (const request of [\"Daily error report as PDF\", \"Historical data migration for 2019\", \"Add SSO login\"]) {\n  console.log(request, \"->\", triage(request));\n}",
        "explanation": "In-scope, out-of-scope and assumptions held as data, plus a function that sorts an incoming request into proceed, change request or clarify. The \"unlisted\" case matters most: it forces a conversation instead of a silent yes. Runs as-is with Node; real matching would be a human judgement, not a substring.",
        "walkthrough": [
          {
            "code": "inScope: [\"Sync orders to ERP\", \"Daily error report\"]",
            "explanation": "The promised work, short and specific enough to estimate."
          },
          {
            "code": "assumptions: [{ text, owner, dueWeek }]",
            "explanation": "Each assumption has an owner and a date, so a late dependency is visible and attributable."
          },
          {
            "code": "scope.outOfScope.some(...) ? \"raise a change request\"",
            "explanation": "A match against the out-of-scope list routes the request to a priced decision, not to the developer."
          },
          {
            "code": "return \"unlisted: clarify, then decide\";",
            "explanation": "Anything not listed is neither a yes nor a no. It gets clarified first, then added to one of the lists."
          }
        ]
      },
      {
        "title": "Failure case: measuring silent scope creep",
        "code": "const plan = { baseDays: 40, bufferDays: 6 };\nconst requests = [\n  { what: \"Extra CSV column\", days: 0.5, approvedBy: null },\n  { what: \"Second ERP environment\", days: 3, approvedBy: null },\n  { what: \"Retry dashboard\", days: 4, approvedBy: \"sponsor\" },\n  { what: \"Extra CSV filter\", days: 1, approvedBy: null },\n];\n\nconst unapproved = requests.filter((r) => !r.approvedBy);\nconst silent = unapproved.reduce((sum, r) => sum + r.days, 0);\nconst approved = requests.filter((r) => r.approvedBy).reduce((sum, r) => sum + r.days, 0);\n\nconsole.log(\"absorbed without approval:\", silent, \"days of\", plan.bufferDays, \"buffer\");\nconsole.log(\"approved change requests:\", approved, \"days, new deadline +\", approved, \"days\");\nconsole.log(silent > plan.bufferDays * 0.5 ? \"WARNING: creep is eating the buffer\" : \"buffer healthy\");",
        "explanation": "Four small requests, only one approved. Together the unapproved ones consume 4.5 of 6 buffer days without anyone deciding to spend them. Making the total visible is the first step to a change request. Runs as-is with Node."
      }
    ],
    "howItWorks": "Draft scope from discovery notes: list deliverables, then walk the likely expectations (environments, data, training, support, other systems) and place each under in or out. Add assumptions with owners and dates, and acceptance criteria per deliverable. Review it line by line with the sponsor and get written agreement. During delivery, route every new request through a change log with an effect estimate, and re-read the scope at each milestone to catch drift.",
    "whyItExists": "Customers and engineers each imagine different boundaries, and the gap is paid for by the engineer's time or the relationship. A written boundary replaces memory and goodwill with something both sides can point to.",
    "whenToUse": "At the start of any engagement or phase, and again whenever a new request would change effort, risk or the date.",
    "whenNotToUse": "Do not turn scope into a weapon for refusing every request. In genuinely exploratory work, fix a time-box and a goal instead of a feature list, and treat scope as a budget of effort you spend together.",
    "commonMistakes": [
      "Listing only what is in scope. The out-of-scope list and the assumptions are what prevent the arguments.",
      "Using open words such as \"integrate\", \"support\" or \"migrate\" without environments, volumes, formats and cut-offs.",
      "Accepting small requests without logging them. Ten half-day items add up to a week nobody budgeted.",
      "Writing assumptions with no owner or date, so there is nobody to chase and no trigger to renegotiate.",
      "Agreeing scope with a champion rather than the person who controls budget and sign-off."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take a vague brief such as \"connect our CRM to our billing system\" and list ten questions that would turn it into a bounded scope. Group them into data, environments, people and timing."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a scope summary (in scope, out of scope, five assumptions with owners and dates, deliverables with acceptance criteria) for a two-week order-sync integration. Extend the triage script to also flag requests that touch an assumption."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: run a mock kickoff where a friend plays a customer who keeps adding requests. Keep a change log with effort estimates, and finish with a one-page summary of what was agreed, declined and deferred."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: take your scope document and write ten plausible customer requests that sit on the boundary. Decide each as in, out or clarify, and note which scope sentence was too vague to decide. Rewrite those sentences."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page change-request template and procedure: what to record, how to estimate impact on date and cost, who approves, how the plan updates. Include a worked example and the exact words you would use to say yes-with-a-price."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What goes into a good scope statement?",
        "answer": "In-scope deliverables with acceptance criteria, an explicit out-of-scope list, assumptions with owners and dates, and the environments and data involved. The out-of-scope list and assumptions are what prevent disputes. It should be short enough that the customer actually reads it."
      },
      {
        "question": "What is scope creep and how do you control it?",
        "answer": "It is growth through many small, unapproved additions. I control it with a written boundary and a light change process: log the request, estimate its effect, and have the sponsor accept the date or cost change or swap something out. Visibility matters most, since creep usually comes from kindness."
      },
      {
        "question": "A customer asks for a \"quick\" extra feature mid-project. What do you do?",
        "answer": "I do not refuse and I do not silently absorb. I estimate honestly, say \"yes, and it adds two days, or we could drop X\", and let the sponsor choose. If it truly is small, I log it and spend buffer deliberately so the decision is visible."
      },
      {
        "question": "An assumption in the scope turns out false. What now?",
        "answer": "I raise it immediately with the evidence and the impact on date or cost, referring to the assumption we wrote down. Then I propose options: wait, mock the dependency, or reduce scope."
      },
      {
        "question": "How do you handle a champion who agrees to everything but lacks sign-off authority?",
        "answer": "I get the scope and changes confirmed by the person who owns budget, even if briefly in writing, while keeping the champion informed. Otherwise the agreement disappears when a manager reviews the bill."
      },
      {
        "question": "How would you scope an AI proof of concept where results are uncertain?",
        "answer": "I scope the question, the data and a time-box, plus explicit success criteria and a decision point, rather than a feature list. Out of scope covers production hardening and integrations. The deliverable is evidence to decide go, rescope or stop."
      }
    ],
    "relatedTopics": [
      "requirement-gathering",
      "requirement-changes",
      "estimation-and-prioritization",
      "functional-requirements"
    ],
    "keywords": [
      "scope",
      "scope creep",
      "assumptions",
      "out of scope",
      "change request",
      "deliverables"
    ]
  },
  {
    "id": "identifying-constraints",
    "title": "Identifying constraints",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): find the fixed limits a solution must respect before you design it.",
    "explanation": "A **constraint** is a fixed limit on the solution that you cannot negotiate away on your own: a legacy system with no API, data that must stay in a region, a deadline tied to a regulatory date, a budget cap, a change freeze, a team that can only support one language. Requirements say what to build; constraints say within what boundaries. Finding them early is cheap; finding them after you have designed is a rewrite.\n\nUseful categories to walk through: **technical** (existing systems, protocols, network rules, firewalls, available environments), **legal and compliance** (data residency, privacy law, industry standards, audit duties; varies by country and sector), **security** (approved vendors, authentication, who may access what), **time and money** (deadline, budget, licence limits), **people** (skills, who maintains it afterwards, who is available to answer questions), and **organisational** (approvals, procurement, change freezes, politics).\n\nThe key skill is separating **hard constraints** from **preferences and habits**. \"We must use Java\" may be a real support limit or just what the CTO mentioned once. Test each with: \"What would happen if we did not? Who decided that and when? Can we ask them?\" Record a source for each and mark it **verified** or **assumed**. Verified constraints shape the design; assumed ones go on a list to challenge, because a false constraint can silently double the cost.\n\nConstraints also carry through to **handover**: if the customer's team can only run what they already know, a clever stack you cannot hand over is a failed delivery.\n\n**What actually goes wrong in production:**\n- **Late compliance block.** The design sends text to an external AI service, then the privacy officer says customer data may not leave the region. Fix: ask security and legal at the start, get the rule in writing, and check designs against it before building.\n- **No API.** The old system has none, and the team had planned REST calls. Fix: during discovery, ask to see how integration is actually done today and test one real read in the customer's environment.\n- **Hidden approval lead time.** Production access takes six weeks to approve and the plan assumed two days. Fix: ask \"who must approve what, and how long does it take?\" and start those requests in week one.",
    "analogy": "Like planning a trip when you already know the budget, the dates, and that you cannot fly. You do not design the perfect route first and then discover the airport is off the table.",
    "examples": [
      {
        "title": "A constraint register: fixed, verified, and to challenge",
        "code": "const register = [\n  { id: \"C1\", text: \"Orders DB has no API; read-only SQL view only\", kind: \"technical\", fixed: true, source: \"customer DBA\", verified: true },\n  { id: \"C2\", text: \"Data must stay in the EU\", kind: \"legal\", fixed: true, source: \"DPO email 3 Mar\", verified: true },\n  { id: \"C3\", text: \"Must use the customer's Java stack\", kind: \"technical\", fixed: false, source: \"CTO, in passing\", verified: false },\n  { id: \"C4\", text: \"Go-live before the Dec change freeze\", kind: \"time\", fixed: true, source: \"PM\", verified: true },\n];\n\nconst hard = register.filter((c) => c.fixed && c.verified);\nconst toChallenge = register.filter((c) => !c.verified || !c.fixed);\n\nconsole.log(\"design inside:\", hard.map((c) => c.id).join(\", \"));\nfor (const c of toChallenge) console.log(\"ask:\", c.id, \"is this truly fixed? source:\", c.source);",
        "explanation": "Each constraint records its kind, whether it is fixed, its source and whether it has been verified. Only fixed and verified items bound the design; the rest become questions. Runs as-is with Node.",
        "walkthrough": [
          {
            "code": "{ id: \"C1\", kind: \"technical\", fixed: true, ... }",
            "explanation": "Give each constraint an id and a category so it can be referred to in design reviews."
          },
          {
            "code": "verified: false",
            "explanation": "C3 was mentioned in passing. It is not yet confirmed as fixed, so it is not allowed to shape the design."
          },
          {
            "code": "register.filter((c) => c.fixed && c.verified)",
            "explanation": "The design boundary: constraints confirmed as truly fixed."
          },
          {
            "code": "toChallenge ... \"is this truly fixed?\"",
            "explanation": "The rest become questions for the owner."
          }
        ]
      },
      {
        "title": "Failure case: a design checked against constraints",
        "code": "const constraints = {\n  allowedRegions: [\"eu-west-1\", \"eu-central-1\"],\n  allowedOutboundHosts: [\"erp.customer.example\"],\n  maxMonthlyCostUsd: 800,\n};\n\nfunction checkDesign(design) {\n  const violations = [];\n  for (const region of design.regions) {\n    if (!constraints.allowedRegions.includes(region)) violations.push(`region ${region} breaks data residency`);\n  }\n  for (const host of design.outboundHosts) {\n    if (!constraints.allowedOutboundHosts.includes(host)) violations.push(`outbound call to ${host} is not allow-listed`);\n  }\n  if (design.monthlyCostUsd > constraints.maxMonthlyCostUsd) violations.push(`cost ${design.monthlyCostUsd} exceeds cap`);\n  return violations;\n}\n\nconst design = { regions: [\"eu-west-1\", \"us-east-1\"], outboundHosts: [\"erp.customer.example\", \"api.llm-vendor.example\"], monthlyCostUsd: 650 };\nconst violations = checkDesign(design);\nconsole.log(violations.length ? violations : \"design fits constraints\");",
        "explanation": "A proposed design is compared with machine-checkable limits (regions, allow-listed outbound hosts, a cost cap). It catches both a region violation and a call to an unapproved external API before anything is built. Runs as-is with Node; real checks would read infrastructure config."
      }
    ],
    "howItWorks": "Run a constraint interview with each function: IT, security, legal or compliance, finance, operations and the business owner. For each ask what cannot change, what must be used, what needs approval and how long it takes, and what has gone wrong before. Log each with a source and verified flag, challenge the unverified ones, and publish the register to the team. Check every architecture option against it, and re-open it at milestones.",
    "whyItExists": "Constraints rule out options, and the cheapest time to learn that is before you commit to a design. They also expose the real cost of a goal: a requirement that clashes with a hard constraint needs a decision from the customer, not a quiet workaround.",
    "whenToUse": "During discovery, before proposing architecture, and again when circumstances change: a new compliance review, a new system in scope, a moved deadline.",
    "whenNotToUse": "Do not treat preferences as constraints. If \"we have always done it this way\" is the only reason, ask who owns the decision, since challenging a habit is cheaper than accommodating it.",
    "commonMistakes": [
      "Assuming a constraint is fixed without asking, and designing around a limit that did not exist.",
      "Not recording who stated it and when, so it cannot be verified or revisited.",
      "Talking only to the sponsor. Security, IT operations and legal hold constraints the sponsor may not know.",
      "Ignoring approval lead times, such as access requests, vendor onboarding and security reviews, until they block the schedule.",
      "Forgetting people constraints: who will run this after you leave, and what they can support."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify these as hard constraint, soft preference or requirement: \"data stays in the EU\", \"we like blue dashboards\", \"go-live before the Dec freeze\", \"it should email the manager\", \"our team knows only Java\". Say how you would test each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a constraint-interview guide with three questions each for IT, security, legal, finance and operations. Extend the register script to output the questions to ask for every unverified or non-fixed item."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: for a project that must send invoices to a customer's ERP behind a firewall, build a register of at least eight constraints with sources, then test two against a real or mocked environment (for example, can you reach the host?)."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: take a design and a constraint register, then invent three constraints discovered late (a region rule, an approval delay, a banned library). For each, estimate the rework and the question in discovery that would have caught it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page constraint record for a project: the register, owners, verification status, approval lead times and the list of constraints you challenged with outcomes. Include a short note on how it feeds the architecture proposal and handover plan."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between a requirement and a constraint?",
        "answer": "A requirement says what the system must do or how well; a constraint is a fixed limit on how you may do it, such as data residency or a mandated platform. Constraints narrow the design space, and a requirement that conflicts with one needs a decision from the customer."
      },
      {
        "question": "How do you tell a true constraint from a preference?",
        "answer": "I ask who decided it, why, and what happens if we do not follow it, then confirm with the owner and record the source. If the answer is \"we have always done it\" it is a preference."
      },
      {
        "question": "Which constraints do customers most often forget to mention?",
        "answer": "Compliance and data-handling rules, approval lead times, change freezes, network and firewall limits, and who will support the system afterwards. They are invisible to the sponsor and known only to security, IT or legal, so I ask those teams directly."
      },
      {
        "question": "You discover a hard constraint that makes the planned approach impossible. What do you do?",
        "answer": "I raise it at once with the evidence, the impact on date and cost, and two or three options, such as a different approach, a phased delivery or a waiver request. I do not work around it silently, because it often involves a compliance or security risk the customer must own."
      },
      {
        "question": "How do constraints affect an AI solution specifically?",
        "answer": "Data residency and privacy rules may restrict which model providers and regions you can use or what data you can send; network rules can block external APIs; and the customer's team may be unable to run what you build."
      },
      {
        "question": "How do you keep a constraint list useful over a long project?",
        "answer": "I keep it short, with a source and verified flag per item, publish it where the team works, and review it at each milestone."
      }
    ],
    "relatedTopics": [
      "solution-feasibility",
      "architecture-proposals",
      "non-functional-requirements",
      "scope-definition"
    ],
    "keywords": [
      "constraints",
      "compliance",
      "data residency",
      "hard vs soft",
      "approvals",
      "limits"
    ]
  },
  {
    "id": "solution-feasibility",
    "title": "Solution feasibility",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): prove cheaply that an idea can work, with evidence, before anyone commits time or money.",
    "explanation": "A **feasibility check** answers one question: can this be built and run well enough, with this customer's data, systems, people and budget? It is the smallest experiment that turns the biggest unknowns into evidence, so the customer can say go, change, or stop.\n\nCheck five dimensions, and rank them by how likely each is to kill the idea:\n- **Data**: does it exist, can you get it, is it clean, complete and legally usable? This is the most common killer.\n- **Access and integration**: is there an API or export, what are the auth, rate limits and network rules, who owns the system and will they let you in?\n- **Technical**: can the technique reach the accuracy, latency and volume required? Test with real samples, not demos.\n- **Operational**: who runs it after you leave, and does it fit their security rules?\n- **Cost and time**: running cost at real volume and whether the benefit pays for it.\n\nThe method is **riskiest assumption first**. List what must be true for the idea to work, order by (chance it is false) times (cost if it is false), and run the cheapest test of the top item: call the API once, run the model on 20 real documents, pull a week of the export and profile it. End with a verdict of **feasible**, **feasible with changes**, or **not feasible**, plus the evidence and what you did not test.\n\n**What actually goes wrong in production**\n- **Demo data, not real data**: the spike ran on 10 clean samples, then live data has scans, mixed languages and missing fields, and accuracy halves. Fix: sample randomly from the real export and include the ugly cases.\n- **Access blocked late**: the API exists but needs a security review that takes six weeks, or the data owner never agreed. Fix: ask for access and name the data owner in week one.\n- **Works at 20, fails at scale**: the spike passed, but at 50,000 items the rate limit, cost or latency breaks it. Fix: do the arithmetic (items per day times cost and time per item) before declaring feasible.",
    "analogy": "Like testing whether the sofa fits through the door, and the stairwell, before you buy it.",
    "examples": [
      {
        "title": "Feasibility spike: score an extractor on labelled samples",
        "language": "javascript",
        "code": "const samples = [\n  { text: \"Invoice INV-1001 total 250.00 USD\", id: \"INV-1001\", total: 250 },\n  { text: \"INV-1002 Total: 1,200.50\", id: \"INV-1002\", total: 1200.5 },\n  { text: \"Invoice INV-1003 total 80\", id: \"INV-1003\", total: 80 },\n  { text: \"inv 1004 amount due 99.99\", id: \"INV-1004\", total: 99.99 },\n  { text: \"INV-1005 TOTAL 15.25 EUR\", id: \"INV-1005\", total: 15.25 },\n];\n\nfunction extract(text) {\n  const id = text.match(/INV-\\d+/);\n  const total = text.match(/total:?\\s+([\\d.,]+)/i);\n  return {\n    id: id ? id[0] : null,\n    total: total ? Number(total[1].replace(/,/g, \"\")) : null,\n  };\n}\n\nconst correct = samples.filter((s) => {\n  const got = extract(s.text);\n  return got.id === s.id && got.total === s.total;\n});\nconst accuracy = correct.length / samples.length;\nconst verdict = accuracy >= 0.95 ? \"feasible\" : accuracy >= 0.8 ? \"feasible with changes\" : \"not feasible\";\nconsole.log({ accuracy, verdict });\nfor (const s of samples) if (!correct.includes(s)) console.log(\"miss:\", s.text);",
        "explanation": "A tiny spike: a labelled sample, a naive extractor, an accuracy number and a verdict with explicit thresholds.",
        "walkthrough": [
          {
            "code": "const samples = [ { text: ..., id: ..., total: ... } ]",
            "explanation": "Real examples with the correct answer written by a person. Without labels you only have opinions."
          },
          {
            "code": "function extract(text) { ... }",
            "explanation": "The cheapest thing that might work; the point is to measure, not build."
          },
          {
            "code": "const correct = samples.filter(...)",
            "explanation": "Count a sample as correct only if every required field matches, which is how the customer will judge it."
          },
          {
            "code": "const accuracy = correct.length / samples.length;",
            "explanation": "One number to discuss. Quote it with the sample size; 5 is too small to promise anything."
          },
          {
            "code": "const verdict = accuracy >= 0.95 ? ... : ...",
            "explanation": "Agree thresholds before running."
          },
          {
            "code": "for (const s of samples) if (!correct.includes(s)) ...",
            "explanation": "The misses are the real output: they show the format varies."
          }
        ]
      },
      {
        "title": "Failure case: profile a data export before promising anything",
        "language": "python",
        "code": "import csv, io\nfrom collections import Counter\n\nexport = \"\"\"id,email,created\n1,a@x.com,2024-01-05\n2,,05/01/2024\n2,b@x.com,2024-02-10\n3,c@x.com,2024-03-01\n4,,2024-03-09\n\"\"\"\n\nrows = list(csv.DictReader(io.StringIO(export)))\nmissing_email = sum(1 for r in rows if not r[\"email\"]) / len(rows)\ndupes = [k for k, n in Counter(r[\"id\"] for r in rows).items() if n > 1]\nbad_dates = [r[\"id\"] for r in rows if not (len(r[\"created\"]) == 10 and r[\"created\"][4] == \"-\")]\n\nproblems = []\nif missing_email > 0.1:\n    problems.append(f\"{missing_email:.0%} of rows have no email\")\nif dupes:\n    problems.append(f\"duplicate ids: {dupes}\")\nif bad_dates:\n    problems.append(f\"non-ISO dates on ids: {bad_dates}\")\n\nverdict = \"feasible with changes\" if problems else \"feasible\"\nprint(verdict)\nfor p in problems:\n    print(\"-\", p)",
        "explanation": "Runs with the Python standard library. A small customer export is checked for missing values, duplicate keys and mixed date formats. The problems it prints become requirements for the customer, not surprises in week six."
      }
    ],
    "howItWorks": "1. Restate the goal and the success measure in one sentence.\n2. List assumptions across data, access, technical, operational and cost.\n3. Rank by likelihood of being wrong times cost of being wrong.\n4. Design the cheapest test for each top item and time-box it.\n5. Run it on real, random data and record what you did.\n6. Report a verdict, the evidence, the untested risks, and the changes needed.\n7. Agree the next step: proceed to a proof of concept, change scope, or stop.",
    "whyItExists": "Building the wrong thing is the most expensive failure on a customer project, and feasibility is far cheaper to test than to discover during delivery.",
    "whenToUse": "Use it whenever the idea depends on something you have not seen: unfamiliar data, a system you cannot yet access, a model accuracy claim, or a hard deadline.",
    "whenNotToUse": "Skip a formal check when the work is routine and you have done it before, or when the cost of just building a thin slice is lower than the cost of the study. If the real question is value rather than possibility, do discovery and prioritization instead.",
    "commonMistakes": [
      "Testing on cherry-picked or synthetic samples, so the accuracy number is flattering and meaningless.",
      "Checking only the technical dimension and forgetting access, data ownership and who will run it.",
      "Reporting accuracy with no sample size and no list of the cases it fails on.",
      "Letting the spike grow into the product with no time-box.",
      "Agreeing the pass thresholds after seeing the results, which turns evidence into rationalization."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take the idea 'automatically answer customer support emails'. Classify its assumptions into data, access, technical, operational and cost, and mark which one you would test first and why."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the extractor spike to 15 labelled samples that you write yourself, including 4 ugly ones. Report accuracy, list the misses, and change the verdict thresholds only before running."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: for an imaginary logistics customer who wants to predict late deliveries from a CSV, write a one-page feasibility plan with assumptions ranked by risk, one test each, a time-box, and the evidence you would show."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: run the profile script on exports with 30 percent missing values, a shifted date format and a duplicate key. Then write what you would tell the customer for each, and which would change the verdict."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the feasibility-report template you would reuse: sections for goal, assumptions, tests run, evidence, verdict, untested risks and next step. Fill it with one finished example."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a feasibility check and what does a good output look like?",
        "answer": "It is a time-boxed experiment on the riskiest assumptions that ends in a verdict of feasible, feasible with changes, or not feasible. A good output has the evidence (what was tested, on what data, with what result), the limits (what was not tested) and the next step. It is short enough for the customer to act on."
      },
      {
        "question": "How do you decide what to test first?",
        "answer": "Rank assumptions by how likely they are to be false multiplied by how much it costs if they are. Data quality and access usually win, because they are both likely to fail and slow to fix."
      },
      {
        "question": "The customer's sponsor insists the idea is obviously feasible and wants to skip the check. What do you do?",
        "answer": "I make the check small rather than arguing for a big one: two days, one real data sample, one API call. I frame it as protecting their date, since a wrong assumption found in week six costs far more. If they still refuse, I write the assumptions into the plan as explicit risks."
      },
      {
        "question": "Your spike reaches 85 percent accuracy and the customer needs 95. What now?",
        "answer": "Look at the misses first: are they a fixable pattern (a format, a missing rule) or inherent noise? Options are improve the method, narrow scope to the cases that work, or add a human review step for low-confidence items. I present these with estimated effect, and 'not feasible as specified' is an honest answer if none close the gap."
      },
      {
        "question": "How can a feasibility result mislead you?",
        "answer": "Small or unrepresentative samples, test data that leaked into the method's design, and ignoring scale, latency and cost at real volume. I counter it with random sampling, a reported sample size, and an untested-risks list."
      },
      {
        "question": "How is feasibility different from a proof of concept?",
        "answer": "Feasibility answers whether it can work, often with a throwaway test and no UI. A proof of concept shows the customer a working slice of the solution in their environment to build confidence and refine requirements. Feasibility comes first and decides whether a proof of concept is worth doing."
      }
    ],
    "relatedTopics": [
      "identifying-constraints",
      "proof-of-concept-development",
      "architecture-proposals",
      "estimation-and-prioritization"
    ],
    "keywords": [
      "feasibility",
      "spike",
      "riskiest assumption",
      "data quality",
      "time-box",
      "go no-go",
      "evidence"
    ]
  },
  {
    "id": "architecture-proposals",
    "title": "Architecture proposals",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): write a short design document the customer can understand, challenge and approve.",
    "explanation": "An **architecture proposal** is a short document that says how you will build the solution: the parts, how data moves between them, the key decisions and why, and what could go wrong. Its audience is mixed: the customer's engineers check it fits their systems, security checks the data handling, and a sponsor checks it solves the business problem. Its job is not to impress; it is to get **informed approval** so that surprises surface in review, not in production.\n\nA reliable structure, in this order:\n- **Context and goals**: the problem in the customer's words, the measurable outcome, and the constraints (from discovery).\n- **Non-goals**: what this design deliberately does not do. This prevents scope creep.\n- **Overview diagram**: boxes and arrows, one page, showing systems, data flow and trust boundaries (where data crosses into another system or network).\n- **Components and data flow**: what each part does, its inputs and outputs, and who owns it.\n- **Key decisions**: each with the options considered and the reason (a lightweight **ADR**, architecture decision record).\n- **Failure modes, security and operations**: what happens when a dependency is down, how data is protected, how it is monitored and recovered.\n- **Risks, open questions, rollout and rollback, estimate**.\n\nWrite for the **reviewer's questions**, not for completeness. The ones they always ask are: what happens if X is down, where does the sensitive data go, how do we undo this, who runs it, and what does it cost to operate. If the document answers those, review is short. Keep it to a few pages; link to detail.\n\n**What actually goes wrong in production**\n- **Diagram and reality differ**: the proposal shows the ERP calling the warehouse directly, but a firewall blocks it and the real path needs a relay. Fix: validate every arrow against a real network or API check before approval.\n- **No failure design**: the happy path is clear, but the first outage of a dependency loses orders. Fix: for each arrow, write what happens on timeout, duplicate and downtime (queue, retry, idempotency, alert).\n- **Approval with hidden objections**: people nod in the meeting, then security blocks launch. Fix: send it to security, ops and the data owner explicitly, and ask for named sign-off on their section.",
    "analogy": "Like a blueprint the owner signs before construction: cheap to change on paper, expensive after the walls are up.",
    "examples": [
      {
        "title": "Lint a proposal for required sections and empty bodies",
        "language": "javascript",
        "code": "const required = [\"context\", \"diagram\", \"components\", \"decisions\", \"risks\", \"rollback\"];\n\nfunction lintProposal(markdown) {\n  const headings = [...markdown.matchAll(/^##\\s+(.+)$/gm)].map((m) => m[1].trim().toLowerCase());\n  const missing = required.filter((name) => !headings.includes(name));\n  const emptySections = headings.filter((h) => {\n    const body = markdown.split(new RegExp(`^##\\\\s+${h}$`, \"im\"))[1] || \"\";\n    return body.split(/^##\\s/m)[0].trim().length < 20;\n  });\n  return { missing, emptySections };\n}\n\nconst draft = `## Context\nSync orders from the ERP to the warehouse system every 5 minutes.\n## Diagram\nERP -> queue -> sync worker -> warehouse API\n## Components\n## Decisions\nUse a queue so ERP outages do not block warehouse updates.\n## Risks\nWarehouse API rate limit of 60 requests per minute.`;\n\nconsole.log(lintProposal(draft));",
        "explanation": "A small check you could run in CI on proposal markdown. It reports that the draft has no rollback section and that the Components section is empty.",
        "walkthrough": [
          {
            "code": "const required = [\"context\", \"diagram\", ...];",
            "explanation": "The sections your team agrees every proposal must have, taken from the structure above."
          },
          {
            "code": "const headings = [...markdown.matchAll(/^##\\s+(.+)$/gm)]...",
            "explanation": "Collect every second-level heading, lower-cased so 'Context' and 'context' match."
          },
          {
            "code": "const missing = required.filter(...)",
            "explanation": "Any required name not present is reported, here 'rollback'."
          },
          {
            "code": "const emptySections = headings.filter(...)",
            "explanation": "A heading with fewer than 20 characters under it is treated as a placeholder, here 'components'."
          },
          {
            "code": "console.log(lintProposal(draft));",
            "explanation": "The output is a short to-do list for the author, not a pass or fail grade on the design."
          }
        ]
      },
      {
        "title": "Failure case: check the diagram for gaps and single points of failure",
        "language": "javascript",
        "code": "const components = [\"erp\", \"queue\", \"worker\", \"warehouse\"];\nconst edges = [[\"erp\", \"queue\"], [\"queue\", \"worker\"], [\"worker\", \"warehouse\"], [\"worker\", \"audit-log\"]];\nconst redundant = new Set([\"queue\"]);\n\nfunction reviewDesign(components, edges, redundant) {\n  const known = new Set(components);\n  const unknownEndpoints = edges.flat().filter((n) => !known.has(n));\n  const connected = new Set(edges.flat());\n  const orphans = components.filter((c) => !connected.has(c));\n  const singlePointsOfFailure = components.filter(\n    (c) => connected.has(c) && !redundant.has(c)\n  );\n  return { unknownEndpoints: [...new Set(unknownEndpoints)], orphans, singlePointsOfFailure };\n}\n\nconsole.log(reviewDesign(components, edges, redundant));",
        "explanation": "Treats the diagram as data. It finds that the edge to 'audit-log' points at a component that is not described, and lists every component that is a single point of failure because it has no redundancy marked. The idea is simple: each finding is a question to answer in the proposal's failure-modes section."
      }
    ],
    "howItWorks": "1. Gather the goals, constraints and non-functional targets from discovery.\n2. Sketch the data flow and mark trust boundaries.\n3. Generate options for the hard parts and record decisions as short ADRs.\n4. For every arrow, write the failure behaviour: timeout, retry, duplicate, downtime.\n5. Add security, observability, rollout and rollback.\n6. Circulate to named reviewers (customer engineering, security, operations, sponsor) with a review deadline.\n7. Record approvals and open questions, and version changes afterwards.",
    "whyItExists": "A written design makes disagreement cheap and early, and gives everyone the same picture. For an embedded engineer it is also how you get permission to touch customer systems and a record of why things were built as they were after you hand over.",
    "whenToUse": "Use one when the solution crosses systems, handles sensitive data, costs real money, or will be run by someone else. Write it before building, and again before major changes.",
    "whenNotToUse": "Do not write a long document for a small, reversible change or a throwaway prototype; a short note or a diagram in the ticket is enough.",
    "commonMistakes": [
      "Writing a catalogue of technologies with no decisions, so reviewers cannot tell what was chosen or why.",
      "Drawing only the happy path and leaving out failure behaviour, security boundaries and rollback.",
      "Using internal jargon or vendor names the customer's sponsor does not know, then getting vague approval.",
      "Treating the diagram as the document, with no record of the assumptions behind the estimate.",
      "Seeking approval only from the sponsor, and meeting security and operations for the first time near launch."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain to a non-technical person what each of these proposal sections is for: non-goals, trust boundary, ADR, rollback. Then say which reader cares most about each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the linter so it also flags a proposal whose Decisions section lists fewer than two options per decision, and test it on one good and one bad draft."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: write a three-page proposal for syncing orders from a customer's ERP to a warehouse system every 5 minutes, with diagram, decisions, failure modes and rollout."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: take your proposal, and for each arrow list the failure (timeout, duplicate message, 10x volume, expired credential) and the designed behaviour. Update the document where the design had no answer."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page proposal template and review checklist for your team: required sections, who must review each, approval record format and what counts as approved."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What goes into a good architecture proposal?",
        "answer": "Context and goals, non-goals, one diagram with trust boundaries, component responsibilities, key decisions with options and reasons, failure modes, security, operations, rollout and rollback, risks and an estimate. It is as short as the risk allows and answers the reviewers' standard questions directly."
      },
      {
        "question": "Why include non-goals?",
        "answer": "They define the edge of the work in writing. Many scope disputes come from an unstated assumption that something was included, so naming what is out gives a clear reference when a request later arrives."
      },
      {
        "question": "The customer's security team rejects your proposal at the final review. What went wrong and what do you do?",
        "answer": "Likely they were not consulted early. I get the specific objections, check whether the design can change (for example keep data in their network, narrower permissions) or whether controls can address them, and update the document. Going forward I involve security at the first draft with a named reviewer and deadline."
      },
      {
        "question": "How do you present a proposal to a mixed audience?",
        "answer": "Lead with the diagram and the outcome, then walk the decisions in business terms (cost, risk, time), keeping detail in appendices. I ask each group for the thing only they can confirm: engineers the integration, security the data handling, sponsor the priorities."
      },
      {
        "question": "When do you update an approved proposal?",
        "answer": "When a decision, scope item or constraint changes, or an assumption proves false. I version it, note what changed and why, and get the affected reviewers to re-approve. That keeps the estimate and the record honest."
      },
      {
        "question": "How do you keep a proposal from becoming shelfware?",
        "answer": "Keep it short, tied to a review with a deadline, and link it from the repo and tickets. It must be useful after approval: a handover reference for the operators. If nobody reads it, I shorten it or replace it with a better diagram."
      }
    ],
    "relatedTopics": [
      "solution-feasibility",
      "technical-trade-off-analysis",
      "non-functional-requirements",
      "stakeholder-communication",
      "production-handover"
    ],
    "keywords": [
      "architecture proposal",
      "design doc",
      "ADR",
      "trust boundary",
      "failure modes",
      "rollback",
      "sign-off"
    ]
  },
  {
    "id": "technical-trade-off-analysis",
    "title": "Technical trade-off analysis",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): compare realistic options against the customer's priorities and record a defensible decision.",
    "explanation": "Every design gives something up: build versus buy trades control for speed, a queue trades simplicity for resilience. **Trade-off analysis** is the practice of comparing realistic options against criteria that matter to *this* customer, choosing, and writing down what was given up. The value is not the score; it is that the decision is explicit, reasoned and revisitable.\n\nThe steps:\n1. **Frame the decision** in one sentence, and say what is fixed (constraints) versus negotiable.\n2. **List 2 to 4 real options**, including 'do nothing' or 'keep the current system' as a baseline. Straw-man options destroy credibility.\n3. **Choose criteria from the customer's priorities**, such as cost to run, time to deliver, risk, maintainability by their team, security, performance, vendor lock-in. Agree and weight them with the customer first.\n4. **Assess each option with evidence** (a measured latency, a quoted price, a spike result), not feelings.\n5. **Decide, and record**: the choice, why, what you gave up, and what would make you revisit (the **trigger**).\n\nA **weighted score matrix** makes the comparison visible, but it can fake precision. Scores of 1 to 5 times weights look scientific while hiding assumptions. Two safeguards: run a **sensitivity check**, changing each weight a little and seeing whether the winner flips. If a small shift flips it, discuss the underlying priority instead. Second, treat some criteria as **hard constraints** (must run in their network, must pass compliance), applied as filters before scoring, not as weights that can be traded away. Count total cost over 1 to 3 years: a cheaper option only your team can maintain has a hidden cost after you leave.\n\n**What actually goes wrong in production**\n- **Weights chosen to justify a preference**: the matrix confirms what the team wanted. Fix: set criteria and weights with the customer before scoring, and run the sensitivity check.\n- **Hidden cost surfaces later**: 'buy' looked cheap, then per-seat pricing at real volume or an integration limit appears. Fix: model cost at expected volume and ask for pricing and limits in writing.\n- **Decision forgotten, then relitigated**: months later a new stakeholder asks why, and nobody remembers. Fix: write a short decision record with the revisit trigger, and link it.",
    "analogy": "Like choosing between a cheap used car and an expensive new one: each costs you something different, and the right pick depends on what you need.",
    "examples": [
      {
        "title": "Weighted comparison of build versus buy",
        "language": "javascript",
        "code": "const options = {\n  buy: { cost: 4, speed: 5, control: 2, risk: 3 },\n  build: { cost: 3, speed: 2, control: 5, risk: 3 },\n};\nconst weights = { cost: 0.25, speed: 0.25, control: 0.3, risk: 0.2 };\n\nfunction score(option, weights) {\n  return Object.entries(weights).reduce((sum, [k, w]) => sum + option[k] * w, 0);\n}\n\nfor (const [name, option] of Object.entries(options)) {\n  console.log(name, score(option, weights).toFixed(2));\n}",
        "explanation": "Scores each option 1 to 5 on four criteria (higher is better, so a high 'cost' score means cheaper) and multiplies by agreed weights. Buy wins narrowly, 3.45 to 3.35. The margin is the interesting part, which the next example investigates.",
        "walkthrough": [
          {
            "code": "const options = { buy: {...}, build: {...} };",
            "explanation": "Two realistic options with a score per criterion. Scores should come from evidence such as quotes and spikes."
          },
          {
            "code": "const weights = { cost: 0.25, ... };",
            "explanation": "Weights sum to 1 and reflect the customer's priorities, agreed before scoring."
          },
          {
            "code": "function score(option, weights) { ... }",
            "explanation": "Sum of score times weight across criteria, a plain weighted average."
          },
          {
            "code": "Object.entries(weights).reduce((sum, [k, w]) => sum + option[k] * w, 0)",
            "explanation": "Looping over the weights guarantees every criterion is counted exactly once."
          },
          {
            "code": "console.log(name, score(option, weights).toFixed(2));",
            "explanation": "Prints buy 3.45 and build 3.35."
          }
        ]
      },
      {
        "title": "Failure case: does the winner survive a change of weights?",
        "language": "javascript",
        "code": "const options = {\n  buy: { cost: 4, speed: 5, control: 2, risk: 3 },\n  build: { cost: 3, speed: 2, control: 5, risk: 3 },\n};\nconst base = { cost: 0.25, speed: 0.25, control: 0.3, risk: 0.2 };\n\nconst score = (o, w) => Object.keys(w).reduce((s, k) => s + o[k] * w[k], 0);\nconst winner = (w) => Object.entries(options).sort((a, b) => score(b[1], w) - score(a[1], w))[0][0];\n\nfunction sensitivity(base, delta) {\n  const flips = [];\n  for (const k of Object.keys(base)) {\n    const w = { ...base, [k]: base[k] + delta };\n    const total = Object.values(w).reduce((a, b) => a + b, 0);\n    for (const j of Object.keys(w)) w[j] /= total;\n    if (winner(w) !== winner(base)) flips.push(`${k} +${delta}`);\n  }\n  return flips;\n}\n\nconsole.log(\"winner:\", winner(base));\nconsole.log(\"flips when weight raised:\", sensitivity(base, 0.15));\nconsole.log(\"flips for a small change:\", sensitivity(base, 0.02));",
        "explanation": "Raises each weight by a given amount, renormalizes so weights still sum to 1, and reports which changes flip the winner. A tiny change flips nothing, but raising 'control' by 0.15 flips buy to build, so the real decision is how much control matters to this customer."
      }
    ],
    "howItWorks": "1. State the decision and the hard constraints.\n2. Remove options that violate a hard constraint.\n3. Agree criteria and weights with the customer.\n4. Gather evidence per option; mark unknowns and test the largest.\n5. Score, then run a sensitivity check and a total-cost check over the horizon.\n6. Decide, and write the record: choice, reasons, trade-offs accepted, revisit trigger, date and deciders.\n7. Revisit when the trigger fires or assumptions change.",
    "whyItExists": "Structured comparison replaces opinion and seniority with shared criteria, lets non-technical sponsors take part, and leaves a record that explains the system to whoever inherits it.",
    "whenToUse": "Use it for decisions that are expensive to reverse or that the customer must fund: build versus buy, cloud and data location, vendor selection, sync versus async design, model choice.",
    "whenNotToUse": "Do not run a matrix for small, easily reversible choices (a library for date formatting): pick sensibly and move on. Also avoid it when a hard constraint leaves one viable option, or when you would be using scoring to decorate a decision already made.",
    "commonMistakes": [
      "Comparing one real option against two straw men, so the outcome was decided before the analysis.",
      "Choosing weights after seeing the scores, or letting one person set them alone.",
      "Treating a hard constraint such as data residency as a weight that a high score elsewhere can offset.",
      "Comparing only build or purchase price and ignoring run cost, maintenance burden and exit cost.",
      "Presenting judgment-call scores as precise, with no sensitivity check."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify each as a hard constraint or a weighted criterion for a hospital customer: data must stay in-country, cost, time to deliver, uses their existing SSO, ease of maintenance. Explain each choice."
      },
      {
        "difficulty": "Medium",
        "prompt": "Add a third option, 'keep the current manual process', to the matrix, give it scores with a reason for each, and re-run. Does the ranking change?"
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: compare polling, webhooks and a message queue for syncing data between two customer systems. Choose criteria and weights with an imaginary customer, score with evidence, and write the decision record."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: find weights that make each option win, then argue which weighting is realistic for two different customers (a startup and a bank). Show what question you would ask each to settle it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write your team's decision-record template (decision, context, options, criteria, evidence, choice, trade-offs accepted, revisit trigger, deciders, date) and fill it in for one past technical choice."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How do you structure a trade-off analysis for a customer?",
        "answer": "Frame the decision, apply hard constraints, list real options with a baseline, agree criteria and weights with the customer, gather evidence, then decide and record the reasoning, the trade-offs accepted and a revisit trigger. The agreement on criteria matters as much as the scoring."
      },
      {
        "question": "What is the weakness of a weighted score matrix?",
        "answer": "It gives false precision: scores and weights are judgments, and the winner often flips with small changes. I run a sensitivity check and treat a close result as a signal to clarify priorities, not as an answer. Hard constraints are applied as filters first."
      },
      {
        "question": "The customer's CTO wants to build in-house; you think buying is better. What do you do?",
        "answer": "I ask what is driving the preference (control, cost, lock-in, skills) and make those explicit criteria. Then I compare total cost over a realistic horizon, including who maintains it after handover. If control truly dominates, build may win, and I say so."
      },
      {
        "question": "How do you handle a criterion you cannot measure, like maintainability?",
        "answer": "I define a proxy the customer recognizes, such as whether their team already knows the stack or the number of moving parts to run, and mark the score as a judgment. If it could swing the result, I test it with a short spike or ask the people who will maintain it."
      },
      {
        "question": "Which decisions get the most analysis and which get the least?",
        "answer": "Hard-to-reverse decisions (data model, vendor, hosting location) deserve the most because mistakes are costly to undo. Reversible ones should be made quickly and revisited when evidence arrives."
      },
      {
        "question": "A year later someone questions a past decision. How does your process help?",
        "answer": "The decision record states the options, criteria, evidence and revisit trigger, so we can check whether the assumptions still hold and change course without guessing at the reasoning."
      }
    ],
    "relatedTopics": [
      "architecture-proposals",
      "identifying-constraints",
      "solution-feasibility",
      "estimation-and-prioritization",
      "non-functional-requirements"
    ],
    "keywords": [
      "trade-off",
      "decision matrix",
      "build vs buy",
      "sensitivity analysis",
      "ADR",
      "total cost",
      "constraints"
    ]
  },
  {
    "id": "estimation-and-prioritization",
    "title": "Estimation and prioritization",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): give honest ranges for time and effort, and order work by value and risk.",
    "explanation": "**Estimation** predicts how long work will take, as a range with stated assumptions. **Prioritization** decides what to do first. Both are about managing a customer's expectations: they plan staffing, launches and budgets around your numbers, so an estimate is a commitment-shaped statement even when you call it a guess. The goal is not accuracy to the day; it is a range the customer can rely on and a plan that delivers value early.\n\nWhy estimates fail: work is **uncertain** and the uncertainty is lopsided. A task can take at most a few times less than expected, but can take many times more. So 'likely' values summed together are almost always too optimistic. Plans forget reviews, approvals and waiting. In customer work, **elapsed time** (calendar days including waits) is often double the **effort** (hours of your work), and the customer's wait times are usually the largest risk.\n\nPractical method:\n- **Break down** to tasks of about 1 to 3 days. Large tasks hide unknowns.\n- Estimate each with **three points**: best, likely, worst. A common weighted mean is (best + 4 x likely + worst) / 6, the PERT formula, and the spread (worst - best) / 6 is a rough uncertainty measure.\n- **Sum the means** and combine spreads (square root of the sum of squares) to get a range. Quote a range (for example 12 to 15 days), not a point.\n- State **assumptions** (access granted by day 3, one round of feedback) and list **excluded** work. When an assumption breaks, the estimate changes.\n\n**Prioritization** orders by value and risk. Put first what gives the customer visible value soonest and what is **riskiest or most uncertain** (so surprises arrive while there is still time to react). MoSCoW (must, should, could, won't) is a simple tool. Cut scope, not quality, when time is fixed; deliver thin end-to-end slices early.\n\n**What actually goes wrong in production**\n- **Sum of likely values slips**: the plan says 10 days, and it takes 14 because every task ran a bit long. Fix: sum expected values from three-point estimates and quote the range, as in the examples.\n- **Customer waits ignored**: effort is 8 days but access, UAT sign-off and a security review take three weeks of elapsed time. Fix: list customer dependencies with owners and dates.\n- **Estimate becomes a promise under pressure**: a rough guess given in a meeting is quoted back as a deadline. Fix: always give a range with assumptions in writing,.",
    "analogy": "Like planning a road trip: you estimate each leg, add time for traffic and rest stops, and tell your host a window rather than an exact minute.",
    "examples": [
      {
        "title": "Three-point estimate into a quotable range",
        "language": "javascript",
        "code": "const tasks = [\n  { name: \"auth integration\", best: 2, likely: 3, worst: 8 },\n  { name: \"data mapping\", best: 3, likely: 5, worst: 10 },\n  { name: \"UAT fixes\", best: 1, likely: 2, worst: 5 },\n];\n\nconst expected = (t) => (t.best + 4 * t.likely + t.worst) / 6;\nconst spread = (t) => (t.worst - t.best) / 6;\n\nconst mean = tasks.reduce((s, t) => s + expected(t), 0);\nconst sigma = Math.sqrt(tasks.reduce((s, t) => s + spread(t) ** 2, 0));\nconst low = Math.round(mean);\nconst high = Math.ceil(mean + 2 * sigma);\n\nconsole.log(`expected ${mean.toFixed(1)} days`);\nconsole.log(`quote ${low}-${high} days, plus customer wait time`);",
        "explanation": "Three tasks, each with best, likely and worst days. The script computes PERT expected values, combines uncertainty, and prints a quoted range with a reminder that customer wait time is extra.",
        "walkthrough": [
          {
            "code": "const tasks = [ { name, best, likely, worst } ];",
            "explanation": "Each task has three numbers, so the worst case is thought about on purpose rather than ignored."
          },
          {
            "code": "const expected = (t) => (t.best + 4 * t.likely + t.worst) / 6;",
            "explanation": "PERT weighted mean: leans toward 'likely' but is pulled upward by the long tail of worst cases."
          },
          {
            "code": "const spread = (t) => (t.worst - t.best) / 6;",
            "explanation": "A rough measure of how uncertain one task is. Wide gaps flag tasks that need splitting or a spike."
          },
          {
            "code": "const sigma = Math.sqrt(tasks.reduce(...))",
            "explanation": "Uncertainties combine as the square root of summed squares, because tasks rarely all go badly together."
          },
          {
            "code": "const high = Math.ceil(mean + 2 * sigma);",
            "explanation": "The upper end of the quote is about two spreads above the mean, giving a range with reasonable confidence."
          },
          {
            "code": "console.log(`quote ${low}-${high} days, plus customer wait time`);",
            "explanation": "The output is a range with the exclusion stated. Elapsed time adds the customer's dependencies separately."
          }
        ]
      },
      {
        "title": "Failure case: why the sum of likely values is optimistic",
        "language": "python",
        "code": "import random\n\nrandom.seed(7)\ntasks = [(2, 3, 8), (3, 5, 10), (1, 2, 5)]\n\ndef run():\n    return sum(random.triangular(best, worst, likely) for best, likely, worst in tasks)\n\nruns = sorted(run() for _ in range(10000))\np50 = runs[len(runs) // 2]\np85 = runs[int(len(runs) * 0.85)]\nnaive = sum(likely for _, likely, _ in tasks)\nprint(f\"naive sum of likely: {naive}\")\nprint(f\"P50: {p50:.1f}  P85: {p85:.1f}\")\nprint(f\"chance of finishing within naive sum: {sum(r <= naive for r in runs) / len(runs):.0%}\")",
        "explanation": "Runs with the Python standard library. It simulates the same three tasks 10,000 times with a fixed random seed and compares the percentiles with the naive sum of likely values. The naive 10 days is met only a small fraction of the time (the script prints it), P50 is about 13 days and P85 about 15."
      }
    ],
    "howItWorks": "1. Slice the work into tasks of 1 to 3 days, with an explicit task for each customer dependency.\n2. Estimate best, likely and worst for each, using past actuals as a reference.\n3. Compute expected values and a range, then add buffer for integration, review and rework.\n4. Write assumptions and exclusions, and convert effort to elapsed time using calendar and waits.\n5. Order by value and risk: riskiest and most valuable first, as thin end-to-end slices.\n6. Share the range and plan, and agree the trade-off levers (scope, date, resources).\n7. Track actuals against estimates, re-forecast weekly and report changes early.",
    "whyItExists": "Misses damage trust far more than an honest wide range. Explicit assumptions and ordering by value let both sides make trade-offs (cut scope, move the date) deliberately instead of discovering them at the deadline.",
    "whenToUse": "Estimate before committing to a date or price, at the end of discovery, and again whenever scope or assumptions change. Prioritize whenever there is more work than time, which is nearly always, and use risk-first ordering when the unknowns are large, such as a new integration.",
    "whenNotToUse": "Do not give a firm estimate for work you have not investigated; offer a time-boxed spike and a range that narrows afterwards. Skip heavyweight estimation for tiny tasks.",
    "commonMistakes": [
      "Quoting a single number, which the customer hears as a promise, instead of a range with assumptions.",
      "Summing 'likely' values and forgetting that overruns are larger than underruns.",
      "Ignoring customer-side waits (access, approvals, UAT, security review) and treating effort as elapsed time.",
      "Estimating big, vague tasks instead of splitting them.",
      "Prioritizing only by ease or customer volume, leaving the riskiest item to the last week."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain the difference between effort and elapsed time using an example with a customer security review. Then say why a range is more honest than a single number."
      },
      {
        "difficulty": "Medium",
        "prompt": "Estimate five tasks of a small integration (auth, data mapping, error handling, testing, deploy) with three points each, run the script on them, and write the quote with assumptions."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: plan a 4-week customer engagement building a ticket-triage assistant. Break it into tasks, estimate them, order by value and risk, and mark the customer dependencies and their owners."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: change the Monte Carlo script so one task has a worst case 5 times its likely case, and add a 5-day customer approval delay with 30 percent chance. See how P50 and P85 move and what you would say to the customer."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page estimation guide for your team: how to slice, the three-point method, the assumptions template, how to quote ranges, and how to record actuals and re-forecast weekly."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How do you estimate work you have never done before?",
        "answer": "I split it into small tasks, time-box a spike on the unknowns to learn more, and give a wide range that I commit to narrowing at a stated date. I use past similar work as a reference, state assumptions, and avoid committing to a date until the spike is done."
      },
      {
        "question": "Why give a range instead of a number?",
        "answer": "Because estimates are uncertain and a single number is heard as a promise. A range with assumptions is honest, lets the customer plan for the worst case, and gives both sides a clear reason to talk when an assumption breaks."
      },
      {
        "question": "The customer wants it in four weeks, but you estimate six to eight. What do you do?",
        "answer": "I do not shrink the estimate to please them. I show the breakdown and ask what is fixed: date, scope, or resources. We can cut scope to a thin slice that fits four weeks, move the date, or add people where work is parallel. I make the trade-offs explicit and let them choose."
      },
      {
        "question": "How do you prioritize across many customer requests?",
        "answer": "I weigh value to the customer's outcome against effort and risk, and do high-value, high-risk items first so surprises appear early. I use MoSCoW to separate musts from nice-to-haves and deliver in thin end-to-end slices. The customer owns value; I own explaining effort and risk."
      },
      {
        "question": "A task is taking twice its estimate. What now?",
        "answer": "Tell the customer early with a re-forecast, not at the deadline. I find out why, update the range and offer options: cut scope, adjust dates, or add help. Then I record the reason."
      },
      {
        "question": "How do you account for customer-side delays?",
        "answer": "I list them as explicit tasks with owners and dates (access, approvals, test data, UAT) and estimate elapsed time separately from effort. I flag blocked items in every status update."
      }
    ],
    "relatedTopics": [
      "scope-definition",
      "solution-feasibility",
      "proof-of-concept-development",
      "requirement-changes",
      "stakeholder-communication"
    ],
    "keywords": [
      "estimation",
      "PERT",
      "three-point estimate",
      "prioritization",
      "MoSCoW",
      "risk-first",
      "elapsed time"
    ]
  },
  {
    "id": "proof-of-concept-development",
    "title": "Proof-of-concept development",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): build the smallest real test of the riskiest assumption, judged against success criteria written down before you start.",
    "explanation": "A **proof of concept (PoC)** is a time-boxed build whose only job is to answer one question the customer cannot answer by discussion: 'Will this work on *our* data, in *our* environment, well enough to be worth building properly?' It is an experiment, not a small version of the product. The deliverable is a **decision** (go, no-go, or change direction), not code.\n\nTerms that get mixed up:\n\n- **PoC**: does it work at all, on real data? Answers feasibility.\n- **Prototype**: what should it look and feel like? Answers usability.\n- **Pilot**: does it work with real users in real operations, for a limited group? Answers adoption and operational fit.\n- **MVP**: the first thing you would actually ship and support.\nMost failed PoCs fail because the team and customer silently disagreed about which of these they were doing.\n\n**The mental model: a PoC buys information about your riskiest assumption.** List what must be true for the project to pay off: the data is accessible, the model is accurate enough, the integration is permitted, users will trust the output, the unit economics work. Rank by (probability it is false) x (cost if false). The PoC attacks the top one or two. If the riskiest unknown is 'can we get an API key for their ERP', accuracy tuning is the wrong PoC.\n\n**Write the success criteria before building.** A criterion is a number, a dataset and a pass mark: 'at least 90% of fields correct on 100 held-out invoices from the last quarter, with no more than 25% routed to human review'. Also write the **kill criteria** and the **time box**: 'if after 3 weeks accuracy on the hardest supplier group is under 70%, we stop'. Criteria written after you see results are rationalisations. Agree them in writing with the person who will make the funding decision, not only with your day-to-day contact.\n\n**Use real data from the start.** Clean demo data proves nothing. Get a sample that includes the ugly cases: scans, missing fields, other languages, the supplier that sends photos taken on a phone. Keep a **held-out test set** you never tune against, otherwise your reported accuracy measures how well you memorised the sample. Check data-handling rules first: you may need anonymised data, a customer-owned environment, or a signed agreement before you touch anything.\n\n**Build the thinnest vertical slice.** Hard-code, mock and manually do everything that is not the risky part. 'Wizard of Oz' is fine for non-risky pieces (a person triggers the pipeline, a spreadsheet stands in for the database). Skip auth, scaling, polish and edge-case UX. But do not fake the thing you are testing, and be honest in the readout about what was faked.\n\n**The readout is part of the PoC.** Report results against the criteria, broken down by segment (an average of 91% can hide a supplier at 40%), with failure examples, cost and latency per item, what was faked, and a recommendation with a rough path to production. Say plainly what the PoC did *not* prove.\n\n**What actually goes wrong in production** (i.e. in the PoC and what follows):\n1. **The PoC quietly becomes the product.** Hard-coded paths, no tests and shared credentials end up serving real users. Mitigation: label it throwaway in the scope doc, keep it in a separate repo or branch, and budget a rebuild or hardening phase explicitly.\n2. **Goalposts move.** After a 82% result the customer says 'it feels good enough' or 'it should be 99%'. Mitigation: criteria signed before the work; if they change, record it as a new scope.\n3. **Overfitting to the sample.** Prompts and rules are tuned until the 30 sample documents pass, then live data scores 20 points lower. Mitigation: held-out set, tuned on one half and measured on the other.\n4. **Happy-path data.** The customer hand-picks tidy examples. Mitigation: ask for a random sample, or pull one yourself with the customer watching.\n5. **No decision owner.** The readout goes well and nothing happens because nobody has budget. Mitigation: name the decision maker and the next-step budget conversation in the scope doc.\n\n**Cost and time honesty.** A PoC usually runs days to a few weeks. Track what the run cost per item (model calls, compute, human review time), because 'works but costs more than the manual process' is a legitimate no-go the customer needs to hear early.",
    "analogy": "A PoC is a test drive, not buying the car: you drive it on your own commute, on your own roads, with a checklist you wrote beforehand, and you walk away with a yes or no. It is not the moment to repaint it.",
    "examples": [
      {
        "title": "Scoring a PoC against criteria fixed in advance, by segment",
        "code": "const criteria = { minFieldAccuracy: 0.9, maxReviewRate: 0.25, minSegmentAccuracy: 0.75 };\n\nconst samples = [\n  { id: \"inv-01\", supplier: \"Acme\", fields: 5, correct: 5, needsReview: false },\n  { id: \"inv-02\", supplier: \"Acme\", fields: 5, correct: 5, needsReview: false },\n  { id: \"inv-03\", supplier: \"Globex\", fields: 5, correct: 4, needsReview: false },\n  { id: \"inv-04\", supplier: \"Globex\", fields: 5, correct: 5, needsReview: true },\n  { id: \"inv-05\", supplier: \"Initech\", fields: 5, correct: 2, needsReview: true },\n  { id: \"inv-06\", supplier: \"Initech\", fields: 5, correct: 3, needsReview: true },\n];\n\nfunction accuracy(rows) {\n  const fields = rows.reduce((sum, row) => sum + row.fields, 0);\n  const correct = rows.reduce((sum, row) => sum + row.correct, 0);\n  return correct / fields;\n}\n\nfunction evaluate(rows, rules) {\n  const reviewRate = rows.filter((row) => row.needsReview).length / rows.length;\n  const bySupplier = {};\n  for (const row of rows) (bySupplier[row.supplier] ??= []).push(row);\n  const weakSegments = Object.entries(bySupplier)\n    .map(([supplier, group]) => [supplier, accuracy(group)])\n    .filter(([, value]) => value < rules.minSegmentAccuracy);\n  const overall = accuracy(rows);\n  const pass = overall >= rules.minFieldAccuracy && reviewRate <= rules.maxReviewRate && weakSegments.length === 0;\n  return { overall, reviewRate, weakSegments, pass };\n}\n\nconst result = evaluate(samples, criteria);\nconsole.log(result.pass ? \"GO\" : \"NO-GO / RESCOPE\", JSON.stringify(result));",
        "explanation": "Overall accuracy is 80% here, but the more important finding is that one supplier sits at 50%. The pass mark and the per-segment floor were set before the run, so the verdict cannot be argued down afterwards. Runs as-is with Node.",
        "walkthrough": [
          {
            "code": "const criteria = { minFieldAccuracy: 0.9, maxReviewRate: 0.25, minSegmentAccuracy: 0.75 };",
            "explanation": "Three pass marks, agreed with the decision maker before building. The segment floor stops a good average hiding a bad group."
          },
          {
            "code": "const samples = [ { id: \"inv-01\", supplier: \"Acme\", fields: 5, correct: 5, needsReview: false }, ... ];",
            "explanation": "Each row is one held-out document: how many fields it had, how many the system got right, and whether it had to go to a person."
          },
          {
            "code": "function accuracy(rows) { ... correct / fields }",
            "explanation": "Accuracy is counted per field, not per document, so one bad field does not zero a whole invoice."
          },
          {
            "code": "for (const row of rows) (bySupplier[row.supplier] ??= []).push(row);",
            "explanation": "Group the rows by supplier so we can score each segment separately."
          },
          {
            "code": "const pass = overall >= ... && reviewRate <= ... && weakSegments.length === 0;",
            "explanation": "All three conditions must hold. Failing one is a legitimate outcome that triggers rescoping, not a reason to tweak the thresholds."
          }
        ]
      },
      {
        "title": "Rejecting a PoC scope document that has no way to fail (Python)",
        "language": "python",
        "code": "def validate_scope(doc):\n    problems = []\n    if not doc.get(\"question\", \"\").strip().endswith(\"?\"):\n        problems.append(\"question must be one testable question\")\n    criteria = doc.get(\"success_criteria\", [])\n    if not criteria:\n        problems.append(\"no success criteria\")\n    for item in criteria:\n        if not all(key in item for key in (\"metric\", \"threshold\", \"dataset\")):\n            problems.append(\"criterion missing metric, threshold or dataset: \" + str(item))\n    if not doc.get(\"kill_criteria\"):\n        problems.append(\"no kill criteria: the PoC cannot fail\")\n    if not 1 <= doc.get(\"time_box_days\", 0) <= 30:\n        problems.append(\"time box must be 1-30 days\")\n    if not doc.get(\"decision_owner\"):\n        problems.append(\"no decision owner named\")\n    return problems\n\ndraft = {\n    \"question\": \"Can we extract invoice fields accurately enough to cut manual entry?\",\n    \"success_criteria\": [{\"metric\": \"field accuracy\", \"threshold\": 0.9}],\n    \"time_box_days\": 45,\n}\nfor problem in validate_scope(draft):\n    print(\"REJECT:\", problem)\n\ndraft[\"success_criteria\"][0][\"dataset\"] = \"100 random invoices, Q3, held out\"\ndraft.update(kill_criteria=[\"accuracy < 0.7 on worst supplier after week 3\"], time_box_days=15, decision_owner=\"Finance Director\")\nprint(\"problems left:\", validate_scope(draft))",
        "explanation": "A failure-handling example: the check refuses to start work on a PoC that cannot fail, has no dataset or has no decision owner. Run it with python3; the first draft prints four rejections, the fixed one prints an empty list."
      },
      {
        "title": "PoC scope document template (YAML, not executable)",
        "language": "yaml",
        "code": "title: Invoice extraction PoC\nquestion: Can we extract the 6 key fields from supplier invoices accurately enough to cut manual entry?\nriskiest_assumption: Scanned and phone-photo invoices are readable at 90 percent field accuracy\nin_scope:\n  - PDF and image invoices from 3 suppliers\n  - Extraction of invoice number, date, supplier, net, VAT, total\nout_of_scope:\n  - Posting to the ERP\n  - User login, audit trail, scaling\ndata:\n  source: 100 random invoices from Q3, supplied by finance\n  held_out: 50 of the 100, never used for tuning\n  handling: anonymised supplier bank details, stored in customer tenant\nsuccess_criteria:\n  - field_accuracy >= 0.90 on held-out set\n  - human_review_rate <= 0.25\n  - cost_per_invoice <= 0.10 EUR\nkill_criteria:\n  - field_accuracy < 0.70 on worst supplier at end of week 2\ntime_box_days: 15\nteam: 1 FDE, 0.2 customer analyst\ndecision_owner: Finance Director\nafter_the_poc: readout on day 15; go decision unlocks pilot budget discussion\nstatus_of_code: throwaway, separate repo, not for production use",
        "explanation": "A fill-in template for the document you agree before starting. It is configuration-style text, so it is not run. Adapt the numbers to the customer; every line that has a number is something you can later be held to."
      }
    ],
    "howItWorks": "The PoC is a short loop with a gate at both ends:\n\n1. **Frame**: pick the riskiest assumption, write the question, criteria, kill criteria, time box, data source and decision owner. Get sign-off.\n2. **Get data and access**: secure a realistic sample and a place to run it. This step alone often takes the first week.\n3. **Build the thin slice**: only the risky part is real. Measure from day one, so every run produces numbers.\n4. **Test on held-out data**: tune on one split, report on the other. Break results down by segment and by failure type.\n5. **Read out and decide**: results vs criteria, what was faked, cost per item, risks found, recommended next step.\n\nThe mid-point check matters: at about half the time box, compare early numbers with the kill criteria. Stopping a failing PoC at day 7 is a success of the process, not of the team.",
    "diagram": "  Frame: question, criteria, kill, time box\n        |\n        v\n  Get real data + access  --(blocked?)--> escalate / rescope\n        |\n        v\n  Build thin slice (only the risky part is real)\n        |\n        v\n  Measure on HELD-OUT data, by segment\n        |\n        +--> meets criteria ------> GO: plan pilot / hardening\n        |\n        +--> misses kill line ----> NO-GO: stop, write what we learned\n        |\n        +--> in between ----------> CHANGE: new question, new PoC",
    "whyItExists": "Software and AI projects fail mostly on unknowns discovered late: the data is worse than described, the model is not accurate enough, an integration is forbidden. A PoC moves the discovery of those unknowns to the cheapest possible moment. It also gives the customer something concrete to decide on, which is far more reliable than slideware or a vendor's claims. The alternative, a full build on faith, risks months of cost; the alternative of analysis only leaves the key assumption untested.",
    "whenToUse": "Use a PoC when a specific technical or data assumption could sink the project and you cannot settle it by reading documentation or asking an expert. It fits new AI use cases on a customer's own data, unfamiliar integrations, and any case where the customer needs evidence before releasing a larger budget. It also fits when two stakeholders disagree about feasibility and a measured result would settle it.",
    "whenNotToUse": "Skip it when the approach is well understood and the real risk is organisational (adoption, ownership, budget); a pilot or a stakeholder workshop is the right tool then. Do not use a PoC as free work to win a deal, or as a way to avoid deciding: with no decision owner and no criteria it just burns time. If the unknown can be answered by a one-hour spike or a call with the vendor, do that instead.",
    "commonMistakes": [
      "Writing success criteria after seeing results, so any outcome can be called a win.",
      "Testing on curated demo data and presenting the score as if it were production accuracy.",
      "Tuning on the same sample you report on, with no held-out set.",
      "Reporting one average and hiding a segment (a supplier, a language, a document type) that fails badly.",
      "Letting the PoC code be promoted to production without a hardening phase, tests or security review.",
      "Building login, dashboards and polish instead of the single risky assumption.",
      "Having no kill criteria or time box, so the PoC drifts on while everyone waits for it to look good."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain in your own words the difference between a PoC, a prototype, a pilot and an MVP. For each, give one question it answers and one customer situation where it is the right choice."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a small script that takes a list of labelled results (id, segment, correct true/false) and a criteria object, and prints overall accuracy, accuracy per segment, and a GO or NO-GO verdict. Add a split function that separates a tuning set from a held-out set with a fixed random seed."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: pick a realistic customer problem (for example classifying 200 support emails into 5 queues). Write the one-page PoC scope document using the YAML template, including the riskiest assumption, held-out set, success and kill criteria, and decision owner. Build the thin slice and produce the readout table."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break your own PoC on purpose: add a segment of badly scanned or non-English inputs, tune on the full sample and compare the score on fresh data, then change the pass mark halfway through. Document how each of the failure scenarios (overfitting, happy-path data, moved goalposts) shows up in the numbers and what control would have caught it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page PoC runbook for your team. It must contain: how to pick the riskiest assumption, the scope document template, the data-handling checklist, the mid-point review rule, the readout structure, and what has to happen to code before it may go near production."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a proof of concept and what should it deliver?",
        "answer": "It is a time-boxed experiment that tests the riskiest assumption of a project, usually on the customer's real data. The deliverable is a decision backed by evidence (go, no-go or change direction), together with what was learned. It is not a deployable product, and treating the code as one is the most common failure."
      },
      {
        "question": "How do you decide what the PoC should test?",
        "answer": "List the assumptions that must hold for the project to pay off, then rank them by how likely each is to be false and how expensive it is if it is. The PoC targets the top one or two. If the top risk is access to a system or a legal question, I resolve that first, because tuning accuracy on data you may not be allowed to use is wasted effort."
      },
      {
        "question": "A customer says the PoC looks great but wants 'a bit more time to tune it'. What do you do?",
        "answer": "I go back to the written criteria and ask whether they were met. If yes, I recommend the go decision and propose the next phase. If the customer wants to change the bar, I treat it as a new, separately scoped step with its own time box. Open-ended tuning is how PoCs turn into unpaid, undefined projects."
      },
      {
        "question": "Your PoC scores 92% on the sample you tuned on. Is that a pass?",
        "answer": "Not yet. A score on tuning data measures memorisation. I would score on a held-out set that I did not look at, ideally drawn randomly from recent real data, and report it by segment. If the held-out result is notably lower, that gap is itself a finding about how stable the solution is."
      },
      {
        "question": "How do you stop a PoC being pushed into production?",
        "answer": "I say in the scope document that the code is throwaway, keep it in a separate repository, and use a deliberately thin architecture. In the readout I include a hardening estimate (tests, error handling, security, monitoring) so the real cost is visible. If the customer insists on going live anyway, I escalate the risk in writing and propose a pilot with limits."
      },
      {
        "question": "The result is 78% against a 90% target. How do you present it?",
        "answer": "Plainly: criteria, result, where it fails (by segment and by error type), and options. Options might be narrowing scope to the segments that pass, adding a human-review step for low-confidence items, getting better input data, or stopping. A clear no-go with reasons is valuable to the customer; hiding the gap is not."
      },
      {
        "question": "How do you handle a PoC when the customer cannot give you real data?",
        "answer": "I treat it as the first risk, not a detail. Options are anonymised or synthetic data validated against a small real sample under supervision, or running inside the customer's environment so data never leaves. I state clearly in the readout that results on synthetic data are weaker evidence and what additional test would confirm them."
      },
      {
        "question": "How would you budget the time box and cost of a PoC?",
        "answer": "Time boxes of one to three weeks are common, and I size the work from the thin slice, not from the product. I include time for obtaining data and access, which tends to be longer than expected, and for the readout. I also track per-item run cost and human effort, since a PoC that works technically but costs more than the manual process is a no-go the customer should hear early."
      }
    ],
    "relatedTopics": [
      "scope-definition",
      "solution-feasibility",
      "technical-demonstrations",
      "stakeholder-communication"
    ],
    "keywords": [
      "PoC",
      "proof of concept",
      "success criteria",
      "kill criteria",
      "held-out set",
      "time box",
      "pilot",
      "feasibility"
    ]
  },
  {
    "id": "technical-demonstrations",
    "title": "Technical demonstrations",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): Show working software so the customer can judge it, and turn the session into decisions and feedback.",
    "explanation": "A **demo** is a live or recorded walk through working software, aimed at helping stakeholders decide something: keep going, change direction, or sign off. The unit of success is not \"they were impressed\" but \"we left with a decision and honest feedback\". A **stakeholder** is anyone who can approve, use, block or pay for the work.\n\nMental model: a demo is a short story about the **customer's problem**, not a tour of your code.\n1. **Problem**: one sentence in the customer's own words.\n2. **Before and after**: what a user does today versus with your system.\n3. **One flow end to end** on realistic data: input arrives, the system acts, the user sees the result.\n4. **The unhappy path**: show one failure (system down, bad record) and how it is handled. Senior audiences trust software more when they see it fail well.\n5. **Ask**: the decision or feedback you need today.\n\nDetails a senior gets right:\n- **Audience decides content.** An executive wants the outcome and the risk. IT wants integration, access and failure behaviour. Users want to see their own screen. If the audience is mixed, run the story first and park deep technical questions for a follow-up.\n- **Realistic data**, never `foo` and `test123`, but also never real personal data in a shared call unless the customer has approved it.\n- **Say what is real.** Label mocked parts, stubbed integrations and hardcoded values out loud. Hiding them is how a demo becomes a promise.\n- **Time budget**: commonly leave about a third of the slot for questions.\n\n**What actually goes wrong in production** (live demos):\n- **The environment breaks on the call.** The integration times out, a token expired, the VPN is down. Fix: a **preflight checklist** run 30 minutes before, a pinned, frozen demo environment (do not deploy that morning), and a recording as backup that you switch to without apology.\n- **A demo is read as a commitment.** A hardcoded happy path gets a response of \"great, so it is done?\". Fix: state scope and status at the start (\"working prototype on sample data, not production\") and repeat it in the follow-up notes.\n- **Feedback evaporates.** Ten opinions are voiced, nothing is written down, and each person remembers a different outcome. Fix: a named note-taker, and send notes within a day with decisions, open questions and owners.",
    "analogy": "Like a chef serving the finished dish and asking how it tastes, not narrating every knife cut.",
    "examples": [
      {
        "title": "Demo script with a time budget",
        "code": "const demoScript = [\n  { step: \"Problem: late orders cause repeated support calls\", seconds: 60 },\n  { step: \"Show an order arriving from the ERP\", seconds: 90 },\n  { step: \"Show the alert the warehouse lead sees\", seconds: 90 },\n  { step: \"Show what happens when the ERP is down\", seconds: 60 },\n  { step: \"Agree next steps\", seconds: 120 },\n];\nconst slotMinutes = 30;\nconst demoMinutes = demoScript.reduce((sum, item) => sum + item.seconds, 0) / 60;\nconst questionMinutes = slotMinutes - demoMinutes;\nconsole.log(\"Demo \" + demoMinutes + \" min, questions \" + questionMinutes + \" min\");\nif (questionMinutes < slotMinutes / 3) {\n  throw new Error(\"Cut steps: keep a third of the slot for questions\");\n}",
        "explanation": "A runnable plan check. The script is tied to a pain point, includes one failure step, and fails loudly if you over-plan. Run it with node; it prints the split.",
        "walkthrough": [
          {
            "code": "const demoScript = [ ... ];",
            "explanation": "Each step is one sentence about what the audience sees, with a time cost. Writing it as data forces you to choose a small number of steps."
          },
          {
            "code": "{ step: \"Problem: ...\", seconds: 60 }",
            "explanation": "The first step is always the problem in the customer's words, so everyone agrees what is being judged."
          },
          {
            "code": "{ step: \"Show what happens when the ERP is down\", seconds: 60 }",
            "explanation": "The unhappy path is a planned step, not an accident. It shows how errors are handled."
          },
          {
            "code": "const demoMinutes = demoScript.reduce(...) / 60;",
            "explanation": "Sum the seconds and convert to minutes: 7 here."
          },
          {
            "code": "if (questionMinutes < slotMinutes / 3) throw ...",
            "explanation": "A guardrail: if questions would get less than a third of the slot, the plan is too long and you cut steps."
          }
        ]
      },
      {
        "title": "Preflight check with a fallback decision",
        "code": "const rows = [];\nconst checks = [\n  { name: \"login works\", run: () => true },\n  { name: \"sample data loaded\", run: () => rows.length > 0 },\n  { name: \"ERP integration reachable\", run: () => { throw new Error(\"timeout\"); } },\n];\nconst failed = [];\nfor (const check of checks) {\n  try {\n    if (!check.run()) failed.push(check.name);\n  } catch (error) {\n    failed.push(check.name + \" (\" + error.message + \")\");\n  }\n}\nconsole.log(failed.length ? \"NO-GO, use recording: \" + failed.join(\"; \") : \"GO\");",
        "explanation": "Failure case. Run it 30 minutes before the call. Two checks fail (empty data, integration timeout), so the output is a NO-GO and you switch to the recording and tell the customer upfront, instead of discovering it live. In real life the checks call your health endpoints."
      }
    ],
    "howItWorks": "The flow is: **prepare, rehearse, run, capture, follow up.** Prepare a 3-5 step script tied to one pain point and freeze the environment. Rehearse once with a colleague who plays a skeptical user. Run the demo narrating what the user sees and why it matters, and stop at each step for questions. Capture feedback live in one document, sorted later. Within a day send notes: what was shown, what was real versus mocked, decisions made, open questions with owners, and next step with a date.",
    "whyItExists": "Customers cannot judge a design document the way they can judge working software, and misunderstandings found at a demo cost hours while those found after launch cost weeks. Demos are the cheapest feedback loop in a customer project, and an alternative like a written spec leaves the gap between what was said and what was understood.",
    "whenToUse": "At each milestone, after a proof of concept to decide go or no-go, before handover to confirm acceptance, and any time a decision depends on seeing behaviour. Short and frequent beats one big reveal.",
    "whenNotToUse": "Do not demo unstable or unsafe work to a senior audience without setting expectations; send a recording of a known-good run or a written status instead. Do not demo to settle a dispute about requirements; settle that in writing first.",
    "commonMistakes": [
      "Showing every feature. The audience remembers nothing; pick one flow tied to a pain point.",
      "Using fake-looking data or, worse, real customer personal data in a shared call.",
      "Skipping the preflight check and deploying the morning of the demo.",
      "Hiding mocks and hardcoded paths, so the audience assumes the feature is finished.",
      "Talking for the whole slot and capturing no feedback, decision or next step.",
      "Apologizing and debugging live when something breaks, instead of switching to the backup."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take a past project or a public product. Write the problem sentence, the single flow, and the one failure path you would show. Then name which parts of that demo would need a \"this is mocked\" label."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the demo-script check so each step has an owner and a fallback (recording clip name). Print a one-page run sheet and make it fail if any step lacks a fallback."
      },
      {
        "difficulty": "Medium",
        "prompt": "Project: a 10 minute demo of a small order-sync tool to a warehouse manager and an IT lead. Write the script, prepare sample data, record a backup video, run it on a friend, and collect their feedback in a note."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break your demo on purpose: kill the integration, expire the token, and load an empty dataset. Time how long recovery takes with and without the preflight checklist and the recording, and tighten the checklist until the switch takes under a minute."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page demo runbook: audience analysis, script template, environment freeze rule, preflight checklist, scope disclaimer wording, who takes notes, and the format of the follow-up email."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What makes a good technical demo for a customer?",
        "answer": "It is built around the customer's problem, shows one flow end to end on realistic data, includes one failure path, and ends with a decision or feedback request. It is short enough to leave about a third of the time for questions. Cleverness of the implementation is mostly irrelevant to the audience."
      },
      {
        "question": "Your integration fails 5 minutes into a live demo with the customer's VP. What do you do?",
        "answer": "Stay calm, say plainly what happened without blaming, and switch to the recorded run. Offer a rerun once fixed. Afterwards the lesson is a preflight check and a frozen environment, not more apologizing in the moment. Honest handling often builds more trust than a flawless demo."
      },
      {
        "question": "How do you stop a demo being treated as a commitment?",
        "answer": "State the status at the start (prototype, sample data, mocked parts), label each mock when you show it, and repeat the scope and what is not done in the follow-up notes. If someone says \"so we can go live Monday?\", answer with what remains and a date range rather than a yes."
      },
      {
        "question": "The audience mixes executives and engineers. How do you structure it?",
        "answer": "Run the business story first for everyone: problem, outcome, risk. Then offer a separate technical session for architecture, security and integration questions. Trying to serve both in one pass loses the executives in detail and frustrates engineers with shallow answers."
      },
      {
        "question": "Should you demo on live customer data?",
        "answer": "Usually no, unless approved. Use realistic, anonymized or synthetic data that looks like theirs. Live data risks exposing personal information to people who should not see it, and production state is unpredictable on a call."
      },
      {
        "question": "How do you handle a flood of conflicting feedback after a demo?",
        "answer": "Capture everything in one place, sort into bugs, usability, new requests and misunderstandings, and look for repeats across people. Feed new requests through the change process rather than promising them live. Send back a short list of what you will do, defer and decline, each with a reason."
      }
    ],
    "relatedTopics": [
      "proof-of-concept-development",
      "stakeholder-communication",
      "customer-feedback",
      "requirement-changes"
    ],
    "keywords": [
      "demo",
      "walkthrough",
      "preflight",
      "stakeholders",
      "expectations",
      "recording",
      "feedback"
    ]
  },
  {
    "id": "stakeholder-communication",
    "title": "Stakeholder communication",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): Keep every stakeholder informed in the language they need, including when the news is bad.",
    "explanation": "**Stakeholders** are the people affected by or able to influence the project: sponsors and executives, end users, the customer's IT and security teams, and your own manager. **Stakeholder communication** is the habit of giving each of them the information they need to decide or act, at a predictable rhythm. As a forward deployed engineer you are often the only person who sees both the technical truth and the customer's business, so you are the channel.\n\nMental model: map each person on **influence** and **interest** and pick the channel and depth to match.\n- **Executives / sponsors**: outcome, cost, risk, timeline, decisions needed. Few lines.\n- **Users**: how their day changes, training, who to ask. Plain words.\n- **IT and security**: architecture, access, data flow, compliance, on-call. Precise detail.\n- **Your own team**: blockers, asks, status.\nOne fact, several framings. \"Sync is delayed\" is a risk line for the sponsor, a ticket for IT and a workaround for users.\n\nA reliable cadence beats ad hoc brilliance:\n- A short **weekly update** in a fixed format: done, next, blocked, decisions needed, risks.\n- **Bad news early**, with a plan: what happened, impact, what you are doing, what you need, and the next update time.\n- **Write decisions down** and send them back (\"as agreed on the call...\"), so a verbal yes becomes a record.\n- Keep one source of truth (a shared page or thread) instead of five diverging email chains.\n\n**What actually goes wrong in production:**\n- **Surprise.** The sponsor learns of a slip from a user, not you. Fix: raise risks when they are a possibility, with a date by which you will know more, and keep a visible risk list.\n- **Wrong altitude.** An executive gets a 40 line technical report, or IT gets a vague \"all good\". Fix: separate sections or separate messages per audience, and lead with the point.\n- **Lost decisions.** A call ends with \"fine, go ahead\" and weeks later someone denies it. Fix: confirm in writing within a day, with owner and date.\n- **Unclear ownership.** Several people reply with conflicting asks. Fix: agree one customer-side contact who consolidates priorities, and escalate through them.",
    "analogy": "Like a pilot who tells passengers about the weather and tells the tower the technical details: same flight, different messages.",
    "examples": [
      {
        "title": "One update, rendered per audience",
        "code": "const update = {\n  status: \"Amber\",\n  headline: \"Order sync works in test, production key is late\",\n  risk: \"Go-live may slip by a week\",\n  decision: \"Approve nightly sync instead of real-time\",\n  blocked: \"Production API key from customer IT\",\n  next: \"Add error alerts\",\n};\nfunction renderUpdate(data, audience) {\n  const lines = [\"Status: \" + data.status + \" - \" + data.headline];\n  if (audience === \"exec\") lines.push(\"Risk: \" + data.risk, \"Decision needed: \" + data.decision);\n  if (audience === \"it\") lines.push(\"Blocked: \" + data.blocked, \"Next: \" + data.next);\n  return lines.join(\"\\n\");\n}\nconsole.log(renderUpdate(update, \"exec\"));\nconsole.log(renderUpdate(update, \"it\"));",
        "explanation": "The same facts, two framings. The status and headline are shared; the executive gets risk and a decision, IT gets the blocker and next step.",
        "walkthrough": [
          {
            "code": "const update = { status, headline, risk, decision, blocked, next }",
            "explanation": "Write the facts once in a fixed shape. Fixed fields make updates quick to write and make gaps obvious."
          },
          {
            "code": "status: \"Amber\"",
            "explanation": "A traffic-light status signals the overall health in one word. Amber means there is a risk with a plan."
          },
          {
            "code": "function renderUpdate(data, audience)",
            "explanation": "Rendering is separate from the facts, so different people can get different views without you retyping."
          },
          {
            "code": "if (audience === \"exec\") lines.push(...)",
            "explanation": "Executives get risk and the decision they must make. They do not get the integration details."
          },
          {
            "code": "if (audience === \"it\") lines.push(...)",
            "explanation": "IT gets what they can act on: the blocker (their API key) and what you do next."
          }
        ]
      },
      {
        "title": "Worked example: bad news message",
        "language": "text",
        "code": "Subject: Order sync - go-live moves from 14 May to 21 May\n\nWhat happened: the production API key was due on 5 May and\nhas not arrived. Without it we cannot run the final test.\n\nImpact: go-live slips one week. Nothing is broken today;\nthe current manual process continues.\n\nWhat we are doing: the sync is complete and tested against\nthe staging system. Alerts are being added meanwhile.\n\nWhat we need: the production key from your IT team by\nTuesday 12 May. Can you confirm an owner today?\n\nNext update: Thursday 07 May, 16:00.",
        "explanation": "Template, not runnable code. It follows what, impact, plan, ask, next update. It is early, factual, blames nobody, states the current state is safe, and asks for one concrete thing with an owner and date. Compare with \"we have been delayed due to dependencies\", which tells the reader nothing and invites escalation."
      }
    ],
    "howItWorks": "Start of project: list stakeholders, what each cares about, what each decides, and agree a cadence and channel. During the project: send the weekly update on the same day and time, keep the risk and decision lists current, and respond to questions within a stated window. At events (incident, slip, scope change): send an off-cycle message using the what, impact, plan, ask, next-update structure. At the end: summarize outcomes against the goals agreed at the start.\n\nEscalation is part of the mechanism. Define when an issue goes to the sponsor (for example a blocker open more than a few days, or a threat to the date) and go through your agreed customer contact first, so nobody is bypassed.",
    "whyItExists": "Most project failures between a vendor and a customer are expectation failures, not technical ones. Predictable, audience-fitted communication replaces assumptions with shared facts, and builds the trust needed to deliver bad news without a crisis. The alternative, silence until something is done, makes every delay a surprise.",
    "whenToUse": "Throughout every engagement: a weekly rhythm plus event-driven messages for risks, decisions, incidents and scope changes. Start in the first week, not when trouble appears.",
    "whenNotToUse": "Do not send long detailed reports to people who only need a decision, and do not add meetings where a three line update would do. Avoid copying everyone on technical threads; send a summary to the wider audience instead.",
    "commonMistakes": [
      "Hiding or softening bad news until it cannot be avoided; stakeholders forgive slips, not surprises.",
      "Using one technical message for every audience instead of fitting depth to the reader.",
      "Accepting decisions verbally and never confirming them in writing.",
      "Vague status like \"progressing well\" with no done, next, blocked or decision fields.",
      "Dumping blame on the customer's team in writing; state the dependency and the date needed.",
      "Letting several customer contacts give conflicting priorities instead of agreeing one consolidating owner."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Pick one project event (an API outage) and write three one-line versions of it: for a sponsor, for end users, and for the customer's IT team. Explain what you left out of each and why."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend renderUpdate to support a \"user\" audience, and add validation that throws if a required field (status, headline, next) is missing or if the status is not Green, Amber or Red."
      },
      {
        "difficulty": "Medium",
        "prompt": "Project: run a mock 3 week integration for a fictional customer. Write a stakeholder map, send three weekly updates, and one bad-news message about a slip. Ask a friend to role-play the sponsor and rate clarity."
      },
      {
        "difficulty": "Hard",
        "prompt": "Test the failure scenarios: deliver a bad-news message with no plan, one with no ask, and one with a vague date, and have a reviewer rate which creates the most follow-up questions. Then rewrite each into the what, impact, plan, ask, next-update form."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page communication plan: stakeholder table (influence, interest, needs, channel), cadence, update template, escalation triggers and path, and where decisions are recorded."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How do you tailor communication to different stakeholders?",
        "answer": "I ask what each person decides and what they need to do next, then match depth and vocabulary: outcome, risk and cost for sponsors, workflow changes for users, architecture and access detail for IT. The facts are the same everywhere; only the framing and level of detail change."
      },
      {
        "question": "You discover you will miss the agreed date. What do you do?",
        "answer": "Tell the sponsor and the customer contact as soon as I am reasonably sure, not on the day. I give the new estimate with its uncertainty, the cause, the options (cut scope, add help, move the date), my recommendation and when I will update again. Early notice with options keeps control with the customer."
      },
      {
        "question": "How do you make sure decisions made on calls stick?",
        "answer": "I send a short written recap the same day: decision, who made it, what it changes, and any dates. I ask for a reply or a thumbs up if there are objections by a stated time. It protects both sides from memory drift."
      },
      {
        "question": "Two customer stakeholders ask for conflicting things. What now?",
        "answer": "I do not choose. I write the two requests side by side with their impact, take them to the agreed customer owner or sponsor, and ask for a decision. If no consolidating owner exists, setting that up is the first fix."
      },
      {
        "question": "What should a weekly status update contain?",
        "answer": "Overall status, what was done, what is next, what is blocked and by whom, risks, and decisions needed with deadlines. It should be short enough to read in a minute and consistent in format so readers find things fast."
      },
      {
        "question": "A customer engineer is hostile and calls the project a waste of time. How do you respond?",
        "answer": "I listen first and find the underlying concern, which is often fear of extra work, loss of control or a past bad vendor. I then involve them in the design, ask for their rules and constraints, and show how their day improves. Escalating around them usually makes it worse."
      }
    ],
    "relatedTopics": [
      "technical-demonstrations",
      "requirement-changes",
      "customer-feedback",
      "technical-documentation"
    ],
    "keywords": [
      "stakeholders",
      "status update",
      "escalation",
      "expectations",
      "bad news",
      "cadence",
      "RAG status"
    ]
  },
  {
    "id": "requirement-changes",
    "title": "Requirement changes",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): Handle new or changed requests with options and a decision, without losing control of scope or trust.",
    "explanation": "A **requirement change** is any request that differs from what was agreed: a new feature, a different behaviour, a changed priority. **Scope** is the agreed list of what you will deliver by a date; **scope creep** is scope growing through many small yeses without anyone adjusting time, cost or risk. Changes are normal because customers learn by seeing the system. The goal is to manage them, not to prevent them.\n\nMental model: every change touches the **triangle of scope, time and effort/cost**, plus risk and quality. You cannot add scope for free. When a request arrives, you make the trade-off visible and let the customer choose.\n1. **Capture** it in writing in one place, in the requester's words.\n2. **Clarify the need** behind it (\"what are you trying to achieve?\"). The stated solution is often not the best fix.\n3. **Assess impact**: estimate effort, what it displaces, what it risks (new dependencies, security, rework).\n4. **Present options**: add it and move the date, add it and swap something out, do a smaller version, or defer to a later phase.\n5. **Get a decision** from the person who owns scope and budget, and **update** scope, estimate and plan.\n\nDetails a senior knows:\n- **Scale the process to the size.** A one hour fix goes in a log and is done; a two week feature needs an owner's approval. Heavy formality for small things burns goodwill.\n- Distinguish a **change** from a **misunderstanding** (it was in scope, just not the way they expected) and from a **defect** (it does not do what was agreed). They are handled differently, and mislabeling creates fights.\n\n\n**What actually goes wrong in production:**\n- **Death by small yeses.** Ten \"quick\" requests add up to weeks. Fix: log every request with an estimate, show the running total each week.\n- **Verbal change, written dispute.** \"You said you would add it.\" Fix: confirm each accepted change in writing with its effect on the plan.\n- **Late, large change.** A new requirement appears near go-live and risks the launch. Fix: present options including defer, protect the date, and keep a small \"must for launch\" list agreed in advance.\n- **Hidden non-functional impact.** A feature request quietly changes load, security or compliance. Fix: ask what it touches before agreeing an estimate.",
    "analogy": "Like changing a restaurant order after the cook has started: possible, but it costs time or something else on the plate.",
    "examples": [
      {
        "title": "Assess a change against remaining capacity",
        "code": "const plan = { capacityDays: 20, committedDays: 18 };\nfunction assessChange(change) {\n  const freeDays = plan.capacityDays - plan.committedDays;\n  const overBy = Math.max(0, change.estimateDays - freeDays);\n  const options = [\"defer to the next phase\"];\n  if (overBy === 0) {\n    options.unshift(\"add it, fits in remaining capacity\");\n  } else {\n    options.unshift(\"add it and swap out \" + overBy + \" days of committed work\");\n    options.unshift(\"add it and move the date by \" + overBy + \" days\");\n  }\n  return { request: change.request, overBy, options };\n}\nconsole.log(assessChange({ request: \"Export to CSV\", estimateDays: 1 }));\nconsole.log(assessChange({ request: \"Role-based dashboards\", estimateDays: 6 }));",
        "explanation": "Run with node. A small request fits and is added; a large one overflows, so the output lists options with their cost instead of a yes or no.",
        "walkthrough": [
          {
            "code": "const plan = { capacityDays: 20, committedDays: 18 };",
            "explanation": "Know your capacity and what is already promised. Without this, every estimate floats in the air."
          },
          {
            "code": "const freeDays = plan.capacityDays - plan.committedDays;",
            "explanation": "Two days remain. A change is free only if it fits here."
          },
          {
            "code": "const overBy = Math.max(0, change.estimateDays - freeDays);",
            "explanation": "How many days the change overflows, never negative."
          },
          {
            "code": "options.unshift(\"add it and swap out ...\")",
            "explanation": "When it overflows, the customer must choose: swap work out or move the date. Deferral is always on the list."
          },
          {
            "code": "return { request, overBy, options };",
            "explanation": "The output is a decision menu to put in front of the scope owner, not a decision made by you."
          }
        ]
      },
      {
        "title": "Worked dialogue: a late big request",
        "language": "text",
        "code": "Customer: Can we also have dashboards per role? Go-live is in 2 weeks.\n\nYou: Yes, that makes sense. What decision does each role need to\nmake from it? (Clarifies the need.)\n\nCustomer: Managers need late-order counts; warehouse needs the\npick list.\n\nYou: Two options. 1) Add counts and the pick list as two simple\nviews, about 3 days, fits if we drop the CSV export for now.\n2) Full role-based dashboards, about 6 days, moves go-live by\n4 days. Or 3) ship on time and add dashboards in phase two.\nMy recommendation is option 1. Who can decide today?\n\nCustomer: Option 1.\n\nYou (written recap): Agreed 12 May: add two views, defer CSV\nexport to phase two, go-live date unchanged. Reply if this is\nnot right.",
        "explanation": "Template, not runnable. It shows the pattern: say yes to the need, ask what is behind it, present priced options with a recommendation, get a named decision, and write it down. The answer is never a flat yes or no."
      }
    ],
    "howItWorks": "Keep a lightweight **change log**: ID, date, requester, request, need behind it, estimate, effect on scope and date, options offered, decision, decider, status. Review it in the weekly update so everyone sees the running total of added and deferred work.\n\nAgree the rules in week one: who can request changes, who approves, what size needs a written approval, and how estimates are given. With a baseline (the signed scope and plan), every change is measured against it, which turns arguments into arithmetic.",
    "whyItExists": "Without a process, change arrives as casual requests that accumulate into missed dates and unhappy customers, and the vendor takes the blame for work nobody priced. A simple log and option-based conversation keeps plans honest and lets the customer buy what matters most. The alternative of refusing change creates a product nobody wants.",
    "whenToUse": "Any time a request is outside the agreed scope, priorities shift, or an assumption turns out wrong. Use it from the first week, scaled to the size of the request.",
    "whenNotToUse": "Do not run formal approvals for tiny fixes or for defects against agreed behaviour; fix those directly and note them. Do not use the change process to avoid a hard conversation about an unrealistic original scope; that needs a replan.",
    "commonMistakes": [
      "Saying yes in the moment before estimating the impact.",
      "Taking the requested solution literally without asking what need is behind it.",
      "Accepting changes verbally and never recording the effect on date or scope.",
      "Treating every change as a big formal event, so customers stop reporting small ones.",
      "Mislabeling a defect or misunderstanding as a change request (or the reverse), which causes disputes.",
      "Offering only yes or no instead of options such as swap, move the date, smaller version or defer."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify these as change, defect or misunderstanding and say how you would respond to each: \"export is missing a column we never listed\", \"export crashes on large files\", \"I thought export would email me the file\"."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend assessChange so it accepts an array of requests and prints the running total of days added versus free capacity, flagging the first request that tips the plan over."
      },
      {
        "difficulty": "Medium",
        "prompt": "Project: take a fictional 4 week order-sync project and play a customer who drops five requests over time. Keep a change log, price each, offer options, and send a weekly recap of net scope movement."
      },
      {
        "difficulty": "Hard",
        "prompt": "Test the failure scenarios: accept a request verbally with no record, then dispute it; drop a huge request one week before go-live. Write how you would respond to each, and what process change would have prevented it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page change-control note for a customer: who can request, who approves, size thresholds for written approval, the change log fields, how estimates are produced, and what happens to the date when scope is added."
      }
    ],
    "interviewQuestions": [
      {
        "question": "A customer asks for a new feature mid-project. What is your process?",
        "answer": "I capture it in writing, ask what outcome they want, estimate impact on scope, time and risk, and present options: add and move the date, add and swap something out, a smaller version, or defer. The scope owner decides, and I record the decision and update the plan. I never just say yes or no."
      },
      {
        "question": "How do you tell scope creep from legitimate learning?",
        "answer": "Learning changes the plan visibly; creep changes it invisibly. If each request is logged, estimated and traded off against the baseline, change is healthy. If work is added without anyone adjusting date, cost or priorities, that is creep."
      },
      {
        "question": "How do you handle a request that is a defect but the customer calls it a change?",
        "answer": "I compare against what was agreed in writing (requirements, acceptance criteria, demo notes). If it does not meet them, it is a defect and I fix it. If it was never specified, it is a change. I stay factual and non-defensive and point to the record."
      },
      {
        "question": "You are one week from go-live and the sponsor wants a major addition. What do you do?",
        "answer": "I explain the risk plainly, then offer options: launch on time without it and ship it right after, launch later with it, or ship a thin slice. I recommend protecting the date unless the feature is truly a launch requirement. I get the decision from the sponsor in writing."
      },
      {
        "question": "How do you estimate a change quickly without being wrong?",
        "answer": "I give a range with assumptions, mention what I do not yet know, and break it into pieces. For large or unclear changes I propose a small spike to learn first. I would rather offer a range with confidence than a precise number I will miss."
      },
      {
        "question": "What if you have no authority to say no, and your own manager says to accept everything?",
        "answer": "I still make the trade-off visible: log the requests, show the running effect on the date and quality, and escalate the pattern with data to my manager and the sponsor. Accepting everything silently shifts the cost to the delivery and eventually to the relationship."
      }
    ],
    "relatedTopics": [
      "scope-definition",
      "estimation-and-prioritization",
      "stakeholder-communication",
      "customer-feedback"
    ],
    "keywords": [
      "scope creep",
      "change request",
      "change log",
      "scope",
      "trade-offs",
      "baseline",
      "prioritization"
    ]
  },
  {
    "id": "customer-feedback",
    "title": "Customer feedback",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): Collect, sort, prioritise and respond to what customers tell you, then close the loop.",
    "explanation": "**Customer feedback** is everything customers tell you about the system, directly or indirectly: comments in demos, support messages, requests in meetings, and what usage data shows. It is only useful if you **collect** it in one place, **sort** it, **prioritise** it, and **close the loop**: tell the customer what you decided. Without the last step, people stop giving feedback.\n\nMental model: feedback is **raw signal**, not a to-do list. Customers describe symptoms and propose solutions; your job is to find the need behind them.\n- **Sort** into types: bug (does not work as agreed), usability (works, but hard to use), request (new capability), misunderstanding (it works as designed, the expectation differs).\n- **Find the theme**: \"add a date filter\", \"cannot find old orders\" and \"search is slow\" may all be one theme: finding past orders.\n- **Prioritise** by impact (how bad, how many users, does it block the business outcome) and frequency, measured in **distinct accounts or users**, not raw mention count.\n\nDetails a senior knows:\n- **Loud is not important.** One customer repeating a request ten times is one data point. Count distinct accounts and weigh by who they are and how it affects outcomes.\n- **Ask about behaviour, not opinions.** \"Show me how you did that last week\" tells more than \"do you like it?\".\n- **Usage data and feedback complement each other.** What people say and what they do often differ; check both where you can.\n- **Close the loop with three answers**: will do (with a date or phase), later (with a reason), will not do (with a reason and alternative).\n\n**What actually goes wrong in production:**\n- **Feedback is scattered.** Some in email, some in chat, some in a notebook, so patterns are invisible. Fix: one intake place and one owner who sorts weekly.\n- **The loudest customer steers the roadmap.** Fix: aggregate by theme and distinct accounts before deciding; review top themes with the customer owner.\n- **Silence after feedback.** Customers feel ignored and stop reporting. Fix: reply within a stated window, and send a short \"you said, we did\" note when a change ships.\n- **Taking requests literally.** You build the requested button, the problem remains. Fix: ask what they were trying to do before sizing the work.",
    "analogy": "Like a restaurant asking diners how the meal was, noticing that three tables left the soup, and then changing the menu and telling them.",
    "examples": [
      {
        "title": "Sort feedback and find unanswered items",
        "code": "const feedback = [\n  { id: 1, type: \"bug\", text: \"Export crashes\", replied: true },\n  { id: 2, type: \"request\", text: \"Need a filter by date\", replied: false },\n  { id: 3, type: \"usability\", text: \"Cannot find the export button\", replied: false },\n  { id: 4, type: \"request\", text: \"Need a filter by status\", replied: true },\n];\nconst counts = {};\nfor (const item of feedback) counts[item.type] = (counts[item.type] || 0) + 1;\nconst unanswered = feedback.filter((item) => !item.replied).map((item) => item.id);\nconsole.log(counts);\nconsole.log(\"Reply to:\", unanswered);",
        "explanation": "Run with node. Counting by type shows where the effort goes, and the unanswered list is the closing-the-loop check you run every week.",
        "walkthrough": [
          {
            "code": "const feedback = [ { id, type, text, replied } ]",
            "explanation": "Each item keeps its type and whether the customer got an answer. The id lets you link it to a ticket."
          },
          {
            "code": "const counts = {};",
            "explanation": "An empty object to tally items per type."
          },
          {
            "code": "counts[item.type] = (counts[item.type] || 0) + 1;",
            "explanation": "Add one to the type's count, starting from zero the first time it is seen."
          },
          {
            "code": "feedback.filter((item) => !item.replied)",
            "explanation": "Keep only items the customer has not heard back on."
          },
          {
            "code": "console.log(counts); console.log(\"Reply to:\", unanswered);",
            "explanation": "Two outputs: where the feedback is concentrated, and who is waiting for a reply."
          }
        ]
      },
      {
        "title": "Rank themes by distinct accounts, not volume",
        "code": "const items = [\n  { account: \"acme\", theme: \"date-filter\" },\n  { account: \"acme\", theme: \"date-filter\" },\n  { account: \"acme\", theme: \"date-filter\" },\n  { account: \"globex\", theme: \"export-crash\" },\n  { account: \"initech\", theme: \"export-crash\" },\n  { account: \"umbrella\", theme: \"export-crash\" },\n  { account: \"globex\", theme: \"date-filter\" },\n];\nconst byTheme = new Map();\nfor (const item of items) {\n  const entry = byTheme.get(item.theme) || { mentions: 0, accounts: new Set() };\n  entry.mentions += 1;\n  entry.accounts.add(item.account);\n  byTheme.set(item.theme, entry);\n}\nconst ranked = [...byTheme]\n  .map(([theme, entry]) => ({ theme, mentions: entry.mentions, accounts: entry.accounts.size }))\n  .sort((a, b) => b.accounts - a.accounts || b.mentions - a.mentions);\nconsole.log(ranked);",
        "explanation": "Edge case: one account repeats a request. By mentions, date-filter wins 4 to 3; by distinct accounts, the export crash affects 3 accounts against 2 and ranks first. Run with node to see it. Counts are a starting point; a crash is also a bug, which usually outranks a request."
      }
    ],
    "howItWorks": "A simple loop: **intake** (one shared log, every item with source, account, date and the customer's words), **triage** weekly (type, theme, severity, duplicates merged), **decide** (fix now, schedule, defer, decline) with the scope owner, and **respond** (reply to the sender and publish a short summary). Link each item to a ticket or change-log entry so nothing is lost, and review the top themes at each demo.\n\nBeyond meetings, collect **passive signals**: error rates, features never used, support ticket topics, and how often users fall back to the old manual process.",
    "whyItExists": "Customers know their work better than you, and the cheapest time to learn where the system misses is during delivery. Structured feedback turns scattered opinions into evidence for decisions, and answering it builds the trust that keeps the flow of honest information going. Relying on whoever shouts loudest is the alternative, and it misdirects effort.",
    "whenToUse": "After every demo, during the pilot, after launch, and on a standing weekly review. Use it to decide what to fix first and to show the customer their input has effect.",
    "whenNotToUse": "Do not treat every comment as a requirement or promise a change in the meeting; route requests through the change process. Do not ask for feedback you cannot act on, and do not survey heavily when two direct conversations would answer the question.",
    "commonMistakes": [
      "Collecting feedback in many places so patterns cannot be seen.",
      "Ranking by mention count and letting one repeated voice outrank many quiet ones.",
      "Building the requested solution without asking what problem it solves.",
      "Never replying, or replying with \"noted\" and nothing after.",
      "Promising a change live in a meeting before checking impact.",
      "Mixing bugs, requests and misunderstandings in one list so none gets the right treatment."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify ten sample comments (for example \"it is slow\", \"I wanted it emailed\", \"add dark mode\") as bug, usability, request or misunderstanding, and write one clarifying question for each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the ranking script to add a severity weight (blocker=3, annoying=1) and sort by accounts times weight. Show a case where the order differs from plain account count."
      },
      {
        "difficulty": "Medium",
        "prompt": "Project: run a 2 week pilot of a small tool with three friends as customers. Keep a feedback log, triage weekly, send each person a reply, and publish a short \"you said, we did\" note."
      },
      {
        "difficulty": "Hard",
        "prompt": "Test the failure scenarios: seed a log with one loud account, scattered duplicates and an unanswered week. Show how your triage changes the ranking and how you would recover the trust of a customer who got no reply."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page feedback runbook: intake channels, log fields, triage schedule, type definitions, prioritisation rule, response times, and the format of the closing-the-loop message."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How do you decide which feedback to act on?",
        "answer": "I sort by type, group by theme, and weigh impact and breadth: how severe, how many distinct accounts, and whether it blocks the business outcome. Bugs against agreed behaviour usually come first. Requests go through the change process with an estimate and a decision by the scope owner."
      },
      {
        "question": "One customer keeps asking for the same feature. Do you build it?",
        "answer": "Not on volume alone. I ask what they are trying to achieve, check whether others share the need, and weigh the effort. It may be a better fit as a configuration, a workaround, or a later phase, and I tell the customer which and why."
      },
      {
        "question": "What does closing the loop mean and why does it matter?",
        "answer": "It means telling the person who gave feedback what happens with it: will do with timing, later with reason, or will not do with reason and alternative, and then telling them when it ships. It matters because people only keep giving honest feedback when they see it has an effect."
      },
      {
        "question": "How do you get honest feedback from customers who are polite?",
        "answer": "I ask about specific recent behaviour rather than opinions, watch them use the system, and ask what they did instead when it did not work. Usage data helps too. I also make it safe by thanking critical comments and not defending."
      },
      {
        "question": "Feedback arrives via email, chat and calls. How do you manage it?",
        "answer": "I set one intake log and copy each item into it with source and date, and I tell the customer where to send it from now on. A weekly triage, one owner and links to tickets keep it consistent. The tool matters less than the discipline."
      },
      {
        "question": "A stakeholder says the system is \"not what we wanted\" after delivery. What do you do?",
        "answer": "I stay curious and ask for concrete examples, then compare with the agreed requirements and demo notes to separate defects, changes and misunderstandings. I propose a short list of fixes with dates and a review. Defensiveness ends the conversation; specifics move it forward."
      }
    ],
    "relatedTopics": [
      "technical-demonstrations",
      "requirement-changes",
      "stakeholder-communication",
      "measuring-business-outcomes"
    ],
    "keywords": [
      "feedback",
      "triage",
      "prioritization",
      "close the loop",
      "pilot",
      "usability",
      "themes"
    ]
  },
  {
    "id": "technical-documentation",
    "title": "Technical documentation",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): write the guides the customer team needs to run, debug and change the system after you leave.",
    "explanation": "**Technical documentation** is the written record that lets someone who was not in the room understand, operate and change what you built. In an FDE engagement it has one hard job: the customer team, not you, must be able to keep the system alive. So you write for the person on call at 2am who has never met you, is stressed, and only needs to find the next action.\n\nThink of docs as **four different kinds of writing**, because mixing them is why most docs are unreadable:\n- **Tutorial**: a guided first run (\"deploy it to staging in 20 minutes\").\n- **How-to / runbook**: steps for one task or incident (\"queue is backed up: do this\").\n- **Reference**: facts to look up (config keys, endpoints, schemas, limits).\n- **Explanation**: why it is built this way (architecture, trade-offs, decisions).\nA runbook should not contain a design essay, and a design page should not contain 30 numbered steps.\n\nA minimal handover set: **overview**, **architecture** (one diagram, a line per component), **runbook** (deploy, roll back, monitor, top incidents as symptom, check, fix, escalate), **configuration** (each setting, its default, where the secret lives, never the secret), **known issues and decisions**, **contacts**. Keep it next to the code, or in the tool the customer already uses, so it is reviewed with changes and not forgotten.\n\nDocs are only as good as they are **tested and current**. Test them by having someone new follow the runbook on staging, exactly as written, with you silent; every stall is a doc bug. Keep currency by tying docs to change: a pull request that changes behaviour or config updates the doc, and each page shows an owner and a last-reviewed date so staleness is visible.\n\n**What actually goes wrong in production**\n- **The runbook is out of date**: the page says restart service `sync-a`, but it was renamed in a release. On-call loses 40 minutes. Fix: doc updates are part of done, review runbooks after incidents, drill quarterly.\n- **A secret ends up in the doc**: someone pastes a working API key or connection string into the wiki as an example. Fix: document where secrets live, scan docs in CI, rotate anything leaked.\n- **Docs exist but nobody can find them**: they live in your personal drive and vanish when your access is removed. Fix: store them in the customer's own system and link them from alerts.",
    "analogy": "Like the manual and fuse-box labels that come with a house: boring until the lights go out, then the only thing that matters.",
    "examples": [
      {
        "title": "Check that a runbook has the required sections",
        "language": "javascript",
        "code": "const required = [\"Overview\", \"Architecture\", \"Runbook\", \"Configuration\", \"Known issues\", \"Contacts\"];\n\nfunction missingSections(markdown) {\n  const headings = markdown\n    .split(\"\\n\")\n    .filter((line) => line.startsWith(\"## \"))\n    .map((line) => line.slice(3).trim());\n  return required.filter((name) => !headings.includes(name));\n}\n\nconst doc = [\n  \"# order-sync\",\n  \"## Overview\",\n  \"Copies new orders from the shop to the ERP every 5 minutes.\",\n  \"## Runbook\",\n  \"1. Check GET /health. 2. Check the ERP key expiry.\",\n  \"## Contacts\",\n  \"integrations@customer.example\",\n].join(\"\\n\");\n\nconsole.log(missingSections(doc));",
        "explanation": "A tiny doc check you can run in CI so a handover cannot ship without the basics. It checks structure only; it cannot tell you the content is true, which is why you still need the human follow-the-runbook test. Output is the list of missing sections.",
        "walkthrough": [
          {
            "code": "const required = [\"Overview\", \"Architecture\", ...];",
            "explanation": "Agree the minimum sections with the customer team once, then encode it. This list is your handover contract for docs."
          },
          {
            "code": ".filter((line) => line.startsWith(\"## \"))",
            "explanation": "Only second-level headings count as sections. Splitting by line keeps the check simple and dependency-free."
          },
          {
            "code": ".map((line) => line.slice(3).trim());",
            "explanation": "Strip the leading \"## \" so headings can be compared to the required names."
          },
          {
            "code": "return required.filter((name) => !headings.includes(name));",
            "explanation": "Return what is absent, not a yes/no, so the author sees exactly what to write."
          },
          {
            "code": "console.log(missingSections(doc));",
            "explanation": "For the sample doc this prints Architecture, Configuration and Known issues as missing. Wire the same function into a CI step that fails when the array is non-empty."
          }
        ]
      },
      {
        "title": "Failure case: a leaked secret and a stale page",
        "language": "javascript",
        "code": "const secretPatterns = [\n  /AKIA[0-9A-Z]{16}/,\n  /password\\s*[:=]\\s*\\S+/i,\n  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,\n];\n\nfunction lint(text, today) {\n  const problems = [];\n  text.split(\"\\n\").forEach((line, index) => {\n    if (secretPatterns.some((pattern) => pattern.test(line))) {\n      problems.push(\"line \" + (index + 1) + \": possible secret\");\n    }\n  });\n  const reviewed = text.match(/Last reviewed: (\\d{4}-\\d{2}-\\d{2})/);\n  if (!reviewed) problems.push(\"no review date\");\n  else {\n    const days = (Date.parse(today) - Date.parse(reviewed[1])) / 86400000;\n    if (days > 90) problems.push(\"stale: \" + Math.round(days) + \" days since review\");\n  }\n  return problems;\n}\n\nconst fakeKey = \"AKIA\" + \"X\".repeat(16);\nconsole.log(lint(\"Last reviewed: 2025-01-10\\nkey = \" + fakeKey + \"\\npassword: hunter2\", \"2025-06-01\"));",
        "explanation": "Scans for key-shaped strings and a missing or old review date. Patterns are examples only; use a real secret scanner in CI. The sample prints two secret findings and a staleness warning."
      }
    ],
    "howItWorks": "Docs follow the system's lifecycle. Draft the overview and architecture during the proposal, grow the runbook as you hit real failures during build, and freeze a reviewed set at handover. Each page has an owner, a last-reviewed date and a home in the customer's own tooling. CI checks the cheap things (required sections, broken links, secret patterns); a human drill checks the expensive thing, whether a newcomer can actually follow it.",
    "whyItExists": "People forget details, staff leave, and incidents punish missing knowledge. Docs move the system's knowledge out of your head and into the team, so the customer is not hostage to your availability and your next engagement is not interrupted by old support calls.",
    "whenToUse": "For every delivered system, written continuously from discovery, and tested before handover. Invest most in the runbook and configuration reference, because those are read under pressure.",
    "whenNotToUse": "Do not document every function or restate what the code and types already say; generated API docs cover that. For a throwaway proof of concept a README is enough.",
    "commonMistakes": [
      "Writing everything on the last day, so docs record intentions, not what actually broke.",
      "Mixing tutorial, runbook and design rationale in one page, so nobody can find the next step during an incident.",
      "Pasting real credentials, tokens or connection strings as examples; document the secret's location and name instead.",
      "Never testing the docs: a runbook that nobody has followed cold is a guess.",
      "Hosting docs in a personal or vendor space the customer cannot access after you leave.",
      "No owner or review date, so nobody notices a page went stale three releases ago."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take a small service you know. Sort ten facts about it into tutorial, how-to, reference and explanation, and say which page each belongs on and who reads it when."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the section-check script to also fail on empty sections and on a runbook with no numbered steps. Run it against a good and a bad sample doc and show both outputs."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: for a cron job that syncs a CSV to a database, write a one-page overview, an architecture diagram, a config table and two incident entries (symptom, check, fix, escalate)."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break your docs on purpose: rename a config key, expire a credential and rotate a hostname without touching the docs. Have someone follow the runbook cold, log every point they stall, and list which doc rules or CI checks would have caught each one."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page documentation standard for an engagement: required pages, owners, where they live, the update-with-code rule, the secrets rule, the review cadence and the handover drill pass criteria."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What goes into a runbook, and what does not?",
        "answer": "Per incident: symptom, how to confirm it, the fix as numbered commands, how to verify recovery, and who to escalate to. Design rationale stays out; link to it."
      },
      {
        "question": "How do you keep documentation from going stale?",
        "answer": "Make it part of the change: a PR template item asks whether docs changed, and docs sit in the same repo so reviewers see both. Give each page an owner and review date, review runbooks after every incident, and run periodic drills. Nothing fully prevents drift, but you make it visible and cheap to fix."
      },
      {
        "question": "How do you test that documentation actually works?",
        "answer": "Have someone who was not involved follow it on a staging environment exactly as written while you stay quiet, and record every place they hesitate or improvise. Each one is a defect to fix."
      },
      {
        "question": "How do you document configuration that includes secrets?",
        "answer": "Document the key name, purpose, default, valid values and where the real value is stored (vault path or secret manager name) and who can rotate it. Never include the value, even in examples. Add secret scanning to CI and have a rotation procedure for the case it leaks anyway."
      },
      {
        "question": "The customer says they have no time to read docs. What do you do?",
        "answer": "Ask what they do read, and put the content there (their wiki, ticket templates, alert messages with a runbook link). Shorten to the essentials, favour a checklist and a diagram, and replace reading with a short hands-on drill."
      },
      {
        "question": "You are leaving in a week and the docs are thin. How do you prioritise?",
        "answer": "Cover what hurts most if missing: how to deploy and roll back, how to tell it is broken, the top three failure modes with fixes, where secrets and config live, and who to call. Then run one cold-follow drill to expose the biggest gaps, and list what is undocumented as an explicit known gap in the handover."
      }
    ],
    "relatedTopics": [
      "knowledge-transfer",
      "production-handover",
      "architecture-proposals",
      "requirement-changes"
    ],
    "keywords": [
      "runbook",
      "documentation",
      "handover",
      "docs as code",
      "architecture diagram",
      "secrets",
      "on-call"
    ]
  },
  {
    "id": "knowledge-transfer",
    "title": "Knowledge transfer",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): plan and run the process that makes the customer team able to own, operate and extend the solution.",
    "explanation": "**Knowledge transfer (KT)** is the planned process of moving understanding, not just documents, from you to the customer team until they can run and change the system without you. The measure of success is behavioural: they do real tasks unaided. Attendance and slide counts measure nothing.\n\nThe mental model is the **bus factor** (how many people can leave before the system is unmaintainable) and a **competence ladder** per person and task: *has seen it*, *did it with help*, *did it alone*, *can teach it*. KT is finished for a task when at least two customer people are at \"did it alone\". One person at that level is a single point of failure.\n\nPlan it as a **matrix of tasks by role** (deploy, roll back, rotate a credential, triage alerts, add a field mapping); depth differs for operators, developers and business admins. Then sequence **shadow then lead**: they watch you do it, they do it while you watch, you leave and they do it with only the docs.\n\nRun KT **throughout the engagement**, not in the final week. Pair their engineer with you from the first sprint, have them review your pull requests, and let them be on call with you as backup before you step away. End with a **handover drill**: a realistic incident or change, such as \"the ERP key expired, restore sync\", handled by them while you observe and stay silent.\n\n**What actually goes wrong in production**\n- **Only one person learned it**: the customer's single engineer attended everything, then goes on leave or quits. Fix: require two named people per critical task and record which, so the gap is visible early.\n- **KT was lecture only**: the team nodded through demos, then freezes on the first real deploy. Fix: every session ends with them driving; count only unaided completions.\n- **It starts too late**: with a week left you can only dump information. Fix: put KT milestones into the plan from week one and slip features, not KT, if time runs short.",
    "analogy": "Like teaching someone to ride a bike: you hold the seat, then run alongside, then let go and watch from a distance. You only count it when they ride without you.",
    "examples": [
      {
        "title": "Find tasks only one person can do",
        "language": "javascript",
        "code": "const tasks = [\"deploy\", \"rollback\", \"rotate-key\", \"triage-alerts\"];\n\nconst log = [\n  { person: \"Asha\", task: \"deploy\", unaided: true },\n  { person: \"Asha\", task: \"rollback\", unaided: true },\n  { person: \"Asha\", task: \"rotate-key\", unaided: true },\n  { person: \"Ben\", task: \"deploy\", unaided: true },\n  { person: \"Ben\", task: \"triage-alerts\", unaided: false },\n];\n\nfunction coverage() {\n  return tasks.map((task) => {\n    const people = log\n      .filter((entry) => entry.task === task && entry.unaided)\n      .map((entry) => entry.person);\n    return { task, people, ready: people.length >= 2 };\n  });\n}\n\nfor (const row of coverage()) {\n  console.log(row.task, row.ready ? \"ready\" : \"NOT READY\", row.people);\n}",
        "explanation": "A KT readiness check built on one rule: a task counts only if at least two different people did it unaided. Here rollback and rotate-key have one person, and triage-alerts has none because Ben needed help. That output is your agenda for the remaining sessions.",
        "walkthrough": [
          {
            "code": "const tasks = [\"deploy\", \"rollback\", ...];",
            "explanation": "List the concrete tasks the customer must own. Vague goals like \"understand the system\" cannot be checked."
          },
          {
            "code": "{ person: \"Ben\", task: \"triage-alerts\", unaided: false }",
            "explanation": "Each log entry records who did what and whether they needed help. Unaided is the only value that counts toward readiness."
          },
          {
            "code": ".filter((entry) => entry.task === task && entry.unaided)",
            "explanation": "For each task, keep only unaided completions. Help from you resets the ladder for that person."
          },
          {
            "code": "ready: people.length >= 2",
            "explanation": "The bus-factor rule: two independent people, so one absence does not strand the task. If duplicates of one person are possible, de-duplicate before counting."
          },
          {
            "code": "console.log(row.task, row.ready ? \"ready\" : \"NOT READY\", row.people);",
            "explanation": "Print a plain status per task. Review this table at each weekly sync with the customer lead so gaps surface while you are still there."
          }
        ]
      },
      {
        "title": "Template: a hands-on KT session plan (shadow, lead, solo)",
        "language": "yaml",
        "code": "session: Rolling back a bad release\naudience: [operator, developer]\nattendees_required: 2\nprep:\n  - staging environment with a deliberately broken release\n  - runbook page \"Rollback\" open, no other help\nsteps:\n  - minutes: 10\n    mode: shadow\n    what: FDE rolls back while narrating checks\n  - minutes: 20\n    mode: lead\n    what: customer person A rolls back, FDE only answers questions\n  - minutes: 20\n    mode: lead\n    what: customer person B repeats, no FDE hints\npass_when:\n  - both complete rollback in under 15 minutes using only the runbook\n  - both verify health check and dashboard afterwards\nfail_action: log every stall point, fix runbook, repeat next week",
        "explanation": "This is a template, not something to execute. It shows the failure-first design: sessions are built around the customer doing the task, with a measurable pass condition and a defined action when they fail. Reuse the structure for each critical task in your matrix."
      }
    ],
    "howItWorks": "Start by listing tasks by role and ranking them by consequence if nobody can do them. Schedule sessions across the engagement, each moving a task along the ladder from seen to done alone. Log outcomes per person. Near the end run a drill on a real-feeling incident. Close any gap by changing docs, repeating a session, or explicitly listing it as a risk you hand to the sponsor.",
    "whyItExists": "If understanding stays with the FDE, the customer is dependent on you forever and the system is at risk the day you leave or get reassigned. KT turns a project into a capability, which is the real deliverable and the reason customers renew or recommend you.",
    "whenToUse": "From the first sprint through handover, intensifying in the last third. Use it whenever the customer will own operation, which is almost always.",
    "whenNotToUse": "Do not try to transfer everything to everyone. Skip deep internals for roles that only need to operate or use the system, and skip heavy KT for a throwaway prototype.",
    "commonMistakes": [
      "Delivering one big end-of-project presentation instead of repeated hands-on practice.",
      "Lecturing while the customer watches; people retain what they do, not what they see.",
      "Training a single champion, so the knowledge leaves with one resignation or holiday.",
      "Counting sessions held rather than tasks the customer completed alone.",
      "Fixing the customer's problems during the drill because silence is uncomfortable, which hides the real gaps.",
      "Skipping role differences, so operators get design talks and developers never touch deployment."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain bus factor and the shadow, lead, solo ladder in your own words, and draw the competence ladder for one task showing where a person is after each stage."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the coverage script to take a role per task and report, per role, which tasks have fewer than two unaided people. Run it on a log you invent for five tasks and four people."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: you built an invoice-sync service for a customer with three staff. Draft a six-week KT plan: tasks by role, session schedule, who must attend, and the practical pass test for each session."
      },
      {
        "difficulty": "Hard",
        "prompt": "Simulate a failed handover drill: pick a colleague, break staging in a way the runbook only half covers, stay silent, and record every stall. Turn each stall into a doc change or a new session and re-run."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page KT plan template for engagements: task-by-role matrix, ladder definitions, readiness rule, session format, drill design, and what you report to the sponsor if readiness is not met by handover."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How do you know knowledge transfer worked?",
        "answer": "By observed behaviour: at least two customer people complete the critical tasks (deploy, roll back, diagnose a failure, rotate a credential) without help, using only the docs. Attendance and positive feedback are not evidence. A final drill with you silent is the most honest test."
      },
      {
        "question": "When should knowledge transfer start, and why?",
        "answer": "In the first sprint. Pair with their engineers, have them review your code and join stand-ups, and give them real tasks early. Learning is slow and needs repetition, and starting early also leaves time to find that nobody on their side can take ownership, which is a risk to raise while it is still fixable."
      },
      {
        "question": "The customer assigns only one person to the project. What do you do?",
        "answer": "Flag it as a delivery risk to the sponsor in writing: one person means bus factor one. Propose a named backup even at part time, make docs and recordings more thorough, and keep the readiness table visible. If they still decline, document the accepted risk so it is a decision rather than a surprise."
      },
      {
        "question": "What is the difference between knowledge transfer and documentation?",
        "answer": "Documentation is an artifact; transfer is a change in what people can do. Docs support transfer and are tested by it, but reading a doc is not the same as having executed the procedure under mild stress. You need both: docs for reference and practice for confidence."
      },
      {
        "question": "During the handover drill the customer is clearly stuck. Do you step in?",
        "answer": "Wait first, since the stall is your most valuable data. Offer a nudge only after a pre-agreed time limit and note that you did, because it means the task is not yet unaided. Afterwards, fix the doc or schedule another session, and be honest in the handover report about which tasks still need support."
      },
      {
        "question": "Customer staff are resistant or disengaged in KT sessions. How do you respond?",
        "answer": "Find out why: workload, fear of blame for a system they did not choose, or no clear owner. Tie the sessions to their real tasks and incidents, get the sponsor to assign time and ownership explicitly, and make the first wins easy. If it persists, escalate as a risk rather than quietly absorbing support work."
      }
    ],
    "relatedTopics": [
      "technical-documentation",
      "production-handover",
      "stakeholder-communication",
      "customer-feedback"
    ],
    "keywords": [
      "knowledge transfer",
      "handover",
      "bus factor",
      "shadowing",
      "training",
      "drill",
      "ownership"
    ]
  },
  {
    "id": "production-handover",
    "title": "Production handover",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): move a live system to the team that will run it, with owned monitoring, access, runbooks and a defined hypercare exit.",
    "explanation": "**Handover** is the planned transfer of responsibility for a running system from the team that built it (you) to the team that will operate it (the customer). It is judged by one test: **can the customer run, fix, change and pay for this without you?** A zip of documents and a goodbye email fail that test. Handover starts at project kickoff, not at the end.\n\nHandover has five parts:\n\n- **Ownership**: infrastructure, source code, accounts, domains and cloud bills live in customer-owned accounts with named customer owners. Resources in a vendor account are a hostage situation for both sides.\n- **Access and secrets**: credentials are rotated into the customer's vault, your personal and shared accounts are removed, and nothing depends on a key only you know.\n- **Operability**: dashboards, alerts routed to the customer's on-call, logs they can search, and **runbooks** (step-by-step instructions for known failures, covered in the runbooks topic).\n- **Knowledge**: architecture overview, decision records, onboarding walkthroughs and at least one session where the customer's engineers operate the system while you watch (a **reverse demo**).\n- **Support model**: who gets paged, escalation path, response targets, and what is out of scope for you from now on.\n\n**The mental model: handover is a gate with evidence, not a feeling.** Each checklist item has an owner on the customer side, a piece of evidence ('alert fired to their PagerDuty during the drill, screenshot attached') and a status. Sign-off happens when every item has evidence, not when everyone is tired of the project. A checklist item without a named customer owner is not done, because nobody will notice when it breaks.\n\n**Hypercare** is a short, bounded period after go-live (commonly two to four weeks) where you stay on call at reduced intensity while the customer takes the pager. It has explicit **exit criteria**: for example no severity-1 incident for 14 days, every alert acknowledged by the customer on-call within target, two incidents resolved by the customer using the runbook, and sign-off from the customer's service owner. Without exit criteria hypercare never ends, and the customer never learns to cope.\n\n**Design for handover from day one.** Choose technologies the customer's team can support, not the ones you like. Prefer boring infrastructure-as-code over hand-built consoles; keep the system reproducible from the repository; keep environments identical enough that a fix tested in staging works in production. Every shortcut you take for speed (a manual deploy step, a cron job on someone's laptop, a hard-coded API key) is a cost you transfer to them. List those shortcuts honestly in a **known-issues and debt** section of the handover pack.\n\n**What actually goes wrong in production** after handover:\n1. **Alerts go nowhere.** Alerts still email your address or a channel the customer never joined; the first outage is silent. Do: run a live **alert drill**, triggering each alert and confirming the customer on-call received it.\n2. **Secrets expire or live in your accounts.** A certificate, API key or service account in your name lapses 90 days later. Do: inventory every credential with owner and expiry, and put expiry reminders in the customer's calendar or monitoring.\n3. **Single point of knowledge.** One customer engineer attended the training, then leaves or goes on holiday. Do: train two people, record the sessions, and verify a second person can complete the runbook steps.\n4. **Runbooks that were never executed.** They skip a permission, or refer to a console button that moved. Do: have someone who did not write them run each one in staging.\n5. **Hidden manual work.** You quietly restarted a worker every Monday or reconciled a table by hand. Do: surface all recurring manual tasks during the last month and either automate them or document and assign them.\n6. **Surprise costs.** Model API or cloud spend is billed to the customer's account and triples under load. Do: set budgets and alerts, and include a cost estimate in the pack.\n\nAfter sign-off, the relationship changes but does not end: agree the **post-handover support** terms (a retainer, best-effort questions for 30 days, or none) in writing. Ambiguity here produces either resentment or unpaid work.",
    "analogy": "Handing over a house means giving the keys, then walking the new owners through the fuse box, the stopcock and the boiler, and watching them switch each one off and on themselves before you leave.",
    "examples": [
      {
        "title": "A handover gate that refuses sign-off without owner and evidence",
        "code": "const checklist = [\n  { item: \"Source repo transferred to customer org\", owner: \"Priya (Platform)\", evidence: \"repo URL, admin list\", done: true },\n  { item: \"Alerts route to customer on-call\", owner: \"Priya (Platform)\", evidence: \"\", done: true },\n  { item: \"Secrets rotated into customer vault\", owner: \"\", evidence: \"rotation log\", done: true },\n  { item: \"Runbook executed by customer engineer\", owner: \"Tom (Support)\", evidence: \"staging run notes\", done: false },\n  { item: \"Two engineers trained\", owner: \"Tom (Support)\", evidence: \"recording + sign-in sheet\", done: true },\n];\n\nfunction readiness(entries) {\n  const blockers = [];\n  for (const entry of entries) {\n    if (!entry.owner) blockers.push(entry.item + \": no customer owner\");\n    else if (!entry.done) blockers.push(entry.item + \": not done\");\n    else if (!entry.evidence) blockers.push(entry.item + \": done but no evidence\");\n  }\n  return { ready: blockers.length === 0, blockers };\n}\n\nconst verdict = readiness(checklist);\nconsole.log(verdict.ready ? \"READY FOR SIGN-OFF\" : \"NOT READY\");\nverdict.blockers.forEach((line) => console.log(\" - \" + line));",
        "explanation": "'Done' only counts with a named customer owner and evidence, which catches the classic case where the alert was configured but never proven to reach the customer. Runs with Node and prints three blockers.",
        "walkthrough": [
          {
            "code": "const checklist = [ { item, owner, evidence, done }, ... ];",
            "explanation": "Every item has four facts: what, which customer person owns it, what proves it, and whether it is complete."
          },
          {
            "code": "if (!entry.owner) blockers.push(entry.item + \": no customer owner\");",
            "explanation": "No owner means nobody will notice when it breaks, so it is a blocker even if the work was done."
          },
          {
            "code": "else if (!entry.done) blockers.push(entry.item + \": not done\");",
            "explanation": "Plain unfinished work."
          },
          {
            "code": "else if (!entry.evidence) blockers.push(entry.item + \": done but no evidence\");",
            "explanation": "Claimed-done without proof is the pattern behind most silent post-handover failures."
          },
          {
            "code": "return { ready: blockers.length === 0, blockers };",
            "explanation": "Sign-off is a function of the list, not of the mood in the room."
          }
        ]
      },
      {
        "title": "Finding resources still owned by the vendor account (Python)",
        "language": "python",
        "code": "CUSTOMER_ACCOUNTS = {\"cust-prod-4411\", \"cust-shared-0027\"}\n\ninventory = [\n    {\"name\": \"api-service\", \"kind\": \"container\", \"account\": \"cust-prod-4411\"},\n    {\"name\": \"invoice-queue\", \"kind\": \"queue\", \"account\": \"cust-prod-4411\"},\n    {\"name\": \"model-api-key\", \"kind\": \"secret\", \"account\": \"vendor-dev-9001\"},\n    {\"name\": \"dashboards\", \"kind\": \"monitoring\", \"account\": \"vendor-dev-9001\"},\n    {\"name\": \"nightly-reconcile\", \"kind\": \"cron\", \"account\": \"laptop:jsmith\"},\n    {\"name\": \"tls-cert\", \"kind\": \"secret\", \"account\": \"cust-shared-0027\", \"expires_in_days\": 12},\n]\n\ndef audit(resources, accounts, expiry_warning_days=30):\n    findings = []\n    for resource in resources:\n        if resource[\"account\"] not in accounts:\n            findings.append(\"NOT CUSTOMER-OWNED: \" + resource[\"name\"] + \" (\" + resource[\"account\"] + \")\")\n        days = resource.get(\"expires_in_days\")\n        if days is not None and days < expiry_warning_days:\n            findings.append(\"EXPIRES SOON: \" + resource[\"name\"] + \" in \" + str(days) + \" days\")\n    return findings\n\nfindings = audit(inventory, CUSTOMER_ACCOUNTS)\nfor line in findings:\n    print(line)\nprint(\"handover blocked\" if findings else \"ownership clean\")",
        "explanation": "Failure-case example. Keep a living inventory through the project; before handover this audit shows what is still in your accounts, on someone's laptop, or about to expire. Run with python3; it prints four findings and 'handover blocked'."
      },
      {
        "title": "Hypercare plan with exit criteria (YAML template, not executable)",
        "language": "yaml",
        "code": "hypercare:\n  start: go-live date\n  max_duration_days: 21\n  vendor_cover:\n    week_1: business hours plus on-call, response within 30 minutes\n    week_2: business hours, response within 2 hours\n    week_3: best effort, customer on-call is first responder\n  customer_owner: Service Owner, Operations\n  escalation:\n    - customer on-call\n    - customer service owner\n    - vendor lead engineer\n    - vendor engagement manager\n  exit_criteria:\n    - no severity-1 incident for 14 consecutive days\n    - all alerts acknowledged by customer on-call within target\n    - at least 2 incidents resolved by customer using the runbook\n    - recurring manual tasks list is empty or assigned to named owners\n    - credentials inventory shows no vendor-held secrets\n    - cost report shows spend within 20 percent of estimate\n  on_exit:\n    - signed handover acceptance\n    - vendor access removed and confirmed\n    - post-handover support terms apply",
        "explanation": "A template for the document that makes hypercare end. It is configuration-style text and is not run. The numbers are examples; negotiate them with the customer's service owner."
      }
    ],
    "howItWorks": "A well-run handover has a rhythm that starts long before go-live:\n\n1. **Plan at kickoff**: agree who will operate the system and what skills they have. Write the handover checklist early and review it at every milestone, so nothing is a surprise.\n2. **Build operable**: infrastructure as code in the customer's repo and accounts from the start, monitoring and alerts added with each feature, credentials in a vault.\n3. **Shadow, then reverse-shadow**: first you operate while their engineers watch; then they operate while you watch. The reverse step is where gaps in runbooks appear.\n4. **Drill**: trigger alerts, restore from backup, rotate a key, roll back a deploy, all done by the customer.\n5. **Go live with hypercare**, review incidents weekly, check exit criteria, then sign off and remove vendor access.\n\nEvidence is collected as you go (screenshots, drill logs, recordings, transfer receipts) and stored with the handover pack, so the acceptance meeting is a review of facts rather than a negotiation.",
    "diagram": "  Kickoff       Build         Shadow        Reverse        Go-live\n  checklist --> operable  --> we operate --> they operate --> hypercare\n  drafted       system        they watch    we watch         21 days max\n     |             |              |             |                |\n     v             v              v             v                v\n  owners        IaC, alerts,   runbooks      drills:          exit criteria\n  named         vault, docs    tested        alert, restore,  met?\n                                             rotate, rollback   |\n                                                                +-> yes: sign\n                                                                |   off, remove\n                                                                |   vendor access\n                                                                +-> no: extend\n                                                                    with a cap",
    "whyItExists": "Systems run for years and the people who built them leave in weeks. Without a deliberate transfer, the customer inherits a system nobody understands, and every outage becomes an emergency call to the vendor. Handover protects the customer's operations and protects you: it ends your open-ended liability, converts a delivery into a clean acceptance, and builds the trust that leads to the next engagement. The alternative of staying involved indefinitely does not scale and keeps the customer dependent.",
    "whenToUse": "Run a formal handover whenever a system you built or integrated will be operated by someone else: end of an implementation, transfer from a delivery team to a support team, or exit from an engagement. Apply the same discipline, in lighter form, to each pilot and to anything with on-call duty or security-sensitive credentials. The more business-critical the system, the more evidence the gate should demand.",
    "whenNotToUse": "Do not run a heavyweight handover for a throwaway PoC or an internal prototype that will be deleted; a short readout and a note that the code is not for production is enough. Do not hand over a system that is not ready: if the criteria are unmet, delay and say why rather than signing a fiction. And if you are contracted to run the system long term (a managed service), the work is an operations agreement, not a handover, though internal documentation discipline still applies.",
    "commonMistakes": [
      "Treating handover as the last week, then discovering the customer has no on-call rotation, no cloud account and nobody who can read the code.",
      "Leaving alerts, dashboards or scheduled jobs in the vendor's accounts, so they vanish when access is removed.",
      "Skipping the drill: the alert, backup restore or rollback has never been triggered by the customer.",
      "Training one person, who then goes on leave or leaves the company.",
      "Writing runbooks from memory instead of executing them in staging with someone who did not write them.",
      "Open-ended hypercare with no exit criteria, so neither side ever takes responsibility.",
      "Hiding known issues and manual workarounds, which then surface as incidents at 3 a.m."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the five parts of a handover (ownership, access, operability, knowledge, support) and for each write one piece of evidence that would prove it is done. Explain the difference between a handover and hypercare."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement the readiness gate for your own checklist: items with owner, evidence and status, plus a rule that expired or soon-to-expire credentials block sign-off. Print blockers and exit with a non-zero code if the gate fails."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take any small service you have built (a bot, an API, a scheduled job) and prepare a handover pack for an imaginary customer: architecture sketch, credentials inventory, two runbooks, alert list and a hypercare plan with exit criteria. Have a friend run one runbook cold and fix what breaks."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break the handover on purpose in a staging copy: let a certificate expire, send an alert to a dead address, kill the only worker and remove your own access. Record what the customer-side operator sees and how long recovery takes without you, then fix the pack for each gap."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the one-page handover standard for your team. It must contain the checklist with evidence types, rules for naming owners, the drill list, hypercare length and exit criteria, how known issues are disclosed, and the post-handover support terms."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does a successful handover look like?",
        "answer": "The customer's team can operate, troubleshoot, change and pay for the system without relying on us, and can show it: alerts reach their on-call, runbooks were executed by them, credentials and code are in their accounts. It ends with a signed acceptance against explicit criteria, not with a final email."
      },
      {
        "question": "What is hypercare and why does it need exit criteria?",
        "answer": "Hypercare is a limited period after go-live where the vendor stays closely available while the customer takes over operations. Without exit criteria, such as no sev-1 incidents for two weeks and customer-resolved incidents using the runbook, it never ends and the customer never builds confidence. A hard cap with a documented extension rule keeps both sides honest."
      },
      {
        "question": "How do you make sure alerts will actually work after you leave?",
        "answer": "I run a live drill: trigger each alert and confirm the customer on-call received and acknowledged it through their real paging channel. Configuration screenshots are not enough, because routing, permissions and notification settings fail in ways that only a real fire exposes. I record the drill as evidence."
      },
      {
        "question": "The customer wants to skip training because of deadlines. What do you do?",
        "answer": "I explain what the skipped item costs them in concrete terms, such as an unsupported system during the first incident, and offer a compressed version: two engineers, recorded, with one runbook executed live. If they still decline, I document the risk and their decision in writing and make sure the pack is as self-serve as possible."
      },
      {
        "question": "How do you handle credentials during handover?",
        "answer": "I keep an inventory with owner and expiry for every secret, rotate each into the customer's vault, remove personal and shared vendor access, and verify nothing breaks. I set expiry reminders in their tooling, because a lapsing certificate or key is a very common cause of post-handover outages."
      },
      {
        "question": "Two weeks after go-live, the customer has a production incident and calls you. How do you respond?",
        "answer": "During hypercare I help, but I coach: have their on-call lead while I advise, and update the runbook afterwards. If it exposes a gap, I add it to the exit criteria. If it is after hypercare, I follow the agreed post-handover support terms and be clear about what is and is not covered."
      },
      {
        "question": "How would you design the system differently if you knew you would hand it over?",
        "answer": "I would use technologies the customer already supports, infrastructure as code in their accounts, one-command deploys and rollbacks, built-in observability, and I would avoid manual steps. I would also keep a known-issues list as I go. Every shortcut taken for speed is operational cost I am transferring to them."
      },
      {
        "question": "How do you decide the handover is not ready and say so?",
        "answer": "I measure against the checklist and the evidence. If an item is open I say which, why it matters and the date I can close it, and I propose either a delayed sign-off or a signed exception with an owner and an end date. Telling the customer early is uncomfortable but far cheaper than an outage that shows the gap."
      }
    ],
    "relatedTopics": [
      "knowledge-transfer",
      "technical-documentation",
      "runbooks",
      "customer-incident-communication"
    ],
    "keywords": [
      "handover",
      "hypercare",
      "runbook",
      "exit criteria",
      "acceptance",
      "on-call",
      "knowledge transfer",
      "reverse demo"
    ]
  },
  {
    "id": "measuring-business-outcomes",
    "title": "Measuring business outcomes",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): prove the solution helped, using a baseline, a few metrics the customer cares about and honest attribution.",
    "explanation": "A **business outcome** is a change in something the customer's business already measures and cares about: hours of manual work, cost per case, error and rework rate, time to resolution, revenue, churn, compliance findings. A **technical metric** (uptime, latency, model accuracy, tokens used) describes the system. Technical metrics are necessary because they explain outcomes, but a customer renews a project because of outcomes. An 'accurate model' that nobody uses has zero outcome.\n\nMetrics come in layers, and you should be able to draw the line between them:\n\n- **Input / activity**: what the system does ('20,000 documents processed').\n- **Output / quality**: how well ('93% field accuracy', 'p95 latency 4 s').\n- **Outcome**: what changed for the business ('minutes of manual entry per invoice fell from 6 to 2; backlog cleared').\n- **Impact**: money or strategic value ('about 1.5 FTE of capacity redeployed', 'late-payment penalties down').\nA good measurement plan picks one or two metrics at the outcome layer and uses the lower layers to diagnose.\n\n**The mental model: outcome = (after) - (what would have happened anyway).** Measuring 'after' is easy. The hard part is the counterfactual: how much of the change is caused by your solution and how much by season, headcount, a price change or a new manager? That is why you need a **baseline** and, where possible, a **comparison group**.\n\n**Steps that make a measurement credible:**\n1. **Tie it to the pain point.** Reuse the metric the customer used in discovery to justify the project. If they said 'invoices take too long', measure time per invoice, not 'AI adoption'.\n2. **Define each metric precisely**: formula, data source, owner, time window, what is included. 'Handling time' means start-to-finish, including rework? Written in a **metric definition** the customer signs.\n3. **Capture the baseline before go-live**, over a representative period (full business cycle, not the quietest fortnight). If no data exists, measure by sampling or time study; an approximate baseline you can defend beats none.\n4. **Choose the comparison**: same team before vs after (simple, weak), pilot team vs similar control team over the same weeks (stronger), or staged rollout where late teams act as control.\n5. **Measure after, long enough** to get past novelty effects and learning curves, commonly several weeks to a quarter depending on volume.\n6. **Report with caveats**: sample size, what else changed, ranges rather than false precision, and costs (build, run, model usage) next to benefits.\n\n**Leading and lagging indicators.** Revenue or churn take quarters to move. Track **leading indicators** that predict them and move quickly (resolution time, first-contact resolution, adoption rate), and agree up front which lagging number you will not be held to inside the engagement.\n\n**Guardrail metrics** protect against gaming and side effects. If you cut handling time, also watch error rate, escalations and customer satisfaction. A faster process that doubles rework is a net loss and the customer will find out.\n\n**What actually goes wrong in production** when measuring outcomes:\n1. **No baseline.** After launch everyone says 'it feels faster' and finance asks for proof. Do: capture it during discovery or the PoC, even by sampling 50 cases by hand.\n2. **Confounding change.** Volume dropped in summer, so handling time looks better with or without your tool. Do: use a control group or compare same-period-last-year, and say what you could not control for.\n3. **Vanity metrics.** 'Queries answered by the bot' rises while resolution rate and customer satisfaction fall. Do: pair every activity metric with an outcome and a guardrail.\n4. **Metric gaming and adoption gaps.** Staff skip the tool for hard cases, so the measured improvement only covers easy ones. Do: segment by case difficulty and measure usage as a metric itself.\n5. **Savings that are never realised.** 'Saved 1.5 FTE' but nobody's job or budget changed. Do: agree with the sponsor what the freed capacity will be used for, and measure that instead of hypothetical hours.\n6. **Ignoring costs.** Reporting benefits without model, cloud and support costs overstates ROI. Do: show net value with ranges.\n\n**Reporting.** One page, one table: metric, definition, baseline, current, change, confidence, caveats. Lead with the number the sponsor cares about, say plainly if the result is flat or negative, and propose the next action. Honest reports that include misses are what make later good results believed.",
    "analogy": "Weighing yourself before and after a diet only proves the diet worked if you also account for the holiday and the water you drank. A baseline plus a friend who ate the same food without the diet is a fair test.",
    "examples": [
      {
        "title": "Before and after with a baseline, guardrail and sample-size check",
        "code": "const baseline = [6.2, 5.8, 6.5, 6.1, 6.4, 5.9, 6.3, 6.0];\nconst current = [2.1, 2.4, 2.0, 2.6, 2.2, 2.3, 2.5, 2.1];\nconst errorRate = { before: 0.08, after: 0.03 };\n\nfunction median(values) {\n  const sorted = [...values].sort((a, b) => a - b);\n  const middle = Math.floor(sorted.length / 2);\n  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;\n}\n\nfunction report(name, before, after, minSamples) {\n  if (before.length < minSamples || after.length < minSamples) {\n    return name + \": NOT ENOUGH DATA (need \" + minSamples + \" per period)\";\n  }\n  const b = median(before);\n  if (b === 0) return name + \": baseline is zero, cannot compute change\";\n  const a = median(after);\n  const change = ((a - b) / b) * 100;\n  return name + \": \" + b + \" -> \" + a + \" (\" + change.toFixed(0) + \"%) median, n=\" + before.length + \"/\" + after.length;\n}\n\nconsole.log(report(\"minutes per order\", baseline, current, 8));\nconsole.log(report(\"minutes per order (week 1 only)\", baseline.slice(0, 2), current.slice(0, 2), 8));\nconst guardrailOk = errorRate.after <= errorRate.before;\nconsole.log(\"guardrail error rate:\", errorRate.before, \"->\", errorRate.after, guardrailOk ? \"OK\" : \"REGRESSION\");",
        "explanation": "The report refuses to produce a number from too little data, protects against a zero baseline, uses the median (less sensitive to outliers than the mean), and shows a guardrail metric next to the headline. Runs with Node.",
        "walkthrough": [
          {
            "code": "const baseline = [6.2, 5.8, ...]; const current = [2.1, 2.4, ...];",
            "explanation": "Minutes per order, sampled across a representative period before and after go-live."
          },
          {
            "code": "function median(values) { ... }",
            "explanation": "Median is the middle value, so a single 40-minute outlier does not ruin the comparison."
          },
          {
            "code": "if (before.length < minSamples || after.length < minSamples) { return ... NOT ENOUGH DATA ... }",
            "explanation": "Failure handling: with too few samples, saying nothing is better than a confident wrong number."
          },
          {
            "code": "const change = ((a - b) / b) * 100;",
            "explanation": "Percentage change relative to the baseline, after checking the baseline is not zero."
          },
          {
            "code": "const guardrailOk = errorRate.after <= errorRate.before;",
            "explanation": "A guardrail: speed gains do not count if errors went up."
          }
        ]
      },
      {
        "title": "Naive before/after versus a control group (Python)",
        "language": "python",
        "code": "from statistics import mean\n\npilot_before = [6.2, 6.0, 6.4, 6.1]\npilot_after = [3.1, 3.0, 3.3, 3.2]\ncontrol_before = [6.0, 6.1, 5.9, 6.2]\ncontrol_after = [5.0, 5.1, 4.9, 5.2]\n\ndef change(before, after):\n    return mean(after) - mean(before)\n\npilot_change = change(pilot_before, pilot_after)\ncontrol_change = change(control_before, control_after)\nattributable = pilot_change - control_change\n\nprint(\"naive pilot change   : %.2f min\" % pilot_change)\nprint(\"control team change  : %.2f min (no tool, other factors)\" % control_change)\nprint(\"attributable to tool : %.2f min\" % attributable)\nshare = attributable / pilot_change\nprint(\"share of the improvement the tool explains: %.0f%%\" % (share * 100))\n\nif len(pilot_after) < 4 or len(control_after) < 4:\n    print(\"WARNING: too few weeks to trust this\")",
        "explanation": "Failure-case example: both teams got faster (seasonal volume drop, a new template), so the naive result overstates the tool. Subtracting the control team's change, a simple difference-in-differences, gives the part attributable to the solution. Run with python3: the naive change is about -3.0, control about -1.0, attributable about -2.0."
      },
      {
        "title": "Success-metrics table definition (YAML template, not executable)",
        "language": "yaml",
        "code": "engagement: Invoice automation, Finance Operations\nsponsor: Finance Director\nmeasurement_window: 8 weeks after go-live, baseline from the 8 weeks before\ncomparison: pilot team vs Team B, same weeks\nmetrics:\n  - name: handling_time_minutes\n    layer: outcome\n    definition: minutes from invoice received to posted, including rework\n    source: ERP timestamps\n    owner: Finance Operations analyst\n    baseline: 6.1\n    target: 3.0\n    guardrail: false\n  - name: error_rate\n    layer: guardrail\n    definition: invoices corrected after posting divided by invoices posted\n    source: ERP audit log\n    baseline: 0.08\n    must_not_exceed: 0.08\n  - name: tool_usage_rate\n    layer: adoption\n    definition: invoices processed through the tool divided by all invoices\n    target: 0.8\n  - name: run_cost_per_invoice\n    layer: cost\n    definition: model, cloud and review cost divided by invoices processed\n    target_max_eur: 0.15\nreporting:\n  cadence: weekly dashboard, final readout at week 8\n  caveats_section: required",
        "explanation": "A template to agree with the customer before launch so everybody uses the same definitions, owners and baselines. It is configuration-style text, so it is not run. Numbers are illustrative."
      }
    ],
    "howItWorks": "Measurement is a small pipeline that begins in discovery and ends in a readout:\n\n1. **Pick**: from the pain points, choose 1 to 3 outcome metrics, plus guardrails, adoption and cost metrics.\n2. **Define**: write formula, source, owner and window; get the customer to sign the definition.\n3. **Baseline**: capture before go-live over a representative period; sample by hand if no data exists.\n4. **Instrument**: log what you need (timestamps, outcomes, whether the tool was used) from day one; retrofitting is painful.\n5. **Compare**: before vs after at minimum, pilot vs control or staged rollout when possible; segment by case type.\n6. **Report**: table with change, confidence and caveats; show net value after costs; recommend next steps.\n\nStart the loop early: the discovery conversation about pain points is the first measurement design meeting, and the PoC criteria are the first outcome metrics you will check.",
    "diagram": "  Pain point  -->  Metric definition  -->  Baseline (before go-live)\n  (discovery)      formula/source/owner     representative period\n                                                  |\n                                                  v\n  Go-live  -->  Instrument + collect  -->  Compare\n                timestamps, usage          before vs after\n                                           pilot vs control\n                                                  |\n                                                  v\n                          +---------------------------------------+\n                          | metric | base | now | change | caveat |\n                          +---------------------------------------+\n                                                  |\n                                                  v\n                            Readout: value net of cost, next step",
    "whyItExists": "Customers fund projects to move a business number, and sponsors have to defend that spend to their own management. Without measured outcomes, renewals, expansions and your own credibility depend on anecdote. Measurement also steers the work: it tells you whether to keep improving the model, fix adoption or stop. Alternatives such as testimonials or technical dashboards are easy to produce but do not answer the sponsor's question of whether the money was well spent.",
    "whenToUse": "Plan outcome measurement at discovery for any engagement that has a business case, and revisit it at PoC, pilot, go-live and quarterly review. Use it when justifying expansion, negotiating renewal, deciding between competing improvements, or when a sponsor asks 'is this working?'. The heavier methods (control groups, staged rollouts) are worth it when the claimed impact is large or the result will be scrutinised.",
    "whenNotToUse": "Do not build an elaborate measurement programme for a small internal tool or a short PoC where one technical criterion decides the question. Avoid precise-looking ROI numbers when the data is thin; report ranges and say what is unknown. Do not measure what nobody will act on, and do not let measurement design delay shipping when the baseline can be captured by a quick manual sample.",
    "commonMistakes": [
      "Starting to measure after go-live, so there is no baseline and every claim is arguable.",
      "Reporting technical metrics (accuracy, uptime, tokens) as if they were business outcomes.",
      "Comparing only before and after, ignoring season, volume or staffing changes that moved the number anyway.",
      "Leaving out guardrail metrics, so faster processing quietly increases errors and rework.",
      "Claiming savings in hours or FTEs that never change anyone's budget or workload.",
      "Showing benefits without build, run and model costs, which overstates ROI and destroys trust once finance recomputes it.",
      "Using a single average that hides segments, such as easy cases doing great and hard cases not using the tool at all."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify these into input, quality, outcome or impact: tickets processed per day, first-contact resolution rate, model F1 score, annual support cost saved, minutes per ticket. Then name one guardrail for each outcome metric."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a function that takes before and after samples, rejects too-small samples, and returns median, percentage change and a bootstrap-style range from random resampling with a fixed seed. Print a one-line report per metric."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: for a pretend customer with a support-triage tool, write the metrics YAML (outcome, guardrail, adoption, cost), generate synthetic before/after data for a pilot and a control team, and produce the one-page readout table including caveats."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break the measurement on purpose: add a seasonal drop that affects both teams, let only easy cases use the tool, and omit the baseline for one metric. Show how the naive result misleads in each case and which control (comparison group, segmentation, sampled baseline) fixes it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page measurement standard for your team. It must contain how to choose metrics from pain points, the metric definition template, rules for baselines and comparison groups, the minimum sample and window, how costs are included, and the readout format with required caveats."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between a technical metric and a business outcome?",
        "answer": "A technical metric describes the system (accuracy, latency, uptime), while an outcome is a change in something the business already measures, such as handling time, cost per case or error rate. Technical metrics diagnose why an outcome moved, but customers pay for outcomes. A highly accurate system with low adoption has no business effect."
      },
      {
        "question": "A customer asks how you will prove the project worked. What do you propose?",
        "answer": "I would pick one or two outcome metrics tied to the pain point they gave us, define each precisely, and capture a baseline before go-live. After launch I would compare against it, preferably with a control team or staged rollout, add a guardrail for quality, and report net of costs with caveats. I agree this plan in writing at the start."
      },
      {
        "question": "There is no baseline data and the system is about to go live. What now?",
        "answer": "Create one quickly: time a sample of cases by hand, or pull whatever timestamps exist from existing tools, and say how it was gathered. An approximate baseline I can defend is much better than none. I would also note the uncertainty in the final report instead of presenting false precision."
      },
      {
        "question": "Handling time dropped 40% after launch. The sponsor wants to announce it. What do you check first?",
        "answer": "Whether anything else changed: volume, staffing, seasonality, process changes. I would compare with a control group or the same period last year, check adoption and whether only easy cases use the tool, and look at the guardrail metrics. I might still announce it, but with a defensible range and caveats."
      },
      {
        "question": "How do you stop metrics from being gamed or misleading?",
        "answer": "I pair every target with a guardrail, define metrics precisely with sources the customer owns, segment by case type, and track adoption as a metric. I prefer outcomes measured from existing systems of record, such as ERP timestamps, over numbers collected by the tool itself."
      },
      {
        "question": "How do you convert time saved into money without overclaiming?",
        "answer": "I only count savings that someone can realise: a reduced contractor spend, avoided hires, or capacity redeployed to a named task. Hours saved that are absorbed into the day are real but harder to bank, so I report them as capacity and label the assumption. I always show costs next to benefits and give a range."
      },
      {
        "question": "The results are flat or slightly negative. How do you report them?",
        "answer": "Honestly and early: state the numbers, the likely causes (adoption, data quality, scope), and the options, which may include a targeted fix, narrower scope, or stopping. Hiding a flat result damages trust, while a clear diagnosis often leads to a useful change of direction."
      },
      {
        "question": "How long should you measure before drawing conclusions?",
        "answer": "Long enough to cover a representative business cycle and get past novelty and learning effects, which commonly means several weeks to a quarter depending on volume. The sample must be large enough that normal week-to-week variation is smaller than the change you claim. I state the window and sample sizes in the readout."
      }
    ],
    "relatedTopics": [
      "identifying-business-pain-points",
      "customer-feedback",
      "stakeholder-communication",
      "customer-discovery"
    ],
    "keywords": [
      "business outcomes",
      "baseline",
      "KPI",
      "guardrail metric",
      "control group",
      "ROI",
      "attribution",
      "success metrics"
    ]
  }
];
