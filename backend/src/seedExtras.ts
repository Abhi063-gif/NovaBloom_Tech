import type { Row } from "./store.js";

// Starter content taken from the Figma copy. Every value here can be edited or removed in the admin panel.
// Placeholders (names, numbers, client logos) are marked in the admin docs and in the final report.

/** "Title: description | icon" lines, the format the Services form uses for offerings. */
const offers = (list: [string, string, string][]) => list.map(([t, d, icon]) => `${t}: ${d} | ${icon}`).join("\n");

export const services: Row[] = [
  { name: "Web Development", slug: "web-development", tagline: "Websites built to convert", starting_price: "From ₹5,000", billing: "One-time", icon: "browser", visible: 1, display_order: 1,
    image: "/assets/service-web.webp", best_for: "New or outdated site", timeline: "3–8 weeks",
    meta_title: "Web development agency: fast, SEO-ready websites",
    meta_description: "NovaBloom builds fast, accessible, SEO-ready business websites, landing pages, e-commerce and custom apps on React and Next.js. Get a scoped quote.",
    description: "Fast, accessible, SEO-ready sites on a modern React and Next.js stack.",
    cta_title: "Let’s build something that blooms", cta_text: "Tell us about your project and get a scoped quote.",
    includes: offers([["Business websites", "Clear, credible sites that turn visitors into leads.", "browser"], ["Landing pages", "Campaign pages tuned for conversion.", "target"], ["E-commerce", "Stores built to sell and scale.", "cart"],
      ["Custom web apps", "React and Node apps for your workflow.", "code"], ["CMS sites", "Edit content yourself, no developer needed.", "edit"], ["Website redesign", "Refresh outdated sites without losing rankings.", "layers"],
      ["Maintenance & hosting", "Updates, backups and uptime monitoring.", "wrench"]]) },
  { name: "SEO & AEO", slug: "seo-aeo", tagline: "Found in search. Cited by AI.", starting_price: "From ₹5,000 / mo", billing: "Monthly", icon: "search", visible: 1, display_order: 2,
    image: "/assets/service-seo.webp", best_for: "More organic leads", timeline: "3–6 months",
    meta_title: "SEO & AEO agency: rank in Google, get cited by AI",
    meta_description: "Technical SEO, local SEO, schema and Answer Engine Optimization (AEO) so you rank in Google and get cited in AI Overviews, ChatGPT and Perplexity.",
    description: "Rank in results and become the answer in Google AI Overviews, ChatGPT and Perplexity.",
    cta_title: "Get found — and cited", cta_text: "Start with a free SEO & AEO audit.",
    includes: offers([["Technical SEO audit", "Crawl, speed and indexing fixes.", "search"], ["On-page SEO", "Titles, headings and content structure.", "edit"], ["Local SEO & GBP", "Google Business Profile and local pack.", "pin"],
      ["Content strategy", "Topics that match search intent.", "layers"], ["Link building", "Authority links from relevant sites.", "link"], ["Schema markup", "Rich results and entity clarity.", "schema"],
      ["AEO", "FAQ/HowTo, entities, conversational content.", "chat"], ["Monthly reporting", "Clear rankings, traffic and leads.", "chart"]]) },
  { name: "Social Media Management", slug: "social-media", tagline: "Content that connects", starting_price: "From ₹5,000 / mo", billing: "Monthly", icon: "megaphone", visible: 1, display_order: 3,
    image: "/assets/service-social.webp", best_for: "Brand awareness", timeline: "Ongoing",
    meta_title: "Social media management: strategy, reels & community",
    meta_description: "NovaBloom plans, creates and manages your social media: content calendars, reels, carousels, community management and paid social that grow an engaged audience.",
    description: "Strategy, creative and community across every platform that matters.",
    cta_title: "Grow an audience that cares", cta_text: "Let’s plan your first 30 days of content.",
    includes: offers([["Strategy & calendars", "Plans built around your goals.", "calendar"], ["Reels & short video", "Scroll-stopping short-form video.", "video"], ["Carousels & posts", "Designed static and carousel content.", "image"],
      ["Community management", "Replies, DMs and moderation.", "users"], ["Paid social ads", "Targeted campaigns that convert.", "megaphone"], ["Influencer collaboration", "Partnerships with the right voices.", "heart"],
      ["Analytics", "Monthly performance insights.", "chart"]]) },
];

const faq = (group_name: string, question: string, answer: string, display_order: number, quick = 0): Row => ({ group_name, question, answer, quick, visible: answer === "TODO(copy)" ? 0 : 1, display_order });
export const faqs: Row[] = [
  faq("Working with us", "How long does a website take?", "Most business websites launch in 4–6 weeks. Larger e-commerce or custom builds take 8–12 weeks, and we agree a timeline before we start.", 1),
  faq("Working with us", "Do I own my website?", "TODO(copy)", 2),
  faq("Working with us", "Do you offer ongoing support?", "TODO(copy)", 3),
  faq("SEO & AEO", "What is AEO?", "Answer Engine Optimization: FAQ/HowTo content, entities and schema so AI and featured snippets quote you.", 4),
  faq("SEO & AEO", "How long until SEO shows results?", "TODO(copy)", 5),
  faq("Pricing & contracts", "Are there lock-in contracts?", "TODO(copy)", 6),
  faq("Pricing & contracts", "Can I mix services?", "Yes. Every service plugs into the others, and the Launch, Grow and Bloom 360 bundles combine them.", 7),
  faq("Quick answers", "How long does a project take?", "Most business websites ship in 3–6 weeks depending on scope.", 8, 1),
  faq("Quick answers", "Do you offer monthly plans?", "SEO & AEO and social media are monthly; web projects are one-time with optional maintenance.", 9, 1),
  faq("Quick answers", "How is pricing decided?", "Final quotes depend on scope. Use the cost estimator for a range.", 10, 1),
];

