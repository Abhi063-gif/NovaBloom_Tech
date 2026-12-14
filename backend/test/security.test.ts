import http from "node:http";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";
import { createSafeFetcher, runAudit, type Fetcher } from "../src/audit.js";
import { createMemoryStore, type Store } from "../src/store.js";

const H = { "X-Requested-With": "novabloom" };
const PW = "correct-horse-battery";
let store: Store;
let mail: ReturnType<typeof vi.fn>;
let app: ReturnType<typeof createApp>;
const quiet: Fetcher = async (u) => ({ status: 200, body: "<html></html>", headers: {}, ms: 1, finalUrl: u });

async function login(email = "ada@test.example") {
  const agent = request.agent(app);
  await agent.post("/api/auth/login").set(H).send({ email, password: PW });
  return agent;
}

beforeEach(async () => {
  store = createMemoryStore();
  mail = vi.fn().mockResolvedValue(undefined);
  app = createApp(store, mail, { fetcher: quiet });
  await store.create("users", { full_name: "Ada", email: "ada@test.example", password_hash: await bcrypt.hash(PW, 4), role: "admin", status: "active", is_main: 1 });
  await store.create("users", { full_name: "Ed", email: "ed@test.example", password_hash: await bcrypt.hash(PW, 4), role: "editor", status: "active", is_main: 0 });
});

describe("injection", () => {
  const sqli = ["' OR '1'='1", "admin@test.example' --", "1; DROP TABLE users; --", "\" OR \"\"=\"", "' UNION SELECT password_hash FROM users --"];
  it("login cannot be bypassed with SQL injection payloads", async () => {
    for (const p of sqli) {
      expect((await request(app).post("/api/auth/login").set(H).send({ email: p, password: p })).status).toBeGreaterThanOrEqual(401);
      expect((await request(app).post("/api/auth/login").set(H).send({ email: "ada@test.example", password: p })).status).toBe(401);
    }
  });
  it("NoSQL-style operator objects are rejected, not evaluated", async () => {
    const res = await request(app).post("/api/auth/login").set(H).send({ email: { $ne: "" }, password: { $ne: "" } });
    expect(res.status).toBe(422);
  });
  it("injection strings are stored inert and returned as data", async () => {
    await request(app).post("/api/leads").set(H).send({ name: "<script>alert(1)</script>", email: "x@example.com", message: "'; DROP TABLE leads; --" });
    expect((await store.list("leads"))).toHaveLength(1);
    const res = await (await login()).get("/api/admin/leads");
    expect(res.headers["content-type"]).toContain("application/json");
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.body[0].name).toBe("<script>alert(1)</script>");
  });
  it("unknown resource names and traversal attempts are 404, not file reads", async () => {
    const a = await login();
    for (const p of ["/api/admin/users;DROP", "/api/admin/..%2f..%2fetc%2fpasswd", "/api/admin/%00", "/api/../../etc/passwd", "/api/admin/leads/1%27%20OR%201=1"]) {
      expect([400, 404, 422]).toContain((await a.get(p)).status);
    }
  });
  it("prototype pollution payloads do not change behaviour", async () => {
    await request(app).post("/api/leads").set(H).set("Content-Type", "application/json").send('{"name":"a","email":"a@example.com","message":"m","__proto__":{"isAdmin":true},"constructor":{"prototype":{"x":1}}}');
    expect(({} as Record<string, unknown>).isAdmin).toBeUndefined();
    const a = await login();
    expect((await a.put("/api/admin/settings").set(H).send({ __proto__: { x: "1" }, evil: "1" })).status).toBe(422);
  });
});

