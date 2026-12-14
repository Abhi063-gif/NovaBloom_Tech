import { Button } from "@/components/Button";
import { Hero } from "@/components/Hero";
import { UnsubscribeForm } from "@/components/UnsubscribeForm";
import { img } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Unsubscribe", description: "Stop receiving NovaBloom emails.", path: "/unsubscribe", noindex: true });

export default function UnsubscribePage() {
  return (
    <Hero label="Newsletter" title="Unsubscribe" image={img.hero} actions={false}>
      <UnsubscribeForm />
      <div className="mt-8"><Button href="/" variant="ghost">Back to home</Button></div>
    </Hero>
  );
}
