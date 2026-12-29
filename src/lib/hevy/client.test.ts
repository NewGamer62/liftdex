import { beforeEach, describe, expect, it, vi } from "vitest";
import { encryptToken } from "@/lib/crypto";

const HEX_KEY = "b".repeat(64);

const mocks = vi.hoisted(() => ({
  userFindUniqueOrThrow: vi.fn(),
  transaction: vi.fn(),
  fetch: vi.fn(),
}));

vi.mock("@/lib/env", () => ({
  getServerEnv: () => ({
    DATABASE_URL: "postgres://local",
    HEVY_CLIENT_ID: "cid",
    HEVY_CLIENT_SECRET: "csec",
    HEVY_REDIRECT_URI: "http://localhost:3000/api/auth/callback",
    ENCRYPTION_KEY: HEX_KEY,
    SESSION_SECRET: "s".repeat(32),
    NEXT_PUBLIC_APP_URL: "http://localhost:3000",
  }),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUniqueOrThrow: mocks.userFindUniqueOrThrow,
    },
    $transaction: mocks.transaction,
  },
}));

import { getValidAccessToken } from "./client";

describe("getValidAccessToken atomic refresh", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", mocks.fetch);
  });

  it("reuses freshly rotated token inside advisory lock without calling Hevy again", async () => {
    const expiredAt = new Date(Date.now() - 60_000);
    const freshAt = new Date(Date.now() + 3600_000);

    // Initial fast-path read sees expired token
    mocks.userFindUniqueOrThrow.mockResolvedValueOnce({
      encryptedAccessToken: encryptToken("stale_access", HEX_KEY),
      tokenExpiresAt: expiredAt,
    });

    const executeRaw = vi.fn().mockResolvedValue(1);
    const txFind = vi.fn().mockResolvedValue({
      encryptedAccessToken: encryptToken("fresh_access_from_peer", HEX_KEY),
      encryptedRefreshToken: encryptToken("fresh_refresh", HEX_KEY),
      tokenExpiresAt: freshAt,
    });
    const txUpdate = vi.fn();

    mocks.transaction.mockImplementationOnce(async (cb: (tx: unknown) => Promise<string>) =>
      cb({
        $executeRaw: executeRaw,
        user: { findUniqueOrThrow: txFind, update: txUpdate },
      })
    );

    const token = await getValidAccessToken("user_1");
    expect(token).toBe("fresh_access_from_peer");
    expect(executeRaw).toHaveBeenCalledTimes(1);
    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(txUpdate).not.toHaveBeenCalled();
  });
});
