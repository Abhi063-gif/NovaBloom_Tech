-- Launch clean-up (1 January 2027).
-- 1. Fictional clients, reviews and logos are switched off, never deleted: publish real ones from the admin panel.
-- 2. Facts that disagreed between pages now match, and common questions are answered.
-- 3. The starter articles get their full-length text, only where an editor has not already changed them.

UPDATE portfolio SET published = 0 WHERE slug IN ('atlas-realty', 'verde-clinic', 'nova-foods', 'lumen-dental', 'harbor-and-co', 'northwind-retail');
UPDATE testimonials SET visible = 0 WHERE client_name IN ('Meera Joshi', 'Dr. Kavya Rao', 'Rohan Desai', 'Isha Kulkarni') AND company IN ('Atlas Realty', 'Lumen Dental', 'Harbor & Co.', 'Northwind Retail');
UPDATE list_items SET visible = 0 WHERE group_name = 'trusted' AND title IN ('Northwind', 'Lumen', 'Harbor & Co.', 'Verde Clinic', 'Atlas Realty', 'Nova Foods');
UPDATE list_items SET visible = 0 WHERE group_name = 'tools' AND title = 'Google Partner';
UPDATE list_items SET title = 'Meta Business Suite' WHERE group_name = 'tools' AND title = 'Meta Business';

UPDATE services SET timeline = '4–6 weeks' WHERE slug = 'web-development' AND timeline = '3–8 weeks';
UPDATE services SET meta_title = 'SEO & AEO agency: rank on Google, be cited by AI' WHERE slug = 'seo-aeo' AND meta_title = 'SEO & AEO agency: rank in Google, get cited by AI';
UPDATE services SET meta_title = 'Social media management: reels, posts, community' WHERE slug = 'social-media' AND meta_title = 'Social media management: strategy, reels & community';

UPDATE faqs SET answer = 'AEO (answer engine optimisation) means shaping your content so AI assistants and featured snippets quote you. It covers clear answers to real questions, consistent business details and schema markup.' WHERE question = 'What is AEO?' AND answer = 'Answer Engine Optimization: FAQ/HowTo content, entities and schema so AI and featured snippets quote you.';
UPDATE faqs SET answer = 'Most business websites launch in 4–6 weeks, depending on scope.' WHERE question = 'How long does a project take?' AND answer = 'Most business websites ship in 3–6 weeks depending on scope.';
INSERT INTO faqs (group_name, question, answer, quick, visible, display_order) SELECT 'Working with us', 'How much does a website cost?', 'Our website packages cost ₹5,000 for up to 3 pages, ₹9,000 for up to 7 pages with a CMS and blog, and ₹15,000 for up to 13 pages. Prices exclude 18% GST. Custom apps and e-commerce are quoted separately.', 0, 1, 11 WHERE NOT EXISTS (SELECT 1 FROM faqs WHERE question = 'How much does a website cost?');
INSERT INTO faqs (group_name, question, answer, quick, visible, display_order) SELECT 'SEO & AEO', 'What is the difference between SEO and AEO?', 'SEO helps your pages rank in search results. AEO helps AI assistants and featured snippets quote your brand in their answers. The two work together, because answer engines rely on pages they can find and trust.', 0, 1, 12 WHERE NOT EXISTS (SELECT 1 FROM faqs WHERE question = 'What is the difference between SEO and AEO?');
INSERT INTO faqs (group_name, question, answer, quick, visible, display_order) SELECT 'SEO & AEO', 'How much do SEO and AEO cost?', 'Our SEO & AEO plans cost ₹5,000, ₹10,000 or ₹15,000 per month, excluding 18% GST, with a three-month minimum. The plans differ in the number of articles, link building and local SEO.', 0, 1, 13 WHERE NOT EXISTS (SELECT 1 FROM faqs WHERE question = 'How much do SEO and AEO cost?');
INSERT INTO faqs (group_name, question, answer, quick, visible, display_order) SELECT 'SEO & AEO', 'What is in the free audit?', 'A technical SEO score, a Core Web Vitals check, an AEO and AI visibility review, and your top five quick wins. It also includes a free 20-minute walkthrough call.', 0, 1, 14 WHERE NOT EXISTS (SELECT 1 FROM faqs WHERE question = 'What is in the free audit?');
INSERT INTO faqs (group_name, question, answer, quick, visible, display_order) SELECT 'Social media', 'What does social media management include?', 'It covers strategy and content calendars, reels, carousels and posts, community management and monthly reporting. What you get depends on the plan, and ad spend is billed separately.', 0, 1, 15 WHERE NOT EXISTS (SELECT 1 FROM faqs WHERE question = 'What does social media management include?');
INSERT INTO faqs (group_name, question, answer, quick, visible, display_order) SELECT 'Social media', 'How much does social media management cost?', 'Plans cost ₹6,000 per month for 3 posts a week on 1 platform, ₹12,000 for 5 posts a week on 2 platforms, and ₹15,000 for daily content and 8 reels on 3 platforms. Prices exclude 18% GST.', 0, 1, 16 WHERE NOT EXISTS (SELECT 1 FROM faqs WHERE question = 'How much does social media management cost?');

