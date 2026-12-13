import type { Row } from "./store.js";

// SAMPLE CONTENT so a fresh site looks complete. Every name, number and quote here is fictional:
// replace or delete it in the admin panel (Projects, Blog posts, Reviews, Team, FAQs) before launch.

export const sampleProjects: Row[] = [
  { title: "Lumen Dental — new patient bookings", slug: "lumen-dental", client: "Lumen Dental", industry: "Healthcare", services_delivered: "Web, SEO & AEO",
    challenge: "Lumen Dental's site was slow on phones and buried its booking form, so most visitors called or left.",
    strategy: "We rebuilt the site mobile-first, put online booking one tap from every page, and added local schema and service pages for each treatment.",
    headline_result: "+48% online bookings", cover_image: "/assets/service-web.webp", published: 1,
    summary: "A faster mobile site with one-tap booking and treatment pages that rank locally.", metrics: "+48% | online bookings\n1.1s | mobile load time\n96 | Lighthouse score\n4 mo | time to results",
    quote: "Patients now book themselves, and our front desk finally gets a quiet morning.", quote_author: "Dr. Kavya Rao · Lumen Dental" },
  { title: "Harbor & Co. — freight enquiries", slug: "harbor-and-co", client: "Harbor & Co.", industry: "Logistics", services_delivered: "Web, SEO & AEO",
    challenge: "Harbor & Co. ranked for its brand name only, and quote requests arrived as unstructured emails.",
    strategy: "We built lane and service landing pages, added a structured quote form and published answer-led guides that AI assistants quote.",
    headline_result: "3.2x qualified quote requests", cover_image: "/assets/service-seo.webp", published: 1,
    summary: "Lane pages and a structured quote form turned search traffic into qualified requests.", metrics: "3.2x | quote requests\n+140% | organic traffic\n12 | pages cited in AI answers\n5 mo | time to results",
    quote: "We stopped chasing vague emails. Requests now arrive with the details we need.", quote_author: "Rohan Desai · Harbor & Co." },
  { title: "Northwind Retail — store relaunch", slug: "northwind-retail", client: "Northwind Retail", industry: "E-commerce", services_delivered: "Web, Social",
    challenge: "Northwind's store looked dated, checkout lost shoppers, and social posts were irregular and unmeasured.",
    strategy: "We relaunched the store with a simpler checkout and ran a steady content calendar of reels and carousels tied to product drops.",
    headline_result: "+37% checkout completion", cover_image: "/assets/service-social.webp", published: 1,
    summary: "A simpler checkout and a steady social calendar lifted completed orders.", metrics: "+37% | checkout completion\n2.6x | social reach\n18k | new followers\n3 mo | time to results",
    quote: "The new store feels like us, and our product drops finally get noticed.", quote_author: "Isha Kulkarni · Northwind Retail" },
];

/** Fills what the three original projects were missing. */
export const projectFill: Record<string, Row> = {
  "verde-clinic": { summary: "Local SEO and answer-led pages that put Verde Clinic first in the local pack.",
    challenge: "Verde Clinic was invisible in map results for the treatments patients actually search for.",
    strategy: "We rebuilt its Google Business Profile, wrote a page per treatment with FAQ schema and earned local citations.",
    metrics: "#1 | local pack ranking\n+86% | calls from search\n24 | treatment pages\n4 mo | time to results", quote: "We went from page two to the top of the map in a season.", quote_author: "Dr. Anil Verde · Verde Clinic" },
  "nova-foods": { summary: "A consistent content calendar of reels and carousels that doubled engagement.",
    challenge: "Nova Foods posted when it had time, with no plan, no video and no way to see what worked.",
    strategy: "We set a weekly calendar, shot short-form reels around signature dishes and reported monthly on what to repeat.",
    metrics: "4.1x | social engagement\n+22k | followers\n9 | reels over 100k views\n3 mo | time to results", quote: "Every week there is something worth posting, and people actually show up.", quote_author: "Sana Qureshi · Nova Foods" },
};

export const sampleReviews: Row[] = [
  { client_name: "Dr. Kavya Rao", company: "Lumen Dental", rating: 5, visible: 1, review: "Bookings went up within weeks and the site finally loads instantly on phones." },
  { client_name: "Rohan Desai", company: "Harbor & Co.", rating: 5, visible: 1, review: "Clear plan, honest reporting and quote requests that are actually qualified." },
  { client_name: "Isha Kulkarni", company: "Northwind Retail", rating: 4, visible: 1, review: "Our store and our social finally look like one brand, and sales followed." },
];

export const sampleTeam: Row[] = [
  { name: "Aarav Mehta", role: "Founder & Strategy Lead" }, { name: "Priya Nair", role: "Head of SEO & AEO" },
  { name: "Kabir Shah", role: "Lead Web Developer" }, { name: "Diya Menon", role: "Social Media Manager" },
];

export const faqAnswers: Record<string, string> = {
  "Do I own my website?": "Yes. Once the final invoice is paid, the design, code and content built for you are yours, and we hand over every login.",
  "Do you offer ongoing support?": "Yes. Maintenance plans cover updates, backups, uptime monitoring and small changes, and you can add or stop them any time.",
  "How long until SEO shows results?": "Technical fixes can show within weeks, but most sites see steady ranking and lead gains in three to six months, depending on competition.",
  "Are there lock-in contracts?": "Web projects are one-time. Monthly SEO and social plans run on a three-month minimum, then roll month to month.",
};

