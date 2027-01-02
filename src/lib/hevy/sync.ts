import { Prisma, type AchievementTier } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  fetchHevyBodyMeasurementsPage,
  fetchHevyExerciseTemplatesPage,
  fetchHevyWorkoutById,
  fetchHevyWorkoutEventsPage,
  fetchHevyWorkoutsPage,
  getValidAccessToken,
} from "./client";
import type { HevyWorkout } from "./types";
import { evaluateAllAchievements } from "@/lib/achievements/engine";
import type {
  NormalizedExercise,
  NormalizedTemplate,
  NormalizedWorkout,
} from "@/lib/achievements/types";

export const SYNC_COOLDOWN_MS = 60 * 1000;
export const SYNC_LOCK_STALE_MS = 5 * 60 * 1000;

export class SyncConflictError extends Error {
  constructor(
    public status: 401 | 409 | 429,
    message: string,
    public retryAfterSeconds?: number
  ) {
    super(message);
    this.name = "SyncConflictError";
  }
}

export function normalizeHevyWorkout(w: HevyWorkout): NormalizedWorkout {
  const startTime = new Date(w.start_time);
  const endTime = new Date(w.end_time);
  const durationMinutes = Math.max(
    0,
    Math.round((endTime.getTime() - startTime.getTime()) / 60000)
  );

  let totalVolumeKg = 0;
  let totalSets = 0;
  let totalReps = 0;

  const exercises: NormalizedExercise[] = w.exercises.map((ex) => ({
    title: ex.title,
    exerciseTemplateId: ex.exercise_template_id,
    supersetId: ex.superset_id ?? null,
    sets: ex.sets.map((s) => {
      const weightKg = s.weight_kg ?? null;
      const reps = s.reps ?? null;
      if (s.type !== "warmup") {
        totalSets++;
        if (reps && reps > 0) {
          totalReps += reps;
          if (weightKg && weightKg > 0) {
            totalVolumeKg += weightKg * reps;
          }
        }
      }
      return {
        type: s.type,
        weightKg,
        reps,
        distanceMeters: s.distance_meters ?? null,
        durationSeconds: s.duration_seconds ?? null,
        rpe: s.rpe ?? null,
      };
    }),
  }));

  return {
    id: w.id,
    title: w.title,
    description: w.description ?? null,
    startTime,
    endTime,
    durationMinutes,
    totalVolumeKg: Math.round(totalVolumeKg * 10) / 10,
    totalSets,
    totalReps,
    mediaCount: w.media?.length ?? 0,
    exercises,
  };
}

