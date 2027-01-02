import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  userFindFirst: vi.fn(),
  userCount: vi.fn(),
  userAchievementFindMany: vi.fn(),
  achievementStatFindMany: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findFirst: mocks.userFindFirst,
      count: mocks.userCount,
    },
    userAchievement: {
      findMany: mocks.userAchievementFindMany,
    },
    achievementStat: {
      findMany: mocks.achievementStatFindMany,
    },
  },
}));

import { loadProfileForCard } from "./load-profile";

describe("loadProfileForCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("checks visibility with scalar query and aborts before loading achievements for private profiles", async () => {
    mocks.userFindFirst.mockResolvedValueOnce({
      id: "user_priv",
      username: "secret_lifter",
      name: "Secret",
      isPublic: false,
      xp: 1200,
      level: 4,
      rpgClass: "Iron Vanguard",
      totalWorkoutsSynced: 50,
      lastSyncedAt: new Date(),
      initialSyncCompletedAt: new Date(),
    });

    const result = await loadProfileForCard("secret_lifter", null);
    expect(result).toBeNull();
    expect(mocks.userFindFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        select: expect.objectContaining({ id: true, isPublic: true }),
      })
    );
    expect(mocks.userAchievementFindMany).not.toHaveBeenCalled();
    expect(mocks.achievementStatFindMany).not.toHaveBeenCalled();
  });

  it("builds card profile from precomputed UserAchievement rows for public profiles", async () => {
    mocks.userFindFirst.mockResolvedValueOnce({
      id: "user_pub",
      username: "public_lifter",
      name: "Public Lifter",
      isPublic: true,
      xp: 350,
      level: 2,
      rpgClass: "Iron Vanguard",
      totalWorkoutsSynced: 12,
      lastSyncedAt: new Date(),
      initialSyncCompletedAt: new Date(),
    });
    mocks.userAchievementFindMany.mockResolvedValueOnce([
      {
        achievementId: "bench_centurion",
        tier: "SILVER",
        currentValue: 85,
        targetValue: 100,
        unlockedAt: new Date("2026-01-10T10:00:00.000Z"),
        triggerWorkoutId: "w_99",
      },
    ]);
    mocks.achievementStatFindMany.mockResolvedValueOnce([
      { achievementId: "bench_centurion", unlockedUsersCount: 2 },
    ]);
    mocks.userCount.mockResolvedValueOnce(10);

    const result = await loadProfileForCard("public_lifter", null);
    expect(result).not.toBeNull();
    expect(result?.workoutCount).toBe(12);
    expect(result?.evaluation.xp).toBe(350);
    expect(result?.evaluation.tierCounts.SILVER).toBe(1);
    const bench = result?.evaluation.achievements.find((a) => a.id === "bench_centurion");
    expect(bench?.tier).toBe("SILVER");
    expect(bench?.rarityPercent).toBe(20);
  });

  it("does not shadow a real user named 'demo' and falls back to demo only when no DB user exists", async () => {
    mocks.userFindFirst.mockResolvedValueOnce({
      id: "real_demo_id",
      username: "demo",
      name: "Real Demo User",
      isPublic: true,
      xp: 100,
      level: 1,
      rpgClass: "Iron Vanguard",
      totalWorkoutsSynced: 3,
      lastSyncedAt: new Date(),
      initialSyncCompletedAt: new Date(),
    });
    mocks.userAchievementFindMany.mockResolvedValueOnce([]);
    mocks.achievementStatFindMany.mockResolvedValueOnce([]);
    mocks.userCount.mockResolvedValueOnce(1);

    const realUser = await loadProfileForCard("demo", null);
    expect(realUser?.isDemo).toBe(false);
    expect(realUser?.displayName).toBe("Real Demo User");

    mocks.userFindFirst.mockResolvedValueOnce(null);
    const fallbackDemo = await loadProfileForCard("demo", null);
    expect(fallbackDemo?.isDemo).toBe(true);
  });

  it("falls back to demo profile for alex_iron/demo when DB is unreachable, but rethrows for other usernames", async () => {
    mocks.userFindFirst.mockRejectedValueOnce(new Error("Can't reach database server"));
    const demo = await loadProfileForCard("alex_iron", null);
    expect(demo?.isDemo).toBe(true);
    expect(demo?.username).toBe("alex_iron");

    mocks.userFindFirst.mockRejectedValueOnce(new Error("Can't reach database server"));
    await expect(loadProfileForCard("real_user", null)).rejects.toThrow("Can't reach database server");
  });
});
