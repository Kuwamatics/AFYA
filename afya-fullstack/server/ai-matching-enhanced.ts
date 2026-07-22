import { invokeLLM } from "./_core/llm";
import { SPECIALTIES } from "../shared/specialtiesAndConditions";
import { PROVIDER_TYPES } from "../shared/providerTypes";

/**
 * Enhanced AI matching algorithm that considers:
 * - Medical specialties and conditions
 * - Visit mode preferences (telehealth vs in-person)
 * - Provider expertise and ratings
 * - Patient location and preferences
 */

export interface EnhancedMatchingInput {
  symptoms: string;
  selectedSpecialty?: string;
  selectedConditions?: string[];
  visitModePreference?: "telehealth_only" | "in_person_only" | "both";
  location?: string;
  preferences?: string;
  maxFee?: number;
  minRating?: number;
}

export interface ProviderMatchResult {
  psychiatristId: number;
  name: string;
  providerType: string;
  specialty: string;
  visitMode: string;
  reason: string;
  matchScore: number;
  specialtyMatch: number; // 0-100: how well specialty matches
  conditionMatch: number; // 0-100: how well conditions match
  visitModeMatch: number; // 0-100: how well visit mode matches
}

export interface EnhancedMatchingResult {
  recommendations: ProviderMatchResult[];
  reasoning: string;
  matchingCriteria: {
    specialty: string;
    conditions: string[];
    visitMode: string;
  };
}

/**
 * Build specialty and condition matching guide
 */
function buildSpecialtyGuide(): string {
  let guide = "Available Medical Specialties and Conditions:\n\n";

  Object.values(SPECIALTIES).forEach((specialty) => {
    const visitModes = [];
    if (specialty.supportsTelehealth) visitModes.push("Telehealth");
    if (specialty.supportsInPerson) visitModes.push("In-Person");

    guide += `${specialty.name}:\n`;
    guide += `  Category: ${specialty.category}\n`;
    guide += `  Visit Modes: ${visitModes.join(", ")}\n`;
    guide += `  Conditions:\n`;

    specialty.conditions.forEach((condition) => {
      const modes = [];
      if (condition.supportsTelehealth) modes.push("📹");
      if (condition.supportsInPerson) modes.push("🏥");
      guide += `    - ${condition.name} ${modes.join("")}\n`;
    });
    guide += "\n";
  });

  return guide;
}

/**
 * Build provider type guide with specialties
 */
function buildProviderTypeGuide(): string {
  let guide = "Provider Types and Their Specialties:\n\n";

  const categories = new Map<string, any[]>();
  PROVIDER_TYPES.forEach((pt) => {
    if (!categories.has(pt.category)) {
      categories.set(pt.category, []);
    }
    const categoryArray = categories.get(pt.category);
    if (categoryArray) {
      categoryArray.push(pt);
    }
  });

  categories.forEach((providers, category) => {
    guide += `${category.toUpperCase()}:\n`;
    providers.forEach((provider) => {
      guide += `  - ${provider.label}: ${provider.description}\n`;
    });
    guide += "\n";
  });

  return guide;
}

/**
 * Calculate specialty match score
 */
export function calculateSpecialtyMatch(
  providerSpecialty: string,
  patientSpecialty?: string,
  patientConditions?: string[]
): number {
  if (!patientSpecialty && !patientConditions) return 50; // Neutral if no specialty specified

  let score = 0;

  // Direct specialty match
  if (patientSpecialty && providerSpecialty.toLowerCase() === patientSpecialty.toLowerCase()) {
    score += 100;
  } else if (patientSpecialty) {
    // Check if provider's specialty handles patient's specialty
    const specialty = Object.values(SPECIALTIES).find(
      (s) => s.name.toLowerCase() === patientSpecialty.toLowerCase()
    );
    if (specialty) {
      // Partial match if provider has related specializations
      score += 40;
    } else {
      score += 10;
    }
  }

  // Condition match
  if (patientConditions && patientConditions.length > 0) {
    const specialty = Object.values(SPECIALTIES).find(
      (s) => s.name.toLowerCase() === providerSpecialty.toLowerCase()
    );
    if (specialty) {
      const matchedConditions = patientConditions.filter((condition) =>
        specialty.conditions.some(
          (c) => c.name.toLowerCase().includes(condition.toLowerCase())
        )
      );
      const conditionScore = (matchedConditions.length / patientConditions.length) * 100;
      score = Math.max(score, conditionScore);
    }
  }

  return Math.min(score, 100);
}

