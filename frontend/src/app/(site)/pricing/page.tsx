import { Faq } from "@/components/Faq";
import { Hero } from "@/components/Hero";
import { JsonLd } from "@/components/JsonLd";
import { SectionHeader } from "@/components/Heading";
import { Section } from "@/components/Section";
import { CostEstimator, PricingTabs } from "@/components/interactive";
import { pricing } from "@/content/company";
import { img } from "@/content/site";
import { getFaqs, getPricing } from "@/lib/cms";
import { breadcrumbJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Pricing: clear packages for web, SEO & AEO and social", description: "Three tiers for web development, SEO & AEO and social media, plus Launch, Grow and Bloom 360 bundles. Use the cost estimator for a range.", path: "/pricing" });

export default async function PricingPage() {
  const [tiers, faqs] = await Promise.all([getPricing(), getFaqs(true)]);
  const quickFaq = faqs.map((f) => f.item);
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Pricing", path: "/pricing" }]), faqJsonLd(quickFaq)]} />
      <Hero label={pricing.hero.label} title={pricing.hero.title} text={pricing.hero.text} image={img.wave} actions={false} />
      <Section label="Pricing tiers" className="!py-[4.5rem]"><PricingTabs tiers={tiers} /><p className="t-small mt-8 text-center text-muted">All prices are in Indian rupees and exclude 18% GST. Retainers run on a 3-month minimum; ad spend is billed at actuals.</p></Section>
      <Section tone="tint" label="Cost estimator"><SectionHeader label="Cost estimator" title="Project cost *estimator*" /><CostEstimator /></Section>
      <Section label="FAQ"><SectionHeader label="FAQ" title="Questions, *answered*" /><div className="mt-14"><Faq items={quickFaq} openAll /></div></Section>
    </>
  );
}
