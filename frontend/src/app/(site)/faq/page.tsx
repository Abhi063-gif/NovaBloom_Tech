import { JsonLd } from "@/components/JsonLd";
import { FaqLive } from "@/components/live/MarketingPagesLive";
import { getFaqGroups } from "@/lib/cms";
import { breadcrumbJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "FAQ: websites, SEO & AEO, social and pricing", description: "Answers to common questions about timelines, ownership, SEO and AEO results, social media, prices and contracts at NovaBloom.", path: "/faq" });

export default async function FaqPage() {
  const faqGroups = (await getFaqGroups()).filter((g) => g.title !== "Quick answers");
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "FAQ", path: "/faq" }]), faqJsonLd(faqGroups.flatMap((g) => g.items))]} />
      <FaqLive initialGroups={faqGroups} />
    </>
  );
}
