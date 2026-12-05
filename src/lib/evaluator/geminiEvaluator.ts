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
  envName: string;
  apiKey: string;
}

export type GeminiFailureCategory =
  | "invalid_api_key"
  | "permission_or_billing"
  | "rate_limit_or_quota"
  | "model_zero_quota"
  | "model_not_found"
  | "invalid_request_or_schema"
  | "timeout"
  | "server_or_network"
  | "malformed_output";

export interface GeminiAttemptDiagnostic {
  slot: number;
  envName: string;
  model: string;
  httpStatus?: number;
  googleStatus?: string;
  category: GeminiFailureCategory;
  sanitizedMessage: string;
}

export class AllGeminiKeysFailedError extends Error {
  public readonly attemptedSlots: number[];
  public readonly diagnostics: GeminiAttemptDiagnostic[];
  public readonly userSummary: string;

  constructor(
    message: string,
    attemptedSlots: number[],
    diagnostics: GeminiAttemptDiagnostic[],
    userSummary: string
  ) {
    super(message);
    this.name = "AllGeminiKeysFailedError";
    this.attemptedSlots = attemptedSlots;
    this.diagnostics = diagnostics;
    this.userSummary = userSummary;
  }
}

/**
 * Module-scoped rotation cursor & temporary cooldown tracker across warm serverless invocations.
 */
let roundRobinCursor = 0;
const slotCooldownUntil = new Map<number, number>();

/**
 * Current Gemini models tried in order if a model-specific quota/404 occurs on a valid key.
 * `gemini-3.5-flash-lite` is prioritized first for fast serverless latency and generous Free-Tier RPM,
 * followed by `gemini-4-hydrogen` and `gemini-3.1-flash-lite`.
 */
const DEFAULT_FALLBACK_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-4-hydrogen",
  "gemini-3.1-flash-lite",
] as const;

const PER_ATTEMPT_TIMEOUT_MS = 7_000;

/**
 * Cleans accidental surrounding quotes, `KEY=` prefixes, whitespace, and placeholder strings
 * often pasted into cloud environment variable dashboards.
 */
function sanitizeEnvKeyValue(
  rawValue: string | undefined,
  envName: string
): string | null {
  if (!rawValue) return null;
  let cleaned = rawValue.trim();
  if (!cleaned) return null;

  // Strip accidental `GEMINI_API_KEY_1=...` prefix if pasted with variable name
  if (cleaned.startsWith(`${envName}=`)) {
    cleaned = cleaned.slice(envName.length + 1).trim();
  }

  // Strip surrounding single or double quotes
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }

  if (!cleaned || cleaned.length < 12) return null;

  const lower = cleaned.toLowerCase();
  const placeholderSignals = [
    "your_api_key",
    "your-api-key",
    "your_key",
    "replace-with",
    "replace_me",
    "insert_key",
    "<your",
    "undefined",
    "null",
    "xxxx",
  ];
  if (placeholderSignals.some((token) => lower.includes(token))) {
    return null;
  }

  return cleaned;
}

/**
 * Collects up to 5 primary keys (`GEMINI_API_KEY_1`..`GEMINI_API_KEY_5`),
 * plus `GEMINI_API_KEY` or `GOOGLE_API_KEY` as fallbacks if provided and distinct.
 * Keys are strictly server-side and never exposed to the client or logs.
 */
