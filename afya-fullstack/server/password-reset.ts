import { getDb } from "./db";
import { users, passwordResetTokens } from "../drizzle/schema";
import { eq, and, gt } from "drizzle-orm";
import { randomBytes } from "crypto";

/**
 * Generate a random token
 */
function generateRandomToken(length: number = 32): string {
  return randomBytes(length).toString("hex");
}

/**
 * Create a password reset token for a user
 */
export async function createPasswordResetToken(userId: number, email: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const token = generateRandomToken(32);
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

  await db.insert(passwordResetTokens).values({
    userId,
    token,
    email,
    expiresAt,
    used: false,
  });

  return token;
}

/**
 * Verify a password reset token
 */
export async function verifyPasswordResetToken(token: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const resetToken = await db
    .select()
    .from(passwordResetTokens)
    .where(
      and(
        eq(passwordResetTokens.token, token),
        eq(passwordResetTokens.used, false),
        gt(passwordResetTokens.expiresAt, new Date())
      )
    )
    .limit(1);

  return resetToken[0] || null;
}

/**
 * Mark a password reset token as used
 */
export async function markResetTokenAsUsed(token: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .update(passwordResetTokens)
    .set({ used: true })
    .where(eq(passwordResetTokens.token, token));
}

/**
 * Get user by email
 */
export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const user = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  return user[0] || null;
}

/**
 * Update user password
 */
export async function updateUserPassword(userId: number, passwordHash: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .update(users)
    .set({ passwordHash })
    .where(eq(users.id, userId));
}

/**
 * Generate HTML email template for password reset
 */
function generatePasswordResetEmailHTML(resetLink: string): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #10b981 0%, #14b8a6 100%); padding: 20px; text-align: center; color: white; border-radius: 8px 8px 0 0;">
        <h1 style="margin: 0; font-size: 28px;">AFYA</h1>
        <p style="margin: 5px 0 0 0; font-size: 14px;">Password Reset Request</p>
      </div>
      <div style="padding: 30px; background: #f9fafb; border-radius: 0 0 8px 8px;">
        <p style="color: #374151; font-size: 16px; margin: 0 0 20px 0;">Hello,</p>
        <p style="color: #374151; font-size: 14px; margin: 0 0 20px 0;">
          We received a request to reset your password. Click the button below to create a new password:
        </p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetLink}" style="background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block; font-size: 16px;">
            Reset Password
          </a>
        </div>
        <p style="color: #6b7280; font-size: 12px; margin: 0 0 15px 0;">Or copy and paste this link:</p>
        <p style="color: #3b82f6; font-size: 12px; word-break: break-all; margin: 0 0 20px 0;">${resetLink}</p>
        <div style="border-top: 1px solid #e5e7eb; padding-top: 20px; margin-top: 20px;">
          <p style="color: #6b7280; font-size: 12px; margin: 0;">This link expires in 24 hours.</p>
          <p style="color: #6b7280; font-size: 12px; margin: 10px 0 0 0;">If you didn't request this, ignore this email.</p>
        </div>
      </div>
      <div style="text-align: center; padding: 20px; color: #9ca3af; font-size: 12px;">
        <p style="margin: 0;">© 2026 AFYA. All rights reserved.</p>
      </div>
    </div>
  `;
}

/**
 * Send password reset email via built-in notification service
 */
export async function sendPasswordResetEmail(email: string, resetToken: string) {
  try {
    const resetLink = `${process.env.FRONTEND_URL || "https://afya.com"}/reset-password?token=${resetToken}`;
    
    // Use built-in notification service to send email
    const response = await fetch(
      `${process.env.BUILT_IN_FORGE_API_URL}/notification/send-email`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.BUILT_IN_FORGE_API_KEY}`,
        },
        body: JSON.stringify({
          to: email,
          subject: "Reset Your AFYA Password",
          html: generatePasswordResetEmailHTML(resetLink),
          text: `Password Reset Request\n\nClick the link to reset your password:\n${resetLink}\n\nThis link expires in 24 hours.\n\nIf you didn't request this, please ignore this email.`,
        }),
      }
    );

    if (!response.ok) {
      console.error("Failed to send password reset email:", response.statusText);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error sending password reset email:", error);
    return false;
  }
}

/**
 * Request password reset
 */
export async function requestPasswordReset(email: string) {
  const user = await getUserByEmail(email);
  if (!user) {
    throw new Error("User not found");
  }

  const token = await createPasswordResetToken(user.id, email);
  await sendPasswordResetEmail(email, token);

  return { success: true, message: "Password reset email sent" };
}

/**
 * Reset password with token
 */
export async function resetPasswordWithToken(
  token: string,
  newPassword: string,
  hashPassword: (pwd: string) => Promise<string>
) {
  const resetToken = await verifyPasswordResetToken(token);
  if (!resetToken) {
    throw new Error("Invalid or expired reset token");
  }

  const passwordHash = await hashPassword(newPassword);
  await updateUserPassword(resetToken.userId, passwordHash);
  await markResetTokenAsUsed(token);

  return { success: true, message: "Password reset successfully" };
}
