import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import {
  pharmacies,
  pharmacyLocations,
  pharmacyInventory,
  pharmacyStaff,
  users,
} from "../drizzle/schema";
import { eq, and, desc, like, ilike } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

export const pharmacyManagementRouter = router({
  // Register pharmacy
  registerPharmacy: protectedProcedure
    .input(
      z.object({
        name: z.string(),
        description: z.string().optional(),
        phone: z.string(),
        email: z.string().email().optional(),
        website: z.string().optional(),
        address: z.string(),
        city: z.string(),
        region: z.string().optional(),
        latitude: z.number().optional(),
        longitude: z.number().optional(),
        operatingHours: z.string().optional(), // JSON
        services: z.string().optional(), // JSON array
        acceptedPaymentMethods: z.string().optional(), // JSON array
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();

      const result = await db.insert(pharmacies).values({
        name: input.name,
        description: input.description,
        phone: input.phone,
        email: input.email,
        website: input.website,
        address: input.address,
        city: input.city,
        region: input.region,
        latitude: input.latitude ? input.latitude.toString() : undefined,
        longitude: input.longitude ? input.longitude.toString() : undefined,
        operatingHours: input.operatingHours,
        services: input.services,
        acceptedPaymentMethods: input.acceptedPaymentMethods,
        isVerified: false,
        isActive: true,
      });

      return { success: true, pharmacyId: (result as any).insertId };
    }),

  // Add pharmacy location/branch
  addPharmacyLocation: protectedProcedure
    .input(
      z.object({
        pharmacyId: z.number(),
        name: z.string(),
        address: z.string(),
        county: z.string(),
        subCounty: z.string(),
        ward: z.string().optional(),
        latitude: z.number().optional(),
        longitude: z.number().optional(),
        operatingHours: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().email().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();

      const result = await db.insert(pharmacyLocations).values({
        pharmacyId: input.pharmacyId,
        name: input.name,
        address: input.address,
        county: input.county,
        subCounty: input.subCounty,
        ward: input.ward,
        latitude: input.latitude ? input.latitude.toString() : undefined,
        longitude: input.longitude ? input.longitude.toString() : undefined,
        operatingHours: input.operatingHours,
        phone: input.phone,
        email: input.email,
        isActive: true,
      });

      return { success: true, locationId: (result as any).insertId };
    }),

  // Search pharmacies by location
  searchPharmaciesByLocation: protectedProcedure
    .input(
      z.object({
        county: z.string().optional(),
        subCounty: z.string().optional(),
        ward: z.string().optional(),
        limit: z.number().default(20),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();

      let query = db
        .select()
        .from(pharmacyLocations)
        .where(eq(pharmacyLocations.isActive, true));

      if (input.county) {
        query = query.where(ilike(pharmacyLocations.county, `%${input.county}%`));
      }
      if (input.subCounty) {
        query = query.where(ilike(pharmacyLocations.subCounty, `%${input.subCounty}%`));
      }
      if (input.ward) {
        query = query.where(ilike(pharmacyLocations.ward, `%${input.ward}%`));
      }

      const result = await query.limit(input.limit);
      return result;
    }),

  // Add inventory
  addInventory: protectedProcedure
    .input(
      z.object({
        pharmacyId: z.number(),
        medicationName: z.string(),
        strength: z.string().optional(),
        form: z.string().optional(),
        manufacturer: z.string().optional(),
        batchNumber: z.string().optional(),
        quantityInStock: z.number(),
        reorderLevel: z.number().default(10),
        costPrice: z.number().optional(),
        sellingPrice: z.number(),
        expiryDate: z.date().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();

      const result = await db.insert(pharmacyInventory).values({
        pharmacyId: input.pharmacyId,
        medicationName: input.medicationName,
        strength: input.strength,
        form: input.form,
        manufacturer: input.manufacturer,
        batchNumber: input.batchNumber,
        quantityInStock: input.quantityInStock,
        reorderLevel: input.reorderLevel,
        costPrice: input.costPrice ? input.costPrice.toString() : undefined,
        sellingPrice: input.sellingPrice.toString(),
        expiryDate: input.expiryDate,
        isAvailable: input.quantityInStock > 0,
      });

      return { success: true, inventoryId: (result as any).insertId };
    }),

  // Update inventory
  updateInventory: protectedProcedure
    .input(
      z.object({
        inventoryId: z.number(),
        quantityInStock: z.number().optional(),
        sellingPrice: z.number().optional(),
        expiryDate: z.date().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();

      await db
        .update(pharmacyInventory)
        .set({
          quantityInStock: input.quantityInStock,
          sellingPrice: input.sellingPrice ? input.sellingPrice.toString() : undefined,
          expiryDate: input.expiryDate,
          isAvailable: input.quantityInStock ? input.quantityInStock > 0 : undefined,
          lastRestockedDate: input.quantityInStock ? new Date() : undefined,
        })
        .where(eq(pharmacyInventory.id, input.inventoryId));

      return { success: true };
    }),

  // Get pharmacy inventory
  getInventory: protectedProcedure
    .input(
      z.object({
        pharmacyId: z.number(),
        medicationName: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();

      let query = db
        .select()
        .from(pharmacyInventory)
        .where(eq(pharmacyInventory.pharmacyId, input.pharmacyId));

      if (input.medicationName) {
        query = query.where(ilike(pharmacyInventory.medicationName, `%${input.medicationName}%`));
      }

      const result = await query.orderBy(desc(pharmacyInventory.createdAt));
      return result;
    }),

  // Add pharmacy staff
  addPharmacyStaff: protectedProcedure
    .input(
      z.object({
        pharmacyId: z.number(),
        userId: z.number(),
        role: z.enum(["pharmacist", "technician", "manager", "owner"]),
        licenseNumber: z.string().optional(),
        licenseExpiryDate: z.date().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const result = await db.insert(pharmacyStaff).values({
        pharmacyId: input.pharmacyId,
        userId: input.userId,
        role: input.role,
        licenseNumber: input.licenseNumber,
        licenseExpiryDate: input.licenseExpiryDate,
        isActive: true,
      });

      return { success: true, staffId: (result as any).insertId };
    }),

  // Get pharmacy staff
  getPharmacyStaff: protectedProcedure
    .input(z.object({ pharmacyId: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const result = await db
        .select()
        .from(pharmacyStaff)
        .where(
          and(
            eq(pharmacyStaff.pharmacyId, input.pharmacyId),
            eq(pharmacyStaff.isActive, true)
          )
        );

      return result;
    }),

  // Get all pharmacies (for admin)
  getAllPharmacies: protectedProcedure
    .input(
      z.object({
        verified: z.boolean().optional(),
        limit: z.number().default(50),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      let query: any = db.select().from(pharmacies);

      if (input.verified !== undefined) {
        query = query.where(eq(pharmacies.isVerified, input.verified));
      }

      const result = await query
        .limit(input.limit)
        .orderBy(desc(pharmacies.createdAt));

      return result;
    }),

  // Get pharmacy details
  getPharmacyDetails: protectedProcedure
    .input(z.object({ pharmacyId: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const pharmacy = await db
        .select()
        .from(pharmacies)
        .where(eq(pharmacies.id, input.pharmacyId))
        .limit(1);

      if (!pharmacy.length) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Pharmacy not found",
        });
      }

      const locations = await db
        .select()
        .from(pharmacyLocations)
        .where(eq(pharmacyLocations.pharmacyId, input.pharmacyId));

      const staff = await db
        .select()
        .from(pharmacyStaff)
        .where(eq(pharmacyStaff.pharmacyId, input.pharmacyId));

      return {
        ...pharmacy[0],
        locations,
        staff,
      };
    }),
});
