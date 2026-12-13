import nodemailer from "nodemailer";
import { config } from "./config.js";

export type Mail = { to: string; subject: string; text: string; html?: string };
export type Mailer = (mail: Mail) => Promise<void>;

export function createMailer(): Mailer {
  if (!config.smtp.host) return async () => undefined;
  const transport = nodemailer.createTransport({ host: config.smtp.host, port: config.smtp.port, auth: { user: config.smtp.user, pass: config.smtp.pass } });
  return async (mail) => { await transport.sendMail({ from: config.mailFrom, ...mail }); };
}
