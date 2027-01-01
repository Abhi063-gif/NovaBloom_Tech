import type { Mailer } from "./mailer.js";

/** Resend HTTP API mailer for Cloudflare Workers (SMTP ports are blocked in Workers). Gracefully no-ops if RESEND_API_KEY is unset. */
export function createResendMailer(apiKey: string | undefined, mailFrom: string): Mailer {
  if (!apiKey) return async () => undefined;
  return async (mail) => {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: `NovaBloom <${mailFrom}>`,
        to: [mail.to],
        subject: mail.subject,
        text: mail.text,
        ...(mail.html ? { html: mail.html } : {}),
        ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
        ...(mail.bcc ? { bcc: [mail.bcc] } : {}),
      }),
    });
    if (!res.ok) {
      const msg = await res.text().catch(() => String(res.status));
      console.error(`Mail to ${mail.to} failed (${res.status}): ${msg.slice(0, 200)}`);
      throw new Error(`Resend HTTP ${res.status}`);
    }
  };
}
