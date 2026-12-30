import { ACHIEVEMENT_CATALOG, BRANCH_META } from "./catalog";
import type {
  BranchId,
  EvaluatedAchievement,
  EvaluationContext,
  EvaluationResult,
  Tier,
  TierThresholds,
} from "./types";

const TIER_XP: Record<Tier, number> = {
  NONE: 0,
  BRONZE: 100,
  SILVER: 250,
  GOLD: 500,
  PLATINUM: 1000,
};

/**
 * Cumulative XP granted when reaching a given tier (Bronze + Silver + Gold + Platinum).
 */
export function xpForTier(tier: Tier): number {
  switch (tier) {
    case "BRONZE":
      return TIER_XP.BRONZE;
    case "SILVER":
      return TIER_XP.BRONZE + TIER_XP.SILVER;
    case "GOLD":
      return TIER_XP.BRONZE + TIER_XP.SILVER + TIER_XP.GOLD;
    case "PLATINUM":
      return TIER_XP.BRONZE + TIER_XP.SILVER + TIER_XP.GOLD + TIER_XP.PLATINUM;
    default:
      return 0;
  }
}

export function resolveTier(value: number, tiers: TierThresholds): { tier: Tier; nextTarget: number } {
  if (value >= tiers.PLATINUM) return { tier: "PLATINUM", nextTarget: tiers.PLATINUM };
  if (value >= tiers.GOLD) return { tier: "GOLD", nextTarget: tiers.PLATINUM };
  if (value >= tiers.SILVER) return { tier: "SILVER", nextTarget: tiers.GOLD };
  if (value >= tiers.BRONZE) return { tier: "BRONZE", nextTarget: tiers.SILVER };
  return { tier: "NONE", nextTarget: tiers.BRONZE };
}

/**
 * Smooth RPG leveling curve: Level 1 starts at 0 XP, each subsequent level requires
 * 250 + (level - 1) * 150 XP.
 */
export function computeLevelFromXp(totalXp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
} {
  let level = 1;
  let remaining = Math.max(0, totalXp);
  let required = 250;

  while (remaining >= required) {
    remaining -= required;
    level++;
    required = 250 + (level - 1) * 150;
  }

  return {
    level,
    currentLevelXp: remaining,
    nextLevelXp: required,
  };
}

export function evaluateAllAchievements(
  ctx: EvaluationContext,
  rarityMap?: Map<string, number>
): EvaluationResult {
  const sortedWorkouts = [...ctx.workouts].sort(
    (a, b) => a.startTime.getTime() - b.startTime.getTime()
  );
  const orderedCtx: EvaluationContext = {
    ...ctx,
    workouts: sortedWorkouts,
  };

  const branchXp: Record<BranchId, number> = {
    strength: 0,
    volume: 0,
    consistency: 0,
    mastery: 0,
    chaos: 0,
  };

  const tierCounts = {
    PLATINUM: 0,
    GOLD: 0,
    SILVER: 0,
    BRONZE: 0,
  };

  let totalXp = 0;
  let unlockedCount = 0;

  const achievements: EvaluatedAchievement[] = ACHIEVEMENT_CATALOG.map((def) => {
    const raw = def.evaluate(orderedCtx);
    const { tier, nextTarget } = resolveTier(raw.value, def.tiers);
    const xpEarned = xpForTier(tier);

    totalXp += xpEarned;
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
      currentValue: raw.value,
      nextTarget,
      tiers: def.tiers,
      xpEarned,
      unlockedAt: tier !== "NONE" && raw.unlockedAt ? raw.unlockedAt.toISOString() : null,
      triggerWorkoutId: tier !== "NONE" ? (raw.triggerWorkoutId ?? null) : null,
      rarityPercent: rarityMap?.get(def.id),
      comparison: tier !== "NONE" ? raw.comparison : undefined,
    };
  });

  const { level, currentLevelXp, nextLevelXp } = computeLevelFromXp(totalXp);

  // Determine RPG class from dominant XP branch (default to Iron Initiate if 0 XP)
  let rpgClass = "Iron Initiate";
  if (totalXp > 0) {
    const dominantBranch = (Object.keys(branchXp) as BranchId[]).reduce((best, curr) =>
      branchXp[curr] > branchXp[best] ? curr : best
    );
    rpgClass = BRANCH_META[dominantBranch].rpgClass;
  }

  return {
    xp: totalXp,
    level,
    currentLevelXp,
    nextLevelXp,
    rpgClass,
    branchXp,
    tierCounts,
    unlockedCount,
    totalCount: ACHIEVEMENT_CATALOG.length,
    achievements,
  };
}
