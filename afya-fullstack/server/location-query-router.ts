import { router, publicProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { pharmacies, clinics } from "../drizzle/schema";
import { TRPCError } from "@trpc/server";
import { sql } from "drizzle-orm";

/**
 * Haversine formula to calculate distance between two coordinates
 * Returns distance in kilometers
 */
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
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

export const locationQueryRouter = router({
  /**
   * Get nearby pharmacies within a specified radius
   */
  getNearbyPharmacies: publicProcedure
    .input(
      z.object({
        latitude: z.number().min(-90).max(90),
        longitude: z.number().min(-180).max(180),
        radiusKm: z.number().min(1).max(100).default(50),
        limit: z.number().min(1).max(100).default(20),
        verified: z.boolean().optional(),
        active: z.boolean().default(true),
      })
    )
    .query(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

        const allPharmacies = await db
          .select()
          .from(pharmacies)
          .where(
            input.active
              ? sql`${pharmacies.isActive} = true`
              : undefined
          )
          .limit(1000);

        // Filter by verified status if specified
        let filtered = allPharmacies;
        if (input.verified !== undefined) {
          filtered = filtered.filter((p) => p.isVerified === input.verified);
        }

        // Calculate distances and filter by radius
        const nearby = filtered
          .map((pharmacy) => ({
            ...pharmacy,
            distance: calculateDistance(
              input.latitude,
              input.longitude,
              parseFloat(pharmacy.latitude?.toString() || "0"),
              parseFloat(pharmacy.longitude?.toString() || "0")
            ),
          }))
          .filter((p) => p.distance <= input.radiusKm)
          .sort((a, b) => a.distance - b.distance)
          .slice(0, input.limit);

        return {
          success: true,
          pharmacies: nearby,
          count: nearby.length,
          searchRadius: input.radiusKm,
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error instanceof Error ? error.message : "Failed to fetch nearby pharmacies",
        });
      }
    }),

  /**
   * Get nearby clinics within a specified radius
   */
  getNearByClinics: publicProcedure
    .input(
      z.object({
        latitude: z.number().min(-90).max(90),
        longitude: z.number().min(-180).max(180),
        radiusKm: z.number().min(1).max(100).default(50),
        limit: z.number().min(1).max(100).default(20),
        verified: z.boolean().optional(),
        active: z.boolean().default(true),
        specialties: z.array(z.string()).optional(),
        facilities: z.array(z.string()).optional(),
      })
    )
    .query(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

        let allClinics = await db.select().from(clinics).limit(1000);

        // Filter by verified status if specified
        let filtered = allClinics;
        if (input.verified !== undefined) {
          filtered = filtered.filter((c) => c.isVerified === input.verified);
        }

        // Filter by specialties if provided
        if (input.specialties && input.specialties.length > 0) {
          filtered = filtered.filter((clinic) => {
            if (!clinic.specialties) return false;
            const clinicSpecs = JSON.parse(clinic.specialties);
            return input.specialties!.some((spec) => clinicSpecs.includes(spec));
          });
        }

        // Filter by facilities if provided
        if (input.facilities && input.facilities.length > 0) {
          filtered = filtered.filter((clinic) => {
            const facilityMap: { [key: string]: boolean } = {
              emergency: clinic.hasEmergency || false,
              lab: clinic.hasLab || false,
              imaging: clinic.hasImaging || false,
              pharmacy: clinic.hasPharmacy || false,
            };
            return input.facilities!.some((fac) => facilityMap[fac]);
          });
        }

        // Calculate distances and filter by radius
        const nearby = filtered
          .map((clinic) => ({
            ...clinic,
            distance: calculateDistance(
              input.latitude,
              input.longitude,
              parseFloat(clinic.latitude?.toString() || "0"),
              parseFloat(clinic.longitude?.toString() || "0")
            ),
          }))
          .filter((c) => c.distance <= input.radiusKm)
          .sort((a, b) => a.distance - b.distance)
          .slice(0, input.limit);

        return {
          success: true,
          clinics: nearby,
          count: nearby.length,
          searchRadius: input.radiusKm,
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error instanceof Error ? error.message : "Failed to fetch nearby clinics",
        });
      }
    }),

  /**
   * Search pharmacies by city or region
   */
  searchPharmaciesByLocation: publicProcedure
    .input(
      z.object({
        city: z.string().optional(),
        region: z.string().optional(),
        verified: z.boolean().optional(),
        active: z.boolean().default(true),
        limit: z.number().min(1).max(100).default(20),
      })
    )
    .query(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

        let results = await db.select().from(pharmacies).limit(1000);
        
        if (input.active) {
          results = results.filter((p) => p.isActive === true);
        }

        // Filter by city
        if (input.city) {
          results = results.filter((p) =>
            p.city?.toLowerCase().includes(input.city!.toLowerCase())
          );
        }

        // Filter by region
        if (input.region) {
          results = results.filter((p) =>
            p.region?.toLowerCase().includes(input.region!.toLowerCase())
          );
        }

        // Filter by verified
        if (input.verified !== undefined) {
          results = results.filter((p) => p.isVerified === input.verified);
        }

        return {
          success: true,
          pharmacies: results.slice(0, input.limit),
          count: results.length,
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error instanceof Error ? error.message : "Failed to search pharmacies",
        });
      }
    }),

  /**
   * Search clinics by city, region, or specialty
   */
  searchClinicsByLocation: publicProcedure
    .input(
      z.object({
        city: z.string().optional(),
        region: z.string().optional(),
        specialty: z.string().optional(),
        verified: z.boolean().optional(),
        active: z.boolean().default(true),
        limit: z.number().min(1).max(100).default(20),
      })
    )
    .query(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

        let results = await db.select().from(clinics).limit(1000);
        
        if (input.active) {
          results = results.filter((c) => c.isActive === true);
        }

        // Filter by city
        if (input.city) {
          results = results.filter((c) =>
            c.city?.toLowerCase().includes(input.city!.toLowerCase())
          );
        }

        // Filter by region
        if (input.region) {
          results = results.filter((c) =>
            c.region?.toLowerCase().includes(input.region!.toLowerCase())
          );
        }

        // Filter by specialty
        if (input.specialty) {
          results = results.filter((clinic) => {
            if (!clinic.specialties) return false;
            const specs = JSON.parse(clinic.specialties);
            return specs.some((s: string) =>
              s.toLowerCase().includes(input.specialty!.toLowerCase())
            );
          });
        }

        // Filter by verified
        if (input.verified !== undefined) {
          results = results.filter((c) => c.isVerified === input.verified);
        }

        return {
          success: true,
          clinics: results.slice(0, input.limit),
          count: results.length,
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error instanceof Error ? error.message : "Failed to search clinics",
        });
      }
    }),

  /**
   * Get facility details by ID (pharmacy or clinic)
   */
  getPharmacyDetails: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

        const pharmacy = await db
          .select()
          .from(pharmacies)
          .where(sql`${pharmacies.id} = ${input.id}`)
          .limit(1);

        if (!pharmacy || pharmacy.length === 0) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Pharmacy not found" });
        }

        return {
          success: true,
          pharmacy: pharmacy[0],
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error instanceof Error ? error.message : "Failed to fetch pharmacy details",
        });
      }
    }),

  /**
   * Get clinic details by ID
   */
  getClinicDetails: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

        const clinic = await db
          .select()
          .from(clinics)
          .where(sql`${clinics.id} = ${input.id}`)
          .limit(1);

        if (!clinic || clinic.length === 0) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Clinic not found" });
        }

        return {
          success: true,
          clinic: clinic[0],
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error instanceof Error ? error.message : "Failed to fetch clinic details",
        });
      }
    }),
});
