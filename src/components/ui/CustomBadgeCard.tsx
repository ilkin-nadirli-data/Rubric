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
      "border-[#1D231F] bg-gradient-to-br from-[#141816] via-[#1D231F] to-[#133A29] shadow-emerald-glow",
    emblemClass: "border-[#1A8F5C]/60 bg-[#1A8F5C] text-[#FFFFFF]",
    pillClass: "border-[#1A8F5C] bg-[#1A8F5C] text-[#FFFFFF]",
  },
  Proficient: {
    label: "Emerald Proficient Tier",
    isDark: false,
    containerClass:
      "border-[#1A8F5C]/45 bg-gradient-to-br from-[#FFFFFF] via-[#FFFFFF] to-[#DDF0E4] shadow-emerald-glow",
    emblemClass: "border-[#137A4E] bg-[#1A8F5C] text-[#FFFFFF]",
    pillClass: "border-[#1A8F5C] bg-[#1A8F5C] text-[#FFFFFF]",
  },
  Explorer: {
    label: "Cyan Explorer Tier",
    isDark: false,
    containerClass:
      "border-[#CFD8CA] bg-gradient-to-br from-[#FFFFFF] to-[#E8F0E2] shadow-sage-card",
    emblemClass: "border-[#1A8F5C]/30 bg-[#DDF0E4] text-[#1A8F5C]",
    pillClass: "border-[#1A8F5C]/30 bg-[#DDF0E4] text-[#137A4E]",
  },
  Finisher: {
    label: "Bronze Finisher Tier",
    isDark: false,
    containerClass:
      "border-[#CFD8CA] bg-gradient-to-br from-[#FFFFFF] to-[#F8FAF6] shadow-sage-card",
    emblemClass: "border-[#1A8F5C]/25 bg-[#DDF0E4] text-[#137A4E]",
    pillClass: "border-[#1A8F5C]/25 bg-[#DDF0E4] text-[#137A4E]",
  },
  "In Progress": {
    label: "In Progress",
    isDark: false,
    containerClass: "border-[#E2E7DF] bg-[#FFFFFF] shadow-sage-card",
    emblemClass: "border-[#1A8F5C]/25 bg-[#DDF0E4] text-[#1A8F5C]",
    pillClass: "border-[#1A8F5C]/25 bg-[#DDF0E4] text-[#137A4E]",
  },
  Locked: {
    label: "Not Started",
    isDark: false,
    containerClass: "border-[#E2E7DF] bg-[#FFFFFF]/80 opacity-90",
    emblemClass: "border-[#E2E7DF] bg-[#F8FAF6] text-[#647068]",
    pillClass: "border-[#E2E7DF] bg-[#F8FAF6] text-[#647068]",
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
                cfg.isDark ? "text-[#A5B3AA]" : "text-[#647068]"
              )}
            >
              {cfg.label}
            </span>
            {answeredCount > 0 && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 text-[11px]",
                  cfg.isDark ? "text-[#F4F7F5]" : "text-[#1D231F]"
                )}
              >
                <User
                  className={cn(
                    "h-3 w-3",
                    cfg.isDark ? "text-[#38C184]" : "text-[#1A8F5C]"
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
              cfg.isDark ? "text-[#FFFFFF]" : "text-[#141816]"
            )}
          >
            {badgeTitle}
          </h4>
          {moduleTitle && (
            <div
              className={cn(
                "mt-0.5 text-xs font-medium",
                cfg.isDark ? "text-[#38C184]" : "text-[#1A8F5C]"
              )}
            >
              {moduleTitle}
            </div>
          )}
          <p
            className={cn(
              "mt-1 line-clamp-2 text-xs leading-relaxed",
              cfg.isDark ? "text-[#F4F7F5]/80" : "text-[#647068]"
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
          cfg.isDark ? "border-[#28312B]" : "border-[#E2E7DF]"
        )}
      >
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className={cfg.isDark ? "text-[#A5B3AA]" : "text-[#647068]"}>
            {answeredCount}/{totalQuestions} tasks
          </span>
          <span
            className={cn(
              "font-mono font-bold",
              cfg.isDark ? "text-[#FFFFFF]" : "text-[#141816]"
            )}
          >
            Score:{" "}
            <span className={cfg.isDark ? "text-[#38C184]" : "text-[#1A8F5C]"}>
              {scoreOutOf100}
            </span>
            /100
          </span>
        </div>
        <div
          className={cn(
            "h-1.5 w-full overflow-hidden rounded-full",
            cfg.isDark ? "bg-[#28312B]" : "bg-[#E8F0E2]"
          )}
        >
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500",
              cfg.isDark ? "bg-[#38C184]" : "bg-[#1A8F5C]"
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
        href && "hover:-translate-y-0.5 hover:border-[#1A8F5C]"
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
            cfg.isDark ? "border-[#28312B]" : "border-[#E2E7DF]"
          )}
        >
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownload}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#137A4E] bg-[#1A8F5C] px-3 py-1.5 text-[11px] font-semibold text-[#FFFFFF] transition-colors hover:bg-[#137A4E] disabled:opacity-60"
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
                ? "border-[#28312B] bg-[#1D231F] text-[#F4F7F5] hover:border-[#38C184]"
                : "border-[#CFD8CA] bg-[#FFFFFF] text-[#141816] hover:border-[#1A8F5C]"
            )}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#1A8F5C]" />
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
