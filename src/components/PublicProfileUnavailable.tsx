"use client";

import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function PublicProfileUnavailable() {
  const { t } = useI18n();

  return (
    <main className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] p-6 space-y-4">
        <div className="w-10 h-10 rounded-lg bg-[var(--bg-raised)] border border-[var(--border-control)] flex items-center justify-center text-[var(--text-secondary)]">
          <Lock className="w-5 h-5" strokeWidth={1.5} />
        </div>
        <div className="space-y-1">
          <h1 className="text-lg font-medium text-[var(--text-primary)]">
            {t.publicProfile.unavailableTitle}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {t.publicProfile.unavailableDesc}
          </p>
        </div>
        <div className="flex items-center gap-3 pt-1">
          <Link
            href="/"
            className="focus-ring inline-flex items-center gap-2 h-9 px-3.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium transition-colors duration-150"
          >
            <span>{t.publicProfile.exploreLiftDex}</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </div>
      </div>
    </main>
  );
}
