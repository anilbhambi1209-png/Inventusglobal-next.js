import nodemailer from 'nodemailer';

const RECIPIENT_EMAIL = process.env.CONTACT_EMAIL || 'anilbhambi1209@gmail.com';

export async function sendNotificationEmail(subject: string, html: string) {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass || pass === 'YOUR_16_CHAR_APP_PASSWORD') {
    console.warn('SMTP_USER or SMTP_PASS not configured in .env.local; skipping email.');
    return;
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: `"Inventus Global Website" <${user}>`,
    to: RECIPIENT_EMAIL,
    subject,
    html,
  });
}
