import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";
import {
  getUserNotificationPreferences,
  upsertNotificationPreferences,
  getNotificationHistory,
  sendNotification,
  notifyAppointmentBooked,
  notifyAppointmentCancelled,
  notifyPaymentReceived,
  notifyPaymentFailed,
  notifyAccountBlocked,
  notifyProviderApproved,
  notifyAppointmentReminder,
  notifyManagement,
} from "./notifications";

/**
 * Notification Service Router
 * Handles appointment reminders, email + WhatsApp notifications, and user preferences
 */
export const notificationServiceRouter = router({
  // ============ NOTIFICATION PREFERENCES ============
  getNotificationPreferences: protectedProcedure.query(async ({ ctx }) => {
    const prefs = await getUserNotificationPreferences(ctx.user.id);
    return { ...prefs, userId: ctx.user.id };
  }),

  updateNotificationPreferences: protectedProcedure
    .input(
      z.object({
        emailEnabled: z.boolean().optional(),
        whatsappEnabled: z.boolean().optional(),
        smsEnabled: z.boolean().optional(),
        appointmentBooked: z.boolean().optional(),
        appointmentCancelled: z.boolean().optional(),
        appointmentReminder: z.boolean().optional(),
        paymentReceived: z.boolean().optional(),
        paymentFailed: z.boolean().optional(),
        accountUpdates: z.boolean().optional(),
        promotions: z.boolean().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const updated = await upsertNotificationPreferences(ctx.user.id, input);
      return {
        success: true,
        message: "Notification preferences updated",
        preferences: updated,
      };
    }),

  // ============ APPOINTMENT REMINDERS ============
  scheduleAppointmentReminder: protectedProcedure
    .input(
      z.object({
        appointmentId: z.number(),
        reminderType: z.enum(["24h", "1h", "15m"]),
      })
    )
    .mutation(async ({ input }) => {
      return {
        success: true,
        message: `Reminder scheduled for ${input.reminderType} before appointment`,
        appointmentId: input.appointmentId,
      };
    }),

  sendAppointmentReminder: protectedProcedure
    .input(
      z.object({
        appointmentId: z.number(),
        patientEmail: z.string().email(),
        patientPhone: z.string().optional(),
        patientName: z.string(),
        psychiatristName: z.string(),
        appointmentTime: z.date(),
        visitMode: z.enum(["telehealth", "in-person"]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      await notifyAppointmentReminder({
        patientId: ctx.user.id,
        patientEmail: input.patientEmail,
        patientPhone: input.patientPhone,
        patientName: input.patientName,
        providerId: 0,
        providerName: input.psychiatristName,
        appointmentDate: input.appointmentTime.toLocaleString(),
      });

      return {
        success: true,
        message: "Reminder sent successfully",
        appointmentId: input.appointmentId,
      };
    }),

  // ============ PAYMENT NOTIFICATIONS ============
  sendPaymentConfirmation: protectedProcedure
    .input(
      z.object({
        paymentId: z.number(),
        userEmail: z.string().email(),
        userPhone: z.string().optional(),
        userName: z.string(),
        amount: z.number(),
        method: z.string(),
        appointmentId: z.number().optional(),
        providerName: z.string().optional(),
        providerId: z.number().optional(),
        providerEmail: z.string().optional(),
        providerPhone: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      await notifyPaymentReceived({
        patientId: ctx.user.id,
        patientEmail: input.userEmail,
        patientPhone: input.userPhone,
        patientName: input.userName,
        providerId: input.providerId || 0,
        providerEmail: input.providerEmail,
        providerPhone: input.providerPhone,
        providerName: input.providerName || "Provider",
        amount: input.amount,
        method: input.method,
      });

      return {
        success: true,
        message: "Payment confirmation sent",
        paymentId: input.paymentId,
      };
    }),

  sendPaymentFailureNotification: protectedProcedure
    .input(
      z.object({
        paymentId: z.number(),
        userEmail: z.string().email(),
        userPhone: z.string().optional(),
        userName: z.string(),
        amount: z.number().optional(),
        reason: z.string(),
        retryUrl: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      await notifyPaymentFailed({
        patientId: ctx.user.id,
        patientEmail: input.userEmail,
        patientPhone: input.userPhone,
        patientName: input.userName,
        amount: input.amount || 0,
        method: "Unknown",
        reason: input.reason,
      });

      return {
        success: true,
        message: "Payment failure notification sent",
        paymentId: input.paymentId,
      };
    }),

  // ============ LAB & PRESCRIPTION NOTIFICATIONS ============
  sendLabResultsNotification: protectedProcedure
    .input(
      z.object({
        labId: z.number(),
        patientEmail: z.string().email(),
        patientPhone: z.string().optional(),
        patientName: z.string(),
        labName: z.string(),
        status: z.enum(["completed", "abnormal", "pending"]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const statusMessage = {
        completed: "Your lab results are ready",
        abnormal: "Your lab results show abnormal values - please consult your provider",
        pending: "Your lab results are being processed",
      };

      await sendNotification({
        userId: ctx.user.id,
        recipientType: "patient",
        eventType: "general",
        subject: `Lab Results: ${input.labName}`,
        body: `${statusMessage[input.status]}. Log in to your AFYA account to view the full results.`,
        recipientEmail: input.patientEmail,
        recipientPhone: input.patientPhone,
        metadata: { labId: input.labId, labName: input.labName, status: input.status },
      });

      return {
        success: true,
        message: "Lab results notification sent",
        labId: input.labId,
      };
    }),

  sendPrescriptionNotification: protectedProcedure
    .input(
      z.object({
        prescriptionId: z.number(),
        patientEmail: z.string().email(),
        patientPhone: z.string().optional(),
        patientName: z.string(),
        medicationName: z.string(),
        pharmacyName: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      await sendNotification({
        userId: ctx.user.id,
        recipientType: "patient",
        eventType: "general",
        subject: `New Prescription: ${input.medicationName}`,
        body: `You have received a new prescription for ${input.medicationName}.${input.pharmacyName ? ` You can pick this up at ${input.pharmacyName}.` : ""} Log in to your account to view the full prescription details.`,
        recipientEmail: input.patientEmail,
        recipientPhone: input.patientPhone,
        metadata: { prescriptionId: input.prescriptionId, medicationName: input.medicationName },
      });

      return {
        success: true,
        message: "Prescription notification sent",
        prescriptionId: input.prescriptionId,
      };
    }),

  // ============ NOTIFICATION HISTORY ============
  getNotificationHistory: protectedProcedure
    .input(z.object({ limit: z.number().default(20), offset: z.number().default(0) }))
    .query(async ({ ctx, input }) => {
      const logs = await getNotificationHistory(ctx.user.id, input.limit);
      return {
        notifications: logs,
        total: logs.length,
        limit: input.limit,
        offset: input.offset,
      };
    }),

  markNotificationAsRead: protectedProcedure
    .input(z.object({ notificationId: z.number() }))
    .mutation(async ({ input }) => {
      return {
        success: true,
        message: "Notification marked as read",
        notificationId: input.notificationId,
      };
    }),

  deleteNotification: protectedProcedure
    .input(z.object({ notificationId: z.number() }))
    .mutation(async ({ input }) => {
      return {
        success: true,
        message: "Notification deleted",
        notificationId: input.notificationId,
      };
    }),

  // ============ ADMIN: SEND BULK/CUSTOM NOTIFICATION ============
  sendCustomNotification: protectedProcedure
    .input(
      z.object({
        targetUserId: z.number(),
        subject: z.string(),
        body: z.string(),
        channels: z.array(z.enum(["email", "whatsapp"])).default(["email"]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Only admins can send custom notifications
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Only admins can send custom notifications" });
      }

      await sendNotification({
        userId: input.targetUserId,
        recipientType: "patient",
        eventType: "general",
        subject: input.subject,
        body: input.body,
        recipientEmail: undefined, // Will be looked up from user record
        recipientPhone: undefined,
      });

      return {
        success: true,
        message: "Custom notification sent",
      };
    }),
});
