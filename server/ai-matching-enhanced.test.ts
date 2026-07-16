import { describe, it, expect, vi } from "vitest";
import {
  calculateSpecialtyMatch,
  calculateVisitModeMatch,
  filterProvidersBySpecialty,
  EnhancedMatchingInput,
} from "./ai-matching-enhanced";
import { SPECIALTIES } from "../shared/specialtiesAndConditions";

describe("Enhanced AI Matching Algorithm", () => {
  describe("calculateSpecialtyMatch", () => {
    it("should return 100 for direct specialty match", () => {
      const score = calculateSpecialtyMatch("Cardiology", "Cardiology");
      expect(score).toBe(100);
    });

    it("should return 50 for no specialty specified", () => {
      const score = calculateSpecialtyMatch("Cardiology");
      expect(score).toBe(50);
    });

    it("should return lower score for non-matching specialty", () => {
      const score = calculateSpecialtyMatch("Cardiology", "Psychiatry");
      expect(score).toBeLessThan(100);
    });

    it("should calculate condition match within specialty", () => {
      const score = calculateSpecialtyMatch("Cardiology", "Cardiology", ["Hypertension"]);
      expect(score).toBeGreaterThan(0);
      expect(score).toBeLessThanOrEqual(100);
    });

    it("should handle multiple conditions", () => {
      const score = calculateSpecialtyMatch("Cardiology", "Cardiology", [
        "Hypertension",
        "Heart Failure",
      ]);
      expect(score).toBeGreaterThan(0);
      expect(score).toBeLessThanOrEqual(100);
    });

    it("should return 100 for matching specialty regardless of conditions", () => {
      // Direct specialty match returns 100
      const score = calculateSpecialtyMatch("Cardiology", "Cardiology", ["Depression"]);
      expect(score).toBe(100);
    });
  });

  describe("calculateVisitModeMatch", () => {
    it("should return 100 for telehealth match", () => {
      const score = calculateVisitModeMatch("telehealth_only", "telehealth_only");
      expect(score).toBe(100);
    });

    it("should return 100 for in-person match", () => {
      const score = calculateVisitModeMatch("in_person_only", "in_person_only");
      expect(score).toBe(100);
    });

    it("should return 100 for both modes when patient prefers both", () => {
      const score1 = calculateVisitModeMatch("telehealth_only", "both");
      const score2 = calculateVisitModeMatch("in_person_only", "both");
      const score3 = calculateVisitModeMatch("both", "both");
      expect(score1).toBe(100);
      expect(score2).toBe(100);
      expect(score3).toBe(100);
    });

    it("should return 100 when provider supports both modes", () => {
      const score1 = calculateVisitModeMatch("both", "telehealth_only");
      const score2 = calculateVisitModeMatch("both", "in_person_only");
      expect(score1).toBe(100);
      expect(score2).toBe(100);
    });

    it("should return 0 for mismatched visit modes", () => {
      const score = calculateVisitModeMatch("telehealth_only", "in_person_only");
      expect(score).toBe(0);
    });

    it("should return 100 when no preference specified", () => {
      const score = calculateVisitModeMatch("telehealth_only");
      expect(score).toBe(100);
    });
  });

  describe("filterProvidersBySpecialty", () => {
    const mockProviders = [
      {
        psychiatrist: {
          id: 1,
          primarySpecialty: "Cardiology",
          visitMode: "both",
          sessionFeeKes: 5000,
          rating: 4.5,
        },
        specializations: [{ name: "Hypertension" }],
      },
      {
        psychiatrist: {
          id: 2,
          primarySpecialty: "Psychiatry",
          visitMode: "telehealth_only",
          sessionFeeKes: 3000,
          rating: 4.8,
        },
        specializations: [{ name: "Depression" }],
      },
      {
        psychiatrist: {
          id: 3,
          primarySpecialty: "Dermatology",
          visitMode: "in_person_only",
          sessionFeeKes: 4000,
          rating: 4.2,
        },
        specializations: [{ name: "Acne" }],
      },
    ];

    it("should filter by specialty", () => {
      const filtered = filterProvidersBySpecialty(mockProviders, "Cardiology");
      expect(filtered).toHaveLength(1);
      expect(filtered[0].psychiatrist.id).toBe(1);
    });

    it("should filter by visit mode", () => {
      const filtered = filterProvidersBySpecialty(
        mockProviders,
        undefined,
        undefined,
        "telehealth_only"
      );
      expect(filtered.length).toBeGreaterThan(0);
      expect(filtered.every((p) => ["telehealth_only", "both"].includes(p.psychiatrist.visitMode))).toBe(true);
    });

    it("should filter by specialty and visit mode", () => {
      const filtered = filterProvidersBySpecialty(
        mockProviders,
        "Psychiatry",
        undefined,
        "telehealth_only"
      );
      expect(filtered).toHaveLength(1);
      expect(filtered[0].psychiatrist.id).toBe(2);
    });

    it("should return all providers when no filters applied", () => {
      const filtered = filterProvidersBySpecialty(mockProviders);
      expect(filtered).toHaveLength(3);
    });

    it("should return empty array when no providers match", () => {
      const filtered = filterProvidersBySpecialty(
        mockProviders,
        "Neurology",
        undefined,
        "telehealth_only"
      );
      expect(filtered).toHaveLength(0);
    });

    it("should handle 'any' specialty filter", () => {
      const filtered = filterProvidersBySpecialty(mockProviders, "any");
      expect(filtered).toHaveLength(3);
    });

    it("should handle 'both' visit mode filter", () => {
      const filtered = filterProvidersBySpecialty(
        mockProviders,
        undefined,
        undefined,
        "both"
      );
      expect(filtered).toHaveLength(3);
    });
  });

  describe("Specialty Data Validation", () => {
    it("should have valid specialty structure", () => {
      Object.values(SPECIALTIES).forEach((specialty) => {
        expect(specialty.id).toBeDefined();
        expect(specialty.name).toBeDefined();
        expect(specialty.category).toBeDefined();
        expect(specialty.supportsTelehealth).toBeDefined();
        expect(specialty.supportsInPerson).toBeDefined();
        expect(Array.isArray(specialty.conditions)).toBe(true);
      });
    });

    it("should have valid condition structure", () => {
      Object.values(SPECIALTIES).forEach((specialty) => {
        specialty.conditions.forEach((condition) => {
          expect(condition.id).toBeDefined();
          expect(condition.name).toBeDefined();
          expect(condition.supportsTelehealth).toBeDefined();
          expect(condition.supportsInPerson).toBeDefined();
        });
      });
    });

    it("should have at least one specialty supporting telehealth", () => {
      const teleheathSpecs = Object.values(SPECIALTIES).filter(
        (s) => s.supportsTelehealth
      );
      expect(teleheathSpecs.length).toBeGreaterThan(0);
    });

    it("should have at least one specialty supporting in-person", () => {
      const inPersonSpecs = Object.values(SPECIALTIES).filter(
        (s) => s.supportsInPerson
      );
      expect(inPersonSpecs.length).toBeGreaterThan(0);
    });
  });

  describe("Matching Scenarios", () => {
    it("should match patient with depression to psychiatrist", () => {
      const score = calculateSpecialtyMatch("Psychiatry", "Psychiatry", ["Depression"]);
      expect(score).toBe(100);
    });

    it("should match patient with hypertension to cardiologist", () => {
      const score = calculateSpecialtyMatch("Cardiology", "Cardiology", ["Hypertension"]);
      expect(score).toBeGreaterThan(0);
    });

    it("should match telehealth-only patient to provider with both modes", () => {
      const score = calculateVisitModeMatch("both", "telehealth_only");
      expect(score).toBe(100);
    });

    it("should not match in-person patient to telehealth-only provider", () => {
      const score = calculateVisitModeMatch("telehealth_only", "in_person_only");
      expect(score).toBe(0);
    });

    it("should handle complex filtering scenario", () => {
      const mockProviders = [
        {
          psychiatrist: {
            id: 1,
            primarySpecialty: "Cardiology",
            visitMode: "both",
          },
          specializations: [{ name: "Hypertension" }],
        },
        {
          psychiatrist: {
            id: 2,
            primarySpecialty: "Cardiology",
            visitMode: "telehealth_only",
          },
          specializations: [{ name: "Heart Failure" }],
        },
      ];

      const filtered = filterProvidersBySpecialty(
        mockProviders,
        "Cardiology",
        ["Hypertension"],
        "telehealth_only"
      );

      expect(filtered.length).toBeGreaterThan(0);
      expect(filtered.every((p) => p.psychiatrist.primarySpecialty === "Cardiology")).toBe(true);
    });
  });
});
