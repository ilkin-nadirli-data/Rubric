import { createHash, randomBytes } from "crypto";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { ProgressMap } from "@/lib/progressStorage";
import {
  AttemptRecord,
  EvaluationResult,
  EvaluationVerdict,
} from "@/types/rubric";

function cleanServerEnv(val: string | undefined): string | null {
  if (!val) return null;
  const trimmed = val.trim().replace(/^['"]|['"]$/g, "").trim();
  if (
    !trimmed ||
    trimmed.includes("your-project") ||
    trimmed.includes("your_supabase") ||
    trimmed.includes("replace-with")
  ) {
    return null;
  }
  return trimmed;
}

export function getSupabaseServerConfig(): {
  url: string;
  serviceOrAnonKey: string;
  hasServiceRole: boolean;
} | null {
  const url =
    cleanServerEnv(process.env.NEXT_PUBLIC_SUPABASE_URL) ||
    cleanServerEnv(process.env.SUPABASE_URL);
  const serviceKey = cleanServerEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);
  const anonKey = cleanServerEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  const key = serviceKey || anonKey;
  if (!url || !key || !url.startsWith("http")) {
    return null;
  }

  return {
    url,
    serviceOrAnonKey: key,
    hasServiceRole: Boolean(serviceKey),
  };
}

export function isSupabaseServerConfigured(): boolean {
  return Boolean(getSupabaseServerConfig());
}

export function getSupabaseServerClient(): SupabaseClient | null {
  const cfg = getSupabaseServerConfig();
  if (!cfg) return null;

  return createClient(cfg.url, cfg.serviceOrAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function createPasswordSalt(): string {
  return `salt_${randomBytes(12).toString("hex")}`;
}

export function hashPasswordServer(password: string, salt: string): string {
  return createHash("sha256").update(`${salt}:${password}`).digest("hex");
}

interface DbAttemptRow {
  id: string;
  question_id: string;
  attempt_number: number;
  answer_text: string;
  score: number;
  code_accuracy_score: number | null;
  clarity_score: number | null;
  verdict: string;
  feedback_json: EvaluationResult | null;
  created_at: string;
}

export async function loadUserProgressFromSupabase(
  userId: string
): Promise<ProgressMap> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return {};

  const { data, error } = await supabase
    .from("rubric_question_attempts")
    .select(
      "id, question_id, attempt_number, answer_text, score, code_accuracy_score, clarity_score, verdict, feedback_json, created_at"
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error || !Array.isArray(data)) {
    return {};
  }

  const map: ProgressMap = {};
  for (const row of data as DbAttemptRow[]) {
    const qId = row.question_id;
    const prev = map[qId];
    const verdict = (row.verdict as EvaluationVerdict) || "Getting Started";
    const reconstructedResult: EvaluationResult = row.feedback_json ?? {
      score: row.score,
      codeAccuracyScore: row.code_accuracy_score ?? undefined,
      clarityScore: row.clarity_score ?? undefined,
      verdict,
      summary: `Scored ${row.score}/100 (${verdict}).`,
      whatIsRight: [],
      whatIsMissing: [],
      howToImprove: [],
      criteriaBreakdown: [],
      idealHint: "",
      evaluatedBy: "demo-rubric",
      timestamp: row.created_at,
    };

    const nextHistoryItem: AttemptRecord = {
      id: row.id,
      attemptNumber: (prev?.attempts ?? 0) + 1,
      answer: row.answer_text,
      score: row.score,
      codeAccuracyScore: row.code_accuracy_score ?? undefined,
      clarityScore: row.clarity_score ?? undefined,
      verdict,
      result: reconstructedResult,
      timestamp: row.created_at,
    };

    const nextHistory = [...(prev?.history ?? []), nextHistoryItem].slice(-15);

    map[qId] = {
      bestScore: Math.max(prev?.bestScore ?? 0, row.score),
      lastScore: row.score,
      attempts: (prev?.attempts ?? 0) + 1,
      lastAnswer: row.answer_text,
      lastResult: reconstructedResult,
      lastEvaluatedAt: row.created_at,
      history: nextHistory,
    };
  }

  return map;
}