/**
 * Calculate visit mode match score
 */
export function calculateVisitModeMatch(
  providerVisitMode: string,
  patientPreference?: string
): number {
  if (!patientPreference || patientPreference === "both") return 100;

  if (patientPreference === "telehealth_only") {
    if (providerVisitMode === "telehealth_only" || providerVisitMode === "both") {
      return 100;
    }
    return 0;
  }

  if (patientPreference === "in_person_only") {
    if (providerVisitMode === "in_person_only" || providerVisitMode === "both") {
      return 100;
    }
    return 0;
  }

  return 50;
}

/**
 * Enhanced AI matching with multi-specialty support
 */
export async function enhancedAIMatching(
  input: EnhancedMatchingInput,
  providerList: any[]
): Promise<EnhancedMatchingResult> {
  if (providerList.length === 0) {
    return {
      recommendations: [],
      reasoning: "No providers available matching your criteria.",
      matchingCriteria: {
        specialty: input.selectedSpecialty || "Any",
        conditions: input.selectedConditions || [],
        visitMode: input.visitModePreference || "both",
      },
    };
  }

  // Build enhanced provider summaries with specialty and visit mode info
  const providerSummaries = providerList.slice(0, 30).map((p) => {
    const specialtyMatch = calculateSpecialtyMatch(
      p.psychiatrist.primarySpecialty || "general",
      input.selectedSpecialty,
      input.selectedConditions
    );
    const visitModeMatch = calculateVisitModeMatch(
      p.psychiatrist.visitMode || "both",
      input.visitModePreference
    );

    return {
      id: p.psychiatrist.id,
      name: p.user.name,
      providerType: p.psychiatrist.providerType,
      specialty: p.psychiatrist.primarySpecialty || "General Practice",
      visitMode: p.psychiatrist.visitMode || "both",
      bio: p.psychiatrist.bio?.substring(0, 200),
      location: p.psychiatrist.location || "Online",
      inPersonAddress: p.psychiatrist.inPersonAddress,
      feeKes: p.psychiatrist.sessionFeeKes,
      rating: p.psychiatrist.rating || 0,
      reviewCount: p.psychiatrist.reviewCount || 0,
      isOnline: p.psychiatrist.isAvailableOnline,
      specializations: p.specializations?.map((s: { name: string }) => s.name) || [],
      serviceOfferings: (() => {
        try {
          return JSON.parse(p.psychiatrist.serviceOfferings ?? "[]");
        } catch {
          return [];
        }
      })(),
      specialtyMatch,
      visitModeMatch,
    };
  });

  const specialtyGuide = buildSpecialtyGuide();
  const providerTypeGuide = buildProviderTypeGuide();

  const prompt = `You are an advanced healthcare provider matching assistant for AFYA — Kenya's healthcare marketplace.

${specialtyGuide}

${providerTypeGuide}

Patient's concerns/symptoms: ${input.symptoms}
${input.selectedSpecialty ? `Preferred specialty: ${input.selectedSpecialty}` : ""}
${input.selectedConditions && input.selectedConditions.length > 0 ? `Specific conditions: ${input.selectedConditions.join(", ")}` : ""}
${input.visitModePreference ? `Visit mode preference: ${input.visitModePreference === "telehealth_only" ? "Telehealth only" : input.visitModePreference === "in_person_only" ? "In-person only" : "Either telehealth or in-person"}` : ""}
${input.preferences ? `Additional preferences: ${input.preferences}` : ""}

Available providers with specialties and visit modes:
${JSON.stringify(providerSummaries, null, 2)}

Based on the patient's needs, recommend the top 3 most suitable providers from the list above. Consider:
1. Specialty match: Does the provider's specialty align with the patient's condition?
2. Condition expertise: Does the provider handle the specific conditions mentioned?
3. Visit mode compatibility: Can the provider offer the patient's preferred visit mode?
4. Provider credentials: Rating, experience, and patient reviews
5. Location and accessibility: Proximity to patient or online availability
6. Cost: Session fees within patient's budget

Return a JSON object with:
- recommendations: array of { psychiatristId: number, name: string, providerType: string, specialty: string, visitMode: string, reason: string, matchScore: number (0-100), specialtyMatch: number (0-100), conditionMatch: number (0-100), visitModeMatch: number (0-100) }
- reasoning: brief explanation of the matching approach and how specialties/visit modes were considered
- matchingCriteria: { specialty: string, conditions: array, visitMode: string }`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content:
          "You are an expert healthcare provider matching assistant. Always respond with valid JSON. Consider specialties, conditions, and visit modes carefully.",
      },
      { role: "user", content: prompt },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "enhanced_provider_match",
        strict: true,
        schema: {
          type: "object",
          properties: {
            recommendations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  psychiatristId: { type: "number" },
                  name: { type: "string" },
                  providerType: { type: "string" },
                  specialty: { type: "string" },
                  visitMode: { type: "string" },
                  reason: { type: "string" },
                  matchScore: { type: "number" },
                  specialtyMatch: { type: "number" },
                  conditionMatch: { type: "number" },
                  visitModeMatch: { type: "number" },
                },
                required: [
                  "psychiatristId",
                  "name",
                  "providerType",
                  "specialty",
                  "visitMode",
                  "reason",
                  "matchScore",
                  "specialtyMatch",
                  "conditionMatch",
                  "visitModeMatch",
                ],
                additionalProperties: false,
              },
            },
            reasoning: { type: "string" },
            matchingCriteria: {
              type: "object",
              properties: {
                specialty: { type: "string" },
                conditions: {
                  type: "array",
                  items: { type: "string" },
                },
                visitMode: { type: "string" },
              },
              required: ["specialty", "conditions", "visitMode"],
              additionalProperties: false,
            },
          },
          required: ["recommendations", "reasoning", "matchingCriteria"],
          additionalProperties: false,
        },
      },
    },
  });

  const content = response.choices[0]?.message?.content;
  const result = typeof content === "string" ? JSON.parse(content) : content;

  return result as EnhancedMatchingResult;
}

