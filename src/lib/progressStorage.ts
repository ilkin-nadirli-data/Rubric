"use client";

const STORAGE_KEY = "rubric_progress_v1";

export interface StoredQuestionProgress {
  bestScore: number;
  lastEvaluatedAt: string;
}

export type ProgressMap = Record<string, StoredQuestionProgress>;

export function readProgressMap(): ProgressMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as ProgressMap;
  } catch {
    return {};
  }
}

export function saveQuestionScore(questionId: string, score: number): ProgressMap {
  if (typeof window === "undefined") return {};
  try {
    const current = readProgressMap();
    const prevBest = current[questionId]?.bestScore ?? 0;
    const updated: ProgressMap = {
      ...current,
      [questionId]: {
        bestScore: Math.max(prevBest, score),
        lastEvaluatedAt: new Date().toISOString(),
      },
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return {};
  }
}
