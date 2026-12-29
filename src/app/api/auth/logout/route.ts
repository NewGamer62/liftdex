import { NextResponse } from "next/server";
import { clearSessionCookie, getSessionUserId } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export async function POST() {
  const userId = await getSessionUserId();
  if (userId) {
    await prisma.user.updateMany({
      where: { id: userId },
      data: { sessionVersion: { increment: 1 } },
    });
  }
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
