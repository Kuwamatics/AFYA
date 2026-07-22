// This file contains the updated match mutation implementation
// Replace the existing match mutation in routers.ts with this code

import { z } from "zod";
import { protectedProcedure } from "./_core/trpc";
import { getApprovedPsychiatristsWithSpecs } from "./db";
import { createAiMatchSession } from "./db";
import { enhancedAIMatching, filterProvidersBySpecialty } from "./ai-matching-enhanced";

export const matchMutation = protectedProcedure
  .input(
    z.object({
      symptoms: z.string().min(10),
      preferences: z.string().optional(),
      location: z.string().optional(),
      specialty: z.string().optional(),
      selectedConditions: z.array(z.string()).optional(),
      visitModePreference: z.enum(["telehealth_only", "in_person_only", "both"]).optional(),
      maxFee: z.number().optional(),
      minRating: z.number().optional(),
    })
  )
  .mutation(async ({ ctx, input }) => {
    let providerList = await getApprovedPsychiatristsWithSpecs();
    if (providerList.length === 0) {
      return {
        recommendations: [],
        reasoning: "No providers available at the moment.",
        matchingCriteria: {
          specialty: "Any",
          conditions: [],
          visitMode: "both",
        },
      };
    }

    // Apply location filter if provided
    if (input.location && input.location !== "any") {
      providerList = providerList.filter(
        (p) => p.psychiatrist.location?.toLowerCase() === input.location?.toLowerCase()
      );
    }

    // Apply multi-specialty and visit mode filters
    providerList = filterProvidersBySpecialty(
      providerList,
      input.specialty,
      input.selectedConditions,
      input.visitModePreference
    );

    // Apply fee and rating filters
    if (input.maxFee !== undefined) {
      providerList = providerList.filter(
        (p) => (typeof p.psychiatrist.sessionFeeKes === "number" ? p.psychiatrist.sessionFeeKes : parseInt(p.psychiatrist.sessionFeeKes || "0")) <= input.maxFee!
      );
    }
    if (input.minRating !== undefined) {
      providerList = providerList.filter(
        (p) => (typeof p.psychiatrist.rating === "number" ? p.psychiatrist.rating : 0) >= input.minRating!
      );
    }

    if (providerList.length === 0) {
      return {
        recommendations: [],
        reasoning:
          "No providers found matching your specialty, conditions, and visit mode preferences. Try adjusting your filters.",
        matchingCriteria: {
          specialty: input.specialty || "Any",
          conditions: input.selectedConditions || [],
          visitMode: input.visitModePreference || "both",
        },
      };
    }

    // Use enhanced AI matching with multi-specialty support
    const matchingResult = await enhancedAIMatching(
      {
        symptoms: input.symptoms,
        selectedSpecialty: input.specialty,
        selectedConditions: input.selectedConditions,
        visitModePreference: input.visitModePreference,
        location: input.location,
        preferences: input.preferences,
        maxFee: input.maxFee,
        minRating: input.minRating,
      },
      providerList
    );

    // Save session
    await createAiMatchSession({
      userId: ctx.user.id,
      symptoms: input.symptoms,
      preferences: input.preferences,
      recommendations: JSON.stringify(matchingResult.recommendations),
    });

    return matchingResult;
  });
