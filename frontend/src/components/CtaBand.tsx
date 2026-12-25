import { Backdrop } from "./Section";
import { Button } from "./Button";
import { Heading } from "./Heading";
import { img } from "@/content/site";

type Link = { label: string; href: string };
type Props = { title: string; text: string; primary?: Link; secondary?: Link | null; large?: boolean; image?: boolean };

/** Closing call to action. Flat navy by default; `image` adds the flower backdrop (home, FAQ, audit, careers, posts). */
export function CtaBand({ title, text, primary = { label: "Book a free strategy call", href: "/contact" }, secondary = { label: "Get a free SEO audit", href: "/free-audit" }, large, image }: Props) {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-navy text-bg" aria-label="Next step">
      <Backdrop src={image || large ? img.hero : img.wave} overlay={image || large ? "bg-navy/70" : "bg-navy/80"} />
      <div className={`container-nb relative flex flex-col items-center text-center ${large ? "py-20 md:py-36" : "py-16 md:py-22"}`} data-stagger>
        <Heading text={title} className={large ? "t-display-lg" : "t-h1"} />
        <p className={`t-body-lg max-w-[39rem] text-bg/85 ${large ? "mt-6" : "mt-4"}`}>{text}</p>
        <div className={"cta-row mt-8 flex flex-wrap justify-center gap-4"}>
          <Button href={primary.href} className={large ? "md:!min-h-14" : ""}>{primary.label}</Button>
          {secondary && <Button href={secondary.href} variant="ghost" className={large ? "md:!min-h-14" : ""}>{secondary.label}</Button>}
        </div>
      </div>
    </section>
  );
}
