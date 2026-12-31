import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { BlogListLive } from "@/components/live/MarketingPagesLive";
import { blogCategories, categoryIsFull } from "@/content/blog";
import { getPosts } from "@/lib/cms";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

type Params = { params: Promise<{ category: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => blogCategories.map((c) => ({ category: c.slug }));

export async function generateMetadata({ params }: Params) {
  const { category } = await params;
  const c = blogCategories.find((x) => x.slug === category);
  if (!c) return {};
  return pageMetadata({ title: `${c.label} articles and playbooks`, description: `${c.label} playbooks and guides from the NovaBloom team: practical steps for small and mid-sized businesses.`, path: `/blog/category/${c.slug}`, noindex: !categoryIsFull(await getPosts(), c.label) });
}

export default async function CategoryPage({ params }: Params) {
  const { category } = await params;
  const c = blogCategories.find((x) => x.slug === category);
  if (!c) notFound();
  const list = (await getPosts()).filter((p) => p.category === c.label);
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: c.label, path: `/blog/category/${c.slug}` }])} />
      <BlogListLive initialPosts={list} categoryLabel={c.label} categorySlug={c.slug} />
    </>
  );
}