describe("authentication and sessions", () => {
  const routes: [string, string][] = [["get", "/api/admin/stats"], ["get", "/api/admin/leads"], ["get", "/api/admin/users"], ["get", "/api/admin/settings"], ["put", "/api/admin/settings"], ["get", "/api/admin/analytics"], ["get", "/api/admin/leads/export.csv"], ["post", "/api/admin/audits/1/run"], ["delete", "/api/admin/leads/1"], ["get", "/api/auth/me"], ["post", "/api/auth/password"]];
  it("every admin and session route rejects anonymous callers", async () => {
    for (const [m, p] of routes) {
      const res = await (request(app) as unknown as Record<string, (u: string) => request.Test>)[m]?.(p).set(H).send({});
      expect(res?.status, `${m} ${p}`).toBe(401);
    }
  });
  it("rejects forged, unsigned, expired and wrongly-signed tokens", async () => {
    const payload = { id: 1, role: "admin" };
    const none = `${Buffer.from('{"alg":"none","typ":"JWT"}').toString("base64url")}.${Buffer.from(JSON.stringify(payload)).toString("base64url")}.`;
    const wrong = jwt.sign(payload, "attacker-secret-attacker-secret-1234");
    const expired = jwt.sign(payload, process.env.JWT_SECRET as string, { expiresIn: -10 });
    for (const t of [none, wrong, expired, "garbage", ""]) expect((await request(app).get("/api/admin/stats").set("Cookie", `nb_session=${t}`)).status).toBe(401);
  });
  it("a valid token cannot escalate role: the role comes from the database", async () => {
    const editorToken = jwt.sign({ id: 2, role: "admin" }, process.env.JWT_SECRET as string);
    const res = await request(app).get("/api/admin/users").set("Cookie", `nb_session=${editorToken}`);
    expect(res.status).toBe(403);
  });
  it("disabling a user immediately kills their session", async () => {
    const a = await login("ed@test.example");
    expect((await a.get("/api/admin/stats")).status).toBe(200);
    await store.update("users", 2, { status: "hidden" });
    expect((await a.get("/api/admin/stats")).status).toBe(401);
  });
  it("session cookie is HttpOnly and SameSite=Strict", async () => {
    const res = await request(app).post("/api/auth/login").set(H).send({ email: "ada@test.example", password: PW });
    const c = String(res.headers["set-cookie"]);
    expect(c).toMatch(/HttpOnly/i);
    expect(c).toMatch(/SameSite=Strict/i);
  });
  it("does not reveal which emails exist", async () => {
    const a = await request(app).post("/api/auth/login").set(H).send({ email: "ada@test.example", password: "wrong-wrong-wrong" });
    const b = await request(app).post("/api/auth/login").set(H).send({ email: "ghost@test.example", password: "wrong-wrong-wrong" });
    expect(a.status).toBe(b.status);
    expect(a.body).toEqual(b.body);
  });
  it("throttles brute-force login attempts", async () => {
    const codes: number[] = [];
    for (let i = 0; i < 40; i++) codes.push((await request(app).post("/api/auth/login").set(H).send({ email: "ada@test.example", password: `guess-${i}-guess` })).status);
    expect(codes).toContain(429);
  });
  it("reset tokens are stored hashed, single-use and expire", async () => {
    await request(app).post("/api/auth/forgot").set(H).send({ email: "ada@test.example" });
    const token = /token=([a-f0-9]+)/.exec(String(mail.mock.calls.at(-1)?.[0].text))?.[1] as string;
    expect(String((await store.get("users", 1))?.reset_token)).not.toBe(token);
    expect((await request(app).post("/api/auth/reset").set(H).send({ token: "0".repeat(64), password: "a-brand-new-password" })).status).toBe(400);
    await store.update("users", 1, { reset_expires: Date.now() - 1000 });
    expect((await request(app).post("/api/auth/reset").set(H).send({ token, password: "a-brand-new-password" })).status).toBe(400);
  });
});

