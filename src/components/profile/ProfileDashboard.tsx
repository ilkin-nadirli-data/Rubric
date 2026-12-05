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
      {/* Account Status Card */}
      <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-[#111827] via-[#162033] to-[#111827] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 shadow-emerald-glow">
              <User className="h-7 w-7" />
            </div>
            <div>
              {user ? (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
                      {user.name}
                    </h1>
                    <span className="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                      {user.isDemo ? "Demo Account" : "Active Learner"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-400">{user.email}</p>
                  <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    {isSupabaseBacked || user.storageMode === "supabase" ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 font-medium text-emerald-300">
                        <Cloud className="h-3.5 w-3.5" />
                        <span>Cloud Synced via Supabase</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-0.5 font-medium text-cyan-300">
                        <Database className="h-3.5 w-3.5" />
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
                  <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
                    Guest Learner Progress
                  </h1>
                  <p className="mt-1.5 max-w-xl text-sm text-slate-300">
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
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 px-4 py-2.5 text-xs font-semibold text-[#090D16] shadow-emerald-glow transition-all hover:brightness-110 sm:text-sm"
                >
                  <span>Continue Python Basics</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#090D16] px-4 py-2.5 text-xs font-semibold text-slate-300 transition-colors hover:border-rose-500/40 hover:text-rose-300 sm:text-sm"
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
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 px-4 py-2.5 text-xs font-semibold text-[#090D16] shadow-emerald-glow transition-all hover:brightness-110 sm:text-sm"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Create Free Account</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal("signin")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#090D16] px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-600 hover:text-white sm:text-sm"
                >
                  <LogIn className="h-4 w-4 text-cyan-400" />
                  <span>Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={signInDemo}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-400/10 px-4 py-2.5 text-xs font-semibold text-cyan-300 transition-colors hover:bg-cyan-400/20 hover:text-white sm:text-sm"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>1-Click Demo Account</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* 4 Key Metrics Row */}
        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-slate-800 pt-6 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-800 bg-[#090D16]/85 p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Target className="h-4 w-4 text-emerald-400" />
              <span>Overall Track Score</span>
            </div>
            <div className="mt-1.5 font-mono text-2xl font-extrabold text-emerald-400">
              {trackStats.scoreOutOf100}
              <span className="text-sm font-normal text-slate-500"> / 100</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#090D16]/85 p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <CheckCircle2 className="h-4 w-4 text-cyan-400" />
              <span>Questions Answered</span>
            </div>
            <div className="mt-1.5 font-mono text-2xl font-extrabold text-white">
              {trackStats.answeredQuestions}
              <span className="text-sm font-normal text-slate-500">
                {" "}
                / {trackStats.totalQuestions}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#090D16]/85 p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Trophy className="h-4 w-4 text-amber-400" />
              <span>100% Badges Unlocked</span>
            </div>
            <div className="mt-1.5 font-mono text-2xl font-extrabold text-amber-300">
              {trackStats.completedSubModules}
              <span className="text-sm font-normal text-slate-500">
                {" "}
                / {trackStats.totalSubModules}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#090D16]/85 p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Award className="h-4 w-4 text-emerald-400" />
              <span>Track Completion</span>
            </div>
            <div className="mt-1.5 font-mono text-2xl font-extrabold text-cyan-300">
              {trackStats.completionPercent}%
            </div>
          </div>
        </div>
      </div>

      {/* Practice Weak Spot Recommendation Card */}
      {weakSpot && (
        <div className="mt-7 flex flex-col justify-between gap-4 rounded-2xl border border-cyan-400/35 bg-gradient-to-r from-[#111827] via-[#162033] to-[#111827] p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-400/15 text-cyan-300">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                Recommended Next Step • Practice Weak Spot
              </div>
              <h2 className="mt-0.5 text-base font-bold text-white sm:text-lg">
                {weakSpot.moduleTitle} (Task {weakSpot.questionNumber})
              </h2>
              <p className="mt-0.5 text-xs text-slate-300 sm:text-sm">
                {weakSpot.reason}
              </p>
            </div>
          </div>

          <Link
            href={`/modules/${weakSpot.moduleSlug}?q=${weakSpot.questionNumber}`}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-2.5 text-xs font-bold text-[#090D16] transition-all hover:brightness-110 sm:text-sm"
          >
            <span>Practice Weak Spot</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {/* Master Track Badge */}
      <div className="mt-10">
        <h2 className="mb-4 text-xl font-bold text-white">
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
            <h2 className="text-xl font-bold text-white">
              Sub-Module Completion Badges ({trackStats.totalSubModules})
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Every badge displays your name, completion percentage, and 0–100
              sub-module score—and can be downloaded as a PNG certificate or
              copied to share!
            </p>
          </div>
          <div className="text-xs text-slate-400">
            Tiers: <strong className="text-amber-300">Mastery (90+)</strong> •{" "}
            <strong className="text-emerald-300">Proficient (75+)</strong> •{" "}
            <strong className="text-cyan-300">Explorer (50+)</strong>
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
