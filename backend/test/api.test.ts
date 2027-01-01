import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import bcrypt from "bcryptjs";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";
import { isPublicAddress, runAudit, type Fetcher } from "../src/audit.js";
import { seedContent } from "../src/seedData.js";
import { createMemoryStore, type Store } from "../src/store.js";

const H = { "X-Requested-With": "novabloom" };
let store: Store;
let mail: ReturnType<typeof vi.fn>;
let app: ReturnType<typeof createApp>;
const GOOD = '<html lang="en"><head><title>Acme plumbing in Leeds | Acme</title><meta name="description" content="Acme fixes boilers, leaks and heating across Leeds with same-day call-outs and fixed prices you can trust."><meta name="viewport" content="width=device-width"><link rel="canonical" href="https://acme.test/"><meta property="og:title" content="a"><meta property="og:description" content="b"><meta property="og:image" content="c"><script type="application/ld+json">{"@type":"Organization"}</script></head><body><h1>Plumbing</h1><h2>Why us?</h2><img src="a.jpg" alt="van"></body></html>';
const fetcher: Fetcher = async (url) => (url.endsWith("robots.txt") || url.endsWith("sitemap.xml") ? { status: 200, body: "ok", headers: {}, ms: 5, finalUrl: url } : { status: 200, body: GOOD, headers: {}, ms: 120, finalUrl: "https://acme.test/" });
const until = async (fn: () => Promise<boolean>) => { for (let i = 0; i < 50; i++) { if (await fn()) return; await new Promise((r) => setTimeout(r, 20)); } };

async function login(email: string, password: string) {
  const agent = request.agent(app);
  const res = await agent.post("/api/auth/login").set(H).send({ email, password });
  return { agent, res };
}

beforeEach(async () => {
  store = createMemoryStore();
  mail = vi.fn().mockResolvedValue(undefined);
  app = createApp(store, mail, { fetcher, uploadDir: fs.mkdtempSync(path.join(os.tmpdir(), "nb-up-")) });
  await store.create("users", { full_name: "Ada Admin", email: "ada@test.example", password_hash: await bcrypt.hash("correct-horse-battery", 4), role: "admin", status: "active", is_main: 1 });
  await store.create("users", { full_name: "Ed Editor", email: "ed@test.example", password_hash: await bcrypt.hash("correct-horse-battery", 4), role: "editor", status: "active", is_main: 0 });
});

describe("contact form", () => {
  const valid = { name: "Sam", email: "sam@example.com", message: "Hello", service: "Web Development" };
  it("creates a lead with status new and sends two emails", async () => {
    const res = await request(app).post("/api/leads").set(H).send(valid);
    expect(res.status).toBe(201);
    const leads = await store.list("leads");
    expect(leads).toHaveLength(1);
    expect(leads[0]?.status).toBe("new");
    expect(mail).toHaveBeenCalledTimes(2);
  });
  it("returns field errors for invalid input", async () => {
    const res = await request(app).post("/api/leads").set(H).send({ name: "", email: "nope", message: "" });
    expect(res.status).toBe(422);
    expect(Object.keys(res.body.fields)).toEqual(expect.arrayContaining(["name", "email", "message"]));
  });
  it("silently drops honeypot submissions", async () => {
    const res = await request(app).post("/api/leads").set(H).send({ ...valid, hp: "bot" });
    expect(res.status).toBe(201);
    expect(await store.list("leads")).toHaveLength(0);
  });
  it("rejects requests without the CSRF header", async () => {
    expect((await request(app).post("/api/leads").send(valid)).status).toBe(403);
  });
});

