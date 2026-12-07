import type { Topic } from "../../types/content";

export const phase15Topics: Topic[] = [
  {
    "id": "understanding-customer-businesses",
    "title": "Understanding customer businesses",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): learn how the customer makes money and what they care about before touching their systems.",
    "explanation": "Before you design anything, learn how the customer's business works. Who are their customers? How do they earn money? Where do they lose money or time?\n\n- **Revenue model**: how money comes in (subscriptions, per order, fees).\n- **Cost drivers**: what is expensive (people, hours, errors, delays).\n- **Key metrics**: the numbers leadership watches, such as orders per day or time to resolve a ticket.\n- **Vocabulary**: the words staff use. Learn them and use them back.",
    "analogy": "Like a doctor who asks about your life before prescribing medicine.",
    "examples": [],
    "howItWorks": "Read their website, annual report and public docs. Then ask a few people at different levels to describe a normal day. Write a one-page summary: what they sell, to whom, what hurts, and which metric would show improvement.",
    "whyItExists": "Technical work only matters if it moves something the business cares about. Knowing the business helps you pick the right problem.",
    "whenToUse": "At the start of every engagement, and again whenever a new team or department joins.",
    "whenNotToUse": "Do not spend weeks researching before talking to anyone. Learn enough to ask good questions, then ask.",
    "commonMistakes": [
      "Jumping straight to tools and code",
      "Talking only to the manager who bought the project, not the people who use the system",
      "Using your own jargon instead of the customer's words"
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Pick any company you know. Write 5 lines: what it sells, who pays, its main cost, and one metric it likely tracks."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write 8 questions you would ask a customer's operations lead in a first meeting to learn how their business makes money and where it loses it."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why learn the business before the technology?",
        "answer": "The best technical answer is useless if it does not move a metric the customer cares about. Business context tells you what to build and what to skip."
      },
      {
        "question": "How do you learn a business quickly?",
        "answer": "Read public material, then interview people at several levels about a normal day and their biggest headaches. Summarise it back to them to check you got it right."
      }
    ],
    "relatedTopics": [
      "customer-discovery",
      "identifying-business-pain-points"
    ],
    "keywords": [
      "business context",
      "metrics",
      "stakeholders"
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
    "description": "Phase 15 (Customer discovery): find the problems that cost the customer time, money or trust.",
    "explanation": "A **pain point** is a recurring problem that costs the customer something. Good projects fix pain points, not nice-to-haves.\n\n- Look for **manual work** (copying data between tools).\n- Look for **delays** (waiting days for an approval).\n- Look for **errors** (wrong data, rework).\n- Look for **workarounds** (spreadsheets that hold the real process).\n\nTry to attach a number: hours per week, cost per error, or customers lost.",
    "analogy": "Like finding the leak in a roof: you follow the stain on the ceiling back to the cause.",
    "examples": [],
    "howItWorks": "Collect complaints from interviews. Ask \"how often?\" and \"what does it cost?\". Rank pain points by size of impact and by how often they occur. Pick the top one or two as the project focus.",
    "whyItExists": "Customers have many wishes. Ranking pain by cost keeps the project aimed at the thing that matters.",
    "whenToUse": "Early in discovery, and when deciding what to build first.",
    "whenNotToUse": "Do not invent pain to justify a solution you already like.",
    "commonMistakes": [
      "Treating every complaint as equally important",
      "Not asking for numbers",
      "Accepting a solution (\"we need a chatbot\") as the pain point"
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "A team copies orders from email into a spreadsheet, 30 per day, 3 minutes each. Compute the weekly hours lost (5 days)."
      },
      {
        "difficulty": "Medium",
        "prompt": "List 5 pain points for a small clinic's appointment process and rank them by frequency times cost."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How do you tell a real pain point from a wish?",
        "answer": "A real pain point happens often, costs measurable time or money, and people already use workarounds for it."
      },
      {
        "question": "Why quantify pain?",
        "answer": "Numbers let you rank problems and later prove the solution helped."
      }
    ],
    "relatedTopics": [
      "understanding-customer-businesses",
      "measuring-business-outcomes"
    ],
    "keywords": [
      "pain points",
      "impact",
      "prioritization"
    ]
  },
  {
    "id": "process-mapping",
    "title": "Process mapping",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): draw the steps of how work really happens today.",
    "explanation": "A **process map** shows each step, who does it, which system is used and where handoffs happen. Map what really happens, not what the manual says.\n\n- Steps are written as short actions (\"Review invoice\").\n- Each step has an owner and a tool.\n- Mark **decision points** (approve or reject) and **waiting times**.\n- Note exceptions: what happens when something is unusual?",
    "analogy": "Like tracing the path a parcel takes from shop to door, including every depot.",
    "examples": [
      {
        "title": "A process as data",
        "language": "typescript",
        "code": "const invoiceProcess = [\n  { step: \"Receive invoice\", owner: \"Mailroom\", tool: \"Email\" },\n  { step: \"Enter into ERP\", owner: \"Finance clerk\", tool: \"ERP\" },\n  { step: \"Approve\", owner: \"Manager\", tool: \"Email\", waitsDays: 3 },\n  { step: \"Pay\", owner: \"Finance\", tool: \"Bank portal\" },\n];",
        "explanation": "Writing steps as simple records makes bottlenecks (the 3-day wait) easy to see."
      }
    ],
    "howItWorks": "Sit with the people who do the work and ask them to walk you through a real example. Draw it on a whiteboard or in a simple list. Show it back and fix mistakes. Then mark where time is lost or errors appear.",
    "whyItExists": "You cannot automate or improve a process you do not understand. Maps also reveal steps people forgot to mention.",
    "whenToUse": "Before automating a workflow, integrating systems, or adding AI to a task.",
    "whenNotToUse": "Do not map every process in the company. Map only the one in scope.",
    "commonMistakes": [
      "Mapping the ideal process instead of the real one",
      "Ignoring exceptions and manual workarounds",
      "Mapping alone without the people who do the work"
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Map your own morning routine as 6 steps with an owner (you) and a tool for each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Using the invoice example, add an exception path for \"invoice rejected\" and find the step with the longest wait."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why map the current process before designing a solution?",
        "answer": "It shows where time and errors really are, and it stops you from automating a step that should not exist."
      },
      {
        "question": "What is the first thing you look for in a process map?",
        "answer": "Handoffs and waiting times, because that is usually where delays and mistakes happen."
      }
    ],
    "relatedTopics": [
      "identifying-business-pain-points",
      "existing-system-analysis"
    ],
    "keywords": [
      "process map",
      "workflow",
      "bottleneck"
    ]
  },
  {
    "id": "existing-system-analysis",
    "title": "Existing-system analysis",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): understand what is already running before you add to it.",
    "explanation": "Almost every customer has systems already. You need to know what they do, how they connect and how well they work.\n\n- **Inventory**: list systems, owners, versions and hosting.\n- **Interfaces**: APIs, files, databases, manual exports.\n- **Data**: key records, formats and quality.\n- **Health**: known bugs, outages, unsupported software.\n- **Documentation**: what exists and how current it is.",
    "analogy": "Like checking the wiring of an old house before adding a new room.",
    "examples": [
      {
        "title": "System inventory entry",
        "language": "typescript",
        "code": "const crm = {\n  name: \"Legacy CRM\",\n  owner: \"Sales ops\",\n  hosting: \"On-prem\",\n  interfaces: [\"CSV export nightly\"],\n  risks: [\"No API\", \"Vendor support ended\"],\n};",
        "explanation": "A short entry per system makes integration risks visible."
      }
    ],
    "howItWorks": "Ask for architecture diagrams, then check them against reality by looking at real logs, configs or sample data. Try calling an API in a test environment. Record surprises as risks.",
    "whyItExists": "New solutions fail most often at the edges where they touch old systems. Analysis finds those edges early.",
    "whenToUse": "Before proposing an integration or migration.",
    "whenNotToUse": "Do not try to rewrite or fully document systems outside the project scope.",
    "commonMistakes": [
      "Trusting out-of-date diagrams",
      "Ignoring manual steps that glue systems together",
      "Not asking who can actually grant access"
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Write an inventory entry for a tool you use daily (spreadsheet, email, ticket system) in the shape above."
      },
      {
        "difficulty": "Medium",
        "prompt": "Given a system that only exports CSV nightly, list 3 integration options and one risk for each."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What do you check in an existing system?",
        "answer": "What it does, who owns it, how to reach its data (API, files, database), its health, and what documentation exists."
      },
      {
        "question": "Why not trust the architecture diagram?",
        "answer": "Diagrams drift out of date. Verify against logs, configs and real data."
      }
    ],
    "relatedTopics": [
      "process-mapping",
      "solution-feasibility"
    ],
    "keywords": [
      "legacy systems",
      "inventory",
      "integration"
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
    "description": "Phase 15 (Customer discovery): describe what the system does.",
    "explanation": "**Functional requirements** state behaviours: what the system does for a user or another system. They are usually written as \"The system shall...\" or as user stories.\n\n- \"A manager can approve an expense.\"\n- \"The system sends a confirmation email after checkout.\"\n- \"The API returns orders for a given customer ID.\"\n\nEach one should have **acceptance criteria**: a simple check that proves it works.",
    "analogy": "Like the list of buttons on a remote control: each one does a specific thing.",
    "examples": [
      {
        "title": "A requirement with acceptance criteria",
        "language": "typescript",
        "code": "const requirement = {\n  id: \"FR-12\",\n  text: \"A manager can approve an expense.\",\n  acceptance: [\n    \"Approve button is visible to managers only\",\n    \"Approved expense moves to status 'approved'\",\n    \"Employee gets an email\",\n  ],\n};",
        "explanation": "Acceptance criteria turn a sentence into something you can test."
      }
    ],
    "howItWorks": "Start from the user's goal, list the actions needed, add the rules and edge cases, then write the checks. Review with the person who will use it.",
    "whyItExists": "Developers and customers need the same picture of what will be built, and testers need something to check against.",
    "whenToUse": "For every feature the customer expects.",
    "whenNotToUse": "Do not write functional requirements for things that are really quality targets, such as speed. Those are non-functional.",
    "commonMistakes": [
      "No acceptance criteria",
      "Forgetting edge cases such as empty or invalid input",
      "Describing the screen design instead of the behaviour"
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Write 3 functional requirements for a password reset feature."
      },
      {
        "difficulty": "Medium",
        "prompt": "Add acceptance criteria and two edge cases to each of those requirements."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is a functional requirement?",
        "answer": "A statement of something the system must do, such as approve an expense or send an email."
      },
      {
        "question": "What are acceptance criteria?",
        "answer": "Concrete checks that show a requirement is met."
      }
    ],
    "relatedTopics": [
      "non-functional-requirements",
      "requirement-gathering"
    ],
    "keywords": [
      "functional requirements",
      "user stories",
      "acceptance criteria"
    ]
  },
  {
    "id": "non-functional-requirements",
    "title": "Non-functional requirements",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): describe how well the system must work.",
    "explanation": "**Non-functional requirements** (NFRs) describe quality: how fast, how safe, how available. Customers rarely mention them, but they decide whether a system is acceptable.\n\n- **Performance**: response time, throughput.\n- **Availability**: uptime target and recovery time.\n- **Security and privacy**: who can see data, encryption, compliance rules.\n- **Scalability**: growth the system must handle.\n- **Operability**: logging, monitoring, easy deployment.",
    "analogy": "Like a car: it has to drive (functional), but also be safe, efficient and comfortable (non-functional).",
    "examples": [
      {
        "title": "Measurable NFRs",
        "language": "typescript",
        "code": "const nfrs = [\n  { area: \"performance\", target: \"95% of requests under 500 ms\" },\n  { area: \"availability\", target: \"99.9% monthly uptime\" },\n  { area: \"security\", target: \"All data encrypted at rest and in transit\" },\n];",
        "explanation": "A number makes a quality requirement testable."
      }
    ],
    "howItWorks": "Ask \"what would make this unacceptable?\" Turn each answer into a measurable target. Check the target is realistic with the customer's budget and infrastructure.",
    "whyItExists": "Systems that work but are slow, insecure or fragile still fail the customer.",
    "whenToUse": "In requirements, architecture design and before production handover.",
    "whenNotToUse": "Do not over-promise. A 99.99% target costs far more than 99.9%. Set targets the business really needs.",
    "commonMistakes": [
      "Leaving them out because nobody mentioned them",
      "Using vague words like \"fast\" or \"secure\"",
      "Promising targets without checking cost"
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Turn \"the page should load quickly\" into a measurable requirement."
      },
      {
        "difficulty": "Medium",
        "prompt": "For an internal HR tool, write one measurable NFR for each of performance, availability, security and operability."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Functional versus non-functional?",
        "answer": "Functional is what the system does. Non-functional is how well it does it, such as speed, uptime and security."
      },
      {
        "question": "Why make NFRs measurable?",
        "answer": "A number can be tested and agreed on. Words like fast cannot."
      }
    ],
    "relatedTopics": [
      "functional-requirements",
      "identifying-constraints"
    ],
    "keywords": [
      "NFR",
      "performance",
      "availability",
      "security"
    ]
  },
  {
    "id": "scope-definition",
    "title": "Scope definition",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): agree what is included in the project and what is not.",
    "explanation": "**Scope** is the boundary of the work. A clear scope states what you will deliver, what you will not, and what you assume.\n\n- **In scope**: features, integrations and environments you will deliver.\n- **Out of scope**: things people might expect but are not included.\n- **Assumptions**: facts you rely on (\"customer provides API access by week 2\").\n- **Deliverables and dates**.",
    "analogy": "Like drawing a fence around the garden you will plant, so nobody expects the whole field.",
    "examples": [
      {
        "title": "A scope summary",
        "language": "typescript",
        "code": "const scope = {\n  inScope: [\"Sync orders to ERP\", \"Daily error report\"],\n  outOfScope: [\"Mobile app\", \"Historical data migration\"],\n  assumptions: [\"Customer provides sandbox API access by week 2\"],\n};",
        "explanation": "Writing out-of-scope items is as important as in-scope ones."
      }
    ],
    "howItWorks": "Draft from the requirements, mark out-of-scope items explicitly, list assumptions, then review and sign with the customer. When scope changes, update the document.",
    "whyItExists": "Unclear scope causes scope creep: small additions that quietly grow the project until it misses deadlines.",
    "whenToUse": "Before estimating, and before any contract or plan is agreed.",
    "whenNotToUse": "Do not freeze scope for exploratory work. Agree a small first phase instead and re-scope after learning.",
    "commonMistakes": [
      "Not listing what is out of scope",
      "Hidden assumptions that turn out false",
      "Agreeing to \"small extras\" verbally"
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Write in-scope and out-of-scope lists for a \"send order status email\" project."
      },
      {
        "difficulty": "Medium",
        "prompt": "Add 3 assumptions and, for each, what happens if it is false."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why list out-of-scope items?",
        "answer": "Because people assume things are included. Naming them avoids surprises and disputes."
      },
      {
        "question": "What is scope creep?",
        "answer": "Gradual, unplanned additions that grow the work without adjusting time or budget."
      }
    ],
    "relatedTopics": [
      "requirement-gathering",
      "requirement-changes"
    ],
    "keywords": [
      "scope",
      "scope creep",
      "assumptions"
    ]
  },
  {
    "id": "identifying-constraints",
    "title": "Identifying constraints",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): find the limits you must work within.",
    "explanation": "A **constraint** is a fixed limit the solution must respect. Finding them early shapes better designs.\n\n- **Technical**: old systems, no API, network rules.\n- **Security and legal**: data residency, compliance, approvals.\n- **Budget and time**: fixed deadline or spending cap.\n- **People**: team skills, who can support it later.\n- **Organisational**: change freezes, procurement rules, vendor lock-ins.",
    "analogy": "Like planning a trip when you already know the budget, the dates and that you cannot fly.",
    "examples": [],
    "howItWorks": "Ask directly: \"What can we not change? What must we use? What is the deadline? What needs approval?\" Write constraints down and tell the team, so designs start inside the limits.",
    "whyItExists": "Constraints rule out options. Discovering them late means redesign.",
    "whenToUse": "During discovery and before proposing architecture.",
    "whenNotToUse": "Do not treat preferences as constraints. Ask whether something is truly fixed or only habit.",
    "commonMistakes": [
      "Assuming a constraint is fixed without asking",
      "Learning about security approvals in the last week",
      "Forgetting the team that must support it afterwards"
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List 5 constraints for a project where patient data cannot leave the country."
      },
      {
        "difficulty": "Medium",
        "prompt": "For each of those, name one design choice it rules out and one it encourages."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why identify constraints early?",
        "answer": "They narrow the design options. Finding them late forces expensive rework."
      },
      {
        "question": "How do you separate a constraint from a preference?",
        "answer": "Ask what happens if it changes. If nothing serious does, it is a preference."
      }
    ],
    "relatedTopics": [
      "solution-feasibility",
      "architecture-proposals"
    ],
    "keywords": [
      "constraints",
      "compliance",
      "limits"
    ]
  },
  {
    "id": "solution-feasibility",
    "title": "Solution feasibility",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): check whether an idea can work before committing to it.",
    "explanation": "A **feasibility check** answers: can we build this, with the time, data, skills and systems we have? It is a quick check, not a full build.\n\n- **Technical**: is there an API, is the data good enough, can the tech do it?\n- **Operational**: can the customer run and support it?\n- **Cost and time**: does it fit the budget?\n- **Risk**: what is the biggest unknown?",
    "analogy": "Like testing whether the sofa fits through the door before buying it.",
    "examples": [],
    "howItWorks": "List the biggest unknowns. For each, do the smallest test that gives an answer: call the API once, run the model on 20 real samples, check the data export. Report as feasible, feasible with changes, or not feasible, with evidence.",
    "whyItExists": "A cheap early check can save weeks building something impossible.",
    "whenToUse": "Before committing to a design or giving an estimate on anything uncertain.",
    "whenNotToUse": "Do not run a long study for well-known work. Just build it.",
    "commonMistakes": [
      "Assuming something works because a demo or vendor said so",
      "Testing on clean sample data instead of real data",
      "Hiding a negative answer to please the customer"
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List 3 unknowns for \"summarise support tickets with an LLM\" and a quick test for each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a one-page feasibility note with a verdict, evidence and risks for any integration idea."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does a feasibility check do?",
        "answer": "It tests the riskiest assumptions cheaply so you know whether the idea can work before you invest."
      },
      {
        "question": "What do you do if it is not feasible?",
        "answer": "Say so clearly with evidence, and propose an alternative or a reduced scope."
      }
    ],
    "relatedTopics": [
      "identifying-constraints",
      "proof-of-concept-development"
    ],
    "keywords": [
      "feasibility",
      "risk",
      "spike"
    ]
  },
  {
    "id": "architecture-proposals",
    "title": "Architecture proposals",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): explain your proposed design in a way the customer can approve.",
    "explanation": "An **architecture proposal** is a short document showing how the solution will be built: the parts, how data flows, and why you chose it.\n\n- **Context**: the problem and key requirements.\n- **Diagram**: boxes and arrows, kept simple.\n- **Components**: what each part does.\n- **Decisions**: key choices and why.\n- **Risks and next steps**.",
    "analogy": "Like a building blueprint shown to the owner before construction starts.",
    "examples": [
      {
        "title": "Proposal outline",
        "language": "typescript",
        "code": "const proposal = {\n  problem: \"Orders are keyed twice into two systems\",\n  approach: \"Webhook from shop, queue, worker writes to ERP\",\n  decisions: [\"Queue so ERP downtime does not lose orders\"],\n  risks: [\"ERP rate limits\"],\n  nextSteps: [\"Build a proof of concept\"],\n};",
        "explanation": "Even a tiny outline forces you to state the problem, the approach and the risks."
      }
    ],
    "howItWorks": "Draft one main option, and often one alternative. Review with the technical owner first, then with the buyer using simpler language. Revise and record the final decision.",
    "whyItExists": "Customers must understand and agree to the design, and your team needs one shared plan.",
    "whenToUse": "Before building anything beyond a prototype.",
    "whenNotToUse": "Do not write a long document for a small change. A short message can do.",
    "commonMistakes": [
      "Too much detail for a non-technical audience",
      "No explanation of why choices were made",
      "Only one option, so the customer cannot compare"
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw boxes and arrows for sending Slack alerts when a payment fails."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a one-page proposal for that design, including a decision, a risk and next steps."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What goes in an architecture proposal?",
        "answer": "The problem, a simple diagram, the components, key decisions with reasons, and risks."
      },
      {
        "question": "How do you present to different audiences?",
        "answer": "Keep the technical detail for engineers and show the buyer the outcome, cost and risk in plain words."
      }
    ],
    "relatedTopics": [
      "technical-trade-off-analysis",
      "stakeholder-communication"
    ],
    "keywords": [
      "architecture",
      "design doc",
      "diagram"
    ]
  },
  {
    "id": "technical-trade-off-analysis",
    "title": "Technical trade-off analysis",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): compare options fairly and explain the choice.",
    "explanation": "Every design choice gives something up. **Trade-off analysis** compares options against what matters to this customer and records the decision.\n\n- List 2-3 realistic options.\n- Pick criteria: cost, time, risk, maintainability, performance.\n- Score or describe each option.\n- Choose, and write down why and what you gave up.",
    "analogy": "Like choosing between a cheap used car and an expensive new one: each costs you something different.",
    "examples": [
      {
        "title": "Weighted comparison",
        "language": "javascript",
        "code": "const weights = { cost: 3, speed: 2, risk: 3 };\nconst options = {\n  buy: { cost: 2, speed: 5, risk: 4 },\n  build: { cost: 4, speed: 2, risk: 3 },\n};\nfor (const [name, scores] of Object.entries(options)) {\n  const total = Object.keys(weights).reduce((sum, key) => sum + weights[key] * scores[key], 0);\n  console.log(name, total);\n}",
        "explanation": "A weighted score gives a starting point for discussion, not a final answer."
      }
    ],
    "howItWorks": "Agree on criteria with the customer first. Score each option honestly. Look at the result and apply judgement. Record the decision, the reasons and when to revisit it.",
    "whyItExists": "Without a recorded reason, decisions get reopened or forgotten. It also builds customer trust.",
    "whenToUse": "For any meaningful choice: build vs buy, which database, which integration method.",
    "whenNotToUse": "Do not analyse small, easily reversed choices. Just pick one.",
    "commonMistakes": [
      "Comparing one real option against a strawman",
      "Choosing criteria after picking a favourite",
      "Not writing down what was given up"
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Compare polling an API versus receiving webhooks on three criteria."
      },
      {
        "difficulty": "Medium",
        "prompt": "Run the script above with your own weights and scores for build vs buy of a reporting tool, and write the decision in 3 sentences."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How do you decide between two options?",
        "answer": "Agree on the criteria that matter to the customer, compare honestly, pick one, and record why and what was traded away."
      },
      {
        "question": "Why record the decision?",
        "answer": "So the team and customer remember the reasons and can revisit it if conditions change."
      }
    ],
    "relatedTopics": [
      "architecture-proposals",
      "estimation-and-prioritization"
    ],
    "keywords": [
      "trade-offs",
      "build vs buy",
      "decision record"
    ]
  },
  {
    "id": "estimation-and-prioritization",
    "title": "Estimation and prioritization",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): say how long work takes and decide what to do first.",
    "explanation": "**Estimation** gives a realistic range for time and effort. **Prioritization** decides the order.\n\n- Break work into small tasks and estimate each.\n- Give a **range** (3-5 days), not one number.\n- Add buffer for unknowns, reviews and customer wait times.\n- Order by **value** and **risk**: do high-value and high-risk items first.\n- Re-estimate as you learn.",
    "analogy": "Like planning a road trip: you estimate each leg and add time for traffic.",
    "examples": [],
    "howItWorks": "List tasks, estimate each as best, likely and worst case, then sum. State your assumptions. Sort by value to the customer and by risk. Share the plan, and update it when facts change.",
    "whyItExists": "Customers plan around your dates. Honest ranges build trust, and ordering by value gets benefits sooner.",
    "whenToUse": "At the start of the project, before commitments, and whenever scope changes.",
    "whenNotToUse": "Do not give precise estimates for vague work. Say what you need to learn first.",
    "commonMistakes": [
      "Giving one number with false certainty",
      "Forgetting integration, testing and customer review time",
      "Doing easy tasks first and leaving risky ones for the end"
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Estimate five tasks for a small integration as best, likely and worst days."
      },
      {
        "difficulty": "Medium",
        "prompt": "Rank those tasks by value and risk and explain the order you would build them."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why give a range?",
        "answer": "Software work has unknowns. A range shows the uncertainty honestly and avoids broken promises."
      },
      {
        "question": "Which work goes first?",
        "answer": "High-value and high-risk items, so you learn early and the customer sees benefit soon."
      }
    ],
    "relatedTopics": [
      "scope-definition",
      "proof-of-concept-development"
    ],
    "keywords": [
      "estimation",
      "prioritization",
      "planning"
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
    "description": "Phase 15 (Customer discovery): show what you built so the customer can judge it.",
    "explanation": "A **demo** shows working software to stakeholders. Good demos focus on the customer's problem, not on how clever the code is.\n\n- Start with the problem and the outcome.\n- Use realistic data and the customer's words.\n- Show one clear flow end to end.\n- Leave time for questions and capture feedback.\n- Rehearse, and have a backup (recording or screenshots).",
    "analogy": "Like a chef serving the dish, not explaining every knife cut.",
    "examples": [],
    "howItWorks": "Prepare a short script of 3-5 steps tied to a pain point. Test the environment before the call. During the demo, narrate what the user sees. Afterwards send notes and agreed next steps.",
    "whyItExists": "Demos build confidence and bring feedback early, while change is cheap.",
    "whenToUse": "At milestones, after the PoC, and before handover.",
    "whenNotToUse": "Do not demo unfinished or unstable work without saying so. Set expectations first.",
    "commonMistakes": [
      "Showing too many features",
      "Using fake data that hides real problems",
      "Not testing the environment beforehand"
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Write a 4-step demo script for a feature that sends an alert when stock is low."
      },
      {
        "difficulty": "Medium",
        "prompt": "Add a backup plan for three things that could fail live, and a list of questions you expect."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What makes a good demo?",
        "answer": "It starts from the customer's problem, shows one realistic flow, uses real-looking data and ends with clear feedback and next steps."
      },
      {
        "question": "What if the demo fails live?",
        "answer": "Stay calm, explain, switch to your backup recording and note a follow-up."
      }
    ],
    "relatedTopics": [
      "proof-of-concept-development",
      "customer-feedback"
    ],
    "keywords": [
      "demo",
      "presentation",
      "feedback"
    ]
  },
  {
    "id": "stakeholder-communication",
    "title": "Stakeholder communication",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): keep everyone informed in the language they need.",
    "explanation": "**Stakeholders** are people affected by or interested in the project: executives, users, IT, security. Each wants different information.\n\n- **Executives**: outcome, cost, risk, timeline.\n- **Users**: how it changes their day, training.\n- **IT and security**: architecture, access, compliance.\n\nGive regular short updates: done, next, blocked, and decisions needed.",
    "analogy": "Like a pilot telling passengers the weather, and the tower the technical details.",
    "examples": [
      {
        "title": "Weekly update format",
        "language": "typescript",
        "code": "const update = {\n  done: [\"Orders sync working in test\"],\n  next: [\"Add error alerts\"],\n  blocked: [\"Waiting for production API key\"],\n  decisionsNeeded: [\"Approve nightly vs real-time sync\"],\n};",
        "explanation": "A fixed format makes updates quick to write and read."
      }
    ],
    "howItWorks": "Map stakeholders by influence and interest. Send updates on a steady schedule. Raise bad news early with a proposed fix. Confirm important decisions in writing.",
    "whyItExists": "Surprises damage trust. Regular, honest communication keeps people aligned and speeds decisions.",
    "whenToUse": "Throughout the whole engagement.",
    "whenNotToUse": "Do not flood people with detail they do not need. Match depth to audience.",
    "commonMistakes": [
      "Hiding problems until they are big",
      "Using jargon with non-technical people",
      "Making decisions in calls with nothing in writing"
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Rewrite \"The ETL job fails due to a schema mismatch\" for an executive."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a weekly update using the format above, including one blocker and one decision request."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How do you tailor communication?",
        "answer": "Give executives outcome, risk and cost, users the effect on their work, and technical owners the details."
      },
      {
        "question": "How do you share bad news?",
        "answer": "Early, plainly, with the impact and a proposed way forward."
      }
    ],
    "relatedTopics": [
      "customer-feedback",
      "requirement-changes"
    ],
    "keywords": [
      "communication",
      "updates",
      "stakeholders"
    ]
  },
  {
    "id": "requirement-changes",
    "title": "Requirement changes",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): handle new or changed requests without losing control.",
    "explanation": "Requirements will change as the customer learns. The goal is not to stop change but to manage it.\n\n- Capture the request in writing.\n- Check impact on scope, time, cost and risk.\n- Present options: add it, swap it for something, or defer it.\n- Get a clear decision and update the plan.",
    "analogy": "Like changing a restaurant order after the cook has started: possible, but it costs time.",
    "examples": [],
    "howItWorks": "Keep a simple change log. For each request, write what changed, the effect and the decision. Update scope, estimates and documents so everyone sees the same version.",
    "whyItExists": "Uncontrolled change makes projects late and unclear. Controlled change keeps customers happy and plans honest.",
    "whenToUse": "Any time someone asks for something not in the agreed scope.",
    "whenNotToUse": "Do not run heavy formal approval for tiny fixes. Use a lightweight process scaled to size.",
    "commonMistakes": [
      "Saying yes to everything in the moment",
      "Not updating the plan after a change",
      "Not recording who approved it"
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Write a change-log entry for \"add CSV export\" with impact and decision."
      },
      {
        "difficulty": "Medium",
        "prompt": "Draft a short reply to a customer asking for a large new feature mid-project, offering three options."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How do you handle a mid-project change request?",
        "answer": "Write it down, assess impact on time, cost and risk, give options, and get a decision before updating the plan."
      },
      {
        "question": "Why keep a change log?",
        "answer": "It records what was agreed and why, avoiding later disagreement."
      }
    ],
    "relatedTopics": [
      "scope-definition",
      "stakeholder-communication"
    ],
    "keywords": [
      "change request",
      "scope creep",
      "change log"
    ]
  },
  {
    "id": "customer-feedback",
    "title": "Customer feedback",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): collect, sort and act on what customers tell you.",
    "explanation": "Feedback comes from demos, support messages and usage. It is useful only if you collect it, sort it and respond.\n\n- **Collect** in one place.\n- **Sort** into bugs, usability issues, new requests and misunderstandings.\n- **Prioritise** by impact and frequency.\n- **Close the loop**: tell the customer what you will do and when.",
    "analogy": "Like a restaurant asking diners how the meal was, and then changing the menu.",
    "examples": [
      {
        "title": "Group feedback by type",
        "language": "javascript",
        "code": "const feedback = [\n  { text: \"Export crashes\", type: \"bug\" },\n  { text: \"Need a filter by date\", type: \"request\" },\n  { text: \"Cannot find the export button\", type: \"usability\" },\n];\nconst counts = {};\nfor (const item of feedback) counts[item.type] = (counts[item.type] || 0) + 1;\nconsole.log(counts);",
        "explanation": "Counting by type shows where to focus."
      }
    ],
    "howItWorks": "Ask specific questions rather than \"any feedback?\". Look for patterns across people. Separate what they ask for from the problem behind it. Report back what changed.",
    "whyItExists": "Real use finds problems you could not predict. Acting on feedback builds trust.",
    "whenToUse": "After every demo, release and handover, and continuously in production.",
    "whenNotToUse": "Do not act on one loud opinion without checking if others share it.",
    "commonMistakes": [
      "Collecting feedback and never replying",
      "Building exactly what was asked without finding the underlying need",
      "Treating all feedback as equally urgent"
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Sort five sample comments into bug, request and usability."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a short reply to a customer that acknowledges feedback, states what you will fix and when, and what you will defer."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What do you do with feedback?",
        "answer": "Collect it in one place, group it, prioritise by impact and frequency, and tell the customer what was decided."
      },
      {
        "question": "Why look behind a request?",
        "answer": "The request is often a solution idea. The underlying problem may have a better fix."
      }
    ],
    "relatedTopics": [
      "technical-demonstrations",
      "requirement-changes"
    ],
    "keywords": [
      "feedback",
      "closing the loop",
      "triage"
    ]
  },
  {
    "id": "technical-documentation",
    "title": "Technical documentation",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): write the guides the customer team needs to run and change the system.",
    "explanation": "Good documentation lets someone else understand, run and fix what you built. Write for the person who will read it at 2am.\n\n- **Overview**: what it does and why.\n- **Architecture**: diagram and components.\n- **Runbook**: how to deploy, monitor and recover.\n- **Configuration**: settings, secrets locations (never the secrets).\n- **Known issues** and contacts.",
    "analogy": "Like a manual that comes with a new appliance.",
    "examples": [
      {
        "title": "Runbook outline",
        "language": "typescript",
        "code": "const runbook = {\n  service: \"order-sync\",\n  start: \"npm run start\",\n  healthCheck: \"GET /health returns 200\",\n  commonIssues: [\n    { symptom: \"No orders syncing\", fix: \"Check ERP API key expiry\" },\n  ],\n  contact: \"integrations-team@customer.example\",\n};",
        "explanation": "A runbook lists symptoms and fixes so on-call staff can act fast."
      }
    ],
    "howItWorks": "Write docs as you build, not at the end. Keep them short and with examples. Test them by asking someone new to follow them. Store them where the customer team already looks.",
    "whyItExists": "People forget details, staff change, and incidents need fast answers. Docs keep knowledge in the team, not in your head.",
    "whenToUse": "For every delivered system, especially before handover.",
    "whenNotToUse": "Do not document every line of code. Document what a reader needs to operate and change the system.",
    "commonMistakes": [
      "Writing docs only on the last day",
      "Out-of-date instructions",
      "Putting secrets in the document"
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Write a 5-line overview for a small script you wrote: what, why, how to run, inputs, outputs."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a runbook with two incidents (symptom and fix), then ask a friend to follow it."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What must handover documentation include?",
        "answer": "An overview, architecture, how to deploy and monitor it, configuration, a runbook for common issues, and contacts."
      },
      {
        "question": "How do you know docs are good?",
        "answer": "Someone new can follow them without asking you."
      }
    ],
    "relatedTopics": [
      "knowledge-transfer",
      "production-handover"
    ],
    "keywords": [
      "documentation",
      "runbook",
      "handover"
    ]
  },
  {
    "id": "knowledge-transfer",
    "title": "Knowledge transfer",
    "level": "beginner",
    "description": "Phase 15 (Customer discovery): teach the customer team to own the solution.",
    "explanation": "**Knowledge transfer** moves understanding from you to the customer team so they can run and extend the system without you.\n\n- **Walkthroughs** of architecture and code.\n- **Hands-on sessions** where they do the tasks (deploy, fix a failure).\n- **Recorded sessions** and written docs.\n- **Shadow then lead**: they watch you, then you watch them.",
    "analogy": "Like teaching someone to ride a bike, then running behind them before letting go.",
    "examples": [],
    "howItWorks": "Plan transfer early. List what they need to know by role. Run sessions, let them practise real tasks, and check understanding with a small test such as \"deploy a change without my help\".",
    "whyItExists": "If knowledge stays only with the FDE, the customer depends on you forever and the project is at risk when you leave.",
    "whenToUse": "Throughout the project, and intensively before handover.",
    "whenNotToUse": "Do not leave it to a single meeting at the end. Spread it out.",
    "commonMistakes": [
      "Lecturing without letting them practise",
      "Only one person on the customer side learns it",
      "Starting the week before leaving"
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List five things a customer admin must know to operate a service you built."
      },
      {
        "difficulty": "Medium",
        "prompt": "Plan a 3-session transfer: topics, who attends and a practical task for each."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How do you know knowledge transfer worked?",
        "answer": "The customer team completes real tasks (deploy, diagnose, fix) without your help."
      },
      {
        "question": "When should it start?",
        "answer": "Early and continuously, not only at the end."
      }
    ],
    "relatedTopics": [
      "technical-documentation",
      "production-handover"
    ],
    "keywords": [
      "knowledge transfer",
      "training",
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
