"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LogOut } from "lucide-react";
import type { EvaluationResult } from "@/lib/achievements/types";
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
  const [isPublic, setIsPublic] = useState(initialIsPublic);
  const [enablingPublic, setEnablingPublic] = useState(false);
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

  return (
    <>
      <LiftDexExplorer
        username={username}
        displayName={displayName}
        workoutCount={workoutCount}
        evaluation={evaluation}
        homeHref="/dashboard"
        headerActions={
          <div className="flex items-center gap-1.5 sm:gap-2">
            <ShareProfileControls
              username={username}
              initialIsPublic={initialIsPublic}
              isPublic={isPublic}
              onVisibilityChange={setIsPublic}
            />
            <SyncButton autoSync={!hasSyncedBefore} onSyncSuccess={handleSyncSuccess} />
            <a
              href="/api/auth/logout"
              className="focus-ring inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-lg bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] border border-[var(--border-control)] text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-150"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.5} />
              <span className="hidden md:inline">Log out</span>
            </a>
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
