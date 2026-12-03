import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllTracks, getTrackBySlug } from "@/data";
import { TrackOverviewClient } from "@/components/track/TrackOverviewClient";

interface TrackPageProps {
  params: Promise<{ trackSlug: string }>;
}

export async function generateStaticParams() {
  return getAllTracks().map((track) => ({
    trackSlug: track.slug,
  }));
}

export async function generateMetadata({
  params,
}: TrackPageProps): Promise<Metadata> {
  const { trackSlug } = await params;
  const track = getTrackBySlug(trackSlug);
  if (!track) {
    return { title: "Track Not Found — Rubric" };
  }
  return {
    title: `${track.title} — Rubric Python Track`,
    description: track.description,
  };
}

export default async function TrackPage({ params }: TrackPageProps) {
  const { trackSlug } = await params;
  const track = getTrackBySlug(trackSlug);

  if (!track) {
    notFound();
  }

  return <TrackOverviewClient track={track} />;
}
