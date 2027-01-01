import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const routes = ["/", "/services", "/services/web-development", "/services/seo-aeo", "/services/social-media", "/services/brand-kit-design", "/portfolio", "/pricing", "/free-audit", "/blog", "/blog/category/seo", "/blog/how-to-get-cited-in-ai-overviews", "/about", "/contact", "/faq", "/careers", "/privacy-policy", "/terms", "/cookie-policy", "/thank-you/contact", "/thank-you/audit"];

test.beforeEach(async ({ page }) => { await page.addInitScript(() => localStorage.setItem("nb_consent", "essential")); });

for (const path of routes) {
  test(`SEO + structure: ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    expect((await page.title()).length).toBeGreaterThan(10);
    expect(await page.locator('meta[name="description"]').getAttribute("content")).toBeTruthy();
    expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toContain(path === "/" ? new URL(page.url()).host : path);
    expect(await page.locator('meta[property="og:title"]').getAttribute("content")).toBeTruthy();
    for (const json of await page.locator('script[type="application/ld+json"]').allTextContents()) expect(() => JSON.parse(json)).not.toThrow();
    await expect(page.locator("main")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test(`no horizontal overflow: ${path}`, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("404 page", async ({ page }) => {
  const res = await page.goto("/definitely-missing");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("404");
  await expect(page.getByRole("heading", { level: 2 }).first()).toContainText("bloom");
});

test("sitemap and robots", async ({ request }) => {
  const sm = await (await request.get("/sitemap.xml")).text();
  expect(sm).toContain("/services/seo-aeo");
  expect(sm).not.toContain("/thank-you");
  // Pages with nothing to show are noindex and stay out of the sitemap: no project is published, and careers depends on open roles.
  expect(sm).not.toContain("/portfolio");
  const { jobs } = (await (await request.get("/api/public/content")).json()) as { jobs: unknown[] };
  expect(sm.includes("/careers/")).toBe(jobs.length > 0);
  expect(sm.match(/<loc>[^<]*[^/]<\/loc>/g)).toBeNull(); // every address ends with a slash, as served
  expect(sm).not.toContain("/admin");
  expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap:");
});

test("accessibility (axe) on key pages", async ({ page }) => {
  for (const path of ["/", "/contact", "/pricing", "/faq", "/services/seo-aeo"]) {
    await page.goto(path);
    await page.waitForTimeout(300);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).disableRules(["color-contrast"]).analyze();
    expect(r.violations.map((v) => `${path}: ${v.id} (${v.nodes.length})`)).toEqual([]);
  }
});

test("colour contrast of body text", async ({ page }) => {
  for (const path of ["/", "/about"]) {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await page.waitForTimeout(300);
    const r = await new AxeBuilder({ page }).withRules(["color-contrast"]).exclude(".accent").analyze();
    expect(r.violations.flatMap((v) => v.nodes.map((n) => `${path}: ${n.html.slice(0, 80)}`))).toEqual([]);
  }
});

test("navigation: desktop links or mobile menu", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) {
    await page.getByRole("button", { name: "Open menu" }).click();
    const dialog = page.getByRole("dialog", { name: "Menu" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("link", { name: "Pricing" }).click();
  } else {
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Pricing" }).click();
  }
  await expect(page).toHaveURL(/\/pricing$/);
  if (!isMobile) await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Pricing" })).toHaveAttribute("aria-current", "page");
});

test("mobile menu closes with Escape", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
});

test("cookie banner remembers the choice and gates analytics", async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto("/");
  const banner = page.getByRole("region", { name: "Cookie consent" });
  await expect(banner).toBeVisible();
  await banner.getByRole("button", { name: "Decline non-essential" }).click();
  await expect(banner).toBeHidden();
  await page.reload();
  await expect(page.getByRole("region", { name: "Cookie consent" })).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("nb_consent"))).toBe("essential");
  await ctx.close();
});

test("contact form: validation errors, then success redirect", async ({ page }) => {
  await page.goto("/contact");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByLabel("Name")).toBeFocused(); // native required validation blocks empty submit
  await page.getByLabel("Name").fill("Test Person");
  await page.getByLabel("Email", { exact: true }).fill("test.person@example.com");
  await page.getByLabel("Message").fill("I would like a new website.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page).toHaveURL(/\/thank-you\/contact$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Thank you");
  await expect(page.getByRole("heading", { level: 2 }).first()).toContainText("Message received");
});

test("free audit form: server rejects a bad URL, accepts a good one", async ({ page }) => {
  await page.goto("/free-audit");
  await page.getByLabel("Website URL").evaluate((el: HTMLInputElement) => { el.type = "text"; });
  await page.getByLabel("Website URL").fill("not a url");
  await page.getByLabel("Email", { exact: true }).fill("audit@example.com");
  await page.getByLabel("Your name").fill("Audit Person");
  await page.getByRole("button", { name: "Get my free audit" }).click();
  await expect(page.getByRole("alert").first()).toBeVisible();
  await page.getByLabel("Website URL").fill("https://example.com");
  await page.getByRole("button", { name: "Get my free audit" }).click();
  await expect(page).toHaveURL(/\/thank-you\/audit$/);
});

test("newsletter subscribe shows confirmation message", async ({ page }) => {
  await page.goto("/");
  const footer = page.locator("footer");
  await footer.getByLabel("Your email").fill(`news${Date.now()}@example.com`);
  await footer.getByRole("button", { name: "Subscribe" }).click();
  await expect(footer.getByRole("status")).toContainText("Check your inbox");
});

test("honeypot submissions are silently dropped", async ({ request }) => {
  const res = await request.post("/api/leads", { headers: { "X-Requested-With": "novabloom" }, data: { name: "Bot", email: "bot@example.com", message: "spam", hp: "x" } });
  expect(res.status()).toBe(201);
});

test("FAQ accordion: one open at a time", async ({ page }) => {
  await page.goto("/faq");
  const group = page.locator("main .space-y-10 > div").filter({ has: page.getByRole("button").nth(1) }).first();
  await group.getByRole("button", { expanded: false }).first().click();
  await expect(group.getByRole("button", { expanded: true })).toHaveCount(1);
  await group.getByRole("button", { expanded: false }).first().click();
  await expect(group.getByRole("button", { expanded: true })).toHaveCount(1);
});

/** Adds published sample work and reviews to what the browser receives, because a fresh site has none. */
async function withSampleProof(page: Page) {
  const project = (slug: string, client: string, industry: string, headline_result: string, metrics: string) => ({ id: slug, slug, title: client, client, industry, services_delivered: "Web", headline_result, metrics, challenge: "C", strategy: "S", cover_image: "", published: 1 });
  await page.route("**/api/public/content", async (route) => {
    const res = await route.fetch();
    const json = await res.json();
    json.projects = [project("clinic", "Test Clinic", "Healthcare", "#1 local pack", "#1 | local pack ranking"), project("homes", "Test Homes", "Real estate", "+212% leads", "+212% | organic leads")];
    json.testimonials = [1, 2].map((id) => ({ id, client_name: `Client ${id}`, company: "Test", rating: 5, review: `Review ${id}`, visible: 1 }));
    await route.fulfill({ response: res, json });
  });
}

test("no sample clients, reviews or badges are shown until real ones are published", async ({ page }) => {
  await page.goto("/portfolio");
  await expect(page.getByRole("heading", { name: "Case studies are on the way" })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "Portfolio" })).toHaveCount(0);
  for (const path of ["/", "/about"]) {
    await page.goto(path);
    await expect(page.locator("body")).not.toContainText(/Clutch|\+212%|Google Partner|Atlas Realty|Projects delivered/);
  }
});

test("articles link to related pages and answer questions", async ({ page }) => {
  await page.goto("/blog/how-to-get-cited-in-ai-overviews");
  const article = page.getByRole("region", { name: "Article", exact: true }).getByRole("article");
  await expect(article.getByRole("link", { name: "Core Web Vitals" })).toHaveAttribute("href", /\/blog\/why-core-web-vitals-matter-for-rankings/);
  await expect(page.getByRole("region", { name: "Questions", exact: true })).toBeVisible();
  await expect(article).not.toContainText("](/");
});

test("articles have a cover, contents, real photos, sources and related articles", async ({ page }) => {
  for (const slug of ["website-launch-checklist", "schema-markup-starter-guide"]) {
    await page.goto(`/blog/${slug}`);
    const contents = page.getByRole("navigation", { name: "On this page" });
    if ((page.viewportSize()?.width ?? 0) < 1024) await contents.locator("summary").click();
    await contents.getByRole("link", { name: "Questions, answered" }).click();
    await expect(page.getByRole("heading", { name: "Questions, answered" })).toBeInViewport();
    const article = page.getByRole("region", { name: "Article", exact: true }).getByRole("article");
    await expect(article.getByRole("region", { name: "Key takeaways" })).toBeVisible();
    await expect(article.getByRole("region", { name: "Sources" }).getByRole("link").first()).toBeVisible();
    await expect(article.getByRole("table").first()).toBeVisible();
    for (const photo of await article.getByRole("figure").getByRole("img").all()) {
      await photo.scrollIntoViewIfNeeded();
      await expect.poll(() => photo.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(300);
    }
    await expect(page.getByRole("region", { name: "Related articles" }).getByRole("article")).toHaveCount(3);
    await expect(article).not.toContainText(/\*\*|\]\(|^\|/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  }
});

test("portfolio filter narrows the grid", async ({ page }) => {
  await withSampleProof(page);
  await page.goto("/portfolio");
  await expect(page.getByRole("list", { name: "" }).locator("li").first()).toBeVisible();
  await page.getByRole("button", { name: "Healthcare" }).click();
  await expect(page.getByRole("link", { name: /#1 local pack/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /\+212%/ })).toHaveCount(0);
});

test("a case study shows its cover once, framed, on the site's own hero", async ({ page }) => {
  await page.route("**/api/public/content", async (route) => {
    const res = await route.fetch();
    const json = await res.json();
    json.projects = [{ id: 1, slug: "live-shell", title: "Test Clinic: Website", client: "Test Clinic", industry: "Healthcare", services_delivered: "Web", headline_result: "Site", metrics: "5 | Pages", challenge: "Short.", strategy: "A much longer solution. ".repeat(20), summary: "Summary.", cover_image: "/assets/service-seo.webp", published: 1 }];
    await route.fulfill({ response: res, json });
  });
  await page.goto("/portfolio/live-shell");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Test Clinic: Website");
  await expect(page.locator('img[src*="service-seo"]')).toHaveCount(1);
  await expect(page.getByRole("img", { name: "Test Clinic project showcase" })).toBeVisible();
  const heights = await page.getByRole("region", { name: "Story" }).locator(".rounded-hero").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
  if ((page.viewportSize()?.width ?? 0) >= 768) expect(heights[0]).toBe(heights[1]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test("brand kit design is offered next to the other services", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("region", { name: "Services", exact: true }).getByRole("link", { name: /Explore brand identity/ })).toHaveAttribute("href", /\/services\/brand-kit-design/);
  await page.goto("/services/brand-kit-design");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("More than a logo. An identity that speaks.");
  await expect(page.getByRole("region", { name: "Packages" })).toContainText("₹11,999");
  await page.goto("/contact");
  await expect(page.getByLabel("Service needed")).toContainText("Brand Kit Design");
});

test("services selector cards link to the matching service", async ({ page }) => {
  await page.goto("/services");
  await page.getByRole("link", { name: /Rankings/ }).first().click();
  await expect(page).toHaveURL(/\/services\/seo-aeo$/);
});

test("home shows the 3D service showcase and rotating reviews", async ({ page }) => {
  await withSampleProof(page);
  await page.goto("/");
  await expect(page.getByRole("region", { name: "Service showcase" }).getByRole("link")).not.toHaveCount(0);
  await expect(page.getByRole("button", { name: /Show review 2/ })).toBeVisible();
});

test("pricing tabs switch tiers", async ({ page }) => {
  await page.goto("/pricing");
  await page.getByRole("tab", { name: "Social" }).click();
  await expect(page.getByText("12 posts per month")).toBeVisible();
  await page.getByRole("tab", { name: "Bundles" }).click();
  await expect(page.getByRole("tabpanel")).toContainText("₹24,999");
  await expect(page.getByText("Not included: website development and advertising budget").first()).toBeVisible();
});

test("scroll reveal animations complete and count-up reaches its target", async ({ page }) => {
  await withSampleProof(page);
  await page.goto("/");
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)); } });
  await page.waitForTimeout(2200);
  const hidden = await page.evaluate(() => [...document.querySelectorAll("[data-reveal],[data-stagger]>*,[data-hero]>*")].filter((e) => Number(getComputedStyle(e).opacity) < 0.99).length);
  expect(hidden).toBe(0);
  const counts = await page.locator("[data-count]").allTextContents();
  expect(counts).toEqual(["2", "2"]); // the two sample projects in the hero and results band; stats still at zero are left out
});

test("reduced motion shows all content immediately", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.addInitScript(() => localStorage.setItem("nb_consent", "essential"));
  await page.goto("/");
  await page.waitForTimeout(300);
  const hidden = await page.evaluate(() => [...document.querySelectorAll("[data-reveal],[data-stagger]>*,[data-hero]>*")].filter((e) => Number(getComputedStyle(e).opacity) < 0.99).length);
  expect(hidden).toBe(0);
  await ctx.close();
});

test("visual snapshots for review", async ({ page }, info) => {
  const ctx = page.context();
  await ctx.addInitScript(() => localStorage.setItem("nb_consent", "essential"));
  for (const [name, path] of [["home", "/"], ["services", "/services"], ["seo", "/services/seo-aeo"], ["contact", "/contact"], ["pricing", "/pricing"]] as const) {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await page.waitForTimeout(400);
    await page.screenshot({ path: `test-results/shots/${info.project.name}-${name}.png`, fullPage: true });
  }
});

test("the four main pages name the brand in the title, heading, description and structured data", async ({ page }) => {
  for (const [path, type] of [["/", "WebPage"], ["/services", "CollectionPage"], ["/about", "AboutPage"], ["/contact", "ContactPage"]] as const) {
    await page.goto(path);
    const title = await page.title();
    expect(title, path).toContain("NovaBloom");
    expect(title.length, title).toBeLessThanOrEqual(60);
    const description = (await page.locator('meta[name="description"]').getAttribute("content")) ?? "";
    expect(description, path).toContain("NovaBloom");
    expect(description.length, description).toBeLessThanOrEqual(155);
    if (path !== "/") await expect(page.locator("h1")).toContainText("NovaBloom");
    expect((await page.locator('script[type="application/ld+json"]').allTextContents()).join(""), path).toContain(`"@type":"${type}"`);
  }
  await page.goto("/");
  await expect(page.getByRole("region", { name: "About NovaBloom" }).getByRole("button", { name: "What is NovaBloom?" })).toHaveAttribute("aria-expanded", "true");
});
