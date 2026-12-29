import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { getSessionUserId } from "@/lib/auth/session";
import { ThemeToggle } from "@/components/ThemeToggle";
import { DeleteAccountButton } from "@/components/DeleteAccountButton";

export const metadata: Metadata = {
  title: "Privacy & Data — LiftDex",
  description:
    "How LiftDex handles read-only Hevy OAuth data, encryption, opt-in public profiles, and one-click account deletion.",
};

async function AccountDeletionSection() {
  const userId = await getSessionUserId();

  if (!userId) {
    return (
      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
        You are not currently signed in. When connected with Hevy, return to this page at any time
        to permanently delete all stored LiftDex data in one click. You can also revoke LiftDex
        access directly from your Hevy account settings.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
        You are currently signed in. Deleting your account removes your profile, encrypted OAuth
        tokens, synced workout records, body weight entries, and trophy progress immediately and
        recalculates aggregate community rarity stats.
      </p>
      <DeleteAccountButton />
    </div>
  );
}

export default function PrivacyPage() {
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
            <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />
            <span>PRIVACY &amp; DATA</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            Privacy, security, and your data
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            LiftDex is designed around strict read-only access, private-by-default profiles, and
            full user control over stored data.
          </p>
        </div>

        <section className="hevy-card rounded-xl p-6 space-y-3">
          <h2 className="text-base font-medium text-[var(--text-primary)]">
            1. Strictly read-only Hevy OAuth scopes
          </h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            LiftDex never writes, edits, or deletes anything in your Hevy account. During sign-in,
            it requests only four read-only permissions:
          </p>
          <ul className="list-disc list-inside text-sm font-mono text-[var(--text-primary)] space-y-1">
            <li>read-profile</li>
            <li>read-workout</li>
            <li>read-exercise</li>
            <li>read-body-measurement</li>
          </ul>
        </section>

        <section className="hevy-card rounded-xl p-6 space-y-3">
          <h2 className="text-base font-medium text-[var(--text-primary)]">
            2. Why data is stored in PostgreSQL
          </h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            To avoid repeatedly scanning your full workout history and hitting API rate limits,
            LiftDex stores normalized workout summaries, body weight entries, and computed
            achievement tiers in PostgreSQL. This enables four features:
          </p>
          <ul className="list-disc list-inside text-sm text-[var(--text-secondary)] space-y-1.5">
            <li>Aggregate, anonymized community rarity percentages per trophy.</li>
            <li>Incremental synchronization via Hevy&apos;s workout events endpoint.</li>
            <li>Real-time updates via HMAC-SHA256 verified workout.created webhooks.</li>
            <li>Optional shareable public Trophy Dex pages and PNG cards.</li>
          </ul>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Your workout data is never sold, never shared with third parties, and never used to
            train AI or machine learning models.
          </p>
        </section>

        <section className="hevy-card rounded-xl p-6 space-y-3">
          <h2 className="text-base font-medium text-[var(--text-primary)]">
            3. Security controls
          </h2>
          <ul className="list-disc list-inside text-sm text-[var(--text-secondary)] space-y-1.5">
            <li>Hevy OAuth access and refresh tokens are encrypted at rest with AES-256-GCM.</li>
            <li>Single-use refresh tokens are rotated atomically when expired.</li>
            <li>Sessions use signed, HttpOnly, SameSite=Lax cookies (Secure in production).</li>
            <li>Incoming Hevy webhooks are verified with HMAC-SHA256 signatures.</li>
          </ul>
        </section>

        <section className="hevy-card rounded-xl p-6 space-y-3">
          <h2 className="text-base font-medium text-[var(--text-primary)]">
            4. Private by default (explicit opt-in)
          </h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Every newly connected LiftDex profile starts <strong className="text-[var(--text-primary)] font-medium">private by default</strong>.
            Other users cannot view your Trophy Dex, profile link, or generated Trophy Card images
            unless you explicitly switch your profile to Public. You can toggle back to Private at
            any time from the dashboard header.
          </p>
        </section>

        <section className="hevy-card rounded-xl p-6 space-y-3">
          <h2 className="text-base font-medium text-[var(--text-primary)]">
            5. Delete your data &amp; revoke access
          </h2>
          <Suspense
            fallback={
              <p className="text-sm font-mono text-[var(--text-muted)]">Checking session...</p>
            }
          >
            <AccountDeletionSection />
          </Suspense>
        </section>
      </main>

      <footer className="border-t border-[var(--border-hairline)] px-4 sm:px-6 lg:px-8 py-5">
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
          <p>
            LiftDex is an independent companion project built for Hevy Labs. It is not affiliated
            with, run, or endorsed by Hevy.
          </p>
          <div className="flex items-center gap-4 shrink-0">
            <Link href="/methodology" className="hover:text-[var(--text-primary)] transition-colors">
              Methodology
            </Link>
            <Link href="/privacy" className="text-[var(--text-primary)]">
              Privacy &amp; Data
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
