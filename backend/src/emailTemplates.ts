import type { AuditReport } from "./auditCore.js";

// Brand colours for HTML email. Email clients cannot read CSS variables, so the 8 tokens are repeated here once.
const C = { navy: "#01214D", blue: "#244A87", sky: "#6D8CC8", coral: "#FF6B5B", tint: "#E8EEF8", bg: "#F7F9FC", muted: "#5B6475", line: "#DCE3EE" };
const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
const FONT = "Sora, 'Segoe UI', Arial, sans-serif";

/** The real logo as a PNG: most email apps cannot show SVG. Always the live address, because an inbox cannot open a local one. */
const LOGO = "https://novabloomtech.in/brand/horizontal-color-on-dark.png";
const FOOTER = `NovaBloom · Websites that work. Brands that bloom.<br><a href="https://novabloomtech.in/" style="color:${C.blue}">novabloomtech.in</a> · <a href="mailto:admin@novabloomtech.in" style="color:${C.blue}">admin@novabloomtech.in</a>`;
const lines = (v: string) => esc(v).replace(/\n/g, "<br>");

const button = (href: string, label: string) =>
  `<a href="${esc(href)}" style="display:inline-block;background:${C.coral};color:${C.navy};font-family:${FONT};font-weight:600;font-size:15px;line-height:20px;text-decoration:none;padding:14px 28px;border-radius:999px">${esc(label)}</a>`;

/** 680px wide, table based, inline styles: the layout of the three Figma email frames. */
function shell(preheader: string, heading: string, body: string, footer = FOOTER): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(heading)}</title></head>
<body style="margin:0;padding:0;background:${C.bg}"><span style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg}"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="680" cellpadding="0" cellspacing="0" style="width:100%;max-width:680px;background:#ffffff;border:1px solid ${C.line};border-radius:20px;overflow:hidden">
<tr><td style="background:${C.navy};padding:28px 40px"><a href="https://novabloomtech.in/" style="text-decoration:none"><img src="${LOGO}" width="188" height="32" alt="NovaBloom" style="display:block;border:0;width:188px;height:32px;font-family:Georgia,'Times New Roman',serif;font-weight:700;font-size:24px;line-height:32px;color:${C.bg}"></a></td></tr>
<tr><td style="padding:40px;font-family:${FONT};color:${C.navy};font-size:16px;line-height:26px">
<h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:32px;line-height:40px;color:${C.navy}">${esc(heading)}</h1>${body}</td></tr>
<tr><td style="background:${C.tint};padding:20px 40px;font-family:${FONT};font-size:13px;line-height:20px;color:${C.muted}">${footer}</td></tr>
</table></td></tr></table></body></html>`;
}

const row = (k: string, v: string) => `<tr><td style="padding:8px 0;color:${C.muted};font-size:13px;width:120px;vertical-align:top">${esc(k)}</td><td style="padding:8px 0;font-weight:600">${esc(v) || "—"}</td></tr>`;

export function leadAlertEmail(l: { name: string; email: string; phone?: string; company?: string; service?: string; budget?: string; message?: string }, siteUrl = ""): string {
  return shell(`New lead from ${l.name}`, "New lead", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${C.line};border-bottom:1px solid ${C.line};margin:8px 0 24px">${row("Name", l.name)}${row("Email", l.email)}${row("Phone", l.phone ?? "")}${row("Company", l.company ?? "")}${row("Service", l.service ?? "")}${row("Budget", l.budget ?? "")}</table>
<p style="margin:0 0 8px;color:${C.muted};font-size:13px">Message</p><p style="margin:0 0 28px;background:${C.bg};border:1px solid ${C.line};border-radius:12px;padding:16px">${lines(l.message ?? "")}</p>${button(`${siteUrl}/admin/leads`, "Open in admin")}`,
  "You get this because lead alerts are on in Admin → Settings.");
}

export function leadReplyEmail(name: string, siteUrl = ""): string {
  return shell("We got your message", "Thanks, we’ve got it", `<p style="margin:0 0 24px">Hi ${esc(name)}, thanks for contacting NovaBloom. A real person will reply within one business day.</p>${button(`${siteUrl}/portfolio`, "See recent work")}`);
}

