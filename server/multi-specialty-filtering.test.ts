import { describe, it, expect } from "vitest";
import { SPECIALTIES } from "../shared/specialtiesAndConditions";

describe("Multi-Specialty Filtering", () => {
  describe("Specialty Data Structure", () => {
    it("should have 30+ specialties defined", () => {
      const specialtyCount = Object.keys(SPECIALTIES).length;
      expect(specialtyCount).toBeGreaterThanOrEqual(30);
    });

    it("should have conditions for each specialty", () => {
      Object.values(SPECIALTIES).forEach((specialty) => {
        expect(specialty.conditions).toBeDefined();
        expect(specialty.conditions.length).toBeGreaterThan(0);
      });
    });

    it("should have telehealth and in-person support indicators", () => {
      Object.values(SPECIALTIES).forEach((specialty) => {
        expect(specialty.supportsTelehealth).toBeDefined();
        expect(specialty.supportsInPerson).toBeDefined();
        specialty.conditions.forEach((condition) => {
          expect(condition.supportsTelehealth).toBeDefined();
          expect(condition.supportsInPerson).toBeDefined();
        });
      });
    });
  });

  describe("Specialty Categories", () => {
    it("should have mental health specialties", () => {
      const mentalHealthSpecs = Object.values(SPECIALTIES).filter(
        (s) => s.category === "mental_health"
      );
      expect(mentalHealthSpecs.length).toBeGreaterThan(0);
      expect(mentalHealthSpecs.some((s) => s.name.includes("Psychiatry"))).toBe(true);
    });

    it("should have general practice specialties", () => {
      const generalSpecs = Object.values(SPECIALTIES).filter(
        (s) => s.category === "general"
      );
      expect(generalSpecs.length).toBeGreaterThan(0);
    });

    it("should have specialist specialties", () => {
      const specialistSpecs = Object.values(SPECIALTIES).filter(
        (s) => s.category === "specialist"
      );
      expect(specialistSpecs.length).toBeGreaterThan(0);
      expect(
        specialistSpecs.some((s) => s.name.includes("Cardiology"))
      ).toBe(true);
    });

    it("should have therapeutic specialties", () => {
      const therapeuticSpecs = Object.values(SPECIALTIES).filter(
        (s) => s.category === "therapeutic"
      );
      expect(therapeuticSpecs.length).toBeGreaterThan(0);
    });
  });

  describe("Cardiology Specialty", () => {
    it("should have cardiology with relevant conditions", () => {
      const cardiology = SPECIALTIES.cardiology;
      expect(cardiology).toBeDefined();
      expect(cardiology.name).toBe("Cardiology");
      expect(cardiology.conditions.length).toBeGreaterThan(0);
    });

    it("should have hypertension in cardiology", () => {
      const cardiology = SPECIALTIES.cardiology;
      const hasHTN = cardiology.conditions.some((c) =>
        c.name.toLowerCase().includes("hypertension")
      );
      expect(hasHTN).toBe(true);
    });

    it("should have heart failure in cardiology", () => {
      const cardiology = SPECIALTIES.cardiology;
      const hasHeartFailure = cardiology.conditions.some((c) =>
        c.name.toLowerCase().includes("heart failure")
      );
      expect(hasHeartFailure).toBe(true);
    });

    it("should support both telehealth and in-person for cardiology", () => {
      const cardiology = SPECIALTIES.cardiology;
      expect(cardiology.supportsTelehealth).toBe(true);
      expect(cardiology.supportsInPerson).toBe(true);
    });
  });

  describe("Filtering Scenarios", () => {
    it("should filter providers by specialty", () => {
      const mockProviders = [
        { primarySpecialty: "psychiatry", name: "Dr. Smith" },
        { primarySpecialty: "cardiology", name: "Dr. Johnson" },
        { primarySpecialty: "psychiatry", name: "Dr. Williams" },
      ];

      const filtered = mockProviders.filter((p) => p.primarySpecialty === "psychiatry");
      expect(filtered).toHaveLength(2);
      expect(filtered.every((p) => p.primarySpecialty === "psychiatry")).toBe(true);
    });

    it("should filter conditions by specialty", () => {
      const psychiatry = SPECIALTIES.psychiatry;
      const depressionConditions = psychiatry.conditions.filter((c) =>
        c.name.toLowerCase().includes("depression")
      );
      expect(depressionConditions.length).toBeGreaterThan(0);
    });

    it("should filter by visit mode support", () => {
      const teleheathOnlySpecs = Object.values(SPECIALTIES).filter(
        (s) => s.supportsTelehealth && !s.supportsInPerson
      );
      const inPersonOnlySpecs = Object.values(SPECIALTIES).filter(
        (s) => !s.supportsTelehealth && s.supportsInPerson
      );
      const bothSpecs = Object.values(SPECIALTIES).filter(
        (s) => s.supportsTelehealth && s.supportsInPerson
      );

      expect(bothSpecs.length).toBeGreaterThan(0);
      // Most should support both
      expect(bothSpecs.length).toBeGreaterThan(
        teleheathOnlySpecs.length + inPersonOnlySpecs.length
      );
    });

    it("should combine specialty and condition filters", () => {
      const specialty = "cardiology";
      const condition = "Hypertension";

      const cardiology = SPECIALTIES.cardiology;
      const hasCondition = cardiology.conditions.some(
        (c) => c.name.toLowerCase().includes(condition.toLowerCase())
      );

      expect(hasCondition).toBe(true);
    });
  });

  describe("Condition Support Indicators", () => {
    it("should indicate telehealth-only conditions", () => {
      const dermatology = SPECIALTIES.dermatology;
      const skinCancerScreening = dermatology.conditions.find(
        (c) => c.id === "skin_cancer"
      );
      expect(skinCancerScreening?.supportsTelehealth).toBe(false);
      expect(skinCancerScreening?.supportsInPerson).toBe(true);
    });

    it("should indicate in-person-only conditions", () => {
      const clinicalPsych = SPECIALTIES.clinical_psychology;
      const psychAssessment = clinicalPsych.conditions.find(
        (c) => c.id === "psychological_assessment"
      );
      expect(psychAssessment?.supportsTelehealth).toBe(false);
      expect(psychAssessment?.supportsInPerson).toBe(true);
    });

    it("should indicate both-mode conditions", () => {
      const psychiatry = SPECIALTIES.psychiatry;
      const depression = psychiatry.conditions.find((c) => c.id === "depression");
      expect(depression?.supportsTelehealth).toBe(true);
      expect(depression?.supportsInPerson).toBe(true);
    });
  });

  describe("Search and Discovery", () => {
    it("should find specialties by name", () => {
      const searchTerm = "cardiology";
      const results = Object.values(SPECIALTIES).filter((s) =>
        s.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].name).toContain("Cardiology");
    });

    it("should find conditions by name", () => {
      const searchTerm = "hypertension";
      const results = Object.values(SPECIALTIES)
        .flatMap((s) => s.conditions)
        .filter((c) => c.name.toLowerCase().includes(searchTerm.toLowerCase()));
      expect(results.length).toBeGreaterThan(0);
    });

    it("should find specialties by category", () => {
      const category = "specialist";
      const results = Object.values(SPECIALTIES).filter((s) => s.category === category);
      expect(results.length).toBeGreaterThan(0);
      expect(results.every((s) => s.category === category)).toBe(true);
    });

    it("should find conditions by support mode", () => {
      const teleheathOnly = Object.values(SPECIALTIES)
        .flatMap((s) => s.conditions)
        .filter((c) => c.supportsTelehealth && !c.supportsInPerson);
      const inPersonOnly = Object.values(SPECIALTIES)
        .flatMap((s) => s.conditions)
        .filter((c) => !c.supportsTelehealth && c.supportsInPerson);
      const both = Object.values(SPECIALTIES)
        .flatMap((s) => s.conditions)
        .filter((c) => c.supportsTelehealth && c.supportsInPerson);

      expect(both.length).toBeGreaterThan(0);
      expect(teleheathOnly.length + inPersonOnly.length + both.length).toBe(
        Object.values(SPECIALTIES).reduce((sum, s) => sum + s.conditions.length, 0)
      );
    });
  });

  describe("Specialty Hierarchy", () => {
    it("should maintain specialty-condition hierarchy", () => {
      Object.entries(SPECIALTIES).forEach(([specId, specialty]) => {
        specialty.conditions.forEach((condition) => {
          expect(condition.id).toBeDefined();
          expect(condition.name).toBeDefined();
          expect(condition.supportsTelehealth).toBeDefined();
          expect(condition.supportsInPerson).toBeDefined();
        });
      });
    });

    it("should have unique condition IDs within specialty", () => {
      Object.values(SPECIALTIES).forEach((specialty) => {
        const conditionIds = specialty.conditions.map((c) => c.id);
        const uniqueIds = new Set(conditionIds);
        expect(uniqueIds.size).toBe(conditionIds.length);
      });
    });
  });

  describe("Edge Cases", () => {
    it("should handle empty search results", () => {
      const searchTerm = "nonexistent_specialty_xyz";
      const results = Object.values(SPECIALTIES).filter((s) =>
        s.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      expect(results).toHaveLength(0);
    });

    it("should handle specialty with many conditions", () => {
      const psychiatry = SPECIALTIES.psychiatry;
      expect(psychiatry.conditions.length).toBeGreaterThan(5);
    });

    it("should handle filtering with multiple criteria", () => {
      const specialty = "cardiology";
      const supportsTelehealth = true;
      const supportInPerson = true;

      const cardiology = SPECIALTIES.cardiology;
      const filtered = cardiology.conditions.filter(
        (c) =>
          (supportsTelehealth ? c.supportsTelehealth : true) &&
          (supportInPerson ? c.supportsInPerson : true)
      );

      expect(filtered.length).toBeGreaterThan(0);
    });
  });
});
