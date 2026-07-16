import nodemailer from "nodemailer";
import { getDb } from "./db";
import { notificationLogs, notificationPreferences } from "../drizzle/schema";
import { eq } from "drizzle-orm";

// ─── Configuration ───────────────────────────────────────────────────────────
const SMTP_HOST = process.env.SMTP_HOST || "smtp.gmail.com";
const SMTP_PORT = parseInt(process.env.SMTP_PORT || "587");
const SMTP_USER = process.env.SMTP_USER || "";
const SMTP_PASSWORD = process.env.SMTP_PASSWORD || "";
const EMAIL_FROM = process.env.EMAIL_FROM || "AFYA <noreply@afya.com>";

// Twilio WhatsApp configuration
const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID || "";
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN || "";
const TWILIO_WHATSAPP_FROM = process.env.TWILIO_WHATSAPP_FROM || ""; // e.g., whatsapp:+14155238886

// Management contact details
const MANAGEMENT_EMAIL = process.env.MANAGEMENT_EMAIL || process.env.SMTP_USER || "";
const MANAGEMENT_PHONE = process.env.MANAGEMENT_WHATSAPP || "";

// ─── Email Transport ─────────────────────────────────────────────────────────
const emailTransporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: SMTP_PORT,
  secure: SMTP_PORT === 465,
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASSWORD,
  },
});

// ─── Types ───────────────────────────────────────────────────────────────────
export type NotificationChannel = "email" | "whatsapp" | "sms";
export type RecipientType = "patient" | "provider" | "management";
export type NotificationEventType =
  | "appointment_booked"
  | "appointment_cancelled"
  | "appointment_rescheduled"
  | "appointment_reminder"
  | "payment_received"
  | "payment_failed"
  | "account_blocked"
  | "account_approved"
  | "account_unblocked"
  | "provider_approved"
  | "provider_rejected"
  | "general";

interface NotificationPayload {
  userId: number;
  recipientType: RecipientType;
  eventType: NotificationEventType;
  subject: string;
  body: string;
  recipientEmail?: string;
  recipientPhone?: string;
  metadata?: Record<string, any>;
}

// ─── Send Email ──────────────────────────────────────────────────────────────
export async function sendEmail(
  to: string,
  subject: string,
  htmlBody: string,
  textBody?: string
): Promise<{ success: boolean; error?: string }> {
  if (!SMTP_USER || !SMTP_PASSWORD) {
    console.log("[Notification] SMTP not configured, skipping email to:", to);
    return { success: false, error: "SMTP not configured" };
  }

  try {
    await emailTransporter.sendMail({
      from: EMAIL_FROM,
      to,
      subject,
      html: htmlBody,
      text: textBody || htmlBody.replace(/<[^>]*>/g, ""),
    });
    console.log("[Notification] Email sent to:", to, "Subject:", subject);
    return { success: true };
  } catch (error: any) {
    console.error("[Notification] Email failed:", error.message);
    return { success: false, error: error.message };
  }
}

