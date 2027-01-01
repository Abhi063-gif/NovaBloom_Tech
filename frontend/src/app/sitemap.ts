import type { MetadataRoute } from "next";
import { blogCategories, categoryIsFull } from "@/content/blog";
import { getJobs, getPosts, getProjects, getServices } from "@/lib/cms";
import { pageUrl } from "@/lib/seo";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, projects, services, jobs] = await Promise.all([getPosts(), getProjects(), getServices(), getJobs()]);
  // Pages with nothing to show yet are noindex, so they stay out of the sitemap until they have content.
  const fixed = ["/", "/services", ...(projects.length ? ["/portfolio"] : []), "/pricing", "/free-audit", "/blog", "/about", "/contact", "/faq", ...(jobs.length ? ["/careers"] : []), "/privacy-policy", "/terms", "/cookie-policy"];
  const dated = new Map(posts.filter((p) => p.ready).map((p) => [`/blog/${p.slug}`, new Date(p.modified || p.date)]));
  const paths = [
    ...fixed,
    ...services.map((s) => `/services/${s.slug}`),
    ...blogCategories.filter((c) => categoryIsFull(posts, c.label)).map((c) => `/blog/category/${c.slug}`),
    ...posts.filter((p) => p.ready).map((p) => `/blog/${p.slug}`),
    ...projects.filter((p) => p.ready).map((p) => `/portfolio/${p.slug}`),
  ];
  // lastModified only where it is true (article dates); a build timestamp on every URL teaches crawlers to ignore it.
  return paths.map((p) => ({ url: pageUrl(p), ...(dated.has(p) ? { lastModified: dated.get(p) } : {}), changeFrequency: p === "/" ? "weekly" : "monthly", priority: p === "/" ? 1 : p.split("/").length > 2 ? 0.6 : 0.8 }));
}
