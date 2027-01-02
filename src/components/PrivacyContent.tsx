"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { DeleteAccountButton } from "./DeleteAccountButton";
import { LanguageSelector } from "./LanguageSelector";
import { ThemeToggle } from "./ThemeToggle";

export function PrivacyDeletionBody({ isSignedIn }: { isSignedIn: boolean }) {
  const { privacy } = useI18n();

  if (!isSignedIn) {
    return (
      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{privacy.s5SignedOut}</p>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{privacy.s5SignedIn}</p>
      <DeleteAccountButton />
    </div>
  );
}

export function PrivacyContent({ deletionSlot }: { deletionSlot: ReactNode }) {
  const { t, privacy } = useI18n();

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
            <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />
            <span>{privacy.kicker}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            {privacy.title}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{privacy.intro}</p>
        </div>

        <section className="hevy-card rounded-xl p-6 space-y-3">
          <h2 className="text-base font-medium text-[var(--text-primary)]">{privacy.s1Title}</h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{privacy.s1Body}</p>
          <ul className="list-disc list-inside text-sm font-mono text-[var(--text-primary)] space-y-1">
            <li>read-profile</li>
            <li>read-workout</li>
            <li>read-exercise</li>
            <li>read-body-measurement</li>
          </ul>
        </section>

        <section className="hevy-card rounded-xl p-6 space-y-3">
          <h2 className="text-base font-medium text-[var(--text-primary)]">{privacy.s2Title}</h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{privacy.s2Body}</p>
          <ul className="list-disc list-inside text-sm text-[var(--text-secondary)] space-y-1.5">
            {privacy.s2Bullets.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {privacy.s2Closing}
          </p>
        </section>

        <section className="hevy-card rounded-xl p-6 space-y-3">
          <h2 className="text-base font-medium text-[var(--text-primary)]">{privacy.s3Title}</h2>
          <ul className="list-disc list-inside text-sm text-[var(--text-secondary)] space-y-1.5">
            {privacy.s3Bullets.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="hevy-card rounded-xl p-6 space-y-3">
          <h2 className="text-base font-medium text-[var(--text-primary)]">{privacy.s4Title}</h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {privacy.s4Before}
            <strong className="text-[var(--text-primary)] font-medium">{privacy.s4Strong}</strong>
            {privacy.s4After}
          </p>
        </section>

        <section className="hevy-card rounded-xl p-6 space-y-3">
          <h2 className="text-base font-medium text-[var(--text-primary)]">{privacy.s5Title}</h2>
          {deletionSlot}
        </section>
      </main>

      <footer className="border-t border-[var(--border-hairline)] px-4 sm:px-6 lg:px-8 py-5">
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
          <p>{t.footer.disclaimerLong}</p>
          <div className="flex items-center gap-4 shrink-0">
            <Link
              href="/methodology"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              {t.footer.methodology}
            </Link>
            <Link href="/privacy" className="text-[var(--text-primary)]">
              {t.footer.privacy}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
