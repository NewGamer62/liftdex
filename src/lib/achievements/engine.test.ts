import { describe, expect, it } from "vitest";
import { ACHIEVEMENT_CATALOG } from "./catalog";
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

  it("rewards calisthenics, marathon/cardio, and Hyrox hybrid athletes and keeps RPE as a secret chaos badge", () => {
    const templates = new Map<string, NormalizedTemplate>([
      [
        "pullup",
        {
          id: "pullup",
          title: "Pull Up",
          type: "bodyweight_reps",
          primaryMuscleGroup: "lats",
          secondaryMuscleGroups: ["biceps"],
          equipment: "none",
          isCustom: false,
        },
      ],
      [
        "plank",
        {
          id: "plank",
          title: "Plank",
          type: "duration",
          primaryMuscleGroup: "abdominals",
          secondaryMuscleGroups: [],
          equipment: "none",
          isCustom: false,
        },
      ],
      [
        "run",
        {
          id: "run",
          title: "Running",
          type: "distance_duration",
          primaryMuscleGroup: "cardio",
          secondaryMuscleGroups: [],
          equipment: "none",
          isCustom: false,
        },
      ],
    ]);

    const ctx: EvaluationContext = {
      templates,
      bodyWeights: [],
      workouts: [
        makeWorkout({
          id: "w_hybrid",
          exercises: [
            {
              title: "Pull Up",
              exerciseTemplateId: "pullup",
              supersetId: null,
              sets: [{ type: "normal", weightKg: null, reps: 520, distanceMeters: null, durationSeconds: null, rpe: null }],
            },
            {
              title: "Plank",
              exerciseTemplateId: "plank",
              supersetId: null,
              sets: [{ type: "normal", weightKg: null, reps: null, distanceMeters: null, durationSeconds: 960, rpe: null }],
            },
            {
              title: "Running",
              exerciseTemplateId: "run",
              supersetId: null,
              sets: [{ type: "normal", weightKg: null, reps: null, distanceMeters: 42200, durationSeconds: 7800, rpe: null }],
            },
          ],
        }),
      ],
    };

    const result = evaluateAllAchievements(ctx);
    const byId = new Map(result.achievements.map((a) => [a.id, a]));

    expect(byId.get("gravity_defier")?.tier).toBe("BRONZE"); // 520 bodyweight reps
    expect(byId.get("isometric_fortress")?.tier).toBe("BRONZE"); // 16 min plank
    expect(byId.get("distance_crusher")?.tier).toBe("SILVER"); // 42.2 km marathon
    expect(byId.get("engine_room")?.tier).toBe("BRONZE"); // 2.2 hours cardio
    expect(byId.get("hybrid_athlete")?.tier).toBe("BRONZE"); // 1 hybrid session
    expect(byId.get("rpe_ten_club")?.branch).toBe("chaos");
    expect(byId.get("rpe_ten_club")?.secret).toBe(true);
  });

  it("evaluates PR Hunter, Weighted Calisthenics, Dumbbell/Machine Specialists, Circuits, and High Density", () => {
    const templates = new Map<string, NormalizedTemplate>([
      ["db_press", { id: "db_press", title: "Incline Press (Dumbbell)", type: "weight_reps", primaryMuscleGroup: "chest", secondaryMuscleGroups: [], equipment: "dumbbell", isCustom: false }],
      ["cable_row", { id: "cable_row", title: "Seated Row (Machine)", type: "weight_reps", primaryMuscleGroup: "upper_back", secondaryMuscleGroups: [], equipment: "machine", isCustom: false }],
      ["w_pullup", { id: "w_pullup", title: "Weighted Pull Up", type: "bodyweight_reps", primaryMuscleGroup: "lats", secondaryMuscleGroups: [], equipment: "none", isCustom: false }],
    ]);

    const mkSets = (n: number, weightKg: number, reps: number) =>
      Array.from({ length: n }, () => ({
        type: "normal" as const,
        weightKg,
        reps,
        distanceMeters: null,
        durationSeconds: null,
        rpe: null,
      }));

    const ctx: EvaluationContext = {
      templates,
      bodyWeights: [],
      workouts: [
        makeWorkout({
          id: "w_base",
          startTime: new Date("2026-10-01T08:00:00Z"),
          durationMinutes: 30,
          exercises: [
            { title: "Incline Press (Dumbbell)", exerciseTemplateId: "db_press", supersetId: 1, sets: mkSets(25, 30, 10) },
            { title: "Seated Row (Machine)", exerciseTemplateId: "cable_row", supersetId: 1, sets: mkSets(25, 60, 10) },
            { title: "Weighted Pull Up", exerciseTemplateId: "w_pullup", supersetId: 1, sets: mkSets(10, 15, 6) },
          ],
        }),
        makeWorkout({
          id: "w_pr1",
          startTime: new Date("2026-10-08T08:00:00Z"),
          durationMinutes: 40,
          exercises: [
            { title: "Incline Press (Dumbbell)", exerciseTemplateId: "db_press", supersetId: null, sets: mkSets(25, 32, 10) },
            { title: "Seated Row (Machine)", exerciseTemplateId: "cable_row", supersetId: null, sets: mkSets(25, 65, 10) },
            { title: "Weighted Pull Up", exerciseTemplateId: "w_pullup", supersetId: null, sets: mkSets(5, 20, 6) },
          ],
        }),
        makeWorkout({
          id: "w_pr2",
          startTime: new Date("2026-10-15T08:00:00Z"),
          durationMinutes: 40,
          exercises: [
            { title: "Incline Press (Dumbbell)", exerciseTemplateId: "db_press", supersetId: null, sets: mkSets(5, 34, 10) },
            { title: "Seated Row (Machine)", exerciseTemplateId: "cable_row", supersetId: null, sets: mkSets(5, 70, 10) },
          ],
        }),
      ],
    };

    const result = evaluateAllAchievements(ctx);
    const byId = new Map(result.achievements.map((a) => [a.id, a]));

    expect(byId.get("pr_hunter")?.currentValue).toBe(5);
    expect(byId.get("pr_hunter")?.tier).toBe("BRONZE");
    expect(byId.get("weighted_calisthenics")?.tier).toBe("BRONZE");
    expect(byId.get("dumbbell_specialist")?.tier).toBe("BRONZE");
    expect(byId.get("machine_architect")?.tier).toBe("BRONZE");
    expect(byId.get("circuit_builder")?.tier).toBe("BRONZE");
    expect(byId.get("high_density_engine")?.tier).toBe("BRONZE");
  });

  it("unlocks 'That Used to Be My PR' when a former all-time working-set PR later becomes a warmup set", () => {
    const ctx: EvaluationContext = {
      templates: new Map(),
      bodyWeights: [],
      workouts: [
        makeWorkout({
          id: "w_july",
          title: "July Push",
          startTime: new Date("2026-07-05T10:00:00Z"),
          exercises: [
            {
              title: "Bench Press (Barbell)",
              exerciseTemplateId: "79D0BB3A",
              supersetId: null,
              sets: [
                { type: "warmup", weightKg: 40, reps: 10, distanceMeters: null, durationSeconds: null, rpe: null },
                { type: "normal", weightKg: 60, reps: 5, distanceMeters: null, durationSeconds: null, rpe: 9.5 },
              ],
            },
          ],
        }),
        // Same-workout or lighter warmups must not qualify
        makeWorkout({
          id: "w_aug",
          title: "August Push",
          startTime: new Date("2026-08-10T10:00:00Z"),
          exercises: [
            {
              title: "Bench Press (Barbell)",
              exerciseTemplateId: "79D0BB3A",
              supersetId: null,
              sets: [
                { type: "warmup", weightKg: 50, reps: 8, distanceMeters: null, durationSeconds: null, rpe: null },
                { type: "normal", weightKg: 75, reps: 5, distanceMeters: null, durationSeconds: null, rpe: 9 },
              ],
            },
          ],
        }),
        makeWorkout({
          id: "w_dec",
          title: "December Push",
          startTime: new Date("2026-12-01T10:00:00Z"),
          exercises: [
            {
              title: "Bench Press (Barbell)",
              exerciseTemplateId: "79D0BB3A",
              supersetId: null,
              sets: [
                { type: "warmup", weightKg: 60, reps: 10, distanceMeters: null, durationSeconds: null, rpe: null },
                { type: "normal", weightKg: 90, reps: 5, distanceMeters: null, durationSeconds: null, rpe: 8.5 },
              ],
            },
          ],
        }),
      ],
    };

    const result = evaluateAllAchievements(ctx);
    const ach = result.achievements.find((a) => a.id === "old_pr_warmup");

    expect(ach?.secret).toBe(true);
    expect(ach?.branch).toBe("chaos");
    expect(ach?.tier).toBe("BRONZE");
    expect(ach?.currentValue).toBe(1);
    expect(ach?.triggerWorkoutId).toBe("w_dec");
    expect(ach?.comparison).toEqual({
      exerciseTitle: "Bench Press (Barbell)",
      before: {
        label: "Former PR",
        workoutTitle: "July Push",
        date: "2026-07-05T10:00:00.000Z",
        weightKg: 60,
        reps: 5,
      },
      after: {
        label: "Now a Warmup",
        workoutTitle: "December Push",
        date: "2026-12-01T10:00:00.000Z",
        weightKg: 60,
        reps: 10,
      },
    });
  });

  it("does not unlock 'That Used to Be My PR' from a warmup in the same session or lighter than prior PRs", () => {
    const ctx: EvaluationContext = {
      templates: new Map(),
      bodyWeights: [],
      workouts: [
        makeWorkout({
          id: "w_single",
          startTime: new Date("2026-07-05T10:00:00Z"),
          exercises: [
            {
              title: "Squat (Barbell)",
              exerciseTemplateId: "D04AC939",
              supersetId: null,
              sets: [
                { type: "warmup", weightKg: 100, reps: 5, distanceMeters: null, durationSeconds: null, rpe: null },
                { type: "normal", weightKg: 100, reps: 5, distanceMeters: null, durationSeconds: null, rpe: 8 },
              ],
            },
          ],
        }),
        makeWorkout({
          id: "w_next",
          startTime: new Date("2026-07-12T10:00:00Z"),
          exercises: [
            {
              title: "Squat (Barbell)",
              exerciseTemplateId: "D04AC939",
              supersetId: null,
              sets: [
                { type: "warmup", weightKg: 90, reps: 5, distanceMeters: null, durationSeconds: null, rpe: null },
                { type: "normal", weightKg: 110, reps: 5, distanceMeters: null, durationSeconds: null, rpe: 8.5 },
              ],
            },
          ],
        }),
      ],
    };

    const result = evaluateAllAchievements(ctx);
    const ach = result.achievements.find((a) => a.id === "old_pr_warmup");

    expect(ach?.tier).toBe("NONE");
    expect(ach?.currentValue).toBe(0);
    expect(ach?.comparison).toBeUndefined();
  });

  it("contains exactly 39 achievements with strictly ascending tier thresholds", () => {
    expect(ACHIEVEMENT_CATALOG).toHaveLength(39);
    for (const def of ACHIEVEMENT_CATALOG) {
      expect(def.tiers.BRONZE).toBeLessThan(def.tiers.SILVER);
      expect(def.tiers.SILVER).toBeLessThan(def.tiers.GOLD);
      expect(def.tiers.GOLD).toBeLessThan(def.tiers.PLATINUM);
    }
  });

  it("blocks non-barbell custom exercises from relative_strength, respects timezoneOffsetMinutes, and tracks exact tier crossing", () => {
    const ctx: EvaluationContext = {
      templates: new Map(),
      bodyWeights: [{ date: "2026-10-01", weightKg: 80 }],
      timezoneOffsetMinutes: -300, // UTC-5
      workouts: [
        makeWorkout({
          id: "w_cross",
          startTime: new Date("2026-10-01T22:30:00Z"), // 17:30 local (NOT night owl)
          totalVolumeKg: 60_000, // crosses 50t BRONZE here
          mediaCount: 1,
          exercises: [
            {
              title: "Leg Press (Custom)",
              exerciseTemplateId: "custom_missing_tpl",
              supersetId: null,
              sets: [{ type: "normal", weightKg: 320, reps: 5, distanceMeters: null, durationSeconds: null, rpe: null }],
            },
          ],
        }),
        makeWorkout({
          id: "w_later",
          startTime: new Date("2026-10-08T22:30:00Z"),
          totalVolumeKg: 10_000,
        }),
      ],
    };

    const result = evaluateAllAchievements(ctx);
    const byId = new Map(result.achievements.map((a) => [a.id, a]));

    expect(byId.get("relative_strength")?.currentValue).toBe(0);
    expect(byId.get("night_owl")?.currentValue).toBe(0);
    expect(byId.get("world_lifter")?.triggerWorkoutId).toBe("w_cross");
    expect(byId.get("gym_paparazzi")?.triggerWorkoutId).toBe("w_cross");
    expect(byId.get("gym_paparazzi")?.unlockedAt).toBe("2026-10-01T22:30:00.000Z");
  });
});
