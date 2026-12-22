"use client";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { adminFetch } from "@/admin/api";
import { useMe } from "@/admin/AdminShell";
import { Button } from "@/components/Button";
import { Modal } from "@/components/Modal";

type File = { name: string; url: string; size: number; uploaded_at: string };
const kb = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export default function MediaPage() {
  const me = useMe();
  const canWrite = me.role !== "viewer";
  const [files, setFiles] = useState<File[] | null>(null);
  const [msg, setMsg] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState<File | null>(null);
  const load = useCallback(() => { void adminFetch<File[]>("/admin/uploads").then(setFiles).catch(() => setFiles([])); }, []);
  useEffect(load, [load]);

  const upload = async (list: FileList | null) => {
    if (!list?.length) return;
    setBusy(true); setMsg("");
    let failed = 0;
    for (const f of Array.from(list)) {
      const res = await fetch("/api/admin/uploads", { method: "POST", headers: { "Content-Type": f.type, "X-Requested-With": "novabloom" }, body: f, credentials: "same-origin" });
      if (!res.ok) failed += 1;
    }
    setBusy(false); setMsg(failed ? `${failed} file${failed > 1 ? "s were" : " was"} not valid images under 5 MB.` : "Uploaded."); load();
  };
  const copy = async (f: File) => {
    await navigator.clipboard.writeText(f.url).catch(() => undefined);
    setCopied(f.name);
    setMsg(`Copied ${f.url}`);
    window.setTimeout(() => setCopied((cur) => (cur === f.name ? null : cur)), 2000);
  };
  const remove = async () => { if (!deleting) return; await adminFetch(`/admin/uploads/${deleting.name}`, { method: "DELETE" }); setDeleting(null); setMsg("Deleted."); load(); };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold">Media</h1>
            {!canWrite && <span className="rounded-pill bg-tint px-3 py-1 text-xs font-semibold text-blue">View only</span>}
          </div>
          <p className="t-small mt-1.5 text-muted">Every uploaded image lives here. Deleting a file removes it from storage, so verify it is unused on live pages first.</p>
        </div>
        {canWrite && (
          <label className="btn btn-primary min-h-10! cursor-pointer px-5! text-sm!">
            {busy ? "Uploading…" : "+ Upload images"}
            <input type="file" multiple accept="image/png,image/jpeg,image/webp,image/avif,image/gif" className="sr-only" disabled={busy} onChange={(e) => { void upload(e.target.files); e.target.value = ""; }} />
          </label>
        )}
      </div>

      {msg && <p role="status" className="mt-4 rounded-card border border-line bg-tint px-4 py-3 text-sm font-semibold text-navy">{msg}</p>}
      {files === null && <p className="mt-8 text-muted" role="status">Loading…</p>}
      {files?.length === 0 && <p className="card mt-6 p-6! text-muted">No uploads yet. Upload an image here, or from any form with an image picker.</p>}

      <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {files?.map((f) => (
          <li key={f.name} className="card overflow-hidden p-0!">
            <div className="relative aspect-4/3 border-b border-line bg-tint"><Image src={f.url} alt="" fill sizes="280px" className="object-cover" unoptimized /></div>
            <div className="p-4">
              <p className="t-small truncate font-semibold text-navy">{f.name}</p>
              <p className="t-small mt-0.5 text-muted tabular-nums">{kb(f.size)} · {new Date(f.uploaded_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="inline-flex cursor-pointer items-center rounded-pill border border-line bg-bg px-3 py-1 text-xs font-semibold text-blue transition-colors hover:border-blue hover:bg-tint" onClick={() => void copy(f)}>
                  {copied === f.name ? "Copied!" : "Copy link"}
                </button>
                {canWrite && (
                  <button type="button" className="inline-flex cursor-pointer items-center rounded-pill border border-line bg-bg px-3 py-1 text-xs font-semibold text-navy transition-colors hover:border-coral hover:bg-tint" onClick={() => setDeleting(f)}>
                    Delete
                  </button>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>

      {deleting && (
        <Modal title="Delete this image?" onClose={() => setDeleting(null)} labelledBy="del-img">
          <p className="mt-4 text-muted">The file is removed from storage and cannot be restored. Pages that still reference it will show a missing image.</p>
          <div className="mt-6 flex justify-end gap-3 border-t border-line pt-5">
            <Button variant="ghost" className="min-h-10! px-5! text-sm!" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button variant="dark" className="min-h-10! px-5! text-sm!" onClick={() => void remove()}>Delete</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
