"use client";

import { useEffect, useMemo } from "react";
import { Download, Globe, X } from "lucide-react";
import type { EvaluationResult, Tier } from "@/lib/achievements/types";
import {
  formatLocalizedMetricWithUnit,
  formatLocalizedNumber,
  getAchievementCopy,
  getRpgClassLabel,
  useI18n,
} from "@/lib/i18n";
import { MedalEmblem } from "./MedalEmblem";

interface TrophyRevealModalProps {
  open: boolean;
  onClose: () => void;
  username: string;
  displayName: string;
  workoutCount: number;
  evaluation: EvaluationResult;
  isPublic: boolean;
  isDemo?: boolean;
  onEnablePublic?: () => Promise<void>;
  enablingPublic?: boolean;
}

const TIER_RANK: Record<Tier, number> = {
  PLATINUM: 4,
  GOLD: 3,
  SILVER: 2,
  BRONZE: 1,
  NONE: 0,
};

const TIER_STYLE: Record<Exclude<Tier, "NONE">, { color: string; bg: string; border: string }> = {
  PLATINUM: {
    color: "#7DE2FF",
    bg: "rgba(56,189,248,0.14)",
    border: "rgba(56,189,248,0.35)",
  },
  GOLD: {
    color: "#FDE047",
    bg: "rgba(234,179,8,0.14)",
    border: "rgba(234,179,8,0.35)",
  },
  SILVER: {
    color: "#E2E8F0",
    bg: "rgba(148,163,184,0.14)",
    border: "rgba(148,163,184,0.35)",
  },
  BRONZE: {
    color: "#FDBA74",
    bg: "rgba(198,123,70,0.16)",
    border: "rgba(198,123,70,0.38)",
  },
};

