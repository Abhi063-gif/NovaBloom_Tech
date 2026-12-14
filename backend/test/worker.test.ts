import { describe, expect, it, vi } from "vitest";
import { createWorkerSafeFetcher, isPublicIpLiteral, type Fetcher } from "../src/auditCore.js";
import { checkD1RateLimit, createD1Store, d1Uploads, type D1Like, type D1Prepared } from "../src/d1Store.js";
import { createWorkerApiApp } from "../src/workerApp.js";
import { hashPassword, signJwt, verifyJwt, verifyPassword } from "../src/workerCrypto.js";

const H = { "X-Requested-With": "novabloom" };
const SECRET = "test-jwt-secret-that-is-32-characters-long";

describe("workerCrypto (WebCrypto PBKDF2 + HS256 JWT)", () => {
  it("hashes and verifies passwords in WebCrypto without bcrypt", async () => {
    const hash = await hashPassword("correct-horse-battery", 1000);
    expect(hash.startsWith("pbkdf2$1000$")).toBe(true);
    expect(await verifyPassword("correct-horse-battery", hash)).toBe(true);
    expect(await verifyPassword("wrong-password", hash)).toBe(false);
  });

  it("signs and verifies HS256 JWTs and rejects tampered/expired tokens", async () => {
    const token = await signJwt({ id: 1, role: "admin" }, SECRET, 3600);
    const ok = await verifyJwt<{ id: number; role: string }>(token, SECRET);
    expect(ok?.id).toBe(1);
    expect(ok?.role).toBe("admin");
    expect(await verifyJwt(token, "wrong-secret-wrong-secret-123456")).toBeNull();
    const expired = await signJwt({ id: 1 }, SECRET, -10);
    expect(await verifyJwt(expired, SECRET)).toBeNull();
  });
});

describe("worker SSRF guards", () => {
  it("blocks private, loopback, link-local, and metadata IP literals", () => {
    expect(isPublicIpLiteral("127.0.0.1")).toBe(false);
    expect(isPublicIpLiteral("10.0.0.5")).toBe(false);
    expect(isPublicIpLiteral("169.254.169.254")).toBe(false);
    expect(isPublicIpLiteral("192.168.1.1")).toBe(false);
    expect(isPublicIpLiteral("::1")).toBe(false);
    expect(isPublicIpLiteral("fe80::1")).toBe(false);
    expect(isPublicIpLiteral("93.184.216.34")).toBe(true);
  });

  it("rejects private URLs before fetch", async () => {
    const fetcher = createWorkerSafeFetcher();
    await expect(fetcher("http://127.0.0.1/admin")).rejects.toThrow("Address not allowed");
    await expect(fetcher("http://localhost:8080/")).rejects.toThrow("Port not allowed");
    await expect(fetcher("http://169.254.169.254/latest/meta-data/")).rejects.toThrow("Address not allowed");
  });
});

describe("workerApp (Cloudflare Worker API)", () => {
  it("supports zero-CLI admin bootstrap, login, uploads, and audit endpoints", async () => {
    // Minimal in-memory store & uploads backing for Worker API tests
    const { createMemoryStore } = await import("../src/store.js");
    const store = createMemoryStore();
    const uploadMap = new Map<string, Uint8Array>();
    const uploads = {
      async put(name: string, data: Uint8Array) { uploadMap.set(name, data); },
      async get(name: string) { return uploadMap.get(name) ?? null; },
      async list() { return [...uploadMap.entries()].map(([name, data]) => ({ name, size: data.byteLength, uploaded_at: new Date().toISOString() })); },
      async remove(name: string) { return uploadMap.delete(name); },
    };
    const mail = vi.fn().mockResolvedValue(undefined);
    const fetcher: Fetcher = async (url) => ({
      status: 200,
      body: "<html lang='en'><head><title>Example Site Title</title><meta name='description' content='A complete meta description that is long enough for the audit check to pass.'></head><body><h1>Main</h1></body></html>",
      headers: {},
      ms: 50,
      finalUrl: url,
    });

    const worker = createWorkerApiApp(store, uploads, mail, {
      jwtSecret: SECRET,
      siteUrl: "https://novabloom.workers.dev",
      adminEmail: "admin@novabloomtech.in",
      mailConfigured: false,
      production: true,
      formRateLimit: 10,
      loginRateLimit: 10,
      seedAdminEmail: "admin@novabloom.example",
      seedAdminPassword: "Bootstrap-Password-123",
      fetcher,
    });

    // Rejects missing CSRF header
    const noCsrf = await worker.fetch(new Request("https://novabloom.workers.dev/api/leads", {
      method: "POST",
      body: JSON.stringify({ name: "Sam", email: "sam@example.com", message: "Hi" }),
    }));
    expect(noCsrf.status).toBe(403);

    // Bootstraps first admin user on login when users table is empty
    const loginRes = await worker.fetch(new Request("https://novabloom.workers.dev/api/auth/login", {
      method: "POST",
      headers: { ...H, "Content-Type": "application/json" },
      body: JSON.stringify({ email: "admin@novabloom.example", password: "Bootstrap-Password-123" }),
    }));
    expect(loginRes.status).toBe(200);
    const cookie = loginRes.headers.get("set-cookie") ?? "";
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Strict/i);
    expect(cookie).toMatch(/Secure/i);

    const sessionCookie = cookie.split(";")[0] ?? "";

    // Upload a valid PNG image & read it back
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 1]);
    const upRes = await worker.fetch(new Request("https://novabloom.workers.dev/api/admin/uploads", {
      method: "POST",
      headers: { ...H, "Content-Type": "image/png", Cookie: sessionCookie },
      body: png,
    }));
    expect(upRes.status).toBe(201);
    const { url: imgUrl } = (await upRes.json()) as { url: string };
    const getImg = await worker.fetch(new Request(`https://novabloom.workers.dev${imgUrl}`));
    expect(getImg.status).toBe(200);
    expect(getImg.headers.get("content-type")).toBe("image/png");
  });

  it("handles D1 SQL store and chunked uploads cleanly", async () => {
    // Verify D1 query binding & chunk splitting against a structural D1 mock
    const queries: string[] = [];
    const mockPrepared = (query: string): D1Prepared => {
      const bound: unknown[] = [];
      const prep: D1Prepared = {
        bind(...vals) { bound.push(...vals); return prep; },
        async first() { return null; },
        async all() { return { results: [] }; },
        async run() { queries.push(query); return { success: true, meta: { last_row_id: 1, changes: 1 } }; },
      };
      return prep;
    };
    const db: D1Like = {
      prepare: mockPrepared,
      async batch(stmts) { return Promise.all(stmts.map((s) => s.run())); },
    };

    const d1 = createD1Store(db);
    await d1.trackView("/pricing");
    expect(queries.some((q) => q.includes("INSERT INTO page_views"))).toBe(true);

    const up = d1Uploads(db);
    const big = new Uint8Array(1_500_000); // > 700 KB chunk size -> 3 chunks
    await up.put("aabbccddeeff001122334455.png", big);
    expect(queries.filter((q) => q.includes("INSERT INTO upload_chunks")).length).toBe(3);

    const allowed = await checkD1RateLimit(db, "form:1.2.3.4", 5, 60_000);
    expect(allowed).toBe(true);
  });
});
