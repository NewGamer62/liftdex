import { NextResponse } from "next/server";
import { clearSessionCookie, getSessionUserId } from "@/lib/auth/session";
import { SyncConflictError, syncUserFromHevy } from "@/lib/hevy/sync";
import { HevyApiError } from "@/lib/hevy/client";

export async function POST() {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await syncUserFromHevy(userId);
    return NextResponse.json({ ok: true, result });
  } catch (err) {
    if (err instanceof SyncConflictError) {
      if (err.status === 401) {
        await clearSessionCookie();
      }
      const headers = new Headers();
      if (err.retryAfterSeconds) {
        headers.set("Retry-After", String(err.retryAfterSeconds));
      }
      return NextResponse.json({ error: err.message }, { status: err.status, headers });
    }
    if (err instanceof HevyApiError) {
      console.error("[Sync Hevy API error]", err.status, err.message);
      if (err.status === 429) {
        return NextResponse.json(
          { error: "Hevy API rate limit reached. Please try again shortly." },
          { status: 429 }
        );
      }
      if (err.status === 401 || err.status === 403) {
        return NextResponse.json(
          { error: "Hevy authorization expired. Please reconnect your account." },
          { status: 401 }
        );
      }
      return NextResponse.json(
        { error: "Hevy API is temporarily unavailable." },
        { status: 502 }
      );
    }
    console.error("[Sync API error]", err);
    return NextResponse.json({ error: "Failed to sync workouts" }, { status: 500 });
  }
}
