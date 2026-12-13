import { img } from "./site";

/** Page copy only. Lists, numbers, services and reviews come from the admin panel (see lib/cms.ts). */
export const home = {
  hero: { label: "Web · SEO & AEO · Social — one team, one bloom", title: "Websites that work.\n*Brands that bloom.*",
    // TODO(copy): placeholder proof chips copied from the design; replace with real figures before launch.
    chips: [{ icon: "star", text: "4.9 on Clutch" }, { icon: "chart", text: "+212% organic leads" }] as [{ icon: string; text: string }, { icon: string; text: string }], text: "We design, build and grow brands across web, search and social — so your business gets found, remembered and chosen." },
  trusted: { label: "Trusted by growing brands" },
  services: {
    label: "What we do", title: "Three services. *One bloom.*", text: "Pick a starting point — every service plugs into the others.",
    teasers: {
      web: { tag: "WEB DEVELOPMENT", title: "Websites that look premium and *convert.*", text: "Fast, accessible, SEO-ready sites and custom apps on React and Next.js.", cta: "Explore web development" },
      seo: { tag: "SEO & AEO", title: "Be found. Be cited by AI.", text: "Rank in Google and become the answer in AI Overviews, ChatGPT and Perplexity.", cta: "Explore" },
      social: { tag: "SOCIAL MEDIA", title: "Content people follow.", text: "Strategy, reels and community management that grow an engaged audience.", cta: "Explore" },
    } as Record<string, { tag: string; title: string; text: string; cta: string }>,
  },
  results: { label: "Results in numbers", title: "Growth you can measure", text: "Real outcomes from real client work — tracked monthly, reported transparently." },
  featured: { label: "Featured work", title: "Results that *speak louder*", text: "Three recent projects, three measurable wins.", cta: "See all work" },
  process: { label: "Our process", title: "From first call to *compounding growth*" },
  why: { label: "Why NovaBloom", title: "One team. *Zero finger-pointing.*", image: img.team },
  insights: { label: "Insights", title: "Fresh from the blog" },
  cta: { title: "Ready to make your\n*brand bloom?*", text: "Book a free 30-minute strategy call. No pressure, no jargon — just a clear plan." },
};
