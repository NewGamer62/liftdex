"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { GitBranch, LayoutGrid, ListChecks, Menu, Settings, X } from "lucide-react";
import type { BranchId, EvaluationResult } from "@/lib/achievements/types";
import {
  formatLocalizedNumber,
  getBranchTranslation,
  getRpgClassLabel,
  useI18n,
} from "@/lib/i18n";

export type WorkspaceView = "overview" | "trees" | "dex" | "settings";

interface AppShellProps {
  activeView: WorkspaceView;
  onSelectView: (view: WorkspaceView) => void;
  activeBranch: BranchId;
  onSelectBranch: (branch: BranchId) => void;
  username: string;
  displayName: string;
  workoutCount: number;
  evaluation: EvaluationResult;
  isDemo?: boolean;
  homeHref?: string;
  headerActions?: ReactNode;
  children: ReactNode;
}

const BRANCH_ORDER: BranchId[] = ["strength", "volume", "consistency", "mastery", "chaos"];

export function AppShell({
  activeView,
  onSelectView,
  activeBranch,
  onSelectBranch,
  username,
  displayName,
  workoutCount,
  evaluation,
  isDemo = false,
  homeHref = "/",
  headerActions,
  children,
}: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { locale, t } = useI18n();

  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const viewLabels: Record<WorkspaceView, string> = {
    overview: t.nav.overview,
    trees: t.nav.trees,
    dex: t.nav.dex,
    settings: t.nav.settings,
  };

  const navItems: Array<{ id: WorkspaceView; label: string; icon: typeof LayoutGrid }> = [
    { id: "overview", label: t.nav.overview, icon: LayoutGrid },
    { id: "trees", label: t.nav.trees, icon: GitBranch },
    { id: "dex", label: t.nav.dex, icon: ListChecks },
    { id: "settings", label: t.nav.settings, icon: Settings },
  ];

  const xpPercent = Math.min(
    100,
    Math.round((evaluation.currentLevelXp / Math.max(1, evaluation.nextLevelXp)) * 100)
  );

  function handleNavClick(view: WorkspaceView) {
    onSelectView(view);
    setMobileOpen(false);
  }

  function handleBranchClick(branch: BranchId) {
    onSelectBranch(branch);
    onSelectView("trees");
    setMobileOpen(false);
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[var(--bg-sidebar)] text-[var(--text-primary)]">
      {/* Brand header */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-[var(--border-hairline)] shrink-0">
        <Link
          href={homeHref}
          onClick={() => {
            onSelectView("overview");
            setMobileOpen(false);
          }}
          className="focus-ring flex items-center gap-2.5 rounded-md"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
            <rect width="24" height="24" rx="6" fill="var(--accent)" />
            <path
              d="M6.5 12h11M8.5 8.5v7M15.5 8.5v7M6.5 10v4M17.5 10v4"
              stroke="#FFFFFF"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          <span className="text-base font-semibold tracking-tight leading-none text-[var(--text-primary)]">
            LiftDex
          </span>
          <span className="text-xs text-[var(--text-muted)] leading-none">{t.nav.forHevy}</span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label={t.nav.closeMenu}
          className="focus-ring lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] transition-colors duration-150 cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <nav aria-label="Primary navigation">
          <p className="px-2.5 mb-2 text-xs text-[var(--text-muted)]">{t.nav.workspace}</p>
          <ul className="space-y-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={`focus-ring w-full min-h-11 lg:min-h-0 lg:h-9 px-2.5 rounded-lg flex items-center gap-2.5 text-sm transition-colors duration-150 cursor-pointer border ${
                      isActive
                        ? "bg-[var(--bg-raised)] border-[var(--border-control)] text-[var(--text-primary)] font-medium"
                        : "border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]/60 hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? "text-[var(--accent-text)]" : "text-[var(--text-muted)]"
                      }`}
                      strokeWidth={1.5}
                    />
                    <span className="truncate">{item.label}</span>
                    {item.id === "dex" && (
                      <span className="ml-auto text-xs font-mono tabular-nums text-[var(--text-muted)]">
                        {evaluation.totalCount}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          <p className="px-2.5 mt-6 mb-2 text-xs text-[var(--text-muted)]">
            {t.nav.masteryBranches}
          </p>
          <ul className="space-y-0.5">
            {BRANCH_ORDER.map((branch) => {
              const meta = getBranchTranslation(branch, locale);
              const isBranchActive = activeView === "trees" && activeBranch === branch;
              const xp = evaluation.branchXp[branch];
              return (
                <li key={branch}>
                  <button
                    type="button"
                    onClick={() => handleBranchClick(branch)}
                    className={`focus-ring w-full min-h-11 lg:min-h-0 lg:h-9 px-2.5 rounded-lg flex items-center gap-2.5 text-sm transition-colors duration-150 cursor-pointer border ${
                      isBranchActive
                        ? "bg-[var(--bg-raised)] border-[var(--border-control)] text-[var(--text-primary)] font-medium"
                        : "border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]/60 hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{
                        backgroundColor: isBranchActive
                          ? "var(--accent)"
                          : "var(--border-strong)",
                      }}
                    />
                    <span className="truncate flex-1 text-left">{meta.label}</span>
                    <span className="text-xs font-mono tabular-nums text-[var(--text-muted)] shrink-0">
                      {formatLocalizedNumber(xp, locale)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Compact Athlete Profile Footer */}
      <div className="p-3 border-t border-[var(--border-hairline)] shrink-0">
        <div className="rounded-xl p-3 bg-[var(--bg-card)] border border-[var(--border-hairline)] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-medium text-[var(--text-primary)] truncate leading-5">
                {displayName}
              </p>
              <p className="text-xs font-mono text-[var(--text-muted)] truncate">@{username}</p>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-[var(--bg-raised)] border border-[var(--border-control)] text-xs font-mono tabular-nums text-[var(--text-primary)] shrink-0">
              {t.nav.lvShort(evaluation.level)}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span className="truncate">{getRpgClassLabel(evaluation.rpgClass, locale)}</span>
            {isDemo && (
              <span className="text-[11px] text-[var(--accent-text)] font-medium shrink-0">
                {t.nav.demo}
              </span>
            )}
          </div>

          <div className="space-y-1">
            <div className="h-1.5 rounded-full bg-[var(--track-bg)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent)]"
                style={{ width: `${xpPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
              <span>{formatLocalizedNumber(evaluation.currentLevelXp, locale)} XP</span>
              <span>{formatLocalizedNumber(evaluation.nextLevelXp, locale)}</span>
            </div>
          </div>

          {/* Compact tabular P · G · S · B medal tally */}
          <div className="pt-2 border-t border-[var(--border-hairline)] grid grid-cols-4 gap-1 text-center">
            {(
              [
                ["P", evaluation.tierCounts.PLATINUM, "#38BDF8"],
                ["G", evaluation.tierCounts.GOLD, "#EAB308"],
                ["S", evaluation.tierCounts.SILVER, "#94A3B8"],
                ["B", evaluation.tierCounts.BRONZE, "#C67B46"],
              ] as const
            ).map(([short, count, color]) => (
              <div key={short} className="flex items-center justify-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                <span className="text-xs font-mono tabular-nums text-[var(--text-primary)]">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Desktop Fixed Sidebar (248px) */}
      <aside className="hidden lg:block w-[248px] shrink-0 border-r border-[var(--border-hairline)] sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-[264px] max-w-[82vw] h-full border-r border-[var(--border-hairline)] shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Calm 56px Top Bar */}
        <header className="h-14 px-3 sm:px-6 lg:px-8 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur sticky top-0 z-20 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={t.nav.openMenu}
              className="focus-ring lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg bg-[var(--bg-card)] border border-[var(--border-control)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150 cursor-pointer shrink-0"
            >
              <Menu className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <h1 className="text-base font-medium text-[var(--text-primary)] min-w-0 truncate">
              {viewLabels[activeView]}
            </h1>
            <span className="hidden md:inline text-xs font-mono tabular-nums text-[var(--text-muted)] shrink-0">
              {t.nav.workoutsCount(formatLocalizedNumber(workoutCount, locale))}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">{headerActions}</div>
        </header>

        {/* Fluid Content Container (capped at 1440px) */}
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>

        {/* Compliance & Documentation Footer */}
        <footer className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
          <p>{t.footer.disclaimer}</p>
          <nav aria-label="Footer links" className="flex flex-wrap items-center gap-x-4 gap-y-1 shrink-0">
            <Link
              href="/methodology"
              className="inline-flex items-center min-h-11 sm:min-h-0 hover:text-[var(--text-primary)] transition-colors duration-150"
            >
              {t.footer.methodology}
            </Link>
            <Link
              href="/privacy"
              className="inline-flex items-center min-h-11 sm:min-h-0 hover:text-[var(--text-primary)] transition-colors duration-150"
            >
              {t.footer.privacy}
            </Link>
            <a
              href="https://github.com/NewGamer62/liftdex"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center min-h-11 min-w-11 sm:min-h-0 sm:min-w-0 hover:text-[var(--text-primary)] transition-colors duration-150"
            >
              {t.footer.github}
            </a>
          </nav>
        </footer>
      </div>
    </div>
  );
}