const p = (title: string, slug: string, category: string, excerpt: string, content: string, cover: string, faq: string): Row =>
  ({ title, slug, category, status: "published", author: "NovaBloom Team", meta_title: title, excerpt, content, cover_image: cover, faq });

export const samplePosts: Row[] = [
  p("Schema markup: a practical starter guide", "schema-markup-starter-guide", "SEO", "Schema tells search engines what your page is about. Here is where to start and what to skip.",
    "Schema markup is a small block of structured data that tells search engines and AI assistants exactly what a page is: a business, a service, a question and its answer.\n\n## Start with these four types\n\n- Organization: your name, logo and contact details\n- LocalBusiness: address, hours and service area\n- Service: what you sell and where\n- FAQPage: real questions with short answers\n\n## Keep it honest\n\nOnly mark up what is visible on the page. Mismatched schema can lose rich results rather than win them.\n\n> Structured data should describe the page, not decorate it.\n\n## Test before you ship\n\nUse Google's Rich Results Test and fix every error before publishing.",
    "/assets/project-verde.webp", "Q: Does schema improve rankings directly?\nA: Not directly, but it earns rich results and makes your content easier for search and AI engines to understand."),
  p("A website launch checklist that prevents rework", "website-launch-checklist", "Web Dev", "Most launch problems are found in the last week. This checklist moves them to the first.",
    "A launch goes smoothly when the boring checks are done early. This is the list we use on every project.\n\n## Before you build\n\n- Agree the sitemap, page goals and one clear call to action per page\n- Collect real copy and images, not placeholders\n\n## Before you launch\n\n- Test every form and confirm where submissions land\n- Check titles, descriptions and canonical tags on every page\n- Redirect old URLs to new ones\n- Run Lighthouse on mobile and fix anything under 90\n\n## After you launch\n\nWatch Search Console for crawl errors in the first week and keep the old site's redirects for at least a year.",
    "/assets/service-web.webp", "Q: How early should SEO start on a new site?\nA: Before design. URL structure and page goals are SEO decisions."),
  p("What a month of social media management looks like", "month-of-social-media-management", "Social", "A look inside a typical month: planning, shooting, posting and the report that closes the loop.",
    "People often ask what they actually get from social media management. Here is a typical month.\n\n## Week one: plan\n\nWe review last month's numbers, pick themes and fill the calendar with formats that suit each platform.\n\n## Weeks two and three: create and publish\n\n- Reels and short video for reach\n- Carousels for saves and shares\n- Stories and polls for community\n\n## Throughout: community\n\nWe reply to comments and messages quickly, because responsiveness is part of how platforms rank you.\n\n## Week four: report\n\nA one-page report shows what worked, what did not and what we will repeat next month.",
    "/assets/service-social.webp", "Q: How many platforms should we start with?\nA: One or two. Do them well before adding more."),
  p("From traffic to leads: five conversion fixes", "traffic-to-leads-conversion-fixes", "Case Insights", "Traffic is only useful if it turns into enquiries. These five fixes did the most for our clients.",
    "Across recent projects, the same handful of changes lifted enquiries more than any redesign.\n\n## The five fixes\n\n- Put the main call to action above the fold on every page\n- Cut form fields to the minimum you need to reply\n- Show proof near the button: a review, a number, a logo\n- Make phone numbers tap-to-call on mobile\n- Load the page in under two seconds\n\n## Measure, then repeat\n\nChange one thing at a time and watch the conversion rate for two weeks before the next change.\n\n> Small, measured changes beat big, unmeasured ones.",
    "/assets/project-atlas.webp", "Q: What is a good conversion rate?\nA: It varies by industry; focus on improving your own baseline month over month."),
  p("Answer engines vs search engines: what changes", "answer-engines-vs-search-engines", "AEO", "Search engines rank pages. Answer engines quote sources. The difference changes how you write.",
    "A search engine returns a list of pages. An answer engine reads many pages and writes one answer, citing a few sources. Winning in the second world needs a different habit.\n\n## Write the answer first\n\nOpen each page with a direct, two-sentence answer to the question it targets, then add depth underneath.\n\n## Be specific and checkable\n\n- Use numbers, dates and names\n- Cite your own data where you have it\n- Keep one idea per section with a clear heading\n\n## Make it machine-readable\n\nFAQ and Service schema, clean headings and fast pages all make your content easier to extract and trust.",
    "/assets/service-seo.webp", "Q: Do I still need traditional SEO?\nA: Yes. Answer engines draw on pages that already rank and load well."),
  p("Choosing a CMS for a small business site", "choosing-a-cms-for-a-small-business-site", "Web Dev", "You should be able to change your own content. Here is how to pick a CMS without overbuying.",
    "A good CMS lets you edit text, images and pages without calling a developer. The right choice depends on how often you change things.\n\n## Questions to ask\n\n- Who will edit content, and how often?\n- Do you need a blog, a shop or both?\n- How fast does the site need to be?\n\n## Our default\n\nFor most small businesses we build a fast Next.js front end with a simple admin panel, so editors change content without touching code and visitors still get a quick site.\n\n## Avoid\n\nHeavy plugin stacks that slow the site and add security work you will pay for later.",
    "/assets/hero-flower.webp", "Q: Can I switch CMS later?\nA: Yes, but it is easier to choose well now. Keep your content exportable."),
];
