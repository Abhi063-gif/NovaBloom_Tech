import { getServices, getSite } from "@/lib/cms";
import { FooterLive } from "./FooterLive";

export async function Footer() {
  const [site, services] = await Promise.all([getSite(), getServices()]);
  return <FooterLive initialSite={site} initialServices={services} />;
}
