-- Mirrored from backend/d1/seed.sql. Idempotent starter content (every INSERT has an ON CONFLICT / WHERE NOT EXISTS guard). Applied automatically after the schema migration.
-- Auto-generated starter content for Cloudflare D1 (no users/passwords).
-- Run after schema.d1.sql in Cloudflare D1 Console or via wrangler d1 execute.

-- services
INSERT INTO "services" ("name", "slug", "tagline", "starting_price", "includes", "description", "billing", "icon", "image", "meta_title", "meta_description", "best_for", "timeline", "cta_title", "cta_text", "visible", "display_order") VALUES ('Web Development', 'web-development', 'Websites built to convert', 'From ₹5,000', 'Business websites: Clear, credible sites that turn visitors into leads. | browser
Landing pages: Campaign pages tuned for conversion. | target
E-commerce: Stores built to sell and scale. | cart
Custom web apps: React and Node apps for your workflow. | code
CMS sites: Edit content yourself, no developer needed. | edit
Website redesign: Refresh outdated sites without losing rankings. | layers
Maintenance & hosting: Updates, backups and uptime monitoring. | wrench', 'Fast, accessible, SEO-ready sites on a modern React and Next.js stack.', 'One-time', 'browser', '/assets/service-web.webp', 'Web development agency: fast, SEO-ready websites', 'NovaBloom builds fast, accessible, SEO-ready business websites, landing pages, e-commerce and custom apps on React and Next.js. Get a scoped quote.', 'New or outdated site', '3–8 weeks', 'Let’s build something that blooms', 'Tell us about your project and get a scoped quote.', 1, 1) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "services" ("name", "slug", "tagline", "starting_price", "includes", "description", "billing", "icon", "image", "meta_title", "meta_description", "best_for", "timeline", "cta_title", "cta_text", "visible", "display_order") VALUES ('SEO & AEO', 'seo-aeo', 'Found in search. Cited by AI.', 'From ₹5,000 / mo', 'Technical SEO audit: Crawl, speed and indexing fixes. | search
On-page SEO: Titles, headings and content structure. | edit
Local SEO & GBP: Google Business Profile and local pack. | pin
Content strategy: Topics that match search intent. | layers
Link building: Authority links from relevant sites. | link
Schema markup: Rich results and entity clarity. | schema
AEO: FAQ/HowTo, entities, conversational content. | chat
Monthly reporting: Clear rankings, traffic and leads. | chart', 'Rank in results and become the answer in Google AI Overviews, ChatGPT and Perplexity.', 'Monthly', 'search', '/assets/service-seo.webp', 'SEO & AEO agency: rank in Google, get cited by AI', 'Technical SEO, local SEO, schema and Answer Engine Optimization (AEO) so you rank in Google and get cited in AI Overviews, ChatGPT and Perplexity.', 'More organic leads', '3–6 months', 'Get found — and cited', 'Start with a free SEO & AEO audit.', 1, 2) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "services" ("name", "slug", "tagline", "starting_price", "includes", "description", "billing", "icon", "image", "meta_title", "meta_description", "best_for", "timeline", "cta_title", "cta_text", "visible", "display_order") VALUES ('Social Media Management', 'social-media', 'Content that connects', 'From ₹5,000 / mo', 'Strategy & calendars: Plans built around your goals. | calendar
Reels & short video: Scroll-stopping short-form video. | video
Carousels & posts: Designed static and carousel content. | image
Community management: Replies, DMs and moderation. | users
Paid social ads: Targeted campaigns that convert. | megaphone
Influencer collaboration: Partnerships with the right voices. | heart
Analytics: Monthly performance insights. | chart', 'Strategy, creative and community across every platform that matters.', 'Monthly', 'megaphone', '/assets/service-social.webp', 'Social media management: strategy, reels & community', 'NovaBloom plans, creates and manages your social media: content calendars, reels, carousels, community management and paid social that grow an engaged audience.', 'Brand awareness', 'Ongoing', 'Grow an audience that cares', 'Let’s plan your first 30 days of content.', 1, 3) ON CONFLICT("slug") DO NOTHING;

-- packages
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('Web Development', 'Essential', 'web-development-essential', '₹5,000', 'One-time', 'Up to 3 pages
Responsive design
Basic SEO setup
Contact form and WhatsApp button', 'Choose Essential', 0, 1, 1) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('Web Development', 'Professional', 'web-development-professional', '₹9,000', 'One-time', 'Up to 7 pages
CMS & blog
Advanced SEO + schema
Analytics & conversion tracking', 'Choose Professional', 1, 1, 2) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('Web Development', 'Enterprise', 'web-development-enterprise', '₹15,000', 'One-time', 'Up to 13 pages
Everything in Professional
Priority support for 3 months
Custom apps and e-commerce quoted separately', 'Choose Enterprise', 0, 1, 3) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('SEO & AEO', 'Starter', 'seo-aeo-starter', '₹5,000', 'Per month', 'Technical SEO audit
On-page SEO for 5 pages
Google Business Profile setup
Monthly reporting', 'Choose Starter', 0, 1, 4) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('SEO & AEO', 'Growth', 'seo-aeo-growth', '₹10,000', 'Per month', 'Content strategy and 2 articles a month
Link building
Schema markup
AEO: FAQ and entity content', 'Choose Growth', 1, 1, 5) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('SEO & AEO', 'Scale', 'seo-aeo-scale', '₹15,000', 'Per month', 'Local SEO for up to 3 locations
4 articles a month
AEO across AI answers
Priority support', 'Choose Scale', 0, 1, 6) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('Social Media Management', 'Starter', 'social-media-management-starter', '₹5,000', 'Per month', '3 posts / week
1 platform
Monthly report
Ad spend billed separately', 'Choose Starter', 0, 1, 7) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('Social Media Management', 'Growth', 'social-media-management-growth', '₹10,000', 'Per month', '5 posts / week
2 platforms
Community care
Monthly strategy call', 'Choose Growth', 1, 1, 8) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('Social Media Management', 'Scale', 'social-media-management-scale', '₹15,000', 'Per month', 'Daily content and 8 reels
3 platforms
Paid social management
Priority support', 'Choose Scale', 0, 1, 9) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('Bundles', 'Launch', 'bundles-launch', '₹12,000', 'One-time', 'Up to 7 pages
On-page SEO setup
Analytics & tracking
30 days of post-launch support', 'Get this bundle', 0, 1, 10) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('Bundles', 'Grow', 'bundles-grow', '₹12,000', 'Per month', 'SEO & AEO Growth
Monthly content
Link building
Monthly reporting', 'Get this bundle', 1, 1, 11) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('Bundles', 'Bloom 360', 'bundles-bloom-360', '₹18,000', 'Per month', 'Everything in Grow
Social management, 2 platforms
Quarterly strategy
One accountable team', 'Get this bundle', 0, 1, 12) ON CONFLICT("slug") DO NOTHING;

-- portfolio
INSERT INTO "portfolio" ("title", "slug", "client", "industry", "services_delivered", "challenge", "strategy", "headline_result", "cover_image", "summary", "metrics", "quote", "quote_author", "published") VALUES ('Atlas Realty — lead engine', 'atlas-realty', 'Atlas Realty', 'Real estate', 'Web, SEO & AEO', 'Atlas Realty had a dated site, no local visibility and enquiries that depended entirely on paid portals.', 'We rebuilt the site for speed and conversion, restructured service pages, added schema and a local SEO programme.', '+212% organic leads in 6 months', '/assets/project-atlas.webp', 'How a rebuilt site and local SEO tripled qualified enquiries in six months.', '+212% | organic leads
#1 | local pack ranking
3.4x | enquiry conversion
6 mo | time to results', 'NovaBloom rebuilt our site and our leads doubled in three months.', 'Meera Joshi · Atlas Realty', 1) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "portfolio" ("title", "slug", "client", "industry", "services_delivered", "challenge", "strategy", "headline_result", "cover_image", "summary", "metrics", "quote", "quote_author", "published") VALUES ('Verde Clinic — local search', 'verde-clinic', 'Verde Clinic', 'Healthcare', 'SEO & AEO', 'Verde Clinic was invisible in map results for the treatments patients actually search for.', 'We rebuilt its Google Business Profile, wrote a page per treatment with FAQ schema and earned local citations.', '#1 local pack ranking', '/assets/project-verde.webp', 'Local SEO and answer-led pages that put Verde Clinic first in the local pack.', '#1 | local pack ranking
+86% | calls from search
24 | treatment pages
4 mo | time to results', 'We went from page two to the top of the map in a season.', 'Dr. Anil Verde · Verde Clinic', 1) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "portfolio" ("title", "slug", "client", "industry", "services_delivered", "challenge", "strategy", "headline_result", "cover_image", "summary", "metrics", "quote", "quote_author", "published") VALUES ('Nova Foods — social growth', 'nova-foods', 'Nova Foods', 'Restaurant', 'Social', 'Nova Foods posted when it had time, with no plan, no video and no way to see what worked.', 'We set a weekly calendar, shot short-form reels around signature dishes and reported monthly on what to repeat.', '4.1x social engagement', '/assets/project-nova.webp', 'A consistent content calendar of reels and carousels that doubled engagement.', '4.1x | social engagement
+22k | followers
9 | reels over 100k views
3 mo | time to results', 'Every week there is something worth posting, and people actually show up.', 'Sana Qureshi · Nova Foods', 1) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "portfolio" ("title", "slug", "client", "industry", "services_delivered", "challenge", "strategy", "headline_result", "cover_image", "summary", "metrics", "quote", "quote_author", "published") VALUES ('Lumen Dental — new patient bookings', 'lumen-dental', 'Lumen Dental', 'Healthcare', 'Web, SEO & AEO', 'Lumen Dental''s site was slow on phones and buried its booking form, so most visitors called or left.', 'We rebuilt the site mobile-first, put online booking one tap from every page, and added local schema and service pages for each treatment.', '+48% online bookings', '/assets/service-web.webp', 'A faster mobile site with one-tap booking and treatment pages that rank locally.', '+48% | online bookings
1.1s | mobile load time
96 | Lighthouse score
4 mo | time to results', 'Patients now book themselves, and our front desk finally gets a quiet morning.', 'Dr. Kavya Rao · Lumen Dental', 1) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "portfolio" ("title", "slug", "client", "industry", "services_delivered", "challenge", "strategy", "headline_result", "cover_image", "summary", "metrics", "quote", "quote_author", "published") VALUES ('Harbor & Co. — freight enquiries', 'harbor-and-co', 'Harbor & Co.', 'Logistics', 'Web, SEO & AEO', 'Harbor & Co. ranked for its brand name only, and quote requests arrived as unstructured emails.', 'We built lane and service landing pages, added a structured quote form and published answer-led guides that AI assistants quote.', '3.2x qualified quote requests', '/assets/service-seo.webp', 'Lane pages and a structured quote form turned search traffic into qualified requests.', '3.2x | quote requests
+140% | organic traffic
12 | pages cited in AI answers
5 mo | time to results', 'We stopped chasing vague emails. Requests now arrive with the details we need.', 'Rohan Desai · Harbor & Co.', 1) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "portfolio" ("title", "slug", "client", "industry", "services_delivered", "challenge", "strategy", "headline_result", "cover_image", "summary", "metrics", "quote", "quote_author", "published") VALUES ('Northwind Retail — store relaunch', 'northwind-retail', 'Northwind Retail', 'E-commerce', 'Web, Social', 'Northwind''s store looked dated, checkout lost shoppers, and social posts were irregular and unmeasured.', 'We relaunched the store with a simpler checkout and ran a steady content calendar of reels and carousels tied to product drops.', '+37% checkout completion', '/assets/service-social.webp', 'A simpler checkout and a steady social calendar lifted completed orders.', '+37% | checkout completion
2.6x | social reach
18k | new followers
3 mo | time to results', 'The new store feels like us, and our product drops finally get noticed.', 'Isha Kulkarni · Northwind Retail', 1) ON CONFLICT("slug") DO NOTHING;

-- blog_posts
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image") VALUES ('How to get cited in AI Overviews', 'how-to-get-cited-in-ai-overviews', 'AEO', 'published', 'NovaBloom Team', 'How to get cited in AI Overviews', 'AI assistants and Google AI Overviews increasingly answer questions directly. Being the source they quote is the new first page of search.', 'AI assistants and Google AI Overviews increasingly answer questions directly. Being the source they quote is the new first page of search.

## Answer the question first

Lead each page with a clear, concise answer, then support it with depth. Engines extract short, self-contained passages.

> Write for the question, structure for the machine.

## Structure with schema and FAQs

- Add FAQ and Article schema to key pages
- Name entities consistently across your site and profiles
- Cite sources and keep facts up to date', 'Q: What is AEO?
A: Answer Engine Optimization: FAQ/HowTo content, entities and schema so AI and featured snippets quote you.', '/assets/service-seo.webp') ON CONFLICT("slug") DO NOTHING;
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image") VALUES ('Why Core Web Vitals matter for rankings', 'why-core-web-vitals-matter-for-rankings', 'Web Dev', 'published', 'NovaBloom Team', 'Why Core Web Vitals matter for rankings', 'Core Web Vitals measure how fast a page loads, responds and stays stable. Here is what they are and how to improve them.', 'Core Web Vitals are three measurements Google uses to describe real-world page experience: how quickly the main content loads, how quickly the page responds, and how stable the layout is while it loads.

## The three metrics

- Largest Contentful Paint (LCP): how fast the main content appears. Aim for 2.5 seconds or less.
- Interaction to Next Paint (INP): how fast the page reacts to taps and clicks. Aim for 200 milliseconds or less.
- Cumulative Layout Shift (CLS): how much the layout jumps around. Aim for 0.1 or less.

## Do they affect rankings?

Page experience is one of many signals Google uses. Great content still matters most, but a slow or unstable page loses visitors before they read it, and that costs leads whatever your position.

## How to improve them

- Compress images and serve modern formats such as WebP or AVIF
- Set width and height on images so the layout does not jump
- Load only the JavaScript a page needs
- Use caching and a CDN to cut server response time

> Fast is a feature your visitors notice even when they cannot name it.

## Measure before you change anything

Test key pages with PageSpeed Insights and the Core Web Vitals report in Google Search Console, fix the biggest issue first, then measure again.', 'Q: What is a good LCP score?
A: Google considers 2.5 seconds or less good.

Q: Where can I check my Core Web Vitals?
A: PageSpeed Insights and the Core Web Vitals report in Google Search Console.', '/assets/project-nova.webp') ON CONFLICT("slug") DO NOTHING;
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image") VALUES ('Local SEO checklist for service businesses', 'local-seo-checklist-for-service-businesses', 'SEO', 'published', 'NovaBloom Team', 'Local SEO checklist for service businesses', 'A practical checklist to help a service business show up when nearby customers search.', 'When someone searches for a service near them, Google shows a map pack first. This checklist covers the basics that help a service business appear there.

## Claim and complete your Google Business Profile

- Claim the profile and verify it
- Choose the most accurate primary category
- Add services, opening hours, photos and a clear description

## Keep your details consistent

- Use the same business name, address and phone number everywhere
- Fix or remove old listings that show outdated details

## Earn and answer reviews

- Ask happy customers to leave a review after each job
- Reply to every review, good or bad, politely and promptly

## Build pages that match local searches

- Create one page per service and, where relevant, per area you serve
- Put your service, location and a clear call to action in the headings
- Add LocalBusiness schema so search engines understand your details

> Local SEO rewards businesses that are accurate, active and easy to trust.

## Track what matters

Watch calls, direction requests and form leads from your profile and your site, not just rankings.', 'Q: How long does local SEO take?
A: Most businesses see movement over a few months, depending on competition and how complete the profile and site are.', '/assets/project-verde.webp') ON CONFLICT("slug") DO NOTHING;
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image") VALUES ('Schema markup: a practical starter guide', 'schema-markup-starter-guide', 'SEO', 'published', 'NovaBloom Team', 'Schema markup: a practical starter guide', 'Schema tells search engines what your page is about. Here is where to start and what to skip.', 'Schema markup is a small block of structured data that tells search engines and AI assistants exactly what a page is: a business, a service, a question and its answer.

## Start with these four types

- Organization: your name, logo and contact details
- LocalBusiness: address, hours and service area
- Service: what you sell and where
- FAQPage: real questions with short answers

## Keep it honest

Only mark up what is visible on the page. Mismatched schema can lose rich results rather than win them.

> Structured data should describe the page, not decorate it.

## Test before you ship

Use Google''s Rich Results Test and fix every error before publishing.', 'Q: Does schema improve rankings directly?
A: Not directly, but it earns rich results and makes your content easier for search and AI engines to understand.', '/assets/project-verde.webp') ON CONFLICT("slug") DO NOTHING;
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image") VALUES ('A website launch checklist that prevents rework', 'website-launch-checklist', 'Web Dev', 'published', 'NovaBloom Team', 'A website launch checklist that prevents rework', 'Most launch problems are found in the last week. This checklist moves them to the first.', 'A launch goes smoothly when the boring checks are done early. This is the list we use on every project.

## Before you build

- Agree the sitemap, page goals and one clear call to action per page
- Collect real copy and images, not placeholders

## Before you launch

- Test every form and confirm where submissions land
- Check titles, descriptions and canonical tags on every page
- Redirect old URLs to new ones
- Run Lighthouse on mobile and fix anything under 90

## After you launch

Watch Search Console for crawl errors in the first week and keep the old site''s redirects for at least a year.', 'Q: How early should SEO start on a new site?
A: Before design. URL structure and page goals are SEO decisions.', '/assets/service-web.webp') ON CONFLICT("slug") DO NOTHING;
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image") VALUES ('What a month of social media management looks like', 'month-of-social-media-management', 'Social', 'published', 'NovaBloom Team', 'What a month of social media management looks like', 'A look inside a typical month: planning, shooting, posting and the report that closes the loop.', 'People often ask what they actually get from social media management. Here is a typical month.

## Week one: plan

We review last month''s numbers, pick themes and fill the calendar with formats that suit each platform.

## Weeks two and three: create and publish

- Reels and short video for reach
- Carousels for saves and shares
- Stories and polls for community

## Throughout: community

We reply to comments and messages quickly, because responsiveness is part of how platforms rank you.

## Week four: report

A one-page report shows what worked, what did not and what we will repeat next month.', 'Q: How many platforms should we start with?
A: One or two. Do them well before adding more.', '/assets/service-social.webp') ON CONFLICT("slug") DO NOTHING;
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image") VALUES ('From traffic to leads: five conversion fixes', 'traffic-to-leads-conversion-fixes', 'Case Insights', 'published', 'NovaBloom Team', 'From traffic to leads: five conversion fixes', 'Traffic is only useful if it turns into enquiries. These five fixes did the most for our clients.', 'Across recent projects, the same handful of changes lifted enquiries more than any redesign.

## The five fixes

- Put the main call to action above the fold on every page
- Cut form fields to the minimum you need to reply
- Show proof near the button: a review, a number, a logo
- Make phone numbers tap-to-call on mobile
- Load the page in under two seconds

## Measure, then repeat

Change one thing at a time and watch the conversion rate for two weeks before the next change.

> Small, measured changes beat big, unmeasured ones.', 'Q: What is a good conversion rate?
A: It varies by industry; focus on improving your own baseline month over month.', '/assets/project-atlas.webp') ON CONFLICT("slug") DO NOTHING;
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image") VALUES ('Answer engines vs search engines: what changes', 'answer-engines-vs-search-engines', 'AEO', 'published', 'NovaBloom Team', 'Answer engines vs search engines: what changes', 'Search engines rank pages. Answer engines quote sources. The difference changes how you write.', 'A search engine returns a list of pages. An answer engine reads many pages and writes one answer, citing a few sources. Winning in the second world needs a different habit.

## Write the answer first

Open each page with a direct, two-sentence answer to the question it targets, then add depth underneath.

## Be specific and checkable

- Use numbers, dates and names
- Cite your own data where you have it
- Keep one idea per section with a clear heading

## Make it machine-readable

FAQ and Service schema, clean headings and fast pages all make your content easier to extract and trust.', 'Q: Do I still need traditional SEO?
A: Yes. Answer engines draw on pages that already rank and load well.', '/assets/service-seo.webp') ON CONFLICT("slug") DO NOTHING;
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image") VALUES ('Choosing a CMS for a small business site', 'choosing-a-cms-for-a-small-business-site', 'Web Dev', 'published', 'NovaBloom Team', 'Choosing a CMS for a small business site', 'You should be able to change your own content. Here is how to pick a CMS without overbuying.', 'A good CMS lets you edit text, images and pages without calling a developer. The right choice depends on how often you change things.

## Questions to ask

- Who will edit content, and how often?
- Do you need a blog, a shop or both?
- How fast does the site need to be?

## Our default

For most small businesses we build a fast Next.js front end with a simple admin panel, so editors change content without touching code and visitors still get a quick site.

## Avoid

Heavy plugin stacks that slow the site and add security work you will pay for later.', 'Q: Can I switch CMS later?
A: Yes, but it is easier to choose well now. Keep your content exportable.', '/assets/hero-flower.webp') ON CONFLICT("slug") DO NOTHING;

-- testimonials
INSERT INTO "testimonials" ("client_name", "company", "rating", "visible", "review", "avatar") SELECT 'Meera Joshi', 'Atlas Realty', 5, 1, 'NovaBloom rebuilt our site and our leads doubled in three months.', NULL WHERE NOT EXISTS (SELECT 1 FROM "testimonials" WHERE "client_name" = 'Meera Joshi');
INSERT INTO "testimonials" ("client_name", "company", "rating", "visible", "review", "avatar") SELECT 'Dr. Kavya Rao', 'Lumen Dental', 5, 1, 'Bookings went up within weeks and the site finally loads instantly on phones.', NULL WHERE NOT EXISTS (SELECT 1 FROM "testimonials" WHERE "client_name" = 'Dr. Kavya Rao');
INSERT INTO "testimonials" ("client_name", "company", "rating", "visible", "review", "avatar") SELECT 'Rohan Desai', 'Harbor & Co.', 5, 1, 'Clear plan, honest reporting and quote requests that are actually qualified.', NULL WHERE NOT EXISTS (SELECT 1 FROM "testimonials" WHERE "client_name" = 'Rohan Desai');
INSERT INTO "testimonials" ("client_name", "company", "rating", "visible", "review", "avatar") SELECT 'Isha Kulkarni', 'Northwind Retail', 4, 1, 'Our store and our social finally look like one brand, and sales followed.', NULL WHERE NOT EXISTS (SELECT 1 FROM "testimonials" WHERE "client_name" = 'Isha Kulkarni');

-- faqs
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'Working with us', 'How long does a website take?', 'Most business websites launch in 4–6 weeks. Larger e-commerce or custom builds take 8–12 weeks, and we agree a timeline before we start.', 0, 1, 1 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'How long does a website take?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'Working with us', 'Do I own my website?', 'Yes. Once the final invoice is paid, the design, code and content built for you are yours, and we hand over every login.', 0, 1, 2 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'Do I own my website?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'Working with us', 'Do you offer ongoing support?', 'Yes. Maintenance plans cover updates, backups, uptime monitoring and small changes, and you can add or stop them any time.', 0, 1, 3 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'Do you offer ongoing support?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'SEO & AEO', 'What is AEO?', 'Answer Engine Optimization: FAQ/HowTo content, entities and schema so AI and featured snippets quote you.', 0, 1, 4 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'What is AEO?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'SEO & AEO', 'How long until SEO shows results?', 'Technical fixes can show within weeks, but most sites see steady ranking and lead gains in three to six months, depending on competition.', 0, 1, 5 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'How long until SEO shows results?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'Pricing & contracts', 'Are there lock-in contracts?', 'Web projects are one-time. Monthly SEO and social plans run on a three-month minimum, then roll month to month.', 0, 1, 6 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'Are there lock-in contracts?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'Pricing & contracts', 'Can I mix services?', 'Yes. Every service plugs into the others, and the Launch, Grow and Bloom 360 bundles combine them.', 0, 1, 7 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'Can I mix services?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'Quick answers', 'How long does a project take?', 'Most business websites ship in 3–6 weeks depending on scope.', 1, 1, 8 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'How long does a project take?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'Quick answers', 'Do you offer monthly plans?', 'SEO & AEO and social media are monthly; web projects are one-time with optional maintenance.', 1, 1, 9 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'Do you offer monthly plans?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'Quick answers', 'How is pricing decided?', 'Final quotes depend on scope. Use the cost estimator for a range.', 1, 1, 10 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'How is pricing decided?');

-- stats
INSERT INTO "stats" ("group_name", "value", "label", "visible", "display_order") SELECT 'home', 'auto', 'Projects delivered', 1, 1 WHERE NOT EXISTS (SELECT 1 FROM "stats" WHERE "group_name" = 'home' AND "label" = 'Projects delivered');
INSERT INTO "stats" ("group_name", "value", "label", "visible", "display_order") SELECT 'home', '0', 'Average organic traffic', 1, 2 WHERE NOT EXISTS (SELECT 1 FROM "stats" WHERE "group_name" = 'home' AND "label" = 'Average organic traffic');
INSERT INTO "stats" ("group_name", "value", "label", "visible", "display_order") SELECT 'home', '0', 'Lighthouse performance', 1, 3 WHERE NOT EXISTS (SELECT 1 FROM "stats" WHERE "group_name" = 'home' AND "label" = 'Lighthouse performance');
INSERT INTO "stats" ("group_name", "value", "label", "visible", "display_order") SELECT 'home', '0', 'Client retention', 1, 4 WHERE NOT EXISTS (SELECT 1 FROM "stats" WHERE "group_name" = 'home' AND "label" = 'Client retention');
INSERT INTO "stats" ("group_name", "value", "label", "visible", "display_order") SELECT 'web-development', '0', 'Conversion lift', 1, 5 WHERE NOT EXISTS (SELECT 1 FROM "stats" WHERE "group_name" = 'web-development' AND "label" = 'Conversion lift');
INSERT INTO "stats" ("group_name", "value", "label", "visible", "display_order") SELECT 'web-development', '0', 'Average load time', 1, 6 WHERE NOT EXISTS (SELECT 1 FROM "stats" WHERE "group_name" = 'web-development' AND "label" = 'Average load time');
INSERT INTO "stats" ("group_name", "value", "label", "visible", "display_order") SELECT 'web-development', '0', 'Lighthouse score', 1, 7 WHERE NOT EXISTS (SELECT 1 FROM "stats" WHERE "group_name" = 'web-development' AND "label" = 'Lighthouse score');
INSERT INTO "stats" ("group_name", "value", "label", "visible", "display_order") SELECT 'web-development', '0', 'Weeks to launch', 1, 8 WHERE NOT EXISTS (SELECT 1 FROM "stats" WHERE "group_name" = 'web-development' AND "label" = 'Weeks to launch');
INSERT INTO "stats" ("group_name", "value", "label", "visible", "display_order") SELECT 'seo-aeo', '0', 'Organic traffic', 1, 9 WHERE NOT EXISTS (SELECT 1 FROM "stats" WHERE "group_name" = 'seo-aeo' AND "label" = 'Organic traffic');
INSERT INTO "stats" ("group_name", "value", "label", "visible", "display_order") SELECT 'seo-aeo', '0', 'Local pack', 1, 10 WHERE NOT EXISTS (SELECT 1 FROM "stats" WHERE "group_name" = 'seo-aeo' AND "label" = 'Local pack');
INSERT INTO "stats" ("group_name", "value", "label", "visible", "display_order") SELECT 'seo-aeo', '0', 'Qualified leads', 1, 11 WHERE NOT EXISTS (SELECT 1 FROM "stats" WHERE "group_name" = 'seo-aeo' AND "label" = 'Qualified leads');
INSERT INTO "stats" ("group_name", "value", "label", "visible", "display_order") SELECT 'seo-aeo', '0', 'Answers citing clients', 1, 12 WHERE NOT EXISTS (SELECT 1 FROM "stats" WHERE "group_name" = 'seo-aeo' AND "label" = 'Answers citing clients');

-- team_members
INSERT INTO "team_members" ("name", "role", "photo", "visible", "display_order") SELECT 'Aarav Mehta', 'Founder & Strategy Lead', NULL, 1, 1 WHERE NOT EXISTS (SELECT 1 FROM "team_members" WHERE "name" = 'Aarav Mehta');
INSERT INTO "team_members" ("name", "role", "photo", "visible", "display_order") SELECT 'Priya Nair', 'Head of SEO & AEO', NULL, 1, 2 WHERE NOT EXISTS (SELECT 1 FROM "team_members" WHERE "name" = 'Priya Nair');
INSERT INTO "team_members" ("name", "role", "photo", "visible", "display_order") SELECT 'Kabir Shah', 'Lead Web Developer', NULL, 1, 3 WHERE NOT EXISTS (SELECT 1 FROM "team_members" WHERE "name" = 'Kabir Shah');
INSERT INTO "team_members" ("name", "role", "photo", "visible", "display_order") SELECT 'Diya Menon', 'Social Media Manager', NULL, 1, 4 WHERE NOT EXISTS (SELECT 1 FROM "team_members" WHERE "name" = 'Diya Menon');

-- jobs
INSERT INTO "jobs" ("title", "details", "visible", "display_order") SELECT 'Senior Web Developer', 'Remote · Full-time', 1, 1 WHERE NOT EXISTS (SELECT 1 FROM "jobs" WHERE "title" = 'Senior Web Developer');
INSERT INTO "jobs" ("title", "details", "visible", "display_order") SELECT 'SEO & AEO Strategist', 'Remote · Full-time', 1, 2 WHERE NOT EXISTS (SELECT 1 FROM "jobs" WHERE "title" = 'SEO & AEO Strategist');
INSERT INTO "jobs" ("title", "details", "visible", "display_order") SELECT 'Social Media Manager', 'Hybrid · Full-time', 1, 3 WHERE NOT EXISTS (SELECT 1 FROM "jobs" WHERE "title" = 'Social Media Manager');
INSERT INTO "jobs" ("title", "details", "visible", "display_order") SELECT 'Content Writer', 'Remote · Contract', 1, 4 WHERE NOT EXISTS (SELECT 1 FROM "jobs" WHERE "title" = 'Content Writer');

-- list_items
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'trusted', 'Northwind', '', 1, 1 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'trusted' AND "title" = 'Northwind');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'trusted', 'Lumen', '', 1, 2 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'trusted' AND "title" = 'Lumen');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'trusted', 'Harbor & Co.', '', 1, 3 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'trusted' AND "title" = 'Harbor & Co.');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'trusted', 'Verde Clinic', '', 1, 4 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'trusted' AND "title" = 'Verde Clinic');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'trusted', 'Atlas Realty', '', 1, 5 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'trusted' AND "title" = 'Atlas Realty');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'trusted', 'Nova Foods', '', 1, 6 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'trusted' AND "title" = 'Nova Foods');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'stack', 'React', '', 1, 7 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'stack' AND "title" = 'React');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'stack', 'Next.js', '', 1, 8 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'stack' AND "title" = 'Next.js');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'stack', 'Node.js', '', 1, 9 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'stack' AND "title" = 'Node.js');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'stack', 'MySQL', '', 1, 10 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'stack' AND "title" = 'MySQL');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'stack', 'Tailwind', '', 1, 11 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'stack' AND "title" = 'Tailwind');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'stack', 'Prisma', '', 1, 12 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'stack' AND "title" = 'Prisma');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'stack', 'Redis', '', 1, 13 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'stack' AND "title" = 'Redis');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'stack', 'Cloudflare', '', 1, 14 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'stack' AND "title" = 'Cloudflare');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'timeline', 'Week 1–2', 'Discovery & design', 1, 15 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'timeline' AND "title" = 'Week 1–2');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'timeline', 'Week 3–5', 'Frontend build', 1, 16 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'timeline' AND "title" = 'Week 3–5');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'timeline', 'Week 4–6', 'Backend & data', 1, 17 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'timeline' AND "title" = 'Week 4–6');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'timeline', 'Week 8–9', 'QA & SEO', 1, 18 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'timeline' AND "title" = 'Week 8–9');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'timeline', 'Week 10', 'Launch & grow', 1, 19 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'timeline' AND "title" = 'Week 10');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'platforms', 'Instagram', '', 1, 20 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'platforms' AND "title" = 'Instagram');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'platforms', 'Facebook', '', 1, 21 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'platforms' AND "title" = 'Facebook');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'platforms', 'LinkedIn', '', 1, 22 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'platforms' AND "title" = 'LinkedIn');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'platforms', 'YouTube', '', 1, 23 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'platforms' AND "title" = 'YouTube');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'platforms', 'X', '', 1, 24 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'platforms' AND "title" = 'X');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'calendar', 'MON', 'Reel', 1, 25 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'calendar' AND "title" = 'MON');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'calendar', 'TUE', 'Carousel', 1, 26 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'calendar' AND "title" = 'TUE');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'calendar', 'WED', 'Story poll', 1, 27 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'calendar' AND "title" = 'WED');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'calendar', 'THU', 'Static post', 1, 28 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'calendar' AND "title" = 'THU');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'calendar', 'FRI', 'Live Q&A', 1, 29 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'calendar' AND "title" = 'FRI');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'process', 'Discover', 'We learn your market, audience and goals.', 1, 30 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'process' AND "title" = 'Discover');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'process', 'Strategy', 'A clear roadmap across web, search and social.', 1, 31 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'process' AND "title" = 'Strategy');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'process', 'Build', 'Design and development, in weekly sprints.', 1, 32 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'process' AND "title" = 'Build');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'process', 'Launch', 'QA, SEO checks and a confident go-live.', 1, 33 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'process' AND "title" = 'Launch');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'process', 'Grow', 'Reporting, testing and continuous gains.', 1, 34 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'process' AND "title" = 'Grow');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'why', 'Full-stack + marketing', 'Developers and strategists under one roof.', 1, 35 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'why' AND "title" = 'Full-stack + marketing');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'why', 'AI-ready SEO', 'Content structured to be cited by AI answers.', 1, 36 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'why' AND "title" = 'AI-ready SEO');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'why', 'Transparent reporting', 'Clear monthly numbers tied to revenue.', 1, 37 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'why' AND "title" = 'Transparent reporting');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'why', 'Fast delivery', 'Weeks, not quarters — without cutting corners.', 1, 38 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'why' AND "title" = 'Fast delivery');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'about-values', 'Clarity', 'Plain-language plans and transparent reporting.', 1, 39 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'about-values' AND "title" = 'Clarity');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'about-values', 'Craft', 'Detail-obsessed design and engineering.', 1, 40 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'about-values' AND "title" = 'Craft');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'about-values', 'Care', 'We treat your brand like our own.', 1, 41 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'about-values' AND "title" = 'Care');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'about-values', 'Results', 'We measure what matters: leads and revenue.', 1, 42 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'about-values' AND "title" = 'Results');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'careers-values', 'Craft first', 'We sweat the details and ship work we are proud of.', 1, 43 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'careers-values' AND "title" = 'Craft first');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'careers-values', 'Remote-friendly', 'Flexible hours and a team across time zones.', 1, 44 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'careers-values' AND "title" = 'Remote-friendly');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'careers-values', 'Always learning', 'Learning budget and time to experiment.', 1, 45 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'careers-values' AND "title" = 'Always learning');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'careers-values', 'Real ownership', 'Small teams, real clients, visible impact.', 1, 46 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'careers-values' AND "title" = 'Real ownership');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'tools', 'Google Partner', '', 1, 47 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'tools' AND "title" = 'Google Partner');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'tools', 'Meta Business', '', 1, 48 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'tools' AND "title" = 'Meta Business');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'tools', 'GA4', '', 1, 49 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'tools' AND "title" = 'GA4');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'tools', 'Search Console', '', 1, 50 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'tools' AND "title" = 'Search Console');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'tools', 'Figma', '', 1, 51 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'tools' AND "title" = 'Figma');

