import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { ArticleLive } from "@/components/live/MarketingPagesLive";
import { getPosts, getSite } from "@/lib/cms";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

type Params = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () => (await getPosts()).map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const p = (await getPosts()).find((x) => x.slug === slug);
  if (!p) return {};
  return pageMetadata({ title: p.title, description: p.ready ? p.excerpt : `${p.title}: a NovaBloom guide.`, path: `/blog/${p.slug}`, type: "article", noindex: !p.ready });
}

export default async function ArticlePage({ params }: Params) {
  const { slug } = await params;
  const p = (await getPosts()).find((x) => x.slug === slug);
  if (!p) notFound();
  const site = await getSite();
  const path = `/blog/${p.slug}`;
  return (
    <>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: p.title, path }]),
        { "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.excerpt, datePublished: p.date, dateModified: p.date, author: { "@type": "Organization", name: p.author }, publisher: { "@type": "Organization", name: site.name, logo: { "@type": "ImageObject", url: `${site.url}/brand/symbol-color-512.png` } }, mainEntityOfPage: `${site.url}${path}`, image: `${site.url}/og.jpg` },
      ]} />
      <ArticleLive slug={p.slug} initialPost={p} initialSiteName={site.name} />
    </>
  );
}