export function getConfiguredGeminiKeys(): GeminiKeyEntry[] {
  const entries: GeminiKeyEntry[] = [];
  const seenKeys = new Set<string>();

  const candidates: Array<{ slot: number; envName: string; raw?: string }> = [
    { slot: 1, envName: "GEMINI_API_KEY_1", raw: process.env.GEMINI_API_KEY_1 },
    { slot: 2, envName: "GEMINI_API_KEY_2", raw: process.env.GEMINI_API_KEY_2 },
    { slot: 3, envName: "GEMINI_API_KEY_3", raw: process.env.GEMINI_API_KEY_3 },
    { slot: 4, envName: "GEMINI_API_KEY_4", raw: process.env.GEMINI_API_KEY_4 },
    { slot: 5, envName: "GEMINI_API_KEY_5", raw: process.env.GEMINI_API_KEY_5 },
    { slot: 6, envName: "GEMINI_API_KEY", raw: process.env.GEMINI_API_KEY },
    { slot: 7, envName: "GOOGLE_API_KEY", raw: process.env.GOOGLE_API_KEY },
  ];

  for (const item of candidates) {
    const cleaned = sanitizeEnvKeyValue(item.raw, item.envName);
    if (cleaned && !seenKeys.has(cleaned)) {
      seenKeys.add(cleaned);
      entries.push({
        slot: item.slot,
        envName: item.envName,
        apiKey: cleaned,
      });
    }
  }

  return entries;
}

