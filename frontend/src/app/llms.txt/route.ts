import { getFaqGroups, getPosts, getPricing, getProjects, getServices } from "@/lib/cms";
import { pageUrl } from "@/lib/seo";
import { site } from "@/content/site";

export const dynamic = "force-static";

/** Plain-text summary for AI assistants and answer engines (llms.txt convention). Built from the same content as the pages. */
export async function GET() {
  const [services, posts, pricing, projects, faqs] = await Promise.all([getServices(), getPosts(), getPricing(), getProjects(), getFaqGroups()]);
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    `${site.name} is also written "${site.alternateNames.join('" or "')}". Based in ${site.address.locality}, ${site.address.region}, ${site.address.country}. Contact: ${site.email}, ${site.phone.replace(/;/g, ",")}.`,
    "",
    "## Services",
    ...services.map((s) => `- [${s.name}](${pageUrl(`/services/${s.slug}`)}): ${s.metaDescription}`),
    "",
    "## Prices (INR, excluding 18% GST)",
    ...Object.entries(pricing).map(([group, plans]) => `- ${group}: ${plans.map((p) => `${p.name} ${p.price} (${p.period})`).join("; ")}`),
    "",
    "## Key pages",
    `- [Pricing](${pageUrl("/pricing")}): packages for web development, SEO & AEO and social media`,
    `- [Free SEO & AEO audit](${pageUrl("/free-audit")}): see how a site ranks in search and AI answers`,
    ...(projects.length ? [`- [Portfolio](${pageUrl("/portfolio")}): case studies`] : []),
    `- [FAQ](${pageUrl("/faq")}): answers to common questions`,
    `- [About](${pageUrl("/about")}): the team and how we work`,
    `- [Contact](${pageUrl("/contact")}): book a free strategy call`,
    "",
    "## Case studies",
    ...projects.filter((p) => p.ready).map((p) => `- [${p.title}](${pageUrl(`/portfolio/${p.slug}`)}): ${p.summary}`),
    "",
    "## Articles",
    ...posts.filter((p) => p.ready).map((p) => `- [${p.title}](${pageUrl(`/blog/${p.slug}`)}): ${p.excerpt}`),
    "",
    "## Common questions",
    ...faqs.filter((g) => g.title !== "Quick answers").flatMap((g) => g.items).map((f) => `- ${f.q} ${f.a}`),
    "",
    "## Official profiles",
    ...site.social.map((s) => `- [${s.label}](${s.href})`),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
