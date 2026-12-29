import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import { loadPublicProfileByUsername } from "@/lib/profile/load-profile";
import { LiftDexExplorer } from "@/components/LiftDexExplorer";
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
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: `${profile.displayName} LiftDex Trophy Card` }],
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
    return (
      <main className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] p-6 space-y-4">
          <div className="w-10 h-10 rounded-lg bg-[var(--bg-raised)] border border-[var(--border-control)] flex items-center justify-center text-[var(--text-secondary)]">
            <Lock className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <div className="space-y-1">
            <h1 className="text-lg font-medium text-[var(--text-primary)]">
              Profile unavailable
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              This LiftDex athlete profile is either private or does not exist.
            </p>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <Link
              href="/"
              className="focus-ring inline-flex items-center gap-2 h-9 px-3.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium transition-colors duration-150"
            >
              <span>Explore LiftDex</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </main>
    );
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
          <a
            href="/api/auth/login"
            className="focus-ring inline-flex items-center gap-1.5 h-9 px-3 sm:px-3.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium transition-colors duration-150 whitespace-nowrap"
          >
            <span className="sm:hidden">Connect</span>
            <span className="hidden sm:inline">Connect with Hevy</span>
            <ArrowRight className="w-4 h-4 hidden sm:inline" strokeWidth={1.5} />
          </a>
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
          Loading public profile
        </div>
      }
    >
      <PublicProfileContent {...props} />
    </Suspense>
  );
}
