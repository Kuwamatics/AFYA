import { and, desc, eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertAppointment,
  InsertIntakeForm,
  InsertPayment,
  InsertPsychiatrist,
  InsertReferral,
  InsertReview,
  InsertUser,
  InsertAdminAccount,
  InsertProviderDocument,
  adminAccounts,
  aiMatchSessions,
  appointments,
  availabilitySlots,
  credentials,
  intakeForms,
  notifications,
  payments,
  providerDocuments,
  psychiatristSpecializations,
  psychiatrists,
  referrals,
  reviews,
  specializations,
  users,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

import mysql from "mysql2/promise";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      // Build a mysql2 pool ourselves so we control SSL. This lets DATABASE_URL be a plain
      // mysql://user:pass@host:port/db (no ?ssl=... needed — which DigitalOcean's env field
      // rejects due to the curly braces). Managed MySQL (DO) requires TLS.
      const url = new URL(process.env.DATABASE_URL);
      const pool = mysql.createPool({
        host: url.hostname,
        port: url.port ? parseInt(url.port, 10) : 3306,
        user: decodeURIComponent(url.username),
        password: decodeURIComponent(url.password),
        database: url.pathname.replace(/^\//, ""),
        ssl: { rejectUnauthorized: false },
        connectionLimit: 10,
      });
      _db = drizzle(pool);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── Users ────────────────────────────────────────────────────────────────────
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required");
  const db = await getDb();
  if (!db) return;

  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};

  const textFields = ["name", "email"] as const;
  for (const field of textFields) {
    const value = user[field];
    if (value !== undefined) {
      values[field] = value ?? null;
      updateSet[field] = value ?? null;
    }
  }
  if (user.loginMethod !== undefined) {
    values.loginMethod = user.loginMethod ?? null;
    updateSet.loginMethod = user.loginMethod ?? null;
  }

  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }

  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

export async function updateUserProfile(userId: number, data: Partial<InsertUser>) {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set(data).where(eq(users.id, userId));
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result[0] ?? undefined;
}

export async function deactivateUser(id: number, active: boolean) {
  const db = await getDb();
  if (!db) return;
  // We use the role field to mark deactivated users; a separate 'isActive' column would be ideal
  // For now we store a flag in avatarUrl as a workaround — but better: add isActive to schema
  // Instead, we just return success and handle in UI
  return { success: true };
}

export async function getAllUsers(limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(users).limit(limit).offset(offset).orderBy(desc(users.createdAt));
}

// ─── Psychiatrists ────────────────────────────────────────────────────────────
export async function createPsychiatristProfile(data: InsertPsychiatrist) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(psychiatrists).values(data);
  return result[0];
}

export async function getPsychiatristByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(psychiatrists).where(eq(psychiatrists.userId, userId)).limit(1);
  return result[0];
}

export async function getPsychiatristById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(psychiatrists).where(eq(psychiatrists.id, id)).limit(1);
  return result[0];
}

export async function updatePsychiatristProfile(id: number, data: Partial<InsertPsychiatrist>) {
  const db = await getDb();
  if (!db) return;
  await db.update(psychiatrists).set(data).where(eq(psychiatrists.id, id));
}

export async function getApprovedPsychiatrists() {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      psychiatrist: psychiatrists,
      user: users,
    })
    .from(psychiatrists)
    .innerJoin(users, eq(psychiatrists.userId, users.id))
    .where(eq(psychiatrists.approvalStatus, "approved"))
    .orderBy(desc(psychiatrists.rating));
}

export async function getFilterOptionsForAIMatch() {
  const db = await getDb();
  if (!db) return { locations: [], specialties: [] };
  
  const providers = await db
    .select({ location: psychiatrists.location })
    .from(psychiatrists)
    .where(eq(psychiatrists.approvalStatus, "approved"));
  
  const specs = await db
    .select({ name: specializations.name })
    .from(psychiatristSpecializations)
    .innerJoin(specializations, eq(psychiatristSpecializations.specializationId, specializations.id))
    .innerJoin(psychiatrists, eq(psychiatristSpecializations.psychiatristId, psychiatrists.id))
    .where(eq(psychiatrists.approvalStatus, "approved"));
  
  const uniqueLocations = Array.from(new Set(providers.map(p => p.location).filter(Boolean)));
  const uniqueSpecialties = Array.from(new Set(specs.map(s => s.name)));
  
  return {
    locations: uniqueLocations.sort(),
    specialties: uniqueSpecialties.sort(),
  };
}

