"use client";
import { EmptyState } from "./EmptyState";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { Button } from "./Button";
import { Field } from "./Field";
import { PlanNotes } from "./blocks";
import { Icon } from "./Icon";
import { Section } from "./Section";
import { SectionHeader } from "./Heading";
import type { Project } from "@/content/work";
import { ProjectCardLight } from "./ProjectCardLight";

export function ServiceSelector({ chips, items, find, growth }: { chips: { label: string; match: string }[]; items: { key: string; t: string; d: string; href: string; icon: string }[]; find: { label: string; title: string; note: string }; growth: { label: string; title: string } }) {
  return (
    <>
      <Section label="Find your fit">
        <SectionHeader label={find.label} title={find.title} />
        <ul className="mx-auto mt-12 grid max-w-[72rem] gap-4 max-md:mt-9 max-sm:grid-cols-2 max-sm:gap-3 sm:grid-cols-3 lg:grid-cols-5" data-stagger>
          {chips.map((c) => {
            const s = items.find((x) => x.key === c.match);
            if (!s) return null;
            return (
              <li key={c.label}>
                <Link href={s.href} className="card card-lift group flex h-full flex-col items-center !p-6 text-center max-sm:!px-3 max-sm:!py-5">
                  <span className="inline-flex size-12 items-center justify-center rounded-input bg-tint text-blue"><Icon name={s.icon} size={22} /></span>
                  <span className="mt-4 block text-lg font-semibold text-navy">{c.label}</span>
                  <span className="mt-1 block text-[0.9375rem] text-muted max-sm:text-sm max-sm:leading-5">{s.t}</span>
                  <span className="mt-4 inline-flex items-center gap-1 text-[0.9375rem] font-semibold text-blue max-sm:mt-auto max-sm:pt-3 max-sm:text-sm">View service <Icon name="arrow" size={16} /></span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Section>
      <Section tone="tint" label="Services">
        <SectionHeader label={growth.label} title={growth.title} />
        <ul className={`mt-14 grid gap-6 max-md:mt-9 max-md:gap-4 ${items.length === 4 ? "md:grid-cols-2" : "lg:grid-cols-3"}`} data-stagger>
          {items.map((s) => {
            return (
              <li key={s.key} className="card card-lift !p-7 max-md:!p-6">
                <span className="inline-flex size-12 items-center justify-center rounded-input bg-tint text-blue"><Icon name={s.icon} size={22} /></span>
                <h3 className="mt-4">{s.t}</h3>
                <p className="mt-2 text-[0.9375rem] leading-6 text-muted">{s.d}</p>
                <Link href={s.href} className="mt-4 inline-flex text-[0.9375rem] font-semibold text-blue">Explore<span className="sr-only"> {s.t}</span></Link>
              </li>
            );
          })}
        </ul>
      </Section>
    </>
  );
}

export function PortfolioGrid({ projects }: { projects: Project[] }) {
  const filters = ["All", ...new Set(projects.flatMap((p) => p.tags))];
  const [filter, setFilter] = useState("All");
  const shown = projects.filter((p: Project) => filter === "All" || p.tags.includes(filter));
  return (
    <>
      <div className="flex flex-wrap justify-center gap-3 max-md:gap-2" role="group" aria-label="Filter projects">
        {filters.map((f) => <button key={f} type="button" className="chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>)}
      </div>
      <ul className="mt-9 grid gap-6 max-md:mt-7 max-md:gap-4 md:grid-cols-3" aria-live="polite">
        {shown.map((p) => <li key={p.slug}><ProjectCardLight p={p} /></li>)}
      </ul>
      {shown.length === 0 && <EmptyState title="Nothing here yet" text="No projects in this category yet. Try another filter." />}
    </>
  );
}

export function MiniAudit() {
  const router = useRouter();
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    router.push(`/free-audit?url=${encodeURIComponent(String(d.get("url") ?? ""))}&email=${encodeURIComponent(String(d.get("email") ?? ""))}`);
  };
  return (
    <form onSubmit={onSubmit} className="card grid gap-5" aria-label="Free mini audit">
      <Field label="Website URL" name="url" type="url" placeholder="https://yourbusiness.com" required />
      <Field label="Email" name="email" type="email" placeholder="you@company.com" required />
      <Button type="submit">Run free audit</Button>
    </form>
  );
}

export function BeforeAfter({ src }: { src: string }) {
  const [pos, setPos] = useState(50);
  const id = useId();
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-hero shadow-soft select-none">
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative clipped comparison layers */}
      <img src={src} alt="After: a NovaBloom social feed makeover" className="absolute inset-0 size-full object-cover" loading="lazy" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="Before: an unstyled social feed" className="size-full object-cover grayscale contrast-75 blur-[2px]" loading="lazy" />
      </div>
      <span className="t-label absolute left-4 top-4 rounded-pill bg-navy px-3 py-1 text-bg">Before</span>
      <span className="t-label absolute right-4 top-4 rounded-pill bg-coral px-3 py-1 text-navy">After</span>
      <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-bg" style={{ left: `${pos}%` }}><span className="absolute left-1/2 top-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-pill bg-bg text-navy shadow-soft"><Icon name="arrow" size={18} /></span></div>
      <label htmlFor={id} className="sr-only">Compare before and after</label>
      <input id={id} type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))} className="absolute inset-0 size-full cursor-ew-resize opacity-0" />
    </div>
  );
}

