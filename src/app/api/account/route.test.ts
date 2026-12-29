import { beforeEach, describe, expect, it, vi } from "vitest";
import { Prisma } from "@prisma/client";

const mocks = vi.hoisted(() => ({
  getSessionUserId: vi.fn<() => Promise<string | null>>(),
  clearSessionCookie: vi.fn<() => Promise<void>>(),
  userDelete: vi.fn(),
  refreshAchievementStats: vi.fn<() => Promise<void>>(),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionUserId: mocks.getSessionUserId,
  clearSessionCookie: mocks.clearSessionCookie,
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      delete: mocks.userDelete,
    },
  },
}));

vi.mock("@/lib/hevy/sync", () => ({
  refreshAchievementStats: mocks.refreshAchievementStats,
}));

import { DELETE } from "./route";

describe("DELETE /api/account", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    mocks.getSessionUserId.mockResolvedValueOnce(null);

    const res = await DELETE();
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "Unauthorized" });
    expect(mocks.userDelete).not.toHaveBeenCalled();
    expect(mocks.refreshAchievementStats).not.toHaveBeenCalled();
    expect(mocks.clearSessionCookie).not.toHaveBeenCalled();
  });

  it("deletes user, refreshes stats, clears cookie, and returns ok when authenticated", async () => {
    mocks.getSessionUserId.mockResolvedValueOnce("user_123");
    mocks.userDelete.mockResolvedValueOnce({ id: "user_123" });
    mocks.refreshAchievementStats.mockResolvedValueOnce(undefined);
    mocks.clearSessionCookie.mockResolvedValueOnce(undefined);

    const res = await DELETE();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(mocks.userDelete).toHaveBeenCalledWith({ where: { id: "user_123" } });
    expect(mocks.refreshAchievementStats).toHaveBeenCalledTimes(1);
    expect(mocks.clearSessionCookie).toHaveBeenCalledTimes(1);
  });

  it("handles already-deleted user (P2025) gracefully", async () => {
    mocks.getSessionUserId.mockResolvedValueOnce("user_gone");
    mocks.userDelete.mockRejectedValueOnce(
      new Prisma.PrismaClientKnownRequestError("Record not found", {
        code: "P2025",
        clientVersion: "6.19.3",
      })
    );
    mocks.refreshAchievementStats.mockResolvedValueOnce(undefined);
    mocks.clearSessionCookie.mockResolvedValueOnce(undefined);

    const res = await DELETE();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(mocks.refreshAchievementStats).toHaveBeenCalledTimes(1);
    expect(mocks.clearSessionCookie).toHaveBeenCalledTimes(1);
  });
});
