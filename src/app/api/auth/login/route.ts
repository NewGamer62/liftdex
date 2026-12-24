import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { buildHevyAuthorizeUrl } from "@/lib/hevy/client";
import { setOAuthStateCookie } from "@/lib/auth/session";

export async function GET() {
  const state = crypto.randomBytes(24).toString("base64url");
  await setOAuthStateCookie(state);
  const authorizeUrl = buildHevyAuthorizeUrl(state);
  return NextResponse.redirect(authorizeUrl);
}
