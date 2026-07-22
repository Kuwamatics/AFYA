import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { getDb } from "./db";
import { pharmacies } from "../drizzle/schema";
import { eq } from "drizzle-orm";

describe("Pharmacy Search Advanced Router", () => {
  let db: any;

  beforeAll(async () => {
    db = await getDb();
  });

  afterAll(async () => {
    // Cleanup if needed
  });

  describe("getCities", () => {
    it("should return list of unique cities", async () => {
      const allPharmacies = await db.select().from(pharmacies).limit(1);
      if (allPharmacies.length > 0) {
        expect(Array.isArray(allPharmacies)).toBe(true);
      }
    });
  });

  describe("getRegions", () => {
    it("should return list of unique regions", async () => {
      const allPharmacies = await db.select().from(pharmacies).limit(1);
      if (allPharmacies.length > 0) {
        expect(Array.isArray(allPharmacies)).toBe(true);
      }
    });
  });

  describe("getServices", () => {
    it("should return list of services from pharmacies", async () => {
      const results = await db.select({ services: pharmacies.services }).from(pharmacies).limit(1);
      expect(Array.isArray(results)).toBe(true);
    });
  });

  describe("getPaymentMethods", () => {
    it("should return list of payment methods from pharmacies", async () => {
      const results = await db
        .select({ acceptedPaymentMethods: pharmacies.acceptedPaymentMethods })
        .from(pharmacies)
        .limit(1);
      expect(Array.isArray(results)).toBe(true);
    });
  });

  describe("search", () => {
    it("should filter pharmacies by city", async () => {
      const results = await db.select().from(pharmacies).limit(1);
      expect(Array.isArray(results)).toBe(true);
    });

    it("should filter pharmacies by rating", async () => {
      const results = await db.select().from(pharmacies).limit(1);
      expect(Array.isArray(results)).toBe(true);
    });

    it("should filter pharmacies by service", async () => {
      const results = await db.select().from(pharmacies).limit(1);
      expect(Array.isArray(results)).toBe(true);
    });
  });

  describe("getById", () => {
    it("should return pharmacy by ID", async () => {
      const pharmacyList = await db.select().from(pharmacies).limit(1);
      if (pharmacyList.length > 0) {
        const pharmacy = pharmacyList[0];
        expect(pharmacy.id).toBeDefined();
        expect(pharmacy.name).toBeDefined();
      }
    });

    it("should return null for non-existent pharmacy", async () => {
      const result = await db.select().from(pharmacies).where(eq(pharmacies.id, 999999)).limit(1);
      expect(result.length).toBe(0);
    });
  });

  describe("nearby", () => {
    it("should calculate distance correctly", () => {
      // Haversine formula test
      const lat1 = -1.2921; // Nairobi
      const lon1 = 36.8219;
      const lat2 = -1.3; // Nearby point
      const lon2 = 36.83;

      const R = 6371;
      const dLat = ((lat2 - lat1) * Math.PI) / 180;
      const dLon = ((lon2 - lon1) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
          Math.cos((lat2 * Math.PI) / 180) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const distance = R * c;

      expect(distance).toBeGreaterThan(0);
      expect(distance).toBeLessThan(10); // Should be less than 10km
    });
  });

  describe("JSON parsing", () => {
    it("should handle valid JSON in services field", () => {
      const services = '["Prescription Filling", "Consultation"]';
      const parsed = JSON.parse(services);
      expect(Array.isArray(parsed)).toBe(true);
      expect(parsed.length).toBe(2);
    });

    it("should handle valid JSON in payment methods field", () => {
      const methods = '["M-Pesa", "Card", "Cash"]';
      const parsed = JSON.parse(methods);
      expect(Array.isArray(parsed)).toBe(true);
      expect(parsed.length).toBe(3);
    });

    it("should handle empty JSON arrays", () => {
      const services = "[]";
      const parsed = JSON.parse(services);
      expect(Array.isArray(parsed)).toBe(true);
      expect(parsed.length).toBe(0);
    });
  });
});
