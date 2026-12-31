import { JsonLd } from "@/components/JsonLd";
import { PortfolioLive } from "@/components/live/MarketingPagesLive";
import { getProjects } from "@/lib/cms";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return pageMetadata({ title: "Portfolio: web, SEO & social case studies", description: "Web development, SEO & AEO and social media projects by NovaBloom. Filter case studies by service and industry.", path: "/portfolio", noindex: (await getProjects()).length === 0 });
}

export default async function PortfolioPage() {
  const projects = await getProjects();
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Portfolio", path: "/portfolio" }])} />
      <PortfolioLive initialProjects={projects} />
    </>
  );
}
