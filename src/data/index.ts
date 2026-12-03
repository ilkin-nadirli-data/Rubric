import { LearningModule, QuestionItem } from "@/types/rubric";
import { pythonModules } from "./pythonModules";

/**
 * Central module registry.
 * Gələcəkdə yeni istiqamətlər (məsələn: TypeScript, SQL, System Design)
 * əlavə etmək üçün sadəcə yeni modul massivini bura birləşdirmək kifayətdir.
 */
export const allModules: LearningModule[] = [...pythonModules];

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
