import { JsonLd } from "@/components/JsonLd";
import { AboutLive } from "@/components/live/AboutLive";
import { img } from "@/content/site";
import { getList, getTeam } from "@/lib/cms";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "About NovaBloom: the team behind the bloom", description: "NovaBloom gives small and mid-sized businesses web, search and social firepower from one accountable team. Meet our values and people.", path: "/about", image: img.team });

export default async function AboutPage() {
  const [team, tools, values] = await Promise.all([getTeam(), getList("tools"), getList("about-values")]);
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "About", path: "/about" }])} />
      <AboutLive initial={{ team, tools, values }} />
    </>
  );
}
