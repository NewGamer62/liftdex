"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import type { EvaluationResult } from "@/lib/achievements/types";
import { useI18n } from "@/lib/i18n";
import { LiftDexExplorer } from "./LiftDexExplorer";
import { ShareProfileControls } from "./ShareProfileControls";
import { SyncButton } from "./SyncButton";
import { TrophyRevealModal } from "./TrophyRevealModal";

interface DashboardWorkspaceProps {
  username: string;
  displayName: string;
  workoutCount: number;
  initialIsPublic: boolean;
  hasSyncedBefore: boolean;
  evaluation: EvaluationResult;
}

export function DashboardWorkspace({
  username,
  displayName,
  workoutCount,
  initialIsPublic,
  hasSyncedBefore,
  evaluation,
}: DashboardWorkspaceProps) {
  const router = useRouter();
  const { t } = useI18n();
  const [isPublic, setIsPublic] = useState(initialIsPublic);
  const [enablingPublic, setEnablingPublic] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [revealOpen, setRevealOpen] = useState(false);

  const pendingAutoRevealRef = useRef(false);
  const prevStatsRef = useRef({ unlockedCount: evaluation.unlockedCount, xp: evaluation.xp });

  const handleSyncSuccess = useCallback((wasAutoSync: boolean) => {
    if (wasAutoSync) {
      pendingAutoRevealRef.current = true;
    }
  }, []);

  useEffect(() => {
    const prev = prevStatsRef.current;
    const gainedProgress =
      evaluation.unlockedCount > prev.unlockedCount || evaluation.xp > prev.xp;

    if (pendingAutoRevealRef.current && (workoutCount > 0 || gainedProgress)) {
      pendingAutoRevealRef.current = false;
      setRevealOpen(true);
    } else if (gainedProgress) {
      setRevealOpen(true);
    }

    prevStatsRef.current = { unlockedCount: evaluation.unlockedCount, xp: evaluation.xp };
  }, [evaluation.unlockedCount, evaluation.xp, workoutCount]);

  const handleEnablePublic = useCallback(async () => {
    setEnablingPublic(true);
    setIsPublic(true);
    try {
      const res = await fetch("/api/profile/visibility", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublic: true }),
      });
      if (!res.ok) {
        setIsPublic(false);
      }
    } catch {
      setIsPublic(false);
    } finally {
      setEnablingPublic(false);
    }
  }, []);

  const handleLogout = useCallback(async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/");
      router.refresh();
    }
  }, [router]);

  return (
    <>
      <LiftDexExplorer
        username={username}
        displayName={displayName}
        workoutCount={workoutCount}
        evaluation={evaluation}
        homeHref="/dashboard"
        accountSettings={{
          isPublic,
          onVisibilityChange: setIsPublic,
        }}
        headerActions={
          <div className="flex items-center gap-1.5 sm:gap-2">
            <ShareProfileControls username={username} isPublic={isPublic} />
            <SyncButton autoSync={!hasSyncedBefore} onSyncSuccess={handleSyncSuccess} />
            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={loggingOut}
              aria-label={t.auth.logOut}
              className="focus-ring inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-lg bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] disabled:opacity-60 border border-[var(--border-control)] text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150 cursor-pointer"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.5} />
              <span className="hidden md:inline">{t.auth.logOut}</span>
            </button>
          </div>
        }
      />

      <TrophyRevealModal
        open={revealOpen}
        onClose={() => setRevealOpen(false)}
        username={username}
        displayName={displayName}
        workoutCount={workoutCount}
        evaluation={evaluation}
        isPublic={isPublic}
        onEnablePublic={handleEnablePublic}
        enablingPublic={enablingPublic}
      />
    </>
  );
}
