import { articles } from "./seedArticles.js";
import { faqs, jobs, lists, projectExtras, services, stats, team } from "./seedExtras.js";
import { faqAnswers, projectFill, sampleProjects, samplePosts, sampleReviews, sampleTeam } from "./seedSample.js";
import type { Row, Store } from "./store.js";

// Starter content, taken from the Figma copy. Edit or replace everything in the admin panel.
// INR pricing (excl. 18% GST). Points starting "Best for" or "Not included" show as notes under the list. Edit in Admin → Pricing plans.
const plan = (group_name: string, name: string, price: string, period: string, points: string[], display_order: number, featured = 0): Row =>
  ({ group_name, name, slug: `${group_name}-${name}`.toLowerCase().replace(/[^a-z0-9]+/g, "-"), price, period, points: points.join("\n"), cta: group_name === "Bundles" ? "Get this bundle" : `Choose ${name}`, featured, visible: 1, display_order });
const packages: Row[] = [
  plan("Web Development", "Essential", "₹5,000", "One-time", ["Up to 3 pages", "Responsive design", "Basic SEO setup", "Contact form and WhatsApp button"], 1),
  plan("Web Development", "Professional", "₹9,000", "One-time", ["Up to 7 pages", "CMS & blog", "Advanced SEO + schema", "Analytics & conversion tracking"], 2, 1),
  plan("Web Development", "Enterprise", "₹15,000", "One-time", ["Up to 13 pages", "Everything in Professional", "Priority support for 3 months", "Custom apps and e-commerce quoted separately"], 3),
  plan("SEO & AEO", "Starter", "₹5,000", "Per month", ["Technical SEO audit", "On-page SEO for 5 pages", "Google Business Profile setup", "Monthly reporting"], 4),
  plan("SEO & AEO", "Growth", "₹10,000", "Per month", ["Content strategy and 2 articles a month", "Link building", "Schema markup", "AEO: FAQ and entity content"], 5, 1),
  plan("SEO & AEO", "Scale", "₹15,000", "Per month", ["Local SEO for up to 3 locations", "4 articles a month", "AEO across AI answers", "Priority support"], 6),
  plan("Social Media Management", "Starter", "₹8,000", "Social Presence · Per month", ["12 social media posts per month", "4 professionally designed reels", "Management of 1 platform (Instagram or Facebook)", "Captions, hashtags and content scheduling", "Basic audience engagement", "Monthly performance report", "Best for small businesses"], 7),
  plan("Social Media Management", "Growth", "₹15,000", "Social Media Marketing · Per month", ["16 social media posts per month", "8 professionally edited reels", "Management of 2 platforms (Instagram and Facebook)", "Instagram and Facebook Ads campaign management", "Audience targeting and campaign optimisation", "Community management and audience engagement", "Monthly content and promotional strategy", "Detailed monthly analytics and reporting", "Best for growing businesses", "Not included: advertising budget, paid separately to Meta"], 8, 1),
  plan("Social Media Management", "Scale", "₹25,000", "Brand Acceleration · Per month", ["20 social media posts per month", "12 professionally edited reels", "Management of 3 platforms", "Advanced Instagram and Facebook Ads management", "Multiple advertising campaign strategies", "Audience retargeting and lead generation campaigns", "Competitor and market analysis", "Priority community management", "Weekly performance monitoring", "Monthly growth strategy consultation", "Best for ambitious brands", "Not included: advertising budget, paid separately to Meta"], 9),
  plan("Bundles", "Launch", "₹24,999", "Digital Foundation · One-time payment", ["Professional website up to 7 pages", "Responsive mobile-first design", "Basic on-page SEO setup", "Google Analytics and tracking integration", "Basic brand identity integration", "30 days of post-launch technical support", "Best for startups and newly established businesses"], 10),
  plan("Bundles", "Grow", "₹29,999", "Digital Growth Engine · Per month", ["Complete SEO and AEO management", "12 monthly social media posts", "6 professionally edited reels", "Instagram and Facebook management", "Meta Ads campaign management", "Monthly content strategy", "Link building and search visibility optimisation", "Monthly analytics and performance reporting", "Best for businesses looking to increase visibility, enquiries and customer acquisition", "Not included: website development and advertising budget"], 11, 1),
  plan("Bundles", "Bloom 360", "₹49,999", "Complete Digital Domination · Per month", ["Everything included in Grow", "Advanced SEO and AEO strategy", "Social media management across 3 platforms", "20 posts and 12 reels monthly", "Advanced Meta Ads campaign management", "Lead generation and retargeting strategies", "Conversion rate optimisation", "Competitor research and market positioning", "Quarterly strategic planning", "Dedicated account management", "Priority support", "Best for established brands seeking comprehensive digital marketing and scalable growth", "Not included: website development and advertising budget"], 12),
  plan("Brand Kit Design", "Starter Brand Identity", "₹6,999", "One-time", ["Logo design", "Colour palette", "Typography", "Basic brand guidelines"], 13),
  plan("Brand Kit Design", "Professional Brand Kit", "₹11,999", "One-time", ["Everything in Starter", "Business card", "Social media templates", "Stationery", "Brand usage guidelines"], 14),
  plan("Brand Kit Design", "Complete Brand Identity", "₹19,999", "One-time", ["Everything in Professional", "Brand strategy", "Multiple logo variations", "Marketing collateral", "Comprehensive brand guidelines"], 15),
];

