// Sends one test email to ADMIN_ALERT_EMAIL using the SMTP settings in .env: npm run mail:test
import { config } from "./config.js";
import { createMailer } from "./mailer.js";

if (!config.smtp.host) { console.error("SMTP_HOST is not set in backend/.env"); process.exit(1); }
try {
  await createMailer()({ to: config.adminEmail, subject: "NovaBloom SMTP test", text: `SMTP is working. Sent from ${config.mailFrom} via ${config.smtp.host}:${config.smtp.port}.` });
  console.warn(`Test email sent to ${config.adminEmail}`);
} catch {
  process.exit(1);
}