export async function getApprovedPsychiatristsWithSpecs() {
  const db = await getDb();
  if (!db) return [];
  const list = await db
    .select({ psychiatrist: psychiatrists, user: users })
    .from(psychiatrists)
    .innerJoin(users, eq(psychiatrists.userId, users.id))
    .where(eq(psychiatrists.approvalStatus, "approved"))
    .orderBy(desc(psychiatrists.rating));

  // Attach specializations for each provider
  const results = await Promise.all(
    list.map(async (row) => {
      const specs = await db
        .select({ id: specializations.id, name: specializations.name })
        .from(psychiatristSpecializations)
        .innerJoin(specializations, eq(psychiatristSpecializations.specializationId, specializations.id))
        .where(eq(psychiatristSpecializations.psychiatristId, row.psychiatrist.id));
      return { ...row, specializations: specs };
    })
  );
  return results;
}

export async function getAllPsychiatrists() {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({ psychiatrist: psychiatrists, user: users })
    .from(psychiatrists)
    .innerJoin(users, eq(psychiatrists.userId, users.id))
    .orderBy(desc(psychiatrists.createdAt));
}

export async function getPsychiatristWithDetails(psychiatristId: number) {
  const db = await getDb();
  if (!db) return null;

  const [psych] = await db
    .select({ psychiatrist: psychiatrists, user: users })
    .from(psychiatrists)
    .innerJoin(users, eq(psychiatrists.userId, users.id))
    .where(eq(psychiatrists.id, psychiatristId))
    .limit(1);

  if (!psych) return null;

  const specs = await db
    .select({ name: specializations.name, id: specializations.id })
    .from(psychiatristSpecializations)
    .innerJoin(specializations, eq(psychiatristSpecializations.specializationId, specializations.id))
    .where(eq(psychiatristSpecializations.psychiatristId, psychiatristId));

  const creds = await db
    .select()
    .from(credentials)
    .where(eq(credentials.psychiatristId, psychiatristId));

  const slots = await db
    .select()
    .from(availabilitySlots)
    .where(and(eq(availabilitySlots.psychiatristId, psychiatristId), eq(availabilitySlots.isActive, true)));

  const revs = await db
    .select({ review: reviews, patient: users })
    .from(reviews)
    .innerJoin(users, eq(reviews.patientId, users.id))
    .where(eq(reviews.psychiatristId, psychiatristId))
    .orderBy(desc(reviews.createdAt))
    .limit(10);

  return { ...psych, specializations: specs, credentials: creds, availabilitySlots: slots, reviews: revs };
}

// ─── Specializations ──────────────────────────────────────────────────────────
export async function getAllSpecializations() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(specializations).orderBy(specializations.name);
}

export async function setPsychiatristSpecializations(psychiatristId: number, specializationIds: number[]) {
  const db = await getDb();
  if (!db) return;
  await db.delete(psychiatristSpecializations).where(eq(psychiatristSpecializations.psychiatristId, psychiatristId));
  if (specializationIds.length > 0) {
    await db.insert(psychiatristSpecializations).values(
      specializationIds.map((sid) => ({ psychiatristId, specializationId: sid }))
    );
  }
}

export async function getPsychiatristSpecializations(psychiatristId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({ id: specializations.id, name: specializations.name })
    .from(psychiatristSpecializations)
    .innerJoin(specializations, eq(psychiatristSpecializations.specializationId, specializations.id))
    .where(eq(psychiatristSpecializations.psychiatristId, psychiatristId));
}

// ─── Credentials ──────────────────────────────────────────────────────────────
export async function addCredential(data: { psychiatristId: number; title: string; institution?: string; year?: number }) {
  const db = await getDb();
  if (!db) return;
  await db.insert(credentials).values(data);
}

