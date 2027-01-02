"use client";

import { ArrowRight } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function ConnectHevyButton() {
  const { t } = useI18n();

  return (
    <a
      href="/api/auth/login"
      className="focus-ring inline-flex items-center gap-1.5 h-11 sm:h-9 px-3 sm:px-3.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium transition-colors duration-150 whitespace-nowrap"
    >
      <span className="sm:hidden">{t.auth.connectShort}</span>
      <span className="hidden sm:inline">{t.auth.connectFull}</span>
      <ArrowRight className="hidden sm:inline-block w-4 h-4" strokeWidth={1.5} />
    </a>
  );
}
