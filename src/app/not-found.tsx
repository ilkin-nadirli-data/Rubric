import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D6DFD2] bg-[#DCE7DC] text-[#198754] shadow-sage-card">
        <SearchX className="h-8 w-8" />
      </div>
      <h1 className="text-2xl font-bold text-[#16211B]">Page or Module Not Found</h1>
      <p className="mt-2 text-sm text-[#4F5E55]">
        The page you are looking for doesn&apos;t exist. Head back to explore all 7
        Python Basics sub-modules.
      </p>
      <Link
        href="/tracks/python-basics"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#198754] px-5 py-2.5 text-sm font-semibold text-[#F8FAF7] shadow-emerald-glow transition-all hover:bg-[#157347]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Go to Python Basics</span>
      </Link>
    </div>
  );
}
