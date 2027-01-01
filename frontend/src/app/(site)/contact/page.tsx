import { JsonLd } from "@/components/JsonLd";
import { ContactLive } from "@/components/live/MarketingPagesLive";
import { getServices, getSite } from "@/lib/cms";
import { breadcrumbJsonLd, orgId, pageMetadata, webPageJsonLd } from "@/lib/seo";

const title = "Contact NovaBloom: phone, WhatsApp, email or free call";
const description = "Contact NovaBloom in Jalandhar, India: call or WhatsApp +91 628 453 3286, email admin@novabloomtech.in or book a free 30-minute strategy call.";

export const metadata = pageMetadata({ title, description, path: "/contact" });

export default async function ContactPage() {
  const [site, services] = await Promise.all([getSite(), getServices()]);
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }]), webPageJsonLd("ContactPage", title, description, "/contact", { mainEntity: { "@id": orgId } })]} />
      <ContactLive initialSite={site} initialServices={services.map((d) => d.name)} />
    </>
  );
}
