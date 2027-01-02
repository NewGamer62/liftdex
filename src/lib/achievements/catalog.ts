import type {
  AchievementDefinition,
  BranchId,
  EvaluationContext,
  NormalizedWorkout,
  TierThresholds,
} from "./types";

export const BRANCH_META: Record<
  BranchId,
  { label: string; tagline: string; rpgClass: string; accent: string }
> = {
  strength: {
    label: "Strength & Calisthenics",
    tagline: "Heavy loads, bodyweight mastery, isometric holds, and pushing to failure.",
    rpgClass: "Iron Vanguard",
    accent: "#1C88FF",
  },
  volume: {
    label: "Volume & Endurance",
    tagline: "Lifetime tonnage, marathon distance, cardio engine, and work capacity.",
    rpgClass: "Volume Titan",
    accent: "#38BDF8",
  },
  consistency: {
    label: "Discipline & Streaks",
    tagline: "Showing up week after week, holidays and weekends included.",
    rpgClass: "Relentless Monk",
    accent: "#22C55E",
  },
  mastery: {
    label: "Mastery & Craft",
    tagline: "Full-body coverage, equipment arsenal, supersets, and custom programming.",
    rpgClass: "Muscle Architect",
    accent: "#F5B731",
  },
  chaos: {
    label: "Fun & Secrets",
    tagline: "Quirky habits, early-bird grinds, and hidden gym achievements.",
    rpgClass: "Chaos Lifter",
    accent: "#F97316",
  },
};

function getIsoWeekKey(date: Date): string {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

function getMondayTimestamp(date: Date): number {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() - (day - 1));
  return d.getTime();
}

function toOffsetDate(date: Date, offsetMinutes = 0): Date {
  if (!offsetMinutes) return date;
  return new Date(date.getTime() + offsetMinutes * 60_000);
}

function findTierCrossing(
  steps: Array<{ value: number; date: Date; workoutId: string }>,
  tiers: TierThresholds
): { unlockedAt?: Date; triggerWorkoutId?: string } {
  if (steps.length === 0) return {};
  const finalValue = steps[steps.length - 1].value;
  let targetThreshold: number | null = null;
  if (finalValue >= tiers.PLATINUM) targetThreshold = tiers.PLATINUM;
  else if (finalValue >= tiers.GOLD) targetThreshold = tiers.GOLD;
  else if (finalValue >= tiers.SILVER) targetThreshold = tiers.SILVER;
  else if (finalValue >= tiers.BRONZE) targetThreshold = tiers.BRONZE;

  if (targetThreshold === null) return {};
  const hit = steps.find((s) => s.value >= targetThreshold);
  return hit ? { unlockedAt: hit.date, triggerWorkoutId: hit.workoutId } : {};
}

function computeLongestWeeklyStreak(
  workouts: NormalizedWorkout[],
  offsetMinutes = 0
): { longest: number; unlockedAt?: Date; triggerWorkoutId?: string } {
  if (workouts.length === 0) return { longest: 0 };
  const weekToWorkout = new Map<number, NormalizedWorkout>();
  for (const w of workouts) {
    const monday = getMondayTimestamp(toOffsetDate(w.startTime, offsetMinutes));
    if (!weekToWorkout.has(monday)) {
      weekToWorkout.set(monday, w);
    }
  }
  const mondays = Array.from(weekToWorkout.keys()).sort((a, b) => a - b);
  const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;
  let longest = 1;
  let current = 1;
  let bestWorkout = weekToWorkout.get(mondays[0]);
  for (let i = 1; i < mondays.length; i++) {
    if (mondays[i] - mondays[i - 1] === ONE_WEEK_MS) {
      current++;
      if (current > longest) {
        longest = current;
        bestWorkout = weekToWorkout.get(mondays[i]);
      }
    } else {
      current = 1;
    }
  }
  return {
    longest,
    unlockedAt: bestWorkout?.startTime,
    triggerWorkoutId: bestWorkout?.id,
  };
}

// Official language-independent Hevy exercise_template_ids for the Big 3
const HEVY_TEMPLATE_IDS = {
  BENCH_PRESS_BARBELL: new Set(["79D0BB3A"]),
  SQUAT_BARBELL: new Set(["D04AC939"]),
  DEADLIFT_BARBELL: new Set(["C6272009"]),
};

function maxWeightForExerciseMatcher(
  ctx: EvaluationContext,
  templateIds: Set<string>,
  fallbackRegex: RegExp
): { value: number; unlockedAt?: Date; triggerWorkoutId?: string } {
  let maxKg = 0;
  let unlockedAt: Date | undefined;
  let triggerWorkoutId: string | undefined;

  for (const w of ctx.workouts) {
    for (const ex of w.exercises) {
      const tpl = ctx.templates.get(ex.exerciseTemplateId);
      const matchesById = templateIds.has(ex.exerciseTemplateId);
      const matchesByTitle =
        fallbackRegex.test(ex.title) || (tpl ? fallbackRegex.test(tpl.title) : false);
      if (!matchesById && !matchesByTitle) continue;
      for (const s of ex.sets) {
        if (s.type === "warmup") continue;
        if (s.weightKg && s.reps && s.reps >= 1 && s.weightKg > maxKg) {
          maxKg = s.weightKg;
          unlockedAt = w.startTime;
          triggerWorkoutId = w.id;
        }
      }
    }
  }
  return { value: Math.round(maxKg * 10) / 10, unlockedAt, triggerWorkoutId };
}

function latestBodyWeightKg(ctx: EvaluationContext): number | null {
  if (ctx.bodyWeights.length === 0) return null;
  const sorted = [...ctx.bodyWeights].sort((a, b) => b.date.localeCompare(a.date));
  return sorted[0]?.weightKg ?? null;
}

