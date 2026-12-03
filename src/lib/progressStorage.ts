"use client";

import {
  BadgeTier,
  EvaluationResult,
  LearningModule,
  LearningTrack,
  ModuleProgressSummary,
} from "@/types/rubric";

const ACCOUNTS_KEY = "rubric_accounts_v2";
const ACTIVE_USER_KEY = "rubric_active_user_v2";
const PROGRESS_PREFIX = "rubric_progress_v2:";
const GUEST_ID = "guest";

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
  isDemo?: boolean;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  isDemo?: boolean;
}

export interface StoredQuestionProgress {
  bestScore: number;
  lastScore: number;
  attempts: number;
  lastAnswer: string;
  lastResult?: EvaluationResult;
  lastEvaluatedAt: string;
}

export type ProgressMap = Record<string, StoredQuestionProgress>;

export interface TrackProgressSummary {
  trackSlug: string;
  trackTitle: string;
  badgeTitle: string;
  answeredQuestions: number;
  totalQuestions: number;
  completedSubModules: number;
  totalSubModules: number;
  completionPercent: number;
  scoreOutOf100: number;
  totalAttempts: number;
  isCompleted: boolean;
  badgeTier: BadgeTier;
  subModuleSummaries: ModuleProgressSummary[];
}

export async function hashPassword(
  password: string,
  salt: string
): Promise<string> {
  const input = `${salt}:${password}`;
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await window.crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  // Fallback deterministic hash if SubtleCrypto is unavailable
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return `fallback_${Math.abs(hash)}`;
}

export function readStoredAccounts(): UserAccount[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as UserAccount[]) : [];
  } catch {
    return [];
  }
}

export function writeStoredAccounts(accounts: UserAccount[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors
  }
}

export function readActiveLocalUser(): PublicUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ACTIVE_USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PublicUser;
  } catch {
    return null;
  }
}

export function writeActiveLocalUser(user: PublicUser | null): void {
  if (typeof window === "undefined") return;
  try {
    if (!user) {
      window.localStorage.removeItem(ACTIVE_USER_KEY);
    } else {
      window.localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(user));
    }
  } catch {
    // Ignore
  }
}

function progressStorageKey(userId?: string | null): string {
  return `${PROGRESS_PREFIX}${userId || GUEST_ID}`;
}

export function readProgressMap(userId?: string | null): ProgressMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(progressStorageKey(userId));
    if (!raw) return {};
    return JSON.parse(raw) as ProgressMap;
  } catch {
    return {};
  }
}

export function writeProgressMap(
  userId: string | null | undefined,
  map: ProgressMap
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      progressStorageKey(userId),
      JSON.stringify(map)
    );
  } catch {
    // Ignore
  }
}

export function recordQuestionAttempt(params: {
  userId?: string | null;
  questionId: string;
  answer: string;
  result: EvaluationResult;
}): ProgressMap {
  const { userId, questionId, answer, result } = params;
  const current = readProgressMap(userId);
  const existing = current[questionId];

  const updated: ProgressMap = {
    ...current,
    [questionId]: {
      bestScore: Math.max(existing?.bestScore ?? 0, result.score),
      lastScore: result.score,
      attempts: (existing?.attempts ?? 0) + 1,
      lastAnswer: answer,
      lastResult: result,
      lastEvaluatedAt: result.timestamp || new Date().toISOString(),
    },
  };

  writeProgressMap(userId, updated);
  return updated;
}

/**
 * Merges any guest progress into a newly signed-up or signed-in user's progress
 * so learners never lose answers submitted before creating an account.
 */
