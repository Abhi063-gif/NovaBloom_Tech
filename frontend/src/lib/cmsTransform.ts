import type { Post } from "@/content/blog";
import { type Tier } from "@/content/company";
import type { FaqItem } from "@/content/faq";
import { serviceCopy, type Offer, type ServiceKey, type ServicePageData } from "@/content/services";
import { img, site as staticSite } from "@/content/site";
import type { Project } from "@/content/work";

export type CmsRow = Record<string, unknown>;
export type CmsContent = {
  services: CmsRow[];
  packages: CmsRow[];
  projects: CmsRow[];
  posts: CmsRow[];
  testimonials: CmsRow[];
  faqs: CmsRow[];
  stats: CmsRow[];
  team: CmsRow[];
  jobs: CmsRow[];
  lists: CmsRow[];
  settings: Record<string, string>;
};

const CATEGORIES: Post["category"][] = ["Web Dev", "SEO", "AEO", "Social", "Case Insights"];
const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const placeholder = (t: string) => !t || t.includes("TODO(copy)");
const KEYS: Record<string, ServiceKey> = { "web-development": "web", "seo-aeo": "seo", "social-media": "social", "brand-kit-design": "brand" };

const NOTE = /^> (Tip|Note|Example|Warning): /;
const anchor = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

/** Opening words of an article, without photo, heading or list marks: used when no excerpt was written. */
export const opening = (md: string): string => {
  const text = (md.replace(/\r\n/g, "\n").split(/\n{2,}/).map((b) => b.trim()).find((b) => b && !/^(!\[|#|[->|]|\d+\. )/.test(b)) ?? "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\*\*/g, "").replace(/\s+/g, " ");
  return text.length > 155 ? `${text.slice(0, 154).replace(/\s+\S*$/, "")}…` : text;
};

/** A photo inside an article: ![description](/image "caption") on its own line. */
export const ARTICLE_IMAGE = /^!\[([^\]]*)\]\((\/[^)\s]+)(?:\s+"([^"]*)")?\)$/;

/**
 * Article marks: "## " and "### " headings, "- " ticks, "1. " steps, "> " quote, "> Tip: " note, **bold**, [link](/page),
 * ![description](/image "caption") and | tables |. "## Key takeaways" and "## Sources" followed by a list get their own box.
 */
export function toBody(md: string): Post["body"] {
  const out: Post["body"] = [];
  for (const b of md.replace(/\r\n/g, "\n").split(/\n{2,}/).map((x) => x.trim()).filter(Boolean)) {
    const lines = b.split("\n").map((l) => l.trim());
    const note = NOTE.exec(b);
    const image = ARTICLE_IMAGE.exec(b);
    if (b.startsWith("### ")) out.push({ type: "h3", text: b.slice(4).trim() });
    else if (b.startsWith("## ")) {
      const text = b.slice(3).trim();
      const id = anchor(text) || "section";
      const same = out.filter((x) => x.id === id || x.id?.startsWith(`${id}--`)).length;
      out.push({ type: "h2", text, id: same ? `${id}--${same + 1}` : id });
    } else if (image) out.push({ type: "image", alt: image[1], src: image[2], caption: image[3] });
    else if (note) out.push({ type: "note", label: note[1], text: b.replace(/^>\s?/gm, "").replace(/^\w+: /, "").replace(/\n/g, " ").trim() });
    else if (b.startsWith("> ")) out.push({ type: "quote", text: b.replace(/^>\s?/gm, "").trim() });
    else if (lines.every((l) => l.startsWith("- "))) {
      const items = lines.map((l) => l.slice(2).trim());
      const box = ({ "key takeaways": "takeaways", sources: "sources" } as const)[(out.at(-1)?.type === "h2" ? out.at(-1)?.text ?? "" : "").toLowerCase()];
      if (box) out.pop();
      out.push({ type: box ?? "list", items });
    } else if (lines.every((l) => /^\d+\. /.test(l))) out.push({ type: "steps", items: lines.map((l) => l.replace(/^\d+\. /, "")) });
    else if (lines.length > 1 && lines.every((l) => l.startsWith("|"))) out.push({ type: "table", rows: lines.filter((l) => !/^[|\s:-]+$/.test(l)).map((l) => l.replace(/^\||\|$/g, "").split("|").map((c) => c.trim())) });
    else out.push({ type: "p", text: b.replace(/\n/g, " ") });
  }
  return out;
}

/** "Q: … / A: …" pairs, as typed in the admin. */
const toFaq = (text: string): FaqItem[] =>
  text.split(/^Q:/m).slice(1).map((x) => {
    const [q = "", ...a] = x.split(/^A:/m);
    return { q: q.trim(), a: a.join("A:").trim() };
  }).filter((x) => x.q && x.a);

function toPost(r: CmsRow): Post {
  const content = s(r.content);
  const category = CATEGORIES.includes(s(r.category) as Post["category"]) ? (s(r.category) as Post["category"]) : "Case Insights";
  const words = content.replace(/\]\([^)]*\)/g, "]").split(/[\s|]+/).filter(Boolean).length;
  const created = new Date(String(r.created_at ?? ""));
  const modified = new Date(s(r.updated_at));
  return {
    slug: s(r.slug),
    title: s(r.title),
    category,
    author: s(r.author) || "NovaBloom Team",
    excerpt: s(r.excerpt) || opening(content),
    read: `${Math.max(1, Math.round(words / 200))} min read`,
    date: (Number.isNaN(created.getTime()) ? new Date() : created).toISOString().slice(0, 10),
    modified: Number.isNaN(modified.getTime()) ? "" : modified.toISOString(),
    cover: s(r.cover_image),
    body: toBody(content),
    metaTitle: s(r.meta_title) || s(r.title),
    faq: toFaq(s(r.faq)),
    ready: !placeholder(content) && !placeholder(s(r.excerpt)),
  };
}

