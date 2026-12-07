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
    <header className="sticky top-0 z-50 w-full border-b border-[#D6DFD2] bg-[#F5F8F3]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 focus:outline-none"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#157347] bg-[#198754] shadow-emerald-glow transition-transform duration-300 group-hover:scale-105">
            <SearchCode className="h-5 w-5 text-[#F8FAF7]" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-[#16211B]">
                Rubric
              </span>
              <span className="rounded-full border border-[#198754]/25 bg-[#DCE7DC] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#183326]">
                AI Lab
              </span>
            </div>
            <span className="hidden text-[11px] text-[#4F5E55] sm:inline">
              Open-Ended Python &amp; AI Feedback
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link
            href="/tracks/python-basics"
            className="text-sm font-medium text-[#4F5E55] transition-colors hover:text-[#157347]"
          >
            Python Basics
          </Link>
          <Link
            href="/#modules"
            className="text-sm font-medium text-[#4F5E55] transition-colors hover:text-[#157347]"
          >
            Sub-Modules
          </Link>
          <Link
            href="/profile"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4F5E55] transition-colors hover:text-[#157347]"
          >
            <Award className="h-4 w-4 text-[#198754]" />
            <span>Badges</span>
            {trackStats.answeredQuestions > 0 && (
              <span className="rounded-full border border-[#198754]/25 bg-[#DCE7DC] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#183326]">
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
                className="inline-flex items-center gap-2 rounded-xl border border-[#D6DFD2] bg-[#F8FAF7] px-3 py-2 text-xs font-semibold text-[#16211B] transition-colors hover:border-[#198754]/50 hover:bg-[#E3ECE2]"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#198754] text-[#F8FAF7]">
                  <User className="h-3 w-3" />
                </span>
                <span className="max-w-[110px] truncate">{user.name}</span>
                <span className="hidden rounded-md bg-[#DCE7DC] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#183326] sm:inline">
                  {trackStats.scoreOutOf100}/100
                </span>
              </Link>

              <button
                type="button"
                onClick={signOut}
                title="Sign Out"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D6DFD2] bg-[#F8FAF7] px-2.5 py-2 text-xs text-[#4F5E55] transition-colors hover:border-[#C75C52]/40 hover:bg-[#F7EAE8] hover:text-[#8F2D24]"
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#C6D4C4] bg-[#E3ECE2] px-3 py-2 text-xs font-semibold text-[#183326] transition-colors hover:border-[#198754]/45 hover:bg-[#DCE7DC] sm:text-sm"
              >
                <LogIn className="h-3.5 w-3.5 text-[#198754]" />
                <span>Sign In</span>
              </button>

              <button
                type="button"
                onClick={() => openAuthModal("signup")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#157347] bg-[#198754] px-3.5 py-2 text-xs font-semibold text-[#F8FAF7] shadow-emerald-glow transition-all duration-200 hover:bg-[#157347] sm:text-sm"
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
