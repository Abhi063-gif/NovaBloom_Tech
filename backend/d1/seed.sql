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
INSERT INTO "services" ("name", "slug", "tagline", "starting_price", "includes", "description", "billing", "icon", "image", "meta_title", "meta_description", "best_for", "timeline", "cta_title", "cta_text", "visible", "display_order") VALUES ('Social Media Management', 'social-media', 'Content that connects', 'From ₹5,999 / mo', 'Strategy & calendars: Plans built around your goals. | calendar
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
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('Social Media Management', 'Starter', 'social-media-management-starter', '₹5,999', 'Social Presence · Per month', '12 posts per month
4 reels per month
1 platform (Instagram or Facebook)
Content planning and scheduling
Captions and hashtag optimisation
Monthly performance report', 'Choose Starter', 0, 1, 7) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('Social Media Management', 'Growth', 'social-media-management-growth', '₹9,999', 'Social Media Promotion · Per month', '16 posts per month
6 reels per month
2 platforms (Instagram and Facebook)
Instagram and Facebook Ads management
Audience targeting and campaign optimisation
Community management
Monthly promotional strategy
Performance analytics and reporting
Not included: advertising budget, paid separately to Meta', 'Choose Growth', 1, 1, 8) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('Social Media Management', 'Scale', 'social-media-management-scale', '₹14,999', 'Brand Growth · Per month', '20 posts per month
8 reels per month
3 platforms
Advanced Instagram and Facebook Ads management
Lead generation campaigns
Audience retargeting
Competitor analysis
Priority community management
Weekly performance monitoring
Monthly growth strategy
Not included: advertising budget, paid separately to Meta', 'Choose Scale', 0, 1, 9) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('Bundles', 'Launch', 'bundles-launch', '₹14,999', 'Digital Foundation · One-time payment', 'Professional website up to 7 pages
Responsive mobile-first design
Basic on-page SEO setup
Google Analytics and tracking integration
Basic brand identity integration
30 days of post-launch technical support
Best for startups and newly established businesses
Not included: domain and hosting', 'Get this bundle', 0, 1, 10) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('Bundles', 'Grow', 'bundles-grow', '₹17,999', 'Digital Growth Engine · Per month', 'Complete SEO and AEO management
12 monthly social media posts
6 professionally edited reels
Instagram and Facebook management
Meta Ads campaign management
Monthly content strategy
Link building and search visibility optimisation
Monthly analytics and performance reporting
Best for businesses looking to increase visibility, enquiries and customer acquisition
Not included: website development and advertising budget', 'Get this bundle', 1, 1, 11) ON CONFLICT("slug") DO NOTHING;
INSERT INTO "packages" ("group_name", "name", "slug", "price", "period", "points", "cta", "featured", "visible", "display_order") VALUES ('Bundles', 'Bloom 360', 'bundles-bloom-360', '₹24,999', 'Complete Digital Domination · Per month', 'Everything included in Grow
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
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image", "updated_at") VALUES ('How to get cited in AI Overviews', 'how-to-get-cited-in-ai-overviews', 'AEO', 'published', 'NovaBloom Team', 'How to get cited in Google AI Overviews: full guide', 'To get cited in AI Overviews, answer one question clearly, support it with facts and keep the page easy to crawl. Here is the full process, step by step.', 'To be cited in Google AI Overviews, a page needs three things. It must be indexed and allowed to show a snippet, it must answer a specific question clearly, and it must offer something worth quoting. There is no special tag that switches citations on. Most of the work is good SEO, written so that a single passage makes sense on its own.

## Key takeaways

- Google needs no special schema, file or markup for its AI features
- A page must be indexed and eligible for a normal snippet before it can be cited
- Put a direct answer of two or three sentences under each question heading
- First-hand detail gets you further than a summary of what others have already said
- Judge progress by enquiries and branded searches, not only by clicks

## Why citations matter now

An AI Overview answers the question on the results page, so fewer people scroll to the links. Pew Research Center studied the browsing of 900 adults in the United States in March 2025. People who saw an AI summary clicked a normal search result in 8% of visits. People who saw no summary clicked in 15% of visits.

That makes each visible source more valuable. If a summary answers your customer''s question, you want your business named in it, and you want the page behind it to do its job when somebody does click.

## How Google chooses sources

Google explains that its AI features can run several related searches at once to build one answer. It calls this query fan-out. Somebody asks "how much does a website cost for a clinic", and the system may also look up booking systems, hosting costs and timelines.

So you are not competing for one keyword. You are competing to be the clearest source for one part of a bigger question. A small business can win that part without ranking first for the main phrase.

![A person working on a laptop that shows a traffic chart](/assets/blog/ai-overviews-3.webp "Track AI visibility next to your normal search results, not instead of them.")

## Step 1: make sure Google can use the page

If a page cannot appear as a normal result, it cannot be cited. Check the basics first.

1. Open URL Inspection in Google Search Console and confirm that the page is indexed.
2. Check that the page has no noindex or nosnippet rule.
3. Look at the HTML that Google received and confirm your main text is there, not only inside an image, a video or a script.
4. Link to the page from your menu or from related articles.
5. Fix slow or unstable pages. Our guide to [Core Web Vitals](/blog/why-core-web-vitals-matter-for-rankings) explains the targets.

Search Console also has a setting that controls whether your site is used in Google''s generative search features. If you have never been cited, check that nobody has switched it off.

## Step 2: answer the question first

Put the answer directly under the heading that asks the question. Two or three sentences are usually enough. Then add the detail, the exceptions and the steps.

> Example: Under "How long does SEO take?", start with "Most small businesses see first movement within three to six months, depending on competition and the state of the site." Explain the reasons after that.

Compare these two openings for the same page:

| Opening | Why it works or fails |
| --- | --- |
| "SEO has changed a lot over the years, and many business owners wonder about it." | Gives no answer, so there is nothing to quote |
| "A five-page business website usually takes two to four weeks once the content is ready." | Gives a range and a condition in one sentence |
| "It depends." | True, but useless without saying what it depends on |

## Step 3: add something only you can say

Google''s own guidance asks for unique, non-commodity content. A general list of tips already exists on a thousand sites, and a model can write it without you. What it cannot write is your experience.

- Real prices or price ranges, with what changes them
- Photos of your own work, labelled clearly
- The mistake you see most often, and how you fix it
- Local detail, such as permits, seasons, materials or delivery areas
- A clear opinion, with the reason behind it

> Write for the question, structure for the machine.

## Step 4: cover the follow-up questions

People rarely stop at one question. After "what is it" comes "what does it cost", "how long does it take" and "can I do it myself". Put the closely related ones on the same page under their own headings. Give the big ones a page of their own and link the two.

Good sources for real questions are your sales calls, WhatsApp messages, the "People also ask" box and the Search Console queries report. Your customers'' own words are better than any keyword tool.

![A person writing notes on paper with a pen](/assets/blog/ai-overviews-2.webp "Collect real customer questions before you write the first heading.")

## Step 5: make the page easy to trust

- Name the author or the team, and link to a page that explains who you are
- Show when the page was last updated, and update it when facts change
- Link to the original source for every number you quote
- Keep your business name, address and phone number the same everywhere
- Remove claims you cannot prove

## What you can skip

A lot of advice about AI search is out of date or was never true. Google says plainly that the following are not needed for its search features.

| Popular advice | What Google says |
| --- | --- |
| Add special AI schema | There is no special markup for generative AI search |
| Create an llms.txt file | Google Search ignores it. It neither helps nor harms |
| Break the page into tiny chunks | Not required. Google can find the relevant part of a longer page |
| Publish hundreds of AI-written pages | Mass pages without added value can break the spam policy |

Structured data is still worth having for other reasons. See our [schema markup guide](/blog/schema-markup-starter-guide).

## How to measure it

1. Write down ten questions a customer would ask before buying from you.
2. Search each one and note whether a summary appears and who is cited.
3. Repeat the check once a month, in a private window, and record the date.
4. Open the generative AI performance report in Search Console to see how your pages appear in Google''s AI features.
5. Watch branded searches, direct visits and the "how did you hear about us" answers on your form.

Answers change from day to day and from person to person, so look for a trend over months. One screenshot proves very little.

## Your 30-day plan

- **Week 1:** choose five pages that already get impressions, and fix any indexing problems
- **Week 2:** rewrite the first paragraph under each main heading so that it answers the question
- **Week 3:** add one piece of first-hand detail and one trusted source to each page
- **Week 4:** link the pages to each other, request indexing and record your starting point

If you would like a second pair of eyes, our [free audit](/free-audit) checks your pages for both search and AI answers, and our [SEO and AEO service](/services/seo-aeo) covers the work itself.

## Sources

- [Google Search Central: optimising for generative AI features](https://developers.google.com/search/docs/appearance/ai-features)
- [Google Search Central: using generative AI content](https://developers.google.com/search/docs/fundamentals/using-gen-ai-content)
- [Pew Research Center: clicks when an AI summary appears, July 2025](https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/)
- Photos: Matthew Henry, Green Chameleon and Negative Space on StockSnap (CC0)', 'Q: Is there special schema for AI Overviews?
A: No. Google does not require any special markup for AI Overviews. Schema helps search engines understand your page, but the page still has to be indexed, useful and clear.

Q: Do I need to rank first to be cited?
A: No. Cited pages often rank well, but a page that answers a narrow question clearly can be quoted without being the first result.

Q: Does an llms.txt file help with AI Overviews?
A: Not for Google. Google Search ignores llms.txt files. You can still keep one for other services that choose to read it.

Q: Can I stop AI Overviews from using my page?
A: Yes. A nosnippet rule or a max-snippet limit restricts what Google can show, but it also limits your normal search snippet. Search Console also has a site-level control for generative AI features.', '/assets/blog/ai-overviews-1.webp', '2027-01-01T08:00:00.000Z') ON CONFLICT("slug") DO NOTHING;
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image", "updated_at") VALUES ('Why Core Web Vitals matter for rankings', 'why-core-web-vitals-matter-for-rankings', 'Web Dev', 'published', 'NovaBloom Team', 'Core Web Vitals: what they are and how to fix them', 'Core Web Vitals measure how fast a page loads, responds and stays stable. See the targets, how much they affect rankings and how to fix each one.', 'Core Web Vitals are three measurements of how a page feels to a real visitor: how quickly the main content appears, how quickly the page reacts to a tap, and whether the layout stays still. Google''s ranking systems take page experience into account, but the bigger reason to care is simpler. People leave slow pages before they read a word.

## Key takeaways

- Aim for LCP within 2.5 seconds, INP within 200 milliseconds and CLS of 0.1 or less
- Google looks at real visits, at the 75th percentile, for mobile and desktop separately
- Good scores support rankings but do not replace useful content
- Large images, heavy scripts and elements without a fixed size cause most problems
- Fix one template at a time, starting with the page that earns you the most enquiries

## The three measurements and their targets

| Metric | What it measures | Good | Poor |
| --- | --- | --- | --- |
| LCP (Largest Contentful Paint) | When the main content appears | 2.5 s or less | More than 4 s |
| INP (Interaction to Next Paint) | How fast the page reacts to taps and typing | 200 ms or less | More than 500 ms |
| CLS (Cumulative Layout Shift) | How much the layout jumps | 0.1 or less | More than 0.25 |

Anything between the two columns needs improvement. To pass, at least 75% of visits have to reach "good" on all three. That rule matters, because it means your score depends on people with older phones and weak connections, not on the fast laptop in your office.

INP replaced an older metric called FID in March 2024. If a report or an agency still talks about FID, the advice is out of date.

## Do they really affect rankings?

Yes, but in proportion. Google recommends good Core Web Vitals for success in Search and says they fit what its core ranking systems try to reward. It also says that good scores do not guarantee a top position. A fast page with a weak answer loses to a slightly slower page with a strong one.

Think of speed as a tie-breaker in search and a deal-breaker for visitors.

## The business case is stronger than the SEO case

A study by 55 and Deloitte, commissioned by Google, followed 37 brands in Europe and the United States for four weeks. When mobile speed improved by 0.1 seconds across the measured metrics, conversions rose by 8.4% for retail sites and 10.1% for travel sites.

Your numbers will differ. The direction is what matters: people buy, book and enquire more when a page does not make them wait.

![A person holding a smartphone while waiting for a page to load](/assets/blog/core-web-vitals-2.webp "Many customers will first meet your site on a phone. Test there first.")

## How to check your own site

1. Open PageSpeed Insights and enter your most important page.
2. Read the top section first. It shows real visitor data from the past 28 days, if you have enough traffic.
3. Use the lower section for diagnosis. It is a simulated test, so it will not match the top exactly.
4. Open the Core Web Vitals report in Search Console to see groups of pages with the same problem.
5. Test on your own phone, on mobile data, outside the office.

> Tip: New and low-traffic sites often show "no data" in Search Console. That is not a fault. Use the simulated results until enough real visits are recorded.

## How to fix LCP

LCP is usually a large photo or the main heading at the top of the page. Google splits the delay into four parts: the server''s first response, the wait before the image starts to load, the download itself and the wait before it appears.

- Compress the main image, use WebP or AVIF, and serve a smaller file to phones
- Load the main image straight away. Lazy loading is for images further down the page
- Use good hosting and a CDN, so the first response arrives quickly
- Remove chains of redirects. Each one costs time before anything loads
- Cut scripts and styles that block the page from drawing

Avoid sliders at the top of the page. They load several large images to show one, and few visitors wait for the second slide.

## How to fix INP

Poor INP almost always means too much JavaScript. The browser is busy, so your tap has to wait in a queue.

- List every chat widget, tracker, pop-up and map on the page, and remove what nobody uses
- Load the rest after the page is ready, or only when somebody needs it
- Break long tasks into smaller ones so that the browser can react in between
- Show a response at once, such as a pressed state, even if the result takes longer

## How to fix CLS

Layout shift is the moment you go to tap a button and an advert pushes it down. It is often the easiest of the three to fix.

- Give every image, video and embed a width and height
- Reserve space for banners, adverts and cookie notices before they load
- Load fonts so that the fallback has a similar size
- Never insert content above something the visitor is already reading

![A laptop, notebook and phone on a desk used for testing a website](/assets/blog/core-web-vitals-3.webp "Fix one page template at a time and measure before and after.")

## A sensible order of work

| Step | What to do | Typical effort |
| --- | --- | --- |
| 1 | Resize and compress images | Low |
| 2 | Remove unused plugins and trackers | Low |
| 3 | Set sizes on images and embeds | Low to medium |
| 4 | Improve hosting, caching and CDN | Medium |
| 5 | Reduce JavaScript in the theme or app | High |

Work on one template at a time: the home page, then the service page, then the article page. A fix in a template repairs every page that uses it.

## Mistakes to avoid

- Chasing a perfect 100 while the page has no clear offer
- Testing only on office Wi-Fi
- Installing a third speed plugin to fix the first two
- Judging the result after two days. Field data covers 28 days, so give it a month

If your platform itself is the limit, our guide to [choosing a CMS](/blog/choosing-a-cms-for-a-small-business-site) will help you weigh a rebuild. Speed targets are also part of every site we build. See [web development](/services/web-development), or start with a [free audit](/free-audit).

## Sources

- [Google Search Central: Core Web Vitals and search results](https://developers.google.com/search/docs/appearance/core-web-vitals)
- [web.dev: Web Vitals and their thresholds](https://web.dev/articles/vitals)
- [web.dev: optimise Largest Contentful Paint](https://web.dev/articles/optimize-lcp)
- [web.dev: Milliseconds make millions](https://web.dev/case-studies/milliseconds-make-millions)
- Photos: Christina Morillo, Adrianna Calvo and Negative Space on StockSnap (CC0)', 'Q: What is a good LCP score?
A: Google considers 2.5 seconds or less good, 2.5 to 4 seconds in need of improvement, and more than 4 seconds poor.

Q: Where can I check my Core Web Vitals?
A: Use PageSpeed Insights for a single page and the Core Web Vitals report in Google Search Console for the whole site.

Q: Why does Search Console show no Core Web Vitals data?
A: New or low-traffic sites often do not have enough real visits yet. Use the lab results in PageSpeed Insights until the data appears.

Q: How long until my scores improve after a fix?
A: The simulated score changes straight away. Real visitor data covers the past 28 days, so expect about a month before the report fully reflects the fix.', '/assets/blog/core-web-vitals-1.webp', '2027-01-01T08:00:00.000Z') ON CONFLICT("slug") DO NOTHING;
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image", "updated_at") VALUES ('Local SEO checklist for service businesses', 'local-seo-checklist-for-service-businesses', 'SEO', 'published', 'NovaBloom Team', 'Local SEO checklist for service businesses', 'A practical local SEO checklist for service businesses: Google Business Profile, reviews, local pages, consistent details and what to track each month.', 'Local SEO helps nearby customers find you on Google Maps and in local search results. For a service business, three things do most of the work: a complete Google Business Profile, a steady flow of honest reviews, and a website that says clearly what you do and where. This checklist covers all three in the order we would do them.

## Key takeaways

- Google ranks local results mainly on relevance, distance and prominence
- Nobody can pay Google for a better local position, so be careful with anyone who offers it
- If customers do not visit your address, hide it and set a service area instead
- Ask every customer for a review, and never offer anything in return
- Track calls, direction requests and form enquiries, not only rankings

## How local ranking works

Google names three factors. You can influence two of them.

| Factor | What it means | What you can do |
| --- | --- | --- |
| Relevance | How well your profile matches the search | Choose exact categories, list every service, write a clear description |
| Distance | How far you are from the searcher | Very little. Set an honest address or service area |
| Prominence | How well known you are | Earn reviews, links, local mentions and press |

This is why you can appear first for somebody two streets away and be missing for somebody across the city. It is normal, and it is why one screenshot of your ranking tells you little.

## Part 1: complete your Google Business Profile

1. Claim the profile and finish verification.
2. Use your real business name. Adding keywords to the name breaks Google''s rules and can lead to suspension.
3. Choose the most specific main category, then add others that genuinely apply.
4. List every service with a short description in plain words.
5. Add opening hours, including festivals and holidays.
6. Upload real photos of your team, your work, your vehicles and your shopfront.
7. Add your website, phone number and booking link.

### Shop, service area or both?

| Type | Example | Address on the profile |
| --- | --- | --- |
| Storefront | Salon, clinic, repair shop | Show it |
| Service area | Plumber, cleaner, electrician who travels | Remove it and set the areas you cover |
| Hybrid | Restaurant that also delivers | Show it and add a service area |

You can add up to 20 service areas. Choose the places you really serve. A longer list does not make you rank in each of them.

![A small local repair shop with its sign and opening details on the front](/assets/blog/local-seo-2.webp "Your profile should match what a customer sees when they arrive.")

## Part 2: build a steady flow of reviews

More reviews and positive ratings can help local ranking, and they help people choose. The best system is the simplest: ask every customer, at the moment the job is done, with a direct link.

- Create your review link in the profile and turn it into a QR code
- Send it by WhatsApp or SMS on the same day
- Ask an open question, such as "What did we help you with?"
- Reply to every review, good or bad, within a few days
- Keep replies short, calm and free of private details

> Warning: Google does not allow reviews in exchange for payment, discounts, or free goods and services. It also does not allow reviews from your own staff. They can be removed, and your profile can be restricted.

### How to answer a bad review

Thank the person, say sorry for the experience, give one line of context if it helps, and move the conversation to a phone call or email. You are writing for the next hundred people who read it, not for the reviewer.

## Part 3: make your website support the map

Google uses your website to understand your business, so the two should agree.

- One page for each main service, with its own title, price guide and questions
- Your name, address and phone number in the footer, written exactly as on the profile
- A contact page with a map, hours and parking or landmark details
- LocalBusiness markup that matches the visible text. See our [schema guide](/blog/schema-markup-starter-guide)
- Pages that load quickly on a phone

### Location pages that are worth having

Make a page for another town only if you can say something true and specific about your work there. Name the areas, show a job you did, explain travel charges and response times. If the only change is the name of the town, do not publish it.

> A local page should be useful to a person who lives there, or it should not exist.

![A person using a smartphone to look for a service nearby](/assets/blog/local-seo-3.webp "Local searches are often urgent. Make the phone number the easiest thing to find.")

## Part 4: keep your details consistent

List your business on the directories your customers use. In India that often means Google, Bing Places, Apple Maps, Justdial, IndiaMART for trade, and the directory of your trade body or local chamber. Use one spelling of your name and one format for your address and phone number everywhere, and correct old listings when you move.

## Part 5: earn local mentions

- Ask suppliers and partners to list you on their site
- Support a local event, school or sports club and ask for a link
- Offer a useful comment to the local newspaper when your subject is in the news
- Publish one genuinely helpful local guide each quarter

## Your monthly routine

| When | Task | Time |
| --- | --- | --- |
| Weekly | Reply to reviews and questions, add one photo | 15 minutes |
| Monthly | Check hours, services and insights | 30 minutes |
| Monthly | Record calls, direction requests and enquiries | 15 minutes |
| Quarterly | Update service pages and prices | 2 hours |

## What to measure

Count the actions that lead to money: calls, direction requests, messages, form enquiries and bookings. Ask new customers how they found you and write the answer down. If calls are growing while one keyword drops, you are doing well.

Want help with the setup? Our [SEO and AEO service](/services/seo-aeo) includes Google Business Profile work, and the [free audit](/free-audit) will show you what to fix first.

## Sources

- [Google Business Profile Help: improve your local ranking](https://support.google.com/business/answer/7091?hl=en)
- [Google Business Profile Help: service areas](https://support.google.com/business/answer/9157481?hl=en)
- [Google Maps: fake engagement and review policy](https://support.google.com/contributionpolicy/answer/7400114?hl=en)
- Photos: Startup Stock Photos and Freestocks.org on StockSnap (CC0), Andy Li on Wikimedia Commons (CC0)', 'Q: How long does local SEO take?
A: Most businesses see movement over a few months, depending on competition and how complete the profile and site are.

Q: Is Google Business Profile free?
A: Yes. Creating, verifying and managing a Google Business Profile costs nothing.

Q: Do I need a website for local SEO?
A: You can appear on the map with only a Google Business Profile, but a website with clear service pages gives Google and customers much more to go on.

Q: Can I give a discount in return for a review?
A: No. Google does not allow reviews in exchange for payment, discounts or free goods and services. Ask politely and make it easy instead.', '/assets/blog/local-seo-1.webp', '2027-01-01T08:00:00.000Z') ON CONFLICT("slug") DO NOTHING;
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image", "updated_at") VALUES ('Schema markup: a practical starter guide', 'schema-markup-starter-guide', 'SEO', 'published', 'NovaBloom Team', 'Schema markup: a practical starter guide', 'Schema markup tells search engines what a page is about. Learn which types to add first, what Google no longer supports, and how to test your code.', 'Schema markup is a small block of code that describes your page in a format machines can read without guessing. It tells a search engine "this is a business, this is its phone number, this is the article''s author". It does not raise rankings by itself. It can make your page eligible for richer search results, and it removes doubt about who you are.

## Key takeaways

- Start with Organization or LocalBusiness, Breadcrumb and Article markup
- Use JSON-LD, the format Google recommends
- Mark up only what visitors can see on the page
- Google stopped showing FAQ rich results in May 2026, so do not add FAQ markup for that reason
- Test every template, then watch the reports in Search Console

## What schema looks like

Most sites use JSON-LD. It sits in the page''s code and does not change the design. In plain words, a LocalBusiness block says:

| Property | What you write | Where it must also appear |
| --- | --- | --- |
| name | Your business name | Header, footer and contact page |
| address | Street, city, state, postal code | Contact page |
| telephone | Main number with country code | Header or contact page |
| openingHours | Days and times | Contact page |
| url | Your home page address | Everywhere |
| sameAs | Links to your real social profiles | Footer |

Each item has a label and a value. That is all schema is: labels for facts you already publish.

![Lines of code on a laptop screen](/assets/blog/schema-markup-2.webp "JSON-LD is added to the page''s code. Visitors never see it.")

## Which types to add first

Add markup in the order that helps your business, not in the order a plugin offers it.

| Type | Use it on | Why |
| --- | --- | --- |
| Organization or LocalBusiness | Home and contact pages | Confirms your name, logo, contact details and profiles |
| BreadcrumbList | Every page below the home page | Can show a tidy path instead of a long address |
| Article or BlogPosting | Blog posts | Confirms headline, author, image and dates |
| Product with offers | Shop pages | Can show price and availability |
| Event | Event pages | Can show dates and venue |
| JobPosting | Single vacancy pages | Makes the job eligible for Google''s job listings |
| VideoObject | Pages built around a video | Helps the video appear in results |

A typical service business needs the first three and nothing more.

## What changed, and what to ignore

Search features come and go, and old tutorials stay online for years.

- **FAQ rich results are gone.** Google stopped showing them in May 2026 and has removed the documentation. Questions and answers on the page are still useful to readers, and harmless FAQ markup does not need to be ripped out in a hurry.
- **How-to rich results are gone too.** Google retired them in 2023.
- **You cannot give yourself stars.** If your own site publishes reviews about your own business, those pages are not eligible for star ratings in Google. That includes reviews shown through an embedded widget.
- **There is no special AI schema.** Google says structured data is not required for its generative AI features.

> Tip: Before you spend money on a markup type, look it up in Google''s search gallery. If it is not listed there, it will not earn a rich result in Google.

## Add it in five steps

1. List your page templates: home, service, article, contact, product.
2. Choose one or two types for each template from the table above.
3. Generate the code through your CMS settings, an SEO plugin or your developer.
4. Compare every value with the visible page. Name, price, date and author must match exactly.
5. Test the page, publish it, then request indexing in Search Console.

### Who should do it?

Many platforms create Organization, Article and Breadcrumb markup from your settings, so check what already exists before adding more. Two plugins that both print Organization markup will often contradict each other.

## Follow the rule that matters most

Google''s policy is simple: do not mark up content that visitors cannot see, and do not mark up anything misleading. A breach can lead to a manual action. Your page then loses its chance of rich results, although Google says normal web ranking is not affected.

> Schema should repeat what the page already says, never add to it.

Common problems we look for:

- A rating in the code with no reviews on the page
- A price that changed on the page but not in the markup
- An author who does not exist
- The same business described twice with different phone numbers
- Dates that update every day although the text has not changed

![A developer''s desk with a laptop showing code in an editor](/assets/blog/schema-markup-3.webp "Fix the template once and every page that uses it is corrected.")

## Test, then monitor

| Tool | What it tells you |
| --- | --- |
| Rich Results Test | Whether a page qualifies for Google''s rich results |
| Schema Markup Validator | Whether the code is valid schema.org, including types Google does not use |
| Search Console enhancement reports | Errors across the whole site over time |
| URL Inspection | What Google saw on its last visit |

Errors must be fixed. Warnings are optional improvements, so add the missing value if you have it and leave it out if you would have to invent it.

## Connect the pieces

Once the basics work, link them. Give your organisation one fixed identifier and refer to it from every article as the publisher. Point sameAs at your real profiles. Search engines then see one business with several pages, not several pages that happen to share a logo.

This is the same idea that helps with AI answers: one clear identity and consistent facts. Our article on [answer engines and search engines](/blog/answer-engines-vs-search-engines) goes further.

## Checklist before you publish

- Every value appears in the visible text
- Only one Organization block exists on the page
- Dates, prices and phone numbers are current
- The image address opens in a browser
- The Rich Results Test shows no errors

Schema is part of every website we build. See [web development](/services/web-development), or ask for a [free audit](/free-audit) to see what your pages contain today.

## Sources

- [Google Search Central: structured data search gallery](https://developers.google.com/search/docs/appearance/structured-data/search-gallery)
- [Google Search Central: general structured data guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)
- [Google Search Central: documentation updates, including FAQ removal](https://developers.google.com/search/updates)
- [Google Search Central: review snippets and self-serving reviews](https://developers.google.com/search/docs/appearance/structured-data/review-snippet)
- Photos: Negative Space and Émile Perron on StockSnap (CC0)', 'Q: Does schema improve rankings directly?
A: Not directly. It can make a page eligible for rich results and makes your content easier for search engines to understand.

Q: Should I still use FAQ schema?
A: Not to win extra space in Google. FAQ rich results ended in May 2026. Keep useful questions and answers on the page for your readers, and leave existing valid markup in place if removing it would be extra work.

Q: Can I add schema without a developer?
A: Often, yes. Many website platforms and SEO plugins create Organization, Article and Breadcrumb markup from your settings. Check the result with the Rich Results Test.

Q: Can wrong schema hurt my site?
A: Yes. Markup that does not match the visible page can lose rich results and may lead to a manual action from Google.', '/assets/blog/schema-markup-1.webp', '2027-01-01T08:00:00.000Z') ON CONFLICT("slug") DO NOTHING;
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image", "updated_at") VALUES ('A website launch checklist that prevents rework', 'website-launch-checklist', 'Web Dev', 'published', 'NovaBloom Team', 'Website launch checklist: before, during and after', 'Use this website launch checklist to plan content early, test forms and redirects before you go live, and watch the right reports in the first month.', 'A smooth website launch is decided weeks before launch day. Most rework comes from three causes: content that arrives late, redirects nobody planned, and forms nobody tested. This checklist puts the jobs in order, from the first plan to the end of the first month.

## Key takeaways

- Write the content before the design is final, not after
- List every old address and decide where it will lead
- Test each form by sending a real message and finding it in the inbox
- Remove the noindex setting on launch day. It is the most expensive box to forget
- Watch Search Console weekly for the first month

## The timeline at a glance

| Stage | Focus | You are ready when |
| --- | --- | --- |
| 4 to 6 weeks before | Goals, pages, content | Every page has a purpose and a draft |
| 2 to 3 weeks before | Design, build, redirects | The full site works on a test address |
| Final week | Testing and sign-off | The checklist below has no open items |
| Launch day | Switch and verify | Home page, forms and tracking work live |
| First 30 days | Watch and fix | Pages are indexed and errors are clear |

## Stage 1: plan the pages and the words

Give each page one job. If you cannot finish the sentence "this page exists so that a visitor can...", you may not need the page.

- Write a one-line goal for each page
- Choose the main question each page answers
- Collect photos, prices, team details and permissions
- Decide on page addresses now. Short, lower-case words with hyphens work best
- Name one person who approves the content

> Tip: Ask for the text first. Design made around "lorem ipsum" nearly always has to be changed when the real words arrive.

![A hand writing on a sticky note beside page sketches and a phone](/assets/blog/website-launch-2.webp "A paper sketch is the cheapest place to change your mind.")

## Stage 2: plan the redirects

If you are replacing an old site, this is the step that protects your search traffic. Google recommends permanent server-side redirects, such as 301, and advises keeping them for at least a year.

1. Export every address from the old site, Search Console and your analytics.
2. Match each old page to the closest new one. Do not send everything to the home page.
3. Point each old address straight at the final page, without chains.
4. Keep pages that earn traffic or links, even if the design changes.
5. Test the list on the staging site before launch.

| Old address | New address | Type |
| --- | --- | --- |
| /services.html | /services | 301 |
| /our-team | /about | 301 |
| /offer-2019 | No replacement | 404 or 410 |

## Stage 3: test before anyone sees it

### Content

- No placeholder text, sample photos or "TODO" notes
- Phone numbers, email addresses and map links open correctly
- Prices, taxes and delivery areas are current
- Privacy policy and terms describe what the site really does

### Forms and tracking

- Send a test through every form, from a phone and a computer
- Confirm the message reaches the right inbox, not the spam folder
- Check the thank-you page and the automatic reply
- Confirm analytics records a visit and an enquiry
- Ask for cookie consent where the law requires it

### Search basics

- Every page has its own title and description
- One clear main heading on each page
- Images have useful descriptions
- The sitemap lists only real, finished pages
- Structured data passes the Rich Results Test

### Speed, devices and access

- Test on a mid-range Android phone with mobile data
- Meet the [Core Web Vitals](/blog/why-core-web-vitals-matter-for-rankings) targets on main templates
- Use the whole site with only a keyboard
- Check text contrast, labels and focus outlines

![A person typing on a laptop during final checks](/assets/blog/website-launch-3.webp "Ask somebody who has never seen the site to complete one task while you watch.")

## Stage 4: launch day

Launch early in the week and early in the day, so that the people who can fix problems are awake and available.

1. Take a full backup of the old site and its database.
2. Switch the domain and check that the secure padlock works with and without "www".
3. Remove noindex rules and any password on the site.
4. Open the robots.txt file and confirm it does not block the site.
5. Test the five most important redirects.
6. Send one real enquiry and answer it.
7. Submit the new sitemap in Search Console.
8. Tell your team, and give them one place to report problems.

> A launch is finished when the first enquiry arrives, not when the home page loads.

## Stage 5: the first 30 days

Rankings often move for a while after a big change. Google says to expect temporary fluctuation and that it can take a few weeks or more for new addresses to replace old ones. Do not rebuild in a panic.

| When | Check |
| --- | --- |
| Days 1 to 3 | Form delivery, 404 errors, uptime |
| Week 1 | Indexed pages, sitemap status, analytics totals |
| Week 2 | Search queries, redirect errors, slow pages |
| Week 4 | Enquiries against the old site, Core Web Vitals, customer feedback |

A large, lasting drop usually has a plain cause: missing redirects, deleted content, or a noindex rule that stayed on.

## Who owns what after launch

Write these down before the project ends. It saves a difficult phone call later.

- The domain name and hosting account, in your company''s name
- Logins for the CMS, analytics and Search Console
- The backup schedule, and who restores it
- Who updates software, and how often
- The price of small changes

Planning a new site? Read [how to choose a CMS](/blog/choosing-a-cms-for-a-small-business-site) next, look at our [web development service](/services/web-development), or [talk to us](/contact) about your launch date.

## Sources

- [Google Search Central: moving a site with URL changes](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes)
- [Google Search Central: redirects and Google Search](https://developers.google.com/search/docs/crawling-indexing/301-redirects)
- Photos: Startup Stock Photos, Wilfred Iven and Burst on StockSnap (CC0)', 'Q: How early should SEO start on a new site?
A: Before design. URL structure and page goals are SEO decisions, and they are expensive to change later.

Q: How long does Google take to index a new site?
A: It can take anything from a few days to a few weeks. A sitemap and links from sites that already rank help Google find the pages sooner.

Q: Will I lose rankings when I redesign my website?
A: Small changes for a few weeks are normal. Large drops usually come from missing redirects, removed content or pages left on noindex.

Q: How long should I keep redirects?
A: At least a year, and longer if you can. For visitors with old bookmarks and links, it is best to keep them for good.', '/assets/blog/website-launch-1.webp', '2027-01-01T08:00:00.000Z') ON CONFLICT("slug") DO NOTHING;
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image", "updated_at") VALUES ('What a month of social media management looks like', 'month-of-social-media-management', 'Social', 'published', 'NovaBloom Team', 'What is included in social media management?', 'What do you actually get from social media management? A week-by-week look at a real month: planning, creating, publishing, replying and reporting.', 'Good social media management is a repeatable monthly cycle: plan, create, publish, reply, learn. You approve the plan and the posts, and your manager does the rest. This article walks through a typical month, so you know what you are paying for and what you should see at the end of it.

## Key takeaways

- The month starts with a goal and a calendar, not with a design
- You should approve content in one batch, once or twice a month
- Replies and messages are half the work, and the half that brings enquiries
- Reports should lead to decisions, such as what to stop and what to repeat
- Ad spend is separate from the management fee

## The month at a glance

| Week | Main work | What you do |
| --- | --- | --- |
| Week 1 | Review, goals, content calendar | Share news, offers and dates |
| Week 2 | Writing, design, filming and editing | Approve the batch |
| Week 3 | Publishing, replies, community | Answer technical questions |
| Week 4 | More publishing, testing, report | Join a 30-minute review |

Publishing and replies run through the whole month. The table shows where most of the effort goes.

## Week 1: decide what the month is for

Every month needs one main goal. "More followers" is rarely the right one. Better goals are "20 enquiries about the new course" or "fill weekday appointments".

From the goal comes the calendar. We sort ideas into a few content pillars, so that the page does not become a wall of offers.

| Pillar | Purpose | Example |
| --- | --- | --- |
| Teach | Earn trust | Three signs your AC needs a service |
| Show | Prove the work | Before and after of a finished job |
| People | Build familiarity | A day with the technician |
| Ask | Start conversations | Which colour would you choose? |
| Offer | Win the sale | Festival booking slots are open |

> Tip: A simple mix to begin with is four helpful or human posts for every one that sells.

![A person arranging printed photos on a white wall to plan content](/assets/blog/social-media-2.webp "Seeing the whole month together shows gaps and repetition early.")

## Week 2: create in batches

Making posts one at a time is slow and leads to last-minute work. In a batch, the writer, designer and editor finish most of the month in a few days.

- Captions with a clear first line and one action
- Static posts and carousels in your brand colours and fonts
- Short videos filmed in one session, with subtitles
- Alt text for images, so that everybody can follow
- A check of every price, date, name and phone number

You then see the full batch in one place, with the planned date for each post. Two rounds of changes are normal. Ten rounds mean the plan in week 1 was not clear.

### What makes a short video work

Show the point in the first two seconds, keep one idea per video, and add subtitles because many people watch without sound. A steady phone, daylight and a quiet room beat expensive equipment used badly.

![Two hands holding a phone to film a video](/assets/blog/social-media-3.webp "One filming session can supply short videos for the whole month.")

## Week 3: publish, reply and listen

Scheduling tools publish the posts. People do the rest.

- Reply to comments and messages within one working day
- Pass sales questions to the right person, with the details
- Hide spam and report fake accounts
- Note the questions that come up again, because they are next month''s ideas
- Comment as your business on local and partner pages

> People forgive a late post. They remember an unanswered message.

## Week 4: report and decide

A useful report fits on two pages and ends with decisions. If it only lists numbers, ask what will change because of them.

| Measure | What it tells you | Weak signal to avoid |
| --- | --- | --- |
| Enquiries and messages | Whether social brings business | Total likes |
| Shares and saves | Whether content is worth passing on | Follower count alone |
| Watch time | Whether videos hold attention | View count alone |
| Link clicks | Whether posts lead to your site | Impressions alone |
| Reply time | How well you look after people | Number of posts |

## How the platforms decide what to show

There is no single algorithm. Instagram explains that Feed, Stories, Explore and Reels each rank content in their own way. Common signals include what a person has liked, shared, saved or commented on, how popular a post is, and their history with the account.

The practical lesson is simple. Make things people want to finish, keep or send to a friend, and talk to the people who respond. No posting hour or list of hashtags makes up for content nobody needs.

## How many platforms, and how often?

Start with one or two platforms that your customers already use, and do them properly.

| Business | Good first choice | Why |
| --- | --- | --- |
| Shop, salon, cafe, home services | Instagram and Facebook | Visual work, local audience, easy messages |
| Consultant, software, B2B supplier | LinkedIn | Buyers and partners are there for work |
| Courses, demonstrations, reviews | YouTube and Instagram | Longer explanations and short clips |

Three good posts a week, every week, will do more than ten in one week and none in the next.

## What you should own

- The accounts and pages, in your business''s name
- The ad account and its payment method
- Finished designs, videos and captions
- Access for your manager through roles, never through a shared password

If a supplier refuses any of these, choose another one.

## Questions to ask before you sign

1. Who writes, who designs and who replies?
2. How many posts and videos are included, and on which platforms?
3. How do approvals work, and how many changes are included?
4. What happens to messages at weekends?
5. Is ad management included, and is the ad budget separate?
6. What notice do you need if we want to stop?

You can compare what each plan includes on our [social media management page](/services/social-media) and see current prices on the [pricing page](/pricing). When the visits start to arrive, make sure the website is ready for them: [five conversion fixes](/blog/traffic-to-leads-conversion-fixes).

## Sources

- [Instagram: how ranking works](https://about.instagram.com/blog/announcements/instagram-ranking-explained)
- Photos: Erik Lucatero, Bench Accounting and veeterzy on StockSnap (CC0)', 'Q: How many platforms should we start with?
A: One or two. Choose the ones your customers already use and do them well before adding more.

Q: How often should a small business post?
A: Often enough to stay consistent. Three good posts a week, every week, are better than ten in one week and none in the next.

Q: Is ad spend included in the price?
A: No. Our plans cover management and content. Ad spend is billed separately, at cost.

Q: How soon will I see results?
A: Engagement can change within weeks. Steady enquiries usually need a few months of consistent posting, quick replies and a clear offer.', '/assets/blog/social-media-1.webp', '2027-01-01T08:00:00.000Z') ON CONFLICT("slug") DO NOTHING;
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image", "updated_at") VALUES ('From traffic to leads: five conversion fixes', 'traffic-to-leads-conversion-fixes', 'Case Insights', 'published', 'NovaBloom Team', 'From traffic to leads: five conversion fixes', 'Your website gets visits but no enquiries? Try these five conversion fixes: a clearer offer, one main action, a shorter form, honest proof and more speed.', 'If people visit your website but do not get in touch, more traffic will not solve the problem. Something on the page is stopping them. In most cases it is one of five things: an unclear offer, too many choices, a long form, missing proof or a slow page. Fix them in that order, one at a time, and measure each change.

## Key takeaways

- Work out your current conversion rate before you change anything
- A visitor should understand what you do, for whom and what to do next within five seconds
- One main action per page beats five equal buttons
- Ask only for the details you need to reply
- Use real proof. Invented numbers and reviews cost more trust than they earn

## First, find out where you stand

Conversion rate is enquiries divided by visits, shown as a percentage. If 400 people visit a service page in a month and 6 get in touch, the rate is 1.5%.

| Number | Where to find it | Example |
| --- | --- | --- |
| Visits to the page | Analytics | 400 |
| Enquiries from the page | Form, calls and WhatsApp | 6 |
| Conversion rate | Enquiries ÷ visits x 100 | 1.5% |
| Enquiries at 3% | Visits x 0.03 | 12 |

Look at that last line. Doubling the rate brings the same result as doubling the traffic, usually for less money.

Count phone calls and WhatsApp messages too. Many service businesses get more of those than forms, and then believe the site is not working.

> Tip: Start with the page that people see just before they buy, usually a service or pricing page. A small gain there is worth more than a large gain on a blog post.

## Fix 1: make the offer clear

Show the top of your page to somebody who does not know your business. Count to five, hide it and ask three questions: what does this company do, who is it for, and what should you do next? If they hesitate, rewrite the heading.

| Vague | Clear |
| --- | --- |
| Welcome to our website | Same-week AC repair in Jalandhar |
| Solutions for modern business | Accounting and GST returns for small shops |
| Quality you can trust | Wedding photography with photos in 10 days |

These are examples, so use your own facts. A good heading names the service, the customer or place, and a benefit you can keep.

![A person using a phone next to an open laptop](/assets/blog/conversion-fixes-2.webp "Visitors compare you with others in seconds. Clear words win.")

## Fix 2: choose one main action

Each page should have one action that stands out, such as "Book a visit" or "Get a quote". A quieter second option, such as a phone number, is fine. Five equal buttons are not.

- Use words that say what happens: "Get my quote" instead of "Submit"
- Repeat the same action after each main section
- Keep the button in view on phones
- Remove links that lead away from a decision page
- Say what happens next: "We reply within one business day"

## Fix 3: shorten the form

Every field is a small cost. Ask only what you need for the first reply, and collect the rest in the conversation.

| Field | Keep it? |
| --- | --- |
| Name | Yes |
| Phone or email | Yes, and let people choose one |
| What do you need? | Yes, one open box |
| Service list | Only if it sends the enquiry to different people |
| Budget | Optional, with ranges |
| Full address, company size, date of birth | No, ask later if it matters |

Also check the small things:

- The right keyboard opens for phone and email fields on a phone
- Errors appear next to the field, in plain words
- What the person typed stays there after an error
- A thank-you page confirms the message and says when you will reply

## Fix 4: show honest proof

People look for a reason to believe you. Give them evidence they can check.

- Reviews with a name, and a link to the original
- Photos of your own work, not only stock images
- Case studies that say what the problem was and what you did
- Licences, memberships and guarantees, with details
- A real address, real people and a working phone number

Put proof next to the doubt it answers. A review about punctuality belongs beside the booking button, not on a separate page that nobody opens.

> Small honest proof beats big vague claims.

![A person reviewing charts on a tablet](/assets/blog/conversion-fixes-3.webp "Change one thing at a time, then compare the same number of days.")

## Fix 5: remove the wait

Speed is part of the offer. In a study of 37 brands by 55 and Deloitte, commissioned by Google, a 0.1 second improvement in mobile speed was linked to 8.4% more conversions on retail sites. Start with image sizes and unused scripts. Our [Core Web Vitals guide](/blog/why-core-web-vitals-matter-for-rankings) gives the full list.

## How to test a change properly

Most small sites do not have enough traffic for an A/B test. You can still learn a lot with a careful before-and-after comparison.

1. Write down the problem, the change and the result you expect.
2. Record four weeks of numbers before the change.
3. Change one thing only.
4. Wait another four weeks. Avoid festivals, sales and big campaigns if you can.
5. Keep the change, undo it or try again, and write down what you learned.

### Watch a few real visitors

Ask five people to complete one task on your site while you watch. Say nothing and take notes. You will see where they stop, scroll back or give up. It costs almost nothing, and it often teaches more than a month of reports.

## A two-week action plan

| Days | Job |
| --- | --- |
| 1 to 2 | Measure the current rate on your top three pages |
| 3 to 4 | Rewrite headings and the first paragraph |
| 5 to 6 | Choose one main action per page |
| 7 to 8 | Shorten the form and test it on a phone |
| 9 to 10 | Add proof next to each action |
| 11 to 14 | Compress images, remove scripts, publish and note the date |

If nothing moves after these fixes, look at the traffic itself. Visitors who want something you do not sell will never convert, and the answer lies in your keywords, adverts or audience.

Want a second opinion? Ask for a [free audit](/free-audit), or see how we build pages around one clear action in [web development](/services/web-development).

## Sources

- [web.dev: Milliseconds make millions, the study by 55 and Deloitte](https://web.dev/case-studies/milliseconds-make-millions)
- Photos: Marc Chouinard, Wilfred Iven and Olu Eletu on StockSnap (CC0)', 'Q: What is a good conversion rate?
A: It varies by industry, price and traffic source. Focus on improving your own baseline month over month.

Q: How do I know which page to fix first?
A: Start with the page that gets the most visits from people who are ready to buy, usually a service or pricing page.

Q: Should I redesign my website to get more leads?
A: Not as a first step. Fix the message, the main action, the form and the speed first. Redesign if the structure itself is the problem.

Q: Do I need special software to test changes?
A: No. Analytics, a spreadsheet and a few honest testers are enough for most small sites. Testing tools help once you have a lot of traffic.', '/assets/blog/conversion-fixes-1.webp', '2027-01-01T08:00:00.000Z') ON CONFLICT("slug") DO NOTHING;
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image", "updated_at") VALUES ('Answer engines vs search engines: what changes', 'answer-engines-vs-search-engines', 'AEO', 'published', 'NovaBloom Team', 'SEO vs AEO: answer engines and search engines', 'Search engines rank pages. Answer engines write one answer and cite a few sources. Here is how SEO and AEO differ, where they overlap and what to do first.', 'A search engine gives you a list of pages and lets you choose. An answer engine reads several pages, writes one answer and names a few sources. For your business, the goal changes from "be on the first page" to "be the source that gets named". The good news is that most of the work is the same.

## Key takeaways

- SEO earns a place in the list. AEO earns a mention inside the answer
- Crawlable pages, clear writing and trust help with both
- Google says its AI features need no special markup or files
- Different assistants use different crawlers, so check what your robots.txt allows
- Measure mentions, branded searches and enquiries next to clicks

## SEO and AEO side by side

| | SEO | AEO |
| --- | --- | --- |
| Goal | Rank a page for a search | Be cited or named in an answer |
| Result for the user | A list of links | One written answer with a few sources |
| Typical query | "web designer Jalandhar" | "How do I choose a web designer for a clinic?" |
| Unit that competes | The whole page | A single clear passage |
| Main measure | Positions, clicks, enquiries | Mentions, citations, branded searches, enquiries |

You will also see the term GEO, generative engine optimisation. In practice it describes almost the same work as AEO.

## What is really changing

The biggest change is the click. In a Pew Research Center study of 900 adults in the United States, people who saw an AI summary in Google clicked a normal result in 8% of visits. Without a summary it was 15%. Links inside the summary itself were clicked in 1% of visits.

Two things follow:

- Simple, factual questions will send fewer visitors, because the answer is complete on the results page
- Visits that do arrive are often further along, because the reader already has the basics and wants detail, prices or proof

So pages that only repeat a definition lose value, and pages that help somebody decide keep it.

![A person checking information on a smartphone at a table](/assets/blog/answer-engines-2.webp "Questions are getting longer and more specific.")

## What stays the same

Answer engines do not invent their knowledge of your business. They read pages, and they prefer pages that are easy to reach, easy to understand and easy to trust. Google states that the foundation for its AI features is ordinary Search eligibility: an indexed page that may show a snippet.

- Pages that load quickly and work on a phone
- Clear titles, headings and internal links
- Original, accurate and up-to-date content
- A consistent name, address and set of profiles
- Mentions on other websites people respect

If these are weak, no AEO trick will help.

## What to do differently for answers

### 1. Write in questions and answers

Turn headings into the questions customers ask, and answer them in the first two sentences. Each section should still make sense if it is the only part somebody reads.

### 2. Be specific

"Affordable packages" cannot be quoted. "Packages start at a fixed price, which includes three pages and a contact form" can. Numbers, names, places, dates and conditions give an assistant something solid to repeat.

### 3. Make comparisons easy

People ask assistants to compare. Publish fair comparisons, including the cases in which you are not the best choice. Tables work well because every cell answers one small question.

### 4. Be the same everywhere

If your website says one address, your profile another and a directory a third, a machine has to guess. Keep the details identical, and list your real profiles on your site.

### 5. Earn mentions, not only links

Assistants learn about a business from other people too. Reviews, local news, partner pages, podcasts and trade directories all add to the picture.

> The best answer is the one a careful person would be happy to quote.

## Let the right crawlers in

Your robots.txt file tells automated visitors what they may read. AI companies often use separate crawlers for separate jobs, and blocking the wrong one can remove you from answers.

| Crawler | Company | Main purpose |
| --- | --- | --- |
| Googlebot | Google | Google Search, including its AI features |
| Bingbot | Microsoft | Bing search and answers built on it |
| OAI-SearchBot | OpenAI | Showing websites in ChatGPT search |
| GPTBot | OpenAI | Collecting content for training models |
| PerplexityBot | Perplexity | Showing websites in Perplexity answers |

You can allow search crawlers and still refuse training crawlers. It is a business decision, so make it on purpose and write down why. Names change, so check each company''s documentation once or twice a year.

> Note: An llms.txt file is optional. Google says it ignores the file, and that having one neither helps nor harms your visibility in Google Search.

![A laptop screen showing a traffic chart](/assets/blog/answer-engines-3.webp "Look at clicks, mentions and enquiries together.")

## How to measure AEO without fooling yourself

Answers vary by person, place and day. A single test proves nothing. Use a small routine and look for a trend.

1. Choose 15 questions a buyer would ask, and keep the list fixed.
2. Ask them in two or three assistants on the same day each month.
3. Record whether you are mentioned, whether you are linked and who else appears.
4. Check analytics for visits from AI assistants, and use the generative AI report in Search Console.
5. Ask new customers how they found you, and include "AI assistant" as an option.

Be careful with tools that sell one exact "AI visibility score". They ask sample questions, just as you do.

## Where should you start?

| Your situation | Start with |
| --- | --- |
| New website, few pages | SEO basics, then question-led service pages |
| Good rankings, falling clicks | Rewrite top pages with direct answers and first-hand detail |
| Local service business | Google Business Profile and reviews, then AEO |
| Strong blog, few enquiries | Comparison and pricing pages, clearer actions |

For most small businesses the split is simple: spend most of your effort on solid SEO and use the rest to sharpen answers. Our guide on [how to get cited in AI Overviews](/blog/how-to-get-cited-in-ai-overviews) gives the steps, and the [local SEO checklist](/blog/local-seo-checklist-for-service-businesses) covers the map.

We do both as one job in our [SEO and AEO service](/services/seo-aeo). If you would like to know where you stand today, ask for a [free audit](/free-audit).

## Sources

- [Google Search Central: optimising for generative AI features](https://developers.google.com/search/docs/appearance/ai-features)
- [Pew Research Center: clicks when an AI summary appears, July 2025](https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/)
- [OpenAI: overview of OpenAI crawlers](https://developers.openai.com/api/docs/bots)
- [Perplexity: crawler documentation](https://docs.perplexity.ai/docs/resources/perplexity-crawlers)
- Photos: Bench Accounting, Benjamin Child and Negative Space on StockSnap (CC0)', 'Q: Do I still need traditional SEO?
A: Yes. Answer engines draw on pages that can be crawled, understood and trusted, and that is what SEO provides.

Q: What does AEO stand for?
A: AEO stands for answer engine optimisation: making your content easy for AI assistants and search features to quote.

Q: Is AEO the same as GEO?
A: Almost. GEO means generative engine optimisation. Both terms describe improving how often AI-written answers mention and cite you.

Q: Can anyone guarantee a mention in ChatGPT or Google''s AI answers?
A: No. Nobody outside those companies controls the answers. Good work improves your chances, so be careful with guarantees.', '/assets/blog/answer-engines-1.webp', '2027-01-01T08:00:00.000Z') ON CONFLICT("slug") DO NOTHING;
INSERT INTO "blog_posts" ("title", "slug", "category", "status", "author", "meta_title", "excerpt", "content", "faq", "cover_image", "updated_at") VALUES ('Choosing a CMS for a small business site', 'choosing-a-cms-for-a-small-business-site', 'Web Dev', 'published', 'NovaBloom Team', 'How to choose a CMS for a small business website', 'How to choose a CMS for a small business website: the questions to ask, the main types compared, the hidden costs and the warning signs to avoid.', 'A CMS (content management system) lets you edit text, images and pages without calling a developer. For most small businesses the right one is the simplest system that covers what you will change in a normal month. Choose for the person who will use it every week, not for features you may need one day.

## Key takeaways

- List the ten changes you make most often, and ask for a demo of exactly those
- Compare the cost over three years, not the price of the first month
- Check early how you would leave, including your content and page addresses
- Every system needs somebody responsible for updates and backups
- If your site rarely changes, you may not need a CMS at all

## Start with seven questions

1. Who will edit the site, and how comfortable are they with computers?
2. What will they change each week, each month and each year?
3. Do you need a blog, a shop, bookings, a members'' area or only a few pages?
4. Do you need more than one language?
5. Which tools must connect, such as payments, CRM or WhatsApp?
6. Who will handle updates, backups and security?
7. What is your budget for three years, including help?

Write the answers on one page. It will save you from being sold features, and it gives every supplier the same brief.

## The main types compared

| Type | Good for | Watch out for |
| --- | --- | --- |
| Website builder (Wix, Squarespace) | A small site, quickly, without a developer | Less control over speed and structure, harder to move away |
| WordPress | Blogs, content-heavy sites, wide choice of plugins | Needs regular updates, and plugins can slow it down |
| Shop platform (Shopify) | Selling products as the main purpose | Monthly fees, app costs, limits outside the shop |
| Headless CMS with a custom front end | Speed, custom design, content used in several places | Needs a developer to set up and extend |
| No CMS (static site) | A few pages that rarely change | Each change needs a developer |

WordPress is the most widely used of these. W3Techs reported in January 2027 that it runs 37.5% of all websites. Popularity means plenty of help and plenty of plugins. It also makes it a common target for attacks, so maintenance is not optional.

![A small team comparing notes and sticky labels around a table](/assets/blog/choosing-a-cms-2.webp "Agree on what you need before you look at any product.")

## Count the full cost

The licence is only one part. Use this table with real quotes, and compare three-year totals.

| Cost | Ask about |
| --- | --- |
| Setup | Design, build, moving content, redirects |
| Platform | Monthly or yearly plan, price after the first year |
| Add-ons | Themes, plugins and apps, each with its own renewal |
| Hosting and email | Included or separate, and how much storage |
| Maintenance | Updates, backups, security, small changes |
| Payments | Card and gateway fees if you sell online |
| Leaving | Export, rebuild and redirects |

A free system that needs a paid plugin for every feature is not free. A cheap builder can also become expensive once you outgrow it.

> Example: A site that costs less to build but needs two paid plugins, a monthly maintenance plan and a yearly theme renewal can cost more over three years than a simpler site with a higher starting price. Add it up before you choose.

## Check the SEO basics

Ask the supplier to show you each of these. Do not accept "yes, it can do that".

- Edit the title, description and address of every page
- Add a 301 redirect yourself
- Add a description to each image
- Create a sitemap automatically, and leave drafts out of it
- Add structured data. Our [schema guide](/blog/schema-markup-starter-guide) explains which types
- Pass the [Core Web Vitals](/blog/why-core-web-vitals-matter-for-rankings) targets with real content on the page

## Test it like an editor

Before you sign, ask for a trial login and give the future editor these tasks, without help:

1. Change a price.
2. Replace a photo and describe it.
3. Publish a short article with a heading, a list and a link.
4. Hide a page, then bring it back.
5. Undo a mistake.

If it takes more than half an hour, the system is too complicated, or the training is not good enough.

![A business owner thinking at a desk by a large window](/assets/blog/choosing-a-cms-3.webp "The right choice is the one you will still be comfortable with in three years.")

## Plan for security and for leaving

### Security

- Separate logins for each person, with the lowest access they need
- Two-step verification for administrators
- Automatic backups stored in a different place, tested at least once
- A named person who installs updates

### Leaving

- You can export your pages, articles and images in a usable format
- The domain is registered in your company''s name
- You have your own administrator login
- The contract says what happens to your data when it ends

## Which one should you choose?

| If this sounds like you | Look at |
| --- | --- |
| "I need five pages this month and will edit them myself" | Website builder |
| "We publish articles every week and have someone for upkeep" | WordPress |
| "Most of our income comes from online orders" | Shop platform |
| "Speed and design matter, and we want a simple edit screen" | Headless or a custom admin panel |
| "Nothing changes from one year to the next" | Static site |

## Our default

For most small businesses we build a fast Next.js front end with a simple admin panel. Editors change content without touching code, and visitors still get a quick site. If you need a large online shop, or already have a team that knows another system well, that may be the better choice, and we will say so.

## Warning signs

- The supplier cannot show you the editing screen before you sign
- Simple text changes are billed as development work
- The site needs a long list of plugins to do basic things
- Your domain or hosting is registered in someone else''s name
- Nobody can explain how you would move away

> The best CMS is the one your team will actually use.

Once you have chosen, use our [website launch checklist](/blog/website-launch-checklist) to plan the build. You can also see how we approach [web development](/services/web-development), or [ask us](/contact) which type fits your list of ten changes.

## Sources

- [W3Techs: usage of content management systems, checked January 2027](https://w3techs.com/technologies/overview/content_management)
- Photos: Burst, Startup Stock Photos and Matthew Henry on StockSnap (CC0)', 'Q: Do I need a CMS for a small website?
A: Not always. If you have a few pages that rarely change, a static site can be faster and cheaper. A CMS makes sense once you edit content regularly.

Q: Is WordPress a good choice for a small business?
A: It can be, if someone keeps the core, theme and plugins updated. Without maintenance it becomes slow and less secure.

Q: Can I switch CMS later?
A: Yes, but it is easier to choose well now. Keep your content exportable and plan redirects for every page that moves.

Q: How much should I budget for upkeep?
A: It depends on the system. Ask each supplier for the yearly cost of updates, backups, renewals and small changes, then compare three-year totals.', '/assets/blog/choosing-a-cms-1.webp', '2027-01-01T08:00:00.000Z') ON CONFLICT("slug") DO NOTHING;

-- testimonials
INSERT INTO "testimonials" ("client_name", "company", "rating", "visible", "review", "avatar") SELECT 'Meera Joshi', 'Atlas Realty', 5, 0, 'NovaBloom rebuilt our site and our leads doubled in three months.', NULL WHERE NOT EXISTS (SELECT 1 FROM "testimonials" WHERE "client_name" = 'Meera Joshi');
INSERT INTO "testimonials" ("client_name", "company", "rating", "visible", "review", "avatar") SELECT 'Dr. Kavya Rao', 'Lumen Dental', 5, 0, 'Bookings went up within weeks and the site finally loads instantly on phones.', NULL WHERE NOT EXISTS (SELECT 1 FROM "testimonials" WHERE "client_name" = 'Dr. Kavya Rao');
INSERT INTO "testimonials" ("client_name", "company", "rating", "visible", "review", "avatar") SELECT 'Rohan Desai', 'Harbor & Co.', 5, 0, 'Clear plan, honest reporting and quote requests that are actually qualified.', NULL WHERE NOT EXISTS (SELECT 1 FROM "testimonials" WHERE "client_name" = 'Rohan Desai');
INSERT INTO "testimonials" ("client_name", "company", "rating", "visible", "review", "avatar") SELECT 'Isha Kulkarni', 'Northwind Retail', 4, 0, 'Our store and our social finally look like one brand, and sales followed.', NULL WHERE NOT EXISTS (SELECT 1 FROM "testimonials" WHERE "client_name" = 'Isha Kulkarni');

-- faqs
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'About NovaBloom', 'What is NovaBloom?', 'NovaBloom, also written NovaBloom Tech, is a digital marketing and web development agency in Jalandhar, Punjab, India. It builds websites, runs SEO and AEO, manages social media and designs brand kits for growing businesses. Its official website is novabloomtech.in.', 0, 1, 20 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'What is NovaBloom?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'About NovaBloom', 'What services does NovaBloom offer?', 'NovaBloom offers web development from ₹5,000, SEO & AEO from ₹5,000 per month, social media management from ₹5,999 per month and brand kit design from ₹6,999. Bundles that combine them start at ₹14,999. Prices exclude 18% GST.', 0, 1, 21 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'What services does NovaBloom offer?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'About NovaBloom', 'Where is NovaBloom based?', 'NovaBloom is based in Jalandhar, Punjab, India, and works with businesses in India and abroad.', 0, 1, 22 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'Where is NovaBloom based?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'About NovaBloom', 'Who founded NovaBloom?', 'Abhishek Mishra founded NovaBloom in 2026, with co-founder Ankit, who leads SEO and AEO.', 0, 1, 23 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'Who founded NovaBloom?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'About NovaBloom', 'Is NovaBloom a cosmetics or skincare brand?', 'No. NovaBloom (NovaBloom Tech) is a web development and digital marketing agency. It does not sell cosmetics or skincare, and it is not connected with other companies that use a similar name.', 0, 1, 24 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'Is NovaBloom a cosmetics or skincare brand?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'About NovaBloom', 'How do I contact NovaBloom?', 'Email admin@novabloomtech.in, call or WhatsApp +91 628 453 3286, or send a message from the Contact page. NovaBloom replies within one business day.', 0, 1, 25 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'How do I contact NovaBloom?');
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
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'Social media', 'What does social media management include?', 'Every plan covers posts, reels, content planning, captions, scheduling and a monthly report. Growth and Scale add community management and Instagram and Facebook Ads management. Your advertising budget is paid separately to Meta.', 0, 1, 15 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'What does social media management include?');
INSERT INTO "faqs" ("group_name", "question", "answer", "quick", "visible", "display_order") SELECT 'Social media', 'How much does social media management cost?', 'Plans cost ₹5,999 per month for 12 posts and 4 reels on 1 platform, ₹9,999 for 16 posts and 6 reels on 2 platforms with ads management, and ₹14,999 for 20 posts and 8 reels on 3 platforms with advanced ads. Prices exclude 18% GST and your advertising budget.', 0, 1, 16 WHERE NOT EXISTS (SELECT 1 FROM "faqs" WHERE "question" = 'How much does social media management cost?');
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
