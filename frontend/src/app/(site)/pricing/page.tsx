import { JsonLd } from "@/components/JsonLd";
import { PricingLive } from "@/components/live/MarketingPagesLive";
import { getFaqs, getPricing } from "@/lib/cms";
import { breadcrumbJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  // Built from the live packages, so the search snippet never shows an old price.
  const tiers = await getPricing();
  const from = (group: string) => tiers[group]?.[0]?.price;
  const [web, seo, social, brand] = [from("Web Development"), from("SEO & AEO"), from("Social Media Management"), from("Brand Kit Design")];
  const description = web && seo && social
    ? `Websites from ${web}, SEO & AEO from ${seo} a month and social media from ${social} a month${brand ? `, brand kits from ${brand}` : ""}. Compare packages and bundles.`
    : "Three tiers for web development, SEO & AEO and social media, plus Launch, Grow and Bloom 360 bundles. Use the cost estimator for a range.";
  return pageMetadata({ title: "Pricing: websites, SEO & AEO and social media", description, path: "/pricing" });
}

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
