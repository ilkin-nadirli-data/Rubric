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
      {/* Account Status Card — Soft Ivory/Mist Surface */}
      <div className="rounded-3xl border border-[#D6DFD2] bg-gradient-to-br from-[#F8FAF7] via-[#F5F8F3] to-[#E3ECE2] p-6 shadow-sage-card sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#198754]/30 bg-[#DCE7DC] text-[#198754]">
              <User className="h-7 w-7" />
            </div>
            <div>
              {user ? (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-extrabold text-[#16211B] sm:text-3xl">
                      {user.name}
                    </h1>
                    <span className="rounded-full border border-[#198754]/30 bg-[#DCE7DC] px-2.5 py-0.5 text-[11px] font-semibold text-[#183326]">
                      {user.isDemo ? "Demo Account" : "Active Learner"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#4F5E55]">{user.email}</p>
                  <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#4F5E55]">
                    {isSupabaseBacked || user.storageMode === "supabase" ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#198754]/30 bg-[#DCE7DC] px-2.5 py-0.5 font-medium text-[#183326]">
                        <Cloud className="h-3.5 w-3.5 text-[#198754]" />
                        <span>Cloud Synced via Supabase</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C6D4C4] bg-[#E3ECE2] px-2.5 py-0.5 font-medium text-[#183326]">
                        <Database className="h-3.5 w-3.5 text-[#198754]" />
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
                  <h1 className="text-2xl font-extrabold text-[#16211B] sm:text-3xl">
                    Guest Learner Progress
                  </h1>
                  <p className="mt-1.5 max-w-xl text-sm text-[#4F5E55]">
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
                  className="inline-flex items-center gap-2 rounded-xl bg-[#198754] px-4 py-2.5 text-xs font-semibold text-[#F8FAF7] shadow-emerald-glow transition-all hover:bg-[#157347] sm:text-sm"
                >
                  <span>Continue Python Basics</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#D6DFD2] bg-[#F8FAF7] px-4 py-2.5 text-xs font-semibold text-[#4F5E55] transition-colors hover:border-[#C75C52]/45 hover:bg-[#F7EAE8] hover:text-[#8F2D24] sm:text-sm"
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
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#198754] px-4 py-2.5 text-xs font-semibold text-[#F8FAF7] shadow-emerald-glow transition-all hover:bg-[#157347] sm:text-sm"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Create Free Account</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal("signin")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#C6D4C4] bg-[#E3ECE2] px-4 py-2.5 text-xs font-semibold text-[#183326] transition-colors hover:border-[#198754]/50 hover:bg-[#DCE7DC] sm:text-sm"
                >
                  <LogIn className="h-4 w-4 text-[#198754]" />
                  <span>Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={signInDemo}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#C6D4C4] bg-[#DCE7DC] px-4 py-2.5 text-xs font-semibold text-[#183326] transition-colors hover:border-[#198754]/50 hover:bg-[#D0DFD0] sm:text-sm"
                >
                  <Sparkles className="h-4 w-4 text-[#198754]" />
                  <span>1-Click Demo Account</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* 4 Key Metrics Row */}
        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[#D6DFD2] pt-6 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#D6DFD2] bg-[#F8FAF7] p-4">
            <div className="flex items-center gap-2 text-xs text-[#4F5E55]">
              <Target className="h-4 w-4 text-[#198754]" />
              <span>Overall Track Score</span>
            </div>
            <div className="mt-1.5 font-mono text-2xl font-extrabold text-[#198754]">
              {trackStats.scoreOutOf100}
              <span className="text-sm font-normal text-[#4F5E55]"> / 100</span>
            </div>
          </div>

          <div className="rounded-2xl border border-[#D6DFD2] bg-[#F8FAF7] p-4">
            <div className="flex items-center gap-2 text-xs text-[#4F5E55]">
              <CheckCircle2 className="h-4 w-4 text-[#198754]" />
              <span>Questions Answered</span>
            </div>
            <div className="mt-1.5 font-mono text-2xl font-extrabold text-[#16211B]">
              {trackStats.answeredQuestions}
              <span className="text-sm font-normal text-[#4F5E55]">
                {" "}
                / {trackStats.totalQuestions}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-[#D6DFD2] bg-[#F8FAF7] p-4">
            <div className="flex items-center gap-2 text-xs text-[#4F5E55]">
              <Trophy className="h-4 w-4 text-[#198754]" />
              <span>100% Badges Unlocked</span>
            </div>
            <div className="mt-1.5 font-mono text-2xl font-extrabold text-[#16211B]">
              {trackStats.completedSubModules}
              <span className="text-sm font-normal text-[#4F5E55]">
                {" "}
                / {trackStats.totalSubModules}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-[#D6DFD2] bg-[#F8FAF7] p-4">
            <div className="flex items-center gap-2 text-xs text-[#4F5E55]">
              <Award className="h-4 w-4 text-[#198754]" />
              <span>Track Completion</span>
            </div>
            <div className="mt-1.5 font-mono text-2xl font-extrabold text-[#157347]">
              {trackStats.completionPercent}%
            </div>
          </div>
        </div>
      </div>

      {/* Practice Weak Spot Recommendation Card */}
      {weakSpot && (
        <div className="mt-7 flex flex-col justify-between gap-4 rounded-2xl border border-[#198754]/30 bg-gradient-to-r from-[#F8FAF7] via-[#F2F6F0] to-[#DCE7DC] p-5 shadow-sage-card sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#198754]/30 bg-[#DCE7DC] text-[#198754]">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#157347]">
                Recommended Next Step • Practice Weak Spot
              </div>
              <h2 className="mt-0.5 text-base font-bold text-[#16211B] sm:text-lg">
                {weakSpot.moduleTitle} (Task {weakSpot.questionNumber})
              </h2>
              <p className="mt-0.5 text-xs text-[#4F5E55] sm:text-sm">
                {weakSpot.reason}
              </p>
            </div>
          </div>

          <Link
            href={`/modules/${weakSpot.moduleSlug}?q=${weakSpot.questionNumber}`}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#198754] px-5 py-2.5 text-xs font-bold text-[#F8FAF7] shadow-emerald-glow transition-all hover:bg-[#157347] sm:text-sm"
          >
            <span>Practice Weak Spot</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {/* Master Track Badge */}
      <div className="mt-10">
        <h2 className="mb-4 text-xl font-bold text-[#16211B]">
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
            <h2 className="text-xl font-bold text-[#16211B]">
              Sub-Module Completion Badges ({trackStats.totalSubModules})
            </h2>
            <p className="mt-1 text-sm text-[#4F5E55]">
              Every badge displays your name, completion percentage, and 0–100
              sub-module score—and can be downloaded as a PNG certificate or
              copied to share!
            </p>
          </div>
          <div className="text-xs text-[#4F5E55]">
            Tiers: <strong className="text-[#16211B]">Mastery (90+)</strong> •{" "}
            <strong className="text-[#198754]">Proficient (75+)</strong> •{" "}
            <strong className="text-[#157347]">Explorer (50+)</strong>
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
