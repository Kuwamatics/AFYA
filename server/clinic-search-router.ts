import { router, publicProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { clinics } from "../drizzle/schema";
import { eq, like, and, or, desc, sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

/**
 * Calculate distance between two coordinates using Haversine formula (in km)
 */
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export const clinicSearchRouter = router({
  /**
   * Advanced search for clinics with filters
   */
  search: publicProcedure
    .input(
      z.object({
        query: z.string().optional(),
        city: z.string().optional(),
        region: z.string().optional(),
        specialty: z.string().optional(),
        service: z.string().optional(),
        minRating: z.number().min(0).max(5).optional(),
        hasEmergency: z.boolean().optional(),
        hasLab: z.boolean().optional(),
        hasImaging: z.boolean().optional(),
        hasPharmacy: z.boolean().optional(),
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const conditions = [eq(clinics.isActive, true), eq(clinics.isVerified, true)];

      // Search by name or address
      if (input.query) {
        conditions.push(
          or(
            like(clinics.name, `%${input.query}%`),
            like(clinics.address, `%${input.query}%`),
            like(clinics.description, `%${input.query}%`)
          )
        );
      }

      // Filter by city
      if (input.city) {
        conditions.push(like(clinics.city, `%${input.city}%`));
      }

      // Filter by region
      if (input.region) {
        conditions.push(like(clinics.region, `%${input.region}%`));
      }

      // Filter by minimum rating
      if (input.minRating !== undefined) {
        conditions.push(sql`${clinics.averageRating} >= ${input.minRating}`);
      }

      // Filter by facilities
      if (input.hasEmergency !== undefined) {
        conditions.push(eq(clinics.hasEmergency, input.hasEmergency));
      }
      if (input.hasLab !== undefined) {
        conditions.push(eq(clinics.hasLab, input.hasLab));
      }
      if (input.hasImaging !== undefined) {
        conditions.push(eq(clinics.hasImaging, input.hasImaging));
      }
      if (input.hasPharmacy !== undefined) {
        conditions.push(eq(clinics.hasPharmacy, input.hasPharmacy));
      }

      let query = db.select().from(clinics).where(and(...conditions));

      // Filter by specialty or service (requires JSON parsing in application)
      const results = await query.orderBy(desc(clinics.averageRating)).limit(input.limit).offset(input.offset);

      // Post-process to filter by specialty/service
      let filtered = results;
      if (input.specialty || input.service) {
        filtered = results.filter((clinic: any) => {
          const specialties = clinic.specialties ? JSON.parse(clinic.specialties) : [];
          const services = clinic.services ? JSON.parse(clinic.services) : [];

          if (input.specialty && !specialties.includes(input.specialty)) {
            return false;
          }
          if (input.service && !services.includes(input.service)) {
            return false;
          }
          return true;
        });
      }

      return filtered;
    }),

  /**
   * Get nearby clinics based on coordinates
   */
  nearby: publicProcedure
    .input(
      z.object({
        latitude: z.number(),
        longitude: z.number(),
        radiusKm: z.number().default(5),
        limit: z.number().default(20),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const allClinics = await db
        .select()
        .from(clinics)
        .where(and(eq(clinics.isActive, true), eq(clinics.isVerified, true)));

      // Calculate distances and filter
      const nearby = allClinics
        .map((clinic: any) => {
          const clinicLat = clinic.latitude ? parseFloat(clinic.latitude.toString()) : null;
          const clinicLon = clinic.longitude ? parseFloat(clinic.longitude.toString()) : null;

          if (!clinicLat || !clinicLon) return null;

          const distance = calculateDistance(input.latitude, input.longitude, clinicLat, clinicLon);
          return {
            ...clinic,
            distance,
          };
        })
        .filter((c: any) => c && c.distance <= input.radiusKm)
        .sort((a: any, b: any) => a.distance - b.distance)
        .slice(0, input.limit);

      return nearby;
    }),

  /**
   * Get available cities for filtering
   */
  getCities: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

    const results = await db
      .selectDistinct({ city: clinics.city })
      .from(clinics)
      .where(and(eq(clinics.isActive, true), eq(clinics.isVerified, true)))
      .orderBy(clinics.city);

    return results.map((r) => r.city).filter(Boolean);
  }),

  /**
   * Get available regions for filtering
   */
  getRegions: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

    const results = await db
      .selectDistinct({ region: clinics.region })
      .from(clinics)
      .where(and(eq(clinics.isActive, true), eq(clinics.isVerified, true)))
      .orderBy(clinics.region);

    return results.map((r) => r.region).filter(Boolean);
  }),

  /**
   * Get available specialties for filtering
   */
  getSpecialties: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

    const results = await db
      .select({ specialties: clinics.specialties })
      .from(clinics)
      .where(and(eq(clinics.isActive, true), eq(clinics.isVerified, true)));

    const specialtySet = new Set<string>();
    results.forEach((r: any) => {
      if (r.specialties) {
        try {
          const parsed = JSON.parse(r.specialties);
          if (Array.isArray(parsed)) {
            parsed.forEach((s: string) => specialtySet.add(s));
          }
        } catch {
          // Skip invalid JSON
        }
      }
    });

    return Array.from(specialtySet).sort();
  }),

  /**
   * Get available services for filtering
   */
  getServices: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

    const results = await db
      .select({ services: clinics.services })
      .from(clinics)
      .where(and(eq(clinics.isActive, true), eq(clinics.isVerified, true)));

    const serviceSet = new Set<string>();
    results.forEach((r: any) => {
      if (r.services) {
        try {
          const parsed = JSON.parse(r.services);
          if (Array.isArray(parsed)) {
            parsed.forEach((s: string) => serviceSet.add(s));
          }
        } catch {
          // Skip invalid JSON
        }
      }
    });

    return Array.from(serviceSet).sort();
  }),

  /**
   * Get clinic by ID
   */
  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const result = await db.select().from(clinics).where(eq(clinics.id, input.id));
      return result[0] || null;
    }),
});
