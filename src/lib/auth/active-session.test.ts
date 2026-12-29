import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionUserId: vi.fn<() => Promise<string | null>>(),
  userFindUnique: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionUserId: mocks.getSessionUserId,
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: mocks.userFindUnique,
    },
  },
}));

import { hasActiveUserSession } from "./active-session";

describe("hasActiveUserSession", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns false when no session cookie is present", async () => {
    mocks.getSessionUserId.mockResolvedValueOnce(null);

    expect(await hasActiveUserSession()).toBe(false);
    expect(mocks.userFindUnique).not.toHaveBeenCalled();
  });

  it("returns true when session cookie matches an existing user", async () => {
    mocks.getSessionUserId.mockResolvedValueOnce("user_123");
    mocks.userFindUnique.mockResolvedValueOnce({ id: "user_123" });

    expect(await hasActiveUserSession()).toBe(true);
    expect(mocks.userFindUnique).toHaveBeenCalledWith({
      where: { id: "user_123" },
      select: { id: true },
    });
  });

  it("returns false when session cookie references a deleted user (prevents redirect loop)", async () => {
    mocks.getSessionUserId.mockResolvedValueOnce("user_deleted");
    mocks.userFindUnique.mockResolvedValueOnce(null);

    expect(await hasActiveUserSession()).toBe(false);
  });
});
