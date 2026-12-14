"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { adminFetch, type Row } from "@/admin/api";
import { Counters } from "@/admin/Counters";

type Data = { leads: Row[]; audits: Row[]; services: Row[]; projects: Row[]; posts: Row[]; reviews: Row[]; subscribers: Row[] | null };
const get = async (p: string): Promise<Row[] | null> => adminFetch<Row[]>(`/admin/${p}`).catch(() => null);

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
    ...(d.subscribers ? [{ v: d.subscribers.length, l: "Newsletter subscribers" }] : []),
  ];
  const days = Array.from({ length: 7 }, (_, i) => { const x = new Date(); x.setDate(x.getDate() - (6 - i)); return x; });
  const perDay = days.map((x) => ({ label: x.toLocaleDateString("en-GB", { weekday: "short" }), n: count(d.leads, (l) => new Date(String(l.created_at)).toDateString() === x.toDateString()) }));
  const max = Math.max(1, ...perDay.map((p) => p.n));
  const pipeline = ["new", "contacted", "won", "lost"].map((s) => ({ s, n: count(d.leads, (l) => l.status === s) }));

  return (
    <div>
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">{kpis.map((k) => <li key={k.l} className="card p-5!"><p className="text-4xl font-bold">{k.v}</p><p className="t-small mt-1 text-muted">{k.l}</p></li>)}</ul>
      <div className="mt-8 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <section className="card" aria-label="Leads last 7 days">
          <h2 className="text-lg font-semibold">Leads — last 7 days</h2>
          <ul className="mt-6 flex h-40 items-end gap-3">{perDay.map((p, i) => <li key={i} className="flex flex-1 flex-col items-center gap-2"><span className="t-small font-semibold">{p.n}</span><span className="w-full rounded-t-input bg-sky" style={{ height: `${Math.max(4, (p.n / max) * 100)}px` }} /><span className="t-small text-muted">{p.label}</span></li>)}</ul>
        </section>
        <section className="card" aria-label="Pipeline">
          <h2 className="text-lg font-semibold">Pipeline</h2>
          <ul className="mt-4 space-y-3">{pipeline.map((p) => <li key={p.s} className="flex items-center justify-between"><span className={`pill pill-${p.s}`}>{p.s}</span><span className="font-bold">{p.n}</span></li>)}</ul>
          <Link href="/admin/leads" className="mt-5 inline-block font-semibold text-blue underline">Open leads →</Link>
        </section>
      </div>
      <Counters projectsPublished={count(d.projects, (p) => Boolean(Number(p.published)))} />
      <section className="card mt-6 p-0! overflow-hidden" aria-label="Latest leads">
        <h2 className="p-6 pb-2 text-lg font-semibold">Latest leads</h2>
        <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left"><thead><tr className="border-b border-line">{["Lead", "Service", "Status", "Received"].map((h) => <th key={h} scope="col" className="t-label p-4 text-blue">{h}</th>)}</tr></thead>
          <tbody>{d.leads.slice(0, 5).map((l) => <tr key={l.id} className="border-b border-line last:border-0"><td className="p-4"><span className="block font-semibold">{String(l.name)}</span><span className="t-small text-muted">{String(l.email)}</span></td><td className="p-4">{String(l.service ?? "—")}</td><td className="p-4"><span className={`pill pill-${String(l.status)}`}>{String(l.status)}</span></td><td className="p-4">{new Date(String(l.created_at)).toLocaleDateString("en-GB")}</td></tr>)}
            {d.leads.length === 0 && <tr><td colSpan={4} className="p-6 text-muted">No leads yet.</td></tr>}</tbody></table></div>
      </section>
    </div>
  );
}
