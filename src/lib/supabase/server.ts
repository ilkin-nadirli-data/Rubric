import { createHash, randomBytes } from "crypto";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { ProgressMap } from "@/lib/progressStorage";
import {
  AttemptRecord,
  EvaluationResult,
  EvaluationVerdict,
} from "@/types/rubric";

export type SupabaseKeyRole = "service_role" | "anon" | "unknown";

export interface SupabaseServerConfig {
  url: string;
  urlHost: string;
  activeKey: string;
  anonKey: string | null;
  serviceKey: string | null;
  keyRole: SupabaseKeyRole;
  hasServiceRole: boolean;
  warnings: string[];
}

export interface SupabaseDiagnosticsSummary {
  configured: boolean;
  storageMode: "supabase" | "local";
  hasUrl: boolean;
  urlHost: string | null;
  hasAnonKey: boolean;
  hasServiceRoleKey: boolean;
  effectiveKeyRole: SupabaseKeyRole | "none";
  warnings: string[];
  hint?: string;
}

/**
 * Reads runtime `process.env` dynamically via bracket notation first so Next.js / Webpack
 * build-time `DefinePlugin` inlining of `NEXT_PUBLIC_*` cannot mask variables added or
 * updated later in Netlify's serverless runtime environment.
 */
function readRuntimeEnv(name: string): string | undefined {
  const runtimeEnv = process.env as Record<string, string | undefined>;
  const dynamicVal = runtimeEnv[name];
  if (typeof dynamicVal === "string" && dynamicVal.trim().length > 0) {
    return dynamicVal;
  }
  return undefined;
}

function cleanEnvValue(
  raw: string | undefined,
  candidateNames: string[],
  isUrl = false
): string | null {
  if (!raw) return null;
  let cleaned = raw.trim();
  if (!cleaned) return null;

  // Strip accidental `VAR_NAME=...` prefix if pasted into Netlify dashboard value box
  for (const envName of candidateNames) {
    if (cleaned.startsWith(`${envName}=`)) {
      cleaned = cleaned.slice(envName.length + 1).trim();
    }
  }

  // Strip surrounding single, double, or backtick quotes
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'")) ||
    (cleaned.startsWith("`") && cleaned.endsWith("`"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }

  // Remove accidental embedded line breaks or spaces inside keys/URLs
  cleaned = cleaned.replace(/\s+/g, "");

  const lower = cleaned.toLowerCase();
  if (
    !cleaned ||
    lower === "undefined" ||
    lower === "null" ||
    lower.includes("your-project") ||
    lower.includes("your_supabase") ||
    lower.includes("replace-with") ||
    lower.includes("<your")
  ) {
    return null;
  }

  if (isUrl) {
    // Support bare 20-char Supabase project reference ID if pasted instead of full URL
    if (/^[a-z0-9]{16,24}$/.test(cleaned)) {
      cleaned = `https://${cleaned}.supabase.co`;
    }
    cleaned = cleaned.replace(/\/+$/, "");
    if (!cleaned.startsWith("http://") && !cleaned.startsWith("https://")) {
      return null;
    }
  }

  return cleaned;
}

/**
 * Inspects a Supabase key's non-secret structure (`sb_secret_*`, `sb_publishable_*`,
 * or JWT payload `role` claim) to detect whether it actually has `service_role` privileges
 * or is an `anon` key. Never logs or exposes the key.
 */
export function detectSupabaseKeyRole(key: string | null): SupabaseKeyRole {
  if (!key) return "unknown";
  if (key.startsWith("sb_secret_")) return "service_role";
  if (key.startsWith("sb_publishable_")) return "anon";

  const parts = key.split(".");
  if (parts.length === 3) {
    try {
      const payloadJson = Buffer.from(parts[1], "base64url").toString("utf8");
      const payload = JSON.parse(payloadJson) as { role?: unknown };
      if (payload.role === "service_role") return "service_role";
      if (payload.role === "anon") return "anon";
    } catch {
      return "unknown";
    }
  }

  return "unknown";
}

function extractUrlHost(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return "invalid-url";
  }
}

