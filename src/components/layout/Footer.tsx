import Link from "next/link";
import { SearchCode } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#D6DFD2] bg-[#E8EEE5] py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#157347] bg-[#198754]">
            <SearchCode className="h-4 w-4 text-[#F8FAF7]" />
          </div>
          <span className="text-sm font-bold text-[#16211B]">Rubric</span>
          <span className="text-xs text-[#4F5E55]">
            • Open-Ended Python Practice &amp; AI Rubric Feedback
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#4F5E55]">
          <Link
            href="/tracks/python-basics"
            className="transition-colors hover:text-[#157347]"
          >
            Python Basics
          </Link>
          <Link
            href="/#modules"
            className="transition-colors hover:text-[#157347]"
          >
            Sub-Modules
          </Link>
          <Link
            href="/profile"
            className="transition-colors hover:text-[#157347]"
          >
            Badges &amp; Profile
          </Link>
          <Link
            href="/admin"
            className="transition-colors hover:text-[#157347]"
          >
            Admin
          </Link>
          <span className="text-[#4F5E55]/85">Next.js • Gemini AI • R3F</span>
        </div>
      </div>
    </footer>
  );
}
