"use client";

import { useState } from "react";
import { Check, ExternalLink, Globe, Lock, Share2 } from "lucide-react";

interface ShareProfileControlsProps {
  username: string;
  initialIsPublic: boolean;
}

export function ShareProfileControls({
  username,
  initialIsPublic,
}: ShareProfileControlsProps) {
  const [isPublic, setIsPublic] = useState(initialIsPublic);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  const profilePath = `/u/${encodeURIComponent(username)}`;

  async function toggleVisibility() {
    const next = !isPublic;
    setSaving(true);
    setIsPublic(next);
    try {
      const res = await fetch("/api/profile/visibility", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublic: next }),
      });
      if (!res.ok) {
        setIsPublic(!next);
      }
    } catch {
      setIsPublic(!next);
    } finally {
      setSaving(false);
    }
  }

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
      <button
        type="button"
        onClick={toggleVisibility}
        disabled={saving}
        title={isPublic ? "Public profile enabled (click to make private)" : "Private profile (click to make public)"}
        className="focus-ring inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-lg bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] border border-[var(--border-control)] text-xs sm:text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150 cursor-pointer"
      >
        {isPublic ? (
          <Globe className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.5} />
        ) : (
          <Lock className="w-4 h-4 text-[var(--text-muted)]" strokeWidth={1.5} />
        )}
        <span className="hidden md:inline">{isPublic ? "Public" : "Private"}</span>
      </button>

      {isPublic && (
        <>
          <button
            type="button"
            onClick={handleCopy}
            className="focus-ring inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-lg bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] border border-[var(--border-control)] text-xs sm:text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150 cursor-pointer"
          >
            {copied ? (
              <Check className="w-4 h-4 text-[var(--semantic-positive)]" strokeWidth={1.5} />
            ) : (
              <Share2 className="w-4 h-4" strokeWidth={1.5} />
            )}
            <span className="hidden sm:inline">{copied ? "Copied" : "Share"}</span>
          </button>

          <a
            href={profilePath}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open public profile"
            title="Open public profile"
            className="focus-ring hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] border border-[var(--border-control)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150"
          >
            <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
          </a>
        </>
      )}
    </div>
  );
}
