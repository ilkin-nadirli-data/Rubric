"use client";

export type CompanionMood = "idle" | "encouraging" | "celebrating";

export interface CompanionReactionDetail {
  text: string;
  mood?: CompanionMood;
  durationMs?: number;
}

const COMPANION_EVENT_NAME = "rubric:companion-reaction";

const TYPING_LINES = [
  "Keep going!",
  "Nice thoughts—keep going!",
  "Looking good!",
  "Keep explaining!",
];

const POSITIVE_EVAL_LINES = [
  "That's right!",
  "Spot on!",
  "That's right! Nice work!",
];

let typingLineCursor = 0;
let positiveLineCursor = 0;

export function emitCompanionReaction(detail: CompanionReactionDetail): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<CompanionReactionDetail>(COMPANION_EVENT_NAME, { detail })
  );
}

export function emitTypingEncouragement(): void {
  const text = TYPING_LINES[typingLineCursor % TYPING_LINES.length];
  typingLineCursor += 1;
  emitCompanionReaction({
    text,
    mood: "encouraging",
    durationMs: 3200,
  });
}

export function emitEvaluationReaction(score: number): void {
  if (score >= 60) {
    // Always lead with "That's right!" on first positive evaluation
    const text =
      POSITIVE_EVAL_LINES[positiveLineCursor % POSITIVE_EVAL_LINES.length];
    positiveLineCursor += 1;
    emitCompanionReaction({
      text,
      mood: "celebrating",
      durationMs: 4200,
    });
  } else {
    emitCompanionReaction({
      text: "Good try—keep going!",
      mood: "encouraging",
      durationMs: 3600,
    });
  }
}

export function subscribeCompanionReactions(
  handler: (detail: CompanionReactionDetail) => void
): () => void {
  if (typeof window === "undefined") return () => {};

  const listener = (event: Event) => {
    const custom = event as CustomEvent<CompanionReactionDetail>;
    if (custom.detail?.text) {
      handler(custom.detail);
    }
  };

  window.addEventListener(COMPANION_EVENT_NAME, listener);
  return () => {
    window.removeEventListener(COMPANION_EVENT_NAME, listener);
  };
}
