import { Hero } from "@/components/Hero";
import { Button } from "@/components/Button";
import { JsonLd } from "@/components/JsonLd";
import { Section } from "@/components/Section";
import { ContactForm } from "@/components/forms";
import { img } from "@/content/site";
import { getServices, getSite } from "@/lib/cms";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Contact NovaBloom: book a free strategy call", description: "Tell us about your project and we reply within one business day. Book a free 30-minute strategy call or send a message.", path: "/contact" });

export default async function ContactPage() {
  const [site, services] = await Promise.all([getSite(), getServices()]);
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }]), { "@context": "https://schema.org", "@type": "ContactPage", name: "Contact NovaBloom", url: `${site.url}/contact` }]} />
      <Hero label="Contact" title="Let’s talk" text="We reply within one business day." image={img.wave} actions={false} />
      <Section label="Contact form" className="!py-[5.5rem]">
        <div className="grid items-start gap-10 lg:grid-cols-[38.5rem_1fr]">
          <div className="card !p-9" data-reveal><ContactForm services={services.map((d) => d.name)} /></div>
          <div className="space-y-6" data-stagger>
            <div className="flex min-h-80 flex-col items-center justify-center gap-4 rounded-card border border-line bg-tint p-6 text-center"><p className="text-muted">Book a time that suits you</p><Button href={site.booking} variant="dark">Open booking calendar</Button></div>
            <div className="flex min-h-[13.75rem] items-center justify-center rounded-card border border-line bg-tint text-center text-muted">{/* TODO(copy): office address and map embed are not defined in Figma. */}Office location map</div>
            <div className="on-dark rounded-card bg-navy p-6 text-bg" data-reveal>
              <h2 className="!font-sans text-xl font-semibold leading-7">Prefer to reach us directly?</h2>
              <p className="mt-1 text-[0.9375rem] leading-6">Email: <a className="hover:text-coral" href={`mailto:${site.email}`}>{site.email}</a> · WhatsApp: {site.whatsapp}<br />We typically reply within one business day.</p>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
