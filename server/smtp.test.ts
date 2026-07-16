import { describe, it, expect } from "vitest";
import nodemailer from "nodemailer";

describe("SMTP Configuration Test", () => {
  it("should connect to Gmail SMTP with provided credentials", async () => {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: false, // Use TLS
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });

    try {
      // Verify connection
      await transporter.verify();
      console.log("✅ SMTP connection successful");
      expect(true).toBe(true);
    } catch (error) {
      console.error("❌ SMTP connection failed:", error);
      throw error;
    }
  });
});
