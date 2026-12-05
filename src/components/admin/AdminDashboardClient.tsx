"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Award,
  ChevronDown,
  ChevronUp,
  Cloud,
  Database,
  KeyRound,
  Loader2,
  Lock,
  RefreshCw,
  Search,
  ShieldCheck,
  Target,
  Trophy,
  Users,
} from "lucide-react";
import { LearningTrack } from "@/types/rubric";
import type { AdminUserOverview } from "@/app/api/admin/users/route";
import {
  computeTrackProgress,
  readProgressMap,
  readStoredAccounts,
} from "@/lib/progressStorage";
import { cn } from "@/lib/utils";

const ADMIN_SESSION_STORAGE_KEY = "rubric_admin_session_key";

function buildLocalDevicePreviewUsers(
  track: LearningTrack
): AdminUserOverview[] {
  const accounts = readStoredAccounts();
  return accounts.map((acc) => {
    const map = readProgressMap(acc.id);
    const stats = computeTrackProgress(track, map);
    const badges = stats.subModuleSummaries
      .filter((s) => s.isCompleted)
      .map((s) => ({
        badgeSlug: s.moduleSlug,
        badgeTitle: s.badgeTitle,
        badgeTier: s.badgeTier,
        scoreOutOf100: s.scoreOutOf100,
        completionPercent: s.completionPercent,
      }));

    if (stats.isCompleted) {
      badges.unshift({
        badgeSlug: track.slug,
        badgeTitle: track.badgeTitle,
        badgeTier: stats.badgeTier,
        scoreOutOf100: stats.scoreOutOf100,
        completionPercent: stats.completionPercent,
      });
    }

    return {
      id: acc.id,
      name: acc.name,
      email: acc.email,
      isDemo: Boolean(acc.isDemo),
      createdAt: acc.createdAt,
      source: "local-device",
      trackCompletionPercent: stats.completionPercent,
      trackScoreOutOf100: stats.scoreOutOf100,
      answeredQuestions: stats.answeredQuestions,
      totalQuestions: stats.totalQuestions,
      totalAttempts: stats.totalAttempts,
      completedSubModules: stats.completedSubModules,
      totalSubModules: stats.totalSubModules,
      modules: stats.subModuleSummaries.map((s) => ({
        moduleSlug: s.moduleSlug,
        moduleTitle: s.moduleTitle,
        completionPercent: s.completionPercent,
        scoreOutOf100: s.scoreOutOf100,
        answeredCount: s.answeredCount,
        totalQuestions: s.totalQuestions,
        totalAttempts: s.totalAttempts,
        isCompleted: s.isCompleted,
      })),
      badges,
    };
  });
}

