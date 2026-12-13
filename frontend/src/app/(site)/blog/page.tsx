import { EmptyState } from "@/components/EmptyState";
import { Hero } from "@/components/Hero";
import { JsonLd } from "@/components/JsonLd";
import { Section } from "@/components/Section";
import { PostCard } from "@/components/blocks";
import { CategoryChips } from "@/components/CategoryChips";
import { getPosts } from "@/lib/cms";
import { img } from "@/content/site";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Blog: web, SEO, AEO and social media playbooks", description: "Practical web development, SEO, AEO and social media playbooks from the NovaBloom team. Learn how to rank, get cited by AI and grow.", path: "/blog" });

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }])} />
      <Hero label="Insights" title="Insights for *growth*" text="Web, SEO, AEO and social playbooks from the NovaBloom team." image={img.wave} actions={false} />
      <Section label="Posts" className="!py-16">
        <CategoryChips />
        {posts.length ? <div className="mt-9 grid gap-6 md:grid-cols-3" data-stagger>{posts.map((p) => <PostCard key={p.slug} p={p} />)}</div> : <EmptyState title="No articles yet" text="Our first playbooks are being written. Subscribe below and we will let you know." action={{ label: "Talk to us", href: "/contact" }} />}
      </Section>
    </>
  );
}
