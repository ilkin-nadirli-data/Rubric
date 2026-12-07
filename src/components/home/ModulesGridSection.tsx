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
  Beginner: "border-[#1A8F5C]/25 bg-[#DDF0E4] text-[#137A4E]",
  Core: "border-[#CFD8CA] bg-[#E8F0E2] text-[#141816]",
  Intermediate: "border-[#141816] bg-[#141816] text-[#FFFFFF]",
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
          {/* Parent Module / Track Banner: Crisp White Card with Soft Green Edge Wash */}
          <div className="rubric-section-heading mb-12 rounded-3xl border border-[#CFD8CA] bg-gradient-to-br from-[#FFFFFF] via-[#FFFFFF] to-[#E8F0E2] p-6 shadow-sage-card sm:p-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#1A8F5C]/25 bg-[#DDF0E4] px-3 py-1 text-xs font-semibold text-[#137A4E]">
                  <Layers3 className="h-3.5 w-3.5 text-[#1A8F5C]" />
                  <span>Core Track • {track.subtitle}</span>
                </div>
                <h2 className="text-3xl font-extrabold tracking-tight text-[#141816] sm:text-4xl">
                  {track.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#647068] sm:text-base">
                  {track.description}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Link
                    href={`/tracks/${track.slug}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#1A8F5C] px-4 py-2.5 text-xs font-semibold text-[#FFFFFF] shadow-emerald-glow transition-all hover:bg-[#137A4E] sm:text-sm"
                  >
                    <span>View Full Track Roadmap</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  {weakSpot && trackStats.answeredQuestions > 0 && (
                    <Link
                      href={`/modules/${weakSpot.moduleSlug}?q=${weakSpot.questionNumber}`}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#141816] bg-[#141816] px-4 py-2.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1D231F] sm:text-sm"
                      title={`${weakSpot.moduleTitle} — ${weakSpot.reason}`}
                    >
                      <Compass className="h-4 w-4 text-[#38C184]" />
                      <span>Practice Weak Spot</span>
                    </Link>
                  )}

                  {!user && (
                    <button
                      type="button"
                      onClick={() => openAuthModal("signup")}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#CFD8CA] bg-[#FFFFFF] px-4 py-2.5 text-xs font-semibold text-[#141816] transition-colors hover:border-[#1A8F5C] hover:bg-[#F8FAF6] sm:text-sm"
                    >
                      <Award className="h-4 w-4 text-[#1A8F5C]" />
                      <span>Save Progress &amp; Earn Badges</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Track 100-Point Score & Master Badge Summary — Dark Charcoal-Green Contrast Card */}
              <div className="flex flex-col gap-3 rounded-2xl border border-[#1D231F] bg-[#141816] p-5 lg:min-w-[290px]">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-[#38C184]" />
                    <span className="text-xs font-bold text-[#FFFFFF]">
                      {track.badgeTitle}
                    </span>
                  </div>
                  <span className="rounded-full border border-[#1A8F5C]/45 bg-[#1A8F5C] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#FFFFFF]">
                    {trackStats.completionPercent}% Completed
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <div className="rounded-xl border border-[#28312B] bg-[#1D231F] p-3">
                    <div className="text-[11px] text-[#A5B3AA]">
                      Track Score
                    </div>
                    <div className="mt-0.5 font-mono text-xl font-extrabold text-[#38C184]">
                      {trackStats.scoreOutOf100}
                      <span className="text-xs font-normal text-[#7E8D84]">
                        /100
                      </span>
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#28312B] bg-[#1D231F] p-3">
                    <div className="text-[11px] text-[#A5B3AA]">
                      Questions Done
                    </div>
                    <div className="mt-0.5 font-mono text-xl font-extrabold text-[#F4F7F5]">
                      {trackStats.answeredQuestions}
                      <span className="text-xs font-normal text-[#7E8D84]">
                        /{trackStats.totalQuestions}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-[#1D231F]">
                  <div
                    className="h-full rounded-full bg-[#1A8F5C] transition-all duration-500"
                    style={{ width: `${trackStats.completionPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Sub-Modules Grid Header */}
          <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold text-[#141816] sm:text-2xl">
                Python Basics Sub-Modules
              </h3>
              <p className="mt-1 text-sm text-[#647068]">
                Each sub-module has 5 open-ended questions, a 0–100 score, and
                its own custom completion badge.
              </p>
            </div>
            <Link
              href="/profile"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#137A4E] transition-colors hover:text-[#1A8F5C] sm:text-sm"
            >
              <Award className="h-4 w-4 text-[#1A8F5C]" />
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
                    "rubric-module-card group relative flex flex-col justify-between rounded-2xl border border-[#E2E7DF] bg-[#FFFFFF] p-6 shadow-sage-card transition-all duration-300 hover:-translate-y-1 hover:border-[#1A8F5C]/55 hover:shadow-emerald-glow focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A8F5C]"
                  )}
                >
                  <div>
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            "flex h-11 w-11 items-center justify-center rounded-xl border transition-colors duration-300",
                            isEmerald
                              ? "border-[#1A8F5C]/25 bg-[#DDF0E4] text-[#1A8F5C] group-hover:border-[#1A8F5C] group-hover:bg-[#1A8F5C] group-hover:text-[#FFFFFF]"
                              : "border-[#CFD8CA] bg-[#E8F0E2] text-[#137A4E] group-hover:border-[#141816] group-hover:bg-[#141816] group-hover:text-[#FFFFFF]"
                          )}
                        >
                          <ModuleIcon name={mod.iconName} className="h-5 w-5" />
                        </div>
                        <div>
                          <span className="block font-mono text-[11px] font-semibold tracking-wider text-[#647068]">
                            SUB-MODULE {String(mod.order).padStart(2, "0")}
                          </span>
                          <span className="text-[11px] font-semibold text-[#137A4E]">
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

                    <h4 className="text-lg font-bold text-[#141816] transition-colors group-hover:text-[#137A4E]">
                      {mod.title}
                    </h4>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#647068]">
                      {mod.shortDescription}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {mod.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-lg border border-[#E2E7DF] bg-[#F8FAF6] px-2.5 py-1 font-mono text-[11px] text-[#1D231F]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Progress Bar, 100-Point Score & Completion % Badge */}
                  <div className="mt-6 border-t border-[#E2E7DF] pt-4">
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 text-[#647068]">
                        <span>{mod.questions.length} questions</span>
                        <span className="text-[#CFD8CA]">•</span>
                        <Clock className="h-3.5 w-3.5 text-[#647068]" />
                        <span>{mod.estimatedMinutes}m</span>
                      </span>

                      <span className="font-mono font-semibold text-[#141816]">
                        {modProgress.scoreOutOf100}/100 pts
                      </span>
                    </div>

                    <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-[#E8F0E2]">
                      <div
                        className="h-full rounded-full bg-[#1A8F5C] transition-all duration-500"
                        style={{ width: `${modProgress.completionPercent}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold",
                          modProgress.isCompleted
                            ? "border-[#1A8F5C] bg-[#1A8F5C] text-[#FFFFFF]"
                            : modProgress.answeredCount > 0
                              ? "border-[#1A8F5C]/30 bg-[#DDF0E4] text-[#137A4E]"
                              : "border-[#E2E7DF] bg-[#F8FAF6] text-[#647068]"
                        )}
                      >
                        {modProgress.isCompleted && (
                          <CheckCircle2 className="h-3 w-3 text-[#FFFFFF]" />
                        )}
                        <span>
                          {modProgress.completionPercent}% Completed
                          {modProgress.isCompleted
                            ? ` • ${modProgress.badgeTier}`
                            : ""}
                        </span>
                      </span>

                      <span className="inline-flex items-center gap-1 font-semibold text-[#1A8F5C] transition-colors group-hover:text-[#137A4E]">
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
        className="scroll-mt-20 overflow-x-clip border-t border-[#E2E7DF] bg-[#E8F0E2]/45 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#1A8F5C]">
              How It Works
            </span>
            <h2 className="mt-2 text-2xl font-bold text-[#141816] sm:text-3xl">
              Three simple steps to build real Python confidence
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="rubric-step-card rounded-2xl border border-[#E2E7DF] bg-[#FFFFFF] p-6 shadow-sage-card">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-[#1A8F5C]/25 bg-[#DDF0E4] text-[#1A8F5C]">
                <MessageSquareCode className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[#141816]">
                1. Explain in Plain English
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#647068]">
                Pick any sub-module inside Python Basics and answer open-ended
                questions using your own words and short Python code examples.
              </p>
            </div>

            <div className="rubric-step-card rounded-2xl border border-[#E2E7DF] bg-[#FFFFFF] p-6 shadow-sage-card">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-[#1A8F5C]/25 bg-[#DDF0E4] text-[#1A8F5C]">
                <BrainCircuit className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[#141816]">
                2. Get 3-Part Gemini AI Feedback
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#647068]">
                Receive an instant 0–100 score broken down by rubric criteria,
                highlighting what&apos;s right, what&apos;s missing, and how to improve.
              </p>
            </div>

            <div className="rubric-step-card rounded-2xl border border-[#E2E7DF] bg-[#FFFFFF] p-6 shadow-sage-card">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-[#1A8F5C]/25 bg-[#DDF0E4] text-[#1A8F5C]">
                <FileCode2 className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[#141816]">
                3. Unlock 100% Completion Badges
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#647068]">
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
