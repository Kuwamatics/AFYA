import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { labs, prescriptions } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

export const labPrescriptionRouter = router({
  // ─── Labs ──────────────────────────────────────────────────────────────────
  
  /**
   * Submit a lab result (provider only)
   */
  submitLab: protectedProcedure
    .input(
      z.object({
        patientId: z.number(),
        appointmentId: z.number().optional(),
        labName: z.string().min(1),
        labType: z.enum([
          "blood_test",
          "urine_test",
          "imaging",
          "ecg",
          "ultrasound",
          "ct_scan",
          "mri",
          "pathology",
          "other",
        ]),
        results: z.string().optional(),
        normalRange: z.string().optional(),
        status: z.enum(["pending", "completed", "abnormal"]).default("pending"),
        reportUrl: z.string().optional(),
        fileKey: z.string().optional(),
        testDate: z.date().optional(),
        resultDate: z.date().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }: any) => {
      if (ctx.user.role !== "psychiatrist" && ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only providers can submit labs",
        });
      }

      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database connection failed' });
      const result = await db.insert(labs).values({
        patientId: input.patientId,
        psychiatristId: ctx.user.id,
        appointmentId: input.appointmentId,
        labName: input.labName,
        labType: input.labType,
        results: input.results,
        normalRange: input.normalRange,
        status: input.status,
        reportUrl: input.reportUrl,
        fileKey: input.fileKey,
        testDate: input.testDate,
        resultDate: input.resultDate,
        notes: input.notes,
      });

      return { success: true };
    }),

  /**
   * Get patient's labs
   */
  getPatientLabs: protectedProcedure
    .input(z.object({ patientId: z.number() }))
    .query(async ({ ctx, input }: any) => {
      if (
        ctx.user.id !== input.patientId &&
        ctx.user.role !== "psychiatrist" &&
        ctx.user.role !== "admin"
      ) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Cannot access other patient's labs",
        });
      }

      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database connection failed' });
      const patientLabs = await db
        .select()
        .from(labs)
        .where(eq(labs.patientId, input.patientId));

      return patientLabs;
    }),

  /**
   * Update lab status
   */
  updateLabStatus: protectedProcedure
    .input(
      z.object({
        labId: z.number(),
        status: z.enum(["pending", "completed", "abnormal"]),
        resultDate: z.date().optional(),
        results: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }: any) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database connection failed' });
      const lab = await db.select().from(labs).where(eq(labs.id, input.labId));

      if (!lab.length) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Lab not found",
        });
      }

      if (
        lab[0].psychiatristId !== ctx.user.id &&
        ctx.user.role !== "admin"
      ) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Cannot update this lab",
        });
      }

      await db
        .update(labs)
        .set({
          status: input.status,
          resultDate: input.resultDate,
          results: input.results,
        })
        .where(eq(labs.id, input.labId));

      return { success: true };
    }),

  // ─── Prescriptions ────────────────────────────────────────────────────────

  /**
   * Submit a prescription (provider only)
   */
  submitPrescription: protectedProcedure
    .input(
      z.object({
        patientId: z.number(),
        appointmentId: z.number().optional(),
        medicationName: z.string().min(1),
        dosage: z.string().min(1),
        frequency: z.string().min(1),
        duration: z.string().min(1),
        instructions: z.string().optional(),
        refills: z.number().default(0),
        prescriptionUrl: z.string().optional(),
        fileKey: z.string().optional(),
        expiryDate: z.date().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }: any) => {
      if (ctx.user.role !== "psychiatrist" && ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only providers can submit prescriptions",
        });
      }

      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database connection failed' });
      const result = await db.insert(prescriptions).values({
        patientId: input.patientId,
        psychiatristId: ctx.user.id,
        appointmentId: input.appointmentId,
        medicationName: input.medicationName,
        dosage: input.dosage,
        frequency: input.frequency,
        duration: input.duration,
        instructions: input.instructions,
        refills: input.refills,
        prescriptionUrl: input.prescriptionUrl,
        fileKey: input.fileKey,
        expiryDate: input.expiryDate,
        notes: input.notes,
      });

      return { success: true };
    }),

  /**
   * Get patient's prescriptions
   */
  getPatientPrescriptions: protectedProcedure
    .input(z.object({ patientId: z.number() }))
    .query(async ({ ctx, input }: any) => {
      if (
        ctx.user.id !== input.patientId &&
        ctx.user.role !== "psychiatrist" &&
        ctx.user.role !== "admin"
      ) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Cannot access other patient's prescriptions",
        });
      }

      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database connection failed' });
      const patientPrescriptions = await db
        .select()
        .from(prescriptions)
        .where(eq(prescriptions.patientId, input.patientId));

      return patientPrescriptions;
    }),

  /**
   * Update prescription status
   */
  updatePrescriptionStatus: protectedProcedure
    .input(
      z.object({
        prescriptionId: z.number(),
        status: z.enum(["active", "completed", "cancelled"]),
      })
    )
    .mutation(async ({ ctx, input }: any) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database connection failed' });
      const prescription = await db
        .select()
        .from(prescriptions)
        .where(eq(prescriptions.id, input.prescriptionId));

      if (!prescription.length) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Prescription not found",
        });
      }

      if (
        prescription[0].psychiatristId !== ctx.user.id &&
        ctx.user.role !== "admin"
      ) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Cannot update this prescription",
        });
      }

      await db
        .update(prescriptions)
        .set({ status: input.status })
        .where(eq(prescriptions.id, input.prescriptionId));

      return { success: true };
    }),

  /**
   * Get active prescriptions for patient
   */
  getActivePrescriptions: protectedProcedure
    .input(z.object({ patientId: z.number() }))
    .query(async ({ ctx, input }: any) => {
      if (
        ctx.user.id !== input.patientId &&
        ctx.user.role !== "psychiatrist" &&
        ctx.user.role !== "admin"
      ) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Cannot access other patient's prescriptions",
        });
      }

      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database connection failed' });
      const activePrescriptions = await db
        .select()
        .from(prescriptions)
        .where(
          and(
            eq(prescriptions.patientId, input.patientId),
            eq(prescriptions.status, "active")
          )
        );

      return activePrescriptions;
    }),
});
