import { NextRequest, NextResponse } from "next/server";
import { getServerEnv } from "@/lib/env";
import { encryptToken } from "@/lib/crypto";
import { prisma } from "@/lib/prisma";
import { exchangeHevyCode, fetchHevyUserInfo } from "@/lib/hevy/client";
import { consumeOAuthStateCookie, setSessionCookie } from "@/lib/auth/session";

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
  if (!code || !state || !expectedState || state !== expectedState) {
    return NextResponse.redirect(new URL("/?auth_error=invalid_state", env.NEXT_PUBLIC_APP_URL));
  }

  try {
    const tokenData = await exchangeHevyCode(code);
    const userInfo = await fetchHevyUserInfo(tokenData.access_token);

    const tokenExpiresAt = new Date(Date.now() + tokenData.expires_in * 1000);
    const encryptedAccessToken = encryptToken(tokenData.access_token, env.ENCRYPTION_KEY);
    const encryptedRefreshToken = encryptToken(tokenData.refresh_token, env.ENCRYPTION_KEY);

    const user = await prisma.user.upsert({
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

    await setSessionCookie(user.id, user.sessionVersion);
    return NextResponse.redirect(new URL("/dashboard?sync=auto", env.NEXT_PUBLIC_APP_URL));
  } catch (err) {
    console.error("[OAuth callback error]", err);
    return NextResponse.redirect(new URL("/?auth_error=callback_failed", env.NEXT_PUBLIC_APP_URL));
  }
}
