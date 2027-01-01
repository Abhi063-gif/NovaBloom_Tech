import type { Row } from "./store.js";

// Starter content taken from the Figma copy. Every value here can be edited or removed in the admin panel.
// Placeholders (names, numbers, client logos) are marked in the admin docs and in the final report.

/** "Title: description | icon" lines, the format the Services form uses for offerings. */
const offers = (list: [string, string, string][]) => list.map(([t, d, icon]) => `${t}: ${d} | ${icon}`).join("\n");

export const services: Row[] = [
  { name: "Web Development", slug: "web-development", tagline: "Websites built to convert", starting_price: "From ₹5,000", billing: "One-time", icon: "browser", visible: 1, display_order: 1,
    image: "/assets/service-web.webp", best_for: "New or outdated site", timeline: "4–6 weeks",
    meta_title: "Web development agency: fast, SEO-ready websites",
    meta_description: "NovaBloom builds fast, accessible, SEO-ready business websites, landing pages, e-commerce and custom apps on React and Next.js. Get a scoped quote.",
    description: "Fast, accessible, SEO-ready sites on a modern React and Next.js stack.",
    cta_title: "Let’s build something that blooms", cta_text: "Tell us about your project and get a scoped quote.",
    includes: offers([["Business websites", "Clear, credible sites that turn visitors into leads.", "browser"], ["Landing pages", "Campaign pages tuned for conversion.", "target"], ["E-commerce", "Stores built to sell and scale.", "cart"],
      ["Custom web apps", "React and Node apps for your workflow.", "code"], ["CMS sites", "Edit content yourself, no developer needed.", "edit"], ["Website redesign", "Refresh outdated sites without losing rankings.", "layers"],
      ["Maintenance & hosting", "Updates, backups and uptime monitoring.", "wrench"]]) },
  { name: "SEO & AEO", slug: "seo-aeo", tagline: "Found in search. Cited by AI.", starting_price: "From ₹5,000 / mo", billing: "Monthly", icon: "search", visible: 1, display_order: 2,
    image: "/assets/service-seo.webp", best_for: "More organic leads", timeline: "3–6 months",
    meta_title: "SEO & AEO agency: rank on Google, be cited by AI",
    meta_description: "Technical SEO, local SEO, schema and Answer Engine Optimization (AEO) so you rank in Google and get cited in AI Overviews, ChatGPT and Perplexity.",
    description: "Rank in results and become the answer in Google AI Overviews, ChatGPT and Perplexity.",
    cta_title: "Get found — and cited", cta_text: "Start with a free SEO & AEO audit.",
    includes: offers([["Technical SEO audit", "Crawl, speed and indexing fixes.", "search"], ["On-page SEO", "Titles, headings and content structure.", "edit"], ["Local SEO & GBP", "Google Business Profile and local pack.", "pin"],
      ["Content strategy", "Topics that match search intent.", "layers"], ["Link building", "Authority links from relevant sites.", "link"], ["Schema markup", "Rich results and entity clarity.", "schema"],
      ["AEO", "FAQ/HowTo, entities, conversational content.", "chat"], ["Monthly reporting", "Clear rankings, traffic and leads.", "chart"]]) },
  { name: "Social Media Management", slug: "social-media", tagline: "Content that connects", starting_price: "From ₹5,999 / mo", billing: "Monthly", icon: "megaphone", visible: 1, display_order: 3,
    image: "/assets/service-social.webp", best_for: "Brand awareness", timeline: "Ongoing",
    meta_title: "Social media management: reels, posts, community",
    meta_description: "NovaBloom plans, creates and manages your social media: content calendars, reels, carousels, community management and paid social that grow an engaged audience.",
    description: "Strategy, creative and community across every platform that matters.",
    cta_title: "Grow an audience that cares", cta_text: "Let’s plan your first 30 days of content.",
    includes: offers([["Strategy & calendars", "Plans built around your goals.", "calendar"], ["Reels & short video", "Scroll-stopping short-form video.", "video"], ["Carousels & posts", "Designed static and carousel content.", "image"],
      ["Community management", "Replies, DMs and moderation.", "users"], ["Paid social ads", "Targeted campaigns that convert.", "megaphone"], ["Influencer collaboration", "Partnerships with the right voices.", "heart"],
      ["Analytics", "Monthly performance insights.", "chart"]]) },
  { name: "Brand Kit Design", slug: "brand-kit-design", tagline: "More than a logo. An identity that speaks.", starting_price: "From ₹6,999", billing: "One-time", icon: "palette", visible: 1, display_order: 4,
    image: "/assets/service-brand.webp", best_for: "Startups, entrepreneurs, small businesses, personal brands and businesses looking to establish or refresh their visual identity", timeline: "5–10 business days",
    meta_title: "Brand kit design: logo, colours and guidelines",
    meta_description: "NovaBloom designs brand kits: custom logos, colour palettes, typography and brand guidelines that keep your brand consistent on every platform.",
    description: "We build brand identities that go beyond logos. From defining your visual direction to creating a cohesive design system, we bring your brand’s personality, values and vision to life. Every element is thoughtfully designed to make your brand distinctive, consistent and instantly recognisable across every platform.",
    cta_title: "Give your brand a look worth remembering", cta_text: "Tell us about your project and get a scoped quote.",
    includes: offers([["Brand Strategy & Direction", "Define your brand’s personality, positioning and visual direction.", "compass"], ["Logo Design & Variations", "Create distinctive logos with versatile variations for every application.", "pen-tool"], ["Colour Palette", "Develop a strategic colour system that reflects your brand identity.", "palette"],
      ["Typography System", "Select and pair fonts that establish a consistent brand voice.", "type"], ["Visual Identity Elements", "Design patterns, icons, graphics and supporting visual assets.", "shapes"], ["Brand Guidelines", "Build a comprehensive guide for consistent brand application across platforms.", "book-open"],
      ["Brand Applications", "Extend your identity across social media, stationery and marketing materials.", "layers"]]) },
];