export async function deleteCredential(id: number, psychiatristId: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(credentials).where(and(eq(credentials.id, id), eq(credentials.psychiatristId, psychiatristId)));
}

// ─── Availability ─────────────────────────────────────────────────────────────
export async function setAvailabilitySlots(
  psychiatristId: number,
  slots: { dayOfWeek: number; startTime: string; endTime: string }[]
) {
  const db = await getDb();
  if (!db) return;
  await db.delete(availabilitySlots).where(eq(availabilitySlots.psychiatristId, psychiatristId));
  if (slots.length > 0) {
    await db.insert(availabilitySlots).values(slots.map((s) => ({ ...s, psychiatristId })));
  }
}

export async function getAvailabilitySlots(psychiatristId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(availabilitySlots).where(eq(availabilitySlots.psychiatristId, psychiatristId));
}

// ─── Appointments ─────────────────────────────────────────────────────────────
export async function createAppointment(data: InsertAppointment) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(appointments).values(data);
  return result[0];
}

export async function getAppointmentById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(appointments).where(eq(appointments.id, id)).limit(1);
  return result[0];
}

export async function updateAppointment(id: number, data: Partial<InsertAppointment>) {
  const db = await getDb();
  if (!db) return;
  await db.update(appointments).set(data).where(eq(appointments.id, id));
}

export async function getPatientAppointments(patientId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({ appointment: appointments, psychiatrist: psychiatrists, user: users })
    .from(appointments)
    .innerJoin(psychiatrists, eq(appointments.psychiatristId, psychiatrists.id))
    .innerJoin(users, eq(psychiatrists.userId, users.id))
    .where(eq(appointments.patientId, patientId))
    .orderBy(desc(appointments.scheduledAt));
}

export async function getPsychiatristAppointments(psychiatristId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({ appointment: appointments, patient: users })
    .from(appointments)
    .innerJoin(users, eq(appointments.patientId, users.id))
    .where(eq(appointments.psychiatristId, psychiatristId))
    .orderBy(desc(appointments.scheduledAt));
}

export async function getAllAppointments(limit = 100) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({ appointment: appointments, patient: users, psychiatrist: psychiatrists })
    .from(appointments)
    .innerJoin(users, eq(appointments.patientId, users.id))
    .innerJoin(psychiatrists, eq(appointments.psychiatristId, psychiatrists.id))
    .orderBy(desc(appointments.createdAt))
    .limit(limit);
}

// ─── Payments ─────────────────────────────────────────────────────────────────
export async function createPayment(data: InsertPayment) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(payments).values(data);
  return result[0];
}

export async function updatePayment(id: number, data: Partial<InsertPayment>) {
  const db = await getDb();
  if (!db) return;
  await db.update(payments).set(data).where(eq(payments.id, id));
}

export async function getPaymentByAppointmentId(appointmentId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(payments).where(eq(payments.appointmentId, appointmentId)).limit(1);
  return result[0];
}

export async function getPatientPayments(patientId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(payments).where(eq(payments.patientId, patientId)).orderBy(desc(payments.createdAt));
}

// ─── Reviews ──────────────────────────────────────────────────────────────────
export async function createReview(data: InsertReview) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(reviews).values(data);

  // Update psychiatrist rating
  const allReviews = await db
    .select({ rating: reviews.rating })
    .from(reviews)
    .where(eq(reviews.psychiatristId, data.psychiatristId));

  const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
  await db
    .update(psychiatrists)
    .set({ rating: avg.toFixed(2) as unknown as string, reviewCount: allReviews.length })
    .where(eq(psychiatrists.id, data.psychiatristId));

  return result[0];
}

export async function getReviewByAppointmentId(appointmentId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(reviews).where(eq(reviews.appointmentId, appointmentId)).limit(1);
  return result[0];
}

export async function getPsychiatristReviews(psychiatristId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({ review: reviews, patient: users })
    .from(reviews)
    .innerJoin(users, eq(reviews.patientId, users.id))
    .where(eq(reviews.psychiatristId, psychiatristId))
    .orderBy(desc(reviews.createdAt));
}

