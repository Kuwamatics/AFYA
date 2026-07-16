import { router, publicProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { eq, like, and, or, desc, sql } from "drizzle-orm";
import { pharmacies } from "../drizzle/schema";
import { TRPCError } from "@trpc/server";

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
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
  return R * c;
}

export const pharmacySearchAdvancedRouter = router({
  search: publicProcedure
    .input(
      z.object({
        query: z.string().optional(),
        city: z.string().optional(),
        region: z.string().optional(),
        service: z.string().optional(),
        minRating: z.number().min(0).max(5).optional(),
        paymentMethod: z.string().optional(),
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const conditions = [eq(pharmacies.isActive, true), eq(pharmacies.isVerified, true)];

      if (input.query) {
        conditions.push(
          or(
            like(pharmacies.name, `%${input.query}%`),
            like(pharmacies.address, `%${input.query}%`),
            like(pharmacies.description, `%${input.query}%`)
          )
        );
      }

      if (input.city) {
        conditions.push(like(pharmacies.city, `%${input.city}%`));
      }

      if (input.region) {
        conditions.push(like(pharmacies.region, `%${input.region}%`));
      }

      if (input.minRating !== undefined) {
        conditions.push(sql`${pharmacies.averageRating} >= ${input.minRating}`);
      }

      let query = db.select().from(pharmacies).where(and(...conditions));

      const results = await query.orderBy(desc(pharmacies.averageRating)).limit(input.limit).offset(input.offset);

      let filtered = results;
      if (input.service || input.paymentMethod) {
        filtered = results.filter((pharmacy: any) => {
          const services = pharmacy.services ? JSON.parse(pharmacy.services) : [];
          const paymentMethods = pharmacy.acceptedPaymentMethods ? JSON.parse(pharmacy.acceptedPaymentMethods) : [];

          if (input.service && !services.includes(input.service)) {
            return false;
          }
          if (input.paymentMethod && !paymentMethods.includes(input.paymentMethod)) {
            return false;
          }
          return true;
        });
      }

      return filtered;
    }),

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

      const allPharmacies = await db
        .select()
        .from(pharmacies)
        .where(and(eq(pharmacies.isActive, true), eq(pharmacies.isVerified, true)));

      const nearby = allPharmacies
        .map((pharmacy: any) => {
          const pharmacyLat = pharmacy.latitude ? parseFloat(pharmacy.latitude.toString()) : null;
          const pharmacyLon = pharmacy.longitude ? parseFloat(pharmacy.longitude.toString()) : null;

          if (!pharmacyLat || !pharmacyLon) return null;

          const distance = calculateDistance(input.latitude, input.longitude, pharmacyLat, pharmacyLon);
          return {
            ...pharmacy,
            distance,
          };
        })
        .filter((p: any) => p && p.distance <= input.radiusKm)
        .sort((a: any, b: any) => a.distance - b.distance)
        .slice(0, input.limit);

      return nearby;
    }),

  getCities: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

    const results = await db
      .selectDistinct({ city: pharmacies.city })
      .from(pharmacies)
      .where(and(eq(pharmacies.isActive, true), eq(pharmacies.isVerified, true)))
      .orderBy(pharmacies.city);

    return results.map((r) => r.city).filter(Boolean);
  }),

  getRegions: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

    const results = await db
      .selectDistinct({ region: pharmacies.region })
      .from(pharmacies)
      .where(and(eq(pharmacies.isActive, true), eq(pharmacies.isVerified, true)))
      .orderBy(pharmacies.region);

    return results.map((r) => r.region).filter(Boolean);
  }),

  getServices: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

    const results = await db
      .select({ services: pharmacies.services })
      .from(pharmacies)
      .where(and(eq(pharmacies.isActive, true), eq(pharmacies.isVerified, true)));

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

  getPaymentMethods: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

    const results = await db
      .select({ acceptedPaymentMethods: pharmacies.acceptedPaymentMethods })
      .from(pharmacies)
      .where(and(eq(pharmacies.isActive, true), eq(pharmacies.isVerified, true)));

    const paymentSet = new Set<string>();
    results.forEach((r: any) => {
      if (r.acceptedPaymentMethods) {
        try {
          const parsed = JSON.parse(r.acceptedPaymentMethods);
          if (Array.isArray(parsed)) {
            parsed.forEach((p: string) => paymentSet.add(p));
          }
        } catch {
          // Skip invalid JSON
        }
      }
    });

    return Array.from(paymentSet).sort();
  }),

  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const result = await db.select().from(pharmacies).where(eq(pharmacies.id, input.id));
      return result[0] || null;
    }),
});
