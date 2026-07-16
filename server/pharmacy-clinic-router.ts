import { router, protectedProcedure, publicProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { pharmacies, clinics } from "../drizzle/schema";
import { eq, like, and, or } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

export const pharmacyClinicRouter = router({
  // ─── Pharmacies ────────────────────────────────────────────────────────────

  /**
   * Add a pharmacy (admin only)
   */
  addPharmacy: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        address: z.string().min(1),
        city: z.string().min(1),
        region: z.string().optional(),
        phone: z.string().min(1),
        email: z.string().email().optional(),
        website: z.string().optional(),
        operatingHours: z.string().optional(),
        services: z.string().optional(),
        acceptedPaymentMethods: z.string().optional(),
        latitude: z.number().optional(),
        longitude: z.number().optional(),
        isVerified: z.boolean().default(false),
        isActive: z.boolean().default(true),
      })
    )
    .mutation(async ({ ctx, input }: any) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only admins can add pharmacies",
        });
      }

      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const pharmacyData: any = {
        name: input.name,
        phone: input.phone,
        address: input.address,
        city: input.city,
      };
      if (input.description) pharmacyData.description = input.description;
      if (input.region) pharmacyData.region = input.region;
      if (input.email) pharmacyData.email = input.email;
      if (input.website) pharmacyData.website = input.website;
      if (input.operatingHours) pharmacyData.operatingHours = input.operatingHours;
      if (input.services) pharmacyData.services = input.services;
      if (input.acceptedPaymentMethods) pharmacyData.acceptedPaymentMethods = input.acceptedPaymentMethods;
      if (input.latitude) pharmacyData.latitude = input.latitude;
      if (input.longitude) pharmacyData.longitude = input.longitude;
      if (input.isVerified !== undefined) pharmacyData.isVerified = input.isVerified;
      if (input.isActive !== undefined) pharmacyData.isActive = input.isActive;
      
      await db.insert(pharmacies).values(pharmacyData);

      return { success: true };
    }),

  /**
   * Get all pharmacies (public)
   */
  getAllPharmacies: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

    const result = await db.select().from(pharmacies).where(eq(pharmacies.isActive, true));
    return result;
  }),

  /**
   * Search pharmacies by name, city, or region
   */
  searchPharmacies: publicProcedure
    .input(
      z.object({
        query: z.string().min(1),
        limit: z.number().default(10),
      })
    )
    .query(async ({ input }: any) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const result = await db
        .select()
        .from(pharmacies)
        .where(
          and(
            or(
              like(pharmacies.name, `%${input.query}%`),
              like(pharmacies.city, `%${input.query}%`),
              like(pharmacies.region, `%${input.query}%`)
            ),
            eq(pharmacies.isActive, true)
          )
        )
        .limit(input.limit);

      return result;
    }),

  /**
   * Get pharmacies by city
   */
  getPharmaciesByCity: publicProcedure
    .input(z.object({ city: z.string().min(1) }))
    .query(async ({ input }: any) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const result = await db
        .select()
        .from(pharmacies)
        .where(
          and(
            like(pharmacies.city, `%${input.city}%`),
            eq(pharmacies.isActive, true)
          )
        );

      return result;
    }),

  /**
   * Get verified pharmacies
   */
  getVerifiedPharmacies: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

    const result = await db
      .select()
      .from(pharmacies)
      .where(
        and(
          eq(pharmacies.isVerified, true),
          eq(pharmacies.isActive, true)
        )
      );

    return result;
  }),

  /**
   * Update pharmacy (admin only)
   */
  updatePharmacy: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        region: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().email().optional(),
        website: z.string().optional(),
        operatingHours: z.string().optional(),
        services: z.string().optional(),
        acceptedPaymentMethods: z.string().optional(),
        isVerified: z.boolean().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }: any) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only admins can update pharmacies",
        });
      }

      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const updateData: any = {};
      if (input.name !== undefined) updateData.name = input.name;
      if (input.description !== undefined) updateData.description = input.description;
      if (input.address !== undefined) updateData.address = input.address;
      if (input.city !== undefined) updateData.city = input.city;
      if (input.region !== undefined) updateData.region = input.region;
      if (input.phone !== undefined) updateData.phone = input.phone;
      if (input.email !== undefined) updateData.email = input.email;
      if (input.website !== undefined) updateData.website = input.website;
      if (input.operatingHours !== undefined) updateData.operatingHours = input.operatingHours;
      if (input.services !== undefined) updateData.services = input.services;
      if (input.acceptedPaymentMethods !== undefined) updateData.acceptedPaymentMethods = input.acceptedPaymentMethods;
      if (input.isVerified !== undefined) updateData.isVerified = input.isVerified;
      if (input.isActive !== undefined) updateData.isActive = input.isActive;

      await db.update(pharmacies).set(updateData).where(eq(pharmacies.id, input.id));

      return { success: true };
    }),

  // ─── Clinics ───────────────────────────────────────────────────────────────

  /**
   * Add a clinic (admin only)
   */
  addClinic: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        address: z.string().min(1),
        city: z.string().min(1),
        region: z.string().optional(),
        phone: z.string().min(1),
        email: z.string().email().optional(),
        website: z.string().optional(),
        operatingHours: z.string().optional(),
        services: z.string().optional(),
        specialties: z.string().optional(),
        acceptedInsurance: z.string().optional(),
        latitude: z.number().optional(),
        longitude: z.number().optional(),
        hasEmergency: z.boolean().default(false),
        hasLab: z.boolean().default(false),
        hasImaging: z.boolean().default(false),
        hasPharmacy: z.boolean().default(false),
        isVerified: z.boolean().default(false),
        isActive: z.boolean().default(true),
      })
    )
    .mutation(async ({ ctx, input }: any) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only admins can add clinics",
        });
      }

      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const clinicData: any = {
        name: input.name,
        phone: input.phone,
        address: input.address,
        city: input.city,
      };
      if (input.description) clinicData.description = input.description;
      if (input.region) clinicData.region = input.region;
      if (input.email) clinicData.email = input.email;
      if (input.website) clinicData.website = input.website;
      if (input.operatingHours) clinicData.operatingHours = input.operatingHours;
      if (input.services) clinicData.services = input.services;
      if (input.specialties) clinicData.specialties = input.specialties;
      if (input.acceptedInsurance) clinicData.acceptedInsurance = input.acceptedInsurance;
      if (input.latitude) clinicData.latitude = input.latitude;
      if (input.longitude) clinicData.longitude = input.longitude;
      if (input.hasEmergency !== undefined) clinicData.hasEmergency = input.hasEmergency;
      if (input.hasLab !== undefined) clinicData.hasLab = input.hasLab;
      if (input.hasImaging !== undefined) clinicData.hasImaging = input.hasImaging;
      if (input.hasPharmacy !== undefined) clinicData.hasPharmacy = input.hasPharmacy;
      if (input.isVerified !== undefined) clinicData.isVerified = input.isVerified;
      if (input.isActive !== undefined) clinicData.isActive = input.isActive;
      
      await db.insert(clinics).values(clinicData);

      return { success: true };
    }),

  /**
   * Get all clinics (public)
   */
  getAllClinics: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

    const result = await db.select().from(clinics).where(eq(clinics.isActive, true));
    return result;
  }),

  /**
   * Search clinics by name, city, or specialty
   */
  searchClinics: publicProcedure
    .input(
      z.object({
        query: z.string().min(1),
        limit: z.number().default(10),
      })
    )
    .query(async ({ input }: any) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const result = await db
        .select()
        .from(clinics)
        .where(
          and(
            or(
              like(clinics.name, `%${input.query}%`),
              like(clinics.city, `%${input.query}%`),
              like(clinics.specialties, `%${input.query}%`)
            ),
            eq(clinics.isActive, true)
          )
        )
        .limit(input.limit);

      return result;
    }),

  /**
   * Get clinics by city
   */
  getClinicsByCity: publicProcedure
    .input(z.object({ city: z.string().min(1) }))
    .query(async ({ input }: any) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const result = await db
        .select()
        .from(clinics)
        .where(
          and(
            like(clinics.city, `%${input.city}%`),
            eq(clinics.isActive, true)
          )
        );

      return result;
    }),

  /**
   * Get clinics by specialty
   */
  getClinicsBySpecialty: publicProcedure
    .input(z.object({ specialty: z.string().min(1) }))
    .query(async ({ input }: any) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const result = await db
        .select()
        .from(clinics)
        .where(
          and(
            like(clinics.specialties, `%${input.specialty}%`),
            eq(clinics.isActive, true)
          )
        );

      return result;
    }),

  /**
   * Get clinics with emergency services
   */
  getEmergencyClinics: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

    const result = await db
      .select()
      .from(clinics)
      .where(
        and(
          eq(clinics.hasEmergency, true),
          eq(clinics.isActive, true)
        )
      );

    return result;
  }),

  /**
   * Get clinics with lab facilities
   */
  getLabClinics: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

    const result = await db
      .select()
      .from(clinics)
      .where(
        and(
          eq(clinics.hasLab, true),
          eq(clinics.isActive, true)
        )
      );

    return result;
  }),

  /**
   * Get verified clinics
   */
  getVerifiedClinics: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

    const result = await db
      .select()
      .from(clinics)
      .where(
        and(
          eq(clinics.isVerified, true),
          eq(clinics.isActive, true)
        )
      );

    return result;
  }),

  /**
   * Update clinic (admin only)
   */
  updateClinic: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        region: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().email().optional(),
        website: z.string().optional(),
        operatingHours: z.string().optional(),
        services: z.string().optional(),
        specialties: z.string().optional(),
        acceptedInsurance: z.string().optional(),
        hasEmergency: z.boolean().optional(),
        hasLab: z.boolean().optional(),
        hasImaging: z.boolean().optional(),
        hasPharmacy: z.boolean().optional(),
        isVerified: z.boolean().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }: any) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only admins can update clinics",
        });
      }

      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const updateData: any = {};
      if (input.name !== undefined) updateData.name = input.name;
      if (input.description !== undefined) updateData.description = input.description;
      if (input.address !== undefined) updateData.address = input.address;
      if (input.city !== undefined) updateData.city = input.city;
      if (input.region !== undefined) updateData.region = input.region;
      if (input.phone !== undefined) updateData.phone = input.phone;
      if (input.email !== undefined) updateData.email = input.email;
      if (input.website !== undefined) updateData.website = input.website;
      if (input.operatingHours !== undefined) updateData.operatingHours = input.operatingHours;
      if (input.services !== undefined) updateData.services = input.services;
      if (input.specialties !== undefined) updateData.specialties = input.specialties;
      if (input.acceptedInsurance !== undefined) updateData.acceptedInsurance = input.acceptedInsurance;
      if (input.hasEmergency !== undefined) updateData.hasEmergency = input.hasEmergency;
      if (input.hasLab !== undefined) updateData.hasLab = input.hasLab;
      if (input.hasImaging !== undefined) updateData.hasImaging = input.hasImaging;
      if (input.hasPharmacy !== undefined) updateData.hasPharmacy = input.hasPharmacy;
      if (input.isVerified !== undefined) updateData.isVerified = input.isVerified;
      if (input.isActive !== undefined) updateData.isActive = input.isActive;

      await db.update(clinics).set(updateData).where(eq(clinics.id, input.id));

      return { success: true };
    }),
});
