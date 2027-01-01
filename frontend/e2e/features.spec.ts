import { expect, test, type Page } from "@playwright/test";
import { E2E_PASSWORD } from "../playwright.config";

const H = { "X-Requested-With": "novabloom" };

async function login(page: Page) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("admin@novabloom.example");
  await page.getByLabel("Password", { exact: true }).fill(E2E_PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

test("public content API serves the seeded services, posts and settings", async ({ request }) => {
  const data = await (await request.get("/api/public/content")).json();
  expect(data.services.map((s: { slug: string }) => s.slug)).toEqual(expect.arrayContaining(["web-development", "seo-aeo", "social-media"]));
  expect(data.posts.length).toBeGreaterThanOrEqual(3);
  expect(data.settings.site_name).toBe("NovaBloom");
});

test("pricing plans are in rupees and editable from the admin", async ({ page, request }) => {
  const data = await (await request.get("/api/public/content")).json();
  expect(data.packages.length).toBeGreaterThanOrEqual(12);
  expect(data.packages[0].price).toContain("₹");
  await page.addInitScript(() => localStorage.setItem("nb_consent", "essential"));
  await page.goto("/pricing");
  await expect(page.getByText("₹5,000").first()).toBeVisible();
  await expect(page.getByText("$X,XXX")).toHaveCount(0);
  await login(page);
  await page.goto("/admin/packages");
  await expect(page.getByRole("heading", { name: /Pricing plans/ })).toBeVisible();
  await expect(page.getByText("Bloom 360")).toBeVisible();
});

test("cookie settings in the footer reopen the banner", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("nb_consent", "essential"));
  await page.goto("/faq");
  await expect(page.getByRole("region", { name: "Cookie consent" })).toHaveCount(0);
  await page.getByRole("button", { name: "Cookie settings" }).click();
  await expect(page.getByRole("region", { name: "Cookie consent" })).toBeVisible();
});

test("page views are counted unless the visitor chose essential-only", async ({ browser }) => {
  const admin = await browser.newContext();
  const adminPage = await admin.newPage();
  await adminPage.addInitScript(() => localStorage.setItem("nb_consent", "essential"));
  await login(adminPage);
  const before = (await (await adminPage.request.get("/api/admin/analytics?days=7")).json()).totals.views as number;

  const essential = await browser.newContext();
  const p1 = await essential.newPage();
  await p1.addInitScript(() => localStorage.setItem("nb_consent", "essential"));
  await p1.goto("/faq");
  await p1.waitForTimeout(800);
  const mid = (await (await adminPage.request.get("/api/admin/analytics?days=7")).json()).totals.views as number;
  expect(mid).toBe(before);

  const all = await browser.newContext();
  const p2 = await all.newPage();
  await p2.addInitScript(() => localStorage.setItem("nb_consent", "all"));
  await p2.goto("/faq");
  await expect.poll(async () => (await (await adminPage.request.get("/api/admin/analytics?days=7")).json()).totals.views as number).toBeGreaterThan(before);
  await Promise.all([admin.close(), essential.close(), all.close()]);
});

test("contact form records where the lead came from", async ({ page, request }) => {
  await page.addInitScript(() => localStorage.setItem("nb_consent", "essential"));
  const email = `src${Date.now()}@example.com`;
  await page.goto("/contact?utm_source=newsletter");
  await page.getByLabel("Name").fill("Source Person");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Message").fill("Hello");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page).toHaveURL(/thank-you\/contact/);
  const login = await request.post("/api/auth/login", { headers: H, data: { email: "admin@novabloom.example", password: E2E_PASSWORD } });
  expect(login.ok()).toBeTruthy();
  const leads = (await (await request.get("/api/admin/leads")).json()) as { email: string; source: string }[];
  expect(leads.find((l) => l.email === email)?.source).toBe("newsletter");
});

