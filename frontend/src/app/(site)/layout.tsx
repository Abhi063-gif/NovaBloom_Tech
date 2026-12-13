import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { PageView } from "@/components/PageView";
import { Section } from "@/components/Section";
import { Heading } from "@/components/Heading";
import { getSettings, getSite } from "@/lib/cms";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return (await getSettings()).maintenance_mode === "1" ? { robots: { index: false, follow: false } } : {};
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  if ((await getSettings()).maintenance_mode === "1") {
    const site = await getSite();
    return (
      <main id="main" className="flex min-h-svh items-center bg-navy text-bg">
        <Section tone="bg" label="Maintenance">
          <div className="mx-auto max-w-xl text-center">
            <Heading as="h1" text="We’ll be back soon" className="t-h1" />
            <p className="t-body-lg mt-4 text-muted">NovaBloom is being updated. Email <a className="font-semibold text-blue underline" href={`mailto:${site.email}`}>{site.email}</a> and we’ll get right back to you.</p>
          </div>
        </Section>
      </main>
    );
  }
  return (
    <>
      <Nav />
      <main id="main">{children}</main>
      <Footer />
      <PageView />
    </>
  );
}
