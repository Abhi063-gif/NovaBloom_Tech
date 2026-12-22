"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { adminFetch, type Row } from "@/admin/api";
import { Counters } from "@/admin/Counters";

type Data = { leads: Row[]; audits: Row[]; services: Row[]; projects: Row[]; posts: Row[]; reviews: Row[]; subscribers: Row[] | null };
const get = async (p: string): Promise<Row[] | null> => adminFetch<Row[]>(`/admin/${p}`).catch(() => null);
const fmtDate = (v: unknown) => (v ? new Date(String(v)).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—");

export default function Dashboard() {
  const [d, setD] = useState<Data | null>(null);
  useEffect(() => {
    void Promise.all(["leads", "audits", "services", "projects", "posts", "reviews", "subscribers"].map(get)).then(([leads, audits, services, projects, posts, reviews, subscribers]) =>
      setD({ leads: leads ?? [], audits: audits ?? [], services: services ?? [], projects: projects ?? [], posts: posts ?? [], reviews: reviews ?? [], subscribers }));
  }, []);
  if (!d) return <p className="text-muted" role="status">Loading…</p>;

  const count = (rows: Row[], f: (r: Row) => boolean) => rows.filter(f).length;
  const won = count(d.leads, (l) => l.status === "won");
  const rated = d.reviews.filter((r) => Number(r.visible));
  const avg = rated.length ? (rated.reduce((s, r) => s + Number(r.rating), 0) / rated.length).toFixed(1) : "—";
  const kpis = [
    { v: count(d.leads, (l) => l.status === "new"), l: "New leads waiting" },
    { v: d.leads.length, l: `Total leads · ${d.leads.length ? Math.round((won / d.leads.length) * 100) : 0}% won` },
    { v: count(d.audits, (a) => a.status === "queued"), l: "Audits in queue" },
    { v: avg, l: `Avg. rating · ${rated.length} live reviews` },
    { v: count(d.services, (s) => Boolean(Number(s.visible))), l: "Active services" },
    { v: `${count(d.projects, (p) => Boolean(Number(p.published)))}/${d.projects.length}`, l: "Projects published" },
    { v: `${count(d.posts, (p) => p.status === "published")}/${d.posts.length}`, l: "Blog posts live" },
    d.subscribers
      ? { v: d.subscribers.length, l: "Newsletter subscribers" }
      : { v: count(d.audits, (a) => a.status === "done"), l: "Audits completed" },
  ];
  const days = Array.from({ length: 7 }, (_, i) => { const x = new Date(); x.setDate(x.getDate() - (6 - i)); return x; });
  const perDay = days.map((x) => ({ label: x.toLocaleDateString("en-GB", { weekday: "short" }), n: count(d.leads, (l) => new Date(String(l.created_at)).toDateString() === x.toDateString()) }));
  const max = Math.max(1, ...perDay.map((p) => p.n));
  const totalLeads = Math.max(1, d.leads.length);
  const pipeline = ["new", "contacted", "won", "lost"].map((s) => ({ s, n: count(d.leads, (l) => l.status === s) }));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="t-small mt-1 text-muted">Overview of inbound leads, audits, and live website content.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/admin/analytics" className="btn btn-ghost min-h-10! px-5! text-sm!">Analytics</Link>
          <Link href="/admin/leads" className="btn btn-primary min-h-10! px-5! text-sm!">Review leads</Link>
        </div>
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((k) => (
          <li key={k.l} className="card p-6!">
            <p className="text-4xl font-bold tabular-nums">{k.v}</p>
            <p className="t-small mt-1.5 text-muted">{k.l}</p>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid items-stretch gap-6 lg:grid-cols-[2fr_1fr]">
        <section className="card flex flex-col justify-between p-6!" aria-label="Leads last 7 days">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-lg font-semibold">Leads — last 7 days</h2>
            <span className="t-small text-muted tabular-nums">{perDay.reduce((s, p) => s + p.n, 0)} this week</span>
          </div>
          <ul className="mt-6 flex h-44 items-end gap-3 border-b border-line pb-3">
            {perDay.map((p, i) => (
              <li key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className={`t-small font-semibold tabular-nums ${p.n > 0 ? "text-navy" : "text-muted"}`}>{p.n}</span>
                <span className={`w-full max-w-12 rounded-t-input transition-colors ${p.n > 0 ? "bg-blue" : "bg-line"}`} style={{ height: `${Math.max(4, (p.n / max) * 108)}px` }} />
              </li>
            ))}
          </ul>
          <ul className="mt-2.5 flex gap-3" aria-hidden="true">
            {perDay.map((p, i) => <li key={i} className="t-small flex-1 text-center text-muted">{p.label}</li>)}
          </ul>
        </section>

        <section className="card flex flex-col justify-between p-6!" aria-label="Pipeline">
          <div>
            <h2 className="text-lg font-semibold">Pipeline</h2>
            <ul className="mt-5 space-y-4">
              {pipeline.map((p) => (
                <li key={p.s}>
                  <div className="flex items-center justify-between">
                    <span className={`pill pill-${p.s}`}>{p.s}</span>
                    <span className="font-bold tabular-nums">{p.n}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-pill bg-tint">
                    <div className="h-full rounded-pill bg-blue" style={{ width: `${(p.n / totalLeads) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-6 border-t border-line pt-4">
            <Link href="/admin/leads" className="text-sm font-semibold text-blue hover:text-navy">Open leads →</Link>
          </div>
        </section>
      </div>

      <Counters projectsPublished={count(d.projects, (p) => Boolean(Number(p.published)))} />

      <section className="card mt-6 overflow-hidden p-0!" aria-label="Latest leads">
        <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
          <h2 className="text-lg font-semibold">Latest leads</h2>
          <Link href="/admin/leads" className="text-sm font-semibold text-blue hover:text-navy">View all →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left">
            <thead className="bg-tint/60">
              <tr className="border-b border-line">{["Lead", "Service", "Status", "Received"].map((h) => <th key={h} scope="col" className="t-label whitespace-nowrap px-6 py-3.5 text-blue">{h}</th>)}</tr>
            </thead>
            <tbody>
              {d.leads.slice(0, 5).map((l) => (
                <tr key={l.id} className="border-b border-line last:border-0 hover:bg-tint/40">
                  <td className="px-6 py-3.5"><span className="block font-semibold">{String(l.name)}</span><span className="t-small text-muted">{String(l.email)}</span></td>
                  <td className="px-6 py-3.5 text-[0.9375rem]">{String(l.service ?? "—")}</td>
                  <td className="px-6 py-3.5"><span className={`pill pill-${String(l.status)}`}>{String(l.status)}</span></td>
                  <td className="px-6 py-3.5 text-[0.9375rem] tabular-nums text-muted">{fmtDate(l.created_at)}</td>
                </tr>
              ))}
              {d.leads.length === 0 && <tr><td colSpan={4} className="px-6 py-8 text-center text-muted">No leads yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
