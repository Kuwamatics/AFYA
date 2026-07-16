/**
 * Rating Calculation Utilities
 * Calculates overall rating and grade based on multi-factor ratings
 */

export type RatingFactors = {
  communicationRating: number;
  expertiseRating: number;
  availabilityRating: number;
  professionalismRating: number;
  valueForMoneyRating: number;
};

export type Grade = "A+" | "A" | "B+" | "B" | "C" | "D" | "F";

/**
 * Calculate overall rating from individual factors
 * Returns average of all factors (1-5 scale)
 */
export function calculateOverallRating(factors: RatingFactors): number {
  const ratings = [
    factors.communicationRating,
    factors.expertiseRating,
    factors.availabilityRating,
    factors.professionalismRating,
    factors.valueForMoneyRating,
  ];

  const sum = ratings.reduce((acc, r) => acc + r, 0);
  const average = sum / ratings.length;

  // Round to 2 decimal places
  return Math.round(average * 100) / 100;
}

/**
 * Calculate grade based on overall rating
 * A+ (4.8-5.0), A (4.6-4.79), B+ (4.4-4.59), B (4.0-4.39), C (3.0-3.99), D (2.0-2.99), F (0-1.99)
 */
export function calculateGrade(overallRating: number): Grade {
  if (overallRating >= 4.8) return "A+";
  if (overallRating >= 4.6) return "A";
  if (overallRating >= 4.4) return "B+";
  if (overallRating >= 4.0) return "B";
  if (overallRating >= 3.0) return "C";
  if (overallRating >= 2.0) return "D";
  return "F";
}

/**
 * Get grade color for UI display
 */
export function getGradeColor(grade: Grade): string {
  switch (grade) {
    case "A+":
    case "A":
      return "text-green-600 bg-green-50";
    case "B+":
    case "B":
      return "text-blue-600 bg-blue-50";
    case "C":
      return "text-yellow-600 bg-yellow-50";
    case "D":
      return "text-orange-600 bg-orange-50";
    case "F":
      return "text-red-600 bg-red-50";
    default:
      return "text-gray-600 bg-gray-50";
  }
}

/**
 * Get grade description
 */
export function getGradeDescription(grade: Grade): string {
  switch (grade) {
    case "A+":
      return "Excellent - Outstanding provider";
    case "A":
      return "Excellent - Highly recommended";
    case "B+":
      return "Very Good - Recommended";
    case "B":
      return "Good - Satisfactory";
    case "C":
      return "Average - Acceptable";
    case "D":
      return "Below Average - Needs improvement";
    case "F":
      return "Poor - Not recommended";
    default:
      return "Unknown";
  }
}

/**
 * Validate rating factors (1-5 scale)
 */
export function validateRatingFactors(factors: RatingFactors): boolean {
  const ratings = [
    factors.communicationRating,
    factors.expertiseRating,
    factors.availabilityRating,
    factors.professionalismRating,
    factors.valueForMoneyRating,
  ];

  return ratings.every((r) => r >= 1 && r <= 5 && Number.isInteger(r));
}

/**
 * Get factor descriptions
 */
export const RATING_FACTORS = {
  communicationRating: {
    label: "Communication",
    description: "How well they listen, explain, and communicate",
    icon: "💬",
  },
  expertiseRating: {
    label: "Expertise",
    description: "Knowledge, competence, and professional skills",
    icon: "🎓",
  },
  availabilityRating: {
    label: "Availability",
    description: "Punctuality, responsiveness, and appointment adherence",
    icon: "⏰",
  },
  professionalismRating: {
    label: "Professionalism",
    description: "Conduct, ethics, and adherence to standards",
    icon: "👔",
  },
  valueForMoneyRating: {
    label: "Value for Money",
    description: "Cost-effectiveness and quality of service",
    icon: "💰",
  },
};