const faq = (group_name: string, question: string, answer: string, display_order: number, quick = 0): Row => ({ group_name, question, answer, quick, visible: answer === "TODO(copy)" ? 0 : 1, display_order });
export const faqs: Row[] = [
  faq("About NovaBloom", "What is NovaBloom?", "NovaBloom, also written NovaBloom Tech, is a digital marketing and web development agency in Jalandhar, Punjab, India. It builds websites, runs SEO and AEO, manages social media and designs brand kits for growing businesses. Its official website is novabloomtech.in.", 20),
  faq("About NovaBloom", "What services does NovaBloom offer?", "NovaBloom offers web development from ₹5,000, SEO & AEO from ₹5,000 per month, social media management from ₹5,999 per month and brand kit design from ₹6,999. Bundles that combine them start at ₹14,999. Prices exclude 18% GST.", 21),
  faq("About NovaBloom", "Where is NovaBloom based?", "NovaBloom is based in Jalandhar, Punjab, India, and works with businesses in India and abroad.", 22),
  faq("About NovaBloom", "Who founded NovaBloom?", "Abhishek Mishra founded NovaBloom in 2026, with co-founder Ankit, who leads SEO and AEO.", 23),
  faq("About NovaBloom", "Is NovaBloom a cosmetics or skincare brand?", "No. NovaBloom (NovaBloom Tech) is a web development and digital marketing agency. It does not sell cosmetics or skincare, and it is not connected with other companies that use a similar name.", 24),
  faq("About NovaBloom", "How do I contact NovaBloom?", "Email admin@novabloomtech.in, call or WhatsApp +91 628 453 3286, or send a message from the Contact page. NovaBloom replies within one business day.", 25),
  faq("Working with us", "How long does a website take?", "Most business websites launch in 4–6 weeks. Larger e-commerce or custom builds take 8–12 weeks, and we agree a timeline before we start.", 1),
  faq("Working with us", "Do I own my website?", "TODO(copy)", 2),
  faq("Working with us", "Do you offer ongoing support?", "TODO(copy)", 3),
  faq("SEO & AEO", "What is AEO?", "AEO (answer engine optimisation) means shaping your content so AI assistants and featured snippets quote you. It covers clear answers to real questions, consistent business details and schema markup.", 4),
  faq("SEO & AEO", "How long until SEO shows results?", "TODO(copy)", 5),
  faq("Pricing & contracts", "Are there lock-in contracts?", "TODO(copy)", 6),
  faq("Pricing & contracts", "Can I mix services?", "Yes. Every service plugs into the others, and the Launch, Grow and Bloom 360 bundles combine them.", 7),
  faq("Quick answers", "How long does a project take?", "Most business websites launch in 4–6 weeks, depending on scope.", 8, 1),
  faq("Quick answers", "Do you offer monthly plans?", "SEO & AEO, social media and the Grow and Bloom 360 bundles are monthly. Websites, brand kits and the Launch bundle are one-time.", 9, 1),
  faq("Quick answers", "How is pricing decided?", "Final quotes depend on scope. Use the cost estimator for a range.", 10, 1),
  faq("Working with us", "How much does a website cost?", "Our website packages cost ₹5,000 for up to 3 pages, ₹9,000 for up to 7 pages with a CMS and blog, and ₹15,000 for up to 13 pages. Prices exclude 18% GST. Custom apps and e-commerce are quoted separately.", 11),
  faq("SEO & AEO", "What is the difference between SEO and AEO?", "SEO helps your pages rank in search results. AEO helps AI assistants and featured snippets quote your brand in their answers. The two work together, because answer engines rely on pages they can find and trust.", 12),
  faq("SEO & AEO", "How much do SEO and AEO cost?", "Our SEO & AEO plans cost ₹5,000, ₹10,000 or ₹15,000 per month, excluding 18% GST, with a three-month minimum. The plans differ in the number of articles, link building and local SEO.", 13),
  faq("SEO & AEO", "What is in the free audit?", "A technical SEO score, a Core Web Vitals check, an AEO and AI visibility review, and your top five quick wins. It also includes a free 20-minute walkthrough call.", 14),
  faq("Social media", "What does social media management include?", "Every plan covers posts, reels, content planning, captions, scheduling and a monthly report. Growth and Scale add community management and Instagram and Facebook Ads management. Your advertising budget is paid separately to Meta.", 15),
  faq("Social media", "How much does social media management cost?", "Plans cost ₹5,999 per month for 12 posts and 4 reels on 1 platform, ₹9,999 for 16 posts and 6 reels on 2 platforms with ads management, and ₹14,999 for 20 posts and 8 reels on 3 platforms with advanced ads. Prices exclude 18% GST and your advertising budget.", 16),
  faq("Brand kit design", "What is included in a brand kit?", "Starter covers logo design, a colour palette, typography and basic brand guidelines. Professional adds a business card, social media templates, stationery and usage guidelines. Complete adds brand strategy, multiple logo variations and marketing collateral.", 17),
  faq("Brand kit design", "How much does a brand kit cost?", "Starter Brand Identity costs ₹6,999, Professional Brand Kit ₹11,999 and Complete Brand Identity ₹19,999. Each is a one-time price, excluding 18% GST.", 18),
  faq("Brand kit design", "How long does a brand kit take?", "A brand kit typically takes 5–10 business days.", 19),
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
const item = (group_name: string, title: string, text = "", visible = 1): Row => ({ group_name, title, text, visible, display_order: ++order });
export const lists: Row[] = [
  ...["Northwind", "Lumen", "Harbor & Co.", "Verde Clinic", "Atlas Realty", "Nova Foods"].map((n) => item("trusted", n, "", 0)), // fictional names: hidden until real client names replace them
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
  ...["Meta Business Suite", "GA4", "Search Console", "Figma"].map((n) => item("tools", n)),
];

/** Extra fields for the sample projects. Filled into existing rows only where they are still empty. */
export const projectExtras: Record<string, Row> = {
  "atlas-realty": { summary: "How a rebuilt site and local SEO tripled qualified enquiries in six months.", metrics: "+212% | organic leads\n#1 | local pack ranking\n3.4x | enquiry conversion\n6 mo | time to results",
    quote: "NovaBloom rebuilt our site and our leads doubled in three months.", quote_author: "Meera Joshi · Atlas Realty" },
  "verde-clinic": { metrics: "#1 | local pack ranking" },
  "nova-foods": { metrics: "4.1x | social engagement" },
};