UPDATE blog_posts SET meta_title = 'How to get cited in Google AI Overviews', excerpt = 'To get cited in AI Overviews, answer one question clearly near the top of the page, support it with facts, and keep the page easy to crawl. Here is how.', content = 'To be cited in Google AI Overviews, a page needs three things: it must be crawlable and indexed, it must answer a specific question clearly in a short passage, and it must be trustworthy enough to quote. There is no special tag that switches citations on. The work is mostly good SEO, written in a way that is easy to lift out and check.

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

If you would like to see where your site stands today, start with a [free SEO & AEO audit](/free-audit).', faq = 'Q: Is there special schema for AI Overviews?
A: No. Google does not require any special markup for AI Overviews. Schema helps search engines understand your page, but the page still has to be indexed, useful and clear.

Q: Can I stop AI Overviews from using my page?
A: Yes. A nosnippet rule or a max-snippet limit restricts what Google can show, but it also limits your normal search snippet.

Q: Do I need to rank first to be cited?
A: No. Cited pages often rank well, but a page that answers a narrow question clearly can be quoted without being the first result.' WHERE slug = 'how-to-get-cited-in-ai-overviews' AND length(content) = 522;
UPDATE blog_posts SET meta_title = 'Core Web Vitals: what they are and how to fix them', excerpt = 'Core Web Vitals measure how fast a page loads, responds and stays stable. Here are the targets, how much they affect rankings and how to improve each one.', content = 'Core Web Vitals are three measurements Google uses to describe real-world page experience: how quickly the main content loads, how quickly the page responds, and how stable the layout is while it loads. They are a ranking signal, but a small one next to relevance. The bigger reason to fix them is that visitors leave slow pages.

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

Speed is easiest to get right when a site is planned for it from the start. That is how we approach [web development](/services/web-development), and the [website launch checklist](/blog/website-launch-checklist) covers the other checks to do before you go live.', faq = 'Q: What is a good LCP score?
A: Google considers 2.5 seconds or less good, 2.5 to 4 seconds in need of improvement, and more than 4 seconds poor.

Q: Where can I check my Core Web Vitals?
A: Use PageSpeed Insights for a single page and the Core Web Vitals report in Google Search Console for the whole site.

Q: Why does Search Console show no Core Web Vitals data?
A: New or low-traffic sites often do not have enough real visits yet. Use the lab results in PageSpeed Insights until the data appears.' WHERE slug = 'why-core-web-vitals-matter-for-rankings' AND length(content) = 1250;
UPDATE blog_posts SET meta_title = 'Local SEO checklist for service businesses', excerpt = 'A practical local SEO checklist for service businesses: Google Business Profile, consistent details, reviews, local pages and what to track each month.', content = 'Local SEO helps your business appear when someone nearby searches for what you do. For many of these searches Google shows a map with three businesses above the normal results. Google says it chooses them by relevance, distance and prominence. You cannot change distance, so this checklist works on the other two.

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

If you only have an hour, complete your Google Business Profile and ask five recent customers for a review. If you want help with the rest, local SEO is part of our [SEO & AEO service](/services/seo-aeo).', faq = 'Q: How long does local SEO take?
A: Most businesses see movement over a few months, depending on competition and how complete the profile and site are.

Q: Do I need a website for local SEO?
A: You can appear on the map with only a Google Business Profile, but a website with clear service pages gives Google and customers much more to go on.

Q: Is Google Business Profile free?
A: Yes. Creating, verifying and managing a Google Business Profile costs nothing.' WHERE slug = 'local-seo-checklist-for-service-businesses' AND length(content) = 1100;
UPDATE blog_posts SET meta_title = 'Schema markup: a practical starter guide', excerpt = 'Schema markup tells search engines and AI assistants what a page is about. Here is which types to add first, what to skip and how to test your code.', content = 'Schema markup is a small block of structured data that tells search engines and AI assistants exactly what a page is: a business, a service, an article or a question and its answer. It does not raise rankings on its own. It removes doubt about who you are, and it can make a page eligible for richer search results.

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

Schema works best together with clear writing. Read [how to get cited in AI Overviews](/blog/how-to-get-cited-in-ai-overviews) next, or see what our [SEO & AEO service](/services/seo-aeo) covers.', faq = 'Q: Does schema improve rankings directly?
A: Not directly. It can earn rich results and makes your content easier for search and AI engines to understand.

Q: Can I add schema without a developer?
A: Often, yes. Many website platforms and SEO plugins create Organization, Article and Breadcrumb markup from your settings. Check the result with the Rich Results Test.

Q: Can wrong schema hurt my site?
A: Yes. Markup that does not match the visible page can lose rich results and may lead to a manual action from Google.' WHERE slug = 'schema-markup-starter-guide' AND length(content) = 663;
UPDATE blog_posts SET meta_title = 'Website launch checklist: before, during and after', excerpt = 'Use this website launch checklist to plan content early, test forms and redirects before you go live, and watch the right reports in the first month.', content = 'A website launch goes smoothly when the boring checks are done early. Most last-week problems come from missing copy, untested forms and forgotten redirects. Work through this list in order and there should be very little left to fix on the day.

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