describe("audit and newsletter", () => {
  it("queues an audit request and rejects non-http URLs", async () => {
    const ok = await request(app).post("/api/audits").set(H).send({ website_url: "https://example.com", email: "a@example.com", name: "A" });
    expect(ok.status).toBe(201);
    await until(async () => (await store.list("audit_requests"))[0]?.status === "done");
    expect((await store.list("audit_requests"))[0]?.status).toBe("done");
    const bad = await request(app).post("/api/audits").set(H).send({ website_url: "ftp://example.com", email: "a@example.com", name: "A" });
    expect(bad.status).toBe(422);
  });
  it("double opt-in: subscribes unconfirmed, then confirms by token, once", async () => {
    await request(app).post("/api/subscribers").set(H).send({ email: "New@Example.com" });
    const sub = (await store.list("newsletter_subscribers"))[0];
    expect(sub?.email).toBe("new@example.com");
    expect(sub?.confirmed).toBe(0);
    const token = sub?.token as string;
    expect((await request(app).post("/api/subscribers/confirm").set(H).send({ token })).status).toBe(200);
    expect((await store.list("newsletter_subscribers"))[0]?.confirmed).toBe(1);
    expect((await request(app).post("/api/subscribers/confirm").set(H).send({ token })).status).toBe(404);
  });
});

describe("auth", () => {
  it("logs in, sets an httpOnly cookie and never returns the password hash", async () => {
    const { res } = await login("ada@test.example", "correct-horse-battery");
    expect(res.status).toBe(200);
    expect(res.headers["set-cookie"]?.[0]).toMatch(/HttpOnly/i);
    expect(JSON.stringify(res.body)).not.toContain("password_hash");
  });
  it("rejects wrong passwords and unknown users with the same message", async () => {
    const a = await login("ada@test.example", "wrong");
    const b = await login("ghost@test.example", "wrong");
    expect(a.res.status).toBe(401);
    expect(a.res.body.error).toBe(b.res.body.error);
  });
  it("blocks admin routes when signed out", async () => {
    expect((await request(app).get("/api/admin/leads")).status).toBe(401);
  });
});

describe("admin permissions and CRUD", () => {
  it("lets an editor manage content but not leads or users", async () => {
    const { agent } = await login("ed@test.example", "correct-horse-battery");
    const created = await agent.post("/api/admin/services").set(H).send({ name: "SEO", slug: "seo" });
    expect(created.status).toBe(201);
    expect((await agent.get("/api/admin/leads")).status).toBe(200);
    expect((await agent.patch("/api/admin/leads/1").set(H).send({ status: "won" })).status).toBe(403);
    expect((await agent.get("/api/admin/users")).status).toBe(403);
  });
  it("lets an admin update lead status and rejects invalid statuses", async () => {
    const lead = await store.create("leads", { name: "L", email: "l@example.com", status: "new" });
    const { agent } = await login("ada@test.example", "correct-horse-battery");
    expect((await agent.patch(`/api/admin/leads/${lead.id}`).set(H).send({ status: "won" })).body.status).toBe("won");
    expect((await agent.patch(`/api/admin/leads/${lead.id}`).set(H).send({ status: "bogus" })).status).toBe(422);
  });
  it("deletes records, 404s on missing ones, and protects the own account", async () => {
    const { agent } = await login("ada@test.example", "correct-horse-battery");
    const svc = await store.create("services", { name: "X", slug: "x" });
    expect((await agent.delete(`/api/admin/services/${svc.id}`).set(H)).status).toBe(200);
    expect((await agent.delete(`/api/admin/services/${svc.id}`).set(H)).status).toBe(404);
    expect((await agent.delete("/api/admin/users/1").set(H)).status).toBe(409);
  });
  it("invites a user without leaking the hash and emails the invite", async () => {
    const { agent } = await login("ada@test.example", "correct-horse-battery");
    const res = await agent.post("/api/admin/users").set(H).send({ full_name: "New Person", email: "new@test.example", role: "editor" });
    expect(res.status).toBe(201);
    expect(res.body.password_hash).toBeUndefined();
    expect(mail).toHaveBeenCalled();
    expect((await agent.get("/api/admin/users")).body.every((u: Record<string, unknown>) => !("password_hash" in u))).toBe(true);
  });
  it("restricts user management to the main admin and enforces read-only viewer access", async () => {
    const { agent: mainAgent } = await login("ada@test.example", "correct-horse-battery");
    const subRes = await mainAgent.post("/api/admin/users").set(H).send({ full_name: "Sub Admin", email: "sub@test.example", role: "admin", password: "sub-admin-pass-123" });
    expect(subRes.status).toBe(201);
    const viewRes = await mainAgent.post("/api/admin/users").set(H).send({ full_name: "View User", email: "view@test.example", role: "viewer", password: "viewer-pass-123" });
    expect(viewRes.status).toBe(201);

    const { agent: subAgent } = await login("sub@test.example", "sub-admin-pass-123");
    expect((await subAgent.get("/api/admin/users")).status).toBe(200);
    expect((await subAgent.post("/api/admin/users").set(H).send({ full_name: "Blocked", email: "blk@test.example", role: "viewer", password: "blocked-pass-123" })).status).toBe(403);

    const { agent: viewAgent } = await login("view@test.example", "viewer-pass-123");
    expect((await viewAgent.get("/api/admin/leads")).status).toBe(200);
    expect((await viewAgent.get("/api/admin/services")).status).toBe(200);
    expect((await viewAgent.post("/api/admin/services").set(H).send({ name: "Nope", slug: "nope" })).status).toBe(403);
    expect((await viewAgent.get("/api/admin/users")).status).toBe(403);
  });
  it("reports dashboard stats", async () => {
    await store.create("leads", { name: "L", email: "l@example.com", status: "new" });
    const { agent } = await login("ada@test.example", "correct-horse-battery");
    const res = await agent.get("/api/admin/stats");
    expect(res.body.leads).toBe(1);
    expect(res.body.leadsByStatus.new).toBe(1);
  });
});

