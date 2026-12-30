"use client";

import { forwardRef, useMemo, useRef } from "react";
import { Check, Lock } from "lucide-react";
import { BRANCH_META } from "@/lib/achievements/catalog";
import type { BranchId, EvaluatedAchievement, Tier } from "@/lib/achievements/types";
import { MedalEmblem } from "./MedalEmblem";

interface MasteryTreeCanvasProps {
  branch: BranchId;
  achievements: EvaluatedAchievement[];
  selectedId: string;
  onSelect: (id: string) => void;
}

interface NodeCoord {
  /** Normalized horizontal coordinate in [0, 100] (%) */
  xPct: number;
  /** Vertical coordinate in px within the 456px desktop canvas */
  yPx: number;
}

interface TreeTopology {
  height: number;
  positions: Record<string, NodeCoord>;
  edges: Array<[string, string]>;
}

const CANVAS_HEIGHT = 456;

const TREE_TOPOLOGIES: Record<BranchId, TreeTopology> = {
  strength: {
    height: CANVAS_HEIGHT,
    positions: {
      bench_centurion: { xPct: 16.5, yPx: 82 },
      squat_monarch: { xPct: 50, yPx: 82 },
      deadlift_titan: { xPct: 83.5, yPx: 82 },
      gravity_defier: { xPct: 16.5, yPx: 228 },
      relative_strength: { xPct: 50, yPx: 228 },
      isometric_fortress: { xPct: 83.5, yPx: 228 },
      weighted_calisthenics: { xPct: 32, yPx: 374 },
      failure_enjoyer: { xPct: 68, yPx: 374 },
    },
    edges: [
      ["bench_centurion", "relative_strength"],
      ["squat_monarch", "relative_strength"],
      ["deadlift_titan", "relative_strength"],
      ["gravity_defier", "weighted_calisthenics"],
      ["isometric_fortress", "weighted_calisthenics"],
      ["relative_strength", "failure_enjoyer"],
      ["isometric_fortress", "failure_enjoyer"],
    ],
  },
  volume: {
    height: CANVAS_HEIGHT,
    positions: {
      world_lifter: { xPct: 16.5, yPx: 82 },
      rep_machine: { xPct: 50, yPx: 82 },
      distance_crusher: { xPct: 83.5, yPx: 82 },
      session_titan: { xPct: 16.5, yPx: 228 },
      dumbbell_specialist: { xPct: 50, yPx: 228 },
      engine_room: { xPct: 83.5, yPx: 228 },
      machine_architect: { xPct: 32, yPx: 374 },
      marathon_lifter: { xPct: 68, yPx: 374 },
    },
    edges: [
      ["world_lifter", "session_titan"],
      ["rep_machine", "dumbbell_specialist"],
      ["distance_crusher", "engine_room"],
      ["session_titan", "machine_architect"],
      ["dumbbell_specialist", "machine_architect"],
      ["dumbbell_specialist", "marathon_lifter"],
      ["engine_room", "marathon_lifter"],
    ],
  },
  consistency: {
    height: CANVAS_HEIGHT,
    positions: {
      iron_veteran: { xPct: 32, yPx: 82 },
      pr_hunter: { xPct: 68, yPx: 82 },
      weekly_streak: { xPct: 32, yPx: 228 },
      weekend_warrior: { xPct: 68, yPx: 228 },
      holiday_lifter: { xPct: 50, yPx: 374 },
    },
    edges: [
      ["iron_veteran", "weekly_streak"],
      ["iron_veteran", "weekend_warrior"],
      ["pr_hunter", "weekly_streak"],
      ["pr_hunter", "weekend_warrior"],
      ["weekly_streak", "holiday_lifter"],
      ["weekend_warrior", "holiday_lifter"],
    ],
  },
  mastery: {
    height: CANVAS_HEIGHT,
    positions: {
      full_body_explorer: { xPct: 16.5, yPx: 82 },
      arsenal_collector: { xPct: 50, yPx: 82 },
      custom_architect: { xPct: 83.5, yPx: 82 },
      superset_strategist: { xPct: 16.5, yPx: 228 },
      dropset_demon: { xPct: 50, yPx: 228 },
      circuit_builder: { xPct: 83.5, yPx: 228 },
      high_density_engine: { xPct: 32, yPx: 374 },
      hybrid_athlete: { xPct: 68, yPx: 374 },
    },
    edges: [
      ["full_body_explorer", "superset_strategist"],
      ["arsenal_collector", "dropset_demon"],
      ["custom_architect", "circuit_builder"],
      ["superset_strategist", "high_density_engine"],
      ["dropset_demon", "high_density_engine"],
      ["dropset_demon", "hybrid_athlete"],
      ["circuit_builder", "hybrid_athlete"],
    ],
  },
  chaos: {
    height: 602,
    positions: {
      warmup_perfectionist: { xPct: 16.5, yPx: 82 },
      speedrunner: { xPct: 50, yPx: 82 },
      no_leg_day_skipped: { xPct: 83.5, yPx: 82 },
      iron_novelist: { xPct: 16.5, yPx: 228 },
      gym_vampire: { xPct: 50, yPx: 228 },
      night_owl: { xPct: 83.5, yPx: 228 },
      back_from_the_dead: { xPct: 16.5, yPx: 374 },
      rpe_ten_club: { xPct: 50, yPx: 374 },
      gym_paparazzi: { xPct: 83.5, yPx: 374 },
      old_pr_warmup: { xPct: 50, yPx: 520 },
    },
    edges: [
      ["warmup_perfectionist", "iron_novelist"],
      ["speedrunner", "gym_vampire"],
      ["no_leg_day_skipped", "night_owl"],
      ["iron_novelist", "back_from_the_dead"],
      ["gym_vampire", "rpe_ten_club"],
      ["night_owl", "gym_paparazzi"],
      ["back_from_the_dead", "old_pr_warmup"],
      ["rpe_ten_club", "old_pr_warmup"],
    ],
  },
};

