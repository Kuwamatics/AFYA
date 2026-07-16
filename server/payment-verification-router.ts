import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";

export const paymentVerificationRouter = router({
  // Get payment status for an appointment
  getPaymentStatus: protectedProcedure
    .input(z.object({ appointmentId: z.number() }))
    .query(async ({ input }) => {
      const payment = await db.getPaymentByAppointmentId(input.appointmentId);

      if (!payment) {
        return { status: "not_initiated", payment: null };
      }

      return {
        status: payment.status,
        payment: {
          id: payment.id,
          amount: payment.amount,
          currency: payment.currency,
          method: payment.method,
          status: payment.status,
          transactionRef: payment.transactionRef,
          mpesaPhone: payment.mpesaPhone,
          cardLast4: payment.cardLast4,
          paidAt: payment.paidAt,
          createdAt: payment.createdAt,
        },
      };
    }),

  // Get all payments for a patient
  getPatientPayments: protectedProcedure
    .query(async ({ ctx }) => {
      const payments = await db.getPatientPayments(ctx.user!.id);

      return payments.map((p: any) => ({
        id: p.id,
        appointmentId: p.appointmentId,
        amount: p.amount,
        currency: p.currency,
        method: p.method,
        status: p.status,
        transactionRef: p.transactionRef,
        paidAt: p.paidAt,
        createdAt: p.createdAt,
      }));
    }),

  // Verify M-Pesa payment
  verifyMpesaPayment: protectedProcedure
    .input(
      z.object({
        appointmentId: z.number(),
        transactionRef: z.string(),
        mpesaPhone: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const payment = await db.getPaymentByAppointmentId(input.appointmentId);

      if (!payment) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Payment not found for this appointment",
        });
      }

      // Update payment status
      await db.updatePayment(payment.id, {
        status: "completed",
        transactionRef: input.transactionRef,
        mpesaPhone: input.mpesaPhone,
        paidAt: new Date(),
      });

      return {
        success: true,
        message: "Payment verified successfully",
        status: "completed",
      };
    }),

  // Get payment summary
  getPaymentSummary: protectedProcedure.query(async ({ ctx }) => {
    const payments = await db.getPatientPayments(ctx.user!.id);

    const completed = payments.filter((p: any) => p.status === "completed");
    const pending = payments.filter((p: any) => p.status === "pending");
    const failed = payments.filter((p: any) => p.status === "failed");

    const totalPaid = completed.reduce((sum: number, p: any) => sum + Number(p.amount), 0);
    const totalPending = pending.reduce((sum: number, p: any) => sum + Number(p.amount), 0);

    return {
      totalPayments: payments.length,
      completedPayments: completed.length,
      pendingPayments: pending.length,
      failedPayments: failed.length,
      totalPaid: totalPaid.toFixed(2),
      totalPending: totalPending.toFixed(2),
      lastPayment: completed.length > 0 ? completed[0].paidAt : null,
    };
  }),

  // Get payment receipt
  getPaymentReceipt: protectedProcedure
    .input(z.object({ paymentId: z.number() }))
    .query(async ({ input, ctx }) => {
      const payments = await db.getPatientPayments(ctx.user!.id);
      const payment = payments.find((p: any) => p.id === input.paymentId);

      if (!payment) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You don't have access to this payment",
        });
      }

      const appointment = await db.getAppointmentById(payment.appointmentId);

      return {
        receiptNumber: `RCP-${payment.id}-${payment.createdAt?.getTime()}`,
        paymentId: payment.id,
        amount: payment.amount,
        currency: payment.currency,
        method: payment.method,
        status: payment.status,
        transactionRef: payment.transactionRef,
        appointmentDate: appointment?.scheduledAt,
        paidAt: payment.paidAt,
        createdAt: payment.createdAt,
      };
    }),
});
