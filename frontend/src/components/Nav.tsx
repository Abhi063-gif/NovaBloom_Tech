"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nav, site } from "@/content/site";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { useLiveCms } from "./LiveCms";

const menu = [...nav, { label: "FAQ", href: "/faq" }];

/** `hasWork`: Portfolio is linked only once there is a published project to show. */
export function Nav({ hasWork = false }: { hasWork?: boolean }) {
  const live = useLiveCms();
  const showWork = live ? live.projects.length > 0 : hasWork;
  const visible = (l: { href: string }) => showWork || l.href !== "/portfolio";
  const pathname = usePathname();
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === pathname;
  const setOpen = (v: boolean) => setOpenFor(v ? pathname : null);
  const [scrolled, setScrolled] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpenFor(null); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [open]);

  const active = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-pill focus:bg-coral focus:px-4 focus:py-2 focus:text-navy">Skip to content</a>
      <div className="fixed inset-x-0 top-0 z-50 px-4 pt-4 md:px-6 md:pt-6">
        <nav aria-label="Main" className={`glass on-dark mx-auto flex h-[68px] max-w-[1320px] items-center rounded-pill pl-5 pr-2 max-md:h-15 transition-[background-color,box-shadow] duration-300 md:pl-[30px] md:pr-[13px] ${scrolled ? "glass-scrolled shadow-soft" : ""}`}>
          <Link href="/" aria-label="NovaBloom home" className="flex items-center rounded-pill">
            <Image src="/brand/horizontal-color-on-dark.svg" alt="NovaBloom" width={258} height={44} priority className="h-9 w-auto max-md:h-7.5" />
          </Link>
          <ul className="ml-auto mr-8 hidden items-center gap-8 lg:flex">
            {nav.filter(visible).map((l) => (
              <li key={l.href}><Link href={l.href} className="nav-link" aria-current={active(l.href)}>{l.label}</Link></li>
            ))}
          </ul>
          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <Button href="/contact" className="hidden !min-h-11 !px-[1.65rem] sm:inline-flex">Book a Call</Button>
            <button type="button" aria-label="Open menu" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(true)} className="inline-flex size-11 cursor-pointer items-center justify-center rounded-pill text-bg lg:hidden"><Icon name="menuLight" size={22} stroke={1.5} /></button>
          </div>
        </nav>
      </div>

      {open && (
        <div id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu" className="on-dark gradient-signature fixed inset-0 z-[70] flex flex-col overflow-y-auto px-6 pb-8 pt-4 text-bg md:pt-6">
          <div className="-mr-2.5 flex h-[68px] shrink-0 items-center justify-between max-md:h-15">
            <Image src="/brand/horizontal-color-on-dark.svg" alt="NovaBloom" width={258} height={44} className="h-9 w-auto max-md:h-7.5" />
            <button ref={closeRef} type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="inline-flex size-11 cursor-pointer items-center justify-center rounded-pill transition-colors hover:bg-bg/10"><Icon name="close" size={22} stroke={1.5} /></button>
          </div>
          <ul className="menu-list mt-4 flex flex-col border-t border-bg/15">
            {menu.filter(visible).map((l) => (
              <li key={l.href} className="border-b border-bg/15">
                <Link href={l.href} aria-current={active(l.href)} className="group flex min-h-14 items-center justify-between text-lg font-medium leading-7 transition-colors aria-[current=page]:text-coral">
                  {l.label}
                  <Icon name="arrow" size={18} stroke={1.5} className="text-sky transition-transform duration-300 group-hover:translate-x-1 group-aria-[current=page]:text-coral" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-col gap-4 pt-10">
            <Button href="/contact" className="w-full">Book a Call</Button>
            <p className="t-small text-center text-line"><a href={`mailto:${site.email}`} className="font-semibold text-bg underline underline-offset-4">{site.email}</a></p>
          </div>
        </div>
      )}
    </>
  );
}
