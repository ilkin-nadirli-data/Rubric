import type { Metadata } from "next";
import { pythonBasicsTrack } from "@/data";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Admin Overview — Rubric",
  description:
    "Protected instructor & admin overview for learner progress, 0–100 sub-module scores, and earned badges.",
};

export default function AdminPage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#EEF2EC]">
      <Navbar />
      <main className="flex-1">
        <AdminDashboardClient track={pythonBasicsTrack} />
      </main>
      <Footer />
    </div>
  );
}
