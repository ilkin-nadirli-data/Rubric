import { GoogleGenAI } from "@google/genai";
import {
  CriterionScore,
  EvaluationResult,
  LearningModule,
  QuestionItem,
} from "@/types/rubric";
import { resolveVerdict } from "./mockEvaluator";

export interface GeminiKeyEntry {
  slot: number;
  apiKey: string;
}

export class AllGeminiKeysFailedError extends Error {
  public readonly attemptedSlots: number[];

  constructor(message: string, attemptedSlots: number[]) {
    super(message);
    this.name = "AllGeminiKeysFailedError";
    this.attemptedSlots = attemptedSlots;
  }
}

/**
 * Module-scoped rotation cursor & temporary cooldown tracker across warm serverless invocations.
 */
let roundRobinCursor = 0;
const slotCooldownUntil = new Map<number, number>();

const DEFAULT_GEMINI_MODEL = "gemini-4-hydrogen";

/**
 * Collects up to 5 primary keys (`GEMINI_API_KEY_1`..`GEMINI_API_KEY_5`),
 * plus `GEMINI_API_KEY` as a fallback if provided and distinct.
 * Keys are strictly server-side and never exposed to the client.
 */
export function getConfiguredGeminiKeys(): GeminiKeyEntry[] {
  const entries: GeminiKeyEntry[] = [];
  const seenKeys = new Set<string>();

  const numberedVars = [
    { slot: 1, value: process.env.GEMINI_API_KEY_1 },
    { slot: 2, value: process.env.GEMINI_API_KEY_2 },
    { slot: 3, value: process.env.GEMINI_API_KEY_3 },
    { slot: 4, value: process.env.GEMINI_API_KEY_4 },
    { slot: 5, value: process.env.GEMINI_API_KEY_5 },
  ];

  for (const item of numberedVars) {
    const trimmed = item.value?.trim();
    if (trimmed && !seenKeys.has(trimmed)) {
      seenKeys.add(trimmed);
      entries.push({ slot: item.slot, apiKey: trimmed });
    }
  }

  const singleFallback = process.env.GEMINI_API_KEY?.trim();
  if (singleFallback && !seenKeys.has(singleFallback)) {
    seenKeys.add(singleFallback);
    entries.push({ slot: entries.length + 1, apiKey: singleFallback });
  }

  return entries;
}

function buildAttemptOrder(keys: GeminiKeyEntry[]): GeminiKeyEntry[] {
  if (keys.length <= 1) return [...keys];

  const now = Date.now();
  const start = roundRobinCursor % keys.length;
  const rotated = [...keys.slice(start), ...keys.slice(0, start)];

  // Advance cursor so concurrent/subsequent calls spread load across all 5 keys
  roundRobinCursor = (start + 1) % keys.length;

  const ready: GeminiKeyEntry[] = [];
  const coolingDown: GeminiKeyEntry[] = [];

  for (const entry of rotated) {
    const until = slotCooldownUntil.get(entry.slot) ?? 0;
    if (until > now) {
      coolingDown.push(entry);
    } else {
      ready.push(entry);
    }
  }

  // Try healthy keys first; still fall back to cooled keys before giving up completely
  return [...ready, ...coolingDown];
}

function classifyErrorCooldown(err: unknown): {
  reason: string;
  cooldownMs: number;
} {
  const message =
    err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  const status =
    typeof err === "object" && err !== null && "status" in err
      ? Number((err as { status?: unknown }).status)
      : undefined;

  if (
    status === 429 ||
    message.includes("429") ||
    message.includes("rate limit") ||
    message.includes("quota") ||
    message.includes("resource_exhausted")
  ) {
    return { reason: "rate_limit_or_quota", cooldownMs: 60_000 };
  }

  if (
    status === 401 ||
    status === 403 ||
    message.includes("api key not valid") ||
    message.includes("permission_denied") ||
    message.includes("unauthenticated") ||
    message.includes("invalid api key")
  ) {
    return { reason: "auth_or_invalid_key", cooldownMs: 300_000 };
  }

  return { reason: "transient_or_parse_failure", cooldownMs: 15_000 };
}

const EVALUATION_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    score: {
      type: "integer",
      description: "Overall evaluation score from 0 to 100.",
    },
    summary: {
      type: "string",
      description:
        "2-sentence encouraging, clear summary in simple English explaining the score.",
    },
    whatIsRight: {
      type: "array",
      items: { type: "string" },
      description:
        "1 to 4 clear bullet points describing what the learner explained accurately.",
    },
    whatIsMissing: {
      type: "array",
      items: { type: "string" },
      description:
        "1 to 4 clear bullet points describing missing concepts or inaccuracies (or a note if nothing is missing).",
    },
    howToImprove: {
      type: "array",
      items: { type: "string" },
      description:
        "1 to 4 actionable next steps in simple English to improve the answer.",
    },
    idealHint: {
      type: "string",
      description:
        "A short, friendly 1-2 sentence mentor tip or tiny Python code hint.",
    },
    criteriaScores: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          score: { type: "integer" },
          matched: { type: "boolean" },
        },
        required: ["id", "score", "matched"],
      },
    },
  },
  required: [
    "score",
    "summary",
    "whatIsRight",
    "whatIsMissing",
    "howToImprove",
    "idealHint",
    "criteriaScores",
  ],
};

interface RawGeminiEvaluation {
  score?: unknown;
  summary?: unknown;
  whatIsRight?: unknown;
  whatIsMissing?: unknown;
  howToImprove?: unknown;
  idealHint?: unknown;
  criteriaScores?: unknown;
}

function sanitizeStringList(value: unknown, fallback: string): string[] {
  if (!Array.isArray(value)) return [fallback];
  const cleaned = value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter((item) => item.length > 0)
    .slice(0, 5);
  return cleaned.length > 0 ? cleaned : [fallback];
}

