import { describe, it, expect } from "vitest";
import {
  generate24_7Slots,
  generateNext24_7Days,
  getSlotsByDate,
  getSlotsByTimeRange,
  getMorningSlots,
  getAfternoonSlots,
  getEveningSlots,
  getNightSlots,
  formatSlotTime,
  getTimePeriod,
  groupSlotsByPeriod,
  isBusinessHours,
  getNextAvailableSlot,
  type AvailabilitySlot,
} from "./availability-24-7";

describe("24/7 Availability Generation", () => {
  describe("generate24_7Slots", () => {
    it("should generate slots for a single day with 30-minute intervals", () => {
      const slots = generate24_7Slots("2026-05-15", "2026-05-15", 30);

      // 24 hours * 2 slots per hour = 48 slots
      expect(slots).toHaveLength(48);
      expect(slots[0].date).toBe("2026-05-15");
      expect(slots[0].time).toBe("00:00");
      expect(slots[47].time).toBe("23:30");
    });

    it("should generate slots with 15-minute intervals", () => {
      const slots = generate24_7Slots("2026-05-15", "2026-05-15", 15);

      // 24 hours * 4 slots per hour = 96 slots
      expect(slots).toHaveLength(96);
    });

    it("should generate slots with 60-minute intervals", () => {
      const slots = generate24_7Slots("2026-05-15", "2026-05-15", 60);

      // 24 hours * 1 slot per hour = 24 slots
      expect(slots).toHaveLength(24);
    });

    it("should generate slots for multiple days", () => {
      const slots = generate24_7Slots("2026-05-15", "2026-05-17", 30);

      // 3 days * 48 slots per day = 144 slots
      expect(slots).toHaveLength(144);
      expect(slots.filter((s) => s.date === "2026-05-15")).toHaveLength(48);
      expect(slots.filter((s) => s.date === "2026-05-16")).toHaveLength(48);
      expect(slots.filter((s) => s.date === "2026-05-17")).toHaveLength(48);
    });

    it("should include provider ID if provided", () => {
      const slots = generate24_7Slots("2026-05-15", "2026-05-15", 30, 123);

      expect(slots.every((s) => s.providerId === 123)).toBe(true);
    });
  });

  describe("generateNext24_7Days", () => {
    it("should generate slots for next 30 days by default", () => {
      const slots = generateNext24_7Days();

      // 30 days * 48 slots per day = 1440 slots
      expect(slots).toHaveLength(1440);
    });

    it("should generate slots for specified number of days", () => {
      const slots = generateNext24_7Days(7, 30);

      // 7 days * 48 slots per day = 336 slots
      expect(slots).toHaveLength(336);
    });
  });

  describe("getSlotsByDate", () => {
    it("should return slots for a specific date", () => {
      const slots = getSlotsByDate("2026-05-15", 30);

      expect(slots).toHaveLength(48);
      expect(slots.every((s) => s.date === "2026-05-15")).toBe(true);
    });
  });

  describe("getSlotsByTimeRange", () => {
    it("should return slots within a time range", () => {
      const slots = getSlotsByTimeRange("2026-05-15", 9, 17, 30);

      // 8 hours * 2 slots per hour = 16 slots
      expect(slots).toHaveLength(16);
      expect(slots.every((s) => {
        const hour = parseInt(s.time.split(":")[0]);
        return hour >= 9 && hour < 17;
      })).toBe(true);
    });
  });

  describe("Time period getters", () => {
    it("getMorningSlots should return 6 AM - 12 PM slots", () => {
      const slots = getMorningSlots("2026-05-15", 30);

      // 6 hours * 2 slots per hour = 12 slots
      expect(slots).toHaveLength(12);
      expect(slots[0].time).toBe("06:00");
      expect(slots[11].time).toBe("11:30");
    });

    it("getAfternoonSlots should return 12 PM - 6 PM slots", () => {
      const slots = getAfternoonSlots("2026-05-15", 30);

      // 6 hours * 2 slots per hour = 12 slots
      expect(slots).toHaveLength(12);
      expect(slots[0].time).toBe("12:00");
      expect(slots[11].time).toBe("17:30");
    });

    it("getEveningSlots should return 6 PM - 12 AM slots", () => {
      const slots = getEveningSlots("2026-05-15", 30);

      // 6 hours * 2 slots per hour = 12 slots
      expect(slots).toHaveLength(12);
      expect(slots[0].time).toBe("18:00");
      expect(slots[11].time).toBe("23:30");
    });

    it("getNightSlots should return 12 AM - 6 AM slots", () => {
      const slots = getNightSlots("2026-05-15", 30);

      // 6 hours * 2 slots per hour = 12 slots
      expect(slots).toHaveLength(12);
      expect(slots[0].time).toBe("00:00");
      expect(slots[11].time).toBe("05:30");
    });
  });

  describe("formatSlotTime", () => {
    it("should format time in 24-hour format", () => {
      const slots = getSlotsByDate("2026-05-15", 60);
      const slot = slots[14]; // 2 PM slot

      expect(formatSlotTime(slot, "24h")).toBe("14:00");
    });

    it("should format time in 12-hour format", () => {
      const slots = getSlotsByDate("2026-05-15", 60);
      const slot = slots[14]; // 2 PM slot

      expect(formatSlotTime(slot, "12h")).toBe("2:00 PM");
    });

    it("should handle midnight correctly", () => {
      const slots = getSlotsByDate("2026-05-15", 60);
      const slot = slots[0]; // Midnight

      expect(formatSlotTime(slot, "12h")).toBe("12:00 AM");
    });

    it("should handle noon correctly", () => {
      const slots = getSlotsByDate("2026-05-15", 60);
      const slot = slots[12]; // Noon

      expect(formatSlotTime(slot, "12h")).toBe("12:00 PM");
    });
  });

  describe("getTimePeriod", () => {
    it("should identify morning hours", () => {
      expect(getTimePeriod(6)).toBe("Morning");
      expect(getTimePeriod(9)).toBe("Morning");
      expect(getTimePeriod(11)).toBe("Morning");
    });

    it("should identify afternoon hours", () => {
      expect(getTimePeriod(12)).toBe("Afternoon");
      expect(getTimePeriod(15)).toBe("Afternoon");
      expect(getTimePeriod(17)).toBe("Afternoon");
    });

    it("should identify evening hours", () => {
      expect(getTimePeriod(18)).toBe("Evening");
      expect(getTimePeriod(21)).toBe("Evening");
      expect(getTimePeriod(23)).toBe("Evening");
    });

    it("should identify night hours", () => {
      expect(getTimePeriod(0)).toBe("Night");
      expect(getTimePeriod(3)).toBe("Night");
      expect(getTimePeriod(5)).toBe("Night");
    });
  });

  describe("groupSlotsByPeriod", () => {
    it("should group slots by time period", () => {
      const slots = getSlotsByDate("2026-05-15", 60);
      const grouped = groupSlotsByPeriod(slots);

      expect(grouped.morning).toHaveLength(6); // 6 AM - 12 PM
      expect(grouped.afternoon).toHaveLength(6); // 12 PM - 6 PM
      expect(grouped.evening).toHaveLength(6); // 6 PM - 12 AM
      expect(grouped.night).toHaveLength(6); // 12 AM - 6 AM
    });
  });

  describe("isBusinessHours", () => {
    it("should identify business hours (9 AM - 5 PM)", () => {
      const slots = getSlotsByDate("2026-05-15", 60);

      expect(isBusinessHours(slots[9])).toBe(true); // 9 AM
      expect(isBusinessHours(slots[14])).toBe(true); // 2 PM
      expect(isBusinessHours(slots[17])).toBe(false); // 5 PM (not included)
      expect(isBusinessHours(slots[8])).toBe(false); // 8 AM
    });
  });

  describe("getNextAvailableSlot", () => {
    it("should return the next available slot", () => {
      // Use a fixed future date to ensure slots are in the future
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      
      const slots: AvailabilitySlot[] = [];
      for (let i = 0; i < 24; i++) {
        const startTime = new Date(tomorrow);
        startTime.setHours(startTime.getHours() + i);
        slots.push({
          id: `slot-${i}`,
          providerId: "test-provider",
          startTime,
          endTime: new Date(startTime.getTime() + 60 * 60 * 1000),
          isAvailable: true,
          duration: 60,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
      
      const nextSlot = getNextAvailableSlot(slots);

      expect(nextSlot).not.toBeNull();
      expect(nextSlot?.isAvailable).toBe(true);
    });

    it("should return null if no available slots", () => {
      const slots = generateNext24_7Days(1, 60);
      slots.forEach((s) => (s.isAvailable = false));

      const nextSlot = getNextAvailableSlot(slots);

      expect(nextSlot).toBeNull();
    });
  });
});
