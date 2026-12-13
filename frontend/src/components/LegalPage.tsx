import { Hero } from "./Hero";
import { JsonLd } from "./JsonLd";
import { Section } from "./Section";
import type { LegalDoc } from "@/content/legal";
import { img } from "@/content/site";
import { breadcrumbJsonLd } from "@/lib/seo";

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export function LegalPage({ doc, path }: { doc: LegalDoc; path: string }) {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: doc.title, path }])} />
      <Hero label="Legal" title={doc.title.replace(/^(\S+)/, "*$1*")} text={doc.text} image={img.wave} actions={false} compact />
      <Section label={doc.title} className="!py-[4.5rem]">
        <div className="mx-auto grid max-w-[68rem] gap-12 lg:grid-cols-[16.25rem_1fr]">
          <nav aria-label="On this page" className="rounded-hero bg-tint p-6 lg:sticky lg:top-28 lg:self-start"><p className="t-label mb-3 text-blue">On this page</p><ul className="space-y-2.5">{doc.sections.map((s) => <li key={s.h}><a href={`#${slugify(s.h)}`} className="text-[0.9375rem] leading-6 text-navy hover:text-blue">{s.h}</a></li>)}</ul></nav>
          <div className="space-y-5">{doc.sections.map((s) => <section key={s.h} id={slugify(s.h)} className="scroll-mt-28"><h2 className="!font-sans text-2xl font-semibold leading-8">{s.h}</h2><p className="t-body-lg mt-4 text-muted">{s.p}</p></section>)}</div>
        </div>
      </Section>
    </>
  );
}