export const ACHIEVEMENT_CATALOG: AchievementDefinition[] = [
  // =========================================================================
  // 1. STRENGTH & INTENSITY
  // =========================================================================
  {
    id: "bench_centurion",
    branch: "strength",
    title: "Bench Centurion",
    description: "Hit peak working weight on Barbell Bench Press.",
    tone: "serious",
    unit: "kg",
    tiers: { BRONZE: 60, SILVER: 80, GOLD: 100, PLATINUM: 120 },
    evaluate: (ctx) =>
      maxWeightForExerciseMatcher(
        ctx,
        HEVY_TEMPLATE_IDS.BENCH_PRESS_BARBELL,
        /^(bench press|développé couché|press de banca)(\s*\((barbell|barre|barra)\))?$/i
      ),
  },
  {
    id: "squat_monarch",
    branch: "strength",
    title: "Squat Monarch",
    description: "Hit peak working weight on Barbell Squat.",
    tone: "serious",
    unit: "kg",
    tiers: { BRONZE: 80, SILVER: 110, GOLD: 140, PLATINUM: 180 },
    evaluate: (ctx) =>
      maxWeightForExerciseMatcher(
        ctx,
        HEVY_TEMPLATE_IDS.SQUAT_BARBELL,
        /^(squat|sentadilla)(\s*\((barbell|barre|barra)\))?$/i
      ),
  },
  {
    id: "deadlift_titan",
    branch: "strength",
    title: "Deadlift Titan",
    description: "Pull heavy working weight on Barbell Deadlift.",
    tone: "serious",
    unit: "kg",
    tiers: { BRONZE: 100, SILVER: 140, GOLD: 180, PLATINUM: 220 },
    evaluate: (ctx) =>
      maxWeightForExerciseMatcher(
        ctx,
        HEVY_TEMPLATE_IDS.DEADLIFT_BARBELL,
        /^(deadlift|soulevé de terre|peso muerto)(\s*\((barbell|barre|barra)\))?$/i
      ),
  },
  {
    id: "relative_strength",
    branch: "strength",
    title: "Pound for Pound",
    description: "Lift a multiple of your logged bodyweight on any barbell lift.",
    tone: "serious",
    unit: "x BW",
    tiers: { BRONZE: 1.0, SILVER: 1.25, GOLD: 1.5, PLATINUM: 2.0 },
    evaluate: (ctx) => {
      const bw = latestBodyWeightKg(ctx);
      if (!bw || bw <= 0) return { value: 0 };
      let bestRatio = 0;
      let unlockedAt: Date | undefined;
      let triggerWorkoutId: string | undefined;
      for (const w of ctx.workouts) {
        for (const ex of w.exercises) {
          const tpl = ctx.templates.get(ex.exerciseTemplateId);
          const isBarbell = tpl
            ? tpl.equipment === "barbell"
            : /\b(barbell|barre|barra)\b/i.test(ex.title);
          if (!isBarbell) continue;
          for (const s of ex.sets) {
            if (s.type === "warmup" || !s.weightKg || !s.reps) continue;
            const ratio = s.weightKg / bw;
            if (ratio > bestRatio) {
              bestRatio = ratio;
              unlockedAt = w.startTime;
              triggerWorkoutId = w.id;
            }
          }
        }
      }
      return { value: Math.round(bestRatio * 100) / 100, unlockedAt, triggerWorkoutId };
    },
  },
  {
    id: "gravity_defier",
    branch: "strength",
    title: "Gravity Defier",
    description: "Complete working bodyweight & calisthenics reps (pull-ups, dips, push-ups, muscle-ups).",
    tone: "serious",
    unit: "reps",
    tiers: { BRONZE: 500, SILVER: 2500, GOLD: 10000, PLATINUM: 30000 },
    evaluate: (ctx) => {
      let reps = 0;
      let lastDate: Date | undefined;
      let lastId: string | undefined;
      for (const w of ctx.workouts) {
        for (const ex of w.exercises) {
          const tpl = ctx.templates.get(ex.exerciseTemplateId);
          const isBodyweight =
            tpl?.equipment === "none" ||
            tpl?.type === "bodyweight_reps" ||
            tpl?.type === "reps_only" ||
            tpl?.type === "bodyweight_assisted_reps" ||
            /pull.?up|chin.?up|push.?up|dip|muscle.?up|traction|pompe/i.test(ex.title);
          if (!isBodyweight) continue;
          for (const s of ex.sets) {
            if (s.type === "warmup" || !s.reps || s.reps < 1) continue;
            reps += s.reps;
            lastDate = w.startTime;
            lastId = w.id;
          }
        }
      }
      return { value: reps, unlockedAt: lastDate, triggerWorkoutId: lastId };
    },
  },
  {
    id: "isometric_fortress",
    branch: "strength",
    title: "Isometric Fortress",
    description: "Hold static calisthenics & core exercises (planks, dead hangs, L-sits, wall sits).",
    tone: "serious",
    unit: "min",
    tiers: { BRONZE: 15, SILVER: 60, GOLD: 180, PLATINUM: 600 },
    evaluate: (ctx) => {
      let totalSeconds = 0;
      let lastDate: Date | undefined;
      let lastId: string | undefined;
      for (const w of ctx.workouts) {
        for (const ex of w.exercises) {
          const tpl = ctx.templates.get(ex.exerciseTemplateId);
          if (tpl?.primaryMuscleGroup === "cardio") continue;
          for (const s of ex.sets) {
            if (s.type === "warmup" || !s.durationSeconds || s.durationSeconds <= 0) continue;
            if (s.distanceMeters && s.distanceMeters > 0) continue;
            totalSeconds += s.durationSeconds;
            lastDate = w.startTime;
            lastId = w.id;
          }
        }
      }
      return {
        value: Math.round((totalSeconds / 60) * 10) / 10,
        unlockedAt: lastDate,
        triggerWorkoutId: lastId,
      };
    },
  },
  {
    id: "weighted_calisthenics",
    branch: "strength",
    title: "Weighted Calisthenics",
    description: "Log weighted streetlifting sets (weighted pull-ups, dips, chin-ups, or muscle-ups with added load).",
    tone: "serious",
    unit: "sets",
    tiers: { BRONZE: 10, SILVER: 50, GOLD: 150, PLATINUM: 400 },
    evaluate: (ctx) => {
      let count = 0;
      let lastDate: Date | undefined;
      let lastId: string | undefined;
      for (const w of ctx.workouts) {
        for (const ex of w.exercises) {
          const tpl = ctx.templates.get(ex.exerciseTemplateId);
          const isBwExercise =
            tpl?.type === "bodyweight_reps" ||
            /weighted.*(pull.?up|chin.?up|dip|muscle.?up)|(pull.?up|chin.?up|dip|muscle.?up|traction|dips).*lest/i.test(
              ex.title
            ) ||
            /pull.?up|chin.?up|dip|muscle.?up|traction/i.test(ex.title);
          if (!isBwExercise) continue;
          for (const s of ex.sets) {
            if (s.type === "warmup") continue;
            if (s.weightKg && s.weightKg > 0 && s.reps && s.reps >= 1) {
              count++;
              lastDate = w.startTime;
              lastId = w.id;
            }
          }
        }
      }
      return { value: count, unlockedAt: lastDate, triggerWorkoutId: lastId };
    },
  },
  {
    id: "failure_enjoyer",
    branch: "strength",
    title: "Failure Enjoyer",
    description: "Push working sets to mechanical failure.",
    tone: "serious",
    unit: "sets",
    tiers: { BRONZE: 10, SILVER: 50, GOLD: 150, PLATINUM: 400 },
    evaluate: (ctx) => {
      let count = 0;
      let lastDate: Date | undefined;
      let lastId: string | undefined;
      for (const w of ctx.workouts) {
        for (const ex of w.exercises) {
          for (const s of ex.sets) {
            if (s.type === "failure") {
              count++;
              lastDate = w.startTime;
              lastId = w.id;
            }
          }
        }
      }
      return { value: count, unlockedAt: lastDate, triggerWorkoutId: lastId };
    },
  },

  // =========================================================================
  // 2. VOLUME & ENDURANCE
  // =========================================================================
  {
    id: "world_lifter",
    branch: "volume",
    title: "World Lifter",
    description: "Accumulate lifetime tonnage across all workouts (tons).",
    tone: "serious",
    unit: "tons",
    tiers: { BRONZE: 50, SILVER: 250, GOLD: 1000, PLATINUM: 5000 },
    evaluate: (ctx) => {
      let totalKg = 0;
      const steps: Array<{ value: number; date: Date; workoutId: string }> = [];
      for (const w of ctx.workouts) {
        totalKg += w.totalVolumeKg;
        steps.push({
          value: Math.round((totalKg / 1000) * 10) / 10,
          date: w.startTime,
          workoutId: w.id,
        });
      }
      const value = Math.round((totalKg / 1000) * 10) / 10;
      const crossing = findTierCrossing(steps, { BRONZE: 50, SILVER: 250, GOLD: 1000, PLATINUM: 5000 });
      return { value, ...crossing };
    },
  },
  {
    id: "session_titan",
    branch: "volume",
    title: "Single-Session Titan",
    description: "Move massive volume inside a single workout (tons).",
    tone: "serious",
    unit: "tons",
    tiers: { BRONZE: 5, SILVER: 10, GOLD: 15, PLATINUM: 25 },
    evaluate: (ctx) => {
      let best = 0;
      let unlockedAt: Date | undefined;
      let triggerWorkoutId: string | undefined;
      for (const w of ctx.workouts) {
        const tons = w.totalVolumeKg / 1000;
        if (tons > best) {
          best = tons;
          unlockedAt = w.startTime;
          triggerWorkoutId = w.id;
        }
      }
      return { value: Math.round(best * 10) / 10, unlockedAt, triggerWorkoutId };
    },
  },
  {
    id: "rep_machine",
    branch: "volume",
    title: "Rep Machine",
    description: "Complete lifetime working repetitions across all sessions.",
    tone: "serious",
    unit: "reps",
    tiers: { BRONZE: 5000, SILVER: 25000, GOLD: 100000, PLATINUM: 300000 },
    evaluate: (ctx) => {
      let total = 0;
      const steps: Array<{ value: number; date: Date; workoutId: string }> = [];
      for (const w of ctx.workouts) {
        total += w.totalReps;
        steps.push({ value: total, date: w.startTime, workoutId: w.id });
      }
      const crossing = findTierCrossing(steps, { BRONZE: 5000, SILVER: 25000, GOLD: 100000, PLATINUM: 300000 });
      return { value: total, ...crossing };
    },
  },
  {
    id: "distance_crusher",
    branch: "volume",
    title: "Distance Crusher",
    description: "Accumulate logged distance across running, rowing, SkiErg, sleds, or cycling (Silver = 42.2 km marathon).",
    tone: "serious",
    unit: "km",
    tiers: { BRONZE: 10, SILVER: 42.2, GOLD: 200, PLATINUM: 1000 },
    evaluate: (ctx) => {
      let totalMeters = 0;
      let lastDate: Date | undefined;
      let lastId: string | undefined;
      for (const w of ctx.workouts) {
        for (const ex of w.exercises) {
          for (const s of ex.sets) {
            if (s.distanceMeters && s.distanceMeters > 0) {
              totalMeters += s.distanceMeters;
              lastDate = w.startTime;
              lastId = w.id;
            }
          }
        }
      }
      return {
        value: Math.round((totalMeters / 1000) * 10) / 10,
        unlockedAt: lastDate,
        triggerWorkoutId: lastId,
      };
    },
  },
  {
    id: "engine_room",
    branch: "volume",
    title: "Engine Room",
    description: "Log cumulative cardio and conditioning duration across all sessions.",
    tone: "serious",
    unit: "hours",
    tiers: { BRONZE: 2, SILVER: 10, GOLD: 30, PLATINUM: 100 },
    evaluate: (ctx) => {
      let totalSeconds = 0;
      let lastDate: Date | undefined;
      let lastId: string | undefined;
      for (const w of ctx.workouts) {
        for (const ex of w.exercises) {
          const tpl = ctx.templates.get(ex.exerciseTemplateId);
          const isCardio =
            tpl?.primaryMuscleGroup === "cardio" || tpl?.type === "distance_duration";
          for (const s of ex.sets) {
            if (!s.durationSeconds || s.durationSeconds <= 0) continue;
            if (!isCardio && !(s.distanceMeters && s.distanceMeters > 0)) continue;
            totalSeconds += s.durationSeconds;
            lastDate = w.startTime;
            lastId = w.id;
          }
        }
      }
      return {
        value: Math.round((totalSeconds / 3600) * 10) / 10,
        unlockedAt: lastDate,
        triggerWorkoutId: lastId,
      };
    },
  },
  {
    id: "dumbbell_specialist",
    branch: "volume",
    title: "Dumbbell Specialist",
    description: "Complete working sets with dumbbells across your training history.",
    tone: "serious",
    unit: "sets",
    tiers: { BRONZE: 50, SILVER: 250, GOLD: 750, PLATINUM: 2000 },
    evaluate: (ctx) => {
      let count = 0;
      let lastDate: Date | undefined;
      let lastId: string | undefined;
      for (const w of ctx.workouts) {
        for (const ex of w.exercises) {
          const tpl = ctx.templates.get(ex.exerciseTemplateId);
          const isDumbbell =
            tpl?.equipment === "dumbbell" || /dumbbell|haltère|mancuerna/i.test(ex.title);
          if (!isDumbbell) continue;
          for (const s of ex.sets) {
            if (s.type === "warmup") continue;
            if ((s.reps && s.reps >= 1) || (s.weightKg && s.weightKg > 0)) {
              count++;
              lastDate = w.startTime;
              lastId = w.id;
            }
          }
        }
      }
      return { value: count, unlockedAt: lastDate, triggerWorkoutId: lastId };
    },
  },
  {
    id: "machine_architect",
    branch: "volume",
    title: "Machine Architect",
    description: "Accumulate hypertrophy working sets on machines and cable stations.",
    tone: "serious",
    unit: "sets",
    tiers: { BRONZE: 50, SILVER: 250, GOLD: 750, PLATINUM: 2000 },
    evaluate: (ctx) => {
      let count = 0;
      let lastDate: Date | undefined;
      let lastId: string | undefined;
      for (const w of ctx.workouts) {
        for (const ex of w.exercises) {
          const tpl = ctx.templates.get(ex.exerciseTemplateId);
          const isMachine =
            tpl?.equipment === "machine" || /machine|cable|poulie|polea/i.test(ex.title);
          if (!isMachine) continue;
          for (const s of ex.sets) {
            if (s.type === "warmup") continue;
            if ((s.reps && s.reps >= 1) || (s.weightKg && s.weightKg > 0)) {
              count++;
              lastDate = w.startTime;
              lastId = w.id;
            }
          }
        }
      }
      return { value: count, unlockedAt: lastDate, triggerWorkoutId: lastId };
    },
  },
  {
    id: "marathon_lifter",
    branch: "volume",
    title: "Iron Marathon",
    description: "Complete long training sessions lasting 90 minutes or more.",
    tone: "serious",
    unit: "sessions",
    tiers: { BRONZE: 1, SILVER: 5, GOLD: 15, PLATINUM: 40 },
    evaluate: (ctx) => {
      let count = 0;
      let lastDate: Date | undefined;
      let lastId: string | undefined;
      for (const w of ctx.workouts) {
        if (w.durationMinutes >= 90) {
          count++;
          lastDate = w.startTime;
          lastId = w.id;
        }
      }
      return { value: count, unlockedAt: lastDate, triggerWorkoutId: lastId };
    },
  },

  // =========================================================================
  // 3. DISCIPLINE & CONSISTENCY
  // =========================================================================
  {
    id: "weekly_streak",
    branch: "consistency",
    title: "Unbroken Chain",
    description: "Train at least once every week without missing a single week.",
    tone: "serious",
    unit: "weeks",
    tiers: { BRONZE: 4, SILVER: 12, GOLD: 26, PLATINUM: 52 },
    evaluate: (ctx) => {
      const { longest, unlockedAt, triggerWorkoutId } = computeLongestWeeklyStreak(
        ctx.workouts,
        ctx.timezoneOffsetMinutes
      );
      return { value: longest, unlockedAt, triggerWorkoutId };
    },
  },
  {
    id: "iron_veteran",
    branch: "consistency",
    title: "Iron Veteran",
    description: "Total workouts logged on Hevy.",
    tone: "serious",
    unit: "workouts",
    tiers: { BRONZE: 10, SILVER: 50, GOLD: 150, PLATINUM: 365 },
    evaluate: (ctx) => {
      const steps = ctx.workouts.map((w, idx) => ({
        value: idx + 1,
        date: w.startTime,
        workoutId: w.id,
      }));
      const crossing = findTierCrossing(steps, { BRONZE: 10, SILVER: 50, GOLD: 150, PLATINUM: 365 });
      return { value: ctx.workouts.length, ...crossing };
    },
  },
  {
    id: "weekend_warrior",
    branch: "consistency",
    title: "Weekend Warrior",
    description: "Log workouts on both Saturday and Sunday of the same weekend.",
    tone: "serious",
    unit: "weekends",
    tiers: { BRONZE: 2, SILVER: 8, GOLD: 20, PLATINUM: 40 },
    evaluate: (ctx) => {
      const weekDays = new Map<string, Set<number>>();
      const completedWeeks = new Set<string>();
      const steps: Array<{ value: number; date: Date; workoutId: string }> = [];
      for (const w of ctx.workouts) {
        const local = toOffsetDate(w.startTime, ctx.timezoneOffsetMinutes);
        const day = local.getUTCDay();
        if (day === 0 || day === 6) {
          const wk = getIsoWeekKey(local);
          if (!weekDays.has(wk)) weekDays.set(wk, new Set());
          weekDays.get(wk)!.add(day);
          const days = weekDays.get(wk)!;
          if (days.has(6) && days.has(0) && !completedWeeks.has(wk)) {
            completedWeeks.add(wk);
            steps.push({ value: completedWeeks.size, date: w.startTime, workoutId: w.id });
          }
        }
      }
      const crossing = findTierCrossing(steps, { BRONZE: 2, SILVER: 8, GOLD: 20, PLATINUM: 40 });
      return { value: completedWeeks.size, ...crossing };
    },
  },
  {
    id: "pr_hunter",
    branch: "consistency",
    title: "PR Hunter",
    description: "Beat your own previous best estimated 1RM on any weighted exercise (progressive overload).",
    tone: "serious",
    unit: "PRs",
    tiers: { BRONZE: 5, SILVER: 25, GOLD: 75, PLATINUM: 200 },
    evaluate: (ctx) => {
      const bestE1rmByExercise = new Map<string, number>();
      let prCount = 0;
      let lastDate: Date | undefined;
      let lastId: string | undefined;

      for (const w of ctx.workouts) {
        // Compute session peak e1RM per exercise so multiple sets in the same workout count as at most 1 PR per exercise
        const sessionPeaks = new Map<string, number>();
        for (const ex of w.exercises) {
          const key = ex.exerciseTemplateId || ex.title.toLowerCase();
          for (const s of ex.sets) {
            if (s.type === "warmup" || !s.weightKg || s.weightKg <= 0 || !s.reps || s.reps < 1) {
              continue;
            }
            const e1rm = s.reps === 1 ? s.weightKg : s.weightKg * (1 + s.reps / 30);
            const prev = sessionPeaks.get(key) ?? 0;
            if (e1rm > prev) sessionPeaks.set(key, e1rm);
          }
        }

        for (const [key, peak] of sessionPeaks.entries()) {
          const existing = bestE1rmByExercise.get(key);
          if (existing === undefined) {
            bestE1rmByExercise.set(key, peak);
          } else if (peak > existing + 0.25) {
            bestE1rmByExercise.set(key, peak);
            prCount++;
            lastDate = w.startTime;
            lastId = w.id;
          }
        }
      }

      return { value: prCount, unlockedAt: lastDate, triggerWorkoutId: lastId };
    },
  },
  {
    id: "holiday_lifter",
    branch: "consistency",
    title: "No Days Off",
    description: "Log a workout on Christmas Day (Dec 25) or New Year's Day (Jan 1).",
    tone: "fun",
    unit: "holidays",
    tiers: { BRONZE: 1, SILVER: 2, GOLD: 4, PLATINUM: 8 },
    evaluate: (ctx) => {
      let count = 0;
      let lastDate: Date | undefined;
      let lastId: string | undefined;
      for (const w of ctx.workouts) {
        const local = toOffsetDate(w.startTime, ctx.timezoneOffsetMinutes);
        const m = local.getUTCMonth() + 1;
        const d = local.getUTCDate();
        if ((m === 12 && d === 25) || (m === 1 && d === 1)) {
          count++;
          lastDate = w.startTime;
          lastId = w.id;
        }
      }
      return { value: count, unlockedAt: lastDate, triggerWorkoutId: lastId };
    },
  },

  // =========================================================================
  // 4. MASTERY & CRAFT
  // =========================================================================
  {
    id: "full_body_explorer",
    branch: "mastery",
    title: "Anatomy Scholar",
    description: "Train distinct primary muscle groups across your history.",
    tone: "serious",
    unit: "muscles",
    tiers: { BRONZE: 4, SILVER: 8, GOLD: 12, PLATINUM: 15 },
    evaluate: (ctx) => {
      const muscles = new Set<string>();
      const steps: Array<{ value: number; date: Date; workoutId: string }> = [];
      for (const w of ctx.workouts) {
        const prevSize = muscles.size;
        for (const ex of w.exercises) {
          const tpl = ctx.templates.get(ex.exerciseTemplateId);
          if (tpl && tpl.primaryMuscleGroup && tpl.primaryMuscleGroup !== "other") {
            muscles.add(tpl.primaryMuscleGroup);
          }
        }
        if (muscles.size > prevSize) {
          steps.push({ value: muscles.size, date: w.startTime, workoutId: w.id });
        }
      }
      const crossing = findTierCrossing(steps, { BRONZE: 4, SILVER: 8, GOLD: 12, PLATINUM: 15 });
      return { value: muscles.size, ...crossing };
    },
  },
  {
    id: "arsenal_collector",
    branch: "mastery",
    title: "Arsenal Collector",
    description: "Train with different equipment categories (barbell, dumbbell, machine, kettlebell...).",
    tone: "serious",
    unit: "types",
    tiers: { BRONZE: 3, SILVER: 5, GOLD: 7, PLATINUM: 8 },
    evaluate: (ctx) => {
      const eq = new Set<string>();
      const steps: Array<{ value: number; date: Date; workoutId: string }> = [];
      for (const w of ctx.workouts) {
        const prevSize = eq.size;
        for (const ex of w.exercises) {
          const tpl = ctx.templates.get(ex.exerciseTemplateId);
          if (tpl && tpl.equipment) {
            eq.add(tpl.equipment);
          }
        }
        if (eq.size > prevSize) {
          steps.push({ value: eq.size, date: w.startTime, workoutId: w.id });
        }
      }
      const crossing = findTierCrossing(steps, { BRONZE: 3, SILVER: 5, GOLD: 7, PLATINUM: 8 });
      return { value: eq.size, ...crossing };
    },
  },
  {
    id: "superset_strategist",
    branch: "mastery",
    title: "Superset Strategist",
    description: "Log working sets paired inside a superset.",
    tone: "serious",
    unit: "sets",
    tiers: { BRONZE: 10, SILVER: 50, GOLD: 150, PLATINUM: 400 },
    evaluate: (ctx) => {
      let count = 0;
      const steps: Array<{ value: number; date: Date; workoutId: string }> = [];
      for (const w of ctx.workouts) {
        const prev = count;
        for (const ex of w.exercises) {
          if (ex.supersetId !== null && ex.supersetId !== undefined) {
            count += ex.sets.filter((s) => s.type !== "warmup").length;
          }
        }
        if (count > prev) steps.push({ value: count, date: w.startTime, workoutId: w.id });
      }
      const crossing = findTierCrossing(steps, { BRONZE: 10, SILVER: 50, GOLD: 150, PLATINUM: 400 });
      return { value: count, ...crossing };
    },
  },
  {
    id: "dropset_demon",
    branch: "mastery",
    title: "Dropset Demon",
    description: "Survive dropsets logged across your sessions.",
    tone: "fun",
    unit: "sets",
    tiers: { BRONZE: 5, SILVER: 25, GOLD: 75, PLATINUM: 200 },
    evaluate: (ctx) => {
      let count = 0;
      const steps: Array<{ value: number; date: Date; workoutId: string }> = [];
      for (const w of ctx.workouts) {
        const prev = count;
        for (const ex of w.exercises) {
          for (const s of ex.sets) {
            if (s.type === "dropset") count++;
          }
        }
        if (count > prev) steps.push({ value: count, date: w.startTime, workoutId: w.id });
      }
      const crossing = findTierCrossing(steps, { BRONZE: 5, SILVER: 25, GOLD: 75, PLATINUM: 200 });
      return { value: count, ...crossing };
    },
  },
  {
    id: "custom_architect",
    branch: "mastery",
    title: "Custom Architect",
    description: "Train with distinct custom exercises you created yourself.",
    tone: "serious",
    unit: "exercises",
    tiers: { BRONZE: 1, SILVER: 3, GOLD: 5, PLATINUM: 10 },
    evaluate: (ctx) => {
      const customIds = new Set<string>();
      const steps: Array<{ value: number; date: Date; workoutId: string }> = [];
      for (const w of ctx.workouts) {
        const prevSize = customIds.size;
        for (const ex of w.exercises) {
          const tpl = ctx.templates.get(ex.exerciseTemplateId);
          if (tpl?.isCustom) customIds.add(tpl.id);
        }
        if (customIds.size > prevSize) {
          steps.push({ value: customIds.size, date: w.startTime, workoutId: w.id });
        }
      }
      const crossing = findTierCrossing(steps, { BRONZE: 1, SILVER: 3, GOLD: 5, PLATINUM: 10 });
      return { value: customIds.size, ...crossing };
    },
  },

  {
    id: "circuit_builder",
    branch: "mastery",
    title: "Circuit Builder",
    description: "Complete workouts featuring a tri-set or circuit (3+ distinct exercises linked in the same superset).",
    tone: "serious",
    unit: "sessions",
    tiers: { BRONZE: 1, SILVER: 5, GOLD: 15, PLATINUM: 40 },
    evaluate: (ctx) => {
      let count = 0;
      let lastDate: Date | undefined;
      let lastId: string | undefined;
      for (const w of ctx.workouts) {
        const groups = new Map<number, Set<string>>();
        for (const ex of w.exercises) {
          if (ex.supersetId === null || ex.supersetId === undefined) continue;
          if (!groups.has(ex.supersetId)) groups.set(ex.supersetId, new Set());
          groups.get(ex.supersetId)!.add(ex.exerciseTemplateId || ex.title);
        }
        const hasCircuit = Array.from(groups.values()).some((set) => set.size >= 3);
        if (hasCircuit) {
          count++;
          lastDate = w.startTime;
          lastId = w.id;
        }
      }
      return { value: count, unlockedAt: lastDate, triggerWorkoutId: lastId };
    },
  },
  {
    id: "high_density_engine",
    branch: "mastery",
    title: "High-Density Engine",
    description: "Maintain a blistering pace of 25+ working sets per hour in sessions lasting at least 20 minutes.",
    tone: "serious",
    unit: "sessions",
    tiers: { BRONZE: 1, SILVER: 5, GOLD: 20, PLATINUM: 50 },
    evaluate: (ctx) => {
      let count = 0;
      let lastDate: Date | undefined;
      let lastId: string | undefined;
      for (const w of ctx.workouts) {
        if (w.durationMinutes < 20) continue;
        const workingSets = w.exercises.reduce(
          (acc, ex) => acc + ex.sets.filter((s) => s.type !== "warmup").length,
          0
        );
        const setsPerHour = (workingSets / w.durationMinutes) * 60;
        if (setsPerHour >= 25) {
          count++;
          lastDate = w.startTime;
          lastId = w.id;
        }
      }
      return { value: count, unlockedAt: lastDate, triggerWorkoutId: lastId };
    },
  },
  {
    id: "hybrid_athlete",
    branch: "mastery",
    title: "Hybrid Athlete",
    description: "Complete Hyrox-style sessions combining both resistance/bodyweight work and cardio or distance sets.",
    tone: "serious",
    unit: "sessions",
    tiers: { BRONZE: 1, SILVER: 5, GOLD: 20, PLATINUM: 50 },
    evaluate: (ctx) => {
      let count = 0;
      let lastDate: Date | undefined;
      let lastId: string | undefined;
      for (const w of ctx.workouts) {
        let hasStrength = false;
        let hasEndurance = false;
        for (const ex of w.exercises) {
          const tpl = ctx.templates.get(ex.exerciseTemplateId);
          for (const s of ex.sets) {
            if (s.type === "warmup") continue;
            if ((s.distanceMeters && s.distanceMeters > 0) || tpl?.primaryMuscleGroup === "cardio") {
              hasEndurance = true;
            } else if ((s.reps && s.reps >= 1) || (s.weightKg && s.weightKg > 0)) {
              hasStrength = true;
            }
          }
        }
        if (hasStrength && hasEndurance) {
          count++;
          lastDate = w.startTime;
          lastId = w.id;
        }
      }
      return { value: count, unlockedAt: lastDate, triggerWorkoutId: lastId };
    },
  },

  // =========================================================================
  // 5. FUN & SECRETS (CHAOS)
  // =========================================================================
  {
    id: "rpe_ten_club",
    branch: "chaos",
    title: "RPE Purist",
    description: "Enable RPE tracking in Hevy and log working sets rated RPE 10.",
    tone: "fun",
    secret: true,
    secretHint: "An optional Hevy setting separates casual loggers from true RPE nerds...",
    unit: "sets",
    tiers: { BRONZE: 5, SILVER: 20, GOLD: 50, PLATINUM: 100 },
    evaluate: (ctx) => {
      let count = 0;
      let lastDate: Date | undefined;
      let lastId: string | undefined;
      for (const w of ctx.workouts) {
        for (const ex of w.exercises) {
          for (const s of ex.sets) {
            if (s.rpe === 10) {
              count++;
              lastDate = w.startTime;
              lastId = w.id;
            }
          }
        }
      }
      return { value: count, unlockedAt: lastDate, triggerWorkoutId: lastId };
    },
  },
  {
    id: "gym_vampire",
    branch: "chaos",
    title: "Dawn Vampire",
    description: "Start workouts before 06:15 AM. Who hurt you?",
    tone: "fun",
    secret: true,
    secretHint: "The gym is empty when the sun hasn't risen yet...",
    unit: "sessions",
    tiers: { BRONZE: 3, SILVER: 10, GOLD: 25, PLATINUM: 60 },
    evaluate: (ctx) => {
      let count = 0;
      let lastDate: Date | undefined;
      let lastId: string | undefined;
      for (const w of ctx.workouts) {
        const local = toOffsetDate(w.startTime, ctx.timezoneOffsetMinutes);
        const mins = local.getUTCHours() * 60 + local.getUTCMinutes();
        if (mins < 6 * 60 + 15) {
          count++;
          lastDate = w.startTime;
          lastId = w.id;
        }
      }
      return { value: count, unlockedAt: lastDate, triggerWorkoutId: lastId };
    },
  },
  {
    id: "night_owl",
    branch: "chaos",
    title: "Midnight Bar",
    description: "Start workouts at or after 10:00 PM.",
    tone: "fun",
    secret: true,
    secretHint: "Some lifters only come out after dark.",
    unit: "sessions",
    tiers: { BRONZE: 3, SILVER: 10, GOLD: 25, PLATINUM: 50 },
    evaluate: (ctx) => {
      let count = 0;
      const steps: Array<{ value: number; date: Date; workoutId: string }> = [];
      for (const w of ctx.workouts) {
        const local = toOffsetDate(w.startTime, ctx.timezoneOffsetMinutes);
        if (local.getUTCHours() >= 22) {
          count++;
          steps.push({ value: count, date: w.startTime, workoutId: w.id });
        }
      }
      const crossing = findTierCrossing(steps, { BRONZE: 3, SILVER: 10, GOLD: 25, PLATINUM: 50 });
      return { value: count, ...crossing };
    },
  },
  {
    id: "speedrunner",
    branch: "chaos",
    title: "Gym Speedrunner",
    description: "Finish a workout in under 25 minutes with at least 12 working sets.",
    tone: "fun",
    unit: "runs",
    tiers: { BRONZE: 1, SILVER: 5, GOLD: 15, PLATINUM: 30 },
    evaluate: (ctx) => {
      let count = 0;
      const steps: Array<{ value: number; date: Date; workoutId: string }> = [];
      for (const w of ctx.workouts) {
        const workingSets = w.exercises.reduce(
          (acc, ex) => acc + ex.sets.filter((s) => s.type !== "warmup").length,
          0
        );
        if (w.durationMinutes > 0 && w.durationMinutes < 25 && workingSets >= 12) {
          count++;
          steps.push({ value: count, date: w.startTime, workoutId: w.id });
        }
      }
      const crossing = findTierCrossing(steps, { BRONZE: 1, SILVER: 5, GOLD: 15, PLATINUM: 30 });
      return { value: count, ...crossing };
    },
  },
  {
    id: "no_leg_day_skipped",
    branch: "chaos",
    title: "No Leg Day Skipped",
    description: "Consecutive weeks hitting quadriceps or hamstrings.",
    tone: "fun",
    unit: "weeks",
    tiers: { BRONZE: 4, SILVER: 8, GOLD: 16, PLATINUM: 32 },
    evaluate: (ctx) => {
      const legWorkouts = ctx.workouts.filter((w) =>
        w.exercises.some((ex) => {
          const tpl = ctx.templates.get(ex.exerciseTemplateId);
          if (tpl) {
            return tpl.primaryMuscleGroup === "quadriceps" || tpl.primaryMuscleGroup === "hamstrings";
          }
          return /squat|leg press|lunge|hamstring|quad|rdl/i.test(ex.title);
        })
      );
      const { longest, unlockedAt, triggerWorkoutId } = computeLongestWeeklyStreak(
        legWorkouts,
        ctx.timezoneOffsetMinutes
      );
      return { value: longest, unlockedAt, triggerWorkoutId };
    },
  },
  {
    id: "back_from_the_dead",
    branch: "chaos",
    title: "Back From the Dead",
    description: "Return to the gym after a break of 30+ days.",
    tone: "fun",
    secret: true,
    secretHint: "Sometimes even the strongest vanish for a month... then return.",
    unit: "comebacks",
    tiers: { BRONZE: 1, SILVER: 2, GOLD: 3, PLATINUM: 5 },
    evaluate: (ctx) => {
      const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
      let comebacks = 0;
      let lastDate: Date | undefined;
      let lastId: string | undefined;
      for (let i = 1; i < ctx.workouts.length; i++) {
        const gap = ctx.workouts[i].startTime.getTime() - ctx.workouts[i - 1].startTime.getTime();
        if (gap >= THIRTY_DAYS_MS) {
          comebacks++;
          lastDate = ctx.workouts[i].startTime;
          lastId = ctx.workouts[i].id;
        }
      }
      return { value: comebacks, unlockedAt: lastDate, triggerWorkoutId: lastId };
    },
  },
  {
    id: "iron_novelist",
    branch: "chaos",
    title: "Iron Novelist",
    description: "Write detailed workout descriptions over 120 characters.",
    tone: "fun",
    unit: "notes",
    tiers: { BRONZE: 1, SILVER: 5, GOLD: 15, PLATINUM: 30 },
    evaluate: (ctx) => {
      let count = 0;
      const steps: Array<{ value: number; date: Date; workoutId: string }> = [];
      for (const w of ctx.workouts) {
        if (w.description && w.description.trim().length >= 120) {
          count++;
          steps.push({ value: count, date: w.startTime, workoutId: w.id });
        }
      }
      const crossing = findTierCrossing(steps, { BRONZE: 1, SILVER: 5, GOLD: 15, PLATINUM: 30 });
      return { value: count, ...crossing };
    },
  },
  {
    id: "warmup_perfectionist",
    branch: "chaos",
    title: "Warmup Perfectionist",
    description: "Actually log your warmup sets instead of pretending they don't exist.",
    tone: "fun",
    unit: "sets",
    tiers: { BRONZE: 25, SILVER: 100, GOLD: 300, PLATINUM: 750 },
    evaluate: (ctx) => {
      let count = 0;
      const steps: Array<{ value: number; date: Date; workoutId: string }> = [];
      for (const w of ctx.workouts) {
        const prev = count;
        for (const ex of w.exercises) {
          for (const s of ex.sets) {
            if (s.type === "warmup") count++;
          }
        }
        if (count > prev) steps.push({ value: count, date: w.startTime, workoutId: w.id });
      }
      const crossing = findTierCrossing(steps, { BRONZE: 25, SILVER: 100, GOLD: 300, PLATINUM: 750 });
      return { value: count, ...crossing };
    },
  },
  {
    id: "gym_paparazzi",
    branch: "chaos",
    title: "Gym Paparazzi",
    description: "Attach progress photos or videos to your Hevy workouts.",
    tone: "fun",
    secret: true,
    secretHint: "If you didn't attach a photo, did the pump even happen?",
    unit: "posts",
    tiers: { BRONZE: 1, SILVER: 5, GOLD: 15, PLATINUM: 30 },
    evaluate: (ctx) => {
      let count = 0;
      const steps: Array<{ value: number; date: Date; workoutId: string }> = [];
      for (const w of ctx.workouts) {
        if (w.mediaCount > 0) {
          count++;
          steps.push({ value: count, date: w.startTime, workoutId: w.id });
        }
      }
      const crossing = findTierCrossing(steps, { BRONZE: 1, SILVER: 5, GOLD: 15, PLATINUM: 30 });
      return { value: count, ...crossing };
    },
  },
  {
    id: "old_pr_warmup",
    branch: "chaos",
    title: "That Used to Be My PR",
    description: "Log a warmup set at or above a weight that was once your all-time heaviest working set on that same exercise.",
    tone: "fun",
    secret: true,
    secretHint: "One day, the weight that used to be your heaviest working set becomes your warmup.",
    unit: "exercises",
    tiers: { BRONZE: 1, SILVER: 3, GOLD: 6, PLATINUM: 12 },
    evaluate: (ctx) => {
      interface PrRecord {
        weightKg: number;
        reps: number;
        workoutId: string;
        workoutTitle: string;
        date: Date;
        exerciseTitle: string;
      }
      interface WarmupPrMatch {
        exerciseTitle: string;
        before: PrRecord;
        after: {
          weightKg: number;
          reps: number;
          workoutId: string;
          workoutTitle: string;
          date: Date;
        };
      }

      const historyByExercise = new Map<string, { bestWorkingKg: number; prs: PrRecord[] }>();
      const matchesByExercise = new Map<string, WarmupPrMatch>();
      let latestUnlockDate: Date | undefined;
      let latestTriggerId: string | undefined;

      for (const w of ctx.workouts) {
        // Group sets by exercise key within this workout so same-session working sets never match same-session warmups
        const workoutExercises = new Map<string, { title: string; sets: typeof w.exercises[number]["sets"] }>();
        for (const ex of w.exercises) {
          const key = ex.exerciseTemplateId || ex.title.toLowerCase().trim();
          if (!key) continue;
          const existing = workoutExercises.get(key);
          if (existing) {
            existing.sets = existing.sets.concat(ex.sets);
          } else {
            workoutExercises.set(key, { title: ex.title, sets: [...ex.sets] });
          }
        }

        for (const [key, { title, sets }] of workoutExercises) {
          const state = historyByExercise.get(key) ?? { bestWorkingKg: 0, prs: [] };

          // 1. Check warmup sets against strictly prior all-time working-set PRs
          if (state.prs.length > 0) {
            for (const s of sets) {
              if (s.type !== "warmup") continue;
              const weight = s.weightKg ?? 0;
              const reps = s.reps ?? 0;
              if (weight <= 0 || reps < 1) continue;

              // Find the highest former all-time PR matched or exceeded by this warmup
              let matchedPr: PrRecord | null = null;
              for (const pr of state.prs) {
                if (weight >= pr.weightKg && (!matchedPr || pr.weightKg > matchedPr.weightKg)) {
                  matchedPr = pr;
                }
              }

              if (matchedPr) {
                const prev = matchesByExercise.get(key);
                if (
                  !prev ||
                  matchedPr.weightKg > prev.before.weightKg ||
                  (matchedPr.weightKg === prev.before.weightKg && weight > prev.after.weightKg)
                ) {
                  matchesByExercise.set(key, {
                    exerciseTitle: title || matchedPr.exerciseTitle,
                    before: matchedPr,
                    after: {
                      weightKg: weight,
                      reps,
                      workoutId: w.id,
                      workoutTitle: w.title,
                      date: w.startTime,
                    },
                  });
                }
                if (!prev) {
                  latestUnlockDate = w.startTime;
                  latestTriggerId = w.id;
                }
              }
            }
          }

          // 2. Update all-time working-set PR history after evaluating this workout's warmups
          let bestInWorkout: { weightKg: number; reps: number } | null = null;
          for (const s of sets) {
            if (s.type === "warmup") continue;
            const weight = s.weightKg ?? 0;
            const reps = s.reps ?? 0;
            if (weight <= 0 || reps < 1) continue;
            if (
              !bestInWorkout ||
              weight > bestInWorkout.weightKg ||
              (weight === bestInWorkout.weightKg && reps > bestInWorkout.reps)
            ) {
              bestInWorkout = { weightKg: weight, reps };
            }
          }

          if (bestInWorkout && bestInWorkout.weightKg > state.bestWorkingKg) {
            state.bestWorkingKg = bestInWorkout.weightKg;
            state.prs.push({
              weightKg: bestInWorkout.weightKg,
              reps: bestInWorkout.reps,
              workoutId: w.id,
              workoutTitle: w.title,
              date: w.startTime,
              exerciseTitle: title,
            });
            historyByExercise.set(key, state);
          }
        }
      }

      if (matchesByExercise.size === 0) {
        return { value: 0 };
      }

      // Showcase the most impressive qualified exercise (heaviest warmup, then heaviest former PR)
      let showcase: WarmupPrMatch | null = null;
      for (const match of matchesByExercise.values()) {
        if (
          !showcase ||
          match.after.weightKg > showcase.after.weightKg ||
          (match.after.weightKg === showcase.after.weightKg &&
            match.before.weightKg > showcase.before.weightKg)
        ) {
          showcase = match;
        }
      }

      return {
        value: matchesByExercise.size,
        unlockedAt: latestUnlockDate ?? showcase?.after.date,
        triggerWorkoutId: latestTriggerId ?? showcase?.after.workoutId,
        comparison: showcase
          ? {
              exerciseTitle: showcase.exerciseTitle,
              before: {
                label: "Former PR",
                workoutTitle: showcase.before.workoutTitle,
                date: showcase.before.date.toISOString(),
                weightKg: showcase.before.weightKg,
                reps: showcase.before.reps,
              },
              after: {
                label: "Now a Warmup",
                workoutTitle: showcase.after.workoutTitle,
                date: showcase.after.date.toISOString(),
                weightKg: showcase.after.weightKg,
                reps: showcase.after.reps,
              },
            }
          : undefined,
      };
    },
  },
];
