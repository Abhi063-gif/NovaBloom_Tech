import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/content/work";

export function ProjectCardLight({ p }: { p: Project }) {
  return (
    <article className="card card-lift relative flex h-full flex-col !p-0 overflow-hidden">
      <div className="relative aspect-[382/200]"><Image src={p.cover} alt={`${p.client} project cover`} fill sizes="(min-width:1024px) 382px, 100vw" className="object-cover" loading="lazy" /></div>
      <div className="flex flex-1 flex-col p-6">
        <p className="t-label text-blue">{p.tags.slice(0, 2).join(" · ")}</p>
        <h3 className="mt-2"><Link href={`/portfolio/${p.slug}`} className="after:absolute after:inset-0">{p.resultLabel}</Link></h3>
        <p className="mt-2 line-clamp-2 text-[0.9375rem] leading-6 text-muted">{p.client}: {p.ready ? p.summary : p.result}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-[0.9375rem] font-semibold text-blue">View case study <span aria-hidden="true">→</span></span>
      </div>
    </article>
  );
}
