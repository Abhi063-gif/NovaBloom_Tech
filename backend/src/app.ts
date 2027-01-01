import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import cookieParser from "cookie-parser";
import express, { type NextFunction, type Request, type Response } from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { config } from "./config.js";
import { createSafeFetcher, reportEmail, runAudit, type Fetcher } from "./audit.js";
import type { Mailer } from "./mailer.js";
import { MAIL_OFF, mailProblem, mails } from "./mails.js";
import { MAX_UPLOAD_BYTES, UPLOAD_MIME, UPLOAD_NAME, folderUploads, mimeFor, saveImage, type Uploads } from "./uploads.js";
import { withPageSlug } from "./slug.js";
import type { Row, Store, Table } from "./store.js";

type Role = "admin" | "editor" | "viewer";
type Auth = { id: number; role: Role; is_main: boolean };
type AuthedRequest = Request & { auth?: Auth };

const COOKIE = "nb_session";
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);
const str = (max: number) => z.string().trim().max(max);
const optional = (max: number) => str(max).optional().default("");

const contactSchema = z.object({
  name: str(120).min(1), email: z.string().trim().email().max(190), phone: optional(40), company: optional(120), source: optional(190),
  service: optional(80), budget: optional(80), message: str(4000).min(1), hp: z.string().optional(),
});
const auditSchema = z.object({
  website_url: z.string().trim().url().max(255).refine((u) => /^https?:\/\//i.test(u), "Use http or https"),
  email: z.string().trim().email().max(190), name: str(120).min(1), hp: z.string().optional(),
});
const subscribeSchema = z.object({ email: z.string().trim().email().max(190), hp: z.string().optional() });
const replySchema = z.object({ subject: str(190).min(1, "Add a subject"), message: str(8000).min(1, "Write your reply") });
const passwordSchema = z.string().min(10, "Use at least 10 characters").max(200);
const sha = (v: string) => crypto.createHash("sha256").update(v).digest("hex");
const loginSchema = z.object({ email: z.string().trim().email(), password: z.string().min(1).max(200) });

/** Admin resources: URL segment -> table, who may write. Editors manage content only. */
const RESOURCES: Record<string, { table: Table; write: Role[]; read: Role[]; hidden?: string[]; status?: readonly string[] }> = {
  leads: { table: "leads", read: ["admin", "editor", "viewer"], write: ["admin"], status: ["new", "contacted", "won", "lost"] },
  audits: { table: "audit_requests", read: ["admin", "editor", "viewer"], write: ["admin"], status: ["queued", "done", "failed"] },
  services: { table: "services", read: ["admin", "editor", "viewer"], write: ["admin", "editor"] },
  faqs: { table: "faqs", read: ["admin", "editor", "viewer"], write: ["admin", "editor"] },
  numbers: { table: "stats", read: ["admin", "editor", "viewer"], write: ["admin", "editor"] },
  team: { table: "team_members", read: ["admin", "editor", "viewer"], write: ["admin", "editor"] },
  jobs: { table: "jobs", read: ["admin", "editor", "viewer"], write: ["admin", "editor"] },
  lists: { table: "list_items", read: ["admin", "editor", "viewer"], write: ["admin", "editor"] },
  packages: { table: "packages", read: ["admin", "editor", "viewer"], write: ["admin", "editor"] },
  projects: { table: "portfolio", read: ["admin", "editor", "viewer"], write: ["admin", "editor"] },
  reviews: { table: "testimonials", read: ["admin", "editor", "viewer"], write: ["admin", "editor"] },
  posts: { table: "blog_posts", read: ["admin", "editor", "viewer"], write: ["admin", "editor"], status: ["published", "draft", "hidden"] },
  subscribers: { table: "newsletter_subscribers", read: ["admin"], write: ["admin"], hidden: ["token"] },
  users: { table: "users", read: ["admin"], write: ["admin"], hidden: ["password_hash", "reset_token", "reset_expires"], status: ["active", "hidden"] },
};

const USER_SECRETS = ["password_hash", "reset_token", "reset_expires"];
const clean = (row: Row, hidden: string[] = []): Row => Object.fromEntries(Object.entries(row).filter(([k]) => !hidden.includes(k)));

export type AppOptions = { fetcher?: Fetcher; uploadDir?: string; uploads?: Uploads; mailConfigured?: boolean };

const SETTING_KEYS = ["site_name", "tagline", "public_email", "phone", "whatsapp", "booking_link", "notify_leads", "notify_audits", "auto_reply", "maintenance_mode"] as const;
const FLAGS = ["notify_leads", "notify_audits", "auto_reply", "maintenance_mode"];
const PUBLIC_KEYS = ["site_name", "tagline", "public_email", "phone", "whatsapp", "booking_link", "maintenance_mode"];
const csvCell = (v: unknown) => { let t = v === null || v === undefined ? "" : String(v); if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`; return `"${t.replace(/"/g, '""')}"`; };

