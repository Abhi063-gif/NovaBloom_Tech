import type { ReactNode } from "react";
import { Backdrop } from "./Section";
import { Button } from "./Button";
import { Heading } from "./Heading";
import { Icon } from "./Icon";
import { site } from "@/content/site";

type Chip = { icon: string; text: string };
type Props = {
  label?: string; tags?: string[]; display?: string; title: string; text?: string; image: string; home?: boolean; actions?: boolean | { label: string; href: string };
  compact?: boolean; overlay?: string; tall?: boolean; children?: ReactNode; chips?: [Chip, Chip];
};

/** Page hero. Home uses the large variant; every other page uses the shorter centred hero from the design. */
export function Hero({ label, tags, display, title, text, image, home, actions = true, compact, overlay = home ? "bg-navy/66" : "bg-navy/60", tall, children, chips }: Props) {
  const single = typeof actions === "object" ? actions : null;
  const full = home || tall;
  return (
    <header className="on-dark relative isolate overflow-hidden bg-navy text-bg">
      <Backdrop src={image} priority overlay={overlay} />
      <div className={`container-nb relative flex flex-col items-center text-center ${home ? "pb-12 pt-28 md:min-h-[936px] md:pb-14 md:pt-40" : tall ? "min-h-[max(560px,100svh)] justify-center pb-20 pt-36" : compact ? "pb-14 pt-30 md:pb-24 md:pt-[164px]" : "pb-16 pt-30 md:pb-[110px] md:pt-[177px]"}`}>
        <div className={`flex flex-col items-center ${home ? "my-auto" : ""}`} data-hero>
          {tags && tags.length > 0 && <ul className="mb-5 flex flex-wrap justify-center gap-3" aria-label="Services delivered">{[...new Set(tags)].map((t) => <li key={t} className="glass-pill t-label">{t}</li>)}</ul>}
          {label && (home
            ? <p className="glass-pill mb-6 gap-3 !px-5 !py-2.5 text-sm font-medium max-md:mb-5 max-md:gap-2 max-md:!px-3 max-md:!py-2 max-md:text-xs max-md:text-balance"><span className="size-2 shrink-0 rounded-pill bg-coral max-md:size-1.5" aria-hidden="true" />{label}</p>
            : <p className="glass-pill t-label mb-7 max-md:mb-5">{label}</p>)}
          {display && <h1 className="t-display-xl">{display}</h1>}
          <Heading as={display ? "h2" : "h1"} text={title} className={display ? "t-h2 mt-3 max-w-3xl" : home ? "t-hero max-w-5xl" : tall ? "t-display-lg max-w-4xl" : compact ? "t-display t-display-compact max-w-5xl" : "t-display max-w-5xl"} />
          {text && <p className={`t-body-lg max-w-2xl text-bg/85 mt-6 max-md:mt-4`}>{text}</p>}
          {actions === true && (
            <div className={`cta-row flex flex-wrap justify-center gap-4 ${home ? "mt-9 max-md:mt-7" : "mt-7"}`}>
              <span data-magnetic className="inline-flex"><Button href="/contact" className={home ? "md:!min-h-14 !px-8" : ""}>Book a free strategy call</Button></span>
              <Button href="/free-audit" variant="ghost" className={home ? "md:!min-h-14 !px-8" : ""}>Get a free SEO audit</Button>
            </div>
          )}
          {single && <div className="mt-8"><Button href={single.href}>{single.label}</Button></div>}
        </div>
        {children}
      </div>
      {chips && (
        <>
          <p className="glass-pill absolute left-[70px] top-[470px] hidden gap-2 !px-5 !py-3 text-sm font-semibold xl:inline-flex" data-float><span aria-hidden="true">★</span>{chips[0].text}</p>
          <p className="glass-pill absolute right-[108px] top-[540px] hidden gap-2 !px-5 !py-3.5 text-sm font-semibold xl:inline-flex" data-float><Icon name={chips[1].icon} size={14} />{chips[1].text}</p>
        </>
      )}
      {full && <span className="sr-only">{site.name}</span>}
    </header>
  );
}
