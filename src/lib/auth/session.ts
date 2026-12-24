import { cookies } from "next/headers";
import { getServerEnv } from "@/lib/env";
import { signSessionValue, verifySessionValue } from "@/lib/crypto";

export const SESSION_COOKIE_NAME = "liftdex_session";
export const OAUTH_STATE_COOKIE_NAME = "liftdex_oauth_state";

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days
const STATE_MAX_AGE_SECONDS = 60 * 10; // 10 minutes

export async function setSessionCookie(userId: string): Promise<void> {
  const env = getServerEnv();
  const signed = signSessionValue(userId, env.SESSION_SECRET);
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, signed, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function getSessionUserId(): Promise<string | null> {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE_NAME)?.value;
  if (!raw) return null;
  const env = getServerEnv();
  return verifySessionValue(raw, env.SESSION_SECRET);
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE_NAME);
}

export async function setOAuthStateCookie(state: string): Promise<void> {
  const store = await cookies();
  store.set(OAUTH_STATE_COOKIE_NAME, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: STATE_MAX_AGE_SECONDS,
  });
}

export async function consumeOAuthStateCookie(): Promise<string | null> {
  const store = await cookies();
  const val = store.get(OAUTH_STATE_COOKIE_NAME)?.value ?? null;
  store.delete(OAUTH_STATE_COOKIE_NAME);
  return val;
}
