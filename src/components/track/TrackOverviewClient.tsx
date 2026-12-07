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
          className="inline-flex items-center gap-2 rounded-xl border border-[#C5D0BC] bg-[#F7F9F5] px-3.5 py-2 text-xs font-medium text-[#171C15] transition-colors hover:border-[#7F996A] hover:bg-[#FFFFFF] sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4 text-[#5A7347]" />
          <span>Back to Home</span>
        </Link>

        <Link
          href="/profile"
          className="inline-flex items-center gap-2 rounded-xl border border-[#171C15] bg-[#171C15] px-3.5 py-2 text-xs font-semibold text-[#F5F7F2] transition-colors hover:bg-[#1F261C] sm:text-sm"
        >
          <Award className="h-4 w-4 text-[#93AB7E]" />
          <span>My Profile &amp; Badges</span>
        </Link>
      </div>

      {/* Parent Track Header + Master Badge */}
      <div className="grid grid-cols-1 gap-6 rounded-3xl border border-[#1F261C] bg-gradient-to-br from-[#171C15] via-[#1F261C] to-[#171C15] p-6 shadow-emerald-glow sm:p-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#7F996A]/45 bg-[#7F996A]/20 px-3 py-1 text-xs font-semibold text-[#DCE4D4]">
            <Layers3 className="h-3.5 w-3.5 text-[#93AB7E]" />
            <span>Parent Track • {track.subtitle}</span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#F5F7F2] sm:text-4xl">
            {track.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#DCE4D4]/85 sm:text-base">
            {track.description}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href={
                weakSpot && trackStats.answeredQuestions > 0
                  ? `/modules/${weakSpot.moduleSlug}?q=${weakSpot.questionNumber}`
                  : `/modules/${track.subModules[0].slug}`
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#93AB7E] px-5 py-3 text-sm font-semibold text-[#171C15] transition-all hover:bg-[#DCE4D4]"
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
                className="inline-flex items-center gap-2 rounded-xl border border-[#34402F] bg-[#1F261C] px-4 py-3 text-sm font-semibold text-[#F5F7F2] transition-colors hover:border-[#93AB7E]/60"
              >
                <span>Sign Up to Save Scores</span>
              </button>
            )}
          </div>

          {weakSpot && trackStats.answeredQuestions > 0 && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#7F996A]/35 bg-[#1F261C] px-3.5 py-2 text-xs text-[#DCE4D4]">
              <Compass className="h-3.5 w-3.5 shrink-0 text-[#93AB7E]" />
              <span>
                Next focus: <strong className="text-[#F5F7F2]">{weakSpot.moduleTitle}</strong> — {weakSpot.reason}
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
        <h2 className="text-xl font-bold text-[#171C15] sm:text-2xl">
          All {track.subModules.length} Sub-Modules ({trackStats.totalQuestions} Questions)
        </h2>

        {track.subModules.map((mod) => {
          const modStats = computeModuleProgress(mod, progress);

          return (
            <div
              key={mod.id}
              className="rounded-2xl border border-[#C5D0BC] bg-[#F7F9F5] p-6 shadow-sage-card transition-colors hover:border-[#7F996A]"
            >
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#7F996A]/40 bg-[#DCE4D4] text-[#2F3E26]">
                    <ModuleIcon name={mod.iconName} className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-semibold text-[#4A603A]">
                        SUB-MODULE {String(mod.order).padStart(2, "0")}
                      </span>
                      <span className="text-[#C5D0BC]">•</span>
                      <span className="inline-flex items-center gap-1 text-[#5C6657]">
                        <Clock className="h-3.5 w-3.5" />
                        {mod.estimatedMinutes} min
                      </span>
                      <span className="rounded-full border border-[#C5D0BC] bg-[#E4EADF] px-2.5 py-0.5 text-[11px] text-[#273024]">
                        {mod.difficulty}
                      </span>
                    </div>

                    <h3 className="mt-1 text-lg font-bold text-[#171C15] sm:text-xl">
                      {mod.title}
                    </h3>
                    <p className="mt-1 max-w-2xl text-sm text-[#5C6657]">
                      {mod.shortDescription}
                    </p>
                  </div>
                </div>

                {/* Score, Badge Pill & Open Button */}
                <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
                  <div className="rounded-xl border border-[#C5D0BC] bg-[#FFFFFF] px-3.5 py-2 text-right">
                    <div className="text-[10px] uppercase tracking-wider text-[#5C6657]">
                      Score
                    </div>
                    <div className="font-mono text-sm font-bold text-[#3B4E2E]">
                      {modStats.scoreOutOf100}/100
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#C5D0BC] bg-[#FFFFFF] px-3.5 py-2">
                    <div className="text-[10px] uppercase tracking-wider text-[#5C6657]">
                      {mod.badgeTitle}
                    </div>
                    <div className="font-mono text-xs font-bold text-[#171C15]">
                      {modStats.completionPercent}% Completed
                    </div>
                  </div>

                  <Link
                    href={`/modules/${mod.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#171C15] bg-[#171C15] px-4 py-2.5 text-xs font-semibold text-[#F5F7F2] transition-colors hover:bg-[#1F261C] sm:text-sm"
                  >
                    <span>Open 5 Questions</span>
                    <ArrowRight className="h-4 w-4 text-[#93AB7E]" />
                  </Link>
                </div>
              </div>

              {/* Direct Jump Pills for Each of the 5 Questions */}
              <div className="mt-5 grid grid-cols-1 gap-2 border-t border-[#C5D0BC]/80 pt-4 sm:grid-cols-2 lg:grid-cols-5">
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
                          ? "border-[#7F996A]/55 bg-[#DCE4D4] text-[#171C15] hover:border-[#4A603A]"
                          : "border-[#C5D0BC] bg-[#FFFFFF] text-[#5C6657] hover:border-[#7F996A] hover:text-[#171C15]"
                      )}
                    >
                      <span className="truncate">
                        <strong className="font-mono text-[#3B4E2E]">
                          Q{q.number}:
                        </strong>{" "}
                        {q.title}
                      </span>
                      {hasAnswered && (
                        <span className="inline-flex shrink-0 items-center gap-0.5 font-mono text-[11px] font-bold text-[#2F3E26]">
                          <CheckCircle2 className="h-3 w-3 text-[#5A7347]" />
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
