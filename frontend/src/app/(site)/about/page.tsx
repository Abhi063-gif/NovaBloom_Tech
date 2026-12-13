import Image from "next/image";
import { CtaBand } from "@/components/CtaBand";
import { Hero } from "@/components/Hero";
import { Heading, SectionHeader } from "@/components/Heading";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { Section } from "@/components/Section";
import { about } from "@/content/company";
import { img } from "@/content/site";
import { getList, getTeam } from "@/lib/cms";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "About NovaBloom: the team behind the bloom", description: "NovaBloom gives small and mid-sized businesses web, search and social firepower from one accountable team. Meet our values and people.", path: "/about", image: img.team });

const valueIcons = ["check", "sparkle", "heart", "chart"];
// Face crops of the single team photo, used until each person has their own photo in the admin panel.
const crops = ["27% 62%", "52% 30%", "70% 42%", "96% 40%"];

export default async function AboutPage() {
  const [team, tools, values] = await Promise.all([getTeam(), getList("tools"), getList("about-values")]);
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "About", path: "/about" }])} />
      <Hero label={about.hero.label} title={about.hero.title} text={about.hero.text} image={img.hero} actions={false} />
      <Section label="Our story">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-24">
          <div data-reveal><p className="t-label mb-3 text-blue">{about.story.label}</p><Heading text={about.story.title} className="t-h2" /><p className="t-body-lg mt-4 text-muted">{about.story.text}</p></div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-hero" data-reveal><Image src={img.team} alt="The NovaBloom team working around a table" fill sizes="(min-width:1024px) 560px, 100vw" className="object-cover" /></div>
        </div>
      </Section>
      <Section tone="tint" label="Mission and values">
        <SectionHeader label={about.values.label} title={about.values.title} />
        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4" data-stagger>
          {values.map((v, i) => <li key={v.title} className="card card-lift !p-7"><span className="inline-flex size-12 items-center justify-center rounded-input bg-tint text-blue"><Icon name={valueIcons[i % valueIcons.length] ?? "check"} size={22} /></span><h3 className="mt-4">{v.title}</h3><p className="mt-2 text-[0.9375rem] leading-6 text-muted">{v.text}</p></li>)}
        </ul>
      </Section>
      {team.length > 0 && <Section label="Team">
        <SectionHeader label={about.team.label} title={about.team.title} />
        <ul className="mt-14 grid grid-cols-2 gap-6 lg:grid-cols-4" data-stagger>
          {team.map((m, i) => (
            <li key={i} className="card !p-7 text-center">
              <div className="relative mx-auto size-[7.5rem] overflow-hidden rounded-pill bg-tint"><Image src={m.photo || about.team.image} alt="" fill sizes="120px" className="object-cover" style={m.photo ? undefined : { transform: "scale(2.6)", transformOrigin: crops[i % crops.length] }} loading="lazy" /></div>
              <h3 className="mt-5">{m.name}</h3><p className="mt-2 text-[0.9375rem] leading-6 text-muted">{m.role}</p>
            </li>
          ))}
        </ul>
      </Section>}
      {tools.length > 0 && <Section tone="tint" label="Tools and certifications" className="!py-14">
        <p className="t-label text-center text-blue" data-reveal>{about.tools.label}</p>
        <ul className="mt-8 flex flex-wrap justify-center gap-3" data-stagger>{tools.map((t) => <li key={t.title} className="chip !cursor-default !border-line bg-bg !text-muted">{t.title}</li>)}</ul>
      </Section>}
      <CtaBand title={about.cta.title} text={about.cta.text} />
    </>
  );
}
