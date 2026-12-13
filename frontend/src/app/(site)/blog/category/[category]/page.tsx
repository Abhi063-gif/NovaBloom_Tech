import { notFound } from "next/navigation";
import { Hero } from "@/components/Hero";
import { JsonLd } from "@/components/JsonLd";
import { Section } from "@/components/Section";
import { PostCard } from "@/components/blocks";
import { blogCategories } from "@/content/blog";
import { getPosts } from "@/lib/cms";
import { img } from "@/content/site";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { CategoryChips } from "@/components/CategoryChips";

type Params = { params: Promise<{ category: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => blogCategories.map((c) => ({ category: c.slug }));

export async function generateMetadata({ params }: Params) {
  const { category } = await params;
  const c = blogCategories.find((x) => x.slug === category);
  if (!c) return {};
  return pageMetadata({ title: `${c.label} articles and playbooks`, description: `${c.label} playbooks and guides from the NovaBloom team.`, path: `/blog/category/${c.slug}` });
}

export default async function CategoryPage({ params }: Params) {
  const { category } = await params;
  const c = blogCategories.find((x) => x.slug === category);
  if (!c) notFound();
  const list = (await getPosts()).filter((p) => p.category === c.label);
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: c.label, path: `/blog/category/${c.slug}` }])} />
      <Hero label="Category" title={`Insights on *${c.label}*`} text={c.slug === "seo" ? "Search and AI-visibility playbooks from the NovaBloom team." : `${c.label} playbooks from the NovaBloom team.`} image={img.wave} actions={false} />
      <Section label="Posts" className="!py-16">
        <CategoryChips active={c.slug} />
        {list.length ? <div className="mt-9 grid gap-6 md:grid-cols-3" data-stagger>{list.map((p) => <PostCard key={p.slug} p={p} />)}</div> : <p className="mt-9 text-center text-muted">No articles in this category yet.</p>}
      </Section>
    </>
  );
}
