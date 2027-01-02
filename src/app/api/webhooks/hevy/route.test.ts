import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const SECRET = "hevy_webhook_test_secret";

const mocks = vi.hoisted(() => ({
  syncSingleWorkoutFromWebhook: vi.fn(),
  deleteSingleWorkoutFromWebhook: vi.fn(),
}));

vi.mock("@/lib/env", () => ({
  getServerEnv: () => ({
    DATABASE_URL: "postgres://local",
    HEVY_CLIENT_ID: "cid",
    HEVY_CLIENT_SECRET: SECRET,
    HEVY_REDIRECT_URI: "http://localhost:3000/api/auth/callback",
    ENCRYPTION_KEY: "a".repeat(64),
    SESSION_SECRET: "s".repeat(32),
    NEXT_PUBLIC_APP_URL: "http://localhost:3000",
  }),
}));

vi.mock("@/lib/hevy/sync", () => ({
  syncSingleWorkoutFromWebhook: mocks.syncSingleWorkoutFromWebhook,
  deleteSingleWorkoutFromWebhook: mocks.deleteSingleWorkoutFromWebhook,
}));

import { POST } from "./route";

function sign(body: string) {
  return "sha256=" + crypto.createHmac("sha256", SECRET).update(body, "utf8").digest("hex");
}

describe("POST /api/webhooks/hevy", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects oversized payloads with 413", async () => {
    const hugeBody = "x".repeat(70_000);
    const req = new NextRequest("http://localhost:3000/api/webhooks/hevy", {
      method: "POST",
      body: hugeBody,
      headers: { "hevy-signature": sign(hugeBody) },
    });

    const res = await POST(req);
    expect(res.status).toBe(413);
    expect(mocks.syncSingleWorkoutFromWebhook).not.toHaveBeenCalled();
  });

  it("handles workout.updated and workout.deleted events", async () => {
    const updateBody = JSON.stringify({ type: "workout.updated", workoutId: "w_2", userId: "u_1" });
    const updateReq = new NextRequest("http://localhost:3000/api/webhooks/hevy", {
      method: "POST",
      body: updateBody,
      headers: { "hevy-signature": sign(updateBody) },
    });
    const updateRes = await POST(updateReq);
    expect(updateRes.status).toBe(200);
    expect(mocks.syncSingleWorkoutFromWebhook).toHaveBeenCalledWith("u_1", "w_2");

    const deleteBody = JSON.stringify({ type: "workout.deleted", workoutId: "w_3", userId: "u_1" });
    const deleteReq = new NextRequest("http://localhost:3000/api/webhooks/hevy", {
      method: "POST",
      body: deleteBody,
      headers: { "hevy-signature": sign(deleteBody) },
    });
    const deleteRes = await POST(deleteReq);
    expect(deleteRes.status).toBe(200);
    expect(mocks.deleteSingleWorkoutFromWebhook).toHaveBeenCalledWith("u_1", "w_3");
  });
});
