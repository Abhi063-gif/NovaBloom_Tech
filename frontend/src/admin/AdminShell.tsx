"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { adminFetch, type Me } from "./api";

const MeContext = createContext<Me | null>(null);
export const useMe = (): Me => { const m = useContext(MeContext); if (!m) throw new Error("useMe outside AdminShell"); return m; };

const groups = [
  { title: "Inbox", items: [{ label: "Dashboard", href: "/admin" }, { label: "Leads", href: "/admin/leads" }, { label: "Audit requests", href: "/admin/audits" }] },
  { title: "Content", items: [{ label: "Services", href: "/admin/services" }, { label: "Pricing plans", href: "/admin/packages" }, { label: "Projects / Portfolio", href: "/admin/projects" }, { label: "Reviews", href: "/admin/reviews" }, { label: "Blog posts", href: "/admin/posts" }, { label: "Media", href: "/admin/media" }, { label: "FAQs", href: "/admin/faqs" }, { label: "Numbers", href: "/admin/numbers" }, { label: "Team", href: "/admin/team" }, { label: "Open roles", href: "/admin/jobs" }, { label: "Site lists", href: "/admin/lists" }] },
  { title: "Audience", items: [{ label: "Subscribers", href: "/admin/subscribers", admin: true }, { label: "Analytics", href: "/admin/analytics" }] },
  { title: "System", items: [{ label: "Users & roles", href: "/admin/users", admin: true }, { label: "Settings", href: "/admin/settings" }] },
];
const tabs = [{ label: "Home", href: "/admin", icon: "layers" }, { label: "Leads", href: "/admin/leads", icon: "users" }, { label: "Audits", href: "/admin/audits", icon: "search" }, { label: "Content", href: "/admin/services", icon: "edit" }];

export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [me, setMe] = useState<Me | null>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const menu = menuFor === pathname;

  useEffect(() => {
    adminFetch<{ user: Me }>("/auth/me").then((r) => setMe(r.user)).catch(() => router.replace("/admin/login"));
  }, [router]);

  const logout = async () => { await adminFetch("/auth/logout", { method: "POST" }).catch(() => undefined); router.replace("/admin/login"); };
  if (!me) {
    return (
      <div data-admin className="flex min-h-screen items-center justify-center bg-bg text-muted" role="status">
        <div className="rounded-panel border border-line bg-bg px-6 py-4 text-sm font-medium shadow-soft">Loading workspace…</div>
      </div>
    );
  }

  const current = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href)) ? "page" : undefined;
  const nav = (
    <nav aria-label="Admin" className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 py-5">
      {groups.map((g) => (
        <div key={g.title}>
          <p className="t-label mb-2 px-3 text-sky">{g.title}</p>
          <ul className="space-y-1">
            {g.items.filter((i) => !("admin" in i) || me.role === "admin").map((i) => (
              <li key={i.href}><Link href={i.href} aria-current={current(i.href)} className="block rounded-pill px-4 py-2 text-[0.9375rem] font-semibold text-line transition-colors hover:bg-bg/10 hover:text-bg aria-[current=page]:bg-coral aria-[current=page]:text-navy">{i.label}</Link></li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <MeContext.Provider value={me}>
      <div data-admin className="min-h-screen bg-bg text-navy lg:pl-[248px]">
        <aside className="on-dark fixed inset-y-0 left-0 hidden w-[248px] flex-col bg-navy text-bg lg:flex">
          <div className="flex h-18 items-center border-b border-bg/10 px-6"><Image src="/brand/horizontal-color-on-dark.svg" alt="NovaBloom" width={164} height={28} className="h-7 w-auto" /></div>
          {nav}
        </aside>

        <header className="sticky top-0 z-30 flex h-18 items-center justify-between gap-4 border-b border-line bg-bg/95 px-4 backdrop-blur-md lg:px-10">
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Open menu" onClick={() => setMenuFor(pathname)} className="inline-flex size-10 cursor-pointer items-center justify-center rounded-pill border border-line text-navy hover:bg-tint lg:hidden"><Icon name="menu" /></button>
            <div className="hidden items-center gap-2.5 lg:flex">
              <span className="t-small text-muted">Signed in as <strong className="font-semibold text-navy">{me.full_name}</strong></span>
              <span className={`pill pill-${me.role}`}>{me.role}</span>
              {Boolean(Number(me.is_main)) && <span className="pill pill-new">Main</span>}
            </div>
            <p className="font-semibold lg:hidden">NovaBloom Admin</p>
          </div>
          <div className="flex items-center gap-2.5">
            <Link href="/" target="_blank" rel="noopener noreferrer" className="btn btn-ghost min-h-10! hidden px-4! text-sm! sm:inline-flex">View site</Link>
            <button type="button" onClick={logout} className="btn btn-dark min-h-10! px-5! text-sm!">Sign out</button>
          </div>
        </header>

        <main className="mx-auto max-w-[1192px] px-4 py-8 pb-28 lg:px-10 lg:pb-12">{children}</main>

        <nav aria-label="Admin tabs" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-bg lg:hidden">
          {tabs.map((t) => <Link key={t.href} href={t.href} aria-current={current(t.href)} className="flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold text-muted aria-[current=page]:text-coral"><Icon name={t.icon} size={22} />{t.label}</Link>)}
          <button type="button" onClick={() => setMenuFor(pathname)} className="flex min-h-16 cursor-pointer flex-col items-center justify-center gap-1 text-xs font-semibold text-muted"><Icon name="menu" size={22} />More</button>
        </nav>

        {menu && (
          <div className="fixed inset-0 z-70 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
            <button type="button" aria-label="Close menu" className="absolute inset-0 cursor-default bg-navy/60" onClick={() => setMenuFor(null)} />
            <div className="on-dark absolute inset-y-0 left-0 flex w-[264px] flex-col bg-navy text-bg shadow-soft">
              <div className="flex h-18 items-center justify-between border-b border-bg/10 px-6">
                <Image src="/brand/horizontal-color-on-dark.svg" alt="NovaBloom" width={164} height={28} className="h-7 w-auto" />
                <button type="button" aria-label="Close menu" onClick={() => setMenuFor(null)} className="inline-flex size-9 cursor-pointer items-center justify-center rounded-pill text-line hover:bg-bg/10 hover:text-bg"><Icon name="close" /></button>
              </div>
              {nav}
            </div>
          </div>
        )}
      </div>
    </MeContext.Provider>
  );
}
