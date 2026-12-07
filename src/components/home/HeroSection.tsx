"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowDownRight,
  Award,
  CheckCircle2,
  Code2,
  Sparkles,
  WandSparkles,
} from "lucide-react";

const DetectiveRaccoonScene = dynamic(
  () => import("@/components/three/DetectiveRaccoonScene"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[400px] w-full items-center justify-center sm:h-[470px] lg:h-[540px]">
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-[#2F403B] bg-[#22302C]/90 px-8 py-10 backdrop-blur-sm">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#198754]/35 border-t-[#36B37E]" />
          <span className="text-xs font-medium text-[#D2DFD7]">
            Loading 3D Detective Scene...
          </span>
        </div>
      </div>
    ),
  }
);

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = heroRef.current;
    if (!el) return;

    // pin: false — Hero never pins; scrolls naturally downward
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom top",
      pin: false,
      scrub: 0.4,
      onUpdate: (self) => {
        setScrollProgress(self.progress);
      },
    });

    return () => {
      trigger.kill();
    };
  }, []);

  return (
    <section
      id="rubric-hero"
      data-rubric-hero="true"
      ref={heroRef}
      className="relative overflow-x-clip border-b border-[#D6DFD2] pb-16 pt-10 sm:pb-24 sm:pt-14 lg:pb-28 lg:pt-16"
    >
      {/* Background grid and soft muted sage ambient washes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid-pattern bg-[size:36px_36px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_35%,#000_55%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 h-80 w-80 -translate-x-1/2 rounded-full bg-[#DCE7DC]/80 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-10 top-20 h-72 w-72 rounded-full bg-[#E3ECE2]/85 blur-[110px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left: Headline, Value Proposition, and CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-start text-left lg:col-span-6"
          >
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#198754]/25 bg-[#DCE7DC] px-3.5 py-1.5 text-xs font-semibold text-[#183326] shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#198754]" />
              <span>AI-Powered Open-Ended Python Practice</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-[#16211B] sm:text-5xl lg:text-6xl">
              Learn Python with{" "}
              <span className="bg-gradient-to-r from-[#198754] to-[#157347] bg-clip-text text-transparent">
                Rubric
              </span>{" "}
              by explaining, not guessing.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4F5E55] sm:text-lg">
              Go beyond multiple-choice quizzes. Answer open-ended{" "}
              <strong className="font-semibold text-[#16211B]">Python Basics</strong>{" "}
              questions in your own words, get instant Gemini AI feedback on{" "}
              <span className="font-semibold text-[#198754]">what&apos;s right</span>,{" "}
              <span className="font-semibold text-[#157347]">what&apos;s missing</span>,
              and earn 0–100 scores with custom completion badges.
            </p>

            {/* Primary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/tracks/python-basics"
                className="group inline-flex items-center gap-2.5 rounded-2xl bg-[#198754] px-6 py-3.5 text-sm font-semibold text-[#F8FAF7] shadow-emerald-glow transition-all duration-200 hover:bg-[#157347] active:scale-[0.99]"
              >
                <span>Open Python Basics</span>
                <ArrowDownRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </Link>

              <Link
                href="/modules/intro-data-types"
                className="inline-flex items-center gap-2 rounded-2xl border border-[#C6D4C4] bg-[#E3ECE2] px-5 py-3.5 text-sm font-semibold text-[#183326] shadow-sage-card transition-all duration-200 hover:border-[#198754]/50 hover:bg-[#DCE7DC]"
              >
                <WandSparkles className="h-4 w-4 text-[#198754]" />
                <span>Start Sub-Module 1</span>
              </Link>
            </div>

            {/* Key Feature Strip */}
            <div className="mt-10 grid w-full max-w-xl grid-cols-1 gap-3 border-t border-[#D6DFD2] pt-6 sm:grid-cols-3">
              <div className="flex items-center gap-2.5 rounded-xl border border-[#D6DFD2] bg-[#F8FAF7] px-3.5 py-2.5 shadow-sage-card">
                <Code2 className="h-4 w-4 shrink-0 text-[#198754]" />
                <div>
                  <div className="text-xs font-bold text-[#16211B]">
                    7 Sub-Modules
                  </div>
                  <div className="text-[11px] text-[#4F5E55]">
                    35 Python Questions
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-xl border border-[#D6DFD2] bg-[#F8FAF7] px-3.5 py-2.5 shadow-sage-card">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#198754]" />
                <div>
                  <div className="text-xs font-bold text-[#16211B]">
                    3-Part AI Feedback
                  </div>
                  <div className="text-[11px] text-[#4F5E55]">
                    Right • Missing • Improve
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-xl border border-[#D6DFD2] bg-[#F8FAF7] px-3.5 py-2.5 shadow-sage-card">
                <Award className="h-4 w-4 shrink-0 text-[#198754]" />
                <div>
                  <div className="text-xs font-bold text-[#16211B]">
                    100-Pt Badges
                  </div>
                  <div className="text-[11px] text-[#4F5E55]">
                    Track % &amp; Tiers
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right: Restored 3D Detective Raccoon Framed in a Cohesive Soft Sage-Slate Studio Backdrop */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative rounded-3xl border border-[#C2CFC0] bg-gradient-to-b from-[#23312E] via-[#1B2624] to-[#263532] p-2 shadow-sage-card">
              <DetectiveRaccoonScene scrollProgress={scrollProgress} />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
