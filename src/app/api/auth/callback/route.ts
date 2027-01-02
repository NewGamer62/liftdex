import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getServerEnv } from "@/lib/env";
import { encryptToken } from "@/lib/crypto";
import { prisma } from "@/lib/prisma";
import { exchangeHevyCode, fetchHevyUserInfo } from "@/lib/hevy/client";
import { consumeOAuthStateCookie, setSessionCookie } from "@/lib/auth/session";

function constantTimeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function GET(request: NextRequest) {
  const env = getServerEnv();
  const { searchParams } = request.nextUrl;
  const error = searchParams.get("error");
  const code = searchParams.get("code");
  const state = searchParams.get("state");

  if (error) {
    return NextResponse.redirect(new URL(`/?auth_error=${encodeURIComponent(error)}`, env.NEXT_PUBLIC_APP_URL));
  }

  const expectedState = await consumeOAuthStateCookie();
  if (!code || !state || !expectedState || !constantTimeEquals(state, expectedState)) {
    return NextResponse.redirect(new URL("/?auth_error=invalid_state", env.NEXT_PUBLIC_APP_URL));
  }

  try {
    const tokenData = await exchangeHevyCode(code);
    const userInfo = await fetchHevyUserInfo(tokenData.access_token);

    const tokenExpiresAt = new Date(Date.now() + tokenData.expires_in * 1000);
    const encryptedAccessToken = encryptToken(tokenData.access_token, env.ENCRYPTION_KEY);
    const encryptedRefreshToken = encryptToken(tokenData.refresh_token, env.ENCRYPTION_KEY);

    const user = await prisma.$transaction(async (tx) => {
      // Release stale handle if another Hevy account previously owned this username
      const conflicting = await tx.user.findFirst({
        where: {
          username: { equals: userInfo.username, mode: "insensitive" },
          hevyUserId: { not: userInfo.id },
        },
        select: { id: true, username: true },
      });
      if (conflicting) {
        await tx.user.update({
          where: { id: conflicting.id },
          data: { username: `${conflicting.username}_old_${conflicting.id.slice(-6)}` },
        });
      }

      return tx.user.upsert({
        where: { hevyUserId: userInfo.id },
        update: {
          username: userInfo.username,
          name: userInfo.name ?? null,
          profilePic: tokenData.profile_pic ?? undefined,
          weightUnit: userInfo.weight_unit,
          distanceUnit: userInfo.distance_unit,
          isPro: userInfo.is_pro,
          encryptedAccessToken,
          encryptedRefreshToken,
          tokenExpiresAt,
        },
        create: {
          hevyUserId: userInfo.id,
          username: userInfo.username,
          name: userInfo.name ?? null,
          profilePic: tokenData.profile_pic ?? null,
          weightUnit: userInfo.weight_unit,
          distanceUnit: userInfo.distance_unit,
          isPro: userInfo.is_pro,
          encryptedAccessToken,
          encryptedRefreshToken,
          tokenExpiresAt,
        },
      });
    });

    await setSessionCookie(user.id, user.sessionVersion);
    return NextResponse.redirect(new URL("/dashboard?sync=auto", env.NEXT_PUBLIC_APP_URL));
  } catch (err) {
    console.error("[OAuth callback error]", err);
    return NextResponse.redirect(new URL("/?auth_error=callback_failed", env.NEXT_PUBLIC_APP_URL));
  }
}