export function getSupabaseServerConfig(): SupabaseServerConfig | null {
  const urlNames = ["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_URL"];
  const serviceNames = [
    "SUPABASE_SERVICE_ROLE_KEY",
    "SUPABASE_SECRET_KEY",
    "SUPABASE_SERVICE_KEY",
  ];
  const anonNames = [
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "SUPABASE_ANON_KEY",
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  ];

  const rawUrl =
    readRuntimeEnv("NEXT_PUBLIC_SUPABASE_URL") ??
    readRuntimeEnv("SUPABASE_URL") ??
    process.env.NEXT_PUBLIC_SUPABASE_URL;

  const rawService =
    readRuntimeEnv("SUPABASE_SERVICE_ROLE_KEY") ??
    readRuntimeEnv("SUPABASE_SECRET_KEY") ??
    readRuntimeEnv("SUPABASE_SERVICE_KEY");

  const rawAnon =
    readRuntimeEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY") ??
    readRuntimeEnv("SUPABASE_ANON_KEY") ??
    readRuntimeEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY") ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  const url = cleanEnvValue(rawUrl, urlNames, true);
  const serviceCandidate = cleanEnvValue(rawService, serviceNames, false);
  const anonCandidate = cleanEnvValue(rawAnon, anonNames, false);

  if (!url) {
    return null;
  }

  const warnings: string[] = [];
  let verifiedServiceKey: string | null = null;
  let verifiedAnonKey: string | null = anonCandidate;

  if (serviceCandidate) {
    const detected = detectSupabaseKeyRole(serviceCandidate);
    if (detected === "anon") {
      warnings.push(
        "SUPABASE_SERVICE_ROLE_KEY contains an 'anon' / publishable key instead of the 'service_role' secret key. RLS will block unauthenticated server inserts unless replaced with the service_role key."
      );
      if (!verifiedAnonKey) {
        verifiedAnonKey = serviceCandidate;
      }
    } else {
      verifiedServiceKey = serviceCandidate;
    }
  } else {
    warnings.push(
      "SUPABASE_SERVICE_ROLE_KEY is not set in the server runtime environment. Falling back to anon key."
    );
  }

  const activeKey = verifiedServiceKey || verifiedAnonKey;
  if (!activeKey) {
    return null;
  }

  const keyRole = verifiedServiceKey
    ? detectSupabaseKeyRole(verifiedServiceKey) === "anon"
      ? "anon"
      : "service_role"
    : detectSupabaseKeyRole(activeKey);

  return {
    url,
    urlHost: extractUrlHost(url),
    activeKey,
    anonKey: verifiedAnonKey,
    serviceKey: verifiedServiceKey,
    keyRole,
    hasServiceRole: Boolean(verifiedServiceKey && keyRole === "service_role"),
    warnings,
  };
}

export function getSupabaseDiagnosticsSummary(): SupabaseDiagnosticsSummary {
  const cfg = getSupabaseServerConfig();
  if (!cfg) {
    const hasAnyUrl = Boolean(
      readRuntimeEnv("NEXT_PUBLIC_SUPABASE_URL") ||
        readRuntimeEnv("SUPABASE_URL") ||
        process.env.NEXT_PUBLIC_SUPABASE_URL
    );
    return {
      configured: false,
      storageMode: "local",
      hasUrl: hasAnyUrl,
      urlHost: null,
      hasAnonKey: false,
      hasServiceRoleKey: false,
      effectiveKeyRole: "none",
      warnings: [],
      hint: hasAnyUrl
        ? "Supabase URL is present, but both SUPABASE_SERVICE_ROLE_KEY and NEXT_PUBLIC_SUPABASE_ANON_KEY are missing or malformed."
        : "NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL) is not set in the runtime environment. Ensure variables are enabled for Functions + Builds in Netlify and redeploy.",
    };
  }

  return {
    configured: true,
    storageMode: "supabase",
    hasUrl: true,
    urlHost: cfg.urlHost,
    hasAnonKey: Boolean(cfg.anonKey),
    hasServiceRoleKey: cfg.hasServiceRole,
    effectiveKeyRole: cfg.keyRole,
    warnings: cfg.warnings,
    hint: !cfg.hasServiceRole
      ? "Set SUPABASE_SERVICE_ROLE_KEY (with your Supabase service_role / sb_secret_ key) in Netlify Environment Variables so server routes bypass RLS reliably."
      : undefined,
  };
}

export function isSupabaseServerConfigured(): boolean {
  return Boolean(getSupabaseServerConfig());
}

export function getSupabaseServerClient(): SupabaseClient | null {
  const cfg = getSupabaseServerConfig();
  if (!cfg) return null;

  return createClient(cfg.url, cfg.activeKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

/**
 * Creates a request-scoped Supabase client authenticated with a specific user's
 * Supabase Auth JWT (`access_token`) so `auth.uid()` matches `auth_user_id` under RLS
 * even when `SUPABASE_SERVICE_ROLE_KEY` is not configured.
 */
export function createAuthenticatedUserSupabaseClient(
  accessToken: string
): SupabaseClient | null {
  const cfg = getSupabaseServerConfig();
  if (!cfg) return null;
  const baseKey = cfg.anonKey || cfg.activeKey;

  return createClient(cfg.url, baseKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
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
    if (error) {
      console.error(
        "[Rubric Supabase] Failed to load rubric_question_attempts:",
        {
          code: error.code,
          message: error.message,
          hint: error.hint,
        }
      );
    }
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
