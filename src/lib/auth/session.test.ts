import { describe, expect, it, vi } from "vitest";
import { signSessionValue } from "@/lib/crypto";

const mocks = vi.hoisted(() => ({
  getSessionUserId: vi.fn<() => Promise<string | null>>(),
  clearSessionCookie: vi.fn<() => Promise<void>>(),
  userUpdateMany: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      updateMany: mocks.userUpdateMany,
    },
  },
}));

import {
  SESSION_MAX_AGE_SECONDS,
  buildSignedSessionToken,
  parseSignedSessionToken,
} from "./session";
import * as logoutRoute from "@/app/api/auth/logout/route";

describe("Session token expiration & Logout CSRF protection", () => {
  const secret = "super-secret-session-signing-key-32chars";

  it("parses valid unexpired session token with userId, version, and exp", () => {
    const now = 1_700_000_000;
    const token = buildSignedSessionToken("user_123", 2, secret, now);
    const parsed = parseSignedSessionToken(token, secret, now + 60);

    expect(parsed).toEqual({
      userId: "user_123",
      sessionVersion: 2,
      exp: now + SESSION_MAX_AGE_SECONDS,
    });
  });

  it("rejects expired session tokens", () => {
    const now = 1_700_000_000;
    const token = buildSignedSessionToken("user_123", 1, secret, now);
    expect(parseSignedSessionToken(token, secret, now + SESSION_MAX_AGE_SECONDS)).toBeNull();
    expect(parseSignedSessionToken(token, secret, now + SESSION_MAX_AGE_SECONDS + 1)).toBeNull();
  });

  it("rejects legacy raw userId tokens without version or expiration", () => {
    const legacy = signSessionValue("user_123", secret);
    expect(parseSignedSessionToken(legacy, secret)).toBeNull();
  });

  it("does not expose a GET handler on /api/auth/logout (prevents Logout CSRF)", () => {
    expect("GET" in logoutRoute).toBe(false);
    expect(typeof logoutRoute.POST).toBe("function");
  });
});
