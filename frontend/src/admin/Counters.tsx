"use client";
import { useEffect, useState } from "react";
import { adminFetch, type Row } from "@/admin/api";

/** Edit the public headline numbers. "auto" shows the number of published projects. */
export function Counters({ projectsPublished }: { projectsPublished: number }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [draft, setDraft] = useState<Record<number, string>>({});
  const [msg, setMsg] = useState("");

  useEffect(() => { void adminFetch<Row[]>("/admin/numbers").then(setRows).catch(() => setRows([])); }, []);
  if (!rows || rows.length === 0) return null;

  const save = async (r: Row, value: string) => {
    setMsg("");
    try {
      await adminFetch(`/admin/numbers/${r.id}`, { method: "PATCH", body: { value } });
      setRows((all) => (all ?? []).map((x) => (x.id === r.id ? { ...x, value } : x)));
      setDraft((d) => Object.fromEntries(Object.entries(d).filter(([k]) => Number(k) !== r.id)));
      setMsg(`Saved “${String(r.label)}”.`);
    } catch { setMsg("Could not save. Try again."); }
  };

  return (
    <section className="card mt-6" aria-label="Website counters">
      <h2 className="text-lg font-semibold">Website counters</h2>
      <p className="t-small mt-1 text-muted">Numbers shown on the home and service pages. Choose “Count projects” to show the number of published projects ({projectsPublished} now); anything else is typed by hand.</p>
      <ul className="mt-5 grid gap-4 md:grid-cols-2">
        {rows.filter((r) => String(r.group_name) === "home").sort((a, b) => Number(a.display_order) - Number(b.display_order)).map((r) => {
          const shown = draft[r.id] ?? String(r.value);
          return (
            <li key={r.id} className="flex flex-wrap items-end gap-3">
              <label className="flex-1 min-w-40"><span className="field-label">{String(r.label)}</span>
                <input className="field" value={shown === "auto" ? `Auto (${projectsPublished})` : shown} readOnly={shown === "auto"} onChange={(e) => setDraft((d) => ({ ...d, [r.id]: e.target.value }))} /></label>
              {shown === "auto"
                ? <button type="button" className="btn btn-ghost" onClick={() => void save(r, "0")}>Type a number</button>
                : <>
                    <button type="button" className="btn btn-primary" disabled={draft[r.id] === undefined} onClick={() => void save(r, shown.trim() || "0")}>Save</button>
                    {String(r.label).toLowerCase().includes("project") && <button type="button" className="btn btn-ghost" onClick={() => void save(r, "auto")}>Count projects</button>}
                  </>}
            </li>
          );
        })}
      </ul>
      <p className="t-small mt-4 text-muted" role="status">{msg}</p>
    </section>
  );
}
