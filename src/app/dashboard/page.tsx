import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LogOut } from "lucide-react";
import { getSessionUserId } from "@/lib/auth/session";
import { loadProfileByUserId } from "@/lib/profile/load-profile";
import { LiftDexExplorer } from "@/components/LiftDexExplorer";
import { SyncButton } from "@/components/SyncButton";
import { ShareProfileControls } from "@/components/ShareProfileControls";

async function DashboardContent() {
  const userId = await getSessionUserId();
  if (!userId) {
    redirect("/");
  }

  const profile = await loadProfileByUserId(userId);
  if (!profile) {
    redirect("/");
  }

  return (
    <LiftDexExplorer
      username={profile.username}
      displayName={profile.displayName}
      workoutCount={profile.workoutCount}
      evaluation={profile.evaluation}
      headerActions={
        <div className="flex items-center gap-1.5 sm:gap-2">
          <ShareProfileControls
            username={profile.username}
            initialIsPublic={profile.isPublic}
          />
          <SyncButton autoSync={!profile.lastSyncedAt} />
          <a
            href="/api/auth/logout"
            className="focus-ring inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-lg bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] border border-[var(--border-control)] text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150"
          >
            <LogOut className="w-4 h-4" strokeWidth={1.5} />
            <span className="hidden md:inline">Log out</span>
          </a>
        </div>
      }
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-secondary)] flex items-center justify-center text-sm font-mono">
          Loading LiftDex profile
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
