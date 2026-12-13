import { Button } from "@/components/Button";
import { CtaBand } from "@/components/CtaBand";
import { Hero } from "@/components/Hero";
import { Heading } from "@/components/Heading";
import { JsonLd } from "@/components/JsonLd";
import { Section } from "@/components/Section";
import { careers } from "@/content/company";
import { img } from "@/content/site";
import { getJobs, getList } from "@/lib/cms";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Careers: join a small, senior marketing and web team", description: "Open roles at NovaBloom: senior web developer, SEO & AEO strategist, social media manager and content writer. Remote-friendly with real ownership.", path: "/careers" });

export default async function CareersPage() {
  const [jobs, perks] = await Promise.all([getJobs(), getList("careers-values")]);
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Careers", path: "/careers" }])} />
      <Hero label={careers.hero.label} title={careers.hero.title} text={careers.hero.text} image={img.team} actions={false} compact overlay="bg-navy/70">
        <div className="mt-8"><Button href="#roles">See open roles</Button></div>
      </Hero>
      <Section label="Why NovaBloom">
        <div className="text-center" data-reveal><Heading text={careers.values.title} className="t-h2" /></div>
        <ul className="mx-auto mt-14 grid max-w-[71.25rem] gap-5 sm:grid-cols-2 lg:grid-cols-4" data-stagger>{perks.map((v) => <li key={v.title} className="card card-lift !p-7"><h3>{v.title}</h3><p className="mt-3 text-[0.9375rem] leading-6 text-muted">{v.text}</p></li>)}</ul>
      </Section>
      <Section tone="tint" id="roles" label="Open roles">
        <div className="text-center" data-reveal><Heading text={careers.roles.title} className="t-h2" /></div>
        <ul className="mx-auto mt-6 max-w-[56.25rem] space-y-3" data-stagger>
          {jobs.map((r) => (
            <li key={r.title} className="card card-lift flex flex-wrap items-center justify-between gap-4 !border-transparent !px-7 !py-6"><div><h3>{r.title}</h3><p className="t-small text-muted">{r.details}</p></div><Button href="/contact" variant="ghost">Apply</Button></li>
          ))}
          {jobs.length === 0 && <li className="text-center text-muted">No open roles right now. Send us your portfolio and we will keep it on file.</li>}
        </ul>
      </Section>
      <CtaBand image title={careers.cta.title} text={careers.cta.text} primary={{ label: careers.cta.button, href: "/contact" }} secondary={null} />
    </>
  );
}
