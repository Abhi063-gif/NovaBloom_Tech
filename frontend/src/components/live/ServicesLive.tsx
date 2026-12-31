"use client";

import Image from "next/image";
import { CtaBand } from "@/components/CtaBand";
import { Faq } from "@/components/Faq";
import { Heading, SectionHeader } from "@/components/Heading";
import { Hero } from "@/components/Hero";
import { useLiveCms } from "@/components/LiveCms";
import { Section } from "@/components/Section";
import { Stat } from "@/components/Stat";
import { CheckList, Offerings, PackageCards } from "@/components/blocks";
import { BeforeAfter, MiniAudit, ServiceSelector } from "@/components/interactive";
import type { Tier } from "@/content/company";
import type { FaqItem } from "@/content/faq";
import { seoExtras, serviceCopy, servicesIndex as s, socialExtras, webExtras, type ServicePageData } from "@/content/services";
import { img } from "@/content/site";
import { mapFaqs, mapList, mapPricing, mapServiceFaqs, mapServices } from "@/lib/cmsTransform";

const serviceIcon: Record<string, string> = { web: "code", seo: "search", social: "heart", brand: "palette" };
const shortName: Record<string, string> = { social: "Social Media", brand: "Brand Kit" };

interface ServicesIndexLiveProps {
  initial: {
    services: ServicePageData[];
    bundles: Tier[];
    quickFaq: FaqItem[];
  };
}

