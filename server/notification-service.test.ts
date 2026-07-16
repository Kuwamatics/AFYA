import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the notifications module before importing the router
vi.mock("./notifications", () => ({
  getUserNotificationPreferences: vi.fn().mockResolvedValue({
    emailEnabled: true,
    whatsappEnabled: true,
    smsEnabled: false,
    appointmentBooked: true,
    appointmentCancelled: true,
    appointmentReminder: true,
    paymentReceived: true,
    paymentFailed: true,
    accountUpdates: true,
    promotions: false,
  }),
  upsertNotificationPreferences: vi.fn().mockResolvedValue({
    emailEnabled: false,
    whatsappEnabled: true,
    smsEnabled: false,
    appointmentBooked: true,
    appointmentCancelled: true,
    appointmentReminder: true,
    paymentReceived: true,
    paymentFailed: true,
    accountUpdates: true,
    promotions: false,
  }),
  getNotificationHistory: vi.fn().mockResolvedValue([]),
  sendNotification: vi.fn().mockResolvedValue(undefined),
  notifyAppointmentBooked: vi.fn().mockResolvedValue(undefined),
  notifyAppointmentCancelled: vi.fn().mockResolvedValue(undefined),
  notifyPaymentReceived: vi.fn().mockResolvedValue(undefined),
  notifyPaymentFailed: vi.fn().mockResolvedValue(undefined),
  notifyAccountBlocked: vi.fn().mockResolvedValue(undefined),
  notifyProviderApproved: vi.fn().mockResolvedValue(undefined),
  notifyAppointmentReminder: vi.fn().mockResolvedValue(undefined),
  notifyManagement: vi.fn().mockResolvedValue(undefined),
}));

import { notificationServiceRouter } from "./notification-service";
import * as notifications from "./notifications";

