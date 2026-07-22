import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { achievements, appointments, referrals, providerReviews } from "../drizzle/schema";
import { eq, count, and, gte } from "drizzle-orm";

export const achievementsRouter = router({
  // Protected: get user achievements
  getMyAchievements: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    const userAchievements = await db
      .select()
      .from(achievements)
      .where(eq(achievements.userId, ctx.user.id));

    return userAchievements;
  }),

  // Public: get user achievements by ID
  getByUserId: publicProcedure
    .input(z.object({ userId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      const userAchievements = await db
        .select()
        .from(achievements)
        .where(eq(achievements.userId, input.userId));

      return userAchievements;
    }),

  // Internal: check and award achievement
  checkAndAward: protectedProcedure
    .input(
      z.object({
        type: z.enum([
          "first_appointment",
          "five_appointments",
          "ten_appointments",
          "first_review",
          "five_reviews",
          "first_referral",
          "five_referrals",
          "perfect_rating",
          "popular_provider",
          "trusted_provider",
          "wellness_champion",
          "community_helper",
        ]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      const userId = ctx.user.id;

      // Check if already earned
      const existing = await db
        .select()
        .from(achievements)
        .where(and(eq(achievements.userId, userId), eq(achievements.type, input.type)))
        .limit(1);

      if (existing.length > 0) {
        return { success: false, message: "Achievement already earned" };
      }

      // Award achievement
      const achievementData = getAchievementData(input.type);
      const result = await db.insert(achievements).values({
        userId,
        type: input.type,
        title: achievementData.title,
        description: achievementData.description,
        badgeUrl: achievementData.badgeUrl,
      });

      return { success: true, id: result.insertId };
    }),

  // Internal: auto-check achievements (called after appointments, reviews, referrals)
  autoCheck: protectedProcedure.mutation(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    const userId = ctx.user.id;
    const awarded = [];

    // Check first appointment
    const appointmentCount = await db
      .select({ count: count() })
      .from(appointments)
      .where(eq(appointments.patientId, userId));

    if (appointmentCount[0].count >= 1) {
      const exists = await db
        .select()
        .from(achievements)
        .where(
          and(eq(achievements.userId, userId), eq(achievements.type, "first_appointment"))
        )
        .limit(1);

      if (!exists.length) {
        const result = await db.insert(achievements).values({
          userId,
          type: "first_appointment",
          title: "First Step",
          description: "Booked your first appointment",
          badgeUrl: "/badges/first-appointment.png",
        });
        awarded.push("first_appointment");
      }
    }

    if (appointmentCount[0].count >= 5) {
      const exists = await db
        .select()
        .from(achievements)
        .where(and(eq(achievements.userId, userId), eq(achievements.type, "five_appointments")))
        .limit(1);

      if (!exists.length) {
        const result = await db.insert(achievements).values({
          userId,
          type: "five_appointments",
          title: "Regular Visitor",
          description: "Completed 5 appointments",
          badgeUrl: "/badges/five-appointments.png",
        });
        awarded.push("five_appointments");
      }
    }

    if (appointmentCount[0].count >= 10) {
      const exists = await db
        .select()
        .from(achievements)
        .where(and(eq(achievements.userId, userId), eq(achievements.type, "ten_appointments")))
        .limit(1);

      if (!exists.length) {
        const result = await db.insert(achievements).values({
          userId,
          type: "ten_appointments",
          title: "Dedicated Patient",
          description: "Completed 10 appointments",
          badgeUrl: "/badges/ten-appointments.png",
        });
        awarded.push("ten_appointments");
      }
    }

    // Check reviews (for providers)
    const reviewCount = await db
      .select({ count: count() })
      .from(providerReviews)
      .where(eq(providerReviews.psychiatristId, userId));

    if (reviewCount[0].count >= 1) {
      const exists = await db
        .select()
        .from(achievements)
        .where(and(eq(achievements.userId, userId), eq(achievements.type, "first_review")))
        .limit(1);

      if (!exists.length) {
        await db.insert(achievements).values({
          userId,
          type: "first_review",
          title: "Appreciated",
          description: "Received your first patient review",
          badgeUrl: "/badges/first-review.png",
        });
        awarded.push("first_review");
      }
    }

    if (reviewCount[0].count >= 5) {
      const exists = await db
        .select()
        .from(achievements)
        .where(and(eq(achievements.userId, userId), eq(achievements.type, "five_reviews")))
        .limit(1);

      if (!exists.length) {
        await db.insert(achievements).values({
          userId,
          type: "five_reviews",
          title: "Well Reviewed",
          description: "Received 5 patient reviews",
          badgeUrl: "/badges/five-reviews.png",
        });
        awarded.push("five_reviews");
      }
    }

    // Check referrals
    const referralCount = await db
      .select({ count: count() })
      .from(referrals)
      .where(eq(referrals.referrerId, userId));

    if (referralCount[0].count >= 1) {
      const exists = await db
        .select()
        .from(achievements)
        .where(and(eq(achievements.userId, userId), eq(achievements.type, "first_referral")))
        .limit(1);

      if (!exists.length) {
        await db.insert(achievements).values({
          userId,
          type: "first_referral",
          title: "Advocate",
          description: "Made your first referral",
          badgeUrl: "/badges/first-referral.png",
        });
        awarded.push("first_referral");
      }
    }

    if (referralCount[0].count >= 5) {
      const exists = await db
        .select()
        .from(achievements)
        .where(and(eq(achievements.userId, userId), eq(achievements.type, "five_referrals")))
        .limit(1);

      if (!exists.length) {
        await db.insert(achievements).values({
          userId,
          type: "five_referrals",
          title: "Community Builder",
          description: "Made 5 referrals",
          badgeUrl: "/badges/five-referrals.png",
        });
        awarded.push("five_referrals");
      }
    }

    return { awarded, success: true };
  }),
});

