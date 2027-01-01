"use client";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Button } from "@/components/Button";
import { Field } from "@/components/Field";
import { Icon } from "@/components/Icon";
import { ApiError, adminFetch, type Row } from "./api";
import { useMe } from "./AdminShell";
import { AuditReport } from "./AuditReport";
import { ArticleField } from "./ArticleField";
import { ImageField } from "./ImageField";
import { LeadDetail } from "./LeadDetail";
import { Modal } from "./Modal";
import { resources, type FieldDef } from "./resources";

const fmtDate = (v: unknown) => (v ? new Date(String(v)).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—");

const WIDE_FIELDS = new Set(["tagline", "headline_result", "meta_title", "services_delivered", "best_for", "question", "title", "label"]);

function Cell({ row, col }: { row: Row; col: { key: string; kind?: string } }) {
  const v = row[col.key];
  if (col.kind === "pill") return <span className={`pill pill-${String(v)}`}>{String(v)}</span>;
  if (col.kind === "date") return <span className="whitespace-nowrap tabular-nums text-muted">{fmtDate(v)}</span>;
  if (col.kind === "bool") return <span className={`pill ${Number(v) ? "pill-active" : "pill-hidden"}`}>{Number(v) ? "Yes" : "No"}</span>;
  if (col.kind === "sub") {
    const thumb = String(row.photo ?? row.avatar ?? row.cover_image ?? "").trim();
    const sub = String(row.email ?? row.slug ?? row.client ?? row.company ?? row.author ?? "");
    return (
      <div className="flex items-center gap-3">
        {thumb && (
          <div className="relative size-10 shrink-0 overflow-hidden rounded-input border border-line bg-tint">
            <Image src={thumb} alt="" fill sizes="40px" className="object-cover" unoptimized />
          </div>
        )}
        <div className="min-w-0">
          <span className="flex flex-wrap items-center gap-2 font-semibold text-navy">
            <span>{String(v ?? "—")}</span>
            {Boolean(Number(row.is_main)) && <span className="pill pill-new">Main</span>}
          </span>
          {sub && <span className="t-small block truncate text-muted">{sub}</span>}
        </div>
      </div>
    );
  }
  if (col.key === "rating" && v !== null && v !== undefined && v !== "") return <span className="font-semibold tabular-nums">{String(v)} / 5</span>;
  if (col.key === "display_order" && v !== null && v !== undefined && v !== "") return <span className="tabular-nums text-muted">{String(v)}</span>;
  return <>{v === null || v === undefined || v === "" ? "—" : String(v)}</>;
}

function RowForm({ fields, row, onSubmit, onCancel, busy, errors, submitLabel }: { fields: FieldDef[]; row: Row | null; onSubmit: (v: Record<string, unknown>) => void; onCancel: () => void; busy: boolean; errors: Record<string, string>; submitLabel: string }) {
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const out: Record<string, unknown> = {};
    for (const f of fields) {
      if (f.type === "password") {
        const pw = String(fd.get(f.name) ?? "");
        if (pw) out[f.name] = pw;
        continue;
      }
      out[f.name] = f.type === "checkbox" ? (fd.get(f.name) ? 1 : 0) : f.type === "number" ? Number(fd.get(f.name) || 0) : String(fd.get(f.name) ?? "");
    }
    onSubmit(out);
  };
  return (
    <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
      {fields.map((f) => {
        const dv = row?.[f.name];
        const isWide = f.type === "textarea" || f.type === "image" || WIDE_FIELDS.has(f.name);
        const span = isWide ? "sm:col-span-2" : "";
        if (f.type === "checkbox") {
          return (
            <label key={f.name} className="flex min-h-12 cursor-pointer items-center gap-3 self-end rounded-input border border-line bg-tint/40 px-4 py-2.5 text-sm font-semibold text-navy transition-colors hover:border-sky">
              <input type="checkbox" name={f.name} defaultChecked={row ? Boolean(Number(dv)) : true} className="size-4.5 accent-blue" />
              <span>{f.label}</span>
            </label>
          );
        }
        if (f.type === "image") return <div key={`${f.name}-${String(row?.id ?? "new")}`} className="sm:col-span-2"><ImageField name={f.name} label={f.label} defaultValue={String(dv ?? "")} error={errors[f.name]} /></div>;
        if (f.type === "article") return <div key={`${f.name}-${String(row?.id ?? "new")}`} className="sm:col-span-2"><ArticleField name={f.name} label={f.label} defaultValue={String(dv ?? "")} error={errors[f.name]} /></div>;
        if (f.type === "select") return <div key={f.name} className={span}><Field as="select" label={f.label} name={f.name} error={errors[f.name]} defaultValue={String(dv ?? f.options?.[0] ?? "")}>{f.options?.map((o) => <option key={o}>{o}</option>)}</Field></div>;
        if (f.type === "password") return <div key={f.name} className={span}><Field label={f.label} name={f.name} type="password" required={f.required} minLength={f.required ? 10 : undefined} autoComplete="new-password" defaultValue="" error={errors[f.name]} /></div>;
        return <div key={f.name} className={span}><Field as={f.type === "textarea" ? "textarea" : "input"} label={f.label} name={f.name} type={f.type === "textarea" ? undefined : f.type} required={f.required} placeholder={f.placeholder} defaultValue={dv === null || dv === undefined ? "" : String(dv)} error={errors[f.name]} /></div>;
      })}
      <div className="mt-2 flex justify-end gap-3 border-t border-line pt-5 sm:col-span-2">
        <Button variant="ghost" className="min-h-10! px-5! text-sm!" onClick={onCancel}>Cancel</Button>
        <Button type="submit" className="min-h-10! px-5! text-sm!" disabled={busy}>{busy ? "Saving…" : submitLabel}</Button>
      </div>
    </form>
  );
}

