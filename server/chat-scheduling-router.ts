import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import {
  getAvailabilitySlots,
  createAppointment,
  getPsychiatristById,
} from "./db";

/**
 * Chat-based appointment scheduling router
 * Handles getting available slots and booking appointments from chat interface
 */
export const chatSchedulingRouter = router({
  /**
   * Get available appointment slots for a provider
   * Used by chat interface to display available times
   */
  getAvailableSlots: publicProcedure
    .input(
      z.object({
        psychiatristId: z.number(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      })
    )
    .query(async ({ input }) => {
      try {
        const slots = await getAvailabilitySlots(input.psychiatristId);

        // Format slots for chat display
        const formattedSlots = slots.map((slot: any) => ({
          date: slot.date,
          time: slot.time,
          providerId: input.psychiatristId,
          isAvailable: true,
        }));

        return {
          success: true,
          slots: formattedSlots,
          count: formattedSlots.length,
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch available slots",
        });
      }
    }),

  /**
   * Book appointment directly from chat interface
   * Creates appointment and returns confirmation details
   */
  bookFromChat: protectedProcedure
    .input(
      z.object({
        psychiatristId: z.number(),
        date: z.string(), // ISO date string
        time: z.string(), // HH:MM format
        visitMode: z.enum(["video", "in_person"]).optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Verify provider exists
        const provider = await getPsychiatristById(input.psychiatristId);
        if (!provider) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Provider not found",
          });
        }

        // Combine date and time
        const [hours, minutes] = input.time.split(":").map(Number);
        const appointmentDateTime = new Date(input.date);
        appointmentDateTime.setHours(hours, minutes, 0, 0);

        // Create appointment
        await createAppointment({
          patientId: ctx.user.id,
          psychiatristId: input.psychiatristId,
          scheduledAt: appointmentDateTime,
          type: input.visitMode || "video",
          patientNotes: input.notes || "Booked via chat interface",
          status: "pending",
        });

        return {
          success: true,
          message: `Appointment confirmed on ${new Date(appointmentDateTime).toLocaleDateString()} at ${input.time}`,
          details: {
            date: appointmentDateTime.toISOString().split("T")[0],
            time: input.time,
            specialty: provider.primarySpecialty,
          },
        };
      } catch (error: any) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "Failed to book appointment",
        });
      }
    }),

  /**
   * Get provider details for chat display
   * Returns provider info needed for booking flow
   */
  getProviderForChat: publicProcedure
    .input(z.object({ psychiatristId: z.number() }))
    .query(async ({ input }) => {
      try {
        const provider = await getPsychiatristById(input.psychiatristId);
        if (!provider) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Provider not found",
          });
        }

        return {
          id: provider.id,
          specialization: provider.primarySpecialty || "General",
          visitMode: provider.visitMode || "both",
          location: provider.inPersonAddress || undefined,
          bio: provider.bio,
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch provider details",
        });
      }
    }),
});
