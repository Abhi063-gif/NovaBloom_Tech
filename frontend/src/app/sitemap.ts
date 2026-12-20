import type { MetadataRoute } from "next";
import { blogCategories } from "@/content/blog";
import { getPosts, getProjects, getServices } from "@/lib/cms";
import { site } from "@/content/site";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, projects, services] = await Promise.all([getPosts(), getProjects(), getServices()]);
  const fixed = ["/", "/services", "/portfolio", "/pricing", "/free-audit", "/blog", "/about", "/contact", "/faq", "/careers", "/privacy-policy", "/terms", "/cookie-policy"];
  const dated = new Map(posts.filter((p) => p.ready).map((p) => [`/blog/${p.slug}`, new Date(p.date)]));
  const paths = [
    ...fixed,
    ...services.map((s) => `/services/${s.slug}`),
    ...blogCategories.map((c) => `/blog/category/${c.slug}`),
    ...posts.filter((p) => p.ready).map((p) => `/blog/${p.slug}`),
    ...projects.filter((p) => p.ready).map((p) => `/portfolio/${p.slug}`),
  ];
  // lastModified only where it is true (article dates); a build timestamp on every URL teaches crawlers to ignore it.
  return paths.map((p) => ({ url: `${site.url}${p}`, ...(dated.has(p) ? { lastModified: dated.get(p) } : {}), changeFrequency: p === "/" ? "weekly" : "monthly", priority: p === "/" ? 1 : p.split("/").length > 2 ? 0.6 : 0.8 }));
}
