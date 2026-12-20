import { getPosts, getServices } from "@/lib/cms";
import { site } from "@/content/site";

export const dynamic = "force-static";

/** Plain-text summary for AI assistants and answer engines (llms.txt convention). Built from the same content as the pages. */
export async function GET() {
  const [services, posts] = await Promise.all([getServices(), getPosts()]);
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    `${site.name} is also written "${site.alternateNames.join('" or "')}". Contact: ${site.email}, ${site.phone.replace(/;/g, ",")}.`,
    "",
    "## Services",
    ...services.map((s) => `- [${s.name}](${site.url}/services/${s.slug}): ${s.metaDescription}`),
    "",
    "## Key pages",
    `- [Pricing](${site.url}/pricing): packages for web development, SEO & AEO and social media`,
    `- [Free SEO & AEO audit](${site.url}/free-audit): see how a site ranks in search and AI answers`,
    `- [Portfolio](${site.url}/portfolio): case studies`,
    `- [FAQ](${site.url}/faq): answers to common questions`,
    `- [About](${site.url}/about): the team and how we work`,
    `- [Contact](${site.url}/contact): book a free strategy call`,
    "",
    "## Articles",
    ...posts.filter((p) => p.ready).map((p) => `- [${p.title}](${site.url}/blog/${p.slug}): ${p.excerpt}`),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
