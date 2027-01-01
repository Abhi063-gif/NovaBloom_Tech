import type { AuditReport } from "./auditCore.js";
import { auditAlertEmail, auditReportEmail, inviteEmail, leadAlertEmail, leadAnswerEmail, leadReplyEmail, passwordResetEmail, subscribeConfirmEmail, testEmail } from "./emailTemplates.js";

type Content = { subject: string; text: string; html: string };
type Lead = { name: string; email: string; phone?: string; company?: string; service?: string; budget?: string; message?: string };

/** Every email the site sends: one subject, one plain-text version and one branded HTML version each. Shared by the Node server and the Cloudflare Worker. */
export const mails = {
  leadAlert: (l: Lead, siteUrl: string): Content => ({
    subject: `New lead: ${l.name}`,
    text: `${l.name} <${l.email}>\n${[l.phone, l.company].filter(Boolean).join(" · ")}\n${l.service ?? ""} · ${l.budget ?? ""}\n\n${l.message ?? ""}\n\nReply from the admin panel: ${siteUrl}/admin/leads`,
    html: leadAlertEmail(l, siteUrl),
  }),
  leadReceived: (name: string, siteUrl: string): Content => ({
    subject: "We got your message",
    text: `Hi ${name}, thanks for contacting NovaBloom. We reply within one business day.`,
    html: leadReplyEmail(name, siteUrl),
  }),
  leadAnswer: (subject: string, message: string, original: string): Content => ({
    subject,
    text: `${message}\n\nNovaBloom\nadmin@novabloomtech.in\nhttps://novabloomtech.in${original ? `\n\nYour message:\n${original.replace(/^/gm, "> ")}` : ""}`,
    html: leadAnswerEmail(subject, message, original),
  }),
  auditAlert: (a: { name: string; email: string; website_url: string }, siteUrl: string): Content => ({
    subject: `New audit request: ${a.website_url}`,
    text: `${a.name} <${a.email}> asked for an audit of ${a.website_url}\n\nSee it in the admin panel: ${siteUrl}/admin/audits`,
    html: auditAlertEmail(a, siteUrl),
  }),
  auditReport: (name: string, r: AuditReport, text: string, reportUrl: string): Content => ({
    subject: `Your SEO & AEO audit: ${r.score}/100`, text, html: auditReportEmail(name, r, reportUrl),
  }),
  subscribeConfirm: (confirmUrl: string): Content => ({
    subject: "Confirm your NovaBloom subscription", text: `Confirm here: ${confirmUrl}`, html: subscribeConfirmEmail(confirmUrl),
  }),
  passwordReset: (resetUrl: string): Content => ({
    subject: "Reset your NovaBloom admin password",
    text: `Reset your password (valid for 1 hour): ${resetUrl}\n\nIf you did not ask for this, ignore this email.`,
    html: passwordResetEmail(resetUrl),
  }),
  invite: (loginUrl: string, password: string): Content => ({
    subject: "You are invited to NovaBloom admin",
    text: `Sign in at ${loginUrl} with temporary password: ${password}`,
    html: inviteEmail(loginUrl, password),
  }),
  test: (siteUrl: string): Content => ({
    subject: "NovaBloom test email",
    text: `This is a test email from ${siteUrl} confirming your mail configuration works.`,
    html: testEmail(siteUrl),
  }),
};

export const MAIL_OFF = "Email sending is not connected yet. Add the admin@novabloomtech.in mailbox password as SMTP_PASS in the Cloudflare Worker settings, then try again.";

/** Turns a mail server failure into something the admin can act on. */
export function mailProblem(e: unknown): string {
  const m = e instanceof Error ? e.message : "";
  if (/\b53[45]\b|AUTH|Invalid login/i.test(m)) return "The mail server did not accept the admin@novabloomtech.in password. Update SMTP_PASS in the Cloudflare Worker settings, then try again.";
  if (/RCPT|\b55[0-4]\b/.test(m)) return "The mail server refused this address. Check that the email address is correct.";
  return "The email could not be sent. Nothing was delivered, so please try again in a minute.";
}
