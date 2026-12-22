import { JsonLd } from "@/components/JsonLd";
import { BlogListLive } from "@/components/live/MarketingPagesLive";
import { getPosts } from "@/lib/cms";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Blog: web, SEO, AEO and social media playbooks", description: "Practical web development, SEO, AEO and social media playbooks from the NovaBloom team. Learn how to rank, get cited by AI and grow.", path: "/blog" });

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }])} />
      <BlogListLive initialPosts={posts} />
    </>
  );
}
