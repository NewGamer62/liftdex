"use client";

import { Languages } from "lucide-react";
import { LOCALE_OPTIONS, useI18n, type Locale } from "@/lib/i18n";

export function LanguageSelector() {
  const { locale, setLocale, t } = useI18n();

  return (
    <div className="relative inline-flex items-center">
      <Languages
        className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 pointer-events-none"
        strokeWidth={1.5}
      />
      <select
        value={locale}
        onChange={(e) => setLocale(e.target.value as Locale)}
        aria-label={t.common.languageAria}
        className="focus-ring h-9 pl-8 pr-2.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-control)] text-xs font-medium text-[var(--text-primary)] cursor-pointer"
      >
        {LOCALE_OPTIONS.map((opt) => (
          <option key={opt.code} value={opt.code}>
            {opt.shortLabel} - {opt.nativeName}
          </option>
        ))}
      </select>
    </div>
  );
}
