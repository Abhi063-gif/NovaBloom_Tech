-- Auto-generated starter content for Cloudflare D1 (no users/passwords).
-- Run after schema.d1.sql in Cloudflare D1 Console or via wrangler d1 execute.

-- services
INSERT INTO "services" ("name", "slug", "tagline", "starting_price", "includes", "description", "billing", "icon", "image", "meta_title", "meta_description", "best_for", "timeline", "cta_title", "cta_text", "visible", "display_order") VALUES ('Web Development', 'web-development', 'Websites built to convert', 'From ₹5,000', 'Business websites: Clear, credible sites that turn visitors into leads. | browser
Landing pages: Campaign pages tuned for conversion. | target
E-commerce: Stores built to sell and scale. | cart
Custom web apps: React and Node apps for your workflow. | code
CMS sites: Edit content yourself, no developer needed. | edit
Website redesign: Refresh outdated sites without losing rankings. | layers
Maintenance & hosting: Updates, backups and uptime monitoring. | wrench', 'Fast, accessible, SEO-ready sites on a modern React and Next.js stack.', 'One-time', 'browser', '/assets/service-web.webp', 'Web development agency: fast, SEO-ready websites', 'NovaBloom builds fast, accessible, SEO-ready business websites, landing pages, e-commerce and custom apps on React and Next.js. Get a scoped quote.', 'New or outdated site', '4–6 weeks', 'Let’s build something that blooms', 'Tell us about your project and get a scoped quote.', 1, 1) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "services" ("name", "slug", "tagline", "starting_price", "includes", "description", "billing", "icon", "image", "meta_title", "meta_description", "best_for", "timeline", "cta_title", "cta_text", "visible", "display_order") VALUES ('SEO & AEO', 'seo-aeo', 'Found in search. Cited by AI.', 'From ₹5,000 / mo', 'Technical SEO audit: Crawl, speed and indexing fixes. | search
On-page SEO: Titles, headings and content structure. | edit
Local SEO & GBP: Google Business Profile and local pack. | pin
Content strategy: Topics that match search intent. | layers
Link building: Authority links from relevant sites. | link
Schema markup: Rich results and entity clarity. | schema
AEO: FAQ/HowTo, entities, conversational content. | chat
Monthly reporting: Clear rankings, traffic and leads. | chart', 'Rank in results and become the answer in Google AI Overviews, ChatGPT and Perplexity.', 'Monthly', 'search', '/assets/service-seo.webp', 'SEO & AEO agency: rank on Google, be cited by AI', 'Technical SEO, local SEO, schema and Answer Engine Optimization (AEO) so you rank in Google and get cited in AI Overviews, ChatGPT and Perplexity.', 'More organic leads', '3–6 months', 'Get found — and cited', 'Start with a free SEO & AEO audit.', 1, 2) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "services" ("name", "slug", "tagline", "starting_price", "includes", "description", "billing", "icon", "image", "meta_title", "meta_description", "best_for", "timeline", "cta_title", "cta_text", "visible", "display_order") VALUES ('Social Media Management', 'social-media', 'Content that connects', 'From ₹8,000 / mo', 'Strategy & calendars: Plans built around your goals. | calendar
Reels & short video: Scroll-stopping short-form video. | video
Carousels & posts: Designed static and carousel content. | image
Community management: Replies, DMs and moderation. | users
Paid social ads: Targeted campaigns that convert. | megaphone
Influencer collaboration: Partnerships with the right voices. | heart
Analytics: Monthly performance insights. | chart', 'Strategy, creative and community across every platform that matters.', 'Monthly', 'megaphone', '/assets/service-social.webp', 'Social media management: reels, posts, community', 'NovaBloom plans, creates and manages your social media: content calendars, reels, carousels, community management and paid social that grow an engaged audience.', 'Brand awareness', 'Ongoing', 'Grow an audience that cares', 'Let’s plan your first 30 days of content.', 1, 3) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "services" ("name", "slug", "tagline", "starting_price", "includes", "description", "billing", "icon", "image", "meta_title", "meta_description", "best_for", "timeline", "cta_title", "cta_text", "visible", "display_order") VALUES ('Brand Kit Design', 'brand-kit-design', 'More than a logo. An identity that speaks.', 'From ₹6,999', 'Brand Strategy & Direction: Define your brand’s personality, positioning and visual direction. | compass
Logo Design & Variations: Create distinctive logos with versatile variations for every application. | pen-tool
Colour Palette: Develop a strategic colour system that reflects your brand identity. | palette
Typography System: Select and pair fonts that establish a consistent brand voice. | type
Visual Identity Elements: Design patterns, icons, graphics and supporting visual assets. | shapes
Brand Guidelines: Build a comprehensive guide for consistent brand application across platforms. | book-open
Brand Applications: Extend your identity across social media, stationery and marketing materials. | layers', 'We build brand identities that go beyond logos. From defining your visual direction to creating a cohesive design system, we bring your brand’s personality, values and vision to life. Every element is thoughtfully designed to make your brand distinctive, consistent and instantly recognisable across every platform.', 'One-time', 'palette', '/assets/service-brand.webp', 'Brand kit design: logo, colours and guidelines', 'NovaBloom designs brand kits: custom logos, colour palettes, typography and brand guidelines that keep your brand consistent on every platform.', 'Startups, entrepreneurs, small businesses, personal brands and businesses looking to establish or refresh their visual identity', '5–10 business days', 'Give your brand a look worth remembering', 'Tell us about your project and get a scoped quote.', 1, 4) ON CONFLICT("slug") DO NOTHING;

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
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('Social Media Management', 'Starter', 'social-media-management-starter', '₹8,000', 'Social Presence · Per month', '12 social media posts per month
4 professionally designed reels
Management of 1 platform (Instagram or Facebook)
Captions, hashtags and content scheduling
Basic audience engagement
Monthly performance report
Best for small businesses', 'Choose Starter', 0, 1, 7) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('Social Media Management', 'Growth', 'social-media-management-growth', '₹15,000', 'Social Media Marketing · Per month', '16 social media posts per month
8 professionally edited reels
Management of 2 platforms (Instagram and Facebook)
Instagram and Facebook Ads campaign management
Audience targeting and campaign optimisation
Community management and audience engagement
Monthly content and promotional strategy
Detailed monthly analytics and reporting
Best for growing businesses
Not included: advertising budget, paid separately to Meta', 'Choose Growth', 1, 1, 8) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('Social Media Management', 'Scale', 'social-media-management-scale', '₹25,000', 'Brand Acceleration · Per month', '20 social media posts per month
12 professionally edited reels
Management of 3 platforms
Advanced Instagram and Facebook Ads management
Multiple advertising campaign strategies
Audience retargeting and lead generation campaigns
Competitor and market analysis
Priority community management
Weekly performance monitoring
Monthly growth strategy consultation
Best for ambitious brands
Not included: advertising budget, paid separately to Meta', 'Choose Scale', 0, 1, 9) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('Bundles', 'Launch', 'bundles-launch', '₹24,999', 'Digital Foundation · One-time payment', 'Professional website up to 7 pages
Responsive mobile-first design
Basic on-page SEO setup
Google Analytics and tracking integration
Basic brand identity integration
30 days of post-launch technical support
Best for startups and newly established businesses', 'Get this bundle', 0, 1, 10) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('Bundles', 'Grow', 'bundles-grow', '₹29,999', 'Digital Growth Engine · Per month', 'Complete SEO and AEO management
12 monthly social media posts
6 professionally edited reels
Instagram and Facebook management
Meta Ads campaign management
Monthly content strategy
Link building and search visibility optimisation
Monthly analytics and performance reporting
Best for businesses looking to increase visibility, enquiries and customer acquisition
Not included: website development and advertising budget', 'Get this bundle', 1, 1, 11) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('Bundles', 'Bloom 360', 'bundles-bloom-360', '₹49,999', 'Complete Digital Domination · Per month', 'Everything included in Grow
Advanced SEO and AEO strategy
Social media management across 3 platforms
20 posts and 12 reels monthly
Advanced Meta Ads campaign management
Lead generation and retargeting strategies
Conversion rate optimisation
Competitor research and market positioning
Quarterly strategic planning
Dedicated account management
Priority support
Best for established brands seeking comprehensive digital marketing and scalable growth
Not included: website development and advertising budget', 'Get this bundle', 0, 1, 12) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('Brand Kit Design', 'Starter Brand Identity', 'brand-kit-design-starter-brand-identity', '₹6,999', 'One-time', 'Logo design
Colour palette
Typography
Basic brand guidelines', 'Choose Starter Brand Identity', 0, 1, 13) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('Brand Kit Design', 'Professional Brand Kit', 'brand-kit-design-professional-brand-kit', '₹11,999', 'One-time', 'Everything in Starter
Business card
Social media templates
Stationery
Brand usage guidelines', 'Choose Professional Brand Kit', 0, 1, 14) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('Brand Kit Design', 'Complete Brand Identity', 'brand-kit-design-complete-brand-identity', '₹19,999', 'One-time', 'Everything in Professional
Brand strategy
Multiple logo variations
Marketing collateral
Comprehensive brand guidelines', 'Choose Complete Brand Identity', 0, 1, 15) ON CONFLICT("slug") DO NOTHING;

-- portfolio
INSERT INTO "portfolio" ("title", "slug", "client", "industry", "services_delivered", "challenge", "strategy", "headline_result", "cover_image", "summary", "metrics", "quote", "quote_author", "published") VALUES ('Atlas Realty — lead engine', 'atlas-realty', 'Atlas Realty', 'Real estate', 'Web, SEO & AEO', 'Atlas Realty had a dated site, no local visibility and enquiries that depended entirely on paid portals.', 'We rebuilt the site for speed and conversion, restructured service pages, added schema and a local SEO programme.', '+212% organic leads in 6 months', '/assets/project-atlas.webp', 'How a rebuilt site and local SEO tripled qualified enquiries in six months.', '+212% | organic leads
#1 | local pack ranking
3.4x | enquiry conversion
6 mo | time to results', 'NovaBloom rebuilt our site and our leads doubled in three months.', 'Meera Joshi · Atlas Realty', 0) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "portfolio" ("title", "slug", "client", "industry", "services_delivered", "challenge", "strategy", "headline_result", "cover_image", "summary", "metrics", "quote", "quote_author", "published") VALUES ('Verde Clinic — local search', 'verde-clinic', 'Verde Clinic', 'Healthcare', 'SEO & AEO', 'Verde Clinic was invisible in map results for the treatments patients actually search for.', 'We rebuilt its Google Business Profile, wrote a page per treatment with FAQ schema and earned local citations.', '#1 local pack ranking', '/assets/project-verde.webp', 'Local SEO and answer-led pages that put Verde Clinic first in the local pack.', '#1 | local pack ranking
+86% | calls from search
24 | treatment pages
4 mo | time to results', 'We went from page two to the top of the map in a season.', 'Dr. Anil Verde · Verde Clinic', 0) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "portfolio" ("title", "slug", "client", "industry", "services_delivered", "challenge", "strategy", "headline_result", "cover_image", "summary", "metrics", "quote", "quote_author", "published") VALUES ('Nova Foods — social growth', 'nova-foods', 'Nova Foods', 'Restaurant', 'Social', 'Nova Foods posted when it had time, with no plan, no video and no way to see what worked.', 'We set a weekly calendar, shot short-form reels around signature dishes and reported monthly on what to repeat.', '4.1x social engagement', '/assets/project-nova.webp', 'A consistent content calendar of reels and carousels that doubled engagement.', '4.1x | social engagement
+22k | followers
9 | reels over 100k views
3 mo | time to results', 'Every week there is something worth posting, and people actually show up.', 'Sana Qureshi · Nova Foods', 0) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "portfolio" ("title", "slug", "client", "industry", "services_delivered", "challenge", "strategy", "headline_result", "cover_image", "summary", "metrics", "quote", "quote_author", "published") VALUES ('Lumen Dental — new patient bookings', 'lumen-dental', 'Lumen Dental', 'Healthcare', 'Web, SEO & AEO', 'Lumen Dental''s site was slow on phones and buried its booking form, so most visitors called or left.', 'We rebuilt the site mobile-first, put online booking one tap from every page, and added local schema and service pages for each treatment.', '+48% online bookings', '/assets/service-web.webp', 'A faster mobile site with one-tap booking and treatment pages that rank locally.', '+48% | online bookings
1.1s | mobile load time
96 | Lighthouse score
4 mo | time to results', 'Patients now book themselves, and our front desk finally gets a quiet morning.', 'Dr. Kavya Rao · Lumen Dental', 0) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "portfolio" ("title", "slug", "client", "industry", "services_delivered", "challenge", "strategy", "headline_result", "cover_image", "summary", "metrics", "quote", "quote_author", "published") VALUES ('Harbor & Co. — freight enquiries', 'harbor-and-co', 'Harbor & Co.', 'Logistics', 'Web, SEO & AEO', 'Harbor & Co. ranked for its brand name only, and quote requests arrived as unstructured emails.', 'We built lane and service landing pages, added a structured quote form and published answer-led guides that AI assistants quote.', '3.2x qualified quote requests', '/assets/service-seo.webp', 'Lane pages and a structured quote form turned search traffic into qualified requests.', '3.2x | quote requests
+140% | organic traffic
12 | pages cited in AI answers
5 mo | time to results', 'We stopped chasing vague emails. Requests now arrive with the details we need.', 'Rohan Desai · Harbor & Co.', 0) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "portfolio" ("title", "slug", "client", "industry", "services_delivered", "challenge", "strategy", "headline_result", "cover_image", "summary", "metrics", "quote", "quote_author", "published") VALUES ('Northwind Retail — store relaunch', 'northwind-retail', 'Northwind Retail', 'E-commerce', 'Web, Social', 'Northwind''s store looked dated, checkout lost shoppers, and social posts were irregular and unmeasured.', 'We relaunched the store with a simpler checkout and ran a steady content calendar of reels and carousels tied to product drops.', '+37% checkout completion', '/assets/service-social.webp', 'A simpler checkout and a steady social calendar lifted completed orders.', '+37% | checkout completion
2.6x | social reach
18k | new followers
3 mo | time to results', 'The new store feels like us, and our product drops finally get noticed.', 'Isha Kulkarni · Northwind Retail', 0) ON CONFLICT("slug") DO NOTHING;

-- blog_posts
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image") VALUES ('How to get cited in AI Overviews', 'how-to-get-cited-in-ai-overviews', 'AEO', 'published', 'NovaBloom Team', 'How to get cited in Google AI Overviews', 'To get cited in AI Overviews, answer one question clearly near the top of the page, support it with facts, and keep the page easy to crawl. Here is how.', 'To be cited in Google AI Overviews, a page needs three things: it must be crawlable and indexed, it must answer a specific question clearly in a short passage, and it must be trustworthy enough to quote. There is no special tag that switches citations on. The work is mostly good SEO, written in a way that is easy to lift out and check.

## Start with pages Google can already use

AI Overviews draw on pages in Google''s index. If a page is blocked, set to noindex, or hidden behind scripts that never render, it cannot be quoted.

- Check the page with URL Inspection in Google Search Console
- Make sure the main text is in the HTML and not only inside an image or video
- Link to the page from your menu or from related articles
- Fix slow or unstable pages first. Our guide to [Core Web Vitals](/blog/why-core-web-vitals-matter-for-rankings) explains the targets

## Answer the question first

Put a direct answer of two or three sentences under the heading that asks the question. Then add the detail, the exceptions and the steps. A passage that makes sense on its own is easier to quote than one that depends on the paragraph above it.

> Write for the question, structure for the machine.

For example, under the heading "How long does SEO take?" start with the time range and what it depends on. Leave the history of search engines for later, or leave it out.

## Cover the follow-up questions

People rarely stop at one question. Someone who asks what AEO is will soon ask what it costs, how long it takes and how it differs from SEO. Answer these on the same page or link to a page that does. This gives the engine more than one reason to use your site.

## Make your facts easy to check

- Use exact numbers, dates, prices and names instead of "many" or "recently"
- Say where a fact comes from and link to the source
- Show who wrote the page and who runs the business
- Update pages when facts change, and remove what is no longer true

## Be the same business everywhere

Assistants compare what your website says with what your profiles and listings say. Use one business name, one description and one set of contact details on your site, Google Business Profile, LinkedIn, Instagram and directories. Organization schema with links to your official profiles helps confirm they belong together. Our [schema starter guide](/blog/schema-markup-starter-guide) shows where to begin.

## Measure it

Clicks and impressions from AI features are counted inside the normal Search Console performance report, so watch your question-style queries there. It also helps to ask your ten most important customer questions in Google, ChatGPT and Perplexity once a month and note which sources are named.

If you would like to see where your site stands today, start with a [free SEO & AEO audit](/free-audit).', 'Q: Is there special schema for AI Overviews?
A: No. Google does not require any special markup for AI Overviews. Schema helps search engines understand your page, but the page still has to be indexed, useful and clear.

Q: Can I stop AI Overviews from using my page?
A: Yes. A nosnippet rule or a max-snippet limit restricts what Google can show, but it also limits your normal search snippet.

Q: Do I need to rank first to be cited?
A: No. Cited pages often rank well, but a page that answers a narrow question clearly can be quoted without being the first result.', '/assets/service-seo.webp') ON CONFLICT("slug") DO NOTHING;
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image") VALUES ('Why Core Web Vitals matter for rankings', 'why-core-web-vitals-matter-for-rankings', 'Web Dev', 'published', 'NovaBloom Team', 'Core Web Vitals: what they are and how to fix them', 'Core Web Vitals measure how fast a page loads, responds and stays stable. Here are the targets, how much they affect rankings and how to improve each one.', 'Core Web Vitals are three measurements Google uses to describe real-world page experience: how quickly the main content loads, how quickly the page responds, and how stable the layout is while it loads. They are a ranking signal, but a small one next to relevance. The bigger reason to fix them is that visitors leave slow pages.

## The three metrics and their targets

- Largest Contentful Paint (LCP): how fast the main content appears. Aim for 2.5 seconds or less
- Interaction to Next Paint (INP): how fast the page reacts to taps and clicks. Aim for 200 milliseconds or less
- Cumulative Layout Shift (CLS): how much the layout jumps around. Aim for 0.1 or less

Google looks at real visits and checks that at least 75% of them meet the target. One quick test on your own laptop does not tell you whether you pass.

## Do they affect rankings?

Yes, but they rarely decide a ranking alone. Google has said that page experience is one of many signals and that relevant content can still rank with weaker scores. When two pages answer a question equally well, the faster one has an edge. After the click, speed matters even more, because a visitor who leaves cannot become a lead.

## How to improve LCP

- Compress the main image and serve it as WebP or AVIF
- Do not lazy-load the image at the top of the page
- Use caching and a CDN to cut server response time
- Remove scripts and styles that block the first paint

## How to improve INP

- Load only the JavaScript the page needs
- Break long tasks into smaller ones
- Review chat widgets, trackers and pop-ups, and remove the ones nobody uses

## How to improve CLS

- Set a width and height on every image and video
- Reserve space for banners, embeds and ads
- Use web fonts that do not change the line length when they load

> Fast is a feature your visitors notice even when they cannot name it.

## Measure before you change anything

Test your home page, one service page and one article with PageSpeed Insights. Then open the Core Web Vitals report in Google Search Console, which groups similar pages together. Fix the issue that affects the most pages, wait for new visit data, and measure again. Real-user data covers the last 28 days, so improvements take a few weeks to show.

Speed is easiest to get right when a site is planned for it from the start. That is how we approach [web development](/services/web-development), and the [website launch checklist](/blog/website-launch-checklist) covers the other checks to do before you go live.', 'Q: What is a good LCP score?
A: Google considers 2.5 seconds or less good, 2.5 to 4 seconds in need of improvement, and more than 4 seconds poor.

Q: Where can I check my Core Web Vitals?
A: Use PageSpeed Insights for a single page and the Core Web Vitals report in Google Search Console for the whole site.

Q: Why does Search Console show no Core Web Vitals data?
A: New or low-traffic sites often do not have enough real visits yet. Use the lab results in PageSpeed Insights until the data appears.', '/assets/project-nova.webp') ON CONFLICT("slug") DO NOTHING;
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image") VALUES ('Local SEO checklist for service businesses', 'local-seo-checklist-for-service-businesses', 'SEO', 'published', 'NovaBloom Team', 'Local SEO checklist for service businesses', 'A practical local SEO checklist for service businesses: Google Business Profile, consistent details, reviews, local pages and what to track each month.', 'Local SEO helps your business appear when someone nearby searches for what you do. For many of these searches Google shows a map with three businesses above the normal results. Google says it chooses them by relevance, distance and prominence. You cannot change distance, so this checklist works on the other two.

## Claim and complete your Google Business Profile

- Claim the profile and verify it
- Choose the most accurate primary category, then add secondary ones only if they truly apply
- Add services, opening hours, photos and a clear description
- If you visit customers and have no shop front, hide your address and set a service area
- Use your real business name. Adding extra keywords to it breaks Google''s rules and can get the profile suspended

## Keep your details consistent

Your name, address and phone number should match on your website, your profile, your social pages and any directory. Small differences confuse customers and make it harder for search engines to connect the listings.

- Write one official version and copy it everywhere
- Fix or remove old listings that show outdated details
- Show your phone number as text on the site, not inside an image

## Earn and answer reviews

- Ask every happy customer for a review soon after the job
- Send a direct link so it takes less than a minute
- Reply to every review, good or bad, politely and promptly
- Never buy reviews or offer rewards for them

## Build pages that match local searches

Create one page for each main service. Add a page for an area only if you have something real to say about it, such as the work you do there, travel times or local rules. Ten copies of one page with a different town name in each do more harm than good.

- Put the service and location in the title and main heading
- Answer the questions customers ask on the phone: price, timing and what is included
- Add LocalBusiness schema that matches what the page shows. See our [schema starter guide](/blog/schema-markup-starter-guide)
- Make the call button work with one tap on a phone

> Local SEO rewards businesses that are accurate, active and easy to trust.

## Track what matters

Watch calls, direction requests and form enquiries every month, not only positions. Rankings on a map change from street to street, so one check from your office does not show the whole picture.

## Where to start

If you only have an hour, complete your Google Business Profile and ask five recent customers for a review. If you want help with the rest, local SEO is part of our [SEO & AEO service](/services/seo-aeo).', 'Q: How long does local SEO take?
A: Most businesses see movement over a few months, depending on competition and how complete the profile and site are.

Q: Do I need a website for local SEO?
A: You can appear on the map with only a Google Business Profile, but a website with clear service pages gives Google and customers much more to go on.

Q: Is Google Business Profile free?
A: Yes. Creating, verifying and managing a Google Business Profile costs nothing.', '/assets/project-verde.webp') ON CONFLICT("slug") DO NOTHING;
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image") VALUES ('Schema markup: a practical starter guide', 'schema-markup-starter-guide', 'SEO', 'published', 'NovaBloom Team', 'Schema markup: a practical starter guide', 'Schema markup tells search engines and AI assistants what a page is about. Here is which types to add first, what to skip and how to test your code.', 'Schema markup is a small block of structured data that tells search engines and AI assistants exactly what a page is: a business, a service, an article or a question and its answer. It does not raise rankings on its own. It removes doubt about who you are, and it can make a page eligible for richer search results.

## Start with these types

- Organization: your name, logo, contact details and official social profiles. Add it once for the whole site
- LocalBusiness: address, opening hours and service area, if customers visit you or you serve a local area
- Service: what you offer and who provides it
- BreadcrumbList: where a page sits in your site
- Article or BlogPosting: headline, author, date and image for each post

## Use JSON-LD

Google supports three formats and recommends JSON-LD. It sits in one script block, separate from your layout, so a design change will not break it. Most website platforms can add it through a setting, a plugin or a template.

## Connect your entities

Give your organisation one fixed identifier and refer to it from your services and articles. Use the sameAs field to list your real profiles, such as LinkedIn, Instagram and Facebook. This helps a search engine see that all of them are the same business, which matters most when your brand name is new or similar to others.

## Keep it honest

Only mark up what a visitor can see on the page. Ratings, prices and questions that exist only in the code break Google''s guidelines and can cost you rich results.

> Structured data should describe the page, not decorate it.

## What to skip

- Review stars for your own business on your own site. Google does not show them for LocalBusiness or Organization pages
- HowTo markup for search features. Google no longer shows HowTo rich results
- FAQ markup added only to win extra space. Google shows FAQ rich results for very few sites, so add questions because they help readers

## Test before you ship

Use Google''s Rich Results Test to see which features a page can qualify for, and the Schema Markup Validator to check the code itself. Fix errors first, then warnings that apply to you. After publishing, watch the enhancement reports in Google Search Console, because a template change can break markup on many pages at once.

Schema works best together with clear writing. Read [how to get cited in AI Overviews](/blog/how-to-get-cited-in-ai-overviews) next, or see what our [SEO & AEO service](/services/seo-aeo) covers.', 'Q: Does schema improve rankings directly?
A: Not directly. It can earn rich results and makes your content easier for search and AI engines to understand.

Q: Can I add schema without a developer?
A: Often, yes. Many website platforms and SEO plugins create Organization, Article and Breadcrumb markup from your settings. Check the result with the Rich Results Test.

Q: Can wrong schema hurt my site?
A: Yes. Markup that does not match the visible page can lose rich results and may lead to a manual action from Google.', '/assets/project-verde.webp') ON CONFLICT("slug") DO NOTHING;
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image") VALUES ('A website launch checklist that prevents rework', 'website-launch-checklist', 'Web Dev', 'published', 'NovaBloom Team', 'Website launch checklist: before, during and after', 'Use this website launch checklist to plan content early, test forms and redirects before you go live, and watch the right reports in the first month.', 'A website launch goes smoothly when the boring checks are done early. Most last-week problems come from missing copy, untested forms and forgotten redirects. Work through this list in order and there should be very little left to fix on the day.

## Before you design

- Agree the sitemap, the goal of each page and one clear call to action per page
- List the questions customers ask before they buy, and decide which page answers each one
- Export the old site''s URLs and note which ones get visits or links
- Collect real copy and images, not placeholders

## Before you launch

- Send a test through every form and confirm where it arrives
- Check that each page has its own title, description and one main heading
- Redirect every old URL to its closest new page with a permanent redirect
- Make sure http, https, www and non-www all lead to one address
- Remove the noindex setting that was used while the site was being built
- Test on a real phone, with the keyboard only, and with a slow connection
- Run Lighthouse on mobile and fix the biggest issues first
- Remove sample text, sample reviews and demo pages

## On launch day

- Publish early in the week, when the people who can fix problems are available
- Open the main pages, submit one form and click one ad link
- Check that analytics is recording visits
- Submit your sitemap in Google Search Console and Bing Webmaster Tools

## In the first month

Watch the page indexing report in Google Search Console every week. Some pages marked as crawled or discovered but not indexed are normal on a new site. A sudden rise in errors is not. Keep the old site''s redirects for at least a year, because links and bookmarks last longer than you expect.

Then look at what visitors do. If a page gets visits but no enquiries, try these [five conversion fixes](/blog/traffic-to-leads-conversion-fixes).

> The cheapest time to fix a launch problem is before the design starts.

## Who should own the list

Give each line a name and a date. When everyone is responsible for redirects, nobody is. If one team handles your website, search and content, there is one list and one owner. That is the idea behind our [web development service](/services/web-development).', 'Q: How early should SEO start on a new site?
A: Before design. URL structure and page goals are SEO decisions, and they are expensive to change later.

Q: How long does Google take to index a new site?
A: It can take anything from a few days to a few weeks. A sitemap and links from sites that already rank help Google find the pages sooner.

Q: Will I lose rankings when I redesign my website?
A: Small changes for a few weeks are normal. Large drops usually come from missing redirects, removed content or pages left on noindex.', '/assets/service-web.webp') ON CONFLICT("slug") DO NOTHING;
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image") VALUES ('What a month of social media management looks like', 'month-of-social-media-management', 'Social', 'published', 'NovaBloom Team', 'What is included in social media management?', 'What do you actually get from social media management? A week-by-week look at a typical month: planning, creating, publishing, replying and reporting.', 'Social media management means someone plans your content, creates it, publishes it, replies to people and reports on what worked. The posts are the part you see. The planning and the replies are what make them useful. Here is what a typical month looks like.

## Week one: plan

The month starts with a look at the last one: which posts were saved, shared or led to a message. Then we choose a few themes tied to your goals and fill the calendar with formats that suit each platform.

- One goal for the month, such as enquiries or profile visits
- Three or four themes, so the feed does not repeat itself
- Dates that matter to your business, including offers and events
- A list of photos, facts and approvals we need from you

## Weeks two and three: create and publish

- Reels and short video to reach new people
- Carousels to explain something people will want to save
- Static posts for clear announcements
- Stories and polls to talk with people who already follow you

Approving a batch at once is faster than approving one post a day, and it leaves room to react when something changes.

## Throughout: community

Comments and messages need quick, human answers. For many small businesses the first message on Instagram or WhatsApp is the enquiry, so a late reply can cost more than a missed post.

## Week four: report

A short report shows what worked, what did not and what will change next month. Follower count is on it, but it is not the main number. Reach shows whether new people see you. Saves and shares show whether the content is useful. Messages, clicks and enquiries show whether it helps the business.

> A calendar keeps you consistent. A report keeps you honest.

## What we need from you

- One person who can approve content within a day or two
- Honest answers about prices, stock and timing
- Photos and short clips from your daily work. Phone quality is often fine

## Organic posts and paid ads

Organic content builds trust with people who find you. Paid ads put a message in front of people who have not. They work best together: let the organic posts show which message works, then pay to promote that one. Ad spend is separate from the management fee.

You can compare plans on our [pricing page](/pricing) or read more about our [social media service](/services/social-media).', 'Q: How many platforms should we start with?
A: One or two. Choose the ones your customers already use and do them well before adding more.

Q: How often should a small business post?
A: Often enough to stay consistent. Three good posts a week, every week, are better than ten in one week and none in the next.

Q: Is ad spend included in the price?
A: No. Our plans cover management and content. Ad spend is billed separately, at cost.', '/assets/service-social.webp') ON CONFLICT("slug") DO NOTHING;
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image") VALUES ('From traffic to leads: five conversion fixes', 'traffic-to-leads-conversion-fixes', 'Case Insights', 'published', 'NovaBloom Team', 'From traffic to leads: five conversion fixes', 'Your website gets visits but no enquiries? Try these five conversion fixes: a clearer offer, one main action, a shorter form, honest proof and more speed.', 'If people visit your website but do not get in touch, the cause is usually one of five things: the offer is unclear, the next step is hard to find, the form asks too much, nothing on the page builds trust, or the page is slow. You can check all five in an afternoon, and most fixes do not need a redesign.

## Fix 1: say what you do in the first screen

A new visitor should know what you offer, who it is for and what to do next without scrolling. Ask someone who does not know your business to look at the page for five seconds and tell you what you sell. If they hesitate, rewrite the heading before you change anything else.

## Fix 2: give each page one main action

Choose one action per page, such as booking a call, and repeat the same button at the top, after the main argument and at the end. Three different buttons side by side make people choose, and many choose nothing.

## Fix 3: ask for less

- Keep only the fields you need to send a useful first reply
- Mark optional fields clearly, or remove them
- Offer another way to get in touch, such as WhatsApp or a phone number
- Say what happens next and how soon you will reply

## Fix 4: show honest proof near the button

Put proof where the decision happens. A real review, a photo of your work, a named contact person or a clear guarantee all help. If your business is new and has no reviews yet, say how you work, show your prices and explain what is included. Never invent proof. People notice, and trust is hard to win back.

## Fix 5: make it quick and easy on a phone

- Test the page on a mid-range phone using mobile data
- Make phone numbers open the dialler with one tap
- Keep buttons large and away from the edge of the screen
- Compress images. Our [Core Web Vitals guide](/blog/why-core-web-vitals-matter-for-rankings) shows how

## Measure, then repeat

Before you change anything, write down how many visits and enquiries each main page gets. Then change one thing at a time. A small site may need several weeks to collect enough visits, so do not judge a change after two days. Also check where the visits come from. A page can be good and still fail if the wrong people arrive on it.

> Small, measured changes beat big, unmeasured ones.

Not sure which fix comes first? Request a [free audit](/free-audit), or [contact us](/contact) and tell us which page worries you most.', 'Q: What is a good conversion rate?
A: It varies by industry, price and traffic source. Focus on improving your own baseline month over month.

Q: Should I redesign my website to get more leads?
A: Not as a first step. Fix the message, the main action, the form and the speed first. Redesign if the structure itself is the problem.

Q: How do I know which page to fix first?
A: Start with the page that gets the most visits from people who are ready to buy, usually a service or pricing page.', '/assets/project-atlas.webp') ON CONFLICT("slug") DO NOTHING;
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image") VALUES ('Answer engines vs search engines: what changes', 'answer-engines-vs-search-engines', 'AEO', 'published', 'NovaBloom Team', 'SEO vs AEO: answer engines and search engines', 'Search engines rank pages. Answer engines write one answer and cite a few sources. Here is how SEO and AEO differ, where they overlap and what to do first.', 'A search engine returns a list of pages and lets you choose. An answer engine reads many pages, writes one answer and names a few sources. SEO (search engine optimisation) helps you rank in the list. AEO (answer engine optimisation) helps you become one of the named sources. You need both, because answer engines rely on pages that can be found and trusted in the first place.

## What is an answer engine?

Google AI Overviews, ChatGPT, Perplexity and Microsoft Copilot all work as answer engines. People ask them full questions, often with details such as budget or city, and expect a finished answer. Some of those people never open a website, so being named in the answer has value even without a click.

## Where SEO and AEO overlap

- Pages must be crawlable, fast and easy to read
- Content must match what people really ask
- The business behind the page must be clear and trustworthy
- Links and mentions from other sites still matter

## Where they differ

- SEO works on whole pages. AEO works on passages that can stand on their own
- SEO targets keywords. AEO targets complete questions and their follow-ups
- SEO is measured in positions and clicks. AEO is measured in mentions and citations
- SEO happens mostly on your site. AEO also depends on what other sites and profiles say about you

## Write the answer first

Open each page with a direct answer of two or three sentences to the question it targets, then add depth underneath. Keep one idea per section and give it a clear heading. Avoid openings such as "In today''s digital world", which say nothing that can be quoted.

## Be specific and checkable

- Use numbers, dates, prices and names
- Share your own data or process where you have it
- Link to the original source of a claim

> Search rewards the best page. Answers reward the best paragraph.

## What to do first

Start with the pages you already have. Pick your five most important customer questions, check that one page answers each of them clearly, and rewrite the opening where it does not. Then make sure your name and details match on every profile. Our article on [getting cited in AI Overviews](/blog/how-to-get-cited-in-ai-overviews) goes through the steps.

If you want both handled together, see our [SEO & AEO service](/services/seo-aeo).', 'Q: Do I still need traditional SEO?
A: Yes. Answer engines draw on pages that can be crawled, understood and trusted, and that is what SEO provides.

Q: What does AEO stand for?
A: AEO stands for answer engine optimisation: making your content easy for AI assistants and search features to quote.

Q: Is AEO the same as GEO?
A: Almost. GEO means generative engine optimisation. Both terms describe improving how often AI-written answers mention and cite you.', '/assets/service-seo.webp') ON CONFLICT("slug") DO NOTHING;
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image") VALUES ('Choosing a CMS for a small business site', 'choosing-a-cms-for-a-small-business-site', 'Web Dev', 'published', 'NovaBloom Team', 'How to choose a CMS for a small business website', 'How to choose a CMS for a small business website: the questions to ask, the main types compared, the hidden costs and the warning signs to avoid.', 'A CMS (content management system) lets you edit text, images and pages without calling a developer. For most small businesses the right one is the simplest system that covers what you will change in a normal month. Choose for the person who will use it every week, not for features you may need one day.

## Questions to ask first

- Who will edit content, and how often?
- Do you need a blog, a shop, bookings or only a few pages?
- How fast does the site need to be on a phone?
- Who will handle updates, backups and security?
- Can you take your content with you if you leave?

## The main types

- Website builders: quick to start and hosted for you, with less control over speed, structure and moving away
- Traditional systems such as WordPress: flexible, with thousands of plugins, but somebody has to keep them updated and secure
- Shop platforms: the right choice when selling products is the main purpose of the site
- Headless systems: content is stored separately from the design, which gives fast pages and more freedom but needs a developer to set up

## Count the full cost

The licence is only one part. Add hosting, paid themes and plugins, maintenance time and the cost of moving later. A free system that needs a paid plugin for every feature is not free. A cheap builder can also become expensive when you outgrow it.

## Check the SEO basics

- You can edit the title, description and address of every page
- You can add redirects yourself
- Pages load quickly without extra tools
- You can add image descriptions and structured data
- It creates a sitemap automatically

## Our default

For most small businesses we build a fast Next.js front end with a simple admin panel. Editors change content without touching code, and visitors still get a quick site. If you need a large online shop or already have a team that knows another system well, that may be the better choice.

## Warning signs

- The supplier cannot show you the editing screen before you sign
- Simple text changes are billed as development work
- The site needs a long list of plugins to do basic things
- Your domain or hosting is registered in someone else''s name

> The best CMS is the one your team will actually use.

Before you decide, list the ten changes you made most often last year and ask for a demo of exactly those. Then use our [website launch checklist](/blog/website-launch-checklist) to plan the build, or see how we approach [web development](/services/web-development).', 'Q: Can I switch CMS later?
A: Yes, but it is easier to choose well now. Keep your content exportable and plan redirects for every page that moves.

Q: Do I need a CMS for a small website?
A: Not always. If you have a few pages that rarely change, a static site can be faster and cheaper. A CMS makes sense once you edit content regularly.

Q: Is WordPress a good choice for a small business?
A: It can be, if someone keeps the core, theme and plugins updated. Without maintenance it becomes slow and less secure.', '/assets/hero-flower.webp') ON CONFLICT("slug") DO NOTHING;

-- testimonials
INSERT INTO "testimonials" ("client_name", "company", "rating", "visible", "review", "avatar") SELECT 'Meera Joshi', 'Atlas Realty', 5, 0, 'NovaBloom rebuilt our site and our leads doubled in three months.', NULL WHERE NOT EXISTS (SELECT 1 FROM "testimonials" WHERE "client_name" = 'Meera Joshi');
INSERT INTO "testimonials" ("client_name", "company", "rating", "visible", "review", "avatar") SELECT 'Dr. Kavya Rao', 'Lumen Dental', 5, 0, 'Bookings went up within weeks and the site finally loads instantly on phones.', NULL WHERE NOT EXISTS (SELECT 1 FROM "testimonials" WHERE "client_name" = 'Dr. Kavya Rao');
INSERT INTO "testimonials" ("client_name", "company", "rating", "visible", "review", "avatar") SELECT 'Rohan Desai', 'Harbor & Co.', 5, 0, 'Clear plan, honest reporting and quote requests that are actually qualified.', NULL WHERE NOT EXISTS (SELECT 1 FROM "testimonials" WHERE "client_name" = 'Rohan Desai');
INSERT INTO "testimonials" ("client_name", "company", "rating", "visible", "review", "avatar") SELECT 'Isha Kulkarni', 'Northwind Retail', 4, 0, 'Our store and our social finally look like one brand, and sales followed.', NULL WHERE NOT EXISTS (SELECT 1 FROM "testimonials" WHERE "client_name" = 'Isha Kulkarni');

-- faqs
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'Working with us', 'How long does a website take?', 'Most business websites launch in 4–6 weeks. Larger e-commerce or custom builds take 8–12 weeks, and we agree a timeline before we start.', 0, 1, 1 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'How long does a website take?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'Working with us', 'Do I own my website?', 'Yes. Once the final invoice is paid, the design, code and content built for you are yours, and we hand over every login.', 0, 1, 2 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'Do I own my website?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'Working with us', 'Do you offer ongoing support?', 'Yes. Maintenance plans cover updates, backups, uptime monitoring and small changes, and you can add or stop them any time.', 0, 1, 3 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'Do you offer ongoing support?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'SEO & AEO', 'What is AEO?', 'AEO (answer engine optimisation) means shaping your content so AI assistants and featured snippets quote you. It covers clear answers to real questions, consistent business details and schema markup.', 0, 1, 4 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'What is AEO?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'SEO & AEO', 'How long until SEO shows results?', 'Technical fixes can show within weeks, but most sites see steady ranking and lead gains in three to six months, depending on competition.', 0, 1, 5 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'How long until SEO shows results?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'Pricing & contracts', 'Are there lock-in contracts?', 'Web projects are one-time. Monthly SEO and social plans run on a three-month minimum, then roll month to month.', 0, 1, 6 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'Are there lock-in contracts?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'Pricing & contracts', 'Can I mix services?', 'Yes. Every service plugs into the others, and the Launch, Grow and Bloom 360 bundles combine them.', 0, 1, 7 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'Can I mix services?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'Quick answers', 'How long does a project take?', 'Most business websites launch in 4–6 weeks, depending on scope.', 1, 1, 8 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'How long does a project take?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'Quick answers', 'Do you offer monthly plans?', 'SEO & AEO, social media and the Grow and Bloom 360 bundles are monthly. Websites, brand kits and the Launch bundle are one-time.', 1, 1, 9 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'Do you offer monthly plans?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'Quick answers', 'How is pricing decided?', 'Final quotes depend on scope. Use the cost estimator for a range.', 1, 1, 10 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'How is pricing decided?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'Working with us', 'How much does a website cost?', 'Our website packages cost ₹5,000 for up to 3 pages, ₹9,000 for up to 7 pages with a CMS and blog, and ₹15,000 for up to 13 pages. Prices exclude 18% GST. Custom apps and e-commerce are quoted separately.', 0, 1, 11 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'How much does a website cost?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'SEO & AEO', 'What is the difference between SEO and AEO?', 'SEO helps your pages rank in search results. AEO helps AI assistants and featured snippets quote your brand in their answers. The two work together, because answer engines rely on pages they can find and trust.', 0, 1, 12 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'What is the difference between SEO and AEO?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'SEO & AEO', 'How much do SEO and AEO cost?', 'Our SEO & AEO plans cost ₹5,000, ₹10,000 or ₹15,000 per month, excluding 18% GST, with a three-month minimum. The plans differ in the number of articles, link building and local SEO.', 0, 1, 13 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'How much do SEO and AEO cost?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'SEO & AEO', 'What is in the free audit?', 'A technical SEO score, a Core Web Vitals check, an AEO and AI visibility review, and your top five quick wins. It also includes a free 20-minute walkthrough call.', 0, 1, 14 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'What is in the free audit?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'Social media', 'What does social media management include?', 'Every plan covers posts, reels, captions, scheduling, audience engagement and monthly reporting. Growth and Scale add Instagram and Facebook Ads management. Your advertising budget is paid separately to Meta.', 0, 1, 15 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'What does social media management include?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'Social media', 'How much does social media management cost?', 'Plans cost ₹8,000 per month for 12 posts and 4 reels on 1 platform, ₹15,000 for 16 posts and 8 reels on 2 platforms with ads management, and ₹25,000 for 20 posts and 12 reels on 3 platforms with advanced ads. Prices exclude 18% GST and your advertising budget.', 0, 1, 16 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'How much does social media management cost?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'Brand kit design', 'What is included in a brand kit?', 'Starter covers logo design, a colour palette, typography and basic brand guidelines. Professional adds a business card, social media templates, stationery and usage guidelines. Complete adds brand strategy, multiple logo variations and marketing collateral.', 0, 1, 17 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'What is included in a brand kit?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'Brand kit design', 'How much does a brand kit cost?', 'Starter Brand Identity costs ₹6,999, Professional Brand Kit ₹11,999 and Complete Brand Identity ₹19,999. Each is a one-time price, excluding 18% GST.', 0, 1, 18 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'How much does a brand kit cost?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'Brand kit design', 'How long does a brand kit take?', 'A brand kit typically takes 5–10 business days.', 0, 1, 19 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'How long does a brand kit take?');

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
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'trusted', 'Northwind', '', 0, 1 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'trusted' AND "title" = 'Northwind');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'trusted', 'Lumen', '', 0, 2 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'trusted' AND "title" = 'Lumen');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'trusted', 'Harbor & Co.', '', 0, 3 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'trusted' AND "title" = 'Harbor & Co.');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'trusted', 'Verde Clinic', '', 0, 4 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'trusted' AND "title" = 'Verde Clinic');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'trusted', 'Atlas Realty', '', 0, 5 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'trusted' AND "title" = 'Atlas Realty');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'trusted', 'Nova Foods', '', 0, 6 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'trusted' AND "title" = 'Nova Foods');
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
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'tools', 'Meta Business Suite', '', 1, 47 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'tools' AND "title" = 'Meta Business Suite');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'tools', 'GA4', '', 1, 48 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'tools' AND "title" = 'GA4');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'tools', 'Search Console', '', 1, 49 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'tools' AND "title" = 'Search Console');
INSERT INTO "list_items" ("group_name", "title", "text", "visible", "display_order") SELECT 'tools', 'Figma', '', 1, 50 WHERE NOT EXISTS (SELECT 1 FROM "list_items" WHERE "group_name" = 'tools' AND "title" = 'Figma');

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
