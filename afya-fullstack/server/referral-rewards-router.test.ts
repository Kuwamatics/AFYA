import { describe, it, expect } from "vitest";
import { appRouter } from "./routers";

describe("Referral Rewards Router", () => {
  const testUserId = 1; // Use existing test user

  it("should get or create referral rewards", async () => {
    const caller = appRouter.createCaller({
      user: { id: testUserId, role: "user", name: "Test User", email: "user@test.com" },
      req: {} as any,
      res: {} as any,
      adminSession: null,
    });

    const rewards = await caller.referralRewards.getMyRewards();
    expect(rewards).toBeDefined();
    expect(rewards.userId).toBe(testUserId);
  });

  it("should get referral rewards by user ID", async () => {
    const caller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any,
      adminSession: null,
    });

    const rewards = await caller.referralRewards.getByUserId({ userId: testUserId });
    // May be null if no rewards record exists yet
    expect(rewards === null || rewards.userId === testUserId).toBe(true);
  });

  it("should update referral count", async () => {
    const caller = appRouter.createCaller({
      user: { id: testUserId, role: "user", name: "Test User", email: "user@test.com" },
      req: {} as any,
      res: {} as any,
      adminSession: null,
    });

    const result = await caller.referralRewards.updateReferralCount({ userId: testUserId });
    expect(result.success).toBe(true);
    expect(result.totalReferred).toBeDefined();
  });

  it("should update rewards on referral completion", async () => {
    const caller = appRouter.createCaller({
      user: { id: testUserId, role: "user", name: "Test User", email: "user@test.com" },
      req: {} as any,
      res: {} as any,
      adminSession: null,
    });

    const result = await caller.referralRewards.updateOnReferralCompletion({
      referrerId: testUserId,
      appointmentId: 999,
      rewardKes: 500,
      rewardUsd: 3.5,
    });

    expect(result.success).toBe(true);
  });

  it("should get leaderboard", async () => {
    const caller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any,
      adminSession: null,
    });

    const leaderboard = await caller.referralRewards.getLeaderboard({ limit: 10 });
    expect(Array.isArray(leaderboard)).toBe(true);
  });

  it("should get leaderboard sorted by different metrics", async () => {
    const caller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any,
      adminSession: null,
    });

    const byEarned = await caller.referralRewards.getLeaderboard({
      limit: 10,
      sortBy: "totalEarned",
    });
    expect(Array.isArray(byEarned)).toBe(true);

    const byReferred = await caller.referralRewards.getLeaderboard({
      limit: 10,
      sortBy: "totalReferred",
    });
    expect(Array.isArray(byReferred)).toBe(true);

    const byCompleted = await caller.referralRewards.getLeaderboard({
      limit: 10,
      sortBy: "totalCompleted",
    });
    expect(Array.isArray(byCompleted)).toBe(true);
  });
});
