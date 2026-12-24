import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth/session";
import { syncUserFromHevy } from "@/lib/hevy/sync";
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
    if (err instanceof HevyApiError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[Sync API error]", err);
    return NextResponse.json({ error: "Failed to sync workouts" }, { status: 500 });
  }
}
