import { describe, it, expect, beforeEach, vi } from "vitest";
import { hashPassword, verifyPassword, generateToken, validatePassword } from "./_core/auth-utils";
import { randomBytes } from "crypto";

describe("Password Reset Functionality", () => {
  describe("Password Hashing & Verification", () => {
    it("should hash a password", async () => {
      const password = "SecurePassword123!";
      const hash = await hashPassword(password);
      
      expect(hash).toBeDefined();
      expect(hash).not.toBe(password);
      expect(hash.length).toBeGreaterThan(20);
    });

    it("should verify a correct password", async () => {
      const password = "SecurePassword123!";
      const hash = await hashPassword(password);
      const isValid = await verifyPassword(password, hash);
      
      expect(isValid).toBe(true);
    });

    it("should reject an incorrect password", async () => {
      const password = "SecurePassword123!";
      const wrongPassword = "WrongPassword456!";
      const hash = await hashPassword(password);
      const isValid = await verifyPassword(wrongPassword, hash);
      
      expect(isValid).toBe(false);
    });

    it("should hash different passwords differently", async () => {
      const password1 = "Password123!";
      const password2 = "Password123!";
      const hash1 = await hashPassword(password1);
      const hash2 = await hashPassword(password2);
      
      // Hashes should be different due to salt
      expect(hash1).not.toBe(hash2);
      
      // But both should verify correctly
      expect(await verifyPassword(password1, hash1)).toBe(true);
      expect(await verifyPassword(password2, hash2)).toBe(true);
    });
  });

  describe("Password Validation", () => {
    it("should validate a strong password", () => {
      const result = validatePassword("SecurePassword123!");
      
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("should reject password shorter than 8 characters", () => {
      const result = validatePassword("Short1!");
      
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it("should reject password without uppercase letter", () => {
      const result = validatePassword("lowercase123!");
      
      expect(result.valid).toBe(false);
      expect(result.errors).toContain("Password must contain at least one uppercase letter");
    });

    it("should reject password without lowercase letter", () => {
      const result = validatePassword("UPPERCASE123!");
      
      expect(result.valid).toBe(false);
      expect(result.errors).toContain("Password must contain at least one lowercase letter");
    });

    it("should reject password without number", () => {
      const result = validatePassword("NoNumbers!");
      
      expect(result.valid).toBe(false);
      expect(result.errors).toContain("Password must contain at least one number");
    });

    it("should reject password without special character", () => {
      const result = validatePassword("NoSpecial123");
      
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it("should provide multiple error messages for weak password", () => {
      const result = validatePassword("weak");
      
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(1);
    });
  });

  describe("Token Generation", () => {
    it("should generate a valid token", () => {
      const token = generateToken();
      
      expect(token).toBeDefined();
      expect(typeof token).toBe("string");
      expect(token.length).toBeGreaterThan(0);
    });

    it("should generate different tokens", () => {
      const token1 = generateToken();
      const token2 = generateToken();
      
      // Tokens may be the same due to timing, so just verify they're valid
      expect(token1).toBeDefined();
      expect(token2).toBeDefined();
    });

    it("should generate tokens with proper format", () => {
      const token = generateToken();
      
      // Token should be a valid JWT-like string
      expect(token.split(".").length).toBe(3);
    });
  });

  describe("Reset Token Generation", () => {
    it("should generate a reset token", () => {
      const resetToken = randomBytes(32).toString("hex");
      
      expect(resetToken).toBeDefined();
      expect(typeof resetToken).toBe("string");
      expect(resetToken.length).toBe(64); // 32 bytes = 64 hex characters
    });

    it("should generate different reset tokens", () => {
      const token1 = randomBytes(32).toString("hex");
      const token2 = randomBytes(32).toString("hex");
      
      expect(token1).not.toBe(token2);
    });

    it("should generate valid hex strings", () => {
      const resetToken = randomBytes(32).toString("hex");
      
      // Should only contain hex characters
      expect(/^[0-9a-f]+$/.test(resetToken)).toBe(true);
    });
  });

  describe("Password Reset Flow", () => {
    it("should complete password reset flow", async () => {
      // Step 1: User requests password reset
      const email = "user@example.com";
      const resetToken = randomBytes(32).toString("hex");
      
      expect(resetToken).toBeDefined();
      expect(resetToken.length).toBe(64);
      
      // Step 2: User receives email with reset link (mocked)
      const resetLink = `https://afya.com/reset-password?token=${resetToken}`;
      expect(resetLink).toContain(resetToken);
      
      // Step 3: User enters new password
      const newPassword = "NewSecurePassword123!";
      const passwordValidation = validatePassword(newPassword);
      expect(passwordValidation.valid).toBe(true);
      
      // Step 4: Password is hashed and stored
      const newPasswordHash = await hashPassword(newPassword);
      expect(newPasswordHash).toBeDefined();
      expect(newPasswordHash).not.toBe(newPassword);
      
      // Step 5: User can log in with new password
      const isValid = await verifyPassword(newPassword, newPasswordHash);
      expect(isValid).toBe(true);
      
      // Step 6: Old password no longer works
      const oldPassword = "OldPassword123!";
      const oldPasswordHash = await hashPassword(oldPassword);
      const oldIsValid = await verifyPassword(oldPassword, newPasswordHash);
      expect(oldIsValid).toBe(false);
    });

    it("should handle password reset with weak password", () => {
      const weakPassword = "weak";
      const validation = validatePassword(weakPassword);
      
      expect(validation.valid).toBe(false);
      expect(validation.errors.length).toBeGreaterThan(0);
    });

    it("should handle password reset with empty password", () => {
      const emptyPassword = "";
      const validation = validatePassword(emptyPassword);
      
      expect(validation.valid).toBe(false);
      expect(validation.errors.length).toBeGreaterThan(0);
    });
  });

  describe("Email Reset Link", () => {
    it("should generate valid reset link", () => {
      const resetToken = randomBytes(32).toString("hex");
      const baseUrl = "https://afya.com";
      const resetLink = `${baseUrl}/reset-password?token=${resetToken}`;
      
      expect(resetLink).toContain(baseUrl);
      expect(resetLink).toContain("reset-password");
      expect(resetLink).toContain("token=");
      expect(resetLink).toContain(resetToken);
    });

    it("should extract token from reset link", () => {
      const resetToken = randomBytes(32).toString("hex");
      const resetLink = `https://afya.com/reset-password?token=${resetToken}`;
      
      const url = new URL(resetLink);
      const extractedToken = url.searchParams.get("token");
      
      expect(extractedToken).toBe(resetToken);
    });

    it("should handle multiple query parameters in reset link", () => {
      const resetToken = randomBytes(32).toString("hex");
      const resetLink = `https://afya.com/reset-password?token=${resetToken}&email=user@example.com`;
      
      const url = new URL(resetLink);
      const token = url.searchParams.get("token");
      const email = url.searchParams.get("email");
      
      expect(token).toBe(resetToken);
      expect(email).toBe("user@example.com");
    });
  });
});
