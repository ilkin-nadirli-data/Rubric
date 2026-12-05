import { LearningModule, LearningTrack, QuestionItem } from "@/types/rubric";
import { pythonBasicsPart1 } from "./pythonBasicsPart1";
import { pythonBasicsPart2 } from "./pythonBasicsPart2";

export const pythonBasicsSubModules: LearningModule[] = [
  ...pythonBasicsPart1,
  ...pythonBasicsPart2,
];

export const pythonBasicsTrack: LearningTrack = {
  id: "python-basics",
  slug: "python-basics",
  title: "Python Basics",
  subtitle: "8 Guided Sub-Modules • 40 Hands-On Challenges",
  description:
    "Solve HackerRank-style Python coding tasks, output predictions, and bug-fixing challenges. Receive instant 3-part AI rubric feedback, earn 0–100 sub-module scores, and unlock custom completion badges.",
  badgeTitle: "Python Basics Graduate",
  subModules: pythonBasicsSubModules,
};

export const allTracks: LearningTrack[] = [pythonBasicsTrack];

export const allModules: LearningModule[] = allTracks.flatMap(
  (track) => track.subModules
);

export function getAllTracks(): LearningTrack[] {
  return allTracks;
}

export function getTrackBySlug(slug: string): LearningTrack | undefined {
  return allTracks.find((track) => track.slug === slug);
}

export function getAllModules(): LearningModule[] {
  return allModules;
}

export function getModuleBySlug(slug: string): LearningModule | undefined {
  return allModules.find((mod) => mod.slug === slug);
}

export function getQuestionFromModule(
  slug: string,
  questionId: string
): { module: LearningModule; question: QuestionItem } | undefined {
  const foundModule = getModuleBySlug(slug);
  if (!foundModule) return undefined;
  const question = foundModule.questions.find((q) => q.id === questionId);
  if (!question) return undefined;
  return { module: foundModule, question };
}
