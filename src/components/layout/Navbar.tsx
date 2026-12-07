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
    <header className="sticky top-0 z-50 w-full border-b border-[#E2E7DF] bg-[#FFFFFF]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 focus:outline-none"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#137A4E] bg-[#1A8F5C] shadow-emerald-glow transition-transform duration-300 group-hover:scale-105">
            <SearchCode className="h-5 w-5 text-[#FFFFFF]" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-[#141816]">
                Rubric
              </span>
              <span className="rounded-full border border-[#1A8F5C]/25 bg-[#DDF0E4] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#137A4E]">
                AI Lab
              </span>
            </div>
            <span className="hidden text-[11px] text-[#647068] sm:inline">
              Open-Ended Python &amp; AI Feedback
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link
            href="/tracks/python-basics"
            className="text-sm font-medium text-[#647068] transition-colors hover:text-[#1A8F5C]"
          >
            Python Basics
          </Link>
          <Link
            href="/#modules"
            className="text-sm font-medium text-[#647068] transition-colors hover:text-[#1A8F5C]"
          >
            Sub-Modules
          </Link>
          <Link
            href="/profile"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#647068] transition-colors hover:text-[#1A8F5C]"
          >
            <Award className="h-4 w-4 text-[#1A8F5C]" />
            <span>Badges</span>
            {trackStats.answeredQuestions > 0 && (
              <span className="rounded-full border border-[#1A8F5C]/25 bg-[#DDF0E4] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#137A4E]">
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
                className="inline-flex items-center gap-2 rounded-xl border border-[#E2E7DF] bg-[#F8FAF6] px-3 py-2 text-xs font-semibold text-[#141816] transition-colors hover:border-[#1A8F5C]/50 hover:bg-[#FFFFFF]"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1A8F5C] text-[#FFFFFF]">
                  <User className="h-3 w-3" />
                </span>
                <span className="max-w-[110px] truncate">{user.name}</span>
                <span className="hidden rounded-md bg-[#DDF0E4] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#137A4E] sm:inline">
                  {trackStats.scoreOutOf100}/100
                </span>
              </Link>

              <button
                type="button"
                onClick={signOut}
                title="Sign Out"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E7DF] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[#647068] transition-colors hover:border-[#D9534F]/40 hover:bg-[#FDF3F2] hover:text-[#B42318]"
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E7DF] bg-[#FFFFFF] px-3 py-2 text-xs font-semibold text-[#141816] transition-colors hover:border-[#CFD8CA] hover:bg-[#F8FAF6] sm:text-sm"
              >
                <LogIn className="h-3.5 w-3.5 text-[#1A8F5C]" />
                <span>Sign In</span>
              </button>

              <button
                type="button"
                onClick={() => openAuthModal("signup")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#141816] bg-[#141816] px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] transition-all duration-200 hover:bg-[#1D231F] sm:text-sm"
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