describe("authorisation and data exposure", () => {
  it("editors cannot touch leads, users, subscribers or settings", async () => {
    const a = await login("ed@test.example");
    const lead = await store.create("leads", { name: "L", email: "l@example.com", message: "m", status: "new" });
    expect((await a.patch(`/api/admin/leads/${lead.id}`).set(H).send({ status: "won" })).status).toBe(403);
    expect((await a.delete(`/api/admin/leads/${lead.id}`).set(H)).status).toBe(403);
    expect((await a.post("/api/admin/users").set(H).send({ full_name: "X", email: "x@example.com", role: "admin" })).status).toBe(403);
    expect((await a.patch("/api/admin/users/2").set(H).send({ role: "admin" })).status).toBe(403);
    expect((await a.get("/api/admin/subscribers")).status).toBe(403);
    expect((await a.put("/api/admin/settings").set(H).send({ site_name: "pwned" })).status).toBe(403);
    expect((await store.get("users", 2))?.role).toBe("editor");
  });
  it("never returns password hashes or reset tokens anywhere", async () => {
    await request(app).post("/api/auth/forgot").set(H).send({ email: "ada@test.example" });
    const a = await login();
    const bodies = [(await a.get("/api/admin/users")).text, (await a.get("/api/auth/me")).text, (await a.get("/api/admin/users/export.csv")).text,
      (await request(app).post("/api/auth/login").set(H).send({ email: "ada@test.example", password: PW })).text, (await request(app).get("/api/public/content")).text];
    for (const b of bodies) { expect(b).not.toMatch(/password_hash|reset_token|reset_expires|\$2[aby]\$/); }
  });
  it("public endpoints never leak leads, subscriber tokens or drafts", async () => {
    await store.create("newsletter_subscribers", { email: "s@example.com", confirmed: 0, token: "SECRETTOKEN", status: "active" });
    await store.create("blog_posts", { title: "Draft", slug: "d", status: "draft", content: "hidden" });
    await store.create("leads", { name: "Private", email: "p@example.com", message: "m", status: "new" });
    const all = (await request(app).get("/api/public/content")).text + (await request(app).get("/api/public/posts")).text;
    for (const s of ["SECRETTOKEN", "Private", "p@example.com", "hidden", "s@example.com"]) expect(all).not.toContain(s);
  });
  it("mass assignment: public forms ignore status, role and id fields", async () => {
    await request(app).post("/api/leads").set(H).send({ name: "A", email: "a@example.com", message: "m", status: "won", id: 999, role: "admin" });
    const lead = (await store.list("leads"))[0];
    expect(lead?.status).toBe("new");
    expect(lead?.id).not.toBe(999);
    await request(app).post("/api/subscribers").set(H).send({ email: "m@example.com", confirmed: 1, status: "active" });
    expect((await store.findBy("newsletter_subscribers", "email", "m@example.com"))?.confirmed).toBe(0);
  });
  it("admins cannot plant a reset token or password hash through PATCH", async () => {
    const a = await login();
    await a.patch("/api/admin/users/2").set(H).send({ password_hash: "x", reset_token: "y", reset_expires: 9999999999999, full_name: "Ed 2" });
    const u = await store.get("users", 2);
    expect(u?.full_name).toBe("Ed 2");
    expect(u?.password_hash).not.toBe("x");
    expect(u?.reset_token ?? "").not.toBe("y");
  });
  it("an admin cannot delete their own account", async () => {
    expect((await (await login()).delete("/api/admin/users/1").set(H)).status).toBe(409);
  });
});

describe("CSRF", () => {
  it("state-changing requests need the custom header, even when signed in", async () => {
    const a = await login();
    for (const [m, p] of [["post", "/api/admin/services"], ["patch", "/api/admin/users/2"], ["delete", "/api/admin/users/2"], ["put", "/api/admin/settings"], ["post", "/api/auth/password"]] as const) {
      expect((await a[m](p).send({})).status, `${m} ${p}`).toBe(403);
      expect((await a[m](p).set("X-Requested-With", "evil").send({})).status).toBe(403);
    }
    expect((await store.get("users", 2))).not.toBeNull();
  });
});

describe("denial of service and crash resistance", () => {
  it("rejects oversized and malformed bodies without crashing", async () => {
    expect((await request(app).post("/api/leads").set(H).send({ name: "a", email: "a@example.com", message: "x".repeat(300_000) })).status).toBe(413);
    expect((await request(app).post("/api/leads").set(H).set("Content-Type", "application/json").send("{bad json")).status).toBe(400);
    expect((await request(app).post("/api/leads").set(H).set("Content-Type", "application/json").send("[".repeat(100_000))).status).toBeGreaterThanOrEqual(400);
    expect((await request(app).post("/api/leads").set(H).send({ name: "a", email: "a@example.com", message: "x".repeat(5000) })).status).toBe(422);
    expect((await request(app).get("/api/health")).status).toBe(200);
  });
  it("survives wrong content types, null bodies and odd methods", async () => {
    for (const ct of ["text/plain", "application/xml", "multipart/form-data; boundary=x"]) await request(app).post("/api/leads").set(H).set("Content-Type", ct).send("a=b");
    await request(app).post("/api/leads").set(H).set("Content-Type", "application/json").send("null");
    await request(app).trace("/api/health");
    expect((await request(app).get("/api/health")).status).toBe(200);
  });
  it("returns a generic 500 without stack traces when storage fails", async () => {
    const broken = createApp({ ...createMemoryStore(), list: async () => { throw new Error("db exploded at C:\\secret\\path"); } } as Store, mail);
    const res = await request(broken).get("/api/public/posts");
    expect(res.status).toBe(500);
    expect(res.text).not.toMatch(/secret|exploded|at .*\.ts/);
    expect((await request(broken).get("/api/health")).status).toBe(200);
  });
  it("handles 300 concurrent mixed requests and stays healthy", async () => {
    const jobs = Array.from({ length: 300 }, (_, i) => i % 3 === 0 ? request(app).get("/api/public/content") : i % 3 === 1 ? request(app).post("/api/public/track").set(H).send({ path: `/p${i}` }) : request(app).post("/api/leads").set(H).send({ nope: i }));
    const res = await Promise.all(jobs);
    expect(res.every((r) => r.status < 500)).toBe(true);
    expect((await request(app).get("/api/health")).status).toBe(200);
  });
  it("hides server technology and sets security headers", async () => {
    const res = await request(app).get("/api/health");
    expect(res.headers["x-powered-by"]).toBeUndefined();
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["strict-transport-security"]).toBeDefined();
    expect(res.headers["x-frame-options"]).toBeDefined();
  });
  it("rejects path-like tracking input", async () => {
    await request(app).post("/api/public/track").set(H).send({ path: "javascript:alert(1)" });
    await request(app).post("/api/public/track").set(H).send({ path: "/" + "a".repeat(500) });
    await request(app).post("/api/public/track").set(H).send({ path: { $gt: "" } });
    expect(await store.viewStats(7)).toHaveLength(0);
  });
});