test.describe("admin tools", () => {
  test.beforeEach(async ({ page }) => { await page.addInitScript(() => localStorage.setItem("nb_consent", "essential")); });

  test("forgot-password always confirms and never reveals accounts", async ({ page }) => {
    await page.goto("/admin/forgot");
    await page.getByLabel("Email").fill("nobody@example.com");
    await page.getByRole("button", { name: "Email me a reset link" }).click();
    await expect(page.getByRole("status")).toContainText("reset link is on its way");
  });

  test("reset page rejects an invalid token", async ({ page }) => {
    await page.goto("/admin/reset?token=not-a-real-token-not-a-real-token");
    await page.getByLabel("New password (10+ characters)").fill("a-long-enough-pass");
    await page.getByRole("button", { name: "Set new password" }).click();
    await expect(page.locator("form [role=alert]")).toContainText("invalid or has expired");
  });

  test("login links to password reset", async ({ page }) => {
    await page.goto("/admin/login");
    await page.getByRole("link", { name: "Forgot your password?" }).click();
    await expect(page).toHaveURL(/\/admin\/forgot$/);
  });

  test("settings save toggles and analytics shows live KPIs", async ({ page }) => {
    await login(page);
    await page.goto("/admin/settings");
    await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
    await page.getByLabel("Tagline").fill("Websites that work. Brands that bloom.");
    await page.getByRole("button", { name: "Save settings" }).click();
    await expect(page.getByRole("status").first()).toContainText("Settings saved");
    await page.goto("/admin/analytics");
    await expect(page.getByText("Page views", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "7 days" })).toBeVisible();
  });

  test("admin changes their own password only with the correct current one", async ({ page }) => {
    await login(page);
    await page.goto("/admin/settings");
    await page.getByLabel("Current password").fill("definitely-wrong-1");
    await page.getByLabel("New password (10+ characters)").fill("another-long-pass-1");
    await page.getByRole("button", { name: "Update password" }).click();
    await expect(page.getByText("Current password is incorrect.")).toBeVisible();
  });

  test("audit requests can be run and their report opened; CSV export works", async ({ page, request }) => {
    await request.post("/api/audits", { headers: H, data: { website_url: "http://localhost:3000", email: "aud@example.com", name: "Audit Tester" } });
    await login(page);
    await page.goto("/admin/audits");
    const row = page.getByRole("row", { name: /localhost:3000/ }).first();
    await expect(row).toBeVisible();
    await row.getByRole("button", { name: "Run audit" }).click();
    await expect(page.getByRole("dialog")).toContainText(/could not run|\/ 100/);
    await page.getByRole("button", { name: "Close", exact: true }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
    const csv = await page.request.get("/api/admin/audits/export.csv");
    expect(csv.status()).toBe(200);
    expect(await csv.text()).toContain("website_url");
  });
});

test("each service page shows only its own packages", async ({ page }) => {
  const cases = [
    { path: "/services/web-development", price: "₹5,000", other: "₹10,000" },
    { path: "/services/seo-aeo", price: "₹5,000", other: "₹9,000" },
    { path: "/services/social-media", price: "₹5,999", other: "₹9,000" },
    { path: "/services/brand-kit-design", price: "₹6,999", other: "₹5,000" },
  ];
  for (const c of cases) {
    await page.goto(c.path);
    const section = page.locator("section", { has: page.getByText("Packages", { exact: true }) }).first();
    await expect(section).toContainText(c.price);
    await expect(section).not.toContainText(c.other);
    await expect(section).not.toContainText("Bloom 360");
    await expect(section).not.toContainText("₹24,999");
  }
  await page.goto("/services/web-development");
  await expect(page.getByText("one-time", { exact: false }).first()).toBeVisible();
});

test("cookie preferences panel saves an analytics choice", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Manage" }).click();
  const dialog = page.getByRole("dialog", { name: "Cookie preferences" });
  await expect(dialog.getByLabel("Essential cookies, always on")).toBeDisabled();
  await dialog.getByLabel("Analytics").check();
  await dialog.getByRole("button", { name: "Save choices" }).click();
  await expect(page.getByRole("region", { name: "Cookie consent" })).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("nb_consent"))).toBe("all");
});

test("unsubscribe and audit report pages handle invalid links safely", async ({ page, request }) => {
  await page.addInitScript(() => localStorage.setItem("nb_consent", "essential"));
  await page.goto("/unsubscribe?token=not-a-real-token-123456");
  await page.getByRole("button", { name: "Yes, unsubscribe me" }).click();
  await expect(page.getByText("not valid")).toBeVisible();
  // The report page is a static shell that reads the token in the browser, so the 404 comes from the API and the page explains it.
  const token = "aaaaaaaaaaaaaaaaaaaaaaaa";
  expect((await request.get(`/api/public/audit/${token}`)).status()).toBe(404);
  await page.goto(`/audit/${token}`);
  await expect(page.getByRole("heading", { name: "Audit report not found" })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});
