import { JsonLd } from "@/components/JsonLd";
import { PortfolioLive } from "@/components/live/MarketingPagesLive";
import { getProjects } from "@/lib/cms";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Portfolio: web, SEO & social media case studies", description: "Case studies with measurable results: more organic leads, local pack rankings and social engagement. Filter by service and industry.", path: "/portfolio" });

export default async function PortfolioPage() {
  const projects = await getProjects();
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Portfolio", path: "/portfolio" }])} />
      <PortfolioLive initialProjects={projects} />
    </>
  );
}
