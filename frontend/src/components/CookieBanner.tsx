"use client";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { getConsent, setConsent, type Consent } from "@/lib/consent";
import { Button } from "./Button";
import { Modal } from "./Modal";

const subscribe = (cb: () => void) => { window.addEventListener("nb-consent", cb); return () => window.removeEventListener("nb-consent", cb); };

function Preferences({ onClose }: { onClose: () => void }) {
  const [analytics, setAnalytics] = useState(false);
  const save = () => { setConsent(analytics ? "all" : "essential"); onClose(); };
  return (
    <Modal title="Cookie preferences" onClose={onClose} labelledBy="cookie-prefs-title">
      <p className="t-small mt-2 text-muted">Choose which cookies we may use. You can change this at any time from the footer.</p>
      <ul className="mt-6 space-y-4">
        <li className="flex items-start justify-between gap-6 rounded-card border border-line p-4">
          <div><p className="font-semibold">Essential</p><p className="t-small text-muted">Needed to run the site, keep forms safe and remember this choice. Always on.</p></div>
          <input type="checkbox" checked disabled aria-label="Essential cookies, always on" className="mt-1 size-5 accent-blue" />
        </li>
        <li className="flex items-start justify-between gap-6 rounded-card border border-line p-4">
          <label htmlFor="cookie-analytics" className="cursor-pointer"><span className="block font-semibold">Analytics</span><span className="t-small text-muted">Anonymous visit counts that help us improve pages.</span></label>
          <input id="cookie-analytics" type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} className="mt-1 size-5 accent-blue" />
        </li>
      </ul>
      <div className="mt-6 flex justify-end gap-3"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button onClick={save}>Save choices</Button></div>
    </Modal>
  );
}

export function CookieBanner() {
  const pathname = usePathname();
  const undecided = useSyncExternalStore(subscribe, () => getConsent() === null, () => false);
  const [managing, setManaging] = useState(false);
  if (!undecided || pathname?.startsWith("/admin")) return null;
  const choose = (v: Consent) => setConsent(v);
  return (
    <>
      <div role="region" aria-label="Cookie consent" className="on-dark glass fixed inset-x-4 bottom-4 z-60 mx-auto flex max-w-[1200px] flex-col gap-4 rounded-panel p-5 text-bg shadow-soft md:flex-row md:items-center md:justify-between md:gap-8 md:px-8">
        <div className="max-w-2xl">
          <p className="font-semibold">We value your privacy</p>
          <p className="t-small mt-1 text-line">We use essential cookies to run the site and optional analytics cookies to improve it. You can accept all, decline non-essential, or manage your choices.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => setManaging(true)} className="cursor-pointer text-sm font-semibold underline underline-offset-4">Manage</button>
          <Button variant="ghost" onClick={() => choose("essential")} className="min-h-11!">Decline non-essential</Button>
          <Button onClick={() => choose("all")} className="min-h-11!">Accept all</Button>
        </div>
      </div>
      {managing && <Preferences onClose={() => setManaging(false)} />}
    </>
  );
}
