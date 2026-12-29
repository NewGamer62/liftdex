"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, Download, X } from "lucide-react";
import type { CardFormat } from "@/lib/profile/card-format";

interface TrophyCardExportButtonProps {
  username: string;
  isPublic?: boolean;
}

const FORMAT_OPTIONS: Array<{ id: CardFormat; label: string; size: string; aspectClass: string }> = [
  { id: "story", label: "Story (9:16)", size: "1080 × 1920", aspectClass: "aspect-[9/16] max-h-[380px]" },
  { id: "square", label: "Square (1:1)", size: "1080 × 1080", aspectClass: "aspect-square max-h-[360px]" },
  { id: "og", label: "Landscape (OG)", size: "1200 × 630", aspectClass: "aspect-[1200/630] w-full" },
];

export function TrophyCardExportButton({
  username,
  isPublic = false,
}: TrophyCardExportButtonProps) {
  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState<CardFormat>("story");
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [copied, setCopied] = useState(false);

  const encodedUser = encodeURIComponent(username);
  const previewUrl = `/api/og/${encodedUser}?format=${format}`;
  const downloadUrl = `/api/og/${encodedUser}?format=${format}&download=1`;
  const selectedMeta = FORMAT_OPTIONS.find((f) => f.id === format) ?? FORMAT_OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function handleSelectFormat(next: CardFormat) {
    if (next === format) return;
    setImgLoaded(false);
    setImgError(false);
    setFormat(next);
  }

  async function handleCopyImageUrl() {
    try {
      const fullUrl = `${window.location.origin}${previewUrl}`;
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setImgLoaded(false);
          setImgError(false);
          setOpen(true);
        }}
        title="Export Trophy Card PNG"
        className="focus-ring inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-lg bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] border border-[var(--border-control)] text-xs sm:text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150 cursor-pointer whitespace-nowrap"
      >
        <Download className="w-4 h-4" strokeWidth={1.5} />
        <span className="hidden sm:inline">Export card</span>
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="trophy-card-modal-title"
          >
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-xl rounded-2xl bg-[var(--bg-card)] border border-[var(--border-control)] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-3">
              <div>
                <h2
                  id="trophy-card-modal-title"
                  className="text-base font-medium text-[var(--text-primary)]"
                >
                  Export Trophy Card
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Download a shareable PNG for Stories, posts, or Discord
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close export modal"
                className="focus-ring inline-flex items-center justify-center w-8 h-8 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-raised)] transition-colors duration-150 cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto">
              {/* Format selector tabs */}
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[var(--bg-raised)] border border-[var(--border-hairline)]">
                {FORMAT_OPTIONS.map((opt) => {
                  const active = opt.id === format;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectFormat(opt.id)}
                      className={`focus-ring rounded-lg px-2 py-2 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                        active
                          ? "bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-control)]"
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent"
                      }`}
                    >
                      <span className="block">{opt.label}</span>
                      <span className="block text-[11px] font-mono text-[var(--text-muted)] mt-0.5">
                        {opt.size}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Preview frame */}
              <div className="rounded-xl bg-[#0B0D11] border border-[var(--border-hairline)] p-4 flex items-center justify-center min-h-[240px]">
                <div className={`relative ${selectedMeta.aspectClass} flex items-center justify-center`}>
                  {!imgLoaded && !imgError && (
                    <div className="absolute inset-0 rounded-lg bg-[#171A21] animate-pulse flex items-center justify-center text-xs font-mono text-[#6B7280]">
                      Rendering PNG...
                    </div>
                  )}
                  {imgError ? (
                    <div className="rounded-lg bg-[#171A21] border border-[var(--border-hairline)] p-6 text-center text-xs text-[var(--text-secondary)]">
                      Preview failed to load. You can still try downloading directly below.
                    </div>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={previewUrl}
                      src={previewUrl}
                      alt={`${username} ${selectedMeta.label} Trophy Card`}
                      onLoad={() => setImgLoaded(true)}
                      onError={() => setImgError(true)}
                      className={`h-full w-full object-contain rounded-lg border border-white/10 transition-opacity duration-150 ${
                        imgLoaded ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  )}
                </div>
              </div>

              {!isPublic && (
                <p className="text-xs text-[var(--text-muted)]">
                  Your profile is private. Downloading works for your signed-in session; switch your
                  profile to Public to share a direct image link.
                </p>
              )}
            </div>

            <div className="px-5 py-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-end gap-2.5">
              {isPublic && (
                <button
                  type="button"
                  onClick={handleCopyImageUrl}
                  className="focus-ring inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[var(--bg-raised)] hover:bg-[var(--bg-card)] border border-[var(--border-control)] text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150 cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-[var(--semantic-positive)]" strokeWidth={1.5} />
                  ) : (
                    <Copy className="w-4 h-4" strokeWidth={1.5} />
                  )}
                  <span>{copied ? "Copied URL" : "Copy image URL"}</span>
                </button>
              )}
              <a
                href={downloadUrl}
                download
                className="focus-ring inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium transition-colors duration-150"
              >
                <Download className="w-4 h-4" strokeWidth={1.5} />
                <span>Download PNG</span>
              </a>
            </div>
          </div>
        </div>,
          document.body
        )}
    </>
  );
}
