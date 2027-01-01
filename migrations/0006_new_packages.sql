-- New social media, bundle and brand kit packages, with matching FAQ answers.
-- Each update only applies while the old value is still there, so edits made in the admin panel are kept.

INSERT INTO packages (group_name, name, slug, price, period, points, cta, featured, visible, display_order) SELECT 'Brand Kit Design', 'Complete Brand Identity', 'brand-kit-design-complete-brand-identity', '₹19,999', 'One-time', 'Everything in Professional
Brand strategy
Multiple logo variations
Marketing collateral
Comprehensive brand guidelines', 'Choose Complete Brand Identity', 0, 1, 15 WHERE NOT EXISTS (SELECT 1 FROM packages WHERE slug = 'brand-kit-design-complete-brand-identity');
INSERT INTO packages (group_name, name, slug, price, period, points, cta, featured, visible, display_order) SELECT 'Brand Kit Design', 'Professional Brand Kit', 'brand-kit-design-professional-brand-kit', '₹11,999', 'One-time', 'Everything in Starter
Business card
Social media templates
Stationery
Brand usage guidelines', 'Choose Professional Brand Kit', 0, 1, 14 WHERE NOT EXISTS (SELECT 1 FROM packages WHERE slug = 'brand-kit-design-professional-brand-kit');
UPDATE packages SET name = 'Starter Brand Identity', slug = 'brand-kit-design-starter-brand-identity', price = '₹6,999', points = 'Logo design
Colour palette
Typography
Basic brand guidelines', cta = 'Choose Starter Brand Identity' WHERE slug = 'brand-kit-design-starter' AND price = '₹4,999';
UPDATE packages SET price = '₹49,999', period = 'Complete Digital Domination · Per month', points = 'Everything included in Grow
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
Not included: website development and advertising budget' WHERE slug = 'bundles-bloom-360' AND price = '₹18,000';
UPDATE packages SET price = '₹29,999', period = 'Digital Growth Engine · Per month', points = 'Complete SEO and AEO management
12 monthly social media posts
6 professionally edited reels
Instagram and Facebook management
Meta Ads campaign management
Monthly content strategy
Link building and search visibility optimisation
Monthly analytics and performance reporting
Best for businesses looking to increase visibility, enquiries and customer acquisition
Not included: website development and advertising budget' WHERE slug = 'bundles-grow' AND price = '₹12,000';
UPDATE packages SET price = '₹24,999', period = 'Digital Foundation · One-time payment', points = 'Professional website up to 7 pages
Responsive mobile-first design
Basic on-page SEO setup
Google Analytics and tracking integration
Basic brand identity integration
30 days of post-launch technical support
Best for startups and newly established businesses' WHERE slug = 'bundles-launch' AND price = '₹12,000';
UPDATE packages SET price = '₹25,000', period = 'Brand Acceleration · Per month', points = '20 social media posts per month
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
Not included: advertising budget, paid separately to Meta' WHERE slug = 'social-media-management-scale' AND price = '₹15,000';
UPDATE packages SET price = '₹15,000', period = 'Social Media Marketing · Per month', points = '16 social media posts per month
8 professionally edited reels
Management of 2 platforms (Instagram and Facebook)
Instagram and Facebook Ads campaign management
Audience targeting and campaign optimisation
Community management and audience engagement
Monthly content and promotional strategy
Detailed monthly analytics and reporting
Best for growing businesses
Not included: advertising budget, paid separately to Meta' WHERE slug = 'social-media-management-growth' AND price = '₹12,000';
UPDATE packages SET price = '₹8,000', period = 'Social Presence · Per month', points = '12 social media posts per month
4 professionally designed reels
Management of 1 platform (Instagram or Facebook)
Captions, hashtags and content scheduling
Basic audience engagement
Monthly performance report
Best for small businesses' WHERE slug = 'social-media-management-starter' AND price = '₹6,000';
UPDATE faqs SET answer = 'SEO & AEO, social media and the Grow and Bloom 360 bundles are monthly. Websites, brand kits and the Launch bundle are one-time.' WHERE question = 'Do you offer monthly plans?' AND answer = 'SEO & AEO and social media are monthly; web projects are one-time with optional maintenance.';
UPDATE faqs SET answer = 'Every plan covers posts, reels, captions, scheduling, audience engagement and monthly reporting. Growth and Scale add Instagram and Facebook Ads management. Your advertising budget is paid separately to Meta.' WHERE question = 'What does social media management include?' AND answer = 'It covers strategy and content calendars, reels, carousels and posts, community management and monthly reporting. What you get depends on the plan, and ad spend is billed separately.';
UPDATE faqs SET answer = 'Plans cost ₹8,000 per month for 12 posts and 4 reels on 1 platform, ₹15,000 for 16 posts and 8 reels on 2 platforms with ads management, and ₹25,000 for 20 posts and 12 reels on 3 platforms with advanced ads. Prices exclude 18% GST and your advertising budget.' WHERE question = 'How much does social media management cost?' AND answer = 'Plans cost ₹6,000 per month for 3 posts a week on 1 platform, ₹12,000 for 5 posts a week on 2 platforms, and ₹15,000 for daily content and 8 reels on 3 platforms. Prices exclude 18% GST.';
UPDATE faqs SET answer = 'Starter covers logo design, a colour palette, typography and basic brand guidelines. Professional adds a business card, social media templates, stationery and usage guidelines. Complete adds brand strategy, multiple logo variations and marketing collateral.' WHERE question = 'What is included in a brand kit?' AND answer = 'The starter package covers logo design, a colour palette, typography and essential brand guidelines. Brand strategy, stationery and social media designs can be added.';
UPDATE faqs SET answer = 'Starter Brand Identity costs ₹6,999, Professional Brand Kit ₹11,999 and Complete Brand Identity ₹19,999. Each is a one-time price, excluding 18% GST.' WHERE question = 'How much does a brand kit cost?' AND answer = 'Brand kits start at ₹4,999, excluding 18% GST. The final quote depends on how many brand applications you need.';
UPDATE services SET starting_price = 'From ₹8,000 / mo' WHERE slug = 'social-media' AND starting_price = 'From ₹5,000 / mo';
UPDATE services SET starting_price = 'From ₹6,999' WHERE slug = 'brand-kit-design' AND starting_price = 'From ₹4,999';
