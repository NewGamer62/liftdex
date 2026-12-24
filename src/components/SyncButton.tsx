"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

export function SyncButton({ autoSync = false }: { autoSync?: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const didAutoSync = useRef(false);

  const handleSync = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/sync", { method: "POST" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Sync failed (${res.status})`);
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sync failed");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (autoSync && !didAutoSync.current) {
      didAutoSync.current = true;
      void handleSync();
    }
  }, [autoSync, handleSync]);

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={handleSync}
        disabled={loading}
        className="focus-ring inline-flex items-center gap-2 h-9 px-3 sm:px-3.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-60 text-white text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap"
      >
        <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} strokeWidth={1.5} />
        <span className="hidden sm:inline">{loading ? "Syncing" : "Sync Hevy"}</span>
      </button>
      {error && (
        <span className="text-xs text-[var(--semantic-negative)]" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
