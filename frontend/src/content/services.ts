/** Page copy only. Services, offerings, stats, prices and the lists on service pages come from the admin panel (see lib/cms.ts). */
export type Offer = { t: string; d: string; icon: string };
export type Stat = { value: string; label: string };

export const servicesIndex = {
  hero: { label: "Services", title: "NovaBloom services to help you *grow*", text: "Web development, SEO & AEO, social media management and brand kit design. Pick one service, or combine them for faster, compounding results." },
  selector: { label: "Find your fit", title: "What do you *need?*", note: "Chips filter the recommended services and packages below in real time.", chips: [
    { label: "Website", match: "web" }, { label: "Rankings", match: "seo" }, { label: "AI visibility", match: "seo" }, { label: "Social growth", match: "social" }, { label: "Brand identity", match: "brand" },
  ] },
  growth: { label: "Our services", title: "Choose your *growth* lever" },
  compare: { label: "Compare", title: "Compare our *services*" },
  bundles: { label: "Bundled packages", title: "Launch · Grow · *Bloom 360*" },
  cta: { title: "Not sure where to start?", text: "A free strategy call will point you to the right service." },
};

export type ServiceKey = "web" | "seo" | "social" | "brand" | "custom";

export type ServicePageData = {
  slug: string; key: ServiceKey; name: string; metaTitle: string; metaDescription: string; image: string;
  bestFor: string; timeline: string; billing: string; priceGroup: string;
  hero: { label: string; title: string; text: string }; offerings: { label: string; title: string; items: Offer[] };
  stats: { label: string; title: string; items: Stat[] }; cta: { title: string; text: string };
};

/** Section headings that depend on the kind of service page. */
export const serviceCopy: Record<ServiceKey, { offerings: { label: string; title: string }; stats: { label: string; title: string }; pricing: { label: string; title: string } }> = {
  web: { offerings: { label: "What we build", title: "Offerings" }, stats: { label: "Related results", title: "Websites that perform" }, pricing: { label: "Packages", title: "Pick your package" } },
  seo: { offerings: { label: "What’s included", title: "Offerings" }, stats: { label: "Results", title: "Visible growth" }, pricing: { label: "Packages", title: "Pick your plan" } },
  social: { offerings: { label: "What’s included", title: "Offerings" }, stats: { label: "Results", title: "Audiences that engage" }, pricing: { label: "Packages", title: "Pick your pace" } },
  brand: { offerings: { label: "What’s included", title: "A brand identity people remember" }, stats: { label: "Results", title: "Results that count" }, pricing: { label: "Packages", title: "Start your brand kit" } },
  custom: { offerings: { label: "What’s included", title: "Offerings" }, stats: { label: "Results", title: "Results that count" }, pricing: { label: "Packages", title: "Pick your plan" } },
};

export const webExtras = {
  stack: { label: "Tech showcase", title: "Our stack" },
  timeline: { label: "Process", title: "How a larger build runs" },
  perf: { label: "Performance promise", title: "Core Web Vitals, passed", text: "Every site targets Lighthouse 90+ across Performance, Accessibility, Best Practices and SEO.", points: ["Static generation for instant loads", "Optimized images (WebP/AVIF)", "WCAG 2.2 AA accessibility"] },
};

export const seoExtras = {
  diff: { label: "The difference", title: "SEO ranks you. AEO gets you cited.", items: [
    { tag: "SEO", t: "Ranks you in search results", d: "Technical, on-page, local and link building so you appear for the keywords your customers search." },
    { tag: "AEO", t: "Gets your brand cited in AI answers", d: "Answer Engine Optimization: FAQ/HowTo content, entities and schema so AI and featured snippets quote you." },
  ] },
  audit: { label: "Free mini audit", title: "See where you stand", text: "Enter your URL and email for a quick SEO & AEO report with title, meta, headings, schema and page-speed checks." },
  sample: { label: "Sample report", title: "What you get", text: "A scored report with prioritized fixes you can act on right away." },
};

export const socialExtras = {
  platforms: { label: "Platforms", title: "Where we work" },
  feed: { label: "Feed makeover", title: "Before and after", text: "Drag the slider to compare a social feed before and after a NovaBloom makeover.", points: ["Consistent visual system", "Reels-first content mix", "Clear calls to action"] },
  calendar: { label: "Sample calendar", title: "A week of content" },
};
