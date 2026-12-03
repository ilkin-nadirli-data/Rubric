import Link from "next/link";
import { SearchCode } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#090D16] py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-[#111827]">
            <SearchCode className="h-4 w-4 text-emerald-400" />
          </div>
          <span className="text-sm font-bold text-slate-200">Rubric</span>
          <span className="text-xs text-slate-500">
            • Açıq Suallar &amp; AI Rubrik Platforması
          </span>
        </div>

        <div className="flex items-center gap-6 text-xs text-slate-400">
          <Link
            href="/#modules"
            className="transition-colors hover:text-emerald-400"
          >
            Modullar
          </Link>
          <Link
            href="/#how-it-works"
            className="transition-colors hover:text-cyan-400"
          >
            Arxitektura
          </Link>
          <span className="text-slate-600">Next.js • TypeScript • R3F</span>
        </div>
      </div>
    </footer>
  );
}
