"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/Button";
import { CategoryChips } from "@/components/CategoryChips";
import { CtaBand } from "@/components/CtaBand";
import { EmptyState } from "@/components/EmptyState";
import { Faq } from "@/components/Faq";
import { Heading, SectionHeader } from "@/components/Heading";
import { Hero } from "@/components/Hero";
import { useLiveCms } from "@/components/LiveCms";
import { Section } from "@/components/Section";
import { Stat } from "@/components/Stat";
import { PostCard } from "@/components/blocks";
import { ContactForm } from "@/components/forms";
import { CostEstimator, PortfolioGrid, PricingTabs } from "@/components/interactive";
import type { Post } from "@/content/blog";
import { careers, pricing, type Tier } from "@/content/company";
import type { FaqItem } from "@/content/faq";
import { img, site as siteContent } from "@/content/site";
import type { Project } from "@/content/work";
import { mapFaqGroups, mapFaqs, mapJobs, mapList, mapPosts, mapPricing, mapProjects, mapServices, mapSite } from "@/lib/cmsTransform";

const accentTitle = (t: string) => {
  const w = t.split(" ");
  return w.length < 4 ? t : `${w.slice(0, -2).join(" ")} *${w.slice(-2).join(" ")}*`;
};

const LINK = /\[([^\]]+)\]\((\/[^)\s]*|https:\/\/[^)\s]+)\)/g;

/** Article text with [words](/page) links turned into real links. */
function RichText({ text }: { text: string }) {
  const parts = text.split(LINK);
  return parts.map((part, i) => {
    if (i % 3 === 0) return part;
    if (i % 3 === 2) return null;
    const href = parts[i + 1] ?? "/";
    const className = "font-semibold text-blue underline underline-offset-4 hover:text-navy";
    return href.startsWith("/") ? <Link key={i} href={href} className={className}>{part}</Link> : <a key={i} href={href} target="_blank" rel="noopener noreferrer" className={className}>{part}</a>;
  });
}

const numbers = (list: string) => list.split(";").map((x) => x.trim()).filter(Boolean);
const firstNumber = (list: string) => numbers(list)[0] ?? "";

export function PricingLive({ initial }: { initial: { tiers: Record<string, Tier[]>; quickFaq: FaqItem[] } }) {
  const live = useLiveCms();
  const tiers = live ? mapPricing(live) : initial.tiers;
  const quickFaq = live ? mapFaqs(live, true).map((f) => f.item) : initial.quickFaq;

  return (
    <>
      <Hero label={pricing.hero.label} title={pricing.hero.title} text={pricing.hero.text} image={img.wave} actions={false} />
      <Section label="Pricing tiers" className="py-18! max-md:py-14!"><PricingTabs tiers={tiers} /><p className="t-small mt-8 text-center text-muted">All prices are in Indian rupees and exclude 18% GST. Retainers run on a 3-month minimum; ad spend is billed at actuals.</p></Section>
      <Section tone="tint" label="Cost estimator"><SectionHeader label="Cost estimator" title="Project cost *estimator*" /><CostEstimator /></Section>
      <Section label="FAQ"><SectionHeader label="FAQ" title="Questions, *answered*" /><div className="mt-14 max-md:mt-9"><Faq items={quickFaq} openAll /></div></Section>
    </>
  );
}

export function PortfolioLive({ initialProjects }: { initialProjects: Project[] }) {
  const live = useLiveCms();
  const projects = live ? mapProjects(live) : initialProjects;

  return (
    <>
      <Hero label="Portfolio" title="Work that delivers" text="Filter case studies by service and industry." image={img.wave} actions={false} />
      <Section label="Projects" className="py-16! max-md:py-12!">{projects.length ? <PortfolioGrid projects={projects} /> : <EmptyState title="Case studies are on the way" text="We will publish our projects here as they go live. Until then, tell us about yours." action={{ label: "Start a project", href: "/contact" }} />}</Section>
      {projects.length > 0 && <CtaBand title="Want results *like these?*" text="Start a similar project with us." />}
    </>
  );
}

