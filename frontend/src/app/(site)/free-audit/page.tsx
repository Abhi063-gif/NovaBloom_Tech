import { CtaBand } from "@/components/CtaBand";
import { Hero } from "@/components/Hero";
import { JsonLd } from "@/components/JsonLd";
import { Section } from "@/components/Section";
import { AuditForm } from "@/components/forms";
import { img } from "@/content/site";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Free SEO & AEO audit: see how you rank in search and AI answers", description: "Get a free SEO & AEO audit in minutes: technical SEO score, Core Web Vitals check, AI visibility review and your top 5 quick wins.", path: "/free-audit" });

export default async function FreeAuditPage({ searchParams }: { searchParams: Promise<{ url?: string; email?: string }> }) {
  const q = await searchParams;
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Free audit", path: "/free-audit" }])} />
      <Hero label="Free audit" title="Get a free SEO & AEO *audit*" text="See how your website ranks in search and AI answers — in minutes." image={img.hero} actions={false} compact overlay="bg-navy/75" />
      <Section label="Audit request" className="!py-[5.5rem]">
        <div className="mx-auto grid max-w-[71.75rem] items-start gap-12 lg:grid-cols-[35rem_1fr]">
          <div className="card !rounded-hero !p-9" data-reveal><h2 className="!font-sans text-[1.75rem] font-semibold leading-9">Request your audit</h2><div className="mt-2"><AuditForm defaults={{ url: q.url, email: q.email }} /></div></div>
          <div className="rounded-hero bg-tint p-9" data-reveal>
            <h2 className="!font-sans text-[1.75rem] font-semibold leading-9">What you’ll get</h2>
            <ul className="mt-5 space-y-[1.875rem] text-lg">{["Technical SEO score", "Core Web Vitals check", "AEO / AI visibility review", "Top 5 quick wins to act on", "A free 20-minute walkthrough call"].map((i) => <li key={i} className="flex items-center gap-4"><span className="flex size-6 shrink-0 items-center justify-center rounded-pill bg-bg" aria-hidden="true"><span className="size-2 rounded-pill bg-coral" /></span>{i}</li>)}</ul>
          </div>
        </div>
      </Section>
      <CtaBand image title="Ready to *bloom?*" text="No credit card. No lock-in. Just clear next steps." primary={{ label: "Get my free audit", href: "#main" }} secondary={null} />
    </>
  );
}
