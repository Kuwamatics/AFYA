/**
 * Automated appointment reminder system
 * Sends email reminders 24 hours before scheduled telehealth sessions
 */

import nodemailer from "nodemailer";

// Email transporter using SMTP
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_PORT === "465",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

/**
 * Send appointment reminder email
 */
export async function sendReminderEmail(
  patientEmail: string,
  patientName: string,
  appointmentDetails: {
    providerName: string;
    scheduledAt: Date;
    duration: number;
  }
) {
  const reminderTemplate = `
    <h2>Appointment Reminder - AFYA</h2>
    <p>Hi ${patientName},</p>
    <p>This is a reminder that you have an upcoming telehealth session with us.</p>
    
    <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <p><strong>Session Details:</strong></p>
      <p><strong>Provider:</strong> ${appointmentDetails.providerName}</p>
      <p><strong>Date & Time:</strong> ${new Date(appointmentDetails.scheduledAt).toLocaleString()}</p>
      <p><strong>Duration:</strong> ${appointmentDetails.duration} minutes</p>
      <p><strong>Type:</strong> Virtual Telehealth Session</p>
    </div>
    
    <p>Your session link will be available 15 minutes before your scheduled time.</p>
    
    <p>If you need to reschedule or have any questions, please contact our support team.</p>
    
    <p>Best regards,<br>AFYA Team</p>
  `;

  try {
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: patientEmail,
      subject: `Appointment Reminder - ${appointmentDetails.providerName}`,
      html: reminderTemplate,
    });
    return true;
  } catch (error) {
    console.error("Error sending reminder email:", error);
    return false;
  }
}

/**
 * Check for appointments scheduled 24 hours from now and send reminders
 * This function should be called every hour via a scheduled job
 */
export async function checkAndSendReminders() {
  try {
    console.log("Checking for appointments needing 24-hour reminders...");

    // This function will be integrated with the database
    // and called via a scheduled job in the main server file
    
    return { success: true, processed: 0, sent: 0 };
  } catch (error) {
    console.error("Error checking and sending reminders:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Retry failed reminders
 */
export async function retryFailedReminders() {
  try {
    console.log("Retrying failed reminders...");

    // This function will retry sending reminders that failed
    
    return { success: true, processed: 0, sent: 0 };
  } catch (error) {
    console.error("Error retrying failed reminders:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Initialize scheduled reminders job
 * This should be called on server startup
 */
export function initializeReminderScheduler() {
  console.log("Initializing appointment reminder scheduler...");

  // Run reminder check every hour
  setInterval(async () => {
    const result = await checkAndSendReminders();
    if (!result.success) {
      console.error("Reminder check failed:", result.error);
    }
  }, 60 * 60 * 1000); // Every hour

  // Retry failed reminders every 30 minutes
  setInterval(async () => {
    const result = await retryFailedReminders();
    if (!result.success) {
      console.error("Retry failed reminders failed:", result.error);
    }
  }, 30 * 60 * 1000); // Every 30 minutes

  console.log("Reminder scheduler initialized");
}
