import { notFound } from "next/navigation";
import { CtaBand } from "@/components/CtaBand";
import { Hero } from "@/components/Hero";
import { JsonLd } from "@/components/JsonLd";
import { Section } from "@/components/Section";
import Image from "next/image";
import { getPosts } from "@/lib/cms";
import { img } from "@/content/site";
import { getSite } from "@/lib/cms";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

/** The last two words of a long title carry the coral accent, as in the design. */
const accentTitle = (t: string) => { const w = t.split(" "); return w.length < 4 ? t : `${w.slice(0, -2).join(" ")} *${w.slice(-2).join(" ")}*`; };

type Params = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () => (await getPosts()).map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const p = (await getPosts()).find((x) => x.slug === slug);
  if (!p) return {};
  return pageMetadata({ title: p.title, description: p.ready ? p.excerpt : `${p.title}: a NovaBloom guide.`, path: `/blog/${p.slug}`, type: "article", noindex: !p.ready });
}

export default async function ArticlePage({ params }: Params) {
  const { slug } = await params;
  const p = (await getPosts()).find((x) => x.slug === slug);
  if (!p) notFound();
  const site = await getSite();
  const path = `/blog/${p.slug}`;
  const date = new Date(p.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  return (
    <>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: p.title, path }]),
        { "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.excerpt, datePublished: p.date, dateModified: p.date, author: { "@type": "Organization", name: p.author }, publisher: { "@type": "Organization", name: site.name, logo: { "@type": "ImageObject", url: `${site.url}/brand/symbol-color-512.png` } }, mainEntityOfPage: `${site.url}${path}`, image: `${site.url}/og.jpg` },
      ]} />
      <Hero label={p.category} title={accentTitle(p.title)} text={`${p.read} · ${site.name} · ${date}`} image={p.cover || img.hero} actions={false} compact />
      <Section label="Article" className="!py-[4.5rem]">
        <article className="mx-auto max-w-[45rem] space-y-6">
          {p.body.map((b, i) => b.type === "h2" ? <h2 key={i} className="t-article-h2 pt-3">{b.text}</h2>
            : b.type === "quote" ? <blockquote key={i} className="border-l-4 border-coral pl-6 font-serif text-[1.75rem] italic leading-10 text-navy">“{b.text}”</blockquote>
            : b.type === "list" ? <ul key={i} className="space-y-[1.625rem] text-lg">{b.items?.map((it) => <li key={it} className="flex gap-2"><span aria-hidden="true">✓</span>{it}</li>)}</ul>
            : <p key={i} className="text-muted">{b.text}</p>)}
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
