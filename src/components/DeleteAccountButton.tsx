"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function DeleteAccountButton() {
  const router = useRouter();
  const { t } = useI18n();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch("/api/account", { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `${t.deleteAccount.failed} (${res.status})`);
      }
      router.push("/?deleted=1");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.deleteAccount.failed);
      setDeleting(false);
    }
  }

  if (!confirming) {
    return (
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="focus-ring inline-flex items-center gap-2 h-9 px-3.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-500 dark:text-red-400 text-sm font-medium transition-colors duration-150 cursor-pointer"
        >
          <Trash2 className="w-4 h-4" strokeWidth={1.5} />
          <span>{t.deleteAccount.button}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-lg p-4 bg-red-500/10 border border-red-500/30 space-y-3">
      <p className="text-sm text-[var(--text-primary)]">{t.deleteAccount.warning}</p>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void handleDelete()}
          disabled={deleting}
          className="focus-ring inline-flex items-center gap-2 h-9 px-3.5 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-medium transition-colors duration-150 cursor-pointer"
        >
          <Trash2 className="w-4 h-4" strokeWidth={1.5} />
          <span>{deleting ? t.deleteAccount.deleting : t.deleteAccount.confirm}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setConfirming(false);
            setError(null);
          }}
          disabled={deleting}
          className="focus-ring inline-flex items-center h-9 px-3.5 rounded-lg bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] border border-[var(--border-control)] text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150 cursor-pointer"
        >
          {t.deleteAccount.cancel}
        </button>
      </div>
      {error && (
        <p className="text-xs text-red-500 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
