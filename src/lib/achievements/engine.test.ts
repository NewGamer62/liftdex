import { describe, expect, it } from "vitest";
import { evaluateAllAchievements, computeLevelFromXp, resolveTier } from "./engine";
import type { EvaluationContext, NormalizedTemplate, NormalizedWorkout } from "./types";

function makeWorkout(overrides: Partial<NormalizedWorkout> = {}): NormalizedWorkout {
  const start = overrides.startTime ?? new Date("2026-10-05T06:00:00Z");
  const end = overrides.endTime ?? new Date(start.getTime() + 60 * 60 * 1000);
  return {
    id: overrides.id ?? "w1",
    title: overrides.title ?? "Push Day",
    description: overrides.description ?? null,
    startTime: start,
    endTime: end,
    durationMinutes: overrides.durationMinutes ?? 60,
    totalVolumeKg: overrides.totalVolumeKg ?? 8000,
    totalSets: overrides.totalSets ?? 15,
    totalReps: overrides.totalReps ?? 120,
    mediaCount: overrides.mediaCount ?? 0,
    exercises: overrides.exercises ?? [],
  };
}

describe("LiftDex Achievement Engine", () => {
  it("resolves tiers and next target accurately", () => {
    const tiers = { BRONZE: 60, SILVER: 80, GOLD: 100, PLATINUM: 120 };
    expect(resolveTier(40, tiers)).toEqual({ tier: "NONE", nextTarget: 60 });
    expect(resolveTier(60, tiers)).toEqual({ tier: "BRONZE", nextTarget: 80 });
    expect(resolveTier(100, tiers)).toEqual({ tier: "GOLD", nextTarget: 120 });
    expect(resolveTier(140, tiers)).toEqual({ tier: "PLATINUM", nextTarget: 120 });
  });

  it("computes progressive RPG levels from XP", () => {
    expect(computeLevelFromXp(0)).toEqual({ level: 1, currentLevelXp: 0, nextLevelXp: 250 });
    expect(computeLevelFromXp(250)).toEqual({ level: 2, currentLevelXp: 0, nextLevelXp: 400 });
    expect(computeLevelFromXp(700)).toEqual({ level: 3, currentLevelXp: 50, nextLevelXp: 550 });
  });

  it("evaluates bench press, failure sets, dawn vampire, and comeback achievements", () => {
    const templates = new Map<string, NormalizedTemplate>([
      [
        "bench_1",
        {
          id: "bench_1",
          title: "Bench Press (Barbell)",
          primaryMuscleGroup: "chest",
          secondaryMuscleGroups: ["triceps", "shoulders"],
          equipment: "barbell",
          isCustom: false,
        },
      ],
    ]);

    const ctx: EvaluationContext = {
      templates,
      bodyWeights: [{ date: "2026-10-01", weightKg: 80 }],
      workouts: [
        makeWorkout({
          id: "w1",
          startTime: new Date("2026-08-01T05:30:00Z"),
          totalVolumeKg: 12000,
          exercises: [
            {
              title: "Bench Press (Barbell)",
              exerciseTemplateId: "bench_1",
              supersetId: null,
              sets: [
                { type: "warmup", weightKg: 60, reps: 10, distanceMeters: null, durationSeconds: null, rpe: null },
                { type: "normal", weightKg: 100, reps: 5, distanceMeters: null, durationSeconds: null, rpe: 10 },
                { type: "failure", weightKg: 90, reps: 8, distanceMeters: null, durationSeconds: null, rpe: 10 },
              ],
            },
          ],
        }),
        makeWorkout({
          id: "w2",
          startTime: new Date("2026-09-15T05:45:00Z"),
          totalVolumeKg: 6000,
          mediaCount: 1,
        }),
        makeWorkout({
          id: "w3",
          startTime: new Date("2026-09-22T06:00:00Z"),
          totalVolumeKg: 6000,
        }),
      ],
    };

    const result = evaluateAllAchievements(ctx);
    const byId = new Map(result.achievements.map((a) => [a.id, a]));

    expect(byId.get("bench_centurion")?.tier).toBe("GOLD");
    expect(byId.get("relative_strength")?.tier).toBe("SILVER"); // 100 / 80 = 1.25x BW
    expect(byId.get("gym_vampire")?.tier).toBe("BRONZE"); // 3 workouts before 06:15
    expect(byId.get("back_from_the_dead")?.tier).toBe("BRONZE"); // 45-day gap between w1 and w2
    expect(byId.get("gym_paparazzi")?.tier).toBe("BRONZE");
    expect(result.xp).toBeGreaterThan(0);
    expect(result.level).toBeGreaterThan(1);
  });

  it("matches Big 3 lifts regardless of localized French or Spanish titles via Hevy template IDs", () => {
    const ctx: EvaluationContext = {
      templates: new Map(),
      bodyWeights: [],
      workouts: [
        makeWorkout({
          id: "w_fr",
          exercises: [
            {
              title: "Développé Couché (Barre)",
              exerciseTemplateId: "79D0BB3A",
              supersetId: null,
              sets: [{ type: "normal", weightKg: 105, reps: 1, distanceMeters: null, durationSeconds: null, rpe: 9.5 }],
            },
            {
              title: "Squat (Barre)",
              exerciseTemplateId: "D04AC939",
              supersetId: null,
              sets: [{ type: "normal", weightKg: 100, reps: 5, distanceMeters: null, durationSeconds: null, rpe: 8.5 }],
            },
            {
              title: "Soulevé de Terre (Barre)",
              exerciseTemplateId: "C6272009",
              supersetId: null,
              sets: [{ type: "normal", weightKg: 180, reps: 1, distanceMeters: null, durationSeconds: null, rpe: 10 }],
            },
          ],
        }),
      ],
    };

    const result = evaluateAllAchievements(ctx);
    const byId = new Map(result.achievements.map((a) => [a.id, a]));

    expect(byId.get("bench_centurion")?.currentValue).toBe(105);
    expect(byId.get("bench_centurion")?.tier).toBe("GOLD");
    expect(byId.get("squat_monarch")?.currentValue).toBe(100);
    expect(byId.get("squat_monarch")?.tier).toBe("BRONZE");
    expect(byId.get("deadlift_titan")?.currentValue).toBe(180);
    expect(byId.get("deadlift_titan")?.tier).toBe("GOLD");
  });
});
