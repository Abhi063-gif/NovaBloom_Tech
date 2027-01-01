import { describe, expect, it } from "vitest";
import type { D1Like } from "../src/d1Store.js";
import { escapeHtml, fillShell, isFresh, serveLiveIndex, serveLivePage, SHELL_SLUG, toLivePage } from "../src/livePages.js";
import { slugify, withPageSlug } from "../src/slug.js";
import { createMemoryStore } from "../src/store.js";

const SITE = "https://novabloomtech.in";
const project = { id: 1, slug: "new-client", title: 'Tom & "Co" <Kit>', client: "Tom & Co", summary: "A kit that's new.", challenge: "Hard. Very.", strategy: "We fixed $& it.", cover_image: "/api/uploads/a.png", published: 1 };
const post = { id: 2, slug: "new-post", title: "New post", excerpt: "Short.", content: "## One\n\nText here.", status: "published", created_at: "2027-01-01 10:00:00" };
const shell = `<html><head><title>__nb_title__ | NovaBloom</title><meta name="description" content="__nb_description__"/><link rel="canonical" href="${SITE}/portfolio/__nb_slug__/"/><meta property="og:image" content="${SITE}/__nb_image__"/></head><body><div>__nb_body__</div><script>self.__next_f.push([1,"{\\"t\\":\\"__nb_title__\\"}"])</script></body></html>`;

/** Just enough of D1 for these queries; `down` makes every call fail. */
const fakeDb = (rows: { portfolio: object[]; blog_posts: object[] }, down = false) => ({
  prepare(sql: string) {
    const table = sql.includes("FROM portfolio") ? rows.portfolio : rows.blog_posts;
    let slug: unknown;
    const stmt = {
      bind(v: unknown) { slug = v; return stmt; },
      async first() { if (down) throw new Error("down"); return table.find((r) => (r as { slug: string }).slug === slug) ?? null; },
      async all() { if (down) throw new Error("down"); return { results: table }; },
    };
    return stmt;
  },
}) as unknown as D1Like;
const assets = (files: Record<string, string>) => ({ fetch: async (r: Request | string) => { const body = files[new URL(typeof r === "string" ? r : r.url).pathname]; return new Response(body ?? "", { status: body === undefined ? 404 : 200 }); } });
const withShell = (extra: Record<string, string> = {}) => assets({ [`/portfolio/${SHELL_SLUG}/`]: shell, [`/blog/${SHELL_SLUG}/`]: shell, ...extra });
const db = fakeDb({ portfolio: [project], blog_posts: [post] });
const at = (path: string) => new URL(`${SITE}${path}`);

