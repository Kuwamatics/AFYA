/**
 * tRPC Router for Provider Ratings and Reviews
 */

import { router, protectedProcedure, publicProcedure } from "./_core/trpc";
import { z } from "zod";
import {
  getProviderReviews,
  getProviderRatingStats,
  hasPatientReviewedProvider,
} from "./review-db";
import { getDb } from "./db";
import { providerReviews } from "../drizzle/schema";
import { calculateOverallRating, calculateGrade } from "./rating-utils";

export const ratingRouter = router({
  /**
   * Submit a review for a provider
   */
  submitReview: protectedProcedure
    .input(
      z.object({
        psychiatristId: z.number(),
        appointmentId: z.number().optional(),
        communicationRating: z.number().min(1).max(5),
        expertiseRating: z.number().min(1).max(5),
        availabilityRating: z.number().min(1).max(5),
        professionalismRating: z.number().min(1).max(5),
        valueForMoneyRating: z.number().min(1).max(5),
        title: z.string().min(5).max(100).optional(),
        comment: z.string().min(10).max(1000).optional(),
      })
    )
    .mutation(async ({ ctx, input }: any) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");

      // Check if patient already reviewed this provider
      const hasReviewed = await hasPatientReviewedProvider(
        ctx.user.id,
        input.psychiatristId
      );

      if (hasReviewed) {
        throw new Error("You have already reviewed this provider");
      }

      // Calculate overall rating (average of all factors)
      const overallRating = calculateOverallRating({
        communicationRating: input.communicationRating,
        expertiseRating: input.expertiseRating,
        availabilityRating: input.availabilityRating,
        professionalismRating: input.professionalismRating,
        valueForMoneyRating: input.valueForMoneyRating,
      });

      // Calculate grade
      const grade = calculateGrade(overallRating);

      // Insert review
      const result = await db
        .insert(providerReviews)
        .values({
          patientId: ctx.user.id,
          psychiatristId: input.psychiatristId,
          appointmentId: input.appointmentId || null,
          communicationRating: input.communicationRating,
          expertiseRating: input.expertiseRating,
          availabilityRating: input.availabilityRating,
          professionalismRating: input.professionalismRating,
          valueForMoneyRating: input.valueForMoneyRating,
          overallRating: overallRating as any,
          grade: grade as any,
          title: input.title || null,
          comment: input.comment || null,
          isVerified: !!input.appointmentId,
          isApproved: true, // Auto-approve for now
          createdAt: new Date(),
          updatedAt: new Date(),
        } as any)
        .catch((err: any) => {
          console.error("Review insert error:", err);
          throw new Error("Failed to submit review");
        });

      return {
        success: true,
        message: "Review submitted successfully",
        grade,
        overallRating,
      };
    }),

  /**
   * Get reviews for a provider
   */
  getProviderReviews: publicProcedure
    .input(z.object({ psychiatristId: z.number() }))
    .query(async ({ input }: any) => {
      try {
        const reviews = await getProviderReviews(input.psychiatristId);
        return reviews || [];
      } catch (err) {
        console.error("Error fetching reviews:", err);
        return [];
      }
    }),

  /**
   * Get provider rating statistics
   */
  getProviderStats: publicProcedure
    .input(z.object({ psychiatristId: z.number() }))
    .query(async ({ input }: any) => {
      try {
        const stats = await getProviderRatingStats(input.psychiatristId);
        return stats;
      } catch (err) {
        console.error("Error fetching stats:", err);
        return {
          reviewCount: 0,
          averageRating: 0,
          averageGrade: "N/A",
          factorAverages: {
            communication: 0,
            expertise: 0,
            availability: 0,
            professionalism: 0,
            valueForMoney: 0,
          },
          ratingDistribution: {},
          verifiedReviewCount: 0,
        };
      }
    }),

  /**
   * Check if user has already reviewed a provider
   */
  hasReviewed: protectedProcedure
    .input(z.object({ psychiatristId: z.number() }))
    .query(async ({ ctx, input }: any) => {
      try {
        const hasReviewed = await hasPatientReviewedProvider(
          ctx.user.id,
          input.psychiatristId
        );
        return hasReviewed;
      } catch (err) {
        console.error("Error checking review status:", err);
        return false;
      }
    }),

  /**
   * Mark review as helpful
   */
  markHelpful: protectedProcedure
    .input(z.object({ reviewId: z.number() }))
    .mutation(async ({ input }: any) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");

      try {
        await db
          .update(providerReviews)
          .set({
            helpfulCount: (db as any).sql`helpfulCount + 1`,
            updatedAt: new Date(),
          })
          .where((db as any).eq(providerReviews.id, input.reviewId));

        return { success: true };
      } catch (err) {
        console.error("Error marking review helpful:", err);
        throw new Error("Failed to mark review helpful");
      }
    }),

  /**
   * Flag review for moderation
   */
  flagReview: protectedProcedure
    .input(
      z.object({
        reviewId: z.number(),
        reason: z.string().min(10).max(500),
      })
    )
    .mutation(async ({ input }: any) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");

      try {
        await db
          .update(providerReviews)
          .set({
            isFlagged: true,
            flagReason: input.reason,
            updatedAt: new Date(),
          })
          .where((db as any).eq(providerReviews.id, input.reviewId));

        return { success: true, message: "Review flagged for moderation" };
      } catch (err) {
        console.error("Error flagging review:", err);
        throw new Error("Failed to flag review");
      }
    }),
});
