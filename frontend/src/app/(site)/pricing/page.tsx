import { JsonLd } from "@/components/JsonLd";
import { PricingLive } from "@/components/live/MarketingPagesLive";
import { getFaqs, getPricing } from "@/lib/cms";
import { breadcrumbJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Pricing: clear packages for web, SEO & AEO and social", description: "Three tiers for web development, SEO & AEO and social media, plus Launch, Grow and Bloom 360 bundles. Use the cost estimator for a range.", path: "/pricing" });

export default async function PricingPage() {
  const [tiers, faqs] = await Promise.all([getPricing(), getFaqs(true)]);
  const quickFaq = faqs.map((f) => f.item);
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Pricing", path: "/pricing" }]), faqJsonLd(quickFaq)]} />
      <PricingLive initial={{ tiers, quickFaq }} />
    </>
  );
}