export function createApp(store: Store, mail: Mailer, opts: AppOptions = {}) {
  const app = express();
  app.set("trust proxy", config.trustProxy);
  app.disable("x-powered-by");
  app.use(helmet());
  app.use(express.json({ limit: "100kb" }));
  app.use(cookieParser());

  // CSRF: session cookie is SameSite=Strict and every state-changing request must carry this custom header.
  app.use((req, res, next) => {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
    if (req.get("x-requested-with") !== "novabloom") return void res.status(403).json({ error: "Missing CSRF header" });
    next();
  });

  // Audit trail: who changed what, when and from where. Never stores request bodies or passwords; a failed write never blocks the request.
  const logAction = (user_id: number | null, action: string, resource: string, status_code: number, ip = "") =>
    void store.create("admin_log", { user_id, action, resource: resource.slice(0, 190), status_code, ip: ip.slice(0, 64) }).catch(() => undefined);

  const formLimit = rateLimit({ windowMs: 60_000, limit: config.formRateLimit, standardHeaders: true, legacyHeaders: false, message: { error: "Too many requests. Try again shortly." } });
  const loginLimit = rateLimit({ windowMs: 15 * 60_000, limit: config.loginRateLimit, standardHeaders: true, legacyHeaders: false, message: { error: "Too many attempts. Try again later." } });

  const parse = <T extends z.ZodTypeAny>(schema: T, body: unknown, res: Response): z.infer<T> | null => {
    const r = schema.safeParse(body);
    if (r.success) return r.data;
    const fields: Record<string, string> = {};
    for (const i of r.error.issues) fields[String(i.path[0] ?? "form")] = i.message;
    res.status(422).json({ error: "Please check the highlighted fields.", fields });
    return null;
  };
  const mailReady = opts.mailConfigured ?? Boolean(config.resendApiKey || config.smtp.host);
  const notify = (m: Parameters<Mailer>[0]) => void mail(m).catch(() => undefined);

  /** Runs the SEO/AEO audit for a queued request, stores the report and emails it to the requester. */
  const fetcher = opts.fetcher ?? createSafeFetcher();
  const processAudit = async (id: number): Promise<Row | null> => {
    const row = await store.get("audit_requests", id);
    if (!row) return null;
    try {
      const report = await runAudit(String(row.website_url), fetcher);
      const done = await store.update("audit_requests", id, { status: "done", score: report.score, report: JSON.stringify(report), report_token: String(row.report_token || crypto.randomBytes(24).toString("hex")), finished_at: new Date() });
      notify({ to: String(row.email), ...mails.auditReport(String(row.name), report, reportEmail(String(row.name), report), `${config.siteUrl}/audit/${String(done?.report_token ?? row.report_token)}`) });
      return done;
    } catch (e) {
      return store.update("audit_requests", id, { status: "failed", report: JSON.stringify({ error: e instanceof Error ? e.message : "Audit failed" }), finished_at: new Date() });
    }
  };

  // ---- Uploaded images (public, immutable, never executed) ----
  const uploads = opts.uploads ?? folderUploads(path.resolve(opts.uploadDir ?? config.uploadDir));
  app.get("/api/uploads/:name", async (req, res) => {
    const name = String(req.params.name);
    const data = UPLOAD_NAME.test(name) ? await uploads.get(name) : null;
    if (!data) return void res.status(404).json({ error: "Not found" });
    res.set({ "Content-Type": mimeFor(name), "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff", "Cross-Origin-Resource-Policy": "same-site" });
    res.send(data);
  });

  app.get("/api/health", (_req, res) => void res.json({ ok: true }));

  // ---- Public forms ----
  app.post("/api/leads", formLimit, async (req, res) => {
    const d = parse(contactSchema, req.body, res);
    if (!d) return;
    if (d.hp) return void res.status(201).json({ ok: true });
    const { hp: _hp, ...data } = d;
    const lead = await store.create("leads", { ...data, status: "new" });
    const cfg = await store.getSettings();
    if (cfg.notify_leads !== "0") notify({ to: config.adminEmail, replyTo: d.email, ...mails.leadAlert(d, config.siteUrl) });
    if (cfg.auto_reply !== "0") notify({ to: d.email, ...mails.leadReceived(d.name, config.siteUrl) });
    res.status(201).json({ ok: true, id: lead.id });
  });

  app.post("/api/audits", formLimit, async (req, res) => {
    const d = parse(auditSchema, req.body, res);
    if (!d) return;
    if (d.hp) return void res.status(201).json({ ok: true });
    const { hp: _hp, ...data } = d;
    const audit = await store.create("audit_requests", { ...data, status: "queued", report_token: crypto.randomBytes(24).toString("hex") });
    const cfg = await store.getSettings();
    if (cfg.notify_audits !== "0") notify({ to: config.adminEmail, ...mails.auditAlert(d, config.siteUrl) });
    res.status(201).json({ ok: true, id: audit.id });
    void processAudit(audit.id as number);
  });

  app.post("/api/subscribers", formLimit, async (req, res) => {
    const d = parse(subscribeSchema, req.body, res);
    if (!d) return;
    if (d.hp) return void res.status(201).json({ ok: true });
    const email = d.email.toLowerCase();
    const existing = await store.findBy("newsletter_subscribers", "email", email);
    if (!existing) {
      const token = crypto.randomBytes(24).toString("hex");
      await store.create("newsletter_subscribers", { email, confirmed: 0, token, unsub_token: crypto.randomBytes(24).toString("hex"), status: "active" });
      const confirmUrl = `${config.siteUrl}/subscribe/confirm?token=${token}`;
      notify({ to: email, ...mails.subscribeConfirm(confirmUrl) });
    } else if (Number(existing.confirmed) === 0) {
      const token = crypto.randomBytes(24).toString("hex");
      await store.update("newsletter_subscribers", existing.id as number, { token });
      const confirmUrl = `${config.siteUrl}/subscribe/confirm?token=${token}`;
      notify({ to: email, ...mails.subscribeConfirm(confirmUrl) });
    }
    res.status(201).json({ ok: true });
  });

  app.post("/api/subscribers/confirm", formLimit, async (req, res) => {
    const token = typeof req.body?.token === "string" ? req.body.token : "";
    const sub = token ? await store.findBy("newsletter_subscribers", "token", token) : null;
    if (!sub) return void res.status(404).json({ error: "Invalid or expired link." });
    await store.update("newsletter_subscribers", sub.id as number, { confirmed: 1, token: "" });
    res.json({ ok: true });
  });

  // One-click unsubscribe: the link in every newsletter carries this private token.
  app.post("/api/subscribers/unsubscribe", formLimit, async (req, res) => {
    const token = typeof req.body?.token === "string" ? req.body.token : "";
    const sub = token.length >= 16 ? await store.findBy("newsletter_subscribers", "unsub_token", token) : null;
    if (!sub) return void res.status(404).json({ error: "This unsubscribe link is not valid." });
    await store.remove("newsletter_subscribers", sub.id as number);
    res.json({ ok: true });
  });

  // The visitor's own audit report, reachable only with the private token from their email.
  app.get("/api/public/audit/:token", async (req, res) => {
    const token = String(req.params.token);
    const row = token.length >= 16 ? await store.findBy("audit_requests", "report_token", token) : null;
    if (!row || row.status !== "done" || !row.report) return void res.status(404).json({ error: "Report not found." });
    res.set("X-Robots-Tag", "noindex, nofollow");
    res.json({ url: row.website_url, name: row.name, score: row.score, created_at: row.created_at, report: JSON.parse(String(row.report)) });
  });

  // ---- Public content ----
  app.get("/api/public/content", async (_req, res) => {
    const [services, packages, projects, posts, testimonials, faqs, stats, team, jobs, lists] = await Promise.all(
      (["services", "packages", "portfolio", "blog_posts", "testimonials", "faqs", "stats", "team_members", "jobs", "list_items"] as const).map((t) => store.list(t)),
    );
    const settings = await store.getSettings();
    const shown = (rows: Row[]) => rows.filter((r) => Number(r.visible) === 1).sort((x, y) => Number(x.display_order) - Number(y.display_order));
    res.set("Cache-Control", "public, max-age=0, must-revalidate");
    res.json({
      services: shown(services), packages: shown(packages), faqs: shown(faqs), stats: shown(stats), team: shown(team), jobs: shown(jobs), lists: shown(lists),
      projects: projects.filter((r) => Number(r.published) === 1),
      posts: posts.filter((p) => p.status === "published").map((p) => clean(p)),
      testimonials: testimonials.filter((t) => Number(t.visible) === 1),
      settings: Object.fromEntries(Object.entries(settings).filter(([k]) => PUBLIC_KEYS.includes(k))),
    });
  });
  app.post("/api/public/track", rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: true, legacyHeaders: false }), async (req, res) => {
    const p = typeof req.body?.path === "string" ? req.body.path : "";
    if (p.startsWith("/") && p.length <= 190 && !p.startsWith("/admin") && !p.startsWith("/api")) await store.trackView(p.split("?")[0] as string);
    res.status(204).end();
  });
  app.get("/api/public/posts", async (_req, res) => {
    const posts = (await store.list("blog_posts")).filter((p) => p.status === "published");
    res.json(posts.map((p) => clean(p)));
  });
  app.get("/api/public/testimonials", async (_req, res) => {
    res.json((await store.list("testimonials")).filter((t) => Number(t.visible) === 1));
  });

  // ---- Auth ----
  const sign = (auth: Auth) => jwt.sign(auth, config.jwtSecret, { expiresIn: "8h" });
  const requireAuth = async (req: AuthedRequest, res: Response, next: NextFunction) => {
    try {
      const payload = jwt.verify(req.cookies?.[COOKIE] ?? "", config.jwtSecret) as Auth;
      const user = await store.get("users", payload.id);
      if (!user || user.status !== "active") throw new Error("inactive");
      req.auth = { id: payload.id, role: user.role as Role, is_main: Boolean(Number(user.is_main)) };
      next();
    } catch {
      res.status(401).json({ error: "Not signed in" });
    }
  };

  app.post("/api/auth/login", loginLimit, async (req, res) => {
    const d = parse(loginSchema, req.body, res);
    if (!d) return;
    const user = await store.findBy("users", "email", d.email.toLowerCase());
    const ok = await bcrypt.compare(d.password, (user?.password_hash as string | undefined) ?? DUMMY_HASH);
    if (!user || !ok || user.status !== "active") {
      logAction(null, "LOGIN_FAILED", d.email.toLowerCase(), 401, req.ip);
      return void res.status(401).json({ error: "Email or password is incorrect." });
    }
    logAction(user.id as number, "LOGIN", "auth", 200, req.ip);
    res.cookie(COOKIE, sign({ id: user.id as number, role: user.role as Role, is_main: Boolean(Number(user.is_main)) }), { httpOnly: true, sameSite: "strict", secure: config.production, maxAge: 8 * 3600_000 });
    res.json({ ok: true, user: clean(user, USER_SECRETS) });
  });
  app.post("/api/auth/forgot", loginLimit, async (req, res) => {
    const d = parse(z.object({ email: z.string().trim().email() }), req.body, res);
    if (!d) return;
    const user = await store.findBy("users", "email", d.email.toLowerCase());
    if (user && user.status === "active") {
      const token = crypto.randomBytes(32).toString("hex");
      await store.update("users", user.id as number, { reset_token: sha(token), reset_expires: Date.now() + 3600_000 });
      notify({ to: String(user.email), ...mails.passwordReset(`${config.siteUrl}/admin/reset?token=${token}`) });
    }
    res.json({ ok: true });
  });
  app.post("/api/auth/reset", loginLimit, async (req, res) => {
    const d = parse(z.object({ token: z.string().min(20).max(100), password: passwordSchema }), req.body, res);
    if (!d) return;
    const user = await store.findBy("users", "reset_token", sha(d.token));
    if (!user || Number(user.reset_expires) < Date.now()) return void res.status(400).json({ error: "This reset link is invalid or has expired." });
    await store.update("users", user.id as number, { password_hash: await bcrypt.hash(d.password, 10), reset_token: "", reset_expires: 0 });
    res.json({ ok: true });
  });
  app.post("/api/auth/logout", (_req, res) => { res.clearCookie(COOKIE); res.json({ ok: true }); });
  app.get("/api/auth/me", requireAuth, async (req: AuthedRequest, res) => {
    const user = await store.get("users", (req.auth as Auth).id);
    res.json({ user: clean(user as Row, USER_SECRETS) });
  });

  app.post("/api/auth/password", requireAuth, loginLimit, async (req: AuthedRequest, res) => {
    const d = parse(z.object({ current: z.string().min(1).max(200), next: passwordSchema }), req.body, res);
    if (!d) return;
    const user = await store.get("users", (req.auth as Auth).id);
    if (!user || !(await bcrypt.compare(d.current, String(user.password_hash)))) return void res.status(400).json({ error: "Current password is incorrect.", fields: { current: "Current password is incorrect." } });
    await store.update("users", user.id as number, { password_hash: await bcrypt.hash(d.next, 10) });
    res.json({ ok: true });
  });

  // ---- Admin ----
  const admin = express.Router();
  admin.use(requireAuth);
  admin.use((req: AuthedRequest, res, next) => {
    if (req.method !== "GET") res.on("finish", () => logAction(req.auth?.id ?? null, req.method, req.originalUrl.split("?")[0] ?? "", res.statusCode, req.ip));
    next();
  });
  admin.get("/log", async (req: AuthedRequest, res) => {
    if (req.auth?.role !== "admin") return void res.status(403).json({ error: "Forbidden" });
    res.json((await store.list("admin_log")).sort((a, b) => Number(b.id) - Number(a.id)).slice(0, 500));
  });

  admin.post("/uploads", express.raw({ type: UPLOAD_MIME, limit: MAX_UPLOAD_BYTES }), async (req: AuthedRequest, res) => {
    if (req.auth?.role === "viewer") return void res.status(403).json({ error: "Forbidden" });
    if (!Buffer.isBuffer(req.body)) return void res.status(415).json({ error: "Upload a PNG, JPG, WebP, AVIF or GIF image." });
    const saved = await saveImage(uploads, req.body);
    if (!saved) return void res.status(422).json({ error: "That file is not a valid image under 5 MB." });
    res.status(201).json(saved);
  });
  admin.get("/uploads", async (_req, res) => {
    res.json((await uploads.list()).map((f) => ({ ...f, url: `/api/uploads/${f.name}` })).sort((x, y) => y.uploaded_at.localeCompare(x.uploaded_at)));
  });
  admin.delete("/uploads/:name", async (req: AuthedRequest, res) => {
    if (req.auth?.role === "viewer") return void res.status(403).json({ error: "Forbidden" });
    if (!(await uploads.remove(String(req.params.name)))) return void res.status(404).json({ error: "Not found" });
    res.json({ ok: true });
  });
  admin.get("/stats", async (_req, res) => {
    const [leads, audits, subs, posts] = await Promise.all([store.list("leads"), store.list("audit_requests"), store.list("newsletter_subscribers"), store.list("blog_posts")]);
    const byStatus: Record<string, number> = {};
    for (const l of leads) byStatus[String(l.status)] = (byStatus[String(l.status)] ?? 0) + 1;
    res.json({ leads: leads.length, leadsByStatus: byStatus, audits: audits.length, subscribers: subs.length, posts: posts.length, mailConfigured: mailReady });
  });

  admin.post("/mail/test", async (req: AuthedRequest, res) => {
    if (req.auth?.role !== "admin") return void res.status(403).json({ error: "Forbidden" });
    if (!mailReady) return void res.status(400).json({ error: MAIL_OFF });
    const me = await store.get("users", req.auth.id);
    const to = String(me?.email || config.adminEmail);
    try {
      await mail({ to, ...mails.test(config.siteUrl) });
      res.json({ ok: true, to });
    } catch (e) {
      res.status(502).json({ error: mailProblem(e) });
    }
  });

  const day = (v: unknown) => { const t = new Date(v as string).getTime(); return Number.isNaN(t) ? "" : new Date(t).toISOString().slice(0, 10); };
  admin.get("/analytics", async (req, res) => {
    const days = Math.min(90, Math.max(7, Number(req.query.days) || 28));
    const [views, leads, audits, subs] = await Promise.all([store.viewStats(days), store.list("leads"), store.list("audit_requests"), store.list("newsletter_subscribers")]);
    const labels = Array.from({ length: days }, (_, i) => new Date(Date.now() - (days - 1 - i) * 86_400_000).toISOString().slice(0, 10));
    const viewsBy: Record<string, number> = {}; const pages: Record<string, number> = {};
    for (const v of views) { viewsBy[v.day] = (viewsBy[v.day] ?? 0) + v.views; pages[v.path] = (pages[v.path] ?? 0) + v.views; }
    const leadsBy: Record<string, number> = {}; const sources: Record<string, number> = {};
    for (const l of leads) { const d = day(l.created_at); if (d >= (labels[0] as string)) { leadsBy[d] = (leadsBy[d] ?? 0) + 1; const src = String(l.source || "Direct"); sources[src] = (sources[src] ?? 0) + 1; } }
    const total = Object.values(viewsBy).reduce((a, b) => a + b, 0);
    const leadCount = Object.values(leadsBy).reduce((a, b) => a + b, 0);
    res.json({
      days, totals: { views: total, leads: leadCount, audits: audits.filter((a) => day(a.created_at) >= (labels[0] as string)).length, subscribers: subs.filter((x) => day(x.created_at) >= (labels[0] as string)).length, conversion: total ? Math.round((leadCount / total) * 1000) / 10 : 0 },
      series: labels.map((d) => ({ day: d, views: viewsBy[d] ?? 0, leads: leadsBy[d] ?? 0 })),
      topPages: Object.entries(pages).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([path, n]) => ({ path, views: n })),
      sources: Object.entries(sources).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([source, n]) => ({ source, leads: n })),
    });
  });

  admin.get("/settings", async (_req, res) => void res.json(await store.getSettings()));
  admin.put("/settings", async (req: AuthedRequest, res) => {
    if (req.auth?.role !== "admin") return void res.status(403).json({ error: "Forbidden" });
    const schema = z.record(z.string(), z.string().max(500)).refine((o) => Object.keys(o).every((k) => (SETTING_KEYS as readonly string[]).includes(k)), "Unknown setting");
    const d = parse(schema, req.body, res);
    if (!d) return;
    for (const k of FLAGS) if (d[k] !== undefined) d[k] = d[k] === "1" ? "1" : "0";
    await store.setSettings(d);
    res.json({ ok: true });
  });

  admin.use("/:resource", (req: AuthedRequest, res, next) => {
    const def = RESOURCES[req.params.resource as string];
    if (!def) return void res.status(404).json({ error: "Unknown resource" });
    const role = (req.auth as Auth).role;
    const writing = req.method !== "GET";
    if (!(writing ? def.write : def.read).includes(role)) return void res.status(403).json({ error: "Forbidden" });
    res.locals.def = def;
    next();
  });

  const body = (req: Request): Row => (typeof req.body === "object" && req.body ? (req.body as Row) : {});

  admin.get("/:resource/export.csv", async (_req, res) => {
    const def = res.locals.def as (typeof RESOURCES)[string];
    const rows = (await store.list(def.table)).map((r) => clean(r, [...(def.hidden ?? []), "report", "reset_token", "reset_expires"]));
    const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))];
    res.set({ "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="novabloom-${String(_req.params.resource)}.csv"` });
    res.send("\ufeff" + [cols.map(csvCell).join(","), ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(","))].join("\r\n"));
  });
  admin.post("/audits/:id/run", async (req, res) => {
    const id = Number(req.params.id);
    if (!(await store.get("audit_requests", id))) return void res.status(404).json({ error: "Not found" });
    await store.update("audit_requests", id, { status: "queued" });
    const row = await processAudit(id);
    res.json(row);
  });
  /** Answers an enquiry from the panel. Sent from admin@novabloomtech.in, with a copy to that mailbox so the conversation is on record. */
  admin.post("/leads/:id/reply", async (req, res) => {
    const d = parse(replySchema, req.body, res);
    if (!d) return;
    const lead = await store.get("leads", Number(req.params.id));
    if (!lead) return void res.status(404).json({ error: "Not found" });
    if (!mailReady) return void res.status(400).json({ error: MAIL_OFF });
    try {
      await mail({ to: String(lead.email), bcc: config.adminEmail, replyTo: config.adminEmail, ...mails.leadAnswer(d.subject, d.message, String(lead.message ?? "")) });
    } catch (e) {
      return void res.status(502).json({ error: mailProblem(e) });
    }
    res.json(lead.status === "new" ? await store.update("leads", lead.id as number, { status: "contacted" }) : lead);
  });
  admin.get("/:resource", async (_req, res) => {
    const def = res.locals.def as (typeof RESOURCES)[string];
    res.json((await store.list(def.table)).map((r) => clean(r, def.hidden)));
  });
  admin.post("/:resource", async (req: AuthedRequest, res) => {
    const def = res.locals.def as (typeof RESOURCES)[string];
    const data = body(req);
    if (def.table === "users") {
      if (!req.auth?.is_main) return void res.status(403).json({ error: "Only the main admin can manage users." });
      if (data.password === "") delete data.password;
      const full = z.object({ full_name: str(120).min(1), email: z.string().trim().email().max(190), role: z.enum(["admin", "editor", "viewer"]), password: passwordSchema.optional() });
      const d = parse(full, data, res);
      if (!d) return;
      const email = d.email.toLowerCase();
      if (await store.findBy("users", "email", email)) return void res.status(409).json({ error: "A user with this email already exists." });
      const rawPassword = d.password ?? crypto.randomBytes(9).toString("base64url");
      const row = await store.create("users", { full_name: d.full_name, email, role: d.role, password_hash: await bcrypt.hash(rawPassword, 10), status: "active", is_main: 0 });
      if (!d.password) notify({ to: email, ...mails.invite(`${config.siteUrl}/admin/login`, rawPassword) });
      return void res.status(201).json(clean(row, def.hidden));
    }
    if (def.status && data.status !== undefined && !def.status.includes(String(data.status))) return void res.status(422).json({ error: "Invalid status", fields: { status: "Invalid status" } });
    res.status(201).json(clean(await store.create(def.table, await withPageSlug(store, def.table, data)), def.hidden));
  });
  admin.patch("/:resource/:id", async (req: AuthedRequest, res) => {
    const def = res.locals.def as (typeof RESOURCES)[string];
    const data = body(req);
    const id = Number(req.params.id);
    if (def.table === "users") {
      if (!req.auth?.is_main) return void res.status(403).json({ error: "Only the main admin can manage users." });
      const target = await store.get("users", id);
      if (!target) return void res.status(404).json({ error: "Not found" });
      if (data.password === "") delete data.password;
      const patchSchema = z.object({ full_name: str(120).min(1).optional(), email: z.string().trim().email().max(190).optional(), role: z.enum(["admin", "editor", "viewer"]).optional(), status: z.enum(["active", "hidden"]).optional(), password: passwordSchema.optional() });
      const d = parse(patchSchema, data, res);
      if (!d) return;
      if (Number(target.is_main) === 1) {
        if (d.role && d.role !== "admin") return void res.status(409).json({ error: "Cannot change the main admin's role." });
        if (d.status && d.status !== "active") return void res.status(409).json({ error: "Cannot deactivate the main admin account." });
      }
      const patch: Row = {};
      if (d.full_name !== undefined) patch.full_name = d.full_name;
      if (d.email !== undefined) {
        const nextEmail = d.email.toLowerCase();
        const existing = await store.findBy("users", "email", nextEmail);
        if (existing && Number(existing.id) !== id) return void res.status(409).json({ error: "A user with this email already exists." });
        patch.email = nextEmail;
      }
      if (d.role !== undefined) patch.role = d.role;
      if (d.status !== undefined) patch.status = d.status;
      if (d.password !== undefined) patch.password_hash = await bcrypt.hash(d.password, 10);
      const row = await store.update("users", id, patch);
      if (!row) return void res.status(404).json({ error: "Not found" });
      return void res.json(clean(row, def.hidden));
    }
    delete data.password_hash;
    delete data.token;
    delete data.reset_token;
    delete data.reset_expires;
    delete data.is_main;
    if (def.status && data.status !== undefined && !def.status.includes(String(data.status))) return void res.status(422).json({ error: "Invalid status", fields: { status: "Invalid status" } });
    const row = await store.update(def.table, id, await withPageSlug(store, def.table, data, id));
    if (!row) return void res.status(404).json({ error: "Not found" });
    res.json(clean(row, def.hidden));
  });
  admin.delete("/:resource/:id", async (req: AuthedRequest, res) => {
    const def = res.locals.def as (typeof RESOURCES)[string];
    const id = Number(req.params.id);
    if (def.table === "users") {
      if (!req.auth?.is_main) return void res.status(403).json({ error: "Only the main admin can manage users." });
      if (id === req.auth?.id) return void res.status(409).json({ error: "You cannot delete your own account." });
      const target = await store.get("users", id);
      if (!target) return void res.status(404).json({ error: "Not found" });
      if (Number(target.is_main) === 1) return void res.status(409).json({ error: "Cannot delete the main admin account." });
    }
    if (!(await store.remove(def.table, id))) return void res.status(404).json({ error: "Not found" });
    res.json({ ok: true });
  });
  app.use("/api/admin", admin);

  app.use((_req, res) => void res.status(404).json({ error: "Not found" }));
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof SyntaxError) return void res.status(400).json({ error: "Invalid JSON" });
    const status = (err as { status?: number }).status;
    if (status === 413) return void res.status(413).json({ error: "Request is too large." });
    if (status && status >= 400 && status < 500) return void res.status(status).json({ error: "Bad request" });
    res.status(500).json({ error: "Something went wrong" });
  });
  return app;
}
