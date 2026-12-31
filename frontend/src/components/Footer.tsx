import { getProjects, getServices, getSite } from "@/lib/cms";
import { FooterLive } from "./FooterLive";

export async function Footer() {
  const [site, services, projects] = await Promise.all([getSite(), getServices(), getProjects()]);
  return <FooterLive initialSite={site} initialServices={services} initialHasWork={projects.length > 0} />;
}
