import { format } from "date-fns";

/**
 * Safely format a date, returning a fallback string if the date is invalid
 */
export const safeFormatDate = (
  dateValue: any,
  formatStr: string = "MMM d, yyyy"
): string => {
  try {
    if (!dateValue) return "N/A";
    
    // Handle string dates that might be in ISO format
    let date: Date;
    if (typeof dateValue === "string") {
      date = new Date(dateValue);
    } else if (typeof dateValue === "number") {
      // Handle both milliseconds and seconds timestamps
      date = new Date(dateValue < 1e10 ? dateValue * 1000 : dateValue);
    } else if (dateValue instanceof Date) {
      date = dateValue;
    } else {
      return "N/A";
    }
    
    // Check if date is valid
    if (isNaN(date.getTime())) {
      return "N/A";
    }
    
    return format(date, formatStr);
  } catch (e) {
    console.error("Error formatting date:", e, dateValue);
    return "N/A";
  }
};

/**
 * Safely create a Date object from various inputs
 */
export const safeCreateDate = (dateValue: any): Date | null => {
  try {
    if (!dateValue) return null;
    
    let date: Date;
    if (typeof dateValue === "string") {
      date = new Date(dateValue);
    } else if (typeof dateValue === "number") {
      date = new Date(dateValue < 1e10 ? dateValue * 1000 : dateValue);
    } else if (dateValue instanceof Date) {
      date = dateValue;
    } else {
      return null;
    }
    
    if (isNaN(date.getTime())) {
      return null;
    }
    
    return date;
  } catch (e) {
    console.error("Error creating date:", e, dateValue);
    return null;
  }
};
