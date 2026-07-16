import { router, adminProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";

export const adminRouter = router({
  // ============ USER MANAGEMENT ============
  getAllUsers: adminProcedure.query(async () => {
    const users = await db.getAllUsers();
    return users.map((u: any) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role,
      createdAt: u.createdAt,
      updatedAt: u.updatedAt,
    }));
  }),

  getUserById: adminProcedure
    .input(z.object({ userId: z.number() }))
    .query(async ({ input }) => {
      const user = await db.getUserById(input.userId);
      if (!user) {
        throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
      }
      return user;
    }),

  updateUserRole: adminProcedure
    .input(z.object({ userId: z.number(), role: z.enum(["user", "admin", "psychiatrist"]) }))
    .mutation(async ({ input }) => {
      await db.updateUserProfile(input.userId, { role: input.role });
      return { success: true, message: `User role updated to ${input.role}` };
    }),

  deactivateUser: adminProcedure
    .input(z.object({ userId: z.number() }))
    .mutation(async ({ input }) => {
      await db.deactivateUser(input.userId, false);
      return { success: true, message: "User deactivated successfully" };
    }),

  // ============ APPOINTMENT MANAGEMENT ============
  getAllAppointments: adminProcedure.query(async () => {
    const appointments = await db.getAllAppointments();
    return appointments.map((a: any) => ({
      id: a.id,
      patientId: a.patientId,
      psychiatristId: a.psychiatristId,
      scheduledAt: a.scheduledAt,
      duration: a.duration,
      status: a.status,
      visitMode: a.visitMode,
      createdAt: a.createdAt,
    }));
  }),

  getAppointmentById: adminProcedure
    .input(z.object({ appointmentId: z.number() }))
    .query(async ({ input }) => {
      const appointment = await db.getAppointmentById(input.appointmentId);
      if (!appointment) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Appointment not found",
        });
      }
      return appointment;
    }),

  cancelAppointment: adminProcedure
    .input(
      z.object({
        appointmentId: z.number(),
        reason: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      await db.updateAppointment(input.appointmentId, {
        status: "cancelled",
      });
      return { success: true, message: "Appointment cancelled" };
    }),

  rescheduleAppointment: adminProcedure
    .input(
      z.object({
        appointmentId: z.number(),
        newDate: z.date(),
      })
    )
    .mutation(async ({ input }) => {
      await db.updateAppointment(input.appointmentId, {
        scheduledAt: input.newDate,
      });
      return { success: true, message: "Appointment rescheduled" };
    }),

  // ============ PAYMENT MANAGEMENT ============
  updatePaymentStatus: adminProcedure
    .input(
      z.object({
        paymentId: z.number(),
        status: z.enum(["pending", "completed", "failed", "refunded"]),
      })
    )
    .mutation(async ({ input }) => {
      await db.updatePayment(input.paymentId, { status: input.status });
      return { success: true, message: `Payment status updated to ${input.status}` };
    }),

  refundPayment: adminProcedure
    .input(z.object({ paymentId: z.number() }))
    .mutation(async ({ input }) => {
      await db.updatePayment(input.paymentId, { status: "refunded" });
      return { success: true, message: "Payment refunded" };
    }),

  // ============ ANALYTICS ============
  getDashboardStats: adminProcedure.query(async () => {
    const users = await db.getAllUsers();
    const appointments = await db.getAllAppointments() || [];
    const psychiatrists = await db.getAllPsychiatrists();

    const totalUsers = users.length;
    const totalPatients = users.filter((u: any) => u.role === "user").length;
    const totalProviders = psychiatrists.length;

    const totalAppointments = appointments.length;
    const completedAppointments = appointments.filter(
      (a: any) => a.status === "completed"
    ).length;
    const cancelledAppointments = appointments.filter(
      (a: any) => a.status === "cancelled"
    ).length;

    return {
      users: {
        total: totalUsers,
        patients: totalPatients,
        providers: totalProviders,
      },
      appointments: {
        total: totalAppointments,
        completed: completedAppointments,
        cancelled: cancelledAppointments,
        pending: totalAppointments - completedAppointments - cancelledAppointments,
      },
    };
  }),

  getAppointmentStats: adminProcedure.query(async () => {
    const appointments = await db.getAllAppointments() || [];

    const byStatus = {
      completed: appointments.filter((a: any) => a.status === "completed").length,
      pending: appointments.filter((a: any) => a.status === "pending").length,
      cancelled: appointments.filter((a: any) => a.status === "cancelled").length,
      rescheduled: appointments.filter((a: any) => a.status === "rescheduled").length,
    };

    const byVisitMode = {
      telehealth: appointments.filter((a: any) => a.visitMode === "telehealth").length,
      inPerson: appointments.filter((a: any) => a.visitMode === "in-person").length,
    };

    return { byStatus, byVisitMode };
  }),

    getUserStats: adminProcedure.query(async () => {
    const users = await db.getAllUsers();
    const byRole = {
      patients: users.filter((u: any) => u.role === "user").length,
      providers: users.filter((u: any) => u.role === "psychiatrist").length,
      admins: users.filter((u: any) => u.role === "admin").length,
    };
    return { byRole, total: users.length };
  }),

  // ============ PATIENT BLOCKING/SUSPENSION ============
  blockPatient: adminProcedure
    .input(
      z.object({
        userId: z.number(),
        reason: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const user = await db.getUserById(input.userId);
      if (!user) {
        throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
      }
      if (user.role !== "user") {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Can only block patient accounts",
        });
      }
      // Suspend the user (block them)
      await db.updateUserProfile(input.userId, {
        isSuspended: true,
        suspensionReason: input.reason || "Payment issue",
        suspendedAt: new Date(),
      });
      return { success: true, message: `Patient ${user.email} has been blocked for: ${input.reason || "Payment issue"}` };
    }),

  unblockPatient: adminProcedure
    .input(z.object({ userId: z.number() }))
    .mutation(async ({ input }) => {
      const user = await db.getUserById(input.userId);
      if (!user) {
        throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
      }
      // Reactivate the user
      await db.updateUserProfile(input.userId, {
        isSuspended: false,
        suspensionReason: null,
        suspendedAt: null,
      });
      return { success: true, message: `Patient ${user.email} has been unblocked` };
    }),

  getBlockedPatients: adminProcedure.query(async () => {
    const users = await db.getAllUsers();
    return users
      .filter((u: any) => u.isSuspended === true && u.role === "user")
      .map((u: any) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        reason: u.suspensionReason,
        blockedAt: u.suspendedAt,
      }));
  }),
});
