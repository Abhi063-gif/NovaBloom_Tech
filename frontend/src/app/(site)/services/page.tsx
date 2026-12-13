import { CtaBand } from "@/components/CtaBand";
import { Faq } from "@/components/Faq";
import { Hero } from "@/components/Hero";
import { SectionHeader } from "@/components/Heading";
import { JsonLd } from "@/components/JsonLd";
import { Section } from "@/components/Section";
import { PackageCards } from "@/components/blocks";
import { ServiceSelector } from "@/components/interactive";
import { img } from "@/content/site";
import { servicesIndex as s } from "@/content/services";
import { getFaqs, getPricing, getServices } from "@/lib/cms";
import { breadcrumbJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Digital marketing services: web, SEO & AEO, social media",
  description: "Web development, SEO & AEO and social media management from one accountable team. Choose one service or bundle all three with Launch, Grow and Bloom 360.",
  path: "/services",
});

const serviceIcon: Record<string, string> = { web: "code", seo: "search", social: "heart" };
const shortName: Record<string, string> = { social: "Social Media" };

export default async function ServicesPage() {
  const [services, pricing, faqs] = await Promise.all([getServices(), getPricing(), getFaqs(true)]);
  const quickFaq = faqs.map((f) => f.item);
  const cards = services.map((d) => ({ key: d.key === "custom" ? d.slug : d.key, t: d.name, d: d.hero.text, href: `/services/${d.slug}`, icon: serviceIcon[d.key] ?? "layers" }));
  const bundles = (pricing.Bundles ?? []).map((b) => ({ ...b, d: b.period, price: undefined, cta: "See pricing", href: "/pricing" }));
  const rows: [string, string[]][] = [["Best for", services.map((d) => d.bestFor)], ["Billing", services.map((d) => d.billing)], ["Typical timeline", services.map((d) => d.timeline)]];
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Services", path: "/services" }]), faqJsonLd(quickFaq)]} />
      <Hero label={s.hero.label} title={s.hero.title} text={s.hero.text} image={img.hero} />
      <ServiceSelector chips={s.selector.chips} items={cards} find={{ label: s.selector.label, title: s.selector.title, note: s.selector.note }} growth={s.growth} />
      {services.length > 1 && <Section label="Compare">
        <SectionHeader label={s.compare.label} title={s.compare.title} />
        <div className="mt-14 overflow-x-auto rounded-card border border-line bg-bg" data-reveal>
          <table className="w-full min-w-[640px] table-fixed text-left">
            <caption className="sr-only">Comparison of our services</caption>
            <thead className="bg-tint"><tr><td className="w-1/4 px-6 py-[1.0625rem]" />{services.map((d) => <th key={d.slug} scope="col" className="t-label w-1/4 px-6 py-[1.0625rem] text-blue">{shortName[d.key] ?? d.name}</th>)}</tr></thead>
            <tbody>{rows.map(([label, cells]) => <tr key={label} className="border-t border-line"><th scope="row" className="px-6 py-[1.125rem] font-normal">{label}</th>{cells.map((c, i) => <td key={`${label}-${i}`} className="px-6 py-[1.125rem]">{c || "—"}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </Section>}
      {bundles.length > 0 && <Section tone="tint" id="bundles" label="Bundles">
        <SectionHeader label={s.bundles.label} title={s.bundles.title} />
        <PackageCards items={bundles} plain />
      </Section>}
      <Section label="FAQ">
        <SectionHeader label="FAQ" title="Questions, *answered*" />
        <div className="mt-14"><Faq items={quickFaq} openAll /></div>
      </Section>
      <CtaBand title={s.cta.title} text={s.cta.text} />
    </>
  );
}