export function mergeGuestProgressIntoUser(userId: string): ProgressMap {
  const guestMap = readProgressMap(GUEST_ID);
  const userMap = readProgressMap(userId);

  if (Object.keys(guestMap).length === 0) {
    return userMap;
  }

  const merged: ProgressMap = { ...userMap };
  for (const [qId, guestEntry] of Object.entries(guestMap)) {
    const existing = merged[qId];
    if (!existing) {
      merged[qId] = guestEntry;
    } else {
      merged[qId] = {
        bestScore: Math.max(existing.bestScore, guestEntry.bestScore),
        lastScore:
          guestEntry.lastEvaluatedAt > existing.lastEvaluatedAt
            ? guestEntry.lastScore
            : existing.lastScore,
        attempts: existing.attempts + guestEntry.attempts,
        lastAnswer:
          guestEntry.lastEvaluatedAt > existing.lastEvaluatedAt
            ? guestEntry.lastAnswer
            : existing.lastAnswer,
        lastResult:
          guestEntry.lastEvaluatedAt > existing.lastEvaluatedAt
            ? guestEntry.lastResult
            : existing.lastResult,
        lastEvaluatedAt:
          guestEntry.lastEvaluatedAt > existing.lastEvaluatedAt
            ? guestEntry.lastEvaluatedAt
            : existing.lastEvaluatedAt,
      };
    }
  }

  writeProgressMap(userId, merged);
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(progressStorageKey(GUEST_ID));
  }
  return merged;
}

export function resolveBadgeTier(
  answeredCount: number,
  totalQuestions: number,
  scoreOutOf100: number
): BadgeTier {
  if (answeredCount <= 0) return "Locked";
  if (answeredCount < totalQuestions) return "In Progress";
  if (scoreOutOf100 >= 90) return "Mastery";
  if (scoreOutOf100 >= 75) return "Proficient";
  if (scoreOutOf100 >= 50) return "Explorer";
  return "Finisher";
}

export function computeModuleProgress(
  module: LearningModule,
  progressMap: ProgressMap
): ModuleProgressSummary {
  const totalQuestions = module.questions.length;
  let answeredCount = 0;
  let sumBestScores = 0;
  let totalAttempts = 0;

  for (const q of module.questions) {
    const entry = progressMap[q.id];
    if (entry && entry.attempts > 0) {
      answeredCount += 1;
      sumBestScores += entry.bestScore;
      totalAttempts += entry.attempts;
    }
  }

  const completionPercent =
    totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  const scoreOutOf100 =
    totalQuestions > 0 ? Math.round(sumBestScores / totalQuestions) : 0;

  const answeredAverage =
    answeredCount > 0 ? Math.round(sumBestScores / answeredCount) : 0;

  const isCompleted = totalQuestions > 0 && answeredCount === totalQuestions;
  const badgeTier = resolveBadgeTier(
    answeredCount,
    totalQuestions,
    scoreOutOf100
  );

  return {
    moduleSlug: module.slug,
    moduleTitle: module.title,
    badgeTitle: module.badgeTitle,
    badgeDescription: module.badgeDescription,
    answeredCount,
    totalQuestions,
    completionPercent,
    scoreOutOf100,
    answeredAverage,
    totalAttempts,
    isCompleted,
    badgeTier,
  };
}

export function computeTrackProgress(
  track: LearningTrack,
  progressMap: ProgressMap
): TrackProgressSummary {
  const subModuleSummaries = track.subModules.map((mod) =>
    computeModuleProgress(mod, progressMap)
  );

  const totalQuestions = subModuleSummaries.reduce(
    (sum, s) => sum + s.totalQuestions,
    0
  );
  const answeredQuestions = subModuleSummaries.reduce(
    (sum, s) => sum + s.answeredCount,
    0
  );
  const completedSubModules = subModuleSummaries.filter(
    (s) => s.isCompleted
  ).length;
  const totalSubModules = subModuleSummaries.length;
  const totalAttempts = subModuleSummaries.reduce(
    (sum, s) => sum + s.totalAttempts,
    0
  );

  const completionPercent =
    totalQuestions > 0
      ? Math.round((answeredQuestions / totalQuestions) * 100)
      : 0;

  const scoreOutOf100 =
    totalSubModules > 0
      ? Math.round(
          subModuleSummaries.reduce((sum, s) => sum + s.scoreOutOf100, 0) /
            totalSubModules
        )
      : 0;

  const isCompleted =
    totalQuestions > 0 && answeredQuestions === totalQuestions;

  const badgeTier = resolveBadgeTier(
    answeredQuestions,
    totalQuestions,
    scoreOutOf100
  );

  return {
    trackSlug: track.slug,
    trackTitle: track.title,
    badgeTitle: track.badgeTitle,
    answeredQuestions,
    totalQuestions,
    completedSubModules,
    totalSubModules,
    completionPercent,
    scoreOutOf100,
    totalAttempts,
    isCompleted,
    badgeTier,
    subModuleSummaries,
  };
}