describe("audit engine", () => {
  it("scores a well-optimised page highly and emails the report", async () => {
    await request(app).post("/api/audits").set(H).send({ website_url: "https://acme.test", email: "a@example.com", name: "Ann" });
    await until(async () => (await store.list("audit_requests"))[0]?.status === "done");
    const row = (await store.list("audit_requests"))[0] as Record<string, unknown>;
    expect(Number(row.score)).toBeGreaterThanOrEqual(90);
    expect(mail.mock.calls.some(([m]) => m.to === "a@example.com" && /audit/i.test(m.subject))).toBe(true);
  });
  it("marks the audit failed when the site cannot be fetched", async () => {
    const bad = createApp(store, mail, { fetcher: async () => { throw new Error("boom"); } });
    await request(bad).post("/api/audits").set(H).send({ website_url: "https://down.test", email: "a@example.com", name: "Ann" });
    await until(async () => (await store.list("audit_requests"))[0]?.status === "failed");
    expect((await store.list("audit_requests"))[0]?.status).toBe("failed");
  });
  it("finds problems on a bare page", async () => {
    const r = await runAudit("https://bare.test", async (u) => ({ status: 200, body: "<html><body>hi</body></html>", headers: {}, ms: 10, finalUrl: u }));
    expect(r.score).toBeLessThan(50);
    expect(r.checks.find((c) => c.id === "title")?.status).toBe("fail");
    expect(r.quickWins.length).toBeGreaterThan(0);
  });
  it("blocks private and loopback addresses (SSRF guard)", () => {
    for (const a of ["127.0.0.1", "10.1.2.3", "192.168.0.5", "169.254.169.254", "::1", "::ffff:127.0.0.1", "fd00::1"]) expect(isPublicAddress(a)).toBe(false);
    expect(isPublicAddress("93.184.216.34")).toBe(true);
  });
  it("lets an admin re-run an audit", async () => {
    const a = await store.create("audit_requests", { website_url: "https://acme.test", email: "a@example.com", name: "Ann", status: "failed" });
    const { agent } = await login("ada@test.example", "correct-horse-battery");
    const res = await agent.post(`/api/admin/audits/${a.id}/run`).set(H);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("done");
  });
});

