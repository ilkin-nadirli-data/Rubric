"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  Target,
  Wand2,
} from "lucide-react";
import {
  EvaluationResult,
  EvaluationVerdict,
  LearningModule,
} from "@/types/rubric";
import { ModuleIcon } from "@/components/ui/ModuleIcon";
import {
  ProgressMap,
  readProgressMap,
  saveQuestionScore,
} from "@/lib/progressStorage";
import { cn } from "@/lib/utils";

interface ModuleWorkspaceProps {
  module: LearningModule;
  prevModule?: { slug: string; title: string };
  nextModule?: { slug: string; title: string };
}

const verdictBadgeStyles: Record<EvaluationVerdict, string> = {
  Əla: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  Yaxşı: "border-cyan-400/40 bg-cyan-400/15 text-cyan-300",
  "İnkişaf Etdirilməli":
    "border-amber-400/40 bg-amber-400/15 text-amber-300",
  Başlanğıc: "border-rose-400/40 bg-rose-400/15 text-rose-300",
};

export function ModuleWorkspace({
  module,
  prevModule,
  nextModule,
}: ModuleWorkspaceProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [answersByQuestion, setAnswersByQuestion] = useState<
    Record<string, string>
  >({});
  const [resultsByQuestion, setResultsByQuestion] = useState<
    Record<string, EvaluationResult>
  >({});
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [progress, setProgress] = useState<ProgressMap>({});

  const activeQuestion = module.questions[activeIndex];
  const currentAnswer = answersByQuestion[activeQuestion.id] ?? "";
  const currentResult = resultsByQuestion[activeQuestion.id] ?? null;

  useEffect(() => {
    setProgress(readProgressMap());
  }, []);

  const wordCount = currentAnswer.trim()
    ? currentAnswer.trim().split(/\s+/).length
    : 0;

  async function handleCheckAnswer() {
    if (!currentAnswer.trim()) {
      setErrorMsg("Cavabı yoxlamaq üçün əvvəlcə fikrinizi daxil edin.");
      return;
    }

    setErrorMsg(null);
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
        setErrorMsg(data?.error ?? "Təhlil zamanı xəta baş verdi.");
        return;
      }

      const evaluation = data as EvaluationResult;
      setResultsByQuestion((prev) => ({
        ...prev,
        [activeQuestion.id]: evaluation,
      }));
      const updatedMap = saveQuestionScore(activeQuestion.id, evaluation.score);
      setProgress(updatedMap);
    } catch {
      setErrorMsg("Serverlə əlaqə zamanı xəta baş verdi. Yenidən cəhd edin.");
    } finally {
      setIsEvaluating(false);
    }
  }

  function handleFillSample() {
    setErrorMsg(null);
    setAnswersByQuestion((prev) => ({
      ...prev,
      [activeQuestion.id]: activeQuestion.sampleStrongAnswer,
    }));
  }

  function handleResetAnswer() {
    setErrorMsg(null);
    setAnswersByQuestion((prev) => ({
      ...prev,
      [activeQuestion.id]: "",
    }));
    setResultsByQuestion((prev) => {
      const copy = { ...prev };
      delete copy[activeQuestion.id];
      return copy;
    });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Üst Geri Qayıdış və Modul Naviqasiyası */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/#modules"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-[#111827] px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-emerald-500/40 hover:text-white sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4 text-emerald-400" />
          <span>Bütün Modullara Qayıt</span>
        </Link>

        <div className="flex items-center gap-2">
          {prevModule && (
            <Link
              href={`/modules/${prevModule.slug}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#111827] px-3 py-2 text-xs text-slate-300 transition-colors hover:border-slate-700 hover:bg-[#162033] hover:text-white"
              title={prevModule.title}
            >
              <ArrowLeft className="h-3.5 w-3.5 text-slate-400" />
              <span className="hidden sm:inline">Əvvəlki Modul</span>
            </Link>
          )}
          {nextModule && (
            <Link
              href={`/modules/${nextModule.slug}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#111827] px-3 py-2 text-xs text-slate-300 transition-colors hover:border-cyan-400/40 hover:bg-[#162033] hover:text-white"
              title={nextModule.title}
            >
              <span className="hidden sm:inline">Növbəti Modul</span>
              <ArrowRight className="h-3.5 w-3.5 text-cyan-400" />
            </Link>
          )}
        </div>
      </div>

      {/* Modul Başlıq Paneli */}
      <div className="mb-8 rounded-2xl border border-slate-800 bg-gradient-to-br from-[#111827] via-[#111827] to-[#162033] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <ModuleIcon name={module.iconName} className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-mono font-semibold uppercase tracking-wider text-emerald-400">
                  Modul {String(module.order).padStart(2, "0")}
                </span>
                <span className="text-slate-600">•</span>
                <span className="text-slate-400">{module.trackLabel}</span>
                <span className="rounded-full border border-slate-700 bg-[#090D16] px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                  {module.difficulty}
                </span>
              </div>
              <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                {module.title}
              </h1>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">
                {module.longDescription}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-1.5 lg:max-w-xs lg:justify-end">
            {module.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-lg border border-slate-800 bg-[#090D16]/80 px-2.5 py-1 font-mono text-xs text-cyan-300"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Sual Seçici Tablar */}
        <div className="mt-7 grid grid-cols-1 gap-3 border-t border-slate-800 pt-6 sm:grid-cols-3">
          {module.questions.map((q, idx) => {
            const isActive = idx === activeIndex;
            const savedScore =
              resultsByQuestion[q.id]?.score ?? progress[q.id]?.bestScore;

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setErrorMsg(null);
                }}
                className={cn(
                  "flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-all duration-200",
                  isActive
                    ? "border-emerald-500/60 bg-[#162033] text-white shadow-emerald-glow"
                    : "border-slate-800 bg-[#090D16]/70 text-slate-400 hover:border-slate-700 hover:bg-[#162033]/60 hover:text-slate-200"
                )}
              >
                <div className="min-w-0 pr-2">
                  <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                    Sual {q.number}
                  </div>
                  <div className="truncate text-xs font-medium sm:text-sm">
                    {q.title}
                  </div>
                </div>

                {savedScore !== undefined && savedScore > 0 ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" />
                    {savedScore}
                  </span>
                ) : (
                  <span className="h-2 w-2 shrink-0 rounded-full bg-slate-700" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Əsas İş Sahəsi: Sual + Cavab Sahəsi */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeQuestion.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}
          className="space-y-6"
        >
          {/* Sual Kartı */}
          <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6 sm:p-7">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 font-mono text-xs font-semibold text-cyan-300">
                Açıq Sual #{activeQuestion.number}
              </span>
              <span className="text-xs text-slate-400">
                Öz sözləriniz və nümunələrlə izah edin
              </span>
            </div>

            <h2 className="text-xl font-bold text-white sm:text-2xl">
              {activeQuestion.title}
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
              {activeQuestion.prompt}
            </p>

            {/* Kod Konteksti (varsa) */}
            {activeQuestion.codeContext && (
              <div className="mt-5 overflow-x-auto rounded-xl border border-slate-800 bg-[#090D16] p-4">
                <div className="mb-2 flex items-center justify-between text-[11px] font-mono text-slate-500">
                  <span>kontekst.py</span>
                  <span>Python 3</span>
                </div>
                <pre className="font-mono text-xs leading-relaxed text-emerald-300 sm:text-sm">
                  <code>{activeQuestion.codeContext}</code>
                </pre>
              </div>
            )}

            {/* Qiymətləndirmə Fokusları */}
            <div className="mt-5 border-t border-slate-800/80 pt-4">
              <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                <Target className="h-3.5 w-3.5 text-emerald-400" />
                <span>Rubrik Nələrə Diqqət Yetirir:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {activeQuestion.expectedFocus.map((focusItem) => (
                  <span
                    key={focusItem}
                    className="rounded-lg border border-slate-800 bg-[#162033] px-3 py-1.5 text-xs text-slate-300"
                  >
                    {focusItem}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Cavab Yazma Kartı */}
          <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6 sm:p-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="rubric-answer-input"
                className="text-sm font-semibold text-slate-100"
              >
                Sizin Cavabınız
              </label>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleFillSample}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-1 text-xs font-medium text-cyan-300 transition-colors hover:bg-cyan-400/20"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  <span>Nümunə Cavabla Sına</span>
                </button>
                {currentAnswer.length > 0 && (
                  <button
                    type="button"
                    onClick={handleResetAnswer}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-[#090D16] px-2.5 py-1 text-xs text-slate-400 transition-colors hover:border-slate-700 hover:text-slate-200"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Təmizlə</span>
                  </button>
                )}
              </div>
            </div>

            <textarea
              id="rubric-answer-input"
              rows={7}
              value={currentAnswer}
              onChange={(e) => {
                setErrorMsg(null);
                setAnswersByQuestion((prev) => ({
                  ...prev,
                  [activeQuestion.id]: e.target.value,
                }));
              }}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                  e.preventDefault();
                  handleCheckAnswer();
                }
              }}
              placeholder="İzahınızı bura yazın... Konseptin iş prinsipini, səbəb-nəticə əlaqəsini və qısa Python nümunəsini daxil edə bilərsiniz."
              className="w-full resize-y rounded-xl border border-slate-800 bg-[#090D16] p-4 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-emerald-500/60 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 sm:text-base"
            />

            {errorMsg && (
              <p className="mt-2.5 text-xs font-medium text-rose-400">
                {errorMsg}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span>{wordCount} söz</span>
                <span className="text-slate-700">•</span>
                <span className="hidden sm:inline">
                  Qısayol:{" "}
                  <kbd className="rounded border border-slate-700 bg-[#090D16] px-1.5 py-0.5 font-mono text-[11px] text-slate-300">
                    Ctrl + Enter
                  </kbd>
                </span>
              </div>

              <button
                type="button"
                disabled={isEvaluating}
                onClick={handleCheckAnswer}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 px-6 py-3 text-sm font-semibold text-[#090D16] shadow-emerald-glow transition-all duration-200 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isEvaluating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Analiz Edilir...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>Cavabı Yoxla</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Strukturlaşdırılmış AI / Rubrik Feedback Paneli */}
          <AnimatePresence>
            {currentResult && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="rounded-2xl border border-emerald-500/30 bg-gradient-to-b from-[#162033] to-[#111827] p-6 shadow-2xl sm:p-8"
              >
                {/* Üst Yekun Bal və Xülasə */}
                <div className="flex flex-col justify-between gap-6 border-b border-slate-800 pb-6 md:flex-row md:items-center">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-[#090D16] px-3 py-1 font-mono text-[11px] text-slate-300">
                        <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                        Rubric AI Analizi
                      </span>
                      <span
                        className={cn(
                          "rounded-full border px-3 py-1 text-xs font-semibold",
                          verdictBadgeStyles[currentResult.verdict]
                        )}
                      >
                        {currentResult.verdict}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-white">
                      Strukturlaşdırılmış Qiymətləndirmə Nəticəsi
                    </h3>
                    <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
                      {currentResult.summary}
                    </p>
                  </div>

                  {/* Bal Göstəricisi */}
                  <div className="flex shrink-0 items-center gap-4 self-start rounded-2xl border border-slate-800 bg-[#090D16]/90 px-5 py-4 md:self-auto">
                    <div>
                      <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                        Rubrik Balı
                      </div>
                      <div className="mt-0.5 flex items-baseline gap-1">
                        <span className="font-mono text-3xl font-extrabold text-emerald-400">
                          {currentResult.score}
                        </span>
                        <span className="font-mono text-sm text-slate-500">
                          / 100
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Meyarlar üzrə Detallı Bal Çubuqları */}
                <div className="mt-6 rounded-xl border border-slate-800 bg-[#090D16]/70 p-4 sm:p-5">
                  <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Meyarlar üzrə Ödənmə Səviyyəsi
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {currentResult.criteriaBreakdown.map((item) => {
                      const pct =
                        item.maxScore > 0
                          ? Math.round((item.score / item.maxScore) * 100)
                          : 0;
                      return (
                        <div
                          key={item.id}
                          className="rounded-lg border border-slate-800/90 bg-[#111827] p-3"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="truncate font-medium text-slate-200">
                              {item.label}
                            </span>
                            <span
                              className={cn(
                                "font-mono font-semibold",
                                item.matched
                                  ? "text-emerald-400"
                                  : "text-amber-400"
                              )}
                            >
                              {item.score}/{item.maxScore}
                            </span>
                          </div>
                          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                            <div
                              className={cn(
                                "h-full rounded-full transition-all duration-500",
                                item.matched ? "bg-emerald-400" : "bg-amber-400"
                              )}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 3 Əsas Feedback Bölməsi: Nə düzdür, Nə çatışmır, Necə yaxşılaşdırmaq olar */}
                <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
                  {/* 1. Nə düzdür */}
                  <div className="rounded-2xl border border-emerald-500/25 bg-[#090D16]/85 p-5">
                    <div className="mb-3 flex items-center gap-2 text-sm font-bold text-emerald-400">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>Nə düzdür</span>
                    </div>
                    <ul className="space-y-2.5 text-sm leading-relaxed text-slate-300">
                      {currentResult.whatIsRight.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* 2. Nə çatışmır */}
                  <div className="rounded-2xl border border-amber-400/25 bg-[#090D16]/85 p-5">
                    <div className="mb-3 flex items-center gap-2 text-sm font-bold text-amber-300">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span>Nə çatışmır</span>
                    </div>
                    <ul className="space-y-2.5 text-sm leading-relaxed text-slate-300">
                      {currentResult.whatIsMissing.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* 3. Necə yaxşılaşdırmaq olar */}
                  <div className="rounded-2xl border border-cyan-400/25 bg-[#090D16]/85 p-5">
                    <div className="mb-3 flex items-center gap-2 text-sm font-bold text-cyan-300">
                      <Lightbulb className="h-4 w-4 shrink-0" />
                      <span>Necə yaxşılaşdırmaq olar</span>
                    </div>
                    <ul className="space-y-2.5 text-sm leading-relaxed text-slate-300">
                      {currentResult.howToImprove.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* İdeal Yanaşma Xatırlatması & Növbəti Sual Keçidi */}
                <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-800 bg-[#111827] px-5 py-4 sm:flex-row sm:items-center">
                  <p className="text-xs leading-relaxed text-slate-400">
                    <strong className="text-cyan-300">Mentor İpucu:</strong>{" "}
                    {currentResult.idealHint}
                  </p>

                  {activeIndex < module.questions.length - 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveIndex((prev) => prev + 1);
                        setErrorMsg(null);
                      }}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-400/10 px-4 py-2 text-xs font-semibold text-cyan-300 transition-colors hover:bg-cyan-400/20 hover:text-white"
                    >
                      <span>Növbəti Suala Keç</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
