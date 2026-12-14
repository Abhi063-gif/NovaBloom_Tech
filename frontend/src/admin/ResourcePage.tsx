"use client";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Button } from "@/components/Button";
import { Field } from "@/components/Field";
import { ApiError, adminFetch, type Row } from "./api";
import { useMe } from "./AdminShell";
import { AuditReport } from "./AuditReport";
import { ImageField } from "./ImageField";
import { LeadDetail } from "./LeadDetail";
import { Modal } from "./Modal";
import { resources, type FieldDef } from "./resources";

const fmtDate = (v: unknown) => (v ? new Date(String(v)).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—");

function Cell({ row, col }: { row: Row; col: { key: string; kind?: string } }) {
  const v = row[col.key];
  if (col.kind === "pill") return <span className={`pill pill-${String(v)}`}>{String(v)}</span>;
  if (col.kind === "date") return <>{fmtDate(v)}</>;
  if (col.kind === "bool") return <span className={`pill ${Number(v) ? "pill-active" : "pill-hidden"}`}>{Number(v) ? "Yes" : "No"}</span>;
  if (col.kind === "sub") return <><span className="flex flex-wrap items-center gap-2 font-semibold">{String(v ?? "—")}{Boolean(Number(row.is_main)) && <span className="pill pill-new">Main</span>}</span><span className="t-small block text-muted">{String(row.email ?? row.slug ?? row.client ?? row.company ?? row.author ?? "")}</span></>;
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
    <form onSubmit={submit} className="mt-6 grid gap-4">
      {fields.map((f) => {
        const dv = row?.[f.name];
        if (f.type === "checkbox") return <label key={f.name} className="flex items-center gap-3 font-semibold"><input type="checkbox" name={f.name} defaultChecked={row ? Boolean(Number(dv)) : true} className="size-5 accent-blue" />{f.label}</label>;
        if (f.type === "image") return <ImageField key={`${f.name}-${String(row?.id ?? "new")}`} name={f.name} label={f.label} defaultValue={String(dv ?? "")} error={errors[f.name]} />;
        if (f.type === "select") return <Field key={f.name} as="select" label={f.label} name={f.name} error={errors[f.name]} defaultValue={String(dv ?? f.options?.[0] ?? "")}>{f.options?.map((o) => <option key={o}>{o}</option>)}</Field>;
        if (f.type === "password") return <Field key={f.name} label={f.label} name={f.name} type="password" required={f.required} minLength={f.required ? 10 : undefined} autoComplete="new-password" defaultValue="" error={errors[f.name]} />;
        return <Field key={f.name} as={f.type === "textarea" ? "textarea" : "input"} label={f.label} name={f.name} type={f.type === "textarea" ? undefined : f.type} required={f.required} defaultValue={dv === null || dv === undefined ? "" : String(dv)} error={errors[f.name]} />;
      })}
      <div className="mt-2 flex justify-end gap-3"><Button variant="ghost" onClick={onCancel}>Cancel</Button><Button type="submit" disabled={busy}>{busy ? "Saving…" : submitLabel}</Button></div>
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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-3xl font-bold">{def.title}</h1>{def.intro && <p className="t-small mt-1 text-muted">{def.intro}</p>}{!canWrite && <p className="t-small mt-1 text-muted">{def.key === "users" ? "View only. Only the main admin can manage users." : "View only for your role."}</p>}</div>
        <div className="flex flex-wrap gap-3">
        {def.key !== "settings" && <a className="btn btn-ghost" href={`/api/admin/${def.key}/export.csv`} download>Export CSV</a>}
        {canWrite && def.canCreate !== false && <Button onClick={() => { setErrors({}); setEditing("new"); }}>+ Add {def.singular}</Button>}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {def.statusFilter && ["All", ...def.statusFilter].map((s) => <button key={s} type="button" className="chip" aria-pressed={status === s} onClick={() => setStatus(s)}>{s === "All" ? `All ${rows?.length ?? 0}` : `${s[0]?.toUpperCase()}${s.slice(1)} ${counts[s] ?? 0}`}</button>)}
        <div className="ml-auto w-full sm:w-64"><label htmlFor="admin-search" className="sr-only">Search {def.title}</label><input id="admin-search" className="field min-h-10!" placeholder={`Search ${def.title.toLowerCase()}…`} value={q} onChange={(e) => setQ(e.target.value)} /></div>
      </div>

      {error && <p role="alert" className="field-error mt-4">{error}</p>}
      <div className="mt-6 overflow-x-auto rounded-card border border-line bg-bg">
        <table className="w-full min-w-[640px] text-left">
          <caption className="sr-only">{def.title}</caption>
          <thead><tr className="border-b border-line">{def.cols.map((c) => <th key={c.key} scope="col" className="t-label p-4 text-blue">{c.label}</th>)}{showActions && <th scope="col" className="t-label p-4 text-blue">Actions</th>}</tr></thead>
          <tbody>
            {rows === null && <tr><td className="p-6 text-muted" colSpan={def.cols.length + (showActions ? 1 : 0)}>Loading…</td></tr>}
            {rows !== null && shown.length === 0 && <tr><td className="p-6 text-muted" colSpan={def.cols.length + (showActions ? 1 : 0)}>Nothing here yet.</td></tr>}
            {shown.map((r) => (
              <tr key={r.id} className="border-b border-line last:border-0 hover:bg-tint/50">
                {def.cols.map((c) => <td key={c.key} className="p-4 align-top text-[0.9375rem]"><Cell row={r} col={c} /></td>)}
                {showActions && (
                  <td className="p-4 align-top">
                    <div className="flex flex-wrap gap-4 text-[0.9375rem] font-semibold">
                      {def.key === "leads" && <button type="button" className="cursor-pointer text-blue underline" onClick={() => setViewing(r)}>View</button>}
                      {def.key === "audits" && <><button type="button" className="cursor-pointer text-blue underline" onClick={() => setViewing(r)}>Report</button>{canWrite && <button type="button" className="cursor-pointer text-blue underline disabled:opacity-50" disabled={running === r.id} onClick={() => void runAudit(r)}>{running === r.id ? "Running…" : "Run audit"}</button>}</>}
                      {canWrite && <button type="button" className="cursor-pointer text-blue underline" onClick={() => { setErrors({}); setEditing(r); }}>Edit</button>}
                      {canWrite && !(def.key === "users" && (r.id === me.id || Boolean(Number(r.is_main)))) && <button type="button" className="cursor-pointer text-navy underline" onClick={() => setDeleting(r)}>Delete</button>}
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
          <LeadDetail lead={viewing} busy={busy} readOnly={!canWrite} onStatus={(s) => { setBusy(true); void adminFetch<Row>(`/admin/leads/${viewing.id}`, { method: "PATCH", body: { status: s } }).then((u) => { setViewing(u); void load(); }).finally(() => setBusy(false)); }} />
          <div className="mt-6 flex justify-end"><Button variant="ghost" onClick={() => setViewing(null)}>Close</Button></div>
        </Modal>
      )}
      {viewing && def.key === "audits" && (
        <Modal title={`Audit: ${String(viewing.website_url)}`} onClose={() => setViewing(null)}>
          <AuditReport row={viewing} />
          <div className="mt-6 flex justify-end"><Button variant="ghost" onClick={() => setViewing(null)}>Close</Button></div>
        </Modal>
      )}
      {deleting && (
        <Modal title={`Delete this ${def.singular}?`} onClose={() => setDeleting(null)} labelledBy="del-title">
          <p className="mt-3 text-muted">This will permanently remove it from the website and the database. This action cannot be undone.</p>
          <div className="mt-6 flex justify-end gap-3"><Button variant="ghost" onClick={() => setDeleting(null)}>Cancel</Button><Button variant="dark" onClick={remove} disabled={busy}>{busy ? "Deleting…" : "Delete"}</Button></div>
        </Modal>
      )}
    </div>
  );
}
