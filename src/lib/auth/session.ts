import { cookies } from "next/headers";
import { getServerEnv } from "@/lib/env";
import { signSessionValue, verifySessionValue } from "@/lib/crypto";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE_NAME = "liftdex_session";
export const OAUTH_STATE_COOKIE_NAME = "liftdex_oauth_state";

export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days
const STATE_MAX_AGE_SECONDS = 60 * 10; // 10 minutes

export interface ParsedSessionPayload {
  userId: string;
  sessionVersion: number;
  exp: number;
}

export function buildSignedSessionToken(
  userId: string,
  sessionVersion: number,
  secret: string,
  nowSeconds = Math.floor(Date.now() / 1000)
): string {
  const exp = nowSeconds + SESSION_MAX_AGE_SECONDS;
  return signSessionValue(`${userId}:${sessionVersion}:${exp}`, secret);
}

export function parseSignedSessionToken(
  raw: string,
  secret: string,
  nowSeconds = Math.floor(Date.now() / 1000)
): ParsedSessionPayload | null {
  const verified = verifySessionValue(raw, secret);
  if (!verified) return null;

  const parts = verified.split(":");
  if (parts.length !== 3) return null;

  const [userId, versionStr, expStr] = parts;
  if (!userId) return null;

  const sessionVersion = Number(versionStr);
  const exp = Number(expStr);
  if (!Number.isInteger(sessionVersion) || sessionVersion < 1) return null;
  if (!Number.isInteger(exp) || exp <= nowSeconds) return null;

  return { userId, sessionVersion, exp };
}

export async function setSessionCookie(userId: string, sessionVersion = 1): Promise<void> {
  const env = getServerEnv();
  const signed = buildSignedSessionToken(userId, sessionVersion, env.SESSION_SECRET);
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
  const payload = parseSignedSessionToken(raw, env.SESSION_SECRET);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, sessionVersion: true },
  });
  if (!user || user.sessionVersion !== payload.sessionVersion) {
    return null;
  }

  return user.id;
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