const TIER_ORDER: Array<Exclude<Tier, "NONE">> = ["BRONZE", "SILVER", "GOLD", "PLATINUM"];

const TIER_LABELS: Record<Tier, string> = {
  NONE: "Locked",
  BRONZE: "Bronze",
  SILVER: "Silver",
  GOLD: "Gold",
  PLATINUM: "Platinum",
};

const TIER_DOT_COLORS: Record<Tier, string> = {
  NONE: "var(--border-strong)",
  BRONZE: "#C67B46",
  SILVER: "#94A3B8",
  GOLD: "#EAB308",
  PLATINUM: "#38BDF8",
};

const SINGULAR_UNIT_MAP: Record<string, string> = {
  runs: "run",
  sessions: "session",
  workouts: "workout",
  weeks: "week",
  sets: "set",
  reps: "rep",
  tons: "ton",
  notes: "note",
  posts: "post",
  comebacks: "comeback",
  holidays: "holiday",
  weekends: "weekend",
  muscles: "muscle",
  types: "type",
  exercises: "exercise",
  hours: "hour",
  PRs: "PR",
};

export function formatMetric(value: number): string {
  if (Number.isInteger(value)) return value.toLocaleString("en-US");
  return value.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

export function formatUnit(value: number, unit: string): string {
  if (value === 1 && SINGULAR_UNIT_MAP[unit]) {
    return SINGULAR_UNIT_MAP[unit];
  }
  return unit;
}

export function formatMetricWithUnit(value: number, unit: string): string {
  return `${formatMetric(value)} ${formatUnit(value, unit)}`;
}

function formatDate(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function buildCurvePath(from: NodeCoord, to: NodeCoord): string {
  const x1 = from.xPct * 10;
  const y1 = from.yPx;
  const x2 = to.xPct * 10;
  const y2 = to.yPx;
  const midY = (y1 + y2) / 2;
  return `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;
}

export function MasteryTreeCanvas({
  branch,
  achievements,
  selectedId,
  onSelect,
}: MasteryTreeCanvasProps) {
  const topology = TREE_TOPOLOGIES[branch];
  const meta = BRANCH_META[branch];
  const inspectorRef = useRef<HTMLElement | null>(null);

  const byId = useMemo(() => {
    const map = new Map<string, EvaluatedAchievement>();
    for (const item of achievements) {
      map.set(item.id, item);
    }
    return map;
  }, [achievements]);

  const { positionedNodes, canvasHeight } = useMemo(() => {
    const presetYValues = Object.values(topology.positions).map((p) => p.yPx);
    const maxPresetY = presetYValues.length > 0 ? Math.max(...presetYValues) : 82;
    let overflowIdx = 0;

    const nodes = achievements.map((ach) => {
      const preset = topology.positions[ach.id];
      if (preset) return { ach, coord: preset };
      const col = overflowIdx % 3;
      const row = Math.floor(overflowIdx / 3);
      overflowIdx++;
      return {
        ach,
        coord: { xPct: 16.5 + col * 33.5, yPx: maxPresetY + 146 + row * 146 },
      };
    });

    const maxY = nodes.reduce((acc, n) => Math.max(acc, n.coord.yPx), maxPresetY);
    return {
      positionedNodes: nodes,
      canvasHeight: Math.max(topology.height, maxY + 82),
    };
  }, [achievements, topology.height, topology.positions]);

  const selected = byId.get(selectedId) ?? achievements[0] ?? null;
  const unlockedInBranch = achievements.filter((a) => a.tier !== "NONE").length;

  function handleMobileNodeSelect(id: string) {
    onSelect(id);
    if (typeof window !== "undefined" && window.innerWidth < 1280) {
      inspectorRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* Connected Skill Tree Card */}
      <div className="xl:col-span-8 hevy-card rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base font-medium text-[var(--text-primary)]">{meta.label}</h2>
            <p className="text-sm text-[var(--text-secondary)] mt-0.5">
              {meta.tagline.replace(/\.$/, "")}
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)] shrink-0">
            <span className="font-mono tabular-nums">
              {unlockedInBranch}/{achievements.length} earned
            </span>
            <span className="hidden sm:inline text-[var(--border-strong)]">|</span>
            <span className="hidden sm:inline text-[var(--text-muted)]">
              Class: <span className="text-[var(--text-primary)]">{meta.rpgClass}</span>
            </span>
          </div>
        </div>

        {/* DESKTOP (>= md): Fluid responsive connected SVG graph — zero horizontal scroll */}
        <div className="hidden md:block bg-[var(--bg-canvas)]/40 px-4">
          <div
            className="relative w-full select-none"
            style={{ height: `${canvasHeight}px` }}
          >
            <svg
              viewBox={`0 0 1000 ${canvasHeight}`}
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              {[82, 228, 374].map((y) => (
                <line
                  key={y}
                  x1={24}
                  y1={y}
                  x2={976}
                  y2={y}
                  stroke="var(--border-hairline)"
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                />
              ))}

              {topology.edges.map(([fromId, toId]) => {
                const from = topology.positions[fromId];
                const to = topology.positions[toId];
                const fromAch = byId.get(fromId);
                const toAch = byId.get(toId);
                if (!from || !to || !fromAch || !toAch) return null;

                const bothUnlocked = fromAch.tier !== "NONE" && toAch.tier !== "NONE";
                const reachable = fromAch.tier !== "NONE" && toAch.tier === "NONE";

                return (
                  <path
                    key={`${fromId}-${toId}`}
                    d={buildCurvePath(from, to)}
                    fill="none"
                    stroke={
                      bothUnlocked
                        ? "var(--accent)"
                        : reachable
                          ? "var(--accent-border)"
                          : "var(--border-strong)"
                    }
                    strokeWidth={bothUnlocked ? 2 : 1.5}
                    strokeDasharray={bothUnlocked ? undefined : "5 5"}
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                );
              })}
            </svg>

            {positionedNodes.map(({ ach, coord }) => {
              const isSelected = selected?.id === ach.id;
              const isLocked = ach.tier === "NONE";
              const isHiddenSecret = ach.secret && isLocked;

              return (
                <button
                  key={ach.id}
                  type="button"
                  onClick={() => onSelect(ach.id)}
                  aria-pressed={isSelected}
                  style={{ left: `${coord.xPct}%`, top: `${coord.yPx}px` }}
                  className={`focus-ring absolute -translate-x-1/2 -translate-y-1/2 w-[30%] max-w-[206px] min-w-0 rounded-xl p-2.5 text-left border transition-[background-color,border-color] duration-150 cursor-pointer flex items-center gap-2.5 ${
                    isSelected
                      ? "bg-[var(--bg-raised)] border-[var(--accent)] z-10"
                      : isLocked
                        ? "bg-[var(--bg-card)] border-[var(--border-control)] hover:border-[var(--border-strong)] opacity-90 hover:opacity-100"
                        : "bg-[var(--bg-card)] border-[var(--border-strong)] hover:bg-[var(--bg-raised)]"
                  }`}
                >
                  <MedalEmblem tier={ach.tier} branch={ach.branch} size={36} className="shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[var(--text-primary)] line-clamp-2 leading-4">
                      {isHiddenSecret ? "Secret trophy" : ach.title}
                    </p>
                    <p className="text-[11px] font-mono tabular-nums text-[var(--text-muted)] mt-1 truncate leading-4">
                      {isHiddenSecret
                        ? "Hidden"
                        : formatMetricWithUnit(ach.currentValue, ach.unit)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* MOBILE (< md): Clean vertical connected progression tree — zero horizontal overflow */}
        <div className="md:hidden p-4 bg-[var(--bg-canvas)]/40">
          <ul className="relative space-y-2.5">
            {positionedNodes.map(({ ach }, idx) => {
              const isSelected = selected?.id === ach.id;
              const isLocked = ach.tier === "NONE";
              const isHiddenSecret = ach.secret && isLocked;
              const nextNode = positionedNodes[idx + 1]?.ach;
              const edgeUnlocked =
                nextNode && ach.tier !== "NONE" && nextNode.tier !== "NONE";

              return (
                <li key={ach.id} className="relative pl-6">
                  {/* Vertical connecting spine */}
                  {idx < positionedNodes.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={`absolute left-[9px] top-7 bottom-[-14px] w-0 ${
                        edgeUnlocked
                          ? "border-l-2 border-[var(--accent)]"
                          : "border-l border-dashed border-[var(--border-strong)]"
                      }`}
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className={`absolute left-[5px] top-5 w-2.5 h-2.5 rounded-full border ${
                      isLocked
                        ? "bg-[var(--bg-card)] border-[var(--border-strong)]"
                        : "bg-[var(--accent)] border-[var(--accent)]"
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => handleMobileNodeSelect(ach.id)}
                    aria-pressed={isSelected}
                    className={`focus-ring w-full rounded-xl p-3 text-left border transition-[background-color,border-color] duration-150 cursor-pointer flex items-center gap-3 ${
                      isSelected
                        ? "bg-[var(--bg-raised)] border-[var(--accent)]"
                        : "bg-[var(--bg-card)] border-[var(--border-control)]"
                    }`}
                  >
                    <MedalEmblem tier={ach.tier} branch={ach.branch} size={36} className="shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[var(--text-primary)] leading-5">
                        {isHiddenSecret ? "Secret trophy" : ach.title}
                      </p>
                      <p className="text-xs font-mono tabular-nums text-[var(--text-muted)] mt-0.5">
                        {isHiddenSecret
                          ? "Hidden"
                          : formatMetricWithUnit(ach.currentValue, ach.unit)}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] shrink-0">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: TIER_DOT_COLORS[ach.tier] }}
                      />
                      {TIER_LABELS[ach.tier]}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Legend bar */}
        <div className="px-5 py-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-2">
              <span className="w-5 h-0.5 bg-[var(--accent)] inline-block rounded-full" />
              Unlocked path
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-5 border-t border-dashed border-[var(--border-strong)] inline-block" />
              Locked path
            </span>
          </div>
          <span>Select a node to inspect thresholds</span>
        </div>
      </div>

      {/* Structured Inspector Panel */}
      {selected && <AchievementInspector ref={inspectorRef} ach={selected} />}
    </div>
  );
}

