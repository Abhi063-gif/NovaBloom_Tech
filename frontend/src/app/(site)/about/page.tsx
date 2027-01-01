import { JsonLd } from "@/components/JsonLd";
import { AboutLive } from "@/components/live/AboutLive";
import { getList, getTeam } from "@/lib/cms";
import { breadcrumbJsonLd, pageMetadata, teamJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({ title: "About NovaBloom: digital marketing agency in Jalandhar", description: "Meet NovaBloom, the web, SEO and social media agency founded in 2026 in Jalandhar, India. Read our story and values, and see who is on the team.", path: "/about" });

export default async function AboutPage() {
  const [team, tools, values] = await Promise.all([getTeam(), getList("tools"), getList("about-values")]);
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "About", path: "/about" }]), teamJsonLd(team)]} />
      <AboutLive initial={{ team, tools, values }} />
    </>
  );
}
