import { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionUserId: vi.fn<() => Promise<string | null>>(),
  clearSessionCookie: vi.fn<() => Promise<void>>(),
  userUpdate: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionUserId: mocks.getSessionUserId,
  clearSessionCookie: mocks.clearSessionCookie,
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      update: mocks.userUpdate,
    },
  },
}));

import { PATCH } from "./route";

describe("PATCH /api/profile/visibility", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("clears stale cookie and returns 401 on P2025 (deleted user)", async () => {
    mocks.getSessionUserId.mockResolvedValueOnce("deleted_user");
    mocks.userUpdate.mockRejectedValueOnce(
      new Prisma.PrismaClientKnownRequestError("Record not found", {
        code: "P2025",
        clientVersion: "6.19.3",
      })
    );

    const req = new NextRequest("http://localhost:3000/api/profile/visibility", {
      method: "PATCH",
      body: JSON.stringify({ isPublic: true }),
      headers: { "Content-Type": "application/json" },
    });

    const res = await PATCH(req);
    expect(res.status).toBe(401);
    expect(mocks.clearSessionCookie).toHaveBeenCalledTimes(1);
  });
});
