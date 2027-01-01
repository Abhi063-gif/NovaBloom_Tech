import type { Metadata } from "next";
import { site } from "@/content/site";

type PageSeo = { title: string; description: string; path: string; image?: string; noindex?: boolean; type?: "website" | "article" };

/** Full address of a page exactly as the live site serves it (with the trailing slash), for sitemaps, schema and share tags. */
export const pageUrl = (path: string) => `${site.url}${path === "/" ? "/" : `${path.replace(/\/$/, "")}/`}`;

export function pageMetadata({ title, description, path, image = "/og.jpg", noindex, type = "website" }: PageSeo): Metadata {
  const url = pageUrl(path);
  const full = path === "/" || title.includes(site.name) ? title : `${title} | ${site.name}`;
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: path },
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    openGraph: { title: { absolute: full }, description, url, siteName: site.name, type, locale: "en_IN", images: [image === "/og.jpg" ? { url: image, width: 1200, height: 630, alt: `${site.name}: ${site.tagline}` } : { url: image, alt: title }] },
    twitter: { card: "summary_large_image", title: { absolute: full }, description, images: [image] },
  };
}

export const orgId = `${site.url}/#organization`;
export const websiteId = `${site.url}/#website`;
const phones = site.phone.split(";").map((p) => p.trim()).filter(Boolean);

/** One Organization + WebSite graph, shared by every page so the brand is a single entity ("novabloom" brand searches). */
export const orgJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "ProfessionalService"],
      "@id": orgId,
      name: site.name,
      alternateName: site.alternateNames,
      url: site.url,
      logo: { "@type": "ImageObject", url: `${site.url}/brand/symbol-color-512.png`, width: 512, height: 512 },
      image: `${site.url}/og.jpg`,
      description: site.description,
      disambiguatingDescription: site.disambiguation,
      slogan: site.tagline,
      email: site.email,
      telephone: phones[0],
      foundingDate: site.founded,
      address: { "@type": "PostalAddress", addressLocality: site.address.locality, addressRegion: site.address.region, addressCountry: site.address.countryCode },
      priceRange: site.priceRange,
      currenciesAccepted: "INR",
      areaServed: [{ "@type": "Country", name: site.address.country }, "Worldwide"],
      knowsAbout: ["Web development", "Search engine optimisation", "Answer engine optimisation", "Generative engine optimisation", "Social media management", "Brand identity design", "Digital marketing"],
      makesOffer: ["web-development", "seo-aeo", "social-media", "brand-kit-design"].map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", url: pageUrl(`/services/${s}`) } })),
      contactPoint: phones.map((telephone) => ({ "@type": "ContactPoint", contactType: "sales", email: site.email, telephone, availableLanguage: ["en"] })),
      sameAs: site.social.map((s) => s.href),
    },
    { "@type": "WebSite", "@id": websiteId, name: site.name, alternateName: site.alternateNames, url: site.url, description: site.description, inLanguage: "en-IN", publisher: { "@id": orgId } },
  ],
};

/** Ties a main page to the one WebSite and Organization entity. */
export const webPageJsonLd = (type: "WebPage" | "CollectionPage" | "ContactPage", name: string, description: string, path: string, extra: Record<string, unknown> = {}) => ({
  "@context": "https://schema.org",
  "@type": type,
  "@id": `${pageUrl(path)}#webpage`,
  url: pageUrl(path),
  name,
  description,
  inLanguage: "en-IN",
  isPartOf: { "@id": websiteId },
  about: { "@id": orgId },
  ...extra,
});

export const breadcrumbJsonLd = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: pageUrl(it.path) })),
});

/** A case study as an article by NovaBloom about the client's project. */
export const caseStudyJsonLd = (p: { title: string; summary: string; cover: string; client: string }, path: string) => ({
  "@context": "https://schema.org",
  "@type": "Article",
  headline: p.title,
  description: p.summary,
  image: new URL(p.cover, `${site.url}/`).toString(),
  inLanguage: "en-IN",
  author: { "@id": orgId },
  publisher: { "@id": orgId },
  mainEntityOfPage: pageUrl(path),
  ...(p.client ? { about: { "@type": "Organization", name: p.client } } : {}),
});

export const faqJsonLd = (items: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.filter((i) => !i.a.startsWith("TODO")).map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
});

type Plan = { name: string; price: string; period: string };

/** Real package prices only: a plan without a readable rupee amount is left out. */
const planOffers = (plans: Plan[], path: string) => plans.flatMap((p) => {
  const price = Number(p.price.replace(/[^\d]/g, ""));
  if (!price) return [];
  return [{
    "@type": "Offer",
    name: p.name,
    url: pageUrl(path),
    priceSpecification: { "@type": "UnitPriceSpecification", price, priceCurrency: "INR", valueAddedTaxIncluded: false, ...(/month/i.test(p.period) ? { unitText: "month" } : {}) },
  }];
});

export const serviceJsonLd = (name: string, description: string, path: string, plans: Plan[] = []) => ({
  "@context": "https://schema.org",
  "@type": "Service",
  name,
  description,
  url: pageUrl(path),
  provider: { "@id": orgId },
  serviceType: name,
  areaServed: [{ "@type": "Country", name: site.address.country }, "Worldwide"],
  ...(planOffers(plans, path).length ? { hasOfferCatalog: { "@type": "OfferCatalog", name: `${name} packages`, itemListElement: planOffers(plans, path) } } : {}),
});

/** The people shown on the About page, tied to the one Organization entity. */
export const teamJsonLd = (team: { name: string; role: string }[]) => {
  const person = (m: { name: string; role: string }) => ({ "@type": "Person", name: m.name, jobTitle: m.role, worksFor: { "@id": orgId } });
  const founders = team.filter((m) => /founder/i.test(m.role));
  const others = team.filter((m) => !/founder/i.test(m.role));
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${pageUrl("/about")}#webpage`,
    url: pageUrl("/about"),
    isPartOf: { "@id": websiteId },
    name: `About ${site.name}`,
    mainEntity: { "@type": "Organization", "@id": orgId, name: site.name, ...(founders.length ? { founder: founders.map(person) } : {}), ...(others.length ? { employee: others.map(person) } : {}) },
  };
};
