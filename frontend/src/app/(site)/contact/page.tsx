import { JsonLd } from "@/components/JsonLd";
import { ContactLive } from "@/components/live/MarketingPagesLive";
import { getServices, getSite } from "@/lib/cms";
import { breadcrumbJsonLd, orgId, pageMetadata, pageUrl } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Contact us: book a free strategy call", description: "Tell us about your project and we reply within one business day. Book a free 30-minute strategy call or send a message.", path: "/contact" });

export default async function ContactPage() {
  const [site, services] = await Promise.all([getSite(), getServices()]);
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }]), { "@context": "https://schema.org", "@type": "ContactPage", name: "Contact NovaBloom", url: pageUrl("/contact"), mainEntity: { "@id": orgId } }]} />
      <ContactLive initialSite={site} initialServices={services.map((d) => d.name)} />
    </>
  );
}
