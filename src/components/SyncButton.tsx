"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { useI18n } from "@/lib/i18n";

interface SyncButtonProps {
  autoSync?: boolean;
  onSyncSuccess?: (wasAutoSync: boolean) => void;
}

export function SyncButton({ autoSync = false, onSyncSuccess }: SyncButtonProps) {
  const router = useRouter();
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const didAutoSync = useRef(false);

  const handleSync = useCallback(
    async (wasAutoSync = false) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/sync", { method: "POST" });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || `${t.auth.syncFailed} (${res.status})`);
        }
        onSyncSuccess?.(wasAutoSync);
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : t.auth.syncFailed);
      } finally {
        setLoading(false);
      }
    },
    [onSyncSuccess, router, t.auth.syncFailed]
  );

  useEffect(() => {
    if (autoSync && !didAutoSync.current) {
      didAutoSync.current = true;
      void handleSync(true);
    }
  }, [autoSync, handleSync]);

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => void handleSync(false)}
        disabled={loading}
        className="focus-ring inline-flex items-center gap-2 h-9 px-3 sm:px-3.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-60 text-white text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap"
      >
        <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} strokeWidth={1.5} />
        <span className="hidden sm:inline">
          {loading ? t.auth.syncing : t.auth.syncHevy}
        </span>
      </button>
      {error && (
        <span className="text-xs text-[var(--semantic-negative)]" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