export function auditReportEmail(name: string, r: AuditReport, reportUrl: string): string {
  const tone = { pass: C.blue, warn: C.coral, fail: C.navy } as const;
  const mark = { pass: "Pass", warn: "Improve", fail: "Fix" } as const;
  const wins = r.quickWins.length ? r.quickWins.map((q, i) => `<li style="margin:0 0 8px">${esc(q)}</li>`).join("") : "<li>Nothing urgent. Nicely done.</li>";
  const checks = r.checks.map((c) => `<tr><td style="padding:10px 0;border-top:1px solid ${C.line};width:84px"><span style="font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:${tone[c.status]}">${mark[c.status]}</span></td><td style="padding:10px 0;border-top:1px solid ${C.line}"><strong>${esc(c.label)}</strong><br><span style="color:${C.muted};font-size:14px">${esc(c.detail)}</span></td></tr>`).join("");
  return shell(`Your audit score: ${r.score}/100`, "Your SEO & AEO audit", `<p style="margin:0 0 20px">Hi ${esc(name)}, here is the free audit for <strong>${esc(r.url)}</strong>.</p>
<p style="margin:0 0 24px;background:${C.tint};border-radius:16px;padding:24px;text-align:center"><span style="font-size:56px;line-height:60px;font-weight:700">${r.score}</span><span style="color:${C.muted}"> / 100</span></p>
<h2 style="margin:0 0 12px;font-size:20px">Top quick wins</h2><ol style="margin:0 0 28px;padding-left:20px">${wins}</ol>
<h2 style="margin:0 0 8px;font-size:20px">All checks</h2><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 28px">${checks}</table>${button(reportUrl, "View the full report")}
<p style="margin:24px 0 0;color:${C.muted};font-size:14px">Want a free 20-minute walkthrough? Just reply to this email.</p>`);
}

export function subscribeConfirmEmail(confirmUrl: string): string {
  return shell("Confirm your subscription", "One tap to confirm", `<p style="margin:0 0 24px">Confirm your email to get NovaBloom’s monthly notes on web, SEO &amp; AEO and social. No spam, and you can leave any time.</p>${button(confirmUrl, "Confirm subscription")}
<p style="margin:24px 0 0;color:${C.muted};font-size:14px">If you didn’t ask for this, ignore this email and nothing happens.</p>`);
}

/** A personal reply written in the admin panel, with the visitor's own message underneath. */
export function leadAnswerEmail(subject: string, message: string, original: string): string {
  return shell(message.slice(0, 120), subject.replace(/^re:\s*/i, "").replace(/^./, (c) => c.toUpperCase()), `<p style="margin:0">${lines(message)}</p>${original ? `
<p style="margin:32px 0 8px;color:${C.muted};font-size:13px">Your message</p><p style="margin:0;background:${C.bg};border:1px solid ${C.line};border-radius:12px;padding:16px;color:${C.muted};font-size:14px;line-height:22px">${lines(original)}</p>` : ""}`);
}

export function auditAlertEmail(a: { name: string; email: string; website_url: string }, siteUrl = ""): string {
  return shell(`New audit request from ${a.name}`, "New audit request", `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${C.line};border-bottom:1px solid ${C.line};margin:8px 0 28px">${row("Website", a.website_url)}${row("Name", a.name)}${row("Email", a.email)}</table>${button(`${siteUrl}/admin/audits`, "Open in admin")}`,
    "You get this because audit alerts are on in Admin → Settings.");
}

export function passwordResetEmail(resetUrl: string): string {
  return shell("Reset your admin password", "Reset your password", `<p style="margin:0 0 24px">Use this link to choose a new password for NovaBloom admin. It works for 1 hour.</p>${button(resetUrl, "Choose a new password")}
<p style="margin:24px 0 0;color:${C.muted};font-size:14px">If you didn’t ask for this, ignore this email and your password stays the same.</p>`);
}

export function inviteEmail(loginUrl: string, password: string): string {
  return shell("Your NovaBloom admin account", "You’re invited to NovaBloom admin", `<p style="margin:0 0 16px">Sign in with this email address and the temporary password below.</p>
<p style="margin:0 0 28px;background:${C.tint};border-radius:12px;padding:16px;font-weight:600;word-break:break-all">${esc(password)}</p>${button(loginUrl, "Sign in")}`);
}

export function testEmail(siteUrl: string): string {
  return shell("Your email sending works", "Email sending works", `<p style="margin:0">This is a test email from ${esc(siteUrl)}. Your site can send mail from admin@novabloomtech.in.</p>`);
}
