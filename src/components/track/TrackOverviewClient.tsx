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
          className="inline-flex items-center gap-2 rounded-xl border border-[#E2E7DF] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#141816] transition-colors hover:border-[#1A8F5C] hover:bg-[#F8FAF6] sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4 text-[#1A8F5C]" />
          <span>Back to Home</span>
        </Link>

        <Link
          href="/profile"
          className="inline-flex items-center gap-2 rounded-xl border border-[#141816] bg-[#141816] px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1D231F] sm:text-sm"
        >
          <Award className="h-4 w-4 text-[#38C184]" />
          <span>My Profile &amp; Badges</span>
        </Link>
      </div>

      {/* Parent Track Header + Master Badge */}
      <div className="grid grid-cols-1 gap-6 rounded-3xl border border-[#CFD8CA] bg-gradient-to-br from-[#FFFFFF] via-[#FFFFFF] to-[#E8F0E2] p-6 shadow-sage-card sm:p-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#1A8F5C]/25 bg-[#DDF0E4] px-3 py-1 text-xs font-semibold text-[#137A4E]">
            <Layers3 className="h-3.5 w-3.5 text-[#1A8F5C]" />
            <span>Parent Track • {track.subtitle}</span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#141816] sm:text-4xl">
            {track.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#647068] sm:text-base">
            {track.description}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href={
                weakSpot && trackStats.answeredQuestions > 0
                  ? `/modules/${weakSpot.moduleSlug}?q=${weakSpot.questionNumber}`
                  : `/modules/${track.subModules[0].slug}`
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#1A8F5C] px-5 py-3 text-sm font-semibold text-[#FFFFFF] shadow-emerald-glow transition-all hover:bg-[#137A4E]"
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
                className="inline-flex items-center gap-2 rounded-xl border border-[#141816] bg-[#141816] px-4 py-3 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1D231F]"
              >
                <span>Sign Up to Save Scores</span>
              </button>
            )}
          </div>

          {weakSpot && trackStats.answeredQuestions > 0 && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#1A8F5C]/25 bg-[#DDF0E4] px-3.5 py-2 text-xs text-[#137A4E]">
              <Compass className="h-3.5 w-3.5 shrink-0 text-[#1A8F5C]" />
              <span>
                Next focus: <strong className="text-[#141816]">{weakSpot.moduleTitle}</strong> — {weakSpot.reason}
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
        <h2 className="text-xl font-bold text-[#141816] sm:text-2xl">
          All {track.subModules.length} Sub-Modules ({trackStats.totalQuestions} Questions)
        </h2>

        {track.subModules.map((mod) => {
          const modStats = computeModuleProgress(mod, progress);

          return (
            <div
              key={mod.id}
              className="rounded-2xl border border-[#E2E7DF] bg-[#FFFFFF] p-6 shadow-sage-card transition-colors hover:border-[#1A8F5C]/50"
            >
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#1A8F5C]/25 bg-[#DDF0E4] text-[#1A8F5C]">
                    <ModuleIcon name={mod.iconName} className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-semibold text-[#1A8F5C]">
                        SUB-MODULE {String(mod.order).padStart(2, "0")}
                      </span>
                      <span className="text-[#CFD8CA]">•</span>
                      <span className="inline-flex items-center gap-1 text-[#647068]">
                        <Clock className="h-3.5 w-3.5" />
                        {mod.estimatedMinutes} min
                      </span>
                      <span className="rounded-full border border-[#E2E7DF] bg-[#F8FAF6] px-2.5 py-0.5 text-[11px] text-[#1D231F]">
                        {mod.difficulty}
                      </span>
                    </div>

                    <h3 className="mt-1 text-lg font-bold text-[#141816] sm:text-xl">
                      {mod.title}
                    </h3>
                    <p className="mt-1 max-w-2xl text-sm text-[#647068]">
                      {mod.shortDescription}
                    </p>
                  </div>
                </div>

                {/* Score, Badge Pill & Open Button */}
                <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
                  <div className="rounded-xl border border-[#E2E7DF] bg-[#F8FAF6] px-3.5 py-2 text-right">
                    <div className="text-[10px] uppercase tracking-wider text-[#647068]">
                      Score
                    </div>
                    <div className="font-mono text-sm font-bold text-[#1A8F5C]">
                      {modStats.scoreOutOf100}/100
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#E2E7DF] bg-[#F8FAF6] px-3.5 py-2">
                    <div className="text-[10px] uppercase tracking-wider text-[#647068]">
                      {mod.badgeTitle}
                    </div>
                    <div className="font-mono text-xs font-bold text-[#141816]">
                      {modStats.completionPercent}% Completed
                    </div>
                  </div>

                  <Link
                    href={`/modules/${mod.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#137A4E] bg-[#1A8F5C] px-4 py-2.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#137A4E] sm:text-sm"
                  >
                    <span>Open 5 Questions</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              {/* Direct Jump Pills for Each of the 5 Questions */}
              <div className="mt-5 grid grid-cols-1 gap-2 border-t border-[#E2E7DF] pt-4 sm:grid-cols-2 lg:grid-cols-5">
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
                          ? "border-[#1A8F5C]/35 bg-[#DDF0E4] text-[#141816] hover:border-[#1A8F5C]"
                          : "border-[#E2E7DF] bg-[#F8FAF6] text-[#647068] hover:border-[#CFD8CA] hover:text-[#141816]"
                      )}
                    >
                      <span className="truncate">
                        <strong className="font-mono text-[#137A4E]">
                          Q{q.number}:
                        </strong>{" "}
                        {q.title}
                      </span>
                      {hasAnswered && (
                        <span className="inline-flex shrink-0 items-center gap-0.5 font-mono text-[11px] font-bold text-[#137A4E]">
                          <CheckCircle2 className="h-3 w-3 text-[#1A8F5C]" />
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
