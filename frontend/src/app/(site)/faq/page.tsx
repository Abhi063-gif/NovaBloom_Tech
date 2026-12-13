import { CtaBand } from "@/components/CtaBand";
import { Faq } from "@/components/Faq";
import { Hero } from "@/components/Hero";
import { JsonLd } from "@/components/JsonLd";
import { Section } from "@/components/Section";
import { getFaqGroups } from "@/lib/cms";
import { img } from "@/content/site";
import { breadcrumbJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "FAQ: web development, SEO & AEO and pricing questions", description: "Answers to common questions about timelines, ownership, SEO and AEO results, pricing and contracts at NovaBloom.", path: "/faq" });

export default async function FaqPage() {
  const faqGroups = await getFaqGroups();
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "FAQ", path: "/faq" }]), faqJsonLd(faqGroups.flatMap((g) => g.items))]} />
      <Hero label="FAQ" title="Questions? We’ve got *answers*" text="Everything you need to know before we start working together." image={img.hero} actions={false} compact overlay="bg-navy/75" />
      <Section label="Questions" className="!py-[5.5rem]">
        <div className="space-y-10">
          {faqGroups.filter((g) => g.title !== "Quick answers").map((g, gi) => (<div key={g.title}><h2 className="mx-auto mb-3 max-w-[51.25rem] !font-sans text-[1.375rem] font-semibold leading-8">{g.title}</h2><Faq items={g.items} list defaultOpen={gi === 0 ? 0 : undefined} /></div>))}
        </div>
      </Section>
      <CtaBand image title="Still have *questions?*" text="Our team replies within one business day." primary={{ label: "Contact us", href: "/contact" }} secondary={null} />
    </>
  );
}
