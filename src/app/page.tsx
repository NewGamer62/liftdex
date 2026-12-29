import { ArrowRight } from "lucide-react";
import { getDemoEvaluation } from "@/lib/achievements/demo";
import { LiftDexExplorer } from "@/components/LiftDexExplorer";
import { TrophyCardExportButton } from "@/components/TrophyCardExportButton";

export default function HomePage() {
  const demo = getDemoEvaluation();

  return (
    <LiftDexExplorer
      username={demo.username}
      displayName={demo.displayName}
      workoutCount={demo.workoutCount}
      evaluation={demo.evaluation}
      isDemo
      headerActions={
        <div className="flex items-center gap-1.5 sm:gap-2">
          <TrophyCardExportButton username={demo.username} isPublic />
          <a
            href="/api/auth/login"
            className="focus-ring inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium transition-colors duration-150 whitespace-nowrap"
          >
            <span className="sm:hidden">Connect</span>
            <span className="hidden sm:inline">Connect with Hevy</span>
            <ArrowRight className="hidden sm:inline-block w-4 h-4" strokeWidth={1.5} />
          </a>
        </div>
      }
    />
  );
}