const baseProjects: Row[] = [
  { title: "Atlas Realty — lead engine", slug: "atlas-realty", client: "Atlas Realty", industry: "Real estate", services_delivered: "Web, SEO & AEO",
    challenge: "Atlas Realty had a dated site, no local visibility and enquiries that depended entirely on paid portals.",
    strategy: "We rebuilt the site for speed and conversion, restructured service pages, added schema and a local SEO programme.",
    headline_result: "+212% organic leads in 6 months", cover_image: "/assets/project-atlas.webp", published: 1 },
  { title: "Verde Clinic — local search", slug: "verde-clinic", client: "Verde Clinic", industry: "Healthcare", services_delivered: "SEO & AEO", challenge: "", strategy: "",
    headline_result: "#1 local pack ranking", cover_image: "/assets/project-verde.webp", published: 1 },
  { title: "Nova Foods — social growth", slug: "nova-foods", client: "Nova Foods", industry: "Restaurant", services_delivered: "Social", challenge: "", strategy: "",
    headline_result: "4.1x social engagement", cover_image: "/assets/project-nova.webp", published: 1 },
];

// The projects and reviews are fictional, so they start switched off: an editor replaces them with real work and publishes that.
const projects: Row[] = [...baseProjects, ...sampleProjects].map((x) => ({ ...x, published: 0 }));

const baseTestimonials: Row[] = [
  { client_name: "Meera Joshi", company: "Atlas Realty", rating: 5, visible: 1, review: "NovaBloom rebuilt our site and our leads doubled in three months." },
];

const basePosts: Row[] = [
  { title: "How to get cited in AI Overviews", slug: "how-to-get-cited-in-ai-overviews", category: "AEO", status: "published", author: "NovaBloom Team", meta_title: "How to get cited in AI Overviews",
    excerpt: "AI assistants and Google AI Overviews increasingly answer questions directly. Being the source they quote is the new first page of search.",
    content: "AI assistants and Google AI Overviews increasingly answer questions directly. Being the source they quote is the new first page of search.\n\n## Answer the question first\n\nLead each page with a clear, concise answer, then support it with depth. Engines extract short, self-contained passages.\n\n> Write for the question, structure for the machine.\n\n## Structure with schema and FAQs\n\n- Add FAQ and Article schema to key pages\n- Name entities consistently across your site and profiles\n- Cite sources and keep facts up to date",
    faq: "Q: What is AEO?\nA: Answer Engine Optimization: FAQ/HowTo content, entities and schema so AI and featured snippets quote you." },
  { title: "Why Core Web Vitals matter for rankings", slug: "why-core-web-vitals-matter-for-rankings", category: "Web Dev", status: "published", author: "NovaBloom Team", meta_title: "Why Core Web Vitals matter for rankings",
    excerpt: "Core Web Vitals measure how fast a page loads, responds and stays stable. Here is what they are and how to improve them.",
    content: "Core Web Vitals are three measurements Google uses to describe real-world page experience: how quickly the main content loads, how quickly the page responds, and how stable the layout is while it loads.\n\n## The three metrics\n\n- Largest Contentful Paint (LCP): how fast the main content appears. Aim for 2.5 seconds or less.\n- Interaction to Next Paint (INP): how fast the page reacts to taps and clicks. Aim for 200 milliseconds or less.\n- Cumulative Layout Shift (CLS): how much the layout jumps around. Aim for 0.1 or less.\n\n## Do they affect rankings?\n\nPage experience is one of many signals Google uses. Great content still matters most, but a slow or unstable page loses visitors before they read it, and that costs leads whatever your position.\n\n## How to improve them\n\n- Compress images and serve modern formats such as WebP or AVIF\n- Set width and height on images so the layout does not jump\n- Load only the JavaScript a page needs\n- Use caching and a CDN to cut server response time\n\n> Fast is a feature your visitors notice even when they cannot name it.\n\n## Measure before you change anything\n\nTest key pages with PageSpeed Insights and the Core Web Vitals report in Google Search Console, fix the biggest issue first, then measure again.",
    faq: "Q: What is a good LCP score?\nA: Google considers 2.5 seconds or less good.\n\nQ: Where can I check my Core Web Vitals?\nA: PageSpeed Insights and the Core Web Vitals report in Google Search Console." },
  { title: "Local SEO checklist for service businesses", slug: "local-seo-checklist-for-service-businesses", category: "SEO", status: "published", author: "NovaBloom Team", meta_title: "Local SEO checklist for service businesses",
    excerpt: "A practical checklist to help a service business show up when nearby customers search.",
    content: "When someone searches for a service near them, Google shows a map pack first. This checklist covers the basics that help a service business appear there.\n\n## Claim and complete your Google Business Profile\n\n- Claim the profile and verify it\n- Choose the most accurate primary category\n- Add services, opening hours, photos and a clear description\n\n## Keep your details consistent\n\n- Use the same business name, address and phone number everywhere\n- Fix or remove old listings that show outdated details\n\n## Earn and answer reviews\n\n- Ask happy customers to leave a review after each job\n- Reply to every review, good or bad, politely and promptly\n\n## Build pages that match local searches\n\n- Create one page per service and, where relevant, per area you serve\n- Put your service, location and a clear call to action in the headings\n- Add LocalBusiness schema so search engines understand your details\n\n> Local SEO rewards businesses that are accurate, active and easy to trust.\n\n## Track what matters\n\nWatch calls, direction requests and form leads from your profile and your site, not just rankings.",
    faq: "Q: How long does local SEO take?\nA: Most businesses see movement over a few months, depending on competition and how complete the profile and site are." },
];

