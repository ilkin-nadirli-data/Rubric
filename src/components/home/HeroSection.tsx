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
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-[#2E3829] bg-[#1F261C]/90 px-8 py-10 backdrop-blur-sm">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#7F996A]/35 border-t-[#93AB7E]" />
          <span className="text-xs font-medium text-[#DCE4D4]">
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
      className="relative overflow-x-clip border-b border-[#C5D0BC] pb-16 pt-10 sm:pb-24 sm:pt-14 lg:pb-28 lg:pt-16"
    >
      {/* Background grid and subtle glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid-pattern bg-[size:36px_36px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_35%,#000_55%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 h-80 w-80 -translate-x-1/2 rounded-full bg-[#7F996A]/20 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-10 top-20 h-72 w-72 rounded-full bg-[#F7F9F5]/80 blur-[110px]"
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
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#C5D0BC] bg-[#F7F9F5] px-3.5 py-1.5 text-xs font-medium text-[#2F3E26] shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#5A7347]" />
              <span>AI-Powered Open-Ended Python Practice</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-[#171C15] sm:text-5xl lg:text-6xl">
              Learn Python with{" "}
              <span className="bg-gradient-to-r from-[#3F5331] via-[#5E784A] to-[#7F996A] bg-clip-text text-transparent">
                Rubric
              </span>{" "}
              by explaining, not guessing.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#424D3D] sm:text-lg">
              Go beyond multiple-choice quizzes. Answer open-ended{" "}
              <strong className="font-semibold text-[#171C15]">Python Basics</strong>{" "}
              questions in your own words, get instant Gemini AI feedback on{" "}
              <span className="font-semibold text-[#3D5230]">what&apos;s right</span>,{" "}
              <span className="font-semibold text-[#4E663E]">what&apos;s missing</span>,
              and earn 0–100 scores with custom completion badges.
            </p>

            {/* Primary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/tracks/python-basics"
                className="group inline-flex items-center gap-2.5 rounded-2xl bg-[#171C15] px-6 py-3.5 text-sm font-semibold text-[#F5F7F2] shadow-emerald-glow transition-all duration-200 hover:bg-[#1F261C] active:scale-[0.99]"
              >
                <span>Open Python Basics</span>
                <ArrowDownRight className="h-4 w-4 text-[#93AB7E] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </Link>

              <Link
                href="/modules/intro-data-types"
                className="inline-flex items-center gap-2 rounded-2xl border border-[#C5D0BC] bg-[#F7F9F5] px-5 py-3.5 text-sm font-semibold text-[#171C15] transition-all duration-200 hover:border-[#7F996A] hover:bg-[#FFFFFF]"
              >
                <WandSparkles className="h-4 w-4 text-[#5A7347]" />
                <span>Start Sub-Module 1</span>
              </Link>
            </div>

            {/* Key Feature Strip */}
            <div className="mt-10 grid w-full max-w-xl grid-cols-1 gap-3 border-t border-[#C5D0BC] pt-6 sm:grid-cols-3">
              <div className="flex items-center gap-2.5 rounded-xl border border-[#C5D0BC] bg-[#F7F9F5] px-3.5 py-2.5 shadow-sage-card">
                <Code2 className="h-4 w-4 shrink-0 text-[#5A7347]" />
                <div>
                  <div className="text-xs font-bold text-[#171C15]">
                    7 Sub-Modules
                  </div>
                  <div className="text-[11px] text-[#5C6657]">
                    35 Python Questions
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-xl border border-[#C5D0BC] bg-[#F7F9F5] px-3.5 py-2.5 shadow-sage-card">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#5A7347]" />
                <div>
                  <div className="text-xs font-bold text-[#171C15]">
                    3-Part AI Feedback
                  </div>
                  <div className="text-[11px] text-[#5C6657]">
                    Right • Missing • Improve
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-xl border border-[#C5D0BC] bg-[#F7F9F5] px-3.5 py-2.5 shadow-sage-card">
                <Award className="h-4 w-4 shrink-0 text-[#5A7347]" />
                <div>
                  <div className="text-xs font-bold text-[#171C15]">
                    100-Pt Badges
                  </div>
                  <div className="text-[11px] text-[#5C6657]">
                    Track % &amp; Tiers
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right: Pixar-inspired Stylized 3D Detective Raccoon Scene */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative rounded-3xl border border-[#1F261C] bg-gradient-to-b from-[#1F261C] via-[#171C15] to-[#232B1F] p-2 shadow-2xl">
              <DetectiveRaccoonScene scrollProgress={scrollProgress} />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
