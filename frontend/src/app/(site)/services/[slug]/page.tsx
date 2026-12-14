import Image from "next/image";
import { notFound } from "next/navigation";
import { CtaBand } from "@/components/CtaBand";
import { Faq } from "@/components/Faq";
import { Hero } from "@/components/Hero";
import { Heading, SectionHeader } from "@/components/Heading";
import { JsonLd } from "@/components/JsonLd";
import { Section } from "@/components/Section";
import { Stat } from "@/components/Stat";
import { CheckList, Offerings, PackageCards } from "@/components/blocks";
import { BeforeAfter, MiniAudit } from "@/components/interactive";
import { img } from "@/content/site";
import { seoExtras, socialExtras, webExtras } from "@/content/services";
import { getFaqs, getList, getPricing, getServices } from "@/lib/cms";
import { serviceCopy } from "@/content/services";
import { breadcrumbJsonLd, faqJsonLd, pageMetadata, serviceJsonLd } from "@/lib/seo";

type Params = { params: Promise<{ slug: string }> };

export const generateStaticParams = async () => (await getServices()).map(({ slug }) => ({ slug }));

const find = async (params: Params["params"]) => {
  const slug = (await params).slug;
  return (await getServices()).find((d) => d.slug === slug);
};

export async function generateMetadata({ params }: Params) {
  const d = await find(params);
  if (!d) return {};
  return pageMetadata({ title: d.metaTitle, description: d.metaDescription, path: `/services/${d.slug}`, image: d.image });
}

