import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllModules, getModuleBySlug } from "@/data";
import { ModuleWorkspace } from "@/components/module/ModuleWorkspace";

interface ModulePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllModules().map((mod) => ({
    slug: mod.slug,
  }));
}

export async function generateMetadata({
  params,
}: ModulePageProps): Promise<Metadata> {
  const { slug } = await params;
  const mod = getModuleBySlug(slug);
  if (!mod) {
    return { title: "Sub-Module Not Found — Rubric" };
  }
  return {
    title: `${mod.title} — Python Basics | Rubric`,
    description: mod.shortDescription,
  };
}

export default async function ModulePage({ params }: ModulePageProps) {
  const { slug } = await params;
  const allModules = getAllModules();
  const currentIndex = allModules.findIndex((m) => m.slug === slug);

  if (currentIndex === -1) {
    notFound();
  }

  const currentModule = allModules[currentIndex];
  const prev =
    currentIndex > 0
      ? {
          slug: allModules[currentIndex - 1].slug,
          title: allModules[currentIndex - 1].title,
        }
      : undefined;
  const next =
    currentIndex < allModules.length - 1
      ? {
          slug: allModules[currentIndex + 1].slug,
          title: allModules[currentIndex + 1].title,
        }
      : undefined;

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-[#5C6657]">
          Loading sub-module workspace...
        </div>
      }
    >
      <ModuleWorkspace
        module={currentModule}
        prevModule={prev}
        nextModule={next}
      />
    </Suspense>
  );
}
