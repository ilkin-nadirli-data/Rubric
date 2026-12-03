"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowUpRight,
  BrainCircuit,
  CheckCircle2,
  Clock,
  FileCode2,
  Layers3,
  MessageSquareCode,
} from "lucide-react";
import { LearningModule } from "@/types/rubric";
import { ModuleIcon } from "@/components/ui/ModuleIcon";
import { ProgressMap, readProgressMap } from "@/lib/progressStorage";
import { cn } from "@/lib/utils";

interface ModulesGridSectionProps {
  modules: LearningModule[];
}

const difficultyStyles: Record<LearningModule["difficulty"], string> = {
  Başlanğıc:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  Orta: "border-cyan-400/30 bg-cyan-400/10 text-cyan-300",
  İrəli: "border-amber-400/30 bg-amber-400/10 text-amber-300",
};

export function ModulesGridSection({ modules }: ModulesGridSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const howRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState<ProgressMap>({});

  useEffect(() => {
    setProgress(readProgressMap());
  }, []);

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
          {/* Bölmə Başlığı */}
          <div className="rubric-section-heading mb-12 flex flex-col justify-between gap-6 border-b border-slate-800/80 pb-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-[#111827] px-3 py-1 text-xs font-semibold text-cyan-300">
                <Layers3 className="h-3.5 w-3.5 text-cyan-400" />
                <span>Python Kurikulumu • 3x3 Modul Şəbəkəsi</span>
              </div>
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Açıq Suallar Modullarını Seçin
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
                Hər modul Python-un kritik bir qatını əhatə edir. İstənilən
                karta klikləyərək açıq texniki sualları cavablandırın və dərhal
                rubrik əsaslı analitik rəy əldə edin.
              </p>
            </div>

            <div className="flex items-center gap-3 self-start rounded-2xl border border-slate-800 bg-[#111827] px-4 py-3 text-xs text-slate-300 lg:self-auto">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span>
                Aktiv İstiqamət:{" "}
                <strong className="text-white">Python 3.12+</strong> (Yeni
                dillər üçün genişləndirilə bilən struktur)
              </span>
            </div>
          </div>

          {/* 3x3 Modul Şəbəkəsi */}
          <div className="rubric-modules-grid grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {modules.map((mod) => {
              const completedCount = mod.questions.filter(
                (q) => (progress[q.id]?.bestScore ?? 0) > 0
              ).length;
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
                  {/* Üst Sətir: Modul Nömrəsi, İkon və Çətinlik */}
                  <div>
                    <div className="mb-5 flex items-center justify-between gap-3">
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
                        <span className="font-mono text-xs font-semibold tracking-wider text-slate-500">
                          MODUL {String(mod.order).padStart(2, "0")}
                        </span>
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

                    {/* Başlıq və Təsvir */}
                    <h3 className="text-lg font-bold text-slate-100 transition-colors group-hover:text-white">
                      {mod.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-400">
                      {mod.shortDescription}
                    </p>

                    {/* Konsept Etiketləri */}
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

                  {/* Alt Sətir: Sual Sayı, Müddət və Keçid Oxu */}
                  <div className="mt-6 flex items-center justify-between border-t border-slate-800/80 pt-4 text-xs text-slate-400">
                    <div className="flex items-center gap-3">
                      <span>{mod.questions.length} açıq sual</span>
                      <span className="text-slate-700">•</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-500" />
                        {mod.estimatedMinutes} dəq
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {completedCount > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          {completedCount}/{mod.questions.length}
                        </span>
                      )}
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 font-semibold transition-colors",
                          isEmerald
                            ? "text-emerald-400 group-hover:text-emerald-300"
                            : "text-cyan-400 group-hover:text-cyan-300"
                        )}
                      >
                        <span>Başla</span>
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

      {/* Necə İşləyir? Analitik Axın Bölməsi */}
      <section
        id="how-it-works"
        ref={howRef}
        className="scroll-mt-20 overflow-x-clip border-t border-slate-800/70 bg-[#0B101C]/60 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
              Qiymətləndirmə Arxitekturası
            </span>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              Rubric cavablarınızı necə analiz edir?
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="rubric-step-card rounded-2xl border border-slate-800 bg-[#111827] p-6">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                <MessageSquareCode className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-slate-100">
                1. Açıq Texniki İzah Yazın
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Real texniki müsahibələrdə olduğu kimi anlayışı öz sözlərinizlə
                əsaslandırın və istəsəniz qısa Python kod nümunəsi əlavə edin.
              </p>
            </div>

            <div className="rubric-step-card rounded-2xl border border-slate-800 bg-[#111827] p-6">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-400">
                <BrainCircuit className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-slate-100">
                2. Çoxmeyarlı Rubrik Yoxlaması
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Sistem cavabınızı hər sual üçün tərtib olunmuş çəkili texniki
                meyarlar, terminologiya dəqiqliyi və səbəb-nəticə strukturuna
                görə qiymətləndirir.
              </p>
            </div>

            <div className="rubric-step-card rounded-2xl border border-slate-800 bg-[#111827] p-6">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                <FileCode2 className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-slate-100">
                3. Hədəfli Təkmilləşdirmə Dövrü
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Nəyin doğru olduğunu, hansı incəliyin unudulduğunu və cavabı
                necə gücləndirəcəyinizi görüb cavabınızı yenidən sınayın.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
