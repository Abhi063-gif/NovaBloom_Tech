import { JsonLd } from "@/components/JsonLd";
import { ServicesIndexLive } from "@/components/live/ServicesLive";
import { getFaqs, getPricing, getServices } from "@/lib/cms";
import { breadcrumbJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Services: web, SEO & AEO, social and branding",
  description: "Web development, SEO & AEO, social media management and brand kit design from one accountable team. Choose one service, or save time with a bundle.",
  path: "/services",
});

export default async function ServicesPage() {
  const [services, pricing, faqs] = await Promise.all([getServices(), getPricing(), getFaqs(true)]);
  const quickFaq = faqs.map((f) => f.item);
  const bundles = pricing.Bundles ?? [];
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Services", path: "/services" }]), faqJsonLd(quickFaq)]} />
      <ServicesIndexLive initial={{ services, bundles, quickFaq }} />
    </>
  );
}
