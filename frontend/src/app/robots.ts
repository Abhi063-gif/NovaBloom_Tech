import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const disallow = ["/admin", "/api", "/thank-you"];
  // Search and AI answer-engine crawlers are named explicitly so the policy is unambiguous.
  const bots = ["Googlebot", "Bingbot", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Google-Extended", "Applebot", "Applebot-Extended", "CCBot", "Bytespider", "meta-externalagent", "Amazonbot", "DuckAssistBot"];
  return { rules: [{ userAgent: "*", allow: "/", disallow }, { userAgent: bots, allow: "/", disallow }], sitemap: `${site.url}/sitemap.xml`, host: site.url };
}
