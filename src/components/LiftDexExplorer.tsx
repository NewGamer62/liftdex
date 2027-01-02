"use client";

import { useMemo, useState, type ReactNode } from "react";
import { ArrowUpRight, ChevronRight, Search, X } from "lucide-react";
import type {
  BranchId,
  EvaluatedAchievement,
  EvaluationResult,
  Tier,
} from "@/lib/achievements/types";
import {
  formatLocalizedMetricWithUnit,
  formatLocalizedNumber,
  formatLocalizedShortDate,
  getAchievementCopy,
  getBranchTranslation,
  getRpgClassLabel,
  useI18n,
} from "@/lib/i18n";
import { AppShell, type WorkspaceView } from "./AppShell";
import { MasteryTreeCanvas } from "./MasteryTreeCanvas";
import { MedalEmblem } from "./MedalEmblem";
import { SettingsView, type AccountSettingsControl } from "./SettingsView";
import { TrophyRevealModal } from "./TrophyRevealModal";

interface LiftDexExplorerProps {
  username: string;
  displayName: string;
  workoutCount: number;
  evaluation: EvaluationResult;
  isDemo?: boolean;
  homeHref?: string;
  headerActions?: ReactNode;
  accountSettings?: AccountSettingsControl;
}

const BRANCH_ORDER: BranchId[] = ["strength", "volume", "consistency", "mastery", "chaos"];

const TIER_RANK: Record<Tier, number> = {
  PLATINUM: 4,
  GOLD: 3,
  SILVER: 2,
  BRONZE: 1,
  NONE: 0,
};

const TIER_DOT_COLORS: Record<Tier, string> = {
  NONE: "var(--border-strong)",
  BRONZE: "#C67B46",
  SILVER: "#94A3B8",
  GOLD: "#EAB308",
  PLATINUM: "#38BDF8",
};

type DexFilter = "all" | "unlocked" | "in_progress" | "locked" | "fun";
type DexSort = "rarity" | "progress" | "tier";

function progressRatio(ach: EvaluatedAchievement): number {
  if (ach.tier === "PLATINUM") return 1;
  return Math.min(0.999, Math.max(0, ach.currentValue / Math.max(1, ach.nextTarget)));
}

