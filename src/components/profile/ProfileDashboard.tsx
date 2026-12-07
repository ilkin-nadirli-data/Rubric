"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Cloud,
  Compass,
  Database,
  LogIn,
  LogOut,
  Sparkles,
  Target,
  Trophy,
  User,
  UserPlus,
} from "lucide-react";
import { LearningTrack } from "@/types/rubric";
import { CustomBadgeCard } from "@/components/ui/CustomBadgeCard";
import { useAuthProgress } from "@/context/AuthProgressContext";
import {
  computeTrackProgress,
  getWeakSpotRecommendation,
} from "@/lib/progressStorage";

export function ProfileDashboard({ track }: { track: LearningTrack }) {
  const {
    user,
    progress,
    isSupabaseBacked,
    openAuthModal,
    signInDemo,
    signOut,
  } = useAuthProgress();
  const trackStats = computeTrackProgress(track, progress);
  const weakSpot = getWeakSpotRecommendation(track, progress);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Account Status Card — Deep Olive-Charcoal Contrast Surface */}
      <div className="rounded-3xl border border-[#1F261C] bg-gradient-to-br from-[#171C15] via-[#1F261C] to-[#171C15] p-6 shadow-emerald-glow sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#7F996A]/45 bg-[#7F996A]/20 text-[#DCE4D4]">
              <User className="h-7 w-7" />
            </div>
            <div>
              {user ? (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-extrabold text-[#F5F7F2] sm:text-3xl">
                      {user.name}
                    </h1>
                    <span className="rounded-full border border-[#7F996A]/45 bg-[#7F996A]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#DCE4D4]">
                      {user.isDemo ? "Demo Account" : "Active Learner"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#DCE4D4]/80">{user.email}</p>
                  <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#DCE4D4]/75">
                    {isSupabaseBacked || user.storageMode === "supabase" ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7F996A]/50 bg-[#7F996A]/20 px-2.5 py-0.5 font-medium text-[#DCE4D4]">
                        <Cloud className="h-3.5 w-3.5 text-[#93AB7E]" />
                        <span>Cloud Synced via Supabase</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7F996A]/40 bg-[#1F261C] px-2.5 py-0.5 font-medium text-[#DCE4D4]">
                        <Database className="h-3.5 w-3.5 text-[#93AB7E]" />
                        <span>Saved Locally &amp; Session Cookie</span>
                      </span>
                    )}
                    <span>
                      0–100 scores, attempt history, and earned badges stay tied
                      to your account.
                    </span>
                  </p>
                </>
              ) : (
                <>
                  <h1 className="text-2xl font-extrabold text-[#F5F7F2] sm:text-3xl">
                    Guest Learner Progress
                  </h1>
                  <p className="mt-1.5 max-w-xl text-sm text-[#DCE4D4]/85">
                    Create a free account (or launch the 1-click Demo Account)
                    to lock in your 0–100 sub-module scores and keep your custom
                    Python badges tied to your profile.
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {user ? (
              <>
                <Link
                  href={`/tracks/${track.slug}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#93AB7E] px-4 py-2.5 text-xs font-semibold text-[#171C15] transition-all hover:bg-[#DCE4D4] sm:text-sm"
                >
                  <span>Continue Python Basics</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#34402F] bg-[#1F261C] px-4 py-2.5 text-xs font-semibold text-[#DCE4D4] transition-colors hover:border-[#C27067] hover:text-[#F8CECA] sm:text-sm"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuthModal("signup")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#93AB7E] px-4 py-2.5 text-xs font-semibold text-[#171C15] transition-all hover:bg-[#DCE4D4] sm:text-sm"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Create Free Account</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal("signin")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#34402F] bg-[#1F261C] px-4 py-2.5 text-xs font-semibold text-[#F5F7F2] transition-colors hover:border-[#93AB7E] sm:text-sm"
                >
                  <LogIn className="h-4 w-4 text-[#93AB7E]" />
                  <span>Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={signInDemo}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#7F996A]/50 bg-[#7F996A]/20 px-4 py-2.5 text-xs font-semibold text-[#DCE4D4] transition-colors hover:bg-[#7F996A]/30 hover:text-[#F5F7F2] sm:text-sm"
                >
                  <Sparkles className="h-4 w-4 text-[#93AB7E]" />
                  <span>1-Click Demo Account</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* 4 Key Metrics Row */}
        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[#2E3829] pt-6 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#2E3829] bg-[#171C15] p-4">
            <div className="flex items-center gap-2 text-xs text-[#9EB08F]">
              <Target className="h-4 w-4 text-[#93AB7E]" />
              <span>Overall Track Score</span>
            </div>
            <div className="mt-1.5 font-mono text-2xl font-extrabold text-[#93AB7E]">
              {trackStats.scoreOutOf100}
              <span className="text-sm font-normal text-[#7E8C76]"> / 100</span>
            </div>
          </div>

          <div className="rounded-2xl border border-[#2E3829] bg-[#171C15] p-4">
            <div className="flex items-center gap-2 text-xs text-[#9EB08F]">
              <CheckCircle2 className="h-4 w-4 text-[#93AB7E]" />
              <span>Questions Answered</span>
            </div>
            <div className="mt-1.5 font-mono text-2xl font-extrabold text-[#F5F7F2]">
              {trackStats.answeredQuestions}
              <span className="text-sm font-normal text-[#7E8C76]">
                {" "}
                / {trackStats.totalQuestions}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-[#2E3829] bg-[#171C15] p-4">
            <div className="flex items-center gap-2 text-xs text-[#9EB08F]">
              <Trophy className="h-4 w-4 text-[#DCE4D4]" />
              <span>100% Badges Unlocked</span>
            </div>
            <div className="mt-1.5 font-mono text-2xl font-extrabold text-[#DCE4D4]">
              {trackStats.completedSubModules}
              <span className="text-sm font-normal text-[#7E8C76]">
                {" "}
                / {trackStats.totalSubModules}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-[#2E3829] bg-[#171C15] p-4">
            <div className="flex items-center gap-2 text-xs text-[#9EB08F]">
              <Award className="h-4 w-4 text-[#93AB7E]" />
              <span>Track Completion</span>
            </div>
            <div className="mt-1.5 font-mono text-2xl font-extrabold text-[#93AB7E]">
              {trackStats.completionPercent}%
            </div>
          </div>
        </div>
      </div>

      {/* Practice Weak Spot Recommendation Card */}
      {weakSpot && (
        <div className="mt-7 flex flex-col justify-between gap-4 rounded-2xl border border-[#C5D0BC] bg-[#F7F9F5] p-5 shadow-sage-card sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#7F996A]/45 bg-[#DCE4D4] text-[#2F3E26]">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#4A603A]">
                Recommended Next Step • Practice Weak Spot
              </div>
              <h2 className="mt-0.5 text-base font-bold text-[#171C15] sm:text-lg">
                {weakSpot.moduleTitle} (Task {weakSpot.questionNumber})
              </h2>
              <p className="mt-0.5 text-xs text-[#5C6657] sm:text-sm">
                {weakSpot.reason}
              </p>
            </div>
          </div>

          <Link
            href={`/modules/${weakSpot.moduleSlug}?q=${weakSpot.questionNumber}`}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#171C15] px-5 py-2.5 text-xs font-bold text-[#F5F7F2] transition-all hover:bg-[#1F261C] sm:text-sm"
          >
            <span>Practice Weak Spot</span>
            <ArrowRight className="h-4 w-4 text-[#93AB7E]" />
          </Link>
        </div>
      )}

      {/* Master Track Badge */}
      <div className="mt-10">
        <h2 className="mb-4 text-xl font-bold text-[#171C15]">
          Master Track Certificate Badge
        </h2>
        <CustomBadgeCard
          badgeTitle={track.badgeTitle}
          moduleTitle={track.title}
          subtitle={`Awarded for completing all ${trackStats.totalSubModules} sub-modules (${trackStats.totalQuestions} hands-on tasks) in Python Basics. Tier scales with your 0–100 overall score.`}
          tier={trackStats.badgeTier}
          completionPercent={trackStats.completionPercent}
          scoreOutOf100={trackStats.scoreOutOf100}
          answeredCount={trackStats.answeredQuestions}
          totalQuestions={trackStats.totalQuestions}
          href={`/tracks/${track.slug}`}
        />
      </div>

      {/* Sub-Module Badges Grid */}
      <div className="mt-10">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-[#171C15]">
              Sub-Module Completion Badges ({trackStats.totalSubModules})
            </h2>
            <p className="mt-1 text-sm text-[#5C6657]">
              Every badge displays your name, completion percentage, and 0–100
              sub-module score—and can be downloaded as a PNG certificate or
              copied to share!
            </p>
          </div>
          <div className="text-xs text-[#5C6657]">
            Tiers: <strong className="text-[#171C15]">Mastery (90+)</strong> •{" "}
            <strong className="text-[#3B4E2E]">Proficient (75+)</strong> •{" "}
            <strong className="text-[#4A603A]">Explorer (50+)</strong>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {trackStats.subModuleSummaries.map((summary) => (
            <CustomBadgeCard
              key={summary.moduleSlug}
              badgeTitle={summary.badgeTitle}
              moduleTitle={summary.moduleTitle}
              subtitle={summary.badgeDescription}
              tier={summary.badgeTier}
              completionPercent={summary.completionPercent}
              scoreOutOf100={summary.scoreOutOf100}
              answeredCount={summary.answeredCount}
              totalQuestions={summary.totalQuestions}
              href={`/modules/${summary.moduleSlug}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
