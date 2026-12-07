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
    <header className="sticky top-0 z-50 w-full border-b border-[#C5D0BC] bg-[#E2E9DC]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 focus:outline-none"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#1F261C] bg-[#171C15] shadow-emerald-glow transition-transform duration-300 group-hover:scale-105">
            <SearchCode className="h-5 w-5 text-[#93AB7E] transition-colors group-hover:text-[#DCE4D4]" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-[#171C15]">
                Rubric
              </span>
              <span className="rounded-full border border-[#7F996A]/45 bg-[#DCE4D4] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#3B4E2E]">
                AI Lab
              </span>
            </div>
            <span className="hidden text-[11px] text-[#5C6657] sm:inline">
              Open-Ended Python &amp; AI Feedback
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link
            href="/tracks/python-basics"
            className="text-sm font-medium text-[#34402F] transition-colors hover:text-[#171C15]"
          >
            Python Basics
          </Link>
          <Link
            href="/#modules"
            className="text-sm font-medium text-[#34402F] transition-colors hover:text-[#171C15]"
          >
            Sub-Modules
          </Link>
          <Link
            href="/profile"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#34402F] transition-colors hover:text-[#171C15]"
          >
            <Award className="h-4 w-4 text-[#5A7347]" />
            <span>Badges</span>
            {trackStats.answeredQuestions > 0 && (
              <span className="rounded-full border border-[#7F996A]/45 bg-[#F7F9F5] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#171C15]">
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
                className="inline-flex items-center gap-2 rounded-xl border border-[#C5D0BC] bg-[#F7F9F5] px-3 py-2 text-xs font-semibold text-[#171C15] transition-colors hover:border-[#7F996A] hover:bg-[#FFFFFF]"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#171C15] text-[#F5F7F2]">
                  <User className="h-3 w-3" />
                </span>
                <span className="max-w-[110px] truncate">{user.name}</span>
                <span className="hidden rounded-md bg-[#DCE4D4] px-1.5 py-0.5 font-mono text-[10px] text-[#171C15] sm:inline">
                  {trackStats.scoreOutOf100}/100
                </span>
              </Link>

              <button
                type="button"
                onClick={signOut}
                title="Sign Out"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#C5D0BC] bg-[#F7F9F5] px-2.5 py-2 text-xs text-[#5C6657] transition-colors hover:border-[#8C3D35]/45 hover:bg-[#FFFFFF] hover:text-[#7D2E27]"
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#C5D0BC] bg-[#F7F9F5] px-3 py-2 text-xs font-semibold text-[#171C15] transition-colors hover:border-[#7F996A] hover:bg-[#FFFFFF] sm:text-sm"
              >
                <LogIn className="h-3.5 w-3.5 text-[#5A7347]" />
                <span>Sign In</span>
              </button>

              <button
                type="button"
                onClick={() => openAuthModal("signup")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#171C15] bg-[#171C15] px-3.5 py-2 text-xs font-semibold text-[#F5F7F2] transition-all duration-200 hover:bg-[#1F261C] sm:text-sm"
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
