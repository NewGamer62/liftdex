import { prisma } from "@/lib/prisma";
import { ACHIEVEMENT_CATALOG } from "@/lib/achievements/catalog";
import { computeLevelFromXp, evaluateAllAchievements, xpForTier } from "@/lib/achievements/engine";
import { getDemoEvaluation } from "@/lib/achievements/demo";
import type {
  BranchId,
  EvaluatedAchievement,
  EvaluationResult,
  NormalizedExercise,
  NormalizedTemplate,
  NormalizedWorkout,
  Tier,
} from "@/lib/achievements/types";

export interface LoadedAthleteProfile {
  username: string;
  displayName: string;
  workoutCount: number;
  isPublic: boolean;
  lastSyncedAt: Date | null;
  initialSyncCompletedAt: Date | null;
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
    initialSyncCompletedAt: user.initialSyncCompletedAt,
    isDemo: false,
    evaluation,
  };
}

function isDemoUsername(normalized: string): boolean {
  return normalized === "demo" || normalized === "alex_iron";
}

function buildDemoProfile(): LoadedAthleteProfile {
  const demo = getDemoEvaluation();
  return {
    username: demo.username,
    displayName: demo.displayName,
    workoutCount: demo.workoutCount,
    isPublic: true,
    lastSyncedAt: null,
    initialSyncCompletedAt: null,
    isDemo: true,
    evaluation: demo.evaluation,
  };
}

export async function loadPublicProfileByUsername(
  rawUsername: string
): Promise<LoadedAthleteProfile | null> {
  const normalized = rawUsername.trim().toLowerCase();
  if (!normalized) return null;

  let user = null;
  try {
    user = await prisma.user.findFirst({
      where: {
        username: { equals: rawUsername.trim(), mode: "insensitive" },
        isPublic: true,
      },
      include: {
        workouts: { orderBy: { startTime: "asc" } },
        bodyWeights: { orderBy: { date: "desc" } },
      },
    });
  } catch (err) {
    if (isDemoUsername(normalized)) return buildDemoProfile();
    throw err;
  }

  if (!user) {
    return isDemoUsername(normalized) ? buildDemoProfile() : null;
  }

  const evaluation = await buildEvaluationForUser(user);
  return {
    username: user.username,
    displayName: user.name || user.username,
    workoutCount: user.workouts.length,
    isPublic: true,
    lastSyncedAt: user.lastSyncedAt,
    initialSyncCompletedAt: user.initialSyncCompletedAt,
    isDemo: false,
    evaluation,
  };
}

/**
 * Lightweight profile loader for OG/PNG trophy card generation.
 * Checks visibility with a scalar-only query BEFORE loading any achievement rows
 * (eliminates DB amplification on private profiles and username timing side-channels),
 * and reads precomputed User + UserAchievement rows instead of re-evaluating WorkoutRecord.
 */
export async function loadProfileForCard(
  rawUsername: string,
  sessionUserId: string | null
): Promise<LoadedAthleteProfile | null> {
  const normalized = rawUsername.trim().toLowerCase();
  if (!normalized) return null;

  let user = null;
  try {
    user = await prisma.user.findFirst({
      where: {
        username: { equals: rawUsername.trim(), mode: "insensitive" },
      },
      select: {
        id: true,
        username: true,
        name: true,
        isPublic: true,
        xp: true,
        level: true,
        rpgClass: true,
        totalWorkoutsSynced: true,
        lastSyncedAt: true,
        initialSyncCompletedAt: true,
      },
    });
  } catch (err) {
    if (isDemoUsername(normalized)) return buildDemoProfile();
    throw err;
  }

  if (!user) {
    return isDemoUsername(normalized) ? buildDemoProfile() : null;
  }
  if (!user.isPublic && (sessionUserId === null || user.id !== sessionUserId)) {
    return null;
  }

  const [storedAchievements, stats, totalUsers] = await Promise.all([
    prisma.userAchievement.findMany({
      where: { userId: user.id },
      select: {
        achievementId: true,
        tier: true,
        currentValue: true,
        targetValue: true,
        unlockedAt: true,
        triggerWorkoutId: true,
      },
    }),
    prisma.achievementStat.findMany({
      select: { achievementId: true, unlockedUsersCount: true },
    }),
    prisma.user.count(),
  ]);

  const storedMap = new Map(storedAchievements.map((row) => [row.achievementId, row]));
  const rarityMap = new Map<string, number>();
  if (totalUsers > 0) {
    for (const s of stats) {
      rarityMap.set(s.achievementId, Math.round((s.unlockedUsersCount / totalUsers) * 1000) / 10);
    }
  }

  const branchXp: Record<BranchId, number> = {
    strength: 0,
    volume: 0,
    consistency: 0,
    mastery: 0,
    chaos: 0,
  };
  const tierCounts = { PLATINUM: 0, GOLD: 0, SILVER: 0, BRONZE: 0 };
  let unlockedCount = 0;

  const achievements: EvaluatedAchievement[] = ACHIEVEMENT_CATALOG.map((def) => {
    const stored = storedMap.get(def.id);
    const tier = (stored?.tier ?? "NONE") as Tier;
    const xpEarned = xpForTier(tier);
    branchXp[def.branch] += xpEarned;
    if (tier !== "NONE") {
      unlockedCount++;
      tierCounts[tier]++;
    }

    return {
      id: def.id,
      branch: def.branch,
      title: def.title,
      description: def.description,
      tone: def.tone,
      secret: Boolean(def.secret),
      secretHint: def.secretHint,
      unit: def.unit,
      tier,
      currentValue: stored?.currentValue ?? 0,
      nextTarget: stored?.targetValue ?? def.tiers.BRONZE,
      tiers: def.tiers,
      xpEarned,
      unlockedAt: stored?.unlockedAt ? stored.unlockedAt.toISOString() : null,
      triggerWorkoutId: stored?.triggerWorkoutId ?? null,
      rarityPercent: rarityMap.get(def.id),
    };
  });

  const { level, currentLevelXp, nextLevelXp } = computeLevelFromXp(user.xp);

  return {
    username: user.username,
    displayName: user.name || user.username,
    workoutCount: user.totalWorkoutsSynced,
    isPublic: user.isPublic,
    lastSyncedAt: user.lastSyncedAt,
    initialSyncCompletedAt: user.initialSyncCompletedAt,
    isDemo: false,
    evaluation: {
      xp: user.xp,
      level,
      currentLevelXp,
      nextLevelXp,
      rpgClass: user.rpgClass,
      branchXp,
      tierCounts,
      unlockedCount,
      totalCount: ACHIEVEMENT_CATALOG.length,
      achievements,
    },
  };
}