describe("live case studies and articles", () => {
  it("serves a project published after the last build, with its own search details and text", async () => {
    const res = (await serveLivePage(at("/portfolio/new-client/"), db, withShell(), SITE)) as Response;
    const html = await res.text();
    expect(res.status).toBe(200);
    expect(html).toContain("<title>Tom &amp; &quot;Co&quot; &lt;Kit&gt; | NovaBloom</title>");
    expect(html).toContain(`href="${SITE}/portfolio/new-client/"`);
    expect(html).toContain(`content="${SITE}/api/uploads/a.png"`);
    expect(html).toContain("We fixed $&amp; it.");
    expect(html).not.toContain("__nb_");
    const ld = JSON.parse(/ld\+json">([\s\S]*?)<\/script>/.exec(html)![1]!) as { "@type": string; headline?: string }[];
    expect(ld.map((x) => x["@type"])).toEqual(["BreadcrumbList", "Article"]);
    expect(ld[1]!.headline).toBe(project.title);
  });

  it("keeps the page's own data script valid", () => {
    const html = fillShell(shell, toLivePage("portfolio", project), SITE);
    const js = /push\((\[1,[\s\S]*?\])\)<\/script>/.exec(html)![1]!;
    expect(JSON.parse((JSON.parse(js) as [number, string])[1])).toEqual({ t: project.title });
  });

  it("serves the built page while it matches, and the live text once it was edited", async () => {
    const built = (challenge: string) => `<title>${escapeHtml(project.title)} | NovaBloom</title><meta content="${escapeHtml(project.summary)}"/><p>${challenge}</p><p>${escapeHtml(project.strategy)}</p>BUILT`;
    const get = async (challenge: string) => ((await serveLivePage(at("/portfolio/new-client/"), db, withShell({ "/portfolio/new-client/": built(challenge) }), SITE)) as Response).text();
    expect(await get(project.challenge)).toContain("BUILT");
    expect(await get("Old text.")).not.toContain("BUILT");
  });

  it("serves new articles, adds the slash, and reports what is not published", async () => {
    expect(await ((await serveLivePage(at("/blog/new-post/"), db, withShell(), SITE)) as Response).text()).toContain("BlogPosting");
    const slash = (await serveLivePage(at("/portfolio/new-client?ref=x"), db, withShell(), SITE)) as Response;
    expect([slash.status, slash.headers.get("location")]).toEqual([301, "/portfolio/new-client/?ref=x"]);
    expect(await serveLivePage(at("/portfolio/removed/"), db, withShell({ "/portfolio/removed/": "old" }), SITE)).toBe("missing");
    expect(await serveLivePage(at("/services/seo-aeo/"), db, withShell(), SITE)).toBeNull();
  });

  it("turns article marks into plain text with real links, and serves an edited article fresh", async () => {
    const article = { ...post, updated_at: "2027-01-02T08:00:00.000Z", content: '## One\n\n**Bold** and [a link](/pricing).\n\n![Alt](/assets/blog/x.webp "Cap")\n\n| A | B |\n| --- | --- |\n| c | <d> |\n\n### Two' };
    const page = toLivePage("blog", article);
    const html = fillShell(shell, page, SITE);
    expect(html).toContain('<p>Bold and <a href="/pricing">a link</a>.</p>');
    expect(html).toContain("<p>A · B\nc · &lt;d&gt;</p>");
    expect(html).toContain("Two</h2>");
    expect(html).not.toMatch(/!\[|\*\*|---/);
    expect(html).toContain('"dateModified":"2027-01-02T08:00:00.000Z"');
    const built = `<title>New post | NovaBloom</title><meta content="Short."/>`;
    expect(isFresh(built, page)).toBe(false);
    expect(isFresh(`${built}{"dateModified":"${page.updated}"}`, page)).toBe(true);
  });

  it("dates an article only when its words change", async () => {
    const store = createMemoryStore();
    const row = await store.create("blog_posts", { title: "T", slug: "t", content: "Old", status: "draft" });
    expect(await withPageSlug(store, "blog_posts", { status: "published", content: "Old", updated_at: "x" }, row.id)).toEqual({ status: "published", content: "Old" });
    expect((await withPageSlug(store, "blog_posts", { content: "New" }, row.id)).updated_at).toMatch(/^\d{4}-/);
  });

  it("falls back to the built site when the database is down", async () => {
    const down = fakeDb({ portfolio: [], blog_posts: [] }, true);
    expect(await serveLivePage(at("/portfolio/new-client/"), down, withShell(), SITE)).toBeNull();
    expect(await (await serveLiveIndex(at("/sitemap.xml"), down, assets({ "/sitemap.xml": "<urlset></urlset>" }), SITE))!.text()).toBe("<urlset></urlset>");
  });

  it("keeps the sitemap and llms.txt in step with what is published", async () => {
    const u = (p: string) => `<url>\n<loc>${SITE}${p}</loc>\n</url>\n`;
    const files = assets({ "/sitemap.xml": `<urlset>\n${["/", "/portfolio/", "/portfolio/removed/", "/blog/", "/blog/category/seo/", "/blog/old/"].map(u).join("")}</urlset>`, "/llms.txt": "# N\n\n## Case studies\n\n## Articles\n- old\n\n## Common questions\n- q\n" });
    const map = await (await serveLiveIndex(at("/sitemap.xml"), db, files, SITE))!.text();
    expect([...map.matchAll(/<loc>https:\/\/novabloomtech\.in([^<]*)/g)].map((m) => m[1])).toEqual(["/", "/blog/", "/blog/category/seo/", "/portfolio/", "/portfolio/new-client/", "/blog/new-post/"]);
    expect(map).toContain("<lastmod>2027-01-01T10:00:00.000Z</lastmod>");
    const llms = await (await serveLiveIndex(at("/llms.txt"), db, files, SITE))!.text();
    expect(llms).toContain(`## Case studies\n- [${project.title}](${SITE}/portfolio/new-client/): ${project.summary}\n\n## Articles\n- [New post]`);
    expect(llms).not.toContain("- old");
    expect(llms).toContain("## Common questions\n- q");
  });
});

describe("web addresses typed in the admin", () => {
  it("turns any text into a working, unused address", async () => {
    expect(slugify(" Nominate My Property! ")).toBe("nominate-my-property");
    const store = createMemoryStore();
    const first = await store.create("portfolio", await withPageSlug(store, "portfolio", { title: "Brand Kit", slug: "Brand Kit" }));
    expect(first.slug).toBe("brand-kit");
    expect((await withPageSlug(store, "portfolio", { title: "Brand Kit", slug: "" })).slug).toBe("brand-kit-2");
    expect((await withPageSlug(store, "portfolio", { slug: "brand-kit" }, Number(first.id))).slug).toBe("brand-kit");
    expect((await withPageSlug(store, "blog_posts", { title: "x", slug: "category" })).slug).toBe("category-2");
    expect(await withPageSlug(store, "portfolio", { title: "Only a title edit" }, Number(first.id))).not.toHaveProperty("slug");
  });
});
