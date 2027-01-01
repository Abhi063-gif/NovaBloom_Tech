import { describe, expect, it, vi } from "vitest";
import { createWorkerSafeFetcher, isPublicIpLiteral, type Fetcher } from "../src/auditCore.js";
import { checkD1RateLimit, createD1Store, d1Uploads, type D1Like, type D1Prepared } from "../src/d1Store.js";
import { createWorkerApiApp } from "../src/workerApp.js";
import { hashPassword, signJwt, verifyJwt, verifyPassword } from "../src/workerCrypto.js";
import { createWorkerSmtpMailer } from "../src/workerSmtpMailer.js";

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

    // First-admin bootstrap sets is_main = 1
    const meMain = await worker.fetch(new Request("https://novabloom.workers.dev/api/auth/me", { headers: { Cookie: sessionCookie } }));
    const meMainJson = (await meMain.json()) as { user: { id: number; is_main: number } };
    expect(Number(meMainJson.user.is_main)).toBe(1);

    // Main admin creates secondary admin and read-only viewer with explicit passwords
    const createSub = await worker.fetch(new Request("https://novabloom.workers.dev/api/admin/users", {
      method: "POST",
      headers: { ...H, "Content-Type": "application/json", Cookie: sessionCookie },
      body: JSON.stringify({ full_name: "Sub Admin", email: "sub@novabloom.example", role: "admin", password: "SubAdmin-Password-123" }),
    }));
    expect(createSub.status).toBe(201);
    const subUser = (await createSub.json()) as { id: number; is_main: number };
    expect(Number(subUser.is_main)).toBe(0);

    const createViewer = await worker.fetch(new Request("https://novabloom.workers.dev/api/admin/users", {
      method: "POST",
      headers: { ...H, "Content-Type": "application/json", Cookie: sessionCookie },
      body: JSON.stringify({ full_name: "Viewer", email: "viewer@novabloom.example", role: "viewer", password: "Viewer-Password-123" }),
    }));
    expect(createViewer.status).toBe(201);

    // Main admin cannot be deleted, demoted, or deactivated
    expect((await worker.fetch(new Request(`https://novabloom.workers.dev/api/admin/users/${meMainJson.user.id}`, {
      method: "PATCH",
      headers: { ...H, "Content-Type": "application/json", Cookie: sessionCookie },
      body: JSON.stringify({ role: "editor" }),
    }))).status).toBe(409);

    // Secondary admin can list users & edit content, but gets 403 trying to manage users
    const subLogin = await worker.fetch(new Request("https://novabloom.workers.dev/api/auth/login", {
      method: "POST",
      headers: { ...H, "Content-Type": "application/json" },
      body: JSON.stringify({ email: "sub@novabloom.example", password: "SubAdmin-Password-123" }),
    }));
    expect(subLogin.status).toBe(200);
    const subCookie = (subLogin.headers.get("set-cookie") ?? "").split(";")[0] ?? "";
    expect((await worker.fetch(new Request("https://novabloom.workers.dev/api/admin/users", { headers: { Cookie: subCookie } }))).status).toBe(200);
    expect((await worker.fetch(new Request("https://novabloom.workers.dev/api/admin/users", {
      method: "POST",
      headers: { ...H, "Content-Type": "application/json", Cookie: subCookie },
      body: JSON.stringify({ full_name: "Other", email: "other@novabloom.example", role: "viewer", password: "Other-Password-123" }),
    }))).status).toBe(403);
    expect((await worker.fetch(new Request(`https://novabloom.workers.dev/api/admin/users/${meMainJson.user.id}`, {
      method: "DELETE",
      headers: { ...H, Cookie: subCookie },
    }))).status).toBe(403);

    // Viewer can read leads/services/stats/settings, cannot write, upload, or read users/logs
    const viewerLogin = await worker.fetch(new Request("https://novabloom.workers.dev/api/auth/login", {
      method: "POST",
      headers: { ...H, "Content-Type": "application/json" },
      body: JSON.stringify({ email: "viewer@novabloom.example", password: "Viewer-Password-123" }),
    }));
    expect(viewerLogin.status).toBe(200);
    const viewerCookie = (viewerLogin.headers.get("set-cookie") ?? "").split(";")[0] ?? "";
    expect((await worker.fetch(new Request("https://novabloom.workers.dev/api/admin/leads", { headers: { Cookie: viewerCookie } }))).status).toBe(200);
    expect((await worker.fetch(new Request("https://novabloom.workers.dev/api/admin/services", { headers: { Cookie: viewerCookie } }))).status).toBe(200);
    expect((await worker.fetch(new Request("https://novabloom.workers.dev/api/admin/services", {
      method: "POST",
      headers: { ...H, "Content-Type": "application/json", Cookie: viewerCookie },
      body: JSON.stringify({ name: "Blocked", slug: "blocked" }),
    }))).status).toBe(403);
    expect((await worker.fetch(new Request("https://novabloom.workers.dev/api/admin/uploads", {
      method: "POST",
      headers: { ...H, "Content-Type": "image/png", Cookie: viewerCookie },
      body: png,
    }))).status).toBe(403);
    expect((await worker.fetch(new Request("https://novabloom.workers.dev/api/admin/users", { headers: { Cookie: viewerCookie } }))).status).toBe(403);
    expect((await worker.fetch(new Request("https://novabloom.workers.dev/api/admin/log", { headers: { Cookie: viewerCookie } }))).status).toBe(403);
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

  it("sends SMTP mail over implicit TLS (port 465) and resends unconfirmed newsletter confirmations", async () => {
    const sent: string[] = [];
    const responses = [
      "220 smtp.hostinger.com ESMTP ready.\r\n",
      "250-smtp.hostinger.com\r\n250-AUTH PLAIN LOGIN\r\n250 PIPELINING\r\n",
      "235 2.7.0 Authentication successful\r\n",
      "250 2.1.0 Ok\r\n",
      "250 2.1.5 Ok\r\n",
      "354 End data with <CR><LF>.<CR><LF>\r\n",
      "250 2.0.0 Ok: queued\r\n",
    ];
    let idx = 0;
    let closeCalls = 0;
    const dec = new TextDecoder();

    const mockConnect = ((_addr: unknown, opts: { secureTransport?: string }) => {
      expect(opts.secureTransport).toBe("on");
      const readable = new ReadableStream<Uint8Array>({
        pull(controller) {
          const next = responses[idx++];
          if (next) controller.enqueue(new TextEncoder().encode(next));
          else controller.close();
        },
      });
      const writable = new WritableStream<Uint8Array>({
        write(chunk) { sent.push(dec.decode(chunk)); },
      });
      return {
        readable,
        writable,
        opened: Promise.resolve(),
        closed: Promise.resolve(),
        async close() { closeCalls += 1; },
        startTls() { throw new Error("not expected on 465"); },
      };
    }) as never;

    const smtpMail = createWorkerSmtpMailer({
      host: "smtp.hostinger.com",
      port: 465,
      user: "admin@novabloomtech.in",
      pass: "test-pass",
      mailFrom: "admin@novabloomtech.in",
      connectFn: mockConnect,
    });

    await smtpMail({
      to: "user@example.com",
      subject: "Confirm your NovaBloom subscription",
      text: "Confirm here: https://novabloomtech.in/subscribe/confirm?token=abc",
      html: "<p>Confirm</p>",
    });

    const wire = sent.join("");
    expect(wire).toContain("EHLO novabloomtech.in\r\n");
    expect(wire).toContain("AUTH PLAIN ");
    expect(wire).toContain("MAIL FROM:<admin@novabloomtech.in>\r\n");
    expect(wire).toContain("RCPT TO:<user@example.com>\r\n");
    expect(wire).toContain("DATA\r\n");
    expect(wire).toContain("Content-Type: multipart/alternative");
    expect(closeCalls).toBe(1);

    // Also verify unconfirmed subscribers get a fresh confirmation mail if they re-submit
    const { createMemoryStore } = await import("../src/store.js");
    const store = createMemoryStore();
    const mail = vi.fn().mockResolvedValue(undefined);
    const worker = createWorkerApiApp(store, {
      put: async () => undefined, get: async () => null, list: async () => [], remove: async () => false,
    }, mail, {
      jwtSecret: SECRET, siteUrl: "https://novabloom-tech.novabloomtech6.workers.dev", adminEmail: "admin@novabloomtech.in",
      mailConfigured: true, production: true, formRateLimit: 10, loginRateLimit: 10,
    });

    expect((await worker.fetch(new Request("https://novabloom.workers.dev/api/subscribers", {
      method: "POST", headers: { ...H, "Content-Type": "application/json" }, body: JSON.stringify({ email: "repeat@example.com" }),
    }))).status).toBe(201);
    expect((await worker.fetch(new Request("https://novabloom.workers.dev/api/subscribers", {
      method: "POST", headers: { ...H, "Content-Type": "application/json" }, body: JSON.stringify({ email: "repeat@example.com" }),
    }))).status).toBe(201);
    expect(mail).toHaveBeenCalledTimes(2);

    // Test email endpoint surfaces SMTP/Resend errors directly
    const failMail = vi.fn().mockRejectedValueOnce(new Error("SMTP AUTH failed (535)"));
    const adminStore = createMemoryStore();
    const failWorker = createWorkerApiApp(adminStore, {
      put: async () => undefined, get: async () => null, list: async () => [], remove: async () => false,
    }, failMail, {
      jwtSecret: SECRET, siteUrl: "https://novabloom-tech.novabloomtech6.workers.dev", adminEmail: "admin@novabloomtech.in",
      mailConfigured: true, production: true, formRateLimit: 10, loginRateLimit: 10,
      seedAdminEmail: "admin@novabloom.example", seedAdminPassword: "Bootstrap-Password-123",
    });
    const admLogin = await failWorker.fetch(new Request("https://novabloom.workers.dev/api/auth/login", {
      method: "POST", headers: { ...H, "Content-Type": "application/json" },
      body: JSON.stringify({ email: "admin@novabloom.example", password: "Bootstrap-Password-123" }),
    }));
    const admCookie = (admLogin.headers.get("set-cookie") ?? "").split(";")[0] ?? "";
    const testMailRes = await failWorker.fetch(new Request("https://novabloom.workers.dev/api/admin/mail/test", {
      method: "POST", headers: { ...H, Cookie: admCookie },
    }));
    expect(testMailRes.status).toBe(502);
    expect(await testMailRes.json()).toEqual({ error: expect.stringContaining("did not accept the admin@novabloomtech.in password") });
  });
});

