import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { referralRewards, referrals, appointments } from "../drizzle/schema";
import { eq, and, sum } from "drizzle-orm";

export const referralRewardsRouter = router({
  // Protected: get my referral rewards
  getMyRewards: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    const rewards = await db
      .select()
      .from(referralRewards)
      .where(eq(referralRewards.userId, ctx.user.id))
      .limit(1);

    if (!rewards.length) {
      // Create initial rewards record
      const result = await db.insert(referralRewards).values({
        userId: ctx.user.id,
      });

      return {
        id: (result as any).insertId || 0,
        userId: ctx.user.id,
        totalEarned: "0.00",
        totalEarnedUsd: "0.00",
        totalReferred: 0,
        totalCompleted: 0,
        claimedRewards: "0.00",
        claimedRewardsUsd: "0.00",
        pendingRewards: "0.00",
        pendingRewardsUsd: "0.00",
        lastClaimedAt: null,
      };
    }

    return rewards[0];
  }),

  // Public: get referral rewards by user ID
  getByUserId: publicProcedure
    .input(z.object({ userId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      const rewards = await db
        .select()
        .from(referralRewards)
        .where(eq(referralRewards.userId, input.userId))
        .limit(1);

      if (!rewards.length) {
        return null;
      }

      return rewards[0];
    }),

  // Protected: claim pending rewards
  claimRewards: protectedProcedure.mutation(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    const userId = ctx.user.id;

    const rewards = await db
      .select()
      .from(referralRewards)
      .where(eq(referralRewards.userId, userId))
      .limit(1);

    if (!rewards.length) {
      throw new TRPCError({ code: "NOT_FOUND", message: "No rewards found" });
    }

    const reward = rewards[0];
    const pendingAmount = parseFloat(reward.pendingRewards?.toString() || "0");
    const pendingAmountUsd = parseFloat(reward.pendingRewardsUsd?.toString() || "0");

    if (pendingAmount <= 0) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "No pending rewards to claim" });
    }

    // Update rewards
    const newClaimed = parseFloat(reward.claimedRewards?.toString() || "0") + pendingAmount;
    const newClaimedUsd = parseFloat(reward.claimedRewardsUsd?.toString() || "0") + pendingAmountUsd;

    await db
      .update(referralRewards)
      .set({
        claimedRewards: newClaimed.toString(),
        claimedRewardsUsd: newClaimedUsd.toString(),
        pendingRewards: "0.00",
        pendingRewardsUsd: "0.00",
        lastClaimedAt: new Date(),
      })
      .where(eq(referralRewards.userId, userId));

    return {
      success: true,
      claimedAmount: pendingAmount,
      claimedAmountUsd: pendingAmountUsd,
    };
  }),

  // Internal: update rewards when referral is completed
  updateOnReferralCompletion: protectedProcedure
    .input(
      z.object({
        referrerId: z.number(),
        appointmentId: z.number(),
        rewardKes: z.number().default(500),
        rewardUsd: z.number().default(3.5),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Get or create rewards record
      const existing = await db
        .select()
        .from(referralRewards)
        .where(eq(referralRewards.userId, input.referrerId))
        .limit(1);

      if (!existing.length) {
        await db.insert(referralRewards).values({
          userId: input.referrerId,
        });
      }

      // Get current rewards
      const rewards = await db
        .select()
        .from(referralRewards)
        .where(eq(referralRewards.userId, input.referrerId))
        .limit(1);

      const reward = rewards[0];
      const newPending = parseFloat(reward.pendingRewards?.toString() || "0") + input.rewardKes;
      const newPendingUsd = parseFloat(reward.pendingRewardsUsd?.toString() || "0") + input.rewardUsd;
      const newTotal = parseFloat(reward.totalEarned?.toString() || "0") + input.rewardKes;
      const newTotalUsd = parseFloat(reward.totalEarnedUsd?.toString() || "0") + input.rewardUsd;
      const newCompleted = (reward.totalCompleted || 0) + 1;

      await db
        .update(referralRewards)
        .set({
          totalEarned: newTotal.toString(),
          totalEarnedUsd: newTotalUsd.toString(),
          totalCompleted: newCompleted,
          pendingRewards: newPending.toString(),
          pendingRewardsUsd: newPendingUsd.toString(),
        })
        .where(eq(referralRewards.userId, input.referrerId));

      return { success: true };
    }),

  // Internal: update referral count
  updateReferralCount: protectedProcedure
    .input(z.object({ userId: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Count total referrals
      const referralCount = await db
        .select()
        .from(referrals)
        .where(eq(referrals.referrerId, input.userId));

      // Get or create rewards record
      const existing = await db
        .select()
        .from(referralRewards)
        .where(eq(referralRewards.userId, input.userId))
        .limit(1);

      if (!existing.length) {
        await db.insert(referralRewards).values({
          userId: input.userId,
          totalReferred: referralCount.length,
        });
      } else {
        await db
          .update(referralRewards)
          .set({ totalReferred: referralCount.length })
          .where(eq(referralRewards.userId, input.userId));
      }

      return { success: true, totalReferred: referralCount.length };
    }),

  // Public: get leaderboard (top referrers)
  getLeaderboard: publicProcedure
    .input(
      z.object({
        limit: z.number().default(10),
        sortBy: z.enum(["totalEarned", "totalReferred", "totalCompleted"]).default("totalEarned"),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      const rewards = await db
        .select()
        .from(referralRewards)
        .orderBy(
          input.sortBy === "totalEarned"
            ? referralRewards.totalEarned
            : input.sortBy === "totalReferred"
              ? referralRewards.totalReferred
              : referralRewards.totalCompleted
        )
        .limit(input.limit);

      return rewards;
    }),
});
