"use client";

import Link from "next/link";
import { SearchCode, Sparkles, Terminal } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-800/80 bg-[#090D16]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 focus:outline-none"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/20 via-[#162033] to-cyan-400/20 shadow-emerald-glow transition-transform duration-300 group-hover:scale-105">
            <SearchCode className="h-5 w-5 text-emerald-400 transition-colors group-hover:text-cyan-300" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-slate-100">
                Rubric
              </span>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                AI Lab
              </span>
            </div>
            <span className="text-[11px] text-slate-400">
              Açıq Suallar &amp; Analitik Rəy
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          <Link
            href="/#modules"
            className="text-sm font-medium text-slate-300 transition-colors hover:text-emerald-400"
          >
            Python Modulları
          </Link>
          <Link
            href="/#how-it-works"
            className="text-sm font-medium text-slate-300 transition-colors hover:text-cyan-400"
          >
            Necə İşləyir?
          </Link>
          <div className="flex items-center gap-1.5 rounded-full border border-slate-800 bg-[#111827] px-3 py-1 text-xs text-slate-400">
            <Terminal className="h-3.5 w-3.5 text-cyan-400" />
            <span>9 Modul • 27 Sual</span>
          </div>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/modules/variables-types"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-300 transition-all duration-200 hover:border-emerald-400 hover:bg-emerald-500/25 hover:text-white sm:text-sm"
          >
            <Sparkles className="h-4 w-4 text-emerald-400" />
            <span>Məşqə Başla</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
