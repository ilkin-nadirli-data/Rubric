import type { Metadata } from "next";
import { pythonBasicsTrack } from "@/data";
import { ProfileDashboard } from "@/components/profile/ProfileDashboard";

export const metadata: Metadata = {
  title: "My Profile, Scores & Custom Badges — Rubric",
  description:
    "View your Rubric account, 0–100 Python Basics sub-module scores, and custom completion-percentage badges.",
};

export default function ProfilePage() {
  return <ProfileDashboard track={pythonBasicsTrack} />;
}
