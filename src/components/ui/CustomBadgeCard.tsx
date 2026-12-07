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
    isDark: boolean;
    containerClass: string;
    emblemClass: string;
    pillClass: string;
  }
> = {
  Mastery: {
    label: "Gold Mastery Tier",
    isDark: true,
    containerClass:
      "border-[#1F261C] bg-gradient-to-br from-[#171C15] via-[#1F261C] to-[#263022] shadow-emerald-glow",
    emblemClass: "border-[#93AB7E]/55 bg-[#7F996A]/25 text-[#DCE4D4]",
    pillClass: "border-[#93AB7E]/50 bg-[#7F996A]/25 text-[#F5F7F2]",
  },
  Proficient: {
    label: "Emerald Proficient Tier",
    isDark: true,
    containerClass:
      "border-[#1F261C] bg-gradient-to-br from-[#1F261C] to-[#171C15] shadow-emerald-glow",
    emblemClass: "border-[#7F996A]/50 bg-[#7F996A]/20 text-[#93AB7E]",
    pillClass: "border-[#7F996A]/45 bg-[#7F996A]/20 text-[#DCE4D4]",
  },
  Explorer: {
    label: "Cyan Explorer Tier",
    isDark: false,
    containerClass:
      "border-[#7F996A]/65 bg-gradient-to-br from-[#F7F9F5] via-[#FFFFFF] to-[#E4EADF] shadow-cyan-glow",
    emblemClass: "border-[#7F996A]/55 bg-[#DCE4D4] text-[#2F3E26]",
    pillClass: "border-[#7F996A]/50 bg-[#DCE4D4] text-[#171C15]",
  },
  Finisher: {
    label: "Bronze Finisher Tier",
    isDark: false,
    containerClass:
      "border-[#7F996A]/50 bg-gradient-to-br from-[#F7F9F5] to-[#E4EADF] shadow-sage-card",
    emblemClass: "border-[#7F996A]/45 bg-[#DCE4D4] text-[#3B4E2E]",
    pillClass: "border-[#7F996A]/40 bg-[#DCE4D4] text-[#2B3A22]",
  },
  "In Progress": {
    label: "In Progress",
    isDark: false,
    containerClass: "border-[#C5D0BC] bg-[#F7F9F5] shadow-sage-card",
    emblemClass: "border-[#7F996A]/40 bg-[#DCE4D4] text-[#3B4E2E]",
    pillClass: "border-[#7F996A]/40 bg-[#DCE4D4] text-[#2B3A22]",
  },
  Locked: {
    label: "Not Started",
    isDark: false,
    containerClass: "border-[#C5D0BC] bg-[#F7F9F5]/75 opacity-90",
    emblemClass: "border-[#C5D0BC] bg-[#E4EADF] text-[#5C6657]",
    pillClass: "border-[#C5D0BC] bg-[#E4EADF] text-[#5C6657]",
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
            <span
              className={cn(
                "text-[11px] font-semibold uppercase tracking-wider",
                cfg.isDark ? "text-[#9EB08F]" : "text-[#5C6657]"
              )}
            >
              {cfg.label}
            </span>
            {answeredCount > 0 && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 text-[11px]",
                  cfg.isDark ? "text-[#DCE4D4]" : "text-[#34402F]"
                )}
              >
                <User
                  className={cn(
                    "h-3 w-3",
                    cfg.isDark ? "text-[#93AB7E]" : "text-[#5A7347]"
                  )}
                />
                <span className="max-w-[130px] truncate">
                  {resolvedRecipient}
                </span>
              </span>
            )}
          </div>
          <h4
            className={cn(
              "mt-0.5 text-base font-bold",
              cfg.isDark ? "text-[#F5F7F2]" : "text-[#171C15]"
            )}
          >
            {badgeTitle}
          </h4>
          {moduleTitle && (
            <div
              className={cn(
                "mt-0.5 text-xs font-medium",
                cfg.isDark ? "text-[#93AB7E]" : "text-[#4A603A]"
              )}
            >
              {moduleTitle}
            </div>
          )}
          <p
            className={cn(
              "mt-1 line-clamp-2 text-xs leading-relaxed",
              cfg.isDark ? "text-[#DCE4D4]/80" : "text-[#5C6657]"
            )}
          >
            {subtitle}
          </p>
        </div>
      </div>

      {/* Progress Bar & 100-Point Score */}
      <div
        className={cn(
          "mt-4 border-t pt-3",
          cfg.isDark ? "border-[#2E3829]" : "border-[#C5D0BC]"
        )}
      >
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className={cfg.isDark ? "text-[#9EB08F]" : "text-[#5C6657]"}>
            {answeredCount}/{totalQuestions} tasks
          </span>
          <span
            className={cn(
              "font-mono font-bold",
              cfg.isDark ? "text-[#F5F7F2]" : "text-[#171C15]"
            )}
          >
            Score:{" "}
            <span className={cfg.isDark ? "text-[#93AB7E]" : "text-[#4A603A]"}>
              {scoreOutOf100}
            </span>
            /100
          </span>
        </div>
        <div
          className={cn(
            "h-1.5 w-full overflow-hidden rounded-full",
            cfg.isDark ? "bg-[#2A3425]" : "bg-[#DCE4D4]"
          )}
        >
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500",
              cfg.isDark
                ? "bg-gradient-to-r from-[#7F996A] to-[#DCE4D4]"
                : isCompleted
                  ? "bg-[#171C15]"
                  : "bg-[#7F996A]"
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
        href && "hover:-translate-y-0.5 hover:border-[#7F996A]"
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
        <div
          className={cn(
            "mt-3.5 flex flex-wrap items-center gap-2 border-t pt-3",
            cfg.isDark ? "border-[#2E3829]" : "border-[#C5D0BC]"
          )}
        >
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownload}
            className={cn(
              "inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-semibold transition-colors disabled:opacity-60",
              cfg.isDark
                ? "border-[#7F996A]/55 bg-[#93AB7E] text-[#171C15] hover:bg-[#DCE4D4]"
                : "border-[#171C15] bg-[#171C15] text-[#F5F7F2] hover:bg-[#1F261C]"
            )}
          >
            <Download className="h-3.5 w-3.5" />
            <span>{downloading ? "Exporting..." : "Download Badge Card"}</span>
          </button>

          <button
            type="button"
            onClick={handleCopySummary}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-semibold transition-colors",
              cfg.isDark
                ? "border-[#3A4834] bg-[#171C15] text-[#F5F7F2] hover:border-[#93AB7E]"
                : "border-[#C5D0BC] bg-[#FFFFFF] text-[#171C15] hover:border-[#7F996A]"
            )}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#5A7347]" />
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