describe("SSRF through the audit tool", () => {
  const f = createSafeFetcher();
  it("refuses loopback, private, metadata and encoded addresses", async () => {
    for (const u of ["http://127.0.0.1/", "http://localhost/", "http://[::1]/", "http://169.254.169.254/latest/meta-data/", "http://10.0.0.1/", "http://192.168.1.1/", "http://2130706433/", "http://0x7f.0.0.1/", "http://0/", "http://[::ffff:127.0.0.1]/", "file:///etc/passwd", "ftp://example.com/", "http://127.0.0.1:22/"]) {
      await expect(runAudit(u, f), u).rejects.toThrow();
    }
  });
  it("blocks a redirect to an internal address", async () => {
    const internal = http.createServer((_q, r) => r.end("SECRET")).listen(0, "127.0.0.1");
    const redirector = http.createServer((_q, r) => { r.writeHead(302, { Location: `http://127.0.0.1:${(internal.address() as { port: number }).port}/` }); r.end(); }).listen(0, "127.0.0.1");
    await new Promise((r) => setTimeout(r, 50));
    await expect(f(`http://127.0.0.1:${(redirector.address() as { port: number }).port}/`)).rejects.toThrow();
    internal.close(); redirector.close();
  });
  it("audit requests to internal hosts end as failed with no data leaked", async () => {
    const real = createApp(store, mail);
    await request(real).post("/api/audits").set(H).send({ website_url: "http://169.254.169.254/latest/meta-data/", email: "a@example.com", name: "A" });
    for (let i = 0; i < 50 && (await store.list("audit_requests"))[0]?.status === "queued"; i++) await new Promise((r) => setTimeout(r, 20));
    const row = (await store.list("audit_requests"))[0];
    expect(row?.status).toBe("failed");
    expect(String(row?.report)).not.toMatch(/ami-id|instance-id/);
  });
});

describe("CSV export", () => {
  it("neutralises spreadsheet formula injection in every cell", async () => {
    for (const v of ["=cmd|' /C calc'!A0", "+SUM(1+1)", "-2+3", "@SUM(A1)", "\tcmd"]) await store.create("leads", { name: v, email: "a@example.com", message: "m", status: "new" });
    const text = (await (await login()).get("/api/admin/leads/export.csv")).text;
    expect(text).not.toMatch(/"[=+\-@\t]/);
  });
});

describe("audit trail", () => {
  it("records logins, failed logins and admin changes without storing passwords", async () => {
    await request(app).post("/api/auth/login").set(H).send({ email: "ada@test.example", password: "wrong-password-1" });
    const admin = await login();
    expect((await admin.post("/api/admin/faqs").set(H).send({ group_name: "General", question: "Q?", answer: "A." })).status).toBe(201);
    const log = (await admin.get("/api/admin/log")).body as { action: string; resource: string; user_id: number | null }[];
    const actions = log.map((r) => r.action);
    expect(actions).toEqual(expect.arrayContaining(["LOGIN_FAILED", "LOGIN", "POST"]));
    expect(log.find((r) => r.action === "POST")?.resource).toBe("/api/admin/faqs");
    expect(JSON.stringify(log)).not.toContain("wrong-password-1");
  });
  it("only admins can read the audit trail", async () => {
    expect((await request(app).get("/api/admin/log")).status).toBe(401);
    expect((await (await login("ed@test.example")).get("/api/admin/log")).status).toBe(403);
  });
});
