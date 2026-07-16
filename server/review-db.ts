/**
 * Review Database Helper Functions - Simplified
 */

import { getDb } from "./db";
import { providerReviews } from "../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";
import { calculateOverallRating, calculateGrade, RatingFactors } from "./rating-utils";

/**
 * Get provider reviews
 */
export async function getProviderReviews(psychiatristId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");
  
  const reviews = await db
    .select()
    .from(providerReviews)
    .where(and(eq(providerReviews.psychiatristId, psychiatristId), eq(providerReviews.isApproved, true)))
    .orderBy(desc(providerReviews.createdAt)) as any;

  return reviews;
}

/**
 * Calculate provider rating statistics
 */
export async function getProviderRatingStats(psychiatristId: number) {
  const reviews = await getProviderReviews(psychiatristId);

  if (reviews.length === 0) {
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
      ratingDistribution: {
        "A+": 0,
        A: 0,
        "B+": 0,
        B: 0,
        C: 0,
        D: 0,
        F: 0,
      },
      verifiedReviewCount: 0,
    };
  }

  const communicationAvg =
    reviews.reduce((sum: number, r: any) => sum + r.communicationRating, 0) / reviews.length;
  const expertiseAvg = reviews.reduce((sum: number, r: any) => sum + r.expertiseRating, 0) / reviews.length;
  const availabilityAvg =
    reviews.reduce((sum: number, r: any) => sum + r.availabilityRating, 0) / reviews.length;
  const professionalismAvg =
    reviews.reduce((sum: number, r: any) => sum + r.professionalismRating, 0) / reviews.length;
  const valueForMoneyAvg =
    reviews.reduce((sum: number, r: any) => sum + r.valueForMoneyRating, 0) / reviews.length;

  const overallAvg = reviews.reduce((sum: number, r: any) => sum + r.overallRating, 0) / reviews.length;

  const gradeDistribution: any = {
    "A+": 0,
    A: 0,
    "B+": 0,
    B: 0,
    C: 0,
    D: 0,
    F: 0,
  };

  reviews.forEach((r: any) => {
    gradeDistribution[r.grade]++;
  });

  const verifiedCount = reviews.filter((r: any) => r.isVerified).length;

  return {
    reviewCount: reviews.length,
    averageRating: Math.round(overallAvg * 100) / 100,
    averageGrade: calculateGrade(overallAvg),
    factorAverages: {
      communication: Math.round(communicationAvg * 100) / 100,
      expertise: Math.round(expertiseAvg * 100) / 100,
      availability: Math.round(availabilityAvg * 100) / 100,
      professionalism: Math.round(professionalismAvg * 100) / 100,
      valueForMoney: Math.round(valueForMoneyAvg * 100) / 100,
    },
    ratingDistribution: gradeDistribution,
    verifiedReviewCount: verifiedCount,
  };
}

/**
 * Check if patient already reviewed this provider
 */
export async function hasPatientReviewedProvider(
  patientId: number,
  psychiatristId: number
): Promise<boolean> {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");
  
  const existing = await db
    .select()
    .from(providerReviews)
    .where(
      and(
        eq(providerReviews.patientId, patientId),
        eq(providerReviews.psychiatristId, psychiatristId)
      )
    ) as any;

  return existing.length > 0;
}