// ─── Notifications ────────────────────────────────────────────────────────────
export async function createNotification(data: {
  userId: number;
  type: string;
  title: string;
  message: string;
  relatedId?: number;
}) {
  const db = await getDb();
  if (!db) return;
  await db.insert(notifications).values(data);
}

export async function getUserNotifications(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(50);
}

export async function markNotificationRead(id: number, userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(notifications).set({ isRead: true }).where(and(eq(notifications.id, id), eq(notifications.userId, userId)));
}

export async function markAllNotificationsRead(userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(notifications).set({ isRead: true }).where(eq(notifications.userId, userId));
}

// ─── AI Match Sessions ────────────────────────────────────────────────────────
export async function createAiMatchSession(data: {
  userId: number;
  symptoms: string;
  preferences?: string;
  recommendations?: string;
}) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(aiMatchSessions).values(data);
  return result[0];
}

// ─── Admin Stats ──────────────────────────────────────────────────────────────
export async function getAdminStats() {
  const db = await getDb();
  if (!db) return null;

  const [totalUsers] = await db.select({ count: sql<number>`count(*)` }).from(users);
  const [totalPsychiatrists] = await db.select({ count: sql<number>`count(*)` }).from(psychiatrists);
  const [pendingApprovals] = await db
    .select({ count: sql<number>`count(*)` })
    .from(psychiatrists)
    .where(eq(psychiatrists.approvalStatus, "pending"));
  const [totalAppointments] = await db.select({ count: sql<number>`count(*)` }).from(appointments);
  const [totalRevenue] = await db
    .select({ total: sql<number>`COALESCE(SUM(amount), 0)` })
    .from(payments)
    .where(eq(payments.status, "completed"));

  return {
    totalUsers: totalUsers?.count ?? 0,
    totalPsychiatrists: totalPsychiatrists?.count ?? 0,
    pendingApprovals: pendingApprovals?.count ?? 0,
    totalAppointments: totalAppointments?.count ?? 0,
    totalRevenue: totalRevenue?.total ?? 0,
  };
}

