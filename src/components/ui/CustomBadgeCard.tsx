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
      "border-[#198754]/50 bg-gradient-to-br from-[#F8FAF7] via-[#F2F6F0] to-[#DCE7DC] shadow-emerald-glow",
    emblemClass: "border-[#157347] bg-[#198754] text-[#F8FAF7]",
    pillClass: "border-[#157347] bg-[#198754] text-[#F8FAF7]",
  },
  Proficient: {
    label: "Emerald Proficient Tier",
    containerClass:
      "border-[#198754]/40 bg-gradient-to-br from-[#F8FAF7] via-[#F5F8F3] to-[#E3ECE2] shadow-emerald-glow",
    emblemClass: "border-[#157347] bg-[#198754] text-[#F8FAF7]",
    pillClass: "border-[#157347] bg-[#198754] text-[#F8FAF7]",
  },
  Explorer: {
    label: "Cyan Explorer Tier",
    containerClass:
      "border-[#C6D4C4] bg-gradient-to-br from-[#F8FAF7] to-[#E3ECE2] shadow-sage-card",
    emblemClass: "border-[#198754]/30 bg-[#DCE7DC] text-[#198754]",
    pillClass: "border-[#198754]/30 bg-[#DCE7DC] text-[#183326]",
  },
  Finisher: {
    label: "Bronze Finisher Tier",
    containerClass:
      "border-[#C6D4C4] bg-gradient-to-br from-[#F8FAF7] to-[#F2F5F0] shadow-sage-card",
    emblemClass: "border-[#198754]/25 bg-[#DCE7DC] text-[#157347]",
    pillClass: "border-[#198754]/25 bg-[#DCE7DC] text-[#183326]",
  },
  "In Progress": {
    label: "In Progress",
    containerClass: "border-[#D6DFD2] bg-[#F8FAF7] shadow-sage-card",
    emblemClass: "border-[#198754]/25 bg-[#DCE7DC] text-[#198754]",
    pillClass: "border-[#198754]/25 bg-[#DCE7DC] text-[#183326]",
  },
  Locked: {
    label: "Not Started",
    containerClass: "border-[#D6DFD2] bg-[#F5F8F3]/85 opacity-90",
    emblemClass: "border-[#D6DFD2] bg-[#E8EEE5] text-[#4F5E55]",
    pillClass: "border-[#D6DFD2] bg-[#E8EEE5] text-[#4F5E55]",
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
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#4F5E55]">
              {cfg.label}
            </span>
            {answeredCount > 0 && (
              <span className="inline-flex items-center gap-1 text-[11px] text-[#183326]">
                <User className="h-3 w-3 text-[#198754]" />
                <span className="max-w-[130px] truncate">
                  {resolvedRecipient}
                </span>
              </span>
            )}
          </div>
          <h4 className="mt-0.5 text-base font-bold text-[#16211B]">
            {badgeTitle}
          </h4>
          {moduleTitle && (
            <div className="mt-0.5 text-xs font-medium text-[#157347]">
              {moduleTitle}
            </div>
          )}
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#4F5E55]">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Progress Bar & 100-Point Score */}
      <div className="mt-4 border-t border-[#D6DFD2] pt-3">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="text-[#4F5E55]">
            {answeredCount}/{totalQuestions} tasks
          </span>
          <span className="font-mono font-bold text-[#16211B]">
            Score: <span className="text-[#198754]">{scoreOutOf100}</span>/100
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#DCE7DC]">
          <div
            className="h-full rounded-full bg-[#198754] transition-all duration-500"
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
        href && "hover:-translate-y-0.5 hover:border-[#198754]"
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
        <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-[#D6DFD2] pt-3">
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownload}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#157347] bg-[#198754] px-3 py-1.5 text-[11px] font-semibold text-[#F8FAF7] transition-colors hover:bg-[#157347] disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{downloading ? "Exporting..." : "Download Badge Card"}</span>
          </button>

          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#C6D4C4] bg-[#E3ECE2] px-3 py-1.5 text-[11px] font-semibold text-[#183326] transition-colors hover:border-[#198754]/50 hover:bg-[#DCE7DC]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#198754]" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 opacity-80" />
                <span>Copy Summary</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
