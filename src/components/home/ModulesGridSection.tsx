"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BrainCircuit,
  CheckCircle2,
  Clock,
  Compass,
  FileCode2,
  Layers3,
  MessageSquareCode,
  Trophy,
} from "lucide-react";
import { LearningTrack, LearningModule } from "@/types/rubric";
import { ModuleIcon } from "@/components/ui/ModuleIcon";
import { useAuthProgress } from "@/context/AuthProgressContext";
import {
  computeModuleProgress,
  computeTrackProgress,
  getWeakSpotRecommendation,
} from "@/lib/progressStorage";
import { cn } from "@/lib/utils";

interface ModulesGridSectionProps {
  track: LearningTrack;
}

const difficultyStyles: Record<LearningModule["difficulty"], string> = {
  Beginner: "border-[#7F996A]/40 bg-[#DCE4D4] text-[#2F3E26]",
  Core: "border-[#7F996A]/55 bg-[#7F996A]/20 text-[#25331D]",
  Intermediate: "border-[#171C15]/20 bg-[#171C15] text-[#F5F7F2]",
};

export function ModulesGridSection({ track }: ModulesGridSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const howRef = useRef<HTMLElement>(null);
  const { progress, user, openAuthModal } = useAuthProgress();

  const trackStats = computeTrackProgress(track, progress);
  const weakSpot = getWeakSpotRecommendation(track, progress);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".rubric-section-heading",
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 82%",
            pin: false,
            once: true,
          },
        }
      );

      gsap.fromTo(
        ".rubric-module-card",
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.06,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".rubric-modules-grid",
            start: "top 84%",
            pin: false,
            once: true,
          },
        }
      );

      if (howRef.current) {
        gsap.fromTo(
          ".rubric-step-card",
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: howRef.current,
              start: "top 85%",
              pin: false,
              once: true,
            },
          }
        );
      }
    });

    return () => ctx.revert();
  }, []);

  return (
    <>
      <section
        id="modules"
        ref={sectionRef}
        className="relative scroll-mt-20 overflow-x-clip py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Parent Module / Track Banner: Deep Olive-Charcoal Contrast Surface */}
          <div className="rubric-section-heading mb-12 rounded-3xl border border-[#1F261C] bg-gradient-to-br from-[#171C15] via-[#1F261C] to-[#171C15] p-6 shadow-emerald-glow sm:p-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#7F996A]/40 bg-[#7F996A]/15 px-3 py-1 text-xs font-semibold text-[#DCE4D4]">
                  <Layers3 className="h-3.5 w-3.5 text-[#93AB7E]" />
                  <span>Core Track • {track.subtitle}</span>
                </div>
                <h2 className="text-3xl font-extrabold tracking-tight text-[#F5F7F2] sm:text-4xl">
                  {track.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#DCE4D4]/85 sm:text-base">
                  {track.description}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Link
                    href={`/tracks/${track.slug}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#93AB7E] px-4 py-2.5 text-xs font-semibold text-[#171C15] transition-all hover:bg-[#DCE4D4] sm:text-sm"
                  >
                    <span>View Full Track Roadmap</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  {weakSpot && trackStats.answeredQuestions > 0 && (
                    <Link
                      href={`/modules/${weakSpot.moduleSlug}?q=${weakSpot.questionNumber}`}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#7F996A]/50 bg-[#1F261C] px-4 py-2.5 text-xs font-semibold text-[#F5F7F2] transition-colors hover:border-[#93AB7E] hover:bg-[#283124] sm:text-sm"
                      title={`${weakSpot.moduleTitle} — ${weakSpot.reason}`}
                    >
                      <Compass className="h-4 w-4 text-[#93AB7E]" />
                      <span>Practice Weak Spot</span>
                    </Link>
                  )}

                  {!user && (
                    <button
                      type="button"
                      onClick={() => openAuthModal("signup")}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#34402F] bg-[#1F261C] px-4 py-2.5 text-xs font-semibold text-[#DCE4D4] transition-colors hover:border-[#93AB7E]/60 hover:text-[#F5F7F2] sm:text-sm"
                    >
                      <Award className="h-4 w-4 text-[#93AB7E]" />
                      <span>Save Progress &amp; Earn Badges</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Track 100-Point Score & Master Badge Summary */}
              <div className="flex flex-col gap-3 rounded-2xl border border-[#2E3829] bg-[#1F261C]/90 p-5 lg:min-w-[290px]">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-[#93AB7E]" />
                    <span className="text-xs font-bold text-[#F5F7F2]">
                      {track.badgeTitle}
                    </span>
                  </div>
                  <span className="rounded-full border border-[#7F996A]/45 bg-[#7F996A]/20 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#DCE4D4]">
                    {trackStats.completionPercent}% Completed
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <div className="rounded-xl border border-[#2E3829] bg-[#171C15] p-3">
                    <div className="text-[11px] text-[#9EB08F]">
                      Track Score
                    </div>
                    <div className="mt-0.5 font-mono text-xl font-extrabold text-[#93AB7E]">
                      {trackStats.scoreOutOf100}
                      <span className="text-xs font-normal text-[#7E8C76]">
                        /100
                      </span>
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#2E3829] bg-[#171C15] p-3">
                    <div className="text-[11px] text-[#9EB08F]">
                      Questions Done
                    </div>
                    <div className="mt-0.5 font-mono text-xl font-extrabold text-[#DCE4D4]">
                      {trackStats.answeredQuestions}
                      <span className="text-xs font-normal text-[#7E8C76]">
                        /{trackStats.totalQuestions}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-[#171C15]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#7F996A] to-[#93AB7E] transition-all duration-500"
                    style={{ width: `${trackStats.completionPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Sub-Modules Grid Header */}
          <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold text-[#171C15] sm:text-2xl">
                Python Basics Sub-Modules
              </h3>
              <p className="mt-1 text-sm text-[#5C6657]">
                Each sub-module has 5 open-ended questions, a 0–100 score, and
                its own custom completion badge.
              </p>
            </div>
            <Link
              href="/profile"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B4E2E] transition-colors hover:text-[#171C15] sm:text-sm"
            >
              <Award className="h-4 w-4 text-[#5A7347]" />
              <span>View All My Badges ({trackStats.completedSubModules}/{trackStats.totalSubModules})</span>
            </Link>
          </div>

          {/* Sub-Modules Grid */}
          <div className="rubric-modules-grid grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {track.subModules.map((mod) => {
              const modProgress = computeModuleProgress(mod, progress);
              const isEmerald = mod.accentVariant === "emerald";

              return (
                <Link
                  key={mod.id}
                  href={`/modules/${mod.slug}`}
                  className={cn(
                    "rubric-module-card group relative flex flex-col justify-between rounded-2xl border border-[#C5D0BC] bg-[#F7F9F5] p-6 shadow-sage-card transition-all duration-300 hover:-translate-y-1 hover:bg-[#FFFFFF] focus:outline-none focus-visible:ring-2",
                    isEmerald
                      ? "hover:border-[#7F996A] hover:shadow-cyan-glow focus-visible:ring-[#7F996A]"
                      : "hover:border-[#171C15]/45 hover:shadow-emerald-glow focus-visible:ring-[#171C15]"
                  )}
                >
                  <div>
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            "flex h-11 w-11 items-center justify-center rounded-xl border transition-colors duration-300",
                            isEmerald
                              ? "border-[#7F996A]/45 bg-[#DCE4D4] text-[#3B4E2E] group-hover:border-[#171C15] group-hover:bg-[#171C15] group-hover:text-[#F5F7F2]"
                              : "border-[#1F261C] bg-[#171C15] text-[#93AB7E] group-hover:bg-[#1F261C] group-hover:text-[#DCE4D4]"
                          )}
                        >
                          <ModuleIcon name={mod.iconName} className="h-5 w-5" />
                        </div>
                        <div>
                          <span className="block font-mono text-[11px] font-semibold tracking-wider text-[#5C6657]">
                            SUB-MODULE {String(mod.order).padStart(2, "0")}
                          </span>
                          <span className="text-[11px] font-semibold text-[#4A603A]">
                            Badge: {mod.badgeTitle}
                          </span>
                        </div>
                      </div>

                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                          difficultyStyles[mod.difficulty]
                        )}
                      >
                        {mod.difficulty}
                      </span>
                    </div>

                    <h4 className="text-lg font-bold text-[#171C15] transition-colors group-hover:text-[#171C15]">
                      {mod.title}
                    </h4>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#5C6657]">
                      {mod.shortDescription}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {mod.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-lg border border-[#C5D0BC] bg-[#E4EADF] px-2.5 py-1 font-mono text-[11px] text-[#273024]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Progress Bar, 100-Point Score & Completion % Badge */}
                  <div className="mt-6 border-t border-[#C5D0BC]/80 pt-4">
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 text-[#5C6657]">
                        <span>{mod.questions.length} questions</span>
                        <span className="text-[#C5D0BC]">•</span>
                        <Clock className="h-3.5 w-3.5 text-[#5C6657]" />
                        <span>{mod.estimatedMinutes}m</span>
                      </span>

                      <span className="font-mono font-semibold text-[#171C15]">
                        {modProgress.scoreOutOf100}/100 pts
                      </span>
                    </div>

                    <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-[#DCE4D4]">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          modProgress.isCompleted
                            ? "bg-[#171C15]"
                            : "bg-[#7F996A]"
                        )}
                        style={{ width: `${modProgress.completionPercent}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold",
                          modProgress.isCompleted
                            ? "border-[#171C15] bg-[#171C15] text-[#F5F7F2]"
                            : modProgress.answeredCount > 0
                              ? "border-[#7F996A]/50 bg-[#DCE4D4] text-[#2B3A22]"
                              : "border-[#C5D0BC] bg-[#E4EADF] text-[#5C6657]"
                        )}
                      >
                        {modProgress.isCompleted && (
                          <CheckCircle2 className="h-3 w-3 text-[#93AB7E]" />
                        )}
                        <span>
                          {modProgress.completionPercent}% Completed
                          {modProgress.isCompleted
                            ? ` • ${modProgress.badgeTier}`
                            : ""}
                        </span>
                      </span>

                      <span className="inline-flex items-center gap-1 font-semibold text-[#171C15] transition-colors group-hover:text-[#4A603A]">
                        <span>
                          {modProgress.answeredCount > 0 ? "Continue" : "Start"}
                        </span>
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* How Rubric Works Section */}
      <section
        id="how-it-works"
        ref={howRef}
        className="scroll-mt-20 overflow-x-clip border-t border-[#C5D0BC] bg-[#DCE4D4]/75 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#4A603A]">
              How It Works
            </span>
            <h2 className="mt-2 text-2xl font-bold text-[#171C15] sm:text-3xl">
              Three simple steps to build real Python confidence
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="rubric-step-card rounded-2xl border border-[#C5D0BC] bg-[#F7F9F5] p-6 shadow-sage-card">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-[#7F996A]/40 bg-[#DCE4D4] text-[#3B4E2E]">
                <MessageSquareCode className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[#171C15]">
                1. Explain in Plain English
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5C6657]">
                Pick any sub-module inside Python Basics and answer open-ended
                questions using your own words and short Python code examples.
              </p>
            </div>

            <div className="rubric-step-card rounded-2xl border border-[#1F261C] bg-[#171C15] p-6 shadow-emerald-glow">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-[#7F996A]/40 bg-[#1F261C] text-[#93AB7E]">
                <BrainCircuit className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[#F5F7F2]">
                2. Get 3-Part Gemini AI Feedback
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#DCE4D4]/85">
                Receive an instant 0–100 score broken down by rubric criteria,
                highlighting what&apos;s right, what&apos;s missing, and how to improve.
              </p>
            </div>

            <div className="rubric-step-card rounded-2xl border border-[#C5D0BC] bg-[#F7F9F5] p-6 shadow-sage-card">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-[#7F996A]/40 bg-[#DCE4D4] text-[#3B4E2E]">
                <FileCode2 className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[#171C15]">
                3. Unlock 100% Completion Badges
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5C6657]">
                Track your score out of 100 on every sub-module and collect
                tiered custom badges displaying your exact completion percentage.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
