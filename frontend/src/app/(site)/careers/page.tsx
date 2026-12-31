import { JsonLd } from "@/components/JsonLd";
import { CareersLive } from "@/components/live/MarketingPagesLive";
import { getJobs, getList } from "@/lib/cms";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  // With no open roles there is nothing for a job seeker to find, so the page waits outside search results.
  return pageMetadata({ title: "Careers: join our web and marketing team", description: "Work at NovaBloom: web development, SEO & AEO and social media roles. Remote-friendly, with real ownership. See open roles or introduce yourself.", path: "/careers", noindex: (await getJobs()).length === 0 });
}

export default async function CareersPage() {
  const [jobs, perks] = await Promise.all([getJobs(), getList("careers-values")]);
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Careers", path: "/careers" }])} />
      <CareersLive initial={{ jobs, perks }} />
    </>
  );
}
