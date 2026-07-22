import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { getDb } from "./db";
import { pharmacies } from "../drizzle/schema";
import { adminProcedure } from "./_core/trpc";
import { eq, and } from "drizzle-orm";

export const pharmacyImportRouter = {
  // Import pharmacies from CSV
  importPharmaciesFromCSV: adminProcedure
    .input(
      z.object({
        csvData: z.string().describe("CSV data as string"),
        overwrite: z.boolean().default(false).describe("Overwrite existing pharmacies"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      try {
        // Parse CSV
        const lines = input.csvData.trim().split("\n");
        if (lines.length < 2) {
          throw new Error("CSV must have headers and at least one data row");
        }

        const headers = lines[0].split(",").map((h: string) => h.trim().toLowerCase());
        const requiredFields = ["name", "address", "city", "region", "phone"];
        const missingFields = requiredFields.filter(f => !headers.includes(f));

        if (missingFields.length > 0) {
          throw new Error(`Missing required fields: ${missingFields.join(", ")}`);
        }

        const pharmaciesToInsert = [];
        const errors = [];

        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(",").map((v: string) => v.trim());
          const row: Record<string, string> = {};

          headers.forEach((header: string, index: number) => {
            row[header] = values[index] || "";
          });

          // Validate required fields
          if (!row.name || !row.address || !row.city || !row.phone) {
            errors.push(`Row ${i + 1}: Missing required fields`);
            continue;
          }

          pharmaciesToInsert.push({
            name: row.name,
            address: row.address,
            city: row.city,
            region: row.region || null,
            phone: row.phone,
            email: row.email || null,
            website: row.website || null,
            description: row.description || null,
            licenseNumber: row.licensenumber || null,
            licenseExpiryDate: row.licenseexpirydate ? new Date(row.licenseexpirydate) : null,
            latitude: row.latitude ? parseFloat(row.latitude) : null,
            longitude: row.longitude ? parseFloat(row.longitude) : null,
            isVerified: row.verified === "true" || row.verified === "1",
            isActive: row.active !== "false" && row.active !== "0",
          });
        }

        if (pharmaciesToInsert.length === 0) {
          throw new Error("No valid pharmacies to import");
        }

        // Insert pharmacies
        let insertedCount = 0;
        for (const pharmacy of pharmaciesToInsert) {
          try {
            await db.insert(pharmacies).values(pharmacy);
            insertedCount++;
          } catch (err) {
            errors.push(`Failed to insert ${pharmacy.name}: ${err instanceof Error ? err.message : "Unknown error"}`);
          }
        }

        return {
          success: true,
          inserted: insertedCount,
          total: pharmaciesToInsert.length,
          errors: errors.length > 0 ? errors : undefined,
        };
      } catch (error) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: error instanceof Error ? error.message : "Failed to import pharmacies",
        });
      }
    }),

  // Get import statistics
  getImportStats: adminProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

    const allPharmacies = await db.select().from(pharmacies);
    const verifiedPharmacies = allPharmacies.filter(p => p.isVerified);
    const activePharmacies = allPharmacies.filter(p => p.isActive);

    return {
      total: allPharmacies.length,
      verified: verifiedPharmacies.length,
      active: activePharmacies.length,
      pending: allPharmacies.length - verifiedPharmacies.length,
    };
  }),

  // Verify pharmacy license
  verifyPharmacy: adminProcedure
    .input(
      z.object({
        pharmacyId: z.number(),
        licenseNumber: z.string().optional(),
        verificationNotes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const result = await db
        .update(pharmacies)
        .set({
          isVerified: true,
          licenseNumber: input.licenseNumber,
        })
        .where(eq(pharmacies.id, input.pharmacyId));

      return { success: true };
    }),

  // Reject pharmacy verification
  rejectPharmacy: adminProcedure
    .input(
      z.object({
        pharmacyId: z.number(),
        rejectionReason: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await db
        .update(pharmacies)
        .set({
          isActive: false,
        })
        .where(eq(pharmacies.id, input.pharmacyId));

      return { success: true };
    }),

  // Get pending pharmacies for verification
  getPendingPharmacies: adminProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

    const pending = await db
      .select()
      .from(pharmacies)
      .where(eq(pharmacies.isVerified, false));

    return pending;
  }),

  // Bulk update pharmacy details
  bulkUpdatePharmacies: adminProcedure
    .input(
      z.object({
        pharmacyIds: z.array(z.number()),
        updates: z.object({
          region: z.string().optional(),
          city: z.string().optional(),
          isActive: z.boolean().optional(),
        }),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      let updatedCount = 0;
      for (const pharmacyId of input.pharmacyIds) {
        await db
          .update(pharmacies)
          .set(input.updates)
          .where(eq(pharmacies.id, pharmacyId));
        updatedCount++;
      }

      return { success: true, updated: updatedCount };
    }),

  // Export pharmacies as CSV
  exportPharmaciesAsCSV: adminProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

    const allPharmacies = await db.select().from(pharmacies);

    // Create CSV header
    const headers = [
      "id",
      "name",
      "address",
      "city",
      "region",
      "phone",
      "email",
      "website",
      "licenseNumber",
      "licenseExpiryDate",
      "isVerified",
      "isActive",
      "latitude",
      "longitude",
    ];

    // Create CSV rows
    const rows = allPharmacies.map(p => [
      p.id,
      `"${p.name}"`,
      `"${p.address}"`,
      p.city,
      p.region || "",
      p.phone,
      p.email || "",
      p.website || "",
      p.licenseNumber || "",
      p.licenseExpiryDate || "",
      p.isVerified ? "true" : "false",
      p.isActive ? "true" : "false",
      p.latitude || "",
      p.longitude || "",
    ]);

    const csv = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");

    return { csv, count: allPharmacies.length };
  }),
};
