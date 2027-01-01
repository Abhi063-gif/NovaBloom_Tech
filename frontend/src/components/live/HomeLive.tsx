"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/Button";
import { CtaBand } from "@/components/CtaBand";
import { Faq } from "@/components/Faq";
import { Accent, SectionHeader } from "@/components/Heading";
import { Hero } from "@/components/Hero";
import { Icon } from "@/components/Icon";
import { useLiveCms } from "@/components/LiveCms";
import { Section } from "@/components/Section";
import { Showcase3D } from "@/components/Showcase3D";
import { Testimonials } from "@/components/Testimonials";
import { PostCard, ProjectCard } from "@/components/blocks";
import type { Post } from "@/content/blog";
import type { FaqItem } from "@/content/faq";
import { home } from "@/content/home";
import type { ServicePageData } from "@/content/services";
import { img } from "@/content/site";
import type { Project } from "@/content/work";
import { aboutFaqs, mapFaqGroups, mapList, mapPosts, mapProjects, mapReviews, mapServices, mapStats } from "@/lib/cmsTransform";

const whyIcons = ["person", "sparkle", "chart", "bolt"];

interface HomeLiveProps {
  initial: {
    posts: Post[];
    projects: Project[];
    reviews: { quote: string; name: string; role: string; avatar: string; rating: number }[];
    serviceList: ServicePageData[];
    stats: { value: string; label: string }[];
    trusted: { title: string; text: string }[];
    process: { title: string; text: string }[];
    why: { title: string; text: string }[];
    faqs: FaqItem[];
  };
}

