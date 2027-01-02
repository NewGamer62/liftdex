"use client";

import { useState } from "react";
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Globe,
  Languages,
  Lock,
  Moon,
  Sun,
} from "lucide-react";
import { LOCALE_OPTIONS, useI18n } from "@/lib/i18n";
import { DeleteAccountButton } from "./DeleteAccountButton";
import { useTheme } from "./ThemeToggle";

export interface AccountSettingsControl {
  isPublic: boolean;
  onVisibilityChange: (next: boolean) => void;
}

interface SettingsViewProps {
  username: string;
  isDemo?: boolean;
  accountSettings?: AccountSettingsControl;
}

export function SettingsView({
  username,
  isDemo = false,
  accountSettings,
}: SettingsViewProps) {
  const { locale, setLocale, t } = useI18n();
  const [theme, setTheme] = useTheme();
  const [savingVisibility, setSavingVisibility] = useState(false);
  const [visibilityError, setVisibilityError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const profilePath = `/u/${encodeURIComponent(username)}`;

  async function handleSelectVisibility(next: boolean) {
    if (!accountSettings || accountSettings.isPublic === next || savingVisibility) return;
    const prev = accountSettings.isPublic;
    setSavingVisibility(true);
    setVisibilityError(null);
    accountSettings.onVisibilityChange(next);
    try {
      const res = await fetch("/api/profile/visibility", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublic: next }),
      });
      if (!res.ok) {
        accountSettings.onVisibilityChange(prev);
        setVisibilityError(t.settings.visibilityError);
      }
    } catch {
      accountSettings.onVisibilityChange(prev);
      setVisibilityError(t.settings.visibilityError);
    } finally {
      setSavingVisibility(false);
    }
  }

  async function handleCopyLink() {
    try {
      const url = `${window.location.origin}${profilePath}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  }

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h2 className="text-lg font-medium text-[var(--text-primary)]">{t.settings.title}</h2>
        <p className="text-sm text-[var(--text-secondary)] mt-0.5">{t.settings.subtitle}</p>
      </div>

      {/* Language */}
      <section className="hevy-card rounded-xl p-5 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[var(--bg-raised)] border border-[var(--border-control)] flex items-center justify-center text-[var(--accent-text)] shrink-0">
            <Languages className="w-4 h-4" strokeWidth={1.5} />
          </div>
          <div className="min-w-0">
            <h3 className="text-base font-medium text-[var(--text-primary)]">
              {t.settings.languageTitle}
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              {t.settings.languageDescription}
            </p>
          </div>
        </div>

        <div
          role="radiogroup"
          aria-label={t.settings.languageTitle}
          className="grid grid-cols-2 sm:grid-cols-4 gap-2"
        >
          {LOCALE_OPTIONS.map((opt) => {
            const active = locale === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setLocale(opt.code)}
                className={`focus-ring rounded-xl px-3.5 py-2.5 border text-left transition-colors duration-150 cursor-pointer flex items-center justify-between gap-2 ${
                  active
                    ? "bg-[var(--bg-raised)] border-[var(--accent)] text-[var(--text-primary)]"
                    : "bg-[var(--bg-canvas)]/50 border-[var(--border-control)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-raised)]/60"
                }`}
              >
                <span className="text-sm font-medium truncate">{opt.nativeName}</span>
                <span className="text-[11px] font-mono text-[var(--text-muted)] shrink-0">
                  {opt.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Appearance (Dark / Light mode) */}
      <section className="hevy-card rounded-xl p-5 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[var(--bg-raised)] border border-[var(--border-control)] flex items-center justify-center text-[var(--accent-text)] shrink-0">
            {theme === "dark" ? (
              <Moon className="w-4 h-4" strokeWidth={1.5} />
            ) : (
              <Sun className="w-4 h-4" strokeWidth={1.5} />
            )}
          </div>
          <div className="min-w-0">
            <h3 className="text-base font-medium text-[var(--text-primary)]">
              {t.settings.appearanceTitle}
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              {t.settings.appearanceDescription}
            </p>
          </div>
        </div>

        <div
          role="radiogroup"
          aria-label={t.settings.appearanceTitle}
          className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
        >
          <button
            type="button"
            role="radio"
            aria-checked={theme === "dark"}
            onClick={() => setTheme("dark")}
            className={`focus-ring rounded-xl p-3.5 border text-left transition-colors duration-150 cursor-pointer flex items-start gap-3 ${
              theme === "dark"
                ? "bg-[var(--bg-raised)] border-[var(--accent)] text-[var(--text-primary)]"
                : "bg-[var(--bg-canvas)]/50 border-[var(--border-control)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-raised)]/60"
            }`}
          >
            <Moon className="w-4 h-4 mt-0.5 shrink-0" strokeWidth={1.5} />
            <div className="min-w-0">
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {t.settings.themeDark}
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {t.settings.themeDarkDesc}
              </p>
            </div>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={theme === "light"}
            onClick={() => setTheme("light")}
            className={`focus-ring rounded-xl p-3.5 border text-left transition-colors duration-150 cursor-pointer flex items-start gap-3 ${
              theme === "light"
                ? "bg-[var(--bg-raised)] border-[var(--accent)] text-[var(--text-primary)]"
                : "bg-[var(--bg-canvas)]/50 border-[var(--border-control)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-raised)]/60"
            }`}
          >
            <Sun className="w-4 h-4 mt-0.5 shrink-0" strokeWidth={1.5} />
            <div className="min-w-0">
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {t.settings.themeLight}
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {t.settings.themeLightDesc}
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Account visibility (authenticated dashboard) */}
      {accountSettings ? (
        <>
          <section className="hevy-card rounded-xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[var(--bg-raised)] border border-[var(--border-control)] flex items-center justify-center text-[var(--accent-text)] shrink-0">
                  {accountSettings.isPublic ? (
                    <Globe className="w-4 h-4" strokeWidth={1.5} />
                  ) : (
                    <Lock className="w-4 h-4" strokeWidth={1.5} />
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-medium text-[var(--text-primary)]">
                    {t.settings.visibilityTitle}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    {t.settings.visibilityDescription}
                  </p>
                </div>
              </div>
              {savingVisibility && (
                <span className="text-xs font-mono text-[var(--text-muted)] shrink-0">
                  {t.settings.saving}
                </span>
              )}
            </div>

            <div
              role="radiogroup"
              aria-label={t.settings.visibilityTitle}
              className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
            >
              <button
                type="button"
                role="radio"
                aria-checked={!accountSettings.isPublic}
                disabled={savingVisibility}
                onClick={() => void handleSelectVisibility(false)}
                className={`focus-ring rounded-xl p-3.5 border text-left transition-colors duration-150 cursor-pointer flex items-start gap-3 disabled:opacity-60 ${
                  !accountSettings.isPublic
                    ? "bg-[var(--bg-raised)] border-[var(--accent)] text-[var(--text-primary)]"
                    : "bg-[var(--bg-canvas)]/50 border-[var(--border-control)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-raised)]/60"
                }`}
              >
                <Lock className="w-4 h-4 mt-0.5 shrink-0" strokeWidth={1.5} />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    {t.settings.visibilityPrivate}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    {t.settings.visibilityPrivateDesc}
                  </p>
                </div>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={accountSettings.isPublic}
                disabled={savingVisibility}
                onClick={() => void handleSelectVisibility(true)}
                className={`focus-ring rounded-xl p-3.5 border text-left transition-colors duration-150 cursor-pointer flex items-start gap-3 disabled:opacity-60 ${
                  accountSettings.isPublic
                    ? "bg-[var(--bg-raised)] border-[var(--accent)] text-[var(--text-primary)]"
                    : "bg-[var(--bg-canvas)]/50 border-[var(--border-control)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-raised)]/60"
                }`}
              >
                <Globe className="w-4 h-4 mt-0.5 shrink-0 text-[var(--accent)]" strokeWidth={1.5} />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    {t.settings.visibilityPublic}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    {t.settings.visibilityPublicDesc}
                  </p>
                </div>
              </button>
            </div>

            {visibilityError && (
              <p className="text-xs text-[var(--semantic-negative)]" role="alert">
                {visibilityError}
              </p>
            )}

            {accountSettings.isPublic && (
              <div className="rounded-xl p-3.5 bg-[var(--bg-canvas)]/70 border border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    {t.settings.publicLinkLabel}
                  </p>
                  <p className="text-xs font-mono text-[var(--text-primary)] truncate mt-0.5">
                    {profilePath}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleCopyLink()}
                    className="focus-ring inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] border border-[var(--border-control)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150 cursor-pointer"
                  >
                    {copied ? (
                      <Check
                        className="w-3.5 h-3.5 text-[var(--semantic-positive)]"
                        strokeWidth={1.5}
                      />
                    ) : (
                      <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                    )}
                    <span>{copied ? t.share.copied : t.settings.copyLink}</span>
                  </button>
                  <a
                    href={profilePath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-ring inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] border border-[var(--border-control)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150"
                  >
                    <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>{t.settings.openProfile}</span>
                  </a>
                </div>
              </div>
            )}
          </section>

          <section className="hevy-card rounded-xl p-5 space-y-3">
            <div>
              <h3 className="text-base font-medium text-[var(--text-primary)]">
                {t.settings.dangerZoneTitle}
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                {t.settings.dangerZoneDesc}
              </p>
            </div>
            <DeleteAccountButton />
          </section>
        </>
      ) : (
        isDemo && (
          <section className="hevy-card rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <h3 className="text-base font-medium text-[var(--text-primary)]">
                {t.settings.demoAccountTitle}
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                {t.settings.demoAccountDesc}
              </p>
            </div>
            <a
              href="/api/auth/login"
              className="focus-ring inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <span>{t.auth.connectFull}</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </a>
          </section>
        )
      )}
    </div>
  );
}
