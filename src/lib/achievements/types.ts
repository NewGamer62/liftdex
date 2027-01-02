export type BranchId = "strength" | "volume" | "consistency" | "mastery" | "chaos";

export type Tier = "NONE" | "BRONZE" | "SILVER" | "GOLD" | "PLATINUM";

export type AchievementTone = "serious" | "fun";

export interface NormalizedSet {
  type: "normal" | "warmup" | "dropset" | "failure";
  weightKg: number | null;
  reps: number | null;
  distanceMeters: number | null;
  durationSeconds: number | null;
  rpe: number | null;
}

export interface NormalizedExercise {
  title: string;
  exerciseTemplateId: string;
  supersetId: number | null;
  sets: NormalizedSet[];
}

export interface NormalizedWorkout {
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
  exercises: NormalizedExercise[];
}

export interface NormalizedTemplate {
  id: string;
  title: string;
  type?: string;
  primaryMuscleGroup: string;
  secondaryMuscleGroups: string[];
  equipment: string;
  isCustom: boolean;
}

export interface BodyWeightSample {
  date: string;
  weightKg: number;
}

export interface EvaluationContext {
  /** Sorted oldest -> newest */
  workouts: NormalizedWorkout[];
  templates: Map<string, NormalizedTemplate>;
  bodyWeights: BodyWeightSample[];
  /** Optional UTC offset in minutes (e.g. -300 for UTC-5, 120 for UTC+2). Defaults to 0 (UTC). */
  timezoneOffsetMinutes?: number;
}

export interface TierThresholds {
  BRONZE: number;
  SILVER: number;
  GOLD: number;
  PLATINUM: number;
}

export interface WorkoutComparisonSide {
  label: string;
  workoutTitle: string;
  date: string;
  weightKg: number;
  reps: number;
}

export interface AchievementComparison {
  exerciseTitle: string;
  before: WorkoutComparisonSide;
  after: WorkoutComparisonSide;
}

export interface AchievementEvalOutput {
  value: number;
  unlockedAt?: Date | null;
  triggerWorkoutId?: string | null;
  comparison?: AchievementComparison;
}

export interface AchievementDefinition {
  id: string;
  branch: BranchId;
  title: string;
  description: string;
  tone: AchievementTone;
  secret?: boolean;
  secretHint?: string;
  unit: string;
  tiers: TierThresholds;
  evaluate: (ctx: EvaluationContext) => AchievementEvalOutput;
}

export interface EvaluatedAchievement {
  id: string;
  branch: BranchId;
  title: string;
  description: string;
  tone: AchievementTone;
  secret: boolean;
  secretHint?: string;
  unit: string;
  tier: Tier;
  currentValue: number;
  nextTarget: number;
  tiers: TierThresholds;
  xpEarned: number;
  unlockedAt: string | null;
  triggerWorkoutId: string | null;
  rarityPercent?: number;
  comparison?: AchievementComparison;
}

export interface EvaluationResult {
  xp: number;
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  rpgClass: string;
  branchXp: Record<BranchId, number>;
  tierCounts: {
    PLATINUM: number;
    GOLD: number;
    SILVER: number;
    BRONZE: number;
  };
  unlockedCount: number;
  totalCount: number;
  achievements: EvaluatedAchievement[];
}