// Achievement metadata
function getAchievementData(type: string) {
  const data: Record<string, { title: string; description: string; badgeUrl: string }> = {
    first_appointment: {
      title: "First Step",
      description: "Booked your first appointment",
      badgeUrl: "/badges/first-appointment.png",
    },
    five_appointments: {
      title: "Regular Visitor",
      description: "Completed 5 appointments",
      badgeUrl: "/badges/five-appointments.png",
    },
    ten_appointments: {
      title: "Dedicated Patient",
      description: "Completed 10 appointments",
      badgeUrl: "/badges/ten-appointments.png",
    },
    first_review: {
      title: "Appreciated",
      description: "Received your first patient review",
      badgeUrl: "/badges/first-review.png",
    },
    five_reviews: {
      title: "Well Reviewed",
      description: "Received 5 patient reviews",
      badgeUrl: "/badges/five-reviews.png",
    },
    first_referral: {
      title: "Advocate",
      description: "Made your first referral",
      badgeUrl: "/badges/first-referral.png",
    },
    five_referrals: {
      title: "Community Builder",
      description: "Made 5 referrals",
      badgeUrl: "/badges/five-referrals.png",
    },
    perfect_rating: {
      title: "Perfect Score",
      description: "Maintained a 5.0 rating",
      badgeUrl: "/badges/perfect-rating.png",
    },
    popular_provider: {
      title: "Popular Provider",
      description: "Reached 50+ appointments",
      badgeUrl: "/badges/popular-provider.png",
    },
    trusted_provider: {
      title: "Trusted Provider",
      description: "Reached 100+ appointments",
      badgeUrl: "/badges/trusted-provider.png",
    },
    wellness_champion: {
      title: "Wellness Champion",
      description: "Helped 20+ patients",
      badgeUrl: "/badges/wellness-champion.png",
    },
    community_helper: {
      title: "Community Helper",
      description: "Earned recognition from patients",
      badgeUrl: "/badges/community-helper.png",
    },
  };

  return data[type] || { title: "Achievement", description: "", badgeUrl: "" };
}
