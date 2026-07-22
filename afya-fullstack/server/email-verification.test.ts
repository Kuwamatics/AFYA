import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  generateVerificationToken,
  createEmailVerificationToken,
  verifyEmailToken,
  markEmailAsVerified,
  isEmailVerified,
  resendVerificationEmail,
} from "./email-verification";
import { getDb } from "./db";
import { users, emailVerificationTokens } from "../drizzle/schema";
import { eq } from "drizzle-orm";

// Mock the email sending function
vi.mock("./_core/email", () => ({
  sendEmailVerificationEmail: vi.fn(async () => ({ success: true })),
}));

describe("Email Verification", () => {
  let db: any;
  let testUserId: number;
  let testEmail: string;

  beforeEach(async () => {
    db = await getDb();
    testEmail = `test-${Date.now()}@example.com`;

    // Create a test user
    const result = await db.insert(users).values({
      email: testEmail,
      name: "Test User",
      passwordHash: "hashedpassword",
      loginMethod: "email",
      role: "user",
      openId: `test-${Date.now()}`,
      emailVerified: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Get the inserted user ID
    const userList = await db.select().from(users).where(eq(users.email, testEmail));
    testUserId = userList[0].id;
  });

  afterEach(async () => {
    // Clean up test data
    if (db && testUserId) {
      await db.delete(emailVerificationTokens).where(eq(emailVerificationTokens.userId, testUserId));
      await db.delete(users).where(eq(users.id, testUserId));
    }
  });

  describe("generateVerificationToken", () => {
    it("should generate a unique token", () => {
      const token1 = generateVerificationToken();
      const token2 = generateVerificationToken();

      expect(token1).toBeTruthy();
      expect(token2).toBeTruthy();
      expect(token1).not.toBe(token2);
      expect(token1.length).toBeGreaterThan(32);
    });

    it("should generate a hex string", () => {
      const token = generateVerificationToken();
      expect(/^[a-f0-9]+$/.test(token)).toBe(true);
    });
  });

  describe("createEmailVerificationToken", () => {
    it("should create a verification token in the database", async () => {
      const token = await createEmailVerificationToken(testUserId, testEmail, 24);

      expect(token).toBeTruthy();

      // Verify token exists in database
      const tokens = await db
        .select()
        .from(emailVerificationTokens)
        .where(eq(emailVerificationTokens.token, token));

      expect(tokens.length).toBe(1);
      expect(tokens[0].userId).toBe(testUserId);
      expect(tokens[0].email).toBe(testEmail);
      expect(tokens[0].verified).toBe(false);
    });

    it("should set token expiration to 24 hours by default", async () => {
      const token = await createEmailVerificationToken(testUserId, testEmail);

      const tokens = await db
        .select()
        .from(emailVerificationTokens)
        .where(eq(emailVerificationTokens.token, token));

      const expiresAt = new Date(tokens[0].expiresAt);
      const now = new Date();
      const hoursDiff = (expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60);

      expect(hoursDiff).toBeGreaterThan(23);
      expect(hoursDiff).toBeLessThanOrEqual(24.01);
    });

    it("should support custom expiration hours", async () => {
      const token = await createEmailVerificationToken(testUserId, testEmail, 48);

      const tokens = await db
        .select()
        .from(emailVerificationTokens)
        .where(eq(emailVerificationTokens.token, token));

      const expiresAt = new Date(tokens[0].expiresAt);
      const now = new Date();
      const hoursDiff = (expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60);

      expect(hoursDiff).toBeGreaterThan(47);
      expect(hoursDiff).toBeLessThanOrEqual(48.01);
    });
  });

  describe("verifyEmailToken", () => {
    it("should verify a valid token", async () => {
      const token = await createEmailVerificationToken(testUserId, testEmail, 24);

      const result = await verifyEmailToken(token);

      expect(result).toBeTruthy();
      expect(result?.userId).toBe(testUserId);
      expect(result?.email).toBe(testEmail);
    });

    it("should return null for invalid token", async () => {
      const result = await verifyEmailToken("invalid-token-12345");

      expect(result).toBeNull();
    });

    it("should return null for expired token", async () => {
      // Create a token that expires in -1 hour (already expired)
      const token = generateVerificationToken();
      const expiresAt = new Date(Date.now() - 60 * 60 * 1000); // 1 hour ago

      await db.insert(emailVerificationTokens).values({
        userId: testUserId,
        token,
        email: testEmail,
        expiresAt,
        verified: false,
      });

      const result = await verifyEmailToken(token);

      expect(result).toBeNull();
    });

    it("should return null for already verified token", async () => {
      const token = await createEmailVerificationToken(testUserId, testEmail, 24);

      // Mark as verified
      await db
        .update(emailVerificationTokens)
        .set({ verified: true })
        .where(eq(emailVerificationTokens.token, token));

      const result = await verifyEmailToken(token);

      expect(result).toBeNull();
    });
  });

  describe("markEmailAsVerified", () => {
    it("should mark email as verified in database", async () => {
      const token = await createEmailVerificationToken(testUserId, testEmail, 24);

      await markEmailAsVerified(testUserId, token);

      // Check user's emailVerified field
      const userList = await db.select().from(users).where(eq(users.id, testUserId));
      expect(userList[0].emailVerified).toBe(true);
      expect(userList[0].emailVerifiedAt).toBeTruthy();
    });

    it("should mark token as verified", async () => {
      const token = await createEmailVerificationToken(testUserId, testEmail, 24);

      await markEmailAsVerified(testUserId, token);

      // Check token's verified field
      const tokens = await db
        .select()
        .from(emailVerificationTokens)
        .where(eq(emailVerificationTokens.token, token));

      expect(tokens[0].verified).toBe(true);
    });

    it("should set emailVerifiedAt timestamp", async () => {
      const token = await createEmailVerificationToken(testUserId, testEmail, 24);
      const beforeTime = new Date();

      await markEmailAsVerified(testUserId, token);

      const userList = await db.select().from(users).where(eq(users.id, testUserId));
      const verifiedAt = new Date(userList[0].emailVerifiedAt);

      expect(verifiedAt.getTime()).toBeGreaterThanOrEqual(beforeTime.getTime() - 1000);
    });
  });

  describe("isEmailVerified", () => {
    it("should return false for unverified email", async () => {
      const result = await isEmailVerified(testUserId);
      expect(result).toBe(false);
    });

    it("should return true for verified email", async () => {
      const token = await createEmailVerificationToken(testUserId, testEmail, 24);
      await markEmailAsVerified(testUserId, token);

      const result = await isEmailVerified(testUserId);
      expect(result).toBe(true);
    });

    it("should return false for non-existent user", async () => {
      const result = await isEmailVerified(99999);
      expect(result).toBe(false);
    });
  });

  describe("resendVerificationEmail", () => {
    it("should create a new verification token", async () => {
      const token = await resendVerificationEmail(testUserId, testEmail);

      expect(token).toBeTruthy();

      // Verify token exists in database
      const tokens = await db
        .select()
        .from(emailVerificationTokens)
        .where(eq(emailVerificationTokens.token, token));

      expect(tokens.length).toBeGreaterThan(0);
    });

    it("should throw error for non-existent user", async () => {
      await expect(resendVerificationEmail(99999, testEmail)).rejects.toThrow("User not found");
    });

    it("should create multiple tokens for same user", async () => {
      const token1 = await resendVerificationEmail(testUserId, testEmail);
      const token2 = await resendVerificationEmail(testUserId, testEmail);

      expect(token1).not.toBe(token2);

      // Both tokens should exist
      const tokens = await db
        .select()
        .from(emailVerificationTokens)
        .where(eq(emailVerificationTokens.userId, testUserId));

      expect(tokens.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe("Email Verification Flow", () => {
    it("should complete full verification flow", async () => {
      // 1. Create verification token
      const token = await createEmailVerificationToken(testUserId, testEmail, 24);

      // 2. Verify token is valid
      const tokenData = await verifyEmailToken(token);
      expect(tokenData).toBeTruthy();

      // 3. Mark email as verified
      await markEmailAsVerified(testUserId, token);

      // 4. Confirm email is verified
      const isVerified = await isEmailVerified(testUserId);
      expect(isVerified).toBe(true);

      // 5. Token should not be usable again
      const reusedToken = await verifyEmailToken(token);
      expect(reusedToken).toBeNull();
    });

    it("should handle multiple verification attempts", async () => {
      // Create first token
      const token1 = await createEmailVerificationToken(testUserId, testEmail, 24);
      const tokenData1 = await verifyEmailToken(token1);
      expect(tokenData1).toBeTruthy();

      // Verify with first token
      await markEmailAsVerified(testUserId, token1);
      expect(await isEmailVerified(testUserId)).toBe(true);

      // Try to verify again with second token (should still work)
      const token2 = await createEmailVerificationToken(testUserId, testEmail, 24);
      const tokenData2 = await verifyEmailToken(token2);
      expect(tokenData2).toBeTruthy();
    });
  });
});