export function ResourcePage({ resource }: { resource: string }) {
  const def = resources[resource] as (typeof resources)[string];
  const me = useMe();
  const isMain = Boolean(Number(me.is_main));
  const canWrite = def.write.includes(me.role) && (def.key !== "users" || isMain);
  const hasInspect = def.key === "leads" || def.key === "audits";
  const showActions = canWrite || hasInspect;
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("All");
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [deleting, setDeleting] = useState<Row | null>(null);
  const [viewing, setViewing] = useState<Row | null>(null);
  const [running, setRunning] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [version, setVersion] = useState(0);
  const load = useCallback(async () => { setVersion((v) => v + 1); }, []);
  useEffect(() => {
    let alive = true;
    adminFetch<Row[]>(`/admin/${def.key}`).then((r) => { if (alive) { setRows(r); setError(""); } }).catch((e: unknown) => { if (alive) setError(e instanceof Error ? e.message : "Could not load data"); });
    return () => { alive = false; };
  }, [def.key, version]);

  const shown = useMemo(() => (rows ?? []).filter((r) => (status === "All" || r.status === status) && (!q || def.searchKeys.some((k) => String(r[k] ?? "").toLowerCase().includes(q.toLowerCase())))), [rows, q, status, def.searchKeys]);
  const counts = useMemo(() => { const c: Record<string, number> = {}; for (const r of rows ?? []) c[String(r.status)] = (c[String(r.status)] ?? 0) + 1; return c; }, [rows]);

  const save = async (values: Record<string, unknown>) => {
    setBusy(true); setErrors({});
    try {
      if (editing === "new") await adminFetch(`/admin/${def.key}`, { method: "POST", body: values });
      else if (editing) await adminFetch(`/admin/${def.key}/${editing.id}`, { method: "PATCH", body: values });
      setEditing(null); await load();
    } catch (e) { if (e instanceof ApiError) { setErrors(e.fields); setError(e.fields && Object.keys(e.fields).length ? "" : e.message); } } finally { setBusy(false); }
  };
  const runAudit = async (r: Row) => {
    setRunning(r.id); setError("");
    try { const done = await adminFetch<Row>(`/admin/audits/${r.id}/run`, { method: "POST" }); await load(); setViewing(done); } catch (e) { setError(e instanceof Error ? e.message : "Audit failed"); } finally { setRunning(null); }
  };
  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try { await adminFetch(`/admin/${def.key}/${deleting.id}`, { method: "DELETE" }); setDeleting(null); await load(); } catch (e) { setError(e instanceof Error ? e.message : "Delete failed"); setDeleting(null); } finally { setBusy(false); }
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold">{def.title}</h1>
            {!canWrite && <span className="rounded-pill bg-tint px-3 py-1 text-xs font-semibold text-blue">{def.key === "users" ? "Main admin only" : "View only"}</span>}
          </div>
          {def.intro && <p className="t-small mt-1.5 text-muted">{def.intro}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {def.key !== "settings" && <a className="btn btn-ghost min-h-10! px-5! text-sm!" href={`/api/admin/${def.key}/export.csv`} download>Export CSV</a>}
          {canWrite && def.canCreate !== false && <Button className="min-h-10! px-5! text-sm!" onClick={() => { setErrors({}); setEditing("new"); }}>+ Add {def.singular}</Button>}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-bg p-3.5 sm:px-4">
        <div className="flex flex-wrap items-center gap-2">
          {def.statusFilter ? ["All", ...def.statusFilter].map((s) => (
            <button key={s} type="button" className="chip min-h-9! px-3.5! text-xs!" aria-pressed={status === s} onClick={() => setStatus(s)}>
              {s === "All" ? `All (${rows?.length ?? 0})` : `${s[0]?.toUpperCase()}${s.slice(1)} (${counts[s] ?? 0})`}
            </button>
          )) : (
            <span className="px-2 text-sm font-semibold text-muted tabular-nums">
              {rows === null ? "Loading…" : q ? `${shown.length} of ${rows.length} shown` : `${rows.length} ${rows.length === 1 ? def.singular : def.title.toLowerCase()}`}
            </span>
          )}
        </div>
        <div className="relative w-full sm:w-68">
          <label htmlFor="admin-search" className="sr-only">Search {def.title}</label>
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"><Icon name="search" size={16} /></span>
          <input id="admin-search" className="field min-h-10! py-2! pl-9! pr-9! text-sm!" placeholder={`Search ${def.title.toLowerCase()}…`} value={q} onChange={(e) => setQ(e.target.value)} />
          {q && (
            <button type="button" aria-label="Clear search" onClick={() => setQ("")} className="absolute right-2 top-1/2 inline-flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-pill text-muted hover:bg-tint hover:text-navy">
              <Icon name="close" size={14} />
            </button>
          )}
        </div>
      </div>

      {error && <div role="alert" className="mt-4 rounded-card border border-coral bg-tint px-4 py-3 text-sm font-medium text-navy">{error}</div>}

      <div className="mt-4 overflow-x-auto rounded-card border border-line bg-bg">
        <table className="w-full min-w-[640px] text-left">
          <caption className="sr-only">{def.title}</caption>
          <thead className="bg-tint/60">
            <tr className="border-b border-line">
              {def.cols.map((c) => <th key={c.key} scope="col" className="t-label whitespace-nowrap px-4 py-3.5 text-blue">{c.label}</th>)}
              {showActions && <th scope="col" className="t-label whitespace-nowrap px-4 py-3.5 text-right text-blue">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {rows === null && <tr><td className="px-4 py-10 text-center text-muted" colSpan={def.cols.length + (showActions ? 1 : 0)}>Loading…</td></tr>}
            {rows !== null && shown.length === 0 && <tr><td className="px-4 py-10 text-center text-muted" colSpan={def.cols.length + (showActions ? 1 : 0)}>{q || status !== "All" ? "No matching records found." : "Nothing here yet."}</td></tr>}
            {shown.map((r) => (
              <tr key={r.id} className="border-b border-line last:border-0 hover:bg-tint/40">
                {def.cols.map((c) => <td key={c.key} className="px-4 py-3.5 align-middle text-[0.9375rem]"><Cell row={r} col={c} /></td>)}
                {showActions && (
                  <td className="px-4 py-3.5 align-middle">
                    <div className="flex flex-wrap justify-end gap-2">
                      {def.key === "leads" && <button type="button" className="inline-flex cursor-pointer items-center rounded-pill border border-line bg-bg px-3 py-1 text-xs font-semibold text-blue transition-colors hover:border-blue hover:bg-tint" onClick={() => setViewing(r)}>View</button>}
                      {def.key === "audits" && (
                        <>
                          <button type="button" className="inline-flex cursor-pointer items-center rounded-pill border border-line bg-bg px-3 py-1 text-xs font-semibold text-blue transition-colors hover:border-blue hover:bg-tint" onClick={() => setViewing(r)}>Report</button>
                          {canWrite && <button type="button" className="inline-flex cursor-pointer items-center rounded-pill border border-line bg-bg px-3 py-1 text-xs font-semibold text-blue transition-colors hover:border-blue hover:bg-tint disabled:opacity-50" disabled={running === r.id} onClick={() => void runAudit(r)}>{running === r.id ? "Running…" : "Run audit"}</button>}
                        </>
                      )}
                      {canWrite && <button type="button" className="inline-flex cursor-pointer items-center rounded-pill border border-line bg-bg px-3 py-1 text-xs font-semibold text-blue transition-colors hover:border-blue hover:bg-tint" onClick={() => { setErrors({}); setEditing(r); }}>Edit</button>}
                      {canWrite && !(def.key === "users" && (r.id === me.id || Boolean(Number(r.is_main)))) && <button type="button" className="inline-flex cursor-pointer items-center rounded-pill border border-line bg-bg px-3 py-1 text-xs font-semibold text-navy transition-colors hover:border-coral hover:bg-tint" onClick={() => setDeleting(r)}>Delete</button>}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <Modal title={editing === "new" ? `Add ${def.singular}` : `Edit ${def.singular}`} onClose={() => setEditing(null)}>
          <RowForm fields={editing === "new" ? def.createFields : def.editFields} row={editing === "new" ? null : editing} onSubmit={save} onCancel={() => setEditing(null)} busy={busy} errors={errors} submitLabel={editing === "new" ? "Save" : "Save changes"} />
        </Modal>
      )}
      {viewing && def.key === "leads" && (
        <Modal drawer title={String(viewing.name)} onClose={() => setViewing(null)}>
          <LeadDetail lead={viewing} busy={busy} readOnly={!canWrite} onReplied={(l) => { setViewing(l); void load(); }} onStatus={(s) => { setBusy(true); void adminFetch<Row>(`/admin/leads/${viewing.id}`, { method: "PATCH", body: { status: s } }).then((u) => { setViewing(u); void load(); }).finally(() => setBusy(false)); }} />
          <div className="mt-6 flex justify-end border-t border-line pt-4"><Button variant="ghost" className="min-h-10! px-5! text-sm!" onClick={() => setViewing(null)}>Close</Button></div>
        </Modal>
      )}
      {viewing && def.key === "audits" && (
        <Modal title={`Audit: ${String(viewing.website_url)}`} onClose={() => setViewing(null)}>
          <AuditReport row={viewing} />
          <div className="mt-6 flex justify-end border-t border-line pt-4"><Button variant="ghost" className="min-h-10! px-5! text-sm!" onClick={() => setViewing(null)}>Close</Button></div>
        </Modal>
      )}
      {deleting && (
        <Modal title={`Delete this ${def.singular}?`} onClose={() => setDeleting(null)} labelledBy="del-title">
          <p className="mt-4 text-muted">This will permanently remove it from the website and the database. This action cannot be undone.</p>
          <div className="mt-6 flex justify-end gap-3 border-t border-line pt-5"><Button variant="ghost" className="min-h-10! px-5! text-sm!" onClick={() => setDeleting(null)}>Cancel</Button><Button variant="dark" className="min-h-10! px-5! text-sm!" onClick={remove} disabled={busy}>{busy ? "Deleting…" : "Delete"}</Button></div>
        </Modal>
      )}
    </div>
  );
}
