"use client";

import Link from "next/link";
import { ArrowLeft, Calculator } from "lucide-react";
import type { BranchId } from "@/lib/achievements/types";
import {
  formatLocalizedNumber,
  getBranchTranslation,
  getRpgClassLabel,
  useI18n,
} from "@/lib/i18n";
import { LanguageSelector } from "./LanguageSelector";
import { ThemeToggle } from "./ThemeToggle";

const BRANCH_ORDER: BranchId[] = ["strength", "volume", "consistency", "mastery", "chaos"];

export function MethodologyContent() {
  const { locale, t, methodology } = useI18n();

  const tierRows = [
    {
      tier: t.tiers.BRONZE,
      incremental: `${formatLocalizedNumber(100, locale)} XP`,
      cumulative: `${formatLocalizedNumber(100, locale)} XP`,
    },
    {
      tier: t.tiers.SILVER,
      incremental: `+${formatLocalizedNumber(250, locale)} XP`,
      cumulative: `${formatLocalizedNumber(350, locale)} XP`,
    },
    {
      tier: t.tiers.GOLD,
      incremental: `+${formatLocalizedNumber(500, locale)} XP`,
      cumulative: `${formatLocalizedNumber(850, locale)} XP`,
    },
    {
      tier: t.tiers.PLATINUM,
      incremental: `+${formatLocalizedNumber(1000, locale)} XP`,
      cumulative: `${formatLocalizedNumber(1850, locale)} XP`,
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col">
      <header className="h-14 px-4 sm:px-6 lg:px-8 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur sticky top-0 z-20 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="focus-ring inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150 rounded-md"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          <span>{t.common.backToLiftDex}</span>
        </Link>
        <div className="flex items-center gap-2">
          <LanguageSelector />
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[var(--accent-text)]">
            <Calculator className="w-4 h-4" strokeWidth={1.5} />
            <span>{methodology.kicker}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            {methodology.title}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {methodology.introBefore}
            <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-[var(--bg-raised)] border border-[var(--border-control)]">
              src/lib/achievements/
            </code>
            {methodology.introAfter}
          </p>
        </div>

        <section className="hevy-card rounded-xl p-6 space-y-4">
          <h2 className="text-base font-medium text-[var(--text-primary)]">
            {methodology.s1Title}
          </h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {methodology.s1Body}
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-left text-xs text-[var(--text-muted)]">
                  <th className="py-2 pr-4 font-medium">{methodology.colTier}</th>
                  <th className="py-2 pr-4 font-medium">{methodology.colXpGranted}</th>
                  <th className="py-2 font-medium">{methodology.colCumulativeXp}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)] font-mono tabular-nums text-xs sm:text-sm">
                {tierRows.map((row) => (
                  <tr key={row.tier}>
                    <td className="py-2.5 pr-4 font-sans text-[var(--text-primary)]">
                      {row.tier}
                    </td>
                    <td className="py-2.5 pr-4 text-[var(--text-secondary)]">{row.incremental}</td>
                    <td className="py-2.5 text-[var(--text-primary)]">{row.cumulative}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="hevy-card rounded-xl p-6 space-y-4">
          <h2 className="text-base font-medium text-[var(--text-primary)]">
            {methodology.s2Title}
          </h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {methodology.s2BodyBefore}
            <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-[var(--bg-raised)] border border-[var(--border-control)]">
              250 + (level - 1) * 150
            </code>
            {methodology.s2BodyAfter}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {BRANCH_ORDER.map((branch) => {
              const meta = getBranchTranslation(branch, locale);
              return (
                <div
                  key={branch}
                  className="rounded-lg px-3.5 py-2.5 bg-[var(--bg-raised)]/60 border border-[var(--border-hairline)] flex items-center justify-between gap-2 text-sm"
                >
                  <span className="text-[var(--text-secondary)]">{meta.label}</span>
                  <span className="font-medium text-[var(--text-primary)] shrink-0">
                    {meta.rpgClass}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            {methodology.s2FootnoteBefore}
            <span className="text-[var(--text-secondary)]">
              {getRpgClassLabel("Iron Initiate", locale)}
            </span>
            {methodology.s2FootnoteAfter}
          </p>
        </section>

        <section className="hevy-card rounded-xl p-6 space-y-3">
          <h2 className="text-base font-medium text-[var(--text-primary)]">
            {methodology.s3Title}
          </h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {methodology.s3BodyBefore}
            <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-[var(--bg-raised)] border border-[var(--border-control)]">
              exercise_template_id
            </code>
            {methodology.s3BodyAfter}
          </p>
          <ul className="list-disc list-inside text-sm font-mono text-[var(--text-primary)] space-y-1">
            <li>Bench Press (Barbell): 79D0BB3A</li>
            <li>Squat (Barbell): D04AC939</li>
            <li>Deadlift (Barbell): C6272009</li>
          </ul>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {methodology.s3WarmupBefore}
            <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-[var(--bg-raised)] border border-[var(--border-control)]">
              reps &gt;= 1
            </code>
            {methodology.s3WarmupAfter}
          </p>
        </section>

        <section className="hevy-card rounded-xl p-6 space-y-3">
          <h2 className="text-base font-medium text-[var(--text-primary)]">
            {methodology.s4Title}
          </h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {methodology.s4Body}
          </p>
          <pre className="rounded-lg p-3.5 bg-[var(--bg-raised)] border border-[var(--border-hairline)] text-xs font-mono text-[var(--text-primary)] overflow-x-auto">
            rarityPercent = Math.round((unlockedUsersCount / totalUsers) * 1000) / 10
          </pre>
        </section>
      </main>

      <footer className="border-t border-[var(--border-hairline)] px-4 sm:px-6 lg:px-8 py-5">
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
          <p>{t.footer.disclaimerLong}</p>
          <div className="flex items-center gap-4 shrink-0">
            <Link href="/methodology" className="text-[var(--text-primary)]">
              {t.footer.methodology}
            </Link>
            <Link href="/privacy" className="hover:text-[var(--text-primary)] transition-colors">
              {t.footer.privacy}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
