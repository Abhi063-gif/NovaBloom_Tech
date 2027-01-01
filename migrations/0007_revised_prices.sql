-- Revised social media plans and bundle prices.
-- Each update only applies while the 0006 value is still there, so edits made in the admin panel are kept.

UPDATE packages SET price = '₹5,999', period = 'Social Presence · Per month', points = '12 posts per month
4 reels per month
1 platform (Instagram or Facebook)
Content planning and scheduling
Captions and hashtag optimisation
Monthly performance report' WHERE slug = 'social-media-management-starter' AND price = '₹8,000';
UPDATE packages SET price = '₹9,999', period = 'Social Media Promotion · Per month', points = '16 posts per month
6 reels per month
2 platforms (Instagram and Facebook)
Instagram and Facebook Ads management
Audience targeting and campaign optimisation
Community management
Monthly promotional strategy
Performance analytics and reporting
Not included: advertising budget, paid separately to Meta' WHERE slug = 'social-media-management-growth' AND price = '₹15,000';
UPDATE packages SET price = '₹14,999', period = 'Brand Growth · Per month', points = '20 posts per month
8 reels per month
3 platforms
Advanced Instagram and Facebook Ads management
Lead generation campaigns
Audience retargeting
Competitor analysis
Priority community management
Weekly performance monitoring
Monthly growth strategy
Not included: advertising budget, paid separately to Meta' WHERE slug = 'social-media-management-scale' AND price = '₹25,000';
UPDATE packages SET price = '₹14,999' WHERE slug = 'bundles-launch' AND price = '₹24,999';
UPDATE packages SET price = '₹17,999' WHERE slug = 'bundles-grow' AND price = '₹29,999';
UPDATE packages SET price = '₹24,999' WHERE slug = 'bundles-bloom-360' AND price = '₹49,999';
UPDATE packages SET points = replace(points, 'Best for startups and newly established businesses', 'Best for startups and newly established businesses
Not included: domain and hosting') WHERE slug = 'bundles-launch' AND points NOT LIKE '%Not included: domain and hosting%';
UPDATE faqs SET answer = 'Every plan covers posts, reels, content planning, captions, scheduling and a monthly report. Growth and Scale add community management and Instagram and Facebook Ads management. Your advertising budget is paid separately to Meta.' WHERE answer = 'Every plan covers posts, reels, captions, scheduling, audience engagement and monthly reporting. Growth and Scale add Instagram and Facebook Ads management. Your advertising budget is paid separately to Meta.';
UPDATE faqs SET answer = 'Plans cost ₹5,999 per month for 12 posts and 4 reels on 1 platform, ₹9,999 for 16 posts and 6 reels on 2 platforms with ads management, and ₹14,999 for 20 posts and 8 reels on 3 platforms with advanced ads. Prices exclude 18% GST and your advertising budget.' WHERE answer = 'Plans cost ₹8,000 per month for 12 posts and 4 reels on 1 platform, ₹15,000 for 16 posts and 8 reels on 2 platforms with ads management, and ₹25,000 for 20 posts and 12 reels on 3 platforms with advanced ads. Prices exclude 18% GST and your advertising budget.';
UPDATE services SET starting_price = 'From ₹5,999 / mo' WHERE slug = 'social-media' AND starting_price = 'From ₹8,000 / mo';
