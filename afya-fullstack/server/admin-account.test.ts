import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { getDb } from "./db";
import { users } from "../drizzle/schema";
import { eq } from "drizzle-orm";

describe("Admin Account Management", () => {
  let testUserId: number;
  let testProviderId: number;

  beforeAll(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");

    // Create test patient
    const patientResult = await db.insert(users).values({
      email: `test-patient-admin-${Date.now()}@example.com`,
      name: "Test Patient Admin",
      openId: `patient-admin-${Date.now()}`,
      role: "user",
      loginMethod: "email",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    testUserId = patientResult[0]?.insertId || 1;

    // Create test provider
    const providerResult = await db.insert(users).values({
      email: `test-provider-admin-${Date.now()}@example.com`,
      name: "Test Provider Admin",
      openId: `provider-admin-${Date.now()}`,
      role: "user",
      loginMethod: "email",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    testProviderId = providerResult[0]?.insertId || 2;
  });

  it("should deactivate patient account", async () => {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");

    await db
      .update(users)
      .set({
        isSuspended: true,
        suspendedAt: new Date(),
        suspensionReason: "Account deactivation",
      })
      .where(eq(users.id, testUserId));

    const user = await db
      .select()
      .from(users)
      .where(eq(users.id, testUserId))
      .limit(1);

    expect(user[0]?.isSuspended).toBe(true);
    expect(user[0]?.suspensionReason).toBe("Account deactivation");
  });

  it("should reactivate patient account", async () => {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");

    await db
      .update(users)
      .set({
        isSuspended: false,
        suspendedAt: null,
        suspensionReason: null,
      })
      .where(eq(users.id, testUserId));

    const user = await db
      .select()
      .from(users)
      .where(eq(users.id, testUserId))
      .limit(1);

    expect(user[0]?.isSuspended).toBe(false);
    expect(user[0]?.suspensionReason).toBeNull();
  });

  it("should deactivate provider account", async () => {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");

    await db
      .update(users)
      .set({
        isSuspended: true,
        suspendedAt: new Date(),
        suspensionReason: "Provider violation",
      })
      .where(eq(users.id, testProviderId));

    const user = await db
      .select()
      .from(users)
      .where(eq(users.id, testProviderId))
      .limit(1);

    expect(user[0]?.isSuspended).toBe(true);
  });

  it("should schedule suspension for future date", async () => {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");

    const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await db
      .update(users)
      .set({
        suspensionScheduledFor: futureDate,
        suspensionReason: "Scheduled suspension",
      })
      .where(eq(users.id, testProviderId));

    const user = await db
      .select()
      .from(users)
      .where(eq(users.id, testProviderId))
      .limit(1);

    expect(user[0]?.suspensionScheduledFor).toBeDefined();
  });

  it("should track suspension by admin", async () => {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");

    const adminId = 999;

    await db
      .update(users)
      .set({
        isSuspended: true,
        suspendedAt: new Date(),
        suspensionReason: "Admin suspension",
        suspendedBy: adminId,
      })
      .where(eq(users.id, testProviderId));

    const user = await db
      .select()
      .from(users)
      .where(eq(users.id, testProviderId))
      .limit(1);

    expect(user[0]?.suspendedBy).toBe(adminId);
  });

  afterAll(async () => {
    const db = await getDb();
    if (!db) return;

    // Cleanup
    await db.delete(users).where(eq(users.id, testUserId));
    await db.delete(users).where(eq(users.id, testProviderId));
  });
});