describe("Notification Service Router", () => {
  const mockContext = {
    user: { id: 1, email: "test@example.com", role: "user" as const, name: "Test User" },
  };

  const adminContext = {
    user: { id: 99, email: "admin@example.com", role: "admin" as const, name: "Admin" },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Notification Preferences", () => {
    it("should get notification preferences with correct shape", async () => {
      const caller = notificationServiceRouter.createCaller(mockContext);
      const result = await caller.getNotificationPreferences();

      expect(result).toHaveProperty("emailEnabled", true);
      expect(result).toHaveProperty("whatsappEnabled", true);
      expect(result).toHaveProperty("smsEnabled", false);
      expect(result).toHaveProperty("appointmentBooked", true);
      expect(result).toHaveProperty("appointmentCancelled", true);
      expect(result).toHaveProperty("appointmentReminder", true);
      expect(result).toHaveProperty("paymentReceived", true);
      expect(result).toHaveProperty("paymentFailed", true);
      expect(result).toHaveProperty("accountUpdates", true);
      expect(result).toHaveProperty("promotions", false);
      expect(result).toHaveProperty("userId", 1);
    });

    it("should update notification preferences", async () => {
      const caller = notificationServiceRouter.createCaller(mockContext);
      const result = await caller.updateNotificationPreferences({
        emailEnabled: false,
        whatsappEnabled: true,
      });

      expect(result.success).toBe(true);
      expect(result.message).toContain("updated");
      expect(notifications.upsertNotificationPreferences).toHaveBeenCalledWith(1, {
        emailEnabled: false,
        whatsappEnabled: true,
      });
    });

    it("should toggle individual event preferences", async () => {
      const caller = notificationServiceRouter.createCaller(mockContext);
      const result = await caller.updateNotificationPreferences({
        promotions: true,
        appointmentReminder: false,
      });

      expect(result.success).toBe(true);
      expect(notifications.upsertNotificationPreferences).toHaveBeenCalledWith(1, {
        promotions: true,
        appointmentReminder: false,
      });
    });
  });

  describe("Appointment Reminders", () => {
    it("should schedule appointment reminder", async () => {
      const caller = notificationServiceRouter.createCaller(mockContext);
      const result = await caller.scheduleAppointmentReminder({
        appointmentId: 123,
        reminderType: "24h",
      });

      expect(result.success).toBe(true);
      expect(result.appointmentId).toBe(123);
      expect(result.message).toContain("24h");
    });

    it("should send appointment reminder via multi-channel", async () => {
      const caller = notificationServiceRouter.createCaller(mockContext);
      const result = await caller.sendAppointmentReminder({
        appointmentId: 123,
        patientEmail: "patient@example.com",
        patientPhone: "+254712345678",
        patientName: "John Doe",
        psychiatristName: "Dr. Smith",
        appointmentTime: new Date("2026-05-13T14:00:00"),
        visitMode: "telehealth",
      });

      expect(result.success).toBe(true);
      expect(result.appointmentId).toBe(123);
      expect(notifications.notifyAppointmentReminder).toHaveBeenCalledWith(
        expect.objectContaining({
          patientId: 1,
          patientEmail: "patient@example.com",
          patientPhone: "+254712345678",
          patientName: "John Doe",
          providerName: "Dr. Smith",
        })
      );
    });

    it("should handle different reminder types", async () => {
      const caller = notificationServiceRouter.createCaller(mockContext);

      for (const reminderType of ["24h", "1h", "15m"] as const) {
        const result = await caller.scheduleAppointmentReminder({
          appointmentId: 123,
          reminderType,
        });

        expect(result.success).toBe(true);
        expect(result.message).toContain(reminderType);
      }
    });
  });

  describe("Payment Notifications", () => {
    it("should send payment confirmation via multi-channel", async () => {
      const caller = notificationServiceRouter.createCaller(mockContext);
      const result = await caller.sendPaymentConfirmation({
        paymentId: 456,
        userEmail: "patient@example.com",
        userPhone: "+254712345678",
        userName: "John Doe",
        amount: 5000,
        method: "M-Pesa",
        appointmentId: 123,
        providerName: "Dr. Smith",
        providerId: 2,
        providerEmail: "dr@example.com",
      });

      expect(result.success).toBe(true);
      expect(result.paymentId).toBe(456);
      expect(notifications.notifyPaymentReceived).toHaveBeenCalledWith(
        expect.objectContaining({
          patientId: 1,
          patientEmail: "patient@example.com",
          patientPhone: "+254712345678",
          amount: 5000,
          method: "M-Pesa",
          providerName: "Dr. Smith",
        })
      );
    });

    it("should send payment failure notification via multi-channel", async () => {
      const caller = notificationServiceRouter.createCaller(mockContext);
      const result = await caller.sendPaymentFailureNotification({
        paymentId: 456,
        userEmail: "patient@example.com",
        userPhone: "+254712345678",
        userName: "John Doe",
        amount: 5000,
        reason: "Insufficient funds",
        retryUrl: "https://example.com/retry",
      });

      expect(result.success).toBe(true);
      expect(result.paymentId).toBe(456);
      expect(notifications.notifyPaymentFailed).toHaveBeenCalledWith(
        expect.objectContaining({
          patientId: 1,
          patientEmail: "patient@example.com",
          patientPhone: "+254712345678",
          amount: 5000,
          reason: "Insufficient funds",
        })
      );
    });
  });

  describe("Lab & Prescription Notifications", () => {
    it("should send lab results notification via multi-channel", async () => {
      const caller = notificationServiceRouter.createCaller(mockContext);
      const result = await caller.sendLabResultsNotification({
        labId: 789,
        patientEmail: "patient@example.com",
        patientPhone: "+254712345678",
        patientName: "John Doe",
        labName: "Blood Test",
        status: "completed",
      });

      expect(result.success).toBe(true);
      expect(result.labId).toBe(789);
      expect(notifications.sendNotification).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 1,
          recipientType: "patient",
          eventType: "general",
          recipientEmail: "patient@example.com",
          recipientPhone: "+254712345678",
        })
      );
    });

    it("should send prescription notification via multi-channel", async () => {
      const caller = notificationServiceRouter.createCaller(mockContext);
      const result = await caller.sendPrescriptionNotification({
        prescriptionId: 999,
        patientEmail: "patient@example.com",
        patientName: "John Doe",
        medicationName: "Sertraline 50mg",
        pharmacyName: "Central Pharmacy",
      });

      expect(result.success).toBe(true);
      expect(result.prescriptionId).toBe(999);
      expect(notifications.sendNotification).toHaveBeenCalled();
    });
  });

  describe("Notification History", () => {
    it("should get notification history", async () => {
      const caller = notificationServiceRouter.createCaller(mockContext);
      const result = await caller.getNotificationHistory({
        limit: 20,
        offset: 0,
      });

      expect(result).toHaveProperty("notifications");
      expect(result).toHaveProperty("total");
      expect(result).toHaveProperty("limit", 20);
      expect(result).toHaveProperty("offset", 0);
      expect(notifications.getNotificationHistory).toHaveBeenCalledWith(1, 20);
    });

    it("should mark notification as read", async () => {
      const caller = notificationServiceRouter.createCaller(mockContext);
      const result = await caller.markNotificationAsRead({
        notificationId: 111,
      });

      expect(result.success).toBe(true);
      expect(result.notificationId).toBe(111);
    });

    it("should delete notification", async () => {
      const caller = notificationServiceRouter.createCaller(mockContext);
      const result = await caller.deleteNotification({
        notificationId: 111,
      });

      expect(result.success).toBe(true);
      expect(result.notificationId).toBe(111);
    });
  });

  describe("Custom Notifications (Admin Only)", () => {
    it("should allow admin to send custom notification", async () => {
      const caller = notificationServiceRouter.createCaller(adminContext);
      const result = await caller.sendCustomNotification({
        targetUserId: 5,
        subject: "Important Update",
        body: "Please check your account.",
        channels: ["email", "whatsapp"],
      });

      expect(result.success).toBe(true);
      expect(notifications.sendNotification).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 5,
          subject: "Important Update",
          body: "Please check your account.",
        })
      );
    });

    it("should reject custom notification from non-admin", async () => {
      const caller = notificationServiceRouter.createCaller(mockContext);
      await expect(
        caller.sendCustomNotification({
          targetUserId: 5,
          subject: "Test",
          body: "Test body",
          channels: ["email"],
        })
      ).rejects.toThrow("Only admins can send custom notifications");
    });
  });

  describe("Edge Cases", () => {
    it("should handle multiple reminders for same appointment", async () => {
      const caller = notificationServiceRouter.createCaller(mockContext);

      const results = await Promise.all([
        caller.scheduleAppointmentReminder({ appointmentId: 123, reminderType: "24h" }),
        caller.scheduleAppointmentReminder({ appointmentId: 123, reminderType: "1h" }),
        caller.scheduleAppointmentReminder({ appointmentId: 123, reminderType: "15m" }),
      ]);

      expect(results).toHaveLength(3);
      results.forEach((result) => {
        expect(result.success).toBe(true);
        expect(result.appointmentId).toBe(123);
      });
    });

    it("should handle payment notifications with and without retry URL", async () => {
      const caller = notificationServiceRouter.createCaller(mockContext);

      const result1 = await caller.sendPaymentFailureNotification({
        paymentId: 456,
        userEmail: "patient@example.com",
        userName: "John Doe",
        reason: "Card declined",
      });

      const result2 = await caller.sendPaymentFailureNotification({
        paymentId: 457,
        userEmail: "patient@example.com",
        userName: "Jane Doe",
        reason: "Insufficient funds",
        retryUrl: "https://example.com/retry",
      });

      expect(result1.success).toBe(true);
      expect(result2.success).toBe(true);
    });
  });
});
