"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Compass,
  Layers3,
} from "lucide-react";
import { LearningTrack } from "@/types/rubric";
import { ModuleIcon } from "@/components/ui/ModuleIcon";
import { CustomBadgeCard } from "@/components/ui/CustomBadgeCard";
import { useAuthProgress } from "@/context/AuthProgressContext";
import {
  computeModuleProgress,
  computeTrackProgress,
  getWeakSpotRecommendation,
} from "@/lib/progressStorage";
import { cn } from "@/lib/utils";

export function TrackOverviewClient({ track }: { track: LearningTrack }) {
  const { progress, user, openAuthModal } = useAuthProgress();
  const trackStats = computeTrackProgress(track, progress);
  const weakSpot = getWeakSpotRecommendation(track, progress);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-[#111827] px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-emerald-500/40 hover:text-white sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4 text-emerald-400" />
          <span>Back to Home</span>
        </Link>

        <Link
          href="/profile"
          className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-3.5 py-2 text-xs font-semibold text-cyan-300 transition-colors hover:bg-cyan-400/20 hover:text-white sm:text-sm"
        >
          <Award className="h-4 w-4" />
          <span>My Profile &amp; Badges</span>
        </Link>
      </div>

      {/* Parent Track Header + Master Badge */}
      <div className="grid grid-cols-1 gap-6 rounded-3xl border border-slate-800 bg-gradient-to-br from-[#111827] via-[#162033] to-[#111827] p-6 sm:p-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <Layers3 className="h-3.5 w-3.5 text-emerald-400" />
            <span>Parent Track • {track.subtitle}</span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {track.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            {track.description}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href={
                weakSpot && trackStats.answeredQuestions > 0
                  ? `/modules/${weakSpot.moduleSlug}?q=${weakSpot.questionNumber}`
                  : `/modules/${track.subModules[0].slug}`
              }
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 px-5 py-3 text-sm font-semibold text-[#090D16] shadow-emerald-glow transition-all hover:brightness-110"
            >
              <span>
                {trackStats.answeredQuestions > 0
                  ? "Practice Weak Spot"
                  : "Start Sub-Module 1"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            {!user && (
              <button
                type="button"
                onClick={() => openAuthModal("signup")}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#090D16] px-4 py-3 text-sm font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-white"
              >
                <span>Sign Up to Save Scores</span>
              </button>
            )}
          </div>

          {weakSpot && trackStats.answeredQuestions > 0 && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-cyan-400/25 bg-[#090D16]/80 px-3.5 py-2 text-xs text-slate-300">
              <Compass className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
              <span>
                Next focus: <strong className="text-white">{weakSpot.moduleTitle}</strong> — {weakSpot.reason}
              </span>
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <CustomBadgeCard
            badgeTitle={track.badgeTitle}
            moduleTitle={track.title}
            subtitle={`Complete all ${trackStats.totalSubModules} Python Basics sub-modules (${trackStats.totalQuestions} tasks) to unlock the full track graduate badge.`}
            tier={trackStats.badgeTier}
            completionPercent={trackStats.completionPercent}
            scoreOutOf100={trackStats.scoreOutOf100}
            answeredCount={trackStats.answeredQuestions}
            totalQuestions={trackStats.totalQuestions}
          />
        </div>
      </div>

      {/* Ordered Roadmap of All 7 Sub-Modules & Their 5 Questions */}
      <div className="mt-10 space-y-5">
        <h2 className="text-xl font-bold text-white sm:text-2xl">
          All {track.subModules.length} Sub-Modules ({trackStats.totalQuestions} Questions)
        </h2>

        {track.subModules.map((mod) => {
          const modStats = computeModuleProgress(mod, progress);

          return (
            <div
              key={mod.id}
              className="rounded-2xl border border-slate-800 bg-[#111827] p-6 transition-colors hover:border-slate-700"
            >
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                    <ModuleIcon name={mod.iconName} className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-semibold text-emerald-400">
                        SUB-MODULE {String(mod.order).padStart(2, "0")}
                      </span>
                      <span className="text-slate-600">•</span>
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <Clock className="h-3.5 w-3.5" />
                        {mod.estimatedMinutes} min
                      </span>
                      <span className="rounded-full border border-slate-700 bg-[#090D16] px-2.5 py-0.5 text-[11px] text-slate-300">
                        {mod.difficulty}
                      </span>
                    </div>

                    <h3 className="mt-1 text-lg font-bold text-white sm:text-xl">
                      {mod.title}
                    </h3>
                    <p className="mt-1 max-w-2xl text-sm text-slate-400">
                      {mod.shortDescription}
                    </p>
                  </div>
                </div>

                {/* Score, Badge Pill & Open Button */}
                <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
                  <div className="rounded-xl border border-slate-800 bg-[#090D16] px-3.5 py-2 text-right">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">
                      Score
                    </div>
                    <div className="font-mono text-sm font-bold text-emerald-400">
                      {modStats.scoreOutOf100}/100
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-[#090D16] px-3.5 py-2">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">
                      {mod.badgeTitle}
                    </div>
                    <div className="font-mono text-xs font-bold text-cyan-300">
                      {modStats.completionPercent}% Completed
                    </div>
                  </div>

                  <Link
                    href={`/modules/${mod.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 px-4 py-2.5 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/25 hover:text-white sm:text-sm"
                  >
                    <span>Open 5 Questions</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              {/* Direct Jump Pills for Each of the 5 Questions */}
              <div className="mt-5 grid grid-cols-1 gap-2 border-t border-slate-800/80 pt-4 sm:grid-cols-2 lg:grid-cols-5">
                {mod.questions.map((q) => {
                  const qEntry = progress[q.id];
                  const hasAnswered = Boolean(qEntry && qEntry.attempts > 0);
                  return (
                    <Link
                      key={q.id}
                      href={`/modules/${mod.slug}?q=${q.number}`}
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition-colors",
                        hasAnswered
                          ? "border-emerald-500/30 bg-emerald-500/10 text-slate-200 hover:border-emerald-400/50"
                          : "border-slate-800 bg-[#090D16]/70 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                      )}
                    >
                      <span className="truncate">
                        <strong className="font-mono text-emerald-400">
                          Q{q.number}:
                        </strong>{" "}
                        {q.title}
                      </span>
                      {hasAnswered && (
                        <span className="inline-flex shrink-0 items-center gap-0.5 font-mono text-[11px] font-bold text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          {qEntry.bestScore}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
