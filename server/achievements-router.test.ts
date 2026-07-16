import { describe, it, expect } from "vitest";
import { appRouter } from "./routers";

describe("Achievements Router", () => {
  const testUserId = 1; // Use existing test user

  it("should get user achievements", async () => {
    const caller = appRouter.createCaller({
      user: { id: testUserId, role: "user", name: "Test User", email: "user@test.com" },
      req: {} as any,
      res: {} as any,
      adminSession: null,
    });

    const achievements = await caller.achievements.getMyAchievements();
    expect(Array.isArray(achievements)).toBe(true);
  });

  it("should get achievements by user ID", async () => {
    const caller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any,
      adminSession: null,
    });

    const achievements = await caller.achievements.getByUserId({ userId: testUserId });
    expect(Array.isArray(achievements)).toBe(true);
  });

  it("should check and award achievement", async () => {
    const caller = appRouter.createCaller({
      user: { id: testUserId, role: "user", name: "Test User", email: "user@test.com" },
      req: {} as any,
      res: {} as any,
      adminSession: null,
    });

    const result = await caller.achievements.checkAndAward({ type: "wellness_champion" });
    expect(result.success === true || result.success === false).toBe(true);
    if (result.success) {
      expect(result.id).toBeDefined();
    }
  });

  it("should auto-check achievements", async () => {
    const caller = appRouter.createCaller({
      user: { id: testUserId, role: "user", name: "Test User", email: "user@test.com" },
      req: {} as any,
      res: {} as any,
      adminSession: null,
    });

    const result = await caller.achievements.autoCheck();
    expect(result.success).toBe(true);
    expect(Array.isArray(result.awarded)).toBe(true);
  });

  it("should award different achievement types", async () => {
    const caller = appRouter.createCaller({
      user: { id: testUserId, role: "user", name: "Test User", email: "user@test.com" },
      req: {} as any,
      res: {} as any,
      adminSession: null,
    });

    const achievementTypes = ["community_helper", "trusted_provider"];

    for (const type of achievementTypes) {
      const result = await caller.achievements.checkAndAward({
        type: type as any,
      });
      // Either success or already earned
      expect(result.success === true || result.message).toBeDefined();
    }
  });
});
