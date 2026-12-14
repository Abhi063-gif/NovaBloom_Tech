import { ConfirmSubscription } from "@/components/ConfirmSubscription";
import { Button } from "@/components/Button";
import { Hero } from "@/components/Hero";
import { img } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Confirm your subscription", description: "Confirm your NovaBloom newsletter subscription.", path: "/subscribe/confirm", noindex: true });

export default function ConfirmPage() {
  return (
    <Hero label="Newsletter" title="Almost done" image={img.hero} actions={false}>
      <ConfirmSubscription />
      <div className="mt-8"><Button href="/">Back to home</Button></div>
    </Hero>
  );
}
