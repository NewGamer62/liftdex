import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Calculator } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

export const metadata: Metadata = {
  title: "Methodology — LiftDex",
  description:
    "Exact deterministic rules behind LiftDex's 38 achievements, XP curve, RPG classes, multi-language exercise matching, and community rarity stats.",
};

const TIER_ROWS = [
  { tier: "Bronze", incremental: "100 XP", cumulative: "100 XP" },
  { tier: "Silver", incremental: "+250 XP", cumulative: "350 XP" },
  { tier: "Gold", incremental: "+500 XP", cumulative: "850 XP" },
  { tier: "Platinum", incremental: "+1,000 XP", cumulative: "1,850 XP" },
];

const BRANCH_ROWS = [
  { branch: "Strength & Calisthenics", rpgClass: "Iron Vanguard" },
  { branch: "Volume & Endurance", rpgClass: "Volume Titan" },
  { branch: "Discipline & Streaks", rpgClass: "Relentless Monk" },
  { branch: "Mastery & Craft", rpgClass: "Muscle Architect" },
  { branch: "Fun & Secrets", rpgClass: "Chaos Lifter" },
];

export default function MethodologyPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col">
      <header className="h-14 px-4 sm:px-6 lg:px-8 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur sticky top-0 z-20 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="focus-ring inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150 rounded-md"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          <span>Back to LiftDex</span>
        </Link>
        <ThemeToggle />
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[var(--accent-text)]">
            <Calculator className="w-4 h-4" strokeWidth={1.5} />
            <span>METHODOLOGY</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            How achievements, XP, and rarity work
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Every number in LiftDex comes from a 100% deterministic TypeScript rule engine with zero
            AI/LLM scoring or black-box estimates. All evaluation logic is open source under{" "}
            <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-[var(--bg-raised)] border border-[var(--border-control)]">
              src/lib/achievements/
            </code>
            .
          </p>
        </div>

        <section className="hevy-card rounded-xl p-6 space-y-4">
          <h2 className="text-base font-medium text-[var(--text-primary)]">
            1. 38 achievements across 5 branches
          </h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Each trophy tracks a single measurable training metric across four progressive tiers:
            Bronze, Silver, Gold, and Platinum (152 total milestones). Re-running the engine on the
            same workout history always yields the exact same tiers and XP.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-left text-xs text-[var(--text-muted)]">
                  <th className="py-2 pr-4 font-medium">Tier</th>
                  <th className="py-2 pr-4 font-medium">XP granted</th>
                  <th className="py-2 font-medium">Cumulative XP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)] font-mono tabular-nums text-xs sm:text-sm">
                {TIER_ROWS.map((row) => (
                  <tr key={row.tier}>
                    <td className="py-2.5 pr-4 font-sans text-[var(--text-primary)]">{row.tier}</td>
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
            2. Leveling curve &amp; RPG classes
          </h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Athletes start at Level 1 with 0 XP. Each subsequent level requires{" "}
            <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-[var(--bg-raised)] border border-[var(--border-control)]">
              250 + (level - 1) * 150
            </code>{" "}
            XP (for example, Level 2 at 250 XP, Level 3 at 650 XP total). When total XP is above 0,
            the branch with the highest earned XP assigns your RPG class:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {BRANCH_ROWS.map((row) => (
              <div
                key={row.branch}
                className="rounded-lg px-3.5 py-2.5 bg-[var(--bg-raised)]/60 border border-[var(--border-hairline)] flex items-center justify-between gap-2 text-sm"
              >
                <span className="text-[var(--text-secondary)]">{row.branch}</span>
                <span className="font-medium text-[var(--text-primary)] shrink-0">
                  {row.rpgClass}
                </span>
              </div>
            ))}
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Athletes with 0 XP default to <span className="text-[var(--text-secondary)]">Iron Initiate</span>.
          </p>
        </section>

        <section className="hevy-card rounded-xl p-6 space-y-3">
          <h2 className="text-base font-medium text-[var(--text-primary)]">
            3. Multi-language workout parsing
          </h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Strength milestones for the Big 3 match official language-independent Hevy{" "}
            <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-[var(--bg-raised)] border border-[var(--border-control)]">
              exercise_template_id
            </code>{" "}
            values first, with multilingual title fallbacks (EN/FR/ES):
          </p>
          <ul className="list-disc list-inside text-sm font-mono text-[var(--text-primary)] space-y-1">
            <li>Bench Press (Barbell): 79D0BB3A</li>
            <li>Squat (Barbell): D04AC939</li>
            <li>Deadlift (Barbell): C6272009</li>
          </ul>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Warmup sets are excluded from strength checks, and logged weight sets must record{" "}
            <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-[var(--bg-raised)] border border-[var(--border-control)]">
              reps &gt;= 1
            </code>
            .
          </p>
        </section>

        <section className="hevy-card rounded-xl p-6 space-y-3">
          <h2 className="text-base font-medium text-[var(--text-primary)]">
            4. Community rarity formula
          </h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Each trophy displays the percentage of connected LiftDex accounts that have unlocked at
            least Bronze tier, computed from aggregate counts only:
          </p>
          <pre className="rounded-lg p-3.5 bg-[var(--bg-raised)] border border-[var(--border-hairline)] text-xs font-mono text-[var(--text-primary)] overflow-x-auto">
            rarityPercent = Math.round((unlockedUsersCount / totalUsers) * 1000) / 10
          </pre>
        </section>
      </main>

      <footer className="border-t border-[var(--border-hairline)] px-4 sm:px-6 lg:px-8 py-5">
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
          <p>
            LiftDex is an independent companion project built for Hevy Labs. It is not affiliated
            with, run, or endorsed by Hevy.
          </p>
          <div className="flex items-center gap-4 shrink-0">
            <Link href="/methodology" className="text-[var(--text-primary)]">
              Methodology
            </Link>
            <Link href="/privacy" className="hover:text-[var(--text-primary)] transition-colors">
              Privacy &amp; Data
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
