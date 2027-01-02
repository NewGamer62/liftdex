export type Locale = "en" | "fr" | "es" | "de";

export const SUPPORTED_LOCALES: readonly Locale[] = ["en", "fr", "es", "de"] as const;

export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_STORAGE_KEY = "liftdex-locale";

export const BCP47_BY_LOCALE: Record<Locale, string> = {
  en: "en-US",
  fr: "fr-FR",
  es: "es-ES",
  de: "de-DE",
};

export const LOCALE_OPTIONS: ReadonlyArray<{
  code: Locale;
  nativeName: string;
  shortLabel: string;
}> = [
  { code: "en", nativeName: "English", shortLabel: "EN" },
  { code: "fr", nativeName: "Français", shortLabel: "FR" },
  { code: "es", nativeName: "Español", shortLabel: "ES" },
  { code: "de", nativeName: "Deutsch", shortLabel: "DE" },
];

export function isSupportedLocale(value: unknown): value is Locale {
  return typeof value === "string" && (SUPPORTED_LOCALES as readonly string[]).includes(value);
}
