import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { LiveShell } from "@/components/live/LiveShell";
import { ArticleLive } from "@/components/live/MarketingPagesLive";
import { relatedPosts } from "@/content/blog";
import { getPosts, getSite } from "@/lib/cms";
import { SHELL_SLUG, shellSeo } from "@/lib/liveShell";
import { breadcrumbJsonLd, faqJsonLd, orgId, pageMetadata, pageUrl } from "@/lib/seo";

type Params = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () => [...(await getPosts()).map((p) => ({ slug: p.slug })), { slug: SHELL_SLUG }];

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  if (slug === SHELL_SLUG) return pageMetadata({ ...shellSeo, path: `/blog/${shellSeo.slug}`, type: "article" });
  const p = (await getPosts()).find((x) => x.slug === slug);
  if (!p) return {};
  return pageMetadata({ title: p.metaTitle, description: p.ready ? p.excerpt : `${p.title}: a NovaBloom guide.`, path: `/blog/${p.slug}`, image: p.cover || undefined, type: "article", noindex: !p.ready });
}

export default async function ArticlePage({ params }: Params) {
  const { slug } = await params;
  if (slug === SHELL_SLUG) return <LiveShell kind="blog" />;
  const posts = await getPosts();
  const p = posts.find((x) => x.slug === slug);
  if (!p) notFound();
  const site = await getSite();
  const path = `/blog/${p.slug}`;
  return (
    <>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: p.title, path }]),
        { "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.excerpt, datePublished: p.date, dateModified: p.modified || p.date, articleSection: p.category, inLanguage: "en-IN", author: p.author === "NovaBloom Team" ? { "@type": "Organization", "@id": orgId, name: site.name, url: pageUrl("/about") } : { "@type": "Person", name: p.author, worksFor: { "@id": orgId } }, publisher: { "@id": orgId }, mainEntityOfPage: pageUrl(path), image: `${site.url}${p.cover || "/og.jpg"}` },
        ...(p.faq.length ? [faqJsonLd(p.faq)] : []),
      ]} />
      <ArticleLive slug={p.slug} initialPost={p} initialRelated={relatedPosts(posts, p)} />
    </>
  );
}
