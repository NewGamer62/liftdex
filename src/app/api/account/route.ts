import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { clearSessionCookie, getSessionUserId } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { refreshAchievementStats } from "@/lib/hevy/sync";

export async function DELETE() {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await prisma.user.delete({ where: { id: userId } });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
      // User already deleted; proceed to clear session cookie cleanly.
    } else {
      console.error("[Delete account error]", err);
      return NextResponse.json({ error: "Failed to delete account" }, { status: 500 });
    }
  }

  await refreshAchievementStats();
  await clearSessionCookie();

  return NextResponse.json({ ok: true });
}
