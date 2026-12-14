import "dotenv/config";

const env = process.env;
export const config = {
  port: Number(env.PORT ?? 4000),
  /** Number of proxies in front of the API (e.g. 1 for Next.js only, 2 for Next.js + a host's load balancer). Sets which X-Forwarded-For entry is the client IP for rate limits. */
  trustProxy: Number(env.TRUST_PROXY ?? 1),
  production: env.NODE_ENV === "production",
  jwtSecret: env.JWT_SECRET ?? "",
  allowedOrigin: env.ALLOWED_ORIGIN ?? "http://localhost:3000",
  siteUrl: env.SITE_URL ?? "http://localhost:3000",
  db: { host: env.DB_HOST ?? "127.0.0.1", port: Number(env.DB_PORT ?? 3306), user: env.DB_USER ?? "", password: env.DB_PASSWORD ?? "", database: env.DB_NAME ?? "novabloom", ...(env.DB_SSL === "true" ? { ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true } } : {}) },
  smtp: { host: env.SMTP_HOST ?? "", port: Number(env.SMTP_PORT ?? 587), user: env.SMTP_USER ?? "", pass: env.SMTP_PASS ?? "" },
  resendApiKey: env.RESEND_API_KEY ?? "",
  mailFrom: env.MAIL_FROM ?? "admin@novabloomtech.in",
  adminEmail: env.ADMIN_ALERT_EMAIL ?? "admin@novabloomtech.in",
  uploadDir: env.UPLOAD_DIR ?? "uploads",
  /** "db" keeps uploaded images in MySQL, for hosts without a persistent disk (Render free). */
  uploadStorage: env.UPLOAD_STORAGE === "db" ? "db" : "folder",
  formRateLimit: Number(env.FORM_RATE_LIMIT ?? 8),
  loginRateLimit: Number(env.LOGIN_RATE_LIMIT ?? 10),
};
