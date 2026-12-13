import { Hero } from "@/components/Hero";
import { Button } from "@/components/Button";
import { img } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Thank you", description: "We’ll reply within one business day. A confirmation is on its way to your inbox.", path: "/thank-you/contact", noindex: true });

export default function ThankYou() {
  const second = { label: "Read our blog", href: "/blog" };
  return (
    <Hero display="Thank you" title="Message *received*" text="We’ll reply within one business day. A confirmation is on its way to your inbox." image={img.hero} actions={false} tall overlay="bg-navy/75">
      <div className="mt-8 flex flex-wrap justify-center gap-4"><Button href="/">Back to home</Button><Button href={second.href} variant="ghost">{second.label}</Button></div>
    </Hero>
  );
}
