import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  userUpdateMany: vi.fn(),
  userFindUnique: vi.fn(),
  userFindUniqueOrThrow: vi.fn(),
  workoutFindMany: vi.fn(),
  workoutUpdateMany: vi.fn(),
  workoutCreate: vi.fn(),
  templateCount: vi.fn(),
  templateFindMany: vi.fn(),
  bodyWeightFindMany: vi.fn(),
  userAchievementGroupBy: vi.fn(),
  achievementStatDeleteMany: vi.fn(),
  transaction: vi.fn(),
  getValidAccessToken: vi.fn(),
  fetchHevyWorkoutById: vi.fn(),
  fetchHevyWorkoutsPage: vi.fn(),
  fetchHevyWorkoutEventsPage: vi.fn(),
  fetchHevyBodyMeasurementsPage: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      updateMany: mocks.userUpdateMany,
      findUnique: mocks.userFindUnique,
      findUniqueOrThrow: mocks.userFindUniqueOrThrow,
    },
    workoutRecord: {
      findMany: mocks.workoutFindMany,
      updateMany: mocks.workoutUpdateMany,
      create: mocks.workoutCreate,
    },
    exerciseTemplate: {
      count: mocks.templateCount,
      findMany: mocks.templateFindMany,
    },
    bodyWeightEntry: {
      findMany: mocks.bodyWeightFindMany,
    },
    userAchievement: {
      groupBy: mocks.userAchievementGroupBy,
    },
    achievementStat: {
      deleteMany: mocks.achievementStatDeleteMany,
    },
    $transaction: mocks.transaction,
  },
}));

vi.mock("./client", () => ({
  getValidAccessToken: mocks.getValidAccessToken,
  fetchHevyWorkoutById: mocks.fetchHevyWorkoutById,
  fetchHevyWorkoutsPage: mocks.fetchHevyWorkoutsPage,
  fetchHevyWorkoutEventsPage: mocks.fetchHevyWorkoutEventsPage,
  fetchHevyBodyMeasurementsPage: mocks.fetchHevyBodyMeasurementsPage,
  fetchHevyExerciseTemplatesPage: vi.fn(),
}));

import { SyncConflictError, syncSingleWorkoutFromWebhook, syncUserFromHevy } from "./sync";

describe("Hevy sync concurrency lock, cooldown, and webhook initial-sync safety", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("throws 409 SyncConflictError when a sync lock is already held", async () => {
    mocks.userUpdateMany.mockResolvedValueOnce({ count: 0 });
    mocks.userFindUnique.mockResolvedValueOnce({
      syncingSince: new Date(),
      lastSyncedAt: null,
    });

    await expect(syncUserFromHevy("user_1")).rejects.toMatchObject({
      name: "SyncConflictError",
      status: 409,
    });
  });

  it("throws 429 SyncConflictError with retryAfterSeconds when inside cooldown window", async () => {
    mocks.userUpdateMany.mockResolvedValueOnce({ count: 0 });
    mocks.userFindUnique.mockResolvedValueOnce({
      syncingSince: null,
      lastSyncedAt: new Date(Date.now() - 10_000),
    });

    try {
      await syncUserFromHevy("user_1");
      expect.unreachable("should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(SyncConflictError);
      expect((err as SyncConflictError).status).toBe(429);
      expect((err as SyncConflictError).retryAfterSeconds).toBeGreaterThan(0);
    }
  });

  it("does not set lastSyncedAt or initialSyncCompletedAt when triggered from webhook", async () => {
    const txUserUpdate = vi.fn().mockResolvedValue({});
    const txAchievementUpsert = vi.fn().mockResolvedValue({});

    mocks.userFindUnique.mockResolvedValueOnce({ id: "user_1", hevyUserId: "hevy_1" });
    mocks.getValidAccessToken.mockResolvedValueOnce("token_abc");
    mocks.fetchHevyWorkoutById.mockResolvedValueOnce({
      id: "w_1",
      title: "Push",
      start_time: "2026-01-01T10:00:00.000Z",
      end_time: "2026-01-01T11:00:00.000Z",
      media: [],
      exercises: [],
    });
    mocks.workoutUpdateMany.mockResolvedValueOnce({ count: 0 });
    mocks.workoutCreate.mockResolvedValueOnce({});
    mocks.workoutFindMany.mockResolvedValueOnce([]);
    mocks.templateFindMany.mockResolvedValueOnce([]);
    mocks.bodyWeightFindMany.mockResolvedValueOnce([]);
    mocks.transaction.mockImplementationOnce(async (cb: (tx: unknown) => Promise<void>) =>
      cb({
        user: { update: txUserUpdate },
        userAchievement: { upsert: txAchievementUpsert },
      })
    );
    mocks.userAchievementGroupBy.mockResolvedValueOnce([]);
    mocks.achievementStatDeleteMany.mockResolvedValueOnce({});

    await syncSingleWorkoutFromWebhook("hevy_1", "w_1");

    expect(txUserUpdate).toHaveBeenCalledTimes(1);
    const updateData = txUserUpdate.mock.calls[0][0].data;
    expect(updateData).not.toHaveProperty("lastSyncedAt");
    expect(updateData).not.toHaveProperty("initialSyncCompletedAt");
  });
});
