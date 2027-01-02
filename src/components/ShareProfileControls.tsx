"use client";

import { useState } from "react";
import { Check, ExternalLink, Share2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { TrophyCardExportButton } from "./TrophyCardExportButton";

interface ShareProfileControlsProps {
  username: string;
  isPublic: boolean;
}

export function ShareProfileControls({ username, isPublic }: ShareProfileControlsProps) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  const profilePath = `/u/${encodeURIComponent(username)}`;

  async function handleCopy() {
    const url = `${window.location.origin}${profilePath}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  }

  return (
    <div className="flex items-center gap-1.5">
      <TrophyCardExportButton username={username} isPublic={isPublic} />

      {isPublic && (
        <>
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="focus-ring inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-lg bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] border border-[var(--border-control)] text-xs sm:text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150 cursor-pointer"
          >
            {copied ? (
              <Check className="w-4 h-4 text-[var(--semantic-positive)]" strokeWidth={1.5} />
            ) : (
              <Share2 className="w-4 h-4" strokeWidth={1.5} />
            )}
            <span className="hidden sm:inline">{copied ? t.share.copied : t.share.share}</span>
          </button>

          <a
            href={profilePath}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.share.openPublicProfile}
            title={t.share.openPublicProfile}
            className="focus-ring hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] border border-[var(--border-control)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150"
          >
            <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
          </a>
        </>
      )}
    </div>
  );
}