export function ServicesIndexLive({ initial }: ServicesIndexLiveProps) {
  const live = useLiveCms();
  const services = live ? mapServices(live) : initial.services;
  const quickFaq = live ? mapFaqs(live, true).map((f) => f.item) : initial.quickFaq;
  const rawBundles = live ? (mapPricing(live).Bundles ?? []) : initial.bundles;

  const cards = services.map((d) => ({
    key: d.key === "custom" ? d.slug : d.key,
    t: d.name,
    d: d.hero.text,
    href: `/services/${d.slug}`,
    icon: serviceIcon[d.key] ?? "layers",
  }));
  const bundles = rawBundles.map((b) => ({ ...b, d: b.period, price: undefined, cta: "See pricing", href: "/pricing" }));
  const rows: [string, string[]][] = [
    ["Best for", services.map((d) => d.bestFor)],
    ["Billing", services.map((d) => d.billing)],
    ["Typical timeline", services.map((d) => d.timeline)],
  ];

  return (
    <>
      <Hero label={s.hero.label} title={s.hero.title} text={s.hero.text} image={img.hero} />
      <ServiceSelector chips={s.selector.chips} items={cards} find={{ label: s.selector.label, title: s.selector.title, note: s.selector.note }} growth={s.growth} />
      {services.length > 1 && <Section label="Compare">
        <SectionHeader label={s.compare.label} title={s.compare.title} />
        <div className="mt-14 overflow-x-auto max-md:mt-9 rounded-card border border-line bg-bg" data-reveal>
          <table className="w-full min-w-[860px] table-fixed text-left">
            <caption className="sr-only">Comparison of our services</caption>
            <thead className="bg-tint"><tr><td className="w-44 px-6 py-4.25" />{services.map((d) => <th key={d.slug} scope="col" className="t-label px-6 py-4.25 text-blue">{shortName[d.key] ?? d.name}</th>)}</tr></thead>
            <tbody>{rows.map(([label, cells]) => <tr key={label} className="border-t border-line"><th scope="row" className="px-6 py-4.5 align-top font-normal">{label}</th>{cells.map((c, i) => <td key={`${label}-${i}`} className="px-6 py-4.5 align-top">{c || "—"}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </Section>}
      {bundles.length > 0 && <Section tone="tint" id="bundles" label="Bundles">
        <SectionHeader label={s.bundles.label} title={s.bundles.title} />
        <PackageCards items={bundles} plain />
      </Section>}
      <Section label="FAQ">
        <SectionHeader label="FAQ" title="Questions, *answered*" />
        <div className="mt-14 max-md:mt-9"><Faq items={quickFaq} openAll /></div>
      </Section>
      <CtaBand title={s.cta.title} text={s.cta.text} />
    </>
  );
}

interface ServiceDetailLiveProps {
  slug: string;
  initial: {
    d: ServicePageData;
    plans: Tier[];
    faq: FaqItem[];
    stack: { title: string; text: string }[];
    timeline: { title: string; text: string }[];
    platforms: { title: string; text: string }[];
    calendar: { title: string; text: string }[];
  };
}

export function ServiceDetailLive({ slug, initial }: ServiceDetailLiveProps) {
  const live = useLiveCms();
  const d = live ? (mapServices(live).find((x) => x.slug === slug) ?? initial.d) : initial.d;
  const plans = live ? (mapPricing(live)[d.priceGroup] ?? []) : initial.plans;
  const faq = live ? mapServiceFaqs(live, d.key) : initial.faq;
  const stack = live ? mapList(live, "stack") : initial.stack;
  const timeline = live ? mapList(live, "timeline") : initial.timeline;
  const platforms = live ? mapList(live, "platforms") : initial.platforms;
  const calendar = live ? mapList(live, "calendar") : initial.calendar;
  const pricingCopy = serviceCopy[d.key]?.pricing ?? { label: "Packages", title: d.name };

  return (
    <>
      <Hero label={d.hero.label} title={d.hero.title} text={d.hero.text} image={d.image} overlay={d.key === "brand" ? "bg-navy/80" : undefined} />

      {d.key === "seo" && (
        <Section tone="tint" label="SEO vs AEO">
          <SectionHeader label={seoExtras.diff.label} title={seoExtras.diff.title} />
          <div className="mt-12 grid gap-6 max-md:mt-9 max-md:gap-4 md:grid-cols-2" data-stagger>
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
          <SectionHeader label={pricingCopy.label} title={pricingCopy.title} text="Prices in INR, excluding 18% GST." />
          <PackageCards items={plans.map((p) => ({ ...p, price: p.price, d: p.period, href: "/contact" }))} />
        </Section>
      )}

      {d.key === "web" && (
        <>
          {stack.length > 0 && <Section tone="navy" image={img.wave} label="Tech stack">
            <SectionHeader dark label={webExtras.stack.label} title={webExtras.stack.title} />
            <ul className="mt-12 grid grid-cols-2 gap-6 max-md:mt-9 max-md:gap-3 md:grid-cols-4" data-stagger>
              {stack.map((t) => <li key={t.title} className="rounded-card border border-bg/15 bg-bg/5 py-8 text-center text-xl max-md:py-5 max-md:text-base font-semibold backdrop-blur-sm">{t.title}</li>)}
            </ul>
          </Section>}
          {timeline.length > 0 && <Section tone="bg" label="Process timeline">
            <SectionHeader label={webExtras.timeline.label} title={webExtras.timeline.title} />
            <ol className="mt-12 grid gap-6 max-md:mt-9 max-md:gap-3 sm:grid-cols-2 lg:grid-cols-5" data-stagger>
              {timeline.map((x) => <li key={x.title} className="card text-center max-sm:flex max-sm:items-center max-sm:justify-between max-sm:gap-4 max-sm:px-5! max-sm:py-4!"><p className="text-xl font-bold text-coral">{x.title}</p><p className="mt-2 font-semibold max-sm:mt-0 max-sm:text-right">{x.text}</p></li>)}
            </ol>
          </Section>}
          <Section tone="tint" label="Performance promise">
            <div className="grid items-center gap-12 max-md:gap-8 lg:grid-cols-2">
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
            <div className="grid items-center gap-12 max-md:gap-8 lg:grid-cols-2">
              <div data-reveal><p className="t-label mb-4 text-blue">{seoExtras.audit.label}</p><Heading text={seoExtras.audit.title} className="t-h2" /><p className="t-body-lg mt-4 text-muted">{seoExtras.audit.text}</p></div>
              <MiniAudit />
            </div>
          </Section>
          <Section tone="navy" image={img.wave} label="Sample report">
            <div className="grid items-center gap-12 max-md:gap-8 lg:grid-cols-2">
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
            <div className="grid items-center gap-12 max-md:gap-8 lg:grid-cols-2">
              <div data-reveal><p className="t-label mb-4 text-blue">{socialExtras.feed.label}</p><Heading text={socialExtras.feed.title} className="t-h2" /><p className="t-body-lg mt-4 text-muted">{socialExtras.feed.text}</p><div className="mt-8"><CheckList items={socialExtras.feed.points} /></div></div>
              <BeforeAfter src={img.social} />
            </div>
          </Section>
          {calendar.length > 0 && <Section tone="bg" label="Content calendar">
            <SectionHeader label={socialExtras.calendar.label} title={socialExtras.calendar.title} />
            <ul className="mt-12 grid gap-4 max-md:mt-9 max-md:gap-3 sm:grid-cols-2 lg:grid-cols-5" data-stagger>
              {calendar.map((x) => <li key={x.title} className="card text-center max-sm:flex max-sm:items-center max-sm:justify-between max-sm:gap-4 max-sm:px-5! max-sm:py-4!"><p className="t-label text-blue">{x.title}</p><p className="mt-2 text-xl font-semibold max-sm:mt-0 max-sm:text-right max-sm:text-lg">{x.text}</p></li>)}
            </ul>
          </Section>}
        </>
      )}

      {d.stats.items.length > 0 && (
        d.key === "seo" ? (
          <Section tone="bg" label="Results">
            <SectionHeader pill bold label={d.stats.label} title={d.stats.title} />
            <div className="mt-12 grid grid-cols-2 gap-6 max-md:mt-9 max-md:gap-3 lg:grid-cols-4" data-stagger>
              {d.stats.items.map((s) => (
                <div key={s.label} className="card card-lift bg-tint/60 p-8! text-center max-md:p-5!">
                  <span className="mx-auto mb-4 block h-1 w-10 rounded-pill bg-blue" aria-hidden="true" />
                  <Stat value={s.value} label={s.label} size="t-stat-xl" />
                </div>
              ))}
            </div>
          </Section>
        ) : (
          <Section tone="navy" image={img.wave} label="Results">
            <SectionHeader dark label={d.stats.label} title={d.stats.title} />
            <div className="mt-12 grid grid-cols-2 gap-8 max-md:mt-9 lg:grid-cols-4" data-stagger>{d.stats.items.map((s) => <Stat key={s.label} value={s.value} label={s.label} dark size="t-stat-xl" />)}</div>
          </Section>
        )
      )}

      <Section tone={d.key === "web" && !d.stats.items.length ? "bg" : "tint"} label="FAQ">
        <SectionHeader label="FAQ" title="Questions, answered" />
        <div className="mt-12 max-md:mt-9"><Faq items={faq} /></div>
      </Section>
      <CtaBand title={d.cta.title} text={d.cta.text} />
    </>
  );
}
