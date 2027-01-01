import { connect } from "cloudflare:sockets";
import { canonicalRedirect, permanentSlash } from "./canonical.js";
import { checkD1RateLimit, createD1Store, d1Uploads, type D1Like } from "./d1Store.js";
import { serveLiveIndex, serveLivePage } from "./livePages.js";
import { createResendMailer } from "./resendMailer.js";
import { createWorkerApiApp, type WorkerContextLike } from "./workerApp.js";
import { createWorkerSmtpMailer } from "./workerSmtpMailer.js";

export interface Env {
  DB: D1Like;
  ASSETS?: { fetch: (request: Request | string) => Promise<Response> };
  JWT_SECRET: string;
  SITE_URL?: string;
  ADMIN_ALERT_EMAIL?: string;
  MAIL_FROM?: string;
  RESEND_API_KEY?: string;
  SMTP_HOST?: string;
  SMTP_PORT?: string;
  SMTP_USER?: string;
  SMTP_PASS?: string;
  SEED_ADMIN_EMAIL?: string;
  SEED_ADMIN_PASSWORD?: string;
  FORM_RATE_LIMIT?: string;
  LOGIN_RATE_LIMIT?: string;
  NODE_ENV?: string;
}

const SECURITY_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "SAMEORIGIN",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Content-Security-Policy": [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "connect-src 'self'",
    "frame-ancestors 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; "),
};

function withSecurityHeaders(res: Response, hostname = ""): Response {
  const ct = res.headers.get("content-type") ?? "";
  if (!ct.includes("text/html")) return res;
  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) headers.set(k, v);
  // The workers.dev address duplicates the real domain; keep it out of search results.
  if (hostname.endsWith(".workers.dev")) headers.set("X-Robots-Tag", "noindex");
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

export default {
  async fetch(request: Request, env: Env, ctx: WorkerContextLike): Promise<Response> {
    const url = new URL(request.url);

    // 0. One address per page: http and www go to the real domain.
    const redirect = canonicalRedirect(request, env.SITE_URL);
    if (redirect) return redirect;

    // 1. Handle all /api/* endpoints via Cloudflare D1 SQL.
    if (url.pathname.startsWith("/api/")) {
      if (!env.DB) {
        return new Response(
          JSON.stringify({ error: "D1 database binding 'DB' is missing. Bind 'DB' to 'novabloom-db' in Worker Settings -> Bindings." }),
          { status: 503, headers: { "Content-Type": "application/json; charset=utf-8" } },
        );
      }
      if (url.pathname !== "/api/health" && (!env.JWT_SECRET || env.JWT_SECRET.length < 16)) {
        return new Response(
          JSON.stringify({ error: "JWT_SECRET (16+ chars) is missing in Worker Settings -> Variables and Secrets." }),
          { status: 503, headers: { "Content-Type": "application/json; charset=utf-8" } },
        );
      }
      if (url.pathname === "/api/health") {
        let schemaReady = false;
        try {
          await env.DB.prepare("SELECT 1 FROM users LIMIT 1").first();
          schemaReady = true;
        } catch {
          schemaReady = false;
        }
        const jwtReady = Boolean(env.JWT_SECRET && env.JWT_SECRET.length >= 16);
        return new Response(
          JSON.stringify({ ok: schemaReady && jwtReady, db: true, schema: schemaReady, jwt: jwtReady, mail: Boolean((env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS) || env.RESEND_API_KEY) }),
          { status: schemaReady && jwtReady ? 200 : 503, headers: { "Content-Type": "application/json; charset=utf-8" } },
        );
      }
      const store = createD1Store(env.DB);
      const uploads = d1Uploads(env.DB);
      const mailFrom = env.MAIL_FROM ?? "admin@novabloomtech.in";
      const smtpPort = Number(env.SMTP_PORT ?? 465);
      const smtpReady = Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS && smtpPort !== 25);
      // Every email goes out through the admin@novabloomtech.in mailbox; Resend is only the fallback when the mailbox is not set up.
      const mailer = smtpReady
        ? createWorkerSmtpMailer({ host: env.SMTP_HOST!, port: smtpPort, user: env.SMTP_USER!, pass: env.SMTP_PASS!, mailFrom, connectFn: connect })
        : createResendMailer(env.RESEND_API_KEY, mailFrom);
      const app = createWorkerApiApp(store, uploads, mailer, {
        jwtSecret: env.JWT_SECRET,
        siteUrl: (env.SITE_URL ?? url.origin).replace(/\/$/, ""),
        adminEmail: env.ADMIN_ALERT_EMAIL ?? "admin@novabloomtech.in",
        mailConfigured: Boolean(env.RESEND_API_KEY || smtpReady),
        production: url.protocol === "https:" || env.NODE_ENV === "production",
        formRateLimit: Number(env.FORM_RATE_LIMIT ?? 8),
        loginRateLimit: Number(env.LOGIN_RATE_LIMIT ?? 10),
        seedAdminEmail: env.SEED_ADMIN_EMAIL,
        seedAdminPassword: env.SEED_ADMIN_PASSWORD,
        rateLimit: (key, limit, windowMs) => checkD1RateLimit(env.DB, key, limit, windowMs),
      });
      return app.fetch(request, ctx);
    }

    // 2. Serve static frontend assets via Cloudflare Workers Assets.
    if (!env.ASSETS) return new Response("Not found", { status: 404 });

    // Rewrite dynamic /audit/<token> URLs to the static audit shell so client JS reads the token from the URL.
    if (/^\/audit\/[^/]+\/?$/.test(url.pathname) && !url.pathname.endsWith(".html")) {
      const shellUrl = new URL("/audit/report/", url.origin);
      const shell = await env.ASSETS.fetch(new Request(shellUrl.toString(), request));
      return withSecurityHeaders(shell, url.hostname);
    }

    // Case studies, articles, the sitemap and llms.txt follow the database, so publishing in the admin never needs a rebuild.
    let missing = false;
    if (env.DB && (request.method === "GET" || request.method === "HEAD")) {
      const siteUrl = (env.SITE_URL ?? url.origin).replace(/\/$/, "");
      const index = await serveLiveIndex(url, env.DB, env.ASSETS, siteUrl);
      if (index) return index;
      const page = await serveLivePage(url, env.DB, env.ASSETS, siteUrl);
      if (page === "missing") missing = url.pathname !== "/blog/category/" && url.pathname !== "/blog/category";
      else if (page) return withSecurityHeaders(page, url.hostname);
    }

    const assetRes = missing ? new Response(null, { status: 404 }) : permanentSlash(await env.ASSETS.fetch(request), url);
    if (assetRes.status === 404) {
      const notFound = await env.ASSETS.fetch(new Request(new URL("/404/", url.origin).toString(), request));
      if (notFound.status === 200) {
        return withSecurityHeaders(new Response(notFound.body, { status: 404, headers: notFound.headers }), url.hostname);
      }
    }
    return withSecurityHeaders(assetRes, url.hostname);
  },
};