/** "value | label" per line. */
const toMetrics = (text: string) =>
  text.split("\n").map((l) => l.split("|").map((x) => x.trim())).filter(([v]) => v).map(([value = "", label = ""]) => ({ value, label }));

/** The quote that shipped with the made-up sample project. It must never appear under a real client's name. */
const SAMPLE_QUOTE = "our leads doubled in three months";

function toProject(r: CmsRow): Project {
  const result = s(r.headline_result);
  const metrics = toMetrics(s(r.metrics));
  const delivered = s(r.services_delivered).split(",").map((x) => x.trim()).filter(Boolean);
  const challenge = s(r.challenge);
  const solution = s(r.strategy);
  const quote = s(r.quote);
  return {
    slug: s(r.slug),
    title: s(r.title),
    client: s(r.client),
    industry: s(r.industry),
    tags: [...delivered, s(r.industry)].filter(Boolean),
    services: [s(r.industry), ...delivered].filter(Boolean),
    cover: s(r.cover_image) || img.atlas,
    result,
    resultLabel: metrics[0] ? `${metrics[0].value} ${metrics[0].label}` : result,
    summary: s(r.summary) || challenge.split(". ")[0] || "",
    challenge,
    solution,
    metrics,
    quote: quote && !quote.includes(SAMPLE_QUOTE) ? { text: quote, by: s(r.quote_author) } : undefined,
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

/** A stat still at zero ("0", "0%", "0+") has no real number yet, so the site leaves it out until the admin panel has one. */
const hasNumber = (r: CmsRow, projectCount: number) => (s(r.value) === "auto" ? projectCount > 0 : !/^\D*0+([.,]0+)?\D*$/.test(s(r.value)));

function toService(r: CmsRow, stats: CmsRow[], projectCount: number): ServicePageData {
  const slug = s(r.slug);
  const key = KEYS[slug] ?? "custom";
  const name = s(r.name);
  const description = s(r.description);
  const copy = serviceCopy[key];
  return {
    slug,
    name,
    key,
    image: s(r.image) || img.hero,
    priceGroup: name,
    metaTitle: s(r.meta_title) || `${name}: ${s(r.tagline) || "NovaBloom"}`,
    metaDescription: s(r.meta_description) || description || `${name} from NovaBloom.`,
    bestFor: s(r.best_for),
    timeline: s(r.timeline),
    billing: s(r.billing),
    hero: { label: name, title: s(r.tagline) || name, text: description },
    offerings: { ...copy.offerings, items: toOffers(s(r.includes), s(r.icon) || "layers") },
    stats: {
      ...copy.stats,
      items: stats.filter((x) => s(x.group_name) === slug && hasNumber(x, projectCount)).map((x) => ({
        value: s(x.value) === "auto" ? String(projectCount) : s(x.value),
        label: s(x.label),
      })),
    },
    cta: { title: s(r.cta_title) || `Let’s grow your ${name.toLowerCase()}`, text: s(r.cta_text) || "Tell us about your project and get a scoped quote." },
  };
}

export const mapServices = (data: CmsContent | null): ServicePageData[] =>
  (data?.services ?? []).map((r) => toService(r, data?.stats ?? [], data?.projects.length ?? 0));

/** Plan lines that describe who it suits or what costs extra: shown as notes, never with a tick. */
const isNote = (line: string) => /^(best for|not included)/i.test(line);

export function mapPricing(data: CmsContent | null): Record<string, Tier[]> {
  const out: Record<string, Tier[]> = {};
  for (const r of data?.packages ?? []) {
    const lines = s(r.points).split("\n").map((x) => x.trim()).filter(Boolean);
    (out[s(r.group_name)] ??= []).push({
      name: s(r.name),
      price: s(r.price),
      period: s(r.period),
      points: lines.filter((l) => !isNote(l)),
      notes: lines.filter(isNote),
      cta: s(r.cta) || `Choose ${s(r.name)}`,
      featured: Number(r.featured) === 1,
    });
  }
  return out;
}

export const mapPosts = (data: CmsContent | null): Post[] => (data?.posts ?? []).map(toPost);

export const mapProjects = (data: CmsContent | null): Project[] => (data?.projects ?? []).map(toProject).reverse();

export const mapReviews = (data: CmsContent | null) =>
  (data?.testimonials ?? []).map((r) => ({
    quote: s(r.review),
    name: s(r.client_name),
    role: s(r.company),
    avatar: s(r.avatar),
    rating: Math.min(5, Math.max(1, Number(r.rating) || 5)),
  }));

export const mapSettings = (data: CmsContent | null) => data?.settings ?? {};

export function mapSite(data: CmsContent | null) {
  const c = mapSettings(data);
  return {
    ...staticSite,
    email: c.public_email || staticSite.email,
    phone: c.phone || staticSite.phone,
    whatsapp: c.whatsapp || staticSite.whatsapp,
    booking: c.booking_link || staticSite.booking,
  };
}

export const mapFaqs = (data: CmsContent | null, quick = false): { group: string; item: FaqItem }[] =>
  (data?.faqs ?? []).filter((r) => !quick || Number(r.quick) === 1).map((r) => ({ group: s(r.group_name), item: { q: s(r.question), a: s(r.answer) } }));

const SERVICE_FAQ_GROUP: Partial<Record<ServiceKey, string>> = { web: "Working with us", seo: "SEO & AEO", social: "Social media", brand: "Brand kit design" };

/** Questions about one service, then the contract questions that apply to all. Falls back to the quick answers. */
export function mapServiceFaqs(data: CmsContent | null, key: ServiceKey): FaqItem[] {
  const all = mapFaqs(data);
  const own = all.filter((f) => f.group === SERVICE_FAQ_GROUP[key]);
  const picked = own.length ? [...own, ...all.filter((f) => f.group === "Pricing & contracts")] : mapFaqs(data, true);
  return picked.map((f) => f.item);
}

export function mapFaqGroups(data: CmsContent | null): { title: string; items: FaqItem[] }[] {
  const groups: { title: string; items: FaqItem[] }[] = [];
  for (const { group, item } of mapFaqs(data)) {
    const g = groups.find((x) => x.title === group) ?? (groups.push({ title: group, items: [] }), groups[groups.length - 1]);
    g?.items.push(item);
  }
  return groups;
}

/** The "About NovaBloom" questions, shown on the home page as well as the FAQ page. */
export const aboutFaqs = (groups: { title: string; items: FaqItem[] }[]) => groups.find((g) => g.title === "About NovaBloom")?.items ?? [];

export function mapStats(data: CmsContent | null, group: string): { value: string; label: string }[] {
  const done = data?.projects.length ?? 0;
  return (data?.stats ?? []).filter((r) => s(r.group_name) === group && hasNumber(r, done)).map((r) => ({
    value: s(r.value) === "auto" ? String(done) : s(r.value),
    label: s(r.label),
  }));
}

export const mapTeam = (data: CmsContent | null) =>
  (data?.team ?? []).map((r) => ({ name: s(r.name), role: s(r.role), photo: s(r.photo) }));

export const mapJobs = (data: CmsContent | null) =>
  (data?.jobs ?? []).map((r) => ({ title: s(r.title), details: s(r.details) }));

export const mapList = (data: CmsContent | null, group: string): { title: string; text: string }[] =>
  (data?.lists ?? []).filter((r) => s(r.group_name) === group).map((r) => ({ title: s(r.title), text: s(r.text) }));
