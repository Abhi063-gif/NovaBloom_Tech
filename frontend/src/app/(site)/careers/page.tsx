import { JsonLd } from "@/components/JsonLd";
import { CareersLive } from "@/components/live/MarketingPagesLive";
import { getJobs, getList } from "@/lib/cms";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Careers: join a small, senior marketing and web team", description: "Open roles at NovaBloom: senior web developer, SEO & AEO strategist, social media manager and content writer. Remote-friendly with real ownership.", path: "/careers" });

export default async function CareersPage() {
  const [jobs, perks] = await Promise.all([getJobs(), getList("careers-values")]);
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Careers", path: "/careers" }])} />
      <CareersLive initial={{ jobs, perks }} />
    </>
  );
}
