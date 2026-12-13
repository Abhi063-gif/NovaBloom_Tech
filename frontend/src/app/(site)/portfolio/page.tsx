import { CtaBand } from "@/components/CtaBand";
import { EmptyState } from "@/components/EmptyState";
import { Hero } from "@/components/Hero";
import { JsonLd } from "@/components/JsonLd";
import { Section } from "@/components/Section";
import { PortfolioGrid } from "@/components/interactive";
import { getProjects } from "@/lib/cms";
import { img } from "@/content/site";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Portfolio: web, SEO & social media case studies", description: "Case studies with measurable results: more organic leads, local pack rankings and social engagement. Filter by service and industry.", path: "/portfolio" });

export default async function PortfolioPage() {
  const projects = await getProjects();
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Portfolio", path: "/portfolio" }])} />
      <Hero label="Portfolio" title="Work that delivers" text="Filter case studies by service and industry." image={img.wave} actions={false} />
      <Section label="Projects" className="!py-16">{projects.length ? <PortfolioGrid projects={projects} /> : <EmptyState title="Case studies are on the way" text="We are writing up our recent projects. Check back soon, or tell us about yours." action={{ label: "Start a project", href: "/contact" }} />}</Section>
      <CtaBand title="Want results *like these?*" text="Start a similar project with us." />
    </>
  );
}
