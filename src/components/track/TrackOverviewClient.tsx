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
          className="inline-flex items-center gap-2 rounded-xl border border-[#D6DFD2] bg-[#F8FAF7] px-3.5 py-2 text-xs font-medium text-[#16211B] transition-colors hover:border-[#198754]/50 hover:bg-[#E3ECE2] sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4 text-[#198754]" />
          <span>Back to Home</span>
        </Link>

        <Link
          href="/profile"
          className="inline-flex items-center gap-2 rounded-xl border border-[#C6D4C4] bg-[#DCE7DC] px-3.5 py-2 text-xs font-semibold text-[#183326] transition-colors hover:border-[#198754]/50 hover:bg-[#D0DFD0] sm:text-sm"
        >
          <Award className="h-4 w-4 text-[#198754]" />
          <span>My Profile &amp; Badges</span>
        </Link>
      </div>

      {/* Parent Track Header + Master Badge */}
      <div className="grid grid-cols-1 gap-6 rounded-3xl border border-[#D6DFD2] bg-gradient-to-br from-[#F8FAF7] via-[#F5F8F3] to-[#E3ECE2] p-6 shadow-sage-card sm:p-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#198754]/25 bg-[#DCE7DC] px-3 py-1 text-xs font-semibold text-[#183326]">
            <Layers3 className="h-3.5 w-3.5 text-[#198754]" />
            <span>Parent Track • {track.subtitle}</span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#16211B] sm:text-4xl">
            {track.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#4F5E55] sm:text-base">
            {track.description}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href={
                weakSpot && trackStats.answeredQuestions > 0
                  ? `/modules/${weakSpot.moduleSlug}?q=${weakSpot.questionNumber}`
                  : `/modules/${track.subModules[0].slug}`
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#198754] px-5 py-3 text-sm font-semibold text-[#F8FAF7] shadow-emerald-glow transition-all hover:bg-[#157347]"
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
                className="inline-flex items-center gap-2 rounded-xl border border-[#C6D4C4] bg-[#DCE7DC] px-4 py-3 text-sm font-semibold text-[#183326] transition-colors hover:border-[#198754]/50 hover:bg-[#D0DFD0]"
              >
                <span>Sign Up to Save Scores</span>
              </button>
            )}
          </div>

          {weakSpot && trackStats.answeredQuestions > 0 && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#198754]/25 bg-[#DCE7DC] px-3.5 py-2 text-xs text-[#183326]">
              <Compass className="h-3.5 w-3.5 shrink-0 text-[#198754]" />
              <span>
                Next focus: <strong className="text-[#16211B]">{weakSpot.moduleTitle}</strong> — {weakSpot.reason}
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

      {/* Ordered Roadmap of All Sub-Modules & Their 5 Questions */}
      <div className="mt-10 space-y-5">
        <h2 className="text-xl font-bold text-[#16211B] sm:text-2xl">
          All {track.subModules.length} Sub-Modules ({trackStats.totalQuestions} Questions)
        </h2>

        {track.subModules.map((mod) => {
          const modStats = computeModuleProgress(mod, progress);

          return (
            <div
              key={mod.id}
              className="rounded-2xl border border-[#D6DFD2] bg-[#F8FAF7] p-6 shadow-sage-card transition-colors hover:border-[#198754]/50"
            >
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#198754]/25 bg-[#DCE7DC] text-[#198754]">
                    <ModuleIcon name={mod.iconName} className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-semibold text-[#198754]">
                        SUB-MODULE {String(mod.order).padStart(2, "0")}
                      </span>
                      <span className="text-[#C5D1C1]">•</span>
                      <span className="inline-flex items-center gap-1 text-[#4F5E55]">
                        <Clock className="h-3.5 w-3.5" />
                        {mod.estimatedMinutes} min
                      </span>
                      <span className="rounded-full border border-[#C6D4C4] bg-[#E3ECE2] px-2.5 py-0.5 text-[11px] text-[#183326]">
                        {mod.difficulty}
                      </span>
                    </div>

                    <h3 className="mt-1 text-lg font-bold text-[#16211B] sm:text-xl">
                      {mod.title}
                    </h3>
                    <p className="mt-1 max-w-2xl text-sm text-[#4F5E55]">
                      {mod.shortDescription}
                    </p>
                  </div>
                </div>

                {/* Score, Badge Pill & Open Button */}
                <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
                  <div className="rounded-xl border border-[#D6DFD2] bg-[#F5F8F3] px-3.5 py-2 text-right">
                    <div className="text-[10px] uppercase tracking-wider text-[#4F5E55]">
                      Score
                    </div>
                    <div className="font-mono text-sm font-bold text-[#198754]">
                      {modStats.scoreOutOf100}/100
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#D6DFD2] bg-[#F5F8F3] px-3.5 py-2">
                    <div className="text-[10px] uppercase tracking-wider text-[#4F5E55]">
                      {mod.badgeTitle}
                    </div>
                    <div className="font-mono text-xs font-bold text-[#16211B]">
                      {modStats.completionPercent}% Completed
                    </div>
                  </div>

                  <Link
                    href={`/modules/${mod.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#157347] bg-[#198754] px-4 py-2.5 text-xs font-semibold text-[#F8FAF7] transition-colors hover:bg-[#157347] sm:text-sm"
                  >
                    <span>Open 5 Questions</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              {/* Direct Jump Pills for Each of the 5 Questions */}
              <div className="mt-5 grid grid-cols-1 gap-2 border-t border-[#D6DFD2] pt-4 sm:grid-cols-2 lg:grid-cols-5">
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
                          ? "border-[#198754]/35 bg-[#DCE7DC] text-[#16211B] hover:border-[#198754]"
                          : "border-[#D6DFD2] bg-[#F5F8F3] text-[#4F5E55] hover:border-[#C5D1C1] hover:text-[#16211B]"
                      )}
                    >
                      <span className="truncate">
                        <strong className="font-mono text-[#157347]">
                          Q{q.number}:
                        </strong>{" "}
                        {q.title}
                      </span>
                      {hasAnswered && (
                        <span className="inline-flex shrink-0 items-center gap-0.5 font-mono text-[11px] font-bold text-[#183326]">
                          <CheckCircle2 className="h-3 w-3 text-[#198754]" />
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
