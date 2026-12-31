"use client";
import Image from "next/image";
import Link from "next/link";
import type { ServicePageData } from "@/content/services";
import { footer, site as siteContent } from "@/content/site";
import { mapServices, mapSite } from "@/lib/cmsTransform";
import { CookieSettings } from "./CookieSettings";
import { Icon } from "./Icon";
import { useLiveCms } from "./LiveCms";
import { NewsletterForm } from "./forms";

type SiteInfo = ReturnType<typeof mapSite>;

const col = "t-label mb-4 font-sans text-sky";
const link = "text-[0.9375rem] leading-6 text-bg hover:text-coral";

export function FooterLive({ initialSite, initialServices, initialHasWork }: { initialSite: SiteInfo; initialServices: ServicePageData[]; initialHasWork: boolean }) {
  const live = useLiveCms();
  const site = live ? mapSite(live) : initialSite;
  const services = live ? mapServices(live) : initialServices;
  const hasWork = live ? live.projects.length > 0 : initialHasWork;

  return (
    <footer className="on-dark bg-navy text-bg">
      <div className="container-nb grid gap-12 pb-12 pt-[72px] max-md:grid-cols-2 max-md:gap-x-6 max-md:gap-y-10 max-md:pt-14 md:grid-cols-2 lg:grid-cols-[1.25fr_1fr_1fr_minmax(17rem,1.15fr)] lg:gap-x-8 lg:pb-12">
        <div className="max-md:col-span-2">
          <Image src="/brand/horizontal-color-on-dark.svg" alt="NovaBloom" width={258} height={44} className="h-9 w-auto" />
          <p className="mt-4 max-w-78 text-[0.9375rem] leading-6 text-bg">{footer.blurb}</p>
          <address className="mt-5 text-[0.9375rem] leading-6 not-italic text-bg">
            <a href={`mailto:${site.email}`} className="hover:text-bg">{site.email}</a><br />
            {site.phone.split(";").map((n) => n.trim()).filter(Boolean).map((n, i) => <span key={n}>{i > 0 && <br />}<a href={`tel:${n.replace(/\s/g, "")}`} className="hover:text-bg">{n}</a></span>)}
          </address>
          <ul aria-label="Social media" className="-ml-3 mt-4 flex">
            {siteContent.social.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`NovaBloom on ${s.label} (opens in a new tab)`} className="flex size-11 items-center justify-center rounded-pill text-bg transition-colors hover:text-coral">
                  <Icon name={s.icon} size={20} />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <nav aria-label="Services"><h2 className={col}>Services</h2><ul className="space-y-2.5">{services.map((d) => <li key={d.slug}><Link className={link} href={`/services/${d.slug}`}>{d.name}</Link></li>)}<li><Link className={link} href="/services#bundles">Bundles</Link></li></ul></nav>
        <nav aria-label="Quick links"><h2 className={col}>Quick links</h2><ul className="space-y-2.5">{footer.links.filter((l) => hasWork || l.href !== "/portfolio").map((l) => <li key={l.label}><Link className={link} href={l.href}>{l.label}</Link></li>)}</ul></nav>
        <div id="newsletter" className="min-w-0 max-md:col-span-2"><h2 className={col}>Newsletter</h2><p className="mb-4 text-[0.9375rem] leading-6 text-bg">Monthly growth tips, straight to your inbox.</p><NewsletterForm dark /></div>
      </div>
      <div className="container-nb"><div className="border-t border-blue/60">
        <div className="flex flex-col gap-3 pb-8 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="t-small text-sky">© NovaBloom. All rights reserved.</p>
          <ul className="flex flex-wrap items-center gap-y-2">{footer.legal.map((l) => <li key={l.label} className="after:mx-2.5 after:text-sky after:content-['·']"><Link className="t-small text-sky hover:text-bg" href={l.href}>{l.label}</Link></li>)}<li><CookieSettings /></li></ul>
        </div>
      </div></div>
    </footer>
  );
}
