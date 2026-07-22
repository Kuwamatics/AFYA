import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import {
  hashPassword,
  verifyPassword,
  generateToken,
  isValidEmail,
  validatePassword,
} from "./_core/auth-utils";
import { getDb } from "./db";
import { sendPasswordResetEmail, sendEmailVerificationEmail } from "./_core/email";
import { randomBytes } from "crypto";
import { passwordResetTokens, emailVerificationTokens } from "../drizzle/schema";
import { users } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import {
  createEmailVerificationToken,
  verifyEmailToken,
  markEmailAsVerified,
  isEmailVerified,
  resendVerificationEmail,
} from "./email-verification";

export const customAuthRouter = router({
  /**
   * Custom email/password login
   */
  customLogin: publicProcedure
    .input(
      z.object({
        email: z.string().email("Invalid email"),
        password: z.string().min(1, "Password required"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // Find user by email
      const userList = await db.select().from(users).where(eq(users.email, input.email));
      const user = userList[0];

      if (!user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Invalid email or password",
        });
      }

      // Check if account is suspended
      if (user.isSuspended) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: `Account suspended: ${user.suspensionReason || "No reason provided"}`,
        });
      }

      // Verify password
      if (!user.passwordHash) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "This account uses OAuth login. Please use Sign in with OAuth.",
        });
      }

      const passwordValid = await verifyPassword(input.password, user.passwordHash);
      if (!passwordValid) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Invalid email or password",
        });
      }

      // Update last signed in
      await db
        .update(users)
        .set({ lastSignedIn: new Date() })
        .where(eq(users.id, user.id));

      // Create session token using framework's session signing (compatible with context.ts)
      const { sdk } = await import("./_core/sdk");
      const sessionToken = await sdk.signSession({
        openId: String(user.id), // Use user ID as openId for custom auth
        appId: process.env.VITE_APP_ID || "afya",
        name: user.name || user.email || "",
      });

      // Set session cookie
      const { getSessionCookieOptions } = await import("./_core/cookies");
      const { COOKIE_NAME } = await import("@shared/const");
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });

      return {
        sessionToken,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      };
    }),

  /**
   * Custom email/password signup
   */
  customSignup: publicProcedure
    .input(
      z.object({
        email: z.string().email("Invalid email"),
        password: z.string().min(8, "Password too short"),
        name: z.string().min(2, "Name too short"),
        role: z.enum(["user", "psychiatrist"]).default("user"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // Validate email
      if (!isValidEmail(input.email)) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invalid email format",
        });
      }

      // Validate password strength
      const passwordValidation = validatePassword(input.password);
      if (!passwordValidation.valid) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: passwordValidation.errors.join("; "),
        });
      }

      // Check if email already exists
      const existingUserList = await db.select().from(users).where(eq(users.email, input.email));
      if (existingUserList.length > 0) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "Email already registered",
        });
      }

      // Hash password
      const passwordHash = await hashPassword(input.password);

      // Create new user
      const openId = `custom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      await db.insert(users).values({
        email: input.email,
        name: input.name,
        passwordHash,
        loginMethod: "email",
        role: input.role,
        openId,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Get the created user
      const newUserList = await db.select().from(users).where(eq(users.openId, openId));
      const newUser = newUserList[0];

      if (!newUser) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create user",
        });
      }

      // Create session token using framework's session signing (compatible with context.ts)
      const { sdk } = await import("./_core/sdk");
      const sessionToken = await sdk.signSession({
        openId: newUser.openId || String(newUser.id), // Use openId for custom auth
        appId: process.env.VITE_APP_ID || "afya",
        name: newUser.name || newUser.email || "",
      });

      // Set session cookie
      const { getSessionCookieOptions } = await import("./_core/cookies");
      const { COOKIE_NAME } = await import("@shared/const");
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });

      return {
        sessionToken,
        user: {
          id: newUser.id,
          email: input.email,
          name: input.name,
          role: input.role,
        },
      };
    }),

  /**
   * Verify JWT token
   */
  verifyToken: publicProcedure
    .input(z.object({ token: z.string() }))
    .query(async ({ input }) => {
      const { verifyToken } = await import("./_core/auth-utils");
      const decoded = verifyToken(input.token);

      if (!decoded) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Invalid or expired token",
        });
      }

      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const userList = await db.select().from(users).where(eq(users.id, decoded.userId));
      const user = userList[0];

      if (!user) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "User not found",
        });
      }

      return {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      };
    }),

  /**
   * Request password reset link
   */
  requestPasswordReset: publicProcedure
    .input(z.object({ email: z.string().email("Invalid email") }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const userList = await db.select().from(users).where(eq(users.email, input.email));
      const user = userList[0];

      if (!user) {
        // Don't reveal if email exists (security best practice)
        return { success: true, message: "If email exists, reset link will be sent" };
      }

      // Generate reset token
      const resetToken = randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

      // Store token in database
      await db.insert(passwordResetTokens).values({
        userId: user.id,
        token: resetToken,
        email: input.email,
        expiresAt,
        used: false,
        createdAt: new Date(),
      });

      // Send email with reset link
      try {
        await sendPasswordResetEmail(input.email, resetToken, user.name || "User");
      } catch (error) {
        console.error("Failed to send password reset email:", error);
        // Still return success to avoid revealing if email exists
      }

      return { success: true, message: "If email exists, reset link will be sent" };
    }),

  /**
   * Reset password with token
   */
  resetPassword: publicProcedure
    .input(
      z.object({
        token: z.string(),
        newPassword: z.string().min(8, "Password too short"),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const passwordValidation = validatePassword(input.newPassword);
      if (!passwordValidation.valid) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: passwordValidation.errors.join("; "),
        });
      }

      // Verify token
      const tokenList = await db
        .select()
        .from(passwordResetTokens)
        .where(eq(passwordResetTokens.token, input.token));
      const resetTokenRecord = tokenList[0];

      if (!resetTokenRecord) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invalid or expired reset token",
        });
      }

      if (resetTokenRecord.used) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "This reset token has already been used",
        });
      }

      if (new Date() > resetTokenRecord.expiresAt) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Reset token has expired",
        });
      }

      // Get user and update password
      const userList = await db.select().from(users).where(eq(users.id, resetTokenRecord.userId));
      const user = userList[0];

      if (!user) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "User not found",
        });
      }

      // Hash new password
      const passwordHash = await hashPassword(input.newPassword);

      // Update user password
      await db
        .update(users)
        .set({ passwordHash, updatedAt: new Date() })
        .where(eq(users.id, user.id));

      // Mark token as used
      await db
        .update(passwordResetTokens)
        .set({ used: true })
        .where(eq(passwordResetTokens.id, resetTokenRecord.id));

      return { success: true, message: "Password reset successfully" };
    }),

  /**
   * Send email verification link
   */
  sendVerificationEmail: publicProcedure
    .input(z.object({ email: z.string().email("Invalid email") }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // Find user by email
      const userList = await db.select().from(users).where(eq(users.email, input.email));
      const user = userList[0];

      if (!user) {
        // Don't reveal if email exists (security best practice)
        return { success: true, message: "If email exists, verification link will be sent" };
      }

      // Check if already verified
      if (user.emailVerified) {
        return { success: true, message: "Email is already verified" };
      }

      try {
        // Create verification token
        const token = await createEmailVerificationToken(user.id, input.email, 24);

        // Send verification email
        await sendEmailVerificationEmail(input.email, token, user.name || "User");

        return { success: true, message: "Verification email sent" };
      } catch (error) {
        console.error("Failed to send verification email:", error);
        return { success: true, message: "If email exists, verification link will be sent" };
      }
    }),

  /**
   * Verify email with token
   */
  verifyEmail: publicProcedure
    .input(z.object({ token: z.string() }))
    .mutation(async ({ input }) => {
      try {
        // Verify token
        const tokenData = await verifyEmailToken(input.token);

        if (!tokenData) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Invalid or expired verification token",
          });
        }

        // Mark email as verified
        await markEmailAsVerified(tokenData.userId, input.token);

        return { success: true, message: "Email verified successfully" };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to verify email",
        });
      }
    }),

  /**
   * Resend verification email
   */
  resendVerificationEmail: publicProcedure
    .input(z.object({ email: z.string().email("Invalid email") }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // Find user by email
      const userList = await db.select().from(users).where(eq(users.email, input.email));
      const user = userList[0];

      if (!user) {
        // Don't reveal if email exists (security best practice)
        return { success: true, message: "If email exists, verification link will be sent" };
      }

      // Check if already verified
      if (user.emailVerified) {
        return { success: true, message: "Email is already verified" };
      }

      try {
        // Resend verification email
        await resendVerificationEmail(user.id, input.email);

        return { success: true, message: "Verification email resent" };
      } catch (error) {
        console.error("Failed to resend verification email:", error);
        return { success: true, message: "If email exists, verification link will be sent" };
      }
    }),

  /**
   * Check if email is verified
   */
  checkEmailVerification: publicProcedure
    .input(z.object({ email: z.string().email("Invalid email") }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // Find user by email
      const userList = await db.select().from(users).where(eq(users.email, input.email));
      const user = userList[0];

      if (!user) {
        return { verified: false };
      }

      return { verified: user.emailVerified || false };
    }),
});
