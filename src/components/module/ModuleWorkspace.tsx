"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Code2,
  FileText,
  HelpCircle,
  History,
  Lightbulb,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  UserPlus,
} from "lucide-react";
import {
  AttemptRecord,
  EvaluationResult,
  EvaluationVerdict,
  LearningModule,
} from "@/types/rubric";
import { ModuleIcon } from "@/components/ui/ModuleIcon";
import { PythonSandboxRunner } from "@/components/module/PythonSandboxRunner";
import { useAuthProgress } from "@/context/AuthProgressContext";
import {
  emitEvaluationReaction,
  emitTypingEncouragement,
} from "@/lib/companionReactions";
import { computeModuleProgress } from "@/lib/progressStorage";
import { getTaskLearningSupport } from "@/lib/taskSupport";
import { cn } from "@/lib/utils";

interface ModuleWorkspaceProps {
  module: LearningModule;
  prevModule?: { slug: string; title: string };
  nextModule?: { slug: string; title: string };
}

const verdictBadgeStyles: Record<EvaluationVerdict, string> = {
  Excellent: "border-[#1A8F5C] bg-[#1A8F5C] text-[#FFFFFF]",
  Good: "border-[#1A8F5C]/30 bg-[#DDF0E4] text-[#137A4E]",
  "Needs Practice": "border-[#D9A441]/45 bg-[#FEF7E6] text-[#7A4F00]",
  "Getting Started": "border-[#D9534F]/35 bg-[#FDF3F2] text-[#B42318]",
};

function formatAttemptTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function ModuleWorkspace({
  module,
  prevModule,
  nextModule,
}: ModuleWorkspaceProps) {
  const searchParams = useSearchParams();
  const { user, progress, saveEvaluation, openAuthModal } = useAuthProgress();

  const [activeIndex, setActiveIndex] = useState(0);
  const [draftAnswers, setDraftAnswers] = useState<Record<string, string>>({});
  const [sessionResults, setSessionResults] = useState<
    Record<string, EvaluationResult | null>
  >({});
  const [hintTierByQuestion, setHintTierByQuestion] = useState<
    Record<string, 0 | 1 | 2>
  >({});
  const [selectedAttemptId, setSelectedAttemptId] = useState<string | null>(
    null
  );
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const typingDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTypingEncourageAtRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (typingDebounceRef.current) {
        clearTimeout(typingDebounceRef.current);
      }
    };
  }, []);

  // Respect `?q=1..5` query param when jumping directly to a question
  useEffect(() => {
    const qParam = Number(searchParams.get("q"));
    if (
      Number.isInteger(qParam) &&
      qParam >= 1 &&
      qParam <= module.questions.length
    ) {
      setActiveIndex(qParam - 1);
    }
  }, [searchParams, module.questions.length]);

  const activeQuestion = module.questions[activeIndex];
  const storedEntry = progress[activeQuestion.id];
  const taskSupport = getTaskLearningSupport(module, activeQuestion);
  const activeHintTier = hintTierByQuestion[activeQuestion.id] ?? 0;

  // Reset selected past attempt whenever active question changes
  useEffect(() => {
    setSelectedAttemptId(null);
  }, [activeQuestion.id]);

  const currentAnswer =
    draftAnswers[activeQuestion.id] !== undefined
      ? draftAnswers[activeQuestion.id]
      : (storedEntry?.lastAnswer ?? "");

  // Auto-expand solution textarea height smoothly to fit content
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const nextHeight = Math.min(480, Math.max(176, el.scrollHeight));
    el.style.height = `${nextHeight}px`;
  }, [currentAnswer, activeQuestion.id]);

  const attemptHistory: AttemptRecord[] = storedEntry?.history ?? [];
  const inspectedAttempt = selectedAttemptId
    ? attemptHistory.find((a) => a.id === selectedAttemptId) ?? null
    : null;

  const latestResult =
    sessionResults[activeQuestion.id] !== undefined
      ? sessionResults[activeQuestion.id]
      : (storedEntry?.lastResult ?? null);

  const displayedResult = inspectedAttempt
    ? inspectedAttempt.result
    : latestResult;

  const modStats = computeModuleProgress(module, progress);

  const wordCount = currentAnswer.trim()
    ? currentAnswer.trim().split(/\s+/).length
    : 0;

  async function handleCheckAnswer() {
    if (!currentAnswer.trim()) {
      setErrorMsg("Please write your solution before checking.");
      return;
    }

    setErrorMsg(null);
    setSelectedAttemptId(null);
    setIsEvaluating(true);

    try {
      const response = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moduleSlug: module.slug,
          questionId: activeQuestion.id,
          answer: currentAnswer,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMsg(data?.error ?? "Something went wrong during evaluation.");
        return;
      }

      const evaluation = data as EvaluationResult;
      setSessionResults((prev) => ({
        ...prev,
        [activeQuestion.id]: evaluation,
      }));
      saveEvaluation({
        moduleSlug: module.slug,
        questionId: activeQuestion.id,
        answer: currentAnswer,
        result: evaluation,
      });
      emitEvaluationReaction(evaluation.score);
    } catch {
      setErrorMsg("Could not reach the evaluation server. Please try again.");
    } finally {
      setIsEvaluating(false);
    }
  }

  function handleResetEditor() {
    setErrorMsg(null);
    setSelectedAttemptId(null);
    setDraftAnswers((prev) => ({
      ...prev,
      [activeQuestion.id]: "",
    }));
    setSessionResults((prev) => ({
      ...prev,
      [activeQuestion.id]: null,
    }));
  }

  const firstAttemptScore =
    attemptHistory.length >= 2 ? attemptHistory[0].score : null;
  const latestAttemptScore =
    attemptHistory.length >= 2
      ? attemptHistory[attemptHistory.length - 1].score
      : null;
  const scoreDelta =
    firstAttemptScore !== null && latestAttemptScore !== null
      ? latestAttemptScore - firstAttemptScore
      : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Top Breadcrumb & Prev/Next Sub-Module Navigation */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/tracks/${module.parentTrackSlug}`}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E2E7DF] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#141816] transition-colors hover:border-[#1A8F5C] hover:bg-[#F8FAF6] sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4 text-[#1A8F5C]" />
            <span>{module.parentTrackTitle}</span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          {prevModule && (
            <Link
              href={`/modules/${prevModule.slug}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E7DF] bg-[#FFFFFF] px-3 py-2 text-xs text-[#1D231F] transition-colors hover:border-[#CFD8CA] hover:bg-[#F8FAF6] hover:text-[#141816]"
              title={prevModule.title}
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#647068]" />
              <span className="hidden sm:inline">Prev Sub-Module</span>
            </Link>
          )}
          {nextModule && (
            <Link
              href={`/modules/${nextModule.slug}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E7DF] bg-[#FFFFFF] px-3 py-2 text-xs text-[#1D231F] transition-colors hover:border-[#1A8F5C] hover:bg-[#F8FAF6] hover:text-[#141816]"
              title={nextModule.title}
            >
              <span className="hidden sm:inline">Next Sub-Module</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#1A8F5C]" />
            </Link>
          )}
        </div>
      </div>

      {/* Sub-Module Header + Live 0-100 Score & Custom Completion Badge */}
      <div className="mb-8 rounded-2xl border border-[#E2E7DF] bg-gradient-to-br from-[#FFFFFF] via-[#FFFFFF] to-[#E8F0E2]/70 p-6 shadow-sage-card sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#1A8F5C]/25 bg-[#DDF0E4] text-[#1A8F5C]">
              <ModuleIcon name={module.iconName} className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-mono font-semibold uppercase tracking-wider text-[#1A8F5C]">
                  Sub-Module {String(module.order).padStart(2, "0")}
                </span>
                <span className="text-[#CFD8CA]">•</span>
                <span className="text-[#647068]">{module.parentTrackTitle}</span>
                <span className="rounded-full border border-[#E2E7DF] bg-[#F8FAF6] px-2.5 py-0.5 text-[11px] font-medium text-[#1D231F]">
                  {module.difficulty}
                </span>
              </div>
              <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#141816] sm:text-3xl">
                {module.title}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#647068]">
                {module.longDescription}
              </p>
            </div>
          </div>

          {/* Sub-Module 100-Pt Score & Badge Widget — Deep Charcoal-Green */}
          <div className="flex shrink-0 flex-col gap-2.5 rounded-2xl border border-[#1D231F] bg-[#141816] p-4 lg:min-w-[260px]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#FFFFFF]">
                {modStats.isCompleted ? (
                  <Trophy className="h-4 w-4 text-[#38C184]" />
                ) : (
                  <Award className="h-4 w-4 text-[#38C184]" />
                )}
                <span>{module.badgeTitle}</span>
              </div>
              <span
                className={cn(
                  "rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-bold",
                  modStats.isCompleted
                    ? "border-[#1A8F5C] bg-[#1A8F5C] text-[#FFFFFF]"
                    : "border-[#28312B] bg-[#1D231F] text-[#F4F7F5]"
                )}
              >
                {modStats.completionPercent}% Completed
              </span>
            </div>

            <div className="flex items-baseline justify-between text-xs text-[#A5B3AA]">
              <span>
                {modStats.answeredCount}/{modStats.totalQuestions} answered •{" "}
                <strong className="text-[#FFFFFF]">{modStats.badgeTier}</strong>
              </span>
              <span className="font-mono text-sm font-bold text-[#38C184]">
                {modStats.scoreOutOf100}/100
              </span>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#1D231F]">
              <div
                className="h-full rounded-full bg-[#1A8F5C] transition-all duration-500"
                style={{ width: `${modStats.completionPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Celebratory Banner when Sub-Module Reaches 100% Completed */}
        {modStats.isCompleted && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1A8F5C]/35 bg-[#DDF0E4] px-4 py-3 text-xs text-[#141816]">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 shrink-0 text-[#1A8F5C]" />
              <span>
                <strong>Badge Unlocked: {module.badgeTitle}</strong> (
                {modStats.badgeTier} Tier • 100% Completed • Module Score:{" "}
                {modStats.scoreOutOf100}/100)
              </span>
            </div>
            <Link
              href="/profile"
              className="font-semibold text-[#137A4E] underline underline-offset-2 hover:text-[#141816]"
            >
              Download or Share Badge on Profile →
            </Link>
          </div>
        )}

        {/* 5 Question Selector Tabs — Active Emerald Pill */}
        <div className="mt-7 grid grid-cols-1 gap-2.5 border-t border-[#E2E7DF] pt-6 sm:grid-cols-2 lg:grid-cols-5">
          {module.questions.map((q, idx) => {
            const isActive = idx === activeIndex;
            const qStats = progress[q.id];
            const bestScore = qStats?.bestScore;

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setErrorMsg(null);
                }}
                className={cn(
                  "flex items-center justify-between rounded-xl border px-3.5 py-3 text-left transition-all duration-200",
                  isActive
                    ? "border-[#137A4E] bg-[#1A8F5C] text-[#FFFFFF] shadow-emerald-glow"
                    : "border-[#E2E7DF] bg-[#FFFFFF] text-[#1D231F] hover:border-[#CFD8CA] hover:bg-[#F8FAF6] hover:text-[#141816]"
                )}
              >
                <div className="min-w-0 pr-2">
                  <div
                    className={cn(
                      "font-mono text-[11px] font-semibold uppercase tracking-wider",
                      isActive ? "text-[#DDF0E4]" : "text-[#1A8F5C]"
                    )}
                  >
                    Task {q.number}
                  </div>
                  <div className="truncate text-xs font-medium">{q.title}</div>
                </div>

                {bestScore !== undefined && (qStats?.attempts ?? 0) > 0 ? (
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[11px] font-semibold",
                      isActive
                        ? "border-[#FFFFFF]/30 bg-[#137A4E] text-[#FFFFFF]"
                        : "border-[#1A8F5C]/30 bg-[#DDF0E4] text-[#137A4E]"
                    )}
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    {bestScore}
                  </span>
                ) : (
                  <span
                    className={cn(
                      "h-2 w-2 shrink-0 rounded-full",
                      isActive ? "bg-[#DDF0E4]" : "bg-[#CFD8CA]"
                    )}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Question & Answer Workspace */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeQuestion.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}
          className="space-y-6"
        >
          {/* Question Prompt Card + 2-Tier Progressive Hints */}
          <div className="rounded-2xl border border-[#E2E7DF] bg-[#FFFFFF] p-6 shadow-sage-card sm:p-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1A8F5C]/25 bg-[#DDF0E4] px-3 py-1 font-mono text-xs font-semibold text-[#137A4E]">
                  Task {activeQuestion.number} of {module.questions.length}
                </span>
                <span className="text-xs text-[#647068]">
                  Write your Python code, bug fix, or traced output
                </span>
              </div>

              {/* Need a Hint? 2-Tier Toggle */}
              <button
                type="button"
                onClick={() => {
                  setHintTierByQuestion((prev) => {
                    const current = prev[activeQuestion.id] ?? 0;
                    const nextTier = current === 0 ? 1 : current;
                    return { ...prev, [activeQuestion.id]: nextTier };
                  });
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors",
                  activeHintTier > 0
                    ? "border-[#141816] bg-[#141816] text-[#FFFFFF]"
                    : "border-[#CFD8CA] bg-[#F8FAF6] text-[#141816] hover:border-[#1A8F5C] hover:bg-[#DDF0E4]/50"
                )}
              >
                <HelpCircle
                  className={cn(
                    "h-3.5 w-3.5",
                    activeHintTier > 0 ? "text-[#38C184]" : "text-[#1A8F5C]"
                  )}
                />
                <span>
                  {activeHintTier === 0
                    ? "Need a Hint?"
                    : `Hint Level ${activeHintTier}/2 Active`}
                </span>
              </button>
            </div>

            <h2 className="text-xl font-bold text-[#141816] sm:text-2xl">
              {activeQuestion.title}
            </h2>

            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#1D231F] sm:text-base">
              {activeQuestion.prompt}
            </p>

            {activeQuestion.codeContext && (
              <div className="mt-5 overflow-x-auto rounded-xl border border-[#1D231F] bg-[#141816] p-4">
                <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-[#A5B3AA]">
                  <span>snippet.py</span>
                  <span>Python 3</span>
                </div>
                <pre className="font-mono text-xs leading-relaxed text-[#DDF0E4] sm:text-sm">
                  <code>{activeQuestion.codeContext}</code>
                </pre>
              </div>
            )}

            {/* Progressive 2-Tier Hint Drawer */}
            <AnimatePresence>
              {activeHintTier >= 1 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-5 overflow-hidden"
                >
                  <div className="space-y-3 rounded-xl border border-[#1A8F5C]/30 bg-[#E8F0E2]/70 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#137A4E]">
                        <Lightbulb className="h-4 w-4 text-[#1A8F5C]" />
                        <span>Level 1 Hint — Concept & Approach Nudge</span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setHintTierByQuestion((prev) => ({
                            ...prev,
                            [activeQuestion.id]: 0,
                          }))
                        }
                        className="text-[11px] font-medium text-[#647068] hover:text-[#141816]"
                      >
                        Hide Hints
                      </button>
                    </div>

                    <p className="text-xs leading-relaxed text-[#141816] sm:text-sm">
                      {taskSupport.level1Hint}
                    </p>

                    {activeHintTier === 1 ? (
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            setHintTierByQuestion((prev) => ({
                              ...prev,
                              [activeQuestion.id]: 2,
                            }))
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#137A4E] bg-[#1A8F5C] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#137A4E]"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Reveal Level 2 Hint (Step-by-Step Structure)</span>
                        </button>
                      </div>
                    ) : (
                      <div className="border-t border-[#CFD8CA] pt-3">
                        <div className="mb-2 flex items-center gap-2 text-xs font-bold text-[#141816]">
                          <Sparkles className="h-3.5 w-3.5 text-[#1A8F5C]" />
                          <span>
                            Level 2 Hint — Step-by-Step Structural Clues
                          </span>
                        </div>
                        <ul className="space-y-1.5 text-xs leading-relaxed text-[#1D231F] sm:text-sm">
                          {taskSupport.level2Steps.map((step, sIdx) => (
                            <li key={sIdx} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1A8F5C]" />
                              <span>{step}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-5 border-t border-[#E2E7DF] pt-4">
              <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-[#1D231F]">
                <Target className="h-3.5 w-3.5 text-[#1A8F5C]" />
                <span>What the Rubric Looks For (100 Points Total):</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {activeQuestion.expectedFocus.map((focusItem) => (
                  <span
                    key={focusItem}
                    className="rounded-lg border border-[#E2E7DF] bg-[#F8FAF6] px-3 py-1.5 text-xs text-[#141816]"
                  >
                    {focusItem}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive In-Browser Python 3 Sandbox & Test Runner */}
          <PythonSandboxRunner
            questionId={activeQuestion.id}
            starterCode={taskSupport.sandboxStarterCode}
            isOutputPrediction={taskSupport.isOutputPrediction}
            testCases={taskSupport.testCases}
            solutionDraft={currentAnswer}
            onSendToSolution={(code) => {
              setErrorMsg(null);
              setDraftAnswers((prev) => ({
                ...prev,
                [activeQuestion.id]: code,
              }));
            }}
          />

          {/* Answer Input Card */}
          <div className="rounded-2xl border border-[#E2E7DF] bg-[#FFFFFF] p-6 shadow-sage-card sm:p-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <label
                  htmlFor="rubric-answer-input"
                  className="text-sm font-semibold text-[#141816]"
                >
                  Your Solution
                </label>
                {storedEntry && storedEntry.attempts > 0 && (
                  <span className="rounded-md border border-[#E2E7DF] bg-[#F8FAF6] px-2 py-0.5 font-mono text-[11px] text-[#1D231F]">
                    Attempts: {storedEntry.attempts} • Best:{" "}
                    {storedEntry.bestScore}/100
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {currentAnswer.length > 0 && (
                  <button
                    type="button"
                    onClick={handleResetEditor}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E2E7DF] bg-[#F8FAF6] px-2.5 py-1 text-xs text-[#647068] transition-colors hover:border-[#CFD8CA] hover:text-[#141816]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>

            <textarea
              ref={textareaRef}
              id="rubric-answer-input"
              rows={7}
              value={currentAnswer}
              onChange={(e) => {
                const nextVal = e.target.value;
                setErrorMsg(null);
                setDraftAnswers((prev) => ({
                  ...prev,
                  [activeQuestion.id]: nextVal,
                }));

                // Debounced & politely throttled companion encouragement ("Keep going!")
                if (typingDebounceRef.current) {
                  clearTimeout(typingDebounceRef.current);
                }
                if (nextVal.trim().length >= 14) {
                  typingDebounceRef.current = setTimeout(() => {
                    const now = Date.now();
                    if (now - lastTypingEncourageAtRef.current >= 16_000) {
                      lastTypingEncourageAtRef.current = now;
                      emitTypingEncouragement();
                    }
                  }, 850);
                }
              }}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                  e.preventDefault();
                  handleCheckAnswer();
                  return;
                }
                if (e.key === "Tab") {
                  e.preventDefault();
                  const target = e.currentTarget;
                  const start = target.selectionStart;
                  const end = target.selectionEnd;
                  const updated =
                    currentAnswer.slice(0, start) +
                    "    " +
                    currentAnswer.slice(end);
                  setDraftAnswers((prev) => ({
                    ...prev,
                    [activeQuestion.id]: updated,
                  }));
                  requestAnimationFrame(() => {
                    target.selectionStart = start + 4;
                    target.selectionEnd = start + 4;
                  });
                }
              }}
              placeholder="Write your Python solution, bug fix, or traced output here..."
              spellCheck={false}
              className="w-full resize-y rounded-xl border border-[#CFD8CA] bg-[#F8FAF6] p-4 font-mono text-sm leading-relaxed text-[#141816] placeholder:font-sans placeholder:text-[#647068]/75 focus:border-[#1A8F5C] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#1A8F5C]/20"
            />

            {errorMsg && (
              <p className="mt-2.5 text-xs font-medium text-[#B42318]">
                {errorMsg}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#647068]">
                <span>{wordCount} words</span>
                <span className="text-[#CFD8CA]">•</span>
                <span className="hidden sm:inline">
                  Submit:{" "}
                  <kbd className="rounded border border-[#CFD8CA] bg-[#F8FAF6] px-1.5 py-0.5 font-mono text-[11px] text-[#141816]">
                    Ctrl + Enter
                  </kbd>
                </span>

                {/* Inline Previous / Next Task Switcher */}
                <div className="flex items-center gap-1.5 pl-1">
                  <button
                    type="button"
                    disabled={activeIndex === 0}
                    onClick={() => {
                      setActiveIndex((prev) => Math.max(0, prev - 1));
                      setErrorMsg(null);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E2E7DF] bg-[#F8FAF6] px-2.5 py-1 text-xs text-[#1D231F] transition-colors hover:border-[#CFD8CA] hover:text-[#141816] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ArrowLeft className="h-3 w-3" />
                    <span>Prev Task</span>
                  </button>
                  <button
                    type="button"
                    disabled={activeIndex === module.questions.length - 1}
                    onClick={() => {
                      setActiveIndex((prev) =>
                        Math.min(module.questions.length - 1, prev + 1)
                      );
                      setErrorMsg(null);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E2E7DF] bg-[#F8FAF6] px-2.5 py-1 text-xs text-[#1D231F] transition-colors hover:border-[#CFD8CA] hover:text-[#141816] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <span>Next Task</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                disabled={isEvaluating}
                onClick={handleCheckAnswer}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1A8F5C] px-6 py-3 text-sm font-semibold text-[#FFFFFF] shadow-emerald-glow transition-all duration-200 hover:bg-[#137A4E] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isEvaluating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Evaluating Answer...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>Check Answer</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Attempt History & Score Progression Timeline */}
          {attemptHistory.length > 0 && (
            <div className="rounded-2xl border border-[#E2E7DF] bg-[#FFFFFF] p-5 shadow-sage-card sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <History className="h-4 w-4 text-[#1A8F5C]" />
                  <h3 className="text-sm font-bold text-[#141816]">
                    Attempt History & Score Progression
                  </h3>
                  <span className="rounded-full border border-[#E2E7DF] bg-[#F8FAF6] px-2.5 py-0.5 font-mono text-[11px] text-[#647068]">
                    {attemptHistory.length}{" "}
                    {attemptHistory.length === 1 ? "attempt" : "attempts"}
                  </span>
                </div>

                {scoreDelta !== null && (
                  <div
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-semibold",
                      scoreDelta > 0
                        ? "border-[#1A8F5C]/30 bg-[#DDF0E4] text-[#137A4E]"
                        : "border-[#E2E7DF] bg-[#F8FAF6] text-[#1D231F]"
                    )}
                  >
                    <TrendingUp className="h-3.5 w-3.5 text-[#1A8F5C]" />
                    <span>
                      Attempt 1: {firstAttemptScore}/100 → Latest:{" "}
                      {latestAttemptScore}/100 (
                      {scoreDelta >= 0 ? `+${scoreDelta}` : scoreDelta} pts)
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                {attemptHistory.map((att, idx) => {
                  const isSelected = inspectedAttempt
                    ? inspectedAttempt.id === att.id
                    : idx === attemptHistory.length - 1;
                  return (
                    <button
                      key={att.id}
                      type="button"
                      onClick={() =>
                        setSelectedAttemptId(
                          idx === attemptHistory.length - 1 ? null : att.id
                        )
                      }
                      className={cn(
                        "inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs transition-all",
                        isSelected
                          ? "border-[#137A4E] bg-[#1A8F5C] text-[#FFFFFF]"
                          : "border-[#E2E7DF] bg-[#F8FAF6] text-[#1D231F] hover:border-[#CFD8CA] hover:text-[#141816]"
                      )}
                    >
                      <span
                        className={cn(
                          "font-mono font-semibold",
                          isSelected ? "text-[#DDF0E4]" : "text-[#647068]"
                        )}
                      >
                        #{att.attemptNumber}
                      </span>
                      <span
                        className={cn(
                          "font-mono font-bold",
                          isSelected ? "text-[#FFFFFF]" : "text-[#141816]"
                        )}
                      >
                        {att.score}/100
                      </span>
                      <span
                        className={cn(
                          "hidden text-[11px] sm:inline",
                          isSelected ? "text-[#FFFFFF]/85" : "text-[#647068]"
                        )}
                      >
                        {formatAttemptTime(att.timestamp)}
                      </span>
                    </button>
                  );
                })}
              </div>

              {inspectedAttempt && (
                <div className="mt-4 rounded-xl border border-[#1D231F] bg-[#141816] p-4">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#DDF0E4]">
                      Viewing Past Submission — Attempt #
                      {inspectedAttempt.attemptNumber} (
                      {formatAttemptTime(inspectedAttempt.timestamp)})
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setDraftAnswers((prev) => ({
                            ...prev,
                            [activeQuestion.id]: inspectedAttempt.answer,
                          }));
                          setSelectedAttemptId(null);
                        }}
                        className="rounded-lg border border-[#137A4E] bg-[#1A8F5C] px-2.5 py-1 text-[11px] font-semibold text-[#FFFFFF] hover:bg-[#137A4E]"
                      >
                        Restore Draft to Editor
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedAttemptId(null)}
                        className="rounded-lg border border-[#28312B] px-2.5 py-1 text-[11px] text-[#F4F7F5] hover:border-[#38C184]"
                      >
                        Back to Latest Feedback
                      </button>
                    </div>
                  </div>
                  <pre className="max-h-36 overflow-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-[#F4F7F5]">
                    {inspectedAttempt.answer}
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* Structured 3-Part AI Feedback Panel */}
          <AnimatePresence>
            {displayedResult && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="rounded-2xl border border-[#1A8F5C]/40 bg-gradient-to-b from-[#FFFFFF] to-[#F8FAF6] p-6 shadow-emerald-glow sm:p-8"
              >
                {/* Top Summary & 0-100 Score + Code vs Clarity Sub-Scores */}
                <div className="flex flex-col justify-between gap-6 border-b border-[#E2E7DF] pb-6 md:flex-row md:items-center">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E7DF] bg-[#F8FAF6] px-3 py-1 font-mono text-[11px] text-[#141816]">
                        <Sparkles className="h-3.5 w-3.5 text-[#1A8F5C]" />
                        {displayedResult.evaluatedBy === "gemini-ai"
                          ? "Gemini AI Evaluation"
                          : "Rubric Evaluation"}
                      </span>
                      <span
                        className={cn(
                          "rounded-full border px-3 py-1 text-xs font-semibold",
                          verdictBadgeStyles[displayedResult.verdict]
                        )}
                      >
                        {displayedResult.verdict}
                      </span>
                      {inspectedAttempt && (
                        <span className="rounded-full border border-[#1A8F5C]/30 bg-[#DDF0E4] px-3 py-1 font-mono text-[11px] font-semibold text-[#137A4E]">
                          Attempt #{inspectedAttempt.attemptNumber}
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-bold text-[#141816]">
                      Structured Rubric Feedback
                    </h3>
                    <p className="max-w-2xl text-sm leading-relaxed text-[#647068]">
                      {displayedResult.summary}
                    </p>
                    {displayedResult.fallbackReason && (
                      <p className="max-w-2xl rounded-lg border border-[#E2E7DF] bg-[#F8FAF6] px-3 py-1.5 text-xs text-[#647068]">
                        {displayedResult.fallbackReason}
                      </p>
                    )}

                    {/* Separate Code Accuracy & Clarity Dimension Pills */}
                    {(displayedResult.codeAccuracyScore !== undefined ||
                      displayedResult.clarityScore !== undefined) && (
                      <div className="flex flex-wrap items-center gap-2.5 pt-1">
                        {displayedResult.codeAccuracyScore !== undefined && (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#1A8F5C]/30 bg-[#DDF0E4] px-3 py-1.5 text-xs text-[#141816]">
                            <Code2 className="h-3.5 w-3.5 text-[#1A8F5C]" />
                            <span>Code & Logic Accuracy:</span>
                            <strong className="font-mono text-[#137A4E]">
                              {displayedResult.codeAccuracyScore}/100
                            </strong>
                          </span>
                        )}
                        {displayedResult.clarityScore !== undefined && (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#CFD8CA] bg-[#FFFFFF] px-3 py-1.5 text-xs text-[#141816]">
                            <FileText className="h-3.5 w-3.5 text-[#1A8F5C]" />
                            <span>Explanation & Clarity:</span>
                            <strong className="font-mono text-[#137A4E]">
                              {displayedResult.clarityScore}/100
                            </strong>
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Question Score out of 100 — Deep Charcoal-Green Badge */}
                  <div className="flex shrink-0 items-center gap-4 self-start rounded-2xl border border-[#1D231F] bg-[#141816] px-5 py-4 md:self-auto">
                    <div>
                      <div className="text-[11px] font-medium uppercase tracking-wider text-[#A5B3AA]">
                        Answer Score
                      </div>
                      <div className="mt-0.5 flex items-baseline gap-1">
                        <span className="font-mono text-3xl font-extrabold text-[#38C184]">
                          {displayedResult.score}
                        </span>
                        <span className="font-mono text-sm text-[#A5B3AA]">
                          / 100
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Per-Criterion Breakdown Bars */}
                <div className="mt-6 rounded-xl border border-[#E2E7DF] bg-[#F8FAF6] p-4 sm:p-5">
                  <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#647068]">
                    Criterion Breakdown (100-Point Scale)
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {displayedResult.criteriaBreakdown.map((item) => {
                      const pct =
                        item.maxScore > 0
                          ? Math.round((item.score / item.maxScore) * 100)
                          : 0;
                      return (
                        <div
                          key={item.id}
                          className="rounded-lg border border-[#E2E7DF] bg-[#FFFFFF] p-3"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="truncate font-medium text-[#141816]">
                              {item.label}
                            </span>
                            <span
                              className={cn(
                                "font-mono font-semibold",
                                item.matched
                                  ? "text-[#1A8F5C]"
                                  : "text-[#9A6700]"
                              )}
                            >
                              {item.score}/{item.maxScore}
                            </span>
                          </div>
                          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E8F0E2]">
                            <div
                              className={cn(
                                "h-full rounded-full transition-all duration-500",
                                item.matched ? "bg-[#1A8F5C]" : "bg-[#D9A441]"
                              )}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 3 Core Feedback Columns: What's Right, What's Missing, How to Improve */}
                <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
                  {/* 1. What's Right */}
                  <div className="rounded-2xl border border-[#1A8F5C]/35 bg-[#FFFFFF] p-5">
                    <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#137A4E]">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1A8F5C]" />
                      <span>What&apos;s Right</span>
                    </div>
                    <ul className="space-y-2.5 text-sm leading-relaxed text-[#1D231F]">
                      {displayedResult.whatIsRight.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1A8F5C]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* 2. What's Missing */}
                  <div className="rounded-2xl border border-[#D9A441]/40 bg-[#FFFFFF] p-5">
                    <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#8A5A00]">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-[#B7791F]" />
                      <span>What&apos;s Missing</span>
                    </div>
                    <ul className="space-y-2.5 text-sm leading-relaxed text-[#1D231F]">
                      {displayedResult.whatIsMissing.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B7791F]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* 3. How to Improve */}
                  <div className="rounded-2xl border border-[#CFD8CA] bg-[#FFFFFF] p-5">
                    <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#141816]">
                      <Lightbulb className="h-4 w-4 shrink-0 text-[#1A8F5C]" />
                      <span>How to Improve</span>
                    </div>
                    <ul className="space-y-2.5 text-sm leading-relaxed text-[#1D231F]">
                      {displayedResult.howToImprove.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#141816]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Mentor Tip + Next Question / Save Account Prompt */}
                <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-xl border border-[#1D231F] bg-[#141816] px-5 py-4 sm:flex-row sm:items-center">
                  <p className="text-xs leading-relaxed text-[#F4F7F5]">
                    <strong className="text-[#38C184]">Mentor Hint:</strong>{" "}
                    {displayedResult.idealHint}
                  </p>

                  <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                    {!user && (
                      <button
                        type="button"
                        onClick={() => openAuthModal("signup")}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#28312B] bg-[#1D231F] px-3.5 py-2 text-xs font-semibold text-[#F4F7F5] transition-colors hover:border-[#38C184] hover:text-[#FFFFFF]"
                      >
                        <UserPlus className="h-3.5 w-3.5 text-[#38C184]" />
                        <span>Save Score to Account</span>
                      </button>
                    )}

                    {activeIndex < module.questions.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveIndex((prev) => prev + 1);
                          setErrorMsg(null);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#1A8F5C] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#137A4E]"
                      >
                        <span>Next Task</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      nextModule && (
                        <Link
                          href={`/modules/${nextModule.slug}`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#1A8F5C] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#137A4E]"
                        >
                          <span>Next Sub-Module</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      )
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
