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
  Beginner: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  Core: "border-cyan-400/30 bg-cyan-400/10 text-cyan-300",
  Intermediate: "border-amber-400/30 bg-amber-400/10 text-amber-300",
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
          {/* Parent Module / Track Banner: Python Basics */}
          <div className="rubric-section-heading mb-12 rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-[#111827] via-[#162033] to-[#111827] p-6 shadow-emerald-glow sm:p-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                  <Layers3 className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Core Track • {track.subtitle}</span>
                </div>
                <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  {track.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
                  {track.description}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Link
                    href={`/tracks/${track.slug}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-[#090D16] transition-all hover:brightness-110 sm:text-sm"
                  >
                    <span>View Full Track Roadmap</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  {weakSpot && trackStats.answeredQuestions > 0 && (
                    <Link
                      href={`/modules/${weakSpot.moduleSlug}?q=${weakSpot.questionNumber}`}
                      className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-400/10 px-4 py-2.5 text-xs font-semibold text-cyan-300 transition-colors hover:bg-cyan-400/20 hover:text-white sm:text-sm"
                      title={`${weakSpot.moduleTitle} — ${weakSpot.reason}`}
                    >
                      <Compass className="h-4 w-4 text-cyan-400" />
                      <span>Practice Weak Spot</span>
                    </Link>
                  )}

                  {!user && (
                    <button
                      type="button"
                      onClick={() => openAuthModal("signup")}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#090D16]/80 px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-white sm:text-sm"
                    >
                      <Award className="h-4 w-4 text-cyan-400" />
                      <span>Save Progress &amp; Earn Badges</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Track 100-Point Score & Master Badge Summary */}
              <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-[#090D16]/85 p-5 lg:min-w-[290px]">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-amber-400" />
                    <span className="text-xs font-bold text-white">
                      {track.badgeTitle}
                    </span>
                  </div>
                  <span className="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
                    {trackStats.completionPercent}% Completed
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <div className="rounded-xl border border-slate-800 bg-[#111827] p-3">
                    <div className="text-[11px] text-slate-400">
                      Track Score
                    </div>
                    <div className="mt-0.5 font-mono text-xl font-extrabold text-emerald-400">
                      {trackStats.scoreOutOf100}
                      <span className="text-xs font-normal text-slate-500">
                        /100
                      </span>
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-[#111827] p-3">
                    <div className="text-[11px] text-slate-400">
                      Questions Done
                    </div>
                    <div className="mt-0.5 font-mono text-xl font-extrabold text-cyan-300">
                      {trackStats.answeredQuestions}
                      <span className="text-xs font-normal text-slate-500">
                        /{trackStats.totalQuestions}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-500"
                    style={{ width: `${trackStats.completionPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Sub-Modules Grid Header */}
          <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold text-white sm:text-2xl">
                Python Basics Sub-Modules
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Each sub-module has 5 open-ended questions, a 0–100 score, and
                its own custom completion badge.
              </p>
            </div>
            <Link
              href="/profile"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 transition-colors hover:text-cyan-200 sm:text-sm"
            >
              <Award className="h-4 w-4" />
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
                    "rubric-module-card group relative flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#111827] p-6 transition-all duration-300 hover:-translate-y-1 hover:bg-[#162033] focus:outline-none focus-visible:ring-2",
                    isEmerald
                      ? "hover:border-emerald-500/50 hover:shadow-emerald-glow focus-visible:ring-emerald-400"
                      : "hover:border-cyan-400/50 hover:shadow-cyan-glow focus-visible:ring-cyan-400"
                  )}
                >
                  <div>
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            "flex h-11 w-11 items-center justify-center rounded-xl border transition-colors duration-300",
                            isEmerald
                              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400 group-hover:border-emerald-400/60 group-hover:bg-emerald-500/20"
                              : "border-cyan-400/30 bg-cyan-400/10 text-cyan-400 group-hover:border-cyan-400/60 group-hover:bg-cyan-400/20"
                          )}
                        >
                          <ModuleIcon name={mod.iconName} className="h-5 w-5" />
                        </div>
                        <div>
                          <span className="block font-mono text-[11px] font-semibold tracking-wider text-slate-500">
                            SUB-MODULE {String(mod.order).padStart(2, "0")}
                          </span>
                          <span className="text-[11px] font-medium text-emerald-400/90">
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

                    <h4 className="text-lg font-bold text-slate-100 transition-colors group-hover:text-white">
                      {mod.title}
                    </h4>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-400">
                      {mod.shortDescription}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {mod.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-lg border border-slate-800 bg-[#090D16]/75 px-2.5 py-1 font-mono text-[11px] text-slate-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Progress Bar, 100-Point Score & Completion % Badge */}
                  <div className="mt-6 border-t border-slate-800/80 pt-4">
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 text-slate-400">
                        <span>{mod.questions.length} questions</span>
                        <span className="text-slate-700">•</span>
                        <Clock className="h-3.5 w-3.5 text-slate-500" />
                        <span>{mod.estimatedMinutes}m</span>
                      </span>

                      <span className="font-mono font-semibold text-slate-200">
                        {modProgress.scoreOutOf100}/100 pts
                      </span>
                    </div>

                    <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          modProgress.isCompleted
                            ? "bg-emerald-400"
                            : "bg-cyan-400"
                        )}
                        style={{ width: `${modProgress.completionPercent}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold",
                          modProgress.isCompleted
                            ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                            : modProgress.answeredCount > 0
                              ? "border-cyan-400/35 bg-cyan-400/10 text-cyan-300"
                              : "border-slate-800 bg-[#090D16] text-slate-400"
                        )}
                      >
                        {modProgress.isCompleted && (
                          <CheckCircle2 className="h-3 w-3" />
                        )}
                        <span>
                          {modProgress.completionPercent}% Completed
                          {modProgress.isCompleted
                            ? ` • ${modProgress.badgeTier}`
                            : ""}
                        </span>
                      </span>

                      <span
                        className={cn(
                          "inline-flex items-center gap-1 font-semibold transition-colors",
                          isEmerald
                            ? "text-emerald-400 group-hover:text-emerald-300"
                            : "text-cyan-400 group-hover:text-cyan-300"
                        )}
                      >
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
        className="scroll-mt-20 overflow-x-clip border-t border-slate-800/70 bg-[#0B101C]/60 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
              How It Works
            </span>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              Three simple steps to build real Python confidence
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="rubric-step-card rounded-2xl border border-slate-800 bg-[#111827] p-6">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                <MessageSquareCode className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-slate-100">
                1. Explain in Plain English
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Pick any sub-module inside Python Basics and answer open-ended
                questions using your own words and short Python code examples.
              </p>
            </div>

            <div className="rubric-step-card rounded-2xl border border-slate-800 bg-[#111827] p-6">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-400">
                <BrainCircuit className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-slate-100">
                2. Get 3-Part Gemini AI Feedback
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Receive an instant 0–100 score broken down by rubric criteria,
                highlighting what&apos;s right, what&apos;s missing, and how to improve.
              </p>
            </div>

            <div className="rubric-step-card rounded-2xl border border-slate-800 bg-[#111827] p-6">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                <FileCode2 className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-slate-100">
                3. Unlock 100% Completion Badges
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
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