export function AdminDashboardClient({ track }: { track: LearningTrack }) {
  const [adminKeyInput, setAdminKeyInput] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [adminConfigured, setAdminConfigured] = useState(true);
  const [supabaseConfigured, setSupabaseConfigured] = useState(false);
  const [serverNotice, setServerNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [cloudUsers, setCloudUsers] = useState<AdminUserOverview[]>([]);
  const [localPreviewUsers, setLocalPreviewUsers] = useState<
    AdminUserOverview[]
  >([]);
  const [expandedUserId, setExpandedUserId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchAdminData = useCallback(
    async (explicitKey?: string) => {
      setIsLoading(true);
      setErrorMsg(null);

      const savedKey =
        explicitKey !== undefined
          ? explicitKey
          : typeof window !== "undefined"
            ? window.sessionStorage.getItem(ADMIN_SESSION_STORAGE_KEY) ?? ""
            : "";

      try {
        const res = await fetch("/api/admin/users", {
          method: "GET",
          headers: savedKey ? { "x-admin-key": savedKey } : {},
          cache: "no-store",
        });

        const data = await res.json();

        if (!res.ok || !data?.authorized) {
          setAuthorized(false);
          setAdminConfigured(data?.adminConfigured !== false);
          if (explicitKey) {
            setErrorMsg(data?.error ?? "Invalid Admin Access Key.");
          } else if (data?.adminConfigured === false) {
            setErrorMsg(data?.error);
          }
          return;
        }

        if (savedKey && typeof window !== "undefined") {
          window.sessionStorage.setItem(ADMIN_SESSION_STORAGE_KEY, savedKey);
        }

        setAuthorized(true);
        setSupabaseConfigured(Boolean(data.supabaseConfigured));
        setServerNotice(data.notice ?? null);
        setCloudUsers(Array.isArray(data.users) ? data.users : []);

        if (!data.supabaseConfigured || data.schemaMissing) {
          setLocalPreviewUsers(buildLocalDevicePreviewUsers(track));
        } else {
          setLocalPreviewUsers([]);
        }
      } catch {
        setErrorMsg("Could not connect to /api/admin/users.");
      } finally {
        setIsLoading(false);
      }
    },
    [track]
  );

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  function handleLockSession() {
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    }
    setAdminKeyInput("");
    setAuthorized(false);
    setCloudUsers([]);
    setLocalPreviewUsers([]);
  }

  const displayedUsers =
    cloudUsers.length > 0 ? cloudUsers : localPreviewUsers;

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return displayedUsers;
    return displayedUsers.filter(
      (u) =>
        u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }, [displayedUsers, searchQuery]);

  const aggregateStats = useMemo(() => {
    const count = displayedUsers.length;
    const totalAttempts = displayedUsers.reduce(
      (s, u) => s + u.totalAttempts,
      0
    );
    const totalBadges = displayedUsers.reduce((s, u) => s + u.badges.length, 0);
    const avgScore =
      count > 0
        ? Math.round(
            displayedUsers.reduce((s, u) => s + u.trackScoreOutOf100, 0) / count
          )
        : 0;
    return { count, totalAttempts, totalBadges, avgScore };
  }, [displayedUsers]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Top Bar */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-[#111827] px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-emerald-500/40 hover:text-white sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4 text-emerald-400" />
          <span>Back to Rubric</span>
        </Link>

        {authorized && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fetchAdminData()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#111827] px-3.5 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-cyan-400/40 hover:text-white"
            >
              <RefreshCw className="h-3.5 w-3.5 text-cyan-400" />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLockSession}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#111827] px-3.5 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-rose-500/40 hover:text-rose-300"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Lock Admin</span>
            </button>
          </div>
        )}
      </div>

      {/* Protected Gate when Unauthorized */}
      {!authorized ? (
        <div className="mx-auto max-w-md rounded-3xl border border-slate-800 bg-gradient-to-br from-[#111827] via-[#162033] to-[#111827] p-7 shadow-2xl sm:p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-400 shadow-emerald-glow">
            <ShieldCheck className="h-6 w-6" />
          </div>

          <h1 className="mt-4 text-2xl font-extrabold text-white">
            Protected Admin Overview
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
            Enter your configured{" "}
            <code className="rounded bg-[#090D16] px-1.5 py-0.5 font-mono text-xs text-cyan-300">
              ADMIN_ACCESS_KEY
            </code>{" "}
            (or sign in with the authorized{" "}
            <code className="rounded bg-[#090D16] px-1.5 py-0.5 font-mono text-xs text-emerald-300">
              ADMIN_EMAIL
            </code>{" "}
            account) to inspect registered learners, sub-module scores, and
            earned badges.
          </p>

          {!adminConfigured && (
            <div className="mt-4 rounded-xl border border-amber-400/35 bg-amber-400/10 p-3.5 text-xs leading-relaxed text-amber-200">
              <strong>Setup Required:</strong> Set{" "}
              <code className="font-mono">ADMIN_ACCESS_KEY</code> or{" "}
              <code className="font-mono">ADMIN_EMAIL</code> in{" "}
              <code className="font-mono">.env.local</code> or Netlify
              Environment Variables to unlock this dashboard.
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchAdminData(adminKeyInput);
            }}
            className="mt-5 space-y-4"
          >
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Admin Access Key
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="password"
                  required
                  value={adminKeyInput}
                  onChange={(e) => setAdminKeyInput(e.target.value)}
                  placeholder="Enter ADMIN_ACCESS_KEY..."
                  className="w-full rounded-xl border border-slate-800 bg-[#090D16] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500/60 focus:outline-none"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-300">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || !adminConfigured}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 py-3 text-sm font-semibold text-[#090D16] shadow-emerald-glow transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  <span>Unlock Admin Dashboard</span>
                </>
              )}
            </button>
          </form>
        </div>
      ) : (
        /* Authorized Admin Dashboard */
        <div className="space-y-7">
          <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-[#111827] via-[#162033] to-[#111827] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Authorized Instructor / Admin View</span>
                </div>
                <h1 className="mt-2.5 text-2xl font-extrabold text-white sm:text-3xl">
                  Rubric Learner Progress &amp; Badge Overview
                </h1>
                <p className="mt-1 text-sm text-slate-400">
                  Monitor registered users, 0–100 sub-module scores, completion
                  rates, total attempts, and unlocked badges.
                </p>
              </div>

              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold",
                  supabaseConfigured
                    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                    : "border-amber-400/40 bg-amber-400/15 text-amber-200"
                )}
              >
                {supabaseConfigured ? (
                  <>
                    <Cloud className="h-3.5 w-3.5" />
                    <span>Supabase Cloud Connected</span>
                  </>
                ) : (
                  <>
                    <Database className="h-3.5 w-3.5" />
                    <span>Local Device Preview Mode</span>
                  </>
                )}
              </span>
            </div>

            {serverNotice && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-400/35 bg-amber-400/10 px-4 py-3 text-xs leading-relaxed text-amber-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <span>{serverNotice}</span>
              </div>
            )}

            {/* 4 Aggregate KPI Cards */}
            <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-2xl border border-slate-800 bg-[#090D16]/85 p-4">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Users className="h-4 w-4 text-emerald-400" />
                  <span>Registered Users</span>
                </div>
                <div className="mt-1.5 font-mono text-2xl font-extrabold text-white">
                  {aggregateStats.count}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#090D16]/85 p-4">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Target className="h-4 w-4 text-cyan-400" />
                  <span>Avg Track Score</span>
                </div>
                <div className="mt-1.5 font-mono text-2xl font-extrabold text-emerald-400">
                  {aggregateStats.avgScore}
                  <span className="text-sm font-normal text-slate-500">
                    /100
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#090D16]/85 p-4">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Award className="h-4 w-4 text-cyan-400" />
                  <span>Total Attempts</span>
                </div>
                <div className="mt-1.5 font-mono text-2xl font-extrabold text-cyan-300">
                  {aggregateStats.totalAttempts}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#090D16]/85 p-4">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Trophy className="h-4 w-4 text-amber-400" />
                  <span>Badges Earned</span>
                </div>
                <div className="mt-1.5 font-mono text-2xl font-extrabold text-amber-300">
                  {aggregateStats.totalBadges}
                </div>
              </div>
            </div>
          </div>

          {/* Search & User Directory */}
          <div className="rounded-2xl border border-slate-800 bg-[#111827] p-5 sm:p-6">
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <h2 className="text-lg font-bold text-white">
                Registered Learners ({filteredUsers.length})
              </h2>

              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by name or email..."
                  className="w-full rounded-xl border border-slate-800 bg-[#090D16] py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400/50 focus:outline-none"
                />
              </div>
            </div>

            {filteredUsers.length === 0 ? (
              <div className="rounded-2xl border border-slate-800 bg-[#090D16]/70 p-8 text-center text-sm text-slate-400">
                No registered learner accounts found yet. Sign up or run the
                1-Click Demo Account to populate learner records.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredUsers.map((learner) => {
                  const isExpanded = expandedUserId === learner.id;
                  return (
                    <div
                      key={learner.id}
                      className="rounded-2xl border border-slate-800 bg-[#090D16]/80 transition-colors hover:border-slate-700"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedUserId((prev) =>
                            prev === learner.id ? null : learner.id
                          )
                        }
                        className="flex w-full flex-col justify-between gap-4 p-4 text-left sm:p-5 lg:flex-row lg:items-center"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-base font-bold text-white">
                              {learner.name}
                            </span>
                            {learner.isDemo && (
                              <span className="rounded-full border border-cyan-400/35 bg-cyan-400/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                                Demo
                              </span>
                            )}
                            <span className="rounded-full border border-slate-700 bg-[#111827] px-2 py-0.5 font-mono text-[10px] text-slate-400">
                              {learner.source === "supabase"
                                ? "Supabase"
                                : "Local"}
                            </span>
                          </div>
                          <div className="mt-0.5 text-xs text-slate-400">
                            {learner.email} • Joined{" "}
                            {new Date(learner.createdAt).toLocaleDateString()}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <div className="rounded-xl border border-slate-800 bg-[#111827] px-3 py-1.5 text-xs">
                            <span className="text-slate-400">Score: </span>
                            <strong className="font-mono text-emerald-400">
                              {learner.trackScoreOutOf100}/100
                            </strong>
                          </div>

                          <div className="rounded-xl border border-slate-800 bg-[#111827] px-3 py-1.5 text-xs">
                            <span className="text-slate-400">Completion: </span>
                            <strong className="font-mono text-cyan-300">
                              {learner.trackCompletionPercent}%
                            </strong>
                          </div>

                          <div className="rounded-xl border border-slate-800 bg-[#111827] px-3 py-1.5 text-xs">
                            <span className="text-slate-400">Attempts: </span>
                            <strong className="font-mono text-white">
                              {learner.totalAttempts}
                            </strong>
                          </div>

                          <div className="rounded-xl border border-slate-800 bg-[#111827] px-3 py-1.5 text-xs">
                            <span className="text-slate-400">Badges: </span>
                            <strong className="font-mono text-amber-300">
                              {learner.badges.length}
                            </strong>
                          </div>

                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4 text-slate-400" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-slate-400" />
                          )}
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="border-t border-slate-800 p-4 sm:p-5 space-y-4">
                          {/* Sub-Module Progress Grid */}
                          <div>
                            <div className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                              Sub-Module Progress ({learner.completedSubModules}
                              /{learner.totalSubModules} Completed)
                            </div>
                            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                              {learner.modules.map((m) => (
                                <div
                                  key={m.moduleSlug}
                                  className="rounded-xl border border-slate-800 bg-[#111827] p-3"
                                >
                                  <div className="truncate text-xs font-semibold text-slate-200">
                                    {m.moduleTitle}
                                  </div>
                                  <div className="mt-1.5 flex items-center justify-between font-mono text-[11px]">
                                    <span className="text-cyan-300">
                                      {m.completionPercent}% ({m.answeredCount}/
                                      {m.totalQuestions})
                                    </span>
                                    <span className="font-bold text-emerald-400">
                                      {m.scoreOutOf100}/100
                                    </span>
                                  </div>
                                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                                    <div
                                      className={cn(
                                        "h-full rounded-full",
                                        m.isCompleted
                                          ? "bg-emerald-400"
                                          : "bg-cyan-400"
                                      )}
                                      style={{
                                        width: `${m.completionPercent}%`,
                                      }}
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Earned Badges */}
                          {learner.badges.length > 0 && (
                            <div>
                              <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                                Earned Badges
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {learner.badges.map((b) => (
                                  <span
                                    key={b.badgeSlug}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-200"
                                  >
                                    <Trophy className="h-3 w-3 text-amber-300" />
                                    <strong>{b.badgeTitle}</strong>
                                    <span className="font-mono text-[11px] text-emerald-300">
                                      ({b.badgeTier} • {b.scoreOutOf100}/100)
                                    </span>
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
