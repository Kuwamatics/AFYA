import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { getDb } from "./db";
import { users, appointments, psychiatrists } from "../drizzle/schema";
import { eq } from "drizzle-orm";

describe("Calendar Booking Tests", () => {
  let testPatientId: number;
  let testProvider1Id: number;
  let testProvider2Id: number;

  beforeAll(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");

    // Create test patient
    const patientResult = await db.insert(users).values({
      email: `test-patient-${Date.now()}@example.com`,
      name: "Test Patient",
      openId: `patient-${Date.now()}`,
      role: "user",
      loginMethod: "email",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    testPatientId = patientResult[0]?.insertId || 1;

    // Create test providers
    const provider1Result = await db.insert(users).values({
      email: `provider1-${Date.now()}@example.com`,
      name: "Provider One",
      openId: `provider1-${Date.now()}`,
      role: "user",
      loginMethod: "email",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    testProvider1Id = provider1Result[0]?.insertId || 2;

    const provider2Result = await db.insert(users).values({
      email: `provider2-${Date.now()}@example.com`,
      name: "Provider Two",
      openId: `provider2-${Date.now()}`,
      role: "user",
      loginMethod: "email",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    testProvider2Id = provider2Result[0]?.insertId || 3;

    // Create psychiatrist profiles
    await db.insert(psychiatrists).values([
      {
        userId: testProvider1Id,
        bio: "Experienced psychiatrist",
        specializations: JSON.stringify(["anxiety", "depression"]),
        credentials: "MD, Board Certified",
        sessionFee: 3500,
        isApproved: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        userId: testProvider2Id,
        bio: "Specialist in trauma",
        specializations: JSON.stringify(["trauma", "ptsd"]),
        credentials: "PhD, Licensed Therapist",
        sessionFee: 4000,
        isApproved: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  });

  it("should book appointment with first provider", async () => {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");

    const appointmentData = {
      psychiatristId: testProvider1Id,
      patientId: testPatientId,
      scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      durationMinutes: 60,
      status: "confirmed" as const,
      type: "video" as const,
    };

    const result = await db.insert(appointments).values(appointmentData);
    expect(result).toBeDefined();
  });

  it("should book appointment with second provider", async () => {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");

    const appointmentData = {
      psychiatristId: testProvider2Id,
      patientId: testPatientId,
      scheduledAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
      durationMinutes: 60,
      status: "confirmed" as const,
      type: "video" as const,
    };

    const result = await db.insert(appointments).values(appointmentData);
    expect(result).toBeDefined();
  });

  it("should retrieve bookings for patient", async () => {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");

    const patientAppointments = await db
      .select()
      .from(appointments)
      .where(eq(appointments.patientId, testPatientId));

    expect(patientAppointments.length).toBeGreaterThanOrEqual(2);
  });

  it("should retrieve bookings for provider", async () => {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");

    const providerAppointments = await db
      .select()
      .from(appointments)
      .where(eq(appointments.psychiatristId, testProvider1Id));

    expect(providerAppointments.length).toBeGreaterThanOrEqual(1);
  });

  it("should handle multiple time slots for same provider", async () => {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");

    const slot1 = new Date(Date.now() + 72 * 60 * 60 * 1000);
    const slot2 = new Date(Date.now() + 96 * 60 * 60 * 1000);

    await db.insert(appointments).values({
      psychiatristId: testProvider1Id,
      patientId: testPatientId,
      scheduledAt: slot1,
      durationMinutes: 60,
      status: "confirmed" as const,
      type: "video" as const,
    });

    await db.insert(appointments).values({
      psychiatristId: testProvider1Id,
      patientId: testPatientId,
      scheduledAt: slot2,
      durationMinutes: 60,
      status: "confirmed" as const,
      type: "video" as const,
    });

    const providerAppointments = await db
      .select()
      .from(appointments)
      .where(eq(appointments.psychiatristId, testProvider1Id));

    expect(providerAppointments.length).toBeGreaterThanOrEqual(3);
  });

  afterAll(async () => {
    const db = await getDb();
    if (!db) return;

    // Cleanup test data
    await db.delete(appointments).where(eq(appointments.patientId, testPatientId));
    await db.delete(psychiatrists).where(eq(psychiatrists.userId, testProvider1Id));
    await db.delete(psychiatrists).where(eq(psychiatrists.userId, testProvider2Id));
    await db.delete(users).where(eq(users.id, testPatientId));
    await db.delete(users).where(eq(users.id, testProvider1Id));
    await db.delete(users).where(eq(users.id, testProvider2Id));
  });
});
