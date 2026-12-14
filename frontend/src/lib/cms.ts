import { cache } from "react";
import type { Post } from "@/content/blog";
import { type Tier } from "@/content/company";
import type { FaqItem } from "@/content/faq";
import { site as staticSite } from "@/content/site";
import { img } from "@/content/site";
import { serviceCopy, type Offer, type ServiceKey, type ServicePageData } from "@/content/services";
import type { Project } from "@/content/work";

type Row = Record<string, unknown>;
type Content = {
  services: Row[]; packages: Row[]; projects: Row[]; posts: Row[]; testimonials: Row[]; faqs: Row[]; stats: Row[]; team: Row[]; jobs: Row[]; lists: Row[];
  settings: Record<string, string>;
};

const API = process.env.API_URL ?? "http://localhost:4000";
const CATEGORIES: Post["category"][] = ["Web Dev", "SEO", "AEO", "Social", "Case Insights"];
const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const placeholder = (t: string) => !t || t.includes("TODO(copy)");
const KEYS: Record<string, ServiceKey> = { "web-development": "web", "seo-aeo": "seo", "social-media": "social" };

/** Everything the admin panel manages. All site content is read from the API; nothing here is bundled demo data. */
// The last good copy, so a slow or briefly unreachable API shows slightly old content instead of empty sections.
let lastGood: Content | null = null;

const load = cache(async (): Promise<Content | null> => {
  const buildFile = process.env.CMS_BUILD_FILE;
  if (buildFile) {
    const fs = await import("node:fs");
    lastGood = JSON.parse(fs.readFileSync(buildFile, "utf8")) as Content;
    return lastGood;
  }
  try {
    const fetchInit: RequestInit & { next?: { revalidate: number } } =
      process.env.NEXT_OUTPUT === "export" ? { signal: AbortSignal.timeout(4000) } : { next: { revalidate: 60 }, signal: AbortSignal.timeout(4000) };
    const res = await fetch(`${API}/api/public/content`, fetchInit);
    if (res.ok) lastGood = (await res.json()) as Content;
    return lastGood;
  } catch (err) {
    // A build with the API down would bake empty pages into the site, so fail loudly instead.
    if (process.env.NEXT_PHASE === "phase-production-build") throw new Error(`Cannot build: the API at ${API} is not reachable. Start the backend first.`, { cause: err });
    return lastGood;
  }
});

function toBody(md: string): Post["body"] {
  return md.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean).map((b) => {
    if (b.startsWith("## ")) return { type: "h2" as const, text: b.slice(3).trim() };
    if (b.startsWith("> ")) return { type: "quote" as const, text: b.replace(/^>\s?/gm, "").trim() };
    const lines = b.split("\n");
    if (lines.every((l) => l.startsWith("- "))) return { type: "list" as const, items: lines.map((l) => l.slice(2).trim()) };
    return { type: "p" as const, text: b.replace(/\n/g, " ") };
  });
}

function toPost(r: Row): Post {
  const content = s(r.content);
  const category = CATEGORIES.includes(s(r.category) as Post["category"]) ? (s(r.category) as Post["category"]) : "Case Insights";
  const words = content.split(/\s+/).filter(Boolean).length;
  const created = new Date(String(r.created_at ?? ""));
  return {
    slug: s(r.slug), title: s(r.title), category, author: s(r.author) || "NovaBloom Team",
    excerpt: s(r.excerpt) || content.slice(0, 160), read: `${Math.max(1, Math.round(words / 200))} min read`,
    date: (Number.isNaN(created.getTime()) ? new Date() : created).toISOString().slice(0, 10),
    cover: s(r.cover_image), body: toBody(content), ready: !placeholder(content) && !placeholder(s(r.excerpt)),
  };
}

/** "value | label" per line. */
const toMetrics = (text: string) => text.split("\n").map((l) => l.split("|").map((x) => x.trim())).filter(([v]) => v).map(([value = "", label = ""]) => ({ value, label }));

function toProject(r: Row): Project {
  const result = s(r.headline_result);
  const metrics = toMetrics(s(r.metrics));
  const delivered = s(r.services_delivered).split(",").map((x) => x.trim()).filter(Boolean);
  const challenge = s(r.challenge);
  const solution = s(r.strategy);
  const quote = s(r.quote);
  return {
    slug: s(r.slug), title: s(r.title), client: s(r.client), industry: s(r.industry),
    tags: [...delivered, s(r.industry)].filter(Boolean), services: [s(r.industry), ...delivered].filter(Boolean),
    cover: s(r.cover_image) || img.atlas, result, resultLabel: metrics[0] ? `${metrics[0].value} ${metrics[0].label}` : result,
    summary: s(r.summary) || challenge.split(". ")[0] || "", challenge, solution, metrics,
    quote: quote ? { text: quote, by: s(r.quote_author) } : undefined,
    ready: !placeholder(challenge) && !placeholder(solution),
  };
}

/** "Title: description | icon" per line, as typed in the admin. */
function toOffers(text: string, fallbackIcon: string): Offer[] {
  return text.split("\n").map((l) => l.trim()).filter(Boolean).map((line) => {
    const [main = "", icon = ""] = line.split("|").map((x) => x.trim());
    const cut = main.indexOf(":");
    const [t, d] = cut > 0 ? [main.slice(0, cut).trim(), main.slice(cut + 1).trim()] : [main, ""];
    return { t, d, icon: icon || fallbackIcon };
  });
}

