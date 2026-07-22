import { randomBytes } from "crypto";
import { getDb } from "./db";
import { emailVerificationTokens, users } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { sendEmailVerificationEmail } from "./_core/email";

/**
 * Generate a verification token for email verification
 */
export function generateVerificationToken(): string {
  return randomBytes(32).toString("hex");
}

/**
 * Create an email verification token in the database
 */
export async function createEmailVerificationToken(
  userId: number,
  email: string,
  expirationHours: number = 24
): Promise<string> {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  const token = generateVerificationToken();
  const expiresAt = new Date(Date.now() + expirationHours * 60 * 60 * 1000);

  await db.insert(emailVerificationTokens).values({
    userId,
    token,
    email,
    expiresAt,
    verified: false,
  });

  return token;
}

/**
 * Verify an email verification token
 */
export async function verifyEmailToken(token: string): Promise<{ userId: number; email: string } | null> {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  const tokenRecords = await db
    .select()
    .from(emailVerificationTokens)
    .where(eq(emailVerificationTokens.token, token));

  if (tokenRecords.length === 0) {
    return null;
  }

  const tokenRecord = tokenRecords[0];

  // Check if token is expired
  if (tokenRecord.expiresAt < new Date()) {
    return null;
  }

  // Check if already verified
  if (tokenRecord.verified) {
    return null;
  }

  return {
    userId: tokenRecord.userId,
    email: tokenRecord.email,
  };
}

/**
 * Mark email as verified in the database
 */
export async function markEmailAsVerified(userId: number, token: string): Promise<boolean> {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  // Mark token as verified
  await db
    .update(emailVerificationTokens)
    .set({ verified: true })
    .where(eq(emailVerificationTokens.token, token));

  // Update user's emailVerified field
  await db
    .update(users)
    .set({
      emailVerified: true,
      emailVerifiedAt: new Date(),
    })
    .where(eq(users.id, userId));

  return true;
}

/**
 * Check if user's email is verified
 */
export async function isEmailVerified(userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  const userList = await db.select().from(users).where(eq(users.id, userId));
  if (userList.length === 0) return false;

  return userList[0].emailVerified || false;
}

/**
 * Resend verification email
 */
export async function resendVerificationEmail(userId: number, email: string): Promise<string> {
  const db = await getDb();
  if (!db) throw new Error("Database connection failed");

  // Check if user exists
  const userList = await db.select().from(users).where(eq(users.id, userId));
  if (userList.length === 0) {
    throw new Error("User not found");
  }

  // Create new verification token
  const token = await createEmailVerificationToken(userId, email, 24);

  // Send verification email
  const userName = userList[0].name || "User";
  await sendEmailVerificationEmail(email, token, userName);

  return token;
}
