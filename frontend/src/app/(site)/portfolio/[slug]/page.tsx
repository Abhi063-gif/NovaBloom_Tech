import Image from "next/image";
import { notFound } from "next/navigation";
import { CtaBand } from "@/components/CtaBand";
import { Hero } from "@/components/Hero";
import { JsonLd } from "@/components/JsonLd";
import { Section } from "@/components/Section";
import { Stat } from "@/components/Stat";
import { getProjects } from "@/lib/cms";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

/** The last two words of a long title carry the coral accent, as in the design. */
const accentTitle = (t: string) => { const w = t.split(" "); return w.length < 4 ? t : `${w.slice(0, -2).join(" ")} *${w.slice(-2).join(" ")}*`; };

type Params = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () => (await getProjects()).map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const p = (await getProjects()).find((x) => x.slug === slug);
  if (!p) return {};
  return pageMetadata({ title: `${p.client} case study: ${p.result}`, description: p.ready ? p.summary : `${p.client} case study: ${p.result}. A NovaBloom project.`, path: `/portfolio/${p.slug}`, image: p.cover, noindex: !p.ready });
}

export default async function CaseStudy({ params }: Params) {
  const { slug } = await params;
  const p = (await getProjects()).find((x) => x.slug === slug);
  if (!p) notFound();
  const path = `/portfolio/${p.slug}`;
  // Projects with fewer than four results are filled with real facts about the project so the band is never half empty.
  const facts = [{ value: p.industry, label: "Industry" }, { value: String(p.services.length), label: p.services.length === 1 ? "Service delivered" : "Services delivered" }, { value: p.client, label: "Client" }].filter((x) => x.value);
  const stats = [...p.metrics.map((m) => ({ ...m, fact: false })), ...facts.map((x) => ({ ...x, fact: true }))].slice(0, 4);
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Portfolio", path: "/portfolio" }, { name: p.client, path }])} />
      <Hero tags={[p.industry, ...p.services]} title={accentTitle(p.title)} text={p.summary} image={p.cover} actions={false} compact />
      <Section tone="tint" label="Metrics" className="!py-16">
        <div className="mx-auto grid max-w-[69.5rem] grid-cols-2 gap-6 lg:grid-cols-4" data-stagger>{stats.map((m) => <div key={m.label} className="flex flex-col justify-center rounded-card bg-bg px-4 py-8"><Stat value={m.value} label={m.label} size={m.fact && !/^\d+$/.test(m.value) ? "text-[1.75rem] font-bold leading-[3rem]" : "text-[2.75rem] font-bold leading-[3rem]"} /></div>)}</div>
      </Section>
      <Section label="Story" className="!py-[5.5rem]">
        <div className="mx-auto max-w-[72rem]">
        <div className="grid items-start gap-8 md:grid-cols-2">
          <div className="rounded-hero border border-line p-9" data-reveal><h2 className="!font-sans text-2xl font-semibold leading-8">The challenge</h2><p className="t-body-lg mt-3 text-muted">{p.challenge}</p></div>
          <div className="rounded-hero border border-line p-9" data-reveal><h2 className="!font-sans text-2xl font-semibold leading-8">Our solution</h2><p className="t-body-lg mt-3 text-muted">{p.solution}</p></div>
        </div>
        <div className="relative mt-8 aspect-[1152/440] overflow-hidden rounded-hero" data-reveal><Image src={p.cover} alt={`${p.client} project showcase`} fill sizes="(min-width:1200px) 1152px, 100vw" className="object-cover" loading="lazy" /></div>
        </div>
      </Section>
      {p.quote && (
        <Section tone="tint" label="Testimonial">
          <figure className="mx-auto max-w-3xl text-center" data-reveal><blockquote className="t-quote-lg">“{p.quote.text}”</blockquote><figcaption className="mt-6 text-muted">{p.quote.by}</figcaption></figure>
        </Section>
      )}
      <CtaBand image title="Want *results* like these?" text="Start with a free SEO & AEO audit." primary={{ label: "Get a free audit", href: "/free-audit" }} secondary={null} />
    </>
  );
}
