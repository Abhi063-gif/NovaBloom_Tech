import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { CaseStudyLive } from "@/components/live/MarketingPagesLive";
import { getProjects } from "@/lib/cms";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

type Params = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () => (await getProjects()).map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const p = (await getProjects()).find((x) => x.slug === slug);
  if (!p) return {};
  return pageMetadata({ title: `${p.client} case study: ${p.result}`, description: p.ready ? p.summary : `${p.client} case study: ${p.result}. A NovaBloom project.`, path: `/portfolio/${p.slug}`, image: p.cover, noindex: !p.ready });
}

export default async function CaseStudy({ params }: Params) {
  const { slug } = await params;
  const p = (await getProjects()).find((x) => x.slug === slug);
  if (!p) notFound();
  const path = `/portfolio/${p.slug}`;
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Portfolio", path: "/portfolio" }, { name: p.client, path }])} />
      <CaseStudyLive slug={p.slug} initialProject={p} />
    </>
  );
}