export default async function ServicePage({ params }: Params) {
  const d = await find(params);
  if (!d) notFound();
  const path = `/services/${d.slug}`;
  const [faqs, pricing, stack, timeline, platforms, calendar] = await Promise.all([getFaqs(true), getPricing(), getList("stack"), getList("timeline"), getList("platforms"), getList("calendar")]);
  const quickFaq = faqs.map((f) => f.item);
  const plans = pricing[d.priceGroup] ?? [];
  return (
    <>
      <JsonLd data={[serviceJsonLd(d.name, d.metaDescription, path), breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Services", path: "/services" }, { name: d.name, path }]), faqJsonLd(quickFaq)]} />
      <Hero label={d.hero.label} title={d.hero.title} text={d.hero.text} image={d.image} />

      {d.key === "seo" && (
        <Section tone="tint" label="SEO vs AEO">
          <SectionHeader label={seoExtras.diff.label} title={seoExtras.diff.title} />
          <div className="mt-12 grid gap-6 md:grid-cols-2" data-stagger>
            {seoExtras.diff.items.map((i) => (
              <article key={i.tag} className="card card-lift"><p className="t-label text-blue">{i.tag}</p><h3 className="mt-3">{i.t}</h3><p className="t-small mt-3 text-muted">{i.d}</p></article>
            ))}
          </div>
        </Section>
      )}

      <Section tone="bg" label="Offerings">
        <SectionHeader label={d.offerings.label} title={d.offerings.title} />
        <Offerings light items={d.offerings.items} />
      </Section>

      {plans.length > 0 && (
        <Section tone="tint" label="Packages">
          <SectionHeader label={serviceCopy[d.key].pricing.label} title={serviceCopy[d.key].pricing.title} text="Prices in INR, excluding 18% GST." />
          <PackageCards items={plans.map((p) => ({ ...p, price: p.price, d: p.period, href: "/contact" }))} />
        </Section>
      )}

      {d.key === "web" && (
        <>
          {stack.length > 0 && <Section tone="navy" image={img.wave} label="Tech stack">
            <SectionHeader dark label={webExtras.stack.label} title={webExtras.stack.title} />
            <ul className="mt-12 grid grid-cols-2 gap-6 md:grid-cols-4" data-stagger>
              {stack.map((t) => <li key={t.title} className="rounded-card border border-bg/15 bg-bg/5 py-8 text-center text-xl font-semibold backdrop-blur-sm">{t.title}</li>)}
            </ul>
          </Section>}
          {timeline.length > 0 && <Section tone="bg" label="Process timeline">
            <SectionHeader label={webExtras.timeline.label} title={webExtras.timeline.title} />
            <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-5" data-stagger>
              {timeline.map((x) => <li key={x.title} className="card text-center"><p className="text-xl font-bold text-coral">{x.title}</p><p className="mt-2 font-semibold">{x.text}</p></li>)}
            </ol>
          </Section>}
          <Section tone="tint" label="Performance promise">
            <div className="grid items-center gap-12 lg:grid-cols-2">
              <div data-reveal>
                <p className="t-label mb-4 text-blue">{webExtras.perf.label}</p>
                <Heading text={webExtras.perf.title} className="t-h2" />
                <p className="t-body-lg mt-4 text-muted">{webExtras.perf.text}</p>
                <div className="mt-8"><CheckList items={webExtras.perf.points} /></div>
              </div>
              <div className="relative aspect-4/3 overflow-hidden rounded-hero shadow-soft" data-reveal>
                <Image src={img.web} alt="A laptop showing a fast, high-scoring website" fill sizes="(min-width:1024px) 588px, 100vw" className="object-cover" loading="lazy" />
              </div>
            </div>
          </Section>
        </>
      )}

      {d.key === "seo" && (
        <>
          <Section tone="bg" label="Free mini audit">
            <div className="grid items-center gap-12 lg:grid-cols-2">
              <div data-reveal><p className="t-label mb-4 text-blue">{seoExtras.audit.label}</p><Heading text={seoExtras.audit.title} className="t-h2" /><p className="t-body-lg mt-4 text-muted">{seoExtras.audit.text}</p></div>
              <MiniAudit />
            </div>
          </Section>
          <Section tone="navy" image={img.wave} label="Sample report">
            <div className="grid items-center gap-12 lg:grid-cols-2">
              <div data-reveal><p className="t-label mb-4 text-sky">{seoExtras.sample.label}</p><Heading text={seoExtras.sample.title} className="t-h2" /><p className="t-body-lg mt-4 text-line">{seoExtras.sample.text}</p></div>
              <div className="relative aspect-4/3 overflow-hidden rounded-hero shadow-soft" data-reveal>
                <Image src={img.seo} alt="A magnifying glass over a rising SEO performance chart" fill sizes="(min-width:1024px) 588px, 100vw" className="object-cover" loading="lazy" />
              </div>
            </div>
          </Section>
        </>
      )}

      {d.key === "social" && (
        <>
          {platforms.length > 0 && <Section tone="bg" label="Platforms">
            <SectionHeader label={socialExtras.platforms.label} title={socialExtras.platforms.title} />
            <ul className="mt-10 flex flex-wrap justify-center gap-3">{platforms.map((p) => <li key={p.title} className="chip cursor-default! bg-bg">{p.title}</li>)}</ul>
          </Section>}
          <Section tone="tint" label="Before and after">
            <div className="grid items-center gap-12 lg:grid-cols-2">
              <div data-reveal><p className="t-label mb-4 text-blue">{socialExtras.feed.label}</p><Heading text={socialExtras.feed.title} className="t-h2" /><p className="t-body-lg mt-4 text-muted">{socialExtras.feed.text}</p><div className="mt-8"><CheckList items={socialExtras.feed.points} /></div></div>
              <BeforeAfter src={img.social} />
            </div>
          </Section>
          {calendar.length > 0 && <Section tone="bg" label="Content calendar">
            <SectionHeader label={socialExtras.calendar.label} title={socialExtras.calendar.title} />
            <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5" data-stagger>
              {calendar.map((x) => <li key={x.title} className="card text-center"><p className="t-label text-blue">{x.title}</p><p className="mt-2 text-xl font-semibold">{x.text}</p></li>)}
            </ul>
          </Section>}
        </>
      )}

      {d.stats.items.length > 0 && (
        d.key === "seo" ? (
          <Section tone="bg" label="Results">
            <SectionHeader pill bold label={d.stats.label} title={d.stats.title} />
            <div className="mt-12 grid grid-cols-2 gap-6 lg:grid-cols-4" data-stagger>
              {d.stats.items.map((s) => (
                <div key={s.label} className="card card-lift bg-tint/60 p-8! text-center">
                  <span className="mx-auto mb-4 block h-1 w-10 rounded-pill bg-blue" aria-hidden="true" />
                  <Stat value={s.value} label={s.label} size="t-stat-xl" />
                </div>
              ))}
            </div>
          </Section>
        ) : (
          <Section tone="navy" image={img.wave} label="Results">
            <SectionHeader dark label={d.stats.label} title={d.stats.title} />
            <div className="mt-12 grid grid-cols-2 gap-8 lg:grid-cols-4" data-stagger>{d.stats.items.map((s) => <Stat key={s.label} value={s.value} label={s.label} dark size="t-stat-xl" />)}</div>
          </Section>
        )
      )}

      <Section tone="tint" label="FAQ">
        <SectionHeader label="FAQ" title="Questions, answered" />
        <div className="mt-12"><Faq items={quickFaq} /></div>
      </Section>
      <CtaBand title={d.cta.title} text={d.cta.text} />
    </>
  );
}
