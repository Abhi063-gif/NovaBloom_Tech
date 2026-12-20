import type { Metadata } from "next";
import { site } from "@/content/site";

type PageSeo = { title: string; description: string; path: string; image?: string; noindex?: boolean; type?: "website" | "article" };

export function pageMetadata({ title, description, path, image = "/og.jpg", noindex, type = "website" }: PageSeo): Metadata {
  const url = `${site.url}${path}`;
  const full = path === "/" ? title : `${title} | ${site.name}`;
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: path },
    robots: noindex ? { index: false, follow: false } : { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    openGraph: { title: { absolute: full }, description, url, siteName: site.name, type, locale: "en_IN", images: [{ url: image, width: 1200, height: 630, alt: `${site.name}: ${site.tagline}` }] },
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
      slogan: site.tagline,
      email: site.email,
      telephone: phones[0],
      areaServed: "Worldwide",
      knowsAbout: ["Web development", "Search engine optimisation", "Answer engine optimisation", "Generative engine optimisation", "Social media management", "Digital marketing"],
      makesOffer: ["web-development", "seo-aeo", "social-media"].map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", url: `${site.url}/services/${s}` } })),
      contactPoint: phones.map((telephone) => ({ "@type": "ContactPoint", contactType: "sales", email: site.email, telephone, availableLanguage: ["en"] })),
      ...(site.social.length ? { sameAs: site.social } : {}),
    },
    { "@type": "WebSite", "@id": websiteId, name: site.name, alternateName: site.alternateNames, url: site.url, description: site.description, inLanguage: "en-IN", publisher: { "@id": orgId } },
  ],
};

export const breadcrumbJsonLd = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${site.url}${it.path}` })),
});

export const faqJsonLd = (items: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.filter((i) => !i.a.startsWith("TODO")).map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
});

export const serviceJsonLd = (name: string, description: string, path: string) => ({
  "@context": "https://schema.org",
  "@type": "Service",
  name,
  description,
  url: `${site.url}${path}`,
  provider: { "@id": orgId },
  serviceType: name,
  areaServed: "Worldwide",
});
