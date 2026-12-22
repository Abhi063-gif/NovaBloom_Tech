import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { PageView } from "@/components/PageView";
import { SiteChrome } from "@/components/SiteChrome";
import { getSettings, getSite } from "@/lib/cms";

export async function generateMetadata(): Promise<Metadata> {
  return (await getSettings()).maintenance_mode === "1" ? { robots: { index: false, follow: false } } : {};
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, site] = await Promise.all([getSettings(), getSite()]);
  return (
    <SiteChrome initialMaintenance={settings.maintenance_mode === "1"} initialSite={site} nav={<Nav />} footer={<Footer />} tracker={<PageView />}>
      {children}
    </SiteChrome>
  );
}
