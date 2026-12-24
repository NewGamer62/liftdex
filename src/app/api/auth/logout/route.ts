import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth/session";
import { getServerEnv } from "@/lib/env";

export async function POST() {
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}

export async function GET() {
  await clearSessionCookie();
  const env = getServerEnv();
  return NextResponse.redirect(new URL("/", env.NEXT_PUBLIC_APP_URL));
}
