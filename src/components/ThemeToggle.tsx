"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export type Theme = "dark" | "light";

const STORAGE_KEY = "liftdex-theme";

function subscribeTheme(callback: () => void): () => void {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

function getClientTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function getServerTheme(): Theme {
  return "dark";
}

export function applyTheme(next: Theme): void {
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Ignore storage failures in restricted contexts.
  }
}

export function useTheme(): [Theme, (next: Theme) => void] {
  const theme = useSyncExternalStore(subscribeTheme, getClientTheme, getServerTheme);
  return [theme, applyTheme];
}

export function ThemeToggle() {
  const [theme, setTheme] = useTheme();
  const { t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t.theme.groupAria}
      className="inline-flex items-center h-9 p-0.5 rounded-lg bg-[var(--bg-raised)] border border-[var(--border-control)] shrink-0"
    >
      <button
        type="button"
        onClick={() => setTheme("dark")}
        aria-pressed={theme === "dark"}
        aria-label={t.theme.switchDark}
        className={`focus-ring inline-flex items-center justify-center w-8 h-8 rounded-[6px] transition-colors duration-150 cursor-pointer ${
          theme === "dark"
            ? "bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-control)]"
            : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent"
        }`}
      >
        <Moon className="w-4 h-4" strokeWidth={1.5} />
      </button>
      <button
        type="button"
        onClick={() => setTheme("light")}
        aria-pressed={theme === "light"}
        aria-label={t.theme.switchLight}
        className={`focus-ring inline-flex items-center justify-center w-8 h-8 rounded-[6px] transition-colors duration-150 cursor-pointer ${
          theme === "light"
            ? "bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-control)]"
            : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent"
        }`}
      >
        <Sun className="w-4 h-4" strokeWidth={1.5} />
      </button>
    </div>
  );
}
