"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Block } from "@/content/blog";
import { Icon } from "./Icon";

const INLINE = /\[([^\]]+)\]\((\/[^)\s]*|https:\/\/[^)\s]+)\)|\*\*([^*]+)\*\*/g;

/** Article text with [words](/page) turned into links and **words** into bold. */
export function RichText({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let at = 0;
  for (const m of text.matchAll(INLINE)) {
    out.push(text.slice(at, m.index));
    at = m.index + m[0].length;
    const className = "font-semibold text-blue underline underline-offset-4 hover:text-navy";
    if (m[3]) out.push(<strong key={m.index} className="font-semibold text-navy">{m[3]}</strong>);
    else if (m[2]!.startsWith("/")) out.push(<Link key={m.index} href={m[2]!} className={className}>{m[1]}</Link>);
    else out.push(<a key={m.index} href={m[2]} target="_blank" rel="noopener noreferrer" className={className}>{m[1]}</a>);
  }
  out.push(text.slice(at));
  return out;
}

const Ticks = ({ items }: { items: string[] }) => (
  <ul className="space-y-3">{items.map((it) => <li key={it} className="flex gap-3"><Icon name="check" size={18} className="mt-1 shrink-0 text-blue" /><span><RichText text={it} /></span></li>)}</ul>
);

function ArticleBlock({ b }: { b: Block }) {
  const items = b.items ?? [];
  switch (b.type) {
    case "h2": return <h2 id={b.id} className="t-article-h2 scroll-mt-28 pt-6">{b.text}</h2>;
    case "h3": return <h3 className="pt-2 font-sans! text-xl font-semibold leading-7">{b.text}</h3>;
    case "takeaways": return <section aria-label="Key takeaways" className="rounded-panel bg-tint p-7 max-md:p-5"><p className="t-label mb-4 text-blue">Key takeaways</p><Ticks items={items} /></section>;
    case "quote": return <blockquote className="border-l-4 border-coral pl-6 font-serif text-[1.75rem] italic leading-10 text-navy max-md:text-2xl max-md:leading-9">“{b.text}”</blockquote>;
    case "note": return <aside aria-label={b.label} className="rounded-card border border-line bg-tint p-6 max-md:p-5"><p className="t-label mb-2 text-blue">{b.label}</p><p><RichText text={b.text ?? ""} /></p></aside>;
    case "list": return <Ticks items={items} />;
    case "steps": return (
      <ol className="space-y-5">{items.map((it, i) => <li key={it} className="flex gap-4"><span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-navy text-sm font-semibold text-bg">{i + 1}</span><span className="pt-0.5"><RichText text={it} /></span></li>)}</ol>
    );
    case "table": {
      const [head = [], ...rows] = b.rows ?? [];
      return (
        // Explicit roles: phones show each row as a stacked card, and that layout would otherwise drop the table meaning.
        <div className="overflow-hidden rounded-card border border-line">
          <table role="table" className="w-full border-collapse text-left text-[0.9375rem] leading-6 max-md:block">
            <thead role="rowgroup" className="bg-navy text-bg max-md:sr-only"><tr role="row">{head.map((c, i) => <th key={i} role="columnheader" scope="col" className="px-5 py-3.5 font-semibold">{c}</th>)}</tr></thead>
            <tbody role="rowgroup" className="max-md:block">{rows.map((r) => (
              <tr key={r.join("|")} role="row" className="border-t border-line align-top max-md:block max-md:p-5 max-md:first:border-t-0">{r.map((c, i) => i === 0
                ? <th key={i} role="rowheader" scope="row" className="px-5 py-3.5 font-semibold max-md:block max-md:p-0 max-md:text-base">{c}</th>
                : <td key={i} role="cell" className="px-5 py-3.5 text-muted max-md:block max-md:px-0 max-md:pb-0 max-md:pt-2">{head[i] && <span aria-hidden="true" className="block text-sm font-semibold text-blue md:hidden">{head[i]}</span>}<RichText text={c} /></td>)}</tr>
            ))}</tbody>
          </table>
        </div>
      );
    }
    case "image": return (
      <figure className="py-2">
        <Image src={b.src ?? ""} alt={b.alt ?? ""} width={960} height={600} sizes="(min-width:1024px) 720px, 100vw" className="aspect-8/5 h-auto w-full rounded-panel object-cover" loading="lazy" />
        {b.caption && <figcaption className="t-small mt-3 text-center text-muted">{b.caption}</figcaption>}
      </figure>
    );
    default: return <p className="text-muted"><RichText text={b.text ?? ""} /></p>;
  }
}

export const ArticleBody = ({ blocks }: { blocks: Block[] }) => blocks.map((b, i) => <ArticleBlock key={i} b={b} />);

/** Jump, don't glide: the scroll animations re-measure the page as photos load, which stops a smooth scroll half way. */
const jump = () => {
  const { style } = document.documentElement;
  style.scrollBehavior = "auto";
  setTimeout(() => { style.scrollBehavior = ""; }, 100);
};

export function ArticleContents({ links }: { links: { id: string; text: string }[] }) {
  const [active, setActive] = useState("");
  const ids = links.map((l) => l.id).join(" ");
  useEffect(() => {
    const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }), { rootMargin: "-15% 0px -70% 0px" });
    ids.split(" ").forEach((id) => { const el = document.getElementById(id); if (el) seen.observe(el); });
    return () => seen.disconnect();
  }, [ids]);
  const list = (
    <ol className="space-y-1 text-[0.9375rem] leading-6">
      {links.map((l) => <li key={l.id}><a href={`#${l.id}`} onClick={jump} aria-current={active === l.id ? "location" : undefined} className={`block border-l-2 py-1.5 pl-4 transition-colors hover:text-blue ${active === l.id ? "border-coral font-semibold text-navy" : "border-line text-muted"}`}>{l.text}</a></li>)}
    </ol>
  );
  return (
    <nav aria-label="On this page">
      <div className="max-lg:hidden"><p className="t-label mb-4 text-blue">On this page</p>{list}</div>
      <details className="rounded-card border border-line p-5 lg:hidden"><summary className="cursor-pointer font-semibold">On this page</summary><div className="mt-4">{list}</div></details>
    </nav>
  );
}

export function ShareArticle({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* The browser refused: the address bar still has the link. */ }
  };
  return (
    <div>
      <p className="t-label mb-3 text-blue">Share</p>
      <div className="flex flex-wrap gap-2">
        <a className="chip" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a className="chip" href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <button type="button" className="chip" onClick={copy} aria-live="polite">{copied ? "Copied" : "Copy link"}</button>
      </div>
    </div>
  );
}