const AchievementInspector = forwardRef<HTMLElement, { ach: EvaluatedAchievement }>(
  function AchievementInspector({ ach }, ref) {
    const isLocked = ach.tier === "NONE";
    const isHiddenSecret = ach.secret && isLocked;
    const unlockedDate = formatDate(ach.unlockedAt);

    // 4 equal-width tier segments, each filling proportionally within its own range
    const segments = TIER_ORDER.map((t, index) => {
      const prevBound = index === 0 ? 0 : ach.tiers[TIER_ORDER[index - 1]];
      const target = ach.tiers[t];
      const span = Math.max(0.0001, target - prevBound);
      const fill = Math.min(1, Math.max(0, (ach.currentValue - prevBound) / span));
      const reached = ach.currentValue >= target;
      return { tier: t, target, fill, reached };
    });

    return (
      <aside
        ref={ref}
        aria-label="Milestone inspector"
        className="xl:col-span-4 hevy-card rounded-xl p-5 space-y-5"
      >
        {/* Header */}
        <div className="flex items-start gap-3.5">
          <MedalEmblem tier={ach.tier} branch={ach.branch} size={52} className="shrink-0" />
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-medium text-[var(--text-primary)] leading-5">
              {isHiddenSecret ? "Secret trophy" : ach.title}
            </h3>
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[var(--bg-raised)] border border-[var(--border-control)] text-xs text-[var(--text-secondary)]">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: TIER_DOT_COLORS[ach.tier] }}
                />
                {TIER_LABELS[ach.tier]}
              </span>
              {ach.secret && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--bg-raised)] border border-[var(--border-control)] text-xs text-[var(--text-muted)]">
                  <Lock className="w-3 h-3" strokeWidth={1.5} />
                  Secret
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Description or secret hint */}
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          {isHiddenSecret
            ? ach.secretHint ?? "Keep logging varied workouts to reveal this milestone."
            : ach.description}
        </p>

        {/* Current value + 4-Segment Equal-Width Tier Bar */}
        {!isHiddenSecret ? (
          <div className="space-y-3 pt-1">
            <div className="flex items-baseline justify-between gap-2 flex-wrap">
              <div>
                <span className="text-2xl font-medium font-mono tabular-nums text-[var(--text-primary)]">
                  {formatMetric(ach.currentValue)}
                </span>
                <span className="text-xs font-mono text-[var(--text-muted)] ml-1.5">
                  {formatUnit(ach.currentValue, ach.unit)}
                </span>
              </div>
              <span className="text-xs font-mono tabular-nums text-[var(--text-secondary)]">
                {ach.tier === "PLATINUM"
                  ? "Max tier reached"
                  : `Next: ${formatMetricWithUnit(ach.nextTarget, ach.unit)}`}
              </span>
            </div>

            {/* 4 equal-width segments directly paired with their threshold cells */}
            <div className="grid grid-cols-4 gap-2">
              {segments.map(({ tier: t, target, fill, reached }) => (
                <div key={t} className="space-y-2">
                  <div className="h-2 rounded-full bg-[var(--track-bg)] border border-[var(--border-hairline)] overflow-hidden">
                    <div
                      className="h-full w-full origin-left rounded-full bg-[var(--accent)] transition-transform duration-200"
                      style={{ transform: `scaleX(${fill})` }}
                    />
                  </div>
                  <div
                    className={`rounded-lg p-2 border ${
                      reached
                        ? "bg-[var(--bg-raised)] border-[var(--border-strong)]"
                        : "bg-[var(--bg-canvas)]/50 border-[var(--border-hairline)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] text-[var(--text-muted)] truncate">
                        {TIER_LABELS[t]}
                      </span>
                      {reached && (
                        <Check
                          className="w-3 h-3 text-[var(--accent-text)] shrink-0"
                          strokeWidth={2}
                        />
                      )}
                    </div>
                    <p className="text-xs font-mono tabular-nums font-medium text-[var(--text-primary)] mt-1 truncate">
                      {formatMetric(target)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-lg p-3.5 bg-[var(--bg-raised)] border border-[var(--border-control)] text-xs text-[var(--text-secondary)]">
            Thresholds stay hidden until the Bronze tier is earned
          </div>
        )}

        {/* Side-by-Side Workout Comparison Evidence (e.g. "That Used to Be My PR") */}
        {!isHiddenSecret && ach.comparison && (
          <div className="rounded-xl p-3.5 bg-[var(--bg-canvas)]/70 border border-[var(--border-control)] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Workout proof
              </span>
              <span className="text-xs font-medium text-[var(--text-primary)] truncate">
                {ach.comparison.exerciseTitle}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-lg p-2.5 bg-[var(--bg-raised)] border border-[var(--border-hairline)] space-y-1 min-w-0">
                <span className="inline-block text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  {ach.comparison.before.label}
                </span>
                <p className="text-sm font-mono tabular-nums font-medium text-[var(--text-primary)]">
                  {formatMetric(ach.comparison.before.weightKg)} kg × {ach.comparison.before.reps}
                </p>
                <p className="text-xs text-[var(--text-secondary)] truncate">
                  {ach.comparison.before.workoutTitle}
                </p>
                <p className="text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                  {formatDate(ach.comparison.before.date)}
                </p>
              </div>
              <div className="rounded-lg p-2.5 bg-[var(--bg-raised)] border border-[var(--accent)]/50 space-y-1 min-w-0">
                <span className="inline-block text-[10px] font-medium uppercase tracking-wider text-[var(--accent-text)]">
                  {ach.comparison.after.label}
                </span>
                <p className="text-sm font-mono tabular-nums font-medium text-[var(--text-primary)]">
                  {formatMetric(ach.comparison.after.weightKg)} kg × {ach.comparison.after.reps}
                </p>
                <p className="text-xs text-[var(--text-secondary)] truncate">
                  {ach.comparison.after.workoutTitle}
                </p>
                <p className="text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                  {formatDate(ach.comparison.after.date)}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Structured Meta Rows (no raw internal IDs) */}
        <dl className="border-t border-[var(--border-hairline)] pt-4 space-y-2.5 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-[var(--text-muted)]">XP earned</dt>
            <dd className="font-mono tabular-nums text-[var(--text-primary)]">
              +{ach.xpEarned.toLocaleString("en-US")} XP
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-[var(--text-muted)]">Community rarity</dt>
            <dd className="font-mono tabular-nums text-[var(--text-primary)]">
              {ach.rarityPercent !== undefined
                ? `${ach.rarityPercent.toFixed(1)}% of lifters`
                : "Unranked"}
            </dd>
          </div>
          {unlockedDate && (
            <div className="flex items-center justify-between gap-3">
              <dt className="text-[var(--text-muted)]">Latest milestone</dt>
              <dd className="font-mono tabular-nums text-[var(--text-secondary)]">
                {unlockedDate}
              </dd>
            </div>
          )}
        </dl>
      </aside>
    );
  }
);