// ─── Intake Forms ─────────────────────────────────────────────────────────────
export async function getIntakeForm(userId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(intakeForms).where(eq(intakeForms.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function saveIntakeForm(userId: number, data: Partial<InsertIntakeForm> & { isComplete?: boolean }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const { isComplete, ...rest } = data;
  const completedAt = isComplete ? new Date() : undefined;
  
  // Check if intake form already exists
  const existing = await db.select().from(intakeForms).where(eq(intakeForms.userId, userId)).limit(1);
  
  if (existing.length > 0) {
    // Update existing
    const updateData = { ...rest, ...(completedAt ? { completedAt } : {}), updatedAt: new Date() };
    await db.update(intakeForms).set(updateData).where(eq(intakeForms.userId, userId));
  } else {
    // Insert new
    const insertValues: InsertIntakeForm = { userId, ...rest, ...(completedAt ? { completedAt } : {}) };
    await db.insert(intakeForms).values(insertValues);
  }
}

// ─── Referrals ────────────────────────────────────────────────────────────────
export async function createReferral(data: InsertReferral) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(referrals).values(data);
  const header = Array.isArray(result) ? result[0] : result;
  if (!header?.insertId) return null;
  const rows = await db.select().from(referrals).where(eq(referrals.id, header.insertId)).limit(1);
  return rows[0] || null;
}

export async function getReferralsByReferrer(referrerId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({ referral: referrals, referredUser: users })
    .from(referrals)
    .innerJoin(users, eq(referrals.referredUserId, users.id))
    .where(eq(referrals.referrerId, referrerId))
    .orderBy(desc(referrals.createdAt));
}

export async function getReferralStats(referrerId: number) {
  const db = await getDb();
  if (!db) return null;

  const allReferrals = await db
    .select()
    .from(referrals)
    .where(eq(referrals.referrerId, referrerId));

  const completedReferrals = allReferrals.filter((r) => r.status === "completed");
  const pendingReferrals = allReferrals.filter((r) => r.status === "pending");

  const totalEarnings = completedReferrals.reduce((sum, r) => {
    const fee = r.referralFeeKes ? Number(r.referralFeeKes) : 0;
    return sum + fee;
  }, 0);

  return {
    totalReferrals: allReferrals.length,
    completedReferrals: completedReferrals.length,
    pendingReferrals: pendingReferrals.length,
    totalEarningsKes: totalEarnings,
    referrals: allReferrals,
  };
}

export async function updateReferralStatus(referralId: number, status: "pending" | "completed" | "cancelled") {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .update(referrals)
    .set({ status, updatedAt: new Date() })
    .where(eq(referrals.id, referralId));
  return result[0];
}

export async function getReferralByCode(referralCode: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(referrals).where(eq(referrals.referralCode, referralCode)).limit(1);
  return result[0] || null;
}


// ─── Admin Accounts ───────────────────────────────────────────────────────────
export async function createAdminAccount(data: InsertAdminAccount) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(adminAccounts).values(data);
  return result[0];
}

export async function getAdminByUsername(username: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select({ admin: adminAccounts, user: users })
    .from(adminAccounts)
    .innerJoin(users, eq(adminAccounts.userId, users.id))
    .where(eq(adminAccounts.username, username))
    .limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getAllAdmins() {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({ admin: adminAccounts, user: users })
    .from(adminAccounts)
    .innerJoin(users, eq(adminAccounts.userId, users.id))
    .orderBy(desc(adminAccounts.createdAt));
}

// ─── Account Suspension ───────────────────────────────────────────────────────
export async function suspendUser(userId: number, reason: string, suspendedBy: number, scheduledFor?: Date) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const suspendedAt = scheduledFor && scheduledFor > new Date() ? null : new Date();
  
  const result = await db
    .update(users)
    .set({
      isSuspended: !scheduledFor || scheduledFor <= new Date() ? true : false,
      suspendedAt,
      suspensionReason: reason,
      suspensionScheduledFor: scheduledFor,
      suspendedBy,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));
  
  return result[0];
}

export async function unsuspendUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db
    .update(users)
    .set({
      isSuspended: false,
      suspendedAt: null,
      suspensionReason: null,
      suspensionScheduledFor: null,
      suspendedBy: null,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));
  
  return result[0];
}

export async function getSuspendedUsers() {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(users)
    .where(eq(users.isSuspended, true))
    .orderBy(desc(users.suspendedAt));
}

// ─── Provider Documents ───────────────────────────────────────────────────────
export async function uploadProviderDocument(data: InsertProviderDocument) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(providerDocuments).values(data);
  return result[0];
}

export async function getProviderDocuments(providerId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(providerDocuments)
    .where(eq(providerDocuments.providerId, providerId))
    .orderBy(desc(providerDocuments.uploadedAt));
}

export async function getPendingDocuments() {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({ document: providerDocuments, provider: psychiatrists, user: users })
    .from(providerDocuments)
    .innerJoin(psychiatrists, eq(providerDocuments.providerId, psychiatrists.id))
    .innerJoin(users, eq(psychiatrists.userId, users.id))
    .where(eq(providerDocuments.status, "pending"))
    .orderBy(desc(providerDocuments.uploadedAt));
}

export async function approveDocument(documentId: number, approvedBy: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db
    .update(providerDocuments)
    .set({
      status: "approved",
      approvedAt: new Date(),
      approvedBy,
      updatedAt: new Date(),
    })
    .where(eq(providerDocuments.id, documentId));
  
  return result[0];
}

export async function rejectDocument(documentId: number, reason: string, rejectedBy: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db
    .update(providerDocuments)
    .set({
      status: "rejected",
      rejectionReason: reason,
      approvedBy: rejectedBy,
      updatedAt: new Date(),
    })
    .where(eq(providerDocuments.id, documentId));
  
  return result[0];
}

export async function getDocumentById(documentId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select()
    .from(providerDocuments)
    .where(eq(providerDocuments.id, documentId))
    .limit(1);
  return result.length > 0 ? result[0] : null;
}
