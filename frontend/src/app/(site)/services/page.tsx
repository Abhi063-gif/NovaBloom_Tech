import { JsonLd } from "@/components/JsonLd";
import { ServicesIndexLive } from "@/components/live/ServicesLive";
import { getFaqs, getPricing, getServices } from "@/lib/cms";
import { breadcrumbJsonLd, faqJsonLd, pageMetadata, pageUrl, webPageJsonLd } from "@/lib/seo";

const title = "NovaBloom services: web, SEO & AEO, social and branding";
const description = "NovaBloom services: web development, SEO & AEO, social media management and brand kit design from one team in India. Choose one, or save with a bundle.";

export const metadata = pageMetadata({ title, description, path: "/services" });

export default async function ServicesPage() {
  const [services, pricing, faqs] = await Promise.all([getServices(), getPricing(), getFaqs(true)]);
  const quickFaq = faqs.map((f) => f.item);
  const bundles = pricing.Bundles ?? [];
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Services", path: "/services" }]), webPageJsonLd("CollectionPage", title, description, "/services", { mainEntity: { "@type": "ItemList", itemListElement: services.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, url: pageUrl(`/services/${s.slug}`) })) } }), faqJsonLd(quickFaq)]} />
      <ServicesIndexLive initial={{ services, bundles, quickFaq }} />
    </>
  );
}
