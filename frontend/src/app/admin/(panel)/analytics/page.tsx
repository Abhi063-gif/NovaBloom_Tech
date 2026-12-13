"use client";
import { useEffect, useState } from "react";
import { adminFetch } from "@/admin/api";

type Data = {
  days: number; totals: { views: number; leads: number; audits: number; subscribers: number; conversion: number };
  series: { day: string; views: number; leads: number }[]; topPages: { path: string; views: number }[]; sources: { source: string; leads: number }[];
};

export default function Analytics() {
  const [days, setDays] = useState(28);
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    adminFetch<Data>(`/admin/analytics?days=${days}`).then((d) => { if (alive) { setData(d); setError(""); } }).catch((e: unknown) => { if (alive) setError(e instanceof Error ? e.message : "Could not load analytics"); });
    return () => { alive = false; };
  }, [days]);

  if (error) return <p role="alert" className="field-error">{error}</p>;
  if (!data) return <p className="text-muted" role="status">Loading…</p>;
  const max = Math.max(1, ...data.series.map((s) => s.views));
  const maxSrc = Math.max(1, ...data.sources.map((s) => s.leads));
  const kpis = [[data.totals.views, "Page views"], [data.totals.leads, "Leads generated"], [`${data.totals.conversion}%`, "View → lead rate"], [data.totals.audits, "Audit requests"]] as const;
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-3xl font-bold">Analytics</h1><p className="t-small mt-1 text-muted">First-party, cookieless page views counted on this site. Visitors who chose essential-only are not counted.</p></div>
        <div className="flex gap-3" role="group" aria-label="Date range">{[7, 28, 90].map((d) => <button key={d} type="button" className="chip" aria-pressed={days === d} onClick={() => setDays(d)}>{d} days</button>)}</div>
      </div>
      <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">{kpis.map(([v, l]) => <li key={l} className="card !p-5"><p className="text-4xl font-bold">{v}</p><p className="t-small mt-1 text-muted">{l}</p></li>)}</ul>
      <div className="mt-8 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <section className="card" aria-label="Page views per day"><h2 className="text-lg font-semibold">Page views per day</h2>
          {data.totals.views === 0 ? <p className="mt-6 text-muted">No visits recorded yet. They appear here as people browse the site.</p>
            : <ul className="mt-6 flex h-48 items-end gap-px" aria-label="Daily page views">{data.series.map((s) => <li key={s.day} className="flex h-full flex-1 items-end" title={`${s.day}: ${s.views} views, ${s.leads} leads`}><span className="w-full rounded-t-input bg-sky" style={{ height: `${Math.max(2, (s.views / max) * 100)}%` }} /></li>)}</ul>}
        </section>
        <section className="card" aria-label="Lead sources"><h2 className="text-lg font-semibold">Where leads come from</h2>
          {data.sources.length === 0 ? <p className="mt-4 text-muted">No leads in this period.</p>
            : <ul className="mt-4 space-y-4">{data.sources.map((s) => <li key={s.source}><div className="flex justify-between text-[0.9375rem]"><span>{s.source}</span><span className="font-semibold">{s.leads}</span></div><div className="mt-1 h-2 rounded-pill bg-tint"><div className="h-2 rounded-pill bg-blue" style={{ width: `${(s.leads / maxSrc) * 100}%` }} /></div></li>)}</ul>}
        </section>
      </div>
      <section className="card mt-6" aria-label="Top pages"><h2 className="text-lg font-semibold">Top pages</h2>
        {data.topPages.length === 0 ? <p className="mt-4 text-muted">Nothing yet.</p> : <ul className="mt-4 divide-y divide-line">{data.topPages.map((p) => <li key={p.path} className="flex justify-between py-2 text-[0.9375rem]"><span>{p.path}</span><span className="font-semibold">{p.views}</span></li>)}</ul>}
      </section>
    </div>
  );
}
