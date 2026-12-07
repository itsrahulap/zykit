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

const sections: { file: string; level: TopicLevel; topics: Topic[] }[] = [
  { file: "cs-fundamentals", level: "beginner", topics: csFundamentalsTopics },
  { file: "networking", level: "beginner", topics: networkingTopics },
  { file: "python", level: "beginner", topics: pythonTopics },
  { file: "typescript", level: "beginner", topics: typescriptTopics },
  { file: "dsa", level: "beginner", topics: dsaTopics },
  { file: "phase-2", level: "intermediate", topics: phase2Topics },
  { file: "phase-3", level: "intermediate", topics: phase3Topics },
  { file: "phase-4", level: "intermediate", topics: phase4Topics },
  { file: "phase-5", level: "intermediate", topics: phase5Topics },
  { file: "phase-6", level: "intermediate", topics: phase6Topics },
  { file: "phase-7", level: "intermediate", topics: phase7Topics },
  { file: "phase-8", level: "advanced", topics: phase8Topics },
  { file: "phase-9", level: "advanced", topics: phase9Topics },
  { file: "phase-10", level: "advanced", topics: phase10Topics },
  { file: "phase-11", level: "advanced", topics: phase11Topics },
  { file: "phase-12", level: "advanced", topics: phase12Topics },
  { file: "phase-13", level: "advanced", topics: phase13Topics },
  { file: "phase-14", level: "advanced", topics: phase14Topics },
  { file: "phase-15", level: "advanced", topics: phase15Topics },
  { file: "phase-16", level: "advanced", topics: phase16Topics },
  { file: "phase-17", level: "advanced", topics: phase17Topics },
  { file: "phase-18", level: "advanced", topics: phase18Topics },
];

export const forwardDeployedEngineerTopicFiles: Record<string, string> = Object.fromEntries(
  sections.flatMap((section) => section.topics.map((topic) => [topic.id, section.file])),
);

export const forwardDeployedEngineerSubject: Subject = {
  id: "forward-deployed-engineer",
  title: "Forward Deployed Engineer",
  description:
    "The complete path to becoming a forward deployed engineer, from computer science and networking basics to backend, integrations, cloud, security, AI agents and technical leadership. Every topic is theory plus a small exercise.",
  topics: sections.flatMap((section) => withLevel(section.topics, section.level)),
};