export function TrophyRevealModal({
  open,
  onClose,
  username,
  displayName,
  workoutCount,
  evaluation,
  isPublic,
  isDemo = false,
  onEnablePublic,
  enablingPublic = false,
}: TrophyRevealModalProps) {
  const { locale, t } = useI18n();

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const topTrophies = useMemo(() => {
    return evaluation.achievements
      .filter((a) => a.tier !== "NONE")
      .sort((a, b) => {
        const diff = TIER_RANK[b.tier] - TIER_RANK[a.tier];
        if (diff !== 0) return diff;
        return (a.rarityPercent ?? 100) - (b.rarityPercent ?? 100);
      })
      .slice(0, 3);
  }, [evaluation.achievements]);

  if (!open) return null;

  const storyDownloadUrl = `/api/og/${encodeURIComponent(username)}?format=story&download=1`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="trophy-reveal-title"
    >
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-lg rounded-2xl bg-[var(--bg-card)] border border-[var(--border-control)] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Subtle metallic top accent bar */}
        <div
          className="h-1 w-full shrink-0"
          style={{
            background:
              "linear-gradient(90deg, #C67B46 0%, #94A3B8 32%, #EAB308 66%, #38BDF8 100%)",
          }}
        />

        <div className="px-6 pt-5 pb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-[var(--accent-text)]">
              {isDemo ? t.reveal.demoPreview : t.reveal.syncComplete}
            </p>
            <h2
              id="trophy-reveal-title"
              className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] mt-1"
            >
              {t.reveal.trophiesUnlocked(evaluation.unlockedCount)}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mt-0.5">
              {t.reveal.workoutsAnalyzed(displayName, formatLocalizedNumber(workoutCount, locale))}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.reveal.closeReveal}
            className="focus-ring inline-flex items-center justify-center w-8 h-8 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-raised)] transition-colors duration-150 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="px-6 pb-5 space-y-4 overflow-y-auto">
          {/* RPG Class & Level summary */}
          <div className="rounded-xl p-4 bg-[var(--bg-raised)]/70 border border-[var(--border-hairline)] flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-[var(--text-muted)]">{t.reveal.assignedClass}</p>
              <p className="text-lg font-semibold text-[var(--text-primary)]">
                {t.reveal.levelLabel(evaluation.level)} ·{" "}
                {getRpgClassLabel(evaluation.rpgClass, locale)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[var(--text-muted)]">{t.reveal.totalXpLabel}</p>
              <p className="text-lg font-mono tabular-nums font-medium text-[var(--text-primary)]">
                {formatLocalizedNumber(evaluation.xp, locale)}
              </p>
            </div>
          </div>

          {/* 4-tier tally */}
          <div className="grid grid-cols-4 gap-2">
            {(["PLATINUM", "GOLD", "SILVER", "BRONZE"] as const).map((tier) => {
              const style = TIER_STYLE[tier];
              return (
                <div
                  key={tier}
                  className="rounded-xl py-3 px-2 text-center border"
                  style={{ backgroundColor: style.bg, borderColor: style.border }}
                >
                  <p
                    className="text-xl font-mono tabular-nums font-semibold leading-none"
                    style={{ color: style.color }}
                  >
                    {evaluation.tierCounts[tier]}
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-1.5">
                    {t.tiers[tier]}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Top 3 trophies */}
          {topTrophies.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs text-[var(--text-muted)]">{t.reveal.topUnlocked}</p>
              <ul className="space-y-2">
                {topTrophies.map((ach) => {
                  const style = TIER_STYLE[ach.tier as Exclude<Tier, "NONE">];
                  const copy = getAchievementCopy(ach, locale);
                  return (
                    <li
                      key={ach.id}
                      className="rounded-xl px-3.5 py-2.5 bg-[var(--bg-raised)]/50 border border-[var(--border-hairline)] flex items-center gap-3"
                    >
                      <MedalEmblem
                        tier={ach.tier}
                        branch={ach.branch}
                        size={36}
                        className="shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                          {copy.title}
                        </p>
                        <p className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
                          {formatLocalizedMetricWithUnit(ach.currentValue, ach.unit, locale)}
                          {ach.rarityPercent !== undefined
                            ? ` · ${t.reveal.ofLiftersShort(ach.rarityPercent)}`
                            : ""}
                        </p>
                      </div>
                      <span
                        className="text-[11px] font-medium px-2 py-0.5 rounded-md border shrink-0"
                        style={{
                          color: style.color,
                          backgroundColor: style.bg,
                          borderColor: style.border,
                        }}
                      >
                        {t.tiers[ach.tier]}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Opt-in public profile nudge for signed-in private users */}
          {!isDemo && !isPublic && onEnablePublic && (
            <div className="rounded-xl p-3.5 bg-[var(--bg-raised)]/60 border border-[var(--border-control)] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  {t.reveal.profilePrivateTitle}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  {t.reveal.profilePrivateDesc(username)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void onEnablePublic()}
                disabled={enablingPublic}
                className="focus-ring inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] border border-[var(--border-control)] text-xs font-medium text-[var(--text-primary)] transition-colors duration-150 cursor-pointer shrink-0 disabled:opacity-60"
              >
                <Globe className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.5} />
                <span>{enablingPublic ? t.reveal.enabling : t.reveal.makePublic}</span>
              </button>
            </div>
          )}

          {!isDemo && isPublic && (
            <p className="text-xs text-[var(--semantic-positive)] flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>{t.reveal.publicEnabledAt(username)}</span>
            </p>
          )}
        </div>

        <div className="px-6 py-4 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-end gap-2.5">
          <a
            href={storyDownloadUrl}
            download
            className="focus-ring inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-[var(--bg-raised)] hover:bg-[var(--bg-card)] border border-[var(--border-control)] text-sm font-medium text-[var(--text-primary)] transition-colors duration-150"
          >
            <Download className="w-4 h-4" strokeWidth={1.5} />
            <span>{t.reveal.downloadStoryCard}</span>
          </a>
          <button
            type="button"
            onClick={onClose}
            className="focus-ring inline-flex items-center justify-center h-9 px-4 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium transition-colors duration-150 cursor-pointer"
          >
            {t.reveal.exploreTrees}
          </button>
        </div>
      </div>
    </div>
  );
}
