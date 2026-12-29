import { beforeEach, describe, expect, it, vi } from "vitest";
import { HevyApiError } from "@/lib/hevy/client";
import { SyncConflictError } from "@/lib/hevy/sync";

const mocks = vi.hoisted(() => ({
  getSessionUserId: vi.fn<() => Promise<string | null>>(),
  syncUserFromHevy: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionUserId: mocks.getSessionUserId,
}));

vi.mock("@/lib/hevy/sync", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/hevy/sync")>();
  return {
    ...actual,
    syncUserFromHevy: mocks.syncUserFromHevy,
  };
});

import { POST } from "./route";

describe("POST /api/sync", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 429 with Retry-After header when cooldown is active", async () => {
    mocks.getSessionUserId.mockResolvedValueOnce("user_1");
    mocks.syncUserFromHevy.mockRejectedValueOnce(
      new SyncConflictError(429, "Please wait 42s before syncing again.", 42)
    );

    const res = await POST();
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBe("42");
    expect(await res.json()).toEqual({ error: "Please wait 42s before syncing again." });
  });

  it("returns 409 when a sync is already in progress", async () => {
    mocks.getSessionUserId.mockResolvedValueOnce("user_1");
    mocks.syncUserFromHevy.mockRejectedValueOnce(
      new SyncConflictError(409, "A sync is already in progress. Please wait.")
    );

    const res = await POST();
    expect(res.status).toBe(409);
  });

  it("sanitizes upstream HevyApiError messages instead of leaking raw bodies", async () => {
    mocks.getSessionUserId.mockResolvedValueOnce("user_1");
    mocks.syncUserFromHevy.mockRejectedValueOnce(
      new HevyApiError(500, 'Hevy GET /v1/workouts failed (500): {"internal_stack":"secret"}')
    );

    const res = await POST();
    expect(res.status).toBe(502);
    const json = await res.json();
    expect(json.error).toBe("Hevy API is temporarily unavailable.");
    expect(JSON.stringify(json)).not.toContain("internal_stack");
  });
});
