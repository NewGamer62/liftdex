import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { clearSessionCookie, getSessionUserId } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

const visibilitySchema = z.object({
  isPublic: z.boolean(),
});

export async function PATCH(request: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: z.infer<typeof visibilitySchema>;
  try {
    body = visibilitySchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  try {
    const updated = await prisma.user.update({
      where: { id: userId },
      data: { isPublic: body.isPublic },
      select: { isPublic: true, username: true },
    });

    return NextResponse.json({
      ok: true,
      isPublic: updated.isPublic,
      username: updated.username,
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
      await clearSessionCookie();
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    throw err;
  }
}
