import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LogOut } from "lucide-react";
import { getSessionUserId } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { evaluateAllAchievements } from "@/lib/achievements/engine";
import type {
  NormalizedExercise,
  NormalizedTemplate,
  NormalizedWorkout,
} from "@/lib/achievements/types";
import { LiftDexExplorer } from "@/components/LiftDexExplorer";
import { SyncButton } from "@/components/SyncButton";

async function DashboardContent() {
  const userId = await getSessionUserId();
  if (!userId) {
    redirect("/");
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      workouts: { orderBy: { startTime: "asc" } },
      bodyWeights: { orderBy: { date: "desc" } },
    },
  });

  if (!user) {
    redirect("/");
  }

  const [templates, stats, totalUsers] = await Promise.all([
    prisma.exerciseTemplate.findMany(),
    prisma.achievementStat.findMany(),
    prisma.user.count(),
  ]);

  const templateMap = new Map<string, NormalizedTemplate>(
    templates.map((t) => [
      t.id,
      {
        id: t.id,
        title: t.title,
        primaryMuscleGroup: t.primaryMuscleGroup,
        secondaryMuscleGroups: t.secondaryMuscleGroups,
        equipment: t.equipment,
        isCustom: t.isCustom,
      },
    ])
  );

  const rarityMap = new Map<string, number>();
  if (totalUsers > 0) {
    for (const s of stats) {
      rarityMap.set(s.achievementId, Math.round((s.unlockedUsersCount / totalUsers) * 1000) / 10);
    }
  }

  const normalizedWorkouts: NormalizedWorkout[] = user.workouts.map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description,
    startTime: r.startTime,
    endTime: r.endTime,
    durationMinutes: r.durationMinutes,
    totalVolumeKg: r.totalVolumeKg,
    totalSets: r.totalSets,
    totalReps: r.totalReps,
    mediaCount: r.mediaCount,
    exercises: r.exercisesJson as unknown as NormalizedExercise[],
  }));

  const evaluation = evaluateAllAchievements(
    {
      workouts: normalizedWorkouts,
      templates: templateMap,
      bodyWeights: user.bodyWeights.map((b) => ({ date: b.date, weightKg: b.weightKg })),
    },
    rarityMap
  );

  return (
    <LiftDexExplorer
      username={user.username}
      displayName={user.name || user.username}
      workoutCount={user.workouts.length}
      evaluation={evaluation}
      headerActions={
        <div className="flex items-center gap-2">
          <SyncButton autoSync={!user.lastSyncedAt} />
          <a
            href="/api/auth/logout"
            className="focus-ring inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] border border-[var(--border-control)] text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150"
          >
            <LogOut className="w-4 h-4" strokeWidth={1.5} />
            <span className="hidden sm:inline">Log out</span>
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