export function HomeLive({ initial }: HomeLiveProps) {
  const { hero } = home;
  const live = useLiveCms();
  const posts = live ? mapPosts(live) : initial.posts;
  const projects = live ? mapProjects(live) : initial.projects;
  const reviews = live ? mapReviews(live) : initial.reviews;
  const serviceList = live ? mapServices(live) : initial.serviceList;
  const stats = live ? mapStats(live, "home") : initial.stats;
  const trusted = live ? mapList(live, "trusted") : initial.trusted;
  const process = live ? mapList(live, "process") : initial.process;
  const why = live ? mapList(live, "why") : initial.why;
  const faqs = live ? aboutFaqs(mapFaqGroups(live)) : initial.faqs;

  const [mainService, ...sideServices] = serviceList;
  const moreServices = sideServices.slice(2);
  const teaser = (key: string, fallback: { title: string; text: string }) => home.services.teasers[key] ?? { ...fallback, cta: "Explore", tag: key };

  return (
    <>
      <Hero home label={hero.label} title={hero.title} text={hero.text} image={img.hero}>
        {stats.length > 0 && (
          <ul className={`mt-16 w-full gap-5 max-md:mt-10 max-md:gap-3 ${stats.length < 4 ? "flex flex-wrap justify-center *:min-w-36 *:max-w-75 *:flex-1" : "grid grid-cols-2 lg:grid-cols-4"}`} data-stagger>
            {stats.slice(0, 4).map((s) => (
              <li key={s.label} className="glass flex h-[138px] flex-col items-center justify-center rounded-panel max-md:h-27 max-md:justify-start max-md:px-3 max-md:pt-4">
                <p className="text-[3rem] font-bold leading-14 max-md:text-[2rem] max-md:leading-9" data-count>{s.value}</p>
                <p className="mt-1 text-bg/90 max-md:text-sm max-md:leading-5">{s.label}</p>
              </li>
            ))}
          </ul>
        )}
      </Hero>

      {trusted.length > 0 && (
        <section aria-label="Trusted by" className="bg-bg pb-10 pt-11 text-navy">
          <div className="container-nb">
            <p className="t-label text-center text-muted" data-reveal>{home.trusted.label}</p>
            <ul className="mt-5 flex flex-wrap items-center justify-center gap-x-14 gap-y-4 max-sm:grid max-sm:grid-cols-2 max-sm:gap-x-4 max-sm:gap-y-3 max-sm:text-center" data-stagger>
              {trusted.map((n) => <li key={n.title} className="font-serif text-2xl font-bold leading-8 text-sky max-sm:text-xl">{n.title}</li>)}
            </ul>
          </div>
        </section>
      )}

      {mainService && (
        <Section label="Services">
          <SectionHeader pill bold label={home.services.label} title={home.services.title} text={home.services.text} />
          <div className="mt-14 grid gap-6 max-md:mt-9 max-md:gap-4 lg:grid-cols-2" data-stagger>
            {(() => {
              const t = teaser(mainService.key, mainService.hero);
              return (
                <Link href={`/services/${mainService.slug}`} className="on-dark group relative flex min-h-[420px] flex-col justify-end overflow-hidden rounded-hero bg-navy p-9 max-md:p-6 text-bg lg:row-span-2 lg:min-h-[600px]">
                  <Image src={mainService.image} alt="" fill sizes="(min-width:1024px) 588px, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                  <div className="absolute inset-0 bg-linear-to-t from-navy via-navy/55 to-transparent" />
                  <div className="relative">
                    <p className="glass-pill t-label mb-4 py-1!">01 · {t.tag}</p>
                    <h3 className="max-w-md font-serif text-[2.5rem] font-bold leading-12 text-balance max-md:text-[1.875rem] max-md:leading-9"><Accent text={t.title} /></h3>
                    <p className="mt-4 max-w-md text-bg/90">{t.text}</p>
                    <span className="mt-5 inline-flex items-center gap-1 text-[0.9375rem] font-semibold text-coral">{t.cta} <Icon name="arrow" size={16} /></span>
                  </div>
                </Link>
              );
            })()}
            {sideServices.slice(0, 2).map((s, i) => {
              const t = teaser(s.key, s.hero);
              return (
                <Link key={s.slug} href={`/services/${s.slug}`} className={`on-dark group relative flex min-h-[288px] items-stretch max-sm:min-h-0 overflow-hidden rounded-hero text-bg lg:h-[288px] ${i === 0 ? "bg-navy" : "bg-blue"}`}>
                  <div className="flex flex-1 flex-col justify-center p-8 max-md:p-6">
                    <p className="glass-pill t-label mb-4 self-start py-1!">0{i + 2} · {t.tag}</p>
                    <h3 className="font-serif text-[1.625rem] font-semibold leading-8">{t.title}</h3>
                    <p className="t-small mt-3 text-bg/90">{t.text}</p>
                    <span className={`mt-4 inline-flex items-center gap-1 text-[0.9375rem] font-semibold ${i === 0 ? "text-coral" : "text-bg"}`}>{t.cta} <Icon name="arrow" size={16} /></span>
                  </div>
                  <div className="relative hidden w-[250px] shrink-0 bg-navy sm:block"><Image src={s.image} alt="" fill sizes="250px" className="object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" /></div>
                </Link>
              );
            })}
            {moreServices.map((s, i) => {
              const t = teaser(s.key, s.hero);
              return (
                <Link key={s.slug} href={`/services/${s.slug}`} className="on-dark group relative flex min-h-[320px] items-stretch overflow-hidden rounded-hero bg-navy text-bg max-sm:min-h-0 lg:col-span-2">
                  <div className="flex flex-1 flex-col justify-center p-9 max-md:p-6">
                    <p className="glass-pill t-label mb-4 self-start py-1!">0{i + 4} · {t.tag}</p>
                    <h3 className="max-w-md font-serif text-[2rem] font-bold leading-10 text-balance max-md:text-[1.625rem] max-md:leading-8">{t.title}</h3>
                    <p className="mt-4 max-w-lg text-bg/90">{t.text}</p>
                    <span className="mt-5 inline-flex items-center gap-1 text-[0.9375rem] font-semibold text-coral">{t.cta} <Icon name="arrow" size={16} /></span>
                  </div>
                  <div className="relative hidden w-1/2 shrink-0 sm:block"><Image src={s.image} alt="" fill sizes="(min-width:1200px) 600px, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" /></div>
                </Link>
              );
            })}
          </div>
        </Section>
      )}

      {sideServices.length > 1 && (
        <Section tone="tint" label="Service showcase">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div data-reveal>
              <SectionHeader align="left" pill bold label="Bundled packages" title={"Launch\u00a0· Grow\u00a0· *Bloom\u00a0360*"} />
              <ul className="mt-10 grid gap-3 max-md:mt-8">
                {serviceList.slice(0, 3).map((s, i) => {
                  const t = teaser(s.key, s.hero);
                  return (
                    <li key={s.slug}>
                      <Link href={`/services/${s.slug}`} className="card card-lift group flex items-center gap-4 rounded-card! p-4!">
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-input bg-navy text-lg font-bold text-bg">{String(i + 1).padStart(2, "0")}</span>
                        <span className="min-w-0 flex-1"><span className="t-label block text-blue">{t.tag}</span><span className="block font-semibold text-navy">{t.title.replace(/\*/g, "")}</span></span>
                        <Icon name="arrow" size={20} className="shrink-0 text-blue transition-transform group-hover:translate-x-1" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
            <Showcase3D cards={serviceList.slice(0, 3).map((s) => ({ title: teaser(s.key, s.hero).title.replace(/\*/g, ""), tag: teaser(s.key, s.hero).tag, image: s.image ?? img.web, href: `/services/${s.slug}` }))} />
          </div>
        </Section>
      )}

      {stats.length > 0 && (
        <Section tone="navy" label="Results" image={img.wave} overlay="bg-navy/85">
          <SectionHeader pill bold dark label={home.results.label} title={home.results.title} text={home.results.text} />
          <ul className={`mt-14 max-md:mt-8 max-md:gap-y-4 ${stats.length < 4 ? "flex flex-wrap justify-center *:min-w-36 *:flex-1" : "grid grid-cols-2 lg:grid-cols-4"}`} data-stagger>
            {stats.slice(0, 4).map((s) => (
              <li key={s.label} className="border-blue px-4 py-3 text-center max-md:px-2 lg:border-l lg:first:border-l-0">
                <p className="t-stat-xl text-bg" data-count>{s.value}</p>
                <p className="mt-4 text-bg/90 max-md:mt-2 max-md:text-[0.9375rem] max-md:leading-6">{s.label}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {projects.length > 0 && (
        <Section tone="tint" label="Featured work">
          <SectionHeader bold label={home.featured.label} title={home.featured.title} text={home.featured.text} />
          <div className="mt-14 grid gap-6 max-md:mt-9 max-md:gap-4 md:grid-cols-3" data-stagger>{projects.slice(0, 3).map((p) => <ProjectCard key={p.slug} p={p} />)}</div>
          <div className="mt-14 text-center max-md:mt-8"><Button href="/portfolio" variant="ghost">{home.featured.cta}</Button></div>
        </Section>
      )}

      {process.length > 0 && (
        <Section label="Process">
          <SectionHeader pill bold label={home.process.label} title={home.process.title} />
          <ol className="relative mt-14 grid gap-y-10 max-md:mt-9 max-sm:gap-y-0 sm:grid-cols-2 lg:grid-cols-5" data-stagger>
            <span className="absolute left-[10%] right-[10%] top-9 hidden h-0.5 bg-line lg:block" aria-hidden="true" />
            {process.map((s, i) => (
              <li key={s.title} className="relative px-2 text-center max-sm:flex max-sm:gap-4 max-sm:px-0 max-sm:pb-8 max-sm:text-left max-sm:last:pb-0 max-sm:not-last:before:absolute max-sm:not-last:before:bottom-0 max-sm:not-last:before:left-6 max-sm:not-last:before:top-12 max-sm:not-last:before:w-px max-sm:not-last:before:bg-line max-sm:not-last:before:content-['']">
                <span className={`relative mx-auto flex size-[72px] shrink-0 items-center justify-center rounded-pill text-2xl font-bold max-sm:mx-0 max-sm:size-12 max-sm:text-base ${i === process.length - 1 ? "bg-coral text-navy" : "bg-navy text-bg"}`}>{String(i + 1).padStart(2, "0")}</span>
                <div><h3 className="mt-4 max-sm:mt-0">{s.title}</h3>
                <p className="t-small mx-auto mt-3 max-w-52 text-muted max-sm:mt-1 max-sm:max-w-none">{s.text}</p></div>
              </li>
            ))}
          </ol>
        </Section>
      )}

      <Section tone="tint" label="Why NovaBloom">
        <div className="grid items-center gap-12 max-md:gap-8 lg:grid-cols-[528px_1fr] lg:gap-[72px]">
          <div className="relative aspect-square overflow-hidden rounded-hero max-md:aspect-4/3" data-reveal>
            <Image src={home.why.image} alt="The NovaBloom team at work" fill sizes="(min-width:1024px) 528px, 100vw" className="object-cover" loading="lazy" />
          </div>
          <div>
            <p className="mb-4" data-reveal><span className="label-pill t-label">{home.why.label}</span></p>
            <h2 className="t-h2 t-h2-bold"><Accent text={home.why.title} /></h2>
            <ul className="mt-7 space-y-7 max-md:space-y-5" data-stagger>
              {why.map((p, i) => (
                <li key={p.title} className="flex items-start gap-4">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-input border border-line bg-bg text-sky"><Icon name={whyIcons[i % whyIcons.length]} size={22} /></span>
                  <div><h3 className="leading-7">{p.title}</h3><p className="text-[0.9375rem] leading-6 text-muted">{p.text}</p></div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {reviews.length > 0 && (
        <Section tone="navy" label="Testimonial" className="py-32! max-md:py-16!" image={img.wave} overlay="bg-navy/85">
          <Testimonials items={reviews} />
        </Section>
      )}

      {posts.length > 0 && (
        <Section label="Latest insights">
          <SectionHeader pill bold label={home.insights.label} title={home.insights.title} />
          <div className="mt-14 grid gap-6 max-md:mt-9 max-md:gap-4 md:grid-cols-3" data-stagger>{posts.slice(0, 3).map((p) => <PostCard key={p.slug} p={p} home />)}</div>
        </Section>
      )}

      {faqs.length > 0 && (
        <Section tone="tint" label="About NovaBloom">
          <SectionHeader pill bold label={home.about.label} title={home.about.title} />
          <div className="mt-14 max-md:mt-9"><Faq items={faqs} list defaultOpen={0} /></div>
        </Section>
      )}

      <CtaBand large title={home.cta.title} text={home.cta.text} />
    </>
  );
}
