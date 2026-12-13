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
    openGraph: { title: { absolute: full }, description, url, siteName: site.name, type, locale: "en", images: [{ url: image, width: 1200, height: 630, alt: `${site.name}: ${site.tagline}` }] },
    twitter: { card: "summary_large_image", title: { absolute: full }, description, images: [image] },
  };
}

export const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  url: site.url,
  logo: `${site.url}/brand/symbol-color.svg`,
  description: site.description,
  email: site.email,
  telephone: site.phone.split(";")[0]?.trim(),
  contactPoint: [{ "@type": "ContactPoint", contactType: "sales", email: site.email, telephone: site.phone.split(";")[0]?.trim(), availableLanguage: "en" }],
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
  provider: { "@type": "Organization", name: site.name, url: site.url },
  areaServed: "Worldwide",
});