-- settings
INSERT INTO settings ("key", value) VALUES ('site_name', 'NovaBloom') ON CONFLICT("key") DO NOTHING;
INSERT INTO settings ("key", value) VALUES ('tagline', 'Websites that work. Brands that bloom.') ON CONFLICT("key") DO NOTHING;
INSERT INTO settings ("key", value) VALUES ('public_email', 'admin@novabloomtech.in') ON CONFLICT("key") DO NOTHING;
INSERT INTO settings ("key", value) VALUES ('phone', '+91 628 453 3286; +91 708 718 5027') ON CONFLICT("key") DO NOTHING;
INSERT INTO settings ("key", value) VALUES ('whatsapp', '+91 628 453 3286; +91 708 718 5027') ON CONFLICT("key") DO NOTHING;
INSERT INTO settings ("key", value) VALUES ('booking_link', 'https://cal.com/novabloom') ON CONFLICT("key") DO NOTHING;
INSERT INTO settings ("key", value) VALUES ('notify_leads', '1') ON CONFLICT("key") DO NOTHING;
INSERT INTO settings ("key", value) VALUES ('notify_audits', '1') ON CONFLICT("key") DO NOTHING;
INSERT INTO settings ("key", value) VALUES ('auto_reply', '1') ON CONFLICT("key") DO NOTHING;
INSERT INTO settings ("key", value) VALUES ('maintenance_mode', '0') ON CONFLICT("key") DO NOTHING;
