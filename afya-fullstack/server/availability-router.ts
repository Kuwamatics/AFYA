import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { generate24_7Slots } from "./availability-24-7";

export const availabilityRouter = router({
  // Get available slots for a provider
  getSlots: publicProcedure
    .input(
      z.object({
        providerId: z.number(),
        startDate: z.date(),
        endDate: z.date(),
        intervalMinutes: z.enum(["15", "30", "60"]).default("30"),
      })
    )
    .query(async ({ input }: any) => {
      try {
        const slots = generate24_7Slots(
          input.startDate.toISOString().split('T')[0],
          input.endDate.toISOString().split('T')[0],
          parseInt(input.intervalMinutes) as 15 | 30 | 60
        );

        return {
          success: true,
          slots,
          totalSlots: slots.length,
          dateRange: {
            start: input.startDate,
            end: input.endDate,
          },
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : "Failed to generate slots",
          slots: [],
          totalSlots: 0,
        };
      }
    }),

  // Get 24-hour slots for a specific date
  getDaySlots: publicProcedure
    .input(
      z.object({
        date: z.date(),
        intervalMinutes: z.enum(["15", "30", "60"]).default("30"),
      })
    )
    .query(async ({ input }: any) => {
      try {
        const slots = generate24_7Slots(
          input.date.toISOString().split('T')[0],
          input.date.toISOString().split('T')[0],
          parseInt(input.intervalMinutes) as 15 | 30 | 60
        );

        return {
          success: true,
          slots,
          totalSlots: slots.length,
          date: input.date,
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : "Failed to generate slots",
          slots: [],
          totalSlots: 0,
        };
      }
    }),

  // Get availability summary for a date range
  getAvailabilitySummary: publicProcedure
    .input(
      z.object({
        providerId: z.number(),
        startDate: z.date(),
        endDate: z.date(),
      })
    )
    .query(async ({ input }: any) => {
      try {
        const slots = generate24_7Slots(
          input.startDate.toISOString().split('T')[0],
          input.endDate.toISOString().split('T')[0],
          30
        );

        // Group slots by date
        const slotsByDate: Record<string, typeof slots> = {};
        slots.forEach((slot: any) => {
          const dateKey = slot.date;
          if (!slotsByDate[dateKey]) {
            slotsByDate[dateKey] = [];
          }
          slotsByDate[dateKey].push(slot);
        });

        return {
          success: true,
          summary: {
            totalSlots: slots.length,
            daysWithAvailability: Object.keys(slotsByDate).length,
            slotsByDate,
            dateRange: {
              start: input.startDate,
              end: input.endDate,
            },
          },
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : "Failed to get summary",
          summary: null,
        };
      }
    }),

  // Check if a specific time slot is available
  checkSlotAvailability: publicProcedure
    .input(
      z.object({
        providerId: z.number(),
        startTime: z.date(),
        endTime: z.date(),
      })
    )
    .query(async ({ input }: any) => {
      try {
        // Generate slots for the day
        const daySlots = generate24_7Slots(
          input.startTime.toISOString().split('T')[0],
          input.startTime.toISOString().split('T')[0],
          30
        );

        // Check if requested time falls within available slots
        const isAvailable = daySlots.some(
          (slot: any) =>
            slot.startTime.getTime() === input.startTime.getTime() &&
            slot.endTime.getTime() === input.endTime.getTime()
        );

        return {
          success: true,
          isAvailable,
          requestedTime: {
            start: input.startTime,
            end: input.endTime,
          },
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : "Failed to check availability",
          isAvailable: false,
        };
      }
    }),

  // Get next available slot
  getNextAvailableSlot: publicProcedure
    .input(
      z.object({
        providerId: z.number(),
        fromDate: z.date().optional(),
      })
    )
    .query(async ({ input }: any) => {
      try {
        const startDate = input.fromDate || new Date();
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + 30); // Next 30 days

        const slots = generate24_7Slots(
          startDate.toISOString().split('T')[0],
          endDate.toISOString().split('T')[0],
          30
        );

        if (slots.length === 0) {
          return {
            success: true,
            nextSlot: null,
            message: "No available slots in the next 30 days",
          };
        }

        const nextSlot = slots[0];
        return {
          success: true,
          nextSlot,
          daysUntilAvailable: Math.ceil(
            (nextSlot.startTime.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
          ),
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : "Failed to get next slot",
          nextSlot: null,
        };
      }
    }),

  // Get provider availability settings (24/7 or custom hours)
  getAvailabilitySettings: publicProcedure
    .input(z.object({ providerId: z.number() }))
    .query(async ({ input }: any) => {
      // TODO: Fetch from database when provider availability settings table is created
      return {
        success: true,
        settings: {
          providerId: input.providerId,
          availability: "24/7",
          timezone: "Africa/Nairobi",
          workingHours: {
            monday: { start: "00:00", end: "23:59" },
            tuesday: { start: "00:00", end: "23:59" },
            wednesday: { start: "00:00", end: "23:59" },
            thursday: { start: "00:00", end: "23:59" },
            friday: { start: "00:00", end: "23:59" },
            saturday: { start: "00:00", end: "23:59" },
            sunday: { start: "00:00", end: "23:59" },
          },
        },
      };
    }),

  // Update provider availability settings (protected)
  updateAvailabilitySettings: protectedProcedure
    .input(
      z.object({
        providerId: z.number(),
        availability: z.enum(["24/7", "custom"]),
        timezone: z.string().default("Africa/Nairobi"),
        workingHours: z.record(
          z.string(),
          z.object({
            start: z.string(),
            end: z.string(),
          })
        ).optional(),
      })
    )
    .mutation(async ({ input }: any) => {
      // TODO: Save to database when provider availability settings table is created
      // For now, just return success
      return {
        success: true,
        message: "Availability settings updated",
        settings: {
          providerId: input.providerId,
          availability: input.availability,
          timezone: input.timezone,
        },
      };
    }),
});
