import { expect, test, type Page } from "@playwright/test";
import { E2E_PASSWORD } from "../playwright.config";
import { resources, type FieldDef } from "../src/admin/resources";

// Every admin screen that can create records: add, see it in the list, edit it, delete it, and confirm the public API reflects it.
const SKIP = new Set(["audits", "users", "settings"]);
const PUBLIC_KEY: Record<string, string> = { services: "services", packages: "packages", faqs: "faqs", numbers: "stats", team: "team", jobs: "jobs", lists: "lists", projects: "projects", reviews: "testimonials", posts: "posts" };

async function login(page: Page) {
  await page.addInitScript(() => localStorage.setItem("nb_consent", "essential"));
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("admin@novabloom.example");
  await page.getByLabel("Password", { exact: true }).fill(E2E_PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

async function fill(page: Page, f: FieldDef, unique: string) {
  const dialog = page.getByRole("dialog");
  if (f.type === "checkbox" || f.type === "select" || f.type === "image") return;
  const box = dialog.getByLabel(f.label, { exact: true });
  if (f.type === "number") return void (await box.fill("3"));
  if (f.type === "email") return void (await box.fill(unique.includes("@") ? unique : `${unique.toLowerCase().replace(/\W/g, "")}@example.com`));
  if (f.name === "slug") return void (await box.fill(unique.toLowerCase().replace(/\W+/g, "-")));
  if (f.name === "status") return;
  await box.fill(unique);
}

for (const def of Object.values(resources)) {
  if (SKIP.has(def.key)) continue;
  test(`admin ${def.key}: add, list, edit, delete`, async ({ page, request }) => {
    test.setTimeout(90_000);
    await login(page);
    await page.goto(`/admin/${def.key}`);
    await expect(page.getByRole("heading", { name: def.title, exact: true })).toBeVisible();

    const first = def.cols[0]?.key ?? "";
    const stamp = def.createFields.find((f) => f.name === first)?.type === "email" ? `e2e${Date.now()}@example.com` : `E2E ${def.key} ${Date.now()}`;
    await page.getByRole("button", { name: `+ Add ${def.singular}` }).click();
    for (const f of def.createFields) await fill(page, f, f.name === first ? stamp : `e2e ${f.name}`);
    await page.getByRole("dialog").getByRole("button", { name: /^(Save|Send invite)$/ }).click();
    await expect(page.locator("p[role=alert]")).toHaveCount(0);
    const row = page.getByRole("row", { name: new RegExp(stamp) });
    await expect(row).toBeVisible();

    // The public site feed carries it (visible-by-default records only).
    const pub = PUBLIC_KEY[def.key];
    if (pub) {
      const body = (await (await request.get("/api/public/content")).json()) as Record<string, Record<string, unknown>[]>;
      const hit = (body[pub] ?? []).some((r) => Object.values(r).includes(stamp));
      const isPublished = def.createFields.some((f) => f.name === "published" || f.name === "visible");
      if (pub !== "posts" && isPublished) expect(hit).toBe(true);
    }

    await row.getByRole("button", { name: "Edit" }).click();
    const firstField = def.editFields.find((f) => f.name === first && f.type !== "email");
    if (firstField) {
      const edited = `${stamp} edited`;
      await page.getByRole("dialog").getByLabel(firstField.label, { exact: true }).fill(edited);
      await page.getByRole("dialog").getByRole("button", { name: "Save changes" }).click();
      await expect(page.getByRole("row", { name: new RegExp(edited) })).toBeVisible();
      await page.getByRole("row", { name: new RegExp(edited) }).getByRole("button", { name: "Delete" }).click();
    } else {
      await page.getByRole("dialog").getByRole("button", { name: "Cancel" }).click();
      await row.getByRole("button", { name: "Delete" }).click();
    }
    await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
    await expect(page.getByRole("row", { name: new RegExp(stamp) })).toHaveCount(0);
  });
}

test("editing a service changes its public page and the footer", async ({ page, request }) => {
  await login(page);
  const list = (await (await page.request.get("/api/admin/services")).json()) as { id: number; slug: string; tagline: string }[];
  const svc = list.find((s) => s.slug === "seo-aeo");
  expect(svc).toBeTruthy();
  const res = await page.request.patch(`/api/admin/services/${svc?.id}`, { data: { tagline: "E2E headline changed" }, headers: { "X-Requested-With": "novabloom" } });
  expect(res.ok()).toBe(true);
  const pub = (await (await request.get("/api/public/content")).json()) as { services: { slug: string; tagline: string }[] };
  expect(pub.services.find((s) => s.slug === "seo-aeo")?.tagline).toBe("E2E headline changed");
  await page.request.patch(`/api/admin/services/${svc?.id}`, { data: { tagline: svc?.tagline }, headers: { "X-Requested-With": "novabloom" } });
});

test("every admin screen loads without errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
  await login(page);
  for (const path of ["", "/analytics", "/leads", "/audits", "/media", "/services", "/packages", "/projects", "/reviews", "/posts", "/faqs", "/numbers", "/team", "/jobs", "/lists", "/subscribers", "/users", "/settings"]) {
    await page.goto(`/admin${path}`);
    await expect(page.locator("main h1, h1").first()).toBeVisible();
    await expect(page.locator("p[role=alert]")).toHaveCount(0);
    await expect(page.getByText("Loading…")).toHaveCount(0, { timeout: 10_000 });
  }
  expect(errors).toEqual([]);
});

test("dashboard counters edit the numbers shown on the home page", async ({ page, request }) => {
  await login(page);
  const panel = page.getByRole("region", { name: "Website counters" });
  await expect(panel).toBeVisible();
  const field = panel.getByLabel("Average organic traffic");
  await field.fill("7");
  await field.locator("xpath=ancestor::li").getByRole("button", { name: "Save" }).click();
  await expect(panel.getByRole("status")).toContainText("Saved");
  const pub = (await (await request.get("/api/public/content")).json()) as { stats: { label: string; value: string }[] };
  expect(pub.stats.find((s) => s.label === "Average organic traffic")?.value).toBe("7");
  await field.fill("0");
  await field.locator("xpath=ancestor::li").getByRole("button", { name: "Save" }).click();
  await expect(panel.getByRole("status")).toContainText("Saved");
});

test("blog post form uploads a cover image that the blog card then shows", async ({ page, request }) => {
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
  await login(page);
  await page.goto("/admin/posts");
  await page.getByRole("button", { name: "+ Add post" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Title", { exact: true }).fill("E2E cover upload");
  await dialog.getByLabel("Slug", { exact: true }).fill("e2e-cover-upload");
  await dialog.getByLabel("Article content").fill("Body text for the upload test.");
  await dialog.locator('input[type="file"]:not([multiple])').setInputFiles({ name: "cover.png", mimeType: "image/png", buffer: png });
  await expect(dialog.getByRole("button", { name: "Replace image" })).toBeVisible();
  await dialog.getByLabel("Status", { exact: true }).selectOption("published");
  await dialog.getByRole("button", { name: /^Save/ }).click();
  await expect(page.getByRole("row", { name: /E2E cover upload/ })).toBeVisible();
  const pub = (await (await request.get("/api/public/content")).json()) as { posts: { slug: string; cover_image: string }[] };
  const cover = pub.posts.find((p) => p.slug === "e2e-cover-upload")?.cover_image ?? "";
  expect(cover).toMatch(/^\/api\/uploads\/[a-f0-9]{24}\.png$/);
  expect((await request.get(cover)).status()).toBe(200);
  await page.getByRole("row", { name: /E2E cover upload/ }).getByRole("button", { name: "Delete" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
});

test("lead drawer shows the full enquiry and moves it through the pipeline", async ({ page, request }) => {
  const made = await request.post("/api/leads", { headers: { "X-Requested-With": "novabloom" }, data: { name: "Drawer Test", email: "drawer@example.com", message: "Please call me about a new site.", service: "Web Development" } });
  expect(made.status()).toBe(201);
  await login(page);
  await page.goto("/admin/leads");
  await page.getByRole("button", { name: "View" }).first().click();
  const drawer = page.getByRole("dialog");
  await expect(drawer.getByText("Please call me about a new site.")).toBeVisible();
  // Replying: the form stays open with the text kept when sending fails, and confirms when it works.
  await drawer.getByRole("button", { name: "Reply by email" }).click();
  await drawer.getByLabel("Your reply").fill("Hello, we can call you tomorrow.");
  await page.route("**/api/admin/leads/*/reply", (r) => r.fulfill({ status: 502, json: { error: "The email could not be sent." } }), { times: 1 });
  await drawer.getByRole("button", { name: "Send reply" }).click();
  await expect(drawer.getByRole("alert")).toHaveText("The email could not be sent.");
  await expect(drawer.getByLabel("Your reply")).toHaveValue("Hello, we can call you tomorrow.");
  let sentBody: Record<string, string> = {};
  await page.route("**/api/admin/leads/*/reply", async (r) => {
    sentBody = r.request().postDataJSON() as Record<string, string>;
    const id = Number(new URL(r.request().url()).pathname.split("/").at(-2));
    await r.fulfill({ json: { id, name: "Drawer Test", email: "drawer@example.com", message: "Please call me about a new site.", service: "Web Development", status: "new", created_at: new Date().toISOString() } });
  });
  await drawer.getByRole("button", { name: "Send reply" }).click();
  await expect(drawer.getByRole("status")).toContainText("Reply sent to drawer@example.com");
  expect(sentBody).toEqual({ subject: "Re: your NovaBloom enquiry", message: "Hello, we can call you tomorrow." });
  await drawer.getByRole("button", { name: "contacted" }).click();
  await expect(drawer.getByRole("button", { name: "contacted" })).toBeDisabled();
});

test("blog post form adds several photos inside the article and places them", async ({ page }) => {
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
  await login(page);
  await page.goto("/admin/posts");
  await page.getByRole("button", { name: "+ Add post" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Title", { exact: true }).fill("E2E article photos");
  await dialog.getByLabel("Slug", { exact: true }).fill("e2e-article-photos");
  const text = dialog.getByLabel("Article content");
  await text.fill("First paragraph.\n\n## Second part\n\nLast paragraph.");
  await dialog.getByLabel("Add photos").setInputFiles([{ name: "a.png", mimeType: "image/png", buffer: png }, { name: "b.png", mimeType: "image/png", buffer: png }]);
  await expect(dialog.getByRole("listitem")).toHaveCount(2);
  const first = dialog.getByRole("listitem", { name: "Photo 1" });
  await first.getByLabel("What the photo shows").fill("A desk with a laptop");
  await first.getByLabel("Caption (optional)").fill("Our desk");
  await first.getByLabel("Show after").selectOption({ label: "First paragraph." });
  await expect(text).toHaveValue(/^First paragraph\.\n\n!\[A desk with a laptop\]\(\/api\/uploads\/[a-f0-9]{24}\.png "Our desk"\)\n\n## Second part\n\nLast paragraph\.\n\n!\[\]\(\/api\/uploads\/[a-f0-9]{24}\.png\)$/);
  await dialog.getByRole("listitem", { name: "Photo 2" }).getByRole("button", { name: "Remove" }).click();
  await expect(dialog.getByRole("listitem")).toHaveCount(1);
  await dialog.getByLabel("Status", { exact: true }).selectOption("published");
  await dialog.getByRole("button", { name: /^Save/ }).click();
  const row = page.getByRole("row", { name: /E2E article photos/ });
  await expect(row).toBeVisible();
  // live-shell is the page the live site serves for a post published after the last build.
  await page.route("**/api/public/content", async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()).replace(/"e2e-article-photos(-\d+)?"/, '"live-shell"') }); });
  await page.goto("/blog/live-shell");
  await expect(page.getByRole("img", { name: "A desk with a laptop" })).toBeVisible();
  await expect(page.getByText("Our desk", { exact: true })).toBeVisible();
  // No excerpt was written, so the opening words stand in for it, without the photo code.
  await expect(page.locator("header").filter({ has: page.locator("h1") })).not.toContainText("![");
  await page.goto("/admin/posts");
  await row.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
  await expect(row).toHaveCount(0);
});

test("media library uploads, lists and deletes an image", async ({ page }) => {
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
  await login(page);
  await page.goto("/admin/media");
  await page.locator('input[type="file"]').setInputFiles({ name: "m.png", mimeType: "image/png", buffer: png });
  await expect(page.getByRole("status").filter({ hasText: "Uploaded." })).toBeVisible();
  const del = page.getByRole("button", { name: "Delete" }).first();
  await expect(del).toBeVisible();
  await del.click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Deleted." })).toBeVisible();
});
