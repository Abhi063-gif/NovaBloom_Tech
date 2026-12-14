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
  const copy = async (f: File) => { await navigator.clipboard.writeText(f.url).catch(() => undefined); setMsg(`Copied ${f.url}`); };
  const remove = async () => { if (!deleting) return; await adminFetch(`/admin/uploads/${deleting.name}`, { method: "DELETE" }); setDeleting(null); setMsg("Deleted."); load(); };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="text-3xl font-bold">Media</h1>{!canWrite && <p className="t-small mt-1 text-muted">View only for your role.</p>}</div>
        {canWrite && <label className="btn btn-primary cursor-pointer">{busy ? "Uploading…" : "+ Upload images"}<input type="file" multiple accept="image/png,image/jpeg,image/webp,image/avif,image/gif" className="sr-only" disabled={busy} onChange={(e) => { void upload(e.target.files); e.target.value = ""; }} /></label>}
      </div>
      <p className="t-small mt-2 text-muted">Every image you uploaded from a form lives here. Deleting a file removes it from the server, so check it is not used on a page first.</p>
      <p role="status" className="t-small mt-3 font-semibold">{msg}</p>
      {files === null && <p className="mt-8 text-muted" role="status">Loading…</p>}
      {files?.length === 0 && <p className="card mt-8 text-muted">No uploads yet. Upload an image here, or from any form with an image picker.</p>}
      <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {files?.map((f) => (
          <li key={f.name} className="card overflow-hidden !p-0">
            <div className="relative aspect-[4/3] bg-tint"><Image src={f.url} alt="" fill sizes="280px" className="object-cover" /></div>
            <div className="p-4"><p className="t-small truncate font-semibold">{f.name}</p><p className="t-small text-muted">{kb(f.size)} · {new Date(f.uploaded_at).toLocaleDateString("en-GB")}</p>
              <div className="mt-3 flex gap-4 text-[0.9375rem] font-semibold"><button type="button" className="cursor-pointer text-blue underline" onClick={() => void copy(f)}>Copy link</button>{canWrite && <button type="button" className="cursor-pointer text-navy underline" onClick={() => setDeleting(f)}>Delete</button>}</div></div>
          </li>
        ))}
      </ul>
      {deleting && (
        <Modal title="Delete this image?" onClose={() => setDeleting(null)} labelledBy="del-img">
          <p className="mt-3 text-muted">The file is removed from the server and cannot be restored. Pages that still use it will show a blank image.</p>
          <div className="mt-6 flex justify-end gap-3"><Button variant="ghost" onClick={() => setDeleting(null)}>Cancel</Button><Button variant="dark" onClick={() => void remove()}>Delete</Button></div>
        </Modal>
      )}
    </div>
  );
}
