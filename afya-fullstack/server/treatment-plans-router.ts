import { router, publicProcedure, protectedProcedure, adminProcedure } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import {
  createTreatmentPlan,
  getTreatmentPlanWithGoals,
  getPatientTreatmentPlans,
  getPsychiatristTreatmentPlans,
  addGoalToTreatmentPlan,
  updateTreatmentPlanGoal,
  updateTreatmentPlan,
  getTreatmentPlanGoalsByType,
  deleteTreatmentPlanGoal,
} from "./treatment-plans-db";

export const treatmentPlansRouter = router({
  // Create a new treatment plan
  create: protectedProcedure
    .input(
      z.object({
        appointmentId: z.number(),
        patientId: z.number(),
        diagnosis: z.string().optional(),
        treatmentApproach: z.string().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const plan = await createTreatmentPlan({
        appointmentId: input.appointmentId,
        psychiatristId: ctx.user.id,
        patientId: input.patientId,
        diagnosis: input.diagnosis,
        treatmentApproach: input.treatmentApproach,
        notes: input.notes,
      });
      return plan;
    }),

  // Get treatment plan with all goals
  getWithGoals: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }: any) => {
      const plan = await getTreatmentPlanWithGoals(input.id);
      if (!plan) throw new TRPCError({ code: "NOT_FOUND" });
      return plan;
    }),

  // Get patient's treatment plans
  getPatientPlans: protectedProcedure
    .input(z.object({ patientId: z.number() }))
    .query(async ({ input }: any) => {
      return getPatientTreatmentPlans(input.patientId);
    }),

  // Get psychiatrist's treatment plans
  getPsychiatristPlans: protectedProcedure.query(async ({ ctx }) => {
    return getPsychiatristTreatmentPlans(ctx.user.id);
  }),

  // Add a goal to treatment plan
  addGoal: protectedProcedure
    .input(
      z.object({
        treatmentPlanId: z.number(),
        goalType: z.enum(["short_term", "long_term"]),
        goal: z.string().min(10),
        targetDate: z.date().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }: any) => {
      const goal = await addGoalToTreatmentPlan({
        treatmentPlanId: input.treatmentPlanId,
        goalType: input.goalType,
        goal: input.goal,
        targetDate: input.targetDate,
        notes: input.notes,
        status: "not_started",
        progress: 0,
      });
      return goal;
    }),

  // Update a goal
  updateGoal: protectedProcedure
    .input(
      z.object({
        goalId: z.number(),
        goal: z.string().optional(),
        status: z.enum(["not_started", "in_progress", "completed", "on_hold"]).optional(),
        progress: z.number().min(0).max(100).optional(),
        notes: z.string().optional(),
        targetDate: z.date().optional(),
      })
    )
    .mutation(async ({ input, ctx }: any) => {
      const { goalId, ...updates } = input;
      const updated = await updateTreatmentPlanGoal(goalId, updates);
      return updated;
    }),

  // Update treatment plan
  update: protectedProcedure
    .input(
      z.object({
        planId: z.number(),
        diagnosis: z.string().optional(),
        treatmentApproach: z.string().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }: any) => {
      const { planId, ...updates } = input;
      const updated = await updateTreatmentPlan(planId, updates);
      return updated;
    }),

  // Get goals by type
  getGoalsByType: publicProcedure
    .input(
      z.object({
        treatmentPlanId: z.number(),
        goalType: z.enum(["short_term", "long_term"]),
      })
    )
    .query(async ({ input }: any) => {
      return getTreatmentPlanGoalsByType(input.treatmentPlanId, input.goalType);
    }),

  // Delete a goal
  deleteGoal: protectedProcedure
    .input(z.object({ goalId: z.number() }))
    .mutation(async ({ input, ctx }: any) => {
      const deleted = await deleteTreatmentPlanGoal(input.goalId);
      return { success: deleted };
    }),
});