export function LiftDexExplorer({
  username,
  displayName,
  workoutCount,
  evaluation,
  isDemo = false,
  homeHref = "/",
  headerActions,
  accountSettings,
}: LiftDexExplorerProps) {
  const { locale, t } = useI18n();
  const [activeView, setActiveView] = useState<WorkspaceView>("overview");
  const [activeBranch, setActiveBranch] = useState<BranchId>("strength");
  const [selectedId, setSelectedId] = useState<string>(
    () => evaluation.achievements.find((a) => a.branch === "strength")?.id ?? ""
  );
  const [filterMode, setFilterMode] = useState<DexFilter>("all");
  const [sortMode, setSortMode] = useState<DexSort>("progress");
  const [searchQuery, setSearchQuery] = useState("");
  const [demoNoticeDismissed, setDemoNoticeDismissed] = useState(false);
  const [demoRevealOpen, setDemoRevealOpen] = useState(false);

  const branchAchievements = useMemo(
    () => evaluation.achievements.filter((a) => a.branch === activeBranch),
    [evaluation.achievements, activeBranch]
  );

  function handleSelectBranch(branch: BranchId) {
    setActiveBranch(branch);
    const first = evaluation.achievements.find((a) => a.branch === branch);
    if (first) setSelectedId(first.id);
  }

  function inspectAchievement(ach: EvaluatedAchievement) {
    setActiveBranch(ach.branch);
    setSelectedId(ach.id);
    setActiveView("trees");
  }

  // Overview derived lists
  const nextUpList = useMemo(() => {
    return evaluation.achievements
      .filter((a) => a.tier !== "PLATINUM" && !(a.secret && a.tier === "NONE"))
      .map((a) => ({ ach: a, ratio: progressRatio(a) }))
      .sort((a, b) => b.ratio - a.ratio)
      .slice(0, 5);
  }, [evaluation.achievements]);

  const recentUnlocks = useMemo(() => {
    return evaluation.achievements
      .filter((a) => a.tier !== "NONE" && a.unlockedAt)
      .sort((a, b) => (b.unlockedAt ?? "").localeCompare(a.unlockedAt ?? ""))
      .slice(0, 4);
  }, [evaluation.achievements]);

  const dominantBranch = useMemo(() => {
    let best: BranchId = "strength";
    let bestXp = -1;
    for (const b of BRANCH_ORDER) {
      if (evaluation.branchXp[b] > bestXp) {
        bestXp = evaluation.branchXp[b];
        best = b;
      }
    }
    return best;
  }, [evaluation.branchXp]);

  // Trophy Dex filtered + searched + sorted list
  const filteredDex = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = evaluation.achievements.filter((a) => {
      if (filterMode === "unlocked" && a.tier === "NONE") return false;
      if (filterMode === "in_progress" && !(a.currentValue > 0 && a.tier !== "PLATINUM")) {
        return false;
      }
      if (filterMode === "locked" && a.tier !== "NONE") return false;
      if (filterMode === "fun" && a.branch !== "chaos") return false;

      if (q) {
        const isHidden = a.secret && a.tier === "NONE";
        const copy = getAchievementCopy(a, locale);
        const branchLabel = getBranchTranslation(a.branch, locale).label;
        const haystack = isHidden
          ? `${t.trees.secretTrophy} ${copy.secretHint ?? ""} ${branchLabel}`.toLowerCase()
          : `${copy.title} ${copy.description} ${branchLabel}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortMode === "rarity") {
        const ra = a.rarityPercent ?? 100;
        const rb = b.rarityPercent ?? 100;
        return ra - rb;
      }
      if (sortMode === "tier") {
        const diff = TIER_RANK[b.tier] - TIER_RANK[a.tier];
        if (diff !== 0) return diff;
        return progressRatio(b) - progressRatio(a);
      }
      return progressRatio(b) - progressRatio(a);
    });
  }, [evaluation.achievements, filterMode, sortMode, searchQuery, locale, t.trees.secretTrophy]);

  const completionPct = Math.round(
    (evaluation.unlockedCount / Math.max(1, evaluation.totalCount)) * 100
  );

  const medalBreakdown: Array<{
    tier: Exclude<Tier, "NONE">;
    label: string;
    count: number;
    branch: BranchId;
  }> = [
    { tier: "PLATINUM", label: t.tiers.PLATINUM, count: evaluation.tierCounts.PLATINUM, branch: "strength" },
    { tier: "GOLD", label: t.tiers.GOLD, count: evaluation.tierCounts.GOLD, branch: "volume" },
    { tier: "SILVER", label: t.tiers.SILVER, count: evaluation.tierCounts.SILVER, branch: "consistency" },
    { tier: "BRONZE", label: t.tiers.BRONZE, count: evaluation.tierCounts.BRONZE, branch: "mastery" },
  ];

  return (
    <AppShell
      activeView={activeView}
      onSelectView={setActiveView}
      activeBranch={activeBranch}
      onSelectBranch={handleSelectBranch}
      username={username}
      displayName={displayName}
      workoutCount={workoutCount}
      evaluation={evaluation}
      isDemo={isDemo}
      homeHref={homeHref}
      headerActions={headerActions}
    >
      <div className="space-y-6">
        {/* VIEW 1: OVERVIEW */}
        {activeView === "overview" && (
          <div className="space-y-6">
            {/* Compact dismissible demo notice — Overview only */}
            {isDemo && !demoNoticeDismissed && (
              <div className="rounded-xl px-4 py-2.5 bg-[var(--bg-card)] border border-[var(--border-control)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <p className="text-[var(--text-secondary)] leading-snug min-w-0 flex-1">
                  {t.overview.demoNoticeBefore}
                  <span className="font-mono text-[var(--text-primary)]">@{username}</span>
                  {t.overview.demoNoticeAfter}
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setDemoRevealOpen(true)}
                    className="focus-ring inline-flex items-center h-11 sm:h-8 px-3 sm:px-2.5 rounded-md bg-[var(--bg-raised)] hover:bg-[var(--bg-canvas)] border border-[var(--border-control)] text-xs font-medium text-[var(--text-primary)] transition-colors duration-150 cursor-pointer whitespace-nowrap"
                  >
                    {t.overview.previewTrophyReveal}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDemoNoticeDismissed(true)}
                    aria-label={t.overview.dismissDemoNotice}
                    className="focus-ring inline-flex items-center justify-center w-11 h-11 sm:w-8 sm:h-8 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-raised)] transition-colors duration-150 shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            )}

            {/* 4 Compact Tabular Stat Cards */}
            <section
              aria-label={t.overview.athleteSummaryAria}
              className="grid grid-cols-2 xl:grid-cols-4 gap-4"
            >
              <div className="hevy-card rounded-xl p-5 flex flex-col justify-between gap-2">
                <span className="text-xs text-[var(--text-muted)]">{t.overview.athleteLevel}</span>
                <p className="text-[28px] font-medium font-mono tabular-nums leading-none text-[var(--text-primary)]">
                  {t.nav.lvShort(evaluation.level)}
                </p>
                <p className="text-xs font-mono tabular-nums text-[var(--text-secondary)]">
                  {formatLocalizedNumber(evaluation.currentLevelXp, locale)} /{" "}
                  {formatLocalizedNumber(evaluation.nextLevelXp, locale)} XP
                </p>
              </div>

              <div className="hevy-card rounded-xl p-5 flex flex-col justify-between gap-2">
                <span className="text-xs text-[var(--text-muted)]">{t.overview.trophiesEarned}</span>
                <p className="text-[28px] font-medium font-mono tabular-nums leading-none text-[var(--text-primary)]">
                  {evaluation.unlockedCount}
                  <span className="text-base text-[var(--text-muted)]">
                    /{evaluation.totalCount}
                  </span>
                </p>
                <p className="text-xs font-mono tabular-nums text-[var(--text-secondary)]">
                  {t.overview.ofDex(completionPct)}
                </p>
              </div>

              <div className="hevy-card rounded-xl p-5 flex flex-col justify-between gap-2">
                <span className="text-xs text-[var(--text-muted)]">{t.overview.workoutsSynced}</span>
                <p className="text-[28px] font-medium font-mono tabular-nums leading-none text-[var(--text-primary)]">
                  {formatLocalizedNumber(workoutCount, locale)}
                </p>
                <p className="text-xs font-mono tabular-nums text-[var(--text-secondary)]">
                  {evaluation.tierCounts.PLATINUM} {t.tiers.PLATINUM} ·{" "}
                  {evaluation.tierCounts.GOLD} {t.tiers.GOLD}
                </p>
              </div>

              <div className="hevy-card rounded-xl p-5 flex flex-col justify-between gap-2">
                <span className="text-xs text-[var(--text-muted)]">{t.overview.dominantClass}</span>
                <p className="text-xl sm:text-2xl font-medium leading-tight text-[var(--text-primary)] truncate">
                  {getRpgClassLabel(evaluation.rpgClass, locale)}
                </p>
                <p className="text-xs font-mono tabular-nums text-[var(--text-secondary)]">
                  {t.overview.totalXp(formatLocalizedNumber(evaluation.xp, locale))}
                </p>
              </div>
            </section>

            {/* Balanced 2-Column Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left (7 cols): Next up + Recent milestones */}
              <div className="lg:col-span-7 space-y-5">
                <section className="hevy-card rounded-xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-medium text-[var(--text-primary)]">
                        {t.overview.nextUp}
                      </h2>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        {t.overview.nextUpSubtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveView("dex")}
                      className="focus-ring inline-flex items-center gap-1 min-h-11 sm:min-h-0 px-2 -mr-2 sm:px-0 sm:mr-0 text-xs font-medium text-[var(--accent-text)] hover:underline cursor-pointer rounded shrink-0"
                    >
                      {t.overview.fullDex}
                      <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  </div>

                  <ul className="divide-y divide-[var(--border-hairline)]">
                    {nextUpList.map(({ ach, ratio }) => {
                      const pct = Math.round(ratio * 100);
                      const copy = getAchievementCopy(ach, locale);
                      return (
                        <li key={ach.id}>
                          <button
                            type="button"
                            onClick={() => inspectAchievement(ach)}
                            className="focus-ring w-full px-5 py-3.5 flex items-center gap-3.5 text-left hover:bg-[var(--bg-raised)]/60 transition-colors duration-150 cursor-pointer"
                          >
                            <MedalEmblem
                              tier={ach.tier}
                              branch={ach.branch}
                              size={34}
                              className="shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-medium text-[var(--text-primary)] truncate">
                                  {copy.title}
                                </span>
                                <span className="text-xs font-mono tabular-nums text-[var(--text-secondary)] shrink-0">
                                  {formatLocalizedNumber(ach.currentValue, locale)} /{" "}
                                  {formatLocalizedMetricWithUnit(ach.nextTarget, ach.unit, locale)}
                                </span>
                              </div>
                              <div className="mt-2 flex items-center gap-3">
                                <div className="flex-1 h-1.5 rounded-full bg-[var(--track-bg)] overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-[var(--accent)]"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                                <span className="w-9 text-right text-xs font-mono tabular-nums text-[var(--text-muted)] shrink-0">
                                  {pct}%
                                </span>
                              </div>
                            </div>
                            <ChevronRight
                              className="w-4 h-4 text-[var(--text-muted)] shrink-0"
                              strokeWidth={1.5}
                            />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>

                <section className="hevy-card rounded-xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-[var(--border-hairline)]">
                    <h2 className="text-base font-medium text-[var(--text-primary)]">
                      {t.overview.recentMilestones}
                    </h2>
                  </div>

                  {recentUnlocks.length === 0 ? (
                    <p className="px-5 py-6 text-sm text-[var(--text-muted)]">
                      {t.overview.noMilestonesYet}
                    </p>
                  ) : (
                    <ul className="divide-y divide-[var(--border-hairline)]">
                      {recentUnlocks.map((ach) => {
                        const copy = getAchievementCopy(ach, locale);
                        return (
                          <li key={ach.id}>
                            <button
                              type="button"
                              onClick={() => inspectAchievement(ach)}
                              className="focus-ring w-full px-5 py-3 flex items-center gap-3 text-left hover:bg-[var(--bg-raised)]/60 transition-colors duration-150 cursor-pointer"
                            >
                              <MedalEmblem
                                tier={ach.tier}
                                branch={ach.branch}
                                size={30}
                                className="shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                                  {copy.title}
                                </p>
                                <p className="text-xs text-[var(--text-muted)]">
                                  {t.tiers[ach.tier]} · +{ach.xpEarned} XP
                                </p>
                              </div>
                              <span className="text-xs font-mono tabular-nums text-[var(--text-muted)] shrink-0">
                                {formatLocalizedShortDate(ach.unlockedAt, locale)}
                              </span>
                              <ChevronRight
                                className="w-4 h-4 text-[var(--text-muted)] shrink-0"
                                strokeWidth={1.5}
                              />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>
              </div>

              {/* Right (5 cols): Branch mastery + Medal cabinet */}
              <div className="lg:col-span-5 space-y-5">
                <section className="hevy-card rounded-xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
                    <h2 className="text-base font-medium text-[var(--text-primary)]">
                      {t.overview.branchMastery}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveView("trees")}
                      className="focus-ring inline-flex items-center gap-1 min-h-11 sm:min-h-0 px-2 -mr-2 sm:px-0 sm:mr-0 text-xs font-medium text-[var(--accent-text)] hover:underline cursor-pointer rounded shrink-0"
                    >
                      {t.overview.openTrees}
                      <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  </div>

                  <ul className="p-4 space-y-2.5">
                    {BRANCH_ORDER.map((branch) => {
                      const meta = getBranchTranslation(branch, locale);
                      const xp = evaluation.branchXp[branch];
                      const isDominant = branch === dominantBranch;
                      const count = evaluation.achievements.filter(
                        (a) => a.branch === branch && a.tier !== "NONE"
                      ).length;
                      const total = evaluation.achievements.filter(
                        (a) => a.branch === branch
                      ).length;
                      const completionWidth = Math.round((count / Math.max(1, total)) * 100);

                      return (
                        <li key={branch}>
                          <button
                            type="button"
                            onClick={() => {
                              handleSelectBranch(branch);
                              setActiveView("trees");
                            }}
                            className="focus-ring w-full rounded-lg p-2 hover:bg-[var(--bg-raised)]/60 transition-colors duration-150 text-left cursor-pointer"
                          >
                            <div className="flex items-center justify-between gap-2 text-sm">
                              <span className="font-medium text-[var(--text-primary)] truncate">
                                {meta.label}
                              </span>
                              <span className="text-xs font-mono tabular-nums text-[var(--text-secondary)] shrink-0">
                                {formatLocalizedNumber(xp, locale)} XP
                              </span>
                            </div>
                            <div className="mt-1.5 flex items-center gap-3">
                              <div className="flex-1 h-1.5 rounded-full bg-[var(--track-bg)] overflow-hidden">
                                <div
                                  className="h-full rounded-full"
                                  style={{
                                    width: `${completionWidth}%`,
                                    backgroundColor: isDominant
                                      ? "var(--accent)"
                                      : "var(--text-muted)",
                                  }}
                                />
                              </div>
                              <span className="w-9 text-right text-xs font-mono tabular-nums text-[var(--text-muted)] shrink-0">
                                {count}/{total}
                              </span>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>

                <section className="hevy-card rounded-xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
                    <h2 className="text-base font-medium text-[var(--text-primary)]">
                      {t.overview.medalCabinet}
                    </h2>
                    <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
                      {t.overview.earnedCount(evaluation.unlockedCount)}
                    </span>
                  </div>

                  <ul className="divide-y divide-[var(--border-hairline)]">
                    {medalBreakdown.map((item) => {
                      const sharePct = Math.round(
                        (item.count / Math.max(1, evaluation.totalCount)) * 100
                      );
                      return (
                        <li
                          key={item.tier}
                          className="px-5 py-3 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <MedalEmblem
                              tier={item.tier}
                              branch={item.branch}
                              size={28}
                              className="shrink-0"
                            />
                            <span className="text-sm font-medium text-[var(--text-primary)]">
                              {item.label}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
                              {sharePct}%
                            </span>
                            <span className="w-7 text-right text-sm font-mono tabular-nums font-medium text-[var(--text-primary)]">
                              {item.count}
                            </span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: MASTERY TREES */}
        {activeView === "trees" && (
          <div className="space-y-4">
            {/* Mobile-only horizontal scrollable branch strip (desktop uses sidebar) */}
            <div
              role="tablist"
              aria-label={t.nav.masteryBranches}
              className="lg:hidden flex flex-nowrap overflow-x-auto items-center gap-2 pb-1 -mx-1 px-1"
            >
              {BRANCH_ORDER.map((branch) => {
                const meta = getBranchTranslation(branch, locale);
                const isActive = activeBranch === branch;
                const xp = evaluation.branchXp[branch];
                return (
                  <button
                    key={branch}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectBranch(branch)}
                    className={`focus-ring h-9 px-3 rounded-lg border text-sm inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                      isActive
                        ? "bg-[var(--bg-raised)] border-[var(--accent)] text-[var(--text-primary)] font-medium"
                        : "bg-[var(--bg-card)] border-[var(--border-control)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <span>{meta.label}</span>
                    <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
                      {formatLocalizedNumber(xp, locale)}
                    </span>
                  </button>
                );
              })}
            </div>

            <MasteryTreeCanvas
              branch={activeBranch}
              achievements={branchAchievements}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          </div>
        )}

        {/* VIEW 3: TROPHY DEX */}
        {activeView === "dex" && (
          <div className="space-y-4">
            {/* Search, Filter & Sort Toolbar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 sm:flex-initial min-w-[200px]">
                  <Search
                    className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    strokeWidth={1.5}
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.dex.searchPlaceholder}
                    aria-label={t.dex.searchAria}
                    className="focus-ring w-full sm:w-56 h-9 pl-9 pr-3 rounded-lg bg-[var(--bg-card)] border border-[var(--border-control)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                  />
                </div>

                <div
                  role="group"
                  aria-label={t.dex.filterAria}
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {(
                    [
                      ["all", t.dex.filterAll],
                      ["unlocked", t.dex.filterUnlocked],
                      ["in_progress", t.dex.filterInProgress],
                      ["locked", t.dex.filterLocked],
                      ["fun", t.dex.filterFun],
                    ] as const
                  ).map(([key, label]) => {
                    const active = filterMode === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setFilterMode(key)}
                        className={`focus-ring h-9 px-3 rounded-lg text-sm border transition-colors duration-150 cursor-pointer ${
                          active
                            ? "bg-[var(--bg-raised)] border-[var(--accent)] text-[var(--text-primary)] font-medium"
                            : "bg-[var(--bg-card)] border-[var(--border-control)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between lg:justify-end gap-3 shrink-0">
                <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
                  {t.dex.shownCount(filteredDex.length)}
                </span>
                <div className="flex items-center gap-2">
                  <label htmlFor="dex-sort" className="text-xs text-[var(--text-muted)]">
                    {t.dex.sortBy}
                  </label>
                  <select
                    id="dex-sort"
                    value={sortMode}
                    onChange={(e) => setSortMode(e.target.value as DexSort)}
                    className="focus-ring h-9 px-3 rounded-lg bg-[var(--bg-card)] border border-[var(--border-control)] text-sm text-[var(--text-primary)] cursor-pointer"
                  >
                    <option value="progress">{t.dex.sortProgress}</option>
                    <option value="rarity">{t.dex.sortRarity}</option>
                    <option value="tier">{t.dex.sortTier}</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Structured Hevy-style Aligned List */}
            <div className="hevy-card rounded-xl overflow-hidden">
              {/* Column Headers (desktop) */}
              <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-3 border-b border-[var(--border-hairline)] bg-[var(--bg-raised)]/50 text-xs text-[var(--text-muted)]">
                <div className="col-span-5">{t.dex.colTrophy}</div>
                <div className="col-span-2">{t.dex.colTier}</div>
                <div className="col-span-3">{t.dex.colProgress}</div>
                <div className="col-span-1 text-right">{t.dex.colXp}</div>
                <div className="col-span-1 text-right">{t.dex.colRarity}</div>
              </div>

              {filteredDex.length === 0 ? (
                <div className="px-5 py-10 text-center text-sm text-[var(--text-muted)]">
                  {t.dex.noMatches}
                </div>
              ) : (
                <ul className="divide-y divide-[var(--border-hairline)]">
                  {filteredDex.map((ach) => {
                    const isLocked = ach.tier === "NONE";
                    const isHiddenSecret = ach.secret && isLocked;
                    const pct = Math.round(progressRatio(ach) * 100);
                    const copy = getAchievementCopy(ach, locale);

                    return (
                      <li key={ach.id}>
                        <button
                          type="button"
                          onClick={() => inspectAchievement(ach)}
                          className="focus-ring w-full px-5 py-3.5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-center text-left hover:bg-[var(--bg-raised)]/60 transition-colors duration-150 cursor-pointer"
                        >
                          {/* Col 1: Emblem + Title + Description */}
                          <div className="md:col-span-5 flex items-center gap-3.5 min-w-0">
                            <MedalEmblem
                              tier={ach.tier}
                              branch={ach.branch}
                              size={36}
                              className="shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                                {isHiddenSecret ? t.trees.secretTrophy : copy.title}
                              </p>
                              <p className="text-xs text-[var(--text-secondary)] truncate mt-0.5">
                                {isHiddenSecret
                                  ? copy.secretHint ?? t.dex.hiddenMilestone
                                  : copy.description}
                              </p>
                            </div>
                          </div>

                          {/* Col 2: Tier (+ mobile XP & rarity) */}
                          <div className="md:col-span-2 flex items-center justify-between md:justify-start gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: TIER_DOT_COLORS[ach.tier] }}
                              />
                              {t.tiers[ach.tier]}
                            </span>
                            <div className="md:hidden flex items-center gap-2 text-xs font-mono tabular-nums text-[var(--text-muted)]">
                              <span>+{ach.xpEarned} XP</span>
                              {ach.rarityPercent !== undefined && (
                                <span>· {ach.rarityPercent.toFixed(1)}%</span>
                              )}
                            </div>
                          </div>

                          {/* Col 3: Progress */}
                          <div className="md:col-span-3 space-y-1.5">
                            {isHiddenSecret ? (
                              <span className="text-xs font-mono text-[var(--text-muted)]">
                                {t.dex.hiddenUntilEarned}
                              </span>
                            ) : (
                              <>
                                <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                                  <span className="text-[var(--text-primary)]">
                                    {formatLocalizedNumber(ach.currentValue, locale)} /{" "}
                                    {formatLocalizedMetricWithUnit(
                                      ach.nextTarget,
                                      ach.unit,
                                      locale
                                    )}
                                  </span>
                                  <span className="text-[var(--text-muted)]">{pct}%</span>
                                </div>
                                <div className="h-1.5 rounded-full bg-[var(--track-bg)] overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-[var(--accent)]"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </>
                            )}
                          </div>

                          {/* Col 4: XP (desktop) */}
                          <div className="hidden md:block md:col-span-1 text-right">
                            <span className="text-xs font-mono tabular-nums text-[var(--text-secondary)]">
                              +{ach.xpEarned}
                            </span>
                          </div>

                          {/* Col 5: Rarity + Chevron affordance (desktop) */}
                          <div className="hidden md:flex md:col-span-1 items-center justify-end gap-1.5">
                            <span className="text-xs font-mono tabular-nums text-[var(--text-primary)]">
                              {ach.rarityPercent !== undefined
                                ? `${ach.rarityPercent.toFixed(1)}%`
                                : ""}
                            </span>
                            <ChevronRight
                              className="w-4 h-4 text-[var(--text-muted)] shrink-0"
                              strokeWidth={1.5}
                            />
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* VIEW 4: SETTINGS */}
        {activeView === "settings" && (
          <SettingsView
            username={username}
            isDemo={isDemo}
            accountSettings={accountSettings}
          />
        )}
      </div>
      {isDemo && (
        <TrophyRevealModal
          open={demoRevealOpen}
          onClose={() => setDemoRevealOpen(false)}
          username={username}
          displayName={displayName}
          workoutCount={workoutCount}
          evaluation={evaluation}
          isPublic
          isDemo
        />
      )}
    </AppShell>
  );
}
