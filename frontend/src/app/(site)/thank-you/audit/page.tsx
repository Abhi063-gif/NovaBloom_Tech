import { Hero } from "@/components/Hero";
import { Button } from "@/components/Button";
import { img } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Thank you", description: "We’re running your SEO & AEO audit now. Your report will land in your inbox within minutes.", path: "/thank-you/audit", noindex: true });

export default function ThankYou() {
  const second = { label: "See our services", href: "/services" };
  return (
    <Hero display="Thank you" title="Your audit is *blooming*" text="We’re running your SEO & AEO audit now. Your report will land in your inbox within minutes." image={img.hero} actions={false} tall overlay="bg-navy/75">
      <div className="mt-8 flex flex-wrap justify-center gap-4"><Button href="/">Back to home</Button><Button href={second.href} variant="ghost">{second.label}</Button></div>
    </Hero>
  );
}