const testimonials: Row[] = [...baseTestimonials, ...sampleReviews].map((x) => ({ ...x, visible: 0 }));
const posts: Row[] = [...basePosts.map((x, i) => ({ ...x, cover_image: ['/assets/service-seo.webp', '/assets/project-nova.webp', '/assets/project-verde.webp'][i] })), ...samplePosts]
  .map((x: Row) => ({ ...x, ...articles.find((a) => a.slug === x.slug) }));

/** Fills empty fields of an existing row from the starter data, so upgraded databases get the new columns without losing edits. */
async function fillEmpty(store: Store, table: "services" | "portfolio" | "blog_posts", row: Row, extra: Row): Promise<void> {
  const patch = Object.fromEntries(Object.entries(extra).filter(([k]) => row[k] === null || row[k] === undefined || row[k] === ""));
  if (Object.keys(patch).length) await store.update(table, row.id as number, patch);
}

export async function seedContent(store: Store): Promise<void> {
  for (const [table, rows, key] of [["services", services, "slug"], ["packages", packages, "slug"], ["portfolio", projects, "slug"], ["blog_posts", posts, "slug"], ["testimonials", testimonials, "client_name"]] as const) {
    for (const row of rows) {
      const found = await store.findBy(table, key, row[key]);
      if (!found) { await store.create(table, table === "portfolio" ? { ...row, ...projectExtras[String(row.slug)], ...projectFill[String(row.slug)] } : row); continue; }
      if (table === "services") await fillEmpty(store, table, found, row);
      if (table === "portfolio") await fillEmpty(store, table, found, { ...row, ...projectExtras[String(row.slug)], ...projectFill[String(row.slug)] });
      if (table === "blog_posts") await fillEmpty(store, table, found, row);
    }
  }
  for (const [table, rows] of [["faqs", faqs], ["stats", stats], ["team_members", team], ["jobs", jobs], ["list_items", lists]] as const) {
    if (!(await store.list(table)).length) for (const row of rows) await store.create(table, row);
  }
  // Replace the bare placeholders from earlier seeds with the sample content, but never touch rows an editor has changed.
  const members = (await store.list("team_members")).sort((a, b) => Number(a.display_order) - Number(b.display_order));
  for (const [i, m] of members.entries()) if (m.name === "Name Surname" && sampleTeam[i]) await store.update("team_members", m.id as number, sampleTeam[i]);
  for (const q of await store.list("faqs")) {
    const answer = faqAnswers[String(q.question)];
    if (q.answer === "TODO(copy)" && answer) await store.update("faqs", q.id as number, { answer, visible: 1 });
  }
  const s = await store.getSettings();
  // Databases seeded before launch still hold the design placeholders: swap only those, never values an admin typed.
  const fixes: Record<string, string> = {};
  if (s.public_email === "hello@novabloom.com") fixes.public_email = "admin@novabloomtech.in";
  if (s.phone === "+00 000 000 0000") fixes.phone = "+91 628 453 3286; +91 708 718 5027";
  if (s.whatsapp === "+00 000 000 0000") fixes.whatsapp = "+91 628 453 3286; +91 708 718 5027";
  if (Object.keys(fixes).length) await store.setSettings(fixes);
  if (!Object.keys(s).length) await store.setSettings({ site_name: "NovaBloom", tagline: "Websites that work. Brands that bloom.", public_email: "admin@novabloomtech.in", phone: "+91 628 453 3286; +91 708 718 5027", whatsapp: "+91 628 453 3286; +91 708 718 5027", booking_link: "https://cal.com/novabloom", notify_leads: "1", notify_audits: "1", auto_reply: "1", maintenance_mode: "0" });
}
