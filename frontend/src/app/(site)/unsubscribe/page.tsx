import { Button } from "@/components/Button";
import { Hero } from "@/components/Hero";
import { UnsubscribeForm } from "@/components/UnsubscribeForm";
import { img } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Unsubscribe", description: "Stop receiving NovaBloom emails.", path: "/unsubscribe", noindex: true });

export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = "" } = await searchParams;
  return (
    <Hero label="Newsletter" title="Unsubscribe" image={img.hero} actions={false}>
      <UnsubscribeForm token={token} />
      <div className="mt-8"><Button href="/" variant="ghost">Back to home</Button></div>
    </Hero>
  );
}
