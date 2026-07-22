import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  createAppointmentSchedulingMessage,
  createAppointmentConfirmationMessage,
  createProviderSelectionMessage,
  createVisitModeSelectionMessage,
  createActionButtonMessage,
  createErrorMessage,
  createInfoMessage,
  isAppointmentSchedulingMessage,
  isAppointmentConfirmationMessage,
  isProviderSelectionMessage,
  isVisitModeSelectionMessage,
  isActionButtonMessage,
  isErrorMessage,
  isInfoMessage,
} from "../shared/chatMessageTypes";

describe("Chat Appointment Scheduling Message Types", () => {
  describe("Message Creation Helpers", () => {
    it("should create appointment scheduling message", () => {
      const provider = {
        id: 1,
        name: "Dr. Smith",
        specialization: "Psychiatry",
        visitMode: "both" as const,
        location: "123 Main St",
      };

      const slots = [
        { date: "2026-05-15", time: "09:00", providerId: 1, isAvailable: true },
        { date: "2026-05-15", time: "10:00", providerId: 1, isAvailable: true },
      ];

      const message = createAppointmentSchedulingMessage(
        1,
        provider,
        slots,
        "Select your preferred appointment time"
      );

      expect(message.type).toBe("appointment_scheduling");
      expect(message.providerId).toBe(1);
      expect(message.slots).toHaveLength(2);
      expect(message.message).toContain("appointment time");
    });

    it("should create appointment confirmation message", () => {
      const provider = {
        id: 1,
        specialization: "Psychiatry",
        visitMode: "both" as const,
      };

      const message = createAppointmentConfirmationMessage(
        "2026-05-15",
        "09:00",
        provider,
        "video",
        "Your appointment is confirmed",
        123,
        ["Check your email for meeting link", "Join 5 minutes early"]
      );

      expect(message.type).toBe("appointment_confirmation");
      expect(message.date).toBe("2026-05-15");
      expect(message.time).toBe("09:00");
      expect(message.visitMode).toBe("video");
      expect(message.nextSteps).toHaveLength(2);
      expect(message.appointmentId).toBe(123);
    });

    it("should create provider selection message", () => {
      const providers = [
        {
          id: 1,
          name: "Dr. Smith",
          specialization: "Psychiatry",
          visitMode: "both" as const,
        },
        {
          id: 2,
          name: "Dr. Johnson",
          specialization: "Therapy",
          visitMode: "telehealth_only" as const,
        },
      ];

      const message = createProviderSelectionMessage(
        providers,
        "Choose a provider",
        true
      );

      expect(message.type).toBe("provider_selection");
      expect(message.providers).toHaveLength(2);
      expect(message.allowMultiSelect).toBe(true);
    });

    it("should create visit mode selection message", () => {
      const provider = {
        id: 1,
        specialization: "Psychiatry",
        visitMode: "both" as const,
      };

      const message = createVisitModeSelectionMessage(
        1,
        provider,
        "How would you like to meet?",
        ["video", "in_person"]
      );

      expect(message.type).toBe("visit_mode_selection");
      expect(message.availableModes).toHaveLength(2);
      expect(message.providerId).toBe(1);
    });

    it("should create action button message", () => {
      const message = createActionButtonMessage("What would you like to do?", [
        { id: "book", label: "Book Appointment", action: "book_appointment" },
        { id: "cancel", label: "Cancel", action: "cancel" },
      ]);

      expect(message.type).toBe("action_buttons");
      expect(message.actions).toHaveLength(2);
      expect(message.actions[0].action).toBe("book_appointment");
    });

    it("should create error message with recovery actions", () => {
      const message = createErrorMessage(
        "No available slots",
        "NO_SLOTS",
        [
          { id: "retry", label: "Try Again" },
          { id: "contact", label: "Contact Support" },
        ]
      );

      expect(message.type).toBe("error");
      expect(message.errorCode).toBe("NO_SLOTS");
      expect(message.recoveryActions).toHaveLength(2);
    });

    it("should create info message", () => {
      const message = createInfoMessage(
        "Appointment scheduled successfully",
        "check",
        true
      );

      expect(message.type).toBe("success");
      expect(message.icon).toBe("check");
    });
  });

  describe("Type Guards", () => {
    it("should identify appointment scheduling message", () => {
      const message = createAppointmentSchedulingMessage(
        1,
        {
          id: 1,
          specialization: "Psychiatry",
          visitMode: "both" as const,
        },
        [],
        "test"
      );

      expect(isAppointmentSchedulingMessage(message)).toBe(true);
      expect(isAppointmentConfirmationMessage(message)).toBe(false);
    });

    it("should identify appointment confirmation message", () => {
      const message = createAppointmentConfirmationMessage(
        "2026-05-15",
        "09:00",
        {
          id: 1,
          specialization: "Psychiatry",
          visitMode: "both" as const,
        },
        "video",
        "confirmed"
      );

      expect(isAppointmentConfirmationMessage(message)).toBe(true);
      expect(isAppointmentSchedulingMessage(message)).toBe(false);
    });

    it("should identify error message", () => {
      const message = createErrorMessage("Error occurred");

      expect(isErrorMessage(message)).toBe(true);
      expect(isInfoMessage(message)).toBe(false);
    });

    it("should identify info message", () => {
      const message = createInfoMessage("Info message");

      expect(isInfoMessage(message)).toBe(true);
      expect(isErrorMessage(message)).toBe(false);
    });
  });

  describe("Appointment Scheduling Flow Scenarios", () => {
    describe("Successful Booking Flow", () => {
      it("should complete full booking flow: select provider -> date -> time -> confirm", () => {
        // Step 1: Provider selection
        const providers = [
          {
            id: 1,
            name: "Dr. Smith",
            specialization: "Psychiatry",
            visitMode: "both" as const,
          },
        ];
        const providerMsg = createProviderSelectionMessage(
          providers,
          "Select a provider"
        );

        expect(isProviderSelectionMessage(providerMsg)).toBe(true);
        expect(providerMsg.providers).toHaveLength(1);

        // Step 2: Get available slots
        const slots = [
          { date: "2026-05-15", time: "09:00", providerId: 1, isAvailable: true },
          { date: "2026-05-15", time: "10:00", providerId: 1, isAvailable: true },
          { date: "2026-05-16", time: "14:00", providerId: 1, isAvailable: true },
        ];
        const slotsMsg = createAppointmentSchedulingMessage(
          1,
          providers[0],
          slots,
          "Select your preferred time"
        );

        expect(isAppointmentSchedulingMessage(slotsMsg)).toBe(true);
        expect(slotsMsg.slots).toHaveLength(3);

        // Step 3: Confirm appointment
        const selectedDate = "2026-05-15";
        const selectedTime = "09:00";
        const confirmMsg = createAppointmentConfirmationMessage(
          selectedDate,
          selectedTime,
          providers[0],
          "video",
          "Appointment confirmed!",
          123,
          ["Check your email", "Join 5 minutes early"]
        );

        expect(isAppointmentConfirmationMessage(confirmMsg)).toBe(true);
        expect(confirmMsg.appointmentId).toBe(123);
        expect(confirmMsg.nextSteps).toHaveLength(2);
      });

      it("should handle visit mode selection before booking", () => {
        const provider = {
          id: 1,
          name: "Dr. Smith",
          specialization: "Psychiatry",
          visitMode: "both" as const,
        };

        // Provider offers both visit modes
        const visitModeMsg = createVisitModeSelectionMessage(
          1,
          provider,
          "How would you like to meet?",
          ["video", "in_person"]
        );

        expect(isVisitModeSelectionMessage(visitModeMsg)).toBe(true);
        expect(visitModeMsg.availableModes).toContain("video");
        expect(visitModeMsg.availableModes).toContain("in_person");
      });
    });

    describe("Cancellation Scenarios", () => {
      it("should handle cancellation before booking confirmation", () => {
        const cancelMsg = createActionButtonMessage(
          "Are you sure you want to cancel?",
          [
            { id: "confirm_cancel", label: "Yes, Cancel", action: "cancel" },
            { id: "go_back", label: "Go Back", action: "confirm" },
          ]
        );

        expect(isActionButtonMessage(cancelMsg)).toBe(true);
        expect(cancelMsg.actions.some((a) => a.action === "cancel")).toBe(true);
      });

      it("should handle cancellation confirmation", () => {
        const confirmCancelMsg = createInfoMessage(
          "Appointment booking cancelled",
          "info",
          false
        );

        expect(isInfoMessage(confirmCancelMsg)).toBe(true);
        expect(confirmCancelMsg.message).toContain("cancelled");
      });

      it("should handle cancellation of existing appointment", () => {
        const cancelExistingMsg = createActionButtonMessage(
          "Cancel appointment on 2026-05-15 at 09:00?",
          [
            { id: "confirm_cancel", label: "Cancel Appointment", action: "cancel" },
            { id: "keep", label: "Keep Appointment", action: "confirm" },
          ]
        );

        expect(isActionButtonMessage(cancelExistingMsg)).toBe(true);
        expect(cancelExistingMsg.actions).toHaveLength(2);
      });
    });

    describe("Rescheduling Scenarios", () => {
      it("should handle rescheduling flow: show current appointment -> select new time", () => {
        // Show current appointment
        const currentAppointment = createInfoMessage(
          "Current appointment: 2026-05-15 at 09:00 with Dr. Smith",
          "info"
        );

        expect(isInfoMessage(currentAppointment)).toBe(true);

        // Show available slots for rescheduling
        const newSlots = [
          { date: "2026-05-17", time: "10:00", providerId: 1, isAvailable: true },
          { date: "2026-05-17", time: "11:00", providerId: 1, isAvailable: true },
          { date: "2026-05-18", time: "14:00", providerId: 1, isAvailable: true },
        ];

        const rescheduleMsg = createAppointmentSchedulingMessage(
          1,
          {
            id: 1,
            name: "Dr. Smith",
            specialization: "Psychiatry",
            visitMode: "both" as const,
          },
          newSlots,
          "Select new appointment time"
        );

        expect(isAppointmentSchedulingMessage(rescheduleMsg)).toBe(true);
        expect(rescheduleMsg.slots).toHaveLength(3);
      });

      it("should confirm rescheduled appointment", () => {
        const rescheduleConfirm = createAppointmentConfirmationMessage(
          "2026-05-17",
          "10:00",
          {
            id: 1,
            name: "Dr. Smith",
            specialization: "Psychiatry",
            visitMode: "both" as const,
          },
          "video",
          "Appointment rescheduled successfully",
          124,
          [
            "Your previous appointment has been cancelled",
            "New appointment: May 17 at 10:00 AM",
          ]
        );

        expect(isAppointmentConfirmationMessage(rescheduleConfirm)).toBe(true);
        expect(rescheduleConfirm.message).toContain("rescheduled");
        expect(rescheduleConfirm.nextSteps).toContain(
          "Your previous appointment has been cancelled"
        );
      });
    });

    describe("Error Handling Scenarios", () => {
      it("should handle no available slots error", () => {
        const noSlotsError = createErrorMessage(
          "No available slots for this provider in the next 30 days",
          "NO_SLOTS_AVAILABLE",
          [
            { id: "try_other_provider", label: "Try Another Provider" },
            { id: "notify_me", label: "Notify When Available" },
          ]
        );

        expect(isErrorMessage(noSlotsError)).toBe(true);
        expect(noSlotsError.errorCode).toBe("NO_SLOTS_AVAILABLE");
        expect(noSlotsError.recoveryActions).toHaveLength(2);
      });

      it("should handle provider not found error", () => {
        const providerNotFoundError = createErrorMessage(
          "Provider not found",
          "PROVIDER_NOT_FOUND",
          [{ id: "select_provider", label: "Select Another Provider" }]
        );

        expect(isErrorMessage(providerNotFoundError)).toBe(true);
        expect(providerNotFoundError.errorCode).toBe("PROVIDER_NOT_FOUND");
      });

      it("should handle booking conflict error", () => {
        const bookingConflictError = createErrorMessage(
          "This time slot was just booked by another user. Please select a different time.",
          "SLOT_UNAVAILABLE",
          [
            { id: "refresh_slots", label: "Refresh Available Slots" },
            { id: "cancel", label: "Cancel Booking" },
          ]
        );

        expect(isErrorMessage(bookingConflictError)).toBe(true);
        expect(bookingConflictError.message).toContain("just booked");
      });

      it("should handle invalid date/time error", () => {
        const invalidDateError = createErrorMessage(
          "Selected time is in the past. Please choose a future date and time.",
          "INVALID_DATETIME",
          [{ id: "select_new_time", label: "Select New Time" }]
        );

        expect(isErrorMessage(invalidDateError)).toBe(true);
        expect(invalidDateError.errorCode).toBe("INVALID_DATETIME");
      });
    });

    describe("Edge Cases", () => {
      it("should handle provider with telehealth only", () => {
        const provider = {
          id: 2,
          name: "Dr. Johnson",
          specialization: "Therapy",
          visitMode: "telehealth_only" as const,
        };

        const visitModeMsg = createVisitModeSelectionMessage(
          2,
          provider,
          "This provider only offers video consultations",
          ["video"]
        );

        expect(visitModeMsg.availableModes).toHaveLength(1);
        expect(visitModeMsg.availableModes[0]).toBe("video");
      });

      it("should handle provider with in-person only", () => {
        const provider = {
          id: 3,
          name: "Dr. Williams",
          specialization: "Orthopedics",
          visitMode: "in_person_only" as const,
          location: "456 Medical Plaza",
        };

        const visitModeMsg = createVisitModeSelectionMessage(
          3,
          provider,
          "This provider only offers in-person appointments",
          ["in_person"]
        );

        expect(visitModeMsg.availableModes).toHaveLength(1);
        expect(visitModeMsg.availableModes[0]).toBe("in_person");
      });

      it("should handle multiple cancellation attempts", () => {
        // First cancellation attempt
        const firstCancel = createActionButtonMessage(
          "Cancel appointment?",
          [
            { id: "confirm_cancel", label: "Yes", action: "cancel" },
            { id: "go_back", label: "No", action: "confirm" },
          ]
        );

        expect(isActionButtonMessage(firstCancel)).toBe(true);

        // Second attempt (user confirms)
        const confirmCancel = createInfoMessage(
          "Appointment cancelled successfully",
          "check",
          true
        );

        expect(isInfoMessage(confirmCancel)).toBe(true);
        expect(confirmCancel.type).toBe("success");
      });

      it("should handle rapid rescheduling requests", () => {
        // User reschedules immediately after booking
        const originalConfirm = createAppointmentConfirmationMessage(
          "2026-05-15",
          "09:00",
          {
            id: 1,
            specialization: "Psychiatry",
            visitMode: "both" as const,
          },
          "video",
          "Appointment confirmed"
        );

        // User decides to reschedule
        const rescheduleRequest = createActionButtonMessage(
          "Would you like to reschedule?",
          [
            { id: "reschedule", label: "Reschedule", action: "confirm" },
            { id: "keep", label: "Keep This Time", action: "confirm" },
          ]
        );

        expect(isAppointmentConfirmationMessage(originalConfirm)).toBe(true);
        expect(isActionButtonMessage(rescheduleRequest)).toBe(true);
      });

      it("should handle appointment with custom notes", () => {
        const appointmentWithNotes = createAppointmentConfirmationMessage(
          "2026-05-15",
          "09:00",
          {
            id: 1,
            specialization: "Psychiatry",
            visitMode: "both" as const,
          },
          "video",
          "Appointment confirmed with your notes",
          125,
          [
            "Your notes have been added to the appointment",
            "Provider will review before the session",
          ]
        );

        expect(isAppointmentConfirmationMessage(appointmentWithNotes)).toBe(true);
        expect(appointmentWithNotes.nextSteps).toContain(
          "Your notes have been added to the appointment"
        );
      });
    });

    describe("State Management", () => {
      it("should track appointment scheduling context through flow", () => {
        const context = {
          step: "provider_selection" as const,
          selectedProviderId: undefined,
          selectedDate: undefined,
          selectedTime: undefined,
          visitMode: undefined,
        };

        // Step 1: Provider selected
        expect(context.step).toBe("provider_selection");
        context.selectedProviderId = 1;
        context.step = "date_selection";

        expect(context.selectedProviderId).toBe(1);
        expect(context.step).toBe("date_selection");

        // Step 2: Date selected
        context.selectedDate = "2026-05-15";
        context.step = "time_selection";

        expect(context.selectedDate).toBe("2026-05-15");
        expect(context.step).toBe("time_selection");

        // Step 3: Time selected
        context.selectedTime = "09:00";
        context.step = "confirmation";

        expect(context.selectedTime).toBe("09:00");
        expect(context.step).toBe("confirmation");

        // Step 4: Confirmed
        context.visitMode = "video";
        context.step = "complete";

        expect(context.visitMode).toBe("video");
        expect(context.step).toBe("complete");
      });
    });
  });
});