const inr = (n: number) => `₹${new Intl.NumberFormat("en-IN").format(n)}`;

export function CostEstimator() {
  const [pages, setPages] = useState(10);
  const [extras, setExtras] = useState({ ecommerce: false, content: false, cms: false });
  const toggle = (k: keyof typeof extras) => setExtras((s) => ({ ...s, [k]: !s[k] }));
  const rangeId = useId();
  // ₹2,000 base + ₹1,000 a page; e-commerce, content writing (per page) and CMS are add-ons.
  const low = 2_000 + pages * 1_000 + (extras.ecommerce ? 10_000 : 0) + (extras.content ? pages * 300 : 0) + (extras.cms ? 2_000 : 0);
  return (
    <div className="card mx-auto mt-14 max-w-[51.25rem] !p-9 max-md:mt-9 max-md:!p-6" role="group" aria-label="Project cost estimator">
      <label htmlFor={rangeId} className="block text-xl font-semibold">Number of pages: <output>{pages}</output></label>
      <input id={rangeId} type="range" min={1} max={50} value={pages} onChange={(e) => setPages(Number(e.target.value))} className="mt-4 w-full accent-blue" />
      <div className="mt-6 space-y-4">
        {([["ecommerce", "E-commerce"], ["content", "Content writing"], ["cms", "Blog & CMS"]] as const).map(([k, l]) => (
          <label key={k} className="flex cursor-pointer items-center gap-3 text-[0.9375rem]"><input type="checkbox" checked={extras[k]} onChange={() => toggle(k)} className="size-[1.375rem] shrink-0 cursor-pointer rounded-md border border-blue accent-blue" />{l}</label>
        ))}
      </div>
      <p className="t-label mt-6 text-blue">Estimated range</p>
      <p className="mt-4 text-[2.5rem] font-bold leading-[3rem] max-md:mt-2 max-md:text-[1.75rem] max-md:leading-9" aria-live="polite">{inr(low)} – {inr(Math.round((low * 1.3) / 500) * 500)}</p>
      <p className="t-small mt-1 text-muted">Indicative, excluding 18% GST. Hosting, domain and ad spend are extra.</p>
      <div className="mt-6 flex flex-wrap gap-4"><Button href="/contact">Get exact quote</Button></div>
    </div>
  );
}

export function PricingTabs({ tiers }: { tiers: Record<string, { name: string; price: string; period: string; points: string[]; notes?: string[]; cta: string; featured?: boolean }[]> }) {
  const keys = Object.keys(tiers);
  const [tab, setTab] = useState(keys[0] as string);
  return (
    <>
      <div className="flex flex-wrap gap-3 max-md:gap-2" role="tablist" aria-label="Service">
        {keys.map((k) => <button key={k} role="tab" type="button" aria-selected={tab === k} className="chip" onClick={() => setTab(k)}>{k}</button>)}
      </div>
      <div className="mt-9 grid items-stretch gap-6 max-md:mt-7 max-md:gap-4 lg:grid-cols-3" role="tabpanel">
        {(tiers[tab] ?? []).map((p) => (
          <div key={p.name} className={`card card-lift relative flex flex-col ${p.featured ? "!border-2 !border-coral shadow-soft" : ""}`}>
            {p.featured && <span className="t-label mb-3 self-start rounded-pill bg-coral px-3 py-1 text-navy">Popular</span>}
            <h3>{p.name}</h3>
            <p className="mt-3 text-4xl font-bold">{p.price}</p>
            <p className="t-small text-muted">{p.period}</p>
            <div className="my-6"><ul className="space-y-3">{p.points.map((pt) => <li key={pt} className="flex gap-3"><Icon name="check" className="shrink-0 text-coral" size={22} />{pt}</li>)}</ul><PlanNotes items={p.notes} /></div>
            <Button href="/contact" variant={p.featured ? "primary" : "ghost"} className="mt-auto">{p.cta}</Button>
          </div>
        ))}
      </div>
    </>
  );
}
