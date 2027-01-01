import { z } from "zod";
import { createWorkerSafeFetcher, reportEmail, runAudit, type Fetcher } from "./auditCore.js";
import type { BinaryUploads } from "./d1Store.js";
import type { Mailer } from "./mailer.js";
import { MAIL_OFF, mailProblem, mails } from "./mails.js";
import { withPageSlug } from "./slug.js";
import type { Row, Store, Table } from "./store.js";
import { hashPassword, randomBase64Url, randomHex, sha256Hex, signJwt, verifyJwt, verifyPassword } from "./workerCrypto.js";
import { WORKER_MAX_UPLOAD_BYTES, WORKER_UPLOAD_MIME, WORKER_UPLOAD_NAME, saveWorkerImage, workerMimeFor } from "./workerUploads.js";

type Role = "admin" | "editor" | "viewer";
type Auth = { id: number; role: Role; is_main: boolean };
export interface WorkerContextLike {
  waitUntil(promise: Promise<unknown>): void;
}

const COOKIE = "nb_session";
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
const loginSchema = z.object({ email: z.string().trim().email(), password: z.string().min(1).max(200) });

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
const SETTING_KEYS = ["site_name", "tagline", "public_email", "phone", "whatsapp", "booking_link", "notify_leads", "notify_audits", "auto_reply", "maintenance_mode"] as const;
const FLAGS = ["notify_leads", "notify_audits", "auto_reply", "maintenance_mode"];
const PUBLIC_KEYS = ["site_name", "tagline", "public_email", "phone", "whatsapp", "booking_link", "maintenance_mode"];

const clean = (row: Row, hidden: string[] = []): Row => Object.fromEntries(Object.entries(row).filter(([k]) => !hidden.includes(k)));
const csvCell = (v: unknown) => {
  let t = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`;
  return `"${t.replace(/"/g, '""')}"`;
};

const DUMMY_PBKDF2 = "pbkdf2$100000$000102030405060708090a0b0c0d0e0f$2a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f70819";

const API_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "SAMEORIGIN",
};

function json(data: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...API_HEADERS, ...extraHeaders },
  });
}

function getCookie(req: Request, name: string): string {
  const header = req.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const eq = part.indexOf("=");
    if (eq > 0 && part.slice(0, eq).trim() === name) {
      return decodeURIComponent(part.slice(eq + 1).trim());
    }
  }
  return "";
}

