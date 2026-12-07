import type { Subject, Topic, TopicLevel } from "../../types/content";
import { csFundamentalsTopics } from "./cs-fundamentals";
import { networkingTopics } from "./networking";
import { pythonTopics } from "./python";
import { typescriptTopics } from "./typescript";
import { dsaTopics } from "./dsa";
import { phase2Topics } from "./phase-2";
import { phase3Topics } from "./phase-3";
import { phase4Topics } from "./phase-4";
import { phase5Topics } from "./phase-5";
import { phase6Topics } from "./phase-6";
import { phase7Topics } from "./phase-7";
import { phase8Topics } from "./phase-8";
import { phase9Topics } from "./phase-9";
import { phase10Topics } from "./phase-10";
import { phase11Topics } from "./phase-11";
import { phase12Topics } from "./phase-12";
import { phase13Topics } from "./phase-13";
import { phase14Topics } from "./phase-14";
import { phase15Topics } from "./phase-15";
import { phase16Topics } from "./phase-16";
import { phase17Topics } from "./phase-17";
import { phase18Topics } from "./phase-18";

const withLevel = (topics: Topic[], level: TopicLevel): Topic[] => topics.map((topic) => ({ ...topic, level }));

export const forwardDeployedEngineerSubject: Subject = {
  id: "forward-deployed-engineer",
  title: "Forward Deployed Engineer",
  description:
    "The complete path to becoming a forward deployed engineer, from computer science and networking basics to backend, integrations, cloud, security, AI agents and technical leadership. Every topic is theory plus a small exercise.",
  topics: [
  ...withLevel(csFundamentalsTopics, "beginner"),
  ...withLevel(networkingTopics, "beginner"),
  ...withLevel(pythonTopics, "beginner"),
  ...withLevel(typescriptTopics, "beginner"),
  ...withLevel(dsaTopics, "beginner"),
  ...withLevel(phase2Topics, "intermediate"),
  ...withLevel(phase3Topics, "intermediate"),
  ...withLevel(phase4Topics, "intermediate"),
  ...withLevel(phase5Topics, "intermediate"),
  ...withLevel(phase6Topics, "intermediate"),
  ...withLevel(phase7Topics, "intermediate"),
  ...withLevel(phase8Topics, "advanced"),
  ...withLevel(phase9Topics, "advanced"),
  ...withLevel(phase10Topics, "advanced"),
  ...withLevel(phase11Topics, "advanced"),
  ...withLevel(phase12Topics, "advanced"),
  ...withLevel(phase13Topics, "advanced"),
  ...withLevel(phase14Topics, "advanced"),
  ...withLevel(phase15Topics, "advanced"),
  ...withLevel(phase16Topics, "advanced"),
  ...withLevel(phase17Topics, "advanced"),
  ...withLevel(phase18Topics, "advanced"),
  ],
};
