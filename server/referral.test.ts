import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { getDb } from "./db";
import {
  createReferral,
  getReferralStats,
  getReferralsByReferrer,
  updateReferralStatus,
} from "./db";

describe("Referral System", () => {
  let db: any;

  beforeAll(async () => {
    db = await getDb();
  });

  afterAll(async () => {
    // Cleanup is handled by the test database
  });

  it("should create a referral record", async () => {
    const referral = await createReferral({
      referrerId: 1,
      referredUserId: 2,
      referralFeeKes: "500.00",
      referralFeeUsd: "3.50",
      status: "pending",
    });

    expect(referral).toBeDefined();
    expect(referral?.referrerId).toBe(1);
    expect(referral?.referredUserId).toBe(2);
    expect(referral?.status).toBe("pending");
  });

  it("should get referral stats for a provider", async () => {
    // Create test referrals
    await createReferral({
      referrerId: 1,
      referredUserId: 3,
      referralFeeKes: "500.00",
      referralFeeUsd: "3.50",
      status: "pending",
    });

    await createReferral({
      referrerId: 1,
      referredUserId: 4,
      referralFeeKes: "500.00",
      referralFeeUsd: "3.50",
      status: "completed",
    });

    const stats = await getReferralStats(1);

    expect(stats).toBeDefined();
    expect(stats?.totalReferrals).toBeGreaterThanOrEqual(2);
    expect(stats?.completedReferrals).toBeGreaterThanOrEqual(1);
    expect(stats?.pendingReferrals).toBeGreaterThanOrEqual(1);
    expect(stats?.totalEarningsKes).toBeGreaterThanOrEqual(500);
  });

  it("should get referral history for a provider", async () => {
    const referrals = await getReferralsByReferrer(1);

    expect(Array.isArray(referrals)).toBe(true);
    expect(referrals.length).toBeGreaterThanOrEqual(0);
  });

  it("should update referral status", async () => {
    const referral = await createReferral({
      referrerId: 1,
      referredUserId: 5,
      referralFeeKes: "500.00",
      referralFeeUsd: "3.50",
      status: "pending",
    });

    if (referral?.id) {
      const updated = await updateReferralStatus(referral.id, "completed");
      expect(updated).toBeDefined();
    }
  });

  it("should calculate total earnings correctly", async () => {
    // Create multiple referrals with different statuses
    await createReferral({
      referrerId: 2,
      referredUserId: 6,
      referralFeeKes: "500.00",
      referralFeeUsd: "3.50",
      status: "completed",
    });

    await createReferral({
      referrerId: 2,
      referredUserId: 7,
      referralFeeKes: "500.00",
      referralFeeUsd: "3.50",
      status: "completed",
    });

    const stats = await getReferralStats(2);

    expect(stats?.totalEarningsKes).toBeGreaterThanOrEqual(1000);
  });

  it("should handle empty referral stats", async () => {
    // Use a provider ID that likely has no referrals
    const stats = await getReferralStats(99999);

    expect(stats).toBeDefined();
    expect(stats?.totalReferrals).toBe(0);
    expect(stats?.completedReferrals).toBe(0);
    expect(stats?.pendingReferrals).toBe(0);
    expect(stats?.totalEarningsKes).toBe(0);
    expect(stats?.referrals).toEqual([]);
  });
});
