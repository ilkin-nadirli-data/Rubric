import Link from "next/link";
import { SearchCode } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#E2E7DF] bg-[#FFFFFF] py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#137A4E] bg-[#1A8F5C]">
            <SearchCode className="h-4 w-4 text-[#FFFFFF]" />
          </div>
          <span className="text-sm font-bold text-[#141816]">Rubric</span>
          <span className="text-xs text-[#647068]">
            • Open-Ended Python Practice &amp; AI Rubric Feedback
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#647068]">
          <Link
            href="/tracks/python-basics"
            className="transition-colors hover:text-[#1A8F5C]"
          >
            Python Basics
          </Link>
          <Link
            href="/#modules"
            className="transition-colors hover:text-[#1A8F5C]"
          >
            Sub-Modules
          </Link>
          <Link
            href="/profile"
            className="transition-colors hover:text-[#1A8F5C]"
          >
            Badges &amp; Profile
          </Link>
          <Link
            href="/admin"
            className="transition-colors hover:text-[#1A8F5C]"
          >
            Admin
          </Link>
          <span className="text-[#647068]/80">Next.js • Gemini AI • R3F</span>
        </div>
      </div>
    </footer>
  );
}