export function CaseStudyLive({ slug, initialProject }: { slug: string; initialProject: Project }) {
  const live = useLiveCms();
  const p = live ? (mapProjects(live).find((x) => x.slug === slug) ?? initialProject) : initialProject;
  const facts = [{ value: p.industry, label: "Industry" }, { value: String(p.services.length), label: p.services.length === 1 ? "Service delivered" : "Services delivered" }, { value: p.client, label: "Client" }].filter((x) => x.value);
  const stats = [...p.metrics.map((m) => ({ ...m, fact: false })), ...facts.map((x) => ({ ...x, fact: true }))].slice(0, 4);

  return (
    <>
      <Hero tags={[p.industry, ...p.services]} title={accentTitle(p.title)} text={p.summary} image={img.wave} actions={false} compact>
        <div className="h-16 md:h-36" aria-hidden="true" />
      </Hero>
      {/* The cover keeps its own colours, so it sits whole in a frame instead of behind the text. */}
      <div className="bg-tint">
        <div className="container-nb">
          <div className="relative z-10 mx-auto -mt-20 max-w-6xl rounded-hero bg-bg p-4 shadow-soft max-md:p-2 md:-mt-44">
            <Image src={p.cover} alt={`${p.client} project showcase`} width={1600} height={900} sizes="(min-width:1200px) 1120px, 100vw" className="h-auto max-h-180 w-full rounded-card object-cover object-top" priority />
          </div>
        </div>
      </div>
      <Section tone="tint" label="Metrics" className="pb-16! pt-8! max-md:pb-12! max-md:pt-6!">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 max-md:gap-4 lg:grid-cols-4" data-stagger>{stats.map((m) => <div key={m.label} className="flex flex-col justify-center rounded-card bg-bg px-4 py-8"><Stat value={m.value} label={m.label} size={m.fact && !/^\d+$/.test(m.value) ? "text-[1.75rem] font-bold leading-12" : "text-[2.75rem] font-bold leading-12"} /></div>)}</div>
      </Section>
      <Section label="Story" className="py-22! max-md:py-14!">
        <div className="mx-auto grid max-w-6xl gap-8 max-md:gap-4 md:grid-cols-2">
          <div className="rounded-hero border border-line p-9 max-md:p-6" data-reveal><h2 className="font-sans! text-2xl font-semibold leading-8">The challenge</h2><p className="t-body-lg mt-3 text-muted">{p.challenge}</p></div>
          <div className="rounded-hero border border-line p-9 max-md:p-6" data-reveal><h2 className="font-sans! text-2xl font-semibold leading-8">Our solution</h2><p className="t-body-lg mt-3 text-muted">{p.solution}</p></div>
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

export function BlogListLive({ initialPosts, categoryLabel, categorySlug }: { initialPosts: Post[]; categoryLabel?: string; categorySlug?: string }) {
  const live = useLiveCms();
  const posts = live
    ? (categoryLabel ? mapPosts(live).filter((p) => p.category === categoryLabel) : mapPosts(live))
    : initialPosts;

  return (
    <>
      {categoryLabel && categorySlug ? (
        <Hero label="Category" title={categorySlug === "case-insights" ? "Case *insights*" : `Insights on *${categoryLabel}*`} text={categorySlug === "seo" ? "Search and AI-visibility playbooks from the NovaBloom team." : `${categoryLabel} playbooks from the NovaBloom team.`} image={img.wave} actions={false} />
      ) : (
        <Hero label="Insights" title="Insights for *growth*" text="Web, SEO, AEO and social playbooks from the NovaBloom team." image={img.wave} actions={false} />
      )}
      <Section label="Posts" className="py-16! max-md:py-12!">
        <CategoryChips active={categorySlug} />
        {posts.length ? (
          <div className="mt-9 grid gap-6 max-md:mt-7 max-md:gap-4 md:grid-cols-3" data-stagger>{posts.map((p) => <PostCard key={p.slug} p={p} />)}</div>
        ) : categoryLabel ? (
          <p className="mt-9 text-center text-muted">No articles in this category yet.</p>
        ) : (
          <EmptyState title="No articles yet" text="Our first playbooks are being written. Subscribe below and we will let you know." action={{ label: "Talk to us", href: "/contact" }} />
        )}
      </Section>
    </>
  );
}

export function ArticleLive({ slug, initialPost, initialSiteName }: { slug: string; initialPost: Post; initialSiteName: string }) {
  const live = useLiveCms();
  const p = live ? (mapPosts(live).find((x) => x.slug === slug) ?? initialPost) : initialPost;
  const siteName = live ? mapSite(live).name : initialSiteName;
  const date = new Date(p.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  return (
    <>
      <Hero label={p.category} title={accentTitle(p.title)} text={`${p.read} · ${siteName} · ${date}`} image={p.cover || img.hero} actions={false} compact />
      <Section label="Article" className="py-18! max-md:py-14!">
        <article className="mx-auto max-w-180 space-y-6">
          {p.body.map((b, i) => b.type === "h2" ? <h2 key={i} className="t-article-h2 pt-3">{b.text}</h2>
            : b.type === "quote" ? <blockquote key={i} className="border-l-4 border-coral pl-6 font-serif text-[1.75rem] italic leading-10 text-navy">“{b.text}”</blockquote>
            : b.type === "list" ? <ul key={i} className="space-y-6.5 text-lg">{b.items?.map((it) => <li key={it} className="flex gap-2"><span aria-hidden="true">✓</span><span><RichText text={it} /></span></li>)}</ul>
            : <p key={i} className="text-muted"><RichText text={b.text ?? ""} /></p>)}
          {p.faq.length > 0 && (
            <section aria-label="Questions" className="pt-3">
              <h2 className="t-article-h2 mb-4">Questions, answered</h2>
              <Faq items={p.faq} list defaultOpen={0} />
            </section>
          )}
          <footer className="flex items-center gap-4 rounded-card bg-tint p-6">
            <span className="relative size-14 shrink-0 overflow-hidden rounded-pill bg-bg"><Image src={img.team} alt="" fill sizes="56px" className="object-cover" style={{ transform: "scale(2.6)", transformOrigin: "27% 62%" }} /></span>
            <div><p className="text-lg font-semibold leading-7">{p.author}</p><p className="text-sm text-muted">Web, SEO & AEO specialists</p></div>
          </footer>
        </article>
      </Section>
      <CtaBand image title="Get the weekly *growth* brief" text="Practical SEO, AEO and social tips. No spam." primary={{ label: "Subscribe", href: "#newsletter" }} secondary={null} />
    </>
  );
}

export function FaqLive({ initialGroups }: { initialGroups: { title: string; items: FaqItem[] }[] }) {
  const live = useLiveCms();
  const faqGroups = live ? mapFaqGroups(live) : initialGroups;

  return (
    <>
      <Hero label="FAQ" title="Questions? We’ve got *answers*" text="Everything you need to know before we start working together." image={img.hero} actions={false} compact overlay="bg-navy/75" />
      <Section label="Questions" className="py-22! max-md:py-14!">
        <div className="space-y-10">
          {faqGroups.filter((g) => g.title !== "Quick answers").map((g, gi) => (<div key={g.title}><h2 className="mx-auto mb-3 max-w-205 font-sans! text-[1.375rem] font-semibold leading-8">{g.title}</h2><Faq items={g.items} list defaultOpen={gi === 0 ? 0 : undefined} /></div>))}
        </div>
      </Section>
      <CtaBand image title="Still have *questions?*" text="Our team replies within one business day." primary={{ label: "Contact us", href: "/contact" }} secondary={null} />
    </>
  );
}

export function CareersLive({ initial }: { initial: { jobs: { title: string; details: string }[]; perks: { title: string; text: string }[] } }) {
  const live = useLiveCms();
  const jobs = live ? mapJobs(live) : initial.jobs;
  const perks = live ? mapList(live, "careers-values") : initial.perks;

  return (
    <>
      <Hero label={careers.hero.label} title={careers.hero.title} text={careers.hero.text} image={img.team} actions={false} compact overlay="bg-navy/70">
        <div className="mt-8"><Button href="#roles">See open roles</Button></div>
      </Hero>
      <Section label="Why NovaBloom">
        <div className="text-center" data-reveal><Heading text={careers.values.title} className="t-h2" /></div>
        <ul className="mx-auto mt-14 grid max-w-285 gap-5 max-md:mt-9 max-md:gap-4 sm:grid-cols-2 lg:grid-cols-4" data-stagger>{perks.map((v) => <li key={v.title} className="card card-lift p-7!"><h3>{v.title}</h3><p className="mt-3 text-[0.9375rem] leading-6 text-muted">{v.text}</p></li>)}</ul>
      </Section>
      <Section tone="tint" id="roles" label="Open roles">
        <div className="text-center" data-reveal><Heading text={careers.roles.title} className="t-h2" /></div>
        <ul className="mx-auto mt-6 max-w-225 space-y-3" data-stagger>
          {jobs.map((r) => (
            <li key={r.title} className="card card-lift flex flex-wrap items-center justify-between gap-4 border-transparent! px-7! py-6!"><div><h3>{r.title}</h3><p className="t-small text-muted">{r.details}</p></div><Button href="/contact" variant="ghost">Apply</Button></li>
          ))}
          {jobs.length === 0 && <li className="text-center text-muted">No open roles right now. Send us your portfolio and we will keep it on file.</li>}
        </ul>
      </Section>
      <CtaBand image title={careers.cta.title} text={careers.cta.text} primary={{ label: careers.cta.button, href: "/contact" }} secondary={null} />
    </>
  );
}

export function ContactLive({ initialSite, initialServices }: { initialSite: { email: string; whatsapp: string; phone: string }; initialServices: string[] }) {
  const live = useLiveCms();
  const site = live ? mapSite(live) : initialSite;
  const services = live ? mapServices(live).map((d) => d.name) : initialServices;

  return (
    <>
      <Hero label="Contact" title="Let’s talk" text="We reply within one business day." image={img.wave} actions={false} />
      <Section label="Contact form" className="py-22! max-md:py-14!">
        <div className="grid items-stretch gap-8 lg:grid-cols-[1.35fr_1fr]">
          <div className="card p-6! sm:p-9!" data-reveal>
            <p className="t-label text-blue">Project inquiry</p>
            <h2 className="mt-2 font-sans! text-2xl font-semibold leading-8">Tell us about your project</h2>
            <div className="mt-6"><ContactForm services={services} /></div>
          </div>
          <div className="flex flex-col gap-6" data-stagger>
            <div className="rounded-panel border border-line bg-tint p-7 text-center sm:p-8">
              <p className="t-label text-blue">Quick connect</p>
              <h2 className="mt-2 font-sans! text-xl font-semibold leading-7">Talk to us now</h2>
              <p className="t-small mt-1.5 text-muted">Reach our team directly on WhatsApp or by phone.</p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Button href={`https://wa.me/${firstNumber(site.whatsapp).replace(/\D/g, "")}`} variant="dark" className="flex-1 whitespace-nowrap px-5!">Chat on WhatsApp</Button>
                <Button href={`tel:${firstNumber(site.phone).replace(/[^\d+]/g, "")}`} variant="ghost" className="flex-1 whitespace-nowrap px-5!">Call us</Button>
              </div>
            </div>
            <div className="on-dark flex flex-1 flex-col justify-between rounded-panel bg-navy p-7 text-bg sm:p-8">
              <div>
                <p className="t-label text-sky">Direct channels</p>
                <h2 className="mt-2 font-sans! text-xl font-semibold leading-7">Prefer to reach us directly?</h2>
                <dl className="mt-5 space-y-4 border-t border-bg/15 pt-5 text-[0.9375rem] leading-6">
                  <div>
                    <dt className="t-label text-sky">Email</dt>
                    <dd className="mt-1"><a className="font-medium hover:text-coral" href={`mailto:${site.email}`}>{site.email}</a></dd>
                  </div>
                  <div>
                    <dt className="t-label text-sky">WhatsApp & Phone</dt>
                    <dd className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                      {numbers(site.whatsapp).map((num) => (
                        <a key={num} className="font-medium hover:text-coral" href={`tel:${num.replace(/[^\d+]/g, "")}`}>{num}</a>
                      ))}
                    </dd>
                  </div>
                  <div>
                    <dt className="t-label text-sky">Location</dt>
                    <dd className="mt-1 font-medium">{siteContent.address.locality}, {siteContent.address.region}, {siteContent.address.country}</dd>
                  </div>
                </dl>
              </div>
              <p className="mt-6 border-t border-bg/15 pt-4 text-sm text-line">We typically reply within one business day.</p>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
