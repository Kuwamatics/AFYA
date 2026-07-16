import { ENV } from "./env";

/**
 * Send appointment confirmation email to patient
 */
export async function sendAppointmentConfirmationEmail(
  patientEmail: string,
  patientName: string,
  psychiatristName: string,
  appointmentDate: Date,
  sessionLink: string | undefined,
  sessionType: "video" | "in_person",
  feeKes: number
): Promise<boolean> {
  try {
    const dateStr = appointmentDate.toLocaleDateString("en-KE", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const emailBody = `
Dear ${patientName},

Your appointment with ${psychiatristName} has been confirmed!

**Appointment Details:**
- Date & Time: ${dateStr}
- Type: ${sessionType === "video" ? "Video Session" : "In-Person"}
- Fee: KES ${feeKes}
${sessionLink ? `- Session Link: ${sessionLink}` : ""}

**What to expect:**
${sessionType === "video" ? "- Join the video session 5-10 minutes early\n- Ensure you have a stable internet connection\n- Find a quiet, private space" : "- Arrive 5-10 minutes early\n- Bring any relevant documents\n- Be ready to discuss your health concerns"}

**Payment:**
You will receive a separate payment link to complete your booking.

If you have any questions or need to reschedule, please contact us at support@afya.com or call +254 XXX XXX XXX.

Best regards,
AFYA Team
`;

    // In production, integrate with SendGrid, AWS SES, or similar
    console.log(`[Email] Sending appointment confirmation to ${patientEmail}`);
    console.log(emailBody);

    // TODO: Integrate with actual email service
    // For now, we'll just log it
    return true;
  } catch (error) {
    console.error("[Email] Failed to send appointment confirmation:", error);
    return false;
  }
}

/**
 * Send appointment confirmation SMS to patient
 */
export async function sendAppointmentConfirmationSMS(
  patientPhone: string,
  psychiatristName: string,
  appointmentDate: Date,
  sessionType: "video" | "in_person"
): Promise<boolean> {
  try {
    const dateStr = appointmentDate.toLocaleDateString("en-KE", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const smsBody = `AFYA: Your appointment with ${psychiatristName} is confirmed for ${dateStr} (${sessionType === "video" ? "Video" : "In-Person"}). You'll receive a payment link shortly. Reply HELP for support.`;

    // In production, integrate with Twilio, Africa's Talking, or similar
    console.log(`[SMS] Sending appointment confirmation to ${patientPhone}`);
    console.log(`Message: ${smsBody}`);

    // TODO: Integrate with actual SMS service
    // For now, we'll just log it
    return true;
  } catch (error) {
    console.error("[SMS] Failed to send appointment confirmation:", error);
    return false;
  }
}

/**
 * Send appointment confirmation to psychiatrist
 */
export async function sendAppointmentConfirmationToProvider(
  providerEmail: string,
  providerName: string,
  patientName: string,
  appointmentDate: Date,
  sessionType: "video" | "in_person",
  patientNotes?: string
): Promise<boolean> {
  try {
    const dateStr = appointmentDate.toLocaleDateString("en-KE", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const emailBody = `
Dear ${providerName},

A new appointment has been scheduled with you.

**Patient Details:**
- Name: ${patientName}
- Date & Time: ${dateStr}
- Type: ${sessionType === "video" ? "Video Session" : "In-Person"}
${patientNotes ? `- Patient Notes: ${patientNotes}` : ""}

**Next Steps:**
- Review the patient's intake form (if available)
- Prepare for the session
- Join 5 minutes before the scheduled time

If you need to reschedule or have questions, please contact support@afya.com.

Best regards,
AFYA Team
`;

    console.log(`[Email] Sending appointment notification to provider ${providerEmail}`);
    console.log(emailBody);

    // TODO: Integrate with actual email service
    return true;
  } catch (error) {
    console.error("[Email] Failed to send provider notification:", error);
    return false;
  }
}
