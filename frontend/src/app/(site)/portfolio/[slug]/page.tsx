import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { LiveShell } from "@/components/live/LiveShell";
import { CaseStudyLive } from "@/components/live/MarketingPagesLive";
import { getProjects } from "@/lib/cms";
import { SHELL_SLUG, shellSeo } from "@/lib/liveShell";
import { breadcrumbJsonLd, caseStudyJsonLd, pageMetadata } from "@/lib/seo";

type Params = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () => [...(await getProjects()).map((p) => ({ slug: p.slug })), { slug: SHELL_SLUG }];

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  if (slug === SHELL_SLUG) return pageMetadata({ ...shellSeo, path: `/portfolio/${shellSeo.slug}`, type: "article" });
  const p = (await getProjects()).find((x) => x.slug === slug);
  if (!p) return pageMetadata({ title: "Portfolio", description: "Case studies are on the way.", path: "/portfolio", noindex: true });
  return pageMetadata({ title: p.title, description: p.ready ? p.summary : `${p.client} case study: ${p.result}. A NovaBloom project.`, path: `/portfolio/${p.slug}`, image: p.cover, type: "article", noindex: !p.ready });
}

export default async function CaseStudy({ params }: Params) {
  const { slug } = await params;
  if (slug === SHELL_SLUG) return <LiveShell kind="portfolio" />;
  const p = (await getProjects()).find((x) => x.slug === slug);
  if (!p) notFound();
  const path = `/portfolio/${p.slug}`;
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Portfolio", path: "/portfolio" }, { name: p.title, path }]), caseStudyJsonLd(p, path)]} />
      <CaseStudyLive slug={p.slug} initialProject={p} />
    </>
  );
}
