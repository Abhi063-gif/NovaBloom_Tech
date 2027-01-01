import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/content/work";
import type { Post } from "@/content/blog";
import { Button } from "./Button";
import { Heading } from "./Heading";
import { Icon, IconTile } from "./Icon";

export function ProjectCard({ p, dark }: { p: Project; dark?: boolean }) {
  return (
    <Link href={`/portfolio/${p.slug}`} data-tilt className="group relative block aspect-[4/3] md:aspect-[384/520] overflow-hidden rounded-hero on-dark text-bg">
      <Image src={p.cover} alt={`${p.client} project cover`} fill sizes="(min-width:1024px) 384px, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
      <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/55 to-transparent max-md:via-navy/75" />
      <div className="absolute inset-x-0 bottom-0 p-7 max-md:p-6">
        <p className="glass-pill t-label !py-1">{p.industry}</p>
        <h3 className="mt-3 font-serif text-[2rem] font-bold leading-tight max-md:text-[1.75rem]">{p.client}</h3>
        <p className="mt-2 text-[0.9375rem] text-bg/90">{p.result}</p>
        <span className={`mt-3 inline-flex items-center gap-1 text-[0.9375rem] font-semibold ${dark ? "text-coral" : "text-coral"}`}>View case study <Icon name="arrow" size={16} /></span>
      </div>
    </Link>
  );
}

export function PostCard({ p, home }: { p: Post; home?: boolean }) {
  return (
    <article className={`card card-lift flex h-full flex-col !p-0 overflow-hidden ${home ? "!rounded-hero" : ""}`}>
      <div className={`relative bg-tint ${home ? "aspect-[384/220]" : "aspect-[382/170]"}`}>
        <Image src={p.cover || (p.category === "AEO" ? "/assets/service-seo.webp" : p.category === "SEO" ? "/assets/project-verde.webp" : "/assets/service-web.webp")} alt="" fill sizes="(min-width:1024px) 384px, 100vw" className="object-cover" loading="lazy" />
      </div>
      <div className="flex flex-1 flex-col px-6 pb-6 pt-6">
        <p className="t-label text-blue" aria-label={`Category ${p.category}`}>{p.category}</p>
        <h3 className="mt-2"><Link href={`/blog/${p.slug}`} className="after:absolute after:inset-0 hover:text-blue">{p.title}</Link></h3>
        <p className="t-small mt-auto pt-3 text-muted">{home ? `${p.read} · Read article →` : `${p.read} · ${p.author}`}</p>
      </div>
    </article>
  );
}

export function Offerings({ items, cols = 4, light }: { items: { t: string; d: string; icon: string }[]; cols?: 3 | 4; light?: boolean }) {
  return (
    <ul className={`mt-14 grid gap-6 max-md:mt-9 max-md:gap-4 sm:grid-cols-2 ${cols === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`} data-stagger>
      {items.map((o) => (
        <li key={o.t} className={light ? "card card-lift max-sm:flex max-sm:gap-4 max-sm:p-5!" : "max-sm:flex max-sm:gap-4 rounded-card border border-bg/15 bg-bg/5 p-6 backdrop-blur-sm transition-transform duration-300 hover:-translate-y-1"}>
          <IconTile name={o.icon} dark={!light} />
          <div><h3 className={light ? "mt-5 max-sm:mt-0" : "mt-5 text-bg max-sm:mt-0"}>{o.t}</h3>
          <p className={light ? "t-small mt-2 text-muted" : "t-small mt-2 text-line"}>{o.d}</p></div>
        </li>
      ))}
    </ul>
  );
}

export function CheckList({ items, dark }: { items: string[]; dark?: boolean }) {
  return (
    <ul className="space-y-3">
      {items.map((i) => (
        <li key={i} className={`flex items-start gap-3 ${dark ? "text-bg" : "text-navy"}`}><Icon name="check" size={22} className="mt-0.5 shrink-0 text-coral" /><span>{i}</span></li>
      ))}
    </ul>
  );
}

/** Who a plan suits and what it leaves out, in small print under the included points. */
export function PlanNotes({ items = [] }: { items?: string[] }) {
  return items.length ? <div className="mt-5 space-y-2 border-t border-line pt-5">{items.map((n) => <p key={n} className="t-small text-muted">{n}</p>)}</div> : null;
}

export function PackageCards({ items, plain }: { items: { name: string; d?: string; price?: string; points: string[]; notes?: string[]; cta: string; featured?: boolean; href?: string }[]; plain?: boolean }) {
  return (
    <div className={`mt-14 grid gap-6 max-md:mt-9 max-md:gap-4 ${items.length === 1 ? "mx-auto max-w-md" : "lg:grid-cols-3"} ${plain ? "items-start" : "items-stretch"}`} data-stagger>
      {items.map((p) => (
        <div key={p.name} data-tilt className={`card relative flex flex-col ${p.featured ? "!border-2 !border-coral bg-bg shadow-soft" : ""}`}>
          {p.featured && <span className={`t-label rounded-pill bg-coral px-3 py-1 text-navy ${plain ? "mb-4 self-start" : "mb-3 self-start xl:absolute xl:right-6 xl:top-6 xl:mb-0"}`}>Popular</span>}
          <h3 className="font-serif text-[2rem] font-bold leading-tight">{p.name}</h3>
          {p.d && <p className="t-small mt-2 text-muted">{p.d}</p>}
          {p.price && <p className="mt-4 text-4xl font-bold">{p.price}</p>}
          <div className="my-6"><CheckList items={p.points} /><PlanNotes items={p.notes} /></div>
          <Button href={p.href ?? "/contact"} variant={p.featured ? "primary" : "ghost"} className={plain ? "self-start" : "mt-auto"}>{p.cta}</Button>
        </div>
      ))}
    </div>
  );
}

export function LegalBackdropTitle({ title, text, label }: { title: string; text: string; label?: string }) {
  return (<div className="max-w-3xl">{label && <p className="t-label mb-4">{label}</p>}<Heading as="h1" text={title} className="t-display" /><p className="t-body-lg mt-4 text-line">{text}</p></div>);
}
