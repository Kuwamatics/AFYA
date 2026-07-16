import nodemailer from "nodemailer";

// Email configuration - using environment variables or defaults
const EMAIL_HOST = process.env.SMTP_HOST || "smtp.gmail.com";
const EMAIL_PORT = parseInt(process.env.SMTP_PORT || "587");
const EMAIL_USER = process.env.SMTP_USER || "noreply@afya.com";
const EMAIL_PASSWORD = process.env.SMTP_PASSWORD || "";
const EMAIL_FROM = process.env.EMAIL_FROM || "AFYA <noreply@afya.com>";

// Create transporter
const transporter = nodemailer.createTransport({
  host: EMAIL_HOST,
  port: EMAIL_PORT,
  secure: false, // Use TLS for port 587
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASSWORD,
  },
});

/**
 * Send password reset email
 */
export async function sendPasswordResetEmail(
  email: string,
  resetToken: string,
  userName: string = "User"
) {
  const resetLink = `${process.env.VITE_FRONTEND_URL || "https://afya.com"}/reset-password?token=${resetToken}`;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #059669; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background-color: #f9fafb; padding: 20px; border-radius: 0 0 8px 8px; }
          .button { display: inline-block; background-color: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0; }
          .footer { margin-top: 20px; font-size: 12px; color: #666; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>AFYA</h1>
          </div>
          <div class="content">
            <p>Hi ${userName},</p>
            
            <p>We received a request to reset your password. Click the button below to create a new password:</p>
            
            <a href="${resetLink}" class="button">Reset Password</a>
            
            <p>Or copy and paste this link in your browser:</p>
            <p style="word-break: break-all; background-color: #e5e7eb; padding: 10px; border-radius: 4px; font-size: 12px;">
              ${resetLink}
            </p>
            
            <p>This link will expire in 24 hours.</p>
            
            <p>If you didn't request a password reset, you can safely ignore this email.</p>
            
            <p>Best regards,<br>The AFYA Team</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 AFYA. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;

  const textContent = `
Hi ${userName},

We received a request to reset your password. Click the link below to create a new password:

${resetLink}

This link will expire in 24 hours.

If you didn't request a password reset, you can safely ignore this email.

Best regards,
The AFYA Team
  `;

  try {
    const info = await transporter.sendMail({
      from: EMAIL_FROM,
      to: email,
      subject: "Reset Your AFYA Password",
      text: textContent,
      html: htmlContent,
    });

    console.log("Password reset email sent:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Failed to send password reset email:", error);
    return { success: false, error: String(error) };
  }
}

/**
 * Send email verification email
 */
export async function sendEmailVerificationEmail(
  email: string,
  verificationToken: string,
  userName: string = "User"
) {
  const verificationLink = `${process.env.VITE_FRONTEND_URL || "https://afya.com"}/verify-email?token=${verificationToken}`;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #059669; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background-color: #f9fafb; padding: 20px; border-radius: 0 0 8px 8px; }
          .button { display: inline-block; background-color: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0; }
          .footer { margin-top: 20px; font-size: 12px; color: #666; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>AFYA</h1>
          </div>
          <div class="content">
            <p>Hi ${userName},</p>
            
            <p>Welcome to AFYA! Please verify your email address to complete your registration:</p>
            
            <a href="${verificationLink}" class="button">Verify Email</a>
            
            <p>Or copy and paste this link in your browser:</p>
            <p style="word-break: break-all; background-color: #e5e7eb; padding: 10px; border-radius: 4px; font-size: 12px;">
              ${verificationLink}
            </p>
            
            <p>This link will expire in 24 hours.</p>
            
            <p>If you didn't create this account, you can safely ignore this email.</p>
            
            <p>Best regards,<br>The AFYA Team</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 AFYA. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;

  const textContent = `
Hi ${userName},

Welcome to AFYA! Please verify your email address to complete your registration:

${verificationLink}

This link will expire in 24 hours.

If you didn't create this account, you can safely ignore this email.

Best regards,
The AFYA Team
  `;

  try {
    const info = await transporter.sendMail({
      from: EMAIL_FROM,
      to: email,
      subject: "Verify Your AFYA Email",
      text: textContent,
      html: htmlContent,
    });

    console.log("Email verification email sent:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Failed to send email verification email:", error);
    return { success: false, error: String(error) };
  }
}

/**
 * Test email configuration
 */
export async function testEmailConfiguration() {
  try {
    await transporter.verify();
    console.log("Email configuration is valid");
    return { success: true };
  } catch (error) {
    console.error("Email configuration error:", error);
    return { success: false, error: String(error) };
  }
}
