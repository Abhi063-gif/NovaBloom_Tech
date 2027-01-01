import nodemailer from "nodemailer";
import { config } from "./config.js";
import { createResendMailer } from "./resendMailer.js";

export type Mail = { to: string; subject: string; text: string; html?: string; replyTo?: string; bcc?: string };
export type Mailer = (mail: Mail) => Promise<void>;

/** The admin@novabloomtech.in mailbox over SMTP when it is set up, otherwise the Resend HTTP API. With neither it no-ops so forms still work in development. */
export function createMailer(): Mailer {
  if (!config.smtp.host) return config.resendApiKey ? createResendMailer(config.resendApiKey, config.mailFrom) : async () => undefined;
  const transport = nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.port === 465, // 465 = SSL from the start; 587 upgrades with STARTTLS
    requireTLS: config.smtp.port === 587,
    auth: { user: config.smtp.user, pass: config.smtp.pass },
  });
  return async (mail) => {
    try {
      await transport.sendMail({ from: `NovaBloom <${config.mailFrom}>`, ...mail });
    } catch (e) {
      // Log the failure (never the message body or credentials) so a broken mailbox is noticed.
      console.error(`Mail to ${mail.to} failed: ${e instanceof Error ? e.message : "unknown error"}`);
      throw e;
    }
  };
}
