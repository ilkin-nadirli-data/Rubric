"use client";

import React from "react";
import Link from "next/link";
import {
  Award,
  LogIn,
  LogOut,
  SearchCode,
  User,
} from "lucide-react";
import { pythonBasicsTrack } from "@/data";
import { useAuthProgress } from "@/context/AuthProgressContext";
import { computeTrackProgress } from "@/lib/progressStorage";

export function Navbar() {
  const { user, progress, openAuthModal, signOut } = useAuthProgress();
  const trackStats = computeTrackProgress(pythonBasicsTrack, progress);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-800/80 bg-[#090D16]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 focus:outline-none"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/20 via-[#162033] to-cyan-400/20 shadow-emerald-glow transition-transform duration-300 group-hover:scale-105">
            <SearchCode className="h-5 w-5 text-emerald-400 transition-colors group-hover:text-cyan-300" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-slate-100">
                Rubric
              </span>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                AI Lab
              </span>
            </div>
            <span className="hidden text-[11px] text-slate-400 sm:inline">
              Open-Ended Python &amp; AI Feedback
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link
            href="/tracks/python-basics"
            className="text-sm font-medium text-slate-300 transition-colors hover:text-emerald-400"
          >
            Python Basics
          </Link>
          <Link
            href="/#modules"
            className="text-sm font-medium text-slate-300 transition-colors hover:text-cyan-400"
          >
            Sub-Modules
          </Link>
          <Link
            href="/profile"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 transition-colors hover:text-emerald-400"
          >
            <Award className="h-4 w-4 text-emerald-400" />
            <span>Badges</span>
            {trackStats.answeredQuestions > 0 && (
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-300">
                {trackStats.completionPercent}%
              </span>
            )}
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          {user ? (
            <>
              <Link
                href="/profile"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-[#111827] px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-emerald-500/40 hover:bg-[#162033] hover:text-white"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                  <User className="h-3 w-3" />
                </span>
                <span className="max-w-[110px] truncate">{user.name}</span>
                <span className="hidden rounded-md bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300 sm:inline">
                  {trackStats.scoreOutOf100}/100
                </span>
              </Link>

              <button
                type="button"
                onClick={signOut}
                title="Sign Out"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#111827] px-2.5 py-2 text-xs text-slate-400 transition-colors hover:border-rose-500/40 hover:text-rose-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => openAuthModal("signin")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#111827] px-3 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-slate-700 hover:bg-[#162033] hover:text-white sm:text-sm"
              >
                <LogIn className="h-3.5 w-3.5 text-cyan-400" />
                <span>Sign In</span>
              </button>

              <button
                type="button"
                onClick={() => openAuthModal("signup")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition-all duration-200 hover:border-emerald-400 hover:bg-emerald-500/25 hover:text-white sm:text-sm"
              >
                <span>Create Account</span>
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
