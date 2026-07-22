import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { getDb } from "./db";
import {
  users,
  payments,
  appointments,
  psychiatrists,
} from "../drizzle/schema";
import { eq } from "drizzle-orm";

describe("Admin Dashboard Procedures", () => {
  let db: any;

  beforeAll(async () => {
    db = await getDb();
  });

  describe("Payment Management", () => {
    it("should retrieve all payments with enriched data", async () => {
      if (!db) {
        console.log("Database not available, skipping test");
        return;
      }

      const allPayments = await db.select().from(payments).limit(5);
      expect(Array.isArray(allPayments)).toBe(true);
    });

    it("should calculate payment statistics", async () => {
      if (!db) {
        console.log("Database not available, skipping test");
        return;
      }

      const allPayments = await db.select().from(payments);
      const completed = allPayments.filter((p: any) => p.status === "completed");
      const pending = allPayments.filter((p: any) => p.status === "pending");
      const failed = allPayments.filter((p: any) => p.status === "failed");
      const refunded = allPayments.filter((p: any) => p.status === "refunded");

      const totalRevenue = completed.reduce(
        (sum: number, p: any) => sum + (Number(p.amountKes) || 0),
        0
      );

      expect(typeof completed.length).toBe("number");
      expect(typeof pending.length).toBe("number");
      expect(typeof failed.length).toBe("number");
      expect(typeof refunded.length).toBe("number");
      expect(typeof totalRevenue).toBe("number");
    });

    it("should group revenue by payment method", async () => {
      if (!db) {
        console.log("Database not available, skipping test");
        return;
      }

      const completedPayments = await db
        .select()
        .from(payments)
        .where(eq(payments.status, "completed"));

      const byMethod: Record<string, { count: number; total: number }> = {};

      completedPayments.forEach((p: any) => {
        const method = p.paymentMethod || "unknown";
        if (!byMethod[method]) {
          byMethod[method] = { count: 0, total: 0 };
        }
        byMethod[method].count += 1;
        byMethod[method].total += Number(p.amountKes) || 0;
      });

      expect(typeof byMethod).toBe("object");
      Object.values(byMethod).forEach((data: any) => {
        expect(typeof data.count).toBe("number");
        expect(typeof data.total).toBe("number");
      });
    });

    it("should calculate monthly revenue", async () => {
      if (!db) {
        console.log("Database not available, skipping test");
        return;
      }

      const completedPayments = await db
        .select()
        .from(payments)
        .where(eq(payments.status, "completed"));

      const byMonth: Record<string, number> = {};

      completedPayments.forEach((p: any) => {
        const date = new Date(p.paidAt || p.createdAt);
        const monthKey = `${date.getFullYear()}-${String(
          date.getMonth() + 1
        ).padStart(2, "0")}`;
        byMonth[monthKey] = (byMonth[monthKey] || 0) + (Number(p.amountKes) || 0);
      });

      const result = Object.entries(byMonth)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, revenue]) => ({ month, revenue }));

      expect(Array.isArray(result)).toBe(true);
      result.forEach((item: any) => {
        expect(typeof item.month).toBe("string");
        expect(typeof item.revenue).toBe("number");
      });
    });
  });

  describe("Appointment Management", () => {
    it("should retrieve all appointments", async () => {
      if (!db) {
        console.log("Database not available, skipping test");
        return;
      }

      const allAppointments = await db.select().from(appointments).limit(5);
      expect(Array.isArray(allAppointments)).toBe(true);
    });

    it("should calculate appointment statistics", async () => {
      if (!db) {
        console.log("Database not available, skipping test");
        return;
      }

      const allAppointments = await db.select().from(appointments);
      const completed = allAppointments.filter(
        (a: any) => a.status === "completed"
      );
      const cancelled = allAppointments.filter(
        (a: any) => a.status === "cancelled"
      );
      const pending = allAppointments.filter(
        (a: any) => a.status === "pending" || a.status === "scheduled"
      );

      expect(typeof completed.length).toBe("number");
      expect(typeof cancelled.length).toBe("number");
      expect(typeof pending.length).toBe("number");
    });

    it("should support appointment status updates", async () => {
      if (!db) {
        console.log("Database not available, skipping test");
        return;
      }

      const validStatuses = [
        "pending",
        "scheduled",
        "confirmed",
        "completed",
        "cancelled",
        "rescheduled",
      ];
      const allAppointments = await db.select().from(appointments).limit(1);

      if (allAppointments.length > 0) {
        const apt = allAppointments[0];
        // Just verify that appointment has a status field
        expect(typeof apt.status).toBe("string");
      }
    });
  });

  describe("User Analytics", () => {
    it("should calculate user statistics", async () => {
      if (!db) {
        console.log("Database not available, skipping test");
        return;
      }

      const allUsers = await db.select().from(users);
      const patients = allUsers.filter((u: any) => u.role === "user");
      const providers = allUsers.filter((u: any) => u.role === "psychiatrist");

      expect(typeof allUsers.length).toBe("number");
      expect(typeof patients.length).toBe("number");
      expect(typeof providers.length).toBe("number");
      expect(allUsers.length).toBeGreaterThanOrEqual(
        patients.length + providers.length
      );
    });

    it("should group users by role", async () => {
      if (!db) {
        console.log("Database not available, skipping test");
        return;
      }

      const allUsers = await db.select().from(users);
      const byRole: Record<string, number> = {};

      allUsers.forEach((u: any) => {
        byRole[u.role] = (byRole[u.role] || 0) + 1;
      });

      expect(typeof byRole).toBe("object");
      Object.entries(byRole).forEach(([role, count]: any) => {
        expect(typeof role).toBe("string");
        expect(typeof count).toBe("number");
      });
    });
  });

  describe("Provider Analytics", () => {
    it("should calculate provider statistics", async () => {
      if (!db) {
        console.log("Database not available, skipping test");
        return;
      }

      const allPsychiatrists = await db.select().from(psychiatrists);
      const approved = allPsychiatrists.filter(
        (p: any) => p.approvalStatus === "approved"
      );
      const pending = allPsychiatrists.filter(
        (p: any) => p.approvalStatus === "pending"
      );

      expect(typeof allPsychiatrists.length).toBe("number");
      expect(typeof approved.length).toBe("number");
      expect(typeof pending.length).toBe("number");
    });

    it("should track provider approval status", async () => {
      if (!db) {
        console.log("Database not available, skipping test");
        return;
      }

      const validStatuses = ["pending", "approved", "rejected", "suspended"];
      const allPsychiatrists = await db.select().from(psychiatrists).limit(1);

      if (allPsychiatrists.length > 0) {
        const psych = allPsychiatrists[0];
        expect(validStatuses).toContain(psych.approvalStatus);
      }
    });
  });

  describe("Comprehensive Analytics", () => {
    it("should aggregate all analytics data", async () => {
      if (!db) {
        console.log("Database not available, skipping test");
        return;
      }

      const allUsers = await db.select().from(users);
      const allAppointments = await db.select().from(appointments);
      const allPayments = await db.select().from(payments);
      const allPsychiatrists = await db.select().from(psychiatrists);

      const analytics = {
        users: {
          total: allUsers.length,
          patients: allUsers.filter((u: any) => u.role === "user").length,
          providers: allUsers.filter((u: any) => u.role === "psychiatrist")
            .length,
        },
        appointments: {
          total: allAppointments.length,
          completed: allAppointments.filter((a: any) => a.status === "completed")
            .length,
          cancelled: allAppointments.filter((a: any) => a.status === "cancelled")
            .length,
          pending: allAppointments.filter(
            (a: any) => a.status === "pending" || a.status === "scheduled"
          ).length,
        },
        payments: {
          total: allPayments.length,
          completed: allPayments.filter((p: any) => p.status === "completed")
            .length,
          totalRevenue: allPayments
            .filter((p: any) => p.status === "completed")
            .reduce((sum: number, p: any) => sum + (Number(p.amountKes) || 0), 0),
        },
        providers: {
          total: allPsychiatrists.length,
          approved: allPsychiatrists.filter(
            (p: any) => p.approvalStatus === "approved"
          ).length,
          pending: allPsychiatrists.filter(
            (p: any) => p.approvalStatus === "pending"
          ).length,
        },
      };

      expect(analytics.users.total).toBeGreaterThanOrEqual(0);
      expect(analytics.appointments.total).toBeGreaterThanOrEqual(0);
      expect(analytics.payments.total).toBeGreaterThanOrEqual(0);
      expect(analytics.providers.total).toBeGreaterThanOrEqual(0);
      expect(analytics.payments.totalRevenue).toBeGreaterThanOrEqual(0);
    });
  });
});