describe("public content, tracking and settings", () => {
  it("serves only visible and published content plus public settings", async () => {
    await seedContent(store);
    await store.create("blog_posts", { title: "Secret", slug: "secret", category: "SEO", status: "draft", content: "x" });
    await store.setSettings({ site_name: "NovaBloom", notify_leads: "1" });
    const res = await request(app).get("/api/public/content");
    expect(res.status).toBe(200);
    expect(res.body.posts.some((p: { slug: string }) => p.slug === "secret")).toBe(false);
    expect(res.body.services).toHaveLength(4);
    expect(res.body.settings.site_name).toBe("NovaBloom");
    expect(res.body.settings.notify_leads).toBeUndefined();
  });
  it("starts without fictional clients, reviews or partner badges on the public site", async () => {
    await seedContent(store);
    const body = (await request(app).get("/api/public/content")).body;
    expect(body.projects).toEqual([]);
    expect(body.testimonials).toEqual([]);
    expect(body.lists.filter((x: { group_name: string }) => x.group_name === "trusted")).toEqual([]);
    expect(JSON.stringify(body.lists)).not.toContain("Google Partner");
    expect(await store.list("portfolio")).toHaveLength(6); // still in the admin panel
  });
  it("serves every admin-managed content list and hides what is switched off", async () => {
    await seedContent(store);
    const { agent } = await login("ada@test.example", "correct-horse-battery");
    for (const [path, row, key] of [["faqs", { group_name: "G", question: "Q?", answer: "A", visible: 0 }, "faqs"], ["numbers", { group_name: "home", value: "1", label: "L", visible: 0 }, "stats"], ["team", { name: "Hidden", visible: 0 }, "team"], ["jobs", { title: "Hidden role", visible: 0 }, "jobs"], ["lists", { group_name: "tools", title: "Hidden tool", visible: 0 }, "lists"]] as const) {
      const made = await agent.post(`/api/admin/${path}`).set(H).send(row);
      expect(made.status).toBe(201);
      const pub = (await request(app).get("/api/public/content")).body[key] as Record<string, unknown>[];
      expect(pub.length).toBeGreaterThan(0);
      expect(pub.some((r) => Object.values(r).includes(made.body.id) && r.id === made.body.id)).toBe(false);
    }
    const body = (await request(app).get("/api/public/content")).body;
    expect(new Set(body.packages.map((p: { group_name: string }) => p.group_name))).toEqual(new Set(["Web Development", "SEO & AEO", "Social Media Management", "Bundles", "Brand Kit Design"]));
  });
  it("tracks page views and reports them in analytics", async () => {
    await request(app).post("/api/public/track").set(H).send({ path: "/pricing" });
    await request(app).post("/api/public/track").set(H).send({ path: "/pricing" });
    await request(app).post("/api/public/track").set(H).send({ path: "/admin" });
    const { agent } = await login("ada@test.example", "correct-horse-battery");
    const res = await agent.get("/api/admin/analytics?days=7");
    expect(res.body.totals.views).toBe(2);
    expect(res.body.topPages[0]).toEqual({ path: "/pricing", views: 2 });
    expect(res.body.series).toHaveLength(7);
  });
  it("sends a reply to a lead from the panel, with a copy to the admin mailbox", async () => {
    const lead = await store.create("leads", { name: "Lee", email: "lee@example.com", message: "Need <b>a</b> site", status: "new" });
    const on = createApp(store, mail, { fetcher, mailConfigured: true });
    const signIn = async (server: typeof app, email: string) => { const a = request.agent(server); await a.post("/api/auth/login").set(H).send({ email, password: "correct-horse-battery" }); return a; };
    const agent = await signIn(on, "ada@test.example");
    const url = `/api/admin/leads/${lead.id}/reply`;
    expect((await agent.post(url).set(H).send({ subject: "Re: hi", message: "" })).status).toBe(422);
    expect((await agent.post("/api/admin/leads/9999/reply").set(H).send({ subject: "Re: hi", message: "Hi" })).status).toBe(404);
    const ok = await agent.post(url).set(H).send({ subject: "Re: hi", message: "Hi Lee,\n<script>x</script>" });
    expect(ok.status).toBe(200);
    expect(ok.body.status).toBe("contacted");
    const m = mail.mock.calls.at(-1)?.[0];
    expect(m).toMatchObject({ to: "lee@example.com", bcc: "admin@novabloomtech.in", replyTo: "admin@novabloomtech.in", subject: "Re: hi" });
    expect(m.html).toContain("&lt;script&gt;");
    expect(m.html).not.toContain("<script>");
    expect(m.html).toContain("Need &lt;b&gt;a&lt;/b&gt; site");
    mail.mockRejectedValueOnce(new Error("SMTP AUTH failed (535): bad"));
    const bad = await agent.post(url).set(H).send({ subject: "Re: hi", message: "Again" });
    expect(bad.status).toBe(502);
    expect(bad.body.error).toContain("password");
    expect((await (await signIn(on, "ed@test.example")).post(url).set(H).send({ subject: "Re: hi", message: "Hi" })).status).toBe(403);
    const off = createApp(store, mail, { fetcher, mailConfigured: false });
    expect((await (await signIn(off, "ada@test.example")).post(url).set(H).send({ subject: "Re: hi", message: "Hi" })).status).toBe(400);
  });
  it("mutes lead emails when settings turn them off", async () => {
    await store.setSettings({ notify_leads: "0", auto_reply: "0" });
    await request(app).post("/api/leads").set(H).send({ name: "Sam", email: "sam@example.com", message: "Hi" });
    expect(mail).not.toHaveBeenCalled();
  });
  it("saves only known settings and normalises toggles", async () => {
    const { agent } = await login("ada@test.example", "correct-horse-battery");
    expect((await agent.put("/api/admin/settings").set(H).send({ evil: "1" })).status).toBe(422);
    expect((await agent.put("/api/admin/settings").set(H).send({ maintenance_mode: "yes" })).status).toBe(200);
    expect((await store.getSettings()).maintenance_mode).toBe("0");
  });
});

