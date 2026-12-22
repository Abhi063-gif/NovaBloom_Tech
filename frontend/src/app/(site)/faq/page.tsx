import { JsonLd } from "@/components/JsonLd";
import { FaqLive } from "@/components/live/MarketingPagesLive";
import { getFaqGroups } from "@/lib/cms";
import { breadcrumbJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "FAQ: web development, SEO & AEO and pricing questions", description: "Answers to common questions about timelines, ownership, SEO and AEO results, pricing and contracts at NovaBloom.", path: "/faq" });

export default async function FaqPage() {
  const faqGroups = await getFaqGroups();
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "FAQ", path: "/faq" }]), faqJsonLd(faqGroups.flatMap((g) => g.items))]} />
      <FaqLive initialGroups={faqGroups} />
    </>
  );
}