async function upsertWorkoutRecord(userId: string, w: HevyWorkout) {
  const norm = normalizeHevyWorkout(w);
  const payload = {
    title: norm.title,
    description: norm.description,
    startTime: norm.startTime,
    endTime: norm.endTime,
    durationMinutes: norm.durationMinutes,
    totalVolumeKg: norm.totalVolumeKg,
    totalSets: norm.totalSets,
    totalReps: norm.totalReps,
    mediaCount: norm.mediaCount,
    exercisesJson: norm.exercises as unknown as Prisma.InputJsonValue,
  };

  // Scope update strictly by (id, userId) so a workout record belonging to another user can never be overwritten
  const updated = await prisma.workoutRecord.updateMany({
    where: { id: norm.id, userId },
    data: payload,
  });

  if (updated.count === 0) {
    try {
      await prisma.workoutRecord.create({
        data: {
          id: norm.id,
          userId,
          ...payload,
        },
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
        // Record ID exists under another user or was concurrently created; retry scoped update only
        await prisma.workoutRecord.updateMany({
          where: { id: norm.id, userId },
          data: payload,
        });
      } else {
        throw err;
      }
    }
  }
}

async function syncExerciseTemplatesIfNeeded(accessToken: string) {
  const existingCount = await prisma.exerciseTemplate.count();
  if (existingCount >= 300) return;

  let page = 1;
  let pageCount = 1;
  while (page <= pageCount && page <= 15) {
    const res = await fetchHevyExerciseTemplatesPage(accessToken, page, 100);
    pageCount = res.page_count;
    for (const t of res.exercise_templates) {
      await prisma.exerciseTemplate.upsert({
        where: { id: t.id },
        update: {
          title: t.title,
          type: t.type,
          primaryMuscleGroup: t.primary_muscle_group,
          secondaryMuscleGroups: t.secondary_muscle_groups,
          equipment: t.equipment,
          isCustom: t.is_custom,
          thumbnailUrl: t.thumbnail_url ?? null,
        },
        create: {
          id: t.id,
          title: t.title,
          type: t.type,
          primaryMuscleGroup: t.primary_muscle_group,
          secondaryMuscleGroups: t.secondary_muscle_groups,
          equipment: t.equipment,
          isCustom: t.is_custom,
          thumbnailUrl: t.thumbnail_url ?? null,
        },
      });
    }
    page++;
  }
}

export async function refreshAchievementStats(): Promise<void> {
  const grouped = await prisma.userAchievement.groupBy({
    by: ["achievementId", "tier"],
    where: { tier: { not: "NONE" } },
    _count: { userId: true },
  });

  const statsMap = new Map<string, { unlocked: number; platinum: number }>();
  for (const row of grouped) {
    const entry = statsMap.get(row.achievementId) ?? { unlocked: 0, platinum: 0 };
    entry.unlocked += row._count.userId;
    if (row.tier === "PLATINUM") entry.platinum += row._count.userId;
    statsMap.set(row.achievementId, entry);
  }

  const activeIds = Array.from(statsMap.keys());
  if (activeIds.length === 0) {
    await prisma.achievementStat.deleteMany();
  } else {
    await prisma.achievementStat.deleteMany({
      where: { achievementId: { notIn: activeIds } },
    });
  }

  for (const [achievementId, counts] of statsMap.entries()) {
    await prisma.achievementStat.upsert({
      where: { achievementId },
      update: {
        unlockedUsersCount: counts.unlocked,
        platinumUsersCount: counts.platinum,
      },
      create: {
        achievementId,
        unlockedUsersCount: counts.unlocked,
        platinumUsersCount: counts.platinum,
      },
    });
  }
}

export async function recomputeUserAchievements(
  userId: string,
  options: { updateLastSyncedAt?: boolean; markInitialSyncCompleted?: boolean } = {}
) {
  const [records, templates, bodyWeights] = await Promise.all([
    prisma.workoutRecord.findMany({
      where: { userId },
      orderBy: { startTime: "asc" },
    }),
    prisma.exerciseTemplate.findMany(),
    prisma.bodyWeightEntry.findMany({
      where: { userId },
      orderBy: { date: "desc" },
    }),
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

  const normalizedWorkouts: NormalizedWorkout[] = records.map((r) => ({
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

  const evaluation = evaluateAllAchievements({
    workouts: normalizedWorkouts,
    templates: templateMap,
    bodyWeights: bodyWeights.map((b) => ({ date: b.date, weightKg: b.weightKg })),
  });

  const now = new Date();
  await prisma.$transaction(
    async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: {
          xp: evaluation.xp,
          level: evaluation.level,
          rpgClass: evaluation.rpgClass,
          totalWorkoutsSynced: normalizedWorkouts.length,
          ...(options.updateLastSyncedAt ? { lastSyncedAt: now } : {}),
          ...(options.markInitialSyncCompleted ? { initialSyncCompletedAt: now } : {}),
        },
      });

      await Promise.all(
        evaluation.achievements.map((ach) =>
          tx.userAchievement.upsert({
            where: { userId_achievementId: { userId, achievementId: ach.id } },
            update: {
              tier: ach.tier as AchievementTier,
              currentValue: ach.currentValue,
              targetValue: ach.nextTarget,
              unlockedAt: ach.unlockedAt ? new Date(ach.unlockedAt) : null,
              triggerWorkoutId: ach.triggerWorkoutId,
            },
            create: {
              userId,
              achievementId: ach.id,
              tier: ach.tier as AchievementTier,
              currentValue: ach.currentValue,
              targetValue: ach.nextTarget,
              unlockedAt: ach.unlockedAt ? new Date(ach.unlockedAt) : null,
              triggerWorkoutId: ach.triggerWorkoutId,
            },
          })
        )
      );
    },
    { maxWait: 10_000, timeout: 15_000 }
  );

  // Refresh global rarity stats asynchronously-safe
  await refreshAchievementStats();

  return evaluation;
}

export async function syncUserFromHevy(userId: string) {
  const now = new Date();
  const staleBefore = new Date(now.getTime() - SYNC_LOCK_STALE_MS);
  const cooldownBefore = new Date(now.getTime() - SYNC_COOLDOWN_MS);

  const acquired = await prisma.user.updateMany({
    where: {
      id: userId,
      AND: [
        { OR: [{ syncingSince: null }, { syncingSince: { lt: staleBefore } }] },
        { OR: [{ lastSyncedAt: null }, { lastSyncedAt: { lt: cooldownBefore } }] },
      ],
    },
    data: { syncingSince: now },
  });

  if (acquired.count === 0) {
    const existing = await prisma.user.findUnique({
      where: { id: userId },
      select: { syncingSince: true, lastSyncedAt: true },
    });
    if (!existing) {
      throw new SyncConflictError(401, "Unauthorized");
    }
    if (existing.syncingSince && existing.syncingSince >= staleBefore) {
      throw new SyncConflictError(409, "A sync is already in progress. Please wait.");
    }
    const elapsedMs = existing.lastSyncedAt ? now.getTime() - existing.lastSyncedAt.getTime() : 0;
    const retryAfterSeconds = Math.max(1, Math.ceil((SYNC_COOLDOWN_MS - elapsedMs) / 1000));
    throw new SyncConflictError(
      429,
      `Please wait ${retryAfterSeconds}s before syncing again.`,
      retryAfterSeconds
    );
  }

  try {
    const user = await prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { id: true, lastSyncedAt: true, initialSyncCompletedAt: true },
    });
    const accessToken = await getValidAccessToken(userId);

    await syncExerciseTemplatesIfNeeded(accessToken);

    // Sync body weight (optional scope — swallow 403 gracefully if user didn't grant it)
    try {
      const bm = await fetchHevyBodyMeasurementsPage(accessToken, 1, 10);
      for (const entry of bm.body_measurements) {
        if (typeof entry.weight_kg === "number" && entry.weight_kg > 0) {
          await prisma.bodyWeightEntry.upsert({
            where: { userId_date: { userId, date: entry.date } },
            update: { weightKg: entry.weight_kg },
            create: { userId, date: entry.date, weightKg: entry.weight_kg },
          });
        }
      }
    } catch {
      // Scope read-body-measurement may not be granted; relative strength badge simply stays locked.
    }

    // Incremental sync only when a full historical import has already completed
    const isIncremental = Boolean(user.initialSyncCompletedAt && user.lastSyncedAt);
    if (isIncremental && user.lastSyncedAt) {
      let page = 1;
      let pageCount = 1;
      const sinceIso = user.lastSyncedAt.toISOString();
      while (page <= pageCount && page <= 50) {
        const res = await fetchHevyWorkoutEventsPage(accessToken, sinceIso, page, 10);
        pageCount = res.page_count;
        for (const ev of res.events) {
          if (ev.type === "updated") {
            await upsertWorkoutRecord(userId, ev.workout);
          } else if (ev.type === "deleted") {
            await prisma.workoutRecord.deleteMany({ where: { id: ev.id, userId } });
          }
        }
        page++;
      }
      return await recomputeUserAchievements(userId, { updateLastSyncedAt: true });
    }

    let page = 1;
    let pageCount = 1;
    while (page <= pageCount && page <= 150) {
      const res = await fetchHevyWorkoutsPage(accessToken, page, 10);
      pageCount = res.page_count;
      for (const w of res.workouts) {
        await upsertWorkoutRecord(userId, w);
      }
      page++;
    }

    return await recomputeUserAchievements(userId, {
      updateLastSyncedAt: true,
      markInitialSyncCompleted: true,
    });
  } finally {
    await prisma.user
      .updateMany({
        where: { id: userId, syncingSince: now },
        data: { syncingSince: null },
      })
      .catch(() => {});
  }
}

export async function syncSingleWorkoutFromWebhook(hevyUserId: string, workoutId: string) {
  const user = await prisma.user.findUnique({ where: { hevyUserId } });
  if (!user) return null;

  const accessToken = await getValidAccessToken(user.id);
  const workout = await fetchHevyWorkoutById(accessToken, workoutId);
  await upsertWorkoutRecord(user.id, workout);
  // Do NOT update lastSyncedAt or initialSyncCompletedAt so a webhook arriving
  // before the first manual sync cannot skip the full historical import.
  return recomputeUserAchievements(user.id);
}

export async function deleteSingleWorkoutFromWebhook(hevyUserId: string, workoutId: string) {
  const user = await prisma.user.findUnique({ where: { hevyUserId } });
  if (!user) return null;

  await prisma.workoutRecord.deleteMany({
    where: { id: workoutId, userId: user.id },
  });
  return recomputeUserAchievements(user.id);
}
