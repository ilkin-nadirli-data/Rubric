"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Award,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Lock,
  Sparkles,
  Trophy,
  User,
} from "lucide-react";
import { BadgeTier } from "@/types/rubric";
import { useAuthProgress } from "@/context/AuthProgressContext";
import {
  buildBadgeShareSummary,
  downloadBadgeCardPng,
} from "@/lib/badgeExport";
import { cn } from "@/lib/utils";

interface CustomBadgeCardProps {
  badgeTitle: string;
  moduleTitle?: string;
  recipientName?: string;
  subtitle: string;
  tier: BadgeTier;
  completionPercent: number;
  scoreOutOf100: number;
  answeredCount: number;
  totalQuestions: number;
  href?: string;
  compact?: boolean;
  enableShareActions?: boolean;
}

const tierConfig: Record<
  BadgeTier,
  {
    label: string;
    containerClass: string;
    emblemClass: string;
    pillClass: string;
  }
> = {
  Mastery: {
    label: "Gold Mastery Tier",
    containerClass:
      "border-amber-400/50 bg-gradient-to-br from-amber-500/10 via-[#162033] to-emerald-500/10 shadow-emerald-glow",
    emblemClass: "border-amber-400/50 bg-amber-400/15 text-amber-300",
    pillClass: "border-amber-400/40 bg-amber-400/15 text-amber-200",
  },
  Proficient: {
    label: "Emerald Proficient Tier",
    containerClass:
      "border-emerald-500/50 bg-gradient-to-br from-emerald-500/15 via-[#162033] to-[#111827] shadow-emerald-glow",
    emblemClass: "border-emerald-400/50 bg-emerald-500/20 text-emerald-300",
    pillClass: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  },
  Explorer: {
    label: "Cyan Explorer Tier",
    containerClass:
      "border-cyan-400/45 bg-gradient-to-br from-cyan-400/15 via-[#162033] to-[#111827] shadow-cyan-glow",
    emblemClass: "border-cyan-400/50 bg-cyan-400/20 text-cyan-300",
    pillClass: "border-cyan-400/40 bg-cyan-400/15 text-cyan-300",
  },
  Finisher: {
    label: "Bronze Finisher Tier",
    containerClass:
      "border-teal-500/35 bg-gradient-to-br from-[#162033] to-[#111827]",
    emblemClass: "border-teal-400/40 bg-teal-500/15 text-teal-300",
    pillClass: "border-teal-400/35 bg-teal-500/15 text-teal-200",
  },
  "In Progress": {
    label: "In Progress",
    containerClass: "border-slate-700 bg-[#111827]/95",
    emblemClass: "border-cyan-400/30 bg-cyan-400/10 text-cyan-400",
    pillClass: "border-cyan-400/30 bg-cyan-400/10 text-cyan-300",
  },
  Locked: {
    label: "Not Started",
    containerClass: "border-slate-800 bg-[#111827]/65 opacity-80",
    emblemClass: "border-slate-700 bg-[#090D16] text-slate-500",
    pillClass: "border-slate-800 bg-[#090D16] text-slate-400",
  },
};

export function CustomBadgeCard({
  badgeTitle,
  moduleTitle,
  recipientName,
  subtitle,
  tier,
  completionPercent,
  scoreOutOf100,
  answeredCount,
  totalQuestions,
  href,
  compact = false,
  enableShareActions = true,
}: CustomBadgeCardProps) {
  const { user } = useAuthProgress();
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const cfg = tierConfig[tier];
  const isCompleted = completionPercent >= 100;
  const resolvedRecipient =
    recipientName || user?.name || "Guest Python Learner";
  const resolvedModuleTitle = moduleTitle || badgeTitle;
  const showActions = enableShareActions && !compact && answeredCount > 0;

  async function handleDownload() {
    setDownloading(true);
    try {
      await downloadBadgeCardPng({
        badgeTitle,
        moduleTitle: resolvedModuleTitle,
        recipientName: resolvedRecipient,
        tier,
        scoreOutOf100,
        completionPercent,
        answeredCount,
        totalQuestions,
      });
    } finally {
      setDownloading(false);
    }
  }

  async function handleCopySummary() {
    const summaryText = buildBadgeShareSummary({
      badgeTitle,
      moduleTitle: resolvedModuleTitle,
      recipientName: resolvedRecipient,
      tier,
      scoreOutOf100,
      completionPercent,
      answeredCount,
      totalQuestions,
    });
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure if blocked
    }
  }

  const mainBody = (
    <>
      <div>
        <div className="flex items-start justify-between gap-3">
          {/* Custom Badge Emblem */}
          <div
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border",
              cfg.emblemClass
            )}
          >
            {tier === "Locked" ? (
              <Lock className="h-5 w-5" />
            ) : tier === "Mastery" ? (
              <Trophy className="h-5 w-5" />
            ) : isCompleted ? (
              <Award className="h-5 w-5" />
            ) : (
              <Sparkles className="h-5 w-5" />
            )}
          </div>

          {/* Exact Completion Percentage Pill */}
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[11px] font-bold",
              cfg.pillClass
            )}
          >
            {isCompleted && <CheckCircle2 className="h-3 w-3" />}
            <span>{completionPercent}% Completed</span>
          </span>
        </div>

        <div className="mt-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {cfg.label}
            </span>
            {answeredCount > 0 && (
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-300">
                <User className="h-3 w-3 text-emerald-400" />
                <span className="max-w-[130px] truncate">
                  {resolvedRecipient}
                </span>
              </span>
            )}
          </div>
          <h4 className="mt-0.5 text-base font-bold text-white">
            {badgeTitle}
          </h4>
          {moduleTitle && (
            <div className="mt-0.5 text-xs font-medium text-cyan-300/90">
              {moduleTitle}
            </div>
          )}
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Progress Bar & 100-Point Score */}
      <div className="mt-4 border-t border-slate-800/80 pt-3">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="text-slate-400">
            {answeredCount}/{totalQuestions} tasks
          </span>
          <span className="font-mono font-bold text-slate-100">
            Score: <span className="text-emerald-400">{scoreOutOf100}</span>/100
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500",
              isCompleted
                ? "bg-gradient-to-r from-emerald-400 to-cyan-400"
                : "bg-cyan-400"
            )}
            style={{
              width: `${Math.min(100, Math.max(0, completionPercent))}%`,
            }}
          />
        </div>
      </div>
    </>
  );

  return (
    <div
      className={cn(
        "relative flex flex-col justify-between rounded-2xl border transition-all duration-300",
        compact ? "p-4" : "p-5",
        cfg.containerClass,
        href && "hover:-translate-y-0.5 hover:border-emerald-400/60"
      )}
    >
      {href ? (
        <Link href={href} className="flex flex-1 flex-col justify-between focus:outline-none">
          {mainBody}
        </Link>
      ) : (
        <div className="flex flex-1 flex-col justify-between">{mainBody}</div>
      )}

      {showActions && (
        <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3">
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownload}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-500/35 bg-[#090D16]/85 px-3 py-1.5 text-[11px] font-semibold text-emerald-300 transition-colors hover:border-emerald-400/60 hover:bg-emerald-500/15 hover:text-white disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{downloading ? "Exporting..." : "Download Badge Card"}</span>
          </button>

          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-[#090D16]/85 px-3 py-1.5 text-[11px] font-semibold text-slate-300 transition-colors hover:border-cyan-400/50 hover:text-white"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-300">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-cyan-400" />
                <span>Copy Summary</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
