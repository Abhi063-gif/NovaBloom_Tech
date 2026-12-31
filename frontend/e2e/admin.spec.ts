import { expect, test } from "@playwright/test";
import { E2E_PASSWORD } from "../playwright.config";

test.beforeEach(async ({ page }) => { await page.addInitScript(() => localStorage.setItem("nb_consent", "essential")); });

async function login(page: import("@playwright/test").Page, email = "admin@novabloom.example", password = E2E_PASSWORD) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  if (password === E2E_PASSWORD) await expect(page).toHaveURL(/\/admin$/);
}

test("admin routes redirect to login when signed out", async ({ page }) => {
  await page.goto("/admin/leads");
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test("admin login rejects a wrong password", async ({ page }) => {
  await login(page, "admin@novabloom.example", "wrong-password-123");
  await expect(page.locator("form [role=alert]")).toContainText("incorrect");
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test("admin can sign in, see the dashboard and sign out", async ({ page }) => {
  await login(page);
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test("admin manages a lead: status update, then delete with confirmation", async ({ page, request, isMobile }) => {
  const email = `lead${Date.now()}@example.com`;
  await request.post("/api/leads", { headers: { "X-Requested-With": "novabloom" }, data: { name: "Playwright Lead", email, message: "Hi" } });
  await login(page);
  await page.goto("/admin/leads");
  const row = page.getByRole("row", { name: /Playwright Lead/ }).first();
  await expect(row).toBeVisible();
  await row.getByRole("button", { name: "Edit" }).click();
  await page.getByLabel("Status").selectOption("contacted");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("row", { name: /Playwright Lead.*contacted/ }).first()).toBeVisible();
  await page.getByRole("row", { name: /Playwright Lead/ }).first().getByRole("button", { name: "Delete" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("cannot be undone");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page.getByRole("row", { name: /Playwright Lead/ }).first().getByRole("button", { name: "Delete" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("row", { name: new RegExp(email) })).toHaveCount(0);
  if (isMobile) await expect(page.getByRole("navigation", { name: "Admin tabs" })).toBeVisible();
});

test("admin creates a service from the add form", async ({ page }) => {
  await login(page);
  await page.goto("/admin/services");
  await page.getByRole("button", { name: "+ Add service" }).click();
  const name = `E2E Service ${Date.now()}`;
  await page.getByLabel("Service name").fill(name);
  await page.getByLabel("Slug").fill(`e2e-${Date.now()}`);
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("row", { name: new RegExp(name) })).toBeVisible();
});

test("editor is view-only on leads and cannot see user management", async ({ page }) => {
  await login(page, "editor@novabloom.example");
  await page.goto("/admin/leads");
  await expect(page.getByRole("main").getByText("View only", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: /Add lead/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Users & roles" })).toHaveCount(0);
});

test("admin mobile: slide-out menu opens", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await login(page);
  await page.getByRole("button", { name: "More" }).click();
  await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
});

test("admin pages do not overflow horizontally", async ({ page }) => {
  await login(page);
  for (const p of ["/admin", "/admin/leads", "/admin/posts", "/admin/analytics", "/admin/settings"]) {
    await page.goto(p);
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  }
});