describe("password reset, change and CSV export", () => {
  it("resets a password with a one-time emailed token", async () => {
    await request(app).post("/api/auth/forgot").set(H).send({ email: "ada@test.example" });
    const text = String(mail.mock.calls.at(-1)?.[0].text);
    const token = /token=([a-f0-9]+)/.exec(text)?.[1] as string;
    expect((await request(app).post("/api/auth/reset").set(H).send({ token, password: "short" })).status).toBe(422);
    expect((await request(app).post("/api/auth/reset").set(H).send({ token, password: "a-brand-new-password" })).status).toBe(200);
    expect((await request(app).post("/api/auth/reset").set(H).send({ token, password: "another-password-1" })).status).toBe(400);
    expect((await login("ada@test.example", "a-brand-new-password")).res.status).toBe(200);
  });
  it("answers forgot-password the same for unknown emails and sends nothing", async () => {
    const res = await request(app).post("/api/auth/forgot").set(H).send({ email: "nobody@test.example" });
    expect(res.status).toBe(200);
    expect(mail).not.toHaveBeenCalled();
  });
  it("changes the signed-in user's password only with the right current one", async () => {
    const { agent } = await login("ed@test.example", "correct-horse-battery");
    expect((await agent.post("/api/auth/password").set(H).send({ current: "wrong-password-x", next: "brand-new-password" })).status).toBe(400);
    expect((await agent.post("/api/auth/password").set(H).send({ current: "correct-horse-battery", next: "brand-new-password" })).status).toBe(200);
    expect((await login("ed@test.example", "brand-new-password")).res.status).toBe(200);
  });
  it("exports CSV with formula injection neutralised and secrets removed", async () => {
    await store.create("leads", { name: "=HYPERLINK(\"x\")", email: "a@example.com", message: "hi", status: "new" });
    const { agent } = await login("ada@test.example", "correct-horse-battery");
    const res = await agent.get("/api/admin/leads/export.csv");
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toContain("text/csv");
    expect(res.text).toContain("\"'=HYPERLINK");
    const users = await agent.get("/api/admin/users/export.csv");
    expect(users.text).not.toContain("password_hash");
    expect(users.text).not.toContain("reset_token");
  });
  it("blocks editors from exporting subscribers", async () => {
    const { agent } = await login("ed@test.example", "correct-horse-battery");
    expect((await agent.get("/api/admin/subscribers/export.csv")).status).toBe(403);
  });
});

