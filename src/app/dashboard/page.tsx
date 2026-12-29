import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUserId } from "@/lib/auth/session";
import { loadProfileByUserId } from "@/lib/profile/load-profile";
import { DashboardWorkspace } from "@/components/DashboardWorkspace";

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
    <DashboardWorkspace
      username={profile.username}
      displayName={profile.displayName}
      workoutCount={profile.workoutCount}
      initialIsPublic={profile.isPublic}
      hasSyncedBefore={Boolean(profile.initialSyncCompletedAt)}
      evaluation={profile.evaluation}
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
