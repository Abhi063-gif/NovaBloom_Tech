import { JsonLd } from "@/components/JsonLd";
import { ServicesIndexLive } from "@/components/live/ServicesLive";
import { getFaqs, getPricing, getServices } from "@/lib/cms";
import { breadcrumbJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Digital marketing services: web, SEO & AEO, social media",
  description: "Web development, SEO & AEO and social media management from one accountable team. Choose one service or bundle all three with Launch, Grow and Bloom 360.",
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