function toService(r: Row, stats: Row[], projectCount: number): ServicePageData {
  const slug = s(r.slug);
  const key = KEYS[slug] ?? "custom";
  const name = s(r.name);
  const description = s(r.description);
  const copy = serviceCopy[key];
  return {
    slug, name, key, image: s(r.image) || img.hero, priceGroup: name,
    metaTitle: s(r.meta_title) || `${name}: ${s(r.tagline) || "NovaBloom"}`, metaDescription: s(r.meta_description) || description || `${name} from NovaBloom.`,
    bestFor: s(r.best_for), timeline: s(r.timeline), billing: s(r.billing),
    hero: { label: name, title: s(r.tagline) || name, text: description },
    offerings: { ...copy.offerings, items: toOffers(s(r.includes), s(r.icon) || "layers") },
    stats: { ...copy.stats, items: stats.filter((x) => s(x.group_name) === slug).map((x) => ({ value: s(x.value) === "auto" ? String(projectCount) : s(x.value), label: s(x.label) })) },
    cta: { title: s(r.cta_title) || `Let’s grow your ${name.toLowerCase()}`, text: s(r.cta_text) || "Tell us about your project and get a scoped quote." },
  };
}

/** Visible services, in the admin's order. */
export async function getServices(): Promise<ServicePageData[]> {
  const data = await load();
  return (data?.services ?? []).map((r) => toService(r, data?.stats ?? [], data?.projects.length ?? 0));
}

/** Pricing plans grouped by service name (or "Bundles"), in the admin's order. */
export async function getPricing(): Promise<Record<string, Tier[]>> {
  const out: Record<string, Tier[]> = {};
  for (const r of (await load())?.packages ?? []) {
    (out[s(r.group_name)] ??= []).push({ name: s(r.name), price: s(r.price), period: s(r.period), points: s(r.points).split("\n").map((x) => x.trim()).filter(Boolean), cta: s(r.cta) || `Choose ${s(r.name)}`, featured: Number(r.featured) === 1 });
  }
  return out;
}

export async function getPosts(): Promise<Post[]> {
  return ((await load())?.posts ?? []).map(toPost);
}

export async function getProjects(): Promise<Project[]> {
  // The API lists newest first; the portfolio reads oldest first so the flagship case studies lead.
  return ((await load())?.projects ?? []).map(toProject).reverse();
}

export async function getReview() {
  const r = (await load())?.testimonials[0];
  return r ? { quote: s(r.review), name: s(r.client_name), role: s(r.company), avatar: s(r.avatar) } : null;
}

export async function getReviews() {
  return ((await load())?.testimonials ?? []).map((r) => ({ quote: s(r.review), name: s(r.client_name), role: s(r.company), avatar: s(r.avatar), rating: Math.min(5, Math.max(1, Number(r.rating) || 5)) }));
}

export async function getSettings() {
  return (await load())?.settings ?? {};
}

/** Static site facts with admin-edited contact details applied on top. */
export async function getSite() {
  const c = await getSettings();
  return { ...staticSite, email: c.public_email || staticSite.email, phone: c.phone || staticSite.phone, whatsapp: c.whatsapp || staticSite.whatsapp, booking: c.booking_link || staticSite.booking };
}

/** FAQ entries. `quick` returns only the ones flagged for short lists on service and pricing pages. */
export async function getFaqs(quick = false): Promise<{ group: string; item: FaqItem }[]> {
  return ((await load())?.faqs ?? []).filter((r) => !quick || Number(r.quick) === 1).map((r) => ({ group: s(r.group_name), item: { q: s(r.question), a: s(r.answer) } }));
}

export async function getFaqGroups(): Promise<{ title: string; items: FaqItem[] }[]> {
  const groups: { title: string; items: FaqItem[] }[] = [];
  for (const { group, item } of await getFaqs()) {
    const g = groups.find((x) => x.title === group) ?? (groups.push({ title: group, items: [] }), groups[groups.length - 1]);
    g?.items.push(item);
  }
  return groups;
}

export async function getStats(group: string): Promise<{ value: string; label: string }[]> {
  const data = await load();
  const done = String(data?.projects.length ?? 0); // "auto" = number of published projects
  return (data?.stats ?? []).filter((r) => s(r.group_name) === group).map((r) => ({ value: s(r.value) === "auto" ? done : s(r.value), label: s(r.label) }));
}

export async function getTeam() {
  return ((await load())?.team ?? []).map((r) => ({ name: s(r.name), role: s(r.role), photo: s(r.photo) }));
}

export async function getJobs() {
  return ((await load())?.jobs ?? []).map((r) => ({ title: s(r.title), details: s(r.details) }));
}

/** Simple admin-managed lists: trusted, stack, timeline, platforms, calendar, process, why, tools. */
export async function getList(group: string): Promise<{ title: string; text: string }[]> {
  return ((await load())?.lists ?? []).filter((r) => s(r.group_name) === group).map((r) => ({ title: s(r.title), text: s(r.text) }));
}
