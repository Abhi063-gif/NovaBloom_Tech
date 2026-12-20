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
      <div role="region" aria-label="Cookie consent" className="on-dark fixed inset-x-3 bottom-3 z-60 flex flex-col gap-3 rounded-panel border border-bg/20 bg-navy p-4 text-bg shadow-soft sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-md sm:gap-4 sm:p-5">
        <div>
          <div className="flex items-center justify-between gap-3">
            <p className="font-semibold">We value your privacy</p>
            <button type="button" onClick={() => setManaging(true)} className="cursor-pointer rounded-pill px-2 py-1 text-sm font-semibold text-line underline underline-offset-4 hover:text-bg">Manage</button>
          </div>
          <p className="t-small mt-1 text-line">Essential cookies run the site. Optional analytics cookies help us improve it.</p>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <Button onClick={() => choose("all")} className="min-h-10! px-3!">Accept all</Button>
          <Button variant="ghost" aria-label="Decline non-essential cookies" onClick={() => choose("essential")} className="min-h-10! px-3!">Decline</Button>
        </div>
      </div>
      {managing && <Preferences onClose={() => setManaging(false)} />}
    </>
  );
}
