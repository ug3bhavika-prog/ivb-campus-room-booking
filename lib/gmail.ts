import { google } from "googleapis";

function getOAuthClient() {
  const oAuth2Client = new google.auth.OAuth2(
    process.env.GMAIL_CLIENT_ID,
    process.env.GMAIL_CLIENT_SECRET
  );
  oAuth2Client.setCredentials({ refresh_token: process.env.GMAIL_REFRESH_TOKEN });
  return oAuth2Client;
}

function buildRawMessage(opts: { to: string; subject: string; html: string }) {
  const sender = process.env.GMAIL_SENDER_EMAIL;
  const messageParts = [
    `From: "IVB Campus Room Booking" <${sender}>`,
    `To: ${opts.to}`,
    "Content-Type: text/html; charset=utf-8",
    "MIME-Version: 1.0",
    `Subject: ${opts.subject}`,
    "",
    opts.html,
  ];
  const message = messageParts.join("\r\n");

  return Buffer.from(message)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export interface BookingEmailInput {
  to: string;
  studentName: string;
  roomName: string;
  dateLabel: string;
  timeLabel: string;
}

export async function sendBookingConfirmationEmail(input: BookingEmailInput) {
  const { GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN, GMAIL_SENDER_EMAIL } =
    process.env;

  if (!GMAIL_CLIENT_ID || !GMAIL_CLIENT_SECRET || !GMAIL_REFRESH_TOKEN || !GMAIL_SENDER_EMAIL) {
    console.error(
      "Gmail API is not configured (missing GMAIL_* env vars) — skipping confirmation email."
    );
    return { sent: false as const };
  }

  try {
    const auth = getOAuthClient();
    const gmail = google.gmail({ version: "v1", auth });

    const subject = `Booking confirmed: ${input.roomName} on ${input.dateLabel}`;
    const html = `
      <div style="font-family: Arial, sans-serif; color:#0F172A; max-width: 480px; margin: 0 auto;">
        <h2 style="color:#0F766E; margin-bottom: 4px;">Booking Confirmed</h2>
        <p>Hi ${input.studentName},</p>
        <p>Your room booking at IVB is confirmed:</p>
        <table style="width:100%; border-collapse: collapse; margin: 16px 0;">
          <tr>
            <td style="padding: 6px 0; color:#64748B;">Room</td>
            <td style="padding: 6px 0; font-weight: 600;">${input.roomName}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color:#64748B;">Date</td>
            <td style="padding: 6px 0; font-weight: 600;">${input.dateLabel}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color:#64748B;">Time (IST)</td>
            <td style="padding: 6px 0; font-weight: 600;">${input.timeLabel}</td>
          </tr>
        </table>
        <p>See you there!<br/>IVB Campus Room Booking</p>
      </div>
    `;

    const raw = buildRawMessage({ to: input.to, subject, html });

    await gmail.users.messages.send({
      userId: "me",
      requestBody: { raw },
    });

    return { sent: true as const };
  } catch (err) {
    console.error("Failed to send booking confirmation email:", err);
    return { sent: false as const };
  }
}
