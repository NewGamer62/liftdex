import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getDemoEvaluation } from "@/lib/achievements/demo";
import { hasActiveUserSession } from "@/lib/auth/active-session";
import { ConnectHevyButton } from "@/components/ConnectHevyButton";
import { LiftDexExplorer } from "@/components/LiftDexExplorer";
import { TrophyCardExportButton } from "@/components/TrophyCardExportButton";

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  invalid_state: "Hevy sign-in session expired or was invalid. Please try connecting again.",
  callback_failed: "Could not complete Hevy sign-in right now. Please try again in a moment.",
  access_denied: "Hevy sign-in was cancelled. No data was accessed.",
};

async function SessionRedirectGuard() {
  if (await hasActiveUserSession()) {
    redirect("/dashboard");
  }
  return null;
}

async function StatusNotice({
  searchParams,
}: {
  searchParams: Promise<{ auth_error?: string; deleted?: string }>;
}) {
  const params = await searchParams;
  if (params.deleted === "1") {
    return (
      <div
        role="status"
        className="w-full px-4 py-2.5 text-center text-xs sm:text-sm bg-emerald-500/10 border-b border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
      >
        Your LiftDex account and synced data have been permanently deleted.
      </div>
    );
  }
  if (params.auth_error) {
    const message =
      AUTH_ERROR_MESSAGES[params.auth_error] ??
      "Hevy sign-in did not complete. Please try again.";
    return (
      <div
        role="alert"
        className="w-full px-4 py-2.5 text-center text-xs sm:text-sm bg-red-500/10 border-b border-red-500/30 text-red-600 dark:text-red-400"
      >
        {message}
      </div>
    );
  }
  return null;
}

export default function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ auth_error?: string; deleted?: string }>;
}) {
  const demo = getDemoEvaluation();

  return (
    <>
      <Suspense fallback={null}>
        <SessionRedirectGuard />
        <StatusNotice searchParams={searchParams} />
      </Suspense>
      <LiftDexExplorer
        username={demo.username}
        displayName={demo.displayName}
        workoutCount={demo.workoutCount}
        evaluation={demo.evaluation}
        isDemo
        headerActions={
          <div className="flex items-center gap-1.5 sm:gap-2">
            <TrophyCardExportButton username={demo.username} isPublic />
            <ConnectHevyButton />
          </div>
        }
      />
    </>
  );
}
