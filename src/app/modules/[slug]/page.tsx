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
    return { title: "Modul Tapılmadı — Rubric" };
  }
  return {
    title: `${mod.title} — Rubric Python Modulu`,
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
    <ModuleWorkspace
      module={currentModule}
      prevModule={prev}
      nextModule={next}
    />
  );
}
