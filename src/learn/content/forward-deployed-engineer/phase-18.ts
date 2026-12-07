import type { Topic } from "../../types/content";
import { md } from "../ai-engineering/md";

export const phase18Topics: Topic[] = [
  {
    id: "writing-technical-design-documents",
    title: "Writing technical design documents",
    level: "advanced",
    description: "Technical leadership: writing a short design doc that gets agreement before you build.",
    explanation: md(
      "A **design document** explains what you plan to build and why, so others can challenge it before code exists. It should be short enough that people actually read it.",
      "- **Problem and goals**, including what is out of scope.\n- **Proposed solution**, with a simple diagram if it helps.\n- **Alternatives considered** and why you did not pick them.\n- **Risks, open questions and rollout plan.**",
    ),
    analogy: "It is the blueprint you show the family before the builders start.",
    examples: [
      {
        title: "A one-page outline",
        language: "typescript",
        code: `const designDoc = {
  problem: "Support agents wait 4 minutes for order lookups",
  goals: ["Lookup under 5 seconds"],
  nonGoals: ["Replacing the order system"],
  proposal: "Cache order data and expose a search API",
  alternatives: ["Direct database access: rejected for security"],
  risks: ["Stale cache data"],
  rollout: "Pilot with one team, then expand",
};`,
        explanation: "Each field answers a question a reviewer will ask.",
      },
    ],
    howItWorks: "Draft it, share it with the people affected, collect comments, update it, and record the final decision. Keep it as the record of why the system looks the way it does.",
    whyItExists: "Fixing a wrong idea on paper costs far less than fixing it in production.",
    whenToUse: "Use it for work that takes more than a few days, touches several teams or is hard to reverse.",
    whenNotToUse: "Skip it for small, easily reversed changes; a short description in the ticket is enough.",
    commonMistakes: [
      "Writing a long document nobody reads.",
      "Leaving out alternatives, so it reads like a decision already made.",
      "Never updating the doc after plans change.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Fill in the outline above for a small feature you know, in six lines." },
      { difficulty: "Medium", prompt: "Write a one-page design doc for adding a webhook to a system you use, including two alternatives and two risks." },
    ],
    interviewQuestions: [
      { question: "What belongs in a design doc?", answer: "The problem, goals and non-goals, the proposal, alternatives, risks and a rollout plan." },
      { question: "When is a design doc overkill?", answer: "For small, low-risk changes that are easy to undo." },
    ],
    relatedTopics: ["architecture-reviews", "technical-decision-making"],
    keywords: ["design doc", "RFC", "alternatives", "non-goals"],
  },
  {
    id: "architecture-reviews",
    title: "Architecture reviews",
    level: "advanced",
    description: "Technical leadership: running or joining a review of a system design to find problems early and agree on next steps.",
    explanation: md(
      "An **architecture review** is a meeting or async discussion where peers examine a design for gaps.",
      "- Ask about **failure modes**: what happens when this part is down?\n- Ask about **scale, security, cost and operations**: who will run it at 3 a.m.?\n- Focus on the design, not the person.\n- End with clear outcomes: approved, approved with changes, or needs rework, plus owners for action items.",
    ),
    analogy: "It is a building inspector checking the plans before the walls go up.",
    examples: [],
    howItWorks: "Share the doc ahead of time. In the review, the author gives a short summary, reviewers ask questions, and decisions and follow-ups are written down.",
    whyItExists: "Fresh eyes see what the author is too close to notice.",
    whenToUse: "Use it for new systems, major changes and integrations with sensitive data.",
    whenNotToUse: "Do not turn it into a gate for every small change; that slows teams without improving results.",
    commonMistakes: [
      "Reviewing without reading the document first.",
      "Debating style preferences instead of real risks.",
      "Ending without written decisions and owners.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write five review questions you would ask about any new service." },
      { difficulty: "Medium", prompt: "Pick a design you know and write a half-page review listing three risks and a suggested mitigation for each." },
    ],
    interviewQuestions: [
      { question: "What do you look for in an architecture review?", answer: "Failure modes, scaling limits, security, cost, operability and whether a simpler option exists." },
      { question: "How do you give review feedback?", answer: "Be specific, tie it to a risk, ask questions first and suggest options." },
    ],
    relatedTopics: ["writing-technical-design-documents", "risk-assessment"],
    keywords: ["architecture review", "failure modes", "feedback"],
  },
  {
    id: "code-reviews",
    title: "Code reviews",
    level: "advanced",
    description: "Technical leadership: reviewing code for correctness and clarity, and giving feedback people can act on.",
    explanation: md(
      "A **code review** is when a teammate reads your change before it is merged. As a reviewer, aim to catch real problems and share knowledge.",
      "- Check **correctness**, edge cases, security and tests first.\n- Then readability and fit with the rest of the code.\n- Label comments so intent is clear, for example `issue:` for something that must change and `nit:` for a minor taste point.\n- Phrase feedback as questions or suggestions.",
    ),
    analogy: "It is an editor reading your draft before it is printed.",
    examples: [],
    howItWorks: "The author opens a small, focused pull request with a clear description. Reviewers comment, the author responds or changes the code, and the change merges after approval and passing checks.",
    whyItExists: "Reviews catch bugs, spread knowledge and keep the codebase consistent.",
    whenToUse: "Use it for every change that reaches production.",
    whenNotToUse: "Do not use reviews as a replacement for automated checks; let linters and tests handle style and basic errors.",
    commonMistakes: [
      "Huge pull requests that nobody can review well.",
      "Harsh or vague comments such as \"this is bad\".",
      "Approving without actually reading.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Rewrite the comment \"this is wrong\" into a polite, specific request." },
      { difficulty: "Medium", prompt: "Review a small open source pull request and write three labeled comments." },
    ],
    interviewQuestions: [
      { question: "What makes a good review comment?", answer: "It is specific, explains the reason, and suggests a direction, in a respectful tone." },
      { question: "How do you keep reviews fast?", answer: "Keep pull requests small, write clear descriptions and automate style checks." },
    ],
    relatedTopics: ["technical-mentoring", "managing-technical-debt"],
    keywords: ["code review", "pull request", "feedback"],
  },
  {
    id: "technical-decision-making",
    title: "Technical decision-making",
    level: "advanced",
    description: "Technical leadership: choosing between options with clear criteria and recording the decision.",
    explanation: md(
      "Good technical decisions are not the cleverest ones; they fit the situation. A simple process helps.",
      "- Write the **options** and the **criteria** that matter (cost, time, risk, skills).\n- Decide how **reversible** the choice is. Easy to undo: decide fast. Hard to undo: slow down.\n- Record the decision, the reasons and the date in a short note, often called an **ADR** (architecture decision record).",
    ),
    analogy: "It is choosing a route: you compare time, tolls and traffic, and write down why you took the highway.",
    examples: [
      {
        title: "A weighted comparison",
        code: `const weights = { cost: 3, speed: 2, risk: 3 };
const options = {
  buy: { cost: 2, speed: 5, risk: 4 },
  build: { cost: 4, speed: 2, risk: 3 },
};
for (const [name, scores] of Object.entries(options)) {
  const total = Object.keys(weights).reduce((sum, k) => sum + weights[k] * scores[k], 0);
  console.log(name, total);
}`,
        explanation: "Scores (1 to 5, higher is better) make the trade-offs visible. Treat the result as input, not the final answer.",
      },
    ],
    howItWorks: "Frame the question, list options, check them against criteria, pick, and share the decision with the reasons. Revisit if facts change.",
    whyItExists: "Unrecorded decisions get re-argued and forgotten.",
    whenToUse: "Use it for choices with real cost or lasting effect.",
    whenNotToUse: "Do not hold a formal process for trivial or easily reversed choices.",
    commonMistakes: [
      "Picking a technology because it is fashionable.",
      "Not writing down the reasons.",
      "Treating every decision as permanent.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Change the weights in the example and see how the winner changes." },
      { difficulty: "Medium", prompt: "Write an ADR of five lines for a choice you made recently: context, options, decision, consequences." },
    ],
    interviewQuestions: [
      { question: "How do you decide between two similar options?", answer: "Compare against agreed criteria, weigh reversibility and pick the simpler one if the rest is close." },
      { question: "What is an ADR?", answer: "A short record of a decision, why it was made and what it implies." },
    ],
    relatedTopics: ["communicating-trade-offs", "writing-technical-design-documents"],
    keywords: ["ADR", "criteria", "reversibility", "decision"],
  },
  {
    id: "communicating-trade-offs",
    title: "Communicating trade-offs",
    level: "advanced",
    description: "Technical leadership: explaining options, costs and risks so non-technical people can decide.",
    explanation: md(
      "Most choices give up one thing to gain another. Your job is to show that clearly.",
      "- Offer **two or three options**, not ten.\n- For each, state what it gives, what it costs and what could go wrong, in terms the audience cares about: time, money, risk, customer impact.\n- Give a **recommendation** and the reason.\n- Avoid jargon or define it.",
    ),
    analogy: "It is a travel agent saying \"cheaper but with a layover, or direct and faster\" and telling you which they would pick.",
    examples: [
      {
        title: "A short options table",
        code: `const options = [
  { name: "Quick fix", time: "2 days", risk: "May break again", cost: "Low" },
  { name: "Proper fix", time: "3 weeks", risk: "Delays other work", cost: "Medium" },
];
console.table(options);`,
        explanation: "Same columns for each option make comparison easy.",
      },
    ],
    howItWorks: "Understand what the listener values, translate technical impact into that language, show options side by side, recommend one and ask for the decision.",
    whyItExists: "People who decide often lack the technical detail, and silent assumptions cause surprises later.",
    whenToUse: "Use it whenever a choice affects scope, schedule, cost or risk.",
    whenNotToUse: "Do not bury people in detail when a single clear recommendation is enough.",
    commonMistakes: [
      "Presenting only the option you prefer.",
      "Using technical terms the audience does not know.",
      "Hiding the downside of your recommendation.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Add a third option to the table and fill all columns." },
      { difficulty: "Medium", prompt: "Write a five-sentence message to a non-technical manager recommending one option and naming its main risk." },
    ],
    interviewQuestions: [
      { question: "How do you explain a trade-off to a manager?", answer: "Give a few options in terms of time, cost and risk, make a recommendation and state its downside honestly." },
      { question: "Why include a recommendation?", answer: "It shows ownership and saves the listener from guessing what you think." },
    ],
    relatedTopics: ["technical-decision-making", "explaining-complex-systems-simply"],
    keywords: ["trade-offs", "options", "recommendation", "stakeholders"],
  },
  {
    id: "managing-technical-debt",
    title: "Managing technical debt",
    level: "advanced",
    description: "Technical leadership: deciding which shortcuts to repay, when, and how to explain the cost.",
    explanation: md(
      "**Technical debt** is the future cost of shortcuts taken now. Like money debt, a little can be smart, but unpaid debt grows \"interest\": slower changes and more bugs.",
      "- Keep a visible list of known debt with its impact.\n- Fix debt that slows frequent work or risks outages first.\n- Pay it down in small steps alongside feature work.\n- Mark intentional shortcuts so they are not forgotten.",
    ),
    analogy: "It is like skipping house maintenance: fine for a while, expensive later.",
    examples: [
      {
        title: "A debt register",
        code: `const debt = [
  { item: "No retries on payment API", impact: 5, effort: 2 },
  { item: "Old logging format", impact: 2, effort: 3 },
];
debt.sort((a, b) => b.impact / b.effort - a.impact / a.effort);
console.log(debt[0].item);`,
        explanation: "Ranking by impact over effort shows what to repay first.",
      },
    ],
    howItWorks: "Record debt when you create it, rank it by impact and effort, and set aside a steady share of time to pay it down. Tie the case to outcomes such as incidents or delivery time.",
    whyItExists: "Deadlines force trade-offs, and untracked shortcuts quietly slow everything.",
    whenToUse: "Take on debt on purpose when speed matters and you can repay it soon, such as a pilot.",
    whenNotToUse: "Do not take debt in security, data integrity or anything hard to change later.",
    commonMistakes: [
      "Calling every messy piece of code debt.",
      "Asking for a big rewrite instead of steady small repayments.",
      "Not recording shortcuts at all.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Add two items to the register and see which ranks first." },
      { difficulty: "Medium", prompt: "List five debts in a project you know and write a one-line business reason to fix the top one." },
    ],
    interviewQuestions: [
      { question: "What is technical debt?", answer: "The extra future cost created by choosing a quick solution over a better one." },
      { question: "How do you prioritize it?", answer: "By impact on speed, reliability and risk compared with the effort to fix it." },
    ],
    relatedTopics: ["balancing-delivery-speed-and-reliability", "code-reviews"],
    keywords: ["technical debt", "refactoring", "prioritization"],
  },
  {
    id: "breaking-down-ambiguous-problems",
    title: "Breaking down ambiguous problems",
    level: "advanced",
    description: "Technical leadership: turning a vague request into clear questions, small steps and a first deliverable.",
    explanation: md(
      "Customers often say \"make support faster\" or \"add AI\". Your job is to turn that into something buildable.",
      "- Ask **why**: what outcome do they want and how will they measure it?\n- List what you **know**, what you **assume** and what you **need to find out**.\n- Cut the work into small pieces and pick the one that teaches you the most or delivers value first.\n- Confirm the plan with the customer.",
    ),
    analogy: "It is cutting a big cake into slices you can actually eat.",
    examples: [
      {
        title: "Problem breakdown template",
        language: "typescript",
        code: `const breakdown = {
  request: "Make support faster",
  outcome: "Average first reply under 2 minutes",
  known: ["1200 tickets a week"],
  assumptions: ["Most tickets are order questions"],
  toFind: ["Real ticket categories"],
  firstSlice: "Auto-answer order status questions",
};`,
        explanation: "Separating facts from assumptions shows what to verify first.",
      },
    ],
    howItWorks: "Clarify the goal, gather data, list unknowns, split into slices and deliver the smallest useful one. Each slice shows whether the assumptions were right.",
    whyItExists: "Building from a vague request leads to the wrong thing delivered on time.",
    whenToUse: "Use it at the start of every customer engagement and whenever scope feels fuzzy.",
    whenNotToUse: "Do not keep analyzing forever; once a small safe slice is clear, start.",
    commonMistakes: [
      "Starting to code before knowing the desired outcome.",
      "Treating assumptions as facts.",
      "Choosing a first slice that is too large.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Fill the breakdown template for the request \"improve onboarding\"." },
      { difficulty: "Medium", prompt: "Take a vague request from a real project and write five clarifying questions plus a first slice that fits in one week." },
    ],
    interviewQuestions: [
      { question: "What do you do with a vague request?", answer: "Clarify the outcome and metric, separate facts from assumptions, and pick a small first slice." },
      { question: "How do you choose the first slice?", answer: "Pick the one that delivers value or reduces the biggest unknown fastest." },
    ],
    relatedTopics: ["project-planning", "risk-assessment"],
    keywords: ["ambiguity", "scoping", "assumptions", "discovery"],
  },
  {
    id: "project-planning",
    title: "Project planning",
    level: "advanced",
    description: "Technical leadership: turning scope into milestones, estimates and a plan you can track.",
    explanation: md(
      "A plan answers: what will be done, in what order, by whom, and by when.",
      "- Break work into **milestones** that each deliver something visible.\n- Estimate in ranges, not single numbers, and add buffer for unknowns.\n- Put **risky or unknown** tasks early.\n- Track **dependencies**, such as access or data from the customer.\n- Review progress often and adjust.",
    ),
    analogy: "It is planning a road trip with stops, fuel and a spare tire.",
    examples: [
      {
        title: "Range estimates",
        code: `const tasks = [
  { name: "Connect to CRM", min: 2, max: 5 },
  { name: "Build lookup API", min: 3, max: 4 },
];
const min = tasks.reduce((s, t) => s + t.min, 0);
const max = tasks.reduce((s, t) => s + t.max, 0);
console.log("Estimate: " + min + " to " + max + " days");`,
        explanation: "Giving a range is more honest than one number.",
      },
    ],
    howItWorks: "List tasks, estimate ranges, order them by dependency and risk, group them into milestones and share the plan. Update it when facts change and tell stakeholders early.",
    whyItExists: "Without a plan, work drifts and surprises arrive late.",
    whenToUse: "Use it for anything that spans more than a week or involves several people.",
    whenNotToUse: "Do not over-plan far ahead in uncertain areas; plan the next few weeks in detail.",
    commonMistakes: [
      "Single-number estimates treated as promises.",
      "Leaving risky tasks to the end.",
      "Ignoring customer-side dependencies.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Add two tasks to the example and print the new range." },
      { difficulty: "Medium", prompt: "Write a three-milestone plan for a small integration, marking the riskiest task and one dependency." },
    ],
    interviewQuestions: [
      { question: "Why estimate in ranges?", answer: "Uncertainty is real, and a range shows it honestly." },
      { question: "What goes first in a plan?", answer: "Tasks with the most risk or unknowns, so surprises show up early." },
    ],
    relatedTopics: ["breaking-down-ambiguous-problems", "risk-assessment"],
    keywords: ["milestones", "estimation", "dependencies", "planning"],
  },
  {
    id: "risk-assessment",
    title: "Risk assessment",
    level: "advanced",
    description: "Technical leadership: finding what could go wrong, rating it and deciding what to do about it.",
    explanation: md(
      "A **risk** is something that might go wrong. For each one, note how **likely** it is and how **bad** it would be.",
      "- Respond by **avoiding** it, **reducing** it, **accepting** it or **moving** it (for example with a contract or insurance).\n- Name an owner and a trigger for each risk.\n- Review the list regularly.",
    ),
    analogy: "It is checking the weather and packing a raincoat before a hike.",
    examples: [
      {
        title: "A simple risk score",
        code: `const risks = [
  { name: "Customer API rate limits", likelihood: 4, impact: 3 },
  { name: "Data quality issues", likelihood: 3, impact: 5 },
];
risks
  .map((r) => ({ ...r, score: r.likelihood * r.impact }))
  .sort((a, b) => b.score - a.score)
  .forEach((r) => console.log(r.name, r.score));`,
        explanation: "Likelihood times impact (1 to 5 each) gives a rough order to work on.",
      },
    ],
    howItWorks: "Brainstorm risks with the team and the customer, score them, choose a response for the top ones and track them until they are closed.",
    whyItExists: "Problems found early are cheaper than those found at launch.",
    whenToUse: "Use it at project start, before launches and when plans change.",
    whenNotToUse: "Do not create a giant list nobody reads; focus on the top few.",
    commonMistakes: [
      "Listing risks without owners or actions.",
      "Only thinking about technical risks, not people or access.",
      "Doing it once and never updating.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Add a third risk and see where it ranks." },
      { difficulty: "Medium", prompt: "List five risks for an AI integration project and write a response for the top two." },
    ],
    interviewQuestions: [
      { question: "How do you rank risks?", answer: "By likelihood and impact, then address the highest first." },
      { question: "What are the ways to respond to a risk?", answer: "Avoid, reduce, accept or transfer it." },
    ],
    relatedTopics: ["project-planning", "architecture-reviews"],
    keywords: ["risk", "likelihood", "impact", "mitigation"],
  },
  {
    id: "technical-mentoring",
    title: "Technical mentoring",
    level: "advanced",
    description: "Technical leadership: helping others grow through guidance, questions and feedback without doing their work for them.",
    explanation: md(
      "Mentoring means helping someone become more capable on their own.",
      "- Ask questions that lead them to the answer before giving it.\n- Give the **why**, not only the fix.\n- Give small, timely, specific feedback.\n- Share your own mistakes; it makes it safe to ask.\n- Let them struggle a little, then step in.",
    ),
    analogy: "It is teaching someone to ride a bike: you run alongside, then let go.",
    examples: [],
    howItWorks: "Agree on goals, meet regularly, review their work with explanations, set stretch tasks and look back on progress together.",
    whyItExists: "Teams scale when knowledge spreads, and customers keep working after you leave.",
    whenToUse: "Use it with new teammates and with customer engineers you hand work over to.",
    whenNotToUse: "In an outage, fix the problem first and teach afterwards.",
    commonMistakes: [
      "Taking over the keyboard and doing it for them.",
      "Giving feedback only when something is wrong.",
      "Teaching tools without explaining the reasons.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write three questions you could ask a junior instead of giving a direct answer to a bug." },
      { difficulty: "Medium", prompt: "Plan a 30-minute session teaching a teammate one concept, with one small task for them to try." },
    ],
    interviewQuestions: [
      { question: "How do you mentor someone struggling with a task?", answer: "Ask guiding questions, explain the reasoning, break the task down and let them do the work." },
      { question: "Why does mentoring matter for a forward deployed engineer?", answer: "It helps the customer team own and maintain the solution after handover." },
    ],
    relatedTopics: ["code-reviews", "owning-outcomes-rather-than-tasks"],
    keywords: ["mentoring", "coaching", "feedback", "handover"],
  },
  {
    id: "cross-functional-collaboration",
    title: "Cross-functional collaboration",
    level: "advanced",
    description: "Technical leadership: working well with product, design, sales, support and the customer's teams.",
    explanation: md(
      "Real projects involve people who think differently: product, design, sales, security, support, customers.",
      "- Learn what each group cares about and how success is measured for them.\n- Share the same goals and facts; use plain language.\n- Agree on who decides what.\n- Give regular, short updates and raise problems early.",
    ),
    analogy: "It is an orchestra where each player reads different sheet music but plays one song.",
    examples: [],
    howItWorks: "Identify stakeholders, set up a rhythm of updates and decisions, write down agreements and keep a single place for shared information.",
    whyItExists: "Technical work succeeds only if the people around it are aligned.",
    whenToUse: "Use it on every customer project.",
    whenNotToUse: "Do not hold meetings for what a short message can settle.",
    commonMistakes: [
      "Using jargon with non-technical colleagues.",
      "Not knowing who has final say on a decision.",
      "Surprising people with bad news late.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List the stakeholders in a project you know and what each cares about." },
      { difficulty: "Medium", prompt: "Write a weekly update template of five lines: done, next, blocked, risks, decisions needed." },
    ],
    interviewQuestions: [
      { question: "How do you work with non-engineers?", answer: "Learn their goals, use plain language, share facts and keep them updated." },
      { question: "What do you do when teams disagree?", answer: "Surface the shared goal, lay out the options and trade-offs, and ask the decision owner to decide." },
    ],
    relatedTopics: ["managing-competing-priorities", "explaining-complex-systems-simply"],
    keywords: ["stakeholders", "collaboration", "communication"],
  },
  {
    id: "managing-competing-priorities",
    title: "Managing competing priorities",
    level: "advanced",
    description: "Technical leadership: deciding what to do first when many people want different things at once.",
    explanation: md(
      "You will often get more requests than you can finish. Choose openly instead of silently.",
      "- List everything with **value**, **urgency** and **effort**.\n- Ask the decision owner to rank when there is a real conflict.\n- Say no or \"not now\" with a reason and a date.\n- Protect time for important but not urgent work.",
    ),
    analogy: "It is a waiter with five tables: you serve in a sensible order and tell people when to expect you.",
    examples: [
      {
        title: "Ranking requests",
        code: `const requests = [
  { name: "Fix login bug", value: 5, effort: 1 },
  { name: "New dashboard", value: 4, effort: 5 },
  { name: "Rename field", value: 1, effort: 1 },
];
requests.sort((a, b) => b.value / b.effort - a.value / a.effort);
console.log(requests.map((r) => r.name));`,
        explanation: "Value per effort is a rough guide that starts a conversation.",
      },
    ],
    howItWorks: "Collect requests in one list, score them, share the order and the reasons, and update when things change. Escalate conflicts that only the business can settle.",
    whyItExists: "Without a clear order, the loudest request wins and important work slips.",
    whenToUse: "Use it whenever your list is longer than your time.",
    whenNotToUse: "In a live incident, do the urgent fix first and sort the rest later.",
    commonMistakes: [
      "Saying yes to everything.",
      "Choosing in private and surprising people.",
      "Letting urgent small tasks crowd out important ones.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Add two requests to the list and see the ranking." },
      { difficulty: "Medium", prompt: "Write a short, polite message declining a request for now, with a reason and a proposed date." },
    ],
    interviewQuestions: [
      { question: "How do you handle conflicting requests?", answer: "Rank by value, urgency and effort, then ask the decision owner to settle real conflicts." },
      { question: "How do you say no?", answer: "Give the reason, the trade-off and when you could do it." },
    ],
    relatedTopics: ["cross-functional-collaboration", "project-planning"],
    keywords: ["prioritization", "saying no", "stakeholders"],
  },
  {
    id: "explaining-complex-systems-simply",
    title: "Explaining complex systems simply",
    level: "advanced",
    description: "Technical leadership: making a technical system understandable to any audience without lying about it.",
    explanation: md(
      "Simple is not the same as dumbed down. Start from what the listener already knows.",
      "- Lead with the **purpose**: what it does for them.\n- Use one **analogy** and say where it stops being true.\n- Add detail in layers; stop when the listener has what they need.\n- Define each new term once.\n- Use a small diagram.",
    ),
    analogy: "It is giving directions: first the main road, then the turns, not every street name.",
    examples: [],
    howItWorks: "Identify the audience and their question, pick the three most important ideas, explain each with an everyday example and check understanding by asking them to say it back.",
    whyItExists: "Customers, managers and new teammates must trust and use systems they did not build.",
    whenToUse: "Use it in demos, handovers, incident reports and documentation.",
    whenNotToUse: "With engineers who need exact details, give the precise version instead.",
    commonMistakes: [
      "Starting with internals instead of the purpose.",
      "Using an analogy that misleads.",
      "Explaining everything instead of what the listener needs.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Explain what an API is in two sentences to a friend outside tech." },
      { difficulty: "Medium", prompt: "Explain a system you built in under one minute, with one analogy and one limit of that analogy." },
    ],
    interviewQuestions: [
      { question: "How do you explain a complex system to a non-technical person?", answer: "Start with what it does for them, use one clear analogy, add detail in layers and check they understood." },
      { question: "What is the risk of analogies?", answer: "They can mislead if taken too far, so say where they break down." },
    ],
    relatedTopics: ["communicating-trade-offs", "technical-mentoring"],
    keywords: ["communication", "analogy", "clarity", "audience"],
  },
  {
    id: "building-reusable-solutions",
    title: "Building reusable solutions",
    level: "advanced",
    description: "Technical leadership: turning one customer's work into something others can reuse, without over-engineering.",
    explanation: md(
      "Forward deployed engineers often solve the same problem for several customers. Reuse saves time, but only if done carefully.",
      "- Wait until you have seen the pattern **two or three times** before generalizing.\n- Separate what is the same (the core) from what differs (configuration).\n- Keep it small, documented and tested.\n- Share it where teammates will find it.",
    ),
    analogy: "It is turning a good recipe into a recipe card with adjustable amounts.",
    examples: [
      {
        title: "Core logic with customer config",
        code: `function makeTicketRouter(config) {
  return (ticket) => {
    const rule = config.rules.find((r) => ticket.text.includes(r.keyword));
    return rule ? rule.team : config.defaultTeam;
  };
}
const routeForCustomerA = makeTicketRouter({
  rules: [{ keyword: "refund", team: "billing" }],
  defaultTeam: "support",
});
console.log(routeForCustomerA({ text: "I need a refund" }));`,
        explanation: "The logic is shared; each customer supplies different rules.",
      },
    ],
    howItWorks: "Spot the repeated work, extract the common part behind a clear interface, move differences into configuration and write short docs and an example.",
    whyItExists: "Re-building from scratch each time wastes effort and spreads inconsistent solutions.",
    whenToUse: "Use it when a problem has appeared several times with small variations.",
    whenNotToUse: "Do not generalize after one use; you will guess the wrong shape.",
    commonMistakes: [
      "Building a flexible framework for a problem seen once.",
      "No documentation, so nobody else can use it.",
      "Hard-coding customer details in shared code.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Create a second config with different keywords and route three tickets." },
      { difficulty: "Medium", prompt: "Take two small scripts that differ only in values and merge them into one function with a config object." },
    ],
    interviewQuestions: [
      { question: "When should you make something reusable?", answer: "After seeing the same need a few times, so you know what really varies." },
      { question: "How do you keep reusable code flexible?", answer: "Keep the core small and put customer differences in configuration." },
    ],
    relatedTopics: ["managing-technical-debt", "technical-decision-making"],
    keywords: ["reuse", "configuration", "abstraction", "templates"],
  },
  {
    id: "knowing-when-not-to-use-ai",
    title: "Knowing when not to use AI",
    level: "advanced",
    description: "Technical leadership: spotting problems where rules, search or a normal program beat an LLM.",
    explanation: md(
      "AI is powerful but costly, slow and sometimes wrong. A good engineer picks the simplest tool that works.",
      "- Use **plain code or rules** when the logic is clear and must be exact (tax, permissions, math).\n- Use **search or a database query** when the answer exists and only needs finding.\n- Avoid AI where errors are costly and cannot be checked.\n- Use AI for fuzzy language, summarizing and flexible input.",
    ),
    analogy: "You do not hire a poet to add up a bill.",
    examples: [
      {
        title: "Rules first, AI only for the leftovers",
        code: `function classify(text) {
  if (/refund/i.test(text)) return "billing";
  if (/password/i.test(text)) return "account";
  return "needs-ai-or-human";
}
console.log(classify("I forgot my password"));
console.log(classify("My thing is acting weird"));`,
        explanation: "Cheap exact rules handle the common cases; only unclear input goes to a model.",
      },
    ],
    howItWorks: "Ask: is the rule known? Must the answer be exact? What does a wrong answer cost? If rules work, use them; if not, consider AI with checks and a human fallback.",
    whyItExists: "Using AI everywhere adds cost, delay and risk with no benefit.",
    whenToUse: "Apply this check at the start of every AI idea.",
    whenNotToUse: "If the input is messy language and rules would be endless, AI is a good fit.",
    commonMistakes: [
      "Using an LLM for a task a regex or SQL query does exactly.",
      "No way to check or correct AI output.",
      "Starting with AI because the customer asked for it by name.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Add two more rules to classify and test five sentences." },
      { difficulty: "Medium", prompt: "List five tasks from a business and mark each as rules, search, AI or human, with one-line reasons." },
    ],
    interviewQuestions: [
      { question: "When is AI the wrong choice?", answer: "When rules or queries solve it exactly, or when errors are costly and cannot be checked." },
      { question: "How do you combine rules and AI?", answer: "Handle clear cases with rules and send only the ambiguous ones to a model or a human." },
    ],
    relatedTopics: ["technical-decision-making", "knowing-when-not-to-use-microservices"],
    keywords: ["AI fit", "rules", "cost", "judgment"],
  },
  {
    id: "knowing-when-not-to-use-microservices",
    title: "Knowing when not to use microservices",
    level: "advanced",
    description: "Technical leadership: why a simple single application is often the right start, and when splitting up pays off.",
    explanation: md(
      "**Microservices** split a system into many small services that talk over the network. They help big teams work independently, but add real cost.",
      "- More moving parts: networking, deployment, monitoring and debugging across services.\n- Data is harder to keep consistent.\n- A small team usually moves faster with one well-organized application, often called a **modular monolith**.\n- Split later, when a clear need appears, such as separate scaling or separate teams.",
    ),
    analogy: "A small shop does not need ten separate buildings for the counter, storage and office.",
    examples: [],
    howItWorks: "Keep clear module boundaries inside one app. If a part later needs its own scaling or team, its boundary is already clean and can be moved out.",
    whyItExists: "Microservices are popular, so teams adopt them early and pay complexity they do not need.",
    whenToUse: "Consider them when separate teams, scaling or deployment needs are proven.",
    whenNotToUse: "Avoid them for a small team, a new product or an integration project that must be handed over to a customer team.",
    commonMistakes: [
      "Splitting before the domain is understood.",
      "Creating services that always change together.",
      "Ignoring the cost of running and monitoring many services.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List three extra things you must run and monitor when one app becomes five services." },
      { difficulty: "Medium", prompt: "Sketch a modular monolith for an order system with three modules and the interface between them." },
    ],
    interviewQuestions: [
      { question: "Why start with a monolith?", answer: "It is simpler to build, test, deploy and debug, and you can split it later when needs are clear." },
      { question: "When do microservices help?", answer: "When teams need to deploy independently or parts need very different scaling." },
    ],
    relatedTopics: ["knowing-when-not-to-use-ai", "technical-decision-making"],
    keywords: ["microservices", "monolith", "complexity", "architecture"],
  },
  {
    id: "balancing-delivery-speed-and-reliability",
    title: "Balancing delivery speed and reliability",
    level: "advanced",
    description: "Technical leadership: shipping quickly while keeping things safe, by choosing where to be careful.",
    explanation: md(
      "Speed and reliability pull against each other. The skill is knowing where each matters.",
      "- Be careful with money, security, personal data and things users cannot undo.\n- Move fast on reversible, low-risk changes.\n- Make shipping safer with tests, small releases, feature flags and quick rollback.\n- Agree on a reliability target, so the team knows how much risk is acceptable.",
    ),
    analogy: "You drive fast on an empty highway and slow near a school.",
    examples: [
      {
        title: "A feature flag for a safe rollout",
        code: `const flags = { newLookup: { enabled: true, percent: 10 } };
function isOn(flag, userId) {
  return flag.enabled && userId % 100 < flag.percent;
}
console.log(isOn(flags.newLookup, 5));
console.log(isOn(flags.newLookup, 50));`,
        explanation: "Releasing to 10 percent of users first limits damage if something is wrong.",
      },
    ],
    howItWorks: "Classify changes by risk, give risky ones more checks and staged rollout, and keep a fast way to undo. Review incidents to learn where more care is needed.",
    whyItExists: "Going too slow loses customers' trust; going too fast breaks it.",
    whenToUse: "Use risk-based judgment on every release.",
    whenNotToUse: "Do not apply heavy process to every tiny change or skip all checks to hit a date.",
    commonMistakes: [
      "Treating every change as equally risky.",
      "No rollback plan.",
      "Skipping tests for the changes that matter most.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Change the rollout percent to 50 and test which user ids see the feature." },
      { difficulty: "Medium", prompt: "Write a release checklist with three items for low-risk changes and six for high-risk ones." },
    ],
    interviewQuestions: [
      { question: "How do you ship fast without breaking things?", answer: "Use small releases, automated tests, feature flags and a quick rollback, with extra care on risky areas." },
      { question: "What is a feature flag?", answer: "A switch that turns a feature on or off, or on for some users, without a new deploy." },
    ],
    relatedTopics: ["managing-technical-debt", "risk-assessment"],
    keywords: ["feature flags", "rollback", "reliability", "release"],
  },
  {
    id: "owning-outcomes-rather-than-tasks",
    title: "Owning outcomes rather than tasks",
    level: "advanced",
    description: "Technical leadership: caring whether the customer's problem is solved, not only whether your tickets are closed.",
    explanation: md(
      "A **task** is something you were told to do. An **outcome** is the result the customer needs. Owning outcomes means you keep going until the result is real.",
      "- Know the goal and how it is measured.\n- Notice and raise problems outside your ticket that threaten the goal.\n- Follow through after launch: check it works, collect feedback, fix gaps.\n- Hand over with docs and training so the result lasts.",
    ),
    analogy: "A plumber who closes the job ticket versus one who checks the water actually runs clean.",
    examples: [
      {
        title: "Outcome check after launch",
        code: `const goal = { metric: "first reply time (min)", target: 2 };
const weekly = [5, 3.5, 2.4, 1.8];
const hit = weekly[weekly.length - 1] <= goal.target;
console.log(hit ? "Goal met" : "Keep working");`,
        explanation: "Tracking the real metric shows whether the work succeeded, not just whether it shipped.",
      },
    ],
    howItWorks: "Agree on the outcome and metric at the start, deliver in slices, measure after each release, adjust, and finish with a clean handover.",
    whyItExists: "Customers pay for results; closed tickets that do not help them still count as failure.",
    whenToUse: "Use it as your default stance on every engagement.",
    whenNotToUse: "Do not take on work beyond your role without agreement; raise issues and let the right owner act.",
    commonMistakes: [
      "Stopping at deploy without checking real usage.",
      "Staying silent about a problem because it is not your ticket.",
      "Skipping the handover documentation.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Rewrite the task \"build a search page\" as an outcome with a metric." },
      { difficulty: "Medium", prompt: "Write a post-launch checklist of five items to confirm a project solved the customer's problem." },
    ],
    interviewQuestions: [
      { question: "What is the difference between a task and an outcome?", answer: "A task is an activity; an outcome is the result the customer actually needs." },
      { question: "How do you show ownership?", answer: "Define the goal, measure results, raise risks early and follow through after launch." },
    ],
    relatedTopics: ["technical-mentoring", "managing-competing-priorities"],
    keywords: ["ownership", "outcomes", "metrics", "handover"],
  },
];
