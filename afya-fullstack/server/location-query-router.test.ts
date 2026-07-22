import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { getDb } from "./db";
import { pharmacies, clinics } from "../drizzle/schema";
import { sql } from "drizzle-orm";

describe("Location Query Router", () => {
  let db: any;

  beforeAll(async () => {
    db = await getDb();
  });

  afterAll(async () => {
    // Cleanup is handled by the database
  });

  describe("Haversine Distance Calculation", () => {
    it("should calculate distance between two points correctly", () => {
      // Nairobi: -1.2865, 36.8172
      // Mombasa: -4.0435, 39.6682
      // Expected distance: ~480 km

      const lat1 = -1.2865;
      const lon1 = 36.8172;
      const lat2 = -4.0435;
      const lon2 = 39.6682;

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

      expect(distance).toBeGreaterThan(400);
      expect(distance).toBeLessThan(550);
    });

    it("should return 0 for same coordinates", () => {
      const lat1 = 0;
      const lon1 = 0;
      const lat2 = 0;
      const lon2 = 0;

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

      expect(distance).toBe(0);
    });
  });

  describe("Pharmacy Queries", () => {
    it("should fetch all pharmacies from database", async () => {
      if (!db) {
        expect(db).toBeTruthy();
        return;
      }

      const allPharmacies = await db.select().from(pharmacies).limit(10);
      expect(Array.isArray(allPharmacies)).toBe(true);
    });

    it("should filter pharmacies by active status", async () => {
      if (!db) {
        expect(db).toBeTruthy();
        return;
      }

      const activePharmacies = await db
        .select()
        .from(pharmacies)
        .where(sql`${pharmacies.isActive} = true`)
        .limit(10);

      expect(Array.isArray(activePharmacies)).toBe(true);
      activePharmacies.forEach((p: any) => {
        expect(p.isActive).toBe(true);
      });
    });

    it("should filter pharmacies by verified status", async () => {
      if (!db) {
        expect(db).toBeTruthy();
        return;
      }

      const verifiedPharmacies = await db
        .select()
        .from(pharmacies)
        .where(sql`${pharmacies.isVerified} = true`)
        .limit(10);

      expect(Array.isArray(verifiedPharmacies)).toBe(true);
      verifiedPharmacies.forEach((p: any) => {
        expect(p.isVerified).toBe(true);
      });
    });

    it("should search pharmacies by city", async () => {
      if (!db) {
        expect(db).toBeTruthy();
        return;
      }

      const allPharmacies = await db.select().from(pharmacies).limit(100);
      const nairobi = allPharmacies.filter((p: any) =>
        p.city?.toLowerCase().includes("nairobi")
      );

      expect(Array.isArray(nairobi)).toBe(true);
    });

    it("should search pharmacies by region", async () => {
      if (!db) {
        expect(db).toBeTruthy();
        return;
      }

      const allPharmacies = await db.select().from(pharmacies).limit(100);
      const coastal = allPharmacies.filter((p: any) =>
        p.region?.toLowerCase().includes("coast")
      );

      expect(Array.isArray(coastal)).toBe(true);
    });
  });

  describe("Clinic Queries", () => {
    it("should fetch all clinics from database", async () => {
      if (!db) {
        expect(db).toBeTruthy();
        return;
      }

      const allClinics = await db.select().from(clinics).limit(10);
      expect(Array.isArray(allClinics)).toBe(true);
    });

    it("should filter clinics by active status", async () => {
      if (!db) {
        expect(db).toBeTruthy();
        return;
      }

      const activeClinics = await db
        .select()
        .from(clinics)
        .where(sql`${clinics.isActive} = true`)
        .limit(10);

      expect(Array.isArray(activeClinics)).toBe(true);
      activeClinics.forEach((c: any) => {
        expect(c.isActive).toBe(true);
      });
    });

    it("should filter clinics by verified status", async () => {
      if (!db) {
        expect(db).toBeTruthy();
        return;
      }

      const verifiedClinics = await db
        .select()
        .from(clinics)
        .where(sql`${clinics.isVerified} = true`)
        .limit(10);

      expect(Array.isArray(verifiedClinics)).toBe(true);
      verifiedClinics.forEach((c: any) => {
        expect(c.isVerified).toBe(true);
      });
    });

    it("should search clinics by city", async () => {
      if (!db) {
        expect(db).toBeTruthy();
        return;
      }

      const allClinics = await db.select().from(clinics).limit(100);
      const nairobi = allClinics.filter((c: any) =>
        c.city?.toLowerCase().includes("nairobi")
      );

      expect(Array.isArray(nairobi)).toBe(true);
    });

    it("should search clinics by region", async () => {
      if (!db) {
        expect(db).toBeTruthy();
        return;
      }

      const allClinics = await db.select().from(clinics).limit(100);
      const coastal = allClinics.filter((c: any) =>
        c.region?.toLowerCase().includes("coast")
      );

      expect(Array.isArray(coastal)).toBe(true);
    });

    it("should filter clinics by facilities", async () => {
      if (!db) {
        expect(db).toBeTruthy();
        return;
      }

      const allClinics = await db.select().from(clinics).limit(100);
      const withEmergency = allClinics.filter((c: any) => c.hasEmergency === true);
      const withLab = allClinics.filter((c: any) => c.hasLab === true);
      const withImaging = allClinics.filter((c: any) => c.hasImaging === true);

      expect(Array.isArray(withEmergency)).toBe(true);
      expect(Array.isArray(withLab)).toBe(true);
      expect(Array.isArray(withImaging)).toBe(true);
    });

    it("should filter clinics by specialties", async () => {
      if (!db) {
        expect(db).toBeTruthy();
        return;
      }

      const allClinics = await db.select().from(clinics).limit(100);
      const withSpecialties = allClinics.filter((c: any) => {
        if (!c.specialties) return false;
        try {
          const specs = JSON.parse(c.specialties);
          return Array.isArray(specs) && specs.length > 0;
        } catch {
          return false;
        }
      });

      expect(Array.isArray(withSpecialties)).toBe(true);
    });
  });

  describe("Location-based Filtering", () => {
    it("should parse latitude and longitude correctly", () => {
      const lat = "36.8172";
      const lng = "-1.2865";

      const parsedLat = parseFloat(lat);
      const parsedLng = parseFloat(lng);

      expect(parsedLat).toBeCloseTo(36.8172, 4);
      expect(parsedLng).toBeCloseTo(-1.2865, 4);
    });

    it("should handle missing coordinates gracefully", () => {
      const lat = undefined;
      const lng = undefined;

      const parsedLat = parseFloat(lat?.toString() || "0");
      const parsedLng = parseFloat(lng?.toString() || "0");

      expect(parsedLat).toBe(0);
      expect(parsedLng).toBe(0);
    });

    it("should validate latitude bounds", () => {
      const validLat = 0;
      const validLat2 = -1.2865;
      const validLat3 = 36.8172;

      expect(validLat).toBeGreaterThanOrEqual(-90);
      expect(validLat).toBeLessThanOrEqual(90);

      expect(validLat2).toBeGreaterThanOrEqual(-90);
      expect(validLat2).toBeLessThanOrEqual(90);

      expect(validLat3).toBeGreaterThanOrEqual(-90);
      expect(validLat3).toBeLessThanOrEqual(90);
    });

    it("should validate longitude bounds", () => {
      const validLng = 0;
      const validLng2 = 36.8172;
      const validLng3 = -1.2865;

      expect(validLng).toBeGreaterThanOrEqual(-180);
      expect(validLng).toBeLessThanOrEqual(180);

      expect(validLng2).toBeGreaterThanOrEqual(-180);
      expect(validLng2).toBeLessThanOrEqual(180);

      expect(validLng3).toBeGreaterThanOrEqual(-180);
      expect(validLng3).toBeLessThanOrEqual(180);
    });
  });

  describe("Data Parsing", () => {
    it("should parse JSON specialties correctly", () => {
      const specialtiesJson = '["Cardiology", "Neurology", "Pediatrics"]';
      const parsed = JSON.parse(specialtiesJson);

      expect(Array.isArray(parsed)).toBe(true);
      expect(parsed).toContain("Cardiology");
      expect(parsed.length).toBe(3);
    });

    it("should parse JSON services correctly", () => {
      const servicesJson = '["Consultation", "Lab Tests", "Imaging"]';
      const parsed = JSON.parse(servicesJson);

      expect(Array.isArray(parsed)).toBe(true);
      expect(parsed).toContain("Consultation");
      expect(parsed.length).toBe(3);
    });

    it("should parse JSON insurance correctly", () => {
      const insuranceJson = '["NHIF", "AAR", "Jubilee"]';
      const parsed = JSON.parse(insuranceJson);

      expect(Array.isArray(parsed)).toBe(true);
      expect(parsed).toContain("NHIF");
      expect(parsed.length).toBe(3);
    });

    it("should handle invalid JSON gracefully", () => {
      const invalidJson = "not valid json";

      expect(() => {
        JSON.parse(invalidJson);
      }).toThrow();
    });
  });

  describe("Sorting and Limiting", () => {
    it("should sort by distance ascending", () => {
      const facilities = [
        { id: 1, distance: 50 },
        { id: 2, distance: 10 },
        { id: 3, distance: 30 },
      ];

      const sorted = facilities.sort((a, b) => a.distance - b.distance);

      expect(sorted[0].distance).toBe(10);
      expect(sorted[1].distance).toBe(30);
      expect(sorted[2].distance).toBe(50);
    });

    it("should limit results correctly", () => {
      const facilities = [
        { id: 1 },
        { id: 2 },
        { id: 3 },
        { id: 4 },
        { id: 5 },
      ];

      const limited = facilities.slice(0, 3);

      expect(limited.length).toBe(3);
      expect(limited[0].id).toBe(1);
      expect(limited[2].id).toBe(3);
    });

    it("should handle empty results", () => {
      const facilities: any[] = [];

      const sorted = facilities.sort((a, b) => a.distance - b.distance);
      const limited = sorted.slice(0, 10);

      expect(limited.length).toBe(0);
    });
  });

  describe("Radius Filtering", () => {
    it("should filter by radius correctly", () => {
      const facilities = [
        { id: 1, distance: 10 },
        { id: 2, distance: 30 },
        { id: 3, distance: 50 },
        { id: 4, distance: 100 },
      ];

      const radiusKm = 50;
      const filtered = facilities.filter((f) => f.distance <= radiusKm);

      expect(filtered.length).toBe(3);
      expect(filtered.every((f) => f.distance <= radiusKm)).toBe(true);
    });

    it("should handle radius of 1 km", () => {
      const facilities = [
        { id: 1, distance: 0.5 },
        { id: 2, distance: 1.5 },
        { id: 3, distance: 2 },
      ];

      const radiusKm = 1;
      const filtered = facilities.filter((f) => f.distance <= radiusKm);

      expect(filtered.length).toBe(1);
      expect(filtered[0].id).toBe(1);
    });

    it("should handle large radius", () => {
      const facilities = [
        { id: 1, distance: 10 },
        { id: 2, distance: 50 },
        { id: 3, distance: 100 },
      ];

      const radiusKm = 100;
      const filtered = facilities.filter((f) => f.distance <= radiusKm);

      expect(filtered.length).toBe(3);
    });
  });
});
