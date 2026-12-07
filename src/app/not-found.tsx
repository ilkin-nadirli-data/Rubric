import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#C5D0BC] bg-[#F7F9F5] text-[#4A603A] shadow-sage-card">
        <SearchX className="h-8 w-8" />
      </div>
      <h1 className="text-2xl font-bold text-[#171C15]">Page or Module Not Found</h1>
      <p className="mt-2 text-sm text-[#5C6657]">
        The page you are looking for doesn&apos;t exist. Head back to explore all 7
        Python Basics sub-modules.
      </p>
      <Link
        href="/tracks/python-basics"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#171C15] px-5 py-2.5 text-sm font-semibold text-[#F5F7F2] transition-all hover:bg-[#1F261C]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Go to Python Basics</span>
      </Link>
    </div>
  );
}