Give each line a name and a date. When everyone is responsible for redirects, nobody is. If one team handles your website, search and content, there is one list and one owner. That is the idea behind our [web development service](/services/web-development).', faq = 'Q: How early should SEO start on a new site?
A: Before design. URL structure and page goals are SEO decisions, and they are expensive to change later.

Q: How long does Google take to index a new site?
A: It can take anything from a few days to a few weeks. A sitemap and links from sites that already rank help Google find the pages sooner.

Q: Will I lose rankings when I redesign my website?
A: Small changes for a few weeks are normal. Large drops usually come from missing redirects, removed content or pages left on noindex.' WHERE slug = 'website-launch-checklist' AND length(content) = 600;
UPDATE blog_posts SET meta_title = 'What is included in social media management?', excerpt = 'What do you actually get from social media management? A week-by-week look at a typical month: planning, creating, publishing, replying and reporting.', content = 'Social media management means someone plans your content, creates it, publishes it, replies to people and reports on what worked. The posts are the part you see. The planning and the replies are what make them useful. Here is what a typical month looks like.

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

You can compare plans on our [pricing page](/pricing) or read more about our [social media service](/services/social-media).', faq = 'Q: How many platforms should we start with?
A: One or two. Choose the ones your customers already use and do them well before adding more.

Q: How often should a small business post?
A: Often enough to stay consistent. Three good posts a week, every week, are better than ten in one week and none in the next.

Q: Is ad spend included in the price?
A: No. Our plans cover management and content. Ad spend is billed separately, at cost.' WHERE slug = 'month-of-social-media-management' AND length(content) = 601;
UPDATE blog_posts SET meta_title = 'From traffic to leads: five conversion fixes', excerpt = 'Your website gets visits but no enquiries? Try these five conversion fixes: a clearer offer, one main action, a shorter form, honest proof and more speed.', content = 'If people visit your website but do not get in touch, the cause is usually one of five things: the offer is unclear, the next step is hard to find, the form asks too much, nothing on the page builds trust, or the page is slow. You can check all five in an afternoon, and most fixes do not need a redesign.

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

Not sure which fix comes first? Request a [free audit](/free-audit), or [contact us](/contact) and tell us which page worries you most.', faq = 'Q: What is a good conversion rate?
A: It varies by industry, price and traffic source. Focus on improving your own baseline month over month.

Q: Should I redesign my website to get more leads?
A: Not as a first step. Fix the message, the main action, the form and the speed first. Redesign if the structure itself is the problem.

Q: How do I know which page to fix first?
A: Start with the page that gets the most visits from people who are ready to buy, usually a service or pricing page.' WHERE slug = 'traffic-to-leads-conversion-fixes' AND length(content) = 534;
UPDATE blog_posts SET meta_title = 'SEO vs AEO: answer engines and search engines', excerpt = 'Search engines rank pages. Answer engines write one answer and cite a few sources. Here is how SEO and AEO differ, where they overlap and what to do first.', content = 'A search engine returns a list of pages and lets you choose. An answer engine reads many pages, writes one answer and names a few sources. SEO (search engine optimisation) helps you rank in the list. AEO (answer engine optimisation) helps you become one of the named sources. You need both, because answer engines rely on pages that can be found and trusted in the first place.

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

If you want both handled together, see our [SEO & AEO service](/services/seo-aeo).', faq = 'Q: Do I still need traditional SEO?
A: Yes. Answer engines draw on pages that can be crawled, understood and trusted, and that is what SEO provides.

Q: What does AEO stand for?
A: AEO stands for answer engine optimisation: making your content easy for AI assistants and search features to quote.

Q: Is AEO the same as GEO?
A: Almost. GEO means generative engine optimisation. Both terms describe improving how often AI-written answers mention and cite you.' WHERE slug = 'answer-engines-vs-search-engines' AND length(content) = 590;
UPDATE blog_posts SET meta_title = 'How to choose a CMS for a small business website', excerpt = 'How to choose a CMS for a small business website: the questions to ask, the main types compared, the hidden costs and the warning signs to avoid.', content = 'A CMS (content management system) lets you edit text, images and pages without calling a developer. For most small businesses the right one is the simplest system that covers what you will change in a normal month. Choose for the person who will use it every week, not for features you may need one day.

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

Before you decide, list the ten changes you made most often last year and ask for a demo of exactly those. Then use our [website launch checklist](/blog/website-launch-checklist) to plan the build, or see how we approach [web development](/services/web-development).', faq = 'Q: Can I switch CMS later?
A: Yes, but it is easier to choose well now. Keep your content exportable and plan redirects for every page that moves.

Q: Do I need a CMS for a small website?
A: Not always. If you have a few pages that rarely change, a static site can be faster and cheaper. A CMS makes sense once you edit content regularly.

Q: Is WordPress a good choice for a small business?
A: It can be, if someone keeps the core, theme and plugins updated. Without maintenance it becomes slow and less secure.' WHERE slug = 'choosing-a-cms-for-a-small-business-site' AND length(content) = 555;