// ─── Send WhatsApp via Twilio ────────────────────────────────────────────────
export async function sendWhatsApp(
  to: string,
  message: string
): Promise<{ success: boolean; error?: string }> {
  if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_WHATSAPP_FROM) {
    console.log("[Notification] Twilio WhatsApp not configured, skipping message to:", to);
    return { success: false, error: "Twilio WhatsApp not configured" };
  }

  // Format phone number for WhatsApp
  const whatsappTo = to.startsWith("whatsapp:") ? to : `whatsapp:${to}`;

  try {
    const url = `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`;
    const auth = Buffer.from(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`).toString("base64");

    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        From: TWILIO_WHATSAPP_FROM,
        To: whatsappTo,
        Body: message,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error("[Notification] WhatsApp failed:", errorData);
      return { success: false, error: `Twilio error: ${response.status}` };
    }

    console.log("[Notification] WhatsApp sent to:", to);
    return { success: true };
  } catch (error: any) {
    console.error("[Notification] WhatsApp failed:", error.message);
    return { success: false, error: error.message };
  }
}

// ─── Log Notification ────────────────────────────────────────────────────────
async function logNotification(
  payload: NotificationPayload,
  channel: NotificationChannel,
  status: "sent" | "failed" | "pending",
  errorMessage?: string
) {
  try {
    const db = await getDb();
    if (!db) return;

    await db.insert(notificationLogs).values({
      userId: payload.userId,
      recipientType: payload.recipientType,
      channel,
      eventType: payload.eventType,
      subject: payload.subject,
      body: payload.body,
      recipientContact: channel === "email" ? payload.recipientEmail : payload.recipientPhone,
      status,
      errorMessage: errorMessage || null,
      metadata: payload.metadata ? JSON.stringify(payload.metadata) : null,
      sentAt: status === "sent" ? new Date() : null,
    });
  } catch (e) {
    console.error("[Notification] Failed to log notification:", e);
  }
}

// ─── Get User Preferences ────────────────────────────────────────────────────
export async function getUserNotificationPreferences(userId: number) {
  try {
    const db = await getDb();
    if (!db) return getDefaultPreferences();

    const [prefs] = await db
      .select()
      .from(notificationPreferences)
      .where(eq(notificationPreferences.userId, userId));

    return prefs || getDefaultPreferences();
  } catch (e) {
    return getDefaultPreferences();
  }
}

function getDefaultPreferences() {
  return {
    emailEnabled: true,
    whatsappEnabled: true,
    smsEnabled: false,
    appointmentBooked: true,
    appointmentCancelled: true,
    appointmentReminder: true,
    paymentReceived: true,
    paymentFailed: true,
    accountUpdates: true,
    promotions: false,
  };
}

// Check if user wants this event type
function isEventEnabled(prefs: any, eventType: NotificationEventType): boolean {
  const mapping: Record<string, string> = {
    appointment_booked: "appointmentBooked",
    appointment_cancelled: "appointmentCancelled",
    appointment_rescheduled: "appointmentCancelled", // Use same pref as cancelled
    appointment_reminder: "appointmentReminder",
    payment_received: "paymentReceived",
    payment_failed: "paymentFailed",
    account_blocked: "accountUpdates",
    account_approved: "accountUpdates",
    account_unblocked: "accountUpdates",
    provider_approved: "accountUpdates",
    provider_rejected: "accountUpdates",
    general: "accountUpdates",
  };
  const key = mapping[eventType] || "accountUpdates";
  return prefs[key] !== false;
}

// ─── Send Notification (Multi-Channel) ───────────────────────────────────────
export async function sendNotification(payload: NotificationPayload): Promise<void> {
  const prefs = await getUserNotificationPreferences(payload.userId);

  // Check if user wants this event type
  if (!isEventEnabled(prefs, payload.eventType)) {
    console.log(`[Notification] User ${payload.userId} has disabled ${payload.eventType}`);
    return;
  }

  // Send via Email
  if (prefs.emailEnabled && payload.recipientEmail) {
    const htmlBody = buildEmailTemplate(payload);
    const result = await sendEmail(payload.recipientEmail, payload.subject, htmlBody);
    await logNotification(payload, "email", result.success ? "sent" : "failed", result.error);
  }

  // Send via WhatsApp
  if (prefs.whatsappEnabled && payload.recipientPhone) {
    const whatsappMessage = buildWhatsAppMessage(payload);
    const result = await sendWhatsApp(payload.recipientPhone, whatsappMessage);
    await logNotification(payload, "whatsapp", result.success ? "sent" : "failed", result.error);
  }
}

// ─── Notify Management ───────────────────────────────────────────────────────
export async function notifyManagement(
  eventType: NotificationEventType,
  subject: string,
  body: string,
  metadata?: Record<string, any>
): Promise<void> {
  // Send to management email
  if (MANAGEMENT_EMAIL) {
    const htmlBody = buildEmailTemplate({
      userId: 0,
      recipientType: "management",
      eventType,
      subject,
      body,
      metadata,
    });
    const result = await sendEmail(MANAGEMENT_EMAIL, `[Admin] ${subject}`, htmlBody);
    await logNotification(
      { userId: 0, recipientType: "management", eventType, subject, body, recipientEmail: MANAGEMENT_EMAIL, metadata },
      "email",
      result.success ? "sent" : "failed",
      result.error
    );
  }

  // Send to management WhatsApp
  if (MANAGEMENT_PHONE) {
    const message = `[AFYA Admin]\n${subject}\n\n${body}`;
    const result = await sendWhatsApp(MANAGEMENT_PHONE, message);
    await logNotification(
      { userId: 0, recipientType: "management", eventType, subject, body, recipientPhone: MANAGEMENT_PHONE, metadata },
      "whatsapp",
      result.success ? "sent" : "failed",
      result.error
    );
  }
}

// ─── Email Template Builder ──────────────────────────────────────────────────
function buildEmailTemplate(payload: NotificationPayload): string {
  const eventColors: Record<string, string> = {
    appointment_booked: "#10b981",
    appointment_cancelled: "#ef4444",
    appointment_rescheduled: "#f59e0b",
    appointment_reminder: "#3b82f6",
    payment_received: "#10b981",
    payment_failed: "#ef4444",
    account_blocked: "#ef4444",
    account_approved: "#10b981",
    account_unblocked: "#10b981",
    provider_approved: "#10b981",
    provider_rejected: "#ef4444",
    general: "#6b7280",
  };

  const color = eventColors[payload.eventType] || "#6b7280";

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;background-color:#f8fafc;">
  <div style="max-width:600px;margin:0 auto;padding:20px;">
    <div style="background:white;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
      <!-- Header -->
      <div style="background:${color};padding:24px 32px;">
        <h1 style="margin:0;color:white;font-size:20px;font-weight:600;">AFYA</h1>
      </div>
      <!-- Content -->
      <div style="padding:32px;">
        <h2 style="margin:0 0 16px;color:#1e293b;font-size:18px;">${payload.subject}</h2>
        <p style="margin:0 0 24px;color:#475569;font-size:15px;line-height:1.6;">${payload.body}</p>
        ${payload.metadata?.appointmentDate ? `
        <div style="background:#f1f5f9;border-radius:8px;padding:16px;margin-bottom:24px;">
          <p style="margin:0;color:#64748b;font-size:13px;">Appointment Details</p>
          <p style="margin:8px 0 0;color:#1e293b;font-size:15px;font-weight:500;">${payload.metadata.appointmentDate}</p>
          ${payload.metadata.providerName ? `<p style="margin:4px 0 0;color:#475569;font-size:14px;">Provider: ${payload.metadata.providerName}</p>` : ""}
        </div>` : ""}
        ${payload.metadata?.amount ? `
        <div style="background:#f1f5f9;border-radius:8px;padding:16px;margin-bottom:24px;">
          <p style="margin:0;color:#64748b;font-size:13px;">Payment Details</p>
          <p style="margin:8px 0 0;color:#1e293b;font-size:15px;font-weight:500;">KES ${payload.metadata.amount}</p>
          ${payload.metadata.method ? `<p style="margin:4px 0 0;color:#475569;font-size:14px;">Method: ${payload.metadata.method}</p>` : ""}
        </div>` : ""}
        <a href="https://afya.com" style="display:inline-block;background:${color};color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:500;font-size:14px;">
          Visit AFYA
        </a>
      </div>
      <!-- Footer -->
      <div style="padding:20px 32px;background:#f8fafc;border-top:1px solid #e2e8f0;">
        <p style="margin:0;color:#94a3b8;font-size:12px;">
          You're receiving this because you have an account at AFYA.
          <a href="https://afya.com/settings" style="color:#64748b;">Manage notification preferences</a>
        </p>
      </div>
    </div>
  </div>
</body>
</html>`;
}

// ─── WhatsApp Message Builder ────────────────────────────────────────────────
function buildWhatsAppMessage(payload: NotificationPayload): string {
  let message = `*AFYA*\n\n`;
  message += `*${payload.subject}*\n\n`;
  message += `${payload.body}\n`;

  if (payload.metadata?.appointmentDate) {
    message += `\n📅 Date: ${payload.metadata.appointmentDate}`;
  }
  if (payload.metadata?.providerName) {
    message += `\n👨‍⚕️ Provider: ${payload.metadata.providerName}`;
  }
  if (payload.metadata?.amount) {
    message += `\n💰 Amount: KES ${payload.metadata.amount}`;
  }

  message += `\n\n🌐 Visit: afya.com`;
  return message;
}

// ─── High-Level Event Triggers ───────────────────────────────────────────────

/**
 * Notify all parties when an appointment is booked
 */
export async function notifyAppointmentBooked(params: {
  patientId: number;
  patientEmail?: string;
  patientPhone?: string;
  patientName: string;
  providerId: number;
  providerEmail?: string;
  providerPhone?: string;
  providerName: string;
  appointmentDate: string;
  specialty?: string;
}) {
  // Notify patient
  await sendNotification({
    userId: params.patientId,
    recipientType: "patient",
    eventType: "appointment_booked",
    subject: "Appointment Confirmed",
    body: `Your appointment with ${params.providerName} has been confirmed for ${params.appointmentDate}. Please arrive on time or join the video session link that will be provided.`,
    recipientEmail: params.patientEmail,
    recipientPhone: params.patientPhone,
    metadata: { appointmentDate: params.appointmentDate, providerName: params.providerName },
  });

  // Notify provider
  await sendNotification({
    userId: params.providerId,
    recipientType: "provider",
    eventType: "appointment_booked",
    subject: "New Appointment Booked",
    body: `${params.patientName} has booked an appointment with you for ${params.appointmentDate}.${params.specialty ? ` Specialty: ${params.specialty}` : ""}`,
    recipientEmail: params.providerEmail,
    recipientPhone: params.providerPhone,
    metadata: { appointmentDate: params.appointmentDate, patientName: params.patientName },
  });

  // Notify management
  await notifyManagement(
    "appointment_booked",
    "New Appointment Booked",
    `${params.patientName} booked with ${params.providerName} for ${params.appointmentDate}.`,
    { appointmentDate: params.appointmentDate, patientName: params.patientName, providerName: params.providerName }
  );
}

/**
 * Notify all parties when an appointment is cancelled
 */
export async function notifyAppointmentCancelled(params: {
  patientId: number;
  patientEmail?: string;
  patientPhone?: string;
  patientName: string;
  providerId: number;
  providerEmail?: string;
  providerPhone?: string;
  providerName: string;
  appointmentDate: string;
  reason?: string;
}) {
  const reasonText = params.reason ? ` Reason: ${params.reason}` : "";

  // Notify patient
  await sendNotification({
    userId: params.patientId,
    recipientType: "patient",
    eventType: "appointment_cancelled",
    subject: "Appointment Cancelled",
    body: `Your appointment with ${params.providerName} on ${params.appointmentDate} has been cancelled.${reasonText} Please book a new appointment at your convenience.`,
    recipientEmail: params.patientEmail,
    recipientPhone: params.patientPhone,
    metadata: { appointmentDate: params.appointmentDate, providerName: params.providerName },
  });

  // Notify provider
  await sendNotification({
    userId: params.providerId,
    recipientType: "provider",
    eventType: "appointment_cancelled",
    subject: "Appointment Cancelled",
    body: `The appointment with ${params.patientName} on ${params.appointmentDate} has been cancelled.${reasonText}`,
    recipientEmail: params.providerEmail,
    recipientPhone: params.providerPhone,
    metadata: { appointmentDate: params.appointmentDate, patientName: params.patientName },
  });

  // Notify management
  await notifyManagement(
    "appointment_cancelled",
    "Appointment Cancelled",
    `Appointment between ${params.patientName} and ${params.providerName} on ${params.appointmentDate} was cancelled.${reasonText}`,
    { appointmentDate: params.appointmentDate, patientName: params.patientName, providerName: params.providerName, reason: params.reason }
  );
}

/**
 * Notify all parties when a payment is received
 */
export async function notifyPaymentReceived(params: {
  patientId: number;
  patientEmail?: string;
  patientPhone?: string;
  patientName: string;
  providerId: number;
  providerEmail?: string;
  providerPhone?: string;
  providerName: string;
  amount: number;
  method: string;
}) {
  // Notify patient
  await sendNotification({
    userId: params.patientId,
    recipientType: "patient",
    eventType: "payment_received",
    subject: "Payment Confirmed",
    body: `Your payment of KES ${params.amount} via ${params.method} has been received successfully. Your appointment with ${params.providerName} is now confirmed.`,
    recipientEmail: params.patientEmail,
    recipientPhone: params.patientPhone,
    metadata: { amount: params.amount, method: params.method, providerName: params.providerName },
  });

  // Notify provider
  await sendNotification({
    userId: params.providerId,
    recipientType: "provider",
    eventType: "payment_received",
    subject: "Payment Received",
    body: `Payment of KES ${params.amount} received from ${params.patientName} via ${params.method}.`,
    recipientEmail: params.providerEmail,
    recipientPhone: params.providerPhone,
    metadata: { amount: params.amount, method: params.method, patientName: params.patientName },
  });

  // Notify management
  await notifyManagement(
    "payment_received",
    "Payment Received",
    `KES ${params.amount} received from ${params.patientName} for ${params.providerName} via ${params.method}.`,
    { amount: params.amount, method: params.method, patientName: params.patientName, providerName: params.providerName }
  );
}

/**
 * Notify when a payment fails
 */
export async function notifyPaymentFailed(params: {
  patientId: number;
  patientEmail?: string;
  patientPhone?: string;
  patientName: string;
  amount: number;
  method: string;
  reason?: string;
}) {
  // Notify patient
  await sendNotification({
    userId: params.patientId,
    recipientType: "patient",
    eventType: "payment_failed",
    subject: "Payment Failed",
    body: `Your payment of KES ${params.amount} via ${params.method} could not be processed.${params.reason ? ` Reason: ${params.reason}` : ""} Please try again or use a different payment method.`,
    recipientEmail: params.patientEmail,
    recipientPhone: params.patientPhone,
    metadata: { amount: params.amount, method: params.method },
  });

  // Notify management
  await notifyManagement(
    "payment_failed",
    "Payment Failed",
    `Payment of KES ${params.amount} from ${params.patientName} via ${params.method} failed.${params.reason ? ` Reason: ${params.reason}` : ""}`,
    { amount: params.amount, method: params.method, patientName: params.patientName, reason: params.reason }
  );
}

/**
 * Notify when an account is blocked/suspended
 */
export async function notifyAccountBlocked(params: {
  userId: number;
  userEmail?: string;
  userPhone?: string;
  userName: string;
  reason: string;
}) {
  // Notify user
  await sendNotification({
    userId: params.userId,
    recipientType: "patient",
    eventType: "account_blocked",
    subject: "Account Suspended",
    body: `Your AFYA account has been suspended. Reason: ${params.reason}. If you believe this is an error, please contact support at support@afya.com.`,
    recipientEmail: params.userEmail,
    recipientPhone: params.userPhone,
    metadata: { reason: params.reason },
  });

  // Notify management
  await notifyManagement(
    "account_blocked",
    "Account Suspended",
    `User ${params.userName} (${params.userEmail}) has been suspended. Reason: ${params.reason}.`,
    { userName: params.userName, userEmail: params.userEmail, reason: params.reason }
  );
}

/**
 * Notify when a provider is approved
 */
export async function notifyProviderApproved(params: {
  userId: number;
  userEmail?: string;
  userPhone?: string;
  providerName: string;
}) {
  await sendNotification({
    userId: params.userId,
    recipientType: "provider",
    eventType: "provider_approved",
    subject: "Application Approved!",
    body: `Congratulations ${params.providerName}! Your provider application has been approved. You can now receive appointments and start seeing patients on AFYA.`,
    recipientEmail: params.userEmail,
    recipientPhone: params.userPhone,
  });

  await notifyManagement(
    "provider_approved",
    "Provider Approved",
    `${params.providerName} (${params.userEmail}) has been approved as a provider.`,
    { providerName: params.providerName, userEmail: params.userEmail }
  );
}

/**
 * Notify appointment reminder (24h before)
 */
export async function notifyAppointmentReminder(params: {
  patientId: number;
  patientEmail?: string;
  patientPhone?: string;
  patientName: string;
  providerId: number;
  providerEmail?: string;
  providerPhone?: string;
  providerName: string;
  appointmentDate: string;
}) {
  // Notify patient
  await sendNotification({
    userId: params.patientId,
    recipientType: "patient",
    eventType: "appointment_reminder",
    subject: "Appointment Reminder - Tomorrow",
    body: `Reminder: You have an appointment with ${params.providerName} tomorrow at ${params.appointmentDate}. Please be prepared and on time.`,
    recipientEmail: params.patientEmail,
    recipientPhone: params.patientPhone,
    metadata: { appointmentDate: params.appointmentDate, providerName: params.providerName },
  });

  // Notify provider
  await sendNotification({
    userId: params.providerId,
    recipientType: "provider",
    eventType: "appointment_reminder",
    subject: "Appointment Reminder - Tomorrow",
    body: `Reminder: You have an appointment with ${params.patientName} tomorrow at ${params.appointmentDate}.`,
    recipientEmail: params.providerEmail,
    recipientPhone: params.providerPhone,
    metadata: { appointmentDate: params.appointmentDate, patientName: params.patientName },
  });
}

// ─── Get Notification History ────────────────────────────────────────────────
export async function getNotificationHistory(userId: number, limit = 50) {
  try {
    const db = await getDb();
    if (!db) return [];

    const logs = await db
      .select()
      .from(notificationLogs)
      .where(eq(notificationLogs.userId, userId))
      .orderBy(notificationLogs.createdAt)
      .limit(limit);

    return logs;
  } catch (e) {
    return [];
  }
}

// ─── Update Notification Preferences ─────────────────────────────────────────
export async function upsertNotificationPreferences(
  userId: number,
  prefs: Partial<{
    emailEnabled: boolean;
    whatsappEnabled: boolean;
    smsEnabled: boolean;
    appointmentBooked: boolean;
    appointmentCancelled: boolean;
    appointmentReminder: boolean;
    paymentReceived: boolean;
    paymentFailed: boolean;
    accountUpdates: boolean;
    promotions: boolean;
  }>
) {
  try {
    const db = await getDb();
    if (!db) return null;

    // Check if preferences exist
    const [existing] = await db
      .select()
      .from(notificationPreferences)
      .where(eq(notificationPreferences.userId, userId));

    if (existing) {
      await db
        .update(notificationPreferences)
        .set(prefs)
        .where(eq(notificationPreferences.userId, userId));
    } else {
      await db.insert(notificationPreferences).values({
        userId,
        ...prefs,
      } as any);
    }

    // Return updated preferences
    const [updated] = await db
      .select()
      .from(notificationPreferences)
      .where(eq(notificationPreferences.userId, userId));

    return updated;
  } catch (e) {
    console.error("[Notification] Failed to update preferences:", e);
    return null;
  }
}
