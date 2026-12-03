import { EvaluationResult, LearningModule, QuestionItem } from "@/types/rubric";
import { EvaluationProvider, mockEvaluationProvider } from "./mockEvaluator";

/**
 * Gələcəkdə real LLM API (Gemini / OpenAI / Anthropic) qoşmaq üçün nöqtə:
 *
 * `RUBRIC_AI_PROVIDER=gemini` və `GEMINI_API_KEY=...` mühit dəyişənləri təyin edildikdə
 * burada `EvaluationProvider` interfeysini reallaşdıran real LLM provayderi qaytarıla bilər.
 * Sistem promptunda `question.prompt`, `question.criteria` və `EvaluationResult` JSON sxemi
 * ötürülərək eyni strukturlaşdırılmış cavab qaytarılır.
 */
function getActiveProvider(): EvaluationProvider {
  // Hazırda etibarlı, deterministik rubrik mühərriki aktivdir:
  return mockEvaluationProvider;
}

export async function evaluateUserAnswer(params: {
  module: LearningModule;
  question: QuestionItem;
  answer: string;
}): Promise<EvaluationResult> {
  const provider = getActiveProvider();
  return provider.evaluate(params);
}