/**
 * Filter providers based on multi-specialty criteria
 */
export function filterProvidersBySpecialty(
  providers: any[],
  specialty?: string,
  conditions?: string[],
  visitMode?: string
): any[] {
  return providers.filter((p) => {
    // Specialty filter
    if (specialty && specialty !== "any") {
      if (p.psychiatrist.primarySpecialty?.toLowerCase() !== specialty.toLowerCase()) {
        return false;
      }
    }

    // Condition filter
    if (conditions && conditions.length > 0) {
      const providerSpecialty = Object.values(SPECIALTIES).find(
        (s) => s.name.toLowerCase() === (p.psychiatrist.primarySpecialty || "").toLowerCase()
      );
      if (providerSpecialty) {
        const hasAllConditions = conditions.every((condition) =>
          providerSpecialty.conditions.some(
            (c) => c.name.toLowerCase().includes(condition.toLowerCase())
          )
        );
        if (!hasAllConditions) return false;
      }
    }

    // Visit mode filter
    if (visitMode && visitMode !== "both") {
      const providerMode = p.psychiatrist.visitMode || "both";
      if (visitMode === "telehealth_only" && !["telehealth_only", "both"].includes(providerMode)) {
        return false;
      }
      if (visitMode === "in_person_only" && !["in_person_only", "both"].includes(providerMode)) {
        return false;
      }
    }

    return true;
  });
}
