import type { MetadataRoute } from "next";
import { blogCategories } from "@/content/blog";
import { getPosts, getProjects, getServices } from "@/lib/cms";
import { site } from "@/content/site";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, projects, services] = await Promise.all([getPosts(), getProjects(), getServices()]);
  const now = new Date();
  const fixed = ["/", "/services", "/portfolio", "/pricing", "/free-audit", "/blog", "/about", "/contact", "/faq", "/careers", "/privacy-policy", "/terms", "/cookie-policy"];
  const paths = [
    ...fixed,
    ...services.map((s) => `/services/${s.slug}`),
    ...blogCategories.map((c) => `/blog/category/${c.slug}`),
    ...posts.filter((p) => p.ready).map((p) => `/blog/${p.slug}`),
    ...projects.filter((p) => p.ready).map((p) => `/portfolio/${p.slug}`),
  ];
  return paths.map((p) => ({ url: `${site.url}${p}`, lastModified: now, changeFrequency: p === "/" ? "weekly" : "monthly", priority: p === "/" ? 1 : p.split("/").length > 2 ? 0.6 : 0.8 }));
}