describe("image uploads", () => {
  const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(64)]);
  it("stores a real image and serves it with safe headers", async () => {
    const { agent } = await login("ed@test.example", "correct-horse-battery");
    const up = await agent.post("/api/admin/uploads").set(H).set("Content-Type", "image/png").send(png);
    expect(up.status).toBe(201);
    expect(up.body.url).toMatch(/^\/api\/uploads\/[a-f0-9]{24}\.png$/);
    const got = await request(app).get(up.body.url);
    expect(got.status).toBe(200);
    expect(got.headers["content-type"]).toBe("image/png");
    expect(got.headers["x-content-type-options"]).toBe("nosniff");
  });
  it("refuses signed-out uploads, fake images, svg and path tricks", async () => {
    expect((await request(app).post("/api/admin/uploads").set(H).set("Content-Type", "image/png").send(png)).status).toBe(401);
    const { agent } = await login("ed@test.example", "correct-horse-battery");
    expect((await agent.post("/api/admin/uploads").set(H).set("Content-Type", "image/png").send(Buffer.from("<script>alert(1)</script>"))).status).toBe(422);
    expect((await agent.post("/api/admin/uploads").set(H).set("Content-Type", "image/svg+xml").send(Buffer.from("<svg onload=alert(1)/>"))).status).toBe(415);
    expect((await agent.post("/api/admin/uploads").set("Content-Type", "image/png").send(png)).status).toBe(403);
    expect((await request(app).get("/api/uploads/..%2f..%2fpackage.json")).status).toBe(404);
  });
});

describe("unsubscribe, public audit report, media and html email", () => {
  it("unsubscribes with the private token and rejects guesses", async () => {
    await request(app).post("/api/subscribers").set(H).send({ email: "reader@example.com" });
    const sub = await store.findBy("newsletter_subscribers", "email", "reader@example.com");
    expect(String(sub?.unsub_token)).toHaveLength(48);
    expect((await request(app).post("/api/subscribers/unsubscribe").set(H).send({ token: "nope" })).status).toBe(404);
    expect((await request(app).post("/api/subscribers/unsubscribe").set(H).send({ token: sub?.unsub_token })).status).toBe(200);
    expect(await store.findBy("newsletter_subscribers", "email", "reader@example.com")).toBeFalsy();
    expect(mail.mock.calls[0]?.[0].html).toContain("Confirm subscription");
  });
  it("shows an audit report only to the holder of its token, and mails an html version", async () => {
    await request(app).post("/api/audits").set(H).send({ name: "Sam", email: "sam@example.com", website_url: "https://acme.example" });
    await until(async () => (await store.list("audit_requests")).some((a) => a.status === "done"));
    const row = (await store.list("audit_requests"))[0];
    const res = await request(app).get(`/api/public/audit/${String(row?.report_token)}`);
    expect(res.status).toBe(200);
    expect(res.body.score).toBeGreaterThan(0);
    expect(res.body.email).toBeUndefined();
    expect(res.headers["x-robots-tag"]).toContain("noindex");
    expect((await request(app).get("/api/public/audit/aaaaaaaaaaaaaaaaaaaa")).status).toBe(404);
    expect(mail.mock.calls.some((c) => String(c[0].html).includes("/audit/"))).toBe(true);
  });
  it("lists and deletes uploaded images for admins only", async () => {
    const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(32)]);
    expect((await request(app).get("/api/admin/uploads")).status).toBe(401);
    const { agent } = await login("ed@test.example", "correct-horse-battery");
    const up = await agent.post("/api/admin/uploads").set(H).set("Content-Type", "image/png").send(png);
    const list = await agent.get("/api/admin/uploads");
    expect(list.body.map((f: { url: string }) => f.url)).toContain(up.body.url);
    const name = String(up.body.url).split("/").pop();
    expect((await agent.delete(`/api/admin/uploads/${name}`).set(H)).status).toBe(200);
    expect((await agent.delete("/api/admin/uploads/..%2f..%2fpackage.json").set(H)).status).toBe(404);
  });
});
