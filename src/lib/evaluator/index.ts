import { EvaluationResult, LearningModule, QuestionItem } from "@/types/rubric";
import {
  AllGeminiKeysFailedError,
  evaluateWithGeminiFailover,
  getConfiguredGeminiKeys,
} from "./geminiEvaluator";
import { evaluateInputGuardrail } from "./inputGuardrails";
import { mockEvaluationProvider } from "./mockEvaluator";

export { AllGeminiKeysFailedError };

/**
 * Evaluates a learner's open-ended answer:
 * 0. Validates input against empty, gibberish, keyboard-mash, or unmodified starter-code submissions.
 * 1. If 1..5 Gemini API keys (`GEMINI_API_KEY_1`..`GEMINI_API_KEY_5` or `GEMINI_API_KEY`)
 *    are configured on the server, uses Gemini AI with automatic multi-key + multi-model failover.
 * 2. If NO Gemini keys are configured, uses the built-in rubric engine directly.
 * 3. If all configured Gemini keys fail (e.g., quota exhausted, invalid keys, or upstream outage),
 *    logs structured sanitized diagnostics on the server and automatically falls back to the
 *    built-in rubric evaluator so learners never hit a dead-end error (unless `RUBRIC_STRICT_AI_ONLY=true`).
 */
export async function evaluateUserAnswer(params: {
  module: LearningModule;
  question: QuestionItem;
  answer: string;
}): Promise<EvaluationResult> {
  const guardrailResult = evaluateInputGuardrail(params);
  if (guardrailResult) {
    return guardrailResult;
  }

  const keys = getConfiguredGeminiKeys();

  if (keys.length === 0) {
    return mockEvaluationProvider.evaluate(params);
  }

  try {
    return await evaluateWithGeminiFailover({
      ...params,
      keys,
    });
  } catch (err) {
    if (err instanceof AllGeminiKeysFailedError) {
      console.error(
        "[Rubric Evaluator] All Gemini API attempts failed. Diagnostic summary (secrets redacted):",
        JSON.stringify(err.diagnostics)
      );

      // Optional strict mode if an operator explicitly disables fallback
      if (process.env.RUBRIC_STRICT_AI_ONLY === "true") {
        throw err;
      }

      const fallbackResult = await mockEvaluationProvider.evaluate(params);
      return {
        ...fallbackResult,
        fallbackReason: err.userSummary,
      };
    }

    throw err;
  }
}