const stat = (group_name: string, value: string, label: string, display_order: number): Row => ({ group_name, value, label, visible: 1, display_order });
// Numbers start at 0 so nothing invented is shown. "auto" counts published projects; edit the rest on the admin Dashboard.
export const stats: Row[] = [
  stat("home", "auto", "Projects delivered", 1), stat("home", "0", "Average organic traffic", 2), stat("home", "0", "Lighthouse performance", 3), stat("home", "0", "Client retention", 4),
  stat("web-development", "0", "Conversion lift", 5), stat("web-development", "0", "Average load time", 6), stat("web-development", "0", "Lighthouse score", 7), stat("web-development", "0", "Weeks to launch", 8),
  stat("seo-aeo", "0", "Organic traffic", 9), stat("seo-aeo", "0", "Local pack", 10), stat("seo-aeo", "0", "Qualified leads", 11), stat("seo-aeo", "0", "Answers citing clients", 12),
];

export const team: Row[] = [1, 2, 3, 4].map((n) => ({ name: "Name Surname", role: "Role", visible: 1, display_order: n }));

export const jobs: Row[] = [
  { title: "Senior Web Developer", details: "Remote · Full-time", visible: 1, display_order: 1 }, { title: "SEO & AEO Strategist", details: "Remote · Full-time", visible: 1, display_order: 2 },
  { title: "Social Media Manager", details: "Hybrid · Full-time", visible: 1, display_order: 3 }, { title: "Content Writer", details: "Remote · Contract", visible: 1, display_order: 4 },
];

let order = 0;
const item = (group_name: string, title: string, text = ""): Row => ({ group_name, title, text, visible: 1, display_order: ++order });
export const lists: Row[] = [
  ...["Northwind", "Lumen", "Harbor & Co.", "Verde Clinic", "Atlas Realty", "Nova Foods"].map((n) => item("trusted", n)),
  ...["React", "Next.js", "Node.js", "MySQL", "Tailwind", "Prisma", "Redis", "Cloudflare"].map((n) => item("stack", n)),
  item("timeline", "Week 1–2", "Discovery & design"), item("timeline", "Week 3–5", "Frontend build"), item("timeline", "Week 4–6", "Backend & data"), item("timeline", "Week 8–9", "QA & SEO"), item("timeline", "Week 10", "Launch & grow"),
  ...["Instagram", "Facebook", "LinkedIn", "YouTube", "X"].map((n) => item("platforms", n)),
  item("calendar", "MON", "Reel"), item("calendar", "TUE", "Carousel"), item("calendar", "WED", "Story poll"), item("calendar", "THU", "Static post"), item("calendar", "FRI", "Live Q&A"),
  item("process", "Discover", "We learn your market, audience and goals."), item("process", "Strategy", "A clear roadmap across web, search and social."), item("process", "Build", "Design and development, in weekly sprints."),
  item("process", "Launch", "QA, SEO checks and a confident go-live."), item("process", "Grow", "Reporting, testing and continuous gains."),
  item("why", "Full-stack + marketing", "Developers and strategists under one roof."), item("why", "AI-ready SEO", "Content structured to be cited by AI answers."),
  item("why", "Transparent reporting", "Clear monthly numbers tied to revenue."), item("why", "Fast delivery", "Weeks, not quarters — without cutting corners."),
  item("about-values", "Clarity", "Plain-language plans and transparent reporting."), item("about-values", "Craft", "Detail-obsessed design and engineering."), item("about-values", "Care", "We treat your brand like our own."), item("about-values", "Results", "We measure what matters: leads and revenue."),
  item("careers-values", "Craft first", "We sweat the details and ship work we are proud of."), item("careers-values", "Remote-friendly", "Flexible hours and a team across time zones."), item("careers-values", "Always learning", "Learning budget and time to experiment."), item("careers-values", "Real ownership", "Small teams, real clients, visible impact."),
  ...["Google Partner", "Meta Business", "GA4", "Search Console", "Figma"].map((n) => item("tools", n)),
];

/** Extra fields for the sample projects. Filled into existing rows only where they are still empty. */
export const projectExtras: Record<string, Row> = {
  "atlas-realty": { summary: "How a rebuilt site and local SEO tripled qualified enquiries in six months.", metrics: "+212% | organic leads\n#1 | local pack ranking\n3.4x | enquiry conversion\n6 mo | time to results",
    quote: "NovaBloom rebuilt our site and our leads doubled in three months.", quote_author: "Meera Joshi · Atlas Realty" },
  "verde-clinic": { metrics: "#1 | local pack ranking" },
  "nova-foods": { metrics: "4.1x | social engagement" },
};
