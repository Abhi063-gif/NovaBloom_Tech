import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { ServiceDetailLive } from "@/components/live/ServicesLive";
import { getFaqs, getList, getPricing, getServices } from "@/lib/cms";
import { breadcrumbJsonLd, faqJsonLd, pageMetadata, serviceJsonLd } from "@/lib/seo";

type Params = { params: Promise<{ slug: string }> };

export const generateStaticParams = async () => (await getServices()).map(({ slug }) => ({ slug }));

const find = async (params: Params["params"]) => {
  const slug = (await params).slug;
  return (await getServices()).find((d) => d.slug === slug);
};

export async function generateMetadata({ params }: Params) {
  const d = await find(params);
  if (!d) return {};
  return pageMetadata({ title: d.metaTitle, description: d.metaDescription, path: `/services/${d.slug}`, image: d.image });
}

export default async function ServicePage({ params }: Params) {
  const d = await find(params);
  if (!d) notFound();
  const path = `/services/${d.slug}`;
  const [faqs, pricing, stack, timeline, platforms, calendar] = await Promise.all([
    getFaqs(true),
    getPricing(),
    getList("stack"),
    getList("timeline"),
    getList("platforms"),
    getList("calendar"),
  ]);
  const quickFaq = faqs.map((f) => f.item);
  const plans = pricing[d.priceGroup] ?? [];
  return (
    <>
      <JsonLd data={[serviceJsonLd(d.name, d.metaDescription, path), breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Services", path: "/services" }, { name: d.name, path }]), faqJsonLd(quickFaq)]} />
      <ServiceDetailLive slug={d.slug} initial={{ d, plans, quickFaq, stack, timeline, platforms, calendar }} />
    </>
  );
}
