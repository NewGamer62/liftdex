import { prisma } from "@/lib/prisma";
import { evaluateAllAchievements } from "@/lib/achievements/engine";
import { getDemoEvaluation } from "@/lib/achievements/demo";
import type {
  EvaluationResult,
  NormalizedExercise,
  NormalizedTemplate,
  NormalizedWorkout,
} from "@/lib/achievements/types";

export interface LoadedAthleteProfile {
  username: string;
  displayName: string;
  workoutCount: number;
  isPublic: boolean;
  lastSyncedAt: Date | null;
  isDemo: boolean;
  evaluation: EvaluationResult;
}

async function buildEvaluationForUser(user: {
  workouts: Array<{
    id: string;
    title: string;
    description: string | null;
    startTime: Date;
    endTime: Date;
    durationMinutes: number;
    totalVolumeKg: number;
    totalSets: number;
    totalReps: number;
    mediaCount: number;
    exercisesJson: unknown;
  }>;
  bodyWeights: Array<{ date: string; weightKg: number }>;
}): Promise<EvaluationResult> {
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
        type: t.type,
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

  return evaluateAllAchievements(
    {
      workouts: normalizedWorkouts,
      templates: templateMap,
      bodyWeights: user.bodyWeights.map((b) => ({ date: b.date, weightKg: b.weightKg })),
    },
    rarityMap
  );
}

export async function loadProfileByUserId(userId: string): Promise<LoadedAthleteProfile | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      workouts: { orderBy: { startTime: "asc" } },
      bodyWeights: { orderBy: { date: "desc" } },
    },
  });

  if (!user) return null;

  const evaluation = await buildEvaluationForUser(user);
  return {
    username: user.username,
    displayName: user.name || user.username,
    workoutCount: user.workouts.length,
    isPublic: user.isPublic,
    lastSyncedAt: user.lastSyncedAt,
    isDemo: false,
    evaluation,
  };
}

export async function loadPublicProfileByUsername(
  rawUsername: string
): Promise<LoadedAthleteProfile | null> {
  const normalized = rawUsername.trim().toLowerCase();
  if (!normalized) return null;

  if (normalized === "demo" || normalized === "alex_iron") {
    const demo = getDemoEvaluation();
    return {
      username: demo.username,
      displayName: demo.displayName,
      workoutCount: demo.workoutCount,
      isPublic: true,
      lastSyncedAt: null,
      isDemo: true,
      evaluation: demo.evaluation,
    };
  }

  const user = await prisma.user.findFirst({
    where: {
      username: { equals: rawUsername.trim(), mode: "insensitive" },
      isPublic: true,
    },
    include: {
      workouts: { orderBy: { startTime: "asc" } },
      bodyWeights: { orderBy: { date: "desc" } },
    },
  });

  if (!user) return null;

  const evaluation = await buildEvaluationForUser(user);
  return {
    username: user.username,
    displayName: user.name || user.username,
    workoutCount: user.workouts.length,
    isPublic: true,
    lastSyncedAt: user.lastSyncedAt,
    isDemo: false,
    evaluation,
  };
}

export async function loadProfileForCard(
  rawUsername: string,
  sessionUserId: string | null
): Promise<LoadedAthleteProfile | null> {
  const normalized = rawUsername.trim().toLowerCase();
  if (!normalized) return null;

  if (normalized === "demo" || normalized === "alex_iron") {
    const demo = getDemoEvaluation();
    return {
      username: demo.username,
      displayName: demo.displayName,
      workoutCount: demo.workoutCount,
      isPublic: true,
      lastSyncedAt: null,
      isDemo: true,
      evaluation: demo.evaluation,
    };
  }

  const user = await prisma.user.findFirst({
    where: {
      username: { equals: rawUsername.trim(), mode: "insensitive" },
    },
    include: {
      workouts: { orderBy: { startTime: "asc" } },
      bodyWeights: { orderBy: { date: "desc" } },
    },
  });

  if (!user) return null;
  if (!user.isPublic && (sessionUserId === null || user.id !== sessionUserId)) {
    return null;
  }

  const evaluation = await buildEvaluationForUser(user);
  return {
    username: user.username,
    displayName: user.name || user.username,
    workoutCount: user.workouts.length,
    isPublic: user.isPublic,
    lastSyncedAt: user.lastSyncedAt,
    isDemo: false,
    evaluation,
  };
}