function sessionCookieHeader(value: string, maxAge: number, secure: boolean): string {
  const parts = [`${COOKIE}=${encodeURIComponent(value)}`, "Path=/", "HttpOnly", "SameSite=Strict", `Max-Age=${maxAge}`];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export type WorkerAppConfig = {
  jwtSecret: string;
  siteUrl: string;
  adminEmail: string;
  mailConfigured: boolean;
  production: boolean;
  formRateLimit: number;
  loginRateLimit: number;
  seedAdminEmail?: string;
  seedAdminPassword?: string;
  fetcher?: Fetcher;
  rateLimit?: (key: string, limit: number, windowMs: number) => Promise<boolean>;
};

export function createWorkerApiApp(
  store: Store,
  uploads: BinaryUploads,
  mail: Mailer,
  cfg: WorkerAppConfig,
) {
  const fetcher = cfg.fetcher ?? createWorkerSafeFetcher();

  const schedule = (ctx: WorkerContextLike | undefined, p: Promise<unknown>) => {
    const safe = p.catch(() => undefined);
    try {
      ctx?.waitUntil(safe);
    } catch {
      // Outside Worker runtime, let promise settle in background.
    }
  };

  const clientIp = (req: Request) =>
    req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";

  const logAction = (ctx: WorkerContextLike | undefined, req: Request, user_id: number | null, action: string, resource: string, status_code: number) =>
    schedule(ctx, store.create("admin_log", { user_id, action, resource: resource.slice(0, 190), status_code, ip: clientIp(req).slice(0, 64) }));

  const checkLimit = async (req: Request, bucket: string, limit: number, windowMs: number, message: string): Promise<Response | null> => {
    if (!cfg.rateLimit) return null;
    const ok = await cfg.rateLimit(`${bucket}:${clientIp(req) || "anon"}`, limit, windowMs);
    return ok ? null : json({ error: message }, 429);
  };

  const readJson = async (req: Request): Promise<{ ok: true; data: unknown } | { ok: false; res: Response }> => {
    const len = Number(req.headers.get("content-length") ?? 0);
    if (len > 100 * 1024) return { ok: false, res: json({ error: "Request is too large." }, 413) };
    const text = await req.text();
    if (new TextEncoder().encode(text).byteLength > 100 * 1024) return { ok: false, res: json({ error: "Request is too large." }, 413) };
    try {
      return { ok: true, data: text ? JSON.parse(text) : {} };
    } catch {
      return { ok: false, res: json({ error: "Invalid JSON" }, 400) };
    }
  };

  const parse = <T extends z.ZodTypeAny>(schema: T, body: unknown): { ok: true; data: z.infer<T> } | { ok: false; res: Response } => {
    const r = schema.safeParse(body);
    if (r.success) return { ok: true, data: r.data };
    const fields: Record<string, string> = {};
    for (const i of r.error.issues) fields[String(i.path[0] ?? "form")] = i.message;
    return { ok: false, res: json({ error: "Please check the highlighted fields.", fields }, 422) };
  };

  const processAudit = async (id: number): Promise<Row | null> => {
    const row = await store.get("audit_requests", id);
    if (!row) return null;
    try {
      const report = await runAudit(String(row.website_url), fetcher);
      const token = String(row.report_token || randomHex(24));
      const done = await store.update("audit_requests", id, {
        status: "done", score: report.score, report: JSON.stringify(report), report_token: token, finished_at: new Date().toISOString(),
      });
      await mail({
        to: String(row.email),
        ...mails.auditReport(String(row.name), report, reportEmail(String(row.name), report), `${cfg.siteUrl}/audit/${String(done?.report_token ?? token)}`),
      }).catch(() => undefined);
      return done;
    } catch (e) {
      return store.update("audit_requests", id, {
        status: "failed",
        report: JSON.stringify({ error: e instanceof Error ? e.message : "Audit failed" }),
        finished_at: new Date().toISOString(),
      });
    }
  };

  const requireAuth = async (req: Request): Promise<{ ok: true; auth: Auth } | { ok: false; res: Response }> => {
    const token = getCookie(req, COOKIE);
    const payload = await verifyJwt<{ id?: number; role?: Role }>(token, cfg.jwtSecret);
    if (!payload || typeof payload.id !== "number") return { ok: false, res: json({ error: "Not signed in" }, 401) };
    const user = await store.get("users", payload.id);
    if (!user || user.status !== "active") return { ok: false, res: json({ error: "Not signed in" }, 401) };
    return { ok: true, auth: { id: payload.id, role: user.role as Role, is_main: Boolean(Number(user.is_main)) } };
  };

  const day = (v: unknown) => {
    const t = new Date(v as string).getTime();
    return Number.isNaN(t) ? "" : new Date(t).toISOString().slice(0, 10);
  };

  async function route(req: Request, ctx?: WorkerContextLike): Promise<Response> {
    const url = new URL(req.url);
    const pathname = url.pathname;
    const method = req.method.toUpperCase();

    if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
      if (req.headers.get("x-requested-with") !== "novabloom") {
        return json({ error: "Missing CSRF header" }, 403);
      }
    }

    if (method === "GET" && pathname === "/api/health") return json({ ok: true });

    // ---- Uploaded images ----
    if (method === "GET" && pathname.startsWith("/api/uploads/")) {
      const name = decodeURIComponent(pathname.slice("/api/uploads/".length));
      const data = WORKER_UPLOAD_NAME.test(name) ? await uploads.get(name) : null;
      if (!data) return json({ error: "Not found" }, 404);
      return new Response(data.slice().buffer, {
        status: 200,
        headers: {
          "Content-Type": workerMimeFor(name),
          "Cache-Control": "public, max-age=31536000, immutable",
          "X-Content-Type-Options": "nosniff",
          "Cross-Origin-Resource-Policy": "same-site",
        },
      });
    }

    // ---- Public forms ----
    if (method === "POST" && pathname === "/api/leads") {
      const limited = await checkLimit(req, "form", cfg.formRateLimit, 60_000, "Too many requests. Try again shortly.");
      if (limited) return limited;
      const j = await readJson(req);
      if (!j.ok) return j.res;
      const p = parse(contactSchema, j.data);
      if (!p.ok) return p.res;
      const d = p.data;
      if (d.hp) return json({ ok: true }, 201);
      const { hp: _hp, ...data } = d;
      const lead = await store.create("leads", { ...data, status: "new" });
      const settings = await store.getSettings();
      if (settings.notify_leads !== "0") {
        schedule(ctx, mail({ to: cfg.adminEmail, replyTo: d.email, ...mails.leadAlert(d, cfg.siteUrl) }));
      }
      if (settings.auto_reply !== "0") {
        schedule(ctx, mail({ to: d.email, ...mails.leadReceived(d.name, cfg.siteUrl) }));
      }
      return json({ ok: true, id: lead.id }, 201);
    }

    if (method === "POST" && pathname === "/api/audits") {
      const limited = await checkLimit(req, "form", cfg.formRateLimit, 60_000, "Too many requests. Try again shortly.");
      if (limited) return limited;
      const j = await readJson(req);
      if (!j.ok) return j.res;
      const p = parse(auditSchema, j.data);
      if (!p.ok) return p.res;
      const d = p.data;
      if (d.hp) return json({ ok: true }, 201);
      const { hp: _hp, ...data } = d;
      const audit = await store.create("audit_requests", { ...data, status: "queued", report_token: randomHex(24) });
      const settings = await store.getSettings();
      if (settings.notify_audits !== "0") {
        schedule(ctx, mail({ to: cfg.adminEmail, ...mails.auditAlert(d, cfg.siteUrl) }));
      }
      schedule(ctx, processAudit(audit.id as number));
      return json({ ok: true, id: audit.id }, 201);
    }

    if (method === "POST" && pathname === "/api/subscribers") {
      const limited = await checkLimit(req, "form", cfg.formRateLimit, 60_000, "Too many requests. Try again shortly.");
      if (limited) return limited;
      const j = await readJson(req);
      if (!j.ok) return j.res;
      const p = parse(subscribeSchema, j.data);
      if (!p.ok) return p.res;
      const d = p.data;
      if (d.hp) return json({ ok: true }, 201);
      const email = d.email.toLowerCase();
      const existing = await store.findBy("newsletter_subscribers", "email", email);
      if (!existing) {
        const token = randomHex(24);
        await store.create("newsletter_subscribers", { email, confirmed: 0, token, unsub_token: randomHex(24), status: "active" });
        const confirmUrl = `${cfg.siteUrl}/subscribe/confirm?token=${token}`;
        schedule(ctx, mail({ to: email, ...mails.subscribeConfirm(confirmUrl) }));
      } else if (Number(existing.confirmed) === 0) {
        const token = randomHex(24);
        await store.update("newsletter_subscribers", existing.id as number, { token });
        const confirmUrl = `${cfg.siteUrl}/subscribe/confirm?token=${token}`;
        schedule(ctx, mail({ to: email, ...mails.subscribeConfirm(confirmUrl) }));
      }
      return json({ ok: true }, 201);
    }

    if (method === "POST" && pathname === "/api/subscribers/confirm") {
      const limited = await checkLimit(req, "form", cfg.formRateLimit, 60_000, "Too many requests. Try again shortly.");
      if (limited) return limited;
      const j = await readJson(req);
      if (!j.ok) return j.res;
      const body = j.data as { token?: unknown } | null;
      const token = typeof body?.token === "string" ? body.token : "";
      const sub = token ? await store.findBy("newsletter_subscribers", "token", token) : null;
      if (!sub) return json({ error: "Invalid or expired link." }, 404);
      await store.update("newsletter_subscribers", sub.id as number, { confirmed: 1, token: "" });
      return json({ ok: true });
    }

    if (method === "POST" && pathname === "/api/subscribers/unsubscribe") {
      const limited = await checkLimit(req, "form", cfg.formRateLimit, 60_000, "Too many requests. Try again shortly.");
      if (limited) return limited;
      const j = await readJson(req);
      if (!j.ok) return j.res;
      const body = j.data as { token?: unknown } | null;
      const token = typeof body?.token === "string" ? body.token : "";
      const sub = token.length >= 16 ? await store.findBy("newsletter_subscribers", "unsub_token", token) : null;
      if (!sub) return json({ error: "This unsubscribe link is not valid." }, 404);
      await store.remove("newsletter_subscribers", sub.id as number);
      return json({ ok: true });
    }

    if (method === "GET" && pathname.startsWith("/api/public/audit/")) {
      const token = pathname.slice("/api/public/audit/".length);
      const row = token.length >= 16 && !token.includes("/") ? await store.findBy("audit_requests", "report_token", token) : null;
      if (!row || row.status !== "done" || !row.report) return json({ error: "Report not found." }, 404);
      return json(
        { url: row.website_url, name: row.name, score: row.score, created_at: row.created_at, report: JSON.parse(String(row.report)) },
        200,
        { "X-Robots-Tag": "noindex, nofollow" },
      );
    }

    if (method === "GET" && pathname === "/api/public/content") {
      const [services, packages, projects, posts, testimonials, faqs, stats, team, jobs, lists] = await Promise.all(
        (["services", "packages", "portfolio", "blog_posts", "testimonials", "faqs", "stats", "team_members", "jobs", "list_items"] as const).map((t) => store.list(t)),
      );
      const settings = await store.getSettings();
      const shown = (rows: Row[]) => rows.filter((r) => Number(r.visible) === 1).sort((x, y) => Number(x.display_order) - Number(y.display_order));
      return json(
        {
          services: shown(services), packages: shown(packages), faqs: shown(faqs), stats: shown(stats), team: shown(team), jobs: shown(jobs), lists: shown(lists),
          projects: projects.filter((r) => Number(r.published) === 1),
          posts: posts.filter((p) => p.status === "published").map((p) => clean(p)),
          testimonials: testimonials.filter((t) => Number(t.visible) === 1),
          settings: Object.fromEntries(Object.entries(settings).filter(([k]) => PUBLIC_KEYS.includes(k))),
        },
        200,
        { "Cache-Control": "public, max-age=0, must-revalidate" },
      );
    }

    if (method === "POST" && pathname === "/api/public/track") {
      const limited = await checkLimit(req, "track", 120, 60_000, "Too many requests.");
      if (limited) return limited;
      const j = await readJson(req);
      if (!j.ok) return j.res;
      const body = j.data as { path?: unknown } | null;
      const p = typeof body?.path === "string" ? body.path : "";
      if (p.startsWith("/") && p.length <= 190 && !p.startsWith("/admin") && !p.startsWith("/api")) {
        await store.trackView(p.split("?")[0] as string);
      }
      return new Response(null, { status: 204, headers: API_HEADERS });
    }

    if (method === "GET" && pathname === "/api/public/posts") {
      const posts = (await store.list("blog_posts")).filter((p) => p.status === "published");
      return json(posts.map((p) => clean(p)));
    }

    if (method === "GET" && pathname === "/api/public/testimonials") {
      return json((await store.list("testimonials")).filter((t) => Number(t.visible) === 1));
    }

    // ---- Auth ----
    if (method === "POST" && pathname === "/api/auth/login") {
      const limited = await checkLimit(req, "login", cfg.loginRateLimit, 15 * 60_000, "Too many attempts. Try again later.");
      if (limited) return limited;
      const j = await readJson(req);
      if (!j.ok) return j.res;
      const p = parse(loginSchema, j.data);
      if (!p.ok) return p.res;
      const d = p.data;
      const email = d.email.toLowerCase();
      let user = await store.findBy("users", "email", email);

      // Zero-CLI first-admin bootstrap: if no users exist yet and SEED_ADMIN_PASSWORD is set in Worker secrets,
      // signing in once with that email & password provisions the first admin user in D1.
      if (!user && cfg.seedAdminPassword && cfg.seedAdminPassword.length >= 11) {
        const seedEmail = (cfg.seedAdminEmail || "admin@novabloom.example").trim().toLowerCase();
        if (email === seedEmail && d.password === cfg.seedAdminPassword && (await store.list("users")).length === 0) {
          user = await store.create("users", {
            full_name: "Admin",
            email: seedEmail,
            password_hash: await hashPassword(cfg.seedAdminPassword),
            role: "admin",
            status: "active",
            is_main: 1,
          });
        }
      }

      const ok = await verifyPassword(d.password, (user?.password_hash as string | undefined) ?? DUMMY_PBKDF2);
      if (!user || !ok || user.status !== "active") {
        logAction(ctx, req, null, "LOGIN_FAILED", email, 401);
        return json({ error: "Email or password is incorrect." }, 401);
      }
      logAction(ctx, req, user.id as number, "LOGIN", "auth", 200);
      const token = await signJwt({ id: user.id as number, role: user.role as Role, is_main: Boolean(Number(user.is_main)) }, cfg.jwtSecret, 8 * 3600);
      return json(
        { ok: true, user: clean(user, USER_SECRETS) },
        200,
        { "Set-Cookie": sessionCookieHeader(token, 8 * 3600, cfg.production) },
      );
    }

    if (method === "POST" && pathname === "/api/auth/forgot") {
      const limited = await checkLimit(req, "login", cfg.loginRateLimit, 15 * 60_000, "Too many attempts. Try again later.");
      if (limited) return limited;
      const j = await readJson(req);
      if (!j.ok) return j.res;
      const p = parse(z.object({ email: z.string().trim().email() }), j.data);
      if (!p.ok) return p.res;
      const user = await store.findBy("users", "email", p.data.email.toLowerCase());
      if (user && user.status === "active") {
        const token = randomHex(32);
        await store.update("users", user.id as number, { reset_token: await sha256Hex(token), reset_expires: Date.now() + 3600_000 });
        schedule(ctx, mail({
          to: String(user.email),
          ...mails.passwordReset(`${cfg.siteUrl}/admin/reset?token=${token}`),
        }));
      }
      return json({ ok: true });
    }

    if (method === "POST" && pathname === "/api/auth/reset") {
      const limited = await checkLimit(req, "login", cfg.loginRateLimit, 15 * 60_000, "Too many attempts. Try again later.");
      if (limited) return limited;
      const j = await readJson(req);
      if (!j.ok) return j.res;
      const p = parse(z.object({ token: z.string().min(20).max(100), password: passwordSchema }), j.data);
      if (!p.ok) return p.res;
      const user = await store.findBy("users", "reset_token", await sha256Hex(p.data.token));
      if (!user || Number(user.reset_expires) < Date.now()) return json({ error: "This reset link is invalid or has expired." }, 400);
      await store.update("users", user.id as number, { password_hash: await hashPassword(p.data.password), reset_token: "", reset_expires: 0 });
      return json({ ok: true });
    }

    if (method === "POST" && pathname === "/api/auth/logout") {
      return json({ ok: true }, 200, { "Set-Cookie": sessionCookieHeader("", 0, cfg.production) });
    }

    if (method === "GET" && pathname === "/api/auth/me") {
      const auth = await requireAuth(req);
      if (!auth.ok) return auth.res;
      const user = await store.get("users", auth.auth.id);
      return json({ user: clean(user as Row, USER_SECRETS) });
    }

    if (method === "POST" && pathname === "/api/auth/password") {
      const auth = await requireAuth(req);
      if (!auth.ok) return auth.res;
      const limited = await checkLimit(req, "login", cfg.loginRateLimit, 15 * 60_000, "Too many attempts. Try again later.");
      if (limited) return limited;
      const j = await readJson(req);
      if (!j.ok) return j.res;
      const p = parse(z.object({ current: z.string().min(1).max(200), next: passwordSchema }), j.data);
      if (!p.ok) return p.res;
      const user = await store.get("users", auth.auth.id);
      if (!user || !(await verifyPassword(p.data.current, String(user.password_hash)))) {
        return json({ error: "Current password is incorrect.", fields: { current: "Current password is incorrect." } }, 400);
      }
      await store.update("users", user.id as number, { password_hash: await hashPassword(p.data.next) });
      return json({ ok: true });
    }

    // ---- Admin ----
    if (pathname.startsWith("/api/admin/") || pathname === "/api/admin") {
      const authRes = await requireAuth(req);
      if (!authRes.ok) return authRes.res;
      const auth = authRes.auth;

      const handleAdmin = async (): Promise<Response> => {
        if (method === "GET" && pathname === "/api/admin/log") {
          if (auth.role !== "admin") return json({ error: "Forbidden" }, 403);
          return json((await store.list("admin_log")).sort((a, b) => Number(b.id) - Number(a.id)).slice(0, 500));
        }

        if (method === "POST" && pathname === "/api/admin/uploads") {
          if (auth.role === "viewer") return json({ error: "Forbidden" }, 403);
          const ct = (req.headers.get("content-type") ?? "").split(";")[0]?.trim().toLowerCase() ?? "";
          if (!WORKER_UPLOAD_MIME.includes(ct)) return json({ error: "Upload a PNG, JPG, WebP, AVIF or GIF image." }, 415);
          const buf = new Uint8Array(await req.arrayBuffer());
          if (buf.byteLength > WORKER_MAX_UPLOAD_BYTES) return json({ error: "Request is too large." }, 413);
          const saved = await saveWorkerImage(uploads, buf);
          if (!saved) return json({ error: "That file is not a valid image under 5 MB." }, 422);
          return json(saved, 201);
        }

        if (method === "GET" && pathname === "/api/admin/uploads") {
          return json((await uploads.list()).map((f) => ({ ...f, url: `/api/uploads/${f.name}` })).sort((x, y) => y.uploaded_at.localeCompare(x.uploaded_at)));
        }

        if (method === "DELETE" && pathname.startsWith("/api/admin/uploads/")) {
          if (auth.role === "viewer") return json({ error: "Forbidden" }, 403);
          const name = decodeURIComponent(pathname.slice("/api/admin/uploads/".length));
          if (!(await uploads.remove(name))) return json({ error: "Not found" }, 404);
          return json({ ok: true });
        }

        if (method === "GET" && pathname === "/api/admin/stats") {
          const [leads, audits, subs, posts] = await Promise.all([store.list("leads"), store.list("audit_requests"), store.list("newsletter_subscribers"), store.list("blog_posts")]);
          const byStatus: Record<string, number> = {};
          for (const l of leads) byStatus[String(l.status)] = (byStatus[String(l.status)] ?? 0) + 1;
          return json({ leads: leads.length, leadsByStatus: byStatus, audits: audits.length, subscribers: subs.length, posts: posts.length, mailConfigured: cfg.mailConfigured });
        }

        if (method === "POST" && pathname === "/api/admin/mail/test") {
          if (auth.role !== "admin") return json({ error: "Forbidden" }, 403);
          if (!cfg.mailConfigured) return json({ error: MAIL_OFF }, 400);
          const me = await store.get("users", auth.id);
          const to = String(me?.email || cfg.adminEmail);
          try {
            await mail({ to, ...mails.test(cfg.siteUrl) });
            return json({ ok: true, to });
          } catch (e) {
            return json({ error: mailProblem(e) }, 502);
          }
        }

        if (method === "GET" && pathname === "/api/admin/analytics") {
          const days = Math.min(90, Math.max(7, Number(url.searchParams.get("days")) || 28));
          const [views, leads, audits, subs] = await Promise.all([store.viewStats(days), store.list("leads"), store.list("audit_requests"), store.list("newsletter_subscribers")]);
          const labels = Array.from({ length: days }, (_, i) => new Date(Date.now() - (days - 1 - i) * 86_400_000).toISOString().slice(0, 10));
          const viewsBy: Record<string, number> = {};
          const pages: Record<string, number> = {};
          for (const v of views) {
            viewsBy[v.day] = (viewsBy[v.day] ?? 0) + v.views;
            pages[v.path] = (pages[v.path] ?? 0) + v.views;
          }
          const leadsBy: Record<string, number> = {};
          const sources: Record<string, number> = {};
          for (const l of leads) {
            const d = day(l.created_at);
            if (d >= (labels[0] as string)) {
              leadsBy[d] = (leadsBy[d] ?? 0) + 1;
              const src = String(l.source || "Direct");
              sources[src] = (sources[src] ?? 0) + 1;
            }
          }
          const total = Object.values(viewsBy).reduce((a, b) => a + b, 0);
          const leadCount = Object.values(leadsBy).reduce((a, b) => a + b, 0);
          return json({
            days,
            totals: {
              views: total,
              leads: leadCount,
              audits: audits.filter((a) => day(a.created_at) >= (labels[0] as string)).length,
              subscribers: subs.filter((x) => day(x.created_at) >= (labels[0] as string)).length,
              conversion: total ? Math.round((leadCount / total) * 1000) / 10 : 0,
            },
            series: labels.map((d) => ({ day: d, views: viewsBy[d] ?? 0, leads: leadsBy[d] ?? 0 })),
            topPages: Object.entries(pages).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([path, n]) => ({ path, views: n })),
            sources: Object.entries(sources).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([source, n]) => ({ source, leads: n })),
          });
        }

        if (method === "GET" && pathname === "/api/admin/settings") return json(await store.getSettings());

        if (method === "PUT" && pathname === "/api/admin/settings") {
          if (auth.role !== "admin") return json({ error: "Forbidden" }, 403);
          const j = await readJson(req);
          if (!j.ok) return j.res;
          const schema = z.record(z.string(), z.string().max(500)).refine((o) => Object.keys(o).every((k) => (SETTING_KEYS as readonly string[]).includes(k)), "Unknown setting");
          const p = parse(schema, j.data);
          if (!p.ok) return p.res;
          const d = { ...p.data };
          for (const k of FLAGS) if (d[k] !== undefined) d[k] = d[k] === "1" ? "1" : "0";
          await store.setSettings(d);
          return json({ ok: true });
        }

        // Resource routes: /api/admin/:resource[/export.csv | /:id | /:id/run]
        const segs = pathname.slice("/api/admin/".length).split("/").filter(Boolean);
        const resource = segs[0] ?? "";
        const def = RESOURCES[resource];
        if (!def) return json({ error: "Unknown resource" }, 404);
        const writing = method !== "GET";
        if (!(writing ? def.write : def.read).includes(auth.role)) return json({ error: "Forbidden" }, 403);

        if (method === "GET" && segs.length === 2 && segs[1] === "export.csv") {
          const rows = (await store.list(def.table)).map((r) => clean(r, [...(def.hidden ?? []), "report", "reset_token", "reset_expires"]));
          const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))];
          const csv = "\ufeff" + [cols.map(csvCell).join(","), ...rows.map((r) => cols.map((col) => csvCell(r[col])).join(","))].join("\r\n");
          return new Response(csv, {
            status: 200,
            headers: {
              ...API_HEADERS,
              "Content-Type": "text/csv; charset=utf-8",
              "Content-Disposition": `attachment; filename="novabloom-${resource}.csv"`,
            },
          });
        }

        if (method === "POST" && resource === "audits" && segs.length === 3 && segs[2] === "run") {
          const id = Number(segs[1]);
          if (!(await store.get("audit_requests", id))) return json({ error: "Not found" }, 404);
          await store.update("audit_requests", id, { status: "queued" });
          return json(await processAudit(id));
        }

        // Answers an enquiry from the panel. Sent from admin@novabloomtech.in, with a copy to that mailbox so the conversation is on record.
        if (method === "POST" && resource === "leads" && segs.length === 3 && segs[2] === "reply") {
          const j = await readJson(req);
          if (!j.ok) return j.res;
          const p = parse(replySchema, j.data);
          if (!p.ok) return p.res;
          const lead = await store.get("leads", Number(segs[1]));
          if (!lead) return json({ error: "Not found" }, 404);
          if (!cfg.mailConfigured) return json({ error: MAIL_OFF }, 400);
          try {
            await mail({ to: String(lead.email), bcc: cfg.adminEmail, replyTo: cfg.adminEmail, ...mails.leadAnswer(p.data.subject, p.data.message, String(lead.message ?? "")) });
          } catch (e) {
            return json({ error: mailProblem(e) }, 502);
          }
          return json(lead.status === "new" ? await store.update("leads", lead.id as number, { status: "contacted" }) : lead);
        }

        if (method === "GET" && segs.length === 1) {
          return json((await store.list(def.table)).map((r) => clean(r, def.hidden)));
        }

        if (method === "POST" && segs.length === 1) {
          const j = await readJson(req);
          if (!j.ok) return j.res;
          const data = (typeof j.data === "object" && j.data ? { ...(j.data as Row) } : {}) as Row;
          if (def.table === "users") {
            if (!auth.is_main) return json({ error: "Only the main admin can manage users." }, 403);
            if (data.password === "") delete data.password;
            const full = z.object({
              full_name: str(120).min(1),
              email: z.string().trim().email().max(190),
              role: z.enum(["admin", "editor", "viewer"]),
              password: passwordSchema.optional(),
            });
            const p = parse(full, data);
            if (!p.ok) return p.res;
            const d = p.data;
            const email = d.email.toLowerCase();
            if (await store.findBy("users", "email", email)) return json({ error: "A user with this email already exists." }, 409);
            const rawPassword = d.password ?? randomBase64Url(9);
            const row = await store.create("users", {
              full_name: d.full_name,
              email,
              role: d.role,
              password_hash: await hashPassword(rawPassword),
              status: "active",
              is_main: 0,
            });
            if (!d.password) {
              schedule(ctx, mail({ to: email, ...mails.invite(`${cfg.siteUrl}/admin/login`, rawPassword) }));
            }
            return json(clean(row, def.hidden), 201);
          }
          if (def.status && data.status !== undefined && !def.status.includes(String(data.status))) {
            return json({ error: "Invalid status", fields: { status: "Invalid status" } }, 422);
          }
          return json(clean(await store.create(def.table, await withPageSlug(store, def.table, data)), def.hidden), 201);
        }

        if (method === "PATCH" && segs.length === 2) {
          const id = Number(segs[1]);
          const j = await readJson(req);
          if (!j.ok) return j.res;
          const data = (typeof j.data === "object" && j.data ? { ...(j.data as Row) } : {}) as Row;
          if (def.table === "users") {
            if (!auth.is_main) return json({ error: "Only the main admin can manage users." }, 403);
            const target = await store.get("users", id);
            if (!target) return json({ error: "Not found" }, 404);
            if (data.password === "") delete data.password;
            const patchSchema = z.object({
              full_name: str(120).min(1).optional(),
              email: z.string().trim().email().max(190).optional(),
              role: z.enum(["admin", "editor", "viewer"]).optional(),
              status: z.enum(["active", "hidden"]).optional(),
              password: passwordSchema.optional(),
            });
            const p = parse(patchSchema, data);
            if (!p.ok) return p.res;
            const d = p.data;
            if (Number(target.is_main) === 1) {
              if (d.role && d.role !== "admin") return json({ error: "Cannot change the main admin's role." }, 409);
              if (d.status && d.status !== "active") return json({ error: "Cannot deactivate the main admin account." }, 409);
            }
            const patch: Row = {};
            if (d.full_name !== undefined) patch.full_name = d.full_name;
            if (d.email !== undefined) {
              const nextEmail = d.email.toLowerCase();
              const existing = await store.findBy("users", "email", nextEmail);
              if (existing && Number(existing.id) !== id) return json({ error: "A user with this email already exists." }, 409);
              patch.email = nextEmail;
            }
            if (d.role !== undefined) patch.role = d.role;
            if (d.status !== undefined) patch.status = d.status;
            if (d.password !== undefined) patch.password_hash = await hashPassword(d.password);
            const row = await store.update("users", id, patch);
            if (!row) return json({ error: "Not found" }, 404);
            return json(clean(row, def.hidden));
          }
          delete data.password_hash;
          delete data.token;
          delete data.reset_token;
          delete data.reset_expires;
          delete data.is_main;
          if (def.status && data.status !== undefined && !def.status.includes(String(data.status))) {
            return json({ error: "Invalid status", fields: { status: "Invalid status" } }, 422);
          }
          const row = await store.update(def.table, id, await withPageSlug(store, def.table, data, id));
          if (!row) return json({ error: "Not found" }, 404);
          return json(clean(row, def.hidden));
        }

        if (method === "DELETE" && segs.length === 2) {
          const id = Number(segs[1]);
          if (def.table === "users") {
            if (!auth.is_main) return json({ error: "Only the main admin can manage users." }, 403);
            if (id === auth.id) return json({ error: "You cannot delete your own account." }, 409);
            const target = await store.get("users", id);
            if (!target) return json({ error: "Not found" }, 404);
            if (Number(target.is_main) === 1) return json({ error: "Cannot delete the main admin account." }, 409);
          }
          if (!(await store.remove(def.table, id))) return json({ error: "Not found" }, 404);
          return json({ ok: true });
        }

        return json({ error: "Not found" }, 404);
      };

      const res = await handleAdmin();
      if (method !== "GET") logAction(ctx, req, auth.id, method, pathname, res.status);
      return res;
    }

    return json({ error: "Not found" }, 404);
  }

  return {
    async fetch(req: Request, ctx?: WorkerContextLike): Promise<Response> {
      try {
        return await route(req, ctx);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error(`NovaBloom API error on ${req.method} ${req.url}:`, err);
        if (/no such table/i.test(msg)) {
          return json({ error: "Database tables are not initialized. Run migrations/0001_schema.sql in Cloudflare D1 Console." }, 503);
        }
        return json({ error: "Something went wrong" }, 500);
      }
    },
  };
}