export function getCandidateModels(): string[] {
  const configured = process.env.GEMINI_MODEL?.trim();
  const list: string[] = [];
  if (configured) {
    list.push(configured.replace(/^['"]|['"]$/g, "").trim());
  }
  for (const m of DEFAULT_FALLBACK_MODELS) {
    if (!list.includes(m)) {
      list.push(m);
    }
  }
  return list;
}

function buildAttemptOrder(keys: GeminiKeyEntry[]): GeminiKeyEntry[] {
  if (keys.length <= 1) return [...keys];

  const now = Date.now();
  const start = roundRobinCursor % keys.length;
  const rotated = [...keys.slice(start), ...keys.slice(0, start)];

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

  return [...ready, ...coolingDown];
}

function redactSecretFromText(text: string, secret: string): string {
  if (!text) return "";
  let safe = text;
  if (secret && secret.length >= 6) {
    safe = safe.split(secret).join("[REDACTED_KEY]");
  }
  // Also redact any AIza... style key pattern if echoed by upstream errors
  safe = safe.replace(/AIza[0-9A-Za-z\-_]{15,}/g, "[REDACTED_KEY]");
  return safe.slice(0, 280);
}

/**
 * Unwraps `@google/genai` APIError payloads, including JSON-array error bodies
 * (`[{ "error": { "code": 400, "message": "...", "status": "..." } }]`) where
 * `@google/genai` leaves `err.message` generic (`400 API error occurred: ...`)
 * and stores the real Google RPC error details inside `err.body`.
 */
export function extractGeminiErrorDiagnostics(
  err: unknown,
  entry: GeminiKeyEntry,
  model: string
): {
  diagnostic: GeminiAttemptDiagnostic;
  cooldownMs: number;
  shouldTryNextModelOnSameKey: boolean;
} {
  let httpStatus: number | undefined;
  let googleStatus: string | undefined;
  let extractedMessage = "";

  if (typeof err === "object" && err !== null) {
    const maybeStatus =
      (err as { status?: unknown }).status ??
      (err as { statusCode?: unknown }).statusCode;
    if (typeof maybeStatus === "number" && Number.isFinite(maybeStatus)) {
      httpStatus = maybeStatus;
    }

    const rawBody = (err as { body?: unknown }).body;
    if (typeof rawBody === "string" && rawBody.trim().length > 0) {
      try {
        const parsedBody = JSON.parse(rawBody) as unknown;
        const rootObj = Array.isArray(parsedBody) ? parsedBody[0] : parsedBody;
        if (typeof rootObj === "object" && rootObj !== null) {
          const errObj =
            "error" in rootObj &&
            typeof (rootObj as { error?: unknown }).error === "object" &&
            (rootObj as { error?: unknown }).error !== null
              ? ((rootObj as { error: Record<string, unknown> }).error)
              : (rootObj as Record<string, unknown>);

          if (typeof errObj.message === "string") {
            extractedMessage = errObj.message;
          }
          if (typeof errObj.status === "string") {
            googleStatus = errObj.status;
          }
          if (!httpStatus && typeof errObj.code === "number") {
            httpStatus = errObj.code;
          }
          if (Array.isArray(errObj.details)) {
            const reasons = errObj.details
              .map((d) =>
                typeof d === "object" && d !== null && "reason" in d
                  ? String((d as { reason?: unknown }).reason)
                  : ""
              )
              .filter(Boolean);
            if (reasons.length > 0) {
              extractedMessage = `${extractedMessage} (${reasons.join(", ")})`.trim();
            }
          }
        }
      } catch {
        extractedMessage = rawBody.slice(0, 220);
      }
    }
  }

  if (!extractedMessage) {
    extractedMessage =
      err instanceof Error ? err.message : String(err ?? "Unknown error");
  }

  const sanitizedMessage = redactSecretFromText(extractedMessage, entry.apiKey);
  const lower = `${googleStatus ?? ""} ${sanitizedMessage}`.toLowerCase();

  // 1. Invalid / revoked / malformed API key (often HTTP 400 API_KEY_INVALID or 401)
  if (
    httpStatus === 401 ||
    lower.includes("api_key_invalid") ||
    lower.includes("api key not valid") ||
    lower.includes("api_key_expired") ||
    lower.includes("unauthenticated") ||
    lower.includes("invalid api key")
  ) {
    return {
      diagnostic: {
        slot: entry.slot,
        envName: entry.envName,
        model,
        httpStatus,
        googleStatus,
        category: "invalid_api_key",
        sanitizedMessage,
      },
      cooldownMs: 300_000,
      shouldTryNextModelOnSameKey: false,
    };
  }

  // 2. Model not found / unsupported on endpoint (HTTP 404)
  if (
    httpStatus === 404 ||
    lower.includes("not_found") ||
    lower.includes("is not found") ||
    lower.includes("not supported for")
  ) {
    return {
      diagnostic: {
        slot: entry.slot,
        envName: entry.envName,
        model,
        httpStatus,
        googleStatus,
        category: "model_not_found",
        sanitizedMessage,
      },
      cooldownMs: 0,
      shouldTryNextModelOnSameKey: true,
    };
  }

  // 3. Rate limit or Quota Exhausted (HTTP 429)
  if (
    httpStatus === 429 ||
    lower.includes("429") ||
    lower.includes("rate limit") ||
    lower.includes("quota") ||
    lower.includes("resource_exhausted")
  ) {
    // If a specific frontier model has `limit: 0` on Free Tier, try a lighter model on the same key!
    const isZeroModelQuota =
      lower.includes("limit: 0") || lower.includes("free_tier");
    return {
      diagnostic: {
        slot: entry.slot,
        envName: entry.envName,
        model,
        httpStatus: httpStatus ?? 429,
        googleStatus,
        category: isZeroModelQuota ? "model_zero_quota" : "rate_limit_or_quota",
        sanitizedMessage,
      },
      cooldownMs: isZeroModelQuota ? 5_000 : 60_000,
      shouldTryNextModelOnSameKey: isZeroModelQuota,
    };
  }

  // 4. Permission / billing / region restriction (HTTP 403)
  if (
    httpStatus === 403 ||
    lower.includes("permission_denied") ||
    lower.includes("billing") ||
    lower.includes("location is not supported")
  ) {
    return {
      diagnostic: {
        slot: entry.slot,
        envName: entry.envName,
        model,
        httpStatus: httpStatus ?? 403,
        googleStatus,
        category: "permission_or_billing",
        sanitizedMessage,
      },
      cooldownMs: 120_000,
      shouldTryNextModelOnSameKey: true,
    };
  }

  // 5. Bad Request / Schema rejection (HTTP 400 non-key error)
  if (httpStatus === 400 || lower.includes("invalid_argument")) {
    return {
      diagnostic: {
        slot: entry.slot,
        envName: entry.envName,
        model,
        httpStatus: httpStatus ?? 400,
        googleStatus,
        category: "invalid_request_or_schema",
        sanitizedMessage,
      },
      cooldownMs: 10_000,
      shouldTryNextModelOnSameKey: true,
    };
  }

  // 6. Timeout / Abort
  if (
    lower.includes("timeout") ||
    lower.includes("aborted") ||
    lower.includes("deadline")
  ) {
    return {
      diagnostic: {
        slot: entry.slot,
        envName: entry.envName,
        model,
        httpStatus,
        googleStatus,
        category: "timeout",
        sanitizedMessage,
      },
      cooldownMs: 15_000,
      shouldTryNextModelOnSameKey: false,
    };
  }

  // 7. Malformed model JSON output
  if (
    lower.includes("empty model output") ||
    lower.includes("unexpected token") ||
    lower.includes("json")
  ) {
    return {
      diagnostic: {
        slot: entry.slot,
        envName: entry.envName,
        model,
        httpStatus,
        googleStatus,
        category: "malformed_output",
        sanitizedMessage,
      },
      cooldownMs: 5_000,
      shouldTryNextModelOnSameKey: true,
    };
  }

  // 8. Upstream 5xx or network error
  return {
    diagnostic: {
      slot: entry.slot,
      envName: entry.envName,
      model,
      httpStatus,
      googleStatus,
      category: "server_or_network",
      sanitizedMessage,
    },
    cooldownMs: 15_000,
    shouldTryNextModelOnSameKey: false,
  };
}

function summarizeDiagnosticsForUser(
  diagnostics: GeminiAttemptDiagnostic[]
): string {
  const categories = new Set(diagnostics.map((d) => d.category));

  if (categories.size === 1 && categories.has("invalid_api_key")) {
    return "Configured Gemini API keys were rejected as invalid (check GEMINI_API_KEY_1..5 in Netlify Environment Variables) — graded seamlessly with Rubric's built-in engine.";
  }

  if (
    categories.has("rate_limit_or_quota") ||
    categories.has("model_zero_quota")
  ) {
    return "Gemini AI keys are temporarily at their rate/quota limit — graded seamlessly with Rubric's built-in engine.";
  }

  if (categories.has("permission_or_billing")) {
    return "Gemini API reported a permission or regional restriction on the configured keys — graded seamlessly with Rubric's built-in engine.";
  }

  return "Gemini AI was temporarily unreachable — graded seamlessly with Rubric's built-in engine.";
}

const EVALUATION_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    score: {
      type: "integer",
      description: "Overall evaluation score from 0 to 100.",
    },
    codeAccuracyScore: {
      type: "integer",
      description:
        "Score from 0 to 100 specifically measuring Python syntax, logic, bug-fix, or output-trace accuracy.",
    },
    clarityScore: {
      type: "integer",
      description:
        "Score from 0 to 100 specifically measuring explanation clarity, code readability, and structure.",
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
    "codeAccuracyScore",
    "clarityScore",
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
  codeAccuracyScore?: unknown;
  clarityScore?: unknown;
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
  slot: number,
  modelUsed: string
): EvaluationResult {
  if (!rawText || typeof rawText !== "string") {
    throw new Error("Empty model output_text");
  }

  const stripped = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  // Extract outermost JSON object if the model included surrounding prose
  const firstBrace = stripped.indexOf("{");
  const lastBrace = stripped.lastIndexOf("}");
  const jsonCandidate =
    firstBrace !== -1 && lastBrace > firstBrace
      ? stripped.slice(firstBrace, lastBrace + 1)
      : stripped;

  const parsed = JSON.parse(jsonCandidate) as RawGeminiEvaluation;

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
  const codeAccuracyScore =
    typeof parsed.codeAccuracyScore === "number" &&
    Number.isFinite(parsed.codeAccuracyScore)
      ? Math.max(0, Math.min(100, Math.round(parsed.codeAccuracyScore)))
      : finalScore;
  const clarityScore =
    typeof parsed.clarityScore === "number" &&
    Number.isFinite(parsed.clarityScore)
      ? Math.max(0, Math.min(100, Math.round(parsed.clarityScore)))
      : finalScore;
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
    codeAccuracyScore,
    clarityScore,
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
    modelUsed,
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
  const candidateModels = getCandidateModels();

  const orderedKeys = buildAttemptOrder(keys);
  const attemptedSlots: number[] = [];
  const diagnostics: GeminiAttemptDiagnostic[] = [];

  const criteriaSpec = question.criteria
    .map(
      (c) =>
        `- id: "${c.id}" | label: "${c.label}" | maxScore: ${c.weight} points`
    )
    .join("\n");

  const systemInstruction = [
    "You are Rubric's friendly, precise Python code and problem-solving mentor.",
    "Evaluate the learner's Python coding solution, bug fix, or output-prediction trace using clear, simple, encouraging English.",
    "Score two distinct dimensions in addition to overall score (0-100): codeAccuracyScore (0-100 for Python syntax, logic, edge cases, and output accuracy) and clarityScore (0-100 for readable structure and clear explanation).",
    "Check logic correctness, Python syntax/methods, edge-case handling, and expected output accuracy against the provided rubric criteria so criterion scores sum close to the overall 0-100 score.",
    "Concise, working Python code or an accurate output trace deserves high marks even if brief; off-topic, irrelevant, or meaningless text must receive a low score (0-15) with clear guidance.",
    "Do not give away a copy-paste full solution if major parts are missing—guide the learner with clear next steps.",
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

  // Budget overall wall-clock time (~8.5s) so serverless functions never hit a hard gateway 504
  const overallDeadlineMs = Date.now() + 8_500;

  for (const entry of orderedKeys) {
    if (Date.now() >= overallDeadlineMs && diagnostics.length > 0) {
      break;
    }

    attemptedSlots.push(entry.slot);
    const ai = new GoogleGenAI({ apiKey: entry.apiKey });

    for (const model of candidateModels) {
      const remainingMs = Math.max(
        2_000,
        Math.min(PER_ATTEMPT_TIMEOUT_MS, overallDeadlineMs - Date.now())
      );

      try {
        const interaction = await ai.interactions.create(
          {
            model,
            system_instruction: systemInstruction,
            input: promptInput,
            store: false,
            automatic_continuation: false,
            response_format: {
              type: "text",
              mime_type: "application/json",
              schema: EVALUATION_RESPONSE_SCHEMA,
            },
          },
          {
            timeout: remainingMs,
            maxRetries: 0,
          }
        );

        const result = parseAndValidateOutput(
          interaction.output_text,
          question,
          entry.slot,
          model
        );

        slotCooldownUntil.delete(entry.slot);
        return result;
      } catch (err) {
        const { diagnostic, cooldownMs, shouldTryNextModelOnSameKey } =
          extractGeminiErrorDiagnostics(err, entry, model);

        diagnostics.push(diagnostic);

        console.warn(
          `[Rubric Gemini Failover] Slot #${diagnostic.slot} (${diagnostic.envName}) model="${diagnostic.model}" failed: HTTP ${diagnostic.httpStatus ?? "N/A"} [${diagnostic.category}] ${diagnostic.sanitizedMessage}`
        );

        if (cooldownMs > 0) {
          slotCooldownUntil.set(entry.slot, Date.now() + cooldownMs);
        }

        if (!shouldTryNextModelOnSameKey || Date.now() >= overallDeadlineMs) {
          break;
        }
      }
    }
  }

  const userSummary = summarizeDiagnosticsForUser(diagnostics);

  throw new AllGeminiKeysFailedError(
    `All ${attemptedSlots.length} configured Gemini key(s) failed across ${diagnostics.length} attempt(s).`,
    attemptedSlots,
    diagnostics,
    userSummary
  );
}
