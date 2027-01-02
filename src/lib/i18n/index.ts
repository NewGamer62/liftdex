"use client";

import { useSyncExternalStore } from "react";
import type { BranchId, EvaluatedAchievement } from "@/lib/achievements/types";
import {
  ACHIEVEMENT_TRANSLATIONS,
  BRANCH_TRANSLATIONS,
  COMPARISON_LABEL_TRANSLATIONS,
  RPG_CLASS_TRANSLATIONS,
  UNIT_TRANSLATIONS,
  type BranchTranslation,
} from "./catalog";
import { METHODOLOGY_TRANSLATIONS, PRIVACY_TRANSLATIONS } from "./pages";
import {
  BCP47_BY_LOCALE,
  DEFAULT_LOCALE,
  LOCALE_OPTIONS,
  LOCALE_STORAGE_KEY,
  SUPPORTED_LOCALES,
  isSupportedLocale,
  type Locale,
} from "./types";
import { UI_TRANSLATIONS, type UiDictionary } from "./ui";

export {
  BCP47_BY_LOCALE,
  DEFAULT_LOCALE,
  LOCALE_OPTIONS,
  LOCALE_STORAGE_KEY,
  SUPPORTED_LOCALES,
  isSupportedLocale,
  type Locale,
  type UiDictionary,
};

function subscribeLocale(callback: () => void): () => void {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-locale"],
  });
  return () => observer.disconnect();
}

function getClientLocale(): Locale {
  const attr = document.documentElement.dataset.locale;
  if (isSupportedLocale(attr)) return attr;
  return DEFAULT_LOCALE;
}

function getServerLocale(): Locale {
  return DEFAULT_LOCALE;
}

export function setLocale(next: Locale): void {
  document.documentElement.dataset.locale = next;
  document.documentElement.lang = next;
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, next);
  } catch {
    // Ignore storage failures in restricted contexts.
  }
}

export function formatLocalizedNumber(value: number, locale: Locale): string {
  const bcp47 = BCP47_BY_LOCALE[locale];
  if (Number.isInteger(value)) return value.toLocaleString(bcp47);
  return value.toLocaleString(bcp47, { maximumFractionDigits: 2 });
}

export function formatLocalizedUnit(value: number, unit: string, locale: Locale): string {
  const pair = UNIT_TRANSLATIONS[locale][unit];
  if (!pair) return unit;
  return value === 1 ? pair[0] : pair[1];
}

export function formatLocalizedMetricWithUnit(
  value: number,
  unit: string,
  locale: Locale
): string {
  return `${formatLocalizedNumber(value, locale)} ${formatLocalizedUnit(value, unit, locale)}`;
}

export function formatLocalizedShortDate(iso: string | null, locale: Locale): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(BCP47_BY_LOCALE[locale], {
    month: "short",
    day: "numeric",
  }).format(d);
}

export function formatLocalizedLongDate(iso: string | null, locale: Locale): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat(BCP47_BY_LOCALE[locale], {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(d);
}

export function getBranchTranslation(branch: BranchId, locale: Locale): BranchTranslation {
  return BRANCH_TRANSLATIONS[locale][branch];
}

export function getRpgClassLabel(rpgClass: string, locale: Locale): string {
  return RPG_CLASS_TRANSLATIONS[locale][rpgClass] ?? rpgClass;
}

export function getComparisonLabel(label: string, locale: Locale): string {
  return COMPARISON_LABEL_TRANSLATIONS[locale][label] ?? label;
}

export function getAchievementCopy(
  ach: Pick<EvaluatedAchievement, "id" | "title" | "description" | "secretHint">,
  locale: Locale
): { title: string; description: string; secretHint?: string } {
  const entry = ACHIEVEMENT_TRANSLATIONS[locale][ach.id];
  if (!entry) {
    return {
      title: ach.title,
      description: ach.description,
      secretHint: ach.secretHint,
    };
  }
  return {
    title: entry.title,
    description: entry.description,
    secretHint: entry.secretHint ?? ach.secretHint,
  };
}

export function useI18n() {
  const locale = useSyncExternalStore(subscribeLocale, getClientLocale, getServerLocale);
  return {
    locale,
    setLocale,
    t: UI_TRANSLATIONS[locale],
    methodology: METHODOLOGY_TRANSLATIONS[locale],
    privacy: PRIVACY_TRANSLATIONS[locale],
  };
}