describe("every email", () => {
  it("has a subject, plain text and a branded HTML version, and the worker sends replies like the Node server", async () => {
    const { mails } = await import("../src/mails.js");
    const lead = { name: "Lee", email: "lee@example.com", message: "Hi" };
    const report = { url: "https://a.test", score: 80, checks: [], quickWins: [] } as never;
    const all = [
      mails.leadAlert(lead, "https://x.test"), mails.leadReceived("Lee", "https://x.test"), mails.leadAnswer("Re: hi", "Hello", "Hi"),
      mails.auditAlert({ ...lead, website_url: "https://a.test" }, "https://x.test"), mails.auditReport("Lee", report, "text", "https://x.test/audit/1"),
      mails.subscribeConfirm("https://x.test/c"), mails.passwordReset("https://x.test/r"), mails.invite("https://x.test/l", "temp"), mails.test("https://x.test"),
    ];
    for (const m of all) {
      expect(m.subject.length).toBeGreaterThan(5);
      expect(m.text.length).toBeGreaterThan(3);
      expect(m.html).toContain("https://novabloomtech.in/brand/horizontal-color-on-dark.png");
      expect(m.html).not.toContain("undefined");
    }

    const { createMemoryStore } = await import("../src/store.js");
    const store = createMemoryStore();
    const mail = vi.fn().mockResolvedValue(undefined);
    const worker = createWorkerApiApp(store, { put: async () => undefined, get: async () => null, list: async () => [], remove: async () => false }, mail, {
      jwtSecret: SECRET, siteUrl: "https://x.test", adminEmail: "admin@novabloomtech.in", mailConfigured: true, production: true, formRateLimit: 10, loginRateLimit: 10,
      seedAdminEmail: "a@x.test", seedAdminPassword: "Bootstrap-Password-123",
    });
    const post = (path: string, body: unknown, cookie = "") => worker.fetch(new Request(`https://x.test${path}`, { method: "POST", headers: { ...H, "Content-Type": "application/json", Cookie: cookie }, body: JSON.stringify(body) }));
    const row = await store.create("leads", { ...lead, status: "new" });
    expect((await post(`/api/admin/leads/${row.id}/reply`, { subject: "Re: hi", message: "Hello" })).status).toBe(401);
    const cookie = ((await post("/api/auth/login", { email: "a@x.test", password: "Bootstrap-Password-123" })).headers.get("set-cookie") ?? "").split(";")[0] ?? "";
    const res = await post(`/api/admin/leads/${row.id}/reply`, { subject: "Re: hi", message: "Hello" }, cookie);
    expect(res.status).toBe(200);
    expect(((await res.json()) as { status: string }).status).toBe("contacted");
    expect(mail).toHaveBeenCalledWith(expect.objectContaining({ to: "lee@example.com", bcc: "admin@novabloomtech.in", subject: "Re: hi" }));
  });
});
