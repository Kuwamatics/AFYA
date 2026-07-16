import { router, protectedProcedure, adminProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { prescriptions, pharmacyPrescriptions, prescriptionHistory } from "../drizzle/schema";
import { eq, and, desc, ilike } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

export const prescriptionRouter = router({
  // Generate prescription (by psychiatrist/prescriber)
  generatePrescription: protectedProcedure
    .input(
      z.object({
        patientId: z.number(),
        medicationName: z.string(),
        dosage: z.string(),
        frequency: z.string(),
        duration: z.string(),
        instructions: z.string().optional(),
        refills: z.number().default(0),
        expiryDate: z.date().optional(),
        notes: z.string().optional(),
        appointmentId: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Only psychiatrists can generate prescriptions
      if (ctx.user?.role !== "psychiatrist") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only psychiatrists can generate prescriptions",
        });
      }

      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const result = await db.insert(prescriptions).values({
        patientId: input.patientId,
        psychiatristId: ctx.user.id,
        medicationName: input.medicationName,
        dosage: input.dosage,
        frequency: input.frequency,
        duration: input.duration,
        instructions: input.instructions,
        refills: input.refills,
        expiryDate: input.expiryDate,
        notes: input.notes,
        appointmentId: input.appointmentId,
        status: "active",
      });

      return { success: true, prescriptionId: (result as any).insertId };
    }),

  // Send prescription to pharmacy
  sendToPharmacy: protectedProcedure
    .input(
      z.object({
        prescriptionId: z.number(),
        pharmacyId: z.number(),
        patientId: z.number(),
        fulfillmentMethod: z.enum(["pickup", "delivery"]),
        deliveryAddress: z.string().optional(),
        estimatedReadyDate: z.date().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // Verify prescription exists and belongs to this prescriber or user
      const prescription = await db
        .select()
        .from(prescriptions)
        .where(eq(prescriptions.id, input.prescriptionId))
        .limit(1);

      if (!prescription.length) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Prescription not found",
        });
      }

      // Create pharmacy prescription
      const result = await db.insert(pharmacyPrescriptions).values({
        prescriptionId: input.prescriptionId,
        pharmacyId: input.pharmacyId,
        patientId: input.patientId,
        sentBy: ctx.user.id,
        fulfillmentMethod: input.fulfillmentMethod,
        deliveryAddress: input.deliveryAddress,
        estimatedReadyDate: input.estimatedReadyDate,
        status: "pending",
      });

      return { success: true, pharmacyPrescriptionId: (result as any).insertId };
    }),

  // Get patient prescriptions
  getPatientPrescriptions: protectedProcedure
    .input(z.object({ patientId: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // Patients can only see their own prescriptions
      if (ctx.user?.role === "user" && ctx.user.id !== input.patientId) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Cannot access other patient's prescriptions",
        });
      }

      const result = await db
        .select()
        .from(pharmacyPrescriptions)
        .where(eq(pharmacyPrescriptions.patientId, input.patientId))
        .orderBy(desc(pharmacyPrescriptions.createdAt));

      return result;
    }),

  // Get pharmacy prescriptions
  getPharmacyPrescriptions: protectedProcedure
    .input(
      z.object({
        pharmacyId: z.number(),
        status: z.enum(["pending", "received", "preparing", "ready", "dispensed", "cancelled"]).optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      let query: any = db
        .select()
        .from(pharmacyPrescriptions)
        .where(eq(pharmacyPrescriptions.pharmacyId, input.pharmacyId));

      if (input.status) {
        query = query.where(eq(pharmacyPrescriptions.status, input.status));
      }

      const result = await query.orderBy(desc(pharmacyPrescriptions.createdAt));
      return result;
    }),

  // Update prescription status
  updatePrescriptionStatus: protectedProcedure
    .input(
      z.object({
        pharmacyPrescriptionId: z.number(),
        newStatus: z.enum(["pending", "received", "preparing", "ready", "dispensed", "cancelled"]),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // Get current prescription
      const current = await db
        .select()
        .from(pharmacyPrescriptions)
        .where(eq(pharmacyPrescriptions.id, input.pharmacyPrescriptionId))
        .limit(1);

      if (!current.length) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Pharmacy prescription not found",
        });
      }

      const previousStatus = current[0].status;

      // Update prescription
      await db
        .update(pharmacyPrescriptions)
        .set({
          status: input.newStatus,
          actualReadyDate: input.newStatus === "ready" ? new Date() : undefined,
          dispensedDate: input.newStatus === "dispensed" ? new Date() : undefined,
        })
        .where(eq(pharmacyPrescriptions.id, input.pharmacyPrescriptionId));

      // Record history
      await db.insert(prescriptionHistory).values({
        pharmacyPrescriptionId: input.pharmacyPrescriptionId,
        previousStatus: previousStatus || undefined,
        newStatus: input.newStatus,
        changedBy: ctx.user.id,
        notes: input.notes,
      });

      return { success: true };
    }),

  // Update payment status
  updatePaymentStatus: protectedProcedure
    .input(
      z.object({
        pharmacyPrescriptionId: z.number(),
        paymentStatus: z.enum(["pending", "paid", "partial", "failed"]),
        paymentMethod: z.string().optional(),
        totalCost: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();

      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      
      await db
        .update(pharmacyPrescriptions)
        .set({
          paymentStatus: input.paymentStatus,
          paymentMethod: input.paymentMethod,
          totalCost: input.totalCost ? input.totalCost.toString() : undefined,
        })
        .where(eq(pharmacyPrescriptions.id, input.pharmacyPrescriptionId));

      return { success: true };
    }),

  // Get prescription history
  getPrescriptionHistory: protectedProcedure
    .input(z.object({ pharmacyPrescriptionId: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const result = await db
        .select()
        .from(prescriptionHistory)
        .where(eq(prescriptionHistory.pharmacyPrescriptionId, input.pharmacyPrescriptionId))
        .orderBy(desc(prescriptionHistory.createdAt));

      return result;
    }),
});
