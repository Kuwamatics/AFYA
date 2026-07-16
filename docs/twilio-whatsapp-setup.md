# Twilio WhatsApp Setup Guide for AFYA

This guide walks you through setting up WhatsApp notifications for AFYA using Twilio.

## Prerequisites

- A Twilio account (free trial available at [twilio.com](https://www.twilio.com))
- Access to the AFYA admin panel

## Step 1: Create a Twilio Account

1. Go to [twilio.com/try-twilio](https://www.twilio.com/try-twilio)
2. Sign up with your email and verify your phone number
3. Complete the onboarding questionnaire

## Step 2: Get Your Twilio Credentials

1. Log in to your [Twilio Console](https://console.twilio.com)
2. On the dashboard, you'll see:
   - **Account SID** (starts with `AC...`)
   - **Auth Token** (click "Show" to reveal)
3. Copy both values — you'll need them for AFYA configuration

## Step 3: Enable WhatsApp Sandbox (for Testing)

1. In the Twilio Console, navigate to **Messaging → Try it out → Send a WhatsApp message**
2. Follow the instructions to join the sandbox:
   - Send a WhatsApp message to the displayed number (e.g., `+1 415 523 8886`)
   - The message should be: `join <your-sandbox-keyword>`
3. Once connected, your sandbox number is ready for testing
4. The sandbox number format is: `whatsapp:+14155238886`

## Step 4: Configure AFYA

Add the following environment variables to your AFYA deployment:

| Variable | Description | Example |
|----------|-------------|---------|
| `TWILIO_ACCOUNT_SID` | Your Twilio Account SID | `ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx` |
| `TWILIO_AUTH_TOKEN` | Your Twilio Auth Token | `xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx` |
| `TWILIO_WHATSAPP_FROM` | Your WhatsApp sender number | `whatsapp:+14155238886` |
| `MANAGEMENT_WHATSAPP` | Admin WhatsApp for alerts | `+254712345678` |

## Step 5: Test the Integration

1. Ensure a patient or provider has a phone number in their profile
2. Book a test appointment
3. Check that WhatsApp notifications are received

## Moving to Production

For production use, you need a dedicated WhatsApp Business number:

1. **Apply for WhatsApp Business API access** in the Twilio Console:
   - Go to **Messaging → Senders → WhatsApp Senders**
   - Click "Add WhatsApp Sender"
   - Follow the verification process

2. **Register your business** with Meta/WhatsApp:
   - Provide your business name, website, and description
   - This process typically takes 1-5 business days

3. **Create message templates** (required for outbound messages):
   - Go to **Messaging → Content Template Builder**
   - Create templates for each notification type:
     - Appointment confirmation
     - Appointment cancellation
     - Payment receipt
     - Appointment reminder
   - Templates must be approved by WhatsApp (24-48 hours)

4. **Update your sender number**:
   - Replace the sandbox number with your approved business number
   - Update `TWILIO_WHATSAPP_FROM` with the new number

## Pricing

- **Twilio WhatsApp pricing**: ~$0.005-0.08 per message depending on region
- **Free trial**: $15 credit included with new accounts
- **Kenya rates**: Approximately $0.0463 per business-initiated message

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Messages not sending | Verify `TWILIO_ACCOUNT_SID` and `TWILIO_AUTH_TOKEN` are correct |
| "Twilio WhatsApp not configured" in logs | Ensure all 3 Twilio env vars are set |
| Sandbox messages not received | Re-join the sandbox by sending the join message again |
| Production messages failing | Check that message templates are approved |
| Rate limiting | Twilio has rate limits; implement queuing for bulk sends |

## Security Notes

- Never expose your Auth Token in client-side code
- Rotate your Auth Token periodically via the Twilio Console
- Use Twilio's webhook validation for incoming messages
- Store credentials in environment variables, never in code

## Support

- Twilio Documentation: [twilio.com/docs/whatsapp](https://www.twilio.com/docs/whatsapp)
- Twilio Support: [twilio.com/help/contact](https://www.twilio.com/help/contact)
- AFYA Support: Contact your system administrator
