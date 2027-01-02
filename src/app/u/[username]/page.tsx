import { Suspense } from "react";
import type { Metadata } from "next";
import { loadPublicProfileByUsername } from "@/lib/profile/load-profile";
import { ConnectHevyButton } from "@/components/ConnectHevyButton";
import { LiftDexExplorer } from "@/components/LiftDexExplorer";
import { PublicProfileUnavailable } from "@/components/PublicProfileUnavailable";
import { TrophyCardExportButton } from "@/components/TrophyCardExportButton";

interface PublicProfilePageProps {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: PublicProfilePageProps): Promise<Metadata> {
  const { username } = await params;
  const profile = await loadPublicProfileByUsername(username);

  if (!profile) {
    return {
      title: "Profile unavailable — LiftDex",
      description: "This LiftDex profile is private or does not exist.",
    };
  }

  const { evaluation } = profile;
  const title = `${profile.displayName} (@${profile.username}) — Lvl ${evaluation.level} ${evaluation.rpgClass} | LiftDex`;
  const description = `${evaluation.unlockedCount}/${evaluation.totalCount} trophies unlocked (${evaluation.tierCounts.PLATINUM} Platinum, ${evaluation.tierCounts.GOLD} Gold, ${evaluation.tierCounts.SILVER} Silver, ${evaluation.tierCounts.BRONZE} Bronze) across ${profile.workoutCount} Hevy workouts.`;
  const ogImageUrl = `/api/og/${encodeURIComponent(profile.username)}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "profile",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${profile.displayName} LiftDex Trophy Card`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

async function PublicProfileContent({ params }: PublicProfilePageProps) {
  const { username } = await params;
  const profile = await loadPublicProfileByUsername(username);

  if (!profile) {
    return <PublicProfileUnavailable />;
  }

  return (
    <LiftDexExplorer
      username={profile.username}
      displayName={profile.displayName}
      workoutCount={profile.workoutCount}
      evaluation={profile.evaluation}
      isDemo={profile.isDemo}
      headerActions={
        <div className="flex items-center gap-1.5 sm:gap-2">
          <TrophyCardExportButton username={profile.username} isPublic />
          <ConnectHevyButton />
        </div>
      }
    />
  );
}

export default function PublicProfilePage(props: PublicProfilePageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-secondary)] flex items-center justify-center text-sm font-mono">
          Loading...
        </div>
      }
    >
      <PublicProfileContent {...props} />
    </Suspense>
  );
}
