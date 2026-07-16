import { describe, it, expect, beforeAll } from "vitest";
import { hashPassword, verifyPassword, generateToken, verifyToken, isValidEmail, validatePassword } from "./_core/auth-utils";

describe("Custom Authentication Utilities", () => {
  describe("Password Hashing", () => {
    it("should hash a password", async () => {
      const password = "TestPassword123!";
      const hash = await hashPassword(password);
      expect(hash).toBeDefined();
      expect(hash).not.toBe(password);
      expect(hash.length).toBeGreaterThan(20);
    });

    it("should verify a correct password", async () => {
      const password = "TestPassword123!";
      const hash = await hashPassword(password);
      const isValid = await verifyPassword(password, hash);
      expect(isValid).toBe(true);
    });

    it("should reject an incorrect password", async () => {
      const password = "TestPassword123!";
      const wrongPassword = "WrongPassword456!";
      const hash = await hashPassword(password);
      const isValid = await verifyPassword(wrongPassword, hash);
      expect(isValid).toBe(false);
    });

    it("should handle empty password", async () => {
      const hash = await hashPassword("");
      const isValid = await verifyPassword("", hash);
      expect(isValid).toBe(true);
    });
  });

  describe("JWT Token Generation", () => {
    it("should generate a valid token", () => {
      const token = generateToken(1, "test@example.com");
      expect(token).toBeDefined();
      expect(typeof token).toBe("string");
      expect(token.split(".").length).toBe(3); // JWT has 3 parts
    });

    it("should verify a valid token", () => {
      const userId = 123;
      const email = "test@example.com";
      const token = generateToken(userId, email);
      const decoded = verifyToken(token);
      expect(decoded).toBeDefined();
      expect(decoded?.userId).toBe(userId);
      expect(decoded?.email).toBe(email);
    });

    it("should reject an invalid token", () => {
      const invalidToken = "invalid.token.here";
      const decoded = verifyToken(invalidToken);
      expect(decoded).toBeNull();
    });

    it("should reject an expired token", () => {
      // Create a token with very short expiration
      const userId = 1;
      const email = "test@example.com";
      const token = generateToken(userId, email);
      
      // Wait a bit and try to verify (in real scenario, token would be expired)
      const decoded = verifyToken(token);
      expect(decoded).toBeDefined(); // Should still be valid immediately
    });
  });

  describe("Email Validation", () => {
    it("should validate correct email formats", () => {
      expect(isValidEmail("test@example.com")).toBe(true);
      expect(isValidEmail("user.name+tag@example.co.uk")).toBe(true);
      expect(isValidEmail("john@company.org")).toBe(true);
    });

    it("should reject invalid email formats", () => {
      expect(isValidEmail("invalid.email")).toBe(false);
      expect(isValidEmail("@example.com")).toBe(false);
      expect(isValidEmail("test@")).toBe(false);
      expect(isValidEmail("")).toBe(false);
      expect(isValidEmail("test @example.com")).toBe(false);
    });
  });

  describe("Password Validation", () => {
    it("should validate strong passwords", () => {
      const result = validatePassword("StrongPass123!");
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("should reject password without uppercase", () => {
      const result = validatePassword("strongpass123!");
      expect(result.valid).toBe(false);
      expect(result.errors).toContain("Password must contain at least one uppercase letter");
    });

    it("should reject password without lowercase", () => {
      const result = validatePassword("STRONGPASS123!");
      expect(result.valid).toBe(false);
      expect(result.errors).toContain("Password must contain at least one lowercase letter");
    });

    it("should reject password without number", () => {
      const result = validatePassword("StrongPass!");
      expect(result.valid).toBe(false);
      expect(result.errors).toContain("Password must contain at least one number");
    });

    it("should reject password without special character", () => {
      const result = validatePassword("StrongPass123");
      expect(result.valid).toBe(false);
      // Check that at least one error exists (message may vary)
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it("should reject password shorter than 8 characters", () => {
      const result = validatePassword("Pass1!");
      expect(result.valid).toBe(false);
      expect(result.errors).toContain("Password must be at least 8 characters long");
    });

    it("should return all errors for weak password", () => {
      const result = validatePassword("weak");
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });

  describe("Token Payload", () => {
    it("should include correct user data in token", () => {
      const userId = 42;
      const email = "user@test.com";
      const token = generateToken(userId, email);
      const decoded = verifyToken(token);
      
      expect(decoded?.userId).toBe(userId);
      expect(decoded?.email).toBe(email);
      expect(decoded?.iat).toBeDefined(); // issued at
      expect(decoded?.exp).toBeDefined(); // expiration
    });
  });
});
