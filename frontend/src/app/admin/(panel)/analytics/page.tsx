"use client";
import { useEffect, useState } from "react";
import { adminFetch } from "@/admin/api";

type Data = {
  days: number; totals: { views: number; leads: number; audits: number; subscribers: number; conversion: number };
  series: { day: string; views: number; leads: number }[]; topPages: { path: string; views: number }[]; sources: { source: string; leads: number }[];
};

const fmtShortDay = (day: string) => new Date(day).toLocaleDateString("en-GB", { day: "2-digit", month: "short" });

export default function Analytics() {
  const [days, setDays] = useState(28);
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    adminFetch<Data>(`/admin/analytics?days=${days}`).then((d) => { if (alive) { setData(d); setError(""); } }).catch((e: unknown) => { if (alive) setError(e instanceof Error ? e.message : "Could not load analytics"); });
    return () => { alive = false; };
  }, [days]);

  if (error) return <div role="alert" className="rounded-card border border-coral bg-tint px-4 py-3 text-sm font-medium text-navy">{error}</div>;
  if (!data) return <p className="text-muted" role="status">Loading…</p>;
  const max = Math.max(1, ...data.series.map((s) => s.views));
  const maxSrc = Math.max(1, ...data.sources.map((s) => s.leads));
  const kpis = [[data.totals.views, "Page views"], [data.totals.leads, "Leads generated"], [`${data.totals.conversion}%`, "View → lead rate"], [data.totals.audits, "Audit requests"]] as const;
  const firstDay = data.series[0]?.day;
  const midDay = data.series[Math.floor(data.series.length / 2)]?.day;
  const lastDay = data.series[data.series.length - 1]?.day;

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Analytics</h1>
          <p className="t-small mt-1.5 text-muted">First-party, cookieless page views counted on this site. Visitors who chose essential-only are not counted.</p>
        </div>
        <div className="flex gap-2 rounded-pill border border-line bg-bg p-1" role="group" aria-label="Date range">
          {[7, 28, 90].map((d) => (
            <button key={d} type="button" className="chip min-h-9! border-transparent! px-3.5! text-xs!" aria-pressed={days === d} onClick={() => setDays(d)}>{d} days</button>
          ))}
        </div>
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map(([v, l]) => (
          <li key={l} className="card p-6!">
            <p className="text-4xl font-bold tabular-nums">{v}</p>
            <p className="t-small mt-1.5 text-muted">{l}</p>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid items-stretch gap-6 lg:grid-cols-[2fr_1fr]">
        <section className="card flex flex-col justify-between p-6!" aria-label="Page views per day">
          <h2 className="text-lg font-semibold">Page views per day</h2>
          {data.totals.views === 0 ? (
            <div className="mt-6 flex min-h-48 items-center justify-center rounded-input border border-dashed border-line bg-tint/30 p-6 text-center text-muted">
              No visits recorded yet. They appear here as people browse the site.
            </div>
          ) : (
            <div>
              <ul className="mt-6 flex h-48 items-end gap-1 border-b border-line pb-2" aria-label="Daily page views">
                {data.series.map((s) => (
                  <li key={s.day} className="flex h-full flex-1 items-end" title={`${s.day}: ${s.views} views, ${s.leads} leads`}>
                    <span className={`w-full rounded-t-sm ${s.views > 0 ? "bg-blue" : "bg-line"}`} style={{ height: `${Math.max(3, (s.views / max) * 100)}%` }} />
                  </li>
                ))}
              </ul>
              {firstDay && lastDay && (
                <div className="t-small mt-2.5 flex justify-between text-muted tabular-nums">
                  <span>{fmtShortDay(firstDay)}</span>
                  {midDay && <span>{fmtShortDay(midDay)}</span>}
                  <span>{fmtShortDay(lastDay)}</span>
                </div>
              )}
            </div>
          )}
        </section>

        <section className="card p-6!" aria-label="Lead sources">
          <h2 className="text-lg font-semibold">Where leads come from</h2>
          {data.sources.length === 0 ? (
            <p className="mt-6 text-muted">No leads in this period.</p>
          ) : (
            <ul className="mt-5 space-y-4">
              {data.sources.map((s) => (
                <li key={s.source}>
                  <div className="flex justify-between gap-3 text-[0.9375rem]">
                    <span className="truncate">{s.source}</span>
                    <span className="font-semibold tabular-nums">{s.leads}</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-pill bg-tint">
                    <div className="h-full rounded-pill bg-blue" style={{ width: `${(s.leads / maxSrc) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card mt-6 p-6!" aria-label="Top pages">
        <h2 className="text-lg font-semibold">Top pages</h2>
        {data.topPages.length === 0 ? (
          <p className="mt-4 text-muted">Nothing yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line border-t border-line">
            {data.topPages.map((p) => (
              <li key={p.path} className="flex items-center justify-between gap-4 py-3 text-[0.9375rem]">
                <span className="truncate font-medium">{p.path}</span>
                <span className="font-semibold tabular-nums text-blue">{p.views}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
