import { EvaluationResult, LearningModule, QuestionItem } from "@/types/rubric";
import {
  AllGeminiKeysFailedError,
  evaluateWithGeminiFailover,
  getConfiguredGeminiKeys,
} from "./geminiEvaluator";
import { mockEvaluationProvider } from "./mockEvaluator";

export { AllGeminiKeysFailedError };

/**
 * Evaluates a learner's open-ended answer:
 * 1. If 1..5 Gemini API keys (`GEMINI_API_KEY_1`..`GEMINI_API_KEY_5` or `GEMINI_API_KEY`)
 *    are configured on the server, uses Gemini AI with automatic multi-key failover.
 * 2. If NO Gemini keys are configured at all, uses the deterministic local rubric engine
 *    so local development and demo previews continue working smoothly.
 */
export async function evaluateUserAnswer(params: {
  module: LearningModule;
  question: QuestionItem;
  answer: string;
}): Promise<EvaluationResult> {
  const keys = getConfiguredGeminiKeys();

  if (keys.length === 0) {
    return mockEvaluationProvider.evaluate(params);
  }

  return evaluateWithGeminiFailover({
    ...params,
    keys,
  });
}
