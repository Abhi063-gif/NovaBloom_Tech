import { JsonLd } from "@/components/JsonLd";
import { AboutLive } from "@/components/live/AboutLive";
import { getList, getTeam } from "@/lib/cms";
import { breadcrumbJsonLd, pageMetadata, teamJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({ title: "About us: the team behind the bloom", description: "NovaBloom gives small and mid-sized businesses web, search and social firepower from one accountable team. Meet our values and people.", path: "/about" });

export default async function AboutPage() {
  const [team, tools, values] = await Promise.all([getTeam(), getList("tools"), getList("about-values")]);
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "About", path: "/about" }]), teamJsonLd(team)]} />
      <AboutLive initial={{ team, tools, values }} />
    </>
  );
}
