/**
 * Case studies and articles are built as static pages, but the admin can publish one at any time. These helpers keep the
 * live site right between builds: a new or edited page is served from a prebuilt shell filled from the database, a removed
 * one answers 404, and the sitemap and llms.txt always list what is published.
 */
import type { D1Like } from "./d1Store.js";

/** Must match SHELL_SLUG in frontend/src/lib/liveShell.ts. */
export const SHELL_SLUG = "live-shell";

type Kind = "portfolio" | "blog";
type PageRow = Record<string, unknown>;
type Assets = { fetch: (request: Request | string) => Promise<Response> };

const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const blank = (t: string) => !t || t.includes("TODO(copy)");
export const escapeHtml = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
/** Text inside the page's own data scripts sits in JSON that is itself inside a JavaScript string. */
const escapeScript = (t: string) => JSON.stringify(JSON.stringify(t).slice(1, -1).replace(/</g, "\\u003c")).slice(1, -1);

/** An article's marks (see toBody in frontend/src/lib/cmsTransform.ts) without the ones that only affect looks. Links stay for linkify. */
const plainMarks = (b: string) => b.replace(/^\|[\s|:-]+\|$\n?/gm, "").replace(/^\|[ \t]*|[ \t]*\|$/gm, "").replace(/[ \t]*\|[ \t]*/g, " · ").replace(/^(>|-)\s?/gm, "").replace(/\*\*([^*]+)\*\*/g, "$1").trim();
const linkify = (html: string) => html.replace(/\[([^\]]+)\]\((\/[^)\s]*|https:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>');

/** Opening words of an article, without photo, heading or list marks: used when no excerpt was written. */
const opening = (md: string): string => {
  const text = (md.replace(/\r\n/g, "\n").split(/\n{2,}/).map((b) => b.trim()).find((b) => b && !/^(!\[|#|[->|]|\d+\. )/.test(b)) ?? "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\*\*/g, "").replace(/\s+/g, " ");
  return text.length > 155 ? `${text.slice(0, 154).replace(/\s+\S*$/, "")}…` : text;
};

export type LivePage = { kind: Kind; slug: string; title: string; description: string; image: string; ready: boolean; date: string; updated: string; author: string; sections: { heading: string; text: string }[] };

export function toLivePage(kind: Kind, r: PageRow): LivePage {
  if (kind === "portfolio") {
    const challenge = s(r.challenge);
    const strategy = s(r.strategy);
    return {
      kind, slug: s(r.slug), title: s(r.title), description: s(r.summary) || challenge.split(". ")[0] || "", image: s(r.cover_image),
      ready: !blank(challenge) && !blank(strategy), date: "", updated: "", author: "",
      sections: [{ heading: "The challenge", text: challenge }, { heading: "Our solution", text: strategy }],
    };
  }
  const content = s(r.content);
  const updated = new Date(s(r.updated_at));
  const created = new Date(`${s(r.created_at).replace(" ", "T")}${/Z|[+-]\d\d:?\d\d$/.test(s(r.created_at)) ? "" : "Z"}`);
  return {
    kind, slug: s(r.slug), title: s(r.meta_title) || s(r.title), description: s(r.excerpt) || opening(content), image: s(r.cover_image),
    ready: !blank(content) && !blank(s(r.excerpt)), date: Number.isNaN(created.getTime()) ? "" : created.toISOString(), updated: Number.isNaN(updated.getTime()) ? "" : updated.toISOString(), author: s(r.author),
    sections: content.split(/\n{2,}/).map((b) => b.trim()).filter((b) => b && !b.startsWith("![")).map((b) => (/^#{2,3} /.test(b) ? { heading: b.replace(/^#+ /, ""), text: "" } : { heading: "", text: plainMarks(b) })),
  };
}

const pagePath = (p: LivePage) => `/${p.kind}/${encodeURIComponent(p.slug)}/`;
const fullTitle = (p: LivePage) => `${p.title} | NovaBloom`;

/** True when the built page already shows what the database says. */
export function isFresh(html: string, p: LivePage): boolean {
  const wanted = [`<title>${escapeHtml(fullTitle(p))}</title>`, `content="${escapeHtml(p.description)}"`];
  if (p.kind === "portfolio") wanted.push(...p.sections.map((x) => `>${escapeHtml(x.text)}<`));
  if (p.updated) wanted.push(`"dateModified":"${p.updated}"`);
  return wanted.every((w) => html.includes(w));
}

export function fillShell(shell: string, p: LivePage, siteUrl: string): string {
  const url = `${siteUrl}${pagePath(p)}`;
  const image = p.image ? new URL(p.image, `${siteUrl}/`).toString() : `${siteUrl}/og.jpg`;
  const org = { "@id": `${siteUrl}/#organization` };
  const section = p.kind === "portfolio" ? { name: "Portfolio", path: "/portfolio/" } : { name: "Blog", path: "/blog/" };
  const ld = [
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [["Home", `${siteUrl}/`], [section.name, `${siteUrl}${section.path}`], [p.title, url]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
    },
    {
      "@context": "https://schema.org", "@type": p.kind === "portfolio" ? "Article" : "BlogPosting", headline: p.title, description: p.description, image, inLanguage: "en-IN",
      author: org, publisher: org, mainEntityOfPage: url, ...(p.date ? { datePublished: p.date.slice(0, 10), dateModified: p.updated || p.date.slice(0, 10) } : {}),
    },
  ];
  const body = [
    `<h1 class="t-display">${escapeHtml(p.title)}</h1>`,
    `<p class="t-body-lg">${escapeHtml(p.description)}</p>`,
    ...p.sections.map((x) => `${x.heading ? `<h2 class="text-2xl font-semibold">${escapeHtml(x.heading)}</h2>` : ""}${x.text ? `<p>${p.kind === "blog" ? linkify(escapeHtml(x.text)) : escapeHtml(x.text)}</p>` : ""}`),
  ].join("");
  return shell
    .split(/(<script\b[\s\S]*?<\/script>)/)
    .map((part) => {
      const esc = part.startsWith("<script") ? escapeScript : escapeHtml;
      return part
        .replace(/https?:\/\/[^"'\\<\s]*\/__nb_image__/g, () => esc(image))
        .replace(/__nb_title__/g, () => esc(p.title))
        .replace(/__nb_description__/g, () => esc(p.description))
        .replace(/__nb_slug__/g, () => encodeURIComponent(p.slug))
        .replace(/__nb_body__/g, () => body);
    })
    .join("")
    .replace("</head>", () => `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script></head>`);
}

const SQL: Record<Kind, string> = {
  portfolio: "SELECT * FROM portfolio WHERE published = 1",
  blog: "SELECT * FROM blog_posts WHERE status = 'published'",
};
const html = (body: string, p: LivePage) =>
  new Response(body, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=0, must-revalidate", ...(p.ready ? {} : { "X-Robots-Tag": "noindex" }) } });

/** Answers /portfolio/<slug>/ and /blog/<slug>/. "missing" means nothing is published there; null means use the built site as it is. */
export async function serveLivePage(url: URL, db: D1Like, assets: Assets, siteUrl: string): Promise<Response | "missing" | null> {
  const m = /^\/(portfolio|blog)\/([^/.]+)(\/?)$/.exec(url.pathname);
  if (!m) return null;
  const kind = m[1] as Kind;
  let row: PageRow | null;
  try {
    row = await db.prepare(`${SQL[kind]} AND slug = ?`).bind(decodeURIComponent(m[2]!)).first();
  } catch {
    return null; // The database is unreachable or the address is malformed: the built page is still better than an error.
  }
  if (!row) return "missing";
  const page = toLivePage(kind, row);
  if (!m[3]) return new Response(null, { status: 301, headers: { Location: `${pagePath(page)}${url.search}` } });
  const built = await assets.fetch(new Request(url.toString()));
  const builtHtml = built.status === 200 ? await built.text() : "";
  if (builtHtml && (!page.ready || isFresh(builtHtml, page))) return html(builtHtml, page);
  const shell = await assets.fetch(new Request(new URL(`/${kind}/${SHELL_SLUG}/`, url.origin).toString()));
  if (shell.status !== 200) return builtHtml ? html(builtHtml, page) : null;
  return html(fillShell(await shell.text(), page, siteUrl), page);
}

const published = async (db: D1Like) => {
  const load = async (kind: Kind) => ((await db.prepare(`${SQL[kind]} ORDER BY id DESC`).all()).results ?? []).map((r) => toLivePage(kind, r)).filter((p) => p.ready && p.slug);
  const [projects, posts] = await Promise.all([load("portfolio"), load("blog")]);
  return { projects, posts };
};

export function updateSitemap(xml: string, projects: LivePage[], posts: LivePage[], siteUrl: string): string {
  const entry = (path: string, priority: number, date = "") =>
    `<url>\n<loc>${siteUrl}${path}</loc>\n${date ? `<lastmod>${date}</lastmod>\n` : ""}<changefreq>monthly</changefreq>\n<priority>${priority}</priority>\n</url>\n`;
  const kept = xml.replace(/<url>[\s\S]*?<\/url>\s*/g, (block) => {
    const path = /<loc>https?:\/\/[^/]+([^<]*)<\/loc>/.exec(block)?.[1] ?? "";
    return /^\/portfolio\//.test(path) || /^\/blog\/(?!category\/)[^/]+\/?$/.test(path) ? "" : block;
  });
  const added = [
    ...(projects.length ? [entry("/portfolio/", 0.8)] : []),
    ...projects.map((p) => entry(pagePath(p), 0.6)),
    ...posts.map((p) => entry(pagePath(p), 0.6, p.updated || p.date)),
  ].join("");
  return kept.replace("</urlset>", () => `${added}</urlset>`);
}

export function updateLlms(text: string, projects: LivePage[], posts: LivePage[], siteUrl: string): string {
  const list = (pages: LivePage[]) => pages.map((p) => `- [${p.title}](${siteUrl}${pagePath(p)}): ${p.description.replace(/\s+/g, " ")}`).join("\n");
  const put = (t: string, name: string, pages: LivePage[]) => t.replace(new RegExp(`(^## ${name}\\n)[\\s\\S]*?(?=\\n## )`, "m"), (_, head: string) => `${head}${list(pages)}\n`);
  return put(put(text, "Case studies", projects), "Articles", posts);
}

/** /sitemap.xml and /llms.txt with today's published pages. Falls back to the built file if anything goes wrong. */
export async function serveLiveIndex(url: URL, db: D1Like, assets: Assets, siteUrl: string): Promise<Response | null> {
  if (url.pathname !== "/sitemap.xml" && url.pathname !== "/llms.txt") return null;
  const built = await assets.fetch(new Request(url.toString()));
  if (built.status !== 200) return null;
  const text = await built.text();
  const isMap = url.pathname === "/sitemap.xml";
  let body = text;
  try {
    const { projects, posts } = await published(db);
    body = (isMap ? updateSitemap : updateLlms)(text, projects, posts, siteUrl);
  } catch {
    // Keep the built copy.
  }
  return new Response(body, { headers: { "Content-Type": isMap ? "application/xml; charset=utf-8" : "text/plain; charset=utf-8", "Cache-Control": "public, max-age=0, must-revalidate" } });
}
