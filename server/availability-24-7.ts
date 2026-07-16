/**
 * 24/7 Around-the-Clock Availability Generation
 * Generates appointment slots for continuous availability
 */

export type TimeInterval = 15 | 30 | 60; // minutes

export interface AvailabilitySlot {
  date: string; // YYYY-MM-DD
  time: string; // HH:MM (24-hour format)
  startTime: Date;
  endTime: Date;
  isAvailable: boolean;
  providerId?: number;
}

export interface ProviderAvailability {
  providerId: number;
  is24_7: boolean;
  timeZone: string;
  workingHours?: {
    monday: { start: string; end: string; enabled: boolean };
    tuesday: { start: string; end: string; enabled: boolean };
    wednesday: { start: string; end: string; enabled: boolean };
    thursday: { start: string; end: string; enabled: boolean };
    friday: { start: string; end: string; enabled: boolean };
    saturday: { start: string; end: string; enabled: boolean };
    sunday: { start: string; end: string; enabled: boolean };
  };
  breakTimes?: Array<{ start: string; end: string }>;
}

/**
 * Generate 24/7 availability slots for a given date range
 * @param startDate - Start date (YYYY-MM-DD)
 * @param endDate - End date (YYYY-MM-DD)
 * @param interval - Time interval in minutes (15, 30, or 60)
 * @param providerId - Optional provider ID
 * @returns Array of available slots
 */
export function generate24_7Slots(
  startDate: string,
  endDate: string,
  interval: TimeInterval = 30,
  providerId?: number
): AvailabilitySlot[] {
  const slots: AvailabilitySlot[] = [];

  const start = new Date(startDate);
  const end = new Date(endDate);

  // Iterate through each day
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split("T")[0];

    // Generate slots for all 24 hours
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += interval) {
        const timeStr = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
        const startTime = new Date(d);
        startTime.setHours(hour, minute, 0, 0);

        const endTime = new Date(startTime);
        endTime.setMinutes(endTime.getMinutes() + interval);

        slots.push({
          date: dateStr,
          time: timeStr,
          startTime,
          endTime,
          isAvailable: true,
          providerId,
        });
      }
    }
  }

  return slots;
}

/**
 * Generate availability for next N days (24/7)
 * @param days - Number of days to generate slots for
 * @param interval - Time interval in minutes
 * @param providerId - Optional provider ID
 * @returns Array of available slots
 */
export function generateNext24_7Days(
  days: number = 30,
  interval: TimeInterval = 30,
  providerId?: number
): AvailabilitySlot[] {
  const today = new Date();
  const startDate = today.toISOString().split("T")[0];

  const endDate = new Date(today);
  endDate.setDate(endDate.getDate() + days - 1);
  const endDateStr = endDate.toISOString().split("T")[0];

  return generate24_7Slots(startDate, endDateStr, interval, providerId);
}

/**
 * Get available slots for a specific date
 * @param date - Date in YYYY-MM-DD format
 * @param interval - Time interval in minutes
 * @param providerId - Optional provider ID
 * @returns Array of available slots for that day
 */
export function getSlotsByDate(
  date: string,
  interval: TimeInterval = 30,
  providerId?: number
): AvailabilitySlot[] {
  return generate24_7Slots(date, date, interval, providerId);
}

/**
 * Get available slots for a specific time range
 * @param date - Date in YYYY-MM-DD format
 * @param startHour - Start hour (0-23)
 * @param endHour - End hour (0-23)
 * @param interval - Time interval in minutes
 * @param providerId - Optional provider ID
 * @returns Array of available slots within the time range
 */
export function getSlotsByTimeRange(
  date: string,
  startHour: number,
  endHour: number,
  interval: TimeInterval = 30,
  providerId?: number
): AvailabilitySlot[] {
  const allSlots = getSlotsByDate(date, interval, providerId);

  return allSlots.filter((slot) => {
    const hour = parseInt(slot.time.split(":")[0]);
    return hour >= startHour && hour < endHour;
  });
}

/**
 * Get morning slots (6 AM - 12 PM)
 */
export function getMorningSlots(
  date: string,
  interval: TimeInterval = 30,
  providerId?: number
): AvailabilitySlot[] {
  return getSlotsByTimeRange(date, 6, 12, interval, providerId);
}

/**
 * Get afternoon slots (12 PM - 6 PM)
 */
export function getAfternoonSlots(
  date: string,
  interval: TimeInterval = 30,
  providerId?: number
): AvailabilitySlot[] {
  return getSlotsByTimeRange(date, 12, 18, interval, providerId);
}

/**
 * Get evening slots (6 PM - 12 AM)
 */
export function getEveningSlots(
  date: string,
  interval: TimeInterval = 30,
  providerId?: number
): AvailabilitySlot[] {
  return getSlotsByTimeRange(date, 18, 24, interval, providerId);
}

/**
 * Get night slots (12 AM - 6 AM)
 */
export function getNightSlots(
  date: string,
  interval: TimeInterval = 30,
  providerId?: number
): AvailabilitySlot[] {
  return getSlotsByTimeRange(date, 0, 6, interval, providerId);
}

/**
 * Format time slot for display
 * @param slot - Availability slot
 * @returns Formatted time string (e.g., "2:30 PM" or "14:30")
 */
export function formatSlotTime(slot: AvailabilitySlot, format: "12h" | "24h" = "12h"): string {
  const [hour, minute] = slot.time.split(":").map(Number);

  if (format === "24h") {
    return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  }

  // 12-hour format
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${String(minute).padStart(2, "0")} ${period}`;
}

/**
 * Get time period name
 */
export function getTimePeriod(hour: number): "Morning" | "Afternoon" | "Evening" | "Night" {
  if (hour >= 6 && hour < 12) return "Morning";
  if (hour >= 12 && hour < 18) return "Afternoon";
  if (hour >= 18 && hour < 24) return "Evening";
  return "Night";
}

/**
 * Group slots by time period
 */
export function groupSlotsByPeriod(slots: AvailabilitySlot[]): {
  morning: AvailabilitySlot[];
  afternoon: AvailabilitySlot[];
  evening: AvailabilitySlot[];
  night: AvailabilitySlot[];
} {
  const grouped = {
    morning: [] as AvailabilitySlot[],
    afternoon: [] as AvailabilitySlot[],
    evening: [] as AvailabilitySlot[],
    night: [] as AvailabilitySlot[],
  };

  slots.forEach((slot) => {
    const hour = parseInt(slot.time.split(":")[0]);
    const period = getTimePeriod(hour);

    if (period === "Morning") grouped.morning.push(slot);
    else if (period === "Afternoon") grouped.afternoon.push(slot);
    else if (period === "Evening") grouped.evening.push(slot);
    else grouped.night.push(slot);
  });

  return grouped;
}

/**
 * Check if a slot is during business hours (9 AM - 5 PM)
 */
export function isBusinessHours(slot: AvailabilitySlot): boolean {
  const hour = parseInt(slot.time.split(":")[0]);
  return hour >= 9 && hour < 17;
}

/**
 * Get next available slot from a list
 */
export function getNextAvailableSlot(slots: AvailabilitySlot[]): AvailabilitySlot | null {
  const now = new Date();
  return (
    slots.find((slot) => slot.startTime > now && slot.isAvailable) || null
  );
}
