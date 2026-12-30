import { evaluateAllAchievements } from "./engine";
import type { EvaluationResult, NormalizedTemplate, NormalizedWorkout } from "./types";

/**
 * Generates a realistic demo athlete profile using the exact same achievement engine.
 * Lets judges and Reddit visitors explore LiftDex immediately before connecting Hevy.
 */
export function getDemoEvaluation(): {
  username: string;
  displayName: string;
  workoutCount: number;
  evaluation: EvaluationResult;
} {
  const templates = new Map<string, NormalizedTemplate>([
    ["bench", { id: "bench", title: "Bench Press (Barbell)", primaryMuscleGroup: "chest", secondaryMuscleGroups: ["triceps"], equipment: "barbell", isCustom: false }],
    ["squat", { id: "squat", title: "Squat (Barbell)", primaryMuscleGroup: "quadriceps", secondaryMuscleGroups: ["glutes"], equipment: "barbell", isCustom: false }],
    ["deadlift", { id: "deadlift", title: "Deadlift (Barbell)", primaryMuscleGroup: "hamstrings", secondaryMuscleGroups: ["lower_back"], equipment: "barbell", isCustom: false }],
    ["pullup", { id: "pullup", title: "Weighted Pull Up", primaryMuscleGroup: "lats", secondaryMuscleGroups: ["biceps"], equipment: "none", isCustom: false }],
    ["ohp", { id: "ohp", title: "Overhead Press (Dumbbell)", primaryMuscleGroup: "shoulders", secondaryMuscleGroups: ["triceps"], equipment: "dumbbell", isCustom: false }],
    ["row", { id: "row", title: "Seated Cable Row", primaryMuscleGroup: "upper_back", secondaryMuscleGroups: ["biceps"], equipment: "machine", isCustom: false }],
    ["kb", { id: "kb", title: "Kettlebell Swing", primaryMuscleGroup: "glutes", secondaryMuscleGroups: ["hamstrings"], equipment: "kettlebell", isCustom: false }],
    ["custom_calves", { id: "custom_calves", title: "Single-Leg Deficit Calf Raise", primaryMuscleGroup: "calves", secondaryMuscleGroups: [], equipment: "plate", isCustom: true }],
  ]);

  const workouts: NormalizedWorkout[] = [];
  const startBase = new Date("2026-06-01T05:45:00Z").getTime();
  const ONE_DAY = 24 * 60 * 60 * 1000;

  for (let i = 0; i < 64; i++) {
    const dayOffset = i * 3;
    const isEarly = i % 4 === 0;
    const startTime = new Date(startBase + dayOffset * ONE_DAY + (isEarly ? 0 : 12 * 3600 * 1000));
    const durationMinutes = i === 12 ? 105 : i === 25 ? 22 : 62;
    const endTime = new Date(startTime.getTime() + durationMinutes * 60 * 1000);

    workouts.push({
      id: `demo_w_${i}`,
      title: i % 2 === 0 ? "Upper Strength" : "Lower & Posterior",
      description:
        i % 10 === 0
          ? "Felt locked in today. Hit a clean top set on bench, controlled eccentric on every rep, and finished with high-intensity dropsets on rows."
          : null,
      startTime,
      endTime,
      durationMinutes,
      totalVolumeKg: i === 40 ? 13200 : 7800,
      totalSets: 16,
      totalReps: 132,
      mediaCount: i % 15 === 0 ? 1 : 0,
      exercises:
        i % 2 === 0
          ? [
              {
                title: "Bench Press (Barbell)",
                exerciseTemplateId: "bench",
                supersetId: null,
                sets:
                  i < 6
                    ? [
                        { type: "warmup", weightKg: 40, reps: 10, distanceMeters: null, durationSeconds: null, rpe: null },
                        { type: "normal", weightKg: 60, reps: 5, distanceMeters: null, durationSeconds: null, rpe: 9.5 },
                      ]
                    : [
                        { type: "warmup", weightKg: 60, reps: 10, distanceMeters: null, durationSeconds: null, rpe: null },
                        { type: "normal", weightKg: i >= 50 ? 102.5 : 90, reps: 5, distanceMeters: null, durationSeconds: null, rpe: 9.5 },
                        { type: "failure", weightKg: 85, reps: 8, distanceMeters: null, durationSeconds: null, rpe: 10 },
                      ],
              },
              {
                title: "Seated Cable Row",
                exerciseTemplateId: "row",
                supersetId: 1,
                sets: [
                  { type: "normal", weightKg: 70, reps: 10, distanceMeters: null, durationSeconds: null, rpe: 8.5 },
                  { type: "dropset", weightKg: 50, reps: 12, distanceMeters: null, durationSeconds: null, rpe: 10 },
                ],
              },
              {
                title: "Overhead Press (Dumbbell)",
                exerciseTemplateId: "ohp",
                supersetId: 1,
                sets: [
                  { type: "normal", weightKg: 26, reps: 10, distanceMeters: null, durationSeconds: null, rpe: 9 },
                ],
              },
            ]
          : [
              {
                title: "Squat (Barbell)",
                exerciseTemplateId: "squat",
                supersetId: null,
                sets: [
                  { type: "warmup", weightKg: 70, reps: 8, distanceMeters: null, durationSeconds: null, rpe: null },
                  { type: "normal", weightKg: i >= 45 ? 140 : 120, reps: 5, distanceMeters: null, durationSeconds: null, rpe: 9 },
                ],
              },
              {
                title: "Deadlift (Barbell)",
                exerciseTemplateId: "deadlift",
                supersetId: null,
                sets: [
                  { type: "normal", weightKg: i >= 48 ? 175 : 150, reps: 3, distanceMeters: null, durationSeconds: null, rpe: 9.5 },
                ],
              },
              {
                title: "Kettlebell Swing",
                exerciseTemplateId: "kb",
                supersetId: null,
                sets: [{ type: "normal", weightKg: 24, reps: 15, distanceMeters: null, durationSeconds: null, rpe: 8 }],
              },
              {
                title: "Single-Leg Deficit Calf Raise",
                exerciseTemplateId: "custom_calves",
                supersetId: null,
                sets: [{ type: "normal", weightKg: 20, reps: 15, distanceMeters: null, durationSeconds: null, rpe: 9 }],
              },
            ],
    });
  }

  const demoRarities = new Map<string, number>([
    ["bench_centurion", 11.4],
    ["squat_monarch", 14.8],
    ["deadlift_titan", 19.2],
    ["relative_strength", 8.6],
    ["rpe_ten_club", 16.5],
    ["failure_enjoyer", 22.1],
    ["world_lifter", 34.0],
    ["session_titan", 18.4],
    ["gym_vampire", 2.3],
    ["speedrunner", 6.1],
    ["no_leg_day_skipped", 9.7],
    ["dropset_demon", 12.9],
    ["custom_architect", 27.5],
    ["old_pr_warmup", 7.4],
  ]);

  const evaluation = evaluateAllAchievements(
    {
      workouts,
      templates,
      bodyWeights: [{ date: "2026-12-01", weightKg: 78 }],
    },
    demoRarities
  );

  return {
    username: "alex_iron",
    displayName: "Alex Mercer",
    workoutCount: workouts.length,
    evaluation,
  };
}