function parseAndValidateOutput(
  rawText: string | null | undefined,
  question: QuestionItem,
  slot: number
): EvaluationResult {
  if (!rawText || typeof rawText !== "string") {
    throw new Error("Empty model output_text");
  }

  const stripped = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const parsed = JSON.parse(stripped) as RawGeminiEvaluation;

  const rawCriteria = Array.isArray(parsed.criteriaScores)
    ? parsed.criteriaScores
    : [];

  const criteriaBreakdown: CriterionScore[] = question.criteria.map(
    (criterion, index) => {
      const found =
        rawCriteria.find(
          (item) =>
            typeof item === "object" &&
            item !== null &&
            (item as { id?: unknown }).id === criterion.id
        ) ?? rawCriteria[index];

      const rawCriterionScore =
        typeof found === "object" &&
        found !== null &&
        typeof (found as { score?: unknown }).score === "number"
          ? Number((found as { score: number }).score)
          : 0;

      const clampedScore = Math.max(
        0,
        Math.min(criterion.weight, Math.round(rawCriterionScore))
      );

      const matchedFlag =
        typeof found === "object" &&
        found !== null &&
        typeof (found as { matched?: unknown }).matched === "boolean"
          ? Boolean((found as { matched: boolean }).matched)
          : clampedScore >= Math.round(criterion.weight * 0.6);

      return {
        id: criterion.id,
        label: criterion.label,
        matched: matchedFlag,
        score: clampedScore,
        maxScore: criterion.weight,
      };
    }
  );

  const sumCriteria = criteriaBreakdown.reduce((acc, c) => acc + c.score, 0);
  const rawOverall =
    typeof parsed.score === "number" && Number.isFinite(parsed.score)
      ? Math.round(parsed.score)
      : sumCriteria;

  const finalScore = Math.max(0, Math.min(100, rawOverall));
  const verdict = resolveVerdict(finalScore);

  const summary =
    typeof parsed.summary === "string" && parsed.summary.trim().length > 0
      ? parsed.summary.trim()
      : `Your answer scored ${finalScore}/100 (${verdict}).`;

  const idealHint =
    typeof parsed.idealHint === "string" && parsed.idealHint.trim().length > 0
      ? parsed.idealHint.trim()
      : question.idealApproachSummary;

  return {
    score: finalScore,
    verdict,
    summary,
    whatIsRight: sanitizeStringList(
      parsed.whatIsRight,
      "You made an effort to address the Python prompt."
    ),
    whatIsMissing: sanitizeStringList(
      parsed.whatIsMissing,
      finalScore >= 85
        ? "No major gaps—all core rubric points were addressed."
        : "Some rubric concepts still need clearer explanation."
    ),
    howToImprove: sanitizeStringList(
      parsed.howToImprove,
      "Add a short Python code example to illustrate your explanation."
    ),
    criteriaBreakdown,
    idealHint,
    evaluatedBy: "gemini-ai",
    keySlotUsed: slot,
    timestamp: new Date().toISOString(),
  };
}

export async function evaluateWithGeminiFailover(params: {
  module: LearningModule;
  question: QuestionItem;
  answer: string;
  keys: GeminiKeyEntry[];
}): Promise<EvaluationResult> {
  const { module, question, answer, keys } = params;
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;

  const orderedKeys = buildAttemptOrder(keys);
  const attemptedSlots: number[] = [];

  const criteriaSpec = question.criteria
    .map(
      (c) =>
        `- id: "${c.id}" | label: "${c.label}" | maxScore: ${c.weight} points`
    )
    .join("\n");

  const systemInstruction = [
    "You are Rubric's friendly, precise Python mentor.",
    "Evaluate the learner's open-ended Python answer using clear, simple, encouraging English.",
    "Avoid dense academic jargon when plain English works better.",
    "Grade strictly but fairly against the provided rubric criteria so criterion scores sum close to the overall 0-100 score.",
    "If the learner's answer is gibberish, off-topic, or way too short, give a low score (0-20) and gently explain what to include.",
    "Return valid JSON matching the requested schema.",
  ].join(" ");

  const promptInput = [
    `Track: ${module.parentTrackTitle}`,
    `Sub-module: ${module.title}`,
    `Question Title: ${question.title}`,
    `Question Prompt: ${question.prompt}`,
    question.codeContext ? `Code Context:\n${question.codeContext}` : "",
    `Rubric Criteria (total = 100 points):\n${criteriaSpec}`,
    `Reference Ideal Summary: ${question.idealApproachSummary}`,
    `---`,
    `Learner's Submitted Answer:\n${answer.trim()}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  for (const entry of orderedKeys) {
    attemptedSlots.push(entry.slot);
    try {
      const ai = new GoogleGenAI({ apiKey: entry.apiKey });
      const interaction = await ai.interactions.create({
        model,
        system_instruction: systemInstruction,
        input: promptInput,
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: EVALUATION_RESPONSE_SCHEMA,
        },
      });

      const result = parseAndValidateOutput(
        interaction.output_text,
        question,
        entry.slot
      );

      // Clear any previous cooldown on this key slot
      slotCooldownUntil.delete(entry.slot);
      return result;
    } catch (err) {
      const { reason, cooldownMs } = classifyErrorCooldown(err);
      slotCooldownUntil.set(entry.slot, Date.now() + cooldownMs);
      console.warn(
        `[Rubric Gemini Failover] Key slot #${entry.slot} failed (${reason}). Rotating to next key if available.`
      );
    }
  }

  throw new AllGeminiKeysFailedError(
    "All configured Gemini API keys failed or hit rate limits.",
    attemptedSlots
  );
}
